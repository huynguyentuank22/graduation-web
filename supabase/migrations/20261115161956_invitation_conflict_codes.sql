-- Business conflicts must not trigger PostgREST transaction retries.
create or replace function public.invitation_save_recipients(p_actor uuid,p_profile text,p_rows jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r jsonb; old_row public.recipients; new_row public.recipients; output jsonb:='[]';
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile and role in ('owner','editor')) then raise exception 'forbidden' using errcode='42501'; end if;
 if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 500 then raise exception 'invalid rows'; end if;
 for r in select value from jsonb_array_elements(p_rows) loop
  if r->>'id' is not null then
   select * into old_row from public.recipients where id=(r->>'id')::uuid and profile_id=p_profile for update;
   if not found or old_row.version<>(r->>'version')::integer then raise exception 'version conflict' using errcode='P0001'; end if;
   if old_row.code<>r->>'code' then raise exception 'code is immutable; disable old recipient instead'; end if;
   update public.recipients set name=r->>'name',self=r->>'self',address=r->>'address',recipient_self=r->>'recipient_self',recipient_address=r->>'recipient_address',dialogue_type=r->>'dialogue_type',active=(r->>'active')::boolean,
    disabled_at=case when (r->>'active')::boolean then null else coalesce(disabled_at,now()) end,version=version+1,updated_at=now()
    where id=old_row.id returning * into new_row;
  else
   insert into public.recipients(profile_id,code,name,self,address,recipient_self,recipient_address,dialogue_type,active)
   values(p_profile,r->>'code',r->>'name',r->>'self',r->>'address',r->>'recipient_self',r->>'recipient_address',r->>'dialogue_type',coalesce((r->>'active')::boolean,true)) returning * into new_row;
  end if;
  insert into public.admin_audit_events(actor_id,profile_id,action,recipient_id,changes)
   values(p_actor,p_profile,case when r->>'id' is null then 'create_recipient' else 'update_recipient' end,new_row.id,jsonb_build_object('before',case when r->>'id' is null then null else to_jsonb(old_row) end,'after',to_jsonb(new_row)));
  output:=output||jsonb_build_array(to_jsonb(new_row));
 end loop;
 return output;
end; $$;
revoke all on function public.invitation_save_recipients(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.invitation_save_recipients(uuid,text,jsonb) to service_role;

create or replace function public.invitation_ingest_events(p_session uuid,p_profile text,p_token_hash text,p_events jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare s public.visit_sessions; e jsonb; existing public.interaction_events; edge jsonb; t timestamptz; choice text;
begin
 select * into s from public.visit_sessions where id=p_session and profile_id=p_profile and token_hash=p_token_hash for update;
 if not found or s.expires_at<now() then raise exception 'invalid session' using errcode='42501'; end if;
 perform 1 from public.recipients where id=s.recipient_id and profile_id=p_profile and active for update;
 if not found then raise exception 'inactive recipient' using errcode='42501'; end if;
 if jsonb_typeof(p_events)<>'array' or jsonb_array_length(p_events) not between 1 and 50 then raise exception 'invalid batch'; end if;
 for e in select value from jsonb_array_elements(p_events) loop
  select * into existing from public.interaction_events where event_id=(e->>'eventId')::uuid;
  if found then
   if existing.session_id<>s.id or existing.sequence<>(e->>'sequence')::integer or existing.node_id<>e->>'nodeId' or existing.from_node_id<>e->>'fromNodeId' or existing.type<>e->>'type' or existing.option_id is distinct from e->>'optionId' then raise exception 'event conflict' using errcode='P0001'; end if;
   continue;
  end if;
  if (e->>'sequence')::integer<>s.last_sequence+1 or e->>'fromNodeId'<>s.current_node_id then raise exception 'sequence conflict' using errcode='P0001'; end if;
  if e->>'type'='quick_view' then
   if e->>'nodeId'<>s.current_node_id then raise exception 'invalid quick view'; end if;
  elsif e->>'type'='transition' then
   select value into edge from jsonb_array_elements(s.graph_snapshot->'edges') where value->>'from'=s.current_node_id and value->>'to'=e->>'nodeId' and value->>'optionId' is not distinct from e->>'optionId' limit 1;
   if not found then raise exception 'invalid graph edge'; end if;
   s.current_node_id:=e->>'nodeId';
  else raise exception 'invalid event'; end if;
  t:=clock_timestamp();
  insert into public.interaction_events(event_id,session_id,profile_id,recipient_id,sequence,type,from_node_id,node_id,option_id,flow_revision,received_at)
   values((e->>'eventId')::uuid,s.id,p_profile,s.recipient_id,(e->>'sequence')::integer,e->>'type',e->>'fromNodeId',e->>'nodeId',e->>'optionId',s.flow_revision,t);
  if e->>'type'='transition' and s.current_node_id=s.graph_snapshot->>'invitationNodeId' then s.invitation_opened:=true; end if;
  if e->>'type'='transition' and s.current_node_id=s.graph_snapshot->>'completionNodeId' and s.invitation_opened and s.started_from_beginning then s.completed:=true; end if;
  choice:=case when e->>'fromNodeId'=s.graph_snapshot->>'attendanceNodeId' and e->>'optionId' in ('yes','maybe','no') then e->>'optionId' else null end;
  insert into public.recipient_progress(profile_id,recipient_id) values(p_profile,s.recipient_id) on conflict do nothing;
  update public.recipient_progress set last_seen_at=t,
   first_invitation_opened_at=case when s.invitation_opened or e->>'type'='quick_view' then coalesce(first_invitation_opened_at,t) else first_invitation_opened_at end,
   first_completed_at=case when s.completed then coalesce(first_completed_at,t) else first_completed_at end,
   first_completed_revision=case when s.completed then coalesce(first_completed_revision,s.flow_revision) else first_completed_revision end,
   first_completed_session_id=case when s.completed then coalesce(first_completed_session_id,s.id) else first_completed_session_id end,
   latest_attendance_choice=coalesce(choice,latest_attendance_choice),latest_choice_at=case when choice is not null then t else latest_choice_at end
   where profile_id=p_profile and recipient_id=s.recipient_id;
  s.last_sequence:=(e->>'sequence')::integer;s.last_seen_at:=t;
 end loop;
 update public.visit_sessions set current_node_id=s.current_node_id,last_sequence=s.last_sequence,last_seen_at=s.last_seen_at,invitation_opened=s.invitation_opened,completed=s.completed where id=s.id;
 return jsonb_build_object('lastSequence',s.last_sequence,'currentNodeId',s.current_node_id,'completed',s.completed);
end; $$;
revoke all on function public.invitation_ingest_events(uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.invitation_ingest_events(uuid,text,text,jsonb) to service_role;
