// =============================================================
// tools/kenney-sprites.js — which Kenney 3D models become which
// game sprites (rendered by tools/render-3d.html).
//
// Each entry: sprite key -> render spec (see tools/render3d.js).
// Positions/sizes are in map cells (1 = 64 px) after PACK_SCALE.
// x = right, y = up, z = towards the camera (south).
// Rendered PNGs go to assets/kenney/<key>.png and are listed in
// src/assets/manifest-kenney.js.
//
// Models are in tools/models/<pack>/. Kenney assets are CC0
// (free for any use) — https://kenney.nl
// =============================================================

const M = (pack, name) => `models/${pack}/${name}.glb`;
const part = (pack, name, o = {}) => ({ model: M(pack, name), ...o });
const one = (pack, name, o = {}) => { const { part: po = {}, ...rest } = o; return { parts: [part(pack, name, po)], ...rest }; };

// pieces reused in several sprites
const TABLE = part('furniture', 'tableCloth');
const PAYESH = part('food', 'bowl-cereal', { pos: [-0.45, 0.65, 0], scale: 1.6 });
const PITHA = [part('food', 'plate', { pos: [0.1, 0.65, 0.05], scale: 0.8 }), part('food', 'dim-sum', { pos: [0.05, 0.68, 0.05], scale: 2.6 }), part('food', 'dim-sum', { pos: [0.17, 0.68, 0.08], scale: 2.6 })];
const ALU = [part('food', 'plate', { pos: [0.52, 0.65, 0], scale: 0.8 }), part('food', 'beet', { pos: [0.47, 0.69, 0], rotZ: 80, scale: 3 }), part('food', 'beet', { pos: [0.57, 0.69, 0.04], rotZ: 75, rot: 50, scale: 3 }), part('food', 'beet', { pos: [0.52, 0.69, -0.05], rotZ: 85, rot: 100, scale: 3 })];
const FLOOR = part('fantasy', 'planks', { scale: [2.6, 2, 1.05] });
const POLES = part('fantasy', 'poles', { rot: 90, pos: [0, 0.1, -0.75], scale: [1, 1.3, 2.2] });
const BANNERS = [part('fantasy', 'banner-red', { rot: 90, pos: [-0.55, 0.45, -0.73] }), part('fantasy', 'banner-green', { rot: 90, pos: [0.55, 0.45, -0.73] })];
const LAMPS = [part('fantasy', 'lantern', { pos: [-1.35, 0.1, 0.75], scale: 0.7 }), part('fantasy', 'lantern', { pos: [1.35, 0.1, 0.75], scale: 0.7 })];
const POTS = [part('nature', 'pot_large', { pos: [-0.6, 0.12, 0.5], scale: 0.8 }), part('nature', 'pot_large', { pos: [0.6, 0.12, 0.5], scale: 0.8 })];
const SHEAVES = [part('nature', 'crops_wheatStageB', { pos: [-0.6, 0.2, 0.5], scale: 0.6 }), part('nature', 'crops_wheatStageB', { pos: [0.6, 0.2, 0.5], scale: 0.6 }), part('nature', 'flower_redA', { pos: [-0.15, 0.12, 0.65] }), part('nature', 'flower_yellowA', { pos: [0.15, 0.12, 0.65] })];

