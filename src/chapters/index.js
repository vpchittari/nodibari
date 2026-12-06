// =============================================================
// chapters/index.js — the list of all chapters (expeditions) and
// festival events, in order.
//
// To add a chapter: make a folder like ch02_calcutta/ with a
// chapter.js, import it here and add it to the list.
//
// A chapter may bring its own content, which is added to the game
// when it loads (so event-only things stay in the event folder):
//   objects, items, biomes, decorations, buildings, characters,
//   loot, homeBuildings: [{ id, x, y }]
// =============================================================

import ch01 from './ch01_buriganga/chapter.js';
import evNabanna from './ev_nabanna/chapter.js';
import ch02 from './ch02_calcutta/chapter.js';

import { OBJECTS } from '../data/objects.js';
import { ITEMS } from '../data/items.js';
import { DECORATIONS } from '../data/decorations.js';
import { BUILDINGS } from '../data/buildings.js';
import { CHARACTERS } from '../data/characters.js';
import { LOOT } from '../data/lootTables.js';
import { HOME_MAP } from '../data/homebase.js';
import { BIOMES } from '../generator/biomes/index.js';

export const CHAPTERS = [ch01, evNabanna, ch02];

function installContent(ch) {
  Object.assign(OBJECTS, ch.objects ?? {});
  Object.assign(ITEMS, ch.items ?? {});
  Object.assign(DECORATIONS, ch.decorations ?? {});
  Object.assign(BUILDINGS, ch.buildings ?? {});
  Object.assign(CHARACTERS, ch.characters ?? {});
  Object.assign(LOOT, ch.loot ?? {});
  Object.assign(BIOMES, ch.biomes ?? {});
  for (const b of ch.homeBuildings ?? []) {
    if (!HOME_MAP.buildings.some((x) => x.id === b.id)) HOME_MAP.buildings.push(b);
  }
}
CHAPTERS.forEach(installContent);

export function getChapter(id) {
  return CHAPTERS.find((c) => c.id === id);
}

/** Levels of a chapter. Old single-map chapters have one level, 'main'. */
export function levelsOf(ch) {
  return ch.levels ?? [{ id: 'main', name: ch.title, brief: ch.brief, map: ch.map }];
}

/** All missions of a chapter (main + goals + tasks) — the generator reads them. */
export function allMissions(ch) {
  return [...(ch.missions ?? []), ...(ch.goals ?? []), ...(ch.tasks ?? [])];
}
