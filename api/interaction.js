import { endpoint, sameOrigin, bodyJson, rateLimit, fail, profileId } from '../server/http.js';
import { databaseConfig, supabaseClient } from '../server/supabase.js';
import { startVisit, hashVisitToken } from '../server/tracking.js';
import { normalizeMessage } from '../src/dialogue/input.js';
import { inputOutcomes } from '../src/experience/input-outcomes.js';

export default endpoint(async(req,res)=>{
 if(req.method!=='POST') fail(405,'POST required');sameOrigin(req);rateLimit(req,'interaction',180);
 if(!databaseConfig().tracking) fail(403,'Tracking disabled');
 const body=bodyJson(req,48000),profile=profileId();
 if(body.action==='start') return res.json(await startVisit(body,profile));
 if(!['events','anonymous-events'].includes(body.action)||typeof body.sessionId!=='string'||!/^[0-9a-f-]{36}$/i.test(body.sessionId)||typeof req.headers['x-visit-token']!=='string'||!/^[\w-]{43}$/.test(req.headers['x-visit-token'])) fail(400,'Invalid visit');
 if(!Array.isArray(body.events)||!body.events.length||body.events.length>50) fail(400,'Invalid events');
 for(const e of body.events) {
  const custom=e?.type==='custom_input';
  const detail=['node_view','input_result'].includes(e?.type);
  const allowed=detail?['eventId','sequence','type','fromNodeId','nodeId','details']:custom?['eventId','sequence','type','fromNodeId','nodeId','inputNodeId','inputText']:['eventId','sequence','type','fromNodeId','nodeId','optionId'];
  if(!e||!/^[0-9a-f-]{36}$/i.test(e.eventId)||!Number.isInteger(e.sequence)||e.sequence<1||!['transition','quick_view','custom_input','node_view','input_result'].includes(e.type)||typeof e.nodeId!=='string'||e.nodeId.length>100||typeof e.fromNodeId!=='string'||e.fromNodeId.length>100|| (e.optionId!==undefined&&(typeof e.optionId!=='string'||e.optionId.length>100))||Object.keys(e).some(k=>!allowed.includes(k))) fail(400,'Invalid event fields');
  if(detail&&(e.nodeId!==e.fromNodeId||!e.details||Array.isArray(e.details)||typeof e.details!=='object'||JSON.stringify(e.details).length>500))fail(400,'Invalid details');
  if(detail){const d=e.details;if(e.type==='node_view'?(Object.keys(d).length!==1||typeof d.sourceNodeId!=='string'||!d.sourceNodeId||d.sourceNodeId.length>100):(!/^[0-9a-f-]{36}$/i.test(d.inputEventId)||!Object.hasOwn(inputOutcomes,d.outcome)||Object.keys(d).some(k=>!['inputEventId','outcome','responseNodeId'].includes(k))||(d.outcome==='cancelled'?d.responseNodeId!==undefined:typeof d.responseNodeId!=='string'||!d.responseNodeId||d.responseNodeId.length>100)))fail(400,'Invalid observation fields');}
  if(custom&&(typeof e.inputNodeId!=='string'||!e.inputNodeId.length||e.inputNodeId.length>100||e.nodeId!==e.fromNodeId||typeof e.inputText!=='string'||normalizeMessage(e.inputText)!==e.inputText))fail(400,'Invalid custom input');
 }
 const {data,error}=await supabaseClient().rpc(body.action==='anonymous-events'?'invitation_ingest_anonymous_events':'invitation_ingest_events',{p_session:body.sessionId,p_profile:profile,p_token_hash:hashVisitToken(req.headers['x-visit-token']),p_events:body.events});
 if(error) fail(error.code==='42501'?403:error.code==='40001'||/sequence conflict|event conflict/.test(error.message)?409:400,'Event batch rejected');
 return res.json(data);
});
