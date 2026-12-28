-- What a brand-new save looks like. Saved in a Roblox DataStore, so
-- progress follows the player to any device (Mac, iPad, phone).
-- Keys of saved tables must be strings (DataStore rule).

local Shared = game:GetService("ReplicatedStorage").Shared
local Balance = require(Shared.Config.Balance)

return function()
	return {
		version = 1,
		player = { level = 1, xp = 0 },
		wallet = { coins = 60, pearls = 3 },
		energy = { value = Balance.energy.startEnergy, lastTick = os.time() },
		inventory = { tea_leaves = 3, milk = 3, rice = 4, cha = 1 },
		collectionsClaimed = {},
		home = {
			buildings = {}, -- id -> { level, prodStart, cooks = {}, stage }
			decor = {}, -- placed: { {uid, type, x, y} }
			decorStore = {}, -- bought, not placed: type -> count
			objects = {}, -- home debris state
			avatar = nil,
		},
		chapters = {}, -- id -> { status, objects, avatar, zonesSeen, level, levels = { id -> {...} } }
		missions = {}, -- track -> { active = {}, done = {}, progress = { missionId -> { ["1"] = n } } }
		flags = {},
		daily = { lastClaim = "" },
		location = { scene = "home" },
	}
end
