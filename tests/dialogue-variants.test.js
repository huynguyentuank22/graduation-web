import test from 'node:test';
import assert from 'node:assert/strict';
import { readProfileData } from '../server/profile.js';
import { createDialogueEngine } from '../src/dialogue/engine.js';
import { createProgress } from '../src/experience/progress.js';
import { inspectDialogue } from '../src/dialogue/validate.js';
import { prepareFlow,defaultContext } from '../src/dialogue/personalization.js';
import { trackingGraph } from '../server/tracking.js';

for(const profile of ['huy','lina'])for(const kind of ['friend','senior','junior']){
 test(`${profile}/${kind}: workbook branches and endings survive reload`,()=>{
  const template=readProfileData(`dialogues/${kind}.vi.json`,profile);
  if(kind==='friend')assert.equal(template.nodes.find(n=>n.id==='invite_custom_day').portraitMood,'playful','ver4 date/detail reply uses playful');
  const flow=prepareFlow(template,{...defaultContext(profile),dialogueType:kind});
  const {banks}=readProfileData('response-bank.vi.json',profile);
  const routes={yes:['invite_yes','invite_custom_yes'],maybe:['invite_maybe','invite_custom_maybe','invite_custom_day','invite_custom_late'],no:['invite_custom_no','invite_custom_far'],default:['invite_custom_other','invite_custom_fallback',null]};
  const graph=trackingGraph(flow,banks);
  for(const [expected,invites] of Object.entries(routes))for(const invite of invites)for(const choice of ['yes','maybe','no']){
   const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
   let progress=createProgress(flow,profile,storage);
   let engine=createDialogueEngine(flow,{banks,initialNodeId:invite||flow.invitationNodeId});
   while(engine.current().id!==flow.invitationNodeId){assert.equal(engine.advance(),true);}
   progress.checkpoint(engine.current(),null,engine.history());
   progress=createProgress(flow,profile,storage);
   engine=createDialogueEngine(flow,{banks,initialNodeId:progress.get().currentNodeId,initialHistory:progress.get().routingHistory});
   assert.equal(engine.advance(),true);
   assert.equal(engine.current().sourceNodeId,`confirm_question_${expected}`);
   engine.choose(choice);
   assert.ok(graph.edges.some(e=>e.from===flow.postInvitationStartNodeId&&e.to===engine.current().id&&e.optionId===choice));
   let guard=0;
   while(engine.current().type!=='end'){
    assert.ok(guard++<20);
    progress.checkpoint(engine.current(),choice,engine.history());
    progress=createProgress(flow,profile,storage);
    engine=createDialogueEngine(flow,{banks,initialNodeId:progress.get().currentNodeId,initialHistory:progress.get().routingHistory});
    const from=engine.current().id;
    engine.advance();assert.ok(graph.edges.some(e=>e.from===from&&e.to===engine.current().id));
   }
   assert.equal(engine.current().sourceNodeId,`end_${choice}`);
   assert.equal(engine.current().portraitMood,{yes:'happy',maybe:'thoughtful',no:'neutral'}[choice]);
   assert.ok(!engine.current().text.includes('{{recipient.'));
   progress.checkpoint(engine.current(),choice,engine.history());
   assert.equal(progress.canSkip(),true);
   engine.replay();progress.checkpoint(engine.current(),null,engine.history());
   assert.deepEqual(progress.get().routingHistory,[]);
  }
  const bad=structuredClone(flow),question=bad.nodes.find(n=>n.id===flow.postInvitationStartNodeId);
  question.variants[0].whenVisited=['does-not-exist'];
  assert.ok(inspectDialogue(bad,readProfileData('characters.json',profile),banks).errors.some(e=>e.includes('variant condition')));
 });
}
