# The map generator

You describe a chapter (zones, story objects, hidden items, missions); the generator
builds the map. It's in `src/generator/` and runs in the browser, so there's nothing
to install.

## Pipeline

`generateMap(brief, missions)` in `generateMap.js` runs these steps, each a separate
function you can reuse or reorder:

1. **Layout** (`layout.js` → `layoutZones`)
   Each zone is a rectangle attached to the side of the previous one. Indoor zones
   get walls, outdoor zones get hedges/fences, and a door goes on the shared edge.
   Doors are locked by the zone's `unlock` (a mission and/or an item).
2. **Populate** (`populate.js`)
   - `placeDoors`, `placeBoundary`, `placeStart`, `reserveDoorways`
   - `paintFloor` — patches (grass in a brick courtyard…)
   - `placeSpecials` — your `place` list (NPCs, stations, chests), at `'wall'`,
     `'near_start'`, `'center'` or `{ x, y }` inside the zone
   - `placeWallClutter` — big furniture against the back wall
   - `placeEdgeScenery` — trees along outdoor edges (never blocks a path)
   - `placeTreasure` — chests and dig spots
   - `placeClutter` — fills the zone to the biome's density
   - `ensureObjects` — guarantees enough objects for "clear N …" objectives
   - `hideItems` — puts your `hide` items under clutter (away from the entrance)
3. **Budget** (`budget.js` → `applyBudget`)
   Adds up the energy to clear each zone and scales costs down if it's over
   `baseMax × zoneBudgetFactor × zone.budget` (default 300 × 1.2 = 360). This is what
   stops a mission needing 1000 energy.
4. **Overrides** — your hand edits (`brief.overrides.add / remove / edit`).
5. **Validate** — every floor cell must be reachable once clutter is cleared.

The same brief and seed always give the same map.

## Previewing

Open `tools/map-generator.html` (with the local server running):
- pick a chapter, change the seed, press **Generate**;
- edit the brief JSON on the left to experiment;
- see the energy each zone needs, warnings, and a picture with hidden items marked `$`.

## Hand-editing a map

When you want full control:
1. In the tool, press **Download map.js**.
2. Put it in the chapter folder (e.g. `src/chapters/ch01_buriganga/map.js`).
3. In `chapter.js`: `import map from './map.js';` and add `map,` to the chapter.

The game now uses your file. It's plain data: `tiles` (rows of floor names),
`objects` (`{ id, type, x, y, zone, cost, hides }`), `zones`, `start`.

## Lighter-touch edits

Keep generating, but tweak with `overrides` in the brief:

```js
overrides: {
  add: [{ type: 'chest_brass', zone: 'hall', x: 2, y: 3 }],  // x,y inside the zone
  remove: ['hall-14'],                                         // ids from the tool
  edit: { 'hall-7': { hides: { item: 'brass_key', qty: 1 } } },
},
```

## Ideas for later

- Generate a brief from a plain list ("a snowy pass, a monastery library, find 5
  prayer flags") with a small script — the brief format is designed for that.
- Sub-rooms inside large zones (split the rectangle in `layout.js`).
