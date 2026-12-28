-- Starts a game session when a player joins: loads their save, wires the
-- systems together, opens the home base (or where they left off), sends
-- the UI fresh data and saves regularly.
--
-- Nodi Bari is a single-player adventure: set Max Players to 1 in
-- Game Settings > Places so each player gets their own server.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Shared = ReplicatedStorage.Shared
local Remotes = require(Shared.Remotes)
local HomeTasks = require(Shared.Data.HomeTasks)
local Game = script.Parent.Game
local Session = require(Game.Session)
local Missions = require(Game.Missions)
local Story = require(Game.Story)
local Energy = require(Game.Energy)
local Snapshot = require(Game.Snapshot)
local Persistence = require(script.Parent.Persistence)
local Scenes = require(script.Parent.World.Scenes)
local Actions = require(script.Parent.Actions)

local Main = {}
local sessions = {} -- player -> session
local toClient = Remotes.ToClient()
local input = Remotes.Input()
local action = Remotes.Action()

local function wire(s)
	Story.wire(s)
	Story.setHome(s, HomeTasks.story)
	Missions.registerTrack(s, "home", HomeTasks.tasks)
end

function Main.start(player: Player)
	if next(sessions) ~= nil and not RunService:IsStudio() then
		player:Kick("Nodi Bari is single-player: please join again to get your own server.")
		return
	end
	local data = Persistence.load(player)
	local s = Session.new(player, data, function(kind, ...)
		if player.Parent then
			toClient:FireClient(player, kind, ...)
		end
	end)
	sessions[player] = s
	wire(s)
	local function setup(char)
		local hum = char:WaitForChild("Humanoid", 5)
		if hum then
			hum.WalkSpeed = 16
			hum.UseJumpPower = false
			hum.JumpHeight = 0
		end
	end
	player.CharacterAdded:Connect(function(char)
		setup(char)
		if s.scene then
			task.wait(0.1)
			s.scene:placeCharacter()
		end
	end)
	-- the character loads by itself (Players.CharacterAutoLoads)
	local char = player.Character or player.CharacterAdded:Wait()
	setup(char)
	task.wait(0.3)
	Scenes.resume(s)
	s:changed()
end

-- After "Start a new game": rebuild everything from the fresh save.
function Main.restart(s)
	s.listeners = {}
	s.story = nil
	Missions.reset(s)
	wire(s)
	Scenes.goHome(s)
	s:changed()
end

Actions.onReset = Main.restart

local function stop(player: Player)
	local s = sessions[player]
	if not s then
		return
	end
	Persistence.save(player, s.data)
	if s.scene then
		s.scene:destroy()
	end
	sessions[player] = nil
end

input.OnServerEvent:Connect(function(player, kind, a, b)
	local s = sessions[player]
	if not s or not s.scene then
		return
	end
	if kind == "tap" and type(a) == "string" then
		s.scene:tap(a)
	elseif kind == "tapCell" and type(a) == "number" and type(b) == "number" then
		s.scene:tapCell(a, b)
	elseif kind == "walkDone" then
		s.walkArrived = b ~= false
		s.walkDone = a
	end
end)

action.OnServerInvoke = function(player, name, ...)
	local s = sessions[player]
	local fn = Actions[name]
	if not s or type(fn) ~= "function" then
		return { ok = false, err = "Unknown action" }
	end
	local ok, res = pcall(fn, s, ...)
	if not ok then
		warn(`[Action {name}] {res}`)
		return { ok = false, err = "Something went wrong" }
	end
	return res
end

-- Send fresh data, tick energy, autosave.
task.spawn(function()
	local lastSave = os.clock()
	while true do
		task.wait(0.25)
		for player, s in sessions do
			if os.clock() % 1 < 0.25 then
				Energy.tick(s)
			end
			if s.scene then
				s.scene:syncCell() -- follows keyboard (WASD) movement
			end
			if s.dirty then
				s.dirty = false
				local ok, snap = pcall(Snapshot.build, s)
				if ok then
					toClient:FireClient(player, "data", snap)
				else
					warn("[Snapshot]", snap)
				end
			end
		end
		if os.clock() - lastSave > 60 then
			lastSave = os.clock()
			for player, s in sessions do
				task.spawn(Persistence.save, player, s.data)
			end
		end
	end
end)

Players.PlayerAdded:Connect(Main.start)
Players.PlayerRemoving:Connect(stop)
for _, p in Players:GetPlayers() do
	task.spawn(Main.start, p)
end
game:BindToClose(function()
	for player in sessions do
		stop(player)
	end
end)

return Main
