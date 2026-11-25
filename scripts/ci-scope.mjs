import { appendFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const scope = process.argv[2];
if (!['admin', 'invitation'].includes(scope)) throw new Error('Expected scope: admin or invitation');

const eventName = process.env.GITHUB_EVENT_NAME;
const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
let changedFiles = [];

if (eventName === 'workflow_dispatch') {
  changedFiles = ['manual dispatch'];
} else if (eventName === 'pull_request') {
  const base = event.pull_request?.base?.sha;
  if (!base) throw new Error('Pull request base SHA is unavailable');
  changedFiles = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' })
    .split(/\r?\n/).filter(Boolean);
} else if (eventName === 'push') {
  const before = event.before;
  const after = event.after;
  if (event.deleted === true) {
    changedFiles = [];
  } else if (!after) {
    throw new Error('Push head SHA is unavailable');
  } else if (!before || /^0+$/.test(before)) {
    changedFiles = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
  } else {
    try {
      execFileSync('git', ['cat-file', '-e', `${before}^{commit}`], { stdio: 'ignore' });
      changedFiles = execFileSync('git', ['diff', '--name-only', before, after], { encoding: 'utf8' })
        .split(/\r?\n/).filter(Boolean);
    } catch {
      changedFiles = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
    }
  }
} else {
  changedFiles = ['unknown event'];
}

const matches = (file, patterns) => patterns.some(pattern => pattern.test(file));
const adminOnly = [
  /^admin\.html$/,
  /^src\/admin(?:\/|$)/,
  /^src\/admin-pagination\.js$/,
  /^api\/admin\.js$/,
  /^server\/admin-[^/]+\.js$/,
  /^server\/(?:recipient-import|dialogue-history)\.js$/,
  /^server\/data\/dialogue-history\.json$/,
  /^scripts\/verify-admin-[^/]+\.mjs$/,
  /^scripts\/(?:import-recipients|export-recipient-links)\.mjs$/,
  /^tests\/admin-[^/]+\.test\.js$/,
  /^tests\/dialogue-history\.test\.js$/
];
const invitationOnly = [
  /^index\.html$/,
  /^src\/(?!admin(?:\/|$)|admin-pagination\.js$)/,
  /^profiles\//,
  /^public\//,
  /^api\/dialogue\//,
  /^api\/invitation-context\.js$/,
  /^server\/(?:jev|recipient-context)\.js$/,
  /^scripts\/(?:import-dialogue-workbook\.py|sync-dialogue-workbook\.py)$/,
  /^scripts\/verify-(?:dialogue|invitation)-[^/]+\.mjs$/,
  /^scripts\/verify-(?:personalization|custom-input|guestbook)\.mjs$/,
  /^tests\/(?:dialogue|dialogue-variants|experience|input-outcomes|personalization|profiles|importer|custom-input-api|v4-compatibility)\.test\.js$/,
  /^tests\/fixtures\//
];
const shared = [
  /^\.github\//,
  /^(?:package\.json|package-lock\.json|vercel\.json)$/,
  /^supabase\//,
  /^scripts\/(?:build|dev|ci-scope)\.mjs$/,
  /^scripts\/data\//,
  /^src\/guestbook-contract\.js$/,
  /^tests\/(?:database|tracking|wishes)\.test\.js$/
];

function affectedScopes(file) {
  if (/^(?:docs\/|README(?:\.[^/]*)?$)/i.test(file) || /\.md$/i.test(file)) return [];
  if (file === 'manual dispatch' || file === 'unknown event') return ['admin', 'invitation'];
  if (matches(file, adminOnly)) return ['admin'];
  if (matches(file, shared)) return ['admin', 'invitation'];
  if (matches(file, invitationOnly)) return ['invitation'];
  if (/^(?:api|server|scripts|src|tests)\//.test(file)) return ['admin', 'invitation'];
  return ['admin', 'invitation'];
}

const shouldRun = changedFiles.some(file => affectedScopes(file).includes(scope));
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `run=${shouldRun}\n`);
console.log(`${scope} CI ${shouldRun ? 'will run' : 'skipped'} for ${changedFiles.length} changed file(s).`);
