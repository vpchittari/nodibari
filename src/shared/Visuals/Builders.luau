-- Blocky model builders for every visual key used by the game data.
-- These are placeholders in a "Roblox style": replace any of them with
-- your own Model (ReplicatedStorage/Assets/<key>) or an asset id
-- (Visuals/AssetIds) — see docs/ASSETS.md.
--
-- Each builder: function(m, c) where m is the model (base centre at
-- 0,0,0) and c = { w, h (cells), C (studs per cell), r (Random) }.

local Kit = require(script.Parent.Kit)
local box, ball, cyl, log, roof = Kit.box, Kit.ball, Kit.cyl, Kit.log, Kit.roof

local P = {
	ink = "#3b2a1e", cream = "#f3e6c8", plaster = "#e8d5aa", ochre = "#d9a441", terracotta = "#c4623a",
	brick = "#a8452c", red = "#b3261e", maroon = "#7a1f1f", indigo = "#2f3e75", teal = "#2b7a78",
	shutter = "#3f6b4f", leaf = "#4f8a3b", leafDark = "#2f5e2a", leafLight = "#8cbf5a", bamboo = "#a7b85a",
	straw = "#d6b46a", wood = "#8a5a34", woodDark = "#5c3a20", woodLight = "#b98457", stone = "#9c9488",
	mud = "#8b6b4a", water = "#5d7f73", gold = "#e2b33c", brass = "#c9a043", white = "#fbf7ee",
	paper = "#efe0b8", clay = "#b86a43", dust = "#b3a58c", cloth = "#c9b89a",
}
local B = {}

-- ---------------- small families ----------------

