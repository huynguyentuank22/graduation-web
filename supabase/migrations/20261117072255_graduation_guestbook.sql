-- Guestbook content is independent from recipient identities and tracking retention.
create table public.graduation_wishes (
 id uuid primary key default gen_random_uuid(),
 profile_id text not null references public.invitation_profiles(id),
 message text not null check(char_length(message) between 2 and 500 and message=btrim(message) and message=normalize(message,NFC) and array_length(string_to_array(message,E'\n'),1)<=8 and message !~ '[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]'),
 anonymous boolean not null,
 display_name text,
 status text not null default 'pending' check(status in ('pending','published','hidden')),
 version integer not null default 1 check(version>0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 edit_token_hash text not null check(edit_token_hash ~ '^[a-f0-9]{64}$'),
 client_nonce uuid not null,
 check((anonymous and display_name is null) or (not anonymous and char_length(display_name) between 1 and 80 and display_name=btrim(display_name) and display_name=normalize(display_name,NFC) and display_name !~ '[[:cntrl:]]')),
 unique(profile_id,client_nonce)
);
create index wishes_profile_status_order on public.graduation_wishes(profile_id,status,created_at desc,id desc);
create table public.wish_rate_limits (
 profile_id text not null references public.invitation_profiles(id), source_hash text not null check(source_hash ~ '^[a-f0-9]{64}$'),
 bucket text not null check(bucket in ('read','create','edit','mine')), window_start timestamptz not null,
 last_at timestamptz not null, count integer not null,
 primary key(profile_id,source_hash,bucket)
);
create index wish_rate_expiry on public.wish_rate_limits(last_at);
alter table public.graduation_wishes enable row level security;
alter table public.wish_rate_limits enable row level security;
revoke all on public.graduation_wishes,public.wish_rate_limits from public,anon,authenticated;
grant all on public.graduation_wishes,public.wish_rate_limits to service_role;

-- Invoker functions are service-only. No elevated public SECURITY DEFINER API.
create function public.invitation_wish_limit(p_profile text,p_source text,p_bucket text) returns void
language plpgsql set search_path='' as $$
declare r public.wish_rate_limits; maximum integer; seconds integer;
begin
 if p_profile not in ('huy','lina') or p_source is null or p_source !~ '^[a-f0-9]{64}$' or p_bucket not in ('read','create','edit','mine') or p_bucket is null then raise exception 'invalid quota' using errcode='22023'; end if;
 maximum:=case p_bucket when 'create' then 3 when 'edit' then 20 when 'mine' then 60 else 120 end;
 seconds:=case when p_bucket='create' then 600 else 60 end;
 perform pg_advisory_xact_lock(hashtextextended(p_profile||p_source||p_bucket,0));
 delete from public.wish_rate_limits where last_at<now()-interval '1 day';
 select * into r from public.wish_rate_limits where profile_id=p_profile and source_hash=p_source and bucket=p_bucket for update;
 if found and r.window_start>now()-make_interval(secs=>seconds) then
  if r.count>=maximum or (p_bucket='create' and r.last_at>now()-interval '30 seconds') then raise exception 'rate exceeded' using errcode='P0429'; end if;
  update public.wish_rate_limits set count=count+1,last_at=now() where profile_id=p_profile and source_hash=p_source and bucket=p_bucket;
 else
  insert into public.wish_rate_limits values(p_profile,p_source,p_bucket,now(),now(),1)
   on conflict(profile_id,source_hash,bucket) do update set count=1,window_start=now(),last_at=now();
 end if;
end $$;

create function public.invitation_wish_dto(w public.graduation_wishes,p_private boolean default false) returns jsonb
language sql immutable set search_path='' as $$
 select jsonb_build_object('id',w.id,'message',w.message,'anonymous',w.anonymous,'author',case when w.anonymous then 'Ẩn danh' else w.display_name end,'createdAt',w.created_at,'updatedAt',w.updated_at)
 ||case when p_private then jsonb_build_object('displayName',w.display_name,'status',w.status,'version',w.version) else '{}'::jsonb end;
$$;
create function public.invitation_wish_create(p_profile text,p_source text,p_hash text,p_nonce uuid,p_message text,p_anonymous boolean,p_name text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes;
begin
 if p_nonce is null or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid ownership' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_profile||p_nonce::text,1));
 select * into w from public.graduation_wishes where profile_id=p_profile and client_nonce=p_nonce;
 if found then
  if w.edit_token_hash<>p_hash then raise exception 'nonce conflict' using errcode='40001'; end if;
  return public.invitation_wish_dto(w,true);
 end if;
 perform public.invitation_wish_limit(p_profile,p_source,'create');
 insert into public.graduation_wishes(profile_id,message,anonymous,display_name,edit_token_hash,client_nonce,status)
 values(p_profile,p_message,p_anonymous,case when p_anonymous then null else p_name end,p_hash,p_nonce,'pending') returning * into w;
 return public.invitation_wish_dto(w,true);
end $$;
create function public.invitation_wish_mine(p_profile text,p_source text,p_hash text,p_id uuid) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes;
begin
 perform public.invitation_wish_limit(p_profile,p_source,'mine');
 select * into w from public.graduation_wishes where id=p_id and profile_id=p_profile;
 if not found then raise exception 'not found' using errcode='P0002'; end if;
 if p_hash is null or w.edit_token_hash<>p_hash then raise exception 'forbidden' using errcode='42501'; end if;
 return public.invitation_wish_dto(w,true);
end $$;
create function public.invitation_wish_edit(p_profile text,p_source text,p_hash text,p_id uuid,p_version integer,p_message text,p_anonymous boolean,p_name text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes;
begin
 perform public.invitation_wish_limit(p_profile,p_source,'edit');
 select * into w from public.graduation_wishes where id=p_id and profile_id=p_profile for update;
 if not found then raise exception 'not found' using errcode='P0002'; end if;
 if p_hash is null or w.edit_token_hash<>p_hash then raise exception 'forbidden' using errcode='42501'; end if;
 if p_version is null or w.version<>p_version then raise exception 'version conflict' using errcode='40001'; end if;
 update public.graduation_wishes set message=p_message,anonymous=p_anonymous,display_name=case when p_anonymous then null else p_name end,
  status=case when status='hidden' then 'hidden' else 'pending' end,version=version+1,updated_at=now()
 where id=p_id returning * into w;
 return public.invitation_wish_dto(w,true);
end $$;
create function public.invitation_wish_list(p_profile text,p_limit integer,p_time timestamptz default null,p_id uuid default null) returns jsonb
language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(public.invitation_wish_dto(w,false) order by w.created_at desc,w.id desc),'[]'::jsonb)
 from (select * from public.graduation_wishes where profile_id=p_profile and status='published' and (p_time is null or (created_at,id)<(p_time,p_id)) order by created_at desc,id desc limit least(greatest(p_limit,1),31)) w;
$$;
create function public.invitation_wish_admin_list(p_actor uuid,p_profile text,p_status text,p_limit integer,p_time timestamptz default null,p_id uuid default null) returns jsonb
language plpgsql stable set search_path='' as $$
declare output jsonb;
begin
 if not exists(select 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile) then raise exception 'forbidden' using errcode='42501'; end if;
 select coalesce(jsonb_agg(public.invitation_wish_dto(w,true) order by w.created_at desc,w.id desc),'[]'::jsonb) into output
 from (select * from public.graduation_wishes where profile_id=p_profile and (p_status is null or status=p_status) and (p_time is null or (created_at,id)<(p_time,p_id)) order by created_at desc,id desc limit least(greatest(p_limit,1),31)) w;
 return output;
end $$;
create function public.invitation_wish_moderate(p_actor uuid,p_profile text,p_id uuid,p_version integer,p_status text,p_reason text) returns jsonb
language plpgsql set search_path='' as $$
declare w public.graduation_wishes; old_status text;
begin
 -- Row lock prevents membership revocation racing authorization + mutation.
 perform 1 from public.admin_memberships where user_id=p_actor and profile_id=p_profile and role in ('owner','editor') for share;
 if not found then raise exception 'forbidden' using errcode='42501'; end if;
 if p_status is null or p_status not in ('pending','published','hidden') or p_reason is null or char_length(p_reason)>300 then raise exception 'invalid moderation' using errcode='22023'; end if;
 select * into w from public.graduation_wishes where id=p_id and profile_id=p_profile for update;
 if not found then raise exception 'not found' using errcode='P0002'; end if;
 if p_version is null or w.version<>p_version then raise exception 'version conflict' using errcode='40001'; end if;
 old_status:=w.status;
 update public.graduation_wishes set status=p_status,version=version+1,updated_at=now() where id=p_id returning * into w;
 insert into public.admin_audit_events(actor_id,profile_id,action,changes)
 values(p_actor,p_profile,'wish_moderate',jsonb_build_object('wishId',p_id,'before',old_status,'after',p_status,'version',w.version,'reason',p_reason));
 return public.invitation_wish_dto(w,true);
end $$;

-- Revoke defaults for every new function including DTO helper.
do $$ declare f record; begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'invitation_wish_%'
 loop execute format('revoke all on function %s from public,anon,authenticated',f.signature); execute format('grant execute on function %s to service_role',f.signature); end loop;
end $$;
-- No dependency on cron in clean/test databases; hosted cron cleans idle limiter rows.
do $$ begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
  perform cron.schedule('guestbook-rate-cleanup','17 * * * *',$job$delete from public.wish_rate_limits where last_at<now()-interval '1 day'$job$);
 end if;
end $$;
