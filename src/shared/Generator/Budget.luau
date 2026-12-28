-- Step 3: energy budgeting. Adds up the energy needed to clear each
-- zone and scales clutter costs down if a zone needs more than its
-- budget, so no mission ever needs 1000 energy.

local Balance = require(script.Parent.Parent.Config.Balance)
local Objects = require(script.Parent.Parent.Data.Objects)

local Budget = {}

function Budget.zoneCost(map, zoneId: string): number
	local total = 0
	for _, o in map.objects do
		if o.zone == zoneId and o.cost and not o.scenery then
			local d = Objects[o.type]
			total += o.cost * (o.taps or (d and (d.taps or d.uses)) or 1)
		end
	end
	return total
end

function Budget.zoneTarget(zoneDef): number
	return math.floor(Balance.energy.baseMax * Balance.generator.zoneBudgetFactor * (zoneDef.budget or 1) + 0.5)
end

function Budget.apply(map, zoneDef)
	local target = Budget.zoneTarget(zoneDef)
	local total = Budget.zoneCost(map, zoneDef.id)
	if total > target then
		local k = target / total
		for _, o in map.objects do
			if o.zone == zoneDef.id and o.cost and not o.scenery and not o.special and o.type ~= "door" then
				o.cost = math.max(Balance.generator.minCost, math.floor(o.cost * k + 0.5))
			end
		end
		total = Budget.zoneCost(map, zoneDef.id)
	end
	table.insert(map.meta.budgets, { zone = zoneDef.id, energy = total, target = target })
end

return Budget
