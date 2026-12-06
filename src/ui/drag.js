// =============================================================
// ui/drag.js — drag and drop for HTML elements (mouse + touch).
//
//   makeDraggable(el, {
//     onDrop: (targetEl, point) => true/false,  // false = snap back
//     targetSelector: '.bin',                   // what counts as a target
//   })
// =============================================================

import { play } from '../core/audio.js';

export function makeDraggable(el, { onDrop, targetSelector, onStart } = {}) {
  el.style.touchAction = 'none';
  el.classList.add('draggable');
  el.addEventListener('pointerdown', (e) => {
    if (el.classList.contains('locked')) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    const offX = e.clientX - rect.left, offY = e.clientY - rect.top;
    const ghost = el.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    document.body.append(ghost);
    el.classList.add('dragging');
    onStart?.(el);
    play('tap');
    let hover = null;

    const place = (x, y) => { ghost.style.transform = `translate(${x - offX}px, ${y - offY}px) rotate(-4deg) scale(1.08)`; };
    place(e.clientX, e.clientY);

    const findTarget = (x, y) => {
      ghost.style.display = 'none';
      const under = document.elementFromPoint(x, y);
      ghost.style.display = '';
      return under?.closest(targetSelector) ?? null;
    };

    const move = (ev) => {
      place(ev.clientX, ev.clientY);
      const t = findTarget(ev.clientX, ev.clientY);
      if (t !== hover) { hover?.classList.remove('drop-hover'); t?.classList.add('drop-hover'); hover = t; }
    };
    const up = (ev) => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      hover?.classList.remove('drop-hover');
      const t = findTarget(ev.clientX, ev.clientY);
      const ok = t ? onDrop?.(t, { x: ev.clientX, y: ev.clientY }) : false;
      el.classList.remove('dragging');
      if (ok) {
        ghost.remove();
      } else {
        // fly back
        ghost.style.transition = 'transform 0.25s ease-out';
        ghost.style.transform = `translate(${rect.left}px, ${rect.top}px)`;
        setTimeout(() => ghost.remove(), 260);
        if (t) { play('error'); t.classList.add('shake'); setTimeout(() => t.classList.remove('shake'), 400); }
      }
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });
}
