// =============================================================
// data/objects.js — every kind of thing you can place on a map.
//
// To add a new object: add an entry here, give it a sprite key
// (an existing SVG or your own PNG — see docs/ART_GUIDE.md), and
// list it in a biome (src/generator/biomes/) or place it by hand.
//
// Fields:
//   name       shown in tooltips
//   sprite     sprite key
//   size       [w, h] footprint in cells (default [1, 1])
//   interact   what tapping does — see src/systems/interactions.js:
//              clear | chest | dig | pickup | talk | station | door |
//              building | boat | none
//   cost       energy: number or tier name (tiny/small/medium/large/huge/giant)
//   taps       how many times it must be tapped (cost is per tap)
//   tags       labels used by mission objectives ("clear 6 dust")
//   drops      loot table id (data/lootTables.js) rolled on clear
//   requires   { item, consume } — needs an item to interact
//   blocks     true if you can't walk through it (default true)
//   flat       true if drawn under everything else (rugs, puddles)
//   verb       word shown on the action bubble ("Sweep", "Open")
// =============================================================

export const OBJECTS = {
  // ---------- interior clutter ----------
  dust:          { name: 'Dust Pile',      sprite: 'obj_dust', interact: 'clear', cost: 'tiny', tags: ['dust', 'clutter'], drops: 'clutter_interior', flat: true, verb: 'Sweep' },
  cobweb:        { name: 'Cobwebs',        sprite: 'obj_cobweb', interact: 'clear', cost: 'small', tags: ['dust', 'clutter'], drops: 'clutter_interior', verb: 'Brush away' },
  papers:        { name: 'Old Papers',     sprite: 'obj_papers', interact: 'clear', cost: 'small', tags: ['papers', 'clutter'], drops: 'clutter_papers', flat: true, verb: 'Gather' },
  broken_chair:  { name: 'Broken Chair',   sprite: 'obj_broken_chair', interact: 'clear', cost: 'medium', tags: ['furniture', 'clutter'], drops: 'clutter_wood', verb: 'Clear' },
  clay_pots:     { name: 'Cracked Pots',   sprite: 'obj_clay_pots', interact: 'clear', cost: 'small', tags: ['clutter'], drops: 'clutter_clay', verb: 'Clear' },
  cloth_pile:    { name: 'Heap of Cloth',  sprite: 'obj_cloth_pile', interact: 'clear', cost: 'small', tags: ['cloth', 'clutter'], drops: 'clutter_cloth', verb: 'Fold' },
  basket:        { name: 'Old Baskets',    sprite: 'obj_basket', interact: 'clear', cost: 'small', tags: ['clutter'], drops: 'clutter_interior', verb: 'Stack' },
  crates:        { name: 'Wooden Crates',  sprite: 'obj_crates', interact: 'clear', cost: 'medium', taps: 2, tags: ['furniture', 'clutter'], drops: 'clutter_wood', verb: 'Unpack' },
  rug_roll:      { name: 'Rolled Rug',     sprite: 'obj_rug_roll', interact: 'clear', cost: 'small', tags: ['cloth', 'clutter'], drops: 'clutter_cloth', flat: true, verb: 'Move' },
  lamp_broken:   { name: 'Broken Lantern', sprite: 'obj_lamp_broken', interact: 'clear', cost: 'tiny', tags: ['clutter'], drops: 'clutter_interior', flat: true, verb: 'Pick up' },
  books_stack:   { name: 'Stack of Books', sprite: 'obj_books_stack', interact: 'clear', cost: 'small', tags: ['papers', 'clutter'], drops: 'clutter_papers', verb: 'Shelve' },
  fallen_shelf:  { name: 'Fallen Shelf',   sprite: 'obj_fallen_shelf', size: [2, 1], interact: 'clear', cost: 'large', taps: 2, tags: ['furniture', 'clutter'], drops: 'clutter_wood', verb: 'Lift' },
  charpai:       { name: 'Broken Charpai', sprite: 'obj_charpai', size: [2, 1], interact: 'clear', cost: 'large', tags: ['furniture', 'clutter'], drops: 'clutter_rope', verb: 'Clear' },
  trunk_big:     { name: 'Tin Trunk',      sprite: 'obj_trunk_big', size: [2, 1], interact: 'clear', cost: 'medium', tags: ['furniture', 'clutter'], drops: 'clutter_trunk', verb: 'Search' },
  almirah:       { name: 'Dusty Almirah',  sprite: 'obj_almirah', size: [2, 1], interact: 'clear', cost: 'large', taps: 2, tags: ['furniture', 'clutter'], drops: 'clutter_trunk', verb: 'Search' },

  // ---------- outdoor clutter ----------
  weeds:         { name: 'Weeds',          sprite: 'obj_weeds', interact: 'clear', cost: 'tiny', tags: ['plant', 'clutter'], drops: 'clutter_garden', verb: 'Pull' },
  bush:          { name: 'Overgrown Bush', sprite: 'obj_bush', interact: 'clear', cost: 'small', tags: ['plant', 'clutter'], drops: 'clutter_garden', verb: 'Trim' },
  branch:        { name: 'Fallen Branch',  sprite: 'obj_branch', interact: 'clear', cost: 'small', tags: ['plant', 'wood', 'clutter'], drops: 'clutter_wood', flat: true, verb: 'Drag away' },
  log:           { name: 'Mossy Log',      sprite: 'obj_log', size: [2, 1], interact: 'clear', cost: 'large', taps: 2, tags: ['wood', 'clutter'], drops: 'clutter_wood', verb: 'Chop' },
  leaves:        { name: 'Wet Leaves',     sprite: 'obj_leaves', interact: 'clear', cost: 'tiny', tags: ['plant', 'clutter'], drops: 'clutter_garden', flat: true, verb: 'Rake' },
  vines:         { name: 'Creepers',       sprite: 'obj_vines', interact: 'clear', cost: 'small', tags: ['plant', 'clutter'], drops: 'clutter_rope', verb: 'Cut' },
  rocks:         { name: 'Rubble',         sprite: 'obj_rocks', interact: 'clear', cost: 'medium', tags: ['stone', 'clutter'], drops: 'clutter_stone', verb: 'Clear' },
  puddle:        { name: 'Muddy Puddle',   sprite: 'obj_puddle', interact: 'clear', cost: 'tiny', tags: ['water', 'clutter'], drops: 'clutter_clay', flat: true, verb: 'Drain' },
  bamboo_clump:  { name: 'Bamboo Clump',   sprite: 'obj_bamboo_clump', interact: 'clear', cost: 'medium', tags: ['plant', 'clutter'], drops: 'clutter_bamboo', verb: 'Cut' },
  banana_plant:  { name: 'Banana Plant',   sprite: 'obj_banana_plant', interact: 'clear', cost: 'small', tags: ['plant', 'clutter'], drops: 'clutter_garden', verb: 'Trim' },
  broken_cart:   { name: 'Broken Cart',    sprite: 'obj_broken_cart', size: [2, 1], interact: 'clear', cost: 'large', taps: 2, tags: ['wood', 'clutter'], drops: 'clutter_wood', verb: 'Dismantle' },
  hay:           { name: 'Haystack',       sprite: 'obj_hay', interact: 'clear', cost: 'small', tags: ['plant', 'clutter'], drops: 'clutter_garden', verb: 'Move' },

  // ---------- treasure ----------
  chest_wood:    { name: 'Wooden Chest',   sprite: 'obj_chest_wood', openSprite: 'obj_chest_wood_open', interact: 'chest', cost: 'tiny', drops: 'chest_wood', verb: 'Open' },
  chest_brass:   { name: 'Brass Chest',    sprite: 'obj_chest_brass', openSprite: 'obj_chest_brass_open', interact: 'chest', cost: 'tiny', drops: 'chest_brass', requires: { item: 'brass_key', consume: true }, verb: 'Unlock' },
  chest_ornate:  { name: 'Ornate Chest',   sprite: 'obj_chest_ornate', openSprite: 'obj_chest_ornate_open', interact: 'chest', cost: 'small', drops: 'chest_ornate', verb: 'Open' },
  dig_spot:      { name: 'Something Glints…', sprite: 'obj_dig_spot', interact: 'dig', cost: 'small', drops: 'treasure_spot', flat: true, blocks: false, verb: 'Dig' },
  page:          { name: 'Chronicle Page', sprite: 'obj_page', interact: 'pickup', cost: 0, gives: { chronicle_page: 1 }, flat: true, blocks: false, verb: 'Pick up' },

  // ---------- doors (sprite chosen automatically) ----------
  door:          { name: 'Door', sprite: 'door_closed', interact: 'door', cost: 'tiny', verb: 'Open' },

  // ---------- characters ----------
  npc_karim:     { name: 'Karim Chacha', sprite: 'chr_karim', interact: 'talk', npc: 'karim', verb: 'Talk' },
  npc_pishima:   { name: 'Pishima',      sprite: 'chr_pishima', interact: 'talk', npc: 'pishima', verb: 'Talk' },

  // ---------- story stations ----------
  loom:          { name: 'The Old Loom',   sprite: 'obj_loom', size: [2, 2], interact: 'station', verb: 'Tidy' },
  desk:          { name: "Dadu's Desk",    sprite: 'obj_desk', doneSprite: 'obj_desk_book', size: [2, 1], interact: 'station', verb: 'Use' },

  // ---------- scenery (not interactive) ----------
  tree_mango:    { name: 'Mango Tree',   sprite: 'tree_mango', interact: 'none' },
  tree_banyan:   { name: 'Banyan Tree',  sprite: 'tree_banyan', interact: 'none' },
  tree_coconut:  { name: 'Coconut Palm', sprite: 'tree_coconut', interact: 'none' },
  tree_flame:    { name: 'Krishnachura', sprite: 'tree_flame', interact: 'none' },
  hedge:         { name: 'Hedge',  sprite: 'bound_hedge', interact: 'none' },
  jungle:        { name: 'Thicket', sprite: 'bound_jungle', interact: 'none' },
  fence:         { name: 'Bamboo Fence', sprite: 'bound_fence', interact: 'none' },
  pond:          { name: 'Pukur (Pond)', sprite: 'deco_pond', size: [3, 2], interact: 'none', flat: true },

  // ---------- home base ----------
  boat:          { name: 'Karim\'s Boat', sprite: 'obj_boat', size: [3, 1], interact: 'boat', blocks: true, verb: 'Set sail' },
  building:      { name: 'Building', sprite: 'bld_kitchen', size: [3, 2], interact: 'building', verb: 'Visit' },
  decor:         { name: 'Decoration', sprite: 'deco_pot', interact: 'none' }, // placed decorations (sprite/size per item)
};

export function objectDef(type) {
  const d = OBJECTS[type];
  if (!d) console.warn('Unknown object type', type);
  return d ?? { name: type, sprite: type, interact: 'none' };
}
