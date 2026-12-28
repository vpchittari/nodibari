-- Everything the client UI needs, sent whenever data changes: the raw
-- save plus values worked out on the server (energy max, quests,
-- building states, chapter statuses...).

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Shared = ReplicatedStorage.Shared
local Balance = require(Shared.Config.Balance)
local Chapters = require(Shared.Chapters)
local BuildingsData = require(Shared.Data.Buildings)
local CollectionsData = require(Shared.Data.Collections)
local Energy = require(script.Parent.Energy)
local Missions = require(script.Parent.Missions)
local Buildings = require(script.Parent.Buildings)
local Collections = require(script.Parent.Collections)
local Expeditions = require(script.Parent.Expeditions)
local Daily = require(script.Parent.Daily)

local Snapshot = {}

function Snapshot.build(s)
	Energy.tick(s)
	local info = s.sceneInfo or {}
	local tracks = {}
	local function addTrack(id, title)
		local list = Missions.getTrack(s, id)
		if #list > 0 then
			local done = 0
			for _, m in list do
				if Missions.isDone(s, id, m.id) then
					done += 1
				end
			end
			table.insert(tracks, { id = id, title = title, active = Missions.active(s, id), done = done, total = #list })
		end
	end
	if info.kind == "chapter" then
		local ch = Chapters.get(info.chapterId)
		addTrack(ch.id, if ch.type == "event" then ch.title else `Chapter {ch.number}: {ch.title}`)
		addTrack(ch.id .. ":goals", "Major goals")
		addTrack(ch.id .. ":tasks", "Tasks")
	end
	addTrack("home", "Home")

	local chapters = {}
	for _, ch in Chapters.list do
		local st = Expeditions.status(s, ch)
		table.insert(chapters, { id = ch.id, title = ch.title, region = ch.region, number = ch.number, type = ch.type, blurb = ch.blurb, mapPos = ch.mapPos, status = st.status, reason = st.reason, event = ch.event })
	end

	local buildings = {}
	for id, def in BuildingsData do
		if not Buildings.isVisible(s, id) then
			continue
		end
		local nxt = Buildings.nextLevelDef(s, id)
		local prod = Buildings.isRestored(s, id) and def.feature == "producer" and Buildings.production(s, id) or nil
		buildings[id] = {
			name = def.name,
			subtitle = def.subtitle,
			desc = def.desc,
			feature = def.feature,
			level = Buildings.level(s, id),
			sprite = Buildings.spriteFor(s, id),
			block = Buildings.blockReason(s, id),
			next = nxt and { desc = nxt.desc, cost = nxt.cost } or nil,
			restoredByFlag = def.restoredByFlag ~= nil,
			production = prod,
			levelDesc = (Buildings.levelDef(s, id) or {}).desc,
		}
	end

	local collections = {}
	for id in CollectionsData do
		collections[id] = Collections.progress(s, id)
	end

	return {
		data = s.data,
		serverTime = os.time(),
		energyMax = Energy.max(s),
		charm = Energy.charm(s),
		xpToNext = Balance.xpToNext(s.data.player.level),
		tracks = tracks,
		chapters = chapters,
		buildings = buildings,
		cookSlots = Buildings.cookSlots(s),
		collections = collections,
		dailyAvailable = Daily.available(s),
		scene = info,
		clearing = s.clearing,
	}
end

return Snapshot
