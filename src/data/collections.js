// =============================================================
// data/collections.js — treasure sets. Find every piece to claim
// the reward. Pieces are items with category 'collectible'.
// A chapter lists which collections can drop in it.
// =============================================================

export const COLLECTIONS = {
  mughal_coins: {
    name: 'Coins of Jahangirnagar',
    desc: 'Coins that passed through Dhaka when it was the Mughal capital of Bengal.',
    pieces: ['coin_dam', 'coin_rupee', 'coin_mohur', 'coin_zodiac', 'coin_tanka'],
    reward: { coins: 300, pearls: 5, xp: 150 },
  },
  muslin_swatches: {
    name: 'Woven Air',
    desc: 'Swatches of legendary Dhaka muslin, so fine it was called "woven air".',
    pieces: ['muslin_abrawan', 'muslin_shabnam', 'muslin_malmal', 'muslin_jamdani', 'muslin_tanzeb'],
    reward: { coins: 200, pearls: 8, xp: 200 },
  },
};
