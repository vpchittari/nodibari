// =============================================================
// Nabanna festival — everything this event adds to the game:
// objects, items, biomes, decorations and the home festival stage.
// Sprites starting with kn_ are rendered from Kenney 3D models
// (tools/kenney-sprites.js -> assets/kenney/).
// =============================================================

// ---------- items ----------
export const ITEMS = {
  hen_feather:     { name: 'Hen Feather', category: 'special', icon: 'item_hen_feather', desc: 'A clue! The mother hen passed this way.' },
  new_paddy:       { name: 'New Paddy', category: 'special', icon: 'item_new_paddy', desc: 'Freshly cut rice — the heart of Nabanna.' },
  tools:           { name: 'Building Tools', category: 'special', icon: 'item_tools', desc: 'For fixing fences.' },
  coconut:         { name: 'Coconut', category: 'special', icon: 'item_coconut', desc: 'For pitha.' },
  sweet_potato:    { name: 'Mishti Alu', category: 'special', icon: 'item_sweet_potato', desc: 'Sweet potatoes, pink-skinned.' },
  payesh:          { name: 'Payesh', category: 'special', icon: 'item_payesh', desc: 'New-rice pudding for the feast.' },
  pitha:           { name: 'Pitha', category: 'special', icon: 'item_pitha', desc: 'Rice cakes with coconut and gur.' },
  roast_alu:       { name: 'Roasted Mishti Alu', category: 'special', icon: 'item_roast_alu', desc: 'Roasted sweet potatoes.' },
  harvest_produce: { name: 'Harvest Produce', category: 'special', icon: 'item_produce', desc: 'Fruits of the autumn harvest.' },
  fertilizer:      { name: 'Fertilizer', category: 'special', icon: 'item_fertilizer', desc: 'Grows giant pumpkins.' },
  straw:           { name: 'Straw Bundle', category: 'special', icon: 'item_straw', desc: 'Soft straw for a nest.' },
  banana:          { name: 'Banana', category: 'special', icon: 'item_banana', desc: 'Monkeys love these.' },
  harvest_lantern: { name: 'Harvest Lantern', category: 'special', icon: 'item_harvest_lantern', desc: 'Decorates the Nabanna stage at home.' },
  sugarcane:       { name: 'Sugarcane', category: 'special', icon: 'item_sugarcane', desc: 'Press it for juice.' },
  cane_juice:      { name: 'Cane Juice', category: 'food', icon: 'item_cane_juice', energy: 30, sell: 5, desc: 'Fresh sugarcane juice.' },
};

