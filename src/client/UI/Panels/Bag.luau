-- The bag: everything you carry, food to eat, things to sell, and treasure collections.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Items = require(ReplicatedStorage.Shared.Data.Items)
local CollectionsData = require(ReplicatedStorage.Shared.Data.Collections)
local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local State = require(script.Parent.Parent.Parent.State)
local U = require(script.Parent.Util)

local ORDER = { "food", "ingredient", "material", "special", "collectible" }
local TITLES = { food = "Food", ingredient = "Ingredients", material = "Materials", special = "Special", collectible = "Treasures" }

return function()
	Modal.panel({
		title = "🎒 Bag",
		width = 620,
		live = true,
		render = function(body)
			local snap = State.snap
			local inv = snap.data.inventory
			local n = 0
			for ci, cat in ORDER do
				local ids = {}
				for id, q in inv do
					local d = Items[id]
					if q > 0 and d and d.category == cat then
						table.insert(ids, id)
					end
				end
				if #ids == 0 then
					continue
				end
				table.sort(ids)
				n += 1
				U.heading(TITLES[cat], body, ci * 10)
				local grid = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = ci * 10 + 1, Parent = body }, { Kit.grid(UDim2.fromOffset(136, 112), 8) })
				for i, id in ids do
					local d = Items[id]
					local c = Kit.new("Frame", { BackgroundColor3 = T.card, LayoutOrder = i, Parent = grid }, { Kit.corner(10), Kit.stroke(T.line, 1) })
					Kit.icon(id, 40, { Parent = c, Position = UDim2.fromOffset(6, 6) })
					Kit.label("×" .. inv[id], { Parent = c, Font = T.bold, Position = UDim2.fromOffset(50, 14), Size = UDim2.fromOffset(80, 24), AutomaticSize = Enum.AutomaticSize.None })
					Kit.label(d.name, { Parent = c, TextSize = 14, Position = UDim2.fromOffset(6, 48), Size = UDim2.new(1, -12, 0, 20), AutomaticSize = Enum.AutomaticSize.None })
					if d.energy then
						Kit.button(`Eat +{d.energy}⚡`, function()
							U.act("eat", id)
						end, { Parent = c, Size = UDim2.new(1, -12, 0, 32), Position = UDim2.fromOffset(6, 74), TextSize = 15 })
					elseif d.sell and d.category ~= "collectible" and d.category ~= "special" then
						Kit.button(`Sell +{d.sell}🪙`, function()
							U.act("sell", id)
						end, { Parent = c, Size = UDim2.new(1, -12, 0, 32), Position = UDim2.fromOffset(6, 74), TextSize = 15, style = "plain" })
					end
				end
			end
			if n == 0 then
				Kit.label("Your bag is empty.", { Parent = body })
			end
			-- collections
			U.heading("Collections", body, 100)
			local ids = {}
			for id in CollectionsData do
				table.insert(ids, id)
			end
			table.sort(ids)
			for i, id in ids do
				local c, p = CollectionsData[id], snap.collections[id]
				local card = U.card(body, 100 + i)
				Kit.label(`{c.name}  {p.owned}/{p.total}`, { Font = T.bold, Parent = card, LayoutOrder = 1 })
				Kit.label(c.desc, { TextSize = 14, TextColor3 = T.inkSoft, Parent = card, LayoutOrder = 2 })
				local row = U.row(card, 3, 40)
				for j, piece in c.pieces do
					local ic = Kit.icon(piece, 36, { Parent = row, LayoutOrder = j })
					if State.count(piece) == 0 then
						ic.TextTransparency = 0.8
					end
				end
				if p.claimed then
					Kit.label("✅ Claimed", { Parent = card, LayoutOrder = 4, TextColor3 = T.green })
				elseif p.complete then
					Kit.button("Claim reward", function()
						U.act("claimCollection", id)
					end, { Parent = card, LayoutOrder = 4 })
				else
					local r = Kit.chips(c.reward.items or {}, 22)
					r.LayoutOrder = 4
					r.Parent = card
					Kit.label(`Reward: {c.reward.coins or 0}🪙  {c.reward.pearls or 0}🦪  {c.reward.xp or 0} XP`, { TextSize = 14, Parent = card, LayoutOrder = 5 })
				end
			end
		end,
	})
end
