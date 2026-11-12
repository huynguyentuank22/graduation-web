import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { selectResponse } from '../../server/jev.js';
import { normalizeMessage } from '../../src/dialogue/input.js';
const { banks } = JSON.parse(readFileSync(new URL('../../src/data/response-bank.vi.json', import.meta.url), 'utf8'));
const localLimits = new Map();
async function permitted(req) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'local';
  const key = createHash('sha256').update(ip).digest('hex');
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    const r = await fetch(process.env.UPSTASH_REDIS_REST_URL, { method: 'POST', signal: AbortSignal.timeout(1000), headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(['EVAL', 'local n=redis.call("INCR",KEYS[1]); if n==1 then redis.call("EXPIRE",KEYS[1],60) end; return n', '1', `dialogue:${key}`]) });
    if (!r.ok) return false;
    const data = await r.json(); return Number.isInteger(data.result) && data.result <= 10;
  }
  // Production fails closed to curated fallback without a shared quota store.
  if (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_ENV === 'preview') return false;
  const now = Date.now();
  for (const [k,v] of localLimits) if (now > v.until) localLimits.delete(k);
  const value = localLimits.get(key) ?? { count: 0, until: now + 60000 };
  value.count++; localLimits.set(key,value); return value.count <= 10;
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return res.status(405).json({ error: 'method' }); }
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') return res.status(415).json({ error: 'content-type' });
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch { return res.status(400).json({ error: 'body' }); }
  if (!body || Buffer.byteLength(JSON.stringify(body)) > 4096) return res.status(413).json({ error: 'body' });
  const bank = Object.hasOwn(banks, body.sceneId ?? '') ? banks[body.sceneId] : null;
  const message = normalizeMessage(body.message);
  if (!bank || bank.inputNodeId !== body.inputNodeId || body.locale !== 'vi' || !message) return res.status(400).json({ error: 'input' });
  let id = bank.fallbackNodeId;
  try { if (await permitted(req)) id = await selectResponse({ sceneId: body.sceneId, message, bank }); } catch { /* No raw text or upstream errors in logs. */ }
  const fallback = !bank.allowedResponseNodeIds.includes(id);
  return res.status(200).json({ responseNodeId: fallback ? bank.fallbackNodeId : id, mode: fallback ? 'fallback' : 'jev', fallback });
}
