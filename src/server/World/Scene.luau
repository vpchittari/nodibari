-- A loaded map for one player: the home base or a chapter level.
-- Handles: drawing it, taps, the queue of tapped jobs, walking the
-- player's character there (the client animates the walk), fog,
-- markers, carrying things (move tool).
--
-- HomeScene / ChapterScene create a Scene and add hooks:
--   scene.onBuilding(obj), scene.onTravel(levelId), scene.markerList(),
--   scene.onRefresh(), scene.onAvatarCell(cell), scene.mistOf(x, y)

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Shared = ReplicatedStorage.Shared
local Settings = require(Shared.Config.Settings)
local Visuals = require(Shared.Visuals)
local WorldMap = require(Shared.Util.WorldMap)
local Renderer = require(script.Parent.Renderer)
local Game = script.Parent.Parent.Game
local Energy = require(Game.Energy)
local Interactions = require(Game.Interactions)

local Scene = {}
Scene.__index = Scene

local C = Settings.cell

--[[
	opts = { kind, map, store, fog, trackId, collections, avatar = {x,y} | nil }
]]
function Scene.new(s, opts)
	local self = setmetatable({}, Scene)
	self.s = s
	self.kind = opts.kind
	self.trackId = opts.trackId
	self.collections = opts.collections or {}
	self.world = WorldMap.new(opts.map, opts.store, opts.fog)
	self.renderer = Renderer.new(self.world)
	self.queue = {}
	self.busy = false
	self.carrying = nil
	self.walkSeq = 0
	local start = opts.avatar
	if not (start and self.world:isWalkable(start.x, start.y)) then
		start = opts.map.start
	end
	self.cell = { x = start.x, y = start.y }
	return self
end

-- Draw everything (after hooks are set).
function Scene:build()
	self.renderer:buildFloor()
	for _, obj in self.world.objects do
		self.renderer:createObject(obj, self:keyFor(obj))
	end
	self.world:computeReach(self.cell.x, self.cell.y)
	self.world:updateReveal()
	self.renderer:buildFog(function(x, y)
		return self.mistOf and self.mistOf(x, y)
	end)
	self:placeCharacter()
	self:refresh()
end

function Scene:cellCenter(x, y): Vector3
	return Renderer.cellCenter(x, y)
end

-- The cell the player's character is standing on right now.
function Scene:charCell()
	local char = self.s.player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not root then
		return nil
	end
	local p = root.Position
	return { x = math.floor(p.X / C), y = math.floor(p.Z / C) }
end

-- Take the character's real position as Nila's cell (she may have
-- walked there with the keyboard).
function Scene:updateCellFromCharacter()
	local c = self:charCell()
	if not c or (c.x == self.cell.x and c.y == self.cell.y) or not self.world:isWalkable(c.x, c.y) then
		return
	end
	self.cell = c
	if self.onAvatarCell then
		self.onAvatarCell(c)
	end
end

function Scene:syncCell()
	if not self.busy and not self.destroyed then
		self:updateCellFromCharacter()
	end
end

function Scene:placeCharacter()
	local char = self.s.player.Character
	if char and char.PrimaryPart then
		char:PivotTo(CFrame.new(self:cellCenter(self.cell.x, self.cell.y) + Vector3.new(0, 3.2, 0)))
	end
end

