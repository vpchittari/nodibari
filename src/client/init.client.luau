-- Client entry point: camera, tap input, walking and the interface.
--   Camera2D  the fake-2D camera (drag to pan, pinch/scroll to zoom)
--   Input     taps -> the server; drags -> the camera
--   Walker    walks your avatar along paths from the server; WASD / arrows
--             move you yourself (and cancel an auto-walk)
--   UI/       HUD, dialogue, panels, puzzles, decorate mode

local StarterGui = game:GetService("StarterGui")

local Camera2D = require(script.Camera2D)
local Input = require(script.Input)
local UI = require(script.UI)
local Walker = require(script.Walker)

-- Hide Roblox's default backpack, player list and health bar.
pcall(function()
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false)
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.PlayerList, false)
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Health, false)
end)

-- Animals bob up and down (done here so the server doesn't send every frame).
local function startHopping()
	local CollectionService = game:GetService("CollectionService")
	local RunService = game:GetService("RunService")
	local hops = {}
	local function add(m)
		if m:IsA("Model") then
			hops[m] = { base = m:GetPivot(), t = math.random() * 3 }
		end
	end
	CollectionService:GetInstanceAddedSignal("Hop"):Connect(add)
	CollectionService:GetInstanceRemovedSignal("Hop"):Connect(function(m)
		hops[m] = nil
	end)
	for _, m in CollectionService:GetTagged("Hop") do
		add(m)
	end
	RunService.Heartbeat:Connect(function(dt)
		for m, h in hops do
			if m.Parent then
				h.t += dt
				m:PivotTo(h.base * CFrame.new(0, math.abs(math.sin(h.t * 3)) * 0.3, 0))
			else
				hops[m] = nil
			end
		end
	end)
end

UI.start()
Camera2D.start()
Input.start()
Walker.start()
startHopping()
