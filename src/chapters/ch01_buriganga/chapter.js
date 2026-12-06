// =============================================================
// Chapter 1 — The House on the Buriganga (tutorial)
//
// This file is the whole chapter. It is DATA ONLY: the engine
// reads it. Use it as a template for new chapters:
//   brief     -> what the map generator builds (zones, objects)
//   missions  -> the story steps, objectives and rewards
//   stations  -> what story objects (loom, desk) do when tapped
//   npcs      -> which dialogue each character says, and when
//   puzzles   -> drag-and-drop puzzles used by stations
// Dialogue text and the book live in story.js.
// =============================================================

import { DIALOGUES, BOOKS } from './story.js';

export default {
  id: 'ch01',
  number: 1,
  title: 'The House on the Buriganga',
  region: 'Dhaka',
  blurb: 'Open up the old family house, find the scattered pages of the Basak Chronicle and bind them together again.',
  mapPos: { x: 0.62, y: 0.42 },         // position on the journey map (0..1)
  collections: ['mughal_coins', 'muslin_swatches'],
  introDialogue: 'intro',
  completeFlag: 'ch01_complete',       // also restores the main house at home
  completeRewards: { coins: 150, pearls: 5, xp: 100 },
  completeDialogue: 'finale',

  // ---------------------------------------------------------
  // MAP BRIEF — the generator turns this into the map.
  // Change `seed` for a different layout.
  // ---------------------------------------------------------
  brief: {
    seed: 'buriganga-1896',
    startZone: 'verandah',
    zones: [
      { id: 'verandah',  name: 'Front Verandah',  biome: 'verandah',  size: [9, 6], budget: 0.5 },
      { id: 'hall',      name: 'Baithak Khana',   biome: 'hall',      size: [10, 8], attach: 'east',  unlock: { mission: 'm1' } },
      { id: 'courtyard', name: 'Inner Courtyard', biome: 'courtyard', size: [11, 8], attach: 'south', unlock: { mission: 'm2' } },
      { id: 'loomroom',  name: 'Weaving Room',    biome: 'workshop',  size: [9, 7],  attach: 'west',  unlock: { mission: 'm3' } },
      { id: 'study',     name: "Dadu's Study",    biome: 'study',     size: [8, 6],  attach: 'south', unlock: { mission: 'm4', item: 'study_key' }, budget: 0.7 },
    ],
    place: [
      { object: 'npc_karim',   zone: 'verandah',  id: 'karim',   at: 'near_start' },
      { object: 'page',        zone: 'verandah',  id: 'page-1',  at: { x: 6, y: 2 } },
      { object: 'npc_pishima', zone: 'courtyard', id: 'pishima', at: 'center' },
      { object: 'loom',        zone: 'loomroom',  id: 'loom',    at: 'wall' },
      { object: 'desk',        zone: 'study',     id: 'desk',    at: 'wall' },
      { object: 'chest_ornate',zone: 'study',     id: 'study-chest' },
    ],
    hide: [
      { item: 'chronicle_page', zone: 'hall', count: 3 },
      { item: 'chronicle_page', zone: 'courtyard', count: 2 },
      { item: 'chronicle_page', zone: 'loomroom', count: 2 },
      { item: 'study_key', zone: 'loomroom', count: 1 },
      { item: 'silk_cord', zone: 'study', count: 1 },
      { item: 'wooden_covers', zone: 'study', count: 1 },
    ],
    overrides: {
      // Hand edits after generation, e.g.:
      // add: [{ type: 'chest_brass', zone: 'hall', x: 2, y: 3 }],
      // remove: ['hall-14'],
    },
  },

  // ---------------------------------------------------------
  // MISSIONS — played in order.
  // ---------------------------------------------------------
  missions: [
    {
      id: 'm1', title: 'Homecoming',
      desc: 'Karim Chacha is waiting on the dusty verandah.',
      objectives: [
        { type: 'talk', npc: 'karim', text: 'Talk to Karim Chacha' },
        { type: 'clear', tag: 'dust', zone: 'verandah', count: 6, text: 'Sweep away dust and cobwebs' },
        { type: 'collect', item: 'chronicle_page', count: 1, text: 'Pick up the torn page' },
      ],
      rewards: { coins: 40, xp: 30, items: { bamboo: 2, clay: 2 } },
      endDialogue: 'm1_end',
    },
    {
      id: 'm2', title: 'Pages in the Hall',
      desc: 'The great hall is full of dust — and perhaps more pages.',
      objectives: [
        { type: 'door', zone: 'hall', text: 'Open the door to the hall' },
        { type: 'collect', item: 'chronicle_page', count: 3, text: 'Find 3 pages under the clutter' },
        { type: 'chest', text: 'Open an old chest' },
      ],
      rewards: { coins: 50, xp: 40, energy: 30, items: { rope: 2 } },
      endDialogue: 'm2_end',
    },
    {
      id: 'm3', title: 'After the Rains',
      desc: 'The monsoon has left the courtyard in a mess.',
      objectives: [
        { type: 'talk', npc: 'pishima', text: 'Find Pishima in the courtyard' },
        { type: 'clear', tag: 'plant', zone: 'courtyard', count: 8, text: 'Clear 8 weeds, leaves or branches' },
        { type: 'collect', item: 'chronicle_page', count: 2, text: 'Find 2 rain-soaked pages' },
      ],
      rewards: { coins: 60, xp: 50, items: { tea_leaves: 2, milk: 2 } },
      endDialogue: 'm3_end',
    },
    {
      id: 'm4', title: "The Weaver's Room",
      desc: "Dadu's loom has stood silent for years.",
      objectives: [
        { type: 'puzzle', puzzle: 'loom_sort', text: 'Tidy up the old loom' },
        { type: 'collect', item: 'chronicle_page', count: 2, text: 'Find the last 2 pages' },
        { type: 'collect', item: 'study_key', count: 1, text: "Find Dadu's study key" },
      ],
      rewards: { coins: 70, xp: 60, items: { wood: 3 } },
      endDialogue: 'm4_end',
    },
    {
      id: 'm5', title: 'Binding the Chronicle',
      desc: 'All eight pages are found. Now to bind them.',
      objectives: [
        { type: 'door', zone: 'study', text: "Unlock Dadu's study" },
        { type: 'collect', item: 'silk_cord', count: 1, text: 'Find the silk cord' },
        { type: 'collect', item: 'wooden_covers', count: 1, text: 'Find the carved covers' },
        { type: 'puzzle', puzzle: 'bind_chronicle', text: 'Bind the chronicle at the desk' },
      ],
      rewards: { coins: 80, xp: 80, pearls: 2 },
      endDialogue: 'm5_end',
    },
    {
      id: 'm6', title: 'Echoes of Jahangirnagar',
      desc: 'Read the story of the city — and of your family.',
      objectives: [
        { type: 'read', book: 'chronicle', text: 'Read the Basak Chronicle at the desk' },
      ],
      rewards: { coins: 50, xp: 50, items: { mishti_doi: 1 } },
    },
  ],

  // ---------------------------------------------------------
  // STATIONS — story objects. The first entry whose `when`
  // matches is used (see systems/conditions.js).
  // ---------------------------------------------------------
  stations: {
    loom: [
      { when: { missionActive: 'm4', notFlag: 'loom_tidy' }, puzzle: 'loom_sort', onSolve: { flag: 'loom_tidy' } },
      { when: { flag: 'loom_tidy' }, say: { who: 'nila', text: 'Tidy at last. One day this loom will weave again.' } },
      { say: { who: 'nila', text: "Dadu's loom... covered in dust. I'll come back to it." } },
    ],
    desk: [
      {
        when: { missionActive: 'm5', notFlag: 'chronicle_bound' },
        needs: { chronicle_page: 8, silk_cord: 1, wooden_covers: 1 },
        needsText: 'I need all 8 pages, the silk cord and the carved covers first.',
        puzzle: 'bind_chronicle',
        onSolve: { consume: { chronicle_page: 8, silk_cord: 1, wooden_covers: 1 }, give: { chronicle: 1 }, flag: 'chronicle_bound', done: true },
      },
      { when: { flag: 'chronicle_bound' }, read: 'chronicle' },
      { say: { who: 'nila', text: "Dadu's writing desk. His ink has dried in the pot." } },
    ],
  },

  // Which dialogue each NPC says (first match wins).
  npcs: {
    karim: [
      { when: { missionActive: 'm1' }, dialogue: 'karim_m1' },
      { when: { missionDone: 'm6' }, dialogue: 'karim_done' },
      { dialogue: 'karim_idle' },
    ],
    pishima: [
      { when: { missionActive: 'm3', notFlag: 'pishima_cha' }, dialogue: 'pishima_m3' },
      { dialogue: 'pishima_idle' },
    ],
  },

  // ---------------------------------------------------------
  // PUZZLES (types live in src/ui/puzzles/)
  // ---------------------------------------------------------
  puzzles: {
    loom_sort: {
      type: 'sort',
      title: 'Tidy the Loom',
      intro: 'Drag each thing to where it belongs.',
      bins: [
        { id: 'spools', label: 'Spool basket', icon: 'item_bin_basket' },
        { id: 'shuttles', label: 'Shuttle box', icon: 'item_bin_box' },
        { id: 'cloth', label: 'Cloth rack', icon: 'item_bin_shelf' },
      ],
      items: [
        { icon: 'item_spool', bin: 'spools' }, { icon: 'item_spool', bin: 'spools' }, { icon: 'item_spool', bin: 'spools' },
        { icon: 'item_shuttle', bin: 'shuttles' }, { icon: 'item_shuttle', bin: 'shuttles' }, { icon: 'item_shuttle', bin: 'shuttles' },
        { icon: 'item_cloth_fold', bin: 'cloth' }, { icon: 'item_cloth_fold', bin: 'cloth' }, { icon: 'item_cloth_fold', bin: 'cloth' },
      ],
    },
    bind_chronicle: {
      type: 'sequence',
      title: 'Bind the Chronicle',
      intro: 'Put the pages in order — look for the Bengali numbers ১ to ৮ — then thread the silk cord.',
      pieces: [
        { label: '১', hint: '1' }, { label: '২', hint: '2' }, { label: '৩', hint: '3' }, { label: '৪', hint: '4' },
        { label: '৫', hint: '5' }, { label: '৬', hint: '6' }, { label: '৭', hint: '7' }, { label: '৮', hint: '8' },
      ],
      pieceIcon: 'item_page',
      finalDrag: { icon: 'item_silk_cord', label: 'Drag the silk cord onto the pages to bind them' },
      resultIcon: 'item_chronicle',
    },
  },

  dialogues: DIALOGUES,
  books: BOOKS,
};
