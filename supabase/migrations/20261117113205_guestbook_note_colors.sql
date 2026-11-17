alter table public.graduation_wishes add column color text not null default 'yellow' check (color in ('blue','red','purple','yellow','pink'));
create or replace function public.invitation_wish_dto(w public.graduation_wishes,p_private boolean default false) returns jsonb
language sql immutable set search_path='' as $$
 select jsonb_build_object('id',w.id,'message',w.message,'color',w.color,'anonymous',w.anonymous,'author',case when w.anonymous then 'Ẩn danh' else w.display_name end,'createdAt',w.created_at,'updatedAt',w.updated_at)
 ||case when p_private then jsonb_build_object('displayName',w.display_name,'status',w.status,'version',w.version) else '{}'::jsonb end;
$$;
create or replace function public.invitation_wish_create(p_profile text,p_source text,p_hash text,p_nonce uuid,p_message text,p_anonymous boolean,p_name text,p_color text) returns jsonb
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
 insert into public.graduation_wishes(profile_id,message,anonymous,display_name,edit_token_hash,client_nonce,status,color)
 values(p_profile,p_message,p_anonymous,case when p_anonymous then null else p_name end,p_hash,p_nonce,'published',p_color) returning * into w;
 return public.invitation_wish_dto(w,true);
end $$;
create or replace function public.invitation_wish_edit(p_profile text,p_source text,p_hash text,p_id uuid,p_version integer,p_message text,p_anonymous boolean,p_name text,p_color text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes;
begin
 perform public.invitation_wish_limit(p_profile,p_source,'edit');
 select * into w from public.graduation_wishes where id=p_id and profile_id=p_profile for update;
 if not found then raise exception 'not found' using errcode='P0002'; end if;
 if p_hash is null or w.edit_token_hash<>p_hash then raise exception 'forbidden' using errcode='42501'; end if;
 if p_version is null or w.version<>p_version then raise exception 'version conflict' using errcode='PT409'; end if;
 update public.graduation_wishes set color=p_color,message=p_message,anonymous=p_anonymous,display_name=case when p_anonymous then null else p_name end,
  version=version+1,updated_at=now()
 where id=p_id returning * into w;
 return public.invitation_wish_dto(w,true);
end $$;

revoke all on function public.invitation_wish_create(text,text,text,uuid,text,boolean,text,text) from public,anon,authenticated;
revoke all on function public.invitation_wish_edit(text,text,text,uuid,integer,text,boolean,text,text) from public,anon,authenticated;
grant execute on function public.invitation_wish_create(text,text,text,uuid,text,boolean,text,text) to service_role;
grant execute on function public.invitation_wish_edit(text,text,text,uuid,integer,text,boolean,text,text) to service_role;
