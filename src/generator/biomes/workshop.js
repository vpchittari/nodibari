// The weaving room (tant ghor): wooden floor, cloth and baskets.
export default {
  id: 'workshop',
  outdoor: false,
  floor: 'wood',
  clutter: [
    { type: 'cloth_pile', w: 5 },
    { type: 'basket', w: 4 },
    { type: 'dust', w: 4 },
    { type: 'cobweb', w: 3 },
    { type: 'crates', w: 2 },
    { type: 'clay_pots', w: 2 },
    { type: 'rug_roll', w: 1 },
  ],
  wallClutter: [{ type: 'fallen_shelf', w: 1 }, { type: 'trunk_big', w: 2 }],
  wallClutterCount: [1, 2],
  chests: [0, 1],
  digSpots: [0, 0],
  density: 0.5,
  mist: 0x2a1d14,
};
