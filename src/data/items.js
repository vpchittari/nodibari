// =============================================================
// data/items.js — every inventory item in the game.
//
// To add an item: add one entry. `icon` is a sprite key (see
// tools/sprites.html). Categories:
//   material    — used to restore/upgrade buildings
//   ingredient  — used in the kitchen
//   food        — eat for energy (`energy` field)
//   special     — story items, keys, tools
//   collectible — pieces of a collection set (data/collections.js)
//
// The pseudo-items coins, pearls, xp, energy are handled by the
// reward system and don't need entries.
// =============================================================

export const ITEMS = {
  // ---- materials ----
  bamboo:      { name: 'Bamboo',      category: 'material', icon: 'item_bamboo', sell: 3, desc: 'Strong, light poles from the grove.' },
  wood:        { name: 'Wood',        category: 'material', icon: 'item_wood', sell: 4, desc: 'Sturdy planks of sal wood.' },
  rope:        { name: 'Jute Rope',   category: 'material', icon: 'item_rope', sell: 3, desc: 'Golden Bengal jute, twisted tight.' },
  clay:        { name: 'River Clay',  category: 'material', icon: 'item_clay', sell: 2, desc: 'Soft clay from the Buriganga banks.' },
  cloth:       { name: 'Cotton Cloth',category: 'material', icon: 'item_cloth', sell: 5, desc: 'Plain handloom cotton.' },
  brick:       { name: 'Bricks',      category: 'material', icon: 'item_brick', sell: 4, desc: 'Fired red bricks.' },

  // ---- ingredients ----
  milk:        { name: 'Milk',        category: 'ingredient', icon: 'item_milk', sell: 2, desc: 'Fresh from the cowshed.' },
  tea_leaves:  { name: 'Tea Leaves',  category: 'ingredient', icon: 'item_tea_leaves', sell: 2, desc: 'Fragrant leaves for cha.' },
  rice:        { name: 'Rice',        category: 'ingredient', icon: 'item_rice', sell: 2, desc: 'Fine Bengal rice.' },
  flour:       { name: 'Flour',       category: 'ingredient', icon: 'item_flour', sell: 2, desc: 'Wheat flour for pastries.' },
  gur:         { name: 'Gur',         category: 'ingredient', icon: 'item_gur', sell: 3, desc: 'Date-palm jaggery, sweet and smoky.' },

  // ---- food (eat for energy) ----
  cha:         { name: 'Cha',         category: 'food', icon: 'item_cha', energy: 25, sell: 4, desc: 'Milky tea in a clay cup.' },
  muri:        { name: 'Muri',        category: 'food', icon: 'item_muri', energy: 40, sell: 6, desc: 'Crunchy puffed rice.' },
  shingara:    { name: 'Shingara',    category: 'food', icon: 'item_shingara', energy: 60, sell: 9, desc: 'Golden fried pastries.' },
  jilapi:      { name: 'Jilapi',      category: 'food', icon: 'item_jilapi', energy: 90, sell: 13, desc: 'Syrupy spirals of joy.' },
  mishti_doi:  { name: 'Mishti Doi',  category: 'food', icon: 'item_mishti_doi', energy: 120, sell: 18, desc: 'Sweet yogurt set in a clay pot.' },

  // ---- special / story ----
  chronicle_page: { name: 'Chronicle Page', category: 'special', icon: 'item_page', desc: 'A page of the Basak family chronicle.' },
  chronicle:      { name: 'The Basak Chronicle', category: 'special', icon: 'item_chronicle', desc: 'Your family history, bound once more.' },
  silk_cord:      { name: 'Silk Cord',  category: 'special', icon: 'item_silk_cord', desc: 'Red silk cord for binding a manuscript.' },
  wooden_covers:  { name: 'Carved Covers', category: 'special', icon: 'item_covers', desc: 'Wooden covers for a manuscript.' },
  study_key:      { name: "Dadu's Study Key", category: 'special', icon: 'item_study_key', desc: "Opens grandfather's study." },
  brass_key:      { name: 'Brass Key',  category: 'special', icon: 'item_brass_key', desc: 'Opens brass-bound chests.' },

  // ---- collectibles: Mughal Coins ----
  coin_dam:     { name: 'Copper Dam',      category: 'collectible', icon: 'item_coin_dam' },
  coin_rupee:   { name: 'Silver Rupee',    category: 'collectible', icon: 'item_coin_rupee' },
  coin_mohur:   { name: 'Gold Mohur',      category: 'collectible', icon: 'item_coin_mohur' },
  coin_zodiac:  { name: 'Zodiac Coin',     category: 'collectible', icon: 'item_coin_zodiac' },
  coin_tanka:   { name: 'Sultanate Tanka', category: 'collectible', icon: 'item_coin_tanka' },

  // ---- collectibles: Muslin Swatches ----
  muslin_abrawan: { name: 'Abrawan — "Running Water"', category: 'collectible', icon: 'item_muslin_abrawan' },
  muslin_shabnam: { name: 'Shabnam — "Evening Dew"',   category: 'collectible', icon: 'item_muslin_shabnam' },
  muslin_malmal:  { name: 'Malmal Khas',               category: 'collectible', icon: 'item_muslin_malmal' },
  muslin_jamdani: { name: 'Jamdani',                   category: 'collectible', icon: 'item_muslin_jamdani' },
  muslin_tanzeb:  { name: 'Tanzeb',                    category: 'collectible', icon: 'item_muslin_tanzeb' },
};

// Icons for the reward pseudo-items.
export const PSEUDO_ICONS = {
  coins: 'item_coin',
  pearls: 'item_pearl',
  xp: 'item_xp',
  energy: 'item_energy',
};

// Rewards can also be decorations: 'decor:<type>' (goes to decoration storage).
import { DECORATIONS } from './decorations.js';

export function itemName(id) {
  if (id.startsWith('decor:')) return DECORATIONS[id.slice(6)]?.name ?? id;
  if (id === 'coins') return 'Taka';
  if (id === 'pearls') return 'Pearls';
  if (id === 'xp') return 'XP';
  if (id === 'energy') return 'Energy';
  return ITEMS[id]?.name ?? id;
}

export function itemIcon(id) {
  if (id.startsWith('decor:')) return DECORATIONS[id.slice(6)]?.sprite ?? 'ui_decorate';
  return PSEUDO_ICONS[id] ?? ITEMS[id]?.icon ?? 'item_coin';
}
