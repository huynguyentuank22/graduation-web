import test from 'node:test';
import assert from 'node:assert/strict';
import { readProfileData } from '../server/profile.js';
import { resolveRecipient } from '../server/recipient-context.js';
import { defaultContext, defaultVisitorContext, normalizeDefaultVisitorName, prepareFlow, invitationRecipientText } from '../src/dialogue/personalization.js';
import { createDialogueEngine } from '../src/dialogue/engine.js';
import { inspectDialogue } from '../src/dialogue/validate.js';
import { createProgress } from '../src/experience/progress.js';
import handler from '../api/invitation-context.js';
import { recipientLinks, linksCsv } from '../scripts/export-recipient-links.mjs';

const people={senior:{name:'Chị Test',self:'em',address:'chị',recipientSelf:'chị',recipientAddress:'em',dialogueType:'senior'},
 junior:{name:'Em Test',self:'anh',address:'em',recipientSelf:'em',recipientAddress:'anh',dialogueType:'junior'},
 friend:{name:'Bạn Test',self:'tao',address:'mày',recipientSelf:'mày',recipientAddress:'tao',dialogueType:'friend'}};
const registry={schemaVersion:'1.0',profiles:{huy:people,lina:{...people,junior:{...people.junior,self:'chị',recipientAddress:'chị'}}}};
const read=()=>registry;

test('invitation uses greeting name only at explicit placeholders, with default fallback',()=>{
 for(const profile of ['huy','lina']) {
  const ui=readProfileData('ui.vi.json',profile), event=readProfileData('event.json',profile);
  for(const kind of ['friend','senior','junior']) {
   const context=resolveRecipient(`?to=${kind}`,profile,read);
   assert.equal(invitationRecipientText(ui.invitationEyebrow,context),`Thân mời ${context.tokens.name} đến chung vui`);
   assert.equal(invitationRecipientText(event.note,context),`Rất mong được gặp ${context.tokens.name} trong dịp đặc biệt này!`);
   if(profile==='huy') assert.equal(invitationRecipientText(ui.chooseCeremony,context),`${context.tokens.address[0].toLocaleUpperCase('vi-VN')+context.tokens.address.slice(1)} ghé buổi nào thuận tiện cũng được, Huy đều có mặt để đón ${context.tokens.name}.`);
   else {
    const intro=invitationRecipientText(ui.chooseCeremony,context);
    assert.ok(!intro.includes('{{recipient.name}}'));
    assert.equal(intro,`Sự hiện diện của ${context.tokens.address} đến chung vui là niềm hạnh phúc rất lớn đối với Vân!`);
   }
  }
  assert.equal(invitationRecipientText(ui.invitationEyebrow,defaultContext(profile)),'Thân mời bạn đến chung vui');
 }
 assert.equal(invitationRecipientText('{{recipient.name}}',{}),'Bạn');
 assert.equal(invitationRecipientText('{{recipient.name}}',{tokens:{name:'<b>A & B</b>'}}),'<b>A & B</b>');
});

test('default visitor intake requires a normalized name and maps relationships to the right graph and pronouns',()=>{
 assert.equal(normalizeDefaultVisitorName('  QA   Visitor  '),'QA Visitor');
 assert.equal(normalizeDefaultVisitorName('  '),null);
 assert.throws(()=>normalizeDefaultVisitorName('x'.repeat(81)));
 for(const profile of ['huy','lina'])for(const [relation,type,address,hostSelf,guestSelf,guestAddress] of [
  ['anh','senior','anh','em','anh','em'],['chi','senior','chị','em','chị','em'],
  ['em','junior','em',profile==='huy'?'anh':'chị','em',profile==='huy'?'anh':'chị'],
  ['ban','friend','bạn','tui','tui','bạn'],['thay','senior','thầy','em','thầy','em']
 ]) {
  const context=defaultVisitorContext(profile,{name:'  QA   Visitor ',relation});
  assert.equal(context.dialogueType,type,`${profile}/${relation}`);
  assert.equal(context.viewerName,'QA Visitor');assert.equal(context.viewerRelation,relation);
  assert.deepEqual(context.tokens,{name:'QA Visitor',self:hostSelf,address,recipientSelf:guestSelf,recipientAddress:guestAddress});
  const template=readProfileData(`dialogues/${type}.vi.json`,profile);
  assert.equal(prepareFlow(template,context).dialogueType,type);
 }
 assert.throws(()=>defaultVisitorContext('huy',{name:'QA',relation:'teacher'}));
});

