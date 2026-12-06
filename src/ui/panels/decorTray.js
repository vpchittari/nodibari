// =============================================================
// ui/panels/decorTray.js — the bottom tray in decorate mode.
// Drag a decoration from here onto the ground.
// =============================================================

import { h, icon, clear } from '../dom.js';
import { DECORATIONS } from '../../data/decorations.js';
import { state } from '../../core/state.js';
import * as energy from '../../systems/energy.js';
import { events } from '../../core/events.js';

let scene = null;
let tray = null;

export function showTray(s) {
  scene = s;
  tray = h('div', { class: 'decor-tray' });
  document.getElementById('ui-hud').append(tray);
  refreshTray();
}

export function hideTray() {
  tray?.remove();
  tray = null;
}

export function refreshTray() {
  if (!tray) return;
  const owned = Object.entries(state.home.decorStore ?? {}).filter(([, n]) => n > 0);
  clear(tray).append(
    h('div', { class: 'tray-head' },
      h('b', {}, 'Decorate'),
      h('span', { class: 'muted small' }, ` Charm ${energy.charm()} (+${energy.charm()} max energy)`),
      h('button', { class: 'btn small primary', onclick: () => events.emit('ui:decorate') }, 'Done')),
    owned.length
      ? h('div', { class: 'tray-items' }, owned.map(([type, n]) => {
        const el = h('div', { class: 'tray-item', title: DECORATIONS[type].name },
          icon(DECORATIONS[type].sprite, 56), h('span', { class: 'cnt' }, `×${n}`));
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); scene?.beginTrayDrag(type, e); });
        el.style.touchAction = 'none';
        return el;
      }))
      : h('p', { class: 'muted small' }, 'No decorations in storage. Buy some at the Haat (market). Drag placed ones to move them; tap one to put it away.'));
}
