-- The always-on screen: level & XP, energy, taka, pearls, the quest
-- tracker on the left and the menu buttons on the right.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Balance = require(ReplicatedStorage.Shared.Config.Balance)
local Kit = require(script.Parent.Kit)
local T = require(script.Parent.Theme)
local State = require(script.Parent.Parent.State)

local Hud = { open = {} } -- open.bag(), open.quests() ... set by UI/init

local refs = {}

-- Energy right now, counting regeneration since the last server update.
function Hud.energyNow(): (number, number, number?)
	local snap = State.snap
	if not snap then
		return 0, 0, nil
	end
	local e, max = snap.data.energy, snap.energyMax
	if e.value >= max then
		return e.value, max, nil
	end
	local per = Balance.energy.regenSeconds
	local now = State.now()
	local gained = math.floor((now - e.lastTick) / per)
	local v = math.min(max, e.value + gained)
	local nextIn = if v < max then per - ((now - e.lastTick) % per) else nil
	return v, max, nextIn
end

local function pill(parent, icon: string, order: number, onClick)
	local b = Kit.new("TextButton", {
		Text = "",
		AutoButtonColor = true,
		BackgroundColor3 = T.teakDark,
		BackgroundTransparency = 0.1,
		Size = UDim2.fromOffset(150, 44),
		LayoutOrder = order,
		Parent = parent,
	}, { Kit.corner(22), Kit.stroke(T.gold, 2) })
	Kit.label(icon, { TextSize = 26, Size = UDim2.fromOffset(40, 44), AutomaticSize = Enum.AutomaticSize.None, Position = UDim2.fromOffset(4, 0), TextXAlignment = Enum.TextXAlignment.Center, Parent = b })
	local val = Kit.label("", { Font = T.bold, TextSize = 19, TextColor3 = T.parchment, Size = UDim2.new(1, -50, 1, 0), AutomaticSize = Enum.AutomaticSize.None, Position = UDim2.fromOffset(44, 0), TextYAlignment = Enum.TextYAlignment.Center, Parent = b })
	b.Activated:Connect(onClick)
	return b, val
end

local function sideButton(parent, icon: string, label: string, order: number, onClick)
	local b = Kit.new("TextButton", { Text = "", BackgroundColor3 = T.parchment, Size = UDim2.fromOffset(64, 64), LayoutOrder = order, Parent = parent }, { Kit.corner(16), Kit.stroke(T.teak, 3) })
	local ic = Kit.label(icon, { TextSize = 30, Size = UDim2.new(1, 0, 0, 40), AutomaticSize = Enum.AutomaticSize.None, TextXAlignment = Enum.TextXAlignment.Center, Parent = b })
	local tx = Kit.label(label, { TextSize = 12, Font = T.bold, Size = UDim2.new(1, 0, 0, 16), AutomaticSize = Enum.AutomaticSize.None, Position = UDim2.fromOffset(0, 42), TextXAlignment = Enum.TextXAlignment.Center, Parent = b })
	b.Activated:Connect(onClick)
	return b, ic, tx
end

