-- Step 2 of map generation: fill each zone. Every step is its own
-- function so you can reuse or reorder them (see GenerateMap).
--   paintFloor, placeStart, reserveDoorways, placeDoors, placeBoundary,
--   placeSpecials, placeWallClutter, placeMazeWalls, placeEdgeScenery,
--   placeTreasure, placeClutter, ensureObjects, hideItems

local Grid = require(script.Parent.Grid)
local Layout = require(script.Parent.Layout)
local Objects = require(script.Parent.Parent.Data.Objects)
local Balance = require(script.Parent.Parent.Config.Balance)

local Populate = {}

local function sizeOf(t: string): (number, number)
	local d = Objects[t]
	local s = d and d.size
	if s then
		return s[1], s[2]
	end
	return 1, 1
end
Populate.sizeOf = sizeOf

local function costOf(t: string): number
	local d = Objects[t]
	return Balance.resolveCost(d and d.cost)
end

local function dist(a, b): number
	return math.abs(a.x - b.x) + math.abs(a.y - b.y)
end

local function zoneCells(zone)
	local cells = {}
	for y = zone.y, zone.y + zone.h - 1 do
		for x = zone.x, zone.x + zone.w - 1 do
			table.insert(cells, { x = x, y = y })
		end
	end
	return cells
end

local function filter(list, fn)
	local out = {}
	for _, v in list do
		if fn(v) then
			table.insert(out, v)
		end
	end
	return out
end

-- Placement helper shared by all steps.
function Populate.createPlacer(map)
	local placer = { occ = Grid.new(map.width, map.height, false), reserved = {}, counter = 0 }
	function placer.nextId(zoneId: string): string
		placer.counter += 1
		return zoneId .. "-" .. placer.counter
	end
	function placer.isReserved(x, y): boolean
		return placer.reserved[Grid.key(x, y)] == true
	end
	function placer.reserve(x, y)
		placer.reserved[Grid.key(x, y)] = true
	end
	return placer
end

function Populate.fits(placer, zone, t: string, x: number, y: number, ignoreReserved: boolean?): boolean
	local w, h = sizeOf(t)
	for dy = 0, h - 1 do
		for dx = 0, w - 1 do
			local cx, cy = x + dx, y + dy
			if cx < zone.x or cy < zone.y or cx >= zone.x + zone.w or cy >= zone.y + zone.h then
				return false
			end
			if Grid.get(placer.occ, cx, cy) then
				return false
			end
			if not ignoreReserved and placer.isReserved(cx, cy) then
				return false
			end
		end
	end
	return true
end

function Populate.placeObject(map, placer, zone, t: string, x: number, y: number, extra)
	local w, h = sizeOf(t)
	local inst = { id = (extra and extra.id) or placer.nextId(zone.id), type = t, x = x, y = y, zone = zone.id }
	if extra then
		for k, v in extra do
			if k ~= "id" then
				inst[k] = v
			end
		end
	end
	for dy = 0, h - 1 do
		for dx = 0, w - 1 do
			Grid.set(placer.occ, x + dx, y + dy, inst)
		end
	end
	table.insert(map.objects, inst)
	return inst
end

-- ---------------------------------------------------------------

function Populate.paintFloor(map, zone, rng)
	local b = Layout.biome(zone.biome)
	if type(b.floor) == "string" then
		return
	end
	for _, patch in b.floor.patches or {} do
		for _ = 1, patch.count or 2 do
			local cx = rng:int(zone.x, zone.x + zone.w - 1)
			local cy = rng:int(zone.y, zone.y + zone.h - 1)
			local r = patch.radius or 2
			for y = cy - r, cy + r do
				for x = cx - r, cx + r do
					if x >= zone.x and y >= zone.y and x < zone.x + zone.w and y < zone.y + zone.h then
						local d = math.sqrt((x - cx) ^ 2 + (y - cy) ^ 2)
						if d <= r - 0.3 + rng:range(-0.6, 0.6) then
							Grid.set(map.tiles, x, y, patch.tile)
						end
					end
				end
			end
		end
	end
