import { readFileSync } from 'node:fs';
import { defaultContext, defaultTokens, dialogueTypes, recipientCodePattern } from '../src/dialogue/personalization.js';

export function readRecipientRegistry() {
  const source = process.env.INVITATION_RECIPIENTS_JSON ?? readFileSync(new URL('../private/recipients.json', import.meta.url), 'utf8');
  const data = JSON.parse(source);
  if (data?.schemaVersion !== '1.0' || !data.profiles) throw Error('Invalid recipient registry');
  return data;
}

export function resolveRecipient(search, profileId, loadRegistry = readRecipientRegistry) {
  if (!['huy','lina'].includes(profileId)) throw Error('Unknown profile');
  const fallback = defaultContext(profileId);
  const values = new URLSearchParams(search).getAll('to');
  if (values.length !== 1 || !recipientCodePattern.test(values[0]) || values[0].length > 100) return fallback;
  const code = values[0];
  if (code === 'default') return fallback;
  let registry;
  try { registry = loadRegistry(); } catch { return fallback; }
  const recipients = registry?.profiles?.[profileId];
  if (!recipients || !Object.hasOwn(recipients, code)) return fallback;
  const person = recipients[code];
  if (!dialogueTypes.includes(person?.dialogueType)) return fallback;
  const tokens = {};
  for (const key of Object.keys(defaultTokens)) {
    if (typeof person[key] !== 'string' || !person[key].trim() || person[key].length > 160) return fallback;
    tokens[key] = person[key].trim();
  }
  return { profileId, recipientKey: code, dialogueType: person.dialogueType, tokens };
}
