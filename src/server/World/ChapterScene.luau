-- Plays any chapter or festival event from its data. Nothing here is
-- specific to one chapter. Supports several levels, side goals/tasks,
-- clearing rewards and story markers.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Shared = ReplicatedStorage.Shared
local Chapters = require(Shared.Chapters)
local Generator = require(Shared.Generator)
local Biomes = require(Shared.Generator.Biomes)
local Scene = require(script.Parent.Scene)
local Game = script.Parent.Parent.Game
local Missions = require(Game.Missions)
local Story = require(Game.Story)
local Inventory = require(Game.Inventory)
local Rewards = require(Game.Rewards)

local ChapterScene = {}
local mapCache = {}

local CLEARABLE = { clear = true, dig = true, harvest = true }

local function deepCopy(t)
	if type(t) ~= "table" then
		return t
	end
	local c = {}
	for k, v in t do
		c[k] = deepCopy(v)
	end
	return c
end

-- A level's map: hand-made (level.map) or generated once per server.
function ChapterScene.mapFor(ch, level)
	if level.map then
		return deepCopy(level.map)
	end
	local key = ch.id .. ":" .. level.id
	if not mapCache[key] then
		mapCache[key] = Generator.generate(level.brief, Chapters.allMissions(ch))
		for _, w in mapCache[key].meta.warnings do
			warn(`[Generator {key}] {w}`)
		end
	end
	return deepCopy(mapCache[key])
end

function ChapterScene.registerTracks(s, ch)
	Missions.registerTrack(s, ch.id, ch.missions or {})
	local function parallel(list)
		local out = {}
		for _, m in list do
			local c = table.clone(m)
			c.requires = c.requires or {}
			table.insert(out, c)
		end
		return out
	end
	if ch.goals then
		Missions.registerTrack(s, ch.id .. ":goals", parallel(ch.goals))
	end
	if ch.tasks then
		Missions.registerTrack(s, ch.id .. ":tasks", parallel(ch.tasks))
	end
end

local function mistColor(n): Color3
	return Color3.fromHex(string.format("%06x", n or 0x2a1d14))
end

