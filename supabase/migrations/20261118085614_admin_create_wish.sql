create function public.invitation_wish_admin_create(p_actor uuid,p_profile text,p_nonce uuid,p_hash text,p_message text,p_anonymous boolean,p_name text,p_color text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes;
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile and role in ('owner','editor')) then raise exception 'forbidden' using errcode='42501'; end if;
 if p_nonce is null or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid request' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_profile||p_nonce::text,1));
 select * into w from public.graduation_wishes where profile_id=p_profile and client_nonce=p_nonce;
 if found then
  if w.edit_token_hash<>p_hash then raise exception 'nonce conflict' using errcode='PT409'; end if;
  return public.invitation_wish_dto(w,true);
 end if;
 insert into public.graduation_wishes(profile_id,message,anonymous,display_name,edit_token_hash,client_nonce,status,color)
 values(p_profile,p_message,p_anonymous,case when p_anonymous then null else p_name end,p_hash,p_nonce,'published',p_color) returning * into w;
 insert into public.admin_audit_events(actor_id,profile_id,action,changes)
 values(p_actor,p_profile,'wish_create',jsonb_build_object('wishId',w.id,'message',w.message,'author',case when w.anonymous then 'Ẩn danh' else w.display_name end));
 return public.invitation_wish_dto(w,true);
end $$;
revoke all on function public.invitation_wish_admin_create(uuid,text,uuid,text,text,boolean,text,text) from public,anon,authenticated;
grant execute on function public.invitation_wish_admin_create(uuid,text,uuid,text,text,boolean,text,text) to service_role;

create or replace function public.invitation_wish_admin_list(p_actor uuid,p_profile text,p_status text,p_limit integer,p_time timestamptz default null,p_id uuid default null) returns jsonb
language plpgsql stable set search_path='' as $$
declare output jsonb;
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile) then raise exception 'forbidden' using errcode='42501'; end if;
 select coalesce(jsonb_agg(public.invitation_wish_dto(w,true)||jsonb_build_object('senderContext',w.sender_context,'createdByAdmin',exists(select 1 from public.admin_audit_events a where a.profile_id=p_profile and a.action='wish_create' and a.changes->>'wishId'=w.id::text)) order by w.created_at desc,w.id desc),'[]'::jsonb) into output
 from (select * from public.graduation_wishes where profile_id=p_profile and (p_status is null or status=p_status) and (p_time is null or (created_at,id)<(p_time,p_id)) order by created_at desc,id desc limit least(greatest(p_limit,1),31)) w;
 return output;
end $$;
