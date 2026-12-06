# Adding a chapter

A chapter is **one data file**. The engine (`scenes/ChapterScene.js`) plays any
chapter. You don't write game code; you describe the chapter.

## 1. Copy the template

```
src/chapters/ch01_buriganga/   ← copy this folder
src/chapters/ch02_calcutta/    ← paste over the placeholder
```

Then in `src/chapters/index.js` make sure it's listed:

```js
import ch02 from './ch02_calcutta/chapter.js';
export const CHAPTERS = [ch01, ch02];
```

Remove `comingSoon: true` from the chapter when it's ready to play.

## 2. Fill in chapter.js

```js
export default {
  id: 'ch02',                 // unique, never change after release
  number: 2,
  title: 'The Potters of Kumartuli',
  region: 'Calcutta',
  blurb: 'One or two sentences for the journey map.',
  mapPos: { x: 0.28, y: 0.62 }, // pin position on the journey map (0..1)
  collections: ['mughal_coins'],  // treasure sets that can drop here
  introDialogue: 'intro',
  completeFlag: 'ch02_complete',
  completeRewards: { coins: 200, pearls: 5, xp: 150 },
  completeDialogue: 'finale',

  brief: { ... },     // the map (step 3)
  missions: [ ... ],  // the story steps (step 4)
  stations: { ... },  // story objects (step 5)
  npcs: { ... },      // who says what (step 6)
  puzzles: { ... },   // drag & drop puzzles (step 7)
  dialogues: DIALOGUES, books: BOOKS,   // from story.js
};
```

## 3. The map brief

You list areas, story objects and hidden items. The generator builds the rooms,
walls, doors, clutter, treasure and energy costs. See `docs/MAP_GENERATOR.md`.

```js
brief: {
  seed: 'kumartuli-1',
  startZone: 'ghat',
  zones: [
    { id: 'ghat',    name: 'Kumartuli Ghat', biome: 'riverbank', size: 'medium' },
    { id: 'lane',    name: 'Potters\' Lane', biome: 'garden',    size: [12, 7], attach: 'east',  unlock: { mission: 'm1' } },
    { id: 'studio',  name: 'Clay Studio',    biome: 'workshop',  size: 'small',  attach: 'south', unlock: { mission: 'm2' } },
    { id: 'house',   name: 'Bimala\'s House',biome: 'hall',      size: 'medium', attach: 'east',  unlock: { item: 'brass_key' } },
  ],
  place: [
    { object: 'npc_bimala', zone: 'house', id: 'bimala', at: 'center' },
    { object: 'chest_ornate', zone: 'studio' },
  ],
  hide: [
    { item: 'clay_idol', zone: 'lane', count: 3 },
    { item: 'brass_key', zone: 'studio', count: 1 },
  ],
},
```

- `size`: `'small'` (7×5), `'medium'` (9×7), `'large'` (12×9), or `[w, h]` in cells.
- `attach`: which side of the previous zone (or of `from: 'zoneId'`) it goes on.
- `unlock`: the door into this zone opens after a mission, and/or with an item.
- `budget`: `1` = a zone costs about 1.2 full energy bars to clear; `0.5` = half that.
- `density`: how cluttered (0.3 sparse – 0.7 packed).

Open `tools/map-generator.html` to preview while you edit.

## 4. Missions

```js
missions: [
  {
    id: 'm1', title: 'Off the Steamer',
    desc: 'Short line shown in the quest log.',
    objectives: [
      { type: 'talk', npc: 'boatman', text: 'Ask the boatman for directions' },
      { type: 'clear', tag: 'plant', zone: 'ghat', count: 6, text: 'Clear the overgrown steps' },
      { type: 'collect', item: 'clay_idol', count: 3, text: 'Find 3 clay idols' },
    ],
    rewards: { coins: 50, xp: 40, items: { rope: 2 } },
    startDialogue: 'm1_start',   // optional
    endDialogue: 'm1_end',       // optional
  },
  ...
]
```

Missions run in order (each starts when the previous finishes). Add
`requires: ['m1', 'm2']` to make one wait for several. Objective types are listed at
the top of `src/systems/objectives.js`. A `clear` objective with a `zone` makes the
generator *guarantee* enough of those objects exist in that zone.

## 5. Stations (story objects you use)

```js
stations: {
  wheel: [   // id of the placed object
    { when: { missionActive: 'm3' }, puzzle: 'pot_sort', onSolve: { flag: 'pots_done' } },
    { when: { missionActive: 'm4' }, needs: { clay: 5 }, needsText: 'I need 5 clay.', dialogue: 'wheel_story' },
    { when: { flag: 'book_found' }, read: 'diary' },
    { say: { who: 'nila', text: 'A potter\'s wheel.' } },   // fallback
  ],
},
```

First matching entry wins. `onSolve` can `consume` items, `give` items, set a `flag`,
and `done: true` swaps the object to its `doneSprite`.
Conditions: `missionActive`, `missionDone`, `flag`, `notFlag`, `hasItem`, `level`.

## 6. Characters

Add the NPC to `src/data/objects.js` (`npc_bimala: { name, sprite, interact: 'talk', npc: 'bimala' }`)
and `src/data/characters.js` (name + portrait). Then:

```js
npcs: {
  bimala: [
    { when: { missionActive: 'm4' }, dialogue: 'bimala_m4' },
    { dialogue: 'bimala_idle' },
  ],
},
```

Characters with a pending `talk` objective automatically get a "!" marker.

## 7. Puzzles

```js
puzzles: {
  pot_sort: { type: 'sort', title: 'Sort the pots', intro: '…',
    bins: [{ id: 'big', label: 'Big pots', icon: 'item_bin_basket' }, …],
    items: [{ icon: 'item_clay', bin: 'big' }, …] },
  letter: { type: 'sequence', title: 'Rebuild the letter', intro: '…',
    pieces: [{ label: 'A', hint: '1' }, …], pieceIcon: 'item_page',
    finalDrag: { icon: 'item_silk_cord', label: 'Tie it together' }, resultIcon: 'item_chronicle' },
},
```

## 8. Story text (story.js)

```js
export const DIALOGUES = {
  intro: [ { who: 'narrator', text: '…' }, { who: 'nila', text: '…' } ],
  gift:  { lines: [ … ], rewards: { items: { cha: 2 } }, flag: 'got_gift' },
};
export const BOOKS = { diary: { title: '…', pages: [{ heading: '…', text: '…' }] } };
```

## 9. Test it

Play with `?debug=1` and use **Settings → Complete current quest** to skip ahead.
If you change the brief/seed after playing, start the chapter from a fresh save.

## More features

Chapters can also have several levels, optional goals and tasks, repairs,
harvesting, a move tool, crafting stations, clearing rewards and their own
objects/items — everything the Nabanna festival uses. See `docs/EVENTS.md`.
