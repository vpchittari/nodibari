// =============================================================
// ui/modal.js — open panels/popups on top of the game.
//
//   const m = openModal({ title: 'Kitchen', body: el, className: 'wide' });
//   m.close();  await m.closed;
//
// queue(fn): show modals one after another (story popups use it
// so a dialogue never appears on top of a reward screen).
// =============================================================

import { h, icon } from './dom.js';
import { events } from '../core/events.js';

const root = () => document.getElementById('ui-modals');
let openCount = 0;

export function isModalOpen() {
  return openCount > 0;
}

export function openModal({ title, body, className = '', closable = true, onClose, headerIcon } = {}) {
  let resolveClosed;
  const closed = new Promise((r) => { resolveClosed = r; });
  const backdrop = h('div', { class: 'modal-backdrop' });
  const closeBtn = closable ? h('button', { class: 'modal-close', 'aria-label': 'Close', onclick: () => close() }, '✕') : null;
  const panel = h('div', { class: `modal ${className}` },
    title ? h('div', { class: 'modal-title' }, headerIcon ? icon(headerIcon, 34) : null, h('span', {}, title), closeBtn) : closeBtn,
    h('div', { class: 'modal-body' }, body));
  const wrap = h('div', { class: 'modal-wrap' }, backdrop, panel);
  if (closable) backdrop.addEventListener('click', () => close());
  root().append(wrap);
  openCount++;
  events.emit('ui:modal', { open: true });
  requestAnimationFrame(() => wrap.classList.add('show'));

  let isClosed = false;
  function close(result) {
    if (isClosed) return;
    isClosed = true;
    openCount--;
    wrap.classList.remove('show');
    setTimeout(() => wrap.remove(), 220);
    onClose?.(result);
    events.emit('ui:modal', { open: false });
    resolveClosed(result);
  }
  return { el: panel, body: panel.querySelector('.modal-body'), close, closed };
}

// ---- sequential queue ----
let chain = Promise.resolve();
let pending = 0;

/** Run `fn` (which returns a Promise) after everything queued before it. */
export function queue(fn) {
  pending++;
  const p = chain.then(() => fn()).catch((e) => console.error(e)).finally(() => { pending--; });
  chain = p;
  return p;
}

export function queueBusy() {
  return pending > 0;
}
