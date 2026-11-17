-- Owner decision: valid submissions go directly onto the board.
-- PT409 is an HTTP business conflict, not a retryable serialization failure.
alter table public.graduation_wishes alter column status set default 'published';
create or replace function public.invitation_wish_create(p_profile text,p_source text,p_hash text,p_nonce uuid,p_message text,p_anonymous boolean,p_name text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes;
begin
 if p_nonce is null or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid ownership' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_profile||p_nonce::text,1));
 select * into w from public.graduation_wishes where profile_id=p_profile and client_nonce=p_nonce;
 if found then
  if w.edit_token_hash<>p_hash then raise exception 'nonce conflict' using errcode='PT409'; end if;
  return public.invitation_wish_dto(w,true);
 end if;
 perform public.invitation_wish_limit(p_profile,p_source,'create');
 insert into public.graduation_wishes(profile_id,message,anonymous,display_name,edit_token_hash,client_nonce,status)
 values(p_profile,p_message,p_anonymous,case when p_anonymous then null else p_name end,p_hash,p_nonce,'published') returning * into w;
 return public.invitation_wish_dto(w,true);
end $$;
create or replace function public.invitation_wish_edit(p_profile text,p_source text,p_hash text,p_id uuid,p_version integer,p_message text,p_anonymous boolean,p_name text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes;
begin
 perform public.invitation_wish_limit(p_profile,p_source,'edit');
 select * into w from public.graduation_wishes where id=p_id and profile_id=p_profile for update;
 if not found then raise exception 'not found' using errcode='P0002'; end if;
 if p_hash is null or w.edit_token_hash<>p_hash then raise exception 'forbidden' using errcode='42501'; end if;
 if p_version is null or w.version<>p_version then raise exception 'version conflict' using errcode='PT409'; end if;
 update public.graduation_wishes set message=p_message,anonymous=p_anonymous,display_name=case when p_anonymous then null else p_name end,
  version=version+1,updated_at=now()
 where id=p_id returning * into w;
 return public.invitation_wish_dto(w,true);
end $$;
create or replace function public.invitation_wish_moderate(p_actor uuid,p_profile text,p_id uuid,p_version integer,p_status text,p_reason text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes; old_status text;
begin
 perform 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile and role in ('owner','editor') for share;
 if not found then raise exception 'forbidden' using errcode='42501'; end if;
 if p_status is null or p_status not in ('pending','published','hidden') or p_reason is null or char_length(p_reason)>300 then raise exception 'invalid moderation' using errcode='22023'; end if;
 select * into w from public.graduation_wishes where id=p_id and profile_id=p_profile for update;
 if not found then raise exception 'not found' using errcode='P0002'; end if;
 if p_version is null or w.version<>p_version then raise exception 'version conflict' using errcode='PT409'; end if;
 old_status:=w.status;
 update public.graduation_wishes set status=p_status,version=version+1,updated_at=now() where id=p_id returning * into w;
 insert into public.admin_audit_events(actor_id,profile_id,action,changes)
 values(p_actor,p_profile,'wish_moderate',jsonb_build_object('wishId',p_id,'before',old_status,'after',p_status,'version',w.version,'reason',p_reason));
 return public.invitation_wish_dto(w,true);
end $$;
