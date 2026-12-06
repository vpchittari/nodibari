// =============================================================
// generator/generateMap.js — turns a chapter "brief" into a map.
//
//   import { generateMap } from './generator/generateMap.js';
//   const map = generateMap(chapter.brief, chapter.missions);
//
// The same brief + seed always produces the same map. Change the
// seed to get a different layout. Open tools/map-generator.html to
// preview maps and export one to hand-edit.
//
// Brief format (see chapters/ch01_buriganga/chapter.js for a full example):
//   {
//     seed: 'any text',
//     zones: [
//       { id, name, biome, size: 'small'|'medium'|'large'|[w,h],
//         attach: 'east'|'south'|'west'|'north', from: 'zoneId',
//         unlock: { mission: 'm1' } | { item: 'key', consume: true },
//         density: 0.5, budget: 1 },
//     ],
//     startZone: 'zoneId',
//     place:  [ { object, zone, id, at: 'wall'|'near_start'|'center'|{x,y} } ],
//     hide:   [ { item, zone, count } ],
//     ensure: [ { zone, tag | object, count } ],
//     overrides: { add: [{ type, zone, x, y }], remove: ['id'], edit: { id: {...} } },
//   }
// =============================================================

import { createRng } from '../core/rng.js';
import { layoutZones } from './layout.js';
import {
  createPlacer, placeDoors, placeBoundary, placeStart, reserveDoorways, paintFloor,
  placeSpecials, placeWallClutter, placeEdgeScenery, placeTreasure, placeClutter,
  ensureObjects, hideItems, placeObject, placeMazeWalls,
} from './populate.js';
import { applyBudget } from './budget.js';
import { OBJECTS } from '../data/objects.js';
import { TILES } from '../data/tiles.js';
import { resolveCost } from '../config/balance.js';

export function generateMap(brief, missions = []) {
  const rng = createRng(String(brief.seed ?? 'monsoon'));
  const skel = layoutZones(brief, rng);

  const map = {
    version: 1,
    seed: brief.seed,
    width: skel.width,
    height: skel.height,
    tiles: skel.tiles,
    zoneMap: skel.zoneMap,
    zones: skel.zones,
    doors: skel.doors,
    boundary: skel.boundary,
    objects: [],
    start: null,
    meta: { warnings: [], budgets: [] },
  };
  const placer = createPlacer(map);
  const zoneDef = (id) => brief.zones.find((z) => z.id === id);

  // 1. structure
  placeDoors(map, placer);
  placeBoundary(map, placer);
  placeStart(map, placer, map.zones.find((z) => z.id === brief.startZone) ?? map.zones[0]);
  reserveDoorways(map, placer);

  // 2. per-zone contents (story objects first so they get the best spots)
  for (const zone of map.zones) paintFloor(map, zone, rng);
  for (const zone of map.zones) placeSpecials(map, placer, zone, (brief.place ?? []).filter((p) => p.zone === zone.id), rng);
  for (const zone of map.zones) {
    placeWallClutter(map, placer, zone, rng);
    placeMazeWalls(map, placer, zone, rng);
    placeEdgeScenery(map, placer, zone, rng);
    placeTreasure(map, placer, zone, rng);
    placeClutter(map, placer, zone, rng, zoneDef(zone.id).density);
  }

  // 3. objectives: make sure required clutter exists, hide items
  for (const rule of [...(brief.ensure ?? []), ...ensureRulesFromMissions(missions)]) {
    const zone = map.zones.find((z) => z.id === rule.zone);
    if (zone) ensureObjects(map, placer, zone, rule, rng);
  }
  for (const rule of brief.hide ?? []) {
    const zone = map.zones.find((z) => z.id === rule.zone);
    if (zone) hideItems(map, zone, rule, rng);
    else map.meta.warnings.push(`hide: unknown zone ${rule.zone}`);
  }

  // 4. energy budget per zone
  for (const z of brief.zones) applyBudget(map, z);

  // 5. hand edits, then sanity check
  applyOverrides(map, placer, brief.overrides);
  validate(map);

  delete map.boundary;
  return map;
}

/** "clear 6 dust in verandah" objectives => ensure rules. */
function ensureRulesFromMissions(missions) {
  const rules = [];
  for (const m of missions) {
    for (const o of m.objectives ?? []) {
      if (o.type === 'clear' && o.zone) rules.push({ zone: o.zone, tag: o.tag, object: o.object, count: o.count ?? 1 });
    }
  }
  return rules;
}

/** Hand edits listed in the brief (coordinates relative to the zone). */
export function applyOverrides(map, placer, ov) {
  if (!ov) return;
  for (const id of ov.remove ?? []) {
    const i = map.objects.findIndex((o) => o.id === id);
    if (i >= 0) map.objects.splice(i, 1);
  }
  for (const [id, props] of Object.entries(ov.edit ?? {})) {
    const o = map.objects.find((x) => x.id === id);
    if (o) Object.assign(o, props);
  }
  for (const a of ov.add ?? []) {
    const zone = map.zones.find((z) => z.id === a.zone);
    if (!zone) continue;
    const x = zone.x + a.x, y = zone.y + a.y;
    // remove anything already there
    map.objects = map.objects.filter((o) => !(o.x === x && o.y === y));
    const { type, zone: _z, x: _x, y: _y, ...rest } = a;
    placeObject(map, placer, zone, type, x, y, { cost: resolveCost(OBJECTS[type]?.cost), ...rest });
  }
}

/**
 * Every floor cell should be reachable once all clutter is cleared.
 * If a non-clearable object (tree) cuts an area off, remove it.
 */
function validate(map) {
  const blocked = (x, y) => {
    const t = map.tiles[y]?.[x];
    if (map.objects.some((o) => o.type === 'door' && o.x === x && o.y === y)) return false;
    if (!t || !TILES[t]?.walk) return true;
    return map.objects.some((o) => o.scenery && covers(o, x, y));
  };
  for (let pass = 0; pass < 3; pass++) {
    const seen = flood(map, map.start, blocked);
    const cut = [];
    for (const z of map.zones) {
      for (let y = z.y; y < z.y + z.h; y++) {
        for (let x = z.x; x < z.x + z.w; x++) {
          if (!blocked(x, y) && !seen.has(`${x},${y}`)) cut.push({ x, y });
        }
      }
    }
    if (!cut.length) return;
    // drop scenery next to unreachable cells
    const before = map.objects.length;
    map.objects = map.objects.filter((o) => !(o.scenery && o.zone && cut.some((c) => Math.abs(c.x - o.x) + Math.abs(c.y - o.y) <= 1)));
    if (map.objects.length === before) {
      map.meta.warnings.push(`${cut.length} cells unreachable (e.g. ${cut[0].x},${cut[0].y})`);
      return;
    }
  }
}

function covers(o, x, y) {
  const [w, h] = OBJECTS[o.type]?.size ?? [1, 1];
  return x >= o.x && y >= o.y && x < o.x + w && y < o.y + h;
}

function flood(map, start, blocked) {
  const seen = new Set([`${start.x},${start.y}`]);
  const q = [start];
  while (q.length) {
    const c = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = c.x + dx, y = c.y + dy, k = `${x},${y}`;
      if (seen.has(k) || blocked(x, y)) continue;
      seen.add(k);
      q.push({ x, y });
    }
  }
  return seen;
}
