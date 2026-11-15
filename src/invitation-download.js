let renderer;
function loadRenderer() {
  if (!renderer) renderer = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/public/vendor/html-to-image.js';
    script.onload = () => resolve(window.htmlToImage);
    script.onerror = () => { script.remove(); renderer = null; reject(new Error('renderer unavailable')); };
    document.head.append(script);
  });
  return renderer;
}

async function frameBackground(source, width, height, border, slice) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width * 2; canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const sx = [0, slice, image.naturalWidth-slice, image.naturalWidth];
  const sy = [0, slice, image.naturalHeight-slice, image.naturalHeight];
  const dx = [0, border, width-border, width], dy = [0, border, height-border, height];
  for(let y=0;y<3;y++) for(let x=0;x<3;x++) ctx.drawImage(image,
    sx[x], sy[y], sx[x+1]-sx[x], sy[y+1]-sy[y],
    dx[x], dy[y], dx[x+1]-dx[x], dy[y+1]-dy[y]);
  return canvas.toDataURL('image/png');
}

// Render a detached copy at its unscaled size. Never resize or hide the live card.
export async function invitationPng(card) {
  const api = await loadRenderer();
  await document.fonts.ready;
  const copy = card.cloneNode(true);
  copy.querySelectorAll('.card-actions, dialog').forEach(node => node.remove());
  Object.assign(copy.style, { position: 'fixed', left: '-10000px', top: '0',
    transform: 'none', filter: 'none', margin: '0', width: `${card.offsetWidth}px`, height: 'auto' });
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach(node => node.setAttribute('tabindex', '-1'));
  copy.style.pointerEvents = 'none';
  document.body.append(copy);
  try {
    await Promise.all([...copy.querySelectorAll('img')].map(img => img.decode()));
    // SVG foreignObject does not reliably paint border-image. Rasterize the same
    // nine slices as a border-box background, retaining the real frame and fill.
    const css = getComputedStyle(copy);
    const source = css.borderImageSource.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    if (source) {
      const background = await frameBackground(source, copy.offsetWidth, copy.offsetHeight,
        parseFloat(css.borderTopWidth), parseFloat(css.borderImageSlice));
      Object.assign(copy.style, { borderImage:'none', borderColor:'transparent',
        backgroundImage:`url("${background}")`, backgroundSize:'100% 100%',
        backgroundOrigin:'border-box', backgroundClip:'border-box' });
    }
    const blob = await api.toBlob(copy, { pixelRatio: 2, width: copy.offsetWidth, height: copy.offsetHeight,
      style: { position: 'relative', inset: 'auto', insetBlock: 'auto', insetInline: 'auto',
        top: '0', left: '0', transform: 'none', filter: 'none',
        borderColor:'transparent', borderBlockColor:'transparent', borderInlineColor:'transparent',
        backgroundOrigin:'border-box', backgroundClip:'border-box' } });
    if (!blob?.size) throw new Error('empty image');
    return blob;
  } finally { copy.remove(); }
}

export async function downloadInvitation(card, profileId) {
  const blob = await invitationPng(card);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `graduation-${profileId}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  // Keep the URL alive long enough for mobile browsers to begin their download.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
