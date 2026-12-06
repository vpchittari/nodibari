// Overgrown garden: grass, bushes, fallen branches.
export default {
  id: 'garden',
  outdoor: true,
  floor: { base: 'grass', patches: [{ tile: 'dirt', count: 3, radius: 2 }] },
  clutter: [
    { type: 'weeds', w: 6 },
    { type: 'bush', w: 4 },
    { type: 'branch', w: 3 },
    { type: 'leaves', w: 3 },
    { type: 'vines', w: 2 },
    { type: 'banana_plant', w: 2 },
    { type: 'log', w: 1 },
    { type: 'hay', w: 1 },
  ],
  edgeScenery: [{ type: 'tree_mango', w: 2 }, { type: 'tree_flame', w: 1 }, { type: 'tree_coconut', w: 1 }],
  edgeCount: [2, 4],
  chests: [0, 1],
  digSpots: [1, 2],
  density: 0.5,
  boundary: 'hedge',
  mist: 0x8f9a8a,
};