-- loadLevel(levelId) is passed in by Scenes so travel can switch level.
function ChapterScene.load(s, chapterId: string, levelId: string?, loadLevel)
	local ch = Chapters.get(chapterId)
	local cs = s.data.chapters[ch.id]
	if not cs then
		cs = { status = "active", objects = {}, zonesSeen = {} }
		s.data.chapters[ch.id] = cs
	end
	local levels = Chapters.levelsOf(ch)
	local level = levels[1]
	for _, l in levels do
		if l.id == (levelId or cs.level) then
			level = l
		end
	end
	cs.level = level.id
	s.data.location = { scene = "chapter", id = ch.id }

	-- where this level's progress is saved
	local ls
	if ch.levels then
		cs.levels = cs.levels or {}
		ls = cs.levels[level.id]
		if not ls then
			ls = { objects = {}, zonesSeen = {}, clearClaimed = {} }
			cs.levels[level.id] = ls
		end
	else
		ls = cs
	end
	ls.objects = ls.objects or {}
	ls.zonesSeen = ls.zonesSeen or {}
	ls.clearClaimed = ls.clearClaimed or {}
	s:changed()

	Story.setChapter(s, ch)
	local map = ChapterScene.mapFor(ch, level)
	local scene = Scene.new(s, {
		kind = "chapter",
		map = map,
		store = ls.objects,
		fog = true,
		trackId = ch.id,
		collections = ch.collections or {},
		avatar = ls.avatar,
	})
	scene.chapter, scene.level = ch, level

	scene.mistOf = function(x, y)
		local z = scene.world.zones[scene.world:zoneAt(x, y)]
		if not z then
			for _, d in { { 0, 1 }, { 0, -1 }, { 1, 0 }, { -1, 0 } } do
				z = scene.world.zones[scene.world:zoneAt(x + d[1], y + d[2])]
				if z then
					break
				end
			end
		end
		local b = z and Biomes[z.biome]
		return mistColor(b and b.mist)
	end

	local function zoneOf(c)
		return scene.world.zones[scene.world:zoneAt(c.x, c.y)]
	end
	scene.onAvatarCell = function(c)
		ls.avatar = { x = c.x, y = c.y }
		local z = zoneOf(c)
		if z and not table.find(ls.zonesSeen, z.id) then
			table.insert(ls.zonesSeen, z.id)
			s:emit("banner", z.name, "")
			s:changed()
		end
	end

	scene.onTravel = function(to)
		loadLevel(s, ch.id, to)
	end

	-- clearing percentage + rewards
	local function clearingPct()
		local total, done = 0, 0
		for _, o in map.objects do
			local d = require(Shared.Data.Objects)[o.type]
			if not o.scenery and d and CLEARABLE[d.interact] then
				total += 1
				local st = ls.objects[o.id]
				if st and (st.c or st.d) then
					done += 1
				end
			end
		end
		return if total == 0 then 100 else math.floor(done / total * 100)
	end
	scene.onRefresh = function()
		local pct = clearingPct()
		s.clearing = pct
		for _, r in level.clearRewards or {} do
			if pct >= r.pct and not table.find(ls.clearClaimed, r.pct) then
				table.insert(ls.clearClaimed, r.pct)
				local list = Rewards.grant(s, r.rewards, { silent = true })
				s:emit("popup", "celebrate", { title = `{r.pct}% cleared!`, sub = r.title or level.name, rewards = list, icon = "🎁", button = "Open gift" })
			end
		end
		s:changed()
	end

	-- "!" over characters you need, sparkles over things ready to use
	scene.markerList = function()
		local pending = {}
		for _, t in { ch.id, ch.id .. ":goals", ch.id .. ":tasks" } do
			for _, m in Missions.active(s, t) do
				for _, o in m.objectives do
					if (o.type == "talk" or o.type == "give") and o.progress < o.count then
						pending[o.npc] = true
					end
				end
			end
		end
		local want = {}
		for _, o in scene.world.objects do
			local t = scene.world:interactOf(o)
			local st = scene.world.store[o.id] or {}
			if t == "talk" and pending[o.def.npc] and Story.npcReady(s, o.def.npc) then
				want[o.id] = "talk"
			elseif t == "station" then
				local e = Story.stationEntry(s, o)
				if e and (e.puzzle or e.read) and (not e.needs or Inventory.canAfford(s, e.needs)) and not (e.read and s.data.flags["read_" .. e.read]) then
					want[o.id] = "sparkle"
				end
			elseif (t == "dropzone" and scene.carrying) or (t == "craft" and st.cr and st.cr.endsAt <= os.time()) then
				want[o.id] = "sparkle"
			elseif t == "project" then
				local stages = o.inst.stages or o.def.stages or {}
				local nxt = stages[(st.s or 0) + 1]
				if nxt and Inventory.canAfford(s, nxt.needs or {}) then
					want[o.id] = "sparkle"
				end
			end
		end
		return want
	end

	scene:build()
	s.sceneInfo = {
		kind = "chapter",
		chapterId = ch.id,
		levelId = level.id,
		title = ch.title,
		sub = if ch.levels then level.name else `Chapter {ch.number}`,
		width = scene.world.w,
		height = scene.world.h,
		focus = scene.cell,
		tracks = { ch.id, ch.id .. ":goals", ch.id .. ":tasks" },
	}
	s:emit("scene", s.sceneInfo)

	-- intro first, then missions start (their popups follow it)
	if not cs.introSeen and ch.introDialogue then
		cs.introSeen = true
		Story.dialogue(s, ch.introDialogue)
	end
	if level.introDialogue and not ls.introSeen then
		ls.introSeen = true
		Story.dialogue(s, level.introDialogue)
	end
	ChapterScene.registerTracks(s, ch)
	Missions.setFlag(s, "entered_" .. ch.id)
	if ch.levels then
		Missions.setFlag(s, `entered_{ch.id}_{level.id}`)
	end
	local z = zoneOf(scene.cell)
	if z and not table.find(ls.zonesSeen, z.id) then
		table.insert(ls.zonesSeen, z.id)
	end
	s:emit("banner", if z then z.name else ch.title, s.sceneInfo.title)
	scene:refresh()
	return scene
end

return ChapterScene
