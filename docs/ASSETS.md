# Replacing the art with your own

Everything you see in the world is picked by a **visual key**, the
`sprite` field in the data (for example `obj_crates`, `bld_kitchen`,
`deco_lantern`, `kn_hen`). The game looks for a model in this order:

1. **`ReplicatedStorage/Assets/<key>`**: a Model you made or inserted in Studio.
2. **`src/shared/Visuals/AssetIds.luau`**: an asset id loaded by the server.
3. **`src/shared/Visuals/Builders.luau`**: the built-in blocky placeholder.
4. A pink "? key" box, so a missing model never breaks the game.

## Option 1: a Model in the Assets folder (easiest)

1. In Studio, build a model or insert one from the **Toolbox / Creator
   Store**.
2. Rename the Model to the key, e.g. `obj_crates`.
3. Drag it into **ReplicatedStorage → Assets**.

That's it. The game:

- moves it so its **bottom centre** sits on the object's spot;
- anchors every part;
- sizes nothing for you. One map cell is **4 studs**, so a 1×1 object should
  be about 4×4 studs across and a 3×2 building about 12×8.

The front of the model should face **+Z** (towards the camera).

If you use Rojo, Studio changes to `ReplicatedStorage/Assets` aren't
saved to `src/`. Save the place (or export the models as `.rbxm` files) so
you don't lose them. The Rojo project only creates an empty `Assets`
folder.

## Option 2: asset ids

```lua
-- src/shared/Visuals/AssetIds.luau
return {
	obj_crates = 1234567890,
}
```

Roblox only lets a game load models by id that are **owned by you (the
game's owner) or by Roblox**. For other free models, use Option 1.

## Characters

- **Nila is the player's own Roblox avatar.**
- Other characters (Karim Chacha, Pishima, Hari Kaka) are Roblox R15 rigs
  coloured from `look` in `src/shared/Data/Characters.luau`.
- To replace one, put a Model named `npc_<id>` in `ReplicatedStorage/Assets`
  (e.g. `npc_karim`). Dialogue portraits use the same model.

## Item icons

Items show an emoji until you give them a picture:

```lua
-- src/shared/Data/Items.luau
rice = { name = "Rice", icon = "🍚", image = "rbxassetid://1234567890", ... },
```

Upload the image in **Creator Hub → Creations → Development Items →
Decals** (or the Asset Manager in Studio) and copy its id.

## Ground, walls and water

Floor tiles are coloured parts, one per cell. Their colour and Roblox
material come from `src/shared/Data/Tiles.luau`. Water uses Roblox Terrain
water. Change a tile's `material` (e.g. `"Cobblestone"`, `"WoodPlanks"`)
or `color` there.

## Every key in the game

Run this in the Studio command bar to list all keys and whether each has a
custom model:

```lua
local B = require(game.ReplicatedStorage.Shared.Visuals.Builders).builders
local A = game.ReplicatedStorage.Assets
local keys = {}
for k in B do table.insert(keys, k) end
table.sort(keys)
for _, k in keys do print(k, A:FindFirstChild(k) and "custom" or "built-in") end
```
