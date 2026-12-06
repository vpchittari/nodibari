// =============================================================
// ui/panels/energyPanel.js — shown when you run low on energy or
// tap the energy bar: eat food, see the refill timer.
// =============================================================

import { h, icon, clear, countdown, liveRefresh } from '../dom.js';
import { state } from '../../core/state.js';
import { openModal } from '../modal.js';
import * as energy from '../../systems/energy.js';
import { listByCategory } from '../../systems/inventory.js';
import { formatDuration } from '../../core/time.js';
import { BALANCE } from '../../config/balance.js';
import { play } from '../../core/audio.js';

export function openEnergy({ needed } = {}) {
  const body = h('div', { class: 'energy-panel' });
  const m = openModal({ title: needed ? 'Not enough energy' : 'Energy', body, headerIcon: 'item_energy' });
  const sig = () => JSON.stringify([energy.current(), energy.max(), state.inventory]);
  m.closed.then(liveRefresh(body, sig, render));

  function render() {
    const foods = listByCategory('food').sort((a, b) => a.def.energy - b.def.energy);
    clear(body).append(
      needed ? h('p', {}, `You need ${needed} energy for that. You have ${energy.current()}.`) : null,
      h('div', { class: 'energy-big' }, icon('item_energy', 44), h('b', {}, `${energy.current()} / ${energy.max()}`)),
      h('p', { class: 'muted' }, energy.current() >= energy.max()
        ? 'Full! Food can take you above the maximum.'
        : h('span', {}, `+1 every ${BALANCE.energy.regenSeconds}s — `, countdown(Date.now() + energy.secondsToFull() * 1000, 'full now', 'full in '))),
      h('h4', {}, 'Eat something'),
      foods.length
        ? h('div', { class: 'item-grid' }, foods.map(({ id, qty, def }) => h('div', { class: 'item-card' },
          icon(def.icon, 52), h('div', { class: 'item-name' }, def.name), h('div', { class: 'item-qty' }, `×${qty}`),
          h('button', { class: 'btn small primary', onclick: () => { energy.eat(id); play('item'); render(); } }, `+${def.energy}⚡`))))
        : h('p', { class: 'empty' }, 'No food in your bag. Cook in the Rannaghor (kitchen) at home, open chests, or wait for energy to refill.'),
      h('p', { class: 'muted small' }, 'Tip: levelling up refills your energy. Decorations raise your max energy.'),
    );
  }
  render();
}
