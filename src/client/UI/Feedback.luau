-- Little bits of feedback: toasts, floating numbers, reward icons that
-- rise from where they were found, zone banners, and the progress bar
-- over something Nila is working on.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)
local Kit = require(script.Parent.Kit)
local T = require(script.Parent.Theme)

local Feedback = {}
local screen: ScreenGui
local toastHolder: Frame

function Feedback.init(sg: ScreenGui)
	screen = sg
	toastHolder = Kit.new("Frame", {
		Name = "Toasts",
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 90),
		Size = UDim2.new(0, 520, 0, 0),
		AutomaticSize = Enum.AutomaticSize.Y,
		BackgroundTransparency = 1,
		ZIndex = 90,
		Parent = sg,
	}, { Kit.list(nil, 6, Enum.HorizontalAlignment.Center) })
end

function Feedback.toast(text: string, icon: string?)
	local t = Kit.label((if icon then icon .. "  " else "") .. text, {
		BackgroundTransparency = 0.05,
		BackgroundColor3 = T.teakDark,
		TextColor3 = T.parchment,
		Font = T.bold,
		TextSize = 18,
		Size = UDim2.fromOffset(0, 0),
		AutomaticSize = Enum.AutomaticSize.XY,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 91,
		Parent = toastHolder,
	}, { Kit.corner(12), Kit.pad(10), Kit.new("UISizeConstraint", { MaxSize = Vector2.new(520, 200) }) })
	task.delay(2.6, function()
		TweenService:Create(t, TweenInfo.new(0.4), { BackgroundTransparency = 1, TextTransparency = 1 }):Play()
		task.wait(0.45)
		t:Destroy()
	end)
end

local function screenPoint(cell): Vector2
	local cam = workspace.CurrentCamera
	if not cell then
		return cam.ViewportSize / 2
	end
	local C = Settings.cell
	local p = cam:WorldToViewportPoint(Vector3.new(cell.x * C, 4, (cell.y + 0.5) * C))
	return Vector2.new(p.X, p.Y)
end

local function rise(gui: GuiObject, from: Vector2, delay: number)
	gui.AnchorPoint = Vector2.new(0.5, 0.5)
	gui.Position = UDim2.fromOffset(from.X, from.Y)
	gui.ZIndex = 85
	gui.Parent = screen
	task.delay(delay, function()
		TweenService:Create(gui, TweenInfo.new(1.1, Enum.EasingStyle.Quad), { Position = UDim2.fromOffset(from.X, from.Y - 90) }):Play()
		task.wait(0.8)
		for _, d in { gui, table.unpack(gui:GetDescendants()) } do
			if d:IsA("TextLabel") then
				TweenService:Create(d, TweenInfo.new(0.3), { TextTransparency = 1, TextStrokeTransparency = 1 }):Play()
			elseif d:IsA("ImageLabel") then
				TweenService:Create(d, TweenInfo.new(0.3), { ImageTransparency = 1 }):Play()
			end
		end
		task.wait(0.35)
		gui:Destroy()
	end)
end

function Feedback.float(text: string, cell)
	local l = Kit.label(text, { Font = T.bold, TextSize = 22, TextColor3 = T.gold, TextStrokeTransparency = 0.2, Size = UDim2.fromOffset(120, 30), AutomaticSize = Enum.AutomaticSize.None, TextXAlignment = Enum.TextXAlignment.Center })
	rise(l, screenPoint(cell), 0)
end

-- list = { { item, qty }, ... }
function Feedback.rewards(list, cell)
	local from = screenPoint(cell)
	for i, r in list do
		local row = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.fromOffset(110, 34) })
		Kit.icon(r.item, 30, { Parent = row })
		Kit.label("+" .. r.qty, { Parent = row, Font = T.bold, TextSize = 20, TextColor3 = T.white, TextStrokeTransparency = 0.3, Position = UDim2.fromOffset(34, 2), Size = UDim2.fromOffset(70, 30), AutomaticSize = Enum.AutomaticSize.None })
		rise(row, from + Vector2.new((i - (#list + 1) / 2) * 60, 0), (i - 1) * 0.08)
	end
end

function Feedback.banner(title: string, sub: string?)
	local f = Kit.new("Frame", {
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.3),
		Size = UDim2.fromOffset(0, 0),
		AutomaticSize = Enum.AutomaticSize.XY,
		BackgroundColor3 = T.teakDark,
		BackgroundTransparency = 0.15,
		ZIndex = 80,
		Parent = screen,
	}, { Kit.corner(14), Kit.pad(14), Kit.list(nil, 2, Enum.HorizontalAlignment.Center) })
	local a = Kit.label(title, { Font = T.serif, TextSize = 34, TextColor3 = T.gold, AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), ZIndex = 81, Parent = f, TextXAlignment = Enum.TextXAlignment.Center })
	local b = if sub and sub ~= "" and sub ~= title then Kit.label(sub, { TextColor3 = T.parchment, AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), ZIndex = 81, Parent = f, TextXAlignment = Enum.TextXAlignment.Center, LayoutOrder = 2 }) else nil
	task.delay(2.4, function()
		TweenService:Create(f, TweenInfo.new(0.5), { BackgroundTransparency = 1 }):Play()
		TweenService:Create(a, TweenInfo.new(0.5), { TextTransparency = 1 }):Play()
		if b then
			TweenService:Create(b, TweenInfo.new(0.5), { TextTransparency = 1 }):Play()
		end
		task.wait(0.55)
		f:Destroy()
	end)
end

-- A filling bar above the object while Nila works.
function Feedback.work(objectId: string, seconds: number)
	local objs = workspace:FindFirstChild("World") and workspace.World:FindFirstChild("Objects")
	local m = objs and objs:FindFirstChild(objectId)
	if not m or not m.PrimaryPart then
		return
	end
	local _, size = m:GetBoundingBox()
	local bb = Kit.new("BillboardGui", { Size = UDim2.fromOffset(80, 14), StudsOffsetWorldSpace = Vector3.new(0, size.Y + 1, 0), AlwaysOnTop = true, Adornee = m.PrimaryPart, Parent = m })
	local back = Kit.new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = T.teakDark, Parent = bb }, { Kit.corner(7) })
	local fill = Kit.new("Frame", { Size = UDim2.fromScale(0, 1), BackgroundColor3 = T.gold, Parent = back }, { Kit.corner(7) })
	TweenService:Create(fill, TweenInfo.new(seconds, Enum.EasingStyle.Linear), { Size = UDim2.fromScale(1, 1) }):Play()
	task.delay(seconds + 0.1, function()
		bb:Destroy()
	end)
end

return Feedback
