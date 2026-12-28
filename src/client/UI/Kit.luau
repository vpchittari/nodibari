-- Small helpers for building the interface in code.
--   Kit.new("Frame", { props }, { children })
--   Kit.label(text, props) / Kit.button(text, onClick, props) / Kit.icon(itemId, size)

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Items = require(ReplicatedStorage.Shared.Data.Items)
local T = require(script.Parent.Theme)

local Kit = {}

function Kit.new(class: string, props, children)
	local inst = Instance.new(class)
	for k, v in props or {} do
		if k ~= "Parent" then
			(inst :: any)[k] = v
		end
	end
	for _, c in children or {} do
		c.Parent = inst
	end
	if props and props.Parent then
		inst.Parent = props.Parent
	end
	return inst
end

function Kit.corner(r: number?)
	return Kit.new("UICorner", { CornerRadius = UDim.new(0, r or 10) })
end

function Kit.stroke(color: Color3?, th: number?)
	return Kit.new("UIStroke", { Color = color or T.line, Thickness = th or 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })
end

function Kit.pad(px: number)
	local u = UDim.new(0, px)
	return Kit.new("UIPadding", { PaddingLeft = u, PaddingRight = u, PaddingTop = u, PaddingBottom = u })
end

function Kit.list(dir, gap: number?, align)
	return Kit.new("UIListLayout", {
		FillDirection = dir or Enum.FillDirection.Vertical,
		Padding = UDim.new(0, gap or 8),
		SortOrder = Enum.SortOrder.LayoutOrder,
		HorizontalAlignment = align or Enum.HorizontalAlignment.Left,
	})
end

function Kit.grid(cell: UDim2, gap: number?)
	return Kit.new("UIGridLayout", { CellSize = cell, CellPadding = UDim2.fromOffset(gap or 8, gap or 8), SortOrder = Enum.SortOrder.LayoutOrder })
end

function Kit.label(text: string, props, children)
	local p = {
		Text = text,
		BackgroundTransparency = 1,
		Font = T.font,
		TextColor3 = T.ink,
		TextSize = 18,
		TextWrapped = true,
		TextXAlignment = Enum.TextXAlignment.Left,
		Size = UDim2.new(1, 0, 0, 0),
		AutomaticSize = Enum.AutomaticSize.Y,
	}
	for k, v in props or {} do
		p[k] = v
	end
	return Kit.new("TextLabel", p, children)
end

function Kit.button(text: string, onClick, props)
	local p = {
		Text = text,
		Font = T.bold,
		TextSize = 18,
		TextColor3 = T.ink,
		BackgroundColor3 = T.gold,
		AutoButtonColor = true,
		Size = UDim2.fromOffset(180, 44),
	}
	local style = props and props.style
	if style == "plain" then
		p.BackgroundColor3 = T.parchment2
	elseif style == "dark" then
		p.BackgroundColor3 = T.teak
		p.TextColor3 = T.parchment
	end
	for k, v in props or {} do
		if k ~= "style" then
			p[k] = v
		end
	end
	local b = Kit.new("TextButton", p, { Kit.corner(12), Kit.stroke(T.goldDark, 2) })
	b.Activated:Connect(function()
		if b:GetAttribute("Disabled") then
			return
		end
		onClick()
	end)
	return b
end

function Kit.setEnabled(b: GuiButton, on: boolean)
	b:SetAttribute("Disabled", not on)
	b.BackgroundTransparency = if on then 0 else 0.5
	if b:IsA("TextButton") then
		b.TextTransparency = if on then 0 else 0.4
	end
end

-- An item's icon: its `image` (rbxassetid) if set, else its emoji.
function Kit.icon(itemId: string, size: number, props)
	local def = Items[itemId]
	local s = UDim2.fromOffset(size, size)
	if def and def.image then
		local p = { Image = def.image, BackgroundTransparency = 1, Size = s, ScaleType = Enum.ScaleType.Fit }
		for k, v in props or {} do
			p[k] = v
		end
		return Kit.new("ImageLabel", p)
	end
	local p = { Text = def and def.icon or "❔", TextScaled = true, BackgroundTransparency = 1, Size = s, Font = T.font }
	for k, v in props or {} do
		p[k] = v
	end
	return Kit.new("TextLabel", p)
end

function Kit.itemName(id: string): string
	local d = Items[id]
	return d and d.name or id
end

-- "1h 05m", "3m 20s", "12s"
function Kit.duration(sec: number): string
	sec = math.max(0, math.floor(sec))
	if sec >= 3600 then
		return string.format("%dh %02dm", sec // 3600, (sec % 3600) // 60)
	elseif sec >= 60 then
		return string.format("%dm %02ds", sec // 60, sec % 60)
	end
	return sec .. "s"
end

-- A row of "icon qty" chips for a cost or reward table { item = qty }.
function Kit.chips(list, size: number?, have: ((string) -> number)?)
	local row = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, size or 30), AutomaticSize = Enum.AutomaticSize.X }, {
		Kit.list(Enum.FillDirection.Horizontal, 10),
	})
	local keys = {}
	for k in list do
		table.insert(keys, k)
	end
	table.sort(keys)
	for i, id in keys do
		local q = list[id]
		local ok = not have or have(id) >= q
		local chip = Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.fromOffset(0, size or 30), AutomaticSize = Enum.AutomaticSize.X, LayoutOrder = i, Parent = row }, {
			Kit.list(Enum.FillDirection.Horizontal, 3),
		})
		Kit.icon(id, size or 30, { Parent = chip })
		Kit.label(if have then `{have(id)}/{q}` else tostring(q), { Parent = chip, Size = UDim2.fromOffset(0, size or 30), AutomaticSize = Enum.AutomaticSize.X, TextColor3 = if ok then T.ink else T.red, Font = T.bold, LayoutOrder = 2 })
	end
	return row
end

function Kit.pop(gui: GuiObject)
	local scale = gui:FindFirstChildOfClass("UIScale") or Kit.new("UIScale", { Parent = gui })
	scale.Scale = 0.85
	TweenService:Create(scale, TweenInfo.new(0.22, Enum.EasingStyle.Back), { Scale = 1 }):Play()
end

return Kit
