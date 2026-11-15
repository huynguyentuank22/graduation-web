-- Shared invitation database. No recipient records or secrets in migrations.
create schema if not exists invitation_private;
revoke all on schema invitation_private from public, anon;
grant usage on schema invitation_private to authenticated, service_role;

create table public.invitation_profiles (
 id text primary key check (id in ('huy','lina')), domain text not null unique
);
insert into public.invitation_profiles values ('huy','grad.huynguyentuan.id.vn'),('lina','grad.myvanvotran.id.vn');
create table public.admin_memberships (
 user_id uuid not null references auth.users(id), profile_id text not null references public.invitation_profiles(id),
 role text not null check(role in ('owner','editor','viewer')), primary key(user_id,profile_id)
);
create table public.recipients (
 id uuid primary key default gen_random_uuid(), profile_id text not null references public.invitation_profiles(id),
 code text not null check(code ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(code)<=100 and code<>'default'),
 name text not null check(length(trim(name)) between 1 and 160),
 self text not null check(length(trim(self)) between 1 and 160),
 address text not null check(length(trim(address)) between 1 and 160),
 recipient_self text not null check(length(trim(recipient_self)) between 1 and 160),
 recipient_address text not null check(length(trim(recipient_address)) between 1 and 160),
 dialogue_type text not null check(dialogue_type in ('friend','senior','junior')),
 active boolean not null default true, version integer not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), disabled_at timestamptz,
 unique(profile_id,code), unique(id,profile_id)
);
create index recipients_profile_status on public.recipients(profile_id,active,dialogue_type);
create table public.visit_sessions (
 id uuid primary key, profile_id text not null, recipient_id uuid not null,
 token_hash text not null check(length(token_hash)=64), flow_revision text not null,
 graph_snapshot jsonb not null, current_node_id text not null, started_from_beginning boolean not null,
 invitation_opened boolean not null default false, completed boolean not null default false,
 last_sequence integer not null default 0, started_at timestamptz not null default now(),
 last_seen_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '7 days',
 unique(id,profile_id,recipient_id), foreign key(recipient_id,profile_id) references public.recipients(id,profile_id)
);
create index sessions_recipient_time on public.visit_sessions(profile_id,recipient_id,started_at desc);
create table public.interaction_events (
 event_id uuid primary key, session_id uuid not null, profile_id text not null, recipient_id uuid not null,
 sequence integer not null check(sequence>0), type text not null check(type in ('transition','quick_view')),
 from_node_id text not null, node_id text not null, option_id text,
 flow_revision text not null, received_at timestamptz not null default clock_timestamp(),
 unique(session_id,sequence), foreign key(session_id,profile_id,recipient_id) references public.visit_sessions(id,profile_id,recipient_id)
);
create index events_recipient_time on public.interaction_events(profile_id,recipient_id,received_at desc);
create table public.recipient_progress (
 profile_id text not null, recipient_id uuid not null, first_opened_at timestamptz not null default now(),
 first_invitation_opened_at timestamptz, first_completed_at timestamptz, first_completed_revision text,
 first_completed_session_id uuid references public.visit_sessions(id), last_seen_at timestamptz not null default now(),
 latest_attendance_choice text check(latest_attendance_choice in ('yes','maybe','no')),
 latest_choice_at timestamptz, primary key(profile_id,recipient_id),
 foreign key(recipient_id,profile_id) references public.recipients(id,profile_id)
);
create table public.admin_audit_events (
 id uuid primary key default gen_random_uuid(), actor_id uuid not null references auth.users(id),
 profile_id text not null references public.invitation_profiles(id), action text not null,
 recipient_id uuid, changes jsonb not null default '{}', created_at timestamptz not null default now()
);
create index audit_profile_time on public.admin_audit_events(profile_id,created_at desc);

-- Only a user's own current memberships can authorize that user.
create function invitation_private.has_access(p_profile text,p_roles text[] default array['owner','editor','viewer'])
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.admin_memberships where user_id=(select auth.uid()) and profile_id=p_profile and role=any(p_roles));
$$;
revoke all on function invitation_private.has_access(text,text[]) from public;
grant execute on function invitation_private.has_access(text,text[]) to authenticated;
alter table public.invitation_profiles enable row level security;
alter table public.admin_memberships enable row level security;
alter table public.recipients enable row level security;
alter table public.visit_sessions enable row level security;
alter table public.interaction_events enable row level security;
alter table public.recipient_progress enable row level security;
alter table public.admin_audit_events enable row level security;
create policy own_memberships on public.admin_memberships for select to authenticated using(user_id=(select auth.uid()));
create policy profile_read on public.invitation_profiles for select to authenticated using(invitation_private.has_access(id));
create policy recipient_read on public.recipients for select to authenticated using(invitation_private.has_access(profile_id));
create policy progress_read on public.recipient_progress for select to authenticated using(invitation_private.has_access(profile_id));
create policy event_read on public.interaction_events for select to authenticated using(invitation_private.has_access(profile_id));
create policy audit_read on public.admin_audit_events for select to authenticated using(invitation_private.has_access(profile_id));
-- Session token hashes and graph capabilities never have client SELECT grants.
revoke all on public.invitation_profiles,public.admin_memberships,public.recipients,public.visit_sessions,public.interaction_events,public.recipient_progress,public.admin_audit_events from anon,authenticated;
grant select on public.invitation_profiles,public.admin_memberships,public.recipients,public.interaction_events,public.recipient_progress,public.admin_audit_events to authenticated;
grant all on public.invitation_profiles,public.admin_memberships,public.recipients,public.visit_sessions,public.interaction_events,public.recipient_progress,public.admin_audit_events to service_role;

-- Atomic recipient/import updates with optimistic concurrency and current membership.
create function public.invitation_save_recipients(p_actor uuid,p_profile text,p_rows jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r jsonb; old_row public.recipients; new_row public.recipients; output jsonb:='[]';
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile and role in ('owner','editor')) then raise exception 'forbidden' using errcode='42501'; end if;
 if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 500 then raise exception 'invalid rows'; end if;
 for r in select value from jsonb_array_elements(p_rows) loop
  if r->>'id' is not null then
   select * into old_row from public.recipients where id=(r->>'id')::uuid and profile_id=p_profile for update;
   if not found or old_row.version<>(r->>'version')::integer then raise exception 'version conflict' using errcode='40001'; end if;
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

create function public.invitation_ingest_events(p_session uuid,p_profile text,p_token_hash text,p_events jsonb)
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
   if existing.session_id<>s.id or existing.sequence<>(e->>'sequence')::integer or existing.node_id<>e->>'nodeId' or existing.from_node_id<>e->>'fromNodeId' or existing.type<>e->>'type' or existing.option_id is distinct from e->>'optionId' then raise exception 'event conflict' using errcode='40001'; end if;
   continue;
  end if;
  if (e->>'sequence')::integer<>s.last_sequence+1 or e->>'fromNodeId'<>s.current_node_id then raise exception 'sequence conflict' using errcode='40001'; end if;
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
