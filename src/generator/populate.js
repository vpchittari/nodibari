// =============================================================
// generator/populate.js — step 2 of map generation.
// Fills each zone: floor patches, story objects, wall furniture,
// edge trees, treasure, clutter, hidden items and objective tags.
// Each step is its own function so you can reuse or reorder them.
// =============================================================

import { getBiome } from './biomes/index.js';
import { OBJECTS } from '../data/objects.js';
import { resolveCost } from '../config/balance.js';

/** Shared helper state for one map. */
export function createPlacer(map) {
  const occ = map.tiles.map((row) => row.map(() => null));
  const reserved = new Set();
  let counter = 0;
  return {
    occ,
    reserved,
    nextId: (zoneId) => `${zoneId}-${++counter}`,
    isReserved: (x, y) => reserved.has(`${x},${y}`),
    reserve: (x, y) => reserved.add(`${x},${y}`),
  };
}

const sizeOf = (type) => OBJECTS[type]?.size ?? [1, 1];

/** Can an object of `type` stand with its top-left at (x, y) inside zone? */
export function fits(map, placer, zone, type, x, y, { ignoreReserved = false } = {}) {
  const [w, h] = sizeOf(type);
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const cx = x + dx, cy = y + dy;
      if (cx < zone.x || cy < zone.y || cx >= zone.x + zone.w || cy >= zone.y + zone.h) return false;
      if (placer.occ[cy][cx]) return false;
      if (!ignoreReserved && placer.isReserved(cx, cy)) return false;
    }
  }
  return true;
}

/** Put an object on the map. */
export function placeObject(map, placer, zone, type, x, y, extra = {}) {
  const [w, h] = sizeOf(type);
  const inst = { id: extra.id ?? placer.nextId(zone.id), type, x, y, zone: zone.id, ...extra };
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) placer.occ[y + dy][x + dx] = inst;
  map.objects.push(inst);
  return inst;
}

function zoneCells(zone) {
  const cells = [];
  for (let y = zone.y; y < zone.y + zone.h; y++) for (let x = zone.x; x < zone.x + zone.w; x++) cells.push({ x, y });
  return cells;
}

// ---------------------------------------------------------------
// Steps
// ---------------------------------------------------------------

/** Paint floor patches (e.g. grass in a brick courtyard). */
export function paintFloor(map, zone, rng) {
  const biome = getBiome(zone.biome);
  if (typeof biome.floor === 'string') return;
  for (const patch of biome.floor.patches ?? []) {
    for (let i = 0; i < (patch.count ?? 2); i++) {
      const cx = rng.int(zone.x, zone.x + zone.w - 1);
      const cy = rng.int(zone.y, zone.y + zone.h - 1);
      const r = patch.radius ?? 2;
      for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
          if (x < zone.x || y < zone.y || x >= zone.x + zone.w || y >= zone.y + zone.h) continue;
          const d = Math.hypot(x - cx, y - cy);
          if (d <= r - 0.3 + rng.range(-0.6, 0.6)) map.tiles[y][x] = patch.tile;
        }
      }
    }
  }
}

/** Choose the player's start cell and keep a 3x3 area around it clear. */
export function placeStart(map, placer, zone) {
  const x = zone.x + 1;
  const y = zone.y + Math.floor(zone.h / 2);
  map.start = { x, y };
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) placer.reserve(x + dx, y + dy);
}

/** Keep the cells on both sides of every door clear. */
export function reserveDoorways(map, placer) {
  for (const d of map.doors) {
    const n = d.orient === 'h' ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
    for (const [dx, dy] of n) placer.reserve(d.x + dx, d.y + dy);
  }
}

/** Add door objects. */
export function placeDoors(map, placer) {
  for (const d of map.doors) {
    const inst = {
      id: `door-${d.zone}`, type: 'door', x: d.x, y: d.y, zone: d.zone,
      orient: d.orient, lock: d.lock, gate: d.outdoorGate,
      cost: resolveCost(d.style?.cost ?? OBJECTS.door.cost),
      ...(d.style ? { style: d.style, name: d.style.name, verb: d.style.verb } : {}),
    };
    placer.occ[d.y][d.x] = inst;
    map.objects.push(inst);
  }
}

/** Add hedges/fences around outdoor zones. */
export function placeBoundary(map, placer) {
  for (const b of map.boundary) {
    const inst = { id: `b-${b.x}-${b.y}`, type: b.type, x: b.x, y: b.y, zone: null, scenery: true };
    placer.occ[b.y][b.x] = inst;
    map.objects.push(inst);
  }
}

/**
 * Story objects from the brief: { object, zone, id, at: 'wall' | 'near_start' | 'center' | {x, y} }
 * `at: {x, y}` is relative to the zone's top-left floor cell.
 */
