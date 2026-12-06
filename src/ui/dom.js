// =============================================================
// ui/dom.js — tiny helpers for building HTML UI.
//
//   h('div', { class: 'panel', onclick: fn }, 'text', childEl)
//   icon('item_coin', 32)  -> <img>
// =============================================================

import { spriteUrl } from '../assets/sprites.js';
import { play } from '../core/audio.js';

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') {
      const ev = k.slice(2).toLowerCase();
      if (ev === 'click') {
        el.addEventListener('click', (e) => { play('tap'); v(e); });
      } else el.addEventListener(ev, v);
    } else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function icon(key, size = 32, cls = '') {
  return h('img', { class: `icon ${cls}`, src: spriteUrl(key), width: size, height: size, alt: '', draggable: 'false' });
}

export const $ = (sel, root = document) => root.querySelector(sel);

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

/** A row of reward chips: [{item, qty}] */
export function rewardChips(list, iconFor) {
  return h('div', { class: 'chips' }, list.map(({ item, qty }) =>
    h('span', { class: 'chip' }, icon(iconFor(item), 24), `${qty}`)));
}

/** Element's centre on screen. */
export function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
