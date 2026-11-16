-- New submissions only; existing history is preserved with null input columns.
alter table public.interaction_events
 add column input_node_id text,
 add column input_text text,
 drop constraint interaction_events_type_check,
 add constraint interaction_events_type_check check(type in ('transition','quick_view','custom_input')),
 add constraint interaction_events_input_check check(
  (type='custom_input' and input_node_id is not null and length(input_node_id) between 1 and 100 and input_text is not null and length(input_text) between 1 and 200 and length(trim(input_text))>0)
  or (type<>'custom_input' and input_node_id is null and input_text is null));
create index interaction_events_custom_profile_time on public.interaction_events(profile_id,received_at desc) where type='custom_input';
alter table public.anonymous_events
 add column input_node_id text,
 add column input_text text,
 drop constraint anonymous_events_type_check,
 add constraint anonymous_events_type_check check(type in ('transition','quick_view','custom_input')),
 add constraint anonymous_events_input_check check(
  (type='custom_input' and input_node_id is not null and length(input_node_id) between 1 and 100 and input_text is not null and length(input_text) between 1 and 200 and length(trim(input_text))>0)
  or (type<>'custom_input' and input_node_id is null and input_text is null));
create index anonymous_events_custom_profile_time on public.anonymous_events(profile_id,received_at desc) where type='custom_input';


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
   if existing.session_id<>s.id or existing.sequence<>(e->>'sequence')::integer or existing.node_id<>e->>'nodeId' or existing.from_node_id<>e->>'fromNodeId' or existing.type<>e->>'type' or existing.option_id is distinct from e->>'optionId' or existing.input_node_id is distinct from e->>'inputNodeId' or existing.input_text is distinct from e->>'inputText' then raise exception 'event conflict' using errcode='P0001'; end if;
   continue;
  end if;
  if (e->>'sequence')::integer<>s.last_sequence+1 or e->>'fromNodeId'<>s.current_node_id then raise exception 'sequence conflict' using errcode='P0001'; end if;
  if (e->>'type'='custom_input' and (jsonb_typeof(e->'inputText') is distinct from 'string' or length(e->>'inputText') not between 1 and 200 or length(trim(e->>'inputText'))=0 or jsonb_typeof(e->'inputNodeId') is distinct from 'string' or length(e->>'inputNodeId') not between 1 and 100 or e->>'optionId' is not null))
    or (e->>'type'<>'custom_input' and (e ? 'inputText' or e ? 'inputNodeId')) then raise exception 'invalid custom input'; end if;
  if e->>'type'='custom_input' then
   if e->>'nodeId'<>s.current_node_id or not (
    exists(select 1 from jsonb_array_elements(s.graph_snapshot->'edges') v where v->>'from'=s.current_node_id and v->>'to'=e->>'inputNodeId' and v->>'optionId'='custom')
    or (e->>'inputNodeId'=s.current_node_id and coalesce(s.graph_snapshot->'inputNodeIds','[]'::jsonb) ? s.current_node_id)
   ) then raise exception 'invalid input location'; end if;
  elsif e->>'type'='quick_view' then
   if e->>'nodeId'<>s.current_node_id then raise exception 'invalid quick view'; end if;
  elsif e->>'type'='transition' then
   select value into edge from jsonb_array_elements(s.graph_snapshot->'edges') where value->>'from'=s.current_node_id and value->>'to'=e->>'nodeId' and value->>'optionId' is not distinct from e->>'optionId' limit 1;
   if not found then raise exception 'invalid graph edge'; end if;
   s.current_node_id:=e->>'nodeId';
  else raise exception 'invalid event'; end if;
  t:=clock_timestamp();
  insert into public.interaction_events(event_id,session_id,profile_id,recipient_id,sequence,type,from_node_id,node_id,option_id,flow_revision,received_at,input_node_id,input_text)
   values((e->>'eventId')::uuid,s.id,p_profile,s.recipient_id,(e->>'sequence')::integer,e->>'type',e->>'fromNodeId',e->>'nodeId',e->>'optionId',s.flow_revision,t,e->>'inputNodeId',e->>'inputText');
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

