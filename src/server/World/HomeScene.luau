-- Nodi Bari, the home base: buildings, debris to clear, decorations,
-- the boat to the journey map. The layout is the ASCII picture in
-- Shared/Data/HomeMap.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Shared = ReplicatedStorage.Shared
local HomeMap = require(Shared.Data.HomeMap)
local BuildingsData = require(Shared.Data.Buildings)
local Decorations = require(Shared.Data.Decorations).Decorations
local Objects = require(Shared.Data.Objects)
local Balance = require(Shared.Config.Balance)
local Chapters = require(Shared.Chapters)
local Grid = require(Shared.Generator.Grid)
local Scene = require(script.Parent.Scene)
local Game = script.Parent.Parent.Game
local Buildings = require(Game.Buildings)
local Inventory = require(Game.Inventory)
local Story = require(Game.Story)
local Daily = require(Game.Daily)
local Expeditions = require(Game.Expeditions)
local Missions = require(Game.Missions)

local HomeScene = {}

local function decorInst(d)
	local def = Decorations[d.type]
	return { id = d.uid, type = "decor", decor = d.type, x = d.x, y = d.y, size = def.size, sprite = def.sprite, name = def.name, flat = def.flat }
end
HomeScene.decorInst = decorInst

-- Turn the ASCII layout into map data.
function HomeScene.buildMap(s)
	local rows = HomeMap.rows
	local width = 0
	for _, r in rows do
		width = math.max(width, #r)
	end
	local height = #rows
	local tiles = Grid.new(width, height, "grass")
	local objects = {}
	for y = 0, height - 1 do
		local row = rows[y + 1]
		for x = 0, width - 1 do
			local ch = string.sub(row, x + 1, x + 1)
			local L = HomeMap.legend[ch] or HomeMap.legend["."]
			Grid.set(tiles, x, y, L.tile)
			if L.object then
				local def = Objects[L.object]
				table.insert(objects, { id = `h-{x}-{y}`, type = L.object, x = x, y = y, cost = Balance.resolveCost(def and def.cost), scenery = def and def.interact == "none" })
			end
		end
	end
	for _, b in HomeMap.buildings do
		local def = BuildingsData[b.id]
		if def and Buildings.isVisible(s, b.id) then
			table.insert(objects, { id = b.id, type = "building", x = b.x, y = b.y, size = def.size, sprite = Buildings.spriteFor(s, b.id), name = def.name })
		end
	end
	for _, o in HomeMap.objects do
		local inst = table.clone(o)
		inst.id = `{o.type}-{o.x}-{o.y}`
		table.insert(objects, inst)
	end
	for _, d in s.data.home.decor do
		if Decorations[d.type] then
			table.insert(objects, decorInst(d))
		end
	end
	return { width = width, height = height, tiles = tiles, objects = objects, start = HomeMap.start, zones = {} }
end

function HomeScene.refreshBuildings(scene)
	local s = scene.s
	for _, o in scene.world.objects do
		if o.type == "building" then
			local key = Buildings.spriteFor(s, o.id)
			if o.inst.sprite ~= key then
				o.inst.sprite = key
				scene:refreshObject(o)
				scene.renderer:puff(scene.renderer:objectBase(o))
			end
		end
	end
	scene:updateMarkers()
end

-- Can a decoration stand here?
function HomeScene.canPlace(scene, decorType: string, x: number, y: number, ignore): boolean
	local def = Decorations[decorType]
	if not def then
		return false
	end
	for dy = 0, def.size[2] - 1 do
		for dx = 0, def.size[1] - 1 do
			local cx, cy = x + dx, y + dy
			if not scene.world:inside(cx, cy) then
				return false
			end
			if not table.find(HomeMap.decorTiles, scene.world:tileAt(cx, cy)) then
				return false
			end
			local o = scene.world:objectAt(cx, cy)
			if o and o ~= ignore then
				return false
			end
			if scene.cell.x == cx and scene.cell.y == cy then
				return false
			end
		end
	end
	return true
end

function HomeScene.load(s)
	Story.setChapter(s, nil)
	s.data.location = { scene = "home" }
	local scene = Scene.new(s, {
		kind = "home",
		map = HomeScene.buildMap(s),
		store = s.data.home.objects,
		fog = false,
		trackId = "home",
		avatar = s.data.home.avatar,
	})
	scene.onAvatarCell = function(c)
		s.data.home.avatar = { x = c.x, y = c.y }
		s:changed()
	end
	scene.onBuilding = function(obj)
		local def = BuildingsData[obj.id]
		if obj.id == "main_house" and not Buildings.isRestored(s, "main_house") then
			s:emit("popup", "prompt", {
				title = "Nodi Bari — The Main House",
				icon = "🏚️",
				text = "The shutters are closed and dust lies everywhere. Somewhere inside is the family chronicle.",
				button = "Go inside — Chapter 1",
				action = "startChapter",
				arg = "ch01",
			})
		elseif def.feature == "project" then
			s:emit("open", "homeProject", { id = obj.id, title = def.name, desc = def.desc, stages = def.stages, stage = Buildings.projectStage(s, obj.id) })
		else
			s:emit("open", "building", { id = obj.id })
		end
	end
	scene.markerList = function()
		local want = {}
		for _, o in scene.world.objects do
			if o.type ~= "building" then
				continue
			end
			local def = BuildingsData[o.id]
			if o.id == "main_house" then
				if not Buildings.isRestored(s, "main_house") then
					want[o.id] = "talk"
				end
			elseif def.feature == "project" then
				local nxt = def.stages[Buildings.projectStage(s, o.id) + 1]
				if nxt and Inventory.canAfford(s, nxt.needs or {}) then
					want[o.id] = "sparkle"
				end
			elseif Buildings.hasSomethingReady(s, o.id) then
				want[o.id] = "sparkle"
			elseif not Buildings.isRestored(s, o.id) and not Buildings.blockReason(s, o.id) then
				want[o.id] = "talk"
			end
		end
		return want
	end
	scene:build()
	s.sceneInfo = { kind = "home", title = "Nodi Bari", sub = "Home", width = scene.world.w, height = scene.world.h, focus = scene.cell }
	s:emit("scene", s.sceneInfo)

	-- first visit, daily bonus, festival announcements
	if not s.data.flags.homeIntroDone then
		Story.dialogue(s, "home_intro")
		Missions.setFlag(s, "homeIntroDone")
	else
		for _, ch in Chapters.list do
			local flag = "announced_" .. ch.id
			if ch.type == "event" and not s.data.flags[flag] and Expeditions.status(s, ch).status == "available" then
				Missions.setFlag(s, flag)
				s:emit("popup", "prompt", { title = "A festival has begun!", icon = "🏮", text = ch.title .. "\n\n" .. (ch.blurb or ""), button = "Set out", action = "startChapter", arg = ch.id })
			end
		end
		if Daily.available(s) then
			s:emit("popup", "prompt", { title = "Good morning!", icon = "☕", text = `Pishima has left you a little something: {Balance.daily.energy} energy and {Balance.daily.coins} taka.`, button = "Thank you!", action = "claimDaily" })
		end
	end
	return scene
end

return HomeScene
