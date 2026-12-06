// Front verandah of an old Bengali house: red-oxide floor, dusty.
export default {
  id: 'verandah',
  outdoor: false,
  floor: 'redfloor',
  clutter: [
    { type: 'dust', w: 6 },
    { type: 'cobweb', w: 4 },
    { type: 'lamp_broken', w: 2 },
    { type: 'clay_pots', w: 3 },
    { type: 'basket', w: 2 },
    { type: 'broken_chair', w: 2 },
    { type: 'leaves', w: 2 },
  ],
  wallClutter: [{ type: 'crates', w: 2 }, { type: 'charpai', w: 1 }],
  chests: [0, 0],
  digSpots: [0, 0],
  density: 0.45,
  mist: 0x2a1d14,
};
