-- A separate aggregate keeps post-release named activity after 90-day log cleanup.
create function public.invitation_statistics_started_at() returns timestamptz
language sql immutable security invoker set search_path='' as $$
 select timestamptz '2026-11-16 23:52:00+07';
$$;
revoke all on function public.invitation_statistics_started_at() from public,anon,authenticated;
grant execute on function public.invitation_statistics_started_at() to service_role;

create table public.recipient_release_progress (
 profile_id text not null,recipient_id uuid not null,
 invitation boolean not null default false,completed boolean not null default false,
 latest_choice text check(latest_choice in ('yes','maybe','no')),
 choice_at timestamptz,choice_session uuid,choice_sequence integer,
 primary key(profile_id,recipient_id),
 foreign key(recipient_id,profile_id) references public.recipients(id,profile_id)
);
alter table public.recipient_release_progress enable row level security;
revoke all on public.recipient_release_progress from public,anon,authenticated;
grant select,insert,update,delete on public.recipient_release_progress to service_role;

create function public.invitation_statistics_observe(e public.interaction_events) returns void
language plpgsql security invoker set search_path='' as $$
declare s public.visit_sessions; opened boolean; finished boolean; choice text;
begin
 if e.received_at<public.invitation_statistics_started_at() then return; end if;
 select * into s from public.visit_sessions where id=e.session_id and profile_id=e.profile_id and recipient_id=e.recipient_id;
 if not found then return; end if;
 opened:=e.type='quick_view' or (e.type='transition' and e.node_id=s.graph_snapshot->>'invitationNodeId');
 finished:=e.type='transition' and e.node_id=s.graph_snapshot->>'completionNodeId'
  and s.started_from_beginning and (s.invitation_opened or exists(
   select 1 from public.interaction_events prior where prior.session_id=e.session_id
    and prior.profile_id=e.profile_id and prior.recipient_id=e.recipient_id
    and prior.sequence<e.sequence and prior.type='transition'
    and prior.node_id=s.graph_snapshot->>'invitationNodeId'));
 choice:=case when e.type='transition' and e.from_node_id=s.graph_snapshot->>'attendanceNodeId'
  and e.option_id in ('yes','maybe','no') then e.option_id end;
 insert into public.recipient_release_progress as p(profile_id,recipient_id,invitation,completed)
 values(e.profile_id,e.recipient_id,coalesce(opened,false),coalesce(finished,false))
 on conflict(profile_id,recipient_id) do update set
  invitation=p.invitation or excluded.invitation,completed=p.completed or excluded.completed;
 if choice is not null then
  update public.recipient_release_progress set latest_choice=choice,choice_at=e.received_at,
   choice_session=e.session_id,choice_sequence=e.sequence
  where profile_id=e.profile_id and recipient_id=e.recipient_id
   and (choice_at is null or (choice_at,choice_session,choice_sequence)<=(e.received_at,e.session_id,e.sequence));
 end if;
end;
$$;
revoke all on function public.invitation_statistics_observe(public.interaction_events) from public,anon,authenticated;
grant execute on function public.invitation_statistics_observe(public.interaction_events) to service_role;

create function public.invitation_statistics_on_event() returns trigger
language plpgsql security invoker set search_path='' as $$
begin perform public.invitation_statistics_observe(new);return new;end;
$$;
create function public.invitation_statistics_on_start() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.started_at>=public.invitation_statistics_started_at() then
  insert into public.recipient_release_progress(profile_id,recipient_id)
  values(new.profile_id,new.recipient_id) on conflict do nothing;
 end if;
 return new;
end;
$$;
revoke all on function public.invitation_statistics_on_event(),public.invitation_statistics_on_start() from public,anon,authenticated;
grant execute on function public.invitation_statistics_on_event(),public.invitation_statistics_on_start() to service_role;
create trigger statistics_release_event after insert on public.interaction_events
for each row execute function public.invitation_statistics_on_event();
create trigger statistics_release_start after insert on public.visit_sessions
for each row execute function public.invitation_statistics_on_start();

-- Backfill only retained authoritative sessions/events; never modify original progress.
insert into public.recipient_release_progress(profile_id,recipient_id)
select distinct profile_id,recipient_id from public.visit_sessions
where started_at>=public.invitation_statistics_started_at() on conflict do nothing;
do $$ declare e public.interaction_events;begin
 for e in select * from public.interaction_events where received_at>=public.invitation_statistics_started_at()
  order by received_at,session_id,sequence loop
  perform public.invitation_statistics_observe(e);
 end loop;
end;$$;

