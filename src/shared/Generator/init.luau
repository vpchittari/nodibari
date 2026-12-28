-- Map generator: turns a chapter "brief" into a map.
--
--   local Generator = require(Shared.Generator)
--   local map = Generator.generate(level.brief, missions)
--
-- The same brief + seed always gives the same map. Change the seed
-- for a different layout. Brief format: see docs/ADDING_CHAPTERS.md.
--
-- Map coordinates are 0-based. map.tiles / map.zoneMap are rows:
-- tiles[y + 1][x + 1]. zoneMap holds the 1-based zone index (0 = none).

local Rng = require(script.Parent.Util.Rng)
local Grid = require(script.Grid)
local Layout = require(script.Layout)
local Populate = require(script.Populate)
local Budget = require(script.Budget)
local Objects = require(script.Parent.Data.Objects)
local Tiles = require(script.Parent.Data.Tiles)
local Balance = require(script.Parent.Config.Balance)

local Generator = {}
Generator.Grid = Grid

local function zoneById(map, id)
	for _, z in map.zones do
		if z.id == id then
			return z
		end
	end
	return nil
end

-- "clear 6 dust in verandah" objectives => ensure rules
local function ensureRulesFromMissions(missions)
	local rules = {}
	for _, m in missions or {} do
		for _, o in m.objectives or {} do
			if o.type == "clear" and o.zone then
				table.insert(rules, { zone = o.zone, tag = o.tag, object = o.object, count = o.count or 1 })
			end
		end
	end
	return rules
end

local function covers(o, x, y): boolean
	local d = Objects[o.type]
	local w, h = 1, 1
	if d and d.size then
		w, h = d.size[1], d.size[2]
	end
	return x >= o.x and y >= o.y and x < o.x + w and y < o.y + h
end

-- Every floor cell must be reachable once clutter is cleared; drop
-- non-clearable scenery (trees, maze walls) that cuts an area off.
local function validate(map)
	local doorAt = {}
	for _, o in map.objects do
		if o.type == "door" then
			doorAt[Grid.key(o.x, o.y)] = true
		end
	end
	local function blocked(x, y)
		if doorAt[Grid.key(x, y)] then
			return false
		end
		local t = Grid.get(map.tiles, x, y)
		if not t or not (Tiles[t] and Tiles[t].walk) then
			return true
		end
		for _, o in map.objects do
			if o.scenery and covers(o, x, y) then
				return true
			end
		end
		return false
	end
	for _ = 1, 3 do
		local seen = { [Grid.key(map.start.x, map.start.y)] = true }
		local q = { map.start }
		local head = 1
		while q[head] do
			local c = q[head]
			head += 1
			for _, d in { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } } do
				local x, y = c.x + d[1], c.y + d[2]
				local k = Grid.key(x, y)
				if not seen[k] and not blocked(x, y) then
					seen[k] = true
					table.insert(q, { x = x, y = y })
				end
			end
		end
		local cut = {}
		for _, z in map.zones do
			for y = z.y, z.y + z.h - 1 do
				for x = z.x, z.x + z.w - 1 do
					if not blocked(x, y) and not seen[Grid.key(x, y)] then
						table.insert(cut, { x = x, y = y })
					end
				end
			end
		end
		if #cut == 0 then
			return
		end
		local before = #map.objects
		local keep = {}
		for _, o in map.objects do
			local remove = false
			if o.scenery and o.zone then
				for _, c in cut do
					if math.abs(c.x - o.x) + math.abs(c.y - o.y) <= 1 then
						remove = true
						break
					end
				end
			end
			if not remove then
				table.insert(keep, o)
			end
		end
		map.objects = keep
		if #keep == before then
			table.insert(map.meta.warnings, `{#cut} cells unreachable (e.g. {cut[1].x},{cut[1].y})`)
			return
		end
	end
end

