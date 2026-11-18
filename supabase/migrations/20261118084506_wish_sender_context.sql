-- Private provenance, never part of the public or capability-owner DTO.
alter table public.graduation_wishes add column sender_context jsonb
 check(sender_context is null or (
  jsonb_typeof(sender_context)='object'
  and sender_context ?& array['source','name']
  and sender_context->>'source' in ('default','recipient')
  and jsonb_typeof(sender_context->'name')='string'
  and length(btrim(sender_context->>'name')) between 1 and 160
  and length(coalesce(sender_context->>'relation',''))<=160
  and (sender_context - array['source','name','relation','recipientCode']) = '{}'::jsonb
 ));

create function public.invitation_wish_create_with_sender(p_profile text,p_source text,p_hash text,p_nonce uuid,p_message text,p_anonymous boolean,p_name text,p_color text,p_sender jsonb) returns jsonb
language plpgsql set search_path='' as $$
declare existed boolean; output jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_profile||p_nonce::text,1));
 select exists(select 1 from public.graduation_wishes where profile_id=p_profile and client_nonce=p_nonce) into existed;
 output:=public.invitation_wish_create(p_profile,p_source,p_hash,p_nonce,p_message,p_anonymous,p_name,p_color);
 if not existed then
  update public.graduation_wishes set sender_context=p_sender where profile_id=p_profile and id=(output->>'id')::uuid;
 end if;
 return output;
end $$;
revoke all on function public.invitation_wish_create_with_sender(text,text,text,uuid,text,boolean,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.invitation_wish_create_with_sender(text,text,text,uuid,text,boolean,text,text,jsonb) to service_role;

create or replace function public.invitation_wish_admin_list(p_actor uuid,p_profile text,p_status text,p_limit integer,p_time timestamptz default null,p_id uuid default null) returns jsonb
language plpgsql stable set search_path='' as $$
declare output jsonb;
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile) then raise exception 'forbidden' using errcode='42501'; end if;
 select coalesce(jsonb_agg(public.invitation_wish_dto(w,true)||jsonb_build_object('senderContext',w.sender_context) order by w.created_at desc,w.id desc),'[]'::jsonb) into output
 from (select * from public.graduation_wishes where profile_id=p_profile and (p_status is null or status=p_status) and (p_time is null or (created_at,id)<(p_time,p_id)) order by created_at desc,id desc limit least(greatest(p_limit,1),31)) w;
 return output;
end $$;
