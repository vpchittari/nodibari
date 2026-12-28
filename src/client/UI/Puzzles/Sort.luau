-- "Sort" puzzle: drag each thing into the bin where it belongs.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local Drag = require(script.Parent.Drag)

return function(def, onSolved)
	Modal.enqueue(function(done, root)
		local frame = Kit.new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(680, 520), BackgroundColor3 = T.parchment, ZIndex = 51, Parent = root }, { Kit.corner(18), Kit.stroke(T.teak, 4) })
		Kit.label(def.title, { Parent = frame, Font = T.serif, TextSize = 30, Position = UDim2.fromOffset(0, 10), TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 52 })
		Kit.label(def.intro or "", { Parent = frame, TextSize = 17, Position = UDim2.fromOffset(20, 50), Size = UDim2.new(1, -40, 0, 0), TextXAlignment = Enum.TextXAlignment.Center, TextColor3 = T.inkSoft, ZIndex = 52 })
		local bins = {}
		local nb = #def.bins
		for i, b in def.bins do
			local w = 180
			local x = (680 - nb * w - (nb - 1) * 20) / 2 + (i - 1) * (w + 20)
			local bin = Kit.new("Frame", { Position = UDim2.fromOffset(x, 330), Size = UDim2.fromOffset(w, 160), BackgroundColor3 = T.parchment2, ZIndex = 52, Parent = frame }, { Kit.corner(14), Kit.stroke(T.line, 2) })
			Kit.label(Drag.ICONS[b.icon] or "📦", { Parent = bin, TextSize = 44, Size = UDim2.new(1, 0, 0, 56), AutomaticSize = Enum.AutomaticSize.None, TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 53 })
			Kit.label(b.label, { Parent = bin, Font = T.bold, TextSize = 15, Position = UDim2.fromOffset(0, 56), TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 53 })
			local slot = Kit.new("Frame", { BackgroundTransparency = 1, Position = UDim2.fromOffset(8, 84), Size = UDim2.new(1, -16, 0, 70), ZIndex = 53, Parent = bin }, { Kit.grid(UDim2.fromOffset(48, 48), 4) })
			bins[b.id] = { frame = bin, slot = slot }
		end
		local left = #def.items
		-- scatter the items in the middle area
		local rng = Random.new()
		for i, it in def.items do
			local piece = Kit.new("TextLabel", {
				Text = Drag.ICONS[it.icon] or "❔",
				TextScaled = true,
				BackgroundColor3 = T.card,
				Size = UDim2.fromOffset(58, 58),
				Position = UDim2.fromOffset(60 + ((i - 1) % 5) * 120 + rng:NextInteger(-10, 10), 120 + math.floor((i - 1) / 5) * 90 + rng:NextInteger(-8, 8)),
				ZIndex = 55,
				Parent = frame,
			}, { Kit.corner(12), Kit.stroke(T.line, 1) })
			local placed = false
			Drag.make(piece, {
				enabled = function()
					return not placed
				end,
				onDrop = function(pos)
					for id, b in bins do
						if Drag.hit(b.frame, pos) then
							if id == it.bin then
								placed = true
								piece.Size = UDim2.fromOffset(48, 48)
								piece.Parent = b.slot
								left -= 1
								if left == 0 then
									task.delay(0.4, function()
										done()
										onSolved()
									end)
								end
								return true
							end
							require(script.Parent.Parent.Feedback).toast("That doesn't go there", "🤔")
							return false
						end
					end
					return false
				end,
			})
		end
		Kit.button("Later", function()
			done()
		end, { Parent = frame, Position = UDim2.new(1, -110, 0, 10), Size = UDim2.fromOffset(96, 36), style = "plain", ZIndex = 53 })
		Kit.pop(frame)
	end)
end
