// =============================================================
// ui/panels/dialogue.js — story conversations at the bottom of
// the screen. Tap/click to continue.
//
//   await playDialogue([{ who: 'karim', text: 'Hello!' }, ...])
// =============================================================

import { h, icon, clear } from '../dom.js';
import { CHARACTERS } from '../../data/characters.js';
import { state } from '../../core/state.js';
import { play } from '../../core/audio.js';

export function playDialogue(lines) {
  const box = document.getElementById('ui-dialogue');
  return new Promise((resolve) => {
    let i = 0;
    let typing = null;
    let full = '';
    const portrait = h('div', { class: 'dlg-portrait' });
    const name = h('div', { class: 'dlg-name' });
    const text = h('div', { class: 'dlg-text' });
    const next = h('div', { class: 'dlg-next' }, '▼');
    const card = h('div', { class: 'dlg-card' }, portrait, h('div', { class: 'dlg-main' }, name, text, next));
    const wrap = h('div', { class: 'dlg-wrap' }, card);
    clear(box).append(wrap);
    box.classList.add('show');

    const show = () => {
      const line = lines[i];
      const ch = CHARACTERS[line.who] ?? { name: line.who, portrait: null };
      card.className = `dlg-card side-${ch.side ?? 'right'} ${line.who === 'narrator' ? 'narrator' : ''}`;
      clear(portrait);
      if (ch.portrait) portrait.append(icon(ch.portrait, 132, 'portrait'));
      name.textContent = line.who === 'nila' ? state.player.name : ch.name;
      full = line.text;
      text.textContent = '';
      let n = 0;
      clearInterval(typing);
      typing = setInterval(() => {
        n += 2;
        text.textContent = full.slice(0, n);
        if (n >= full.length) { clearInterval(typing); typing = null; }
      }, 18);
      play('page');
    };

    const advance = (e) => {
      e?.stopPropagation();
      if (typing) { clearInterval(typing); typing = null; text.textContent = full; return; }
      i++;
      if (i >= lines.length) {
        wrap.removeEventListener('pointerup', advance);
        box.classList.remove('show');
        setTimeout(() => { clear(box); resolve(); }, 200);
        return;
      }
      show();
    };
    wrap.addEventListener('pointerup', advance);
    show();
  });
}
