-- Energy bar, regeneration and eating food. Numbers: Config/Balance.

local Shared = game:GetService("ReplicatedStorage").Shared
local Balance = require(Shared.Config.Balance)
local Items = require(Shared.Data.Items)
local Buildings = require(Shared.Data.Buildings)
local Decorations = require(Shared.Data.Decorations).Decorations
local Inventory = require(script.Parent.Inventory)

local Energy = {}

function Energy.charm(s): number
	local c = 0
	for _, d in s.data.home.decor do
		local def = Decorations[d.type]
		c += def and def.charm or 0
	end
	return c
end

-- Max energy = base + building bonuses + decoration charm.
function Energy.max(s): number
	local m = Balance.energy.baseMax
	for id, b in s.data.home.buildings do
		local def = Buildings[id]
		if not def then
			continue
		end
		local lvl = def.levels and def.levels[b.level or 0]
		if lvl and lvl.effects and lvl.effects.maxEnergy then
			m += lvl.effects.maxEnergy
		end
		if def.feature == "project" and (b.stage or 0) >= #def.stages then
			m += def.completeEffects and def.completeEffects.maxEnergy or 0
		end
	end
	-- the main house is restored by a story flag
	local house = Buildings.main_house
	if house and house.restoredByFlag and s.data.flags[house.restoredByFlag] then
		m += house.levels[1].effects.maxEnergy or 0
	end
	return m + Energy.charm(s) * Balance.energy.charmPerMaxEnergy
end

-- Apply regeneration up to now (call often).
function Energy.tick(s)
	local e = s.data.energy
	local m = Energy.max(s)
	local now = os.time()
	if e.value >= m then
		e.lastTick = now
		return
	end
	local per = Balance.energy.regenSeconds
	local gained = math.floor((now - e.lastTick) / per)
	if gained > 0 then
		e.value = math.min(m, e.value + gained)
		e.lastTick += gained * per
		if e.value >= m then
			e.lastTick = now
		end
		s:changed()
	end
end

function Energy.current(s): number
	return s.data.energy.value
end

function Energy.canSpend(s, n: number): boolean
	Energy.tick(s)
	return s.data.energy.value >= n
end

function Energy.spend(s, n: number): boolean
	if n <= 0 then
		return true
	end
	if not Energy.canSpend(s, n) then
		return false
	end
	if s.data.energy.value >= Energy.max(s) then
		s.data.energy.lastTick = os.time()
	end
	s.data.energy.value -= n
	s:changed()
	return true
end

-- Food and rewards may take energy above max.
function Energy.add(s, n: number)
	Energy.tick(s)
	s.data.energy.value += n
	s:changed()
end

function Energy.refill(s)
	local m = Energy.max(s)
	if s.data.energy.value < m then
		s.data.energy.value = m
		s.data.energy.lastTick = os.time()
		s:changed()
	end
end

function Energy.eat(s, foodId: string): boolean
	local def = Items[foodId]
	if not (def and def.energy) or not Inventory.remove(s, foodId, 1) then
		return false
	end
	Energy.add(s, def.energy)
	s:fire("food:eaten", { item = foodId, energy = def.energy })
	return true
end

return Energy
