-- Owner approved 90-day detailed history; recipient records/summary remain.
create function invitation_private.prune_history() returns jsonb language plpgsql security invoker set search_path='' as $$
declare event_count integer;session_count integer;audit_count integer;
begin
 delete from public.interaction_events where received_at<now()-interval '90 days';get diagnostics event_count=row_count;
 delete from public.visit_sessions s where s.last_seen_at<now()-interval '90 days'
  and not exists(select 1 from public.recipient_progress p where p.first_completed_session_id=s.id);
 get diagnostics session_count=row_count;
 -- Retain only minimal provenance for the immutable first-completion summary.
 update public.visit_sessions set graph_snapshot='{}',token_hash=repeat('0',64),current_node_id='retained-summary',last_sequence=0,expires_at=least(expires_at,now())
  where last_seen_at<now()-interval '90 days';
 delete from public.admin_audit_events where created_at<now()-interval '90 days';get diagnostics audit_count=row_count;
 return jsonb_build_object('events',event_count,'sessions',session_count,'audit',audit_count);
end; $$;
revoke all on function invitation_private.prune_history() from public,anon,authenticated;
grant execute on function invitation_private.prune_history() to service_role;

-- Hosted Supabase provides pg_cron; embedded test Postgres need not provide it.
do $$ begin
 if exists(select 1 from pg_available_extensions where name='pg_cron') then
  create extension if not exists pg_cron;
  perform cron.schedule('graduation-history-retention','0 20 * * *','select invitation_private.prune_history();');
 end if;
end; $$;