// ---------- objects ----------
const plant = { interact: 'clear', drops: 'nb_clutter' };
export const OBJECTS = {
  // story & characters
  nb_hari:   { name: 'Hari Kaka', sprite: 'kn_hari', interact: 'talk', npc: 'hari', verb: 'Talk' },
  nb_hen:    { name: 'Mother Hen', sprite: 'kn_hen', interact: 'talk', npc: 'hen', verb: 'Talk', animal: true },
  nb_feather:{ name: 'Hen Feather', sprite: 'obj_feather', interact: 'clear', cost: 3, gives: { hen_feather: 1 }, tags: ['feather'], flat: true, blocks: false, verb: 'Examine' },

  // fields
  nb_fence:  { name: 'Broken Fence', sprite: 'kn_fence_broken', repairedSprite: 'kn_fence', interact: 'repair', cost: 4, needs: { tools: 1 }, tags: ['fence'], verb: 'Fix' },
  nb_sheaf:  { name: 'Rice Sheaf', sprite: 'kn_sheaf', interact: 'harvest', cost: 5, uses: 2, gives: { new_paddy: 2 }, tags: ['sheaf'], verb: 'Gather' },
  nb_tool_box: { name: 'Tool Box', sprite: 'kn_tool_box', interact: 'clear', cost: 4, gives: { tools: 2 }, tags: ['box'], verb: 'Search' },
  nb_jackal: { name: 'Jackal', sprite: 'kn_jackal', interact: 'clear', cost: 7, tags: ['jackal'], verb: 'Shoo', animal: true },
  nb_palm:   { name: 'Coconut Palm', sprite: 'kn_palm', interact: 'harvest', cost: 4, uses: 3, gives: { coconut: 2 }, keepWhenDone: true, tags: ['palm'], verb: 'Pick coconuts' },
  nb_sweetpotato: { name: 'Sack of Mishti Alu', sprite: 'kn_sweetpotato_sack', interact: 'harvest', cost: 4, uses: 3, gives: { sweet_potato: 1 }, tags: ['sack'], verb: 'Take' },
  nb_veg_crate:   { name: 'Crate of Vegetables', sprite: 'kn_veg_crate', interact: 'clear', cost: 5, gives: { harvest_produce: 2 }, tags: ['crate'], verb: 'Unpack' },
  nb_pumpkin_patch: { name: 'Pumpkin Patch', sprite: 'kn_pumpkin_patch', interact: 'harvest', cost: 4, uses: 2, gives: { harvest_produce: 1 }, tags: ['pumpkin'], verb: 'Pick' },
  nb_barrel: { name: 'Harvest Barrel', sprite: 'kn_barrel', interact: 'project', tags: ['barrel'], desc: 'Fill it with produce for the festival.',
    stages: [{ label: 'Fill with produce', needs: { harvest_produce: 3 }, sprite: 'kn_barrel_full', button: 'Fill' }] },
  nb_kitchen:{ name: 'Village Kitchen', craftName: 'Village Kitchen', sprite: 'kn_kitchen_ruin', repairedSprite: 'kn_kitchen', size: [2, 1], interact: 'repair', cost: 15, afterRepair: 'craft', verb: 'Repair',
    repairMessage: 'The kitchen is ready — tap it to cook!',
    recipes: [
      { id: 'payesh', gives: { payesh: 1 }, needs: { new_paddy: 6, milk: 1 }, seconds: 60 },
      { id: 'pitha', gives: { pitha: 1 }, needs: { coconut: 4, gur: 1 }, seconds: 60 },
      { id: 'roast_alu', gives: { roast_alu: 1 }, needs: { sweet_potato: 3 }, seconds: 45 },
    ] },
  nb_table:  { name: 'Nabanna Feast Table', sprite: 'kn_table_0', size: [2, 1], interact: 'project', tags: ['table'], desc: 'Set the table for the festival in three steps.',
    stages: [
      { label: 'Set out the payesh', needs: { payesh: 1 }, sprite: 'kn_table_1' },
      { label: 'Add the pitha', needs: { pitha: 2 }, sprite: 'kn_table_2' },
      { label: 'Add roasted mishti alu', needs: { roast_alu: 3 }, sprite: 'kn_table_3' },
    ] },
  nb_muri_stall: { name: 'Muri Stall', sprite: 'kn_muri_stall', size: [2, 1], interact: 'craft',
    recipes: [{ id: 'muri', gives: { muri: 1 }, needs: { new_paddy: 2 }, seconds: 30 }] },
  nb_exit_maze:  { name: 'Path to the Sugarcane Maze', sprite: 'kn_bridge_broken', repairedSprite: 'kn_bridge', interact: 'repair', cost: 15, afterRepair: 'travel', verb: 'Fix bridge', repairMessage: 'Tap the bridge to cross to the maze.' },
  nb_exit_fields:{ name: 'Back to the Fields', sprite: 'kn_arch', interact: 'travel', verb: 'Go' },
  nb_lantern_chest: { name: 'Lantern Box', sprite: 'kn_lantern_chest', openSprite: 'kn_lantern_chest', interact: 'chest', cost: 2, gives: { harvest_lantern: 7 }, verb: 'Open' },

  // maze
  nb_rice_pot: { name: 'Pot of New Rice', sprite: 'kn_rice_pot', interact: 'carry', target: 'gate_area', tags: ['pot'], verb: 'Pick up' },
  nb_chick:    { name: 'Lost Chick', sprite: 'kn_chick', interact: 'carry', target: 'nest_area', tags: ['chick'], verb: 'Pick up', animal: true,
    lock: { mission: 'n10', text: 'Find their mother first' } },
  nb_dropzone: { name: 'Put it here', sprite: 'fx_dropzone', size: [2, 2], interact: 'dropzone', flat: true, blocks: false, stretch: true, verb: 'Put down' },
  nb_signpost: { name: 'Fallen Signpost', sprite: 'kn_signpost_broken', repairedSprite: 'kn_signpost', interact: 'repair', cost: 10, tags: ['signpost'], verb: 'Set up' },
  nb_pit:      { name: 'Muddy Pit', sprite: 'kn_pit', repairedSprite: null, interact: 'repair', cost: 15, tags: ['pit'], flat: true, verb: 'Fill' },
  nb_rubbish:  { name: 'Rubbish Heap', sprite: 'kn_rubbish', interact: 'clear', cost: 11, tags: ['rubbish'], drops: 'nb_clutter', verb: 'Clear' },
  nb_old_box:  { name: 'Old Box', sprite: 'kn_old_box', interact: 'clear', cost: 4, tags: ['oldbox'], drops: 'nb_box', verb: 'Examine' },
  nb_monkey:   { name: 'Cheeky Monkey', sprite: 'kn_monkey', interact: 'clear', payWith: { banana: 1 }, tags: ['monkey'], verb: 'Give a banana', animal: true },
  nb_banana_crate: { name: 'Banana Crate', sprite: 'kn_banana_crate', interact: 'harvest', cost: 3, uses: 3, gives: { banana: 2 }, tags: ['banana'], verb: 'Take' },
  nb_fert_sack:{ name: 'Fertilizer Sack', sprite: 'kn_fert_sack', interact: 'harvest', cost: 4, uses: 3, gives: { fertilizer: 1 }, tags: ['fertilizer'], verb: 'Scoop' },
  nb_pumpkin_plot: { name: 'Pumpkin Plot', sprite: 'kn_pumpkin_plot', interact: 'project', tags: ['giantpumpkin'], desc: 'Three bags of fertilizer grow a giant pumpkin.',
    stages: [{ label: 'Fertilise', needs: { fertilizer: 3 }, sprite: 'kn_pumpkin_giant', rewards: { xp: 30, coins: 20 }, button: 'Grow!' }] },
  nb_overgrown:{ name: 'Overgrown Pumpkin', sprite: 'kn_pumpkin_overgrown', size: [2, 1], interact: 'clear', cost: 'giant', taps: 2, gives: { harvest_produce: 3 }, tags: ['overgrown'], verb: 'Cut down' },
  nb_bale:     { name: 'Straw Bale', sprite: 'kn_bale', interact: 'harvest', cost: 5, uses: 2, gives: { straw: 2 }, tags: ['bale'], verb: 'Take straw' },
  nb_nest:     { name: "Hen's Nest", sprite: 'kn_nest_0', interact: 'project', tags: ['nest'], desc: 'A cosy nest for the hen and her chicks.',
    stages: [{ label: 'Build the nest', needs: { straw: 8 }, sprite: 'kn_nest_1', button: 'Build' }] },
  nb_chick_count: { name: "Hen's Basket", sprite: 'kn_hen_coop', repairedSprite: 'kn_hen_coop', interact: 'repair', cost: 15, tags: ['count'], verb: 'Count the chicks', repairMessage: 'Five chicks — all safe!' },
  nb_cane_clump: { name: 'Sugarcane', sprite: 'kn_cane_clump', interact: 'clear', cost: 'small', gives: { sugarcane: 1 }, tags: ['plant', 'cane'], verb: 'Cut' },
  nb_cane_press: { name: 'Cane Press', sprite: 'kn_cane_press', interact: 'craft',
    recipes: [{ id: 'cane_juice', gives: { cane_juice: 1 }, needs: { sugarcane: 3 }, seconds: 40 }] },

  // clutter & scenery (Kenney look)
  nb_grass:    { ...plant, name: 'Tall Grass', sprite: 'kn_grass', cost: 'tiny', tags: ['plant', 'clutter'], verb: 'Cut' },
  nb_paddy_clump: { ...plant, name: 'Stray Paddy', sprite: 'kn_paddy', cost: 'tiny', tags: ['plant', 'clutter'], verb: 'Cut' },
  nb_bush:     { ...plant, name: 'Bush', sprite: 'kn_bush', cost: 'small', tags: ['plant', 'clutter'], verb: 'Trim' },
  nb_mushrooms:{ ...plant, name: 'Mushrooms', sprite: 'kn_mushrooms', cost: 'tiny', tags: ['plant', 'clutter'], verb: 'Pick' },
  nb_rock:     { interact: 'clear', name: 'Rock', sprite: 'kn_rock', cost: 'small', tags: ['stone', 'clutter'], drops: 'clutter_stone', verb: 'Clear' },
  nb_stone:    { interact: 'clear', name: 'Boulder', sprite: 'kn_stone', cost: 'medium', tags: ['stone', 'clutter'], drops: 'clutter_stone', verb: 'Break' },
  nb_stump:    { interact: 'clear', name: 'Stump', sprite: 'kn_stump', cost: 'medium', tags: ['wood', 'clutter'], drops: 'clutter_wood', verb: 'Dig out' },
  nb_log:      { interact: 'clear', name: 'Log', sprite: 'kn_log', cost: 'small', tags: ['wood', 'clutter'], drops: 'clutter_wood', verb: 'Move' },
  nb_planks:   { interact: 'clear', name: 'Loose Planks', sprite: 'kn_planks', cost: 'small', tags: ['wood', 'clutter'], drops: 'clutter_wood', verb: 'Stack' },
  nb_cart:     { interact: 'clear', name: 'Broken Cart', sprite: 'kn_cart', size: [2, 1], cost: 'large', taps: 2, tags: ['wood', 'clutter'], drops: 'clutter_wood', verb: 'Dismantle' },
  nb_cow:      { name: 'Village Cow', sprite: 'kn_cow', interact: 'none', animal: true },
  nb_tree_palm:{ name: 'Palm', sprite: 'kn_palm_bend', interact: 'none' },
  nb_tree_round: { name: 'Tree', sprite: 'kn_tree_round', interact: 'none' },
  nb_tree_oak: { name: 'Mango Tree', sprite: 'kn_tree_oak', interact: 'none' },
  nb_bamboo:   { name: 'Bamboo', sprite: 'kn_bamboo_wall', interact: 'none' },
  nb_cane:     { name: 'Sugarcane', sprite: 'kn_cane_wall', interact: 'none' },
};