test('UI addresses use sender-to-recipient pronouns with sentence capitalization and safe fallback',()=>{
 for(const profile of ['huy','lina'])for(const address of ['chị','em','mày','mẹ','thầy','anh chị','bạn']){
  const context={tokens:{address,name:'Tên Test',recipientSelf:'WRONG ROLE'}};
  const ui=readProfileData('ui.vi.json',profile),capital=address[0].toLocaleUpperCase('vi-VN')+address.slice(1);
  assert.equal(invitationRecipientText(ui.inputLabel,context),`Câu trả lời của ${address} (tối đa 200 ký tự)`);
  assert.equal(invitationRecipientText(ui.invalidInput,context),`${capital} nhập từ 1 đến 200 ký tự nha!`);
  assert.ok(!invitationRecipientText(ui.chooseCeremony,context).includes('{{'));
  assert.equal(invitationRecipientText(ui.inputLabel,{}),'Câu trả lời của bạn (tối đa 200 ký tự)');
  assert.equal(invitationRecipientText(ui.invalidInput,{}),'Bạn nhập từ 1 đến 200 ký tự nha!');
 }
 assert.equal(invitationRecipientText('{{recipient.address}}',{tokens:{address:'<b>chị</b>'}}),'<b>chị</b>');
 assert.equal(invitationRecipientText('{{recipient.address}}',{tokens:{address:'x'.repeat(161)}}),'Bạn');
});

test('invitation name capitalizes at sentence starts and preserves mid-sentence spelling',()=>{
 const context={tokens:{name:'chị Vân'}};
 assert.equal(invitationRecipientText('{{recipient.name}} hãy ghé nhé.',context),'Chị Vân hãy ghé nhé.');
 assert.equal(invitationRecipientText('Thân mời {{recipient.name}}. {{recipient.name}} ghé nhé!',context),'Thân mời chị Vân. Chị Vân ghé nhé!');
 assert.equal(invitationRecipientText('“{{recipient.name}} ghé nhé!”',context),'“Chị Vân ghé nhé!”');
 assert.equal(invitationRecipientText(null,context),null);
 assert.equal(invitationRecipientText('Thân mời {{recipient.name}}',{}),'Thân mời bạn');
 assert.equal(invitationRecipientText('{{recipient.name}} ghé nhé.\nSự hiện diện của bạn rất đáng quý.',defaultContext('lina')),'Bạn ghé nhé.\nSự hiện diện của bạn rất đáng quý.');
});

test('recipient query resolves within profile; invalid, duplicate and unknown codes use friend',()=>{
 for(const search of ['', '?to=', '?to=missing','?to=senior&to=friend','?to=../senior','?to=%252e%252e','?to=__proto__','?to=Senior']) assert.deepEqual(resolveRecipient(search,'huy',read),defaultContext('huy'));
 assert.equal(resolveRecipient('?to=senior','huy',read).dialogueType,'senior');
 assert.equal(resolveRecipient('?to=junior','lina',read).tokens.self,'chị');
 assert.equal(resolveRecipient('?to=junior','huy',read).tokens.self,'anh');
 assert.deepEqual(resolveRecipient('?to=senior','huy',()=>{throw Error('unavailable');}),defaultContext('huy'));
 assert.deepEqual(resolveRecipient('?to=senior','huy',()=>({profiles:{lina:people}})),defaultContext('huy'));
});

