// =============================================================
// art/fx.js — soft effects and little UI marks: fog-of-war mist,
// sparkles, shadows, dust, tap markers, lock, tutorial hand, quest mark.
// =============================================================
import { svg, lin, rad, shade, P, scatter, rng, f } from './lib.js';

const TAU = Math.PI * 2;

/** Four-point twinkle star path centred at x,y with arm length s. */
const star = (x, y, s, waist = 0.14) =>
  `M${f(x)} ${f(y - s)}Q${f(x + s * waist)} ${f(y - s * waist)} ${f(x + s)} ${f(y)}Q${f(x + s * waist)} ${f(y + s * waist)} ${f(x)} ${f(y + s)}Q${f(x - s * waist)} ${f(y + s * waist)} ${f(x - s)} ${f(y)}Q${f(x - s * waist)} ${f(y - s * waist)} ${f(x)} ${f(y - s)}Z`;

function fog() {
  // White only: the game tints it. Each lobe fades to zero at its rim and
  // every lobe stays inside the canvas, so the edges are fully transparent.
  const defs =
    rad('fc', [[0, '#ffffff', 0.62], [0.45, '#ffffff', 0.4], [0.75, '#ffffff', 0.14], [1, '#ffffff', 0]]) +
    rad('fl', [[0, '#ffffff', 0.42], [0.5, '#ffffff', 0.22], [1, '#ffffff', 0]]);
  let b = `<circle cx="64" cy="64" r="50" fill="url(#fc)"/>`;
  const r = rng(501);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + r() * 0.5, d = 16 + r() * 8;
    const rr = 28 + r() * (60 - d - 28);
    b += `<ellipse cx="${f(64 + Math.cos(a) * d)}" cy="${f(64 + Math.sin(a) * d * 0.85)}" rx="${f(rr)}" ry="${f(rr * 0.88)}" fill="url(#fl)"/>`;
  }
  return svg(128, 128, b, defs);
}

function sparkle() {
  const defs =
    rad('sg', [[0, '#fff6c8', 0.85], [0.3, '#ffd860', 0.45], [1, '#e2b33c', 0]]) +
    rad('ss', [[0, '#ffffff'], [0.35, '#fff6d0'], [1, '#f0c040']]);
  let b = `<circle cx="32" cy="32" r="26" fill="url(#sg)"/>`;
  b += `<path d="${star(32, 32, 17, 0.2)}" transform="rotate(45 32 32)" fill="#ffe7a0" opacity="0.7"/>`;
  b += `<path d="${star(32, 32, 28, 0.12)}" fill="url(#ss)"/>`;
  b += `<circle cx="32" cy="32" r="4" fill="#ffffff"/>`;
  b += `<path d="${star(50, 14, 5)}" fill="#fff8dc" opacity="0.9"/><path d="${star(14, 48, 3.5)}" fill="#fff8dc" opacity="0.8"/>`;
  return svg(64, 64, b, defs);
}

function shadowFx() {
  const defs = rad('sh', [[0, '#1e140a', 0.45], [0.55, '#1e140a', 0.25], [1, '#1e140a', 0]]);
  return svg(48, 20, `<ellipse cx="24" cy="10" rx="23.5" ry="9.5" fill="url(#sh)"/>`, defs);
}

function dustPuff() {
  const defs =
    rad('dp', [[0, '#f0e2c4', 0.85], [0.5, '#e0cba2', 0.55], [1, '#d2b88a', 0]], { cx: 0.42, cy: 0.4, r: 0.6 }) +
    rad('dd', [[0, '#c8ae80', 0.5], [1, '#c8ae80', 0]]);
  let b = `<ellipse cx="34" cy="44" rx="26" ry="12" fill="url(#dd)"/>`;
  const lobes = [[22, 40, 14], [40, 40, 15], [31, 30, 16], [46, 30, 11], [18, 30, 10], [32, 44, 13]];
  b += lobes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#dp)"/>`).join('');
  b += scatter(9, 511, (i, r) => `<circle cx="${f(8 + r() * 48)}" cy="${f(14 + r() * 38)}" r="${f(0.8 + r() * 1.3)}" fill="#cbb084" opacity="${f(0.4 + r() * 0.4)}"/>`);
  return svg(64, 64, b, defs);
}