// ---------- loot ----------
export const LOOT = {
  nb_clutter: [{ item: 'energy', chance: 0.06, qty: [3, 6] }, { item: 'harvest_lantern', chance: 0.04 }],
  nb_box: { rolls: 2, entries: [{ item: 'coins', w: 4, qty: [8, 20] }, { item: 'banana', w: 2, qty: [1, 2] }, { item: 'fertilizer', w: 2 }, { item: 'harvest_lantern', w: 2, qty: [1, 2] }] },
};

// ---------- biomes (what fills the generated areas) ----------
const kenneyMist = 0x8f9a8a;
export const BIOMES = {
  nb_village: {
    id: 'nb_village', outdoor: true,
    floor: { base: 'grass', patches: [{ tile: 'dirt', count: 3, radius: 2 }] },
    clutter: [{ type: 'nb_grass', w: 5 }, { type: 'nb_bush', w: 3 }, { type: 'nb_rock', w: 2 }, { type: 'nb_stump', w: 2 }, { type: 'nb_log', w: 2 }, { type: 'nb_mushrooms', w: 2 }, { type: 'nb_planks', w: 2 }],
    edgeScenery: [{ type: 'nb_tree_palm', w: 2 }, { type: 'nb_tree_round', w: 1 }],
    edgeCount: [1, 2], chests: [0, 0], digSpots: [0, 0], density: 0.4, boundary: 'nb_bamboo', mist: kenneyMist,
  },
  nb_paddy: {
    id: 'nb_paddy', outdoor: true,
    floor: { base: 'grass', patches: [{ tile: 'dirt', count: 4, radius: 2 }] },
    clutter: [{ type: 'nb_paddy_clump', w: 6 }, { type: 'nb_grass', w: 4 }, { type: 'nb_rock', w: 2 }, { type: 'nb_log', w: 1 }, { type: 'nb_bush', w: 2 }],
    edgeScenery: [{ type: 'nb_tree_palm', w: 1 }],
    edgeCount: [0, 1], chests: [0, 0], digSpots: [0, 0], density: 0.4, boundary: 'nb_bamboo', mist: kenneyMist,
  },
  nb_orchard: {
    id: 'nb_orchard', outdoor: true,
    floor: { base: 'grass', patches: [{ tile: 'dirt', count: 2, radius: 2 }] },
    clutter: [{ type: 'nb_bush', w: 4 }, { type: 'nb_grass', w: 4 }, { type: 'nb_stump', w: 2 }, { type: 'nb_log', w: 2 }, { type: 'nb_stone', w: 1 }, { type: 'nb_cart', w: 1 }, { type: 'nb_mushrooms', w: 2 }],
    edgeScenery: [{ type: 'nb_tree_oak', w: 2 }, { type: 'nb_tree_round', w: 1 }],
    edgeCount: [2, 3], chests: [0, 0], digSpots: [0, 0], density: 0.4, boundary: 'nb_bamboo', mist: kenneyMist,
  },
  nb_cane_open: {
    id: 'nb_cane_open', outdoor: true,
    floor: { base: 'dirt', patches: [{ tile: 'grass', count: 3, radius: 2 }] },
    clutter: [{ type: 'nb_cane_clump', w: 4 }, { type: 'nb_grass', w: 3 }, { type: 'nb_rock', w: 2 }, { type: 'nb_planks', w: 1 }, { type: 'nb_mushrooms', w: 1 }],
    chests: [0, 0], digSpots: [0, 0], density: 0.3, boundary: 'nb_cane', mist: kenneyMist,
  },
  nb_cane_maze: {
    id: 'nb_cane_maze', outdoor: true,
    floor: { base: 'dirt', patches: [{ tile: 'grass', count: 3, radius: 2 }] },
    clutter: [{ type: 'nb_cane_clump', w: 4 }, { type: 'nb_grass', w: 3 }, { type: 'nb_rock', w: 2 }, { type: 'nb_mushrooms', w: 1 }],
    maze: { wall: 'nb_cane', spacing: 3, fill: 0.85 },
    chests: [0, 0], digSpots: [0, 0], density: 0.25, boundary: 'nb_cane', mist: kenneyMist,
  },
};

