// =============================================================
// ui/panels/shopPanel.js — the Haat (market): buy decorations
// and ingredients, sell spare goods.
// =============================================================

import { h, icon, clear } from '../dom.js';
import { openModal } from '../modal.js';
import { DECORATIONS, SHOP_GOODS } from '../../data/decorations.js';
import { ITEMS } from '../../data/items.js';
import { state, saveSoon } from '../../core/state.js';
import * as inventory from '../../systems/inventory.js';
import { play } from '../../core/audio.js';
import { toast } from '../toast.js';

export function decorOwned(type) {
  return state.home.decorStore?.[type] ?? 0;
}

export function openShop(startTab = 'decor') {
  let tab = startTab;
  const tabs = h('div', { class: 'tabs' });
  const content = h('div', { class: 'tab-content' });
  openModal({ title: 'Haat — Market', body: h('div', {}, tabs, content), className: 'wide', headerIcon: 'ui_shop' });

  function render() {
    clear(tabs).append(...[['decor', 'Decorations'], ['goods', 'Ingredients'], ['sell', 'Sell']].map(([id, label]) =>
      h('button', { class: `tab ${tab === id ? 'on' : ''}`, onclick: () => { tab = id; render(); } }, label)));
    clear(content);
    if (tab === 'decor') {
      content.append(h('p', { class: 'muted' }, 'Each decoration adds charm, and charm adds to your max energy. Place them with the Decorate button.'));
      content.append(h('div', { class: 'item-grid' }, Object.entries(DECORATIONS).filter(([, d]) => d.shop !== false).map(([id, d]) => {
        const [cur, price] = Object.entries(d.price)[0];
        return h('div', { class: 'item-card' },
          icon(d.sprite, 64), h('div', { class: 'item-name' }, d.name),
          h('div', { class: 'muted small' }, `+${d.charm} charm • owned ${decorOwned(id) + state.home.decor.filter((x) => x.type === id).length}`),
          h('button', { class: 'btn small primary', disabled: !inventory.has(cur, price), onclick: () => {
            if (!inventory.pay({ [cur]: price })) return;
            state.home.decorStore = state.home.decorStore ?? {};
            state.home.decorStore[id] = decorOwned(id) + 1;
            saveSoon();
            play('coin');
            toast(`Bought ${d.name}! Tap Decorate to place it.`, { icon: d.sprite });
            render();
          } }, `${price} `, icon(cur === 'pearls' ? 'item_pearl' : 'item_coin', 16)));
      })));
    } else if (tab === 'goods') {
      content.append(h('div', { class: 'item-grid' }, Object.entries(SHOP_GOODS).map(([id, price]) =>
        h('div', { class: 'item-card' }, icon(ITEMS[id].icon, 56), h('div', { class: 'item-name' }, ITEMS[id].name),
          h('div', { class: 'muted small' }, `have ${inventory.count(id)}`),
          h('button', { class: 'btn small primary', disabled: !inventory.has('coins', price), onclick: () => {
            if (inventory.pay({ coins: price })) { inventory.add(id, 1); play('coin'); render(); }
          } }, `${price} `, icon('item_coin', 16))))));
    } else {
      const sellable = Object.entries(state.inventory).filter(([id, q]) => q > 0 && ITEMS[id]?.sell);
      content.append(sellable.length ? h('div', { class: 'item-grid' }, sellable.map(([id, q]) =>
        h('div', { class: 'item-card' }, icon(ITEMS[id].icon, 56), h('div', { class: 'item-name' }, ITEMS[id].name),
          h('div', { class: 'muted small' }, `have ${q}`),
          h('button', { class: 'btn small', onclick: () => {
            if (inventory.remove(id, 1)) { inventory.add('coins', ITEMS[id].sell); play('coin'); render(); }
          } }, `Sell +${ITEMS[id].sell} `, icon('item_coin', 16))))) : h('p', { class: 'empty' }, 'Nothing to sell.'));
    }
  }
  render();
}
