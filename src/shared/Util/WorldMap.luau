-- The logic of a map (no drawing here): which cells are walkable,
-- where objects are, what the avatar can reach, what is revealed
-- through the mist, and how to walk to an object. Used for the home
-- base and every chapter level.
--
-- Coordinates are 0-based cells. `store` is the saved object state:
--   store[id] = { c = cleared, t = taps, o = opened, r = repaired,
--                 d = spent, s = stage, m = moved, mx, my, done }

local Shared = script.Parent.Parent
local Objects = require(Shared.Data.Objects)
local Tiles = require(Shared.Data.Tiles)
local Balance = require(Shared.Config.Balance)
local Grid = require(Shared.Generator.Grid)

local WorldMap = {}
WorldMap.__index = WorldMap

local REVEAL_RADIUS = 3.2
local DIRS8 = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 }, { 1, 1 }, { 1, -1 }, { -1, 1 }, { -1, -1 } }

function WorldMap.new(map, store, fog: boolean)
	local self = setmetatable({}, WorldMap)
	self.map = map
	self.w, self.h = map.width, map.height
	self.tiles = map.tiles
	self.zoneMap = map.zoneMap or Grid.new(map.width, map.height, 0)
	self.zones = map.zones or {}
	self.store = store
	self.fog = fog
	self.occ = Grid.new(self.w, self.h, false)
	self.objects = {}
	self.revealed = {}
	self.reach = nil
	for _, inst in map.objects do
		local st = store[inst.id]
		if not (st and st.c) then
			self:addObject(inst)
		end
	end
	return self
end

-- ---------- objects ----------

function WorldMap.defOf(t: string)
	return Objects[t] or { name = t, sprite = t, interact = "none" }
end

function WorldMap:state(obj)
	local st = self.store[obj.id]
	if not st then
		st = {}
		self.store[obj.id] = st
	end
	return st
end

-- What tapping an object does right now (changes after repairs etc.)
function WorldMap:interactOf(obj): string
	local d, st = obj.def, self.store[obj.id] or {}
	if d.interact == "repair" and st.r then
		return d.afterRepair or "none"
	end
	if d.interact == "harvest" and st.d then
		return "none"
	end
	if d.interact == "project" and (st.s or 0) >= #(obj.inst.stages or d.stages or {}) then
		return d.afterDone or "none"
	end
	if d.interact == "carry" and st.m then
		return "none"
	end
	return obj.inst.interact or d.interact or "none"
end

function WorldMap:addObject(inst)
	local def = WorldMap.defOf(inst.type)
	local size = inst.size or def.size or { 1, 1 }
	local st0 = self.store[inst.id]
	local obj = {
		id = inst.id,
		type = inst.type,
		x = if st0 and st0.m then st0.mx else inst.x,
		y = if st0 and st0.m then st0.my else inst.y,
		w = size[1],
		h = size[2],
		zone = inst.zone,
		inst = inst,
		def = def,
		cost = inst.cost or Balance.resolveCost(def.cost),
		taps = inst.taps or def.taps or def.uses or 1,
	}
	table.insert(self.objects, obj)
	self:forCells(obj, function(x, y)
		if self:inside(x, y) then
			Grid.set(self.occ, x, y, obj)
		end
	end)
	return obj
end

function WorldMap:removeObject(obj)
	local i = table.find(self.objects, obj)
	if i then
		table.remove(self.objects, i)
	end
	self:forCells(obj, function(x, y)
		if Grid.get(self.occ, x, y) == obj then
			Grid.set(self.occ, x, y, false)
		end
	end)
end

function WorldMap:forCells(obj, fn)
	for dy = 0, obj.h - 1 do
		for dx = 0, obj.w - 1 do
			fn(obj.x + dx, obj.y + dy)
		end
	end
end

function WorldMap:objectAt(x: number, y: number)
	return Grid.get(self.occ, x, y) or nil
end

function WorldMap:byId(id: string)
	for _, o in self.objects do
		if o.id == id then
			return o
		end
	end
	return nil
end

-- ---------- cells ----------

function WorldMap:inside(x, y): boolean
	return x >= 0 and y >= 0 and x < self.w and y < self.h
end

function WorldMap:tileAt(x, y): string
	return Grid.get(self.tiles, x, y) or "void"
end

function WorldMap:zoneAt(x, y): number
	return Grid.get(self.zoneMap, x, y) or 0
end

function WorldMap:blocksMovement(obj): boolean
	if not obj then
		return false
	end
	local st = self.store[obj.id] or {}
	if obj.def.interact == "door" then
		return not st.o
	end
	if st.r and obj.def.walkableWhenRepaired then
		return false
	end
	return obj.def.blocks ~= false
end

function WorldMap:isWalkable(x, y): boolean
	if not self:inside(x, y) then
		return false
	end
	local o = self:objectAt(x, y)
	if o and o.def.interact == "door" and (self.store[o.id] or {}).o then
		return true -- open doors & bridges
	end
	local t = Tiles[self:tileAt(x, y)]
	if not (t and t.walk) then
		return false
	end
	return not self:blocksMovement(o)