// ---------- home: the Nabanna stage (restored with Harvest Lanterns) ----------
export const BUILDINGS = {
  nabanna_stage: {
    name: 'Nabanna Stage', subtitle: 'Festival building', size: [3, 2],
    feature: 'project', requiresFlag: 'mission_ev_nabanna_n1', levels: [],
    desc: 'Decorate the festival stage with Harvest Lanterns found in Lantern Boxes. Every step gives a gift; finished, it adds +30 max energy.',
    stageSprites: ['kn_stage_0', 'kn_stage_1', 'kn_stage_2', 'kn_stage_3', 'kn_stage_4', 'kn_stage_5', 'kn_stage_6'],
    completeEffects: { maxEnergy: 30 },
    stages: [
      { label: 'Lay the floor', needs: { harvest_lantern: 4 }, rewards: { coins: 40, items: { cha: 2 } } },
      { label: 'Raise the poles', needs: { harvest_lantern: 6 }, rewards: { energy: 40, xp: 20 } },
      { label: 'Hang the banners', needs: { harvest_lantern: 8 }, rewards: { coins: 80, pearls: 1 } },
      { label: 'Light the lamps', needs: { harvest_lantern: 10 }, rewards: { items: { shingara: 2 }, xp: 40 } },
      { label: 'Bring the rice pots', needs: { harvest_lantern: 12 }, rewards: { coins: 120, pearls: 2 } },
      { label: 'Finish with flowers and sheaves', needs: { harvest_lantern: 16 }, rewards: { pearls: 5, energy: 100, xp: 100 } },
    ],
  },
};
export const HOME_BUILDINGS = [{ id: 'nabanna_stage', x: 9, y: 7 }];

// ---------- decorations (rewards; not sold in the market) ----------
export const DECORATIONS = {
  harvest_cart: { name: 'Harvest Cart', sprite: 'kn_cart', size: [2, 1], charm: 7, price: { pearls: 10 }, shop: false },
  hen_coop:     { name: "Hen's Basket", sprite: 'kn_hen_coop', size: [1, 1], charm: 6, price: { pearls: 8 }, shop: false },
};

export const CHARACTERS = {
  hari: { name: 'Hari Kaka', portrait: 'kn_hari', side: 'right' },
  hen:  { name: 'Mother Hen', portrait: 'kn_hen', side: 'right' },
};
