// =============================================================
// world/WorldMap.js — the logic of a map (no drawing here).
//
// Knows which cells are walkable, where objects are, what the
// avatar can reach, what is revealed through the mist, and how
// to walk to an object. Used by both the home base and chapters.
// =============================================================

import { TILES } from '../data/tiles.js';
import { objectDef } from '../data/objects.js';
import { resolveCost } from '../config/balance.js';

const REVEAL_RADIUS = 3.2;

/**
 * The current interaction of an object, after its state is applied:
 * repaired things become what `afterRepair` says, spent harvest
 * sources, finished projects and moved objects become inert.
 */
export function interactOf(obj) {
  const d = obj.def, st = obj.state;
  if (d.interact === 'repair' && st.r) return d.afterRepair ?? 'none';
  if (d.interact === 'harvest' && st.d) return 'none';
  if (d.interact === 'project' && (st.s ?? 0) >= (obj.inst.stages ?? d.stages ?? []).length) return d.afterDone ?? 'none';
  if (d.interact === 'carry' && st.m) return 'none';
  return obj.inst.interact ?? d.interact;
}
const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export class WorldMap {
  /**
   * @param map          generated/static map data
   * @param objectState  persistent store { id: { c: cleared, t: taps, o: opened } }
   * @param opts.fog     use fog of war (chapters) or not (home)
   */
  constructor(map, objectState, { fog = true } = {}) {
    this.map = map;
    this.w = map.width;
    this.h = map.height;
    this.tiles = map.tiles;
    this.zoneMap = map.zoneMap ?? map.tiles.map((r) => r.map(() => -1));
    this.zones = map.zones ?? [];
    this.store = objectState;
    this.fog = fog;
    this.occ = map.tiles.map((r) => r.map(() => null));
    this.objects = [];
    for (const inst of map.objects) {
      const st = this.store[inst.id];
      if (st?.c) continue; // already cleared
      this.addObject(inst);
    }
    this.revealed = new Set();
    this.reach = null;
  }

  // ---------- objects ----------

  addObject(inst) {
    const def = objectDef(inst.type);
    const [w, h] = inst.size ?? def.size ?? [1, 1];
    const st0 = this.store[inst.id];
    const obj = {
      id: inst.id, type: inst.type, w, h,
      // moved objects (move tool) remember where they were put
      x: st0?.m ? st0.mx : inst.x, y: st0?.m ? st0.my : inst.y,
      zone: inst.zone, inst, def,
      get state() { return this._store[this.id] ?? (this._store[this.id] = {}); },
      _store: this.store,
      /** What tapping this does right now (changes after repairs etc.). */
      get interact() { return interactOf(this); },
    };
    obj.cost = inst.cost ?? resolveCost(def.cost);
    obj.taps = inst.taps ?? def.taps ?? def.uses ?? 1;
    this.objects.push(obj);
    this.forCells(obj, (x, y) => { if (this.inside(x, y)) this.occ[y][x] = obj; });
    return obj;
  }

  removeObject(obj) {
    this.objects = this.objects.filter((o) => o !== obj);
    this.forCells(obj, (x, y) => { if (this.occ[y]?.[x] === obj) this.occ[y][x] = null; });
  }

  forCells(obj, fn) {
    for (let dy = 0; dy < obj.h; dy++) for (let dx = 0; dx < obj.w; dx++) fn(obj.x + dx, obj.y + dy);
  }

  objectAt(x, y) { return this.occ[y]?.[x] ?? null; }
  byId(id) { return this.objects.find((o) => o.id === id); }

  // ---------- cells ----------

  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  tileAt(x, y) { return this.tiles[y]?.[x] ?? 'void'; }
  zoneAt(x, y) { return this.zoneMap[y]?.[x] ?? -1; }

  blocksMovement(obj) {
    if (!obj) return false;
    if (obj.type === 'door' || obj.def.interact === 'door') return !obj.state.o;
    if (obj.state.r && obj.def.walkableWhenRepaired) return false;
    return obj.def.blocks !== false;
  }

  isWalkable(x, y) {
    if (!this.inside(x, y)) return false;
    const o = this.objectAt(x, y);
    if (o && o.def.interact === 'door' && o.state.o) return true; // open doors & bridges
    if (!TILES[this.tileAt(x, y)]?.walk) return false;
    return !this.blocksMovement(this.objectAt(x, y));
  }

  // ---------- reachability ----------

  /** Breadth-first search from (sx, sy). Stores distance + parent per cell. */
  computeReach(sx, sy) {
    const dist = new Map();
    const parent = new Map();
    const key = (x, y) => y * this.w + x;
    const start = key(sx, sy);
    dist.set(start, 0);
    const q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      const d = dist.get(key(x, y));
      for (const [dx, dy] of DIRS8) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (dist.has(k) || !this.isWalkable(nx, ny)) continue;
        if (dx && dy && (!this.isWalkable(x + dx, y) || !this.isWalkable(x, y + dy))) continue; // no corner cutting
        dist.set(k, d + 1);
        parent.set(k, key(x, y));
        q.push([nx, ny]);
      }
    }
    this.reach = { dist, parent, key, sx, sy };
    return this.reach;
  }

  isReachable(x, y) {
    return this.reach?.dist.has(this.reach.key(x, y)) ?? false;
  }

  /** Cells next to an object (8 directions) that the avatar can stand on. */
  standCells(obj) {
    const out = [];
    for (let y = obj.y - 1; y <= obj.y + obj.h; y++) {
      for (let x = obj.x - 1; x <= obj.x + obj.w; x++) {
        const insideObj = x >= obj.x && x < obj.x + obj.w && y >= obj.y && y < obj.y + obj.h;
        if (insideObj && !this.blocksMovement(obj) && this.isReachable(x, y)) out.push({ x, y });
        else if (!insideObj && this.isReachable(x, y)) out.push({ x, y });
      }
    }
    return out;
  }

  /** Can the player interact with this object right now? */
  canInteract(obj) {
    if (obj.interact === 'none') return false;
    if (this.fog && !this.isRevealedObj(obj)) return false;
    return this.standCells(obj).length > 0;
  }

  /** Cells to walk through to reach an object (empty = already there). */
  pathTo(obj) {
    const cells = this.standCells(obj);
    if (!cells.length) return null;
    const { dist, key } = this.reach;
    // prefer standing below/in front of the object
    cells.sort((a, b) => (dist.get(key(a.x, a.y)) - dist.get(key(b.x, b.y))) || (b.y - a.y));
    return this.pathToCell(cells[0].x, cells[0].y);
  }

  pathToCell(tx, ty) {
    const { parent, key, sx, sy } = this.reach;
    const path = [];
    let k = key(tx, ty);
    if (!this.reach.dist.has(k)) return null;
    while (k !== key(sx, sy)) {
      path.unshift({ x: k % this.w, y: Math.floor(k / this.w) });
      k = parent.get(k);
      if (k === undefined) return null;
    }
    return path;
  }

  // ---------- fog of war ----------

  /** Reveal cells around everything reachable. Returns newly revealed cells. */
  updateReveal() {
    const fresh = [];
    if (!this.fog) return fresh;
    const R = Math.ceil(REVEAL_RADIUS);
    for (const k of this.reach.dist.keys()) {
      const x = k % this.w, y = Math.floor(k / this.w);
      const zones = this.zonesSeenFrom(x, y);
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          if (dx * dx + dy * dy > REVEAL_RADIUS * REVEAL_RADIUS) continue;
          const cx = x + dx, cy = y + dy;
          if (!this.inside(cx, cy)) continue;
          const ck = cy * this.w + cx;
          if (this.revealed.has(ck)) continue;
          const z = this.zoneAt(cx, cy);
          if (z >= 0 && !zones.has(z)) continue;
          this.revealed.add(ck);
          fresh.push({ x: cx, y: cy });
        }
      }
    }
    return fresh;
  }

  zonesSeenFrom(x, y) {
    const z = this.zoneAt(x, y);
    if (z >= 0) return new Set([z]);
    const s = new Set();
    for (const [dx, dy] of DIRS8) { const n = this.zoneAt(x + dx, y + dy); if (n >= 0) s.add(n); }
    return s;
  }

  isRevealed(x, y) { return !this.fog || this.revealed.has(y * this.w + x); }

  isRevealedObj(obj) {
    let any = false;
    this.forCells(obj, (x, y) => { if (this.isRevealed(x, y)) any = true; });
    return any;
  }

  /** Zone object for a zone id. */
  zone(id) { return this.zones.find((z) => z.id === id); }
}
