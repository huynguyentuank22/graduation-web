import { readdirSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const scope = process.argv[2];
if (!['admin', 'invitation'].includes(scope)) throw new Error('Expected scope: admin or invitation');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const testsDirectory = path.join(root, 'tests');
const invitationOnly = new Set([
  'custom-input-api.test.js',
  'dialogue.test.js',
  'dialogue-variants.test.js',
  'experience.test.js',
  'importer.test.js',
  'input-outcomes.test.js',
  'personalization.test.js',
  'profiles.test.js',
  'v4-compatibility.test.js'
]);

function listTestFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listTestFiles(fullPath);
    return entry.isFile() && entry.name.endsWith('.test.js') ? [fullPath] : [];
  });
}

const testFiles = listTestFiles(testsDirectory).filter(file => {
  const name = path.basename(file);
  const adminTest = name.startsWith('admin-') || name === 'dialogue-history.test.js';
  return scope === 'admin' ? adminTest || !invitationOnly.has(name) : !adminTest;
}).sort();

if (!testFiles.length) throw new Error(`No ${scope} unit tests found`);
const result = spawnSync(process.execPath, ['--test', ...testFiles], { cwd: root, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
