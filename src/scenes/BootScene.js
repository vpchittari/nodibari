// =============================================================
// scenes/BootScene.js — loads all sprites, then opens the home
// base (or the chapter you were last playing).
// =============================================================

import { loadTextures } from '../assets/sprites.js';
import { state } from '../core/state.js';
import { getChapter } from '../chapters/index.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  async create() {
    const bar = document.querySelector('#loader .bar i');
    await loadTextures(this, (p) => { if (bar) bar.style.width = `${Math.round(p * 100)}%`; });
    document.getElementById('loader')?.classList.add('done');
    setTimeout(() => document.getElementById('loader')?.remove(), 600);
    this.game.events.emit('assets-ready');

    const loc = state.location;
    if (loc?.scene === 'chapter' && getChapter(loc.id) && !getChapter(loc.id).comingSoon) {
      this.scene.start('Chapter', { chapterId: loc.id });
    } else {
      this.scene.start('Home');
    }
  }
}
