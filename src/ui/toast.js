// =============================================================
// ui/toast.js — short messages that fade away.
//   toast('Needs the study key', { icon: 'item_study_key' })
// =============================================================

import { h, icon } from './dom.js';

export function toast(text, { icon: iconKey, ms = 2200, kind = '' } = {}) {
  const box = document.getElementById('ui-toasts');
  const el = h('div', { class: `toast ${kind}` }, iconKey ? icon(iconKey, 26) : null, h('span', {}, text));
  box.append(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, ms);
}