export function placeSpecials(map, placer, zone, specials, rng) {
  for (const s of specials.flatMap((s) => (s.count > 1 ? Array.from({ length: s.count }, (_, i) => ({ ...s, id: s.id ? `${s.id}-${i + 1}` : undefined })) : [s]))) {
    const cands = candidateCells(map, placer, zone, s.object, s.at, rng);
    const c = cands[0];
    if (!c) { map.meta.warnings.push(`No room for "${s.object}" in ${zone.id}`); continue; }
    const inst = placeObject(map, placer, zone, s.object, c.x, c.y, { id: s.id, special: true, cost: resolveCost(OBJECTS[s.object]?.cost), ...(s.props ?? {}) });
    if (OBJECTS[s.object]?.blocks === false) continue; // walk-over things need no clear space
    // keep the cell in front of NPCs/stations clear so they are easy to reach
    const [w, h] = sizeOf(s.object);
    for (let dx = 0; dx < w; dx++) placer.reserve(inst.x + dx, inst.y + h);
  }
}

function candidateCells(map, placer, zone, type, at, rng) {
  const [w, h] = sizeOf(type);
  let cells = zoneCells(zone).filter((c) => fits(map, placer, zone, type, c.x, c.y));
  if (at && typeof at === 'object') {
    const want = { x: zone.x + at.x, y: zone.y + at.y };
    cells.sort((a, b) => dist(a, want) - dist(b, want));
    return cells;
  }
  if (at === 'wall') cells = cells.filter((c) => c.y === zone.y);
  if (at === 'edge') cells = cells.filter((c) => c.y === zone.y || c.x === zone.x || c.x + w === zone.x + zone.w || c.y + h === zone.y + zone.h);
  cells = rng.shuffle(cells);
  if (at === 'near_exit') {
    const door = map.doors.find((d) => d.fromZone === zone.id) ?? map.doors.find((d) => d.zone === zone.id);
    if (door) cells.sort((a, b) => dist(a, door) - dist(b, door));
  }
  if (at === 'near_start' && map.start) {
    cells = cells.filter((c) => dist(c, map.start) >= 2).sort((a, b) => dist(a, map.start) - dist(b, map.start));
  } else if (at === 'center') {
    const mid = { x: zone.x + (zone.w - w) / 2, y: zone.y + (zone.h - h) / 2 };
    cells.sort((a, b) => dist(a, mid) - dist(b, mid));
  }
  return cells;
}

/** Big furniture against the back (north) wall of interior zones. */
export function placeWallClutter(map, placer, zone, rng) {
  const biome = getBiome(zone.biome);
  if (!biome.wallClutter?.length) return;
  const [lo, hi] = biome.wallClutterCount ?? [0, 1];
  const n = rng.int(lo, hi);
  for (let i = 0; i < n; i++) {
    const type = rng.weighted(biome.wallClutter).type;
    const cells = rng.shuffle(zoneCells(zone).filter((c) => c.y === zone.y && fits(map, placer, zone, type, c.x, c.y)));
    if (cells[0]) placeObject(map, placer, zone, type, cells[0].x, cells[0].y, { cost: resolveCost(OBJECTS[type].cost) });
  }
}

/** Non-clearable trees along the edges of outdoor zones. */
export function placeEdgeScenery(map, placer, zone, rng) {
  const biome = getBiome(zone.biome);
  if (!biome.edgeScenery?.length) return;
  const [lo, hi] = biome.edgeCount ?? [1, 2];
  const n = rng.int(lo, hi);
  const edge = zoneCells(zone).filter((c) =>
    (c.y === zone.y || c.x === zone.x || c.x === zone.x + zone.w - 1) && fits(map, placer, zone, 'tree_mango', c.x, c.y));
  for (const c of rng.shuffle(edge).slice(0, n)) {
    placeObject(map, placer, zone, rng.weighted(biome.edgeScenery).type, c.x, c.y, { scenery: true });
  }
}

/**
 * Maze walls (biome.maze): lines of non-clearable scenery inside the
 * zone with gaps, so you wind your way through. The generator's
 * final check removes any piece that would cut an area off.
 */
export function placeMazeWalls(map, placer, zone, rng) {
  const biome = getBiome(zone.biome);
  if (!biome.maze) return;
  const type = biome.maze.wall;
  const every = biome.maze.spacing ?? 3;
  for (let x = zone.x + every - 1; x < zone.x + zone.w - 1; x += every) {
    const gaps = new Set([rng.int(zone.y, zone.y + zone.h - 1), rng.int(zone.y, zone.y + zone.h - 1)]);
    for (let y = zone.y; y < zone.y + zone.h; y++) {
      if (gaps.has(y) || placer.occ[y][x] || placer.isReserved(x, y)) continue;
      if (rng.chance(biome.maze.fill ?? 0.8)) placeObject(map, placer, zone, type, x, y, { scenery: true });
    }
  }
}