-- V5 additive aggregates: legacy counts retain their original population.
-- One round trip, exact counts, one snapshot. Called only by the trusted API.
create or replace function public.invitation_admin_summary(p_actor uuid, p_profile text)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile) then
  raise exception 'Profile access denied' using errcode='42501';
 end if;
 return (
  with recipients as (
   select count(*) as total, count(*) filter(where active) as active,
    count(*) filter(where sent_at is not null) as sent,
    count(*) filter(where sent_at is null) as unsent
   from public.recipients where profile_id=p_profile
  ), progress as (
   select count(*) as opened,
    count(*) filter(where first_invitation_opened_at is not null) as invitation,
    count(*) filter(where first_completed_at is not null) as completed,
    count(*) filter(where latest_attendance_choice='yes') as yes,
    count(*) filter(where latest_attendance_choice='maybe') as maybe,
    count(*) filter(where latest_attendance_choice='no') as no
   from public.recipient_progress where profile_id=p_profile
  ), sent_rsvp as (
   select count(*) as base,
    count(*) filter(where p.latest_attendance_choice='yes') as yes,
    count(*) filter(where p.latest_attendance_choice='maybe') as maybe,
    count(*) filter(where p.latest_attendance_choice='no') as no
   from public.recipients r left join public.recipient_progress p
    on p.profile_id=r.profile_id and p.recipient_id=r.id
   where r.profile_id=p_profile and r.sent_at is not null
  ), release_progress as (
   select count(*) as opened,count(*) filter(where invitation) as invitation,
    count(*) filter(where completed) as completed,
    count(*) filter(where latest_choice='yes') as yes,
    count(*) filter(where latest_choice='maybe') as maybe,
    count(*) filter(where latest_choice='no') as no
   from public.recipient_release_progress where profile_id=p_profile
  ), release_sent as (
   select count(*) as base,
    count(*) filter(where p.latest_choice='yes') as yes,
    count(*) filter(where p.latest_choice='maybe') as maybe,
    count(*) filter(where p.latest_choice='no') as no
   from public.recipients r left join public.recipient_release_progress p
    on p.profile_id=r.profile_id and p.recipient_id=r.id
   where r.profile_id=p_profile and r.sent_at is not null
  ), release_anonymous as (
   select count(*) as visits,count(*) filter(where invitation_opened) as invitation,
    count(*) filter(where completed) as completed,
    count(*) filter(where latest_attendance_choice='yes') as yes,
    count(*) filter(where latest_attendance_choice='maybe') as maybe,
    count(*) filter(where latest_attendance_choice='no') as no,
    jsonb_build_object('base',count(*) filter(where invitation_opened),
     'yes',count(*) filter(where invitation_opened and latest_attendance_choice='yes'),
     'maybe',count(*) filter(where invitation_opened and latest_attendance_choice='maybe'),
     'no',count(*) filter(where invitation_opened and latest_attendance_choice='no')) as "openedRsvp"
   from public.anonymous_sessions where profile_id=p_profile
    and started_at>=greatest(now()-interval '90 days',public.invitation_statistics_started_at())
  ), anonymous as (
   select count(*) as visits,
    count(*) filter(where invitation_opened) as invitation,
    count(*) filter(where completed) as completed,
    count(*) filter(where latest_attendance_choice='yes') as yes,
    count(*) filter(where latest_attendance_choice='maybe') as maybe,
    count(*) filter(where latest_attendance_choice='no') as no,
    jsonb_build_object('base',count(*) filter(where invitation_opened),
     'yes',count(*) filter(where invitation_opened and latest_attendance_choice='yes'),
     'maybe',count(*) filter(where invitation_opened and latest_attendance_choice='maybe'),
     'no',count(*) filter(where invitation_opened and latest_attendance_choice='no')) as "openedRsvp"
   from public.anonymous_sessions where profile_id=p_profile and started_at>=now()-interval '90 days'
  )
  select to_jsonb(r)||to_jsonb(p)||jsonb_build_object('anonymous',to_jsonb(a),'sentRsvp',to_jsonb(s),'statisticsStartedAt',public.invitation_statistics_started_at(),
   'sinceRelease',to_jsonb(rp)||jsonb_build_object('sentRsvp',to_jsonb(rs),'anonymous',to_jsonb(ra)))
  from recipients r cross join progress p cross join anonymous a cross join sent_rsvp s cross join release_progress rp cross join release_sent rs cross join release_anonymous ra
 );
end;
$$;
revoke all on function public.invitation_admin_summary(uuid,text) from public, anon, authenticated;
grant execute on function public.invitation_admin_summary(uuid,text) to service_role;