-- Hand edits from the brief (coordinates relative to the zone).
local function applyOverrides(map, placer, ov)
	if not ov then
		return
	end
	for _, id in ov.remove or {} do
		for i, o in map.objects do
			if o.id == id then
				table.remove(map.objects, i)
				break
			end
		end
	end
	for id, props in ov.edit or {} do
		for _, o in map.objects do
			if o.id == id then
				for k, v in props do
					o[k] = v
				end
			end
		end
	end
	for _, a in ov.add or {} do
		local zone = zoneById(map, a.zone)
		if zone then
			local x, y = zone.x + a.x, zone.y + a.y
			local keep = {}
			for _, o in map.objects do
				if not (o.x == x and o.y == y) then
					table.insert(keep, o)
				end
			end
			map.objects = keep
			local extra = { cost = Balance.resolveCost(Objects[a.type] and Objects[a.type].cost) }
			for k, v in a do
				if k ~= "type" and k ~= "zone" and k ~= "x" and k ~= "y" then
					extra[k] = v
				end
			end
			Populate.placeObject(map, placer, zone, a.type, x, y, extra)
		end
	end
end

function Generator.generate(brief, missions)
	local rng = Rng.new(tostring(brief.seed or "monsoon"))
	local skel = Layout.layoutZones(brief, rng)
	local map = {
		version = 1,
		seed = brief.seed,
		width = skel.width,
		height = skel.height,
		tiles = skel.tiles,
		zoneMap = skel.zoneMap,
		zones = skel.zones,
		doors = skel.doors,
		boundary = skel.boundary,
		objects = {},
		start = nil,
		meta = { warnings = {}, budgets = {} },
	}
	local placer = Populate.createPlacer(map)
	local zoneDef = {}
	for _, z in brief.zones do
		zoneDef[z.id] = z
	end

	-- 1. structure
	Populate.placeDoors(map, placer)
	Populate.placeBoundary(map, placer)
	Populate.placeStart(map, placer, zoneById(map, brief.startZone) or map.zones[1])
	Populate.reserveDoorways(map, placer)

	-- 2. contents (story objects first so they get the best spots)
	for _, zone in map.zones do
		Populate.paintFloor(map, zone, rng)
	end
	for _, zone in map.zones do
		local specials = {}
		for _, p in brief.place or {} do
			if p.zone == zone.id then
				table.insert(specials, p)
			end
		end
		Populate.placeSpecials(map, placer, zone, specials, rng)
	end
	for _, zone in map.zones do
		Populate.placeWallClutter(map, placer, zone, rng)
		Populate.placeMazeWalls(map, placer, zone, rng)
		Populate.placeEdgeScenery(map, placer, zone, rng)
		Populate.placeTreasure(map, placer, zone, rng)
		Populate.placeClutter(map, placer, zone, rng, zoneDef[zone.id].density)
	end

	-- 3. objectives
	local rules = table.clone(brief.ensure or {})
	for _, r in ensureRulesFromMissions(missions) do
		table.insert(rules, r)
	end
	for _, rule in rules do
		local zone = zoneById(map, rule.zone)
		if zone then
			Populate.ensureObjects(map, placer, zone, rule, rng)
		end
	end
	for _, rule in brief.hide or {} do
		local zone = zoneById(map, rule.zone)
		if zone then
			Populate.hideItems(map, zone, rule, rng)
		else
			table.insert(map.meta.warnings, `hide: unknown zone {rule.zone}`)
		end
	end

	-- 4. energy budget
	for _, z in brief.zones do
		Budget.apply(map, z)
	end

	-- 5. hand edits + sanity check
	applyOverrides(map, placer, brief.overrides)
	validate(map)
	map.boundary = nil
	return map
end

-- Quick text preview (for the Output window / tests)
function Generator.toAscii(map): string
	local CH = { void = " ", wall = "#", grass = ".", dirt = ":", brick = "=", redfloor = "_", wood = "-", tiled = "+", water = "~", sand = ",", ghat = "g" }
	local rows = {}
	for y = 1, map.height do
		local r = {}
		for x = 1, map.width do
			r[x] = CH[map.tiles[y][x]] or "?"
		end
		rows[y] = r
	end
	for _, o in map.objects do
		local row = rows[o.y + 1]
		if row then
			local d = Objects[o.type]
			row[o.x + 1] = if o.type == "door" then "D" elseif o.scenery then "T" elseif o.hides then "$" elseif d and d.interact == "talk" then "@" else string.sub(o.type, 1, 1)
		end
	end
	if map.start then
		rows[map.start.y + 1][map.start.x + 1] = "S"
	end
	local out = {}
	for y, r in rows do
		out[y] = table.concat(r)
	end
	return table.concat(out, "\n")
end

return Generator
