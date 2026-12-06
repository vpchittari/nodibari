// =============================================================
// ui/panels/buildingPanel.js — tap a building at home.
// Restore / upgrade, collect production, open kitchen / shop.
// =============================================================

import { h, icon, clear, countdown, liveRefresh } from '../dom.js';
import { state } from '../../core/state.js';
import { openModal } from '../modal.js';
import { BUILDINGS } from '../../data/buildings.js';
import * as buildings from '../../systems/buildings.js';
import { count } from '../../systems/inventory.js';
import * as energyS from '../../systems/energy.js';
import { itemIcon, itemName } from '../../data/items.js';
import { formatDuration } from '../../core/time.js';
import { play } from '../../core/audio.js';
import { openKitchen } from './kitchenPanel.js';
import { openShop } from './shopPanel.js';
import { toast } from '../toast.js';
import { events } from '../../core/events.js';

export function costList(cost) {
  return h('div', { class: 'cost-list' }, Object.entries(cost ?? {}).map(([id, q]) => {
    const have = id === 'energy' ? energyS.current() : count(id);
    return h('div', { class: `cost ${have >= q ? 'ok' : 'no'}`, title: itemName(id) },
      icon(itemIcon(id), 34), h('span', {}, `${have}/${q}`));
  }));
}

export function openBuilding(id, { onChange } = {}) {
  const def = BUILDINGS[id];
  const body = h('div', { class: 'building-panel' });
  const m = openModal({ title: `${def.name}`, body, className: 'wide' });
  const sig = () => { const p = buildings.isRestored(id) ? buildings.production(id) : null; return JSON.stringify([buildings.level(id), p?.batches, state.inventory, state.wallet, state.player.level]); };
  m.closed.then(liveRefresh(body, sig, render));

  function render() {
    clear(body);
    const lvl = buildings.level(id);
    const next = buildings.nextLevelDef(id);
    body.append(h('div', { class: 'bp-head' },
      icon(buildings.spriteFor(id), 120, 'bp-art'),
      h('div', {},
        h('div', { class: 'bp-sub' }, def.subtitle + (lvl > 0 ? ` • Level ${lvl}` : ' • In ruins')),
        h('p', {}, def.desc))));

    if (lvl > 0) {
      // features
      if (def.feature === 'kitchen') body.append(h('button', { class: 'btn primary big', onclick: () => { m.close(); openKitchen(); } }, 'Open kitchen'));
      if (def.feature === 'shop') body.append(h('button', { class: 'btn primary big', onclick: () => { m.close(); openShop(); } }, 'Open market'));
      if (def.feature === 'producer') {
        const p = buildings.production(id);
        body.append(h('div', { class: 'prod' },
          icon(itemIcon(p.item), 48),
          h('div', {},
            h('b', {}, `${p.ready} ${itemName(p.item)} ready`),
            h('div', { class: 'muted' }, p.full ? 'Storage full — collect it!' : h('span', {}, countdown(Date.now() + p.toNext * 1000, 'any moment', 'Next batch in '), ` (stores ${p.capacity})`))),
          h('button', { class: 'btn primary', disabled: p.batches <= 0, onclick: () => {
            buildings.collect(id); play('item'); onChange?.(); render();
          } }, 'Collect')));
      }
      if (def.feature === 'house') body.append(h('p', { class: 'muted' }, buildings.levelDef(id)?.desc));
    }

    if (next && !def.restoredByFlag) {
      const reason = buildings.blockReason(id);
      body.append(h('div', { class: 'bp-upgrade' },
        h('h4', {}, lvl === 0 ? 'Restore' : `Upgrade to level ${lvl + 1}`),
        h('p', { class: 'muted' }, next.desc),
        costList(next.cost),
        h('button', { class: 'btn primary big', disabled: !!reason, onclick: () => {
          if (buildings.build(id)) {
            play('success');
            toast(lvl === 0 ? `${def.name} restored!` : `${def.name} upgraded!`, { icon: buildings.spriteFor(id) });
            onChange?.();
            events.emit('home:buildings-changed');
            render();
          }
        } }, reason ?? (lvl === 0 ? 'Restore' : 'Upgrade'))));
    } else if (def.restoredByFlag && lvl === 0) {
      body.append(h('p', { class: 'muted' }, 'Finish Chapter 1 to restore the main house.'));
    }
  }
  render();
}
