-- Reading a book (e.g. the Basak Chronicle), one page at a time.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local U = require(script.Parent.Util)

return function(p)
	local book = p.book
	local page = 1
	local finished = false
	Modal.panel({
		title = "📖 " .. book.title,
		width = 620,
		onClose = function()
			if not finished then
				finished = true
				U.act("bookRead", p.token)
			end
		end,
		render = function(body, close)
			local function draw()
				for _, c in body:GetChildren() do
					if c:IsA("GuiObject") then
						c:Destroy()
					end
				end
				local pg = book.pages[page]
				Kit.label(pg.heading or "", { Parent = body, LayoutOrder = 1, Font = T.serif, TextSize = 28, TextXAlignment = Enum.TextXAlignment.Center })
				Kit.label(pg.text, { Parent = body, LayoutOrder = 2, Font = T.serif, TextSize = 22 })
				Kit.label(`— {page} / {#book.pages} —`, { Parent = body, LayoutOrder = 3, TextColor3 = T.inkSoft, TextXAlignment = Enum.TextXAlignment.Center })
				local row = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 46), LayoutOrder = 4, Parent = body }, { Kit.list(Enum.FillDirection.Horizontal, 10, Enum.HorizontalAlignment.Center) })
				if page > 1 then
					Kit.button("◀ Back", function()
						page -= 1
						draw()
					end, { Parent = row, LayoutOrder = 1, style = "plain" })
				end
				Kit.button(if page < #book.pages then "Next ▶" else "Close the book", function()
					if page < #book.pages then
						page += 1
						draw()
					else
						close()
					end
				end, { Parent = row, LayoutOrder = 2 })
				for _, d in body:GetDescendants() do
					if d:IsA("GuiObject") then
						d.ZIndex = 53
					end
				end
			end
			draw()
		end,
	})
end
