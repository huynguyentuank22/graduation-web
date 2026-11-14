import { routeInput } from './dialogue/routing.js';
import { normalizeMessage } from './dialogue/input.js';
import { createDialogueEngine } from './dialogue/engine.js';
import { inspectDialogue } from './dialogue/validate.js';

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
const formatDate = value => new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
}).format(new Date(`${value}T00:00:00Z`));

try {
  const [flow, event, characters, assets, ui, responseBanks] = await Promise.all([
    fetchJson('./src/data/conversation.vi.json'),
    fetchJson('./src/data/event.json'),
    fetchJson('./src/data/characters.json'),
    fetchJson('./src/data/assets.json'),
    fetchJson('./src/data/ui.vi.json'),
    fetchJson('./src/data/response-bank.vi.json')
  ]);
  const report = inspectDialogue(flow, characters, responseBanks.banks);
  if (report.errors.length) throw new Error(report.errors.join('; '));
  if (report.warnings.length) console.warn('Cảnh báo hội thoại:', report.warnings);
  const engine = createDialogueEngine(flow, {
    banks: responseBanks.banks,
    initialNodeId: location.hash === '#invitation' ? flow.invitationNodeId : flow.startNodeId
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let typeTimer = null;
  let revealTimer = null;
  let isTyping = false;
  let completeText = null;
  let lastCompletedAt = 0;
  let invitationObserver = null;
  let pendingRequest = null;

  function clearTimers() {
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
    clearTimers();
    action();
    render();
  }
  function showInvitation() {
    navigate(() => engine.skip());
  }
  function replay() {
    navigate(() => engine.replay());
  }
  function useHash(invitation) {
    const target = invitation ? '#invitation' : location.pathname + location.search;
    if ((location.hash === '#invitation') !== invitation) history.replaceState(null, '', target);
  }

  function renderInvitation(node) {
    if (node.eventId !== event.id) throw new Error(`eventId không khớp: ${node.eventId}`);
    useHash(true);
    document.title = `${event.ceremonyTitle} · ${event.graduateName}`;
    const page = el('section', '', 'invitation-page');
    if (assets['BG-01']) page.style.backgroundImage = `url("${assets['BG-01']}")`;
    const card = el('article', '', 'invitation-card');
    appendImage(card, assets['INV-02-SOURCE'], '', 'cap-icon decorative');
    card.append(el('p', ui.invitationEyebrow, 'eyebrow'));
    card.append(el('h1', event.ceremonyTitle));
    card.append(el('p', event.graduateName, 'graduate-name'));
    card.append(el('p', event.institution, 'institution'));
    card.append(el('p', ui.chooseCeremony, 'invitation-intro'));

    const list = el('div', '', 'ceremony-list');
    for (const ceremony of event.ceremonies) {
      const item = el('section', '', 'ceremony');
      item.append(el('h2', ceremony.title));
      const dateLine = el('div', '', 'detail-line');
      appendImage(dateLine, assets['INV-03-SOURCE'], '', 'detail-icon decorative');
      dateLine.append(el('strong', formatDate(ceremony.date)));
      item.append(dateLine);
      if (ceremony.guestArrivalTime) item.append(el('p', `${ui.arrival} ${ceremony.guestArrivalTime}`));
      if (ceremony.ceremonyStartTime) {
        const time = ceremony.endTime ? `${ceremony.ceremonyStartTime}–${ceremony.endTime}` : ceremony.ceremonyStartTime;
        item.append(el('p', `${ui.time}: ${time}`));
      }
      if (ceremony.venueName) {
        const venueLine = el('div', '', 'detail-line');
        appendImage(venueLine, assets['INV-04-SOURCE'], '', 'detail-icon decorative');
        venueLine.append(el('span', `${ui.venue}: ${ceremony.venueName}`));
        item.append(venueLine);
      }
      if (ceremony.address) item.append(el('p', ceremony.address));
      else item.append(el('p', ui.pendingAddress, 'pending-detail'));
      if (ceremony.googleMapsUrl) {
        const map = el('a', ui.map, 'text-link');
        map.href = ceremony.googleMapsUrl;
        map.target = '_blank';
        map.rel = 'noopener noreferrer';
        item.append(map);
      }
      if (ceremony.status === 'tentative') item.append(el('p', ui.tentative, 'tentative'));
      list.append(item);
    }
    card.append(list);
    card.append(el('p', event.note, 'closing-note'));
    const actions = el('div', '', 'card-actions');
    actions.append(button(ui.replay, replay, 'primary-button'));
    if (event.sourceUrl) {
      const source = el('a', ui.source, 'source-link');
      source.href = event.sourceUrl;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      actions.append(source);
    }
    card.append(actions);
    page.append(card);
    app.append(page);
    const fitCard = () => {
      const scale = Math.min(1, (page.clientWidth - 24) / card.offsetWidth, (page.clientHeight - 24) / card.offsetHeight);
      card.style.transform = `translate(-50%, -50%) scale(${scale})`;
    };
    invitationObserver = new ResizeObserver(fitCard);
    invitationObserver.observe(page);
    invitationObserver.observe(card);
    fitCard();
    document.fonts.ready.then(() => { if (card.isConnected) fitCard(); });
  }

  function renderDialogue(node, scene) {
    const text = (node.text ?? node.prompt).replace(/\{\{ceremonies\.([\w-]+)\.(date|guestArrivalTime|ceremonyStartTime)\}\}/g, (_, id, field) => {
      const ceremony = event.ceremonies.find(item => item.id === id);
      const value = ceremony?.[field];
      if (!value) throw new Error(`Thiếu thông tin lịch: ${id}.${field}`);
      return field === 'date' ? new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`)) : value;
    });
    const character = characters[node.speakerId];
    const panel = el('div', '', 'dialogue-panel');
    if (node.type === 'choice') panel.classList.add('has-choices');
    const portraitId = character.portraits[node.portraitMood] ?? character.portraits.neutral;
    const portrait = image(assets[portraitId] ?? assets[character.portraits.neutral], `Chân dung ${character.displayName}`, 'portrait');
    const identity = el('aside', '', 'character-panel');
    if (assets['DLG-01-SOURCE']) identity.style.setProperty('--character-skin', `url("${assets['DLG-01-SOURCE']}")`);
    const nameplate = el('span', character.displayName, 'nameplate');
    if (assets['DLG-03-SOURCE']) {
      nameplate.style.backgroundImage = `url("${assets['DLG-03-SOURCE']}")`;
      nameplate.classList.add('nameplate-source');
    } else if (assets['UI-02-SOURCE']) nameplate.style.backgroundImage = `url("${assets['UI-02-SOURCE']}")`;
    if (portrait) {
      portrait.onerror = () => { portrait.onerror = null; portrait.src = assets[character.portraits.neutral]; };
      const slot = el('div', '', 'portrait-slot');
      if (assets['DLG-02-SOURCE']) {
        slot.style.setProperty('--portrait-skin', `url("${assets['DLG-02-SOURCE']}")`);
        slot.classList.add('portrait-slot-source');
      }
      slot.append(portrait);
      identity.append(slot);
    }
    const content = el('div', '', 'dialogue-content');
    identity.append(nameplate);
    const line = el('p', '', 'dialogue-text');
    content.append(line);
    if (node.type === 'choice') line.addEventListener('click', () => { if (isTyping && completeText) completeText(); });
    function typeLine() {
      const glyphs = typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(text)].map(part => part.segment)
        : Array.from(text);
      let index = 0;
      const finish = () => {
        if (typeTimer) clearInterval(typeTimer);
        typeTimer = null;
        line.textContent = text;
        isTyping = false;
        completeText = null;
        lastCompletedAt = performance.now();
      };
      if (reducedMotion.matches) finish();
      else {
        isTyping = true;
        completeText = finish;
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
      const label = el('label', ui.inputLabel);
      const input = el('textarea'); input.id = 'custom-message'; input.rows = 3; label.htmlFor = input.id;
      input.setAttribute('aria-describedby', 'input-status');
      const status = el('p', '', 'input-status'); status.id = 'input-status'; status.setAttribute('role', 'status');
      const send = el('button', ui.send, 'primary-button'); send.type = 'submit';
      const back = button(ui.backChoices, () => navigate(() => engine.back()), 'primary-button');
      form.append(label, input, status, send, back);
      form.addEventListener('submit', async e => {
        e.preventDefault(); if (send.disabled) return;
        const message = normalizeMessage(input.value);
        if (!message) { status.textContent = ui.invalidInput; input.focus(); return; }
        const controller = new AbortController(); pendingRequest = controller;
        send.disabled = true; input.disabled = true; form.setAttribute('aria-busy', 'true'); status.textContent = ui.thinking;
        const id = await routeInput(node, message, controller.signal);
        if (controller.signal.aborted || engine.current().id !== node.id || !form.isConnected) return;
        navigate(() => engine.resolveCustomResponse(id));
      });
      content.append(form);
    } else if (node.type === 'choice') {
      typeLine();
      const options = el('div', '', 'choice-list');
      for (const option of node.options) {
        const inputNode = flow.nodes.find(item => item.id === option.next && item.type === 'input');
        if (inputNode) {
          const form = el('form', '', 'inline-custom');
          const input = el('input'); input.type = 'text'; input.placeholder = option.label;
          input.setAttribute('aria-label', ui.inputLabel);
          const status = el('p', '', 'input-status'); status.id = `status-${inputNode.id}`; status.setAttribute('role', 'status');
          input.setAttribute('aria-describedby', status.id);
          const send = el('button', ui.send, 'primary-button'); send.type = 'submit';
          form.append(input, send, status);
          form.addEventListener('submit', async e => {
            e.preventDefault(); if (send.disabled) return;
            const message = normalizeMessage(input.value);
            if (!message) { status.textContent = ui.invalidInput; input.focus(); return; }
            clearTimers();
            if (!engine.choose(option.id)) return;
            const controller = new AbortController(); pendingRequest = controller;
            options.querySelectorAll('button, input').forEach(control => { control.disabled = true; });
            form.setAttribute('aria-busy', 'true'); status.textContent = ui.thinking;
            const id = await routeInput(inputNode, message, controller.signal);
            if (controller.signal.aborted || engine.current().id !== inputNode.id || !form.isConnected) return;
            navigate(() => engine.resolveCustomResponse(id));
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
    panel.append(content, identity);
    scene.append(panel);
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

  function render() {
    invitationObserver?.disconnect();
    invitationObserver = null;
    clearTimers();
    const node = engine.current();
    if (!node) throw new Error('Không tìm thấy node hiện tại');
    app.replaceChildren();
    if (node.type === 'invitation') { renderInvitation(node); return; }
    useHash(false);
    document.title = `Thiệp mời tốt nghiệp · ${event.graduateName}`;
    const scene = el('section', '', 'scene');
    if (assets['BG-01']) scene.style.backgroundImage = `url("${assets['BG-01']}")`;
    const topbar = el('div', '', 'topbar');
    topbar.append(button(ui.skip, showInvitation, 'skip-button'));
    scene.append(topbar);
    if (node.type === 'reveal') renderReveal(node, scene);
    else renderDialogue(node, scene);
    app.append(scene);
  }

  window.addEventListener('hashchange', () => {
    if (location.hash === '#invitation' && engine.current().type !== 'invitation') showInvitation();
  });
  window.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target instanceof HTMLElement && event.target.closest('button, a, input, textarea, select, [contenteditable]')) return;
    const node = engine.current();
    if (node.type === 'choice' && isTyping && completeText) { event.preventDefault(); completeText(); return; }
    if (node.type === 'dialogue' || node.type === 'reveal') {
      event.preventDefault();
      app.querySelector(node.type === 'reveal' ? '.open-button' : '.continue-button')?.click();
    }
  });
  render();
} catch (error) {
  console.error(error);
  app.replaceChildren(el('p', `Không thể mở thiệp mời: ${error.message}`, 'load-error'));
}
