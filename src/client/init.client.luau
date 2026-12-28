-- Client entry point: camera, tap input, walking and the interface.
--   Camera2D  the fake-2D camera (drag to pan, pinch/scroll to zoom)
--   Input     taps -> the server; drags -> the camera
--   Walker    walks your avatar along paths from the server
--   UI/       HUD, dialogue, panels, puzzles, decorate mode

local Players = game:GetService("Players")
local StarterGui = game:GetService("StarterGui")

local Camera2D = require(script.Camera2D)
local Input = require(script.Input)
local UI = require(script.UI)

-- Hide Roblox's default backpack, player list and health bar.
pcall(function()
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false)
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.PlayerList, false)
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Health, false)
end)

-- No keyboard/joystick movement: you move by tapping.
local function lockControls()
	local ok, controls = pcall(function()
		return require(Players.LocalPlayer:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule")):GetControls()
	end)
	if ok and controls then
		controls:Disable()
	end
end

UI.start()
Camera2D.start()
Input.start()
task.spawn(lockControls)
