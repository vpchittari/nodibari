-- Popups the server asks for: celebrations, loot, prompts, new quests.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local U = require(script.Parent.Util)

local Popups = {}

local function rewardGrid(holder, list)
	if not list or #list == 0 then
		return
	end
	local grid = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, Parent = holder }, {
		Kit.new("UIGridLayout", { CellSize = UDim2.fromOffset(86, 86), CellPadding = UDim2.fromOffset(8, 8), HorizontalAlignment = Enum.HorizontalAlignment.Center }),
	})
	for i, r in list do
		local c = Kit.new("Frame", { BackgroundColor3 = T.card, LayoutOrder = i, Parent = grid }, { Kit.corner(12), Kit.stroke(T.line, 1) })
		Kit.icon(r.item, 46, { Parent = c, Position = UDim2.fromOffset(20, 6) })
		Kit.label("+" .. r.qty, { Parent = c, Font = T.bold, Position = UDim2.fromOffset(0, 56), Size = UDim2.new(1, 0, 0, 24), AutomaticSize = Enum.AutomaticSize.None, TextXAlignment = Enum.TextXAlignment.Center })
	end
end

local ACTIONS = {
	goHome = function()
		U.act("goHome")
	end,
	startChapter = function(arg)
		U.act("startChapter", arg)
	end,
	claimDaily = function()
		U.act("claimDaily")
	end,
}

function Popups.celebrate(p)
	Modal.card({
		icon = p.icon or "🎉",
		title = p.title,
		sub = p.sub,
		extra = function(holder)
			rewardGrid(holder, p.rewards)
		end,
		buttons = { { text = p.button or "Wonderful!", onClick = p.action and function()
			ACTIONS[p.action](p.arg)
		end } },
	})
end

function Popups.loot(p)
	Modal.card({
		icon = "🎁",
		title = p.title or "Treasure!",
		sub = "You found:",
		extra = function(holder)
			rewardGrid(holder, p.drops)
		end,
		buttons = { { text = "Collect" } },
	})
end

function Popups.prompt(p)
	Modal.card({
		icon = p.icon,
		title = p.title,
		sub = p.text,
		buttons = {
			{ text = p.button or "OK", onClick = function()
				if p.action then
					ACTIONS[p.action](p.arg)
				end
			end },
			{ text = "Later", style = "plain" },
		},
	})
end

function Popups.missionStart(p)
	Modal.card({ icon = "📜", title = "New quest: " .. p.title, sub = p.text, buttons = { { text = "Let's go!" } } })
end

return Popups
