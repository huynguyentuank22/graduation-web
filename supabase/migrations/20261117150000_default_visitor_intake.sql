-- Required name and relationship collected by the default-link intake form.
-- These fields stay inside the existing anonymous session and inherit its 90-day retention.
alter table public.anonymous_sessions
 add column viewer_name text,
 add column viewer_relation text;

alter table public.anonymous_sessions
 add constraint anonymous_sessions_viewer_name_check
 check(viewer_name is null or (btrim(viewer_name)<>'' and length(viewer_name)<=80)),
 add constraint anonymous_sessions_viewer_relation_check
 check(viewer_relation is null or viewer_relation in ('anh','chi','em','ban','thay'));

create index anonymous_sessions_profile_intake_time
 on public.anonymous_sessions(profile_id,started_at desc)
 where viewer_relation is not null;
