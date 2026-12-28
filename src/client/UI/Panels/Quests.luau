-- All active quests with their goals and rewards.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local State = require(script.Parent.Parent.Parent.State)
local U = require(script.Parent.Util)

local function rewardChips(r)
	local list = {}
	for k, v in r or {} do
		if k == "items" then
			for i, q in v do
				list[i] = q
			end
		elseif type(v) == "number" then
			list[k] = v
		end
	end
	return Kit.chips(list, 24)
end

return function()
	Modal.panel({
		title = "📜 Quests",
		width = 600,
		live = true,
		render = function(body)
			local order = 0
			local any = false
			for _, t in State.snap.tracks do
				order += 1
				U.heading(`{t.title}  ({t.done}/{t.total})`, body, order * 100)
				for i, m in t.active do
					any = true
					local c = U.card(body, order * 100 + i)
					Kit.label(m.title, { Font = T.bold, TextSize = 19, Parent = c, LayoutOrder = 1 })
					if m.desc then
						Kit.label(m.desc, { TextSize = 15, TextColor3 = T.inkSoft, Parent = c, LayoutOrder = 2 })
					end
					for j, o in m.objectives do
						local done = o.progress >= o.count
						Kit.label((if done then "✅ " else "▫️ ") .. o.text .. (if o.count > 1 then `  {o.progress}/{o.count}` else ""), { TextSize = 16, TextColor3 = if done then T.green else T.ink, Parent = c, LayoutOrder = 2 + j })
					end
					local r = rewardChips(m.rewards)
					r.LayoutOrder = 50
					r.Parent = c
				end
				if #t.active == 0 then
					Kit.label(if t.done >= t.total then "All done!" else "More quests unlock as the story goes on.", { TextColor3 = T.inkSoft, Parent = body, LayoutOrder = order * 100 + 1 })
				end
			end
			if not any and #State.snap.tracks == 0 then
				Kit.label("No quests right now.", { Parent = body })
			end
		end,
	})
end
