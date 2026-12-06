// =============================================================
// data/decorations.js — things you can buy and place at home.
// charm: each point adds max energy (config/balance.js).
// price: { coins } or { pearls }.
// =============================================================

export const DECORATIONS = {
  pot:        { name: 'Terracotta Pot',   sprite: 'deco_pot',        size: [1, 1], charm: 2, price: { coins: 30 } },
  hibiscus:   { name: 'Joba Bush',        sprite: 'deco_hibiscus',   size: [1, 1], charm: 3, price: { coins: 50 } },
  alpona:     { name: 'Alpona',           sprite: 'deco_alpona',     size: [1, 1], charm: 4, price: { coins: 70 }, flat: true },
  lantern:    { name: 'Lantern Post',     sprite: 'deco_lantern',    size: [1, 1], charm: 3, price: { coins: 60 } },
  bench:      { name: 'Garden Bench',     sprite: 'deco_bench',      size: [2, 1], charm: 5, price: { coins: 90 } },
  fanush:     { name: 'Paper Lanterns',   sprite: 'deco_fanush',     size: [2, 1], charm: 5, price: { coins: 110 } },
  horse:      { name: 'Terracotta Horse', sprite: 'deco_horse',      size: [1, 1], charm: 6, price: { coins: 140 } },
  swing:      { name: 'Dolna Swing',      sprite: 'deco_swing',      size: [2, 1], charm: 8, price: { coins: 220 } },
  lotus_bowl: { name: 'Lotus Urli',       sprite: 'deco_lotus_bowl', size: [1, 1], charm: 8, price: { pearls: 3 } },
};

// Ingredients the market sells.
export const SHOP_GOODS = {
  rice: 5, flour: 6, gur: 8, milk: 6, tea_leaves: 5,
};
