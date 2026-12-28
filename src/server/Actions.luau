-- Everything the UI can ask the server to do: Action:InvokeServer(name, ...)
-- Each action checks the request and returns { ok = true/false, ... }.
-- To add one: Actions.myAction = function(s, arg1, arg2) ... end

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Shared = ReplicatedStorage.Shared
local Settings = require(Shared.Config.Settings)
local Balance = require(Shared.Config.Balance)
local DecorData = require(Shared.Data.Decorations)
local Items = require(Shared.Data.Items)
local Game = script.Parent.Game
local Energy = require(Game.Energy)
local Inventory = require(Game.Inventory)
local Buildings = require(Game.Buildings)
local Collections = require(Game.Collections)
local Daily = require(Game.Daily)
local Missions = require(Game.Missions)
local Story = require(Game.Story)
local Progression = require(Game.Progression)
local Interactions = require(Game.Interactions)
local Scenes = require(script.Parent.World.Scenes)
local HomeScene = require(script.Parent.World.HomeScene)

local Decorations, ShopGoods = DecorData.Decorations, DecorData.ShopGoods
local A = {}
A.onReset = nil :: ((any) -> ())? -- set by Main

local OK = { ok = true }
local function fail(msg)
	return { ok = false, err = msg }
end

local function home(s)
	return s.scene and s.scene.kind == "home" and s.scene or nil
end

-- ---------- food & energy ----------
function A.eat(s, foodId)
	return if Energy.eat(s, foodId) then OK else fail("Can't eat that")
end

function A.claimDaily(s)
	return if Daily.claim(s) then OK else fail("Already claimed today")
end

function A.claimCollection(s, id)
	return if Collections.claim(s, id) then OK else fail("Not complete yet")
end

-- ---------- buildings ----------
function A.build(s, id)
	if not Buildings.build(s, id) then
		return fail(Buildings.blockReason(s, id) or "Can't build")
	end
	local sc = home(s)
	if sc then
		HomeScene.refreshBuildings(sc)
	end
	return OK
end

function A.collect(s, id)
	return if Buildings.collect(s, id) then OK else fail("Nothing ready")
end

function A.cook(s, recipeId)
	return if Buildings.cook(s, recipeId) then OK else fail(Buildings.canCook(s, recipeId))
end

function A.collectCooked(s)
	return if Buildings.collectCooked(s) then OK else fail("Nothing ready")
end

function A.skipCook(s, index)
	return if Buildings.skipCooking(s, index) then OK else fail("Not enough pearls")
end

function A.homeProjectAdd(s, id)
	if not Buildings.addProjectStage(s, id) then
		return fail("Not enough yet")
	end
	local sc = home(s)
	if sc then
		HomeScene.refreshBuildings(sc)
	end
	return { ok = true, stage = Buildings.projectStage(s, id) }
end

-- ---------- market ----------
function A.buyDecor(s, id)
	local d = Decorations[id]
	if not d or d.shop == false then
		return fail("Not for sale")
	end
	local cur, price = next(d.price)
	if not Inventory.pay(s, { [cur] = price }) then
		return fail("Not enough " .. cur)
	end
	s.data.home.decorStore[id] = (s.data.home.decorStore[id] or 0) + 1
	s:changed()
	return OK
end

function A.buyGood(s, id)
	local price = ShopGoods[id]
	if not price or not Inventory.pay(s, { coins = price }) then
		return fail("Not enough taka")
	end
	Inventory.add(s, id, 1)
	return OK
end

function A.sell(s, id)
	local def = Items[id]
	if not def or not def.sell or not Inventory.remove(s, id, 1) then
		return fail("Can't sell that")
	end
	Inventory.add(s, "coins", def.sell)
	return OK
end

