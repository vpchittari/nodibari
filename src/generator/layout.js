// =============================================================
// generator/layout.js — step 1 of map generation.
// Places each zone (room/area) as a rectangle next to the
// previous one, adds walls/hedges around them and a door between
// each zone and the zone it is attached to.
// =============================================================

import { getBiome } from './biomes/index.js';

export const ZONE_SIZES = {
  small: [7, 5],
  medium: [9, 7],
  large: [12, 9],
};

const SIDES = ['east', 'south', 'west', 'north'];

/** Resolve a zone's [w, h]. */
export function zoneSize(zone) {
  if (Array.isArray(zone.size)) return zone.size;
  return ZONE_SIZES[zone.size ?? 'medium'];
}

/**
 * Lay out every zone. Returns the empty map skeleton:
 *   { width, height, tiles[y][x], zoneMap[y][x], zones[], doors[], boundary[] }
 */
export function layoutZones(brief, rng) {
  const rects = placeRects(brief.zones, rng);
  const { width, height, offX, offY } = bounds(rects);
  rects.forEach((r) => { r.x += offX; r.y += offY; });

  const tiles = grid(width, height, 'void');
  const zoneMap = grid(width, height, -1);
  const boundaryAt = new Map(); // "x,y" -> object type

  // floors
  rects.forEach((r, i) => {
    const biome = getBiome(r.zone.biome);
    const base = typeof biome.floor === 'string' ? biome.floor : biome.floor.base;
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) { tiles[y][x] = base; zoneMap[y][x] = i; }
    }
  });

  // walls / boundaries (interior walls win over hedges)
  rects.forEach((r) => {
    const biome = getBiome(r.zone.biome);
    forRing(r, (x, y) => {
      if (zoneMap[y][x] !== -1) return;
      if (!biome.outdoor) {
        tiles[y][x] = 'wall';
        boundaryAt.delete(`${x},${y}`);
      } else if (tiles[y][x] !== 'wall') {
        const b = r.zone.boundary ?? biome.boundary ?? 'hedge';
        if (b === 'water') {
          // a stream / river edge instead of a hedge
          tiles[y][x] = 'water';
          boundaryAt.delete(`${x},${y}`);
        } else if (tiles[y][x] !== 'water') {
          tiles[y][x] = typeof biome.floor === 'string' ? biome.floor : 'grass';
          boundaryAt.set(`${x},${y}`, b);
        }
      }
    });
  });

  // doors
  const doors = rects.slice(1).map((r) => makeDoor(r, rects, tiles, boundaryAt, rng));

  const zones = rects.map((r, i) => ({
    id: r.zone.id,
    name: r.zone.name ?? r.zone.id,
    biome: r.zone.biome,
    outdoor: !!getBiome(r.zone.biome).outdoor,
    x: r.x, y: r.y, w: r.w, h: r.h,
    index: i,
  }));

  const boundary = [...boundaryAt].map(([k, type]) => {
    const [x, y] = k.split(',').map(Number);
    return { x, y, type };
  });

  return { width, height, tiles, zoneMap, zones, doors, boundary, rects };
}

// ---------------------------------------------------------------

function placeRects(zoneDefs, rng) {
  const rects = [];
  zoneDefs.forEach((zone, i) => {
    const [w, h] = zoneSize(zone);
    if (i === 0) { rects.push({ zone, x: 0, y: 0, w, h }); return; }
    const parent = rects.find((r) => r.zone.id === (zone.from ?? zoneDefs[i - 1].id));
    if (!parent) throw new Error(`Zone "${zone.id}": unknown 'from' zone "${zone.from}"`);
    const tryOrder = zone.attach ? [zone.attach, ...SIDES.filter((s) => s !== zone.attach)] : rng.shuffle(['east', 'south', 'east', 'south', 'west', 'north']);
    for (const side of tryOrder) {
      const placed = tryAttach(parent, w, h, side, rects, rng);
      if (placed) { rects.push({ zone, ...placed, side, parent }); return; }
    }
    throw new Error(`Zone "${zone.id}" doesn't fit next to "${parent.zone.id}". Try a different 'attach' side or size.`);
  });
  return rects;
}