for(const profile of ['huy','lina']) for(const kind of ['friend','senior','junior']) {
 test(`${profile}/${kind}: workbook copy, roles, moods and every bank path validate`,()=>{
  const template=readProfileData(`dialogues/${kind}.vi.json`,profile);
  const context=resolveRecipient(`?to=${kind}`,profile,read);
  const flow=prepareFlow(template,context), chars=readProfileData('characters.json',profile);
  const {banks}=readProfileData('response-bank.vi.json',profile);
  assert.deepEqual(inspectDialogue(flow,chars,banks).errors,[]);
  assert.ok(flow.nodes.every(n=>!n.speakerId||n.speakerId===profile));
  assert.ok(flow.nodes.filter(n=>n.speakerId).every(n=>chars[profile].portraits[n.portraitMood]));
  assert.ok(!JSON.stringify(flow).includes('{{speaker.')&&!JSON.stringify(flow).includes('{{recipient.'));
  const greeting=flow.nodes.find(n=>n.id===flow.startNodeId);
  const schedule=flow.nodes.find(n=>n.id==='invite_intro_2');
  assert.equal(schedule.next,'invite_question','Schedule must precede the invitation choice');
  for (const id of ['grad_news','invite_bridge_1','invite_intro_2']) assert.equal(flow.nodes.find(n=>n.id===id).portraitMood,'playful');
  if(profile==='lina') {
   assert.match(schedule.text,/diễn ra vào Thứ Sáu, ngày/);
   assert.ok(schedule.text.endsWith(kind==='senior'?'ạ.':'á.'));
  }
  assert.match(schedule.text,/\{\{ceremonies\.faculty\.date\}\}/);
  assert.equal(schedule.text.includes('{{ceremonies.school.date}}'),profile==='huy');
  assert.ok(greeting.text.startsWith(kind==='senior'?`Em chào ${context.tokens.name}.`:`Hello ${context.tokens.name}!`));
  assert.ok(greeting.text.includes(context.tokens.address),'Later references retain the relationship pronoun');
  const post=flow.nodes.find(n=>n.sceneId==='post_invitation_rsvp');
  assert.equal(post.options[0].label,`Có nha, ${context.tokens.recipientSelf} sẽ đến${kind==='junior'?' ạ':''}!`);
  assert.equal(flow.nodes.find(n=>n.id===post.options[2].next).portraitMood,'neutral');
  for(const bank of Object.values(banks)) for(const id of [...bank.allowedResponseNodeIds,bank.fallbackNodeId]) {
   const engine=createDialogueEngine(flow,{banks,initialNodeId:bank.inputNodeId}); engine.resolveCustomResponse(id);
   assert.equal(engine.current().id,id);
   assert.equal(engine.current().next,bank.responseNextOverrides?.[id]??bank.bridgeNodeId);
  }
  for(const choice of ['yes','maybe','no']) {
   const engine=createDialogueEngine(flow,{banks,initialNodeId:post.id}); engine.choose(choice);
   for(let guard=0;engine.current().type!=='end';guard++){assert.ok(guard<80);assert.equal(engine.advance(),true);}
   assert.equal(engine.current().id,flow.completionNodeId);
  }
 });
}

test('default is friend workbook copy; context cannot alter template or inject graph',()=>{
 const template=readProfileData('dialogues/friend.vi.json','huy');
 const flow=prepareFlow(template,defaultContext('huy'));
 assert.match(flow.nodes.find(n=>n.id===flow.startNodeId).text,/Hello bạn!/);
  assert.equal(template.nodes.find(n=>n.id===template.startNodeId).text.startsWith('Hello {{recipient.name}}!'),true);
 assert.throws(()=>prepareFlow(template,{...defaultContext('lina')}));
 assert.throws(()=>prepareFlow(template,{...defaultContext('huy'),dialogueType:'../senior'}));
 const withName=structuredClone(template);withName.nodes[0].text='Xin chào {{recipient.name}}';
 const context=defaultContext('huy');context.tokens.name='<img src=x onerror=alert(1)>';
 assert.equal(prepareFlow(withName,context).nodes[0].text,'Xin chào <img src=x onerror=alert(1)>');
});