end

-- ---------- reachability ----------

function WorldMap:key(x, y): number
	return y * self.w + x
end

-- Breadth-first search from (sx, sy): distance + parent per cell.
function WorldMap:computeReach(sx: number, sy: number)
	local dist, parent = {}, {}
	local start = self:key(sx, sy)
	dist[start] = 0
	local q, head = { { sx, sy } }, 1
	while q[head] do
		local x, y = q[head][1], q[head][2]
		head += 1
		local d = dist[self:key(x, y)]
		for _, dir in DIRS8 do
			local dx, dy = dir[1], dir[2]
			local nx, ny = x + dx, y + dy
			local k = self:key(nx, ny)
			if dist[k] == nil and self:isWalkable(nx, ny) then
				if dx ~= 0 and dy ~= 0 and (not self:isWalkable(x + dx, y) or not self:isWalkable(x, y + dy)) then
					continue -- no corner cutting
				end
				dist[k] = d + 1
				parent[k] = self:key(x, y)
				table.insert(q, { nx, ny })
			end
		end
	end
	self.reach = { dist = dist, parent = parent, sx = sx, sy = sy }
	return self.reach
end

function WorldMap:isReachable(x, y): boolean
	return self.reach ~= nil and self:inside(x, y) and self.reach.dist[self:key(x, y)] ~= nil
end

-- Cells next to (or inside, for walk-over things) an object to stand on.
function WorldMap:standCells(obj)
	local out = {}
	local blocks = self:blocksMovement(obj)
	for y = obj.y - 1, obj.y + obj.h do
		for x = obj.x - 1, obj.x + obj.w do
			local inside = x >= obj.x and x < obj.x + obj.w and y >= obj.y and y < obj.y + obj.h
			if self:isReachable(x, y) and (not inside or not blocks) then
				table.insert(out, { x = x, y = y })
			end
		end
	end
	return out
end

function WorldMap:canInteract(obj): boolean
	if self:interactOf(obj) == "none" then
		return false
	end
	if self.fog and not self:isRevealedObj(obj) then
		return false
	end
	return #self:standCells(obj) > 0
end

function WorldMap:pathToCell(tx: number, ty: number)
	if not self:isReachable(tx, ty) then
		return nil
	end
	local path = {}
	local k = self:key(tx, ty)
	local s = self:key(self.reach.sx, self.reach.sy)
	while k ~= s do
		table.insert(path, 1, { x = k % self.w, y = k // self.w })
		k = self.reach.parent[k]
		if k == nil then
			return nil
		end
	end
	return path
end

-- Path to the best cell next to an object (prefers standing in front).
function WorldMap:pathTo(obj)
	local cells = self:standCells(obj)
	if #cells == 0 then
		return nil
	end
	local dist = self.reach.dist
	table.sort(cells, function(a, b)
		local da, db = dist[self:key(a.x, a.y)], dist[self:key(b.x, b.y)]
		if da ~= db then
			return da < db
		end
		return a.y > b.y
	end)
	return self:pathToCell(cells[1].x, cells[1].y)
end

-- ---------- fog of war ----------

function WorldMap:zonesSeenFrom(x, y)
	local z = self:zoneAt(x, y)
	if z ~= 0 then
		return { [z] = true }
	end
	local s = {}
	for _, d in DIRS8 do
		local n = self:zoneAt(x + d[1], y + d[2])
		if n ~= 0 then
			s[n] = true
		end
	end
	return s
end

-- Reveal cells around everything reachable. Returns newly revealed cells.
function WorldMap:updateReveal()
	local fresh = {}
	if not self.fog then
		return fresh
	end
	local R = math.ceil(REVEAL_RADIUS)
	for k in self.reach.dist do
		local x, y = k % self.w, k // self.w
		local zones = self:zonesSeenFrom(x, y)
		for dy = -R, R do
			for dx = -R, R do
				if dx * dx + dy * dy > REVEAL_RADIUS * REVEAL_RADIUS then
					continue
				end
				local cx, cy = x + dx, y + dy
				if not self:inside(cx, cy) then
					continue
				end
				local ck = self:key(cx, cy)
				if self.revealed[ck] then
					continue
				end
				local z = self:zoneAt(cx, cy)
				if z ~= 0 and not zones[z] then
					continue
				end
				self.revealed[ck] = true
				table.insert(fresh, { x = cx, y = cy })
			end
		end
	end
	return fresh
end

function WorldMap:isRevealed(x, y): boolean
	return not self.fog or self.revealed[self:key(x, y)] == true
end

function WorldMap:isRevealedObj(obj): boolean
	local any = false
	self:forCells(obj, function(x, y)
		if self:isRevealed(x, y) then
			any = true
		end
	end)
	return any
end

function WorldMap:zone(id: string)
	for _, z in self.zones do
		if z.id == id then
			return z
		end
	end
	return nil
end

return WorldMap
