// The sitting hall (baithak khana): patterned tiles, old furniture.
export default {
  id: 'hall',
  outdoor: false,
  floor: 'tiled',
  clutter: [
    { type: 'dust', w: 5 },
    { type: 'cobweb', w: 3 },
    { type: 'papers', w: 3 },
    { type: 'broken_chair', w: 3 },
    { type: 'rug_roll', w: 2 },
    { type: 'books_stack', w: 2 },
    { type: 'cloth_pile', w: 2 },
    { type: 'crates', w: 1 },
  ],
  wallClutter: [{ type: 'almirah', w: 2 }, { type: 'fallen_shelf', w: 2 }, { type: 'trunk_big', w: 1 }],
  wallClutterCount: [2, 3],
  chests: [1, 1],
  digSpots: [0, 0],
  density: 0.5,
  mist: 0x2a1d14,
};
