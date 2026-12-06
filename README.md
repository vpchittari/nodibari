# Monsoon Trails

A click-to-play adventure game in the style of expedition/homestead games, set in
**Dhaka, Bengal, in 1896**. Nila Basak comes home to her family's riverside house on
the Buriganga, restores it, and follows her grandfather's chronicle across South Asia.

- **Tap to play.** Tap an object and Nila walks over and works on it. Tap several in
  a row to queue them. Drag to look around; pinch or scroll to zoom.
- **Home base (Nodi Bari).** Restore buildings, collect bamboo, tea and milk, cook
  food for energy in the Rannaghor, buy decorations at the Haat and drag them into
  place (decorations add max energy).
- **Chapters (expeditions).** A story told through missions. Chapter 1 *The House on
  the Buriganga* is the tutorial: clean the rooms, find 8 chronicle pages, bind the
  book (drag and drop), and read the history of Dhaka.
- **Festival event: Nabanna — The New Rice Festival.** A one-off event beside the
  story (★ on the journey map, opens after Chapter 1). Two locations — the Village
  Fields and the Sugarcane Maze — with 12 quests, 2 major goals, 6 tasks, clearing
  rewards, a village kitchen, a move tool (carry rice pots and chicks), and a
  festival stage at home you decorate with Harvest Lanterns. Its art is made from
  free Kenney 3D models (see `docs/KENNEY_3D.md`).
- **Treasure.** Chests (open with a loot reveal), dig spots, rare collection pieces
  (*Coins of Jahangirnagar*, *Woven Air* muslin swatches).
- **Energy.** 300 max to start, +1 every 15 s, food can take you above max, and each
  mission costs roughly one bar. All numbers are in `src/config/balance.js`.