function marker() {
  const defs = rad('mk', [[0, '#ffe9a0', 0.05], [0.7, '#ffd860', 0.22], [1, '#e2b33c', 0.38]]);
  let b = `<ellipse cx="32" cy="16" rx="29" ry="13" fill="url(#mk)" stroke="${shade(P.gold, -0.25)}" stroke-width="3.6" opacity="0.55"/>`;
  b += `<ellipse cx="32" cy="16" rx="29" ry="13" fill="none" stroke="${P.gold}" stroke-width="2.2"/>`;
  b += `<ellipse cx="32" cy="16" rx="28" ry="12" fill="none" stroke="#fff6cc" stroke-width="0.7" opacity="0.8"/>`;
  b += `<ellipse cx="32" cy="16" rx="18" ry="7.6" fill="none" stroke="#fff2b8" stroke-width="1.1" opacity="0.7" stroke-dasharray="4 3"/>`;
  // four small inward arrowheads
  b += `<path d="M32 4.6l-2.4 -2.6h4.8zM32 27.4l-2.4 2.6h4.8zM4.6 16l-3 -2.4v4.8zM59.4 16l3 -2.4v4.8z" fill="${P.gold}"/>`;
  return svg(64, 32, b, defs);
}

function lock() {
  const defs =
    rad('lb', [[0, '#6a4a32'], [1, '#2e1e12']], { cx: 0.4, cy: 0.35, r: 0.7 }) +
    lin('lg', [[0, '#fff0a8'], [0.45, P.gold], [1, '#8a6418']]) +
    lin('ls', [[0, '#e8e4da'], [1, '#8a8478']], { x1: 0, y1: 0, x2: 1, y2: 0 });
  let b = `<circle cx="16" cy="16.6" r="15" fill="#1e140a" opacity="0.3"/>`;
  b += `<circle cx="16" cy="16" r="14.6" fill="url(#lb)" stroke="${P.gold}" stroke-width="1.4"/>`;
  b += `<path d="M11.2 15V11.4A4.8 4.8 0 0 1 20.8 11.4V15" stroke="#5a4a30" stroke-width="3.2" fill="none"/><path d="M11.2 15V11.4A4.8 4.8 0 0 1 20.8 11.4V15" stroke="url(#ls)" stroke-width="2" fill="none"/>`;
  b += `<rect x="8.6" y="14.2" width="14.8" height="10.6" rx="2.2" fill="url(#lg)" stroke="#6a4a10" stroke-width="0.7"/>`;
  b += `<path d="M9.8 16.2h12.4" stroke="#fff6c8" stroke-width="0.7" opacity="0.8"/>`;
  b += `<circle cx="16" cy="18.6" r="1.7" fill="#3b2a1e"/><path d="M15.2 19.2h1.6l0.4 3.2h-2.4z" fill="#3b2a1e"/>`;
  return svg(32, 32, b, defs);
}

