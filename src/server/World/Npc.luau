-- Characters in the world (Karim Chacha, Pishima, Hari Kaka...) are
-- real Roblox rigs made from a HumanoidDescription, coloured by their
-- `look` in Data/Characters. Animals and anything without a look use
-- the Visuals builders. Replace an NPC by putting a Model named
-- "npc_<id>" in ReplicatedStorage/Assets.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Shared = ReplicatedStorage.Shared
local Characters = require(Shared.Data.Characters)

local Npc = {}

local function c3(hex)
	return Color3.fromHex(hex)
end

function Npc.create(npcId: string): Model?
	local assets = ReplicatedStorage:FindFirstChild("Assets")
	local own = assets and assets:FindFirstChild("npc_" .. npcId)
	if own then
		return own:Clone()
	end
	local ch = Characters[npcId]
	local look = ch and ch.look
	if not look then
		return nil
	end
	local ok, model = pcall(function()
		local d = Instance.new("HumanoidDescription")
		local skin = c3(look.skin)
		d.HeadColor, d.LeftArmColor, d.RightArmColor = skin, skin, skin
		d.TorsoColor = c3(look.shirt)
		d.LeftLegColor, d.RightLegColor = c3(look.pants), c3(look.pants)
		return Players:CreateHumanoidModelFromDescriptionAsync(d, Enum.HumanoidRigType.R15)
	end)
	if not ok or not model then
		warn(`[Npc] could not create rig for {npcId}: {model}`)
		return nil
	end
	model.Name = "npc_" .. npcId
	-- pivot at the feet, facing the camera (+Z), like every other model
	local root = model.PrimaryPart
	if root then
		local cf, size = model:GetBoundingBox()
		local feet = CFrame.new(cf.Position - Vector3.new(0, size.Y / 2, 0)) * CFrame.Angles(0, math.pi, 0)
		root.PivotOffset = root.CFrame:ToObjectSpace(feet)
	end
	local hum = model:FindFirstChildOfClass("Humanoid")
	if hum then
		hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
	end
	for _, p in model:GetDescendants() do
		if p:IsA("BasePart") then
			p.Anchored = true
			p.CanCollide = false
		end
	end
	-- hair / beard / hat as simple parts
	local head = model:FindFirstChild("Head")
	if head and look.hair then
		local hair = Instance.new("Part")
		hair.Size = Vector3.new(1.3, 0.35, 1.3)
		hair.Color = c3(look.hair)
		hair.CFrame = head.CFrame * CFrame.new(0, 0.6, 0.05)
		hair.Anchored, hair.CanCollide = true, false
		hair.Parent = model
		if look.beard then
			local beard = hair:Clone()
			beard.Size = Vector3.new(1.0, 0.6, 0.3)
			beard.CFrame = head.CFrame * CFrame.new(0, -0.45, -0.6)
			beard.Parent = model
		end
		if look.hat then
			local hat = Instance.new("Part")
			hat.Shape = Enum.PartType.Cylinder
			hat.Size = Vector3.new(0.4, 2.2, 2.2)
			hat.Color = c3("#d6b46a")
			hat.Material = Enum.Material.Fabric
			hat.CFrame = head.CFrame * CFrame.new(0, 0.75, 0) * CFrame.Angles(0, 0, math.rad(90))
			hat.Anchored, hat.CanCollide = true, false
			hat.Parent = model
		end
	end
	return model
end

return Npc
