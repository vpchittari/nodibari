-- A home building: restore / upgrade it, collect what it makes, or
-- (for the kitchen) cook food.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Recipes = require(ReplicatedStorage.Shared.Data.Recipes)
local Items = require(ReplicatedStorage.Shared.Data.Items)
local Balance = require(ReplicatedStorage.Shared.Config.Balance)
local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local State = require(script.Parent.Parent.Parent.State)
local U = require(script.Parent.Util)

local function kitchen(body, snap, order)
	local cooks = (snap.data.home.buildings.kitchen or {}).cooks or {}
	U.heading(`Cooking  ({#cooks}/{snap.cookSlots} stoves)`, body, order)
	local anyReady = false
	for i, c in cooks do
		local r = Recipes[c.recipe]
		local row = U.row(body, order + i, 44)
		Kit.icon(r.food, 36, { Parent = row, LayoutOrder = 1 })
		Kit.label(Items[r.food].name, { Parent = row, LayoutOrder = 2, Size = UDim2.fromOffset(150, 40), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Center })
		local t = Kit.label("", { Parent = row, LayoutOrder = 3, Size = UDim2.fromOffset(110, 40), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Center, Font = T.bold })
		U.countdown(t, c.endsAt, "⏳ ")
		if c.endsAt > State.now() then
			local cost = math.max(1, math.ceil((c.endsAt - State.now()) / Balance.pearlSkipSeconds))
			Kit.button(`Hurry {cost}🦪`, function()
				U.act("skipCook", i)
			end, { Parent = row, LayoutOrder = 4, Size = UDim2.fromOffset(130, 40), style = "plain" })
		else
			anyReady = true
		end
	end
	if anyReady then
		Kit.button("Collect food", function()
			U.act("collectCooked")
		end, { Parent = body, LayoutOrder = order + 20 })
	end
	U.heading("Recipes", body, order + 30)
	local ids = {}
	for id in Recipes do
		table.insert(ids, id)
	end
	table.sort(ids, function(a, b)
		return Recipes[a].seconds < Recipes[b].seconds
	end)
	local kl = snap.buildings.kitchen and snap.buildings.kitchen.level or 0
	for i, id in ids do
		local r = Recipes[id]
		local c = U.card(body, order + 30 + i)
		local top = U.row(c, 1, 40)
		Kit.icon(r.food, 36, { Parent = top, LayoutOrder = 1 })
		Kit.label(`{Items[r.food].name}  +{Items[r.food].energy}⚡  ⏱ {Kit.duration(r.seconds / Balance.timeScale)}`, { Parent = top, LayoutOrder = 2, Font = T.bold, Size = UDim2.fromOffset(380, 40), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Center })
		local chips = Kit.chips(r.inputs, 26, U.have)
		chips.LayoutOrder = 2
		chips.Parent = c
		if kl < r.kitchenLevel then
			Kit.label(`Needs kitchen level {r.kitchenLevel}`, { Parent = c, LayoutOrder = 3, TextColor3 = T.red })
		else
			Kit.button("Cook", function()
				U.act("cook", id)
			end, { Parent = c, LayoutOrder = 3, Size = UDim2.fromOffset(120, 38) })
		end
	end
end

return function(payload)
	local id = payload.id
	Modal.panel({
		title = "",
		width = 600,
		live = true,
		render = function(body)
			local snap = State.snap
			local b = snap.buildings[id]
			if not b then
				return
			end
			local frame = body.Parent
			local titleLabel = frame and frame:FindFirstChildWhichIsA("TextLabel")
			if titleLabel then
				titleLabel.Text = b.name .. (if b.subtitle then " · " .. b.subtitle else "")
			end
			Kit.label(b.desc or "", { Parent = body, LayoutOrder = 1, TextColor3 = T.inkSoft })
			if b.level > 0 and b.levelDesc then
				Kit.label(`Level {b.level}: {b.levelDesc}`, { Parent = body, LayoutOrder = 2, Font = T.bold })
			end
			-- restore / upgrade
			if b.next and not b.restoredByFlag then
				local c = U.card(body, 3)
				Kit.label(if b.level == 0 then "🔨 Restore" else `⬆️ Upgrade to level {b.level + 1}`, { Parent = c, LayoutOrder = 1, Font = T.bold })
				Kit.label(b.next.desc or "", { Parent = c, LayoutOrder = 2, TextSize = 15 })
				local chips = Kit.chips(b.next.cost, 28, U.have)
				chips.LayoutOrder = 3
				chips.Parent = c
				if b.block then
					Kit.label(b.block, { Parent = c, LayoutOrder = 4, TextColor3 = T.red })
				else
					Kit.button(if b.level == 0 then "Restore" else "Upgrade", function()
						U.act("build", id)
					end, { Parent = c, LayoutOrder = 4 })
				end
			end
			-- production
			local p = b.production
			if p then
				local c = U.card(body, 5)
				local row = U.row(c, 1, 44)
				Kit.icon(p.item, 40, { Parent = row, LayoutOrder = 1 })
				Kit.label(`Makes {p.qty} {Kit.itemName(p.item)} every {Kit.duration(p.seconds / Balance.timeScale)} (holds {p.capacity * p.qty})`, { Parent = row, LayoutOrder = 2, Size = UDim2.fromOffset(460, 44), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Center })
				Kit.label(`Ready: {p.ready}` .. (if p.full then "  (full!)" else ""), { Parent = c, LayoutOrder = 2, Font = T.bold })
				if p.nextAt then
					local t = Kit.label("", { Parent = c, LayoutOrder = 3, TextColor3 = T.inkSoft })
					U.countdown(t, p.nextAt, "Next batch in ")
				end
				local btn = Kit.button(`Collect {p.ready}`, function()
					U.act("collect", id)
				end, { Parent = c, LayoutOrder = 4 })
				Kit.setEnabled(btn, p.ready > 0)
			end
			if b.feature == "kitchen" and b.level > 0 then
				kitchen(body, snap, 10)
			end
			if b.feature == "shop" and b.level > 0 then
				Kit.button("Open the market", function()
					Modal.closeCurrent()
					require(script.Parent.Market)()
				end, { Parent = body, LayoutOrder = 6 })
			end
		end,
	})
end
