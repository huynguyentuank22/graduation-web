-- Default links are visits, never synthetic recipients. No names, IPs or free text.
create table public.anonymous_sessions (
 id uuid primary key, profile_id text not null references public.invitation_profiles(id),
 token_hash text not null check(length(token_hash)=64), flow_revision text not null,
 graph_snapshot jsonb not null, current_node_id text not null, started_from_beginning boolean not null,
 invitation_opened boolean not null default false, completed boolean not null default false,
 latest_attendance_choice text check(latest_attendance_choice in ('yes','maybe','no')),
 last_sequence integer not null default 0, started_at timestamptz not null default now(),
 last_seen_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '7 days',
 unique(id,profile_id)
);
create index anonymous_sessions_profile_time on public.anonymous_sessions(profile_id,started_at desc);
create table public.anonymous_events (
 event_id uuid primary key, session_id uuid not null, profile_id text not null,
 sequence integer not null check(sequence>0), type text not null check(type in ('transition','quick_view')),
 from_node_id text not null, node_id text not null, option_id text,
 received_at timestamptz not null default clock_timestamp(), unique(session_id,sequence),
 foreign key(session_id,profile_id) references public.anonymous_sessions(id,profile_id) on delete cascade
);
alter table public.anonymous_sessions enable row level security;
alter table public.anonymous_events enable row level security;
revoke all on public.anonymous_sessions,public.anonymous_events from public,anon,authenticated;
grant all on public.anonymous_sessions,public.anonymous_events to service_role;
-- Authenticated admin reads only aggregate counts through the guarded API.

create function public.invitation_ingest_anonymous_events(p_session uuid,p_profile text,p_token_hash text,p_events jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare s public.anonymous_sessions; e jsonb; existing public.anonymous_events; edge jsonb;
begin
 select * into s from public.anonymous_sessions where id=p_session and profile_id=p_profile and token_hash=p_token_hash for update;
 if not found or s.expires_at<now() then raise exception 'invalid session' using errcode='42501'; end if;
 if jsonb_typeof(p_events)<>'array' or jsonb_array_length(p_events) not between 1 and 50 then raise exception 'invalid batch'; end if;
 for e in select value from jsonb_array_elements(p_events) loop
  select * into existing from public.anonymous_events where event_id=(e->>'eventId')::uuid;
  if found then
   if existing.session_id<>s.id or existing.sequence<>(e->>'sequence')::integer or existing.node_id<>e->>'nodeId' or existing.from_node_id<>e->>'fromNodeId' or existing.type<>e->>'type' or existing.option_id is distinct from e->>'optionId' then raise exception 'event conflict' using errcode='40001'; end if;
   continue;
  end if;
  if (e->>'sequence')::integer<>s.last_sequence+1 or e->>'fromNodeId'<>s.current_node_id then raise exception 'sequence conflict' using errcode='40001'; end if;
  if e->>'type'='quick_view' then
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
  insert into public.anonymous_events(event_id,session_id,profile_id,sequence,type,from_node_id,node_id,option_id)
   values((e->>'eventId')::uuid,s.id,p_profile,(e->>'sequence')::integer,e->>'type',e->>'fromNodeId',e->>'nodeId',e->>'optionId');
  s.last_sequence:=(e->>'sequence')::integer;s.last_seen_at:=clock_timestamp();
 end loop;
 update public.anonymous_sessions set current_node_id=s.current_node_id,last_sequence=s.last_sequence,last_seen_at=s.last_seen_at,invitation_opened=s.invitation_opened,completed=s.completed,latest_attendance_choice=s.latest_attendance_choice where id=s.id;
 return jsonb_build_object('lastSequence',s.last_sequence,'currentNodeId',s.current_node_id,'completed',s.completed);
end; $$;
revoke all on function public.invitation_ingest_anonymous_events(uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.invitation_ingest_anonymous_events(uuid,text,text,jsonb) to service_role;

-- Reuse the existing scheduled retention job and preserve its recipient rules.
alter function invitation_private.prune_history() rename to prune_recipient_history;
create function invitation_private.prune_history() returns jsonb language plpgsql security invoker set search_path='' as $$
declare output jsonb; removed integer;
begin
 output:=invitation_private.prune_recipient_history();
 delete from public.anonymous_sessions where started_at<now()-interval '90 days';
 get diagnostics removed=row_count;
 return output||jsonb_build_object('anonymous_sessions',removed);
end; $$;
revoke all on function invitation_private.prune_history() from public,anon,authenticated;
grant execute on function invitation_private.prune_history() to service_role;
