const nodeTypes = new Set(['dialogue', 'choice', 'reveal', 'invitation', 'input', 'end']);

export function inspectDialogue(flow, characters = {}, banks = {}) {
  const errors = [];
  const warnings = [];
  if (!flow || !Array.isArray(flow.nodes) || flow.nodes.length === 0) {
    return { errors: ['nodes phải là mảng không rỗng'], warnings };
  }
  const byId = new Map();
  for (const node of flow.nodes) {
    if (!node || typeof node.id !== 'string' || !node.id.trim()) {
      errors.push('Node thiếu id hợp lệ');
      continue;
    }
    if (byId.has(node.id)) errors.push(`ID trùng: ${node.id}`);
    else byId.set(node.id, node);
  }
  for (const key of ['startNodeId', 'invitationNodeId']) {
    if (!byId.has(flow[key])) errors.push(`${key} không tồn tại: ${flow[key]}`);
  }
  if (byId.get(flow.invitationNodeId)?.type !== 'invitation') errors.push('invitationNodeId phải trỏ tới node invitation');
  if (flow.schemaVersion === '3.0') {
    for (const key of ['postInvitationStartNodeId', 'completionNodeId']) if (!byId.has(flow[key])) errors.push(`${key}: missing milestone`);
    if (!flow.contentRevision) errors.push('Missing contentRevision');
    if (byId.get(flow.completionNodeId)?.type !== 'end') errors.push('completionNodeId must be end');
    if (byId.get(flow.invitationNodeId)?.next !== flow.postInvitationStartNodeId) errors.push('invitation must lead to post invitation start');
  }

  for (const node of flow.nodes) {
    if (!node?.id) continue;
    if(node.variants!==undefined) {
      if(!Array.isArray(node.variants))errors.push(`${node.id}: variants must be an array`);
      else {
        const ids=new Set(),conditions=new Set();
        for(const variant of node.variants) {
          if(!variant.id||ids.has(variant.id)||typeof variant.text!=='string'||!variant.text.trim())errors.push(`${node.id}: invalid variant`);
          ids.add(variant.id);
          if(!Array.isArray(variant.whenVisited)||!variant.whenVisited.length)errors.push(`${node.id}: variant conditions required`);
          else for(const id of variant.whenVisited) {
            if(!byId.has(id)||conditions.has(id))errors.push(`${node.id}: invalid or overlapping variant condition ${id}`);
            conditions.add(id);
          }
          if(node.speakerId && !characters[node.speakerId]?.portraits?.[variant.portraitMood])errors.push(`${node.id}: variant mood unavailable`);
        }
      }
    }
    if (!nodeTypes.has(node.type)) errors.push(`${node.id}: type không hợp lệ`);
    if (node.type === 'dialogue' || node.type === 'choice') {
      if (!characters[node.speakerId]) errors.push(`${node.id}: speakerId không tồn tại: ${node.speakerId}`);
      if (typeof node.text !== 'string' || !node.text.trim()) errors.push(`${node.id}: text rỗng`);
    }
    if (node.type === 'dialogue' || node.type === 'reveal' || (node.type === 'invitation' && flow.completionNodeId)) {
      if (!byId.has(node.next)) errors.push(`${node.id}: next không tồn tại: ${node.next}`);
    }
    if (node.type === 'choice') {
      if (node.sceneId === 'post_invitation_rsvp') {
        const options = Array.isArray(node.options) ? node.options : [];
        const ids = options.map(o => o?.id).sort();
        if (ids.join(',') !== 'maybe,no,yes' || options.some(o => byId.get(o?.next)?.type !== 'dialogue')) errors.push(`${node.id}: RSVP must have yes/maybe/no dialogue replies`);
      }
      if (!Array.isArray(node.options) || node.options.length === 0) errors.push(`${node.id}: options phải là mảng không rỗng`);
      else {
        const optionIds = new Set();
        for (const option of node.options) {
          if (!option?.id || optionIds.has(option.id)) errors.push(`${node.id}: option id thiếu hoặc trùng: ${option?.id}`);
          if (option?.id) optionIds.add(option.id);
          if (typeof option?.label !== 'string' || !option.label.trim()) errors.push(`${node.id}: option thiếu label`);
          if (!byId.has(option?.next)) errors.push(`${node.id}: option ${option?.id} trỏ tới node không tồn tại: ${option?.next}`);
        }
      }
    }
    if (node.type === 'input') {
      const bank = banks[node.responseBankId];
      if (!bank || bank.inputNodeId !== node.id || node.sceneId !== node.responseBankId) errors.push(`${node.id}: bank/input/scene mismatch`);
      if (byId.get(node.back)?.type !== 'choice') errors.push(`${node.id}: invalid back target`);
      if (bank) {
        if (bank.fallbackNodeId !== node.fallbackNext) errors.push(`${node.id}: fallback mismatch`);
        if (!Array.isArray(bank.allowedResponseNodeIds) || !bank.allowedResponseNodeIds.length) errors.push(`${node.id}: empty allowlist`);
        for (const [id, target] of Object.entries(bank.responseNextOverrides ?? {})) {
          if (!bank.allowedResponseNodeIds?.includes(id) || !byId.has(target)) errors.push(`${node.id}: invalid response next override ${id}`);
        }
        for (const id of [...(bank.allowedResponseNodeIds ?? []), bank.fallbackNodeId]) {
          const reply = byId.get(id);
          if (!reply || reply.type !== 'dialogue' || reply.speakerId !== node.speakerId || reply.next !== (bank.responseNextOverrides?.[id] ?? bank.bridgeNodeId) || !byId.has(reply.next)) errors.push(`${node.id}: invalid response/bridge ${id}`);
        }
      }
    }
    if (node.type === 'invitation'  && !node.eventId) errors.push(`${node.id}: thiếu eventId`);
    if (node.type === 'end' && (node.next || node.options)) errors.push(`${node.id}: end must be terminal`);
    for (const text of [node.text, node.prompt, ...(Array.isArray(node.variants)?node.variants:[]).map(v=>v.text), ...(Array.isArray(node.options) ? node.options : []).map(o => o?.label)]) {
      if (typeof text !== 'string') continue;
      for (const token of text.matchAll(/\{\{([^}]+)\}\}/g)) if (!/^ceremonies\.[\w-]+\.(date|guestArrivalTime|ceremonyStartTime)$/.test(token[1])) errors.push(`${node.id}: unsupported token ${token[1]}`);
    }
    if (node.speakerId && characters[node.speakerId] && !characters[node.speakerId].portraits?.[node.portraitMood]) warnings.push(`${node.id}: mood falls back to neutral`);
  }

  const visited = new Set();
  const active = new Set();
  function visit(id) {
    if (!byId.has(id) || visited.has(id)) return;
    visited.add(id);
    active.add(id);
    const node = byId.get(id);
    const targets = node.type === 'input' ? [...(banks[node.responseBankId]?.allowedResponseNodeIds ?? []), node.fallbackNext] : node.type === 'choice' ? (Array.isArray(node.options) ? node.options : []).map(option => option?.next) : node.next ? [node.next] : [];
    for (const target of targets) {
      if (active.has(target)) warnings.push(`Chu kỳ có thể ngoài ý muốn: ${id} → ${target}`);
      else visit(target);
    }
    active.delete(id);
  }
  visit(flow.startNodeId);
  for (const id of byId.keys()) if (!visited.has(id)) warnings.push(`Node không thể đến từ startNodeId: ${id}`);
  const reaches = new Set([flow.completionNodeId ?? flow.invitationNodeId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of flow.nodes) {
      const targets = node.type === 'choice' ? (Array.isArray(node.options) ? node.options : []).map(o => o?.next) : node.type === 'input' ? [...(banks[node.responseBankId]?.allowedResponseNodeIds ?? []), node.fallbackNext] : node.next ? [node.next] : [];
      if (targets.length && targets.every(id => reaches.has(id)) && !reaches.has(node.id)) { reaches.add(node.id); changed = true; }
    }
  }
  for (const id of visited) if (!reaches.has(id)) errors.push(`${id}: no guaranteed path to ${flow.completionNodeId ? 'completion' : 'invitation'}`);
  if (flow.completionNodeId) {
    const pre = new Set();
    const walk = id => {
      if (id === flow.invitationNodeId || pre.has(id) || !byId.has(id)) return;
      pre.add(id);
      const n = byId.get(id);
      const targets = n.type === 'choice' ? (Array.isArray(n.options) ? n.options : []).map(o => o?.next) : n.type === 'input' ? [...(banks[n.responseBankId]?.allowedResponseNodeIds ?? []), n.fallbackNext] : n.next ? [n.next] : [];
      if (!targets.length || id === flow.postInvitationStartNodeId || id === flow.completionNodeId) errors.push(`${id}: pre dialogue bypasses invitation`);
      for (const target of targets) walk(target);
    };
    walk(flow.startNodeId);
  }
  return { errors, warnings };
}

export function validateDialogue(flow, characters) {
  return inspectDialogue(flow, characters).errors;
}
