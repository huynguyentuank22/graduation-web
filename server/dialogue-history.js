import { readFileSync } from 'node:fs';
import { readProfileData } from './profile.js';

const archive=JSON.parse(readFileSync(new URL('./data/dialogue-history.json',import.meta.url),'utf8'));
export function historicalDialogue(profile,revision){
 const kind=revision?.split(':').at(-1);
 if(!['huy','lina'].includes(profile)||!['friend','senior','junior'].includes(kind))return null;
 const current=readProfileData(`dialogues/${kind}.vi.json`,profile);
 if(`${current.contentRevision}:${kind}`===revision)return {template:current,ceremonies:readProfileData('event.json',profile).ceremonies};
 return archive[`${profile}:${revision}`]||null;
}
