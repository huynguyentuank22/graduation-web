export async function routeInput(node, message, signal) {
  try {
    const response = await fetch('/api/dialogue/route', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sceneId: node.sceneId, inputNodeId: node.id, message, locale: 'vi' }), signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]) });
    if (!response.ok) return node.fallbackNext;
    return (await response.json()).responseNodeId ?? node.fallbackNext;
  } catch { return node.fallbackNext; }
}