end

function Populate.placeStart(map, placer, zone)
	local x, y = zone.x + 1, zone.y + math.floor(zone.h / 2)
	map.start = { x = x, y = y }
	for dy = -1, 1 do
		for dx = -1, 1 do
			placer.reserve(x + dx, y + dy)
		end
	end
end

function Populate.reserveDoorways(map, placer)
	for _, d in map.doors do
		if d.orient == "h" then
			placer.reserve(d.x, d.y - 1)
			placer.reserve(d.x, d.y + 1)
		else
			placer.reserve(d.x - 1, d.y)
			placer.reserve(d.x + 1, d.y)
		end
	end
end

function Populate.placeDoors(map, placer)
	for _, d in map.doors do
		local inst = {
			id = "door-" .. d.zone,
			type = "door",
			x = d.x,
			y = d.y,
			zone = d.zone,
			orient = d.orient,
			lock = d.lock,
			gate = d.outdoorGate,
			cost = Balance.resolveCost((d.style and d.style.cost) or (Objects.door and Objects.door.cost)),
		}
		if d.style then
			inst.style, inst.name, inst.verb = d.style, d.style.name, d.style.verb
		end
		Grid.set(placer.occ, d.x, d.y, inst)
		table.insert(map.objects, inst)
	end
end

function Populate.placeBoundary(map, placer)
	for _, b in map.boundary do
		local inst = { id = `b-{b.x}-{b.y}`, type = b.type, x = b.x, y = b.y, scenery = true }
		Grid.set(placer.occ, b.x, b.y, inst)
		table.insert(map.objects, inst)
	end
end

local function candidateCells(map, placer, zone, t, at, rng)
	local w, h = sizeOf(t)
	local cells = filter(zoneCells(zone), function(c)
		return Populate.fits(placer, zone, t, c.x, c.y)
	end)
	if type(at) == "table" then
		local want = { x = zone.x + at.x, y = zone.y + at.y }
		table.sort(cells, function(a, b)
			return dist(a, want) < dist(b, want)
		end)
		return cells
	end
	if at == "wall" then
		cells = filter(cells, function(c)
			return c.y == zone.y
		end)
	elseif at == "edge" then
		cells = filter(cells, function(c)
			return c.y == zone.y or c.x == zone.x or c.x + w == zone.x + zone.w or c.y + h == zone.y + zone.h
		end)
	end
	cells = rng:shuffle(cells)
	if at == "near_exit" then
		local door
		for _, d in map.doors do
			if d.fromZone == zone.id then
				door = d
				break
			end
		end
		if not door then
			for _, d in map.doors do
				if d.zone == zone.id then
					door = d
					break
				end
			end
		end
		if door then
			table.sort(cells, function(a, b)
				return dist(a, door) < dist(b, door)
			end)
		end
	elseif at == "near_start" and map.start then
		cells = filter(cells, function(c)
			return dist(c, map.start) >= 2
		end)
		table.sort(cells, function(a, b)
			return dist(a, map.start) < dist(b, map.start)
		end)
	elseif at == "center" then
		local mid = { x = zone.x + (zone.w - w) / 2, y = zone.y + (zone.h - h) / 2 }
		table.sort(cells, function(a, b)
			return dist(a, mid) < dist(b, mid)
		end)
	end
	return cells
end

