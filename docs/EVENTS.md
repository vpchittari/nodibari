# Festival events (like the Nabanna festival)

A festival event is a chapter with `type: 'event'`. It sits beside the main story
on the journey map (orange ★ pin) and can have everything a Klondike-style event
has. The whole Nabanna event lives in one folder:

```
src/chapters/ev_nabanna/
  chapter.js   levels, quests, goals, tasks, who says what
  content.js   the event's own objects, items, biomes, decorations, home building
  story.js     dialogue
```

Copy that folder to make the next event, then add it to `src/chapters/index.js`.

## Event settings

```js
type: 'event',
requires: 'ch01',            // chapter that must be finished first
event: { start: '2026-11-19', end: '2026-12-02', enforceDates: false },
completeRewards: { coins: 300, pearls: 8, decor: { hen_coop: 1 } },
```

Set `enforceDates: true` to open the event only between the dates.

## Several levels (locations)

```js
levels: [
  { id: 'fields', name: 'Village Fields', brief: { ... }, clearRewards: [...] },
  { id: 'maze', name: 'Sugarcane Maze', introDialogue: 'maze_intro', brief: { ... } },
],
```

Each level is its own generated map with its own save. Move between them with an
object whose interaction is `travel` and `props: { to: 'maze' }` — or a `repair`
object with `afterRepair: 'travel'` (fix the bridge first, then cross it).

## Gates between areas

In a zone, `gate` sets how the way in looks and costs:

```js
{ id: 'orchard', ..., boundary: 'water',
  unlock: { mission: 'n4' },
  gate: { closed: 'kn_bridge_broken', open: 'kn_bridge', cost: 15, name: 'Broken Bridge', verb: 'Fix', overWater: true } }
```

`boundary: 'water'` surrounds the zone with a stream. `open: null` removes the gate
once opened (fallen trees). A `<sprite>_v` version is used on side walls if it exists.

## Quests, goals and tasks

- `missions` — the main story, in order.
- `goals` — big optional objectives (all available at once).
- `tasks` — small optional objectives (all available at once).

All three use the same format. New objective types for events:

| type | example |
|---|---|
| `repair` | `{ type: 'repair', object: 'nb_fence', count: 6 }` |
| `harvest` | `{ type: 'harvest', tag: 'sheaf', count: 3 }` |
| `project` | `{ type: 'project', object: 'nb_table' }` |
| `move` | `{ type: 'move', object: 'nb_chick', target: 'nest_area', count: 5 }` |
| `give` | `{ type: 'give', npc: 'hari', item: 'new_paddy' }` |
| `craft` | `{ type: 'craft', item: 'payesh' }` |

## New kinds of objects (in content.js)

| interact | what it does | key fields |
|---|---|---|
| `repair` | fix it; stays on the map fixed | `cost`, `needs: { tools: 1 }`, `repairedSprite` (`null` = disappears), `afterRepair: 'craft' \| 'travel'` |
| `harvest` | tap several times for items | `uses`, `gives: { coconut: 2 }`, `keepWhenDone` |
| `project` | fill in stages | `stages: [{ label, needs, energy, sprite, rewards }]` |
| `carry` | pick up (move tool) | `target: 'nest_area'`, optional `lock: { mission }` |
| `dropzone` | where carried things go | `size: [2, 2]`, `props: { hint }` |
| `craft` | crafting station | `recipes: [{ id, gives, needs, seconds }]` |
| `clear` + `payWith` | costs an item instead of energy | `payWith: { banana: 1 }` |
| `chest` + `gives` | fixed contents | `gives: { harvest_lantern: 7 }` |

A character can take items: in `npcs`, give an entry `needs`, `consume`, `give`
(see Hari Kaka in `chapter.js`).

## Placing things

```js
place: [
  { object: 'nb_fence', zone: 'paddy', id: 'fence', count: 6, at: 'wall' },
  { object: 'nb_dropzone', zone: 'entry', id: 'gate_area', at: 'near_exit', props: { hint: '…' } },
]
```

`at`: `'wall'` (back row), `'edge'`, `'center'`, `'near_start'`, `'near_exit'` (by the
door out of the zone), or `{ x, y }`. `count` places several (ids `fence-1`, `fence-2`…).

## Clearing rewards

```js
clearRewards: [
  { pct: 20, rewards: { coins: 60 } },
  { pct: 100, title: 'A harvest cart for home', rewards: { decor: { harvest_cart: 1 } } },
],
```

Clearing counts every clearable object (clutter, harvest sources, chests…) in the level.

## Festival building at home

In `content.js`, a building with `feature: 'project'`, `requiresFlag` (when it
appears), `stages` (lanterns needed + gift per stage), `stageSprites` and
`completeEffects: { maxEnergy: 30 }`. `HOME_BUILDINGS` says where it stands on the
home map.

## Mazes

A biome with `maze: { wall: 'nb_cane', spacing: 3, fill: 0.85 }` draws lines of
sugarcane with gaps through the zone. The generator removes any piece that would
cut an area off.
