-- Optional display date for admin-created notes; audit time remains the real write time.
create function public.invitation_wish_admin_create_at(p_actor uuid,p_profile text,p_nonce uuid,p_hash text,p_message text,p_anonymous boolean,p_name text,p_color text,p_created_at timestamptz) returns jsonb
language plpgsql set search_path='' as $$
declare existed boolean; output jsonb; w public.graduation_wishes;
begin
 if p_created_at is null or not isfinite(p_created_at) then raise exception 'invalid display time' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_profile||p_nonce::text,1));
 select exists(select 1 from public.graduation_wishes where profile_id=p_profile and client_nonce=p_nonce) into existed;
 output:=public.invitation_wish_admin_create(p_actor,p_profile,p_nonce,p_hash,p_message,p_anonymous,p_name,p_color);
 if not existed then
  update public.graduation_wishes set created_at=p_created_at where profile_id=p_profile and id=(output->>'id')::uuid returning * into w;
  update public.admin_audit_events set changes=changes||jsonb_build_object('displayCreatedAt',p_created_at)
   where actor_id=p_actor and profile_id=p_profile and action='wish_create' and changes->>'wishId'=w.id::text;
  output:=public.invitation_wish_dto(w,true);
 end if;
 return output;
end $$;
revoke all on function public.invitation_wish_admin_create_at(uuid,text,uuid,text,text,boolean,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.invitation_wish_admin_create_at(uuid,text,uuid,text,text,boolean,text,text,timestamptz) to service_role;
