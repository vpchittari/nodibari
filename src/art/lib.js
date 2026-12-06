// =============================================================
// art/lib.js — small helpers shared by every art module.
// Every sprite in the game is an SVG string produced by a draw()
// function. These helpers keep the style consistent.
// =============================================================

export const TILE = 64; // one map cell = 64 logical pixels

// Shared palette (warm, humid, monsoon Bengal).
export const P = {
  ink: '#3b2a1e',        // outlines: dark warm brown, never pure black
  cream: '#f3e6c8',
  plaster: '#e8d5aa',
  ochre: '#d9a441',
  turmeric: '#e8b430',
  terracotta: '#c4623a',
  brick: '#a8452c',
  red: '#b3261e',
  vermilion: '#d8432b',
  maroon: '#7a1f1f',
  indigo: '#2f3e75',
  teal: '#2b7a78',
  shutter: '#3f6b4f',    // classic green louvred shutters
  leaf: '#4f8a3b',
  leafDark: '#2f5e2a',
  leafLight: '#8cbf5a',
  bamboo: '#a7b85a',
  straw: '#d6b46a',
  wood: '#8a5a34',
  woodDark: '#5c3a20',
  woodLight: '#b98457',
  stone: '#9c9488',
  mud: '#8b6b4a',
  water: '#5d7f73',
  gold: '#e2b33c',
  brass: '#c9a043',
  white: '#fbf7ee',
  skin: '#c68a5e',
  skinDark: '#9c6640',
  hair: '#1e1612',
};

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. amt in -1..1 */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/** Wrap body + defs into a complete SVG document of logical size w x h. */
export function svg(w, h, body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}${SHADOW_DEF}</defs>${body}</svg>`;
}

/** Linear gradient. stops: [[offset 0..1, color, opacity?], ...]. Default direction top->bottom. */
export function lin(id, stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = {}) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopsXml(stops)}</linearGradient>`;
}

/** Radial gradient. */
export function rad(id, stops, { cx = 0.5, cy = 0.5, r = 0.5, fx, fy } = {}) {
  const f = fx !== undefined ? ` fx="${fx}" fy="${fy}"` : '';
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${f}>${stopsXml(stops)}</radialGradient>`;
}

function stopsXml(stops) {
  return stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
}

// A soft ground shadow is available in every SVG automatically (see svg()).
const SHADOW_DEF = `<radialGradient id="gshadow"><stop offset="0" stop-color="#1e140a" stop-opacity="0.38"/><stop offset="0.6" stop-color="#1e140a" stop-opacity="0.18"/><stop offset="1" stop-color="#1e140a" stop-opacity="0"/></radialGradient>`;

/** Soft elliptical ground shadow under an object. */
export function shadow(cx, cy, rx, ry, opacity = 1) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#gshadow)" opacity="${opacity}"/>`;
}

/** Deterministic random generator so art looks identical every load. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Repeat fn(i, r) n times and join the resulting strings. r = seeded random. */
export function scatter(n, seed, fn) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) out += fn(i, r);
  return out;
}

/** Round a number to 1 decimal (keeps SVG strings short). */
export const f = (v) => Math.round(v * 10) / 10;
