-- A manual administrative marker, independent of copy/open/attendance events.
alter table public.recipients add column sent_at timestamptz;

create function public.invitation_mark_sent(p_actor uuid,p_profile text,p_id uuid,p_sent boolean,p_version integer)
returns public.recipients language plpgsql set search_path='' as $$
declare old_row public.recipients; new_row public.recipients;
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile and role in ('owner','editor')) then
  raise exception 'forbidden' using errcode='42501';
 end if;
 if p_sent is null or p_version is null then raise exception 'invalid marker'; end if;
 select * into old_row from public.recipients where id=p_id and profile_id=p_profile for update;
 if not found then raise exception 'recipient not found' using errcode='P0002'; end if;
 -- Lost-response retries do not change timestamps or create duplicate audit rows.
 if (old_row.sent_at is not null)=p_sent then return old_row; end if;
 if old_row.version<>p_version then raise exception 'version conflict' using errcode='P0001'; end if;
 update public.recipients set sent_at=case when p_sent then now() else null end,
  version=version+1,updated_at=now() where id=p_id returning * into new_row;
 insert into public.admin_audit_events(actor_id,profile_id,action,recipient_id,changes)
 values(p_actor,p_profile,'mark_sent',p_id,jsonb_build_object('before',old_row.sent_at,'after',new_row.sent_at));
 return new_row;
end; $$;
revoke all on function public.invitation_mark_sent(uuid,text,uuid,boolean,integer) from public,anon,authenticated;
grant execute on function public.invitation_mark_sent(uuid,text,uuid,boolean,integer) to service_role;
