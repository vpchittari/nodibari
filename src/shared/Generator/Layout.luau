-- Step 1 of map generation: place each zone (room/area) as a
-- rectangle next to the previous one, add walls / hedges / water
-- around it and a door between each zone and the one it joins.

local Grid = require(script.Parent.Grid)
local Biomes = require(script.Parent.Biomes)

local Layout = {}

Layout.ZONE_SIZES = { small = { 7, 5 }, medium = { 9, 7 }, large = { 12, 9 } }
local SIDES = { "east", "south", "west", "north" }

function Layout.biome(id: string)
	local b = Biomes[id]
	if not b then
		error(`Unknown biome "{id}"`)
	end
	return b
end

local function floorOf(b): string
	return if type(b.floor) == "string" then b.floor else b.floor.base
end
Layout.floorOf = floorOf

function Layout.zoneSize(zone): (number, number)
	if type(zone.size) == "table" then
		return zone.size[1], zone.size[2]
	end
	local s = Layout.ZONE_SIZES[zone.size or "medium"]
	return s[1], s[2]
end

local function expand(r, n)
	return { x = r.x - n, y = r.y - n, w = r.w + 2 * n, h = r.h + 2 * n }
end
local function intersects(a, b)
	return a.x < b.x + b.w and b.x < a.x + a.w and a.y < b.y + b.h and b.y < a.y + a.h
end

local function tryAttach(p, w, h, side, rects, rng)
	local MIN = 3
	for _ = 1, 12 do
		local x, y
		if side == "east" or side == "west" then
			x = if side == "east" then p.x + p.w + 1 else p.x - 1 - w
			y = rng:int(p.y - h + MIN, p.y + p.h - MIN)
		else
			y = if side == "south" then p.y + p.h + 1 else p.y - 1 - h
			x = rng:int(p.x - w + MIN, p.x + p.w - MIN)
		end
		local cand = { x = x, y = y, w = w, h = h }
		local ok = true
		for _, q in rects do
			if intersects(cand, expand(q, 1)) then
				ok = false
				break
			end
		end
		if ok then
			return cand
		end
	end
	return nil
end

local function placeRects(zoneDefs, rng)
	local rects = {}
	for i, zone in zoneDefs do
		local w, h = Layout.zoneSize(zone)
		if i == 1 then
			table.insert(rects, { zone = zone, x = 0, y = 0, w = w, h = h })
			continue
		end
		local fromId = zone.from or zoneDefs[i - 1].id
		local parent
		for _, r in rects do
			if r.zone.id == fromId then
				parent = r
			end
		end
		if not parent then
			error(`Zone "{zone.id}": unknown 'from' zone "{fromId}"`)
		end
		local order
		if zone.attach then
			order = { zone.attach }
			for _, s in SIDES do
				if s ~= zone.attach then
					table.insert(order, s)
				end
			end
		else
			order = rng:shuffle({ "east", "south", "east", "south", "west", "north" })
		end
		local placed
		for _, side in order do
			local c = tryAttach(parent, w, h, side, rects, rng)
			if c then
				c.zone, c.side, c.parent = zone, side, parent
				placed = c
				break
			end
		end
		if not placed then
			error(`Zone "{zone.id}" doesn't fit next to "{parent.zone.id}". Try another 'attach' side or size.`)
		end
		table.insert(rects, placed)
	end
	return rects
end

local function forRing(r, fn)
	for x = r.x - 1, r.x + r.w do
		fn(x, r.y - 1)
		fn(x, r.y + r.h)
	end
	for y = r.y, r.y + r.h - 1 do
		fn(r.x - 1, y)
		fn(r.x + r.w, y)
	end
end

