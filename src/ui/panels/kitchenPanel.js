// =============================================================
// ui/panels/kitchenPanel.js — cook food for energy.
// =============================================================

import { h, icon, clear, countdown, liveRefresh } from '../dom.js';
import { state } from '../../core/state.js';
import { openModal } from '../modal.js';
import { RECIPES } from '../../data/recipes.js';
import { ITEMS } from '../../data/items.js';
import * as buildings from '../../systems/buildings.js';
import { formatDuration } from '../../core/time.js';
import { play } from '../../core/audio.js';
import { costList } from './buildingPanel.js';

export function openKitchen() {
  const body = h('div', { class: 'kitchen' });
  const m = openModal({ title: 'Rannaghor — Kitchen', body, className: 'wide', headerIcon: 'item_cha' });
  const sig = () => JSON.stringify([buildings.cooking().map((c) => [c.recipe, c.left <= 0]), state.inventory, state.wallet.pearls]);
  m.closed.then(liveRefresh(body, sig, render));

  function render() {
    clear(body);
    const cooks = buildings.cooking();
    const slots = buildings.cookSlots();
    body.append(h('h4', {}, `On the stove (${cooks.length}/${slots})`));
    body.append(h('div', { class: 'stove' },
      cooks.length ? cooks.map((c, i) => {
        const food = ITEMS[RECIPES[c.recipe].food];
        return h('div', { class: 'stove-slot' }, icon(food.icon, 48),
          h('div', {}, h('b', {}, food.name), h('div', { class: 'muted' }, countdown(c.endsAt))),
          c.left > 0
            ? h('button', { class: 'btn small', onclick: () => { buildings.skipCooking(i); render(); } }, `Finish ${buildings.skipCost(c.left)} `, icon('item_pearl', 18))
            : null);
      }) : h('p', { class: 'muted' }, 'Nothing cooking.')));
    if (cooks.some((c) => c.left <= 0)) {
      body.append(h('button', { class: 'btn primary big', onclick: () => { buildings.collectCooked(); play('item'); render(); } }, 'Collect food'));
    }
    body.append(h('h4', {}, 'Recipes'));
    body.append(h('div', { class: 'recipes' }, Object.entries(RECIPES).map(([id, r]) => {
      const food = ITEMS[r.food];
      const why = buildings.canCook(id);
      return h('div', { class: 'recipe' },
        icon(food.icon, 56),
        h('div', { class: 'recipe-info' },
          h('b', {}, food.name), h('span', { class: 'energy-tag' }, `+${food.energy}⚡`),
          h('div', { class: 'muted small' }, `${formatDuration(r.seconds)} • ${food.desc}`),
          costList(r.inputs)),
        h('button', { class: 'btn primary', disabled: !!why, onclick: () => { if (buildings.cook(id)) { play('tap'); render(); } } }, why ?? 'Cook'));
    })));
  }
  render();
}
