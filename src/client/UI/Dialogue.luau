-- Story dialogue: a box at the bottom with the speaker's name, a
-- 3D portrait (their model from the world, or your own avatar for Nila)
-- and the text typing out. Tap to continue.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Characters = require(ReplicatedStorage.Shared.Data.Characters)
local Kit = require(script.Parent.Kit)
local T = require(script.Parent.Theme)
local Modal = require(script.Parent.Modal)

local Dialogue = {}

local function findModel(who: string): Model?
	if who == "nila" then
		local char = Players.LocalPlayer.Character
		if char then
			char.Archivable = true
			local c = char:Clone()
			for _, s in c:GetDescendants() do
				if s:IsA("Script") or s:IsA("LocalScript") then
					s:Destroy()
				end
			end
			return c
		end
		return nil
	end
	local objs = workspace:FindFirstChild("World") and workspace.World:FindFirstChild("Objects")
	if objs then
		for _, m in objs:GetChildren() do
			if m:GetAttribute("Npc") == who then
				m.Archivable = true
				local c = m:Clone()
				for _, b in c:GetDescendants() do
					if b:IsA("BillboardGui") then
						b:Destroy()
					end
				end
				return c
			end
		end
	end
	return nil
end

local function portrait(parent, who: string)
	local vp = Kit.new("ViewportFrame", {
		Size = UDim2.fromOffset(120, 120),
		BackgroundColor3 = T.parchment2,
		Ambient = Color3.fromRGB(200, 190, 170),
		LightColor = Color3.fromRGB(255, 240, 220),
		LightDirection = Vector3.new(-1, -1, -1),
		Parent = parent,
	}, { Kit.corner(60), Kit.stroke(T.gold, 3) })
	local m = findModel(who)
	if not m then
		local ch = Characters[who]
		Kit.label(if ch and ch.name ~= "" then string.sub(ch.name, 1, 1) else "…", { Parent = vp, Size = UDim2.fromScale(1, 1), TextScaled = true, Font = T.serif, TextXAlignment = Enum.TextXAlignment.Center })
		return vp
	end
	m.Parent = vp
	local cf, size = m:GetBoundingBox()
	local head = m:FindFirstChild("Head")
	local focus = if head then head.Position else cf.Position + Vector3.new(0, size.Y * 0.25, 0)
	local dist = if head then 4.2 else math.max(size.X, size.Y, size.Z) * 1.6
	local cam = Instance.new("Camera")
	cam.FieldOfView = 30
	-- models face +Z (toward the map camera), so look at them from +Z
	cam.CFrame = CFrame.lookAt(focus + Vector3.new(0, 0.3, dist), focus)
	cam.Parent = vp
	vp.CurrentCamera = cam
	return vp
end

-- lines = { { who, text }, ... }; rewards = optional list from the server
function Dialogue.play(lines, rewards, onDone)
	Modal.enqueue(function(done, root)
		root.BackgroundTransparency = 0.75
		local i = 0
		local box = Kit.new("TextButton", {
			Text = "",
			AutoButtonColor = false,
			AnchorPoint = Vector2.new(0.5, 1),
			Position = UDim2.new(0.5, 0, 1, -24),
			Size = UDim2.new(0.92, 0, 0, 170),
			BackgroundColor3 = T.parchment,
			ZIndex = 60,
			Parent = root,
		}, { Kit.corner(18), Kit.stroke(T.teak, 4), Kit.new("UISizeConstraint", { MaxSize = Vector2.new(900, 220) }) })
		local nameTag = Kit.label("", { Font = T.bold, TextSize = 20, TextColor3 = T.parchment, BackgroundTransparency = 0, BackgroundColor3 = T.teak, Size = UDim2.fromOffset(0, 32), AutomaticSize = Enum.AutomaticSize.X, Position = UDim2.fromOffset(150, -16), ZIndex = 62, Parent = box }, { Kit.corner(8), Kit.pad(6) })
		local text = Kit.label("", { TextSize = 21, Position = UDim2.fromOffset(150, 26), Size = UDim2.new(1, -170, 1, -40), AutomaticSize = Enum.AutomaticSize.None, TextYAlignment = Enum.TextYAlignment.Top, ZIndex = 61, Parent = box })
		local hint = Kit.label("tap ▶", { TextSize = 14, TextColor3 = T.inkSoft, Position = UDim2.new(1, -70, 1, -24), Size = UDim2.fromOffset(60, 18), AutomaticSize = Enum.AutomaticSize.None, TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 61, Parent = box })
		local pic
		local typing = false
		local full = ""
		local function show()
			i += 1
			local line = lines[i]
			if not line then
				done()
				if rewards and #rewards > 0 then
					require(script.Parent.Feedback).rewards(rewards, nil)
				end
				if onDone then
					onDone()
				end
				return
			end
			local ch = Characters[line.who]
			local nm = if line.who == "nila" then Players.LocalPlayer.DisplayName .. " (Nila)" else (ch and ch.name or line.who)
			nameTag.Text = nm
			nameTag.Visible = nm ~= ""
			if pic then
				pic:Destroy()
				pic = nil
			end
			if line.who ~= "narrator" then
				pic = portrait(box, line.who)
				pic.Position = UDim2.fromOffset(14, -40)
				pic.ZIndex = 62
				text.Position = UDim2.fromOffset(150, 26)
				text.Size = UDim2.new(1, -170, 1, -40)
				text.Font = T.font
			else
				text.Position = UDim2.fromOffset(24, 24)
				text.Size = UDim2.new(1, -48, 1, -40)
				text.Font = T.serif
			end
			full = line.text
			text.Text = full
			text.MaxVisibleGraphemes = 0
			typing = true
			task.spawn(function()
				local n = utf8.len(full) or #full
				for k = 1, n, 2 do
					if not typing or text.Text ~= full then
						return
					end
					text.MaxVisibleGraphemes = k
					task.wait(0.012)
				end
				text.MaxVisibleGraphemes = -1
				typing = false
			end)
		end
		box.Activated:Connect(function()
			if typing then
				typing = false
				text.MaxVisibleGraphemes = -1
			else
				show()
			end
		end)
		hint.Visible = true
		show()
	end)
end

return Dialogue
