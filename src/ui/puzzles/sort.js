// =============================================================
// ui/puzzles/sort.js — drag each item into the right bin.
//
// def: {
//   title, intro,
//   bins:  [{ id, label, icon }],
//   items: [{ icon, bin }],     // bin = id of the correct bin
// }
// =============================================================

import { h, icon } from '../dom.js';
import { openModal } from '../modal.js';
import { makeDraggable } from '../drag.js';
import { rand } from '../../core/rng.js';
import { play } from '../../core/audio.js';

export function run(def) {
  return new Promise((resolve) => {
    let left = def.items.length;
    let solved = false;

    const scatter = h('div', { class: 'pz-scatter' });
    const bins = h('div', { class: 'pz-bins' }, def.bins.map((b) =>
      h('div', { class: 'pz-bin', 'data-bin': b.id },
        icon(b.icon, 84),
        h('div', { class: 'pz-bin-label' }, b.label),
        h('div', { class: 'pz-bin-items' }))));

    rand.shuffle(def.items).forEach((it) => {
      const el = h('div', { class: 'pz-item', style: { transform: `rotate(${rand.int(-25, 25)}deg)` } }, icon(it.icon, 58));
      makeDraggable(el, {
        targetSelector: '.pz-bin',
        onDrop: (bin) => {
          if (bin.dataset.bin !== it.bin) return false;
          el.classList.add('locked');
          bin.querySelector('.pz-bin-items').append(icon(it.icon, 26));
          el.style.visibility = 'hidden';
          play('item');
          if (--left === 0) finish();
          return true;
        },
      });
      scatter.append(el);
    });

    const body = h('div', { class: 'puzzle sort' }, h('p', { class: 'pz-intro' }, def.intro), scatter, bins);
    const m = openModal({ title: def.title, body, className: 'puzzle-modal', onClose: () => resolve(solved) });

    function finish() {
      solved = true;
      play('success');
      body.append(h('div', { class: 'pz-solved' }, 'All tidy!'));
      setTimeout(() => m.close(), 1100);
    }
  });
}
