-- Walks the player's own character along the path the server sends
-- (cell centres), then tells the server it arrived. Pressing a movement
-- key (WASD / arrows) cancels the walk and hands control back to you.

local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)
local Net = require(script.Parent.Net)
local Controls = require(script.Parent.Controls)
local Camera2D = require(script.Parent.Camera2D)

local Walker = { token = 0, walking = false }

local MOVE_KEYS = {
	[Enum.KeyCode.W] = true,
	[Enum.KeyCode.A] = true,
	[Enum.KeyCode.S] = true,
	[Enum.KeyCode.D] = true,
	[Enum.KeyCode.Up] = true,
	[Enum.KeyCode.Down] = true,
	[Enum.KeyCode.Left] = true,
	[Enum.KeyCode.Right] = true,
}

local function humanoid()
	local char = Players.LocalPlayer.Character
	return char and char:FindFirstChildOfClass("Humanoid"), char and char:FindFirstChild("HumanoidRootPart")
end

local function finish(token: number, arrived: boolean)
	if Walker.token ~= token or not Walker.walking then
		return
	end
	Walker.walking = false
	Controls.enable(true)
	Net.send("walkDone", token, arrived)
end

function Walker.walk(token: number, points: { Vector3 })
	Walker.token = token
	local hum, root = humanoid()
	if not hum or not root then
		Net.send("walkDone", token, true)
		return
	end
	Walker.walking = true
	Controls.enable(false)
	hum.WalkSpeed = Settings.cell / Settings.walkSeconds
	task.spawn(function()
		for _, p in points do
			if Walker.token ~= token or not Walker.walking then
				return
			end
			local goal = Vector3.new(p.X, root.Position.Y, p.Z)
			hum:MoveTo(goal)
			local t0 = os.clock()
			while (Vector3.new(root.Position.X, 0, root.Position.Z) - Vector3.new(p.X, 0, p.Z)).Magnitude > 0.8 do
				if Walker.token ~= token or not Walker.walking then
					return
				end
				if os.clock() - t0 > Settings.walkSeconds * 4 + 0.5 then
					root.CFrame = CFrame.new(goal) * (root.CFrame - root.Position) -- stuck: hop to it
					break
				end
				task.wait()
			end
		end
		finish(token, true)
	end)
end

function Walker.start()
	UserInputService.InputBegan:Connect(function(input, processed)
		if processed or not MOVE_KEYS[input.KeyCode] then
			return
		end
		Camera2D.follow = true
		if Walker.walking then
			local hum, root = humanoid()
			if hum and root then
				hum:MoveTo(root.Position) -- stop where we are
			end
			finish(Walker.token, false)
		end
	end)
	-- keyboard movement speed (tap-walking sets its own)
	local function onChar(char)
		local hum = char:WaitForChild("Humanoid", 10)
		if hum then
			hum.WalkSpeed = Settings.cell / Settings.walkSeconds
		end
	end
	Players.LocalPlayer.CharacterAdded:Connect(onChar)
	if Players.LocalPlayer.Character then
		task.spawn(onChar, Players.LocalPlayer.Character)
	end
end

return Walker