/** Wooden chests and treasure dig spots. */
export function placeTreasure(map, placer, zone, rng) {
  const biome = getBiome(zone.biome);
  const put = (type, range) => {
    const n = rng.int(...(range ?? [0, 0]));
    for (let i = 0; i < n; i++) {
      const cells = rng.shuffle(zoneCells(zone).filter((c) => fits(map, placer, zone, type, c.x, c.y)));
      if (cells[0]) placeObject(map, placer, zone, type, cells[0].x, cells[0].y, { cost: resolveCost(OBJECTS[type].cost) });
    }
  };
  put('chest_wood', biome.chests);
  put('dig_spot', biome.digSpots);
}

/** Fill free cells with clutter from the biome until `density` is reached. */
export function placeClutter(map, placer, zone, rng, densityOverride) {
  const biome = getBiome(zone.biome);
  const free = zoneCells(zone).filter((c) => !placer.occ[c.y][c.x] && !placer.isReserved(c.x, c.y));
  const target = Math.round(free.length * (densityOverride ?? biome.density ?? 0.5));
  let placed = 0;
  const small = biome.clutter.filter((c) => sizeOf(c.type).join() === '1,1');
  for (const c of rng.shuffle(free)) {
    if (placed >= target) break;
    let type = rng.weighted(biome.clutter).type;
    if (!fits(map, placer, zone, type, c.x, c.y)) {
      if (!small.length) continue;
      type = rng.weighted(small).type;
      if (!fits(map, placer, zone, type, c.x, c.y)) continue;
    }
    placeObject(map, placer, zone, type, c.x, c.y, { cost: resolveCost(OBJECTS[type].cost) });
    placed += sizeOf(type)[0] * sizeOf(type)[1];
  }
}

/**
 * Make sure a zone has at least `count` clutter objects with a tag
 * (or of an object type) — used for "clear 6 dust" objectives.
 */
export function ensureObjects(map, placer, zone, rule, rng) {
  const matches = (o) => (rule.object ? o.type === rule.object : OBJECTS[o.type]?.tags?.includes(rule.tag));
  const inZone = map.objects.filter((o) => o.zone === zone.id && OBJECTS[o.type]?.interact === 'clear');
  let have = inZone.filter(matches).length;
  if (have >= rule.count) return;
  const biome = getBiome(zone.biome);
  const pool = [...biome.clutter.map((c) => c.type), ...Object.keys(OBJECTS)]
    .filter((t) => (rule.object ? t === rule.object : OBJECTS[t]?.tags?.includes(rule.tag)) && sizeOf(t).join() === '1,1');
  if (!pool.length) { map.meta.warnings.push(`No 1x1 object with tag "${rule.tag ?? rule.object}"`); return; }
  // 1) swap existing 1x1 clutter
  for (const o of rng.shuffle(inZone.filter((o) => !matches(o) && sizeOf(o.type).join() === '1,1' && !o.hides))) {
    if (have >= rule.count) break;
    o.type = rng.pick(pool);
    o.cost = resolveCost(OBJECTS[o.type].cost);
    have++;
  }
  // 2) add new ones on free cells
  for (const c of rng.shuffle(zoneCells(zone).filter((c) => !placer.occ[c.y][c.x] && !placer.isReserved(c.x, c.y)))) {
    if (have >= rule.count) break;
    const t = rng.pick(pool);
    placeObject(map, placer, zone, t, c.x, c.y, { cost: resolveCost(OBJECTS[t].cost) });
    have++;
  }
  if (have < rule.count) map.meta.warnings.push(`Only ${have}/${rule.count} "${rule.tag ?? rule.object}" fit in ${zone.id}`);
}

/** Hide items under clutter (found when that clutter is cleared). */
export function hideItems(map, zone, rule, rng) {
  const entry = map.doors.find((d) => d.zone === zone.id) ?? map.start ?? { x: zone.x, y: zone.y };
  const cands = map.objects
    .filter((o) => o.zone === zone.id && OBJECTS[o.type]?.interact === 'clear' && !o.hides)
    .sort((a, b) => dist(b, entry) - dist(a, entry));
  // pick from the farther 70% so you have to explore a bit
  const pool = rng.shuffle(cands.slice(0, Math.max(rule.count, Math.ceil(cands.length * 0.7))));
  const n = rule.count ?? 1;
  for (let i = 0; i < n; i++) {
    const o = pool[i];
    if (!o) { map.meta.warnings.push(`Not enough clutter in ${zone.id} to hide ${rule.item}`); break; }
    o.hides = { item: rule.item, qty: rule.qty ?? 1 };
  }
}

const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
