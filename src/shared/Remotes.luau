-- The client <-> server connections, all in ReplicatedStorage/Remotes.
--
--   ToClient (server -> client): ("data", snapshot), ("scene", info),
--      ("walk", token, points), ("work", objectId, seconds), ("dialogue", lines),
--      ("popup", kind, payload), ("open", panel, payload), ("toast", text, icon),
--      ("rewards", list, cell), ("float", text, cell), ("banner", title, sub),
--      ("carry", info)
--   Input (client -> server): ("tap", objectId) ("tapCell", x, y) ("walkDone", token)
--   Action (client -> server, returns a result): Action:InvokeServer(name, ...)

local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Remotes = {}

local function get(name: string, class: string)
	local folder = ReplicatedStorage:FindFirstChild("Remotes")
	if RunService:IsServer() then
		if not folder then
			folder = Instance.new("Folder")
			folder.Name = "Remotes"
			folder.Parent = ReplicatedStorage
		end
		local r = folder:FindFirstChild(name)
		if not r then
			r = Instance.new(class)
			r.Name = name
			r.Parent = folder
		end
		return r
	end
	folder = ReplicatedStorage:WaitForChild("Remotes")
	return folder:WaitForChild(name)
end

function Remotes.ToClient(): RemoteEvent
	return get("ToClient", "RemoteEvent")
end

function Remotes.Input(): RemoteEvent
	return get("Input", "RemoteEvent")
end

function Remotes.Action(): RemoteFunction
	return get("Action", "RemoteFunction")
end

return Remotes
