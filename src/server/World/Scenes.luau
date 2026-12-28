-- Switching between the home base and chapters for a player.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Chapters = require(ReplicatedStorage.Shared.Chapters)
local HomeScene = require(script.Parent.HomeScene)
local ChapterScene = require(script.Parent.ChapterScene)
local Expeditions = require(script.Parent.Parent.Game.Expeditions)

local Scenes = {}

local function close(s)
	if s.scene then
		s.scene:destroy()
		s.scene = nil
	end
	s.clearing = nil
end

function Scenes.goHome(s)
	close(s)
	s.scene = HomeScene.load(s)
end

function Scenes.goChapter(s, chapterId: string, levelId: string?)
	local ch = Chapters.get(chapterId)
	if not ch or not Expeditions.canPlay(s, ch) then
		s:toast("That journey isn't open yet", "🔒")
		return
	end
	close(s)
	s.scene = ChapterScene.load(s, chapterId, levelId, Scenes.goChapter)
end

-- Where the player was last time.
function Scenes.resume(s)
	local loc = s.data.location
	if loc and loc.scene == "chapter" and Chapters.get(loc.id) then
		local ok, err = pcall(Scenes.goChapter, s, loc.id, nil)
		if ok and s.scene then
			return
		end
		warn("[Scenes] could not resume chapter:", err)
	end
	Scenes.goHome(s)
end

return Scenes
