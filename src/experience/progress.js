import {postInvitationNodes} from '../dialogue/invitation-navigation.js';
// Durable progress contains only graph checkpoints and the latest local answer.
export function createProgress(flow, profileId, storage, { recipientKey = 'default', progressKey = recipientKey } = {}) {
  if (!/^(?:default|[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(recipientKey) || recipientKey.length > 100) throw Error('Invalid recipient checkpoint key');
  if(typeof progressKey!=='string'||!progressKey.length||progressKey.length>120||!/^[a-z0-9-]+$/.test(progressKey))throw Error('Invalid progress key');
  const key = `graduation:v3:${profileId}:${progressKey}`;
  const nodes = new Map(flow.nodes.map(node => [node.id, node]));
  const routingIds=new Set(flow.nodes.flatMap(n=>(n.variants||[]).flatMap(v=>v.whenVisited)));
  const post = postInvitationNodes(flow);
  const phaseFor = id => id === flow.completionNodeId ? 'completed' : id === flow.invitationNodeId ? 'invitation_story' : post.has(id) ? 'post_dialogue' : nodes.get(id)?.type === 'reveal' ? 'envelope' : 'pre_dialogue';
  let state = { version: 3, profileId, recipientKey, flowRevision: flow.contentRevision,
    currentNodeId: flow.startNodeId, phase: phaseFor(flow.startNodeId), invitationOpened: false, experienceCompleted: false, lastPostChoice: null, routingHistory:[] };
  try {
    const saved = JSON.parse(storage?.getItem(key) ?? 'null');
    if (saved?.version === 3 && saved.profileId === profileId && saved.recipientKey === recipientKey && [flow.contentRevision,...(flow.compatibleContentRevisions||[])].includes(saved.flowRevision) && nodes.has(saved.currentNodeId)) {
      const n = nodes.get(saved.currentNodeId);
      if (saved.phase === phaseFor(n.id) && (!post.has(n.id) || saved.invitationOpened === true) && (n.id !== flow.completionNodeId || saved.experienceCompleted === true)) {
        state = { ...state, currentNodeId: n.type === 'input' ? n.back : n.id,
          phase: phaseFor(n.type === 'input' ? n.back : n.id),
          invitationOpened: saved.invitationOpened === true, experienceCompleted: saved.experienceCompleted === true,
          lastPostChoice: ['yes','maybe','no'].includes(saved.lastPostChoice) ? saved.lastPostChoice : null,
          routingHistory:Array.isArray(saved.routingHistory)?[...new Set(saved.routingHistory.filter(id=>routingIds.has(id)))]:[] };
      }
    }
  } catch { /* Storage unavailable or invalid: fresh in-memory experience. */ }
  return {
    get: () => ({ ...state }),
    canSkip: () => state.experienceCompleted,
    toolbarVisible: () => state.invitationOpened,
    isPost: id => post.has(id),
    checkpoint(node, choice, history) {
      if(history)state.routingHistory=[...new Set(history.filter(id=>routingIds.has(id)))];
      state.currentNodeId = node.type === 'input' ? node.back : node.id;
      state.phase = phaseFor(state.currentNodeId);
      if (post.has(node.id)) state.invitationOpened = true;
      if (node.id === flow.completionNodeId) state.experienceCompleted = true;
      if (choice && ['yes','maybe','no'].includes(choice)) state.lastPostChoice = choice;
      try { storage?.setItem(key, JSON.stringify(state)); } catch { /* Memory fallback. */ }
    }
  };
}
