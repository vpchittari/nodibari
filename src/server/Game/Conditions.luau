-- Simple conditions written in chapter data:
--   { missionActive = "m1" } { missionDone = "m2" } { flag = "x" }
--   { notFlag = "x" } { hasItem = { silk_cord = 1 } } { level = 3 }
-- Several keys = all must be true. "track:mission" refers to another track.

local Missions = require(script.Parent.Missions)
local Inventory = require(script.Parent.Inventory)

local Conditions = {}

local function ref(m: string, track: string)
	local a, b = string.match(m, "^(.-):(.+)$")
	if a then
		return a, b
	end
	return track, m
end

function Conditions.check(s, cond, track): boolean
	if not cond then
		return true
	end
	if cond.missionActive and not Missions.isActive(s, ref(cond.missionActive, track)) then
		return false
	end
	if cond.missionDone and not Missions.isDone(s, ref(cond.missionDone, track)) then
		return false
	end
	if cond.flag and not s.data.flags[cond.flag] then
		return false
	end
	if cond.notFlag and s.data.flags[cond.notFlag] then
		return false
	end
	if cond.level and s.data.player.level < cond.level then
		return false
	end
	if cond.hasItem and not Inventory.canAfford(s, cond.hasItem) then
		return false
	end
	return true
end

function Conditions.firstMatch(s, list, track)
	for _, e in list or {} do
		if Conditions.check(s, e.when, track) then
			return e
		end
	end
	return nil
end

return Conditions
