-- Existing sessions retain their graph and gain only explicit pre-invitation shortcuts.
-- Backward reachability excludes post-invitation nodes in the validated acyclic graph.
do $$ declare target text; begin
 foreach target in array array['visit_sessions','anonymous_sessions'] loop
  execute format($sql$
   update public.%I s set graph_snapshot=jsonb_set(s.graph_snapshot,'{edges}',s.graph_snapshot->'edges'||(
    with recursive ancestors(id) as (
     select s.graph_snapshot->>'invitationNodeId'
     union
     select e->>'from' from ancestors a cross join lateral jsonb_array_elements(s.graph_snapshot->'edges') e where e->>'to'=a.id
    )
    select coalesce(jsonb_agg(jsonb_build_object('from',a.id,'to',s.graph_snapshot->>'invitationNodeId','optionId','invitation_shortcut')),'[]'::jsonb)
     from ancestors a where a.id<>s.graph_snapshot->>'invitationNodeId'
     and not exists(select 1 from jsonb_array_elements(s.graph_snapshot->'edges') e where e->>'from'=a.id and e->>'to'=s.graph_snapshot->>'invitationNodeId')
   )) where s.expires_at>now() and jsonb_typeof(s.graph_snapshot->'edges')='array' and s.graph_snapshot->>'invitationNodeId' is not null
  $sql$,target);
 end loop;
end $$;
