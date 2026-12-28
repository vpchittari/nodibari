-- What happens when the player taps an object. Each object type has
-- `interact = "<kind>"` in its data; the handler runs AFTER the
-- character has walked next to it. Kinds:
--
--   clear    clutter: tap (maybe several times) to remove it
--   harvest  a source: each tap gives `gives`, `uses` times
--   repair   fix it (energy + `needs`), then it becomes `afterRepair`
--   project  fill it in stages (`stages`) — opens a panel
--   carry    pick it up (move tool) ... then tap a `dropzone`
--   craft    crafting station (`recipes`) — opens a panel
--   travel   go to another level of the chapter (`to`)
--   chest | dig | pickup | talk | station | door | building | boat | none
--
-- Add a new kind: Interactions.handlers.myKind = function(scene, obj) ... end

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Shared = ReplicatedStorage.Shared
local Balance = require(Shared.Config.Balance)
local Items = require(Shared.Data.Items)
local Energy = require(script.Parent.Energy)
local Inventory = require(script.Parent.Inventory)
local LootSys = require(script.Parent.Loot)
local Missions = require(script.Parent.Missions)
local Rewards = require(script.Parent.Rewards)
local Story = require(script.Parent.Story)

local Interactions = {}
local rng = Random.new()

local FREE = { talk = true, station = true, building = true, boat = true, pickup = true, none = true, project = true, carry = true, dropzone = true, craft = true, travel = true }

local function itemName(id)
	return (Items[id] and Items[id].name) or id
end

local function describe(need)
	local parts = {}
	for i, q in need do
		table.insert(parts, `{q} {itemName(i)}`)
	end
	table.sort(parts)
	return table.concat(parts, ", ")
end

local function kindOf(scene, obj)
	return scene.world:interactOf(obj)
end

-- Energy for one tap on this object now.
function Interactions.tapCost(scene, obj): number
	local t = kindOf(scene, obj)
	if FREE[t] then
		return 0
	end
	if t == "door" and scene.world:state(obj).o then
		return 0
	end
	if obj.def.payWith then
		return 0
	end
	return obj.cost or 0
end

-- Items needed for one tap (pay-with-item objects and repairs).
function Interactions.tapItems(scene, obj)
	if obj.def.payWith then
		return obj.def.payWith
	end
	if kindOf(scene, obj) == "repair" then
		return obj.inst.needs or obj.def.needs
	end
	return nil
end

local function lockReason(scene, obj): string?
	local lock = obj.inst.lock or obj.def.lock
	if not lock then
		return nil
	end
	local s = scene.s
	if lock.mission and not Missions.isDone(s, scene.trackId, lock.mission) then
		local m = Missions.get(s, scene.trackId, lock.mission)
		return lock.text or `Locked — finish "{m and m.title or lock.mission}" first`
	end
	if lock.item and not Inventory.has(s, lock.item) then
		return `Locked — needs {itemName(lock.item)}`
	end
	return nil
end

local function dropAccepts(zone, carried): boolean
	local want = carried.inst.target or carried.def.target
	return not want or want == zone.id or want == zone.inst.accepts
end

-- Requirements checked BEFORE walking. Returns a message if blocked.
function Interactions.blockedReason(scene, obj): string?
	local d, t = obj.def, kindOf(scene, obj)
	local s = scene.s
	if d.requires and not Inventory.has(s, d.requires.item) then
		return "Needs " .. itemName(d.requires.item)
	end
	if (t == "door" and not scene.world:state(obj).o) or (t ~= "door" and (obj.inst.lock or d.lock)) then
		local why = lockReason(scene, obj)
		if why then
			return why
		end
	end
	local items = Interactions.tapItems(scene, obj)
	if items and not Inventory.canAfford(s, items) then
		return "Needs " .. describe(items)
	end
	if t == "carry" and scene.carrying then
		return "Your hands are full — put that down first"
	end
	if t == "dropzone" then
		if not scene.carrying then
			return obj.inst.hint or d.hint or "Carry something here"
		end
		if not dropAccepts(obj, scene.carrying) then
			return scene.carrying.def.name .. " doesn't go here"
		end
	end
	return nil
end

