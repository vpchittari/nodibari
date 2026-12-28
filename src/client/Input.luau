-- Turns taps and clicks into game input. A short tap selects what's
-- under the finger (an object, else a floor cell); a longer drag pans
-- the camera. Decorate mode can take over taps with Input.override.

local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)
local Net = require(script.Parent.Net)
local Camera2D = require(script.Parent.Camera2D)

local Input = {
	override = nil, -- function(hit) -> boolean (true = handled)
	enabled = true,
}

local DRAG_PIXELS = 12
local cam = workspace.CurrentCamera

-- What is under a screen position: { objectId, model, cell = {x,y}, position }
function Input.pick(pos: Vector2)
	local ray = cam:ViewportPointToRay(pos.X, pos.Y)
	local params = RaycastParams.new()
	local excl = {}
	local lp = game:GetService("Players").LocalPlayer
	if lp.Character then
		table.insert(excl, lp.Character)
	end
	local fog = workspace:FindFirstChild("World") and workspace.World:FindFirstChild("Fog")
	if fog then
		table.insert(excl, fog)
	end
	params.FilterDescendantsInstances = excl
	params.FilterType = Enum.RaycastFilterType.Exclude
	local res = workspace:Raycast(ray.Origin, ray.Direction * 2000, params)
	local hit = { position = nil, objectId = nil }
	local groundPos
	if res then
		hit.position = res.Position
		local inst = res.Instance
		while inst and inst ~= workspace do
			if inst:IsA("Model") and inst:GetAttribute("ObjectId") then
				hit.objectId = inst:GetAttribute("ObjectId")
				hit.model = inst
				break
			end
			inst = inst.Parent
		end
		groundPos = res.Position
	end
	-- the floor cell: intersect the ray with the ground plane y = 0
	if ray.Direction.Y < 0 then
		local t = -ray.Origin.Y / ray.Direction.Y
		groundPos = ray.Origin + ray.Direction * t
	end
	if groundPos then
		hit.cell = { x = math.floor(groundPos.X / Settings.cell), y = math.floor(groundPos.Z / Settings.cell) }
		hit.ground = groundPos
	end
	return hit
end

local function tap(pos: Vector2)
	if not Input.enabled then
		return
	end
	local hit = Input.pick(pos)
	if Input.override and Input.override(hit) then
		return
	end
	if hit.objectId then
		Net.send("tap", hit.objectId)
	elseif hit.cell then
		Net.send("tapCell", hit.cell.x, hit.cell.y)
	end
end

function Input.start()
	local down: Vector2? = nil
	local last: Vector2? = nil
	local moved = 0
	local touches = 0
	local function begin(p)
		down, last, moved = p, p, 0
	end
	local function move(p)
		if not down or touches > 1 then
			return
		end
		local d = p - last
		last = p
		moved += d.Magnitude
		if moved > DRAG_PIXELS and not (Input.dragHandler and Input.dragHandler(p, "move")) then
			Camera2D.dragBy(d)
		end
	end
	local function finish(p)
		if down and moved <= DRAG_PIXELS and touches <= 1 then
			tap(p)
		elseif down and Input.dragHandler then
			Input.dragHandler(p, "end")
		end
		down = nil
	end
	UserInputService.InputBegan:Connect(function(i, processed)
		if processed then
			return
		end
		if i.UserInputType == Enum.UserInputType.MouseButton1 then
			begin(Vector2.new(i.Position.X, i.Position.Y))
		elseif i.UserInputType == Enum.UserInputType.Touch then
			touches += 1
			if touches == 1 then
				begin(Vector2.new(i.Position.X, i.Position.Y))
			else
				down = nil
			end
		end
	end)
	UserInputService.InputChanged:Connect(function(i)
		if i.UserInputType == Enum.UserInputType.MouseMovement or i.UserInputType == Enum.UserInputType.Touch then
			move(Vector2.new(i.Position.X, i.Position.Y))
		end
	end)
	UserInputService.InputEnded:Connect(function(i)
		if i.UserInputType == Enum.UserInputType.MouseButton1 then
			finish(Vector2.new(i.Position.X, i.Position.Y))
		elseif i.UserInputType == Enum.UserInputType.Touch then
			if touches == 1 then
				finish(Vector2.new(i.Position.X, i.Position.Y))
			end
			touches = math.max(0, touches - 1)
		end
	end)
end

return Input
