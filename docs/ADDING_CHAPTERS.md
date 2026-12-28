# Adding a chapter or festival event

A chapter is **one data module**. The engine (`src/server/World/ChapterScene.luau`)
plays any chapter, so you don't write game code: you describe the chapter.

Use `src/shared/Chapters/Ch01Buriganga.luau` (a story chapter) and
`src/shared/Chapters/EvNabanna/` (a 3-level festival event) as templates.

## 1. Create the module and list it

```
src/shared/Chapters/Ch02Calcutta.luau            -- a single file, or
src/shared/Chapters/EvDurgaPuja/init.luau        -- a folder (init + Content + ...)
```

Then add it to `Chapters.list` in `src/shared/Chapters/init.luau`. Remove
`comingSoon = true` from a chapter when it's ready to play.

> Luau note: `type` and `end` are reserved words, so write them as
> `["type"] = "talk"` and `["end"] = "2026-12-02"`.

## 2. The chapter

```lua
return {
	id = "ch02",                    -- unique; never change it after release (saves use it)
	number = 2,
	title = "The Potters of Kumartuli",
	region = "Calcutta",
	blurb = "One or two sentences for the journey list.",
	collections = { "mughal_coins" },   -- treasure sets that can drop here
	introDialogue = "intro",
	completeFlag = "ch02_complete",
	completeRewards = { coins = 200, pearls = 5, xp = 150 },
	completeDialogue = "finale",

	brief = { ... },     -- the map (section 3)
	missions = { ... },  -- the story (section 4)
	stations = { ... },  -- story objects (section 5)
	npcs = { ... },      -- who says what (section 6)
	puzzles = { ... },   -- drag-and-drop puzzles (section 7)
	dialogues = { ... }, books = { ... },   -- the text (section 8)
}
```

A chapter can also bring its own content, which is merged into the game when it
loads: `objects`, `items`, `biomes`, `decorations`, `buildings`, `characters`,
`loot` and `homeBuildings`. See `EvNabanna/Content.luau`.

## 3. The map brief (map generator)

You list areas, story objects and hidden items. The generator
(`src/shared/Generator`) builds the rooms, walls, doors, clutter, treasure and
energy costs. The same brief and seed always give the same map.

```lua
brief = {
	seed = "kumartuli-1",
	startZone = "ghat",
	zones = {
		{ id = "ghat", name = "Kumartuli Ghat", biome = "riverbank", size = "medium" },
		{ id = "lane", name = "Potters' Lane", biome = "garden", size = { 12, 7 }, attach = "east", unlock = { mission = "m1" } },
		{ id = "studio", name = "Clay Studio", biome = "workshop", size = "small", attach = "south", unlock = { mission = "m2" } },
	},
	place = {
		{ object = "npc_bimala", zone = "studio", id = "bimala", at = "center" },
		{ object = "chest_ornate", zone = "studio" },
	},
	hide = {
		{ item = "clay_idol", zone = "lane", count = 3 },
	},
},
```

- `size`: `"small"` (7×5), `"medium"` (9×7), `"large"` (12×9), or `{ w, h }` in cells.
- `attach`: which side of the previous zone (or of `from = "zoneId"`) it goes on.
- `unlock`: the door into this zone opens after a mission and/or with an item.
- `budget`: `1` means a zone costs about 1.2 full energy bars to clear; `0.5` is half that.
  The generator scales costs down so no mission needs a huge amount of energy.
- `density`: how cluttered the zone is, from 0.3 (sparse) to 0.7 (packed).
- `at` for placed objects: `"wall"`, `"near_start"`, `"center"`, `"edge"`,
  `"near_exit"`, or `{ x = 2, y = 3 }` inside the zone.

How it works, step by step (each step is its own function):

1. **Layout**: zones become rectangles with walls/hedges and doors.
2. **Populate**: floor patches, your `place` list, wall furniture, edge
   scenery, treasure, clutter, extra objects for "clear N …" objectives, and
   hidden items.
3. **Budget**: energy costs are scaled to the zone's budget.
4. **Overrides**: your hand edits:
   ```lua
   overrides = {
   	add = { { ["type"] = "chest_brass", zone = "hall", x = 2, y = 3 } },
   	remove = { "hall-14" },
   	edit = { ["hall-7"] = { hides = { item = "brass_key", qty = 1 } } },
   },
   ```
5. **Validate**: checks that every floor cell can be reached.

**Preview a map** in the Studio command bar:

```lua
local S = game.ReplicatedStorage.Shared
local Chapters = require(S.Chapters)
local G = require(S.Generator)
local ch = Chapters.get("ch01")
local map = G.generate(ch.brief, Chapters.allMissions(ch))
print(G.toAscii(map)) print(table.concat(map.meta.warnings, "\n"))
```

**Hand-made map:** give a level `map = { width, height, tiles, objects, zones, start }`
instead of a `brief`, and the game uses it as is.

## 4. Missions

