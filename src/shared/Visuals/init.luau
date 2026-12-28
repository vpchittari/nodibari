-- Visuals: one place that turns a visual key (the `sprite` field in the
-- data, e.g. "obj_crates") into a 3D model.
--
-- Where a model comes from, first match wins:
--   1. ReplicatedStorage/Assets/<key>  a Model you made or inserted in Studio
--   2. Visuals/AssetIds[key]           an asset id (loaded by the server)
--   3. Visuals/Builders[key]           the built-in blocky placeholder
--   4. a pink "?" box                  so a missing model never breaks the game
--
-- Models are returned with their base centre at the origin; the caller
-- moves them into place with :PivotTo().

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local Kit = require(script.Kit)
local Builders = require(script.Builders).builders
local AssetIds = require(script.AssetIds)
local Settings = require(script.Parent.Config.Settings)

local Visuals = {}
local assetCache = {}

local function folder()
	return ReplicatedStorage:FindFirstChild("Assets")
end

-- Move a model so its bounding-box bottom centre sits at the origin.
local function normalise(model: Model)
	local cf, size = model:GetBoundingBox()
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Size = Vector3.new(0.2, 0.2, 0.2)
	root.Transparency = 1
	root.Anchored = true
	root.CanCollide = false
	root.CanQuery = false
	root.CFrame = CFrame.new(cf.Position - Vector3.new(0, size.Y / 2, 0))
	root.Parent = model
	model.PrimaryPart = root
	model:PivotTo(CFrame.new())
	for _, p in model:GetDescendants() do
		if p:IsA("BasePart") then
			p.Anchored = true
		end
	end
	return model
end

local function fromAssetId(key: string)
	local id = AssetIds[key]
	if not id or not RunService:IsServer() then
		return nil
	end
	if assetCache[key] == nil then
		local ok, res = pcall(function()
			return game:GetService("InsertService"):LoadAsset(id)
		end)
		local model = ok and res and res:FindFirstChildWhichIsA("Model")
		if model then
			assetCache[key] = normalise(model)
		else
			warn(`[Visuals] could not load asset {id} for {key}: {res}`)
			assetCache[key] = false
		end
	end
	return assetCache[key] and assetCache[key]:Clone() or nil
end

function Visuals.has(key: string): boolean
	local f = folder()
	return (f and f:FindFirstChild(key) ~= nil) or AssetIds[key] ~= nil or Builders[key] ~= nil
end

--[[
	Build the model for `key`.
	w, h: footprint in cells (for builders that size themselves)
	seed: makes random details stable for the same object
]]
function Visuals.build(key: string, w: number?, h: number?, seed: string?): Model
	local f = folder()
	local own = f and f:FindFirstChild(key)
	if own and own:IsA("Model") then
		return normalise(own:Clone())
	end
	local fromId = fromAssetId(key)
	if fromId then
		return fromId
	end
	local m = Kit.model(key)
	local b = Builders[key]
	local ctx = { w = w or 1, h = h or 1, C = Settings.cell, r = Kit.rng(seed or key) }
	if b then
		local ok, err = pcall(b, m, ctx)
		if not ok then
			warn(`[Visuals] builder {key} failed: {err}`)
		end
	else
		Kit.box(m, 2, 2, 2, 0, 1, 0, "#d0379a", { neon = true, transparency = 0.2 })
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(60, 24)
		bb.StudsOffset = Vector3.new(0, 3, 0)
		bb.AlwaysOnTop = true
		local t = Instance.new("TextLabel")
		t.Size = UDim2.fromScale(1, 1)
		t.BackgroundTransparency = 1
		t.Text = "? " .. key
		t.TextScaled = true
		t.TextColor3 = Color3.new(1, 1, 1)
		t.Parent = bb
		bb.Parent = m
	end
	return m
end

return Visuals
