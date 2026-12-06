// =============================================================
// ui/fly.js — reward icons that pop out and fly to the HUD.
// Listens to 'rewards:granted'.
// =============================================================

import { h, icon, centerOf } from './dom.js';
import { events } from '../core/events.js';
import { itemIcon } from '../data/items.js';
import { play } from '../core/audio.js';

const TARGETS = {
  coins: '#hud-coins',
  pearls: '#hud-pearls',
  xp: '#hud-level',
  energy: '#hud-energy',
};

function targetFor(item) {
  const sel = TARGETS[item] ?? '#btn-bag';
  return document.querySelector(sel) ?? document.querySelector('#btn-bag');
}

export function flyRewards(list, at) {
  const layer = document.getElementById('ui-fx');
  const start = at ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  list.forEach(({ item, qty }, i) => {
    const el = h('div', { class: 'fly' }, icon(itemIcon(item), 34), h('b', {}, `+${qty}`));
    layer.append(el);
    const spread = (i - (list.length - 1) / 2) * 44;
    el.style.transform = `translate(${start.x - 20}px, ${start.y - 20}px) scale(0.4)`;
    // pop
    setTimeout(() => {
      el.style.transition = 'transform 0.35s cubic-bezier(.2,1.6,.4,1), opacity 0.3s';
      el.style.transform = `translate(${start.x - 20 + spread}px, ${start.y - 70}px) scale(1)`;
    }, 20 + i * 90);
    // fly to the HUD
    setTimeout(() => {
      const t = targetFor(item);
      const c = t ? centerOf(t) : { x: 40, y: 40 };
      el.style.transition = 'transform 0.6s cubic-bezier(.6,0,.4,1), opacity 0.6s';
      el.style.transform = `translate(${c.x - 20}px, ${c.y - 20}px) scale(0.5)`;
      el.style.opacity = '0.2';
      t?.classList.add('bump');
      setTimeout(() => t?.classList.remove('bump'), 700);
      if (item === 'coins') play('coin');
    }, 700 + i * 90);
    setTimeout(() => el.remove(), 1500 + i * 90);
  });
  if (list.some((r) => !TARGETS[r.item])) play('item');
}

events.on('rewards:granted', ({ list, at }) => flyRewards(list, at));
