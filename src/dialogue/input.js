export function normalizeMessage(value) {
  if (typeof value !== 'string') return null;
  const text = value.normalize('NFC').trim();
  return text && Array.from(text).length <= 200 ? text : null;
}