function hand() {
  const defs =
    lin('hs', [[0, '#f2c49c'], [0.6, '#d9a074'], [1, '#b07a50']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    lin('hc', [[0, '#ffffff'], [1, '#d8d2c4']], { x1: 0, y1: 0, x2: 1, y2: 0 });
  // drawn pointing up, then turned to point down-left
  const ol = '#5a3a24';
  let g = '';
  // white halo outline for readability on any background
  const shapes = [
    `<rect x="19.4" y="4.6" width="7.2" height="22" rx="3.6"/>`,
    `<rect x="14.6" y="19.6" width="20" height="16.6" rx="6.6"/>`,
    `<rect x="16" y="34" width="17.6" height="8.6" rx="2"/>`,
    `<ellipse cx="15.4" cy="27" rx="3.6" ry="6.2" transform="rotate(-25 15.4 27)"/>`,
  ];
  g += `<g fill="#fffdf4" stroke="#fffdf4" stroke-width="4.4" stroke-linejoin="round">${shapes.join('')}</g>`;
  g += `<g transform="translate(1.2 1.4)" fill="#1e140a" opacity="0.18">${shapes.join('')}</g>`;
  g += `<rect x="16" y="34" width="17.6" height="8.6" rx="2" fill="url(#hc)" stroke="${ol}" stroke-width="0.9"/><path d="M16.6 36.4h16.4" stroke="${P.indigo}" stroke-width="1.4"/><path d="M16.6 38.4h16.4" stroke="${P.gold}" stroke-width="0.7"/>`;
  g += `<rect x="14.6" y="19.6" width="20" height="16.6" rx="6.6" fill="url(#hs)" stroke="${ol}" stroke-width="1"/>`;
  g += `<path d="M26.6 21.6q4.6 -0.6 6.4 2.6M26.8 26.4q4.6 -0.6 6.6 2.4M26.4 31q4.2 -0.4 6.2 2" stroke="${ol}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  g += `<rect x="19.4" y="4.6" width="7.2" height="22" rx="3.6" fill="url(#hs)" stroke="${ol}" stroke-width="1"/>`;
  g += `<path d="M20.6 9.6q2.4 -1 4.6 0" stroke="#fff2e0" stroke-width="0.8" fill="none" opacity="0.8"/><path d="M20.2 18.4h5.4" stroke="${ol}" stroke-width="0.6" opacity="0.6"/>`;
  g += `<ellipse cx="15.4" cy="27" rx="3.6" ry="6.2" transform="rotate(-25 15.4 27)" fill="url(#hs)" stroke="${ol}" stroke-width="1"/>`;
  g += `<path d="M16.2 22.4q1.6 1.2 1.6 3.2" stroke="#fff2e0" stroke-width="0.7" fill="none" opacity="0.7"/>`;
  return svg(48, 48, `<g transform="rotate(225 24 24) translate(0.6 -1)">${g}</g>`, defs);
}

function exclaim() {
  const defs =
    lin('eb', [[0, '#d8432b'], [0.55, P.red], [1, P.maroon]]) +
    lin('eg', [[0, '#fff3b0'], [0.5, '#f2c84a'], [1, '#b8861e']]) +
    lin('er', [[0, '#fff0a0'], [1, '#a87a1a']]);
  const shield = 'M6 7Q20 1.6 34 7L34 29Q34 42 20 51Q6 42 6 29Z';
  let b = `<path d="${shield}" transform="translate(1.4 2.4)" fill="#1e140a" opacity="0.3"/>`;
  b += `<path d="${shield}" fill="url(#eb)" stroke="url(#er)" stroke-width="2.6" stroke-linejoin="round"/>`;
  b += `<path d="M9.6 9.6Q20 5.6 30.4 9.6" stroke="#ff9a7a" stroke-width="1" fill="none" opacity="0.6"/>`;
  // the "!" as shapes
  b += `<path d="M16.4 12.6Q20 10.8 23.6 12.6L21.8 31.4Q20 32.6 18.2 31.4Z" fill="url(#eg)" stroke="#7a5410" stroke-width="0.6"/>`;
  b += `<circle cx="20" cy="38.6" r="3.3" fill="url(#eg)" stroke="#7a5410" stroke-width="0.6"/>`;
  b += `<path d="M18 14.6l0.8 10" stroke="#fffbe0" stroke-width="0.9" opacity="0.8" stroke-linecap="round"/><circle cx="19" cy="37.6" r="0.9" fill="#fffbe0" opacity="0.8"/>`;
  return svg(40, 56, b, defs);
}

function glow() {
  const defs = rad('gw', [[0, '#fff6cc', 0.9], [0.22, '#ffdf70', 0.6], [0.55, '#e8b83c', 0.22], [1, '#e2b33c', 0]]);
  return svg(96, 96, `<circle cx="48" cy="48" r="48" fill="url(#gw)"/>`, defs);
}

export default {
  fx_fog: { w: 128, h: 128, draw: fog },
  fx_sparkle: { w: 64, h: 64, draw: sparkle },
  fx_shadow: { w: 48, h: 20, draw: shadowFx },
  fx_dust_puff: { w: 64, h: 64, draw: dustPuff },
  fx_marker: { w: 64, h: 32, draw: marker },
  fx_lock: { w: 32, h: 32, draw: lock },
  fx_hand: { w: 48, h: 48, draw: hand },
  fx_exclaim: { w: 40, h: 56, draw: exclaim },
  fx_glow: { w: 96, h: 96, draw: glow },
};
