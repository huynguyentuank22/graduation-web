import { routeInput } from './dialogue/routing.js';
import { normalizeMessage } from './dialogue/input.js';
import { createDialogueEngine } from './dialogue/engine.js';
import { inspectDialogue } from './dialogue/validate.js';
import { createProgress } from './experience/progress.js';
import { defaultContext, defaultVisitorContext, normalizeDefaultVisitorName, prepareFlow, invitationRecipientText } from './dialogue/personalization.js';
import { createInteractionRecorder } from './experience/tracking.js';
import { downloadInvitation, prepareInvitationFile, saveInvitationFile, usesAppleSave } from './invitation-download.js';
import { createGuestbook } from './guestbook.js';

const app = document.querySelector('#app');
const fetchJson = async path => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Không tải được ${path}`);
  return response.json();
};
const el = (tag, text = '', className = '') => {
  const result = document.createElement(tag);
  result.textContent = text;
  if (className) result.className = className;
  return result;
};
const button = (label, action, className = '') => {
  const result = el('button', label, className);
  result.type = 'button';
  result.addEventListener('click', action);
  return result;
};
const image = (path, alt, className = '') => {
  if (!path) return null;
  const result = document.createElement('img');
  result.src = path;
  result.alt = alt;
  result.className = className;
  result.onerror = () => result.remove();
  return result;
};
const appendImage = (parent, path, alt, className) => {
  const result = image(path, alt, className);
  if (result) parent.append(result);
};
const linkCue = (kind) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.classList.add('link-cue');
  const add = (tag, attributes) => {
    const shape = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, value);
    svg.append(shape);
  };
  if (kind === 'image') {
    add('rect', { x: '1.5', y: '2.5', width: '13', height: '11', rx: '1' });
    add('circle', { cx: '5', cy: '6', r: '1.2' });
    add('path', { d: 'M2.5 12 6.5 8 9 10.5 11 8.5 14 12' });
  } else {
    add('path', { d: 'M9 2h5v5M14 2 7 9' });
    add('path', { d: 'M12 9v4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4' });
  }
  return svg;
};
const formatDate = value => new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
}).format(new Date(`${value}T00:00:00Z`));

function readDefaultVisitorSession(profileId,store) {
  const key=`graduation:default-visitor:${profileId}`;
  try {
    const navigation=performance.getEntriesByType('navigation')[0]?.type;
    if(navigation!=='reload') {store?.removeItem(key);return null;}
    const saved=JSON.parse(store?.getItem(key)||'null');
    if(saved?.version!==1||!Number.isFinite(saved.createdAt)||Date.now()-saved.createdAt>86400000)return null;
    if(!defaultVisitorContext(profileId,saved).viewerName)return null;
    return saved;
  } catch {return null;}
}

function askDefaultVisitor(profile,copy,assets,trackingEnabled,store) {
  if(!copy?.relations||typeof copy.relationLabel!=='string')throw Error('Thiếu nội dung form người xem mặc định');
  const screen=el('section','','default-visitor-screen');
  if(assets['BG-01'])screen.style.backgroundImage=`url("${assets['BG-01']}")`;
  document.documentElement.classList.add('default-visitor-active');
  document.documentElement.style.setProperty('--default-visitor-background',`url("${assets['BG-01']}")`);
  const panel=el('section','','default-visitor-panel');
  const fitScreen=()=>{
    screen.style.height=`${window.visualViewport?.height||innerHeight}px`;
    const style=getComputedStyle(screen),width=screen.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),height=screen.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
    panel.style.transform=`translate(-50%,-50%) scale(${Math.min(1,width/Math.max(1,panel.offsetWidth),height/Math.max(1,panel.offsetHeight))})`;
  };
  panel.append(el('h1',copy.title),el('p',copy.intro));
  const form=document.createElement('form');form.className='default-visitor-form';
  const nameLabel=el('label',copy.nameLabel),nameInput=document.createElement('input');
  nameInput.type='text';nameInput.name='viewerName';nameInput.autocomplete='name';nameInput.placeholder=copy.namePlaceholder||'';nameInput.maxLength=160;nameInput.required=true;nameInput.setAttribute('aria-label',copy.nameLabel);nameLabel.append(nameInput);
  const relationLabel=el('label',copy.relationLabel),relationSelect=document.createElement('select');
  relationSelect.name='viewerRelation';relationSelect.required=true;relationSelect.setAttribute('aria-label',copy.relationLabel);
  const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=copy.relationPlaceholder||copy.relationLabel;relationSelect.append(placeholder);
  for(const [value,label] of Object.entries(copy.relations)){const option=document.createElement('option');option.value=value;option.textContent=label;relationSelect.append(option);}
  relationLabel.append(relationSelect);
  const status=el('p','','default-visitor-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const submit=el('button',copy.submit,'primary-button');submit.type='submit';
  form.append(nameLabel,relationLabel,status,submit);panel.append(form);screen.append(panel);app.replaceChildren(screen);
  fitScreen();const fitObserver=new ResizeObserver(fitScreen);fitObserver.observe(panel);
  window.addEventListener('resize',fitScreen);window.visualViewport?.addEventListener('resize',fitScreen);
  document.fonts.ready.then(fitScreen);
  nameInput.focus({preventScroll:true});
  return new Promise(resolve=>form.addEventListener('submit',event=>{
    event.preventDefault();if(!form.reportValidity())return;
    let name;
    try{name=normalizeDefaultVisitorName(nameInput.value);if(!name)throw Error('Name required');}catch{status.textContent=nameInput.value.trim()?copy.nameTooLong:copy.nameRequired;nameInput.focus();return;}
    const visitor={version:1,name,relation:relationSelect.value,visitorSessionKey:crypto.randomUUID(),createdAt:Date.now()};
    submit.disabled=true;status.textContent='';
    window.removeEventListener('resize',fitScreen);window.visualViewport?.removeEventListener('resize',fitScreen);
    fitObserver.disconnect();
    document.documentElement.classList.remove('default-visitor-active');document.documentElement.style.removeProperty('--default-visitor-background');
    try{store?.setItem(`graduation:default-visitor:${profile.id}`,JSON.stringify(visitor));}catch{/* This tab can continue without storage. */}
    resolve(visitor);
  }));
}

try {
  const [event, characters, assets, ui, responseBanks, profile, parking] = await Promise.all([
    fetchJson('./src/data/event.json'),
    fetchJson('./src/data/characters.json'),
    fetchJson('./src/data/assets.json'),
    fetchJson('./src/data/ui.vi.json'),
    fetchJson('./src/data/response-bank.vi.json'),
    fetchJson('./src/data/profile.json'),
    fetchJson('./src/data/parking.vi.json')
  ]);
  let context = defaultContext(profile.id);
  let personalizationUnavailable = false;
  try {
    const response = await fetch(`./api/invitation-context${location.search}`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw Error('Context unavailable');
    const candidate = await response.json();
    if (candidate.profileId !== profile.id || !['friend','senior','junior'].includes(candidate.dialogueType) || typeof candidate.recipientKey !== 'string' || candidate.recipientKey.length > 100 || !/^(?:default|[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(candidate.recipientKey)) throw Error('Invalid context');
    context = candidate;
  } catch { personalizationUnavailable=new URLSearchParams(location.search).has('to'); /* Never guess recipient identity when lookup fails. */ }
  if(context.recipientKey==='default') {
    let visitorStore;try{visitorStore=window.sessionStorage;}catch{/* Intake can still run without tab storage. */}
    const saved=readDefaultVisitorSession(profile.id,visitorStore);
    const visitor=saved||await askDefaultVisitor(profile,ui.defaultVisitor,assets,context.trackingEnabled,visitorStore);
    context=defaultVisitorContext(profile.id,{...visitor,trackingEnabled:context.trackingEnabled});
  }
  const template = await fetchJson(`./src/data/dialogues/${context.dialogueType}.vi.json`);
  let flow;
  try { flow = prepareFlow(template, context); }
  catch { context = defaultContext(profile.id); flow = prepareFlow(await fetchJson('./src/data/dialogues/friend.vi.json'), context); }
  if (typeof profile.tabTitle === 'string' && profile.tabTitle.trim()) document.title = profile.tabTitle;
  const report = inspectDialogue(flow, characters, responseBanks.banks);
  if (report.errors.length) throw new Error(report.errors.join('; '));
  if (report.warnings.length) console.warn('Cảnh báo hội thoại:', report.warnings);
  let storage;
  try { storage = window.localStorage; } catch { /* In-memory progress works without storage. */ }
  const progressKey=context.visitorSessionKey?`default-${context.visitorSessionKey}`:context.recipientKey;
  const progress = createProgress(flow, profile.id, storage, { recipientKey: context.recipientKey,progressKey });
  const engine = createDialogueEngine(flow, {
    banks: responseBanks.banks,
    initialNodeId: progress.get().currentNodeId,
    initialHistory: progress.get().routingHistory,
    canSkip: progress.canSkip,
    canOpenInvitation: progress.toolbarVisible
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visitStorage;try {visitStorage=window.sessionStorage;} catch { /* In-memory tracking fallback. */ }
  const recorder=createInteractionRecorder({context,flow,banks:responseBanks.banks,initialNodeId:engine.current().id,storage:visitStorage});
  const guestbook=createGuestbook({profile,context,copy:ui.guestbook,assets});
  if(personalizationUnavailable) {
    const notice=el('aside','','personalization-notice');notice.setAttribute('aria-label','Thông tin cá nhân hóa');
    notice.append(el('p','Không tải được thông tin cá nhân hóa. Bạn vẫn có thể xem thiệp bằng lời chào chung.'));
    notice.append(button('Đóng',()=>notice.remove(),'personalization-dismiss'));document.body.append(notice);
  }
  window.addEventListener('pointerdown',()=>recorder.activate(),{once:true,capture:true});
  window.addEventListener('keydown',()=>recorder.activate(),{once:true,capture:true});
  let typeTimer = null;
  let revealTimer = null;
  let isTyping = false;
  let completeText = null;
  let lastCompletedAt = 0;
  let invitationObserver = null;
  let pendingRequest = null;
  let pendingInput = null;
  let activeScene = null;
  let dialoguePanel = null;
  let overlay = null;
  let transitioning = false;
  let measuringLayout = false;

  function clearTimers() {
    if(pendingInput){recorder.inputResult(pendingInput,{outcome:'cancelled'});pendingInput=null;}
    pendingRequest?.abort();
    pendingRequest = null;
    if (typeTimer) clearInterval(typeTimer);
    if (revealTimer) clearTimeout(revealTimer);
    typeTimer = null;
    revealTimer = null;
    isTyping = false;
    completeText = null;
  }
  function navigate(action) {
    if (transitioning || overlay) return;
    clearTimers();
    action();
    render();
  }
  function replay() {
    clearTimers();
    recorder.replay();
    navigate(() => engine.replay());
  }
  function useHash(invitation) {
    const target = invitation ? '#invitation' : location.pathname + location.search;
    if ((location.hash === '#invitation') !== invitation) history.replaceState(null, '', target);
  }

  function renderToolbar(scene) {
    scene.querySelector('.topbar')?.remove();
    const topbar = el('div', '', 'topbar');
    if (progress.toolbarVisible()) {
      const toolbar = el('nav', '', 'experience-toolbar');
      for (const [key, asset, action] of [
        ['home', 'NAV-HOME-SOURCE', replay],
        ['invitation', 'NAV-INVITATION-SOURCE', () => openQuickInvitation()],
        ['parking', 'NAV-PARKING-SOURCE', () => openParking()],
        ['wishes', 'NAV-WISHES-SOURCE', () => openWishes()]
      ]) {
        const control = button('', action, 'toolbar-button');
        control.title = ui[key]; control.setAttribute('aria-label', ui[key]);
        const viewport = el('span', '', 'toolbar-icon-viewport');
        appendImage(viewport, assets[asset], '', 'toolbar-icon');
        const crop = ui.navigationIconCrops?.[key];
        const icon = viewport.querySelector('img');
        if (crop && icon) {
          const [x, y, width, height] = crop.bounds;
          const size = Math.max(width, height);
          Object.assign(icon.style, {
            width: `${crop.canvas[0] / size * 100}%`, height: `${crop.canvas[1] / size * 100}%`,
            left: `${((size - width) / 2 - x) / size * 100}%`,
            top: `${((size - height) / 2 - y) / size * 100}%`
          });
        }
        control.append(viewport);
        const fallback = el('span', ui[key], 'toolbar-label');
        control.append(fallback);
        if (icon) icon.addEventListener('error', () => { fallback.classList.remove('toolbar-label'); });
        else fallback.classList.remove('toolbar-label');
        toolbar.append(control);
      }
      topbar.append(toolbar);
    }
    scene.prepend(topbar);
  }
  function openParking() {
    if (overlay || transitioning) return;
    settlePendingForOverlay(ui.parking);
    completeText?.();
    const origin = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.className = 'parking-dialog'; dialog.setAttribute('aria-label', ui.parking);
    dialog.append(el('h2', ui.parking), el('p', parking.intro));
    let parkingMapDialog = null;
    let parkingMapTrigger = null;
    if (assets['INV-08-MAP']) {
      parkingMapDialog = document.createElement('dialog');
      parkingMapDialog.className = 'map-image-dialog';
      parkingMapDialog.setAttribute('aria-label', ui.mapImageAlt);
      const mapDialogContent = el('div', '', 'map-image-dialog-content');
      const closeMapButton = button('×', () => parkingMapDialog.close(), 'map-image-dialog-close');
      closeMapButton.setAttribute('aria-label', ui.closeMap);
      closeMapButton.title = ui.closeMap;
      mapDialogContent.append(closeMapButton);
      const enlargedMap = image(assets['INV-08-MAP'], ui.mapImageAlt, 'map-image-dialog-image');
      if (enlargedMap) mapDialogContent.append(enlargedMap);
      parkingMapDialog.append(mapDialogContent);
      parkingMapDialog.addEventListener('click', (event) => {
        if (event.target === parkingMapDialog) parkingMapDialog.close();
      });
      parkingMapDialog.addEventListener('close', () => {
        parkingMapDialog.remove();
        if (dialog.open) parkingMapTrigger?.focus();
      });

      parkingMapTrigger = document.createElement('button');
      parkingMapTrigger.type = 'button';
      parkingMapTrigger.className = 'parking-map-open';
      parkingMapTrigger.setAttribute('aria-label', ui.zoomMap);
      parkingMapTrigger.setAttribute('aria-haspopup', 'dialog');
      parkingMapTrigger.title = ui.zoomMap;
      const parkingMapPreview = image(assets['INV-08-MAP'], ui.mapImageAlt, 'parking-map-image');
      if (parkingMapPreview) {
        parkingMapTrigger.append(parkingMapPreview, el('span', ui.zoomMap, 'parking-map-hint'));
        parkingMapTrigger.addEventListener('click', () => {
          if (typeof parkingMapDialog.showModal === 'function') parkingMapDialog.showModal();
        });
      } else {
        parkingMapTrigger = null;
      }
    }
    if (parkingMapTrigger) dialog.append(parkingMapTrigger);
    if (!parking.locations.length) dialog.append(el('p', parking.emptyState));
    const locationsByDistance = [...parking.locations].sort((a, b) => {
      const distanceA = Number.isFinite(a.distanceToA5Meters) && a.distanceToA5Meters >= 0
        ? a.distanceToA5Meters
        : Number.POSITIVE_INFINITY;
      const distanceB = Number.isFinite(b.distanceToA5Meters) && b.distanceToA5Meters >= 0
        ? b.distanceToA5Meters
        : Number.POSITIVE_INFINITY;
      return distanceA === distanceB ? 0 : distanceA < distanceB ? -1 : 1;
    });
    for (const location of locationsByDistance) {
      const item = el('article', '', 'parking-location');
      item.append(el('h3', location.name), el('p', location.address));
      for (const [label, value] of [
        [parking.labels.vehicleTypes, location.vehicleTypes],
        [parking.labels.hours, location.hours],
        [parking.labels.price, Number.isFinite(location.priceVnd) ? `${new Intl.NumberFormat('vi-VN').format(location.priceVnd)} đ` : parking.labels.unknownPrice]
      ]) {
        if (!value) continue;
        const row = el('p');
        row.append(el('strong', `${label}: `), document.createTextNode(value));
        item.append(row);
      }
      if (Number.isFinite(location.distanceToA5Meters) && location.distanceToA5Meters >= 0) {
        const meters = location.distanceToA5Meters;
        const distance = meters < 1000
          ? `${Math.round(meters)} m`
          : `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(meters / 1000)} km`;
        const row = el('p');
        row.append(el('strong', `${parking.labels.distanceToA5}: `), document.createTextNode(distance));
        item.append(row);
      }
      if (location.notes) item.append(el('p', location.notes));
      if (location.mapsUrl && /^https:\/\//.test(location.mapsUrl)) {
        const link = el('a', parking.labels.maps, 'text-link'); link.href = location.mapsUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-label', `${parking.labels.maps}: ${location.name}`); item.append(link);
      }
      dialog.append(item);
    }
    dialog.append(el('hr', '', 'parking-dialog-divider'));
    dialog.append(button(ui.close, () => dialog.close(), 'primary-button'));
    dialog.addEventListener('close', () => {
      if (parkingMapDialog?.open) parkingMapDialog.close();
      parkingMapDialog?.remove();
      overlay = null;
      dialog.remove();
      origin?.focus();
    });
    overlay = dialog;
    app.append(dialog);
    if (parkingMapDialog) app.append(parkingMapDialog);
    dialog.showModal();
  }
  function openWishes() {
    if(overlay||transitioning)return;
    settlePendingForOverlay(ui.wishes);
    completeText?.();
    overlay=guestbook.open({parent:app,onClose:()=>{overlay=null;}});
  }
  function openQuickInvitation() {
    recorder.quickView();
    if (overlay || transitioning) return;
    settlePendingForOverlay(ui.invitation);
    completeText?.();
    renderInvitation(flow.nodes.find(n => n.id === flow.invitationNodeId), true);
  }
  function settlePendingForOverlay(label) {
    if (!pendingRequest) return;
    // Inline input temporarily enters an input node while its choice remains visible.
    // Cancel to that visible choice so closing an overlay never leaves a disabled form.
    navigate(() => engine.back());
    [...app.querySelectorAll('.toolbar-button')].find(control => control.title === label)?.focus();
  }
  async function continueStory(control, card, advance=()=>engine.advance(),beforeAdvance=()=>{}) {
    if (transitioning) return;
    transitioning = true; control.disabled = true;
    try {
      if (!reducedMotion.matches && document.visibilityState === 'visible') {
        const bounds = card.getBoundingClientRect();
        const x = window.innerWidth - 88 - (bounds.x + bounds.width / 2);
        const y = 38 - (bounds.y + bounds.height / 2);
        const animation = card.animate([
          { transform: card.style.transform, opacity: 1 },
          { transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(.025)`, opacity: 0 }
        ], { duration: 380, easing: 'ease-in', fill: 'forwards' });
        await Promise.race([animation.finished.catch(() => {}), new Promise(resolve => setTimeout(resolve, 500))]);
      }
    } catch { /* Animation is optional; graph advancement must still finish. */ }
    finally {
      transitioning = false;
      beforeAdvance();
      navigate(advance);
      app.querySelector('.choice-button, .continue-button, .toolbar-button')?.focus();
    }
  }
  function renderInvitation(node, quickView = false) {
    if (node.eventId !== event.id) throw new Error(`eventId không khớp: ${node.eventId}`);
    if (!quickView) useHash(true);
    if (assets['BG-01']) {
      document.documentElement.style.setProperty('--invitation-backdrop-image', `url("${assets['BG-01']}")`);
      document.documentElement.classList.add('invitation-active');
      app.classList.add('invitation-active');
      app.style.setProperty('background', `linear-gradient(#17151dcc, #17151dcc), url("${assets['BG-01']}") center / cover no-repeat fixed`);
    }
    const page = el('section', '', 'invitation-page');
    const origin = document.activeElement;
    if (quickView) {
      page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', ui.invitation);
      overlay = page;
      if (activeScene) activeScene.inert = true;
    }
    if (assets['BG-01']) page.style.backgroundImage = `url("${assets['BG-01']}")`;
    const card = el('article', '', 'invitation-card');
    const mapDialog = assets['INV-08-MAP'] ? document.createElement('dialog') : null;
    let mapDialogImage = null;
    if (mapDialog) {
      mapDialog.className = 'map-image-dialog';
      mapDialog.setAttribute('aria-label', ui.mapImageAlt);
      const dialogContent = el('div', '', 'map-image-dialog-content');
      const closeButton = button('×', () => mapDialog.close(), 'map-image-dialog-close');
      closeButton.setAttribute('aria-label', ui.closeMap);
      closeButton.title = ui.closeMap;
      dialogContent.append(closeButton);
      mapDialogImage = image(assets['INV-08-MAP'], ui.mapImageAlt, 'map-image-dialog-image');
      if (mapDialogImage) dialogContent.append(mapDialogImage);
      mapDialog.append(dialogContent);
      mapDialog.addEventListener('click', (event) => {
        if (event.target === mapDialog) mapDialog.close();
      });
    }
    if (event.ceremonies.length === 1) card.classList.add('single-ceremony-card');
    appendImage(card, assets['INV-02-SOURCE'], '', 'cap-icon decorative');
    card.append(el('p', invitationRecipientText(ui.invitationEyebrow, context), 'eyebrow'));
    const heading = el('div', '', 'invitation-heading');
    heading.append(el('h1', event.ceremonyTitle), el('p', event.graduateName, 'graduate-name'));
    card.append(heading);
    card.append(el('p', event.institution, 'institution'));
    card.append(el('p', invitationRecipientText(ui.chooseCeremony, context), 'invitation-intro'));

    const contacts = (Array.isArray(event.contacts) ? event.contacts : [])
      .map((contact) => {
        const phone = typeof contact.phone === 'string' ? contact.phone.trim() : '';
        const dialPhone = phone.replace(/[\s().-]/g, '');
        return { name: typeof contact.name === 'string' ? contact.name.trim() : '', phone, dialPhone };
      })
      .filter(({ dialPhone }) => /^\+?\d+$/.test(dialPhone));
    const firstCeremony = event.ceremonies[0];
    const hasSharedLocation = event.ceremonies.length > 1
      && Boolean(firstCeremony.venueName || firstCeremony.address || firstCeremony.googleMapsUrl)
      && event.ceremonies.every((ceremony) => ceremony.venueName === firstCeremony.venueName
        && ceremony.address === firstCeremony.address
        && ceremony.googleMapsUrl === firstCeremony.googleMapsUrl);
    const appendLocationDetails = (target, ceremony) => {
      if (ceremony.venueName || ceremony.address) {
        const locationLine = el('div', '', 'detail-line location-line');
        appendImage(locationLine, assets['INV-04-SOURCE'], '', 'detail-icon detail-icon--location decorative');
        const locationCopy = el('span', '', 'location-copy');
        locationCopy.append(document.createTextNode(`${ui.venue}: `));
        if (ceremony.venueName) {
          if (assets['INV-08-MAP']) {
            const venueLink = el('a', ceremony.venueName, 'text-link location-link');
            venueLink.href = assets['INV-08-MAP'];
            venueLink.setAttribute('aria-haspopup', 'dialog');
            venueLink.append(linkCue('external'));
            venueLink.addEventListener('click', (clickEvent) => {
              if (mapDialog?.isConnected && mapDialogImage?.isConnected && typeof mapDialog.showModal === 'function') {
                clickEvent.preventDefault();
                mapDialog.showModal();
              }
            });
            locationCopy.append(venueLink);
          } else {
            locationCopy.append(document.createTextNode(ceremony.venueName));
          }
        }
        if (ceremony.address) {
          if (ceremony.venueName) {
            locationCopy.append(document.createTextNode(','));
            locationCopy.append(document.createElement('br'));
          }
          if (ceremony.googleMapsUrl) {
            const addressLink = el('a', ceremony.address, 'text-link location-link');
            addressLink.href = ceremony.googleMapsUrl;
            addressLink.target = '_blank';
            addressLink.rel = 'noopener noreferrer';
            addressLink.append(linkCue('external'));
            locationCopy.append(addressLink);
          } else {
            locationCopy.append(document.createTextNode(ceremony.address));
          }
        } else {
          locationCopy.append(document.createTextNode(', ' + ui.pendingAddress));
        }
        locationLine.append(locationCopy);
        target.append(locationLine);
      } else {
        target.append(el('p', ui.pendingAddress, 'pending-detail'));
      }
    };
    const appendContacts = (target) => {
      if (!contacts.length) return;
      const contactLine = el('div', '', 'detail-line contact-line');
      appendImage(contactLine, assets['INV-07-SOURCE'], '', 'detail-icon detail-icon--phone decorative');
      const contactCopy = el('div', '', 'contact-copy');
      contactCopy.append(el('strong', ui.contacts + ':'));
      const contactList = el('div', '', 'contact-list');
      for (const contact of contacts) {
        const entry = el('span', '', 'contact-entry');
        if (contact.name) entry.append(el('span', contact.name + ':'));
        const phoneLink = el('a', contact.phone, 'text-link phone-link');
        phoneLink.href = 'tel:' + contact.dialPhone;
        entry.append(phoneLink);
        contactList.append(entry);
      }
      contactCopy.append(contactList);
      contactLine.append(contactCopy);
      target.append(contactLine);
    };
    const list = el('div', '', 'ceremony-list');
    if (event.ceremonies.length === 1) list.classList.add('single-ceremony');
    for (const [ceremonyIndex, ceremony] of event.ceremonies.entries()) {
      const item = el('section', '', 'ceremony');
      item.append(el('h2', ceremony.title));
      const dateLine = el('div', '', 'detail-line');
      appendImage(dateLine, assets['INV-03-SOURCE'], '', 'detail-icon detail-icon--calendar decorative');
      dateLine.append(el('strong', formatDate(ceremony.date)));
      item.append(dateLine);
      if (ceremony.ceremonyStartTime) {
        const time = ceremony.endTime ? `${ceremony.ceremonyStartTime}–${ceremony.endTime}` : ceremony.ceremonyStartTime;
        const timeLine = el('div', '', 'detail-line');
        appendImage(timeLine, assets['INV-06-SOURCE'], '', 'detail-icon detail-icon--clock decorative');
        timeLine.append(el('span', `${ui.time}: ${time}`));
        item.append(timeLine);
      }
      if (!hasSharedLocation) {
        appendLocationDetails(item, ceremony);
        if (ceremonyIndex === event.ceremonies.length - 1) appendContacts(item);
      }
      list.append(item);
    }
    card.append(list);
    if (hasSharedLocation) {
      const sharedDetails = el('div', '', 'shared-event-details');
      appendLocationDetails(sharedDetails, firstCeremony);
      appendContacts(sharedDetails);
      card.append(sharedDetails);
    }
    card.append(el('p', invitationRecipientText(event.note, context), 'closing-note'));
    const actions = el('div', '', 'card-actions');
    const closeQuick = () => {
      invitationObserver?.disconnect(); invitationObserver = null;
      overlay = null; page.remove();
      if (activeScene) activeScene.inert = false;
      document.documentElement.classList.remove('invitation-active');
      app.classList.remove('invitation-active'); app.style.removeProperty('background');
      origin?.focus();
    };
    const canContinue=!quickView||!progress.isPost(engine.current().id);
    const continueButton = button(canContinue ? ui.continue : ui.closeInvitation, () => {
      if(!canContinue)return closeQuick();
      return continueStory(continueButton,card,()=>{
        if(quickView){if(!engine.openInvitation())return;recorder.observe(engine.current().id);}
        engine.advance();
      },quickView?closeQuick:()=>{});
    }, 'primary-button');
    actions.append(continueButton);
    const downloadStatus = el('span', '', 'download-status');
    downloadStatus.setAttribute('role', 'status');
    let preparedFile = null, exportKey = '', exportJob = 0;
    const prepareAppleFile = async () => {
      const job = ++exportJob;
      preparedFile = null;
      downloadButton.disabled = true;
      downloadButton.textContent = ui.downloadingInvitation;
      try {
        const file = await prepareInvitationFile(card,profile.id);
        if(job===exportJob) preparedFile = file;
      } catch {
        if(job===exportJob) downloadStatus.textContent = ui.downloadInvitationError;
      } finally {
        if(job===exportJob) { downloadButton.disabled=false; downloadButton.textContent=ui.downloadInvitation; }
      }
    };
    const downloadButton = button(ui.downloadInvitation, async () => {
      if(usesAppleSave() && !preparedFile) { await prepareAppleFile(); return; }
      downloadButton.disabled = true;
      downloadButton.textContent = ui.downloadingInvitation;
      downloadStatus.textContent = '';
      try {
        if(preparedFile) {
          await saveInvitationFile(preparedFile);
          downloadStatus.textContent = ui.downloadInvitationAppleHint;
        } else await downloadInvitation(card, profile.id);
      }
      catch(error) { if(error.name!=='AbortError') downloadStatus.textContent = ui.downloadInvitationError; }
      finally {
        downloadButton.disabled = false;
        downloadButton.textContent = ui.downloadInvitation;
      }
    }, 'primary-button download-invitation');
    actions.append(downloadButton, downloadStatus);
    if (quickView) page.addEventListener('keydown', e => {
      if (mapDialog?.open) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if(!transitioning)closeQuick(); }
      if (e.key === 'Tab') {
        const controls = [...page.querySelectorAll('button, a[href]')].filter(n => !n.closest('dialog'));
        const first = controls[0], last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    card.append(actions);
    page.append(card);
    if (mapDialog) page.append(mapDialog);
    app.append(page);
    const fitCard = () => {
      const referenceHeight = parseFloat(getComputedStyle(card).getPropertyValue('--invitation-reference-height')) || 0;
      const scale = Math.min(1, (page.clientWidth - 24) / card.offsetWidth,
        (page.clientHeight - 24) / Math.max(card.offsetHeight, referenceHeight));
      card.style.transform = `translate(-50%, -50%) scale(${scale})`;
      const key = `${window.innerWidth}:${window.innerHeight}:${card.offsetWidth}`;
      if(usesAppleSave() && exportKey!==key) { exportKey=key; void prepareAppleFile(); }
    };
    invitationObserver = new ResizeObserver(fitCard);
    invitationObserver.observe(page);
    invitationObserver.observe(card);
    fitCard();
    document.fonts.ready.then(() => { if (card.isConnected) fitCard(); });
    continueButton.focus();
  }

  function renderDialogue(node, scene) {
    if (node.type === 'end' && !node.speakerId) {
      const previous = [...engine.history()].reverse().map(id => flow.nodes.find(n => n.id === id)).find(n => n?.speakerId && n?.text)
        ?? flow.nodes.find(n => n.next === node.id && n.speakerId);
      node = { ...previous, ...node, text: node.text ?? previous?.text };
    }
    const text = (node.text ?? node.prompt).replace(/\{\{ceremonies\.([\w-]+)\.(date|guestArrivalTime|ceremonyStartTime)\}\}/g, (_, id, field) => {
      const ceremony = event.ceremonies.find(item => item.id === id);
      const value = ceremony?.[field];
      if (!value) throw new Error(`Thiếu thông tin lịch: ${id}.${field}`);
      return field === 'date' ? new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`)) : value;
    });
    const character = characters[node.speakerId];
    const panel = dialoguePanel ?? el('div', '', 'dialogue-panel');
    panel.classList.toggle('has-choices', node.type === 'choice');
    const portraitId = character.portraits[node.portraitMood] ?? character.portraits.neutral;
    const portraitPath = assets[portraitId] ?? assets[character.portraits.neutral];
    let identity = panel.querySelector('.character-panel');
    let content = panel.querySelector('.dialogue-content');
    if (!identity || !content) {
      identity = el('aside', '', 'character-panel');
      if (assets['DLG-01-SOURCE']) identity.style.setProperty('--character-skin', `url("${assets['DLG-01-SOURCE']}")`);
      const nameplate = el('span', character.displayName, 'nameplate');
      if (assets['DLG-03-SOURCE']) {
        nameplate.style.backgroundImage = `url("${assets['DLG-03-SOURCE']}")`;
        nameplate.classList.add('nameplate-source');
      } else if (assets['UI-02-SOURCE']) nameplate.style.backgroundImage = `url("${assets['UI-02-SOURCE']}")`;
      const slot = el('div', '', 'portrait-slot');
      if (assets['DLG-02-SOURCE']) {
        slot.style.setProperty('--portrait-skin', `url("${assets['DLG-02-SOURCE']}")`);
        slot.classList.add('portrait-slot-source');
      }
      const portrait = image(portraitPath, `Chân dung ${character.displayName}`, 'portrait');
      if (portrait) {
        portrait.onerror = () => { portrait.onerror = null; portrait.src = assets[character.portraits.neutral]; };
        slot.append(portrait);
      }
      identity.append(slot, nameplate);
      content = el('div', '', 'dialogue-content');
      panel.append(content, identity);
      dialoguePanel = panel;
    } else {
      const nameplate = identity.querySelector('.nameplate');
      nameplate.textContent = character.displayName;
      const portrait = identity.querySelector('.portrait-slot .portrait');
      if (portrait) {
        portrait.alt = `Chân dung ${character.displayName}`;
        if (portraitPath && portrait.getAttribute('src') !== portraitPath) {
          portrait.onerror = () => { portrait.onerror = null; portrait.src = assets[character.portraits.neutral]; };
          portrait.src = portraitPath;
        }
      }
      content.replaceChildren();
    }
    const line = el('p', '', 'dialogue-text');
    content.append(line);
    if (node.type === 'choice') line.addEventListener('click', () => { if (isTyping && completeText) completeText(); });
    function typeLine(onComplete) {
      const glyphs = typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(text)].map(part => part.segment)
        : Array.from(text);
      let index = 0;
      let completed = false;
      const finish = () => {
        if (completed) return;
        completed = true;
        if (typeTimer) clearInterval(typeTimer);
        typeTimer = null;
        line.textContent = text;
        line.removeAttribute('aria-busy');
        isTyping = false;
        completeText = null;
        lastCompletedAt = performance.now();
        onComplete?.();
      };
      if (reducedMotion.matches || measuringLayout) finish();
      else {
        isTyping = true;
        completeText = finish;
        line.setAttribute('aria-busy', 'true');
        typeTimer = setInterval(() => {
          index = Math.min(index + 2, glyphs.length);
          line.textContent = glyphs.slice(0, index).join('');
          if (index === glyphs.length) finish();
        }, 28);
      }
    }
    if (node.type === 'input') {
      line.textContent = text;
      const form = el('form', '', 'custom-form');
      const label = el('label', invitationRecipientText(ui.inputLabel, context));
      const input = el('textarea'); input.id = 'custom-message'; input.rows = 3; label.htmlFor = input.id;
      input.setAttribute('aria-describedby', 'input-status');
      const status = el('p', '', 'input-status'); status.id = 'input-status'; status.setAttribute('role', 'status');
      const send = el('button', ui.send, 'primary-button'); send.type = 'submit';
      const back = button(ui.backChoices, () => navigate(() => engine.back()), 'primary-button');
      form.append(label, input, status, send, back);
      form.addEventListener('submit', async e => {
        e.preventDefault(); if (send.disabled) return;
        const message = normalizeMessage(input.value);
        if (!message) { status.textContent = invitationRecipientText(ui.invalidInput, context); input.focus(); return; }
        pendingInput=recorder.customInput(node.id, message);
        const controller = new AbortController(); pendingRequest = controller;
        send.disabled = true; input.disabled = true; form.setAttribute('aria-busy', 'true'); status.textContent = ui.thinking;
        const result = await routeInput(node, message, controller.signal);
        if (controller.signal.aborted || engine.current().id !== node.id || !form.isConnected) return;
        if(result.responseNodeId!==node.fallbackNext&&!responseBanks.banks[node.responseBankId]?.allowedResponseNodeIds.includes(result.responseNodeId)){result.responseNodeId=node.fallbackNext;result.outcome='invalid_response';}
        recorder.inputResult(pendingInput,result);pendingInput=null;pendingRequest=null;
        navigate(() => engine.resolveCustomResponse(result.responseNodeId));
      });
      content.append(form);
    } else if (node.type === 'choice') {
      const options = el('div', '', 'choice-list');
      options.classList.add('choice-list--pending');
      options.inert = true;
      options.setAttribute('aria-hidden', 'true');
      for (const option of node.options) {
        const inputNode = flow.nodes.find(item => item.id === option.next && item.type === 'input');
        if (inputNode) {
          const form = el('form', '', 'inline-custom');
          const input = el('input'); input.type = 'text'; input.placeholder = option.label;
          input.setAttribute('aria-label', invitationRecipientText(ui.inputLabel, context));
          const status = el('p', '', 'input-status'); status.id = `status-${inputNode.id}`; status.setAttribute('role', 'status');
          input.setAttribute('aria-describedby', status.id);
          const send = el('button', ui.send, 'primary-button'); send.type = 'submit';
          form.append(input, send, status);
          form.addEventListener('submit', async e => {
            e.preventDefault(); if (send.disabled) return;
            const message = normalizeMessage(input.value);
            if (!message) { status.textContent = invitationRecipientText(ui.invalidInput, context); input.focus(); return; }
            clearTimers();
            if (!engine.choose(option.id)) return;
            pendingInput=recorder.customInput(inputNode.id, message);
            const controller = new AbortController(); pendingRequest = controller;
            options.querySelectorAll('button, input').forEach(control => { control.disabled = true; });
            form.setAttribute('aria-busy', 'true'); status.textContent = ui.thinking;
            const result = await routeInput(inputNode, message, controller.signal);
            if (controller.signal.aborted || engine.current().id !== inputNode.id || !form.isConnected) return;
            if(result.responseNodeId!==inputNode.fallbackNext&&!responseBanks.banks[inputNode.responseBankId]?.allowedResponseNodeIds.includes(result.responseNodeId)){result.responseNodeId=inputNode.fallbackNext;result.outcome='invalid_response';}
            recorder.inputResult(pendingInput,result);pendingInput=null;pendingRequest=null;
            navigate(() => engine.resolveCustomResponse(result.responseNodeId));
          });
          options.append(form);
          continue;
        }
        const choice = button(option.label, () => navigate(() => engine.choose(option.id)), 'choice-button');
        appendImage(choice, assets['UI-04-SOURCE'], '', 'choice-cursor decorative');
        options.append(choice);
      }
      options.addEventListener('keydown', e => {
        if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
        const buttons = [...options.querySelectorAll('button')]; const index = buttons.indexOf(document.activeElement);
        if (index < 0) return;
        e.preventDefault(); buttons[(index + (e.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length].focus();
      });
      content.append(options);
      typeLine(() => {
        options.classList.remove('choice-list--pending');
        options.inert = false;
        options.removeAttribute('aria-hidden');
      });
    } else if (node.type === 'end') {
      line.textContent = text;
      const endNote=button('',replay,'primary-button dialogue-end-note');
      endNote.append(el('span',ui.endNote));
      appendImage(endNote,assets['UI-05-SOURCE'],'','next-icon end-note-icon decorative');
      content.append(endNote);
    } else {
      const next = button('', () => {
        if (isTyping && completeText) { completeText(); return; }
        if (performance.now() - lastCompletedAt < 180) return;
        navigate(() => engine.advance());
      }, 'primary-button continue-button');
      next.setAttribute('aria-label', ui.continue);
      line.addEventListener('click', () => next.click());
      appendImage(next, assets['UI-05-SOURCE'], '', 'next-icon decorative');
      content.append(next);
      typeLine();
    }
    if (panel.parentNode !== scene) scene.append(panel);
    return panel;
  }

  function renderReveal(node, scene) {
    const reveal = el('div', '', 'reveal');
    const prop = el('div', '', 'envelope-pair');
    appendImage(prop, assets['FX-01-SOURCE'], '', 'envelope-image envelope-closed decorative');
    appendImage(prop, assets['FX-02-SOURCE'], '', 'envelope-image envelope-open decorative');
    reveal.append(prop);
    const open = button(node.buttonLabel ?? ui.openInvitation, () => {
      if (reveal.classList.contains('opening')) return;
      reveal.classList.add('opening');
      open.disabled = true;
      revealTimer = setTimeout(() => navigate(() => engine.advance()), reducedMotion.matches ? 0 : 600);
    }, 'primary-button open-button');
    reveal.append(open);
    scene.append(reveal);
  }

  const layoutReferences = [];
  function buildLayoutReferences() {
    const stage = el('section', '', 'scene');
    Object.assign(stage.style, { position: 'absolute', width: '100%', visibility: 'hidden', pointerEvents: 'none' });
    app.append(stage);
    const originalPanel = dialoguePanel;
    dialoguePanel = null;
    measuringLayout = true;
    try {
      for (const node of flow.nodes.filter(n => ['dialogue', 'choice', 'end'].includes(n.type))) {
        const panel = renderDialogue(node, stage);
        const reference = panel.cloneNode(true);
        reference.style.minHeight = '0';
        reference.style.position = 'absolute';
        reference.style.visibility = 'hidden';
        reference.style.pointerEvents = 'none';
        layoutReferences.push(reference);
      }
    } finally {
      clearTimers(); stage.remove(); dialoguePanel = originalPanel; measuringLayout = false;
    }
  }
  function updateDialoguePanelHeight() {
    if (!layoutReferences.length) return;
    const scene = app.querySelector('.scene');
    if (!scene) return;
    let height = 0;
    const style = getComputedStyle(scene);
    const availableWidth = scene.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    for (const reference of layoutReferences) {
      reference.style.width = `${Math.min(availableWidth, 1120)}px`;
      scene.append(reference);
      height = Math.max(height, reference.getBoundingClientRect().height);
      reference.remove();
    }
    app.style.setProperty('--dialogue-panel-min-height', `${Math.ceil(height)}px`);
  }

  function render() {
    invitationObserver?.disconnect();
    invitationObserver = null;
    clearTimers();
    const node = engine.current();
    if (!node) throw new Error('Không tìm thấy node hiện tại');
    recorder.observe(node.id);
    recorder.view(node.sourceNodeId);
    progress.checkpoint(node, engine.selections().post_invitation_rsvp, engine.history());
    app.dataset.nodeId = node.id;
    if (node.type === 'invitation') {
      activeScene = null;
      app.replaceChildren();
      renderInvitation(node);
      return;
    }
    document.documentElement.classList.remove('invitation-active');
    document.documentElement.style.removeProperty('--invitation-backdrop-image');
    app.classList.remove('invitation-active');
    app.style.removeProperty('background');
    useHash(false);
    if (!activeScene?.isConnected) {
      activeScene = el('section', '', 'scene');
      if (assets['BG-01']) activeScene.style.backgroundImage = `url("${assets['BG-01']}")`;
      app.replaceChildren(activeScene);
    }
    const scene = activeScene;
    renderToolbar(scene);
    scene.querySelector('.reveal')?.remove();
    if (node.type === 'reveal') {
      scene.querySelector('.dialogue-panel')?.remove();
      renderReveal(node, scene);
    } else {
      renderDialogue(node, scene);
    }
    if (!app.style.getPropertyValue('--dialogue-panel-min-height')) updateDialoguePanelHeight();
  }

  window.addEventListener('hashchange', () => {
    useHash(engine.current().type === 'invitation');
  });
  const initialSearch = location.search;
  window.addEventListener('popstate', () => {
    if (location.search !== initialSearch) { recorder.stop(); clearTimers(); location.reload(); }
  });
  window.addEventListener('keydown', event => {
    if (overlay || transitioning || app.querySelector('dialog[open]')) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target instanceof HTMLElement && event.target.closest('button, a, input, textarea, select, [contenteditable]')) return;
    const node = engine.current();
    if (node.type === 'choice' && isTyping && completeText) { event.preventDefault(); completeText(); return; }
    if (node.type === 'dialogue' || node.type === 'reveal') {
      event.preventDefault();
      app.querySelector(node.type === 'reveal' ? '.open-button' : '.continue-button')?.click();
    }
  });
  try { await document.fonts.load('400 20px DeArPix'); }
  catch(error) { console.warn('Preferred invitation font unavailable; using the CSS fallback.',error.message); }
  await document.fonts.ready;
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(updateDialoguePanelHeight);
  });
  buildLayoutReferences();
  render();
  if(context.recipientKey==='default'&&recorder.enabled)recorder.activate();
} catch (error) {
  console.error(error);
  app.replaceChildren(el('p', `Không thể mở thiệp mời: ${error.message}`, 'load-error'));
}
