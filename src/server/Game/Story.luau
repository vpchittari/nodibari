-- The story director: dialogues, what characters say (and want),
-- story stations (loom, desk), puzzles, books, and the popups that
-- follow missions, level-ups and finished chapters.
--
-- Dialogue format (chapter data): a list of { who, text } or
--   { lines = {...}, rewards = {...}, flag = "name" }.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local HttpService = game:GetService("HttpService")
local Shared = ReplicatedStorage.Shared
local Balance = require(Shared.Config.Balance)
local Items = require(Shared.Data.Items)
local Inventory = require(script.Parent.Inventory)
local Rewards = require(script.Parent.Rewards)
local Missions = require(script.Parent.Missions)
local Conditions = require(script.Parent.Conditions)
local Energy = require(script.Parent.Energy)
local Objectives = require(script.Parent.Objectives)

local Story = {}

local function st(s)
	s.story = s.story or { dialogues = {}, chapter = nil, home = nil, pending = {} }
	return s.story
end

function Story.setHome(s, home)
	st(s).home = home
	for k, v in home.dialogues or {} do
		st(s).dialogues[k] = v
	end
end

function Story.setChapter(s, ch)
	st(s).chapter = ch
	for k, v in (ch and ch.dialogues) or {} do
		st(s).dialogues[k] = v
	end
end

function Story.trackId(s): string
	local ch = st(s).chapter
	return if ch then ch.id else "home"
end

local function itemName(id)
	return (Items[id] and Items[id].name) or id
end

-- Play a dialogue by id. Rewards/flags are given right away; the
-- client shows the reward icons after the last line.
function Story.dialogue(s, id: string)
	local d = st(s).dialogues[id]
	if not d then
		warn("[Story] no dialogue " .. tostring(id))
		return
	end
	local lines = if d.lines then d.lines else d
	local rewardList = nil
	if d.lines then
		if d.rewards then
			rewardList = Rewards.grant(s, d.rewards, { silent = true })
		end
		if d.flag then
			Missions.setFlag(s, d.flag)
		end
	end
	s:emit("dialogue", lines, rewardList)
end

local function say(s, who, text)
	s:emit("dialogue", { { who = who, text = text } })
end

-- Tapping a character.
function Story.talk(s, scene, npcId: string)
	local S = st(s)
	local list = (S.chapter and S.chapter.npcs and S.chapter.npcs[npcId]) or (S.home and S.home.npcs and S.home.npcs[npcId])
	local entry = Conditions.firstMatch(s, list, Story.trackId(s))
	if entry and entry.needs and not Inventory.canAfford(s, entry.needs) then
		local missing = {}
		for i, q in entry.needs do
			if not Inventory.has(s, i, q) then
				table.insert(missing, `{q} {itemName(i)}`)
			end
		end
		say(s, entry.needsWho or npcId, entry.needsText or ("Bring me " .. table.concat(missing, ", ") .. "."))
		s:fire("npc:talked", { npc = npcId })
		return
	end
	if entry and entry.dialogue then
		Story.dialogue(s, entry.dialogue)
	end
	if entry and entry.consume then
		for i, q in entry.consume do
			Inventory.remove(s, i, q)
		end
		s:fire("npc:gave", { npc = npcId, items = entry.consume })
	end
	if entry and entry.give then
		Rewards.grant(s, { items = entry.give })
	end
	if entry and entry.rewards then
		Rewards.grant(s, entry.rewards)
	end
	if entry and entry.flag then
		Missions.setFlag(s, entry.flag)
	end
	s:fire("npc:talked", { npc = npcId })
end

-- Is talking to this character useful right now? (for the "!" marker)
function Story.npcReady(s, npcId: string): boolean
	local ch = st(s).chapter
	local e = Conditions.firstMatch(s, ch and ch.npcs and ch.npcs[npcId], Story.trackId(s))
	return not (e and e.needs) or Inventory.canAfford(s, e.needs)
end

-- The current entry for a story station (chapter.stations[id or type]).
function Story.stationEntry(s, obj)
	local ch = st(s).chapter
	local list = ch and ch.stations and (ch.stations[obj.id] or ch.stations[obj.type])
	return Conditions.firstMatch(s, list, Story.trackId(s))
end