local function spendOrComplain(scene, n: number): boolean
	if n <= 0 or Energy.spend(scene.s, n) then
		return true
	end
	scene.s:emit("open", "energy", { needed = n })
	return false
end

local function workSeconds(cost: number): number
	return math.min(1.4, 0.38 + cost * 0.055)
end

local function cellOf(obj)
	return { x = obj.x + obj.w / 2, y = obj.y }
end

local function gives(obj)
	local list = {}
	for item, q in obj.inst.gives or obj.def.gives or {} do
		table.insert(list, { item = item, qty = q })
	end
	return list
end

local function tagsWith(obj, extra)
	local t = table.clone(obj.def.tags or {})
	for _, x in extra or {} do
		table.insert(t, x)
	end
	return t
end

local function fireCleared(scene, obj, extra)
	scene.s:fire("object:cleared", { id = obj.id, type = obj.type, tags = tagsWith(obj, extra), zone = obj.zone })
end

local H = {}
Interactions.handlers = H

-- ---- clear clutter (possibly several taps) ----
function H.clear(scene, obj)
	local s = scene.s
	local cost = Interactions.tapCost(scene, obj)
	if obj.def.payWith then
		if not Inventory.pay(s, obj.def.payWith) then
			s:toast("Needs " .. describe(obj.def.payWith))
			return
		end
	elseif not spendOrComplain(scene, cost) then
		return
	end
	scene:work(obj, workSeconds(if cost > 0 then cost else 6))
	local st = scene.world:state(obj)
	st.t = (st.t or 0) + 1
	local xp = math.max(1, math.floor((if cost > 0 then cost else 5) * Balance.clearRewards.xpPerEnergy + 0.5))
	if st.t < obj.taps then
		scene.renderer:shake(obj)
		Rewards.grant(s, { xp = xp }, { at = cellOf(obj) })
		s:changed()
		return
	end
	local coins = math.max(1, math.floor((if cost > 0 then cost else 5) * Balance.clearRewards.coinsPerEnergy * (0.7 + rng:NextNumber() * 0.6) + 0.5))
	local drops = { { item = "xp", qty = xp }, { item = "coins", qty = coins } }
	for _, d in LootSys.roll(s, obj.def.drops, scene.collections) do
		table.insert(drops, d)
	end
	for _, d in LootSys.rollCollectionDrop(s, scene.collections) do
		table.insert(drops, d)
	end
	for _, d in gives(obj) do
		table.insert(drops, d)
	end
	if obj.inst.hides then
		table.insert(drops, { item = obj.inst.hides.item, qty = obj.inst.hides.qty or 1 })
	end
	scene:clearObject(obj)
	Rewards.grant(s, drops, { at = cellOf(obj) })
	if obj.inst.hides then
		local it = Items[obj.inst.hides.item]
		s:toast("Found: " .. itemName(obj.inst.hides.item) .. "!", it and it.icon)
	end
	fireCleared(scene, obj)
end

-- ---- harvest a source several times ----
function H.harvest(scene, obj)
	local s = scene.s
	local cost = Interactions.tapCost(scene, obj)
	if not spendOrComplain(scene, cost) then
		return
	end
	scene:work(obj, workSeconds(cost))
	local st = scene.world:state(obj)
	st.t = (st.t or 0) + 1
	local list = gives(obj)
	table.insert(list, 1, { item = "xp", qty = math.max(1, cost) })
	Rewards.grant(s, list, { at = cellOf(obj) })
	s:fire("object:harvested", { id = obj.id, type = obj.type, tags = obj.def.tags or {}, zone = obj.zone })
	if st.t >= obj.taps then
		if obj.def.keepWhenDone then
			st.d = 1
			scene:refreshObject(obj)
			s:changed()
			scene:refresh()
		else
			scene:clearObject(obj)
		end
		fireCleared(scene, obj)
	else
		scene.renderer:shake(obj)
		s:changed()
	end
end

