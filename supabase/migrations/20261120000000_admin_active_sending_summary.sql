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
    count(*) filter(where sent_at is null) as unsent,
    count(*) filter(where active and sent_at is not null) as "activeSent"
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
