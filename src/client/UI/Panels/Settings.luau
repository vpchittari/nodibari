-- Settings: help, start over, and test buttons (Studio only).

local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)
local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local U = require(script.Parent.Util)

return function()
	Modal.panel({
		title = "⚙️ Settings",
		width = 520,
		render = function(body)
			Kit.label("How to play", { Parent = body, LayoutOrder = 1, Font = T.serif, TextSize = 24 })
			Kit.label("Tap anything to walk there and use it. Clearing and repairing costs energy (⚡). Drag to look around; pinch or scroll to zoom. Your progress saves automatically to your Roblox account, so you can carry on from any device.", { Parent = body, LayoutOrder = 2, TextSize = 16 })
			Kit.button("Start a new game", function()
				Modal.closeCurrent()
				Modal.card({
					title = "Start over?",
					sub = "This erases all your progress.",
					icon = "⚠️",
					buttons = {
						{ text = "Erase", onClick = function()
							U.act("resetProgress")
						end },
						{ text = "Cancel", style = "plain" },
					},
				})
			end, { Parent = body, LayoutOrder = 3, style = "plain", Size = UDim2.fromOffset(220, 44) })
			if Settings.debug or RunService:IsStudio() then
				Kit.label("Testing (Studio only)", { Parent = body, LayoutOrder = 10, Font = T.serif, TextSize = 22 })
				local grid = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 11, Parent = body }, { Kit.grid(UDim2.fromOffset(150, 40), 8) })
				for i, a in { { "+500 ⚡", "energy" }, { "+1000 🪙", "coins" }, { "Level up", "level" }, { "Materials", "materials" }, { "Finish quest", "quest" } } do
					Kit.button(a[1], function()
						U.act("debug", a[2])
					end, { Parent = grid, LayoutOrder = i, TextSize = 15 })
				end
			end
		end,
	})
end
