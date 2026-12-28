-- The journey map: chapters and festival events along the rivers of Bengal.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local State = require(script.Parent.Parent.Parent.State)
local U = require(script.Parent.Util)

local BADGE = { complete = "✅ Complete", active = "▶ In progress", available = "✨ New", locked = "🔒 Locked", coming_soon = "⏳ Coming soon", scheduled = "📅 Scheduled", ended = "Ended" }

return function()
	Modal.panel({
		title = "⛵ Journey",
		width = 600,
		live = true,
		render = function(body)
			Kit.label("Board the boat and travel to another part of Bengal.", { Parent = body, LayoutOrder = 0, TextColor3 = T.inkSoft })
			for i, ch in State.snap.chapters do
				local c = U.card(body, i)
				local head = if ch.type == "event" then "🏮 Festival" else `Chapter {ch.number}`
				Kit.label(`{head}: {ch.title}`, { Parent = c, LayoutOrder = 1, Font = T.serif, TextSize = 24 })
				if ch.region then
					Kit.label("📍 " .. ch.region, { Parent = c, LayoutOrder = 2, TextSize = 15, TextColor3 = T.inkSoft })
				end
				if ch.blurb then
					Kit.label(ch.blurb, { Parent = c, LayoutOrder = 3, TextSize = 15 })
				end
				Kit.label((BADGE[ch.status] or ch.status) .. (if ch.reason then " — " .. ch.reason else ""), { Parent = c, LayoutOrder = 4, Font = T.bold, TextSize = 15 })
				if ch.status == "available" or ch.status == "active" or ch.status == "complete" then
					Kit.button(if ch.status == "active" then "Continue" elseif ch.status == "complete" then "Visit again" else "Set out", function()
						Modal.closeCurrent()
						U.act("startChapter", ch.id)
					end, { Parent = c, LayoutOrder = 5 })
				end
			end
		end,
	})
end
