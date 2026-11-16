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
    transform: 'none', filter: 'none', margin: '0', boxSizing: 'border-box',
    width: `${card.offsetWidth}px`, height: `${card.offsetHeight}px`,
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between' });
  // Reuse the space freed by controls without shortening the original frame.
  for (const child of copy.children) child.style.flexShrink = '0';
  const cap = copy.querySelector('.cap-icon');
  if (cap) cap.style.alignSelf = 'center';
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach(node => node.setAttribute('tabindex', '-1'));
  copy.style.pointerEvents = 'none';
  document.body.append(copy);
  try {
    await Promise.all([...copy.querySelectorAll('img')].map(img => img.decode()));
    const origin = copy.getBoundingClientRect();
    const artwork = [...copy.querySelectorAll('img')].map(img => {
      const bounds = img.getBoundingClientRect();
      img.style.visibility = 'hidden';
      return { img, x: bounds.left-origin.left, y: bounds.top-origin.top, width: bounds.width, height: bounds.height };
    });
    // SVG foreignObject does not reliably paint border-image. Rasterize the same
    // nine slices as a border-box background, retaining the real frame and fill.
    const css = getComputedStyle(copy);
    const paperColor = css.backgroundColor;
    const source = css.borderImageSource.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    let frame;
    if (source) {
      const background = await frameBackground(source, copy.offsetWidth, copy.offsetHeight,
        parseFloat(css.borderTopWidth), parseFloat(css.borderImageSlice));
      frame = new Image(); frame.src = background; await frame.decode();
      Object.assign(copy.style, { borderImage:'none', borderColor:'transparent',
        backgroundImage:'none', backgroundColor:'transparent', backgroundSize:'100% 100%',
        backgroundOrigin:'border-box', backgroundClip:'border-box' });
    }
    const blob = await api.toBlob(copy, { pixelRatio: 2, width: copy.offsetWidth, height: copy.offsetHeight,
      style: { position: 'relative', inset: 'auto', insetBlock: 'auto', insetInline: 'auto',
        top: '0', left: '0', transform: 'none', filter: 'none',
        borderColor:'transparent', borderBlockColor:'transparent', borderInlineColor:'transparent',
        backgroundColor:source?'transparent':paperColor, backgroundImage:'none',
        backgroundOrigin:'border-box', backgroundClip:'border-box' } });
    if (!blob?.size) throw new Error('empty image');
    // Safari may omit raster images inside SVG foreignObject. Paint decoded
    // artwork directly on the final canvas, outside the SVG rendering path.
    const image = new Image();
    const url = URL.createObjectURL(blob);
    try {
      image.src = url; await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = copy.offsetWidth*2; canvas.height = copy.offsetHeight*2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = paperColor; ctx.fillRect(0,0,canvas.width,canvas.height);
      if(frame) ctx.drawImage(frame,0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      ctx.scale(2,2); ctx.imageSmoothingEnabled = false;
      for(const art of artwork) {
        const scale = Math.min(art.width/art.img.naturalWidth,art.height/art.img.naturalHeight);
        const w = art.img.naturalWidth*scale, h = art.img.naturalHeight*scale;
        ctx.drawImage(art.img,art.x+(art.width-w)/2,art.y+(art.height-h)/2,w,h);
      }
      return await new Promise((resolve,reject)=>canvas.toBlob(result=>result?resolve(result):reject(new Error('empty image')),'image/png'));
    } finally { URL.revokeObjectURL(url); }
  } finally { copy.remove(); }
}

export const usesAppleSave = () => /iPad|iPhone|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export async function prepareInvitationFile(card, profileId) {
  return new File([await invitationPng(card)],`graduation-${profileId}.png`,{type:'image/png'});
}

export function saveInvitationFile(blob) {
  // Called directly within the click, with a file prepared beforehand. Awaiting
  // rendering here can exhaust Safari's transient user activation.
  if (usesAppleSave() && navigator.canShare?.({files:[blob]})) return navigator.share({files:[blob]});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = blob.name;
  document.body.append(link);
  link.click();
  link.remove();
  // Keep the URL alive long enough for mobile browsers to begin their download.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function downloadInvitation(card, profileId) {
  return saveInvitationFile(await prepareInvitationFile(card,profileId));
}
