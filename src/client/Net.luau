-- Talking to the server.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Remotes = require(ReplicatedStorage.Shared.Remotes)

local Net = {}
local action = Remotes.Action()
local input = Remotes.Input()

-- Call a server action; returns its result table ({ ok, err, ... }).
function Net.act(name: string, ...)
	local ok, res = pcall(action.InvokeServer, action, name, ...)
	if not ok then
		warn("[Net] action failed", name, res)
		return { ok = false, err = "Connection problem" }
	end
	return res or { ok = false }
end

function Net.send(kind: string, ...)
	input:FireServer(kind, ...)
end

Net.toClient = Remotes.ToClient()

return Net
