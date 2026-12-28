-- The haat (market): buy decorations and ingredients.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local DecorData = require(ReplicatedStorage.Shared.Data.Decorations)
local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local State = require(script.Parent.Parent.Parent.State)
local U = require(script.Parent.Util)

local CUR = { coins = "🪙", pearls = "🦪" }

return function()
	Modal.panel({
		title = "🛍️ Haat — Market",
		width = 620,
		live = true,
		render = function(body)
			local snap = State.snap
			U.heading("Decorations  (each adds max energy)", body, 1)
			local grid = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 2, Parent = body }, { Kit.grid(UDim2.fromOffset(180, 120), 8) })
			local ids = {}
			for id, d in DecorData.Decorations do
				if d.shop ~= false then
					table.insert(ids, id)
				end
			end
			table.sort(ids)
			for i, id in ids do
				local d = DecorData.Decorations[id]
				local cur, price = next(d.price)
				local c = Kit.new("Frame", { BackgroundColor3 = T.card, LayoutOrder = i, Parent = grid }, { Kit.corner(10), Kit.stroke(T.line, 1), Kit.pad(8), Kit.list(nil, 4) })
				Kit.label(d.name, { Parent = c, Font = T.bold, TextSize = 16, LayoutOrder = 1 })
				Kit.label(`+{d.charm} charm · owned {snap.data.home.decorStore[id] or 0}`, { Parent = c, TextSize = 13, TextColor3 = T.inkSoft, LayoutOrder = 2 })
				Kit.button(`Buy {price}{CUR[cur]}`, function()
					U.act("buyDecor", id)
				end, { Parent = c, LayoutOrder = 3, Size = UDim2.new(1, 0, 0, 36), TextSize = 16 })
			end
			U.heading("Ingredients", body, 3)
			local gids = {}
			for id in DecorData.ShopGoods do
				table.insert(gids, id)
			end
			table.sort(gids)
			for i, id in gids do
				local row = U.row(body, 3 + i, 46)
				Kit.icon(id, 38, { Parent = row, LayoutOrder = 1 })
				Kit.label(`{Kit.itemName(id)} (have {State.count(id)})`, { Parent = row, LayoutOrder = 2, Size = UDim2.fromOffset(260, 44), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Center })
				Kit.button(`Buy {DecorData.ShopGoods[id]}🪙`, function()
					U.act("buyGood", id)
				end, { Parent = row, LayoutOrder = 3, Size = UDim2.fromOffset(140, 40) })
			end
			Kit.label("Tip: sell spare materials from your bag. Place decorations with the 🪴 Decorate button.", { Parent = body, LayoutOrder = 50, TextSize = 14, TextColor3 = T.inkSoft })
		end,
	})
end
