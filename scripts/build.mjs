import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, 'index.html'), path.join(output, 'index.html'));
await cp(path.join(root, 'src'), path.join(output, 'src'), { recursive: true });
await cp(path.join(root, 'public'), path.join(output, 'public'), { recursive: true });

const assetsPath = path.join(output, 'src', 'data', 'assets.json');
const assets = JSON.parse(await readFile(assetsPath, 'utf8'));
delete assets['PT-LINA-SOURCE'];
await writeFile(assetsPath, `${JSON.stringify(assets, null, 2)}\n`);
await rm(path.join(output, 'public', 'assets', 'portraits', 'Lina.png'), { force: true });

console.log(`Built static site into ${path.relative(root, output)}`);
