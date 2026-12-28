-- Once-a-day bonus (energy + coins).

local Shared = game:GetService("ReplicatedStorage").Shared
local Balance = require(Shared.Config.Balance)
local Rewards = require(script.Parent.Rewards)

local Daily = {}

local function today(): string
	return os.date("!%Y-%m-%d") :: string
end

function Daily.available(s): boolean
	return s.data.daily.lastClaim ~= today()
end

function Daily.claim(s)
	if not Daily.available(s) then
		return nil
	end
	s.data.daily.lastClaim = today()
	s:changed()
	return Rewards.grant(s, { energy = Balance.daily.energy, coins = Balance.daily.coins })
end

return Daily
