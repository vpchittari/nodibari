-- Draws a WorldMap in the Workspace: floor tiles, low walls, Terrain
-- water, object models (from Visuals), the "mist" (fog of war) and
-- floating markers. Purely visual: the rules live in WorldMap.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local CollectionService = game:GetService("CollectionService")
local Shared = ReplicatedStorage.Shared
local Settings = require(Shared.Config.Settings)
local Tiles = require(Shared.Data.Tiles)
local Visuals = require(Shared.Visuals)
local Npc = require(script.Parent.Npc)

local C = Settings.cell
local Renderer = {}
Renderer.__index = Renderer

local MIST_DEFAULT = Color3.fromRGB(42, 29, 20)

function Renderer.new(world, opts)
	local self = setmetatable({}, Renderer)
	self.world = world
	self.opts = opts or {}
	self.models = {} -- obj.id -> Model
	self.fog = {} -- cell key -> Part
	self.markers = {} -- obj.id -> BillboardGui
	local old = workspace:FindFirstChild("World")
	if old then
		old:Destroy()
	end
	workspace.Terrain:Clear()
	self.root = Instance.new("Folder")
	self.root.Name = "World"
	self.root.Parent = workspace
	for _, n in { "Ground", "Objects", "Fog" } do
		local f = Instance.new("Folder")
		f.Name = n
		f.Parent = self.root
		self[n] = f
	end
	return self
end

function Renderer.cellCenter(x: number, y: number): Vector3
	return Vector3.new((x + 0.5) * C, 0, (y + 0.5) * C)
end

function Renderer:objectBase(obj): Vector3
	return Vector3.new((obj.x + obj.w / 2) * C, 0, (obj.y + obj.h / 2) * C)
end

-- ---------- floor ----------

local function jitterColor(hex: string, amount: number, x: number, y: number)
	local base = Color3.fromHex(hex)
	local n = ((x * 7349 + y * 9137 + x * y * 31) % 1000) / 1000
	local h, s, v = base:ToHSV()
	return Color3.fromHSV(h, s, math.clamp(v + (n - 0.5) * amount * 2, 0, 1))
end

function Renderer:buildFloor()
	local w = self.world
	-- dark base under everything (the "void")
	local base = Instance.new("Part")
	base.Name = "Base"
	base.Anchored = true
	base.Size = Vector3.new(w.w * C + 200, 1, w.h * C + 200)
	base.Position = Vector3.new(w.w * C / 2, -2, w.h * C / 2)
	base.Color = Color3.fromRGB(29, 20, 14)
	base.Material = Enum.Material.Slate
	base.CanQuery = false
	base.Parent = self.Ground
	for y = 0, w.h - 1 do
		for x = 0, w.w - 1 do
			local id = w:tileAt(x, y)
			local t = Tiles[id]
			if not t or not t.color then
				continue
			end
			local pos = Renderer.cellCenter(x, y)
			if t.water then
				workspace.Terrain:FillBlock(CFrame.new(pos + Vector3.new(0, -2.5, 0)), Vector3.new(C, 2, C), Enum.Material.Mud)
				workspace.Terrain:FillBlock(CFrame.new(pos + Vector3.new(0, -0.75, 0)), Vector3.new(C, 1.5, C), Enum.Material.Water)
				-- hidden deck: only reachable where a bridge makes the cell walkable
				local deck = Instance.new("Part")
				deck.Anchored, deck.Transparency, deck.CanQuery, deck.CastShadow = true, 1, false, false
				deck.Size = Vector3.new(C, 1, C)
				deck.Position = pos + Vector3.new(0, -0.5, 0)
				deck.Parent = self.Ground
				continue
			end
			local p = Instance.new("Part")
			p.Anchored = true
			p.CastShadow = false
			p.TopSurface = Enum.SurfaceType.Smooth
			p.Material = Enum.Material[t.material] or Enum.Material.SmoothPlastic
			p.Color = jitterColor(t.color, t.jitter or 0.04, x, y)
			if t.wall then
				local hgt = t.height or 3
				p.Size = Vector3.new(C, hgt, C)
				p.Position = pos + Vector3.new(0, hgt / 2, 0)
			else
				p.Size = Vector3.new(C, 1, C)
				p.Position = pos + Vector3.new(0, -0.5, 0)
			end
			p:SetAttribute("X", x)
			p:SetAttribute("Y", y)
			p.Name = id
			p.Parent = self.Ground
		end
	end
end

-- ---------- objects ----------