-- ---------- decorating ----------
function A.placeDecor(s, decorType, x, y)
	local sc = home(s)
	if not sc or (s.data.home.decorStore[decorType] or 0) <= 0 or not HomeScene.canPlace(sc, decorType, x, y) then
		return fail("Can't place it there")
	end
	s.data.home.decorStore[decorType] -= 1
	local d = { uid = "d" .. tostring(os.time()) .. tostring(math.random(100, 999)), type = decorType, x = x, y = y }
	table.insert(s.data.home.decor, d)
	local obj = sc.world:addObject(HomeScene.decorInst(d))
	sc:refreshObject(obj)
	sc.renderer:puff(sc.renderer:objectBase(obj))
	s:changed()
	s:fire("decor:placed", { type = decorType })
	return OK
end

function A.moveDecor(s, uid, x, y)
	local sc = home(s)
	local obj = sc and sc.world:byId(uid)
	if not obj or not HomeScene.canPlace(sc, obj.inst.decor, x, y, obj) then
		return fail("Can't move it there")
	end
	sc.world:removeObject(obj)
	sc.renderer:removeObject(obj, false)
	obj.inst.x, obj.inst.y = x, y
	for _, d in s.data.home.decor do
		if d.uid == uid then
			d.x, d.y = x, y
		end
	end
	sc:refreshObject(sc.world:addObject(obj.inst))
	s:changed()
	return OK
end

function A.storeDecor(s, uid)
	local sc = home(s)
	local obj = sc and sc.world:byId(uid)
	if not obj then
		return fail("Not found")
	end
	sc.world:removeObject(obj)
	sc.renderer:removeObject(obj, true)
	for i, d in s.data.home.decor do
		if d.uid == uid then
			table.remove(s.data.home.decor, i)
			s.data.home.decorStore[d.type] = (s.data.home.decorStore[d.type] or 0) + 1
			break
		end
	end
	s:changed()
	return OK
end

-- ---------- chapter panels ----------
function A.projectAdd(s, objId)
	return if s.scene then Interactions.projectAdd(s.scene, objId) else fail("No scene")
end

function A.craft(s, objId, what, recipeId)
	return if s.scene then Interactions.craftAction(s.scene, objId, what, recipeId) else fail("No scene")
end

function A.puzzleSolved(s, token)
	return if Story.puzzleSolved(s, token) then OK else fail("Unknown puzzle")
end

function A.bookRead(s, token)
	return if Story.bookRead(s, token) then OK else fail("Unknown book")
end

-- ---------- travel ----------
function A.startChapter(s, id)
	task.spawn(Scenes.goChapter, s, id, nil)
	return OK
end

function A.goHome(s)
	task.spawn(Scenes.goHome, s)
	return OK
end

-- ---------- settings ----------
function A.resetProgress(s)
	local DataTemplate = require(Game.DataTemplate)
	local fresh = DataTemplate()
	for k in s.data do
		s.data[k] = nil
	end
	for k, v in fresh do
		s.data[k] = v
	end
	s.resetPending = true
	s:changed()
	if A.onReset then
		task.spawn(A.onReset, s)
	end
	return OK
end

-- ---------- debug (Studio, or Settings.debug) ----------
local function debugAllowed()
	return Settings.debug or RunService:IsStudio()
end

function A.debug(s, what)
	if not debugAllowed() then
		return fail("Debug is off")
	end
	if what == "energy" then
		Energy.add(s, 500)
	elseif what == "coins" then
		Inventory.add(s, "coins", 1000)
		Inventory.add(s, "pearls", 20)
	elseif what == "level" then
		Progression.addXp(s, Balance.xpToNext(s.data.player.level))
	elseif what == "materials" then
		for _, id in { "bamboo", "wood", "rope", "clay", "cloth", "brick", "milk", "tea_leaves", "rice", "flour", "gur" } do
			Inventory.add(s, id, 10)
		end
	elseif what == "quest" then
		local track = Story.trackId(s)
		local active = Missions.active(s, track)
		if active[1] then
			Missions.forceComplete(s, track, active[1].id)
		end
	end
	return OK
end

return A
