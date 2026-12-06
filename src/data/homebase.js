// =============================================================
// data/homebase.js — the layout of the home base, Nodi Bari.
//
// Edit the picture below to change the home map! Each character
// is one 64px cell. Buildings and big objects are listed
// separately by their top-left cell.
// =============================================================

export const HOME_LEGEND = {
  '.': { tile: 'grass' },
  ',': { tile: 'grass', variant: 'b' },
  '#': { tile: 'dirt' },
  'b': { tile: 'brick' },
  '~': { tile: 'water' },
  's': { tile: 'sand' },
  'g': { tile: 'ghat' },
  'J': { tile: 'grass', object: 'jungle' },
  'T': { tile: 'grass', object: 'tree_mango' },
  'C': { tile: 'grass', object: 'tree_coconut' },
  'c': { tile: 'sand', object: 'tree_coconut' },
  'B': { tile: 'grass', object: 'tree_banyan' },
  'F': { tile: 'grass', object: 'tree_flame' },
  // clearable debris (costs energy, gives materials)
  'w': { tile: 'grass', object: 'weeds' },
  'l': { tile: 'grass', object: 'leaves' },
  'x': { tile: 'grass', object: 'branch' },
  'r': { tile: 'grass', object: 'rocks' },
  'u': { tile: 'grass', object: 'bush' },
  'p': { tile: 'grass', object: 'puddle' },
};

export const HOME_MAP = {
  rows: [
    'JJJJJJJJJJJJJJJJJJJJJJJJJJJJ',
    'J.....C.........,..........J',
    'J.T......................T.J',
    'J........C.......C.........J',
    'J........w................xJ',
    'J.l..#.....bbbbb....#......J',
    'J....#################..B..J',
    'J..u.........#.....l.......J',
    'J.......w....#..x..........J',
    'J,.....r..lu.#....w......r.J',
    'J............#.............J',
    'J...####################..,J',
    'J.......#....#..w.......u..J',
    'J.T........p.#.......w.....J',
    'J....w.......#.l.......F...J',
    'J...r........#......x......J',
    'JsscsssssssgggggssssssssscsJ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  // Buildings: id from data/buildings.js, top-left cell.
  buildings: [
    { id: 'main_house', x: 11, y: 2 },
    { id: 'kitchen', x: 4, y: 3 },
    { id: 'garden', x: 19, y: 3 },
    { id: 'bamboo', x: 3, y: 9 },
    { id: 'cowshed', x: 21, y: 9 },
    { id: 'market', x: 7, y: 13 },
  ],
  objects: [
    { type: 'pond', x: 17, y: 13 },
    { type: 'boat', x: 12, y: 17 },
  ],
  start: { x: 13, y: 8 },
  // Where decorations may be placed: any grass/dirt/brick cell that's free.
  decorTiles: ['grass', 'dirt', 'brick', 'sand'],
};
