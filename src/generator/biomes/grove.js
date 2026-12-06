// Dense bamboo grove / jungle edge.
export default {
  id: 'grove',
  outdoor: true,
  floor: { base: 'grass', patches: [{ tile: 'dirt', count: 2, radius: 2 }] },
  clutter: [
    { type: 'bamboo_clump', w: 5 },
    { type: 'vines', w: 4 },
    { type: 'bush', w: 3 },
    { type: 'weeds', w: 3 },
    { type: 'log', w: 2 },
    { type: 'leaves', w: 2 },
  ],
  edgeScenery: [{ type: 'tree_banyan', w: 1 }, { type: 'tree_mango', w: 1 }],
  edgeCount: [2, 3],
  chests: [0, 1],
  digSpots: [1, 2],
  density: 0.55,
  boundary: 'jungle',
  mist: 0x8a9886,
};