function Hud.init(screen: ScreenGui)
	local top = Kit.new("Frame", { Name = "Top", BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 10), Size = UDim2.new(1, -24, 0, 48), Parent = screen }, {
		Kit.list(Enum.FillDirection.Horizontal, 10),
	})
	-- level badge with xp bar
	local lvl = Kit.new("TextButton", { Text = "", BackgroundColor3 = T.teakDark, Size = UDim2.fromOffset(170, 44), LayoutOrder = 1, Parent = top }, { Kit.corner(22), Kit.stroke(T.gold, 2) })
	refs.level = Kit.label("1", { Font = T.bold, TextSize = 22, TextColor3 = T.ink, BackgroundTransparency = 0, BackgroundColor3 = T.gold, Size = UDim2.fromOffset(40, 40), AutomaticSize = Enum.AutomaticSize.None, Position = UDim2.fromOffset(2, 2), TextXAlignment = Enum.TextXAlignment.Center, Parent = lvl }, { Kit.corner(20) })
	local bar = Kit.new("Frame", { BackgroundColor3 = Color3.fromRGB(60, 40, 25), Position = UDim2.fromOffset(50, 15), Size = UDim2.new(1, -60, 0, 14), Parent = lvl }, { Kit.corner(7) })
	refs.xp = Kit.new("Frame", { BackgroundColor3 = T.blue, Size = UDim2.fromScale(0, 1), Parent = bar }, { Kit.corner(7) })
	lvl.Activated:Connect(function()
		Hud.open.quests()
	end)
	local _
	_, refs.energy = pill(top, "⚡", 2, function()
		Hud.open.energy()
	end)
	_, refs.coins = pill(top, "🪙", 3, function()
		Hud.open.market()
	end)
	_, refs.pearls = pill(top, "🦪", 4, function()
		Hud.open.market()
	end)

	-- quest tracker
	refs.tracker = Kit.new("TextButton", {
		Name = "Tracker",
		Text = "",
		AutoButtonColor = false,
		BackgroundColor3 = T.parchment,
		BackgroundTransparency = 0.08,
		Position = UDim2.fromOffset(12, 70),
		Size = UDim2.fromOffset(290, 0),
		AutomaticSize = Enum.AutomaticSize.Y,
		Parent = screen,
	}, { Kit.corner(14), Kit.stroke(T.teak, 2), Kit.pad(10), Kit.list(nil, 6) })
	refs.tracker.Activated:Connect(function()
		Hud.open.quests()
	end)

	-- clearing % and carry indicator
	refs.clearing = Kit.label("", { Font = T.bold, TextColor3 = T.parchment, BackgroundTransparency = 0.15, BackgroundColor3 = T.teakDark, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -14), Size = UDim2.fromOffset(0, 34), AutomaticSize = Enum.AutomaticSize.X, TextXAlignment = Enum.TextXAlignment.Center, Visible = false, Parent = screen }, { Kit.corner(17), Kit.pad(8) })
	refs.carry = Kit.label("", { Font = T.bold, TextColor3 = T.ink, BackgroundTransparency = 0, BackgroundColor3 = T.gold, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -56), Size = UDim2.fromOffset(0, 34), AutomaticSize = Enum.AutomaticSize.X, TextXAlignment = Enum.TextXAlignment.Center, Visible = false, Parent = screen }, { Kit.corner(17), Kit.pad(8) })

	-- side menu
	local side = Kit.new("Frame", { Name = "Side", BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -12, 0, 70), Size = UDim2.fromOffset(64, 400), Parent = screen }, { Kit.list(nil, 10) })
	sideButton(side, "🎒", "Bag", 1, function()
		Hud.open.bag()
	end)
	sideButton(side, "📜", "Quests", 2, function()
		Hud.open.quests()
	end)
	refs.travel, refs.travelIcon, refs.travelText = sideButton(side, "⛵", "Journey", 3, function()
		Hud.open.travel()
	end)
	refs.decorate = sideButton(side, "🪴", "Decorate", 4, function()
		Hud.open.decorate()
	end)
	sideButton(side, "⚙️", "Settings", 5, function()
		Hud.open.settings()
	end)

	State.watch(Hud.refresh)
	task.spawn(function()
		while true do
			task.wait(1)
			Hud.tickEnergy()
		end
	end)
end

function Hud.tickEnergy()
	if not refs.energy then
		return
	end
	local v, max, nextIn = Hud.energyNow()
	refs.energy.Text = `{v}/{max}` .. (if nextIn then `  +1 {math.ceil(nextIn)}s` else "")
	refs.energy.TextSize = if nextIn then 15 else 19
end

local lastTrackerKey = ""
function Hud.refresh(snap)
	local d = snap.data
	refs.level.Text = tostring(d.player.level)
	refs.xp.Size = UDim2.fromScale(math.clamp(d.player.xp / snap.xpToNext, 0, 1), 1)
	refs.coins.Text = tostring(d.wallet.coins)
	refs.pearls.Text = tostring(d.wallet.pearls)
	Hud.tickEnergy()
	local home = snap.scene and snap.scene.kind == "home"
	refs.decorate.Visible = home
	refs.travelIcon.Text = if home then "⛵" else "🏠"
	refs.travelText.Text = if home then "Journey" else "Home"
	refs.clearing.Visible = snap.clearing ~= nil
	refs.clearing.Text = if snap.clearing then `🧹 Cleared {snap.clearing}%` else ""

	-- tracker (rebuilt only when its content changes)
	local lines = {}
	for _, t in snap.tracks do
		for _, m in t.active do
			local objs = {}
			for _, o in m.objectives do
				table.insert(objs, { text = o.text, p = o.progress, c = o.count })
			end
			table.insert(lines, { title = m.title, objs = objs, track = t.title })
			if #lines >= 3 then
				break
			end
		end
		if #lines >= 3 then
			break
		end
	end
	local key = game:GetService("HttpService"):JSONEncode(lines)
	if key == lastTrackerKey then
		return
	end
	lastTrackerKey = key
	for _, c in refs.tracker:GetChildren() do
		if c:IsA("GuiObject") then
			c:Destroy()
		end
	end
	refs.tracker.Visible = #lines > 0
	for i, l in lines do
		Kit.label("📜 " .. l.title, { Font = T.bold, TextSize = 17, LayoutOrder = i * 10, Parent = refs.tracker })
		for j, o in l.objs do
			local done = o.p >= o.c
			Kit.label((if done then "✅ " else "▫️ ") .. o.text .. (if o.c > 1 then `  {o.p}/{o.c}` else ""), {
				TextSize = 15,
				TextColor3 = if done then T.green else T.inkSoft,
				LayoutOrder = i * 10 + j,
				Parent = refs.tracker,
			})
		end
	end
end

function Hud.setCarry(info)
	refs.carry.Visible = info ~= nil
	refs.carry.Text = if info then `🤲 Carrying {info.name} — tap where it goes` else ""
end

return Hud
