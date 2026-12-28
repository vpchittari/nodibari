-- Drag-and-drop for GUI objects (mouse and touch).
--   Drag.make(gui, { onDrop = function(pos: Vector2) -> boolean end })
-- While dragging, `gui` follows the pointer; if onDrop returns false it
-- slides back to where it started.

local UserInputService = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")

local Drag = {}

function Drag.hit(gui: GuiObject, pos: Vector2): boolean
	local a, s = gui.AbsolutePosition, gui.AbsoluteSize
	return pos.X >= a.X and pos.X <= a.X + s.X and pos.Y >= a.Y and pos.Y <= a.Y + s.Y
end

function Drag.make(gui: GuiObject, opts)
	gui.Active = true
	gui.InputBegan:Connect(function(input)
		if input.UserInputType ~= Enum.UserInputType.MouseButton1 and input.UserInputType ~= Enum.UserInputType.Touch then
			return
		end
		if opts.enabled and not opts.enabled() then
			return
		end
		local startPos = gui.Position
		local startZ = gui.ZIndex
		local parentAbs = gui.Parent.AbsolutePosition
		local grab = Vector2.new(input.Position.X, input.Position.Y) - gui.AbsolutePosition
		gui.ZIndex = startZ + 20
		local moveConn, endConn
		local function at(p: Vector2)
			local rel = p - parentAbs - grab
			gui.Position = UDim2.fromOffset(rel.X, rel.Y)
		end
		moveConn = UserInputService.InputChanged:Connect(function(i)
			if i.UserInputType == Enum.UserInputType.MouseMovement or i == input or i.UserInputType == Enum.UserInputType.Touch then
				at(Vector2.new(i.Position.X, i.Position.Y))
			end
		end)
		endConn = UserInputService.InputEnded:Connect(function(i)
			if i.UserInputType ~= Enum.UserInputType.MouseButton1 and i.UserInputType ~= Enum.UserInputType.Touch then
				return
			end
			moveConn:Disconnect()
			endConn:Disconnect()
			gui.ZIndex = startZ
			local ok = opts.onDrop(Vector2.new(i.Position.X, i.Position.Y))
			if not ok and gui.Parent then
				TweenService:Create(gui, TweenInfo.new(0.2), { Position = startPos }):Play()
			end
		end)
	end)
end

-- Emoji for the puzzle pictures named in chapter data.
Drag.ICONS = {
	item_spool = "🧶",
	item_shuttle = "🪡",
	item_cloth_fold = "👘",
	item_bin_basket = "🧺",
	item_bin_box = "📦",
	item_bin_shelf = "🗄️",
	item_page = "📄",
	item_silk_cord = "🧵",
	item_chronicle = "📕",
}

return Drag
