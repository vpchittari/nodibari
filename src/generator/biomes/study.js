// Grandfather's study: books and papers everywhere.
export default {
  id: 'study',
  outdoor: false,
  floor: 'wood',
  clutter: [
    { type: 'papers', w: 6 },
    { type: 'books_stack', w: 5 },
    { type: 'dust', w: 3 },
    { type: 'cobweb', w: 3 },
    { type: 'broken_chair', w: 1 },
    { type: 'lamp_broken', w: 1 },
  ],
  wallClutter: [{ type: 'fallen_shelf', w: 2 }, { type: 'almirah', w: 1 }],
  wallClutterCount: [1, 2],
  chests: [0, 0],
  digSpots: [0, 0],
  density: 0.5,
  mist: 0x2a1d14,
};
