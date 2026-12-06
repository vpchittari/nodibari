// =============================================================
// assets/manifest.js — YOUR OWN SPRITES go here.
//
// Any sprite key listed here is loaded from a PNG/JPG/WebP file
// instead of the built-in SVG art. Keys are listed in
// tools/sprites.html. See docs/ART_GUIDE.md.
//
// Simple form (shown at the same size as the SVG it replaces):
//   obj_crates: 'assets/sprites/obj_crates.png',
//
// With an explicit display size in logical pixels (1 cell = 64):
//   chr_nila: { path: 'assets/sprites/nila.png', w: 60, h: 110 },
//
// A brand-new sprite for a new object needs a size:
//   obj_my_statue: { path: 'assets/sprites/statue.png', w: 64, h: 120 },
// =============================================================

import { KENNEY_OVERRIDES } from './manifest-kenney.js';

export const SPRITE_OVERRIDES = {
  // Sprites rendered from Kenney 3D models (see tools/render-3d.html)
  ...KENNEY_OVERRIDES,

  // Your own sprites (these win over everything above):
  // obj_crates: 'assets/sprites/obj_crates.png',
};
