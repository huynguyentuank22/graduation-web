import { resolveRecipient } from '../server/recipient-context.js';
import { recipientContext } from '../server/recipients.js';
import { databaseConfig } from '../server/supabase.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method' }); }
  const profile = process.env.INVITATION_PROFILE || 'huy';
  try {
    const url = new URL(req.url, 'http://localhost');
    if(databaseConfig().source==='supabase') return recipientContext(url.search,profile).then(context=>res.status(200).json(context)).catch(()=>res.status(503).json({error:'context unavailable'}));
    return res.status(200).json(resolveRecipient(url.search, profile));
  } catch { return res.status(503).json({ error: 'context unavailable' }); }
}
