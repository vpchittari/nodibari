// =============================================================
// data/homeTasks.js — the home base "quest line" (tutorial for
// buildings, cooking and decorating). Same format as chapter
// missions (see systems/missions.js).
// =============================================================

export const HOME_TASKS = [
  {
    id: 'h1', title: 'Open the Old House',
    desc: 'Tap the big house to go inside and start Chapter 1.',
    objectives: [{ type: 'flag', flag: 'entered_ch01', text: 'Tap the main house to go inside' }],
    rewards: { xp: 10 },
  },
  {
    id: 'h2', title: 'Fire up the Rannaghor',
    desc: 'Restore the kitchen with the bamboo and clay you found.',
    requires: ['h1'],
    objectives: [{ type: 'restore', building: 'kitchen', text: 'Restore the Rannaghor (kitchen)' }],
    rewards: { xp: 20, items: { tea_leaves: 2, milk: 2 } },
  },
  {
    id: 'h3', title: 'A Cup of Cha',
    desc: 'Cook cha in the kitchen and collect it.',
    requires: ['h2'],
    objectives: [{ type: 'cook', item: 'cha', text: 'Cook and collect a cup of cha' }],
    rewards: { xp: 15, coins: 20 },
  },
  {
    id: 'h4', title: 'Market Day',
    desc: 'Rebuild the haat stall to buy decorations.',
    requires: ['h2'],
    objectives: [{ type: 'restore', building: 'market', text: 'Restore the Haat (market)' }],
    rewards: { xp: 25, coins: 40 },
  },
  {
    id: 'h5', title: 'Make It Home',
    desc: 'Buy a decoration at the market and place it.',
    requires: ['h4'],
    objectives: [{ type: 'decorate', text: 'Place a decoration (Decorate button)' }],
    rewards: { xp: 20, pearls: 1 },
  },
  {
    id: 'h6', title: 'The Bamboo Grove',
    desc: 'Bamboo for building, growing by itself.',
    requires: ['h2'],
    objectives: [{ type: 'restore', building: 'bamboo', text: 'Restore the Bamboo Grove' }],
    rewards: { xp: 25, items: { rope: 2 } },
  },
  {
    id: 'h7', title: 'Green Fingers',
    requires: ['h6'],
    desc: 'Tea for cha, straight from the garden.',
    objectives: [{ type: 'restore', building: 'garden', text: 'Restore the Tea Garden' }],
    rewards: { xp: 30, coins: 50 },
  },
  {
    id: 'h8', title: 'Lakkhi Comes Home',
    requires: ['h7'],
    desc: 'Rebuild the cowshed for fresh milk.',
    objectives: [{ type: 'restore', building: 'cowshed', text: 'Restore the Cowshed' }],
    rewards: { xp: 40, pearls: 2 },
  },
];

export const HOME_STORY = {
  dialogues: {
    home_intro: [
      { who: 'narrator', text: 'Dhaka, 1896. After many years in Calcutta, Nila Basak returns to Nodi Bari — her family\'s house on the Buriganga river.' },
      { who: 'karim', text: 'Nila-ma! You came! Assalamu alaikum. Your Dadu spoke of you every single day.' },
      { who: 'nila', text: 'Karim Chacha! The garden... the kitchen... everything is in ruins.' },
      { who: 'karim', text: 'Three monsoons with no one to care for it. But a house can be mended. Start with the big house — your Dadu left something for you inside.' },
      { who: 'narrator', text: 'Tap anything to walk there. Drag to look around, pinch or scroll to zoom.' },
    ],
  },
  npcs: {},
};
