-- Decorate mode (home only): drag a decoration from the tray onto the
-- yard. Tap a placed decoration to pick it up, then tap where it
-- should go — or put it back in the tray.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Decorations = require(ReplicatedStorage.Shared.Data.Decorations).Decorations
local Kit = require(script.Parent.Kit)
local T = require(script.Parent.Theme)
local Feedback = require(script.Parent.Feedback)
local Drag = require(script.Parent.Puzzles.Drag)
local State = require(script.Parent.Parent.State)
local Net = require(script.Parent.Parent.Net)
local Input = require(script.Parent.Parent.Input)

local Decorate = { active = false }
local tray, unwatch, selected, marker

local function act(...)
	local res = Net.act(...)
	if not res.ok then
		Feedback.toast(res.err or "Can't do that", "🪴")
	end
	return res.ok
end

local function setMarker(model: Model?)
	if marker then
		marker:Destroy()
		marker = nil
	end
	if model then
		marker = Instance.new("SelectionBox")
		marker.Adornee = model
		marker.Color3 = T.gold
		marker.LineThickness = 0.15
		marker.Parent = model
	end
end

local function drawTray()
	for _, c in tray.Items:GetChildren() do
		if c:IsA("GuiObject") then
			c:Destroy()
		end
	end
	local store = State.data().home.decorStore
	local ids = {}
	for id, n in store do
		if n > 0 and Decorations[id] then
			table.insert(ids, id)
		end
	end
	table.sort(ids)
	tray.Empty.Visible = #ids == 0
	for i, id in ids do
		local d = Decorations[id]
		local holder = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.fromOffset(96, 96), LayoutOrder = i, Parent = tray.Items })
		local chip = Kit.new("TextLabel", { Text = "", BackgroundColor3 = T.card, Size = UDim2.fromOffset(96, 96), ZIndex = 41, Parent = holder }, { Kit.corner(12), Kit.stroke(T.line, 1) })
		Kit.label("🪴", { Parent = chip, TextSize = 34, Size = UDim2.new(1, 0, 0, 44), AutomaticSize = Enum.AutomaticSize.None, TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 42 })
		Kit.label(`{d.name} ×{store[id]}`, { Parent = chip, TextSize = 13, Font = T.bold, Position = UDim2.fromOffset(4, 46), Size = UDim2.new(1, -8, 0, 44), AutomaticSize = Enum.AutomaticSize.None, TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 42 })
		Drag.make(chip, {
			onDrop = function(pos)
				if Drag.hit(tray, pos) then
					return false
				end
				local hit = Input.pick(pos)
				if hit.cell then
					act("placeDecor", id, hit.cell.x, hit.cell.y)
				end
				return false -- the chip goes back; the tray redraws from data
			end,
		})
	end
end

function Decorate.toggle(screen: ScreenGui)
	if Decorate.active then
		Decorate.stop()
	else
		Decorate.start(screen)
	end
end

function Decorate.start(screen: ScreenGui)
	Decorate.active = true
	tray = Kit.new("Frame", { Name = "DecorTray", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -12), Size = UDim2.new(0.9, 0, 0, 170), BackgroundColor3 = T.parchment, ZIndex = 40, Parent = screen }, { Kit.corner(16), Kit.stroke(T.teak, 3) })
	Kit.label("🪴 Decorate — drag a decoration onto the yard. Tap one in the yard to move it.", { Parent = tray, Font = T.bold, TextSize = 16, Position = UDim2.fromOffset(14, 8), Size = UDim2.new(1, -150, 0, 24), AutomaticSize = Enum.AutomaticSize.None, ZIndex = 41 })
	Kit.button("Done", Decorate.stop, { Parent = tray, Position = UDim2.new(1, -120, 0, 6), Size = UDim2.fromOffset(106, 34), ZIndex = 41 })
	local items = Kit.new("ScrollingFrame", { Name = "Items", BackgroundTransparency = 1, Position = UDim2.fromOffset(10, 44), Size = UDim2.new(1, -20, 1, -50), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.X, ScrollingDirection = Enum.ScrollingDirection.X, ScrollBarThickness = 4, ZIndex = 41, Parent = tray }, { Kit.list(Enum.FillDirection.Horizontal, 10) })
	items.ClipsDescendants = false
	Kit.label("Nothing in your tray. Buy decorations at the market (🪙 button).", { Name = "Empty", Parent = tray, Position = UDim2.fromOffset(14, 80), TextColor3 = T.inkSoft, ZIndex = 41 })
	drawTray()
	unwatch = State.watch(function()
		if tray then
			drawTray()
		end
	end)
	Input.override = function(hit)
		if hit.model and hit.model:GetAttribute("Decor") then
			selected = hit.model:GetAttribute("ObjectId")
			setMarker(hit.model)
			Feedback.toast("Tap where it should go — or tap it again to put it away", "🪴")
			return true
		end
		if selected and hit.cell then
			local id = selected
			selected = nil
			setMarker(nil)
			act("moveDecor", id, hit.cell.x, hit.cell.y)
			return true
		end
		return true -- no walking while decorating
	end
	-- tapping the selected decoration again stores it
	local base = Input.override
	Input.override = function(hit)
		if selected and hit.model and hit.model:GetAttribute("ObjectId") == selected then
			local id = selected
			selected = nil
			setMarker(nil)
			act("storeDecor", id)
			return true
		end
		return base(hit)
	end
end

function Decorate.stop()
	Decorate.active = false
	Input.override = nil
	selected = nil
	setMarker(nil)
	if unwatch then
		unwatch()
		unwatch = nil
	end
	if tray then
		tray:Destroy()
		tray = nil
	end
end

return Decorate
