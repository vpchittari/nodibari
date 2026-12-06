// Muddy riverbank: sand and dirt, logs, puddles, broken carts.
export default {
  id: 'riverbank',
  outdoor: true,
  floor: { base: 'sand', patches: [{ tile: 'dirt', count: 3, radius: 2 }, { tile: 'grass', count: 2, radius: 2 }] },
  clutter: [
    { type: 'puddle', w: 5 },
    { type: 'branch', w: 3 },
    { type: 'rocks', w: 3 },
    { type: 'weeds', w: 3 },
    { type: 'log', w: 2 },
    { type: 'hay', w: 2 },
    { type: 'broken_cart', w: 1 },
    { type: 'basket', w: 1 },
  ],
  edgeScenery: [{ type: 'tree_coconut', w: 2 }, { type: 'tree_banyan', w: 1 }],
  edgeCount: [1, 3],
  chests: [0, 1],
  digSpots: [2, 3],
  density: 0.45,
  boundary: 'fence',
  mist: 0x8f9a8a,
};
