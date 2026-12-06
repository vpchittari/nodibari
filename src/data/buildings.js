// =============================================================
// data/buildings.js — home base buildings.
//
// Level 0 = ruin. levels[0] is the cost/effect of RESTORING it,
// levels[1] the first upgrade, and so on.
//
// feature:   what the building does when you open it
//   'kitchen'  — cook food (data/recipes.js)
//   'producer' — makes an item over time (`produce`)
//   'shop'     — buy decorations & ingredients
//   'house'    — the main house (restored by finishing Chapter 1)
// effects:   passive bonuses while at that level
//   maxEnergy: +N max energy
//   cookSlots: how many dishes cook at once
// =============================================================

export const BUILDINGS = {
  main_house: {
    name: 'Nodi Bari', subtitle: 'The Main House', size: [5, 3],
    ruinSprite: 'bld_main_house_dusty', sprites: ['bld_main_house'],
    feature: 'house',
    restoredByFlag: 'ch01_complete',
    desc: 'The grand old house of the Basak family, shut up for years.',
    levels: [
      { cost: {}, effects: { maxEnergy: 50 }, desc: 'A home again. +50 max energy.' },
    ],
  },

  kitchen: {
    name: 'Rannaghor', subtitle: 'Kitchen', size: [3, 2],
    ruinSprite: 'bld_kitchen_ruin', sprites: ['bld_kitchen', 'bld_kitchen'],
    feature: 'kitchen', unlockLevel: 1,
    desc: "Pishima's kitchen. Cook food to restore energy.",
    levels: [
      { cost: { coins: 40, bamboo: 2, clay: 2 }, effects: { cookSlots: 1 }, desc: 'Cook cha, muri and shingara.' },
      { cost: { coins: 220, wood: 6, brick: 4 }, unlockLevel: 4, effects: { cookSlots: 2 }, desc: 'Two dishes at once, plus sweets.' },
    ],
  },

  bamboo: {
    name: 'Bansh Bagan', subtitle: 'Bamboo Grove', size: [3, 2],
    ruinSprite: 'bld_bamboo_ruin', sprites: ['bld_bamboo', 'bld_bamboo'],
    feature: 'producer', unlockLevel: 2,
    desc: 'Grows bamboo for building.',
    levels: [
      { cost: { coins: 60, rope: 2 }, produce: { item: 'bamboo', qty: 2, seconds: 180, capacity: 3 }, desc: '2 bamboo every 3 min.' },
      { cost: { coins: 180, wood: 5, rope: 3 }, unlockLevel: 4, produce: { item: 'bamboo', qty: 3, seconds: 150, capacity: 4 }, desc: '3 bamboo every 2.5 min.' },
    ],
  },

  garden: {
    name: 'Bagan', subtitle: 'Tea Garden', size: [3, 2],
    ruinSprite: 'bld_garden_ruin', sprites: ['bld_garden', 'bld_garden'],
    feature: 'producer', unlockLevel: 2,
    desc: 'Tea bushes and vegetables.',
    levels: [
      { cost: { coins: 70, bamboo: 3, clay: 2 }, produce: { item: 'tea_leaves', qty: 2, seconds: 120, capacity: 4 }, desc: '2 tea leaves every 2 min.' },
      { cost: { coins: 200, bamboo: 6, brick: 3 }, unlockLevel: 5, produce: { item: 'tea_leaves', qty: 3, seconds: 100, capacity: 5 }, desc: 'Faster harvests.' },
    ],
  },

  cowshed: {
    name: 'Goyal Ghor', subtitle: 'Cowshed', size: [3, 2],
    ruinSprite: 'bld_cowshed_ruin', sprites: ['bld_cowshed', 'bld_cowshed'],
    feature: 'producer', unlockLevel: 3,
    desc: 'Lakkhi the cow gives fresh milk.',
    levels: [
      { cost: { coins: 100, wood: 4, bamboo: 4 }, produce: { item: 'milk', qty: 2, seconds: 150, capacity: 4 }, desc: '2 milk every 2.5 min.' },
      { cost: { coins: 260, wood: 6, brick: 4 }, unlockLevel: 5, produce: { item: 'milk', qty: 3, seconds: 120, capacity: 5 }, desc: 'More milk, faster.' },
    ],
  },

  market: {
    name: 'Haat', subtitle: 'Market Stall', size: [3, 2],
    ruinSprite: 'bld_market_ruin', sprites: ['bld_market'],
    feature: 'shop', unlockLevel: 2,
    desc: 'Buy decorations and ingredients. Sell spare goods.',
    levels: [
      { cost: { coins: 80, wood: 3, cloth: 2 }, desc: 'Opens the decoration shop.' },
    ],
  },
};
