// =============================================================
// art/event.js — small extra sprites for festival events, drawn in
// a flat low-poly style to sit with the Kenney 3D renders.
// =============================================================

import { svg, lin, shadow } from './lib.js';

const feather = (x, y, s = 1, rot = -30) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
  <path d="M0 22 L0 -22" stroke="#8a6a4a" stroke-width="2"/>
  <path d="M0 -22 C10 -14 12 4 0 20 C-10 6 -9 -12 0 -22Z" fill="url(#fth)"/>
  <path d="M0 -14 L6 -10 M0 -6 L7 -2 M0 2 L6 6 M0 -10 L-5 -7 M0 -2 L-6 1 M0 6 L-5 9" stroke="#c58a52" stroke-width="1.2"/>
</g>`;
const FDEF = lin('fth', [[0, '#fff3dc'], [0.6, '#e8b07a'], [1, '#b86b3a']], { x1: 0, y1: 0, x2: 1, y2: 1 });

export default {
  obj_feather: { w: 64, h: 64, draw: () => svg(64, 64, `${shadow(32, 52, 18, 5, 0.8)}
    <circle cx="32" cy="38" r="16" fill="#ffe9a8" opacity="0.35"/>${feather(32, 38, 0.9, -55)}`, FDEF) },
  item_hen_feather: { w: 64, h: 64, draw: () => svg(64, 64, feather(32, 32, 1.25, -30), FDEF) },
  // glowing area where carried things go (stretched to the zone size)
  fx_dropzone: { w: 128, h: 128, draw: () => svg(128, 128, `
    <rect x="6" y="6" width="116" height="116" rx="22" fill="url(#dz)" stroke="#f2b632" stroke-width="5" stroke-dasharray="14 9"/>
    <rect x="18" y="18" width="92" height="92" rx="16" fill="none" stroke="#fff2c0" stroke-width="2" opacity="0.7"/>`,
    lin('dz', [[0, '#fff2c0', 0.45], [1, '#f2b632', 0.25]])) },
};
