-- A crafting station in a chapter (e.g. the festival kitchen).

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local State = require(script.Parent.Parent.Parent.State)
local Balance = require(game:GetService("ReplicatedStorage").Shared.Config.Balance)
local U = require(script.Parent.Util)

return function(p)
	local cr = p.cr
	Modal.panel({
		title = "🍳 " .. p.title,
		width = 580,
		live = true,
		render = function(body)
			if cr then
				local c = U.card(body, 1)
				local name = cr.recipe
				for _, r in p.recipes do
					if r.id == cr.recipe then
						name = r.name or next(r.gives)
					end
				end
				Kit.label("Making: " .. Kit.itemName(name), { Parent = c, LayoutOrder = 1, Font = T.bold })
				local t = Kit.label("", { Parent = c, LayoutOrder = 2 })
				U.countdown(t, cr.endsAt, "⏳ ", "Ready!")
				local row = U.row(c, 3, 44)
				Kit.button("Collect", function()
					local res = U.act("craft", p.objectId, "collect")
					if res.ok then
						cr = nil
						State.changed:Fire(State.snap)
					end
				end, { Parent = row, LayoutOrder = 1 })
				if cr.endsAt > State.now() then
					local cost = math.max(1, math.ceil((cr.endsAt - State.now()) / Balance.pearlSkipSeconds))
					Kit.button(`Hurry {cost}🦪`, function()
						local res = U.act("craft", p.objectId, "skip")
						if res.ok then
							cr = res.cr
							State.changed:Fire(State.snap)
						end
					end, { Parent = row, LayoutOrder = 2, style = "plain" })
				end
				return
			end
			for i, r in p.recipes do
				local c = U.card(body, 10 + i)
				local out = next(r.gives)
				local top = U.row(c, 1, 40)
				Kit.icon(out, 36, { Parent = top, LayoutOrder = 1 })
				Kit.label(`{r.name or Kit.itemName(out)}  ⏱ {Kit.duration((r.seconds or 0) / Balance.timeScale)}`, { Parent = top, LayoutOrder = 2, Font = T.bold, Size = UDim2.fromOffset(400, 40), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Center })
				local chips = Kit.chips(r.needs, 26, U.have)
				chips.LayoutOrder = 2
				chips.Parent = c
				Kit.button("Make", function()
					local res = U.act("craft", p.objectId, "start", r.id)
					if res.ok then
						cr = res.cr
						State.changed:Fire(State.snap)
					end
				end, { Parent = c, LayoutOrder = 3, Size = UDim2.fromOffset(120, 38) })
			end
		end,
	})
end