test('sentence-start pronouns capitalize and guest invitation options retain the guest role',()=>{
 for(const profile of ['huy','lina']) for(const kind of ['friend','senior','junior']) {
  const template=readProfileData(`dialogues/${kind}.vi.json`,profile);
  const context=resolveRecipient(`?to=${kind}`,profile,read);
  const flow=prepareFlow(template,context);
  const invite=flow.nodes.find(n=>n.id==='invite_question');
  assert.equal(invite.options[0].label,`Chốt kèo luôn, ${context.tokens.recipientSelf} sẽ đến!`);
  assert.equal(invite.options[1].label,`Để ${context.tokens.recipientSelf} xem thiệp trước nha!`);
  const sample=structuredClone(template);
  sample.nodes[0].text='{{speaker.self}} chào. {{recipient.address}} ơi! “{{speaker.self}} cảm ơn”';
  const upper=s=>s[0].toLocaleUpperCase('vi-VN')+s.slice(1);
  assert.equal(prepareFlow(sample,context).nodes[0].text,`${upper(context.tokens.self)} chào. ${upper(context.tokens.address)} ơi! “${upper(context.tokens.self)} cảm ơn”`);
 }
});

test('recipient checkpoints isolate people, profiles and changed variant/revision without storing PII',()=>{
 const data=new Map(), storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const template=readProfileData('dialogues/friend.vi.json','huy');const flow=prepareFlow(template,defaultContext('huy'));
 const a=createProgress(flow,'huy',storage,{recipientKey:'person-a'});
 a.checkpoint(flow.nodes.find(n=>n.id===flow.completionNodeId),'yes');
 assert.equal(createProgress(flow,'huy',storage,{recipientKey:'person-a'}).canSkip(),true);
 assert.equal(createProgress(flow,'huy',storage,{recipientKey:'person-b'}).canSkip(),false);
 assert.equal(createProgress(flow,'lina',storage,{recipientKey:'person-a'}).canSkip(),false);
 assert.equal(createProgress({...flow,contentRevision:'changed'},'huy',storage,{recipientKey:'person-a'}).canSkip(),false);
 assert.ok([...data.values()].every(v=>!v.includes('recipientSelf')&&!v.includes('name')&&!v.includes('tokens')));
});

test('context API returns only requested context with no-store; method and profile come from server',()=>{
 const oldRegistry=process.env.INVITATION_RECIPIENTS_JSON, oldProfile=process.env.INVITATION_PROFILE,oldSource=process.env.RECIPIENT_SOURCE;
 process.env.RECIPIENT_SOURCE='file';
 process.env.INVITATION_RECIPIENTS_JSON=JSON.stringify(registry);process.env.INVITATION_PROFILE='huy';
 try {
  const response={headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.code=n;return this;},json(v){this.body=v;return this;}};
  handler({method:'GET',url:'/api/invitation-context?to=senior&profile=lina'},response);
  assert.equal(response.code,200);assert.equal(response.body.profileId,'huy');
  assert.equal(response.body.recipientKey,'senior');assert.equal(response.headers['Cache-Control'],'private, no-store');
  assert.ok(!JSON.stringify(response.body).includes('Em Test'));
  handler({method:'POST',url:'/api/invitation-context'},response);assert.equal(response.code,405);
 } finally {
  if(oldRegistry===undefined) delete process.env.INVITATION_RECIPIENTS_JSON; else process.env.INVITATION_RECIPIENTS_JSON=oldRegistry;
  if(oldProfile===undefined) delete process.env.INVITATION_PROFILE; else process.env.INVITATION_PROFILE=oldProfile;
  if(oldSource===undefined)delete process.env.RECIPIENT_SOURCE;else process.env.RECIPIENT_SOURCE=oldSource;
 }
});

test('link export uses confirmed profile domains, resolves every recipient and emits safe CSV',()=>{
 const rows=recipientLinks(registry,{huy:'https://huy.example',lina:'https://lina.example'});
 assert.equal(rows.length,6);
 assert.ok(rows.every(row=>new URL(row.url).hostname===`${row.profile}.example` && new URL(row.url).searchParams.get('to')===row.code));
 assert.throws(()=>recipientLinks(registry,{}));
 assert.throws(()=>recipientLinks(registry,{huy:'http://insecure.example'}));
 assert.ok(linksCsv([{...rows[0],name:'=1+1'}]).includes("'=1+1"));
});
