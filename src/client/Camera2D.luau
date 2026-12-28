-- The "fake 2D" camera: far away with a very narrow field of view, so
-- the 3D world looks like a flat painted map seen at an angle (like the
-- web version). Drag to pan, pinch or mouse wheel to zoom. The camera
-- follows the player when they walk unless you've panned away.

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)

local cfg = Settings.camera
local C = Settings.cell
local Camera2D = {
	focus = Vector3.new(0, 0, 0),
	zoom = 1,
	bounds = nil, -- { min = Vector3, max = Vector3 }
	follow = true,
	dragging = false,
}

local cam = workspace.CurrentCamera
local target = Camera2D.focus

local function clampFocus(p: Vector3): Vector3
	local b = Camera2D.bounds
	if not b then
		return p
	end
	return Vector3.new(math.clamp(p.X, b.min.X, b.max.X), 0, math.clamp(p.Z, b.min.Z, b.max.Z))
end

function Camera2D.setBounds(widthCells: number, heightCells: number)
	Camera2D.bounds = { min = Vector3.new(0, 0, 0), max = Vector3.new(widthCells * C, 0, heightCells * C) }
end

function Camera2D.jumpTo(p: Vector3)
	target = clampFocus(Vector3.new(p.X, 0, p.Z))
	Camera2D.focus = target
	Camera2D.follow = true
end

function Camera2D.panTo(p: Vector3)
	target = clampFocus(Vector3.new(p.X, 0, p.Z))
end

local function cameraCFrame(focus: Vector3): CFrame
	local pitch = math.rad(cfg.pitch)
	local dist = cfg.distance / Camera2D.zoom
	local offset = Vector3.new(0, math.sin(pitch) * dist, math.cos(pitch) * dist)
	return CFrame.lookAt(focus + offset, focus)
end

-- Studs moved on the ground per screen pixel (for dragging).
local function studsPerPixel(): number
	local dist = cfg.distance / Camera2D.zoom
	local h = 2 * dist * math.tan(math.rad(cfg.fieldOfView / 2))
	return h / cam.ViewportSize.Y
end

function Camera2D.setZoom(z: number)
	Camera2D.zoom = math.clamp(z, cfg.minZoom, cfg.maxZoom)
end

-- Called by Input with a screen-space drag delta.
function Camera2D.dragBy(delta: Vector2)
	local k = studsPerPixel()
	local pitch = math.rad(cfg.pitch)
	Camera2D.follow = false
	target = clampFocus(target - Vector3.new(delta.X * k, 0, delta.Y * k / math.sin(pitch)))
	Camera2D.focus = target
end

function Camera2D.start()
	cam.CameraType = Enum.CameraType.Scriptable
	cam.FieldOfView = cfg.fieldOfView
	UserInputService.InputChanged:Connect(function(input, processed)
		if not processed and input.UserInputType == Enum.UserInputType.MouseWheel then
			Camera2D.setZoom(Camera2D.zoom * (1 + input.Position.Z * 0.1))
		end
	end)
	UserInputService.TouchPinch:Connect(function(_, scale, _, state, processed)
		if processed then
			return
		end
		if state == Enum.UserInputState.Begin then
			Camera2D.pinchStart = Camera2D.zoom
		elseif Camera2D.pinchStart then
			Camera2D.setZoom(Camera2D.pinchStart * scale)
		end
	end)
	RunService:BindToRenderStep("NodiBariCamera", Enum.RenderPriority.Camera.Value + 1, function(dt)
		cam.CameraType = Enum.CameraType.Scriptable
		cam.FieldOfView = cfg.fieldOfView
		if Camera2D.follow then
			local char = Players.LocalPlayer.Character
			local root = char and char:FindFirstChild("HumanoidRootPart")
			if root then
				target = clampFocus(Vector3.new(root.Position.X, 0, root.Position.Z))
			end
		end
		Camera2D.focus = Camera2D.focus:Lerp(target, math.min(1, dt * 6))
		cam.CFrame = cameraCFrame(Camera2D.focus)
	end)
end

return Camera2D
