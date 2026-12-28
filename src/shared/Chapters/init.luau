-- The list of all chapters and festival events, in order.
--
-- To add a chapter: create a module like Ch02Calcutta.luau (or a
-- folder with init.luau), require it here and add it to the list.
--
-- A chapter can bring its own content, added to the game when it
-- loads: objects, items, biomes, decorations, buildings, characters,
-- loot, homeBuildings = { {id, x, y} }.

local Shared = script.Parent
local Objects = require(Shared.Data.Objects)
local Items = require(Shared.Data.Items)
local Decorations = require(Shared.Data.Decorations).Decorations
local Buildings = require(Shared.Data.Buildings)
local Characters = require(Shared.Data.Characters)
local Loot = require(Shared.Data.Loot)
local HomeMap = require(Shared.Data.HomeMap)
local Biomes = require(Shared.Generator.Biomes)

local Chapters = {}

Chapters.list = {
	require(script.Ch01Buriganga),
	require(script.EvNabanna),
	require(script.Ch02Calcutta),
}

local function merge(into, from)
	for k, v in from or {} do
		into[k] = v
	end
end

for _, ch in Chapters.list do
	merge(Objects, ch.objects)
	merge(Items, ch.items)
	merge(Decorations, ch.decorations)
	merge(Buildings, ch.buildings)
	merge(Characters, ch.characters)
	merge(Loot, ch.loot)
	merge(Biomes, ch.biomes)
	for _, b in ch.homeBuildings or {} do
		local found = false
		for _, x in HomeMap.buildings do
			if x.id == b.id then
				found = true
			end
		end
		if not found then
			table.insert(HomeMap.buildings, b)
		end
	end
end

function Chapters.get(id: string)
	for _, c in Chapters.list do
		if c.id == id then
			return c
		end
	end
	return nil
end

-- Levels of a chapter. One-map chapters have a single level "main".
function Chapters.levelsOf(ch)
	return ch.levels or { { id = "main", name = ch.title, brief = ch.brief, map = ch.map } }
end

-- All missions (main + goals + tasks): the generator reads them.
function Chapters.allMissions(ch)
	local all = {}
	for _, key in { "missions", "goals", "tasks" } do
		for _, m in ch[key] or {} do
			table.insert(all, m)
		end
	end
	return all
end

return Chapters