-- The visual key for an object in its current state.
function Scene:keyFor(obj): string?
	local d, inst = obj.def, obj.inst
	local st = self.world.store[obj.id] or {}
	if d.interact == "door" then
		local side = inst.orient == "v"
		if inst.style then
			local k = if st.o then inst.style.open else inst.style.closed
			if not k then
				return nil
			end
			return if side and Visuals.has(k .. "_v") then k .. "_v" else k
		end
		if inst.gate then
			return if st.o then nil else "bound_fence"
		end
		if st.o then
			return if side then "door_side_open" else "door_open"
		end
		if inst.lock then
			return "door_locked"
		end
		return if side then "door_side_closed" else "door_closed"
	end
	if d.interact == "repair" and st.r then
		return inst.repairedSprite or d.repairedSprite or d.sprite
	end
	if d.interact == "harvest" and st.d and d.spentSprite then
		return d.spentSprite
	end
	if d.interact == "project" then
		local stages = inst.stages or d.stages or {}
		for i = math.min(st.s or 0, #stages), 1, -1 do
			if stages[i].sprite then
				return stages[i].sprite
			end
		end
	end
	if st.o and d.openSprite then
		return d.openSprite
	end
	if st.done and d.doneSprite then
		return d.doneSprite
	end
	return inst.sprite or d.sprite
end

function Scene:refreshObject(obj)
	self.renderer:createObject(obj, self:keyFor(obj))
end

-- Recompute what's reachable, lift mist, update markers.
function Scene:refresh(opts)
	self.renderer:updateColliders()
	self.world:computeReach(self.cell.x, self.cell.y)
	local fresh = self.world:updateReveal()
	if #fresh > 0 then
		self.renderer:reveal(fresh, opts and opts.origin or self.cell)
	end
	for _, obj in self.world.objects do
		self.renderer:updateInteract(obj)
	end
	self:updateMarkers()
	if self.onRefresh then
		self.onRefresh()
	end
end

function Scene:updateMarkers()
	local want = if self.markerList then self.markerList() else {}
	for _, obj in self.world.objects do
		self.renderer:setMarker(obj, want[obj.id])
	end
end

-- Remove a cleared object for good.
function Scene:clearObject(obj, delay: number?)
	self.world:state(obj).c = 1
	self.world:removeObject(obj)
	local function go()
		self.renderer:removeObject(obj, true)
		self:refresh({ origin = obj })
	end
	if delay then
		task.delay(delay, go)
	else
		go()
	end
	self.s:changed()
end

-- ---------------------------------------------------------
-- Taps and the job queue
-- ---------------------------------------------------------

function Scene:tap(objId: string)
	local obj = self.world:byId(objId)
	if not obj or table.find(self.queue, obj) then
		return
	end
	if self.world.fog and not self.world:isRevealedObj(obj) then
		return
	end
	if not self.world:canInteract(obj) then
		self.s:toast("Clear a path to reach that first", "👉")
		return
	end
	local why = Interactions.blockedReason(self, obj)
	if why then
		self.s:toast(why, "🔒")
		return
	end
	local reserved = 0
	for _, o in self.queue do
		reserved += Interactions.tapCost(self, o)
	end
	local cost = Interactions.tapCost(self, obj)
	if cost > 0 then
		Energy.tick(self.s)
		if Energy.current(self.s) < reserved + cost then
			self.s:emit("open", "energy", { needed = cost })
			return
		end
		self.s:emit("float", `-{cost}⚡`, { x = obj.x + obj.w / 2, y = obj.y })
	end
	table.insert(self.queue, obj)
	self:processQueue()
end

function Scene:tapCell(x: number, y: number)
	if self.busy or not self.world:isReachable(x, y) then
		return
	end
	self:updateCellFromCharacter()
	self.world:computeReach(self.cell.x, self.cell.y)
	self.busy = true
	task.spawn(function()
		self:walk(self.world:pathToCell(x, y))
		self.busy = false
		self:refresh()
		if #self.queue > 0 then
			self:processQueue()
		end
	end)
end

function Scene:processQueue()
	if self.busy then
		return
	end
	self.busy = true
	task.spawn(function()
		while self.queue[1] and not self.destroyed do
			local obj = self.queue[1]
			if table.find(self.world.objects, obj) then
				self:updateCellFromCharacter()
				self.world:computeReach(self.cell.x, self.cell.y)
				local path = self.world:pathTo(obj)
				if path then
					if not self:walk(path) then
						table.clear(self.queue) -- the player took over with the keyboard
						break
					end
					self.world:computeReach(self.cell.x, self.cell.y)
					local ok, err = pcall(Interactions.run, self, obj)
					if not ok then
						warn("[Interaction failed]", obj.id, err)
					end
				end
			end
			table.remove(self.queue, 1)
		end
		self.busy = false
		if not self.destroyed then
			self:refresh()
		end
	end)
end

-- Walk along cells; the client animates it and says when it's done.
-- Returns false if the player cancelled it (by moving with the keyboard).
function Scene:walk(path): boolean
	if not path or #path == 0 or self.destroyed then
		return not self.destroyed
	end
	self.walkSeq += 1
	local token = self.walkSeq
	local points = {}
	for _, c in path do
		table.insert(points, self:cellCenter(c.x, c.y))
	end
	self.s.walkDone = nil
	self.s:emit("walk", token, points)
	local deadline = os.clock() + #path * Settings.walkSeconds * 3 + 3
	while self.s.walkDone ~= token and os.clock() < deadline and not self.destroyed do
		task.wait(0.05)
	end
	if self.s.walkDone == token and not self.s.walkArrived then
		self:updateCellFromCharacter()
		return false
	end
	local last = path[#path]
	self.cell = { x = last.x, y = last.y }
	if self.s.walkDone ~= token then
		self:placeCharacter() -- the client didn't answer: snap into place
	end
	if self.onAvatarCell then
		self.onAvatarCell(self.cell)
	end
	return true
end

-- Progress bar over the object while Nila works on it.
function Scene:work(obj, seconds: number)
	self.s:emit("work", obj.id, seconds)
	task.wait(seconds)
end

-- ---------------------------------------------------------
-- Move tool: carry an object to a drop zone
-- ---------------------------------------------------------

function Scene:pickUp(obj)
	self.carrying = obj
	self.world:removeObject(obj)
	self.renderer:removeObject(obj, false)
	local char = self.s.player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if root then
		local m = Visuals.build(self:keyFor(obj) or obj.def.sprite, 1, 1, obj.id)
		for _, p in m:GetDescendants() do
			if p:IsA("BasePart") then
				p.Anchored = false
				p.Massless = true
				p.CanCollide = false
			end
		end
		m:PivotTo(root.CFrame * CFrame.new(0, 3.2, 0))
		local weld = Instance.new("WeldConstraint")
		weld.Part0 = root
		weld.Part1 = m.PrimaryPart
		weld.Parent = m
		for _, p in m:GetDescendants() do
			if p:IsA("BasePart") and p ~= m.PrimaryPart then
				local w2 = Instance.new("WeldConstraint")
				w2.Part0, w2.Part1 = m.PrimaryPart, p
				w2.Parent = p
			end
		end
		m.Name = "Carried"
		m.Parent = char
		self.carryModel = m
	end
	self.s:emit("carry", { name = obj.def.name })
	self:refresh()
	self.s:fire("object:pickedup", { id = obj.id, type = obj.type })
end

function Scene:dropCarried(zone)
	local obj = self.carrying
	if not obj then
		return
	end
	local free = {}
	local function try(x, y, inside)
		local o = self.world:objectAt(x, y)
		local ok = if inside then (not o or o == zone) else (self.world:isWalkable(x, y) and not o)
		if ok and not (x == self.cell.x and y == self.cell.y) then
			table.insert(free, { x = x, y = y })
		end
	end
	for y = zone.y, zone.y + zone.h - 1 do
		for x = zone.x, zone.x + zone.w - 1 do
			try(x, y, true)
		end
	end
	if #free == 0 then -- full: next to it
		for y = zone.y - 1, zone.y + zone.h do
			for x = zone.x - 1, zone.x + zone.w do
				try(x, y, false)
			end
		end
	end
	if #free == 0 then
		self.s:toast("No room left here")
		return
	end
	table.sort(free, function(a, b)
		local da = (a.x - self.cell.x) ^ 2 + (a.y - self.cell.y) ^ 2
		local db = (b.x - self.cell.x) ^ 2 + (b.y - self.cell.y) ^ 2
		return da < db
	end)
	local c = free[1]
	self:work(zone, 0.3)
	local st = self.world:state(obj)
	st.m, st.mx, st.my = 1, c.x, c.y
	local placed = self.world:addObject(obj.inst)
	self:refreshObject(placed)
	self.renderer:puff(self.renderer:objectBase(placed))
	self:endCarry()
	self.s:changed()
	self:refresh()
	self.s:fire("object:moved", { id = obj.id, type = obj.type, tags = obj.def.tags or {}, target = zone.id, zone = zone.zone })
end

function Scene:endCarry()
	if self.carryModel then
		self.carryModel:Destroy()
		self.carryModel = nil
	end
	self.carrying = nil
	self.s:emit("carry", nil)
end

function Scene:destroy()
	self.destroyed = true
	if self.carryModel then
		self.carryModel:Destroy()
	end
	self.renderer:destroy()
	self.s:emit("carry", nil)
end

Scene.CELL = C
return Scene
