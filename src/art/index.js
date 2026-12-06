// =============================================================
// art/index.js — collects every SVG sprite into one lookup table.
// To add a new art file: create it (same format as the others)
// and add it to the list below.
// =============================================================

import tiles from './tiles.js';
import interior from './interior.js';
import nature from './nature.js';
import buildings from './buildings.js';
import decorations from './decorations.js';
import characters from './characters.js';
import items from './items.js';
import fx from './fx.js';
import event from './event.js';

export const ART = {
  ...tiles, ...interior, ...nature, ...buildings, ...decorations, ...characters, ...items, ...fx, ...event,
};
