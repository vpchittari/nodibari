-- Walks the player's own character along the path the server sends
-- (cell centres), then tells the server it arrived.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)
local Net = require(script.Parent.Net)

local Walker = { token = 0 }

function Walker.walk(token: number, points: { Vector3 })
	Walker.token = token
	local char = Players.LocalPlayer.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not hum or not root then
		Net.send("walkDone", token)
		return
	end
	-- speed so one cell takes Settings.walkSeconds
	hum.WalkSpeed = Settings.cell / Settings.walkSeconds
	task.spawn(function()
		for _, p in points do
			if Walker.token ~= token then
				return
			end
			local goal = Vector3.new(p.X, root.Position.Y, p.Z)
			hum:MoveTo(goal)
			local t0 = os.clock()
			while (Vector3.new(root.Position.X, 0, root.Position.Z) - Vector3.new(p.X, 0, p.Z)).Magnitude > 0.8 do
				if os.clock() - t0 > Settings.walkSeconds * 4 + 0.5 then
					root.CFrame = CFrame.new(goal) * (root.CFrame - root.Position) -- stuck: hop to it
					break
				end
				task.wait()
			end
		end
		if Walker.token == token then
			Net.send("walkDone", token)
		end
	end)
end

return Walker
