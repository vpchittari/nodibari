-- One thing at a time in the middle of the screen: dialogues, popups
-- and panels wait in a queue so they never pile on top of each other.
--
--   Modal.enqueue(function(done) ... call done() when closed ... end)
--   Modal.panel({ title, width, render = function(body, close) end, live = true })
--     `live` panels redraw whenever game data changes.

local GuiService = game:GetService("GuiService")
local Kit = require(script.Parent.Kit)
local T = require(script.Parent.Theme)
local State = require(script.Parent.Parent.State)

local Modal = { root = nil, queue = {}, busy = false, current = nil }

function Modal.init(screen: ScreenGui)
	Modal.root = Kit.new("Frame", {
		Name = "Modal",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(0, 0, 0),
		BackgroundTransparency = 0.45,
		Visible = false,
		ZIndex = 50,
		Active = true, -- blocks taps to the world
		Parent = screen,
	})
end

local function nextItem()
	if Modal.busy then
		return
	end
	local fn = table.remove(Modal.queue, 1)
	if not fn then
		Modal.root.Visible = false
		return
	end
	Modal.busy = true
	Modal.root.Visible = true
	local finished = false
	local function done()
		if finished then
			return
		end
		finished = true
		Modal.busy = false
		Modal.current = nil
		for _, c in Modal.root:GetChildren() do
			c:Destroy()
		end
		task.defer(nextItem)
	end
	local ok, err = pcall(fn, done, Modal.root)
	if not ok then
		warn("[Modal]", err)
		done()
	end
end

function Modal.enqueue(fn)
	table.insert(Modal.queue, fn)
	nextItem()
end

-- Put something at the front (e.g. the energy panel during a dialogue).
function Modal.enqueueFront(fn)
	table.insert(Modal.queue, 1, fn)
	nextItem()
end

function Modal.isOpen(): boolean
	return Modal.busy
end

function Modal.closeCurrent()
	if Modal.current then
		Modal.current()
	end
end

-- A standard parchment panel with a title and a close button.
function Modal.panel(opts)
	Modal.enqueue(function(done, root)
		local unwatch
		local function close()
			if unwatch then
				unwatch()
			end
			done()
			if opts.onClose then
				opts.onClose()
			end
		end
		Modal.current = close
		local w = opts.width or 560
		local frame = Kit.new("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			Size = UDim2.new(0, w, 0.82, 0),
			BackgroundColor3 = T.parchment,
			ZIndex = 51,
			Parent = root,
		}, { Kit.corner(18), Kit.stroke(T.teak, 4), Kit.new("UISizeConstraint", { MaxSize = Vector2.new(w, opts.maxHeight or 640) }) })
		Kit.new("TextLabel", {
			Text = opts.title or "",
			Font = T.serif,
			TextSize = 30,
			TextColor3 = T.parchment,
			BackgroundColor3 = T.teak,
			Size = UDim2.new(1, 0, 0, 52),
			ZIndex = 52,
			Parent = frame,
		}, { Kit.corner(16) })
		local x = Kit.button("✕", close, { Size = UDim2.fromOffset(40, 40), Position = UDim2.new(1, -46, 0, 6), ZIndex = 53, Parent = frame, style = "plain" })
		x.TextSize = 20
		local body = Kit.new("ScrollingFrame", {
			Position = UDim2.fromOffset(0, 58),
			Size = UDim2.new(1, 0, 1, -62),
			BackgroundTransparency = 1,
			BorderSizePixel = 0,
			CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y,
			ScrollBarThickness = 6,
			ZIndex = 52,
			Parent = frame,
		}, { Kit.pad(14), Kit.list(nil, 10) })
		local function draw()
			for _, c in body:GetChildren() do
				if not c:IsA("UIListLayout") and not c:IsA("UIPadding") then
					c:Destroy()
				end
			end
			opts.render(body, close)
			for _, d in body:GetDescendants() do
				if d:IsA("GuiObject") then
					d.ZIndex = 53
				end
			end
		end
		draw()
		if opts.live then
			unwatch = State.watch(function()
				if frame.Parent then
					draw()
				end
			end)
		end
		Kit.pop(frame)
	end)
end

-- A centred card with an icon, title, text and buttons (celebrations, prompts).
function Modal.card(opts)
	Modal.enqueue(function(done, root)
		local function close(after)
			done()
			if after then
				after()
			end
		end
		Modal.current = function()
			close()
		end
		local frame = Kit.new("Frame", {
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			Size = UDim2.fromOffset(440, 0),
			AutomaticSize = Enum.AutomaticSize.Y,
			BackgroundColor3 = T.parchment,
			ZIndex = 51,
			Parent = root,
		}, { Kit.corner(18), Kit.stroke(T.gold, 4), Kit.pad(18), Kit.list(nil, 10, Enum.HorizontalAlignment.Center) })
		if opts.icon then
			Kit.label(opts.icon, { TextSize = 56, TextXAlignment = Enum.TextXAlignment.Center, Parent = frame, LayoutOrder = 1 })
		end
		Kit.label(opts.title or "", { Font = T.serif, TextSize = 32, TextXAlignment = Enum.TextXAlignment.Center, Parent = frame, LayoutOrder = 2 })
		if opts.sub and opts.sub ~= "" then
			Kit.label(opts.sub, { TextXAlignment = Enum.TextXAlignment.Center, TextColor3 = T.inkSoft, Parent = frame, LayoutOrder = 3 })
		end
		if opts.extra then
			local holder = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 4, Parent = frame }, { Kit.list(nil, 6, Enum.HorizontalAlignment.Center) })
			opts.extra(holder)
		end
		local row = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 46), LayoutOrder = 5, Parent = frame }, { Kit.list(Enum.FillDirection.Horizontal, 10, Enum.HorizontalAlignment.Center) })
		for i, b in opts.buttons or { { text = "OK" } } do
			Kit.button(b.text, function()
				close(b.onClick)
			end, { Parent = row, LayoutOrder = i, style = b.style })
		end
		for _, d in frame:GetDescendants() do
			if d:IsA("GuiObject") then
				d.ZIndex = 52
			end
		end
		Kit.pop(frame)
	end)
end

GuiService.AutoSelectGuiEnabled = false
return Modal
