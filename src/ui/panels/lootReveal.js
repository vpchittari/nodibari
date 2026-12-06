// =============================================================
// ui/panels/lootReveal.js — the treasure-chest opening moment.
// =============================================================

import { h, icon } from '../dom.js';
import { openModal } from '../modal.js';
import { itemIcon, itemName } from '../../data/items.js';
import { play } from '../../core/audio.js';

export function openLootReveal(chestDef, drops) {
  return new Promise((resolve) => {
    const chest = h('div', { class: 'loot-chest' }, icon(chestDef.sprite, 140));
    const items = h('div', { class: 'loot-items' });
    const btn = h('button', { class: 'btn primary big', style: { visibility: 'hidden' }, onclick: () => m.close() }, 'Take all');
    const body = h('div', { class: 'loot' }, h('div', { class: 'rays' }), chest, items, btn);
    const m = openModal({ title: chestDef.name, body, className: 'celebrate', closable: false, onClose: resolve });

    chest.classList.add('shake');
    setTimeout(() => {
      chest.classList.remove('shake');
      chest.replaceChildren(icon(chestDef.openSprite ?? chestDef.sprite, 140));
      chest.classList.add('opened');
      play('open');
      drops.forEach((d, i) => setTimeout(() => {
        items.append(h('div', { class: 'loot-item' }, icon(itemIcon(d.item), 56), h('b', {}, `×${d.qty}`), h('small', {}, itemName(d.item))));
        play('item');
      }, 250 + i * 260));
      setTimeout(() => { btn.style.visibility = ''; }, 300 + drops.length * 260);
    }, 800);
  });
}
