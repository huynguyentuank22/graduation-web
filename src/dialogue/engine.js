export function createDialogueEngine(flow, { initialNodeId = flow.startNodeId } = {}) {
  const nodes = new Map(flow.nodes.map(node => [node.id, node]));
  if (!nodes.has(initialNodeId)) throw new Error(`Node khởi đầu không tồn tại: ${initialNodeId}`);
  let currentNodeId = initialNodeId;
  let selectedChoiceId = null;
  const history = [initialNodeId];

  function goTo(id) {
    if (!nodes.has(id)) throw new Error(`Node đích không tồn tại: ${id}`);
    currentNodeId = id;
    history.push(id);
    return nodes.get(id);
  }

  return {
    current: () => nodes.get(currentNodeId),
    selectedChoice: () => selectedChoiceId,
    history: () => [...history],
    advance() {
      const node = nodes.get(currentNodeId);
      if (node.type !== 'dialogue' && node.type !== 'reveal') return false;
      goTo(node.next);
      return true;
    },
    choose(optionId) {
      const node = nodes.get(currentNodeId);
      if (node.type !== 'choice') return false;
      const option = node.options.find(item => item.id === optionId);
      if (!option) return false;
      selectedChoiceId = optionId;
      goTo(option.next);
      return true;
    },
    skip() { goTo(flow.invitationNodeId); },
    replay() {
      currentNodeId = flow.startNodeId;
      selectedChoiceId = null;
      history.length = 0;
      history.push(currentNodeId);
    }
  };
}
