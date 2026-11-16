-- One round trip, exact counts, one snapshot. Called only by the trusted API.
create function public.invitation_admin_summary(p_actor uuid, p_profile text)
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
  ), anonymous as (
   select count(*) as visits,
    count(*) filter(where invitation_opened) as invitation,
    count(*) filter(where completed) as completed,
    count(*) filter(where latest_attendance_choice='yes') as yes,
    count(*) filter(where latest_attendance_choice='maybe') as maybe,
    count(*) filter(where latest_attendance_choice='no') as no
   from public.anonymous_sessions where profile_id=p_profile and started_at>=now()-interval '90 days'
  )
  select to_jsonb(r)||to_jsonb(p)||jsonb_build_object('anonymous',to_jsonb(a))
  from recipients r cross join progress p cross join anonymous a
 );
end;
$$;
revoke all on function public.invitation_admin_summary(uuid,text) from public, anon, authenticated;
grant execute on function public.invitation_admin_summary(uuid,text) to service_role;
