alter table public.recipient_progress add column latest_choice_session_started_at timestamptz;
create function invitation_private.preserve_progress() returns trigger language plpgsql security invoker set search_path='' as $$
declare source_started timestamptz;
begin
 if old.first_completed_at is not null then
  new.first_completed_at:=old.first_completed_at;new.first_completed_revision:=old.first_completed_revision;new.first_completed_session_id:=old.first_completed_session_id;
 end if;
 if new.latest_choice_at is distinct from old.latest_choice_at then
  select s.started_at into source_started from public.interaction_events e join public.visit_sessions s on s.id=e.session_id
   where e.profile_id=new.profile_id and e.recipient_id=new.recipient_id and e.received_at=new.latest_choice_at limit 1;
  if old.latest_choice_session_started_at>source_started then
   new.latest_attendance_choice:=old.latest_attendance_choice;new.latest_choice_at:=old.latest_choice_at;
  else new.latest_choice_session_started_at:=source_started;
  end if;
 end if;
 return new;
end; $$;
revoke all on function invitation_private.preserve_progress() from public,anon,authenticated;
create trigger preserve_recipient_progress before update on public.recipient_progress for each row execute function invitation_private.preserve_progress();

create function public.invitation_set_membership(p_actor uuid,p_profile text,p_user uuid,p_role text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 -- Profile row serializes last-owner checks across competing requests.
 perform 1 from public.invitation_profiles where id=p_profile for update;
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile and role='owner') then raise exception 'forbidden' using errcode='42501';end if;
 if p_role not in ('owner','editor','viewer','none') then raise exception 'invalid role';end if;
 if p_role<>'owner' and exists(select 1 from public.admin_memberships where user_id=p_user and profile_id=p_profile and role='owner')
  and (select count(*) from public.admin_memberships where profile_id=p_profile and role='owner')<=1 then raise exception 'cannot remove last owner';end if;
 if p_role='none' then delete from public.admin_memberships where user_id=p_user and profile_id=p_profile;
 else insert into public.admin_memberships(user_id,profile_id,role) values(p_user,p_profile,p_role) on conflict(user_id,profile_id) do update set role=excluded.role;
 end if;
 insert into public.admin_audit_events(actor_id,profile_id,action,changes) values(p_actor,p_profile,'membership',jsonb_build_object('user_id',p_user,'role',p_role));
 return true;
end; $$;
revoke all on function public.invitation_set_membership(uuid,text,uuid,text) from public,anon,authenticated;
grant execute on function public.invitation_set_membership(uuid,text,uuid,text) to service_role;
