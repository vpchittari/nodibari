// =============================================================
// generator/biomes/index.js — all biomes the map generator knows.
//
// A biome describes how to fill a zone:
//   outdoor     true = no walls, hedges between zones, light mist
//   floor       tile id, or { base, patches: [{ tile, count, radius }] }
//   clutter     weighted list of clearable objects [{ type, w }]
//   wallClutter clutter that should stand against the back wall
//   edgeScenery non-clearable objects placed along zone edges (trees)
//   edgeCount   how many edge scenery objects [min, max]
//   chests      [min, max] wooden chests; digSpots [min, max]
//   density     fraction of free cells filled with clutter
//   boundary    object used for zone borders when outdoor ('hedge')
//   mist        fog tint colour
//
// To add a biome: copy one of these files, change it, and add it
// to the list below. Then use its id in a chapter's zone list.
// =============================================================

import verandah from './verandah.js';
import hall from './hall.js';
import workshop from './workshop.js';
import study from './study.js';
import courtyard from './courtyard.js';
import garden from './garden.js';
import riverbank from './riverbank.js';
import grove from './grove.js';

export const BIOMES = {
  verandah, hall, workshop, study, courtyard, garden, riverbank, grove,
};

export function getBiome(id) {
  const b = BIOMES[id];
  if (!b) throw new Error(`Unknown biome "${id}". Known: ${Object.keys(BIOMES).join(', ')}`);
  return b;
}
