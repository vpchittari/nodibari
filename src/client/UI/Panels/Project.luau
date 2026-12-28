-- Staged projects: build something step by step (the festival stage,
-- the home pond...). Works for chapter objects and home buildings.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local U = require(script.Parent.Util)
local State = require(script.Parent.Parent.Parent.State)

-- p = { title, desc, stages, stage, objectId | id }, home = true for a home building
return function(p, home: boolean?)
	local stage = p.stage
	Modal.panel({
		title = "🛠️ " .. p.title,
		width = 580,
		live = true,
		render = function(body)
			if p.desc then
				Kit.label(p.desc, { Parent = body, LayoutOrder = 1, TextColor3 = T.inkSoft })
			end
			for i, st in p.stages do
				local c = U.card(body, 1 + i)
				local done = i <= stage
				Kit.label((if done then "✅ " elseif i == stage + 1 then "▶ " else "▫️ ") .. (st.name or `Stage {i}`), { Parent = c, LayoutOrder = 1, Font = T.bold })
				if st.desc then
					Kit.label(st.desc, { Parent = c, LayoutOrder = 2, TextSize = 15 })
				end
				if not done then
					local need = table.clone(st.needs or {})
					local chips = Kit.chips(need, 26, U.have)
					chips.LayoutOrder = 3
					chips.Parent = c
					if st.energy then
						Kit.label(`and {st.energy}⚡`, { Parent = c, LayoutOrder = 4, TextSize = 15 })
					end
				end
				if i == stage + 1 then
					Kit.button("Build this stage", function()
						local res = if home then U.act("homeProjectAdd", p.id) else U.act("projectAdd", p.objectId)
						if res.ok then
							stage = res.stage or stage + 1
							State.changed:Fire(State.snap)
						end
					end, { Parent = c, LayoutOrder = 5 })
				end
			end
			if stage >= #p.stages then
				Kit.label("🎉 Finished!", { Parent = body, LayoutOrder = 100, Font = T.bold, TextXAlignment = Enum.TextXAlignment.Center })
			end
		end,
	})
end
