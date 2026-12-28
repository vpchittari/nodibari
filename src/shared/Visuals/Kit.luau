-- Tiny helpers for building blocky "Roblox style" models from parts.
-- Every model is built around its base centre at (0, 0, 0): x right,
-- y up, z towards the camera (south). 1 map cell = Settings.cell studs.

local Kit = {}

local function color(c)
	if typeof(c) == "Color3" then
		return c
	end
	return Color3.fromHex(c)
end
Kit.color = color

-- Start a new model with an invisible root part at the base (its pivot).
function Kit.model(name: string)
	local m = Instance.new("Model")
	m.Name = name
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Size = Vector3.new(0.2, 0.2, 0.2)
	root.Transparency = 1
	root.Anchored = true
	root.CanCollide = false
	root.CanQuery = false
	root.Parent = m
	m.PrimaryPart = root
	return m
end

-- Add a part. pos = centre of the part relative to the model base.
-- opts: material, shape ("Ball"|"Cylinder"|"Wedge"|"Corner"), rot = {x,y,z} degrees,
--       transparency, neon, reflect
function Kit.part(m, size: Vector3, pos: Vector3, c, opts)
	opts = opts or {}
	local p
	if opts.shape == "Wedge" then
		p = Instance.new("WedgePart")
	elseif opts.shape == "Corner" then
		p = Instance.new("CornerWedgePart")
	else
		p = Instance.new("Part")
		if opts.shape == "Ball" then
			p.Shape = Enum.PartType.Ball
		elseif opts.shape == "Cylinder" then
			p.Shape = Enum.PartType.Cylinder
		end
	end
	p.Size = size
	local r = opts.rot or { 0, 0, 0 }
	p.CFrame = CFrame.new(pos) * CFrame.Angles(math.rad(r[1]), math.rad(r[2]), math.rad(r[3]))
	p.Color = color(c)
	p.Material = if opts.neon then Enum.Material.Neon else Enum.Material[opts.material or "SmoothPlastic"]
	p.Transparency = opts.transparency or 0
	p.Reflectance = opts.reflect or 0
	p.Anchored = true
	p.CanCollide = false
	p.CastShadow = false
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = m
	return p
end

-- shortcuts
function Kit.box(m, sx, sy, sz, x, y, z, c, opts)
	return Kit.part(m, Vector3.new(sx, sy, sz), Vector3.new(x, y, z), c, opts)
end

function Kit.ball(m, d, x, y, z, c, opts)
	opts = opts or {}
	opts.shape = "Ball"
	return Kit.part(m, Vector3.new(d, d, d), Vector3.new(x, y, z), c, opts)
end

-- upright cylinder (Roblox cylinders lie along X, so rotate)
function Kit.cyl(m, d, len, x, y, z, c, opts)
	opts = opts or {}
	opts.shape = "Cylinder"
	opts.rot = opts.rot or { 0, 0, 90 }
	return Kit.part(m, Vector3.new(len, d, d), Vector3.new(x, y, z), c, opts)
end

-- lying cylinder along X
function Kit.log(m, d, len, x, y, z, c, opts)
	opts = opts or {}
	opts.shape = "Cylinder"
	return Kit.part(m, Vector3.new(len, d, d), Vector3.new(x, y, z), c, opts)
end

-- simple pitched roof: two wedges meeting at the top
function Kit.roof(m, w, d, h, y, c, opts)
	opts = opts or {}
	local o1 = table.clone(opts)
	o1.shape, o1.rot = "Wedge", { 0, 90, 0 }
	Kit.part(m, Vector3.new(d, h, w / 2), Vector3.new(-w / 4, y + h / 2, 0), c, o1)
	local o2 = table.clone(opts)
	o2.shape, o2.rot = "Wedge", { 0, -90, 0 }
	Kit.part(m, Vector3.new(d, h, w / 2), Vector3.new(w / 4, y + h / 2, 0), c, o2)
end

-- deterministic jitter from a string (so the same object looks the same)
function Kit.rng(seed: string)
	local h = 7
	for i = 1, #seed do
		h = (h * 31 + string.byte(seed, i)) % 2147483647
	end
	return Random.new(h)
end

function Kit.shade(c, amt: number)
	local col = color(c)
	if amt >= 0 then
		return col:Lerp(Color3.new(1, 1, 1), amt)
	end
	return col:Lerp(Color3.new(0, 0, 0), -amt)
end

return Kit
