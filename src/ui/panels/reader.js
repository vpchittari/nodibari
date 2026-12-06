// =============================================================
// ui/panels/reader.js — read a book page by page.
//   await openBook({ title, pages: [{ heading, text }] })
// =============================================================

import { h, clear } from '../dom.js';
import { openModal } from '../modal.js';
import { play } from '../../core/audio.js';

export function openBook(book) {
  return new Promise((resolve) => {
    let i = 0;
    const page = h('div', { class: 'book-page' });
    const counter = h('div', { class: 'book-count' });
    const prev = h('button', { class: 'btn', onclick: () => go(-1) }, '‹ Back');
    const next = h('button', { class: 'btn primary', onclick: () => go(1) }, 'Next ›');
    const body = h('div', { class: 'book' }, page, h('div', { class: 'book-nav' }, prev, counter, next));
    const m = openModal({ title: book.title, body, className: 'reader', headerIcon: 'item_chronicle', onClose: resolve });

    function render() {
      const p = book.pages[i];
      clear(page).append(h('h3', {}, p.heading), h('p', {}, p.text));
      page.classList.remove('turn'); void page.offsetWidth; page.classList.add('turn');
      counter.textContent = `${i + 1} / ${book.pages.length}`;
      prev.disabled = i === 0;
      next.textContent = i === book.pages.length - 1 ? 'Close book' : 'Next ›';
    }
    function go(d) {
      if (i + d >= book.pages.length) { m.close(); return; }
      i = Math.max(0, i + d);
      play('page');
      render();
    }
    render();
  });
}
