export const dialogueTypes = Object.freeze(['friend', 'senior', 'junior']);
export const defaultTokens = Object.freeze({ name: 'bạn', self: 'tui', address: 'bạn', recipientSelf: 'tui', recipientAddress: 'bạn' });
export const recipientCodePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const fields = { 'speaker.self': 'self', 'recipient.address': 'address', 'recipient.self': 'recipientSelf',
  'recipient.addressSender': 'recipientAddress', 'recipient.name': 'name' };

export function defaultContext(profileId) {
  return { profileId, recipientKey: 'default', dialogueType: 'friend', tokens: { ...defaultTokens } };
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
