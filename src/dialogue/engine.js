import {postInvitationNodes} from './invitation-navigation.js';
export function createDialogueEngine(flow, { banks = {}, initialNodeId = flow.startNodeId, initialHistory = [], canSkip = () => !flow.completionNodeId, canOpenInvitation=()=>false } = {}) {
  const nodes = new Map(flow.nodes.map(n => [n.id, n]));
  if (!nodes.has(initialNodeId)) throw new Error('Unknown initial node');
  let currentId = initialNodeId;
  let selected = null;
  const selections = {};
  const history = [...initialHistory.filter(id=>nodes.has(id)), currentId];
  const post=postInvitationNodes(flow);
  const go = id => { if (!nodes.has(id)) throw new Error('Unknown target node'); currentId = id; history.push(id); };
  return {
    current: () => {
      const node=nodes.get(currentId);
      const variant=node.variants?.find(v=>v.whenVisited.some(id=>history.includes(id)));
      return variant?{...node,text:variant.text,portraitMood:variant.portraitMood,sourceNodeId:variant.id}:node;
    }, history: () => [...history], selectedChoice: () => selected,
    selections: () => ({ ...selections }),
    advance() { const n = nodes.get(currentId); if (!['dialogue', 'reveal', 'invitation'].includes(n.type) || !n.next) return false; go(n.next); return true; },
    choose(id) { const n = nodes.get(currentId); if (n.type !== 'choice') return false; const o = n.options.find(o => o.id === id); if (!o) return false; selected = id; selections[n.sceneId ?? n.id] = id; go(o.next); return true; },
    back() { const n = nodes.get(currentId); if (n.type !== 'input') return false; go(n.back); return true; },
    resolveCustomResponse(id) { const n = nodes.get(currentId); if (n.type !== 'input') return false; const b = banks[n.responseBankId]; go(b?.allowedResponseNodeIds.includes(id) ? id : n.fallbackNext); return true; },
    skip() { if (!canSkip()) return false; go(flow.invitationNodeId); return true; },
    openInvitation(){if(!canOpenInvitation()||post.has(currentId)||currentId===flow.invitationNodeId)return false;go(flow.invitationNodeId);return true;},
    replay() { currentId = flow.startNodeId; selected = null; for (const k of Object.keys(selections)) delete selections[k]; history.length = 0; history.push(currentId); }
  };
}
