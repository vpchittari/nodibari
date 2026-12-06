// =============================================================
// ui/puzzles/index.js — drag-and-drop puzzle types.
//
// A chapter defines puzzles as data, e.g.
//   loom_sort: { type: 'sort', title, intro, bins: [...], items: [...] }
// and a station opens it. To add a new puzzle type, write a file
// exporting `run(def) -> Promise<boolean solved>` and add it here.
// =============================================================

import * as sort from './sort.js';
import * as sequence from './sequence.js';

export const PUZZLE_TYPES = { sort, sequence };

export function runPuzzle(def, id) {
  const type = PUZZLE_TYPES[def?.type];
  if (!type) { console.warn('Unknown puzzle', id, def); return Promise.resolve(false); }
  return type.run(def, id);
}
