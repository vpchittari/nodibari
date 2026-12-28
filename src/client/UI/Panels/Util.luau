-- Shared bits for panels.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local State = require(script.Parent.Parent.Parent.State)
local Net = require(script.Parent.Parent.Parent.Net)
local Feedback = require(script.Parent.Parent.Feedback)

local U = {}

-- A label that counts down to `endsAt` (server time) without redrawing the panel.
function U.countdown(label: TextLabel, endsAt: number, prefix: string?, doneText: string?)
	task.spawn(function()
		while label.Parent do
			local left = endsAt - State.now()
			label.Text = if left <= 0 then (doneText or "Ready!") else (prefix or "") .. Kit.duration(left)
			if left <= 0 then
				return
			end
			task.wait(0.5)
		end
	end)
end

-- Call a server action; show its error as a toast.
function U.act(name: string, ...)
	local res = Net.act(name, ...)
	if not res.ok and res.err then
		Feedback.toast(res.err, "⚠️")
	end
	return res
end

function U.card(parent, order: number?)
	return Kit.new("Frame", { BackgroundColor3 = T.card, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = order or 0, Parent = parent }, { Kit.corner(12), Kit.stroke(T.line, 1), Kit.pad(10), Kit.list(nil, 6) })
end

function U.heading(text: string, parent, order: number?)
	return Kit.label(text, { Font = T.serif, TextSize = 24, LayoutOrder = order or 0, Parent = parent })
end

function U.row(parent, order: number?, h: number?)
	return Kit.new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, h or 44), LayoutOrder = order or 0, Parent = parent }, { Kit.list(Enum.FillDirection.Horizontal, 8) })
end

function U.have(id: string): number
	return State.count(id)
end

return U
