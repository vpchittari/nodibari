# Adding objects, items and biomes

## A new clearable object (e.g. a fallen statue)

1. **Art.** Either draw it in an art file (`src/art/*.js`), or drop a PNG in
   `assets/sprites/` and add to `src/assets/manifest.js`:

   ```js
   obj_statue: { path: 'assets/sprites/statue.png', w: 64, h: 110 },
   ```

2. **Define it** in `src/data/objects.js`:

   ```js
   statue: { name: 'Fallen Statue', sprite: 'obj_statue', interact: 'clear',
             cost: 'large', taps: 2, tags: ['stone', 'clutter'], drops: 'clutter_stone', verb: 'Lift' },
   ```

   - `cost`: tier name (`tiny 2`, `small 4`, `medium 7`, `large 11`, `huge 15`,
     `giant 25` — in `config/balance.js`) or a number.
   - `taps`: number of taps to clear it (cost per tap).
   - `size: [2, 1]` for objects wider than one cell.
   - `tags`: let missions say "clear 5 stone".
   - `drops`: a loot table id from `src/data/lootTables.js`.
   - `flat: true` for things lying on the floor; `blocks: false` to walk over it.
   - `requires: { item: 'machete' }` to need a tool.

3. **Use it.** Add `{ type: 'statue', w: 2 }` to a biome's `clutter` list (it then
   appears in generated maps), or place it by hand with `brief.place` /
   `brief.overrides.add`.

## Interaction types

`clear` · `chest` (loot reveal) · `dig` (treasure spot) · `pickup` (`gives: { item: 1 }`) ·
`talk` (NPC) · `station` (chapter story object) · `door` · `building` · `boat` · `none`.

Add new ones in `src/systems/interactions.js`:

```js
HANDLERS.pray = async ({ scene, obj }) => { /* walk is already done */ };
```

## A new item

`src/data/items.js`:

```js
clay_idol: { name: 'Clay Idol', category: 'special', icon: 'item_clay_idol', desc: '…' },
```

Food needs `energy: 50`. Sellable things need `sell: 5`.

## A new treasure set

Add the pieces as `category: 'collectible'` items, then in `src/data/collections.js`:

```js
river_shells: { name: 'River Shells', desc: '…', pieces: ['shell_a', …], reward: { coins: 200, pearls: 4 } },
```

List it in a chapter's `collections: [...]` so it can drop there.

## A new biome (kind of area)

Copy `src/generator/biomes/garden.js`, change it, and add it to
`src/generator/biomes/index.js`.

```js
export default {
  id: 'snowfield',
  outdoor: true,
  floor: { base: 'snow', patches: [{ tile: 'ice', count: 3, radius: 2 }] },
  clutter: [{ type: 'snowdrift', w: 5 }, { type: 'frozen_log', w: 2 }],
  edgeScenery: [{ type: 'tree_pine', w: 1 }],
  edgeCount: [2, 4],
  chests: [0, 1], digSpots: [1, 2],
  density: 0.5,
  boundary: 'hedge',
  mist: 0xdfe8ef,
};
```

New floor types (`snow`, `ice`) go in `src/data/tiles.js` with their sprites. New
objects (`snowdrift`…) in `src/data/objects.js`. That's all a Himalayan chapter
needs — the generator, missions and scenes are reused as-is.