local function pile(m, c, colors, n, spread, size)
	for i = 1, n do
		local col = colors[(i - 1) % #colors + 1]
		local s = size * (0.6 + c.r:NextNumber() * 0.6)
		ball(m, s, (c.r:NextNumber() - 0.5) * spread, s * 0.3, (c.r:NextNumber() - 0.5) * spread, col, { material = "Sand" })
	end
end

local function crate(m, s, x, y, z, col)
	box(m, s, s, s, x, y + s / 2, z, col, { material = "WoodPlanks" })
	box(m, s + 0.05, 0.15, s * 0.2, x, y + s * 0.75, z, Kit.shade(col, -0.25))
end

local function bush(m, c, col, n, r)
	for i = 1, n do
		local a = (i / n) * math.pi * 2
		ball(m, r * (0.8 + c.r:NextNumber() * 0.5), math.cos(a) * r * 0.45, r * 0.55, math.sin(a) * r * 0.45, Kit.shade(col, (c.r:NextNumber() - 0.5) * 0.3), { material = "Grass" })
	end
	ball(m, r * 1.1, 0, r * 0.8, 0, Kit.shade(col, 0.1), { material = "Grass" })
end

local function blades(m, c, col, n, h)
	for _ = 1, n do
		local x, z = (c.r:NextNumber() - 0.5) * 2.6, (c.r:NextNumber() - 0.5) * 2.6
		local hh = h * (0.6 + c.r:NextNumber() * 0.6)
		box(m, 0.15, hh, 0.35, x, hh / 2, z, Kit.shade(col, (c.r:NextNumber() - 0.5) * 0.3), { rot = { (c.r:NextNumber() - 0.5) * 30, c.r:NextNumber() * 180, (c.r:NextNumber() - 0.5) * 30 }, material = "Grass" })
	end
end

local function tree(m, c, trunkH, trunkCol, canopy, canopyCol, extra)
	cyl(m, 1.1, trunkH, 0, trunkH / 2, 0, trunkCol, { material = "Wood" })
	for i = 1, 5 do
		local a = i * 1.26
		ball(m, canopy * (0.55 + c.r:NextNumber() * 0.25), math.cos(a) * canopy * 0.35, trunkH + canopy * 0.15 + c.r:NextNumber(), math.sin(a) * canopy * 0.35, Kit.shade(canopyCol, (c.r:NextNumber() - 0.5) * 0.25), { material = "Grass" })
	end
	ball(m, canopy * 0.75, 0, trunkH + canopy * 0.45, 0, Kit.shade(canopyCol, 0.08), { material = "Grass" })
	if extra then
		extra(m, trunkH, canopy)
	end
end

local function palm(m, c, h)
	for i = 0, 5 do
		box(m, 0.8, h / 6 + 0.1, 0.8, i * 0.18, i * h / 6 + h / 12, 0, Kit.shade(P.wood, i % 2 == 0 and 0 or -0.1), { material = "Wood", rot = { 0, 0, -4 } })
	end
	for i = 1, 7 do
		local a = i * (360 / 7)
		box(m, 0.4, 0.25, 4.2, 1 + math.cos(math.rad(a)) * 1.8, h - 0.4, math.sin(math.rad(a)) * 1.8, P.leaf, { rot = { 20, a + 90, 0 }, material = "Grass" })
	end
	for i = 1, 3 do
		ball(m, 0.6, 1 + (i - 2) * 0.5, h - 1, 0.4, "#6b4a2b")
	end
end

local function chest(m, body, trim, open, jewel)
	box(m, 2.4, 1.4, 1.6, 0, 0.7, 0, body, { material = "WoodPlanks" })
	box(m, 2.5, 0.2, 1.7, 0, 1.0, 0, trim, { material = "Metal" })
	if open then
		box(m, 2.4, 1.2, 0.2, 0, 2.0, -0.85, Kit.shade(body, -0.1), { material = "WoodPlanks", rot = { -15, 0, 0 } })
		box(m, 2.0, 0.2, 1.2, 0, 1.4, 0, "#f2c94c", { neon = true })
	else
		box(m, 2.4, 0.6, 1.6, 0, 1.7, 0, Kit.shade(body, 0.08), { material = "WoodPlanks" })
		box(m, 0.4, 0.5, 0.1, 0, 1.3, 0.82, trim, { material = "Metal" })
	end
	if jewel then
		ball(m, 0.4, 0, 1.75, 0.82, "#c0392b", { neon = true })
	end
end

local function hut(m, wallCol, roofCol, w, d, wallH, roofH)
	box(m, w, wallH, d, 0, wallH / 2, 0, wallCol, { material = "Plaster" })
	roof(m, w + 0.8, d + 0.8, roofH, wallH, roofCol, { material = "Fabric" })
	box(m, 1.6, wallH * 0.75, 0.2, 0, wallH * 0.375, d / 2 + 0.05, P.woodDark, { material = "Wood" })
end

local function ruin(m, c, col, n)
	for _ = 1, n do
		local s = 0.6 + c.r:NextNumber() * 1.2
		box(m, s * 1.6, s * 0.5, s, (c.r:NextNumber() - 0.5) * c.w * c.C * 0.7, s * 0.25, (c.r:NextNumber() - 0.5) * c.h * c.C * 0.6, Kit.shade(col, (c.r:NextNumber() - 0.5) * 0.3), { material = "Wood", rot = { 0, c.r:NextNumber() * 180, (c.r:NextNumber() - 0.5) * 30 } })
	end
	blades(m, c, P.leaf, 10, 1.4)
end

local function figure(m, body, head, h)
	box(m, 1.2, h * 0.5, 0.9, 0, h * 0.25, 0, body)
	ball(m, 0.9, 0, h * 0.62, 0.1, head)
end

-- ---------------- interior (chapter 1 house) ----------------

B.obj_dust = function(m, c) pile(m, c, { P.dust, "#9c8f78", "#c7bba0" }, 7, 2.4, 1.0) end
B.obj_cobweb = function(m, c)
	box(m, 1.4, 1.2, 1.4, 0, 0.6, 0, P.wood, { material = "Wood", rot = { 0, 20, 8 } })
	box(m, 2.6, 2.2, 0.1, 0, 1.6, 0, "#eeeeee", { transparency = 0.45, rot = { 0, 30, 0 } })
	box(m, 2.2, 2.0, 0.1, 0.2, 1.5, 0, "#eeeeee", { transparency = 0.55, rot = { 0, -40, 0 } })
end
B.obj_papers = function(m, c)
	for i = 1, 8 do
		box(m, 1.0, 0.06, 1.3, (c.r:NextNumber() - 0.5) * 2.4, 0.05 + i * 0.04, (c.r:NextNumber() - 0.5) * 2.4, i % 2 == 0 and P.paper or "#e6d3a3", { rot = { 0, c.r:NextNumber() * 180, 0 } })
	end
end
B.obj_broken_chair = function(m)
	box(m, 1.6, 0.3, 1.6, 0, 0.5, 0, P.wood, { material = "Wood", rot = { 0, 0, 70 } })
	box(m, 1.6, 1.6, 0.25, -0.4, 0.8, -0.6, P.woodDark, { material = "Wood", rot = { 0, 20, 70 } })
	box(m, 0.25, 1.4, 0.25, 0.7, 0.3, 0.6, P.wood, { material = "Wood", rot = { 0, 0, 80 } })
end
B.obj_clay_pots = function(m)
	ball(m, 1.6, -0.6, 0.8, 0, P.clay, { material = "Slate" })
	ball(m, 1.2, 0.7, 0.6, 0.3, Kit.shade(P.clay, 0.1), { material = "Slate" })
	cyl(m, 0.7, 0.4, -0.6, 1.6, 0, Kit.shade(P.clay, -0.1), { material = "Slate" })
end
B.obj_cloth_pile = function(m, c) pile(m, c, { P.cloth, "#b85c4a", "#e8dcc2" }, 6, 2.2, 1.1) end
B.obj_basket = function(m)
	cyl(m, 2.0, 1.0, 0, 0.5, 0, P.straw, { material = "Fabric" })
	cyl(m, 1.6, 0.9, 0.3, 1.3, 0.2, Kit.shade(P.straw, -0.1), { material = "Fabric", rot = { 20, 0, 90 } })
end
B.obj_crates = function(m)
	crate(m, 2.0, 0, 0, 0, P.woodLight)
	crate(m, 1.6, 0.2, 2.0, -0.1, Kit.shade(P.woodLight, -0.1))
end
B.obj_rug_roll = function(m) log(m, 0.9, 3.2, 0, 0.45, 0, P.maroon, { material = "Fabric", rot = { 0, 30, 0 } }) end
B.obj_lamp_broken = function(m)
	cyl(m, 0.8, 1.0, 0, 0.3, 0, P.brass, { material = "Metal", rot = { 90, 0, 0 } })
	box(m, 0.5, 0.05, 0.4, 0.8, 0.05, 0.6, "#cfe8f0", { transparency = 0.3 })
end
B.obj_books_stack = function(m, c)
	for i = 0, 4 do
		box(m, 1.6, 0.35, 1.2, (c.r:NextNumber() - 0.5) * 0.3, 0.18 + i * 0.36, 0, ({ P.red, P.indigo, P.teal, P.ochre, P.maroon })[i + 1], { rot = { 0, c.r:NextNumber() * 30, 0 } })
	end
end
B.obj_fallen_shelf = function(m, c)
	box(m, 6.5, 0.4, 2.2, 0, 0.4, 0, P.woodDark, { material = "Wood", rot = { 0, 0, 6 } })
	for i = -2, 2 do
		box(m, 0.3, 0.8, 0.9, i * 1.2, 0.9, 0.3 + c.r:NextNumber() * 0.6, ({ P.red, P.indigo, P.teal, P.ochre, P.maroon })[i + 3], { rot = { 0, c.r:NextNumber() * 60, 70 } })
	end
end
B.obj_charpai = function(m)
	box(m, 6.6, 0.3, 2.8, 0, 1.0, 0, P.straw, { material = "Fabric", rot = { 0, 0, 3 } })
	for _, x in { -3.1, 3.1 } do
		for _, z in { -1.2, 1.2 } do
			box(m, 0.3, 1.0, 0.3, x, 0.5, z, P.wood, { material = "Wood" })
		end
	end
end
B.obj_trunk_big = function(m)
	box(m, 5.6, 1.8, 2.4, 0, 0.9, 0, "#5d7a8c", { material = "Metal" })
	box(m, 5.7, 0.25, 2.5, 0, 1.5, 0, "#3e5361", { material = "Metal" })
	ball(m, 0.5, -1.2, 1.0, 1.2, "#d07a5c")
	ball(m, 0.5, 1.2, 1.0, 1.2, "#e6c35c")
end
B.obj_almirah = function(m)
	box(m, 5.4, 7.2, 1.8, 0, 3.6, -0.3, P.woodDark, { material = "Wood" })
	box(m, 2.4, 5.6, 0.1, -1.3, 3.4, 0.65, "#b9d6e0", { reflect = 0.3 })
	box(m, 2.4, 5.6, 0.1, 1.3, 3.4, 0.65, Kit.shade(P.woodDark, 0.1), { material = "Wood" })
	box(m, 5.8, 0.4, 2.0, 0, 7.3, -0.3, P.wood, { material = "Wood" })
end
B.obj_loom = function(m)
	for _, x in { -3.2, 3.2 } do
		box(m, 0.4, 5.5, 0.4, x, 2.75, -2.5, P.wood, { material = "Wood" })
		box(m, 0.4, 2.5, 0.4, x, 1.25, 2.5, P.wood, { material = "Wood" })
	end
	box(m, 6.8, 0.4, 0.4, 0, 5.4, -2.5, P.woodDark, { material = "Wood" })
	box(m, 6.8, 0.3, 5.2, 0, 2.2, 0, P.wood, { material = "Wood" })
	box(m, 5.8, 0.05, 4.6, 0, 2.4, 0, "#f4efe2", { transparency = 0.15, material = "Fabric" })
	box(m, 5.6, 0.6, 1.2, 0, 1.0, 3.6, P.woodLight, { material = "Wood" })
end
local function desk(m, withBook)
	box(m, 6.4, 0.4, 3.0, 0, 2.6, 0, P.woodDark, { material = "Wood" })
	for _, x in { -2.9, 2.9 } do
		box(m, 0.4, 2.6, 2.6, x, 1.3, 0, P.wood, { material = "Wood" })
	end
	cyl(m, 0.5, 0.5, 2.2, 3.05, -0.6, "#1d1d2b")
	cyl(m, 0.6, 0.6, -2.2, 3.1, -0.6, P.brass, { material = "Metal" })
	box(m, 1.4, 0.05, 1.0, -0.6, 2.82, 0.4, P.paper)
	if withBook then
		box(m, 3.2, 0.1, 1.4, 0.4, 2.85, 0, P.red, { material = "Fabric" })
		box(m, 2.8, 0.5, 0.9, 0.4, 3.1, 0, P.woodLight, { material = "Wood" })
		box(m, 2.9, 0.1, 1.0, 0.4, 3.4, 0, "#f2c94c", { neon = true, transparency = 0.5 })
	end
end
B.obj_desk = function(m) desk(m, false) end
B.obj_desk_book = function(m) desk(m, true) end
B.obj_page = function(m)
	box(m, 1.6, 0.08, 1.2, 0, 0.1, 0, P.paper, { rot = { 0, 20, 0 } })
	box(m, 2.0, 0.02, 1.6, 0, 0.05, 0, "#f2c94c", { neon = true, transparency = 0.4, rot = { 0, 20, 0 } })
end

-- ---------------- nature ----------------

B.obj_weeds = function(m, c) blades(m, c, P.leaf, 14, 2.4) end
B.obj_bush = function(m, c) bush(m, c, P.leaf, 5, 1.6) end
B.obj_branch = function(m, c)
	log(m, 0.4, 3.2, 0, 0.25, 0, P.wood, { material = "Wood", rot = { 0, 35, 0 } })
	blades(m, c, P.leafLight, 5, 0.8)
end
B.obj_log = function(m) log(m, 1.6, 6.8, 0, 0.8, 0, P.wood, { material = "Wood" }) ; box(m, 2.4, 0.3, 1.2, -1, 1.6, 0, "#5f8a3b", { material = "Grass" }) end
B.obj_leaves = function(m, c) pile(m, c, { "#8a6a2c", "#a7792f", "#6f7d2c" }, 8, 2.6, 0.9) end
B.obj_vines = function(m, c)
	box(m, 0.3, 3.0, 0.3, 0, 1.5, 0, P.bamboo, { material = "Wood" })
	blades(m, c, P.leafDark, 12, 3.0)
end
B.obj_rocks = function(m, c)
	for i = 1, 4 do
		box(m, 0.9 + c.r:NextNumber(), 0.6 + c.r:NextNumber() * 0.6, 0.9, (c.r:NextNumber() - 0.5) * 2.2, 0.4, (c.r:NextNumber() - 0.5) * 2.2, i % 2 == 0 and P.stone or P.brick, { material = if i % 2 == 0 then "Slate" else "Brick", rot = { 0, c.r:NextNumber() * 90, 0 } })
	end
end
B.obj_puddle = function(m)
	cyl(m, 3.2, 0.1, 0, 0.06, 0, "#6f8a86", { reflect = 0.2, rot = { 0, 0, 90 } })
	box(m, 0.8, 0.05, 0.3, 0.6, 0.12, 0.3, "#8a6a2c")
end
B.obj_bamboo_clump = function(m, c)
	for i = 1, 6 do
		local hh = 6 + c.r:NextNumber() * 4
		cyl(m, 0.35, hh, (c.r:NextNumber() - 0.5) * 2, hh / 2, (c.r:NextNumber() - 0.5) * 2, P.bamboo, { material = "Wood" })
	end
	blades(m, c, P.leafLight, 6, 2)
end
B.obj_banana_plant = function(m, c)
	cyl(m, 0.7, 3.5, 0, 1.75, 0, "#7d9a4a", { material = "Wood" })
	for i = 1, 5 do
		box(m, 0.15, 3.0, 1.2, math.cos(i) * 1.2, 4.2, math.sin(i) * 1.2, P.leafLight, { rot = { math.sin(i) * 40, i * 72, math.cos(i) * 40 }, material = "Grass" })
	end
end
B.obj_broken_cart = function(m)
	box(m, 5.0, 0.4, 2.6, 0, 1.4, 0, P.wood, { material = "WoodPlanks", rot = { 0, 0, -8 } })
	log(m, 2.4, 0.3, -1.6, 1.2, 1.4, P.woodDark, { material = "Wood", rot = { 0, 90, 0 } })
	log(m, 2.4, 0.3, 2.4, 0.15, 1.2, P.woodDark, { material = "Wood", rot = { 0, 0, 90 } })
end
B.obj_hay = function(m) ball(m, 3.0, 0, 1.2, 0, P.straw, { material = "Fabric" }) ; cyl(m, 0.9, 0.7, 0.8, 0.35, 1.0, P.clay, { material = "Slate" }) end
B.obj_dig_spot = function(m, c)
	pile(m, c, { P.mud, "#7a5a3a" }, 5, 1.6, 1.0)
	ball(m, 0.4, 0.2, 0.9, 0.2, "#ffe27a", { neon = true })
end
B.tree_mango = function(m, c) tree(m, c, 5, P.woodDark, 7, P.leafDark, function(mm, th) for i = 1, 4 do ball(mm, 0.6, math.cos(i * 1.6) * 2.4, th + 1, math.sin(i * 1.6) * 2.4, "#e0b040") end end) end
B.tree_banyan = function(m, c)
	tree(m, c, 6, "#6b5a45", 9, "#3d6b35", function(mm)
		for i = 1, 6 do
			cyl(mm, 0.25, 6, math.cos(i) * 3, 3, math.sin(i) * 3, "#7a6a55", { material = "Wood" })
		end
	end)
end
B.tree_coconut = function(m, c) palm(m, c, 12) end
B.tree_flame = function(m, c) tree(m, c, 5, P.woodDark, 7.5, "#d8432b", nil) end
B.bound_hedge = function(m, c) bush(m, c, P.leafDark, 4, 2.2) end
B.bound_jungle = function(m, c)
	bush(m, c, "#2c4f2a", 5, 2.4)
	for _ = 1, 3 do
		cyl(m, 0.3, 7, (c.r:NextNumber() - 0.5) * 3, 3.5, (c.r:NextNumber() - 0.5) * 3, P.bamboo, { material = "Wood" })
	end
end
B.bound_fence = function(m)
	for _, x in { -1.8, 1.8 } do
		cyl(m, 0.35, 3, x, 1.5, 0, P.wood, { material = "Wood" })
	end
	box(m, 4, 0.25, 0.15, 0, 1.0, 0, P.bamboo, { material = "Wood" })
	box(m, 4, 0.25, 0.15, 0, 2.2, 0, P.bamboo, { material = "Wood" })
end

-- ---------------- home buildings ----------------

local function mansion(m, restored)
	local wall = if restored then "#f0d79c" else "#cdbb93"
	box(m, 19, 6, 10, 0, 3, 0, wall, { material = "Plaster" })
	box(m, 19, 6, 9, 0, 9, -0.5, Kit.shade(wall, 0.05), { material = "Plaster" })
	box(m, 19.6, 0.6, 10.6, 0, 6.2, 0, P.cream, { material = "Plaster" })
	box(m, 19.6, 1.0, 10, 0, 12.5, -0.5, P.cream, { material = "Plaster" })
	for i = -2, 2 do
		box(m, 2.4, 4.2, 0.3, i * 3.6, 2.1, 5.05, if restored then "#3b2a1e" else "#2a2a2a")
		local open = restored
		box(m, 2.0, 3.0, 0.3, i * 3.6, 9, 4.05, if open then "#ffd98a" else P.shutter, { neon = open })
	end
	box(m, 5, 0.6, 2, 0, 0.3, 6, P.stone, { material = "Slate" })
	if not restored then
		for i = 1, 4 do
			box(m, 0.4, 5, 0.4, -8 + i * 3, 7, 4.7, P.leafDark, { material = "Grass", rot = { 0, 0, 15 } })
		end
	else
		for i = -1, 1, 2 do
			cyl(m, 1.2, 1, i * 7.5, 0.5, 6, P.clay, { material = "Slate" })
			ball(m, 1.4, i * 7.5, 1.4, 6, P.leaf, { material = "Grass" })
		end
	end
end
B.bld_main_house_dusty = function(m) mansion(m, false) end
B.bld_main_house = function(m) mansion(m, true) end
B.bld_kitchen = function(m)
	hut(m, "#d9b98a", P.straw, 9, 5, 3.6, 3)
	cyl(m, 1.4, 1.2, 4.8, 0.6, 2.6, P.clay, { material = "Slate" })
	ball(m, 0.8, 4.8, 2.2, 2.6, "#dddddd", { transparency = 0.5 })
end
B.bld_kitchen_ruin = function(m, c) ruin(m, c, P.straw, 9) ; box(m, 4, 2, 0.6, -1, 1, -1, "#cbb08a", { material = "Plaster", rot = { 0, 10, 0 } }) end
B.bld_bamboo = function(m, c)
	for i = 1, 8 do
		cyl(m, 0.4, 9 + c.r:NextNumber() * 3, -3 + c.r:NextNumber() * 6, 5, -2, P.bamboo, { material = "Wood" })
	end
	for i = 0, 2 do
		log(m, 0.5, 7, 0, 0.3 + i * 0.5, 2, Kit.shade(P.bamboo, -0.1), { material = "Wood" })
	end
end
B.bld_bamboo_ruin = function(m, c) ruin(m, c, P.bamboo, 10) end
B.bld_garden = function(m)
	for i = -1, 1 do
		box(m, 2.6, 0.6, 6, i * 3.6, 0.3, 0, P.mud, { material = "Ground" })
		for z = -2, 2 do
			ball(m, 1.0, i * 3.6, 1.0, z * 1.2, P.leaf, { material = "Grass" })
		end
	end
	box(m, 0.2, 3, 0.2, 5.4, 1.5, -2.6, P.bamboo, { material = "Wood" })
end
B.bld_garden_ruin = function(m, c) ruin(m, c, P.mud, 6) end
B.bld_cowshed = function(m)
	for _, x in { -4, 4 } do
		for _, z in { -2, 2 } do
			box(m, 0.4, 4, 0.4, x, 2, z, P.bamboo, { material = "Wood" })
		end
	end
	roof(m, 10, 6, 2.5, 4, P.straw, { material = "Fabric" })
	box(m, 3, 2, 1.4, -1, 1.6, 0, "#7a4a2a")
	box(m, 1, 1, 1, 0.9, 2.2, 0, "#f4efe6")
	ball(m, 2.4, 3, 1, 1.5, P.straw, { material = "Fabric" })
end
B.bld_cowshed_ruin = function(m, c) ruin(m, c, P.bamboo, 9) end
B.bld_market = function(m)
	for _, x in { -4, 4 } do
		box(m, 0.4, 4.2, 0.4, x, 2.1, 1.8, P.bamboo, { material = "Wood" })
		box(m, 0.4, 4.6, 0.4, x, 2.3, -1.8, P.bamboo, { material = "Wood" })
	end
	box(m, 9.2, 0.2, 4.6, 0, 4.6, 0, P.red, { material = "Fabric", rot = { 8, 0, 0 } })
	box(m, 8, 1.4, 2.6, 0, 0.7, 0.4, P.woodLight, { material = "Wood" })
	for i = -2, 2 do
		ball(m, 0.9, i * 1.5, 1.8, 0.4, ({ "#e0b040", P.clay, P.leaf, P.red, P.brass })[i + 3])
	end
end
B.bld_market_ruin = function(m, c) ruin(m, c, P.red, 7) end
B.obj_boat = function(m)
	box(m, 11, 1.6, 3.4, 0, 0.6, 0, P.woodDark, { material = "Wood" })
	box(m, 2, 1.4, 3.0, -6, 1.2, 0, P.woodDark, { material = "Wood", rot = { 0, 0, 25 } })
	box(m, 2, 1.4, 3.0, 6, 1.2, 0, P.woodDark, { material = "Wood", rot = { 0, 0, -25 } })
	box(m, 4.4, 2.4, 3.2, 0, 2.4, 0, P.straw, { material = "Fabric" })
end
B.deco_pond = function(m)
	cyl(m, 10.5, 0.4, 0, 0.2, 0, P.brick, { material = "Brick", rot = { 0, 0, 90 } })
	cyl(m, 9.5, 0.45, 0, 0.25, 0, "#3f6f6a", { reflect = 0.25, rot = { 0, 0, 90 } })
	for i = 1, 4 do
		cyl(m, 1.4, 0.1, math.cos(i * 1.7) * 2.8, 0.5, math.sin(i * 1.7) * 2.8, P.leaf, { rot = { 0, 0, 90 } })
	end
	ball(m, 0.8, 1.6, 0.7, 1.0, "#f3a6c8")
end

-- ---------------- decorations ----------------

B.deco_pot = function(m) cyl(m, 1.6, 1.4, 0, 0.7, 0, P.clay, { material = "Slate" }) ; ball(m, 1.8, 0, 2.0, 0, P.leaf, { material = "Grass" }) end
B.deco_hibiscus = function(m, c) bush(m, c, P.leaf, 5, 1.5) ; for i = 1, 5 do ball(m, 0.5, math.cos(i) * 1.1, 1.8 + (i % 2) * 0.5, math.sin(i) * 1.1, P.red) end end
B.deco_lantern = function(m) box(m, 0.4, 5, 0.4, 0, 2.5, 0, P.woodDark, { material = "Wood" }) ; box(m, 1.4, 0.3, 0.3, 0.6, 4.9, 0, P.woodDark) ; box(m, 0.7, 1.0, 0.7, 1.1, 4.2, 0, "#ffd98a", { neon = true }) end
B.deco_bench = function(m) box(m, 6, 0.4, 1.6, 0, 1.4, 0, P.wood, { material = "Wood" }) ; box(m, 6, 1.4, 0.3, 0, 2.3, -0.7, P.wood, { material = "Wood" }) ; for _, x in { -2.6, 2.6 } do box(m, 0.4, 1.4, 1.4, x, 0.7, 0, P.woodDark, { material = "Wood" }) end end
B.deco_alpona = function(m) cyl(m, 3.6, 0.05, 0, 0.03, 0, "#9b4a33", { rot = { 0, 0, 90 } }) ; cyl(m, 2.6, 0.06, 0, 0.05, 0, P.white, { rot = { 0, 0, 90 } }) ; cyl(m, 1.6, 0.07, 0, 0.06, 0, "#9b4a33", { rot = { 0, 0, 90 } }) end
B.deco_horse = function(m) box(m, 2, 1, 0.8, 0, 1.6, 0, P.terracotta, { material = "Slate" }) ; box(m, 0.6, 2.2, 0.6, 0.8, 2.6, 0, P.terracotta, { material = "Slate", rot = { 0, 0, -15 } }) ; for _, x in { -0.7, 0.7 } do box(m, 0.3, 1.2, 0.3, x, 0.6, 0, P.terracotta, { material = "Slate" }) end end
B.deco_swing = function(m) for _, x in { -2.8, 2.8 } do box(m, 0.4, 5.5, 0.4, x, 2.75, 0, P.wood, { material = "Wood" }) end ; box(m, 6, 0.4, 0.4, 0, 5.5, 0, P.woodDark, { material = "Wood" }) ; box(m, 2.6, 0.2, 1.0, 0, 1.4, 0, P.woodLight, { material = "Wood" }) ; for _, x in { -1.1, 1.1 } do box(m, 0.08, 4, 0.08, x, 3.4, 0, P.straw) end end
B.deco_lotus_bowl = function(m) cyl(m, 2.4, 0.6, 0, 0.3, 0, P.brass, { material = "Metal", rot = { 0, 0, 90 } }) ; ball(m, 0.7, 0.3, 0.7, 0, "#f3a6c8") ; ball(m, 0.5, -0.5, 0.65, 0.3, "#f2c94c") end
B.deco_fanush = function(m) for _, x in { -2.8, 2.8 } do cyl(m, 0.3, 5, x, 2.5, 0, P.bamboo, { material = "Wood" }) end ; for i = -2, 2 do box(m, 0.7, 0.9, 0.7, i * 1.1, 4.2 - math.abs(i) * 0.2, 0, ({ P.red, P.gold, P.teal, P.terracotta, P.indigo })[i + 3], { neon = true }) end end

-- ---------------- chests, items lying around ----------------

B.obj_chest_wood = function(m) chest(m, P.wood, "#4a4a4a", false) end
B.obj_chest_wood_open = function(m) chest(m, P.wood, "#4a4a4a", true) end
B.obj_chest_brass = function(m) chest(m, P.woodDark, P.brass, false) end
B.obj_chest_brass_open = function(m) chest(m, P.woodDark, P.brass, true) end
B.obj_chest_ornate = function(m) chest(m, "#6b2d1f", P.gold, false, true) end
B.obj_chest_ornate_open = function(m) chest(m, "#6b2d1f", P.gold, true, true) end

-- ---------------- doors & gates ----------------

local function door(m, c, state)
	-- sits in a wall cell; the wall tile itself is drawn by the renderer
	if state == "open" then
		box(m, 0.3, 3.2, c.C * 0.45, -c.C * 0.45, 1.6, 0, P.woodDark, { material = "Wood" })
		return
	end
	box(m, c.C * 0.9, 3.6, 0.5, 0, 1.8, 0, P.woodDark, { material = "Wood" })
	ball(m, 0.4, 0.6, 1.8, 0.3, P.brass, { material = "Metal" })
	if state == "locked" then
		box(m, c.C * 0.95, 0.2, 0.2, 0, 1.6, 0.35, "#555555", { material = "Metal" })
		box(m, 0.6, 0.7, 0.3, 0, 1.4, 0.45, P.brass, { material = "Metal" })
	end
end
B.door_closed = function(m, c) door(m, c, "closed") end
B.door_locked = function(m, c) door(m, c, "locked") end
B.door_open = function(m, c) door(m, c, "open") end
B.door_side_closed = function(m, c) door(m, c, "closed") ; m:SetAttribute("Turn", 90) end
B.door_side_open = function(m, c) door(m, c, "open") ; m:SetAttribute("Turn", 90) end

-- ---------------- festival (names match the web game's kn_* sprites) ----------------

B.kn_hen = function(m) box(m, 1.8, 1.4, 2.0, 0, 0.9, 0, "#f4efe6") ; box(m, 0.9, 0.9, 0.9, 0, 1.9, 0.9, "#f4efe6") ; box(m, 0.4, 0.3, 0.3, 0, 1.9, 1.45, "#e0a040") ; box(m, 0.3, 0.5, 0.6, 0, 2.5, 0.8, P.red) end
B.kn_chick = function(m) box(m, 0.9, 0.8, 0.9, 0, 0.5, 0, "#ffd34d") ; box(m, 0.25, 0.2, 0.2, 0, 0.6, 0.55, "#e08a30") end
B.kn_jackal = function(m) box(m, 1.2, 1.2, 2.4, 0, 1.2, 0, "#c48a4a") ; box(m, 1.0, 1.0, 1.0, 0, 1.9, 1.3, "#c48a4a") ; box(m, 0.3, 0.5, 0.2, -0.3, 2.6, 1.2, "#8a5a2a") ; box(m, 0.3, 0.5, 0.2, 0.3, 2.6, 1.2, "#8a5a2a") ; for _, x in { -0.4, 0.4 } do for _, z in { -0.8, 0.8 } do box(m, 0.3, 0.7, 0.3, x, 0.35, z, "#8a5a2a") end end end
B.kn_monkey = function(m) box(m, 1.2, 1.4, 1.0, 0, 1.0, 0, "#8a5a3a") ; ball(m, 1.1, 0, 2.1, 0.1, "#8a5a3a") ; box(m, 0.7, 0.5, 0.2, 0, 2.0, 0.6, "#e0b48a") ; box(m, 0.2, 1.6, 0.2, 0.5, 1.0, -0.6, "#6a4a2a", { rot = { -30, 0, 0 } }) end
B.kn_cow = function(m) box(m, 2.2, 2.0, 3.6, 0, 2.0, 0, "#f4efe6") ; box(m, 1.4, 1.4, 1.4, 0, 2.6, 2.2, "#f4efe6") ; box(m, 1.0, 0.9, 1.0, 0.6, 2.4, -0.8, "#3a2a20") ; for _, x in { -0.7, 0.7 } do for _, z in { -1.3, 1.3 } do box(m, 0.4, 1.2, 0.4, x, 0.6, z, "#e6dccc") end end end
local fenceRail = function(m, broken)
	for _, x in { -1.9, 0, 1.9 } do
		box(m, 0.35, 2.6, 0.35, x, 1.3, 0, P.wood, { material = "Wood" })
	end
	if broken then
		box(m, 2.0, 0.25, 0.2, -1, 1.8, 0, P.woodLight, { material = "Wood" })
		box(m, 2.0, 0.25, 0.2, 1.0, 0.3, 0.5, P.woodLight, { material = "Wood", rot = { 0, 30, 20 } })
	else
		box(m, 4.0, 0.25, 0.2, 0, 1.8, 0, P.woodLight, { material = "Wood" })
		box(m, 4.0, 0.25, 0.2, 0, 1.0, 0, P.woodLight, { material = "Wood" })
	end
end
B.kn_fence = function(m) fenceRail(m, false) end
B.kn_fence_broken = function(m) fenceRail(m, true) end
B.kn_gate = function(m) fenceRail(m, false) ; box(m, 1.6, 2.0, 0.25, 0, 1.2, 0.1, P.wood, { material = "WoodPlanks" }) end
B.kn_gate_v = function(m) B.kn_gate(m) ; m:SetAttribute("Turn", 90) end
local function bridge(m, broken)
	box(m, 3.6, 0.3, if broken then 1.6 else 4.0, 0, 0.4, if broken then -1.2 else 0, P.woodLight, { material = "WoodPlanks" })
	for _, x in { -1.8, 1.8 } do
		log(m, 0.4, 4.0, x, 1.0, 0, P.woodDark, { material = "Wood", rot = { 0, 90, if broken and x > 0 then 25 else 0 } })
	end
end
B.kn_bridge = function(m) bridge(m, false) end
B.kn_bridge_v = function(m) bridge(m, false) ; m:SetAttribute("Turn", 90) end
B.kn_bridge_broken = function(m) bridge(m, true) end
B.kn_bridge_broken_v = function(m) bridge(m, true) ; m:SetAttribute("Turn", 90) end
B.kn_fallen_tree = function(m, c) log(m, 1.6, 4.4, 0, 0.8, 0, P.wood, { material = "Wood", rot = { 0, 15, 0 } }) ; bush(m, c, P.leaf, 3, 1.2) end
B.kn_arch = function(m) for _, x in { -1.8, 1.8 } do box(m, 0.4, 5, 0.4, x, 2.5, 0, P.wood, { material = "Wood" }) end ; box(m, 4, 0.4, 0.4, 0, 5, 0, P.woodDark) ; box(m, 1.6, 2.4, 0.1, 0, 3.6, 0, P.red, { material = "Fabric" }) end
B.kn_sheaf = function(m, c) blades(m, c, "#d9b85a", 14, 2.6) ; box(m, 1, 0.3, 1, 0, 1.0, 0, "#a88a3a") end
B.kn_paddy = function(m, c) blades(m, c, "#9cbf4a", 12, 1.8) end
B.kn_pumpkin_patch = function(m, c) blades(m, c, P.leaf, 5, 0.8) ; ball(m, 1.4, -0.4, 0.6, 0.2, "#e88a2c") ; ball(m, 1.0, 0.8, 0.45, -0.3, "#e88a2c") end
B.kn_palm = function(m, c) palm(m, c, 13) end
B.kn_palm_bend = function(m, c) palm(m, c, 11) end
B.kn_tree_round = function(m, c) tree(m, c, 5, P.wood, 6, "#3f8f5a", nil) end
B.kn_tree_oak = function(m, c) tree(m, c, 4, P.woodDark, 7, P.leafDark, nil) end
B.kn_bamboo_wall = function(m, c) for i = 1, 5 do cyl(m, 0.4, 7 + c.r:NextNumber() * 3, (c.r:NextNumber() - 0.5) * 3, 4, (c.r:NextNumber() - 0.5) * 2, "#3f7a4a", { material = "Wood" }) end end
B.kn_cane_wall = function(m, c) for i = 1, 6 do local hh = 6 + c.r:NextNumber() * 2 ; cyl(m, 0.3, hh, (c.r:NextNumber() - 0.5) * 3, hh / 2, (c.r:NextNumber() - 0.5) * 3, "#6f9a3a", { material = "Grass" }) end ; blades(m, c, "#4f8a3b", 6, 5) end
B.kn_sweetpotato_sack = function(m) box(m, 1.6, 2.0, 1.4, 0, 1.0, 0, "#c9a46a", { material = "Fabric" }) ; ball(m, 0.6, 0.8, 0.3, 0.8, "#c2507a") ; ball(m, 0.5, -0.6, 0.25, 0.9, "#c2507a") end
B.kn_veg_crate = function(m) crate(m, 2.0, 0, 0, 0, P.woodLight) ; ball(m, 1.0, -0.3, 2.2, 0, "#e88a2c") ; ball(m, 0.8, 0.5, 2.1, 0.3, "#6aa84f") end
B.kn_tool_box = function(m) crate(m, 2.2, 0, 0, 0, "#c0703a") ; box(m, 0.3, 1.6, 0.3, 0.3, 2.6, 0, "#888888", { material = "Metal", rot = { 0, 0, 20 } }) end
B.kn_rice_pot = function(m, c) cyl(m, 1.8, 1.4, 0, 0.7, 0, P.clay, { material = "Slate" }) ; blades(m, c, "#d9b85a", 6, 1.2) end
B.kn_lantern_chest = function(m) chest(m, P.wood, P.red, false) ; box(m, 0.8, 0.8, 0.8, 0, 2.5, 0, "#ffb347", { neon = true }) end
B.kn_banana_crate = function(m) crate(m, 2.0, 0, 0, 0, P.woodLight) ; box(m, 1.4, 0.4, 0.6, 0, 2.2, 0, "#f2d03a", { rot = { 0, 20, 10 } }) end
B.kn_cane_clump = function(m, c) for i = 1, 4 do cyl(m, 0.3, 4, (c.r:NextNumber() - 0.5) * 1.6, 2, (c.r:NextNumber() - 0.5) * 1.6, "#8fbf4a", { material = "Wood" }) end end
B.kn_grass = function(m, c) blades(m, c, "#5fa63a", 12, 1.8) end
B.kn_bush = function(m, c) bush(m, c, "#3f8f5a", 4, 1.5) end
B.kn_rock = function(m) box(m, 1.8, 0.9, 1.4, 0, 0.45, 0, "#8a8a8a", { material = "Slate", rot = { 0, 20, 0 } }) end
B.kn_stone = function(m) box(m, 2.4, 1.6, 2.0, 0, 0.8, 0, "#7a7a80", { material = "Slate", rot = { 0, 35, 0 } }) end
B.kn_stump = function(m) cyl(m, 1.6, 1.2, 0, 0.6, 0, P.wood, { material = "Wood" }) end
B.kn_log = function(m) log(m, 0.9, 3, 0, 0.45, 0, P.wood, { material = "Wood", rot = { 0, 60, 0 } }) end
B.kn_mushrooms = function(m) for i = 1, 3 do cyl(m, 0.25, 0.6, i - 2, 0.3, (i % 2) * 0.5, "#efe6d0") ; ball(m, 0.8, i - 2, 0.7, (i % 2) * 0.5, "#c9a46a") end end
B.kn_planks = function(m) for i = 0, 2 do box(m, 3, 0.2, 0.6, 0, 0.1 + i * 0.2, (i - 1) * 0.5, P.woodLight, { material = "WoodPlanks", rot = { 0, i * 15, 0 } }) end end
B.kn_cart = function(m) B.obj_broken_cart(m) end
B.kn_old_box = function(m) crate(m, 1.8, 0, 0, 0, "#b98457") end
B.kn_rubbish = function(m, c) pile(m, c, { "#888888", "#b0b0b0", "#7a5a3a", "#d0d0d0" }, 8, 2.4, 0.8) end
B.kn_fert_sack = function(m) box(m, 1.4, 1.8, 1.0, 0, 0.9, 0, "#c9b48a", { material = "Fabric" }) end
B.kn_bale = function(m) log(m, 1.8, 2.6, 0, 0.9, 0, "#e9c46a", { material = "Fabric", rot = { 0, 20, 0 } }) end
B.kn_pit = function(m) cyl(m, 3.2, 0.1, 0, 0.05, 0, "#3a2a1c", { rot = { 0, 0, 90 } }) ; box(m, 3.4, 0.3, 0.3, 0, 0.15, 1.6, P.woodLight) ; box(m, 3.4, 0.3, 0.3, 0, 0.15, -1.6, P.woodLight) end
B.kn_signpost = function(m) box(m, 0.35, 4, 0.35, 0, 2, 0, P.wood, { material = "Wood" }) ; box(m, 2.2, 0.6, 0.2, 0.6, 3.4, 0, P.woodLight, { material = "Wood" }) ; box(m, 2.0, 0.6, 0.2, -0.5, 2.6, 0, P.woodLight, { material = "Wood", rot = { 0, 30, 0 } }) end
B.kn_signpost_broken = function(m) box(m, 0.35, 3, 0.35, 0, 0.2, 0, P.wood, { material = "Wood", rot = { 0, 0, 85 } }) ; box(m, 2, 0.15, 0.6, 0.5, 0.1, 0.8, P.woodLight, { rot = { 0, 40, 0 } }) end
B.kn_barrel = function(m) cyl(m, 2.0, 2.4, 0, 1.2, 0, P.wood, { material = "WoodPlanks" }) end
B.kn_barrel_full = function(m) B.kn_barrel(m) ; ball(m, 1.2, 0, 2.6, 0, "#e88a2c") ; ball(m, 0.8, 0.5, 2.5, 0.3, "#6aa84f") end
B.kn_pumpkin_plot = function(m) box(m, 3, 0.4, 3, 0, 0.2, 0, P.mud, { material = "Ground" }) end
B.kn_pumpkin_giant = function(m) B.kn_pumpkin_plot(m) ; ball(m, 3.4, 0, 1.9, 0, "#e88a2c") ; box(m, 0.4, 0.8, 0.4, 0, 3.8, 0, "#4f6a2a") end
B.kn_pumpkin_overgrown = function(m, c) bush(m, c, P.leaf, 6, 2.8) ; ball(m, 2.8, 1.6, 1.4, 1.2, "#e88a2c") ; ball(m, 2.0, -2.0, 1.0, 1.4, "#e88a2c") end
B.kn_kitchen = function(m) hut(m, "#c46a4a", "#b3261e", 7, 3.2, 3.2, 2.2) ; cyl(m, 1.2, 1.0, 3.6, 0.5, 1.4, "#555555", { material = "Metal" }) end
B.kn_kitchen_ruin = function(m, c) ruin(m, c, P.woodLight, 8) end
B.kn_muri_stall = function(m) B.bld_market(m) end
B.kn_cane_press = function(m) box(m, 2.4, 1.6, 1.6, 0, 0.8, 0, P.wood, { material = "Wood" }) ; cyl(m, 0.8, 1.2, 0, 2.2, 0, "#888888", { material = "Metal", rot = { 0, 0, 0 } }) end
local function feast(m, n)
	box(m, 6.6, 0.3, 2.6, 0, 2.4, 0, "#f3a6a0", { material = "Fabric" })
	for _, x in { -3, 3 } do
		for _, z in { -1, 1 } do
			box(m, 0.3, 2.4, 0.3, x, 1.2, z, P.woodLight, { material = "Wood" })
		end
	end
	if n >= 1 then cyl(m, 1.0, 0.5, -2, 2.8, 0, "#f2e6c0", { rot = { 0, 0, 90 } }) end
	if n >= 2 then ball(m, 0.6, 0, 2.8, 0, "#f4efe6") ; ball(m, 0.6, 0.6, 2.8, 0.2, "#f4efe6") end
	if n >= 3 then ball(m, 0.5, 2.2, 2.75, 0, "#c2507a") ; ball(m, 0.5, 2.6, 2.75, 0.3, "#c2507a") end
end
B.kn_table_0 = function(m) feast(m, 0) end
B.kn_table_1 = function(m) feast(m, 1) end
B.kn_table_2 = function(m) feast(m, 2) end
B.kn_table_3 = function(m) feast(m, 3) end
B.kn_nest_0 = function(m) cyl(m, 2.6, 0.3, 0, 0.15, 0, P.mud, { rot = { 0, 0, 90 } }) end
B.kn_nest_1 = function(m) B.kn_nest_0(m) ; for i = 1, 8 do local a = i * math.pi / 4 ; ball(m, 0.9, math.cos(a) * 1.1, 0.5, math.sin(a) * 1.1, "#e9c46a", { material = "Fabric" }) end end
B.kn_hen_coop = function(m) crate(m, 2.4, 0, 0, 0, P.straw) ; B.kn_chick(m) end
local function stage(m, n)
	if n == 0 then
		for i = 1, 5 do box(m, 5, 0.3, 0.8, (i - 3) * 0.6, 0.15 + i * 0.1, (i - 3) * 0.8, P.woodLight, { material = "WoodPlanks", rot = { 0, i * 12, 0 } }) end
		return
	end
	box(m, 11, 0.8, 6.5, 0, 0.4, 0, P.woodLight, { material = "WoodPlanks" })
	if n >= 2 then for _, x in { -5, 5 } do box(m, 0.5, 6, 0.5, x, 3.4, -2.8, P.wood, { material = "Wood" }) end ; box(m, 10.5, 0.4, 0.4, 0, 6.2, -2.8, P.woodDark) end
	if n >= 3 then box(m, 1.6, 2.6, 0.1, -2.5, 4.6, -2.7, P.red, { material = "Fabric" }) ; box(m, 1.6, 2.6, 0.1, 2.5, 4.6, -2.7, P.teal, { material = "Fabric" }) end
	if n >= 4 then for _, x in { -5, 5 } do box(m, 0.8, 0.8, 0.8, x, 1.6, 2.8, "#ffb347", { neon = true }) end end
	if n >= 5 then for _, x in { -2.5, 2.5 } do cyl(m, 1.4, 1.2, x, 1.4, 2.2, P.clay, { material = "Slate" }) end end
	if n >= 6 then for _, x in { -1, 0, 1 } do ball(m, 0.8, x * 1.4, 1.2, 2.6, ({ P.red, P.gold, "#f3a6c8" })[x + 2]) end end
end
for i = 0, 6 do
	B["kn_stage_" .. i] = function(m) stage(m, i) end
end

-- ---------------- markers & misc ----------------

B.fx_dropzone = function(m, c)
	box(m, c.w * c.C - 0.4, 0.06, c.h * c.C - 0.4, 0, 0.04, 0, "#f2b632", { neon = true, transparency = 0.55 })
end
B.obj_feather = function(m) box(m, 0.3, 0.05, 1.6, 0, 0.1, 0, "#f4efe6", { rot = { 0, 40, 0 } }) ; box(m, 1.4, 0.02, 1.4, 0, 0.05, 0, "#ffe9a8", { neon = true, transparency = 0.6 }) end

-- the web game's chr_* sprites (if a map uses one directly)
B.chr_nila = function(m) figure(m, P.teal, "#c68a5e", 5) end
B.chr_karim = function(m) figure(m, "#f2efe6", "#a7754d", 5) end
B.chr_pishima = function(m) figure(m, "#f4ead8", "#b98258", 4.8) end
B.kn_hari = function(m) figure(m, "#d9c27a", "#9c6a43", 5) end
B.kn_villager = function(m) figure(m, "#c2507a", "#b98258", 4.8) end

return { builders = B, palette = P }
