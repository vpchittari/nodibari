-- Builds the interface and connects it to messages from the server.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)
local Kit = require(script.Kit)
local Modal = require(script.Modal)
local Hud = require(script.Hud)
local Feedback = require(script.Feedback)
local Dialogue = require(script.Dialogue)
local Decorate = require(script.Decorate)
local Panels = script.Panels
local Popups = require(Panels.Popups)
local State = require(script.Parent.State)
local Net = require(script.Parent.Net)
local Camera2D = require(script.Parent.Camera2D)
local Walker = require(script.Parent.Walker)

local UI = {}

-- Panels by name (the server can open these with ("open", name, payload)).
local open = {
	bag = function()
		require(Panels.Bag)()
	end,
	energy = function(p)
		require(Panels.Energy)(p)
	end,
	quests = function()
		require(Panels.Quests)()
	end,
	market = function()
		require(Panels.Market)()
	end,
	journey = function()
		require(Panels.Journey)()
	end,
	settings = function()
		require(Panels.Settings)()
	end,
	building = function(p)
		require(Panels.Building)(p)
	end,
	project = function(p)
		require(Panels.Project)(p, false)
	end,
	homeProject = function(p)
		require(Panels.Project)(p, true)
	end,
	craft = function(p)
		require(Panels.Craft)(p)
	end,
	book = function(p)
		require(Panels.Book)(p)
	end,
	puzzle = function(p)
		local kind = p.def["type"]
		local mod = if kind == "sort" then script.Puzzles.Sort else script.Puzzles.Sequence
		require(mod)(p.def, function()
			Net.act("puzzleSolved", p.token)
		end)
	end,
}
UI.open = open

function UI.start()
	local player = Players.LocalPlayer
	local screen = Kit.new("ScreenGui", {
		Name = Settings.gameTitle,
		ResetOnSpawn = false,
		IgnoreGuiInset = true,
		ZIndexBehavior = Enum.ZIndexBehavior.Global,
		Parent = player:WaitForChild("PlayerGui"),
	})
	Modal.init(screen)
	Feedback.init(screen)

	Hud.open = {
		bag = open.bag,
		quests = open.quests,
		energy = open.energy,
		market = open.market,
		settings = open.settings,
		travel = function()
			local s = State.snap and State.snap.scene
			if s and s.kind == "home" then
				open.journey()
			else
				Modal.card({
					icon = "🏠",
					title = "Go home to Nodi Bari?",
					sub = "Your progress here is saved.",
					buttons = { { text = "Go home", onClick = function()
						Net.act("goHome")
					end }, { text = "Stay", style = "plain" } },
				})
			end
		end,
		decorate = function()
			Decorate.toggle(screen)
		end,
	}
	Hud.init(screen)

	Net.toClient.OnClientEvent:Connect(function(kind, a, b)
		if kind == "data" then
			State.set(a)
		elseif kind == "scene" then
			Decorate.stop()
			Camera2D.setBounds(a.width, a.height)
			Camera2D.jumpTo(Vector3.new((a.focus.x + 0.5) * Settings.cell, 0, (a.focus.y + 0.5) * Settings.cell))
		elseif kind == "walk" then
			Camera2D.follow = true
			Walker.walk(a, b)
		elseif kind == "work" then
			Feedback.work(a, b)
		elseif kind == "dialogue" then
			Dialogue.play(a, b)
		elseif kind == "popup" then
			local fn = Popups[a]
			if fn then
				fn(b)
			end
		elseif kind == "open" then
			local fn = open[a]
			if fn then
				fn(b)
			end
		elseif kind == "toast" then
			Feedback.toast(a, b)
		elseif kind == "rewards" then
			Feedback.rewards(a, b)
		elseif kind == "float" then
			Feedback.float(a, b)
		elseif kind == "banner" then
			Feedback.banner(a, b)
		elseif kind == "carry" then
			Hud.setCarry(a)
		end
	end)
end

return UI