function tryAttach(p, w, h, side, rects, rng) {
  const MIN_OVERLAP = 3;
  for (let attempt = 0; attempt < 12; attempt++) {
    let x, y;
    if (side === 'east' || side === 'west') {
      x = side === 'east' ? p.x + p.w + 1 : p.x - 1 - w;
      const lo = p.y - h + MIN_OVERLAP, hi = p.y + p.h - MIN_OVERLAP;
      y = rng.int(Math.min(lo, hi), Math.max(lo, hi));
    } else {
      y = side === 'south' ? p.y + p.h + 1 : p.y - 1 - h;
      const lo = p.x - w + MIN_OVERLAP, hi = p.x + p.w - MIN_OVERLAP;
      x = rng.int(Math.min(lo, hi), Math.max(lo, hi));
    }
    const cand = { x, y, w, h };
    if (rects.every((q) => !intersects(cand, expand(q, 1)))) return cand;
  }
  return null;
}

function makeDoor(r, rects, tiles, boundaryAt, rng) {
  const p = r.parent;
  let x, y, orient;
  if (r.side === 'east' || r.side === 'west') {
    x = r.side === 'east' ? p.x + p.w : p.x - 1;
    const lo = Math.max(r.y, p.y) + 1, hi = Math.min(r.y + r.h, p.y + p.h) - 2;
    y = hi >= lo ? rng.int(lo, hi) : Math.max(r.y, p.y);
    orient = 'v';
  } else {
    y = r.side === 'south' ? p.y + p.h : p.y - 1;
    const lo = Math.max(r.x, p.x) + 1, hi = Math.min(r.x + r.w, p.x + p.w) - 2;
    x = hi >= lo ? rng.int(lo, hi) : Math.max(r.x, p.x);
    orient = 'h';
  }
  const biome = getBiome(r.zone.biome);
  const pBiome = getBiome(p.zone.biome);
  const floorOf = (b) => (typeof b.floor === 'string' ? b.floor : b.floor.base);
  // door cell takes the floor of the room you walk INTO
  tiles[y][x] = r.zone.gate?.overWater ? 'water' : floorOf(biome.outdoor && !pBiome.outdoor ? pBiome : biome);
  boundaryAt.delete(`${x},${y}`);
  return {
    x, y, orient,
    zone: r.zone.id,
    fromZone: p.zone.id,
    outdoorGate: biome.outdoor && pBiome.outdoor,
    lock: r.zone.unlock ?? null,
    style: r.zone.gate ?? null, // e.g. { closed: 'kn_gate', open: null, cost: 10, verb: 'Open' }
  };
}

// ---------------------------------------------------------------

function bounds(rects) {
  const M = 2; // wall + one cell of margin
  const minX = Math.min(...rects.map((r) => r.x)) - M;
  const minY = Math.min(...rects.map((r) => r.y)) - M;
  const maxX = Math.max(...rects.map((r) => r.x + r.w)) + M;
  const maxY = Math.max(...rects.map((r) => r.y + r.h)) + M;
  return { width: maxX - minX, height: maxY - minY, offX: -minX, offY: -minY };
}

const expand = (r, n) => ({ x: r.x - n, y: r.y - n, w: r.w + 2 * n, h: r.h + 2 * n });
const intersects = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

function forRing(r, fn) {
  for (let x = r.x - 1; x <= r.x + r.w; x++) { fn(x, r.y - 1); fn(x, r.y + r.h); }
  for (let y = r.y; y < r.y + r.h; y++) { fn(r.x - 1, y); fn(r.x + r.w, y); }
}

export function grid(w, h, v) {
  return Array.from({ length: h }, () => Array(w).fill(v));
}
