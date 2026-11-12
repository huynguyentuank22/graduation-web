import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDialogueEngine } from '../src/dialogue/engine.js';
import { inspectDialogue } from '../src/dialogue/validate.js';

const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const flow = json('../src/data/conversation.vi.json');
const characters = json('../src/data/characters.json');
const event = json('../src/data/event.json');

test('initial graph validates and both answers reach the same invitation', () => {
  const report = inspectDialogue(flow, characters);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, []);
  for (const answer of ['yes', 'maybe']) {
    const engine = createDialogueEngine(flow);
    while (engine.current().id !== 'invite_question') assert.equal(engine.advance(), true);
    assert.equal(engine.choose(answer), true);
    assert.equal(engine.current().id, `reply_${answer}`);
    assert.equal(engine.advance(), true);
    assert.equal(engine.current().id, 'envelope');
    assert.equal(engine.advance(), true);
    assert.equal(engine.current().id, flow.invitationNodeId);
  }
});

test('twenty added dialogue nodes require no engine changes', () => {
  const extended = structuredClone(flow);
  const first = extended.nodes.find(node => node.id === 'greeting');
  const oldNext = first.next;
  first.next = 'extra_1';
  for (let n = 1; n <= 20; n++) extended.nodes.push({
    id: `extra_${n}`, type: 'dialogue', speakerId: 'huy', portraitMood: 'neutral',
    text: `Dòng bổ sung ${n}`, next: n === 20 ? oldNext : `extra_${n + 1}`
  });
  assert.deepEqual(inspectDialogue(extended, characters).errors, []);
  const engine = createDialogueEngine(extended);
  for (let n = 0; n <= 20; n++) assert.equal(engine.advance(), true);
  assert.equal(engine.current().id, oldNext);
});

test('skip, replay and direct invitation use node ids', () => {
  const engine = createDialogueEngine(flow);
  engine.skip();
  assert.equal(engine.current().id, flow.invitationNodeId);
  engine.replay();
  assert.equal(engine.current().id, flow.startNodeId);
  assert.deepEqual(engine.history(), [flow.startNodeId]);
  assert.equal(createDialogueEngine(flow, { initialNodeId: flow.invitationNodeId }).current().type, 'invitation');
});

test('validator reports bad links, duplicate ids, missing speakers and risky graph structure', () => {
  const bad = structuredClone(flow);
  bad.nodes.push({ ...bad.nodes[0] });
  bad.nodes.find(node => node.id === 'viewer_reply').speakerId = 'unknown';
  bad.nodes.find(node => node.id === 'grad_news').next = 'missing';
  bad.nodes.find(node => node.id === 'invite_question').options = [];
  const errors = inspectDialogue(bad, characters).errors.join(' | ');
  for (const phrase of ['ID trùng', 'speakerId', 'next không tồn tại', 'options']) assert.match(errors, new RegExp(phrase));
  const cyclic = structuredClone(flow);
  cyclic.nodes.find(node => node.id === 'viewer_reply').next = 'greeting';
  const warnings = inspectDialogue(cyclic, characters).warnings.join(' | ');
  assert.match(warnings, /Chu kỳ/);
  assert.match(warnings, /không thể đến/);
});

test('event has two separate ceremonies and a sourced campus address', () => {
  assert.deepEqual(event.ceremonies.map(item => item.date), ['2026-11-27', '2026-11-28']);
  assert.deepEqual(event.ceremonies.map(item => item.venueName), ['Hội trường A5', 'Hội trường A5']);
  for (const ceremony of event.ceremonies) {
    assert.match(ceremony.address, /268 Lý Thường Kiệt/);
    assert.match(ceremony.googleMapsUrl, /^https:\/\/www\.google\.com\/maps\//);
  }
});
