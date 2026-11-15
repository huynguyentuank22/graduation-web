import { readFileSync } from 'node:fs';

export function profileDirectory(profile = process.env.INVITATION_PROFILE || 'huy') {
  if (!['huy', 'lina'].includes(profile)) throw new Error('Unknown invitation profile');
  return new URL(`../profiles/${profile}/`, import.meta.url);
}
export function readProfileData(name, profile) {
  if (!['profile.json', 'event.json', 'characters.json', 'assets.json', 'ui.vi.json', 'conversation.vi.json', 'response-bank.vi.json', 'parking.vi.json', 'dialogues/friend.vi.json', 'dialogues/senior.vi.json', 'dialogues/junior.vi.json'].includes(name)) throw new Error('Unknown profile data file');
  return JSON.parse(readFileSync(new URL(name, profileDirectory(profile)), 'utf8'));
}