local function makeDoor(r, tiles, boundaryAt, rng)
	local p = r.parent
	local x, y, orient
	if r.side == "east" or r.side == "west" then
		x = if r.side == "east" then p.x + p.w else p.x - 1
		local lo, hi = math.max(r.y, p.y) + 1, math.min(r.y + r.h, p.y + p.h) - 2
		y = if hi >= lo then rng:int(lo, hi) else math.max(r.y, p.y)
		orient = "v"
	else
		y = if r.side == "south" then p.y + p.h else p.y - 1
		local lo, hi = math.max(r.x, p.x) + 1, math.min(r.x + r.w, p.x + p.w) - 2
		x = if hi >= lo then rng:int(lo, hi) else math.max(r.x, p.x)
		orient = "h"
	end
	local b, pb = Layout.biome(r.zone.biome), Layout.biome(p.zone.biome)
	local tile
	if r.zone.gate and r.zone.gate.overWater then
		tile = "water"
	else
		tile = floorOf(if b.outdoor and not pb.outdoor then pb else b)
	end
	Grid.set(tiles, x, y, tile)
	boundaryAt[Grid.key(x, y)] = nil
	return {
		x = x,
		y = y,
		orient = orient,
		zone = r.zone.id,
		fromZone = p.zone.id,
		outdoorGate = b.outdoor and pb.outdoor,
		lock = r.zone.unlock,
		style = r.zone.gate,
	}
end

-- Returns { width, height, tiles, zoneMap, zones, doors, boundary }
function Layout.layoutZones(brief, rng)
	local rects = placeRects(brief.zones, rng)
	local M = 2
	local minX, minY, maxX, maxY = math.huge, math.huge, -math.huge, -math.huge
	for _, r in rects do
		minX, minY = math.min(minX, r.x), math.min(minY, r.y)
		maxX, maxY = math.max(maxX, r.x + r.w), math.max(maxY, r.y + r.h)
	end
	local offX, offY = M - minX, M - minY
	local width, height = maxX - minX + 2 * M, maxY - minY + 2 * M
	for _, r in rects do
		r.x += offX
		r.y += offY
	end

	local tiles = Grid.new(width, height, "void")
	local zoneMap = Grid.new(width, height, 0)
	local boundaryAt = {}

	for i, r in rects do
		local base = floorOf(Layout.biome(r.zone.biome))
		for y = r.y, r.y + r.h - 1 do
			for x = r.x, r.x + r.w - 1 do
				Grid.set(tiles, x, y, base)
				Grid.set(zoneMap, x, y, i)
			end
		end
	end

	for _, r in rects do
		local b = Layout.biome(r.zone.biome)
		forRing(r, function(x, y)
			if Grid.get(zoneMap, x, y) ~= 0 then
				return
			end
			local k = Grid.key(x, y)
			local t = Grid.get(tiles, x, y)
			if not b.outdoor then
				Grid.set(tiles, x, y, "wall")
				boundaryAt[k] = nil
			elseif t ~= "wall" then
				local kind = r.zone.boundary or b.boundary or "hedge"
				if kind == "water" then
					Grid.set(tiles, x, y, "water")
					boundaryAt[k] = nil
				elseif t ~= "water" then
					Grid.set(tiles, x, y, if type(b.floor) == "string" then b.floor else "grass")
					boundaryAt[k] = { x = x, y = y, type = kind }
				end
			end
		end)
	end

	local doors = {}
	for i = 2, #rects do
		table.insert(doors, makeDoor(rects[i], tiles, boundaryAt, rng))
	end

	local zones = {}
	for i, r in rects do
		zones[i] = {
			id = r.zone.id,
			name = r.zone.name or r.zone.id,
			biome = r.zone.biome,
			outdoor = Layout.biome(r.zone.biome).outdoor == true,
			x = r.x,
			y = r.y,
			w = r.w,
			h = r.h,
			index = i,
		}
	end

	local boundary = {}
	for _, b in boundaryAt do
		table.insert(boundary, b)
	end
	table.sort(boundary, function(a, b)
		return if a.y == b.y then a.x < b.x else a.y < b.y
	end)

	return { width = width, height = height, tiles = tiles, zoneMap = zoneMap, zones = zones, doors = doors, boundary = boundary }
end

return Layout
