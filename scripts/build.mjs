import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { profileDirectory, readProfileData } from '../server/profile.js';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, 'index.html'), path.join(output, 'index.html'));
await cp(path.join(root, 'admin.html'), path.join(output, 'admin.html'));
await cp(path.join(root, 'src'), path.join(output, 'src'), { recursive: true });
await cp(path.join(root, 'public'), path.join(output, 'public'), { recursive: true });

const profile = process.env.INVITATION_PROFILE || 'huy';
const dataDirectory = profileDirectory(profile);
await mkdir(path.join(output, 'src', 'data'), { recursive: true });
await cp(new URL('dialogues/', dataDirectory), path.join(output, 'src', 'data', 'dialogues'), { recursive: true });
for (const name of ['profile.json', 'event.json', 'characters.json', 'assets.json', 'ui.vi.json', 'conversation.vi.json', 'response-bank.vi.json', 'parking.vi.json']) {
  await cp(new URL(name, dataDirectory), path.join(output, 'src', 'data', name));
}
const assetsPath = path.join(output, 'src', 'data', 'assets.json');
const assets = readProfileData('assets.json', profile);
if (profile === 'huy') {
  delete assets['PT-LINA-SOURCE'];
  await rm(path.join(output, 'public', 'assets', 'portraits', 'Lina.png'), { force: true });
} else {
  for (const [id, source] of Object.entries(readProfileData('assets.json', 'huy'))) {
    if (id.startsWith('PT-H-')) await rm(path.join(output, source.replace(/^\//, '')), { force: true });
  }
}
await writeFile(assetsPath, `${JSON.stringify(assets, null, 2)}\n`);
const htmlPath = path.join(output, 'index.html');
const html = await readFile(htmlPath, 'utf8');
const tabTitle = readProfileData('profile.json', profile).tabTitle;
if (typeof tabTitle !== 'string' || !tabTitle.trim()) throw new Error(`Missing tabTitle for profile: ${profile}`);
await writeFile(htmlPath, html.replace(/<title>.*?<\/title>/, `<title>${tabTitle}</title>`));
console.log(`Built ${profile} static site into ${path.relative(root, output)}`);
