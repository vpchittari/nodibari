-- Turns Roblox's keyboard movement (WASD / arrow keys) on and off.
-- It's off while Nila auto-walks to something you tapped.

local Players = game:GetService("Players")

local Controls = {}
local ctl = nil

local function get()
	if ctl == nil then
		local ok, res = pcall(function()
			local pm = Players.LocalPlayer:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule", 10)
			return require(pm):GetControls()
		end)
		ctl = if ok and res then res else false
	end
	return ctl or nil
end

function Controls.enable(on: boolean)
	local c = get()
	if c then
		if on then
			c:Enable()
		else
			c:Disable()
		end
	end
end

return Controls