function Renderer:createObject(obj, key: string?)
	self:removeModel(obj)
	if not key then
		return nil
	end
	local model
	if obj.def.interact == "talk" and obj.def.npc then
		model = Npc.create(obj.def.npc)
	end
	model = model or Visuals.build(key, obj.w, obj.h, obj.id)
	local turn = model:GetAttribute("Turn") or 0
	if obj.inst.orient == "v" and obj.def.interact == "door" and turn == 0 then
		turn = 90
	end
	model:PivotTo(CFrame.new(self:objectBase(obj)) * CFrame.Angles(0, math.rad(turn), 0))
	model.Name = obj.id
	model:SetAttribute("ObjectId", obj.id)
	model:SetAttribute("Interact", self.world:interactOf(obj))
	model:SetAttribute("Name", obj.inst.name or obj.def.name)
	if obj.inst.decor then
		model:SetAttribute("Decor", obj.inst.decor)
	end
	if obj.def.npc then
		model:SetAttribute("Npc", obj.def.npc)
	end
	model.Parent = self.Objects
	self.models[obj.id] = model
	if self.world.fog and not self.world:isRevealedObj(obj) then
		self:setVisible(obj, false)
	end
	if obj.def.animal then
		CollectionService:AddTag(model, "Hop") -- animated by the client
	end
	return model
end

-- Invisible blocks on every cell you can't walk on (clutter, walls,
-- water, closed doors, the map edge), so keyboard movement follows the
-- same rules as tapping. Updated after every change to the map.
function Renderer:updateColliders()
	local w = self.world
	if not self.Colliders then
		self.Colliders = Instance.new("Folder")
		self.Colliders.Name = "Colliders"
		self.Colliders.Parent = self.root
		self.colliders = {}
	end
	local function block(x, y)
		local p = Instance.new("Part")
		p.Anchored = true
		p.Transparency = 1
		p.CanQuery = false
		p.CanTouch = false
		p.CastShadow = false
		p.Size = Vector3.new(C, 12, C)
		p.Position = Renderer.cellCenter(x, y) + Vector3.new(0, 6, 0)
		p.Parent = self.Colliders
		return p
	end
	if not self.edgeDone then
		self.edgeDone = true
		for x = -1, w.w do
			block(x, -1)
			block(x, w.h)
		end
		for y = 0, w.h - 1 do
			block(-1, y)
			block(w.w, y)
		end
	end
	for y = 0, w.h - 1 do
		for x = 0, w.w - 1 do
			local k = w:key(x, y)
			local blocked = not w:isWalkable(x, y)
			local cur = self.colliders[k]
			if blocked and not cur then
				self.colliders[k] = block(x, y)
			elseif cur and not blocked then
				cur:Destroy()
				self.colliders[k] = nil
			end
		end
	end
end

function Renderer:updateInteract(obj)
	local m = self.models[obj.id]
	if m then
		m:SetAttribute("Interact", self.world:interactOf(obj))
	end
end

function Renderer:removeModel(obj)
	local m = self.models[obj.id]
	if m then
		m:Destroy()
		self.models[obj.id] = nil
	end
	self:setMarker(obj, nil)
end

-- Shrink and fade away, with a dust puff.
function Renderer:removeObject(obj, animate: boolean?)
	local m = self.models[obj.id]
	self.models[obj.id] = nil
	self:setMarker(obj, nil)
	if not m then
		return
	end
	if not animate then
		m:Destroy()
		return
	end
	self:puff(self:objectBase(obj))
	for _, p in m:GetDescendants() do
		if p:IsA("BasePart") and p.Transparency < 1 then
			TweenService:Create(p, TweenInfo.new(0.35), { Transparency = 1 }):Play()
		end
	end
	task.delay(0.4, function()
		m:Destroy()
	end)
end

function Renderer:puff(pos: Vector3)
	for i = 1, 4 do
		local p = Instance.new("Part")
		p.Shape = Enum.PartType.Ball
		p.Size = Vector3.new(1.2, 1.2, 1.2)
		p.Color = Color3.fromRGB(222, 205, 170)
		p.Material = Enum.Material.SmoothPlastic
		p.Transparency = 0.2
		p.Anchored, p.CanCollide, p.CanQuery = true, false, false
		p.Position = pos + Vector3.new((i - 2.5) * 0.8, 1, 0)
		p.Parent = self.root
		TweenService:Create(p, TweenInfo.new(0.6), { Size = Vector3.new(3, 3, 3), Transparency = 1, Position = p.Position + Vector3.new(0, 1.5, 0) }):Play()
		task.delay(0.65, function()
			p:Destroy()
		end)
	end
