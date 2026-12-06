// =============================================================
// ui/panels/inventoryPanel.js — the bag: food, materials,
// ingredients, special items, collections.
// =============================================================

import { h, icon, clear } from '../dom.js';
import { openModal } from '../modal.js';
import { ITEMS } from '../../data/items.js';
import { COLLECTIONS } from '../../data/collections.js';
import { state } from '../../core/state.js';
import * as energy from '../../systems/energy.js';
import * as collections from '../../systems/collections.js';
import { count } from '../../systems/inventory.js';
import { toast } from '../toast.js';
import { play } from '../../core/audio.js';

const TABS = [
  { id: 'food', label: 'Food' },
  { id: 'material', label: 'Materials' },
  { id: 'ingredient', label: 'Ingredients' },
  { id: 'special', label: 'Special' },
  { id: 'collections', label: 'Collections' },
];

export function openBag(startTab = 'food') {
  let tab = startTab;
  const tabBar = h('div', { class: 'tabs' });
  const content = h('div', { class: 'tab-content' });
  const body = h('div', {}, tabBar, content);
  openModal({ title: 'Bag', body, className: 'wide', headerIcon: 'ui_bag' });

  function render() {
    clear(tabBar).append(...TABS.map((t) => h('button', { class: `tab ${t.id === tab ? 'on' : ''}`, onclick: () => { tab = t.id; render(); } }, t.label)));
    clear(content);
    if (tab === 'collections') return renderCollections();
    const list = Object.entries(state.inventory).filter(([id, q]) => q > 0 && ITEMS[id]?.category === tab);
    if (!list.length) {
      content.append(h('p', { class: 'empty' }, tab === 'food' ? 'No food yet. Cook in the Rannaghor at home, or find snacks in chests.' : 'Nothing here yet.'));
      return;
    }
    content.append(h('div', { class: 'item-grid' }, list.map(([id, q]) => itemCard(id, q))));
  }

  function itemCard(id, q) {
    const def = ITEMS[id];
    const card = h('div', { class: 'item-card', title: def.desc ?? '' },
      icon(def.icon, 56), h('div', { class: 'item-name' }, def.name), h('div', { class: 'item-qty' }, `×${q}`),
      def.energy ? h('button', { class: 'btn small primary', onclick: () => {
        if (energy.eat(id)) { play('item'); toast(`+${def.energy} energy`, { icon: 'item_energy' }); render(); }
      } }, `Eat +${def.energy}⚡`) : null);
    return card;
  }

  function renderCollections() {
    for (const [cid, c] of Object.entries(COLLECTIONS)) {
      const p = collections.progress(cid);
      content.append(h('div', { class: 'collection' },
        h('div', { class: 'col-head' }, h('b', {}, c.name), h('span', {}, ` ${p.owned}/${p.total}`)),
        h('p', { class: 'col-desc' }, c.desc),
        h('div', { class: 'col-pieces' }, c.pieces.map((pid) => h('div', { class: `col-piece ${count(pid) ? 'have' : ''}`, title: ITEMS[pid]?.name },
          icon(ITEMS[pid]?.icon, 48), h('small', {}, ITEMS[pid]?.name ?? pid)))),
        p.claimed ? h('div', { class: 'col-claimed' }, '✓ Reward claimed')
          : h('button', { class: 'btn primary', disabled: !p.complete, onclick: () => { collections.claim(cid); render(); } },
            p.complete ? 'Claim reward' : 'Find all pieces in chests, dig spots and clutter')));
    }
  }

  render();
}