-- ---- repair: fences, bridges, kitchens, signposts, pits ----
function H.repair(scene, obj)
	local s = scene.s
	local needs = obj.inst.needs or obj.def.needs
	if needs and not Inventory.canAfford(s, needs) then
		s:toast("Needs " .. describe(needs))
		return
	end
	local cost = Interactions.tapCost(scene, obj)
	if not spendOrComplain(scene, cost) then
		return
	end
	if needs then
		Inventory.pay(s, needs)
	end
	scene:work(obj, math.max(0.7, workSeconds(cost)))
	scene.world:state(obj).r = 1
	Rewards.grant(s, { xp = math.max(3, cost) }, { at = cellOf(obj) })
	local removeAfter = obj.def.repairedSprite == nil and obj.def.removeWhenRepaired
	if removeAfter then
		scene:clearObject(obj)
	else
		scene:refreshObject(obj)
		scene.renderer:puff(scene.renderer:objectBase(obj))
	end
	s:changed()
	scene:refresh({ origin = obj })
	s:fire("object:repaired", { id = obj.id, type = obj.type, tags = obj.def.tags or {}, zone = obj.zone })
	if obj.def.repairMessage then
		s:toast(obj.def.repairMessage, "✅")
	end
end

-- ---- staged project: opens a panel; adding a stage is an Action ----
function H.project(scene, obj)
	local stages = obj.inst.stages or obj.def.stages or {}
	scene.s:emit("open", "project", {
		objectId = obj.id,
		title = obj.inst.name or obj.def.name,
		desc = obj.def.desc,
		stages = stages,
		stage = scene.world:state(obj).s or 0,
	})
end

-- Called by the "projectAdd" action from the panel.
function Interactions.projectAdd(scene, objId: string)
	local obj = scene.world:byId(objId)
	if not obj then
		return { ok = false }
	end
	local s = scene.s
	local stages = obj.inst.stages or obj.def.stages or {}
	local st = scene.world:state(obj)
	local i = (st.s or 0) + 1
	local stage = stages[i]
	if not stage then
		return { ok = false }
	end
	if stage.energy and not Energy.canSpend(s, stage.energy) then
		s:emit("open", "energy", { needed = stage.energy })
		return { ok = false }
	end
	if not Inventory.pay(s, stage.needs or {}) then
		return { ok = false, err = "Not enough yet" }
	end
	if stage.energy then
		Energy.spend(s, stage.energy)
	end
	st.s = i
	s:changed()
	scene:refreshObject(obj)
	scene.renderer:puff(scene.renderer:objectBase(obj))
	if stage.rewards then
		Rewards.grant(s, stage.rewards, { at = cellOf(obj) })
	end
	s:fire("project:stage", { id = obj.id, type = obj.type, stage = i, tags = obj.def.tags or {} })
	if i >= #stages then
		s:fire("project:done", { id = obj.id, type = obj.type, tags = obj.def.tags or {}, zone = obj.zone })
	end
	scene:refresh()
	return { ok = true, stage = i }
end

-- ---- move tool ----
function H.carry(scene, obj)
	scene:work(obj, 0.3)
	scene:pickUp(obj)
end
function H.dropzone(scene, obj)
	scene:dropCarried(obj)
end

-- ---- crafting station: opens a panel; start/collect are Actions ----
function H.craft(scene, obj)
	scene.s:emit("open", "craft", {
		objectId = obj.id,
		title = obj.inst.name or obj.def.craftName or obj.def.name,
		recipes = obj.inst.recipes or obj.def.recipes or {},
		cr = scene.world:state(obj).cr,
	})
end

function Interactions.craftAction(scene, objId: string, what: string, recipeId: string?)
	local obj = scene.world:byId(objId)
	if not obj then
		return { ok = false }
	end
	local s = scene.s
	local st = scene.world:state(obj)
	local recipes = obj.inst.recipes or obj.def.recipes or {}
	if what == "start" and not st.cr then
		for _, r in recipes do
			if r.id == recipeId and Inventory.pay(s, r.needs) then
				st.cr = { recipe = r.id, endsAt = os.time() + math.ceil((r.seconds or 0) / Balance.timeScale) }
				s:changed()
				return { ok = true, cr = st.cr }
			end
		end
	elseif what == "collect" and st.cr and st.cr.endsAt <= os.time() then
		for _, r in recipes do
			if r.id == st.cr.recipe then
				st.cr = nil
				Rewards.grant(s, { items = r.gives }, { at = cellOf(obj) })
				for item in r.gives do
					s:fire("item:crafted", { item = item })
				end
				s:changed()
				scene:refresh()
				return { ok = true }
			end
		end
	elseif what == "skip" and st.cr then
		local cost = math.max(1, math.ceil((st.cr.endsAt - os.time()) / Balance.pearlSkipSeconds))
		if Inventory.pay(s, { pearls = cost }) then
			st.cr.endsAt = os.time()
			s:changed()
			return { ok = true, cr = st.cr }
		end
	end
	return { ok = false, cr = st.cr }
