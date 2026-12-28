-- "Sequence" puzzle: drag the pieces into the right order (swap by
-- dropping one onto another), then drag the final item onto them.

local Kit = require(script.Parent.Parent.Kit)
local T = require(script.Parent.Parent.Theme)
local Modal = require(script.Parent.Parent.Modal)
local Drag = require(script.Parent.Drag)

return function(def, onSolved)
	Modal.enqueue(function(done, root)
		local frame = Kit.new("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(720, 460), BackgroundColor3 = T.parchment, ZIndex = 51, Parent = root }, { Kit.corner(18), Kit.stroke(T.teak, 4) })
		Kit.label(def.title, { Parent = frame, Font = T.serif, TextSize = 30, Position = UDim2.fromOffset(0, 10), TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 52 })
		Kit.label(def.intro or "", { Parent = frame, TextSize = 17, Position = UDim2.fromOffset(20, 50), Size = UDim2.new(1, -40, 0, 0), TextXAlignment = Enum.TextXAlignment.Center, TextColor3 = T.inkSoft, ZIndex = 52 })
		local n = #def.pieces
		local W, GAP = 70, 10
		local x0 = (720 - n * W - (n - 1) * GAP) / 2
		local function slotPos(i)
			return UDim2.fromOffset(x0 + (i - 1) * (W + GAP), 140)
		end
		-- order[i] = index of the piece in slot i (shuffled, never already solved)
		local order = {}
		for i = 1, n do
			order[i] = i
		end
		local rng = Random.new()
		repeat
			for i = n, 2, -1 do
				local j = rng:NextInteger(1, i)
				order[i], order[j] = order[j], order[i]
			end
			local solved = true
			for i = 1, n do
				solved = solved and order[i] == i
			end
		until not solved or n < 2
		local guis = {}
		local ordered = false
		local status = Kit.label("", { Parent = frame, Font = T.bold, Position = UDim2.fromOffset(0, 250), TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 52 })
		local final
		local function check()
			for i = 1, n do
				if order[i] ~= i then
					return
				end
			end
			ordered = true
			status.Text = "✅ In order! " .. (def.finalDrag and def.finalDrag.label or "")
			for _, g in guis do
				g.BackgroundColor3 = Color3.fromHex("#dff0d0")
			end
			if final then
				final.Visible = true
				Kit.pop(final)
			else
				task.delay(0.6, function()
					done()
					onSolved()
				end)
			end
		end
		local function place()
			for slot, idx in order do
				guis[idx].Position = slotPos(slot)
			end
		end
		for i, pc in def.pieces do
			local g = Kit.new("TextLabel", { Text = (Drag.ICONS[def.pieceIcon] or "📄") .. "\n" .. pc.label, TextSize = 26, Font = T.serif, TextColor3 = T.ink, BackgroundColor3 = T.card, Size = UDim2.fromOffset(W, 96), ZIndex = 55, Parent = frame }, { Kit.corner(10), Kit.stroke(T.line, 1) })
			guis[i] = g
			Drag.make(g, {
				enabled = function()
					return not ordered
				end,
				onDrop = function(pos)
					local from = table.find(order, i)
					for slot = 1, n do
						local other = guis[order[slot]]
						if other ~= g and Drag.hit(other, pos) then
							order[from], order[slot] = order[slot], order[from]
							place()
							check()
							return true
						end
					end
					return false
				end,
			})
		end
		place()
		if def.finalDrag then
			final = Kit.new("TextLabel", { Text = Drag.ICONS[def.finalDrag.icon] or "🧵", TextScaled = true, BackgroundColor3 = T.gold, Size = UDim2.fromOffset(70, 70), Position = UDim2.fromOffset(325, 340), Visible = false, ZIndex = 56, Parent = frame }, { Kit.corner(35) })
			Drag.make(final, {
				onDrop = function(pos)
					for _, g in guis do
						if Drag.hit(g, pos) then
							final.Visible = false
							status.Text = (Drag.ICONS[def.resultIcon] or "📕") .. "  Bound!"
							task.delay(0.8, function()
								done()
								onSolved()
							end)
							return true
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