end

function Renderer:shake(obj)
	local m = self.models[obj.id]
	if not m then
		return
	end
	task.spawn(function()
		local base = m:GetPivot()
		for i = 1, 6 do
			m:PivotTo(base * CFrame.Angles(0, 0, math.rad(if i % 2 == 0 then 5 else -5)))
			task.wait(0.05)
		end
		m:PivotTo(base)
	end)
end

function Renderer:setVisible(obj, visible: boolean)
	local m = self.models[obj.id]
	if not m then
		return
	end
	for _, p in m:GetDescendants() do
		if p:IsA("BasePart") and p.Name ~= "Root" and p.Name ~= "HumanoidRootPart" then
			if not visible then
				if p:GetAttribute("T0") == nil then
					p:SetAttribute("T0", p.Transparency)
				end
				p.Transparency = 1
			else
				local t0 = p:GetAttribute("T0")
				if t0 ~= nil then
					TweenService:Create(p, TweenInfo.new(0.5), { Transparency = t0 }):Play()
					p:SetAttribute("T0", nil)
				end
			end
		elseif p:IsA("Decal") or p:IsA("BillboardGui") then
			if p:IsA("BillboardGui") then
				p.Enabled = visible
			end
		end
	end
end

-- ---------- fog (monsoon mist) ----------

function Renderer:buildFog(mistOf: (number, number) -> Color3?)
	local w = self.world
	if not w.fog then
		return
	end
	for y = 0, w.h - 1 do
		for x = 0, w.w - 1 do
			if w:tileAt(x, y) == "void" or w:isRevealed(x, y) then
				continue
			end
			local p = Instance.new("Part")
			p.Anchored, p.CanCollide, p.CanQuery, p.CastShadow = true, false, false, false
			p.Size = Vector3.new(C + 0.05, 9, C + 0.05)
			p.Position = Renderer.cellCenter(x, y) + Vector3.new(0, 4.4, 0)
			p.Color = mistOf(x, y) or MIST_DEFAULT
			p.Material = Enum.Material.SmoothPlastic
			p.Parent = self.Fog
			self.fog[w:key(x, y)] = p
		end
	end
end

function Renderer:reveal(cells, origin)
	for _, c in cells do
		local k = self.world:key(c.x, c.y)
		local p = self.fog[k]
		if p then
			self.fog[k] = nil
			local d = if origin then math.sqrt((c.x - origin.x) ^ 2 + (c.y - origin.y) ^ 2) else 0
			task.delay(d * 0.06, function()
				TweenService:Create(p, TweenInfo.new(0.6), { Transparency = 1 }):Play()
				task.delay(0.65, function()
					p:Destroy()
				end)
			end)
		end
	end
	for _, obj in self.world.objects do
		local m = self.models[obj.id]
		if m and self.world:isRevealedObj(obj) then
			local anyHidden = false
			for _, p in m:GetDescendants() do
				if p:IsA("BasePart") and p:GetAttribute("T0") ~= nil then
					anyHidden = true
					break
				end
			end
			if anyHidden then
				self:setVisible(obj, true)
			end
		end
	end
end

-- ---------- markers ("!" over characters, sparkles over things to use) ----------

function Renderer:setMarker(obj, kind: string?)
	local cur = self.markers[obj.id]
	if cur and cur:GetAttribute("Kind") == kind then
		return
	end
	if cur then
		cur:Destroy()
		self.markers[obj.id] = nil
	end
	local m = self.models[obj.id]
	if not kind or not m then
		return
	end
	local _, size = m:GetBoundingBox()
	local bb = Instance.new("BillboardGui")
	bb:SetAttribute("Kind", kind)
	bb.Size = UDim2.fromOffset(44, 44)
	bb.StudsOffsetWorldSpace = Vector3.new(0, size.Y + 1.5, 0)
	bb.AlwaysOnTop = true
	bb.Adornee = m.PrimaryPart
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.Text = if kind == "talk" then "❗" else "✨"
	t.TextScaled = true
	t.Font = Enum.Font.GothamBold
	t.TextColor3 = Color3.fromRGB(255, 214, 90)
	t.TextStrokeTransparency = 0.3
	t.Parent = bb
	bb.Parent = m
	self.markers[obj.id] = bb
end

function Renderer:destroy()
	self.root:Destroy()
	workspace.Terrain:Clear()
end

return Renderer