create or replace function public.invitation_ingest_anonymous_events(p_session uuid,p_profile text,p_token_hash text,p_events jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare s public.anonymous_sessions; e jsonb; existing public.anonymous_events; edge jsonb;
begin
 select * into s from public.anonymous_sessions where id=p_session and profile_id=p_profile and token_hash=p_token_hash for update;
 if not found or s.expires_at<now() then raise exception 'invalid session' using errcode='42501'; end if;
 if jsonb_typeof(p_events)<>'array' or jsonb_array_length(p_events) not between 1 and 50 then raise exception 'invalid batch'; end if;
 for e in select value from jsonb_array_elements(p_events) loop
  select * into existing from public.anonymous_events where event_id=(e->>'eventId')::uuid;
  if found then
   if existing.session_id<>s.id or existing.sequence<>(e->>'sequence')::integer or existing.node_id<>e->>'nodeId' or existing.from_node_id<>e->>'fromNodeId' or existing.type<>e->>'type' or existing.option_id is distinct from e->>'optionId' or existing.input_node_id is distinct from e->>'inputNodeId' or existing.input_text is distinct from e->>'inputText' then raise exception 'event conflict' using errcode='P0001'; end if;
   continue;
  end if;
  if (e->>'sequence')::integer<>s.last_sequence+1 or e->>'fromNodeId'<>s.current_node_id then raise exception 'sequence conflict' using errcode='P0001'; end if;
  if (e->>'type'='custom_input' and (jsonb_typeof(e->'inputText') is distinct from 'string' or length(e->>'inputText') not between 1 and 200 or length(trim(e->>'inputText'))=0 or jsonb_typeof(e->'inputNodeId') is distinct from 'string' or length(e->>'inputNodeId') not between 1 and 100 or e->>'optionId' is not null))
    or (e->>'type'<>'custom_input' and (e ? 'inputText' or e ? 'inputNodeId')) then raise exception 'invalid custom input'; end if;
  if e->>'type'='custom_input' then
   if e->>'nodeId'<>s.current_node_id or not (
    exists(select 1 from jsonb_array_elements(s.graph_snapshot->'edges') v where v->>'from'=s.current_node_id and v->>'to'=e->>'inputNodeId' and v->>'optionId'='custom')
    or (e->>'inputNodeId'=s.current_node_id and coalesce(s.graph_snapshot->'inputNodeIds','[]'::jsonb) ? s.current_node_id)
   ) then raise exception 'invalid input location'; end if;
  elsif e->>'type'='quick_view' then
   if e->>'nodeId'<>s.current_node_id then raise exception 'invalid quick view'; end if;
   s.invitation_opened:=true;
  elsif e->>'type'='transition' then
   select value into edge from jsonb_array_elements(s.graph_snapshot->'edges') where value->>'from'=s.current_node_id and value->>'to'=e->>'nodeId' and value->>'optionId' is not distinct from e->>'optionId' limit 1;
   if not found then raise exception 'invalid graph edge'; end if;
   s.current_node_id:=e->>'nodeId';
   if s.current_node_id=s.graph_snapshot->>'invitationNodeId' then s.invitation_opened:=true; end if;
   if s.current_node_id=s.graph_snapshot->>'completionNodeId' and s.invitation_opened and s.started_from_beginning then s.completed:=true; end if;
   if e->>'fromNodeId'=s.graph_snapshot->>'attendanceNodeId' and e->>'optionId' in ('yes','maybe','no') then s.latest_attendance_choice:=e->>'optionId'; end if;
  else raise exception 'invalid event'; end if;
  insert into public.anonymous_events(event_id,session_id,profile_id,sequence,type,from_node_id,node_id,option_id,input_node_id,input_text)
   values((e->>'eventId')::uuid,s.id,p_profile,(e->>'sequence')::integer,e->>'type',e->>'fromNodeId',e->>'nodeId',e->>'optionId',e->>'inputNodeId',e->>'inputText');
  s.last_sequence:=(e->>'sequence')::integer;s.last_seen_at:=clock_timestamp();
 end loop;
 update public.anonymous_sessions set current_node_id=s.current_node_id,last_sequence=s.last_sequence,last_seen_at=s.last_seen_at,invitation_opened=s.invitation_opened,completed=s.completed,latest_attendance_choice=s.latest_attendance_choice where id=s.id;
 return jsonb_build_object('lastSequence',s.last_sequence,'currentNodeId',s.current_node_id,'completed',s.completed);
end; $$;
revoke all on function public.invitation_ingest_anonymous_events(uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.invitation_ingest_anonymous_events(uuid,text,text,jsonb) to service_role;