end

-- ---- travel to another level ----
function H.travel(scene, obj)
	local why = lockReason(scene, obj)
	if why then
		scene.s:toast(why, "🔒")
		return
	end
	if scene.onTravel then
		scene.onTravel(obj.inst.to)
	end
end

-- ---- chests: loot reveal ----
function H.chest(scene, obj)
	local s = scene.s
	local req = obj.def.requires
	if not spendOrComplain(scene, Interactions.tapCost(scene, obj)) then
		return
	end
	if req and req.consume then
		Inventory.remove(s, req.item, 1)
	end
	scene:work(obj, 0.5)
	scene.world:state(obj).o = 1
	scene:refreshObject(obj)
	local drops = LootSys.roll(s, obj.def.drops, scene.collections)
	for _, d in gives(obj) do
		table.insert(drops, d)
	end
	if obj.inst.hides then
		table.insert(drops, { item = obj.inst.hides.item, qty = 1 })
	end
	Rewards.grant(s, drops, { silent = true })
	s:emit("popup", "loot", { title = obj.def.name, drops = drops })
	scene:clearObject(obj, 1.2)
	s:fire("chest:opened", { id = obj.id, type = obj.type })
	fireCleared(scene, obj, { "chest" })
end

-- ---- treasure spots ----
function H.dig(scene, obj)
	local s = scene.s
	local cost = Interactions.tapCost(scene, obj)
	if not spendOrComplain(scene, cost) then
		return
	end
	scene:work(obj, 0.9)
	local drops = LootSys.roll(s, obj.def.drops, scene.collections)
	table.insert(drops, 1, { item = "xp", qty = cost })
	scene:clearObject(obj)
	Rewards.grant(s, drops, { at = cellOf(obj) })
	fireCleared(scene, obj, { "treasure" })
end

-- ---- pick up something lying on the floor ----
function H.pickup(scene, obj)
	local s = scene.s
	scene:work(obj, 0.25)
	local g = obj.inst.gives or obj.def.gives or {}
	scene:clearObject(obj)
	Rewards.grant(s, { items = g }, { at = cellOf(obj) })
	for id in g do
		s:toast("Found: " .. itemName(id) .. "!", Items[id] and Items[id].icon)
	end
	fireCleared(scene, obj, { "pickup" })
end

-- ---- characters & story stations ----
function H.talk(scene, obj)
	Story.talk(scene.s, scene, obj.def.npc or obj.id)
	scene:refresh()
end
function H.station(scene, obj)
	Story.useStation(scene.s, scene, obj)
	scene:refresh()
end

-- ---- doors, gates and bridges between zones ----
function H.door(scene, obj)
	local s = scene.s
	local why = lockReason(scene, obj)
	if why then
		s:toast(why, "🔒")
		return
	end
	local cost = Interactions.tapCost(scene, obj)
	if not spendOrComplain(scene, cost) then
		return
	end
	scene:work(obj, math.max(0.45, workSeconds(cost)))
	scene.world:state(obj).o = 1
	local lock = obj.inst.lock
	if lock and lock.item and lock.consume then
		Inventory.remove(s, lock.item, 1)
	end
	scene:refreshObject(obj)
	scene.renderer:puff(scene.renderer:objectBase(obj))
	s:changed()
	scene:refresh({ origin = obj })
	s:fire("door:opened", { id = obj.id, zone = obj.zone })
end

-- ---- home base ----
function H.building(scene, obj)
	if scene.onBuilding then
		scene.onBuilding(obj)
	end
end
function H.boat(scene)
	scene.s:emit("open", "journey", nil)
end
function H.none() end

function Interactions.run(scene, obj)
	local h = H[scene.world:interactOf(obj)] or H.none
	h(scene, obj)
end

return Interactions
