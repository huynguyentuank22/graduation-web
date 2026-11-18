import test from 'node:test';
import assert from 'node:assert/strict';
import { historicalDialogue } from '../server/dialogue-history.js';
import { prepareFlow,defaultContext } from '../src/dialogue/personalization.js';

test('historical dialogue restores the exact pre-guestbook copy instead of using latest text',()=>{
 for(const profile of ['huy','lina'])for(const kind of ['friend','senior','junior']){
  const revision=`personalized-46d03627e5a2-3:${kind}`;
  const saved=historicalDialogue(profile,revision);assert.ok(saved);
  const flow=prepareFlow(saved.template,{...defaultContext(profile),dialogueType:kind});
  assert.equal(flow.contentRevision,revision);assert.ok(flow.nodes.find(n=>n.id==='greeting').text);
  assert.equal(flow.nodes.some(n=>n.id==='post_toolbar_wishes'),false);
 }
 assert.equal(historicalDialogue('huy','missing:friend'),null);
});
