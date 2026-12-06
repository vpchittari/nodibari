// =============================================================
// world/WorldView.js — draws a WorldMap with Phaser: floor tiles,
// walls, objects (sorted by depth) and the monsoon mist (fog).
// =============================================================

import { TILES, tileSprite } from '../data/tiles.js';
import { spriteInfo, hasSprite } from '../assets/sprites.js';
import { getBiome } from '../generator/biomes/index.js';

export const T = 64; // cell size in world pixels

const DEPTH = { floor: -2e6, flat: -1e6, fog: 1e6, ui: 2e6 };

/** Add an image showing sprite `key` at its logical size. */
export function addSprite(scene, x, y, key) {
  const k = scene.textures.exists(key) ? key : '__missing';
  const img = scene.add.image(x, y, k);
  const info = spriteInfo(key);
  img.setDisplaySize(info.w, info.h);
  img.setOrigin(info.ax, info.ay);
  return img;
}

export class WorldView {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.fogCells = new Map(); // cellKey -> [images]
  }

  build() {
    this.drawTiles();
    for (const obj of this.world.objects) this.createObjectSprite(obj);
    if (this.world.fog) this.createFog();
  }

  // ---------- tiles & walls ----------

  drawTiles() {
    const { world, scene } = this;
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) {
        const t = world.tileAt(x, y);
        const def = TILES[t];
        if (!def || t === 'void') continue;
        let key;
        if (def.wall) {
          const below = world.tileAt(x, y + 1);
          const belowOpen = below !== 'wall' && below !== 'void' && y + 1 < world.h;
          key = belowOpen ? tileSprite('wall', x, y) : def.top;
        } else {
          key = tileSprite(t, x, y);
        }
        if (!key) continue;
        const img = scene.add.image(x * T, y * T, scene.textures.exists(key) ? key : '__missing').setOrigin(0, 0);
        img.setDisplaySize(T + 0.5, T + 0.5); // +0.5 hides hairline seams
        if (def.outdoor && t !== 'brick' && t !== 'ghat' && ((x * 31 + y * 17) % 3 === 0)) img.setFlipX(true);
        img.setDepth(def.wall ? (y + 1) * T - 1 : DEPTH.floor);
      }
    }
  }

  // ---------- objects ----------

  spriteKeyFor(obj) {
    const d = obj.def, st = obj.state, inst = obj.inst;
    if (d.interact === 'door') {
      const side = inst.orient === 'v';
      // custom gate looks from the zone brief, e.g. { closed: 'kn_gate', open: null }
      if (inst.style) {
        const k = st.o ? inst.style.open : inst.style.closed;
        return k ? (side && hasSprite(`${k}_v`) ? `${k}_v` : k) : null;
      }
      if (inst.gate) return st.o ? null : 'bound_fence';
      if (st.o) return side ? 'door_side_open' : 'door_open';
      if (inst.lock) return side ? 'door_side_closed' : 'door_locked';
      return side ? 'door_side_closed' : 'door_closed';
    }
    if (d.interact === 'repair' && st.r) return inst.repairedSprite ?? d.repairedSprite ?? d.sprite;
    if (d.interact === 'harvest' && st.d && d.spentSprite) return d.spentSprite;
    if (d.interact === 'project') {
      const stages = inst.stages ?? d.stages ?? [];
      const n = st.s ?? 0;
      for (let i = Math.min(n, stages.length) - 1; i >= 0; i--) if (stages[i].sprite) return stages[i].sprite;
    }
    if (st.o && d.openSprite) return d.openSprite;
    if (st.done && d.doneSprite) return d.doneSprite;
    return inst.sprite ?? d.sprite;
  }

  createObjectSprite(obj) {
    const key = this.spriteKeyFor(obj);
    if (obj.sprite) { obj.sprite.destroy(); obj.sprite = null; }
    if (!key) return;
    let img;
    if (obj.def.interact === 'door' && key.startsWith('door_') || key === 'bound_fence') {
      img = this.scene.add.image(obj.x * T, obj.y * T, this.scene.textures.exists(key) ? key : '__missing').setOrigin(0, 0);
      img.setDisplaySize(T, T);
      img.setDepth((obj.y + 1) * T);
    } else {
      const bx = (obj.x + obj.w / 2) * T;
      const by = (obj.y + obj.h) * T;
      img = addSprite(this.scene, bx, by, key);
      if (obj.def.stretch) img.setDisplaySize(obj.w * T, obj.h * T).setOrigin(0.5, 1);
      const flat = obj.def.flat || obj.inst.flat;
      img.setDepth(flat ? DEPTH.flat + by : by + obj.x * 0.01);
      if (obj.def.animal) {
        // little idle hop so animals feel alive
        const y0 = img.y;
        this.scene.tweens.add({ targets: img, y: y0 - 3, duration: 380 + (obj.x * 37 % 200), yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: (obj.y * 53) % 400 });
      }
    }
    obj.sprite = img;
    if (this.world.fog && !this.world.isRevealedObj(obj)) img.setAlpha(0);
    return img;
  }

  refreshObject(obj) {
    this.createObjectSprite(obj);
  }

  /** Little wobble when an object takes a hit but isn't cleared yet. */
  shake(obj) {
    const s = obj.sprite;
    if (!s) return;
    const sx = s.scaleX, sy = s.scaleY;
    this.scene.tweens.add({ targets: s, angle: { from: -6, to: 6 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => s.setAngle(0) });
    s.setScale(sx * 0.93, sy * 0.93);
  }

  /** Soft dust cloud where something was cleared. */
  puff(obj) {
    const cx = (obj.x + obj.w / 2) * T, cy = (obj.y + obj.h) * T - 20;
    for (let i = 0; i < 4; i++) {
      const p = addSprite(this.scene, cx + (i - 1.5) * 14, cy, 'fx_dust_puff').setOrigin(0.5, 0.5).setDepth(DEPTH.ui - 10).setAlpha(0.9);
      const s = p.scaleX;
      p.setScale(s * 0.5);
      this.scene.tweens.add({ targets: p, scaleX: s * 1.3, scaleY: s * 1.3, alpha: 0, y: cy - 20 - i * 6, duration: 650, delay: i * 40, onComplete: () => p.destroy() });
    }
  }

  /** Remove an object's sprite with a little puff. */
  destroyObjectSprite(obj, animate = true) {
    const s = obj.sprite;
    obj.sprite = null;
    if (!s) return;
    if (!animate) { s.destroy(); return; }
    this.scene.tweens.add({
      targets: s, alpha: 0, scaleX: s.scaleX * 0.6, scaleY: s.scaleY * 0.6, duration: 260, ease: 'Back.easeIn',
      onComplete: () => s.destroy(),
    });
  }

  // ---------- fog of war (monsoon mist) ----------

  mistColor(x, y) {
    const zi = this.world.zoneAt(x, y);
    const z = this.world.zones[zi];
    if (z) return getBiome(z.biome).mist ?? 0x2a1d14;
    // walls/boundary: use the nearest zone's colour
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const n = this.world.zones[this.world.zoneAt(x + dx, y + dy)];
      if (n) return getBiome(n.biome).mist ?? 0x2a1d14;
    }
    return 0x2a1d14;
  }

  createFog() {
    const { world, scene } = this;
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) {
        if (world.tileAt(x, y) === 'void') { this.edgeMist(x, y); continue; }
        if (world.isRevealed(x, y)) continue;
        const color = this.mistColor(x, y);
        const h = ((x * 7349) ^ (y * 9137)) >>> 0;
        const base = scene.add.rectangle(x * T - 1, y * T - 1, T + 2, T + 2, color, 0.96).setOrigin(0, 0).setDepth(DEPTH.fog);
        const blob = addSprite(scene, (x + 0.5) * T, (y + 0.5) * T, 'fx_fog').setOrigin(0.5, 0.5);
        blob.setTint(color).setAlpha(0.9).setRotation((h % 628) / 100).setScale(blob.scaleX * (1.1 + (h % 30) / 100));
        blob.setDepth(DEPTH.fog + 1 + y);
        this.fogCells.set(y * world.w + x, [base, blob]);
      }
    }
  }

  /** Soft permanent mist just outside the map so edges aren't hard lines. */
  edgeMist(x, y) {
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      const t = this.world.tileAt(x + dx, y + dy);
      return t && t !== 'void' && this.world.inside(x + dx, y + dy);
    });
    if (!near) return;
    const blob = addSprite(this.scene, (x + 0.5) * T, (y + 0.5) * T, 'fx_fog').setOrigin(0.5, 0.5);
    blob.setTint(0x2a1d14).setAlpha(0.75).setDepth(DEPTH.fog + 1 + y);
  }

  /** Fade away mist on newly revealed cells, and show their objects. */
  reveal(cells, origin) {
    const { scene } = this;
    for (const c of cells) {
      const k = c.y * this.world.w + c.x;
      const parts = this.fogCells.get(k);
      if (!parts) continue;
      this.fogCells.delete(k);
      const d = origin ? Math.hypot(c.x - origin.x, c.y - origin.y) : 0;
      scene.tweens.add({
        targets: parts, alpha: 0, duration: 600, delay: d * 70,
        onComplete: () => parts.forEach((p) => p.destroy()),
      });
    }
    for (const obj of this.world.objects) {
      if (obj.sprite && obj.sprite.alpha === 0 && this.world.isRevealedObj(obj)) {
        scene.tweens.add({ targets: obj.sprite, alpha: 1, duration: 500, delay: 150 });
      }
    }
  }

  worldSize() {
    return { w: this.world.w * T, h: this.world.h * T };
  }
}

export { DEPTH };
