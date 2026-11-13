const nodeTypes = new Set(['dialogue', 'choice', 'reveal', 'invitation', 'input']);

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

  for (const node of flow.nodes) {
    if (!node?.id) continue;
    if (!nodeTypes.has(node.type)) errors.push(`${node.id}: type không hợp lệ`);
    if (node.type === 'dialogue' || node.type === 'choice') {
      if (!characters[node.speakerId]) errors.push(`${node.id}: speakerId không tồn tại: ${node.speakerId}`);
      if (typeof node.text !== 'string' || !node.text.trim()) errors.push(`${node.id}: text rỗng`);
    }
    if (node.type === 'dialogue' || node.type === 'reveal') {
      if (!byId.has(node.next)) errors.push(`${node.id}: next không tồn tại: ${node.next}`);
    }
    if (node.type === 'choice') {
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
  }

  const visited = new Set();
  const active = new Set();
  function visit(id) {
    if (!byId.has(id) || visited.has(id)) return;
    visited.add(id);
    active.add(id);
    const node = byId.get(id);
    const targets = node.type === 'input' ? [...(banks[node.responseBankId]?.allowedResponseNodeIds ?? []), node.fallbackNext] : node.type === 'choice' ? (node.options ?? []).map(option => option?.next) : node.next ? [node.next] : [];
    for (const target of targets) {
      if (active.has(target)) warnings.push(`Chu kỳ có thể ngoài ý muốn: ${id} → ${target}`);
      else visit(target);
    }
    active.delete(id);
  }
  visit(flow.startNodeId);
  for (const id of byId.keys()) if (!visited.has(id)) warnings.push(`Node không thể đến từ startNodeId: ${id}`);
  const reaches = new Set([flow.invitationNodeId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of flow.nodes) {
      const targets = node.type === 'choice' ? (node.options ?? []).map(o => o.next) : node.type === 'input' ? [...(banks[node.responseBankId]?.allowedResponseNodeIds ?? []), node.fallbackNext] : node.next ? [node.next] : [];
      if (targets.length && targets.every(id => reaches.has(id)) && !reaches.has(node.id)) { reaches.add(node.id); changed = true; }
    }
  }
  for (const id of visited) if (!reaches.has(id)) errors.push(`${id}: no guaranteed path to invitation`);
  return { errors, warnings };
}

export function validateDialogue(flow, characters) {
  return inspectDialogue(flow, characters).errors;
}