export const KENNEY_SPRITES = {
  // ---------------- characters & animals ----------------
  kn_hari:      one('chars', 'character-worker', { height: 84, part: { anim: 'idle' } }),
  kn_villager:  one('chars', 'character-female-b', { height: 78, part: { anim: 'idle' } }),
  kn_hen:       one('pets', 'animal-chick', { height: 50, part: { tint: '#e8b07a' } }),
  kn_chick:     one('pets', 'animal-chick', { height: 28 }),
  kn_jackal:    one('pets', 'animal-fox', { height: 50, turn: -30 }),
  kn_monkey:    one('pets', 'animal-monkey', { height: 46, turn: 20 }),
  kn_cow:       one('pets', 'animal-cow', { height: 60, turn: -35 }),

  // ---------------- fences, gates, bridges ----------------
  kn_fence_broken: one('fantasy', 'fence-broken', { width: 66, turn: 90 }),
  kn_fence:        one('fantasy', 'fence', { width: 66, turn: 90 }),
  kn_gate:         one('fantasy', 'fence-gate', { width: 66, turn: 90 }),
  kn_gate_v:       one('fantasy', 'fence-gate', { unitPx: 64, turn: 10 }),
  // plank footbridge (sanko) over water: deck + two log rails
  kn_bridge:       { unitPx: 64, parts: [part('fantasy', 'planks', { scale: [0.65, 1.5, 0.85] }), part('nature', 'log', { pos: [-0.33, 0.07, 0], scale: [0.6, 0.7, 1.15] }), part('nature', 'log', { pos: [0.33, 0.07, 0], scale: [0.6, 0.7, 1.15] })] },
  kn_bridge_v:     { unitPx: 64, turn: 90, parts: [part('fantasy', 'planks', { scale: [0.65, 1.5, 0.85] }), part('nature', 'log', { pos: [-0.33, 0.07, 0], scale: [0.6, 0.7, 1.15] }), part('nature', 'log', { pos: [0.33, 0.07, 0], scale: [0.6, 0.7, 1.15] })] },
  kn_bridge_broken:   { unitPx: 64, parts: [part('fantasy', 'planks', { scale: [0.65, 1.5, 0.35], pos: [0, 0, -0.25] }), part('nature', 'log', { pos: [-0.33, 0.07, 0], scale: [0.6, 0.7, 1.15] }), part('nature', 'log', { pos: [0.15, 0.05, 0.1], rot: 50, scale: [0.6, 0.7, 0.7] })] },
  kn_bridge_broken_v: { unitPx: 64, turn: 90, parts: [part('fantasy', 'planks', { scale: [0.65, 1.5, 0.35], pos: [0, 0, -0.25] }), part('nature', 'log', { pos: [-0.33, 0.07, 0], scale: [0.6, 0.7, 1.15] }), part('nature', 'log', { pos: [0.15, 0.05, 0.1], rot: 50, scale: [0.6, 0.7, 0.7] })] },
  kn_fallen_tree:  { width: 80, parts: [part('nature', 'log_large', { rot: 10 }), part('nature', 'plant_bush', { pos: [0.4, 0, 0.15] })] },
  kn_arch:         { width: 72, parts: [part('fantasy', 'poles', { rot: 90 }), part('fantasy', 'banner-red', { rot: 90, pos: [0, 0, 0.02], scale: 0.8 })] },

  // ---------------- fields ----------------
  kn_sheaf:        one('nature', 'crops_wheatStageB', { width: 58 }),
  kn_paddy:        one('nature', 'crops_wheatStageA', { width: 56 }),
  kn_pumpkin_patch:{ width: 56, parts: [part('nature', 'grass_leafs', { scale: 1.6 }), part('food', 'pumpkin-basic', { pos: [-0.08, 0, 0.05], scale: 2.6 }), part('food', 'pumpkin-basic', { pos: [0.16, 0, -0.05], scale: 2, rot: 40 })] },
  kn_palm:         one('nature', 'tree_palmDetailedTall', { height: 190 }),
  kn_palm_bend:    one('nature', 'tree_palmBend', { height: 170 }),
  kn_tree_round:   one('fantasy', 'tree-high-round', { height: 170 }),
  kn_tree_oak:     one('nature', 'tree_oak', { height: 150 }),
  kn_bamboo_wall:  { width: 66, parts: [part('nature', 'crops_bambooStageB', { pos: [-0.2, 0, 0], scale: 1.3 }), part('nature', 'crops_bambooStageB', { pos: [0.22, 0, 0.12], rot: 60, scale: 1.3 })] },
  kn_cane_wall:    { width: 66, parts: [part('nature', 'crops_cornStageD', { pos: [-0.2, 0, 0] }), part('nature', 'crops_cornStageD', { pos: [0.2, 0, 0.1], rot: 50 })] },
  kn_sweetpotato_sack: { width: 50, parts: [part('food', 'bag', { scale: [6, 3.6, 6] }), part('food', 'beet', { pos: [0.18, 0, 0.18], rotZ: 85, scale: 4 }), part('food', 'beet', { pos: [-0.16, 0, 0.2], rotZ: 80, rot: 40, scale: 4 })] },
  kn_veg_crate:    { width: 52, parts: [part('survival', 'box-open'), part('food', 'pumpkin-basic', { pos: [-0.05, 0.42, 0], scale: 2 }), part('food', 'cabbage', { pos: [0.12, 0.42, 0.06], scale: 1.6 }), part('food', 'carrot', { pos: [-0.14, 0.45, 0.08], rotZ: 60, scale: 1.3 })] },
  kn_tool_box:     { width: 52, parts: [part('survival', 'box-large-open', { rot: 90 }), part('survival', 'tool-hammer', { pos: [0.05, 0.62, 0], rotZ: 75, scale: 1.4 }), part('survival', 'tool-hammer', { pos: [-0.12, 0.62, 0.05], rotZ: 65, rot: 70, scale: 1.4 })] },
  kn_rice_pot:     { height: 50, parts: [part('nature', 'pot_large', { scale: 0.8 }), part('nature', 'crops_wheatStageB', { pos: [0, 0.12, 0], scale: 0.55 })] },
  kn_banana_crate: { width: 52, parts: [part('survival', 'box-open'), part('food', 'banana', { pos: [-0.06, 0.42, 0], scale: 1.8, rot: 20 }), part('food', 'banana', { pos: [0.08, 0.44, 0.04], scale: 1.8, rot: -30 })] },
  kn_cane_clump:   { width: 54, parts: [part('nature', 'crops_bambooStageA', { pos: [-0.12, 0, 0], scale: 1.4 }), part('nature', 'crops_bambooStageA', { pos: [0.12, 0, 0.08], scale: 1.2, rot: 70 })] },
  kn_lantern_chest:{ width: 48, parts: [part('survival', 'chest'), part('fantasy', 'banner-red', { rot: 90, pos: [0, 0, 0.3], scale: [0.6, 0.35, 0.6] })] },

  // ---------------- clutter ----------------
  kn_grass:     one('nature', 'grass_large', { width: 54 }),
  kn_bush:      one('nature', 'plant_bushLarge', { width: 56 }),
  kn_rock:      one('nature', 'rock_smallC', { width: 50 }),
  kn_stone:     one('survival', 'rock-a', { width: 56 }),
  kn_stump:     one('nature', 'stump_round', { width: 46 }),
  kn_log:       one('nature', 'log', { width: 62, part: { rot: 70 } }),
  kn_mushrooms: one('nature', 'mushroom_tanGroup', { width: 44 }),
  kn_planks:    one('survival', 'resource-planks', { width: 56, part: { rot: 60 } }),
  kn_cart:      one('fantasy', 'cart', { width: 120, turn: 70 }),
  kn_old_box:   one('survival', 'box', { width: 44, turn: 20 }),
  kn_rubbish:   { width: 56, parts: [part('food', 'soda-can-crushed', { scale: 1.6 }), part('food', 'plate-broken', { pos: [0.18, 0, 0.12], scale: 0.7 }), part('food', 'bottle-oil', { pos: [-0.2, 0.04, 0], rotZ: 85, scale: 1.2 }), part('survival', 'resource-planks', { pos: [0, 0, -0.2], scale: 0.7, rot: 70 })] },
  kn_fert_sack: one('food', 'bag', { width: 40, part: { tint: '#c9b48a', scale: [6, 3.6, 6] } }),
  kn_bale:      { width: 56, parts: [part('survival', 'bedroll-packed', { color: '#e9c46a', rot: 20, scale: 1.6 }), part('survival', 'bedroll-packed', { color: '#d9b45a', rot: 10, scale: 1.4, pos: [0.05, 0.17, 0.02] })] },
  kn_pit:       one('survival', 'floor-hole', { width: 60 }),
  kn_signpost_broken: { width: 52, parts: [part('survival', 'resource-wood', { rot: 30 }), part('survival', 'resource-wood', { pos: [0.1, 0.06, 0.1], rot: -20 })] },
  kn_signpost:  one('survival', 'signpost', { height: 74, turn: 15 }),
  kn_barrel:    one('survival', 'barrel-open', { height: 52 }),
  kn_barrel_full: { height: 62, parts: [part('survival', 'barrel-open'), part('food', 'pumpkin-basic', { pos: [0, 0.62, 0], scale: 2 }), part('food', 'carrot', { pos: [0.12, 0.6, 0.08], rotZ: 50, scale: 1.4 }), part('food', 'cabbage', { pos: [-0.12, 0.6, 0.06], scale: 1.5 })] },
  kn_pumpkin_plot:  one('nature', 'crops_dirtSingle', { width: 54, part: { scale: 1.3 } }),
  kn_pumpkin_giant: { width: 64, parts: [part('nature', 'crops_dirtSingle', { scale: 1.3 }), part('food', 'pumpkin-basic', { scale: 5.5, pos: [0, 0.08, 0] })] },
  kn_pumpkin_overgrown: { width: 124, parts: [part('nature', 'plant_bushLarge', { scale: 2.6, pos: [-0.3, 0, -0.2] }), part('nature', 'plant_bushLarge', { scale: 2.2, pos: [0.45, 0, -0.1] }), part('food', 'pumpkin-basic', { scale: 5, pos: [0.35, 0, 0.3] }), part('food', 'pumpkin-basic', { scale: 3.5, pos: [-0.55, 0, 0.35], rot: 50 })] },

  // ---------------- buildings & stations ----------------
  kn_kitchen_ruin: { width: 124, parts: [part('fantasy', 'planks', { scale: [1.6, 1, 1.2] }), part('fantasy', 'wall-wood-broken', { rot: 90, pos: [0, 0, -0.55], scale: [1.6, 1, 1] }), part('survival', 'resource-planks', { pos: [0.7, 0.07, 0.3] }), part('survival', 'resource-wood', { pos: [-0.6, 0.07, 0.3], rot: 40 })] },
  kn_kitchen:      { width: 124, parts: [part('fantasy', 'stall-red', { scale: 1.3, pos: [-0.25, 0, 0] }), part('survival', 'campfire-stand', { pos: [0.75, 0, 0.35] }), part('food', 'pot-stew', { pos: [0.75, 0.36, 0.35], scale: 1.4 })] },
  kn_muri_stall:   { width: 116, parts: [part('fantasy', 'stall-green', { scale: 1.3 }), part('food', 'bowl-cereal', { pos: [-0.2, 0.62, 0.45], scale: 1.4 }), part('food', 'bowl-cereal', { pos: [0.2, 0.62, 0.45], scale: 1.4 })] },
  kn_cane_press:   { width: 70, parts: [part('survival', 'workbench-grind'), part('nature', 'crops_bambooStageA', { pos: [0.5, 0, 0.1], scale: 1.2 })] },
  kn_table_0: { width: 124, parts: [TABLE] },
  kn_table_1: { width: 124, parts: [TABLE, PAYESH] },
  kn_table_2: { width: 124, parts: [TABLE, PAYESH, ...PITHA] },
  kn_table_3: { width: 124, parts: [TABLE, PAYESH, ...PITHA, ...ALU] },
  kn_nest_0: { width: 56, parts: [part('nature', 'crops_dirtSingle', { scale: 1.4 }), part('nature', 'grass_leafs', { pos: [0.18, 0, 0.1] })] },
  kn_nest_1: { width: 62, parts: [part('nature', 'crops_dirtSingle', { scale: 1.4 }),
    part('survival', 'bedroll-packed', { color: '#e9c46a', pos: [0, 0, -0.2] }), part('survival', 'bedroll-packed', { color: '#d9b45a', rot: 90, pos: [-0.25, 0, 0] }),
    part('survival', 'bedroll-packed', { color: '#d9b45a', rot: 90, pos: [0.25, 0, 0] }), part('survival', 'bedroll-packed', { color: '#e9c46a', pos: [0, 0, 0.2] })] },
  kn_hen_coop: { width: 68, parts: [part('survival', 'box-large-open', { rot: 90, scale: 1.3 }), part('pets', 'animal-chick', { pos: [0, 0.4, 0], scale: 1.2, tint: '#e8b07a' })] },

  // home festival stage: 7 looks for the 6 restore steps
  kn_stage_0: { width: 190, parts: [part('survival', 'resource-planks', { scale: 1.6, rot: 80, pos: [-0.4, 0, 0] }), part('survival', 'resource-planks', { scale: 1.4, rot: 100, pos: [0.4, 0, 0.2] }), part('survival', 'resource-wood', { pos: [1.2, 0, 0.4], scale: 1.5 })] },
  kn_stage_1: { width: 190, parts: [FLOOR] },
  kn_stage_2: { width: 190, parts: [FLOOR, POLES] },
  kn_stage_3: { width: 190, parts: [FLOOR, POLES, ...BANNERS] },
  kn_stage_4: { width: 190, parts: [FLOOR, POLES, ...BANNERS, ...LAMPS] },
  kn_stage_5: { width: 190, parts: [FLOOR, POLES, ...BANNERS, ...LAMPS, ...POTS] },
  kn_stage_6: { width: 190, parts: [FLOOR, POLES, ...BANNERS, ...LAMPS, ...POTS, ...SHEAVES] },

  // ---------------- item icons (64x64) ----------------
  item_new_paddy:  one('nature', 'crops_wheatStageB', { icon: true }),
  item_tools:      { icon: true, parts: [part('survival', 'tool-hammer', { rotZ: 30 }), part('survival', 'tool-shovel', { rotZ: -30, pos: [0.05, 0, -0.02] })] },
  item_coconut:    { icon: true, parts: [part('food', 'coconut'), part('food', 'coconut-half', { pos: [0.08, 0, 0.06] })] },
  item_sweet_potato: { icon: true, parts: [part('food', 'beet', { rotZ: 75 }), part('food', 'beet', { rotZ: 80, rot: 60, pos: [0.04, 0, 0.04] })] },
  item_payesh:     one('food', 'bowl-cereal', { icon: true }),
  item_pitha:      { icon: true, parts: [part('food', 'plate'), part('food', 'dim-sum', { pos: [-0.04, 0.02, 0], scale: 2.4 }), part('food', 'dim-sum', { pos: [0.06, 0.02, 0.03], scale: 2.4 })] },
  item_roast_alu:  { icon: true, parts: [part('food', 'plate'), part('food', 'beet', { pos: [-0.03, 0.03, 0], rotZ: 80, scale: 2.5 }), part('food', 'beet', { pos: [0.05, 0.03, 0.03], rotZ: 75, rot: 50, scale: 2.5 })] },
  item_produce:    { icon: true, parts: [part('food', 'pumpkin-basic'), part('food', 'carrot', { pos: [0.1, 0, 0.06], rotZ: 70 }), part('food', 'cabbage', { pos: [-0.09, 0, 0.05], scale: 0.8 })] },
  item_fertilizer: one('food', 'bag', { icon: true, part: { tint: '#c9b48a' } }),
  item_straw:      one('survival', 'bedroll-packed', { icon: true, part: { color: '#e9c46a', rot: 30 } }),
  item_banana:     one('food', 'banana', { icon: true, turn: 60 }),
  item_harvest_lantern: one('fantasy', 'lantern', { icon: true }),
  item_sugarcane:  one('nature', 'crops_bambooStageA', { icon: true }),
  item_cane_juice: one('food', 'soda-glass', { icon: true, part: { tint: '#d9f2a0' } }),
  item_chick:      one('pets', 'animal-chick', { icon: true }),
  item_rice_pot:   one('nature', 'pot_large', { icon: true }),
};