```lua
missions = {
	{
		id = "m1", title = "Off the Steamer",
		desc = "Short line shown in the quest log.",
		objectives = {
			{ ["type"] = "talk", npc = "boatman", text = "Ask the boatman for directions" },
			{ ["type"] = "clear", tag = "plant", zone = "ghat", count = 6, text = "Clear the overgrown steps" },
			{ ["type"] = "collect", item = "clay_idol", count = 3, text = "Find 3 clay idols" },
		},
		rewards = { coins = 50, xp = 40, items = { rope = 2 } },
		startDialogue = "m1_start", -- optional
		endDialogue = "m1_end",     -- optional
	},
}
```

Missions run in order. Add `requires = { "m1", "m2" }` to make one wait for
several. The objective types are listed at the top of
`src/server/Game/Objectives.luau`. A `clear` objective with a `zone` makes the
generator *guarantee* enough of those objects in that zone.

## 5. Stations (story objects you use)

```lua
stations = {
	wheel = {
		{ when = { missionActive = "m3" }, puzzle = "pot_sort", onSolve = { flag = "pots_done" } },
		{ when = { missionActive = "m4" }, needs = { clay = 5 }, needsText = "I need 5 clay.", dialogue = "wheel_story" },
		{ when = { flag = "book_found" }, read = "diary" },
		{ say = { who = "nila", text = "A potter's wheel." } }, -- fallback
	},
},
```

The first matching entry wins. `onSolve` can `consume` items, `give` items,
set a `flag`, and `done = true` switches the object to its `doneSprite`.
Conditions: `missionActive`, `missionDone`, `flag`, `notFlag`, `hasItem`, `level`.

## 6. Characters

Add the NPC object to `objects` (`npc_bimala = { name = ..., sprite = ..., interact = "talk", npc = "bimala" }`)
and the character to `characters` (`bimala = { name = "Bimala", look = { skin, shirt, pants, hair } }`).
Then say what they say:

```lua
npcs = {
	bimala = {
		{ when = { missionActive = "m4" }, dialogue = "bimala_m4" },
		{ needs = { clay_idol = 3 }, consume = { clay_idol = 3 }, give = { brass_key = 1 }, dialogue = "bimala_thanks" },
		{ dialogue = "bimala_idle" },
	},
},
```

Characters with a pending `talk` or `give` objective get a "❗" marker.

## 7. Puzzles

```lua
puzzles = {
	pot_sort = { ["type"] = "sort", title = "Sort the pots", intro = "…",
		bins = { { id = "big", label = "Big pots", icon = "item_bin_basket" } },
		items = { { icon = "item_spool", bin = "big" } } },
	letter = { ["type"] = "sequence", title = "Rebuild the letter", intro = "…",
		pieces = { { label = "A" }, { label = "B" } }, pieceIcon = "item_page",
		finalDrag = { icon = "item_silk_cord", label = "Tie it together" }, resultIcon = "item_chronicle" },
},
```

Puzzle pictures are emoji, mapped in `src/client/UI/Puzzles/Drag.luau` (`Drag.ICONS`).

## 8. Story text

```lua
dialogues = {
	intro = { { who = "narrator", text = "…" }, { who = "nila", text = "…" } },
	gift = { lines = { ... }, rewards = { items = { cha = 2 } }, flag = "got_gift" },
},
books = { diary = { title = "…", pages = { { heading = "…", text = "…" } } } },
```

## Festival events

An event is a chapter with `type = "event"`:

```lua
["type"] = "event",
requires = "ch01",   -- chapter that must be finished first
event = { start = "2026-11-19", ["end"] = "2026-12-02", enforceDates = false },
levels = {
	{ id = "fields", name = "Village Fields", brief = { ... }, clearRewards = { { pct = 50, rewards = { ... } } } },
	{ id = "maze", name = "Sugarcane Maze", introDialogue = "maze_intro", brief = { ... } },
},
goals = { ... },  -- big optional objectives (all available at once)
tasks = { ... },  -- small optional objectives
```

Each level has its own map and its own save. To move between levels, use an object
with `interact = "travel"`, placed with `props = { to = "maze" }`, or a `repair` object with
`afterRepair = "travel"` (fix the bridge, then cross it).

Event objects (in `Content.luau`):

| interact | what it does | key fields |
|---|---|---|
| `repair` | fix it; stays on the map fixed | `cost`, `needs`, `repairedSprite`, `afterRepair` |
| `harvest` | tap several times for items | `uses`, `gives`, `keepWhenDone`, `spentSprite` |
| `project` | build in stages (panel) | `stages = { { label, needs, energy, sprite, rewards } }` |
| `carry` | pick up (move tool) | `target = "nest_area"` |
| `dropzone` | where carried things go | `size = { 3, 2 }`, `hint` |
| `craft` | crafting station (panel) | `recipes = { { id, gives, needs, seconds } }` |
| `clear` + `payWith` | costs an item instead of energy | `payWith = { banana = 1 }` |

Zones can have `boundary = "water"` (a stream around them) and a `gate` that
sets how the way in looks:

```lua
gate = { closed = "kn_bridge_broken", open = "kn_bridge", cost = 15, name = "Broken Bridge", verb = "Fix", overWater = true }
```

## Testing

- In Studio, **⚙️ Settings** has testing buttons, including **Finish quest**.
- If you change a brief or seed after playing, start from a fresh save
  (**Settings → Start a new game**), because saved object states belong to the old map.
