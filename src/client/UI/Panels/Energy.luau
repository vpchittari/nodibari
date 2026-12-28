-- Out of energy? Eat something, or wait for it to come back.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Items = require(ReplicatedStorage.Shared.Data.Items)
local Balance = require(ReplicatedStorage.Shared.Config.Balance)
local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local State = require(script.Parent.Parent.Parent.State)
local U = require(script.Parent.Util)

return function(payload)
	Modal.panel({
		title = "⚡ Energy",
		width = 520,
		live = true,
		render = function(body)
			local snap = State.snap
			local Hud = require(script.Parent.Parent.Hud)
			local v, max = Hud.energyNow()
			Kit.label(`You have {v} of {max} energy.` .. (if payload and payload.needed then ` That needs {payload.needed}.` else ""), { Font = T.bold, Parent = body, LayoutOrder = 1 })
			Kit.label(`Energy comes back by 1 every {Balance.energy.regenSeconds} seconds. Food from Pishima's kitchen gives it back faster. Decorations raise your maximum.`, { TextSize = 15, TextColor3 = T.inkSoft, Parent = body, LayoutOrder = 2 })
			if snap.dailyAvailable then
				local c = U.card(body, 3)
				Kit.label(`☕ Pishima's morning gift: {Balance.daily.energy} energy and {Balance.daily.coins} taka`, { Parent = c, LayoutOrder = 1 })
				Kit.button("Claim", function()
					U.act("claimDaily")
				end, { Parent = c, LayoutOrder = 2 })
			end
			local foods = {}
			for id, q in snap.data.inventory do
				if q > 0 and Items[id] and Items[id].energy then
					table.insert(foods, id)
				end
			end
			table.sort(foods, function(a, b)
				return Items[a].energy < Items[b].energy
			end)
			if #foods == 0 then
				Kit.label("You have no food. Cook some in the kitchen at Nodi Bari!", { Parent = body, LayoutOrder = 4 })
			end
			for i, id in foods do
				local row = U.row(body, 10 + i, 48)
				Kit.icon(id, 40, { Parent = row, LayoutOrder = 1 })
				Kit.label(`{Items[id].name} ×{snap.data.inventory[id]}`, { Parent = row, LayoutOrder = 2, Size = UDim2.fromOffset(220, 44), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Center })
				Kit.button(`Eat +{Items[id].energy}⚡`, function()
					U.act("eat", id)
				end, { Parent = row, LayoutOrder = 3, Size = UDim2.fromOffset(150, 40) })
			end
		end,
	})
end
