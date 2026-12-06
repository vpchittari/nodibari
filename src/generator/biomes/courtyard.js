// Inner courtyard (uthon) after the monsoon: brick paving, weeds, puddles.
export default {
  id: 'courtyard',
  outdoor: true,
  floor: { base: 'brick', patches: [{ tile: 'grass', count: 4, radius: 2 }] },
  clutter: [
    { type: 'weeds', w: 6 },
    { type: 'leaves', w: 5 },
    { type: 'puddle', w: 3 },
    { type: 'branch', w: 3 },
    { type: 'vines', w: 2 },
    { type: 'rocks', w: 2 },
    { type: 'bush', w: 2 },
    { type: 'banana_plant', w: 1 },
  ],
  wallClutter: [],
  edgeScenery: [{ type: 'tree_mango', w: 1 }, { type: 'tree_coconut', w: 1 }],
  edgeCount: [1, 2],
  chests: [0, 1],
  digSpots: [1, 2],
  density: 0.5,
  boundary: 'hedge',
  mist: 0x8f9a8a,
};
