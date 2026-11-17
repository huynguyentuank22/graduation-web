export const dialogueTypes = Object.freeze(['friend', 'senior', 'junior']);
export const defaultTokens = Object.freeze({ name: 'bạn', self: 'tui', address: 'bạn', recipientSelf: 'tui', recipientAddress: 'bạn' });
export const recipientCodePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const fields = { 'speaker.self': 'self', 'recipient.address': 'address', 'recipient.self': 'recipientSelf',
  'recipient.addressSender': 'recipientAddress', 'recipient.name': 'name' };

export function defaultContext(profileId) {
  return { profileId, recipientKey: 'default', dialogueType: 'friend', tokens: { ...defaultTokens } };
}

export const defaultVisitorRelations = Object.freeze(['anh','chi','em','ban','thay']);

export function normalizeDefaultVisitorName(value) {
  if(value===undefined||value===null)return null;
  if(typeof value!=='string')throw Error('Invalid visitor name');
  const name=value.normalize('NFC').trim().replace(/\s+/gu,' ');
  if([...name].length>80||/[\p{Cc}\p{Cs}]/u.test(name))throw Error('Invalid visitor name');
  return name||null;
}

export function defaultVisitorContext(profileId,{name,relation,visitorSessionKey,trackingEnabled}={}) {
  if(!['huy','lina'].includes(profileId)||!defaultVisitorRelations.includes(relation))throw Error('Invalid default visitor relationship');
  const visitorName=normalizeDefaultVisitorName(name);
  if(visitorSessionKey!==undefined&&!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorSessionKey))throw Error('Invalid visitor session key');
  const personAddress={anh:'anh',chi:'chị',em:'em',ban:'bạn',thay:'thầy'}[relation];
  const dialogueType=['anh','chi','thay'].includes(relation)?'senior':relation==='em'?'junior':'friend';
  const speakerSelf=dialogueType==='senior'?'em':dialogueType==='junior'?(profileId==='huy'?'anh':'chị'):'tui';
  const recipientAddress=dialogueType==='senior'?'em':dialogueType==='junior'?speakerSelf:'bạn';
  return {
    ...defaultContext(profileId), dialogueType, viewerName:visitorName, viewerRelation:relation,
    ...(visitorSessionKey?{visitorSessionKey}:{}), ...(trackingEnabled===undefined?{}:{trackingEnabled}),
    tokens:{name:visitorName||defaultTokens.name,self:speakerSelf,address:personAddress,
      recipientSelf:relation==='ban'?'tui':personAddress,recipientAddress}
  };
}

export function invitationRecipientText(text, context) {
  if (typeof text !== 'string') return text;
  return text.replace(/\{\{recipient\.(name|address)\}\}/g, (token, field, offset) => {
    const candidate = context?.tokens?.[field];
    const value = typeof candidate === 'string' && candidate.trim() && candidate.length<=160 ? candidate : defaultTokens[field];
    return /(?:^|[.!?…])\s*["“(]*$/u.test(text.slice(0, offset))
      ? value[0].toLocaleUpperCase('vi-VN') + value.slice(1) : value;
  });
}

export function prepareFlow(template, context) {
  if (!dialogueTypes.includes(context.dialogueType) || template.dialogueType !== context.dialogueType || template.profileId !== context.profileId) throw Error('Dialogue context mismatch');
  const flow = structuredClone(template);
  const replace = text => text.replace(/\{\{([^}]+)\}\}/g, (token, key, offset) => {
    if (/^ceremonies\.[\w-]+\.(date|guestArrivalTime|ceremonyStartTime)$/.test(key)) return token;
    const field = fields[key];
    const value = context.tokens?.[field];
    if (!field || typeof value !== 'string' || !value.trim() || value.length > 160) throw Error('Missing or invalid recipient token');
    return /(?:^|[.!?…])\s*["“(]*$/u.test(text.slice(0, offset))
      ? value[0].toLocaleUpperCase('vi-VN') + value.slice(1) : value;
  });
  for (const node of flow.nodes) {
    for (const field of ['text', 'prompt']) if (typeof node[field] === 'string') node[field] = replace(node[field]);
    for (const option of node.options ?? []) option.label = replace(option.label);
    for (const variant of node.variants ?? []) variant.text = replace(variant.text);
  }
  flow.contentRevision = `${template.contentRevision}:${context.dialogueType}`;
  flow.compatibleContentRevisions = (template.compatibleContentRevisions||[]).map(revision=>`${revision}:${context.dialogueType}`);
  flow.legacyToolbarRevisions = (template.legacyToolbarRevisions||[]).map(revision=>`${revision}:${context.dialogueType}`);
  return flow;
}
