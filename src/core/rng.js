// =============================================================
// core/rng.js — seeded random numbers. Same seed => same map.
// =============================================================

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed) {
  let a = (typeof seed === 'string' ? hashString(seed) : seed) >>> 0;
  const next = () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** integer in [min, max] inclusive */
    int(min, max) { return Math.floor(next() * (max - min + 1)) + min; },
    /** float in [min, max) */
    range(min, max) { return next() * (max - min) + min; },
    chance(p) { return next() < p; },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    /** pick from [{w: weight, ...}] */
    weighted(arr, key = 'w') {
      const total = arr.reduce((s, x) => s + (x[key] ?? 1), 0);
      let r = next() * total;
      for (const x of arr) { r -= (x[key] ?? 1); if (r <= 0) return x; }
      return arr[arr.length - 1];
    },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

/** Random helper for gameplay (not seeded). */
export const rand = createRng(Date.now());