-- Story objects: { object, zone, id, count, at = "wall"|"edge"|"near_start"|"near_exit"|"center"|{x,y}, props }
function Populate.placeSpecials(map, placer, zone, specials, rng)
	local list = {}
	for _, s in specials do
		if (s.count or 1) > 1 then
			for i = 1, s.count do
				local c = table.clone(s)
				c.id = if s.id then `{s.id}-{i}` else nil
				table.insert(list, c)
			end
		else
			table.insert(list, s)
		end
	end
	for _, s in list do
		local c = candidateCells(map, placer, zone, s.object, s.at, rng)[1]
		if not c then
			table.insert(map.meta.warnings, `No room for "{s.object}" in {zone.id}`)
			continue
		end
		local extra = { id = s.id, special = true, cost = costOf(s.object) }
		for k, v in s.props or {} do
			extra[k] = v
		end
		local inst = Populate.placeObject(map, placer, zone, s.object, c.x, c.y, extra)
		local d = Objects[s.object]
		if d and d.blocks == false then
			continue
		end
		local w, h = sizeOf(s.object)
		for dx = 0, w - 1 do
			placer.reserve(inst.x + dx, inst.y + h)
		end
	end
end

function Populate.placeWallClutter(map, placer, zone, rng)
	local b = Layout.biome(zone.biome)
	if not b.wallClutter or #b.wallClutter == 0 then
		return
	end
	local range = b.wallClutterCount or { 0, 1 }
	for _ = 1, rng:int(range[1], range[2]) do
		local t = rng:weighted(b.wallClutter).type
		local cells = rng:shuffle(filter(zoneCells(zone), function(c)
			return c.y == zone.y and Populate.fits(placer, zone, t, c.x, c.y)
		end))
		if cells[1] then
			Populate.placeObject(map, placer, zone, t, cells[1].x, cells[1].y, { cost = costOf(t) })
		end
	end
end

-- Maze walls: lines of non-clearable scenery with gaps (biome.maze).
function Populate.placeMazeWalls(map, placer, zone, rng)
	local b = Layout.biome(zone.biome)
	if not b.maze then
		return
	end
	local every = b.maze.spacing or 3
	local x = zone.x + every - 1
	while x < zone.x + zone.w - 1 do
		local gaps = { [rng:int(zone.y, zone.y + zone.h - 1)] = true, [rng:int(zone.y, zone.y + zone.h - 1)] = true }
		for y = zone.y, zone.y + zone.h - 1 do
			if not gaps[y] and not Grid.get(placer.occ, x, y) and not placer.isReserved(x, y) then
				if rng:chance(b.maze.fill or 0.8) then
					Populate.placeObject(map, placer, zone, b.maze.wall, x, y, { scenery = true })
				end
			end
		end
		x += every
	end
end

function Populate.placeEdgeScenery(map, placer, zone, rng)
	local b = Layout.biome(zone.biome)
	if not b.edgeScenery or #b.edgeScenery == 0 then
		return
	end
	local range = b.edgeCount or { 1, 2 }
	local n = rng:int(range[1], range[2])
	local edge = filter(zoneCells(zone), function(c)
		return (c.y == zone.y or c.x == zone.x or c.x == zone.x + zone.w - 1) and Populate.fits(placer, zone, "tree_mango", c.x, c.y)
	end)
	for i, c in rng:shuffle(edge) do
		if i > n then
			break
		end
		Populate.placeObject(map, placer, zone, rng:weighted(b.edgeScenery).type, c.x, c.y, { scenery = true })
	end
end

function Populate.placeTreasure(map, placer, zone, rng)
	local b = Layout.biome(zone.biome)
	local function put(t, range)
		range = range or { 0, 0 }
		for _ = 1, rng:int(range[1], range[2]) do
			local cells = rng:shuffle(filter(zoneCells(zone), function(c)
				return Populate.fits(placer, zone, t, c.x, c.y)
			end))
			if cells[1] then
				Populate.placeObject(map, placer, zone, t, cells[1].x, cells[1].y, { cost = costOf(t) })
			end
		end
	end
	put("chest_wood", b.chests)
	put("dig_spot", b.digSpots)
end

