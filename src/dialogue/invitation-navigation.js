export function postInvitationNodes(flow){
 const nodes=new Map(flow.nodes.map(n=>[n.id,n])),ids=new Set();
 const visit=id=>{if(ids.has(id)||!nodes.has(id))return;ids.add(id);const n=nodes.get(id);for(const to of n.options?.map(o=>o.next)??(n.next?[n.next]:[]))visit(to);};
 visit(flow.postInvitationStartNodeId);return ids;
}
export function invitationShortcutEdges(flow){
 if(!flow.postInvitationStartNodeId)return [];
 const post=postInvitationNodes(flow);
 return flow.nodes.filter(n=>n.id!==flow.invitationNodeId&&!post.has(n.id)&&n.next!==flow.invitationNodeId)
  .map(n=>({from:n.id,to:flow.invitationNodeId,optionId:'invitation_shortcut'}));
}
