// =============================================================
// config/balance.js — ALL gameplay numbers live here.
// Tweak these to make the game easier/harder. No other file
// needs to change.
// =============================================================

export const BALANCE = {
  energy: {
    baseMax: 300,          // starting max energy
    regenSeconds: 15,      // +1 energy every N seconds (300 refills in 75 min)
    levelUpRefill: true,   // level up => energy refilled to max
    startEnergy: 300,
    charmPerMaxEnergy: 1,  // each 1 charm (decorations) adds this much max energy
  },

  // Energy cost tiers. Objects reference a tier name (or a raw number).
  costTiers: {
    tiny: 2,
    small: 4,
    medium: 7,
    large: 11,
    huge: 15,
    giant: 25,
  },

  // Rewards automatically given for clearing objects (scaled by cost).
  clearRewards: {
    xpPerEnergy: 1,        // xp = cost * this
    coinsPerEnergy: 0.35,  // coins = round(cost * this), randomised +-30%
  },

  // Map generator: target energy needed to clear one zone,
  // as a multiple of baseMax. 1.2 = a full bar plus a little.
  generator: {
    zoneBudgetFactor: 1.2,
    density: 0.55,         // fraction of free floor cells filled with clutter
    minCost: 2,
  },

  // XP needed to go from `level` to `level + 1`.
  xpToNext(level) {
    return Math.round(80 * Math.pow(level, 1.4));
  },

  // Reward for reaching a new level.
  levelUpReward(level) {
    return { coins: 25 * level, pearls: level % 3 === 0 ? 1 : 0 };
  },

  daily: {
    energy: 100,
    coins: 30,
  },

  // Real-time multiplier for building production & cooking (1 = normal).
  timeScale: 1,

  // Pearls to skip a timer: 1 pearl per this many seconds remaining.
  pearlSkipSeconds: 300,
};

/** Resolve a cost that may be a tier name or number. */
export function resolveCost(cost) {
  if (cost === undefined || cost === null) return 0;
  if (typeof cost === 'number') return cost;
  return BALANCE.costTiers[cost] ?? 0;
}
