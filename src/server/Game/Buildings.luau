-- Home buildings: restore/upgrade, timed production (bamboo, tea,
-- milk), the kitchen, and staged "project" buildings (festival stage).
-- Times are os.time() seconds.

local Shared = game:GetService("ReplicatedStorage").Shared
local BuildingsData = require(Shared.Data.Buildings)
local Recipes = require(Shared.Data.Recipes)
local Balance = require(Shared.Config.Balance)
local Inventory = require(script.Parent.Inventory)
local Rewards = require(script.Parent.Rewards)

local Buildings = {}

local function bs(s, id)
	local b = s.data.home.buildings[id]
	if not b then
		b = { level = 0 }
		s.data.home.buildings[id] = b
	end
	return b
end
local function secs(n)
	return n / Balance.timeScale
end

function Buildings.level(s, id): number
	local def = BuildingsData[id]
	if def and def.restoredByFlag then
		return if s.data.flags[def.restoredByFlag] then 1 else 0
	end
	local b = s.data.home.buildings[id]
	return b and b.level or 0
end

function Buildings.isRestored(s, id): boolean
	return Buildings.level(s, id) > 0
end

function Buildings.levelDef(s, id)
	local def = BuildingsData[id]
	return def.levels and def.levels[Buildings.level(s, id)]
end

function Buildings.nextLevelDef(s, id)
	local def = BuildingsData[id]
	return def.levels and def.levels[Buildings.level(s, id) + 1]
end

function Buildings.projectStage(s, id): number
	local b = s.data.home.buildings[id]
	return b and b.stage or 0
end

function Buildings.isVisible(s, id): boolean
	local def = BuildingsData[id]
	return def ~= nil and (not def.requiresFlag or s.data.flags[def.requiresFlag] == true)
end

function Buildings.spriteFor(s, id): string
	local def = BuildingsData[id]
	if def.feature == "project" then
		return def.stageSprites[math.min(Buildings.projectStage(s, id) + 1, #def.stageSprites)]
	end
	local l = Buildings.level(s, id)
	if l == 0 then
		return def.ruinSprite
	end
	return def.sprites[math.min(l, #def.sprites)]
end

-- Why can't we restore/upgrade? nil = we can.
function Buildings.blockReason(s, id): string?
	local def = BuildingsData[id]
	local nxt = Buildings.nextLevelDef(s, id)
	if not nxt then
		return "Fully upgraded"
	end
	if def.restoredByFlag then
		return "Restored by finishing Chapter 1"
	end
	local need = nxt.unlockLevel or def.unlockLevel or 1
	if s.data.player.level < need then
		return `Reach level {need}`
	end
	if not Inventory.canAfford(s, nxt.cost) then
		return "Not enough materials"
	end
	return nil
end

function Buildings.build(s, id): boolean
	if Buildings.blockReason(s, id) then
		return false
	end
	local nxt = Buildings.nextLevelDef(s, id)
	Inventory.pay(s, nxt.cost)
	local b = bs(s, id)
	local wasRuin = b.level == 0
	b.level += 1
	if nxt.produce then
		b.prodStart = os.time()
	end
	s:changed()
	Rewards.grant(s, { xp = 15 * b.level }, { silent = true })
	s:fire(if wasRuin then "building:restored" else "building:upgraded", { building = id, level = b.level })
	return true
end

-- ---------- production ----------

function Buildings.production(s, id)
	local lvl = Buildings.levelDef(s, id)
	local p = lvl and lvl.produce
	if not p then
		return nil
	end
	local b = bs(s, id)
	b.prodStart = b.prodStart or os.time()
	local per = secs(p.seconds)
	local elapsed = os.time() - b.prodStart
	local batches = math.min(p.capacity, math.floor(elapsed / per))
	local full = batches >= p.capacity
	return {
		item = p.item,
		qty = p.qty,
		capacity = p.capacity,
		seconds = p.seconds,
		batches = batches,
		ready = batches * p.qty,
		full = full,
		nextAt = if full then nil else b.prodStart + (batches + 1) * per,
	}
end

function Buildings.collect(s, id)
	local pr = Buildings.production(s, id)
	if not pr or pr.batches <= 0 then
		return nil
	end
	local b = bs(s, id)
	b.prodStart = if pr.full then os.time() else b.prodStart + pr.batches * secs(pr.seconds)
	s:changed()
	return Rewards.grant(s, { items = { [pr.item] = pr.ready } })
end

-- ---------- kitchen ----------

function Buildings.cookSlots(s): number
	local l = Buildings.levelDef(s, "kitchen")
	return l and l.effects and l.effects.cookSlots or 0
end

function Buildings.cooking(s)
	local b = bs(s, "kitchen")
	b.cooks = b.cooks or {}
	return b.cooks
end

function Buildings.canCook(s, recipeId): string?
	local r = Recipes[recipeId]
	if not r then
		return "Unknown recipe"
	end
	if Buildings.level(s, "kitchen") < r.kitchenLevel then
		return `Needs kitchen level {r.kitchenLevel}`
	end
	if #Buildings.cooking(s) >= Buildings.cookSlots(s) then
		return "The stove is busy"
	end
	if not Inventory.canAfford(s, r.inputs) then
		return "Missing ingredients"
	end
	return nil
end

function Buildings.cook(s, recipeId): boolean
	if Buildings.canCook(s, recipeId) then
		return false
	end
	local r = Recipes[recipeId]
	Inventory.pay(s, r.inputs)
	table.insert(Buildings.cooking(s), { recipe = recipeId, endsAt = os.time() + secs(r.seconds) })
	s:changed()
	return true
end

function Buildings.collectCooked(s)
	local b = bs(s, "kitchen")
	local items, keep = {}, {}
	for _, c in Buildings.cooking(s) do
		if c.endsAt <= os.time() then
			local food = Recipes[c.recipe].food
			items[food] = (items[food] or 0) + 1
			s:fire("food:cooked", { item = food })
		else
			table.insert(keep, c)
		end
	end
	if next(items) == nil then
		return nil
	end
	b.cooks = keep
	s:changed()
	return Rewards.grant(s, { items = items })
end

function Buildings.skipCost(secondsLeft: number): number
	return math.max(1, math.ceil(secondsLeft / Balance.pearlSkipSeconds))
end

function Buildings.skipCooking(s, index: number): boolean
	local c = Buildings.cooking(s)[index]
	if not c then
		return false
	end
	if not Inventory.pay(s, { pearls = Buildings.skipCost(c.endsAt - os.time()) }) then
		return false
	end
	c.endsAt = os.time()
	s:changed()
	return true
end

function Buildings.hasSomethingReady(s, id): boolean
	if id == "kitchen" then
		for _, c in Buildings.cooking(s) do
			if c.endsAt <= os.time() then
				return true
			end
		end
		return false
	end
	if not Buildings.isRestored(s, id) then
		return false
	end
	local p = Buildings.production(s, id)
	return p ~= nil and p.batches > 0
end

-- ---------- project buildings (festival stage) ----------

function Buildings.addProjectStage(s, id): boolean
	local def = BuildingsData[id]
	local i = Buildings.projectStage(s, id)
	local st = def.stages[i + 1]
	if not st or not Inventory.pay(s, st.needs or {}) then
		return false
	end
	bs(s, id).stage = i + 1
	s:changed()
	if st.rewards then
		Rewards.grant(s, st.rewards)
	end
	s:fire("project:stage", { id = id, type = id, stage = i + 1, tags = { "home" } })
	if i + 1 >= #def.stages then
		s:fire("project:done", { id = id, type = id, tags = { "home" } })
	end
	return true
end

return Buildings