Plain JavaScript, no build step. Uses [Phaser 3](https://phaser.io) (open source, MIT)
for the map. Everything else is small, separate files.

---

## Playing

### On your Mac
Browsers won't run games straight from a file, so the game needs a tiny local server.

**Easiest:** double-click `start-mac.command`. A Terminal window opens and the game
opens in your browser at `http://localhost:8123`. Leave the window open while playing.

> macOS blocks scripts downloaded from the internet that aren't signed by an Apple
> developer ("Apple could not verify…"). The script only starts a local web server.
> To allow it: **System Settings → Privacy & Security**, scroll down, click
> **Open Anyway** next to the start-mac.command message, then double-click it again.
> Or skip the script and use the two Terminal commands below.

**Or in Terminal:**

```bash
cd path/to/monsoon-trails
```

```bash
python3 -m http.server 8123
```

Then open http://localhost:8123 in Safari or Chrome.

### On your iPad (free hosting)
The iPad needs the game on the web. Two free options:

1. **Netlify Drop (no account setup, 1 minute):** go to https://app.netlify.com/drop
   on your Mac and drag the whole `monsoon-trails` folder onto the page. You get a
   link. (Make a free account so the link stays up.)
2. **GitHub Pages:** create a repository, upload the folder's contents, then
   Settings → Pages → deploy from the `main` branch.

On the iPad, open the link in Safari → Share → **Add to Home Screen**. It then opens
full-screen like an app.

### Moving your save between Mac and iPad
Progress is saved in each browser separately. In the game: **Settings → Copy save
code**, then on the other device **Settings → paste → Load**.

### Test tools
Add `?debug=1` to the address (e.g. `http://localhost:8123/?debug=1`) to get extra
buttons in Settings: +energy, +coins, +materials, level up, complete current quest.

---

## Folder map

```
index.html                 the page (loads Phaser + src/main.js)
start-mac.command          double-click to play on a Mac
css/main.css               HUD, dialogue, toasts, loader
css/panels.css             popups: bag, kitchen, shop, puzzles, journey map…
lib/phaser.min.js          Phaser 3.90 (game engine)
assets/sprites/            put YOUR sprite PNGs here (see docs/ART_GUIDE.md)
tools/map-generator.html   preview / export generated chapter maps
tools/sprites.html         catalogue of every sprite key
tools/render-3d.html       turn 3D models (.glb) into game sprites
tools/kenney-sprites.js    which Kenney models make which sprites
tools/models/              the Kenney 3D models used (CC0)
assets/kenney/             sprites rendered from those models
docs/                      how-to guides (below)

src/
  main.js                  starts everything, wires HUD buttons to panels
  config/
    balance.js             ALL gameplay numbers (energy, costs, xp, rewards)
    settings.js            switches: weekly expeditions, zoom, debug…
  core/                    small helpers with no game rules
    state.js               save data + save/load/export
    events.js              event bus (how systems talk to each other)
    rng.js  time.js  audio.js  display.js
  data/                    WHAT exists — edit these to add content
    items.js               every item (materials, food, keys, collectibles)
    objects.js             every map object (clutter, chests, NPCs, doors…)
    lootTables.js          drops from clutter and chests
    collections.js         treasure sets
    buildings.js           home buildings: costs, levels, production
    recipes.js             kitchen recipes
    decorations.js         decorations + market goods
    homebase.js            home map (an ASCII picture you can edit)
    homeTasks.js           home quest line + home dialogue
    tiles.js  characters.js
  systems/                 HOW things work — game rules, one topic per file
    energy.js  inventory.js  progression.js  rewards.js  loot.js
    missions.js            mission tracking (any track: home or a chapter)
    objectives.js          objective types (clear, collect, talk, puzzle…)
    interactions.js        what tapping each kind of object does
    story.js               dialogues, NPCs, stations, popups in order
    conditions.js          "when" checks used in chapter data
    buildings.js  collections.js  expeditions.js  daily.js
  generator/               the automatic map generator
    generateMap.js         brief -> map (calls the steps below)
    layout.js              step 1: place zones, walls, doors
    populate.js            step 2: fill zones (each step its own function)
    budget.js              step 3: cap energy needed per zone
    exportMap.js           save as map.js / text preview
    biomes/                what each kind of area contains
  world/                   drawing and moving on the map (Phaser)
    WorldMap.js            grid logic: walkable, reachable, fog, paths
    WorldView.js           draws tiles, objects, mist
    Avatar.js  CameraControls.js
  scenes/
    BootScene.js           loads sprites
    WorldScene.js          shared: tap → walk → interact queue
    HomeScene.js           home base + decorating
    ChapterScene.js        plays ANY chapter from its data file
  ui/                      HTML interface
    hud.js  modal.js  toast.js  fly.js  drag.js  dom.js
    panels/                one file per popup
    puzzles/               drag-and-drop puzzle types (sort, sequence)
  art/                     every sprite, drawn as SVG in code
    lib.js                 shared art helpers + palette
    tiles.js interior.js nature.js buildings.js decorations.js characters.js items.js fx.js
  assets/
    manifest.js            list your own PNG sprites here
    sprites.js             sprite lookup / loading
  chapters/
    index.js               list of chapters, in order
    ch01_buriganga/        chapter.js (data) + story.js (dialogue, book)
    ev_nabanna/            festival event: chapter.js, content.js, story.js
    ch02_calcutta/         "coming soon" placeholder
```

**Rule of thumb:** `data/` and `chapters/` say *what* is in the game; `systems/` say
*how it works*; `ui/`, `world/`, `scenes/` *show* it. To change content you almost
never need to touch `systems/`.

---

## Common changes (and which file)

| I want to… | Edit |
|---|---|
| More energy / faster refill / cheaper objects | `src/config/balance.js` |
| Add an item | `src/data/items.js` |
| Add a clearable object or chest type | `src/data/objects.js` (+ a biome) — see `docs/ADDING_OBJECTS.md` |
| Change what drops | `src/data/lootTables.js` |
| Add a recipe | `src/data/recipes.js` |
| Add a decoration | `src/data/decorations.js` |
| Change building costs / production | `src/data/buildings.js` |
| Rearrange the home base | `src/data/homebase.js` (ASCII map) |
| Add a chapter | `src/chapters/` — see `docs/ADDING_CHAPTERS.md` |
| Add a festival event (two levels, goals, tasks, move tool…) | copy `src/chapters/ev_nabanna/` — see `docs/EVENTS.md` |
| Use Kenney / other 3D models | `tools/render-3d.html` — see `docs/KENNEY_3D.md` |
| Turn on event dates | the event's `chapter.js` → `event.enforceDates: true` |
| Use my own drawing for a sprite | `assets/sprites/` + `src/assets/manifest.js` — see `docs/ART_GUIDE.md` |
| Turn on weekly expeditions | `src/config/settings.js` → `weeklyExpeditions.enabled: true` |
| New kind of mission objective | `src/systems/objectives.js` |
| New kind of tap interaction | `src/systems/interactions.js` |
| New puzzle type | `src/ui/puzzles/` |

## How the pieces talk (events)

Systems don't call each other directly; they announce things on the event bus
(`src/core/events.js`) and whoever cares listens. Missions, for example, listen for:

`object:cleared`, `item:gained`, `npc:talked`, `puzzle:solved`, `book:read`,
`building:restored`, `building:upgraded`, `food:cooked`, `food:eaten`,
`decor:placed`, `door:opened`, `chest:opened`, `flag:set`.

Others: `mission:started`, `mission:completed`, `track:completed`,
`chapter:completed`, `level:up`, `energy:changed`, `wallet:changed`,
`inventory:changed`, `rewards:granted`.

## Saves and editing chapters

Each chapter's save records which objects (by id) are cleared. Ids come from the
generator, so **if you change a chapter's brief or seed, start that chapter fresh**
(Settings → Start a new game, or in the browser console:
`localStorage.clear()`). Content added to *other* files doesn't affect saves.

## Credits & licences
- Phaser 3 — MIT licence (`lib/PHASER-LICENSE.md`).
- three.js — MIT licence (`lib/three/LICENSE`), used only by the 3D-to-sprite tool.
- Kenney asset packs (Nature, Survival, Food, Furniture, Fantasy Town, Cube Pets,
  Mini Characters) — CC0, https://kenney.nl (licences in `tools/models/*/`).
- All art in `src/art/` is drawn in code for this project.
- History in the chronicle is simplified for the game; places and dates (Jahangirnagar
  1610, Bara Katra, Lalbagh Fort, the Armenian Church 1781, Dhaka muslin) are real.
