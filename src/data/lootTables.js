// =============================================================
// data/lootTables.js — what drops from objects and chests.
//
// Two styles:
//   'chance' tables: each entry rolls independently
//       { item, chance (0..1), qty: [min, max] }
//   'pick' tables: `rolls` times, pick one entry by weight `w`
//       { rolls: 3, entries: [{ item, w, qty }] }
//
// Items can be any id from data/items.js, or coins / pearls / xp /
// energy. Clearing ALWAYS also gives xp + coins based on the energy
// cost (see config/balance.js clearRewards).
// =============================================================

export const LOOT = {
  // ---- clutter (chance tables) ----
  clutter_interior: [
    { item: 'cloth', chance: 0.06 },
    { item: 'wood', chance: 0.06 },
    { item: 'energy', chance: 0.05, qty: [3, 6] },
  ],
  clutter_papers: [
    { item: 'energy', chance: 0.06, qty: [3, 6] },
    { item: 'pearls', chance: 0.01 },
  ],
  clutter_wood: [
    { item: 'wood', chance: 0.55, qty: [1, 2] },
    { item: 'rope', chance: 0.1 },
    { item: 'energy', chance: 0.05, qty: [4, 8] },
  ],
  clutter_cloth: [
    { item: 'cloth', chance: 0.45 },
    { item: 'rope', chance: 0.08 },
  ],
  clutter_clay: [
    { item: 'clay', chance: 0.45 },
    { item: 'rice', chance: 0.08 },
  ],
  clutter_rope: [
    { item: 'rope', chance: 0.5 },
    { item: 'bamboo', chance: 0.15 },
  ],
  clutter_trunk: [
    { item: 'cloth', chance: 0.35 },
    { item: 'coins', chance: 0.5, qty: [5, 15] },
    { item: 'brass_key', chance: 0.08 },
    { item: 'gur', chance: 0.1 },
  ],
  clutter_garden: [
    { item: 'tea_leaves', chance: 0.12 },
    { item: 'energy', chance: 0.05, qty: [3, 6] },
  ],
  clutter_bamboo: [
    { item: 'bamboo', chance: 0.7, qty: [1, 2] },
  ],
  clutter_stone: [
    { item: 'brick', chance: 0.45 },
    { item: 'clay', chance: 0.2 },
  ],

  // ---- treasure (pick tables) ----
  chest_wood: {
    rolls: 3,
    entries: [
      { item: 'coins', w: 5, qty: [10, 25] },
      { item: 'wood', w: 3, qty: [1, 3] },
      { item: 'rope', w: 2, qty: [1, 2] },
      { item: 'cha', w: 3, qty: [1, 1] },
      { item: 'muri', w: 1, qty: [1, 1] },
      { item: 'flour', w: 2, qty: [1, 2] },
    ],
  },
  chest_brass: {
    rolls: 4,
    entries: [
      { item: 'coins', w: 5, qty: [30, 60] },
      { item: 'pearls', w: 2, qty: [1, 2] },
      { item: 'shingara', w: 2, qty: [1, 2] },
      { item: 'brick', w: 2, qty: [2, 4] },
      { item: 'collection', w: 2 }, // a random piece from the chapter's collections
    ],
  },
  chest_ornate: {
    rolls: 4,
    entries: [
      { item: 'coins', w: 4, qty: [50, 100] },
      { item: 'pearls', w: 3, qty: [2, 4] },
      { item: 'mishti_doi', w: 2, qty: [1, 1] },
      { item: 'collection', w: 3 },
    ],
  },
  treasure_spot: {
    rolls: 2,
    entries: [
      { item: 'coins', w: 5, qty: [8, 20] },
      { item: 'collection', w: 3 },
      { item: 'pearls', w: 1, qty: [1, 1] },
      { item: 'brass_key', w: 1, qty: [1, 1] },
    ],
  },
};

// Chance that any clutter clear also drops a collection piece
// (only in chapters that list collections).
export const COLLECTION_DROP_CHANCE = 0.035;
