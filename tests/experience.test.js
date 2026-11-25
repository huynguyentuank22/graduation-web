import test from 'node:test';
import assert from 'node:assert/strict';
import { readProfileData } from '../server/profile.js';
import { createProgress } from '../src/experience/progress.js';
import { createDialogueEngine } from '../src/dialogue/engine.js';
import { inspectDialogue } from '../src/dialogue/validate.js';

const memory = () => { const data=new Map(); return { getItem:k=>data.get(k)??null, setItem:(k,v)=>data.set(k,v) }; };
test('toolbar continuation is gated and preserves pre-invitation history without skipping post dialogue',()=>{
 for(const profile of ['huy','lina'])for(const kind of ['friend','senior','junior']){
  const flow=readProfileData(`dialogues/${kind}.vi.json`,profile),{banks}=readProfileData('response-bank.vi.json',profile);
  let permitted=false;const engine=createDialogueEngine(flow,{banks,canOpenInvitation:()=>permitted});
  assert.equal(engine.openInvitation(),false);assert.equal(engine.current().id,flow.startNodeId);
  permitted=true;assert.equal(engine.openInvitation(),true);assert.equal(engine.current().id,flow.invitationNodeId);
  assert.equal(engine.advance(),true);assert.equal(engine.current().id,flow.postInvitationStartNodeId);
  assert.ok(engine.history().includes(flow.startNodeId));assert.equal(engine.openInvitation(),false);
 }
});
for (const profile of ['huy','lina']) {
  const flow=readProfileData('conversation.vi.json',profile);
  const characters=readProfileData('characters.json',profile);
  const {banks}=readProfileData('response-bank.vi.json',profile);
  test(`${profile}: all post answers converge, complete only at end and persist replay entitlement`,()=>{
    for(const choice of ['yes','maybe','no']) {
      const storage=memory(), progress=createProgress(flow,profile,storage);
      const engine=createDialogueEngine(flow,{banks,initialNodeId:flow.invitationNodeId,canSkip:progress.canSkip});
      assert.equal(engine.skip(),false);
      progress.checkpoint(engine.current()); assert.equal(progress.toolbarVisible(),false);
      engine.advance(); progress.checkpoint(engine.current()); assert.equal(progress.toolbarVisible(),true);
      while(engine.current().type==='dialogue') engine.advance();
      assert.deepEqual(engine.current().options.map(o=>o.id),['yes','maybe','no']);
      engine.choose(choice); progress.checkpoint(engine.current(),choice);
      assert.equal(engine.current().portraitMood,{yes:'happy',maybe:'thoughtful',no:'neutral'}[choice]);
      for(let guard=0;engine.current().type!=='end';guard++) {
        assert.ok(guard<30); assert.equal(progress.canSkip(),false);
        engine.advance(); progress.checkpoint(engine.current());
      }
      assert.equal(engine.advance(),false); assert.equal(progress.canSkip(),true);
      const restored=createProgress(flow,profile,storage);
      assert.equal(restored.get().currentNodeId,flow.completionNodeId);
      assert.equal(restored.get().lastPostChoice,choice);
      engine.replay(); progress.checkpoint(engine.current()); assert.equal(progress.canSkip(),true);
      assert.equal(engine.skip(),true);
      const other=createProgress(flow,profile==='huy'?'lina':'huy',storage); assert.equal(other.canSkip(),false);
    }
  });
  test(`${profile}: revision, broken storage and input restore fail safely`,()=>{
    const storage=memory(), p=createProgress(flow,profile,storage);
    p.checkpoint(flow.nodes.find(n=>n.type==='input'));
    assert.equal(flow.nodes.find(n=>n.id===createProgress(flow,profile,storage).get().currentNodeId).type,'choice');
    p.checkpoint(flow.nodes.find(n=>n.id===flow.completionNodeId));
    assert.equal(createProgress({...flow,contentRevision:'new'},profile,storage).canSkip(),false);
    const key=`graduation:v3:${profile}:default`;
    const saved=JSON.parse(storage.getItem(key));
    for(const patch of [{currentNodeId:'deleted'}, {phase:'pre_dialogue'}, {experienceCompleted:false}, {profileId:'foreign'}, {version:2}]) {
      storage.setItem(key,JSON.stringify({...saved,...patch}));
      assert.equal(createProgress(flow,profile,storage).get().currentNodeId,flow.startNodeId);
    }
    storage.setItem(key,'broken json'); assert.equal(createProgress(flow,profile,storage).canSkip(),false);
    const broken={getItem(){throw Error('denied');},setItem(){throw Error('full');}};
    const fallback=createProgress(flow,profile,broken); assert.doesNotThrow(()=>fallback.checkpoint(flow.nodes[0]));
  });
  test(`${profile}: validator accepts inserted post nodes, rejects milestone bypass and malformed RSVP`,()=>{
    const extended=structuredClone(flow), entry=extended.nodes.find(n=>n.id===flow.postInvitationStartNodeId);
    extended.nodes.push({...entry,id:'inserted',next:entry.next}); entry.next='inserted';
    assert.deepEqual(inspectDialogue(extended,characters,banks).errors,[]);
    const bad=structuredClone(flow); bad.nodes.find(n=>n.id===bad.startNodeId).options[0].next=bad.postInvitationStartNodeId;
    assert.ok(inspectDialogue(bad,characters,banks).errors.some(e=>e.includes('bypasses')));
    const malformed=structuredClone(flow); malformed.nodes.find(n=>n.sceneId==='post_invitation_rsvp').options.pop();
    assert.ok(inspectDialogue(malformed,characters,banks).errors.length);
    malformed.nodes.find(n=>n.sceneId==='post_invitation_rsvp').options={};
    assert.ok(inspectDialogue(malformed,characters,banks).errors.length);
    const parking=readProfileData('parking.vi.json',profile);
    assert.equal(parking.locations.length,5);
    const athena=parking.locations.find(location=>location.id==='athena-hotel');
    assert.equal(athena.priceVnd,5000);
    assert.equal(athena.mapsUrl,'https://maps.app.goo.gl/eMoLJNA72Fw9ou9c9');
    assert.equal(athena.hours,'24/24');
    assert.deepEqual(parking.locations.map(p=>p.priceVnd),[2000,null,2000,null,5000]);
    assert.equal(new Set(parking.locations.map(p=>p.id)).size,parking.locations.length);
    assert.ok(parking.locations.every(p=>p.mapsUrl.startsWith('https://maps.app.goo.gl/') && p.source==='owner-provided' && p.verifiedAt===null));
  });
}
