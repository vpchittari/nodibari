// =============================================================
// world/Avatar.js — Nila: walking along a path and "working" on
// objects (the little hop + progress bar while clearing).
// =============================================================

import { T, addSprite } from './WorldView.js';
import { SETTINGS } from '../config/settings.js';

export class Avatar {
  constructor(scene, cellX, cellY, spriteKey = 'chr_nila') {
    this.scene = scene;
    this.cell = { x: cellX, y: cellY };
    const { x, y } = this.cellToWorld(cellX, cellY);
    this.shadow = addSprite(scene, x, y + 2, 'fx_shadow').setOrigin(0.5, 0.5);
    this.body = addSprite(scene, x, y, spriteKey);
    this.baseScaleY = this.body.scaleY;
    this.baseScaleX = this.body.scaleX;
    this.walking = false;
    this.t = 0;
    this.updateDepth();
    scene.events.on('update', this.update, this);
    scene.events.once('shutdown', () => scene.events.off('update', this.update, this));
  }

  cellToWorld(cx, cy) {
    return { x: (cx + 0.5) * T, y: (cy + 1) * T - 10 };
  }

  get x() { return this.body.x; }
  get y() { return this.body.y; }

  updateDepth() {
    this.body.setDepth(this.body.y + 12);
    this.shadow.setDepth(this.body.y + 11);
  }

  update(time, delta) {
    this.t += delta;
    if (this.walking) {
      // bobbing walk cycle
      const b = Math.sin(this.t / 70);
      this.body.setScale(this.baseScaleX * this.face, this.baseScaleY * (1 + b * 0.03));
      this.body.setAngle(b * 2);
    } else {
      // gentle breathing idle
      const b = Math.sin(this.t / 600);
      this.body.setScale(this.baseScaleX * this.face, this.baseScaleY * (1 + b * 0.012));
      this.body.setAngle(0);
    }
    this.shadow.setPosition(this.body.x, this.body.y + 2);
    this.updateDepth();
  }

  face = 1;
  faceTowards(wx) {
    if (Math.abs(wx - this.body.x) > 4) this.face = wx < this.body.x ? -1 : 1;
  }

  /** Walk cell by cell. Resolves when arrived. */
  walk(path) {
    if (!path || !path.length) return Promise.resolve();
    this.walking = true;
    return new Promise((resolve) => {
      const step = (i) => {
        if (i >= path.length) { this.walking = false; resolve(); return; }
        const c = path[i];
        const p = this.cellToWorld(c.x, c.y);
        const diag = c.x !== this.cell.x && c.y !== this.cell.y;
        this.faceTowards(p.x);
        this.scene.tweens.add({
          targets: this.body, x: p.x, y: p.y,
          duration: SETTINGS.walkMsPerCell * (diag ? 1.4 : 1),
          onComplete: () => { this.cell = { x: c.x, y: c.y }; step(i + 1); },
        });
      };
      step(0);
    });
  }

  /** Teleport (used when loading). */
  placeAt(cx, cy) {
    this.cell = { x: cx, y: cy };
    const p = this.cellToWorld(cx, cy);
    this.body.setPosition(p.x, p.y);
  }

  /** Work animation over `ms`, with a progress bar above `target` {x, y}. */
  work(ms, target) {
    const { scene } = this;
    this.faceTowards(target.x);
    const bar = scene.add.graphics().setDepth(2e6);
    const W = 54, H = 9;
    const bx = target.x - W / 2, by = target.y - 12;
    const hop = scene.tweens.add({ targets: this.body, y: this.body.y - 6, duration: 140, yoyo: true, repeat: -1, ease: 'Sine.easeOut' });
    const startY = this.body.y;
    return new Promise((resolve) => {
      scene.tweens.addCounter({
        from: 0, to: 1, duration: ms,
        onUpdate: (tw) => {
          const v = tw.getValue();
          bar.clear();
          bar.fillStyle(0x2b1d12, 0.85).fillRoundedRect(bx - 2, by - 2, W + 4, H + 4, 6);
          bar.fillStyle(0xf2b632, 1).fillRoundedRect(bx, by, Math.max(4, W * v), H, 4);
        },
        onComplete: () => {
          hop.stop();
          this.body.y = startY;
          bar.destroy();
          resolve();
        },
      });
    });
  }
}
