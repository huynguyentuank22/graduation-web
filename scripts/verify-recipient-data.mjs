import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { resolveRecipient } from '../server/recipient-context.js';
import { prepareFlow } from '../src/dialogue/personalization.js';
import { inspectDialogue } from '../src/dialogue/validate.js';
import { readProfileData } from '../server/profile.js';

const registry=JSON.parse(await readFile('private/recipients.json','utf8'));
let count=0;
for(const profile of ['huy','lina']) for(const code of Object.keys(registry.profiles[profile])) {
 const context=resolveRecipient(`?to=${code}`,profile,()=>registry);
 assert.equal(context.recipientKey,code);
 const flow=prepareFlow(readProfileData(`dialogues/${context.dialogueType}.vi.json`,profile),context);
 const greeting=flow.nodes.find(n=>n.id===flow.startNodeId).text;
 assert.ok(greeting.startsWith(context.dialogueType==='senior'?`Em chào ${context.tokens.name}.`:`Hello ${context.tokens.name}!`),'Greeting must use the approved name');
 if(context.dialogueType==='friend' && ['tui','tao','tôi','mình','tớ'].includes(context.tokens.self) && ['bạn','ông','bà','mày','cậu'].includes(context.tokens.address)) {
  assert.equal(context.tokens.recipientSelf,context.tokens.self,'Reciprocal friend guest must speak in their own voice');
  assert.equal(context.tokens.recipientAddress,context.tokens.address);
 }
 const invitation=flow.nodes.find(n=>n.id==='invite_question');
 assert.equal(invitation.options[0].label,`Chốt kèo luôn, ${context.tokens.recipientSelf} sẽ đến!`);
 assert.equal(invitation.options[1].label,`Để ${context.tokens.recipientSelf} xem thiệp trước nha!`);
 assert.deepEqual(inspectDialogue(flow,readProfileData('characters.json',profile),readProfileData('response-bank.vi.json',profile).banks).errors,[]);
 count++;
}
async function scan(folder) {
 for(const entry of await readdir(folder,{withFileTypes:true})) {
  const path=`${folder}/${entry.name}`;
  assert.ok(!['private','recipients.json','recipients.vi.json'].includes(entry.name),'Private registry must not enter static output');
  if(entry.isDirectory()) await scan(path);
  else if(/\.(json|js|html)$/.test(path)) {
   const text=await readFile(path,'utf8');
   for(const entries of Object.values(registry.profiles)) for(const person of Object.values(entries)) {
    // Match full registry records, not common first names or ordinary dialogue words.
    assert.ok(!text.includes(JSON.stringify(person)),'Registry record leaked into static output');
   }
  }
 }
}
await scan('dist');
console.log(`PASS ${count} real recipient contexts; static output excludes private registry`);
