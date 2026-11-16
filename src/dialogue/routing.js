import {inputOutcomes} from '../experience/input-outcomes.js';
export async function routeInput(node, message, signal) {
  try {
    const response = await fetch('/api/dialogue/route', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sceneId: node.sceneId, inputNodeId: node.id, message, locale: 'vi' }), signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]) });
    if (!response.ok) return {responseNodeId:node.fallbackNext,outcome:'http_error'};
    const data=await response.json();
    if(data.outcome!==undefined&&!Object.hasOwn(inputOutcomes,data.outcome))return {responseNodeId:node.fallbackNext,outcome:'invalid_response'};
    return typeof data.responseNodeId==='string'?{responseNodeId:data.responseNodeId,outcome:Object.hasOwn(inputOutcomes,data.outcome)&&data.outcome!=='cancelled'?data.outcome:(data.fallback?'uncertain':'classified')}:{responseNodeId:node.fallbackNext,outcome:'invalid_response'};
  } catch(error) { return {responseNodeId:node.fallbackNext,outcome:signal.aborted?'cancelled':error.name==='TimeoutError'?'timeout':'network_error'}; }
}
