# Nodi Bari — a Roblox adventure in old Bengal

Nila comes home to **Nodi Bari**, her family's house on the Buriganga in
Dhaka, 1896. She clears it up, restores the buildings, cooks, decorates,
and sets out on story chapters across Bengal to find the family chronicle.

This is the **Roblox version** of the game. The original web version (Phaser)
is kept on the [`web-game`](../../tree/web-game) branch.

- **Tap to play.** Tap something and your avatar walks there and uses it:
  clear clutter, repair bridges, talk to people, open chests.
- **Home base.** Restore the kitchen, bamboo grove, garden, cowshed and
  market. Cook food for energy and decorate the yard.
- **Story chapters.** Chapter 1, *The House on the Buriganga*, and the
  festival event *Nabanna* (a 3-level harvest story with a hen, a maze
  and a feast). Missions, side goals, puzzles, a book to read and
  clearing rewards.
- **Treasure.** Loot chests, dig spots and two collections: Mughal coins
  and muslin swatches.
- **Fake-2D look.** The camera is far away with a very narrow field of
  view, so the 3D world looks like a flat, painted map seen at an angle.
  Drag to pan; pinch or scroll to zoom.
- **Play on Mac and iPad** through the Roblox app. Progress is saved to the
  player's Roblox account.

## Open it in Roblox Studio

**Quickest way.** Open `NodiBari.rbxlx` (in this folder) in Roblox Studio and
press **Play**.

**Editing the code with Rojo (recommended).** The code in `src/` is the
source of truth. [Rojo](https://rojo.space) syncs it into Studio live:

```bash
rojo serve
```

Then, in Studio, open the Rojo plugin and click **Connect**. To rebuild the
place file:

```bash
rojo build -o NodiBari.rbxlx
```

### One-time Studio settings

1. **Game Settings → Security → Enable Studio Access to API Services.**
   Without it the game still runs, but nothing is saved.
2. **Game Settings → Places → Max Players = 1.** Nodi Bari is a
   single-player game: each player gets their own server.
3. **File → Publish to Roblox.** Then you can play it from the Roblox app
   on your Mac and iPad, signed in with the same account.

## How the code is organised

```
src/
  shared/          ReplicatedStorage.Shared: data and rules both sides use
    Data/          items, objects, buildings, recipes, decorations, collections,
                   the home layout (ASCII picture), home tasks, characters, tiles
    Chapters/      one module per chapter or event (story, missions, maps)
    Generator/     builds chapter maps from a "brief" (zones, objectives, rewards)
    Config/        Balance (energy, XP, costs) and Settings (feature switches)
    Util/          WorldMap (walkability, reach, paths, fog), Rng
    Visuals/       turns a visual key ("obj_crates") into a 3D model
      Builders     the built-in blocky placeholder models
      AssetIds     use Roblox asset ids instead
    Remotes        the client <-> server connections
  server/          ServerScriptService.Server
    Game/          the rules: energy, inventory, missions, story,
                   interactions, loot, buildings, daily gift, expeditions
    World/         scenes (home and chapters), renderer, NPC rigs
    Actions        everything the UI can ask the server to do
    Main           player sessions, saving and sending data to the UI
    Persistence    DataStore saving
  client/          StarterPlayerScripts.Client
    Camera2D       the fake-2D camera
    Input          taps go to the server; drags move the camera
    Walker         walks your avatar along the server's path
    UI/            HUD, dialogue, panels, puzzles, decorate mode (built in code)
```

The server owns the game: it decides what a tap does, checks costs, gives
rewards and saves. The client only draws the interface and walks the
avatar. Each file does one job, so you can change one piece (a panel, a
building, a chapter) without touching the rest.

## Making it yours

- **Art.** Every model and NPC can be swapped without touching code. Put
  a Model named after its key in `ReplicatedStorage/Assets`. See
  [docs/ASSETS.md](docs/ASSETS.md).
- **Item icons.** Set `image = "rbxassetid://…"` on an item in
  `src/shared/Data/Items.luau`. Until then the game shows its emoji.
- **New chapters and events.** See [docs/ADDING_CHAPTERS.md](docs/ADDING_CHAPTERS.md).
- **Balance.** Energy max, regeneration speed, costs and XP are in
  `src/shared/Config/Balance.luau`.
- **Weekly expeditions** (chapters opening one per week) are built but
  switched off in `src/shared/Config/Settings.luau`.
- **Testing shortcuts.** In Studio, **⚙️ Settings** has buttons for +500
  energy, coins, level up, materials and finishing a quest.

## Checks

```bash
selene src                       # lint (needs roblox.yml: `selene generate-roblox-std`)
rojo build -o NodiBari.rbxlx     # make sure the project builds
```

The game rules (missions, interactions, story, loot, the map generator)
were tested headlessly by playing Chapter 1 and the whole Nabanna event
from start to finish.