-- Tapping a story station.
function Story.useStation(s, scene, obj)
	local entry = Story.stationEntry(s, obj)
	s:fire("station:used", { station = obj.id, type = obj.type })
	if not entry then
		return
	end
	if entry.needs and not Inventory.canAfford(s, entry.needs) then
		local missing = {}
		for i, q in entry.needs do
			if not Inventory.has(s, i, q) then
				table.insert(missing, `{q} {itemName(i)}`)
			end
		end
		say(s, "nila", entry.needsText or ("I still need: " .. table.concat(missing, ", ") .. "."))
		return
	end
	if entry.say then
		say(s, entry.say.who, entry.say.text)
	elseif entry.dialogue then
		Story.dialogue(s, entry.dialogue)
	elseif entry.read then
		Story.openBook(s, entry.read)
	elseif entry.puzzle then
		local def = st(s).chapter.puzzles[entry.puzzle]
		local token = HttpService:GenerateGUID(false)
		st(s).pending[token] = { kind = "puzzle", entry = entry, objectId = obj.id, scene = scene }
		s:emit("open", "puzzle", { token = token, id = entry.puzzle, def = def })
	end
end

-- The client solved a puzzle.
function Story.puzzleSolved(s, token: string): boolean
	local p = st(s).pending[token]
	if not p or p.kind ~= "puzzle" then
		return false
	end
	st(s).pending[token] = nil
	local e = p.entry.onSolve or {}
	for i, q in e.consume or {} do
		Inventory.remove(s, i, q)
	end
	if e.give then
		Rewards.grant(s, { items = e.give })
	end
	if e.flag then
		Missions.setFlag(s, e.flag)
	end
	s:fire("puzzle:solved", { puzzle = p.entry.puzzle })
	if e.done and p.scene and not p.scene.destroyed then
		local obj = p.scene.world:byId(p.objectId)
		if obj then
			p.scene.world:state(obj).done = 1
			p.scene:refreshObject(obj)
			p.scene:refresh()
		end
	end
	return true
end

function Story.openBook(s, bookId: string)
	local ch = st(s).chapter
	local book = ch and ch.books and ch.books[bookId]
	if not book then
		return
	end
	local token = HttpService:GenerateGUID(false)
	st(s).pending[token] = { kind = "book", book = bookId }
	s:emit("open", "book", { token = token, book = book })
end

function Story.bookRead(s, token: string): boolean
	local p = st(s).pending[token]
	if not p or p.kind ~= "book" then
		return false
	end
	st(s).pending[token] = nil
	Missions.setFlag(s, "read_" .. p.book)
	s:fire("book:read", { book = p.book })
	return true
end

-- ---------------------------------------------------------------
-- Popups that follow game events (wired once per session)
-- ---------------------------------------------------------------

function Story.wire(s, onChapterComplete)
	s:on("mission:started", function(e)
		if e.mission.startDialogue then
			Story.dialogue(s, e.mission.startDialogue)
		end
		if string.find(e.track, ":") then
			return -- side goals/tasks start quietly
		end
		if e.track ~= "home" or s.data.flags.homeIntroDone then
			local texts = {}
			for _, o in e.mission.objectives do
				table.insert(texts, Objectives.text(o))
			end
			s:emit("popup", "missionStart", { title = e.mission.title, text = table.concat(texts, " • ") })
		end
	end)
	s:on("mission:completed", function(e)
		if e.mission.endDialogue then
			Story.dialogue(s, e.mission.endDialogue)
		end
		local kind = if string.find(e.track, ":goals") then "Goal reached!" elseif string.find(e.track, ":tasks") then "Task done!" else "Quest complete!"
		s:emit("popup", "celebrate", { title = kind, sub = e.mission.title, rewards = Rewards.toList(e.mission.rewards), icon = "📜" })
	end)
	s:on("level:up", function(e)
		if Balance.energy.levelUpRefill then
			Energy.refill(s)
		end
		local list = Rewards.grant(s, e.reward, { silent = true })
		s:emit("popup", "celebrate", { title = `Level {e.level}!`, sub = "Your energy has been refilled.", rewards = list, icon = "⭐" })
	end)
	s:on("item:gained", function(e)
		require(script.Parent.Collections).onItem(s, e.item)
	end)
	s:on("track:completed", function(e)
		local ch = st(s).chapter
		if not ch or e.track ~= ch.id then
			return
		end
		local cs = s.data.chapters[ch.id]
		if cs.status == "complete" then
			return
		end
		cs.status = "complete"
		cs.completedAt = os.time()
		if ch.completeFlag then
			Missions.setFlag(s, ch.completeFlag)
		end
		local list = Rewards.grant(s, ch.completeRewards, { silent = true })
		s:changed()
		if ch.completeDialogue then
			Story.dialogue(s, ch.completeDialogue)
		end
		local title = if ch.type == "event" then "Festival complete!" else `Chapter {ch.number} complete!`
		s:emit("popup", "celebrate", { title = title, sub = ch.title, rewards = list, icon = "🏆", button = "Return home", action = "goHome" })
		s:fire("chapter:completed", { chapter = ch.id })
		if onChapterComplete then
			onChapterComplete(ch)
		end
	end)
end

return Story
