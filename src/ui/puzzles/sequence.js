// =============================================================
// ui/puzzles/sequence.js — put pieces in the right order, then
// (optionally) drag a final item onto them.
//
// def: {
//   title, intro,
//   pieces: [{ label, hint }],   // in the CORRECT order
//   pieceIcon: 'item_page',
//   finalDrag: { icon, label },  // optional last step
//   resultIcon: 'item_chronicle' // shown when solved
// }
// =============================================================

import { h, icon, clear } from '../dom.js';
import { openModal } from '../modal.js';
import { makeDraggable } from '../drag.js';
import { rand } from '../../core/rng.js';
import { play } from '../../core/audio.js';

export function run(def) {
  return new Promise((resolve) => {
    let placed = 0;
    let solved = false;

    const slots = h('div', { class: 'pz-slots' }, def.pieces.map((p, i) =>
      h('div', { class: 'pz-slot', 'data-i': i }, h('span', { class: 'pz-slot-n' }, String(i + 1)))));

    const pile = h('div', { class: 'pz-pile' });
    rand.shuffle(def.pieces.map((p, i) => ({ ...p, i }))).forEach((p) => {
      const el = h('div', { class: 'pz-piece', style: { transform: `rotate(${rand.int(-12, 12)}deg)` } },
        icon(def.pieceIcon ?? 'item_page', 62), h('span', { class: 'pz-piece-label' }, p.label));
      makeDraggable(el, {
        targetSelector: '.pz-slot',
        onDrop: (slot) => {
          if (Number(slot.dataset.i) !== p.i || slot.classList.contains('filled')) return false;
          slot.classList.add('filled');
          clear(slot).append(icon(def.pieceIcon ?? 'item_page', 54), h('span', { class: 'pz-piece-label' }, p.label));
          el.style.visibility = 'hidden';
          el.classList.add('locked');
          play('page');
          if (++placed === def.pieces.length) piecesDone();
          return true;
        },
      });
      pile.append(el);
    });

    const legend = h('div', { class: 'pz-legend' }, def.pieces.map((p) => h('span', {}, `${p.label} = ${p.hint}`)));
    const step = h('div', { class: 'pz-step' });
    const body = h('div', { class: 'puzzle sequence' }, h('p', { class: 'pz-intro' }, def.intro), slots, pile, legend, step);
    const m = openModal({ title: def.title, body, className: 'puzzle-modal', onClose: () => resolve(solved) });

    function piecesDone() {
      if (!def.finalDrag) return finish();
      pile.remove();
      legend.remove();
      slots.classList.add('stacked', 'drop-zone');
      const tool = h('div', { class: 'pz-tool' }, icon(def.finalDrag.icon, 72));
      clear(step).append(h('p', {}, def.finalDrag.label), tool);
      makeDraggable(tool, {
        targetSelector: '.pz-slots',
        onDrop: () => { tool.style.visibility = 'hidden'; finish(); return true; },
      });
    }

    function finish() {
      solved = true;
      play('success');
      clear(step).append(h('div', { class: 'pz-solved' },
        def.resultIcon ? icon(def.resultIcon, 110, 'pz-result') : null, h('div', {}, 'Bound together!')));
      slots.classList.add('bound');
      setTimeout(() => m.close(), 1800);
    }
  });
}
