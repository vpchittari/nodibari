// =============================================================
// generator/exportMap.js — save a generated map as a file you can
// hand-edit, and print quick text previews.
// =============================================================

import { OBJECTS } from '../data/objects.js';

/** A JS module string: save it as chapters/<chapter>/map.js */
export function toModule(map, chapterId = '') {
  const header = `// Generated map for ${chapterId} (seed "${map.seed}").\n// Edit freely. To use it, in chapter.js: import map from './map.js'; and add  map,  to the chapter.\n`;
  const rows = map.tiles.map((r) => JSON.stringify(r)).join(',\n    ');
  const zm = map.zoneMap.map((r) => JSON.stringify(r)).join(',\n    ');
  const objs = map.objects.map((o) => JSON.stringify(o)).join(',\n    ');
  const { tiles, zoneMap, objects, ...rest } = map;
  return `${header}export default {
  ...${JSON.stringify(rest, null, 2).replace(/\n/g, '\n  ')},
  tiles: [
    ${rows}
  ],
  zoneMap: [
    ${zm}
  ],
  objects: [
    ${objs}
  ],
};
`;
}

const TILE_CH = { void: ' ', wall: '█', grass: '.', dirt: ':', brick: '=', redfloor: '_', wood: '-', tiled: '+', water: '~', sand: ',', ghat: 'g' };

/** ASCII preview: tiles with object initials on top. */
export function toAscii(map) {
  const g = map.tiles.map((row) => row.map((t) => TILE_CH[t] ?? '?'));
  for (const o of map.objects) {
    const ch = o.type === 'door' ? 'D' : o.scenery ? 'T' : o.hides ? '$' : OBJECTS[o.type]?.interact === 'talk' ? '@' : (o.type[0] ?? '?');
    if (g[o.y]?.[o.x] !== undefined) g[o.y][o.x] = ch;
  }
  if (map.start) g[map.start.y][map.start.x] = 'S';
  return g.map((r) => r.join('')).join('\n');
}
