// =============================================================
// ui/panels/craftPanel.js — a crafting station in a chapter
// (village kitchen, muri stall, cane press). One thing at a time.
//
// recipes: [{ id, gives: { item: qty }, needs: { item: qty }, seconds }]
// state:   the station's saved state (uses state.cr)
// =============================================================

import { h, icon, clear, countdown, liveRefresh } from '../dom.js';
import { state as gameState } from '../../core/state.js';
import { openModal } from '../modal.js';
import { costList } from './buildingPanel.js';
import * as inventory from '../../systems/inventory.js';
import { grant } from '../../systems/rewards.js';
import { ITEMS, itemIcon, itemName } from '../../data/items.js';
import { formatDuration } from '../../core/time.js';
import { BALANCE } from '../../config/balance.js';
import { events } from '../../core/events.js';
import { play } from '../../core/audio.js';

export function openCraft({ title, icon: iconKey, recipes, state, onChange }) {
  return new Promise((resolve) => {
    const body = h('div', { class: 'kitchen' });
    const m = openModal({ title, body, className: 'wide', headerIcon: iconKey, onClose: resolve });
    // redraw only when something changes (not every second), so taps are never lost
    const sig = () => JSON.stringify([state.cr?.recipe, state.cr && state.cr.endsAt <= Date.now(), gameState.inventory]);
    m.closed.then(liveRefresh(body, sig, render));

    function collect() {
      const r = recipes.find((x) => x.id === state.cr.recipe);
      state.cr = null;
      grant({ items: r.gives });
      for (const item of Object.keys(r.gives)) events.emit('item:crafted', { item });
      play('item');
      onChange();
      render();
    }

    function render() {
      clear(body);
      if (state.cr) {
        const r = recipes.find((x) => x.id === state.cr.recipe);
        const out = Object.keys(r.gives)[0];
        const left = Math.max(0, (state.cr.endsAt - Date.now()) / 1000);
        body.append(h('div', { class: 'stove-slot' }, icon(itemIcon(out), 52),
          h('div', {}, h('b', {}, itemName(out)), h('div', { class: 'muted' }, countdown(state.cr.endsAt, 'Ready!', 'Ready in '))),
          left > 0
            ? h('button', { class: 'btn small', onclick: () => {
              const cost = Math.max(1, Math.ceil(left / BALANCE.pearlSkipSeconds));
              if (inventory.pay({ pearls: cost })) { state.cr.endsAt = Date.now(); onChange(); render(); }
            } }, `Finish ${Math.max(1, Math.ceil(left / BALANCE.pearlSkipSeconds))} `, icon('item_pearl', 18))
            : h('button', { class: 'btn primary', onclick: collect }, 'Collect')));
      } else {
        body.append(h('p', { class: 'muted' }, 'Choose something to make.'));
      }
      body.append(h('div', { class: 'recipes' }, recipes.map((r) => {
        const out = Object.keys(r.gives)[0];
        const def = ITEMS[out];
        const can = !state.cr && inventory.canAfford(r.needs);
        return h('div', { class: 'recipe' },
          icon(itemIcon(out), 54),
          h('div', { class: 'recipe-info' },
            h('b', {}, `${itemName(out)}${r.gives[out] > 1 ? ` ×${r.gives[out]}` : ''}`),
            def?.energy ? h('span', { class: 'energy-tag' }, `+${def.energy}⚡`) : null,
            h('div', { class: 'muted small' }, `${formatDuration(r.seconds ?? 0)}${def?.desc ? ' • ' + def.desc : ''}`),
            costList(r.needs)),
          h('button', { class: 'btn primary', disabled: !can, onclick: () => {
            if (!inventory.pay(r.needs)) return;
            state.cr = { recipe: r.id, endsAt: Date.now() + (r.seconds ?? 0) * 1000 / BALANCE.timeScale };
            onChange();
            play('tap');
            render();
          } }, state.cr ? 'Busy' : can ? 'Make' : 'Missing items'));
      })));
    }
    render();
  });
}