function Populate.placeClutter(map, placer, zone, rng, densityOverride: number?)
	local b = Layout.biome(zone.biome)
	local free = filter(zoneCells(zone), function(c)
		return not Grid.get(placer.occ, c.x, c.y) and not placer.isReserved(c.x, c.y)
	end)
	local target = math.floor(#free * (densityOverride or b.density or 0.5) + 0.5)
	local placed = 0
	local small = filter(b.clutter, function(c)
		local w, h = sizeOf(c.type)
		return w == 1 and h == 1
	end)
	for _, c in rng:shuffle(free) do
		if placed >= target then
			break
		end
		local t = rng:weighted(b.clutter).type
		if not Populate.fits(placer, zone, t, c.x, c.y) then
			if #small == 0 then
				continue
			end
			t = rng:weighted(small).type
			if not Populate.fits(placer, zone, t, c.x, c.y) then
				continue
			end
		end
		Populate.placeObject(map, placer, zone, t, c.x, c.y, { cost = costOf(t) })
		local w, h = sizeOf(t)
		placed += w * h
	end
end

local function hasTag(t, tag)
	local d = Objects[t]
	if not d or not d.tags then
		return false
	end
	return table.find(d.tags, tag) ~= nil
end

-- Make sure a zone has `count` clutter with a tag (for "clear 6 dust").
function Populate.ensureObjects(map, placer, zone, rule, rng)
	local function matches(o)
		return if rule.object then o.type == rule.object else hasTag(o.type, rule.tag)
	end
	local inZone = filter(map.objects, function(o)
		return o.zone == zone.id and Objects[o.type] and Objects[o.type].interact == "clear"
	end)
	local have = #filter(inZone, matches)
	if have >= rule.count then
		return
	end
	local pool = {}
	for t, d in Objects do
		local w, h = sizeOf(t)
		if w == 1 and h == 1 and (if rule.object then t == rule.object else hasTag(t, rule.tag)) then
			table.insert(pool, t)
		end
	end
	table.sort(pool)
	if #pool == 0 then
		table.insert(map.meta.warnings, `No 1x1 object with tag "{rule.tag or rule.object}"`)
		return
	end
	local swappable = filter(inZone, function(o)
		local w, h = sizeOf(o.type)
		return not matches(o) and w == 1 and h == 1 and not o.hides
	end)
	for _, o in rng:shuffle(swappable) do
		if have >= rule.count then
			break
		end
		o.type = rng:pick(pool)
		o.cost = costOf(o.type)
		have += 1
	end
	local free = filter(zoneCells(zone), function(c)
		return not Grid.get(placer.occ, c.x, c.y) and not placer.isReserved(c.x, c.y)
	end)
	for _, c in rng:shuffle(free) do
		if have >= rule.count then
			break
		end
		local t = rng:pick(pool)
		Populate.placeObject(map, placer, zone, t, c.x, c.y, { cost = costOf(t) })
		have += 1
	end
	if have < rule.count then
		table.insert(map.meta.warnings, `Only {have}/{rule.count} "{rule.tag or rule.object}" fit in {zone.id}`)
	end
end

-- Hide items under clutter, preferring spots away from the entrance.
function Populate.hideItems(map, zone, rule, rng)
	local entry = map.start or { x = zone.x, y = zone.y }
	for _, d in map.doors do
		if d.zone == zone.id then
			entry = d
			break
		end
	end
	local cands = filter(map.objects, function(o)
		return o.zone == zone.id and Objects[o.type] and Objects[o.type].interact == "clear" and not o.hides
	end)
	table.sort(cands, function(a, b)
		return dist(a, entry) > dist(b, entry)
	end)
	local n = rule.count or 1
	local cut = math.max(n, math.ceil(#cands * 0.7))
	local pool = {}
	for i = 1, math.min(cut, #cands) do
		pool[i] = cands[i]
	end
	pool = rng:shuffle(pool)
	for i = 1, n do
		local o = pool[i]
		if not o then
			table.insert(map.meta.warnings, `Not enough clutter in {zone.id} to hide {rule.item}`)
			break
		end
		o.hides = { item = rule.item, qty = rule.qty or 1 }
	end
end

return Populate
