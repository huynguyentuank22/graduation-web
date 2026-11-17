// Shared browser/server validation; guest text never goes through dialogue tokens.
export const wishUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const wishToken = /^[A-Za-z0-9_-]{43}$/;
export const wishColors = ['blue','red','purple','yellow','pink'];
export function normalizeWish(value) {
  if (!value || typeof value.message !== 'string' || typeof value.anonymous !== 'boolean') throw Error('validation');
  const message = value.message.normalize('NFC').replace(/\r\n?/g, '\n').trim();
  if ([...message].length < 2 || [...message].length > 500 || message.split('\n').length > 8 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(message)) throw Error('validation');
  let displayName = null;
  if (!value.anonymous) {
    if (typeof value.displayName !== 'string') throw Error('validation');
    displayName = value.displayName.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f]/gu, ' ').trim();
    if (![...displayName].length || [...displayName].length > 80) throw Error('validation');
  }
  const color=value.color ?? 'yellow';
  if(!wishColors.includes(color))throw Error('validation');
  return {message, anonymous: value.anonymous, displayName, color};
}
export function wishPrefill(context) {
  const name = context?.tokens?.name;
  return context?.recipientKey !== 'default' && typeof name === 'string' && !/^\s*(?:bạn)?\s*$/iu.test(name) ? name : '';
}
