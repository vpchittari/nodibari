-- Server entry point. Everything lives in modules next to this script:
--   Game/      the rules (energy, inventory, missions, story, interactions...)
--   World/     maps in the Workspace (scenes, renderer, NPCs)
--   Actions    what the UI can ask for
--   Main       player sessions, saving, sending data to the UI

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")

-- Installs every chapter's own content (objects, items, biomes...).
require(ReplicatedStorage.Shared.Chapters)

-- The player is moved by tapping, not by keys.
Players.CharacterAutoLoads = true

require(script.Main)
