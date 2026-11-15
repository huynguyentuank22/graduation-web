import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readProfileData, profileDirectory } from '../server/profile.js';
import { inspectDialogue } from '../src/dialogue/validate.js';
import { createDialogueEngine } from '../src/dialogue/engine.js';

for (const profile of ['huy', 'lina']) test(`${profile}: graph, assets, event and all fixed paths are isolated`, () => {
  assert.equal(profileDirectory(profile).pathname.endsWith(`/profiles/${profile}/`), true);
  const metadata = readProfileData('profile.json', profile);
  assert.equal(metadata.tabTitle, profile === 'huy' ? 'graduation - Hy' : 'graduation - Lina');
  assert.ok(Object.values(readProfileData('assets.json', profile)).includes('/public/assets/invitation/graduation_cap_icon_source.png'));
  const flow = readProfileData('conversation.vi.json', profile);
  const characters = readProfileData('characters.json', profile);
  const { banks } = readProfileData('response-bank.vi.json', profile);
  const event = readProfileData('event.json', profile);
  assert.deepEqual(inspectDialogue(flow, characters, banks).errors, []);
  assert.equal(flow.nodes.find(n => n.id === flow.invitationNodeId).eventId, event.id);
  for (const n of flow.nodes.filter(n => n.speakerId)) assert.equal(n.speakerId, profile);
  for (const source of Object.values(readProfileData('assets.json', profile))) assert.ok(existsSync(new URL(`..${source}`, import.meta.url)));
  for (const a of ['friendly', 'coffee']) for (const b of ['congrats', 'deadline']) for (const c of ['yes', 'maybe']) {
    const engine = createDialogueEngine(flow, { banks });
    for (const choice of [a,b,c]) {
      while (engine.current().type === 'dialogue') engine.advance();
      assert.ok(engine.choose(choice));
    }
    for (let guard = 0; engine.current().type !== 'invitation'; guard++) {
      assert.ok(guard < 50); assert.ok(engine.advance());
    }
  }
  if (profile === 'lina') {
    assert.equal(event.graduateName, 'Võ Trần Thị Mỹ Vân');
    assert.equal(event.ceremonies.length, 1);
    assert.equal(event.ceremonies[0].id, 'faculty');
    assert.equal(event.ceremonies[0].title, 'Lễ tốt nghiệp Khoa Quản lý Công nghiệp');
    assert.equal(event.ceremonies[0].date, '2026-11-27');
    assert.equal(event.ceremonies[0].ceremonyStartTime, '14:30');
    assert.equal(event.ceremonies[0].endTime, '18:00');
    assert.equal(characters.lina.portraits.empathetic, 'PT-L-EMPATHETIC');
    assert.equal(characters.lina.portraits.neutral, 'PT-LINA-SOURCE');
    assert.equal(characters.lina.portraits.happy, 'PT-L-HAPPY');
    assert.equal(readProfileData('assets.json',profile)[characters.lina.portraits.happy], '/public/assets/portraits/portrait_lina_happy.png');
    assert.equal(characters.lina.portraits.playful, 'PT-L-PLAYFUL');
    assert.ok(Object.values(characters.lina.portraits).every(id => readProfileData('assets.json', profile)[id]));
  }
});
test('profile selection rejects unknown names and data paths', () => {
  assert.throws(() => profileDirectory('../huy'));
  assert.throws(() => readProfileData('../../.env', 'lina'));
});
