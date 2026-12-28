-- Mission tracking for any "track": "home", a chapter id, and
-- "<chapter>:goals" / "<chapter>:tasks" for optional side goals.
-- A mission starts when everything in `requires` is done (default:
-- the previous mission in its list). Rewards are given on completion.

local Objectives = require(script.Parent.Objectives)
local Rewards = require(script.Parent.Rewards)

local Missions = {}

local tracksBySession = setmetatable({}, { __mode = "k" })

local function tracks(s)
	local t = tracksBySession[s]
	if not t then
		t = {}
		tracksBySession[s] = t
		s:on("*", function(payload, name)
			Missions.onEvent(s, name, payload)
		end)
	end
	return t
end

local function ts(s, trackId)
	local m = s.data.missions[trackId]
	if not m then
		m = { active = {}, done = {}, progress = {} }
		s.data.missions[trackId] = m
	end
	return m
end

function Missions.getTrack(s, trackId)
	return tracks(s)[trackId] or {}
end

function Missions.get(s, trackId, id)
	for _, m in Missions.getTrack(s, trackId) do
		if m.id == id then
			return m
		end
	end
	return nil
end

function Missions.isDone(s, trackId, id): boolean
	return table.find(ts(s, trackId).done, id) ~= nil
end

function Missions.isActive(s, trackId, id): boolean
	return table.find(ts(s, trackId).active, id) ~= nil
end

function Missions.isTrackComplete(s, trackId): boolean
	local list = Missions.getTrack(s, trackId)
	if #list == 0 then
		return false
	end
	for _, m in list do
		if not Missions.isDone(s, trackId, m.id) then
			return false
		end
	end
	return true
end

-- Active missions with progress, for the UI.
function Missions.active(s, trackId)
	local t = ts(s, trackId)
	local out = {}
	for _, id in t.active do
		local m = Missions.get(s, trackId, id)
		if m then
			local objs = {}
			for i, o in m.objectives do
				local need = o.count or 1
				local p = (t.progress[id] or {})[tostring(i)] or 0
				table.insert(objs, { text = Objectives.text(o), count = need, progress = math.min(need, p), type = o.type, npc = o.npc })
			end
			table.insert(out, { id = m.id, title = m.title, desc = m.desc, rewards = m.rewards, objectives = objs })
		end
	end
	return out
end

local function requiresOf(s, trackId, m)
	if m.requires then
		return m.requires
	end
	local list = Missions.getTrack(s, trackId)
	local i = table.find(list, m)
	return if i and i > 1 then { list[i - 1].id } else {}
end

local function checkComplete(s, trackId, m)
	local t = ts(s, trackId)
	if not table.find(t.active, m.id) then
		return
	end
	local prog = t.progress[m.id] or {}
	for i, o in m.objectives do
		if (prog[tostring(i)] or 0) < (o.count or 1) then
			return
		end
	end
	table.remove(t.active, table.find(t.active, m.id))
	table.insert(t.done, m.id)
	s.data.flags[`mission_{trackId}_{m.id}`] = true
	Rewards.grant(s, m.rewards, { silent = true })
	s:changed()
	s:fire("mission:completed", { track = trackId, mission = m })
	Missions.activateAvailable(s, trackId)
	if Missions.isTrackComplete(s, trackId) then
		s:fire("track:completed", { track = trackId })
	end
end

function Missions.activateAvailable(s, trackId)
	local t = ts(s, trackId)
	for _, m in Missions.getTrack(s, trackId) do
		if table.find(t.done, m.id) or table.find(t.active, m.id) then
			continue
		end
		local ok = true
		for _, r in requiresOf(s, trackId, m) do
			if not table.find(t.done, r) then
				ok = false
			end
		end
		if ok then
			table.insert(t.active, m.id)
			t.progress[m.id] = t.progress[m.id] or {}
			s:changed()
			s:fire("mission:started", { track = trackId, mission = m })
			checkComplete(s, trackId, m)
		end
	end
end

-- Register a list of missions; activates the first available ones.
function Missions.registerTrack(s, trackId, list)
	tracks(s)[trackId] = list
	Missions.activateAvailable(s, trackId)
end

function Missions.onEvent(s, name, payload)
	for trackId in tracks(s) do
		local t = ts(s, trackId)
		for _, id in table.clone(t.active) do
			local m = Missions.get(s, trackId, id)
			if not m then
				continue
			end
			local changed = false
			for i, o in m.objectives do
				local kind = Objectives[o.type]
				if not kind or kind.event ~= name or not kind.matches(o, payload or {}) then
					continue
				end
				local need = o.count or 1
				local key = tostring(i)
				local cur = t.progress[id][key] or 0
				if cur >= need then
					continue
				end
				t.progress[id][key] = math.min(need, cur + (if kind.amount then kind.amount(o, payload) else 1))
				changed = true
			end
			if changed then
				s:changed()
				s:fire("mission:progress", { track = trackId, mission = m })
				checkComplete(s, trackId, m)
			end
		end
	end
end

-- Forget registered tracks (used by "Start a new game").
function Missions.reset(s)
	tracksBySession[s] = nil
end

-- Debug: complete a mission instantly.
function Missions.forceComplete(s, trackId, id)
	local m = Missions.get(s, trackId, id)
	local t = ts(s, trackId)
	if not m or not table.find(t.active, id) then
		return
	end
	for i, o in m.objectives do
		t.progress[id][tostring(i)] = o.count or 1
	end
	checkComplete(s, trackId, m)
end

function Missions.setFlag(s, flag: string)
	if s.data.flags[flag] then
		return
	end
	s.data.flags[flag] = true
	s:changed()
	s:fire("flag:set", { flag = flag })
end

return Missions
