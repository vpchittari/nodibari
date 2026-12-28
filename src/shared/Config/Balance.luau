-- ALL gameplay numbers live here. Tweak these to make the game
-- easier or harder; nothing else needs to change.

local Balance = {
	energy = {
		baseMax = 300, -- starting max energy
		regenSeconds = 15, -- +1 energy every N seconds (300 refills in 75 min)
		levelUpRefill = true,
		startEnergy = 300,
		charmPerMaxEnergy = 1, -- each point of decoration charm adds this much max energy
	},
	-- Energy cost tiers. Objects use a tier name or a number.
	costTiers = { tiny = 2, small = 4, medium = 7, large = 11, huge = 15, giant = 25 },
	clearRewards = { xpPerEnergy = 1, coinsPerEnergy = 0.35 },
	generator = { zoneBudgetFactor = 1.2, density = 0.55, minCost = 2 },
	daily = { energy = 100, coins = 30 },
	timeScale = 1, -- speeds up building production & cooking (testing)
	pearlSkipSeconds = 300, -- 1 pearl skips this many seconds of a timer
}

function Balance.xpToNext(level: number): number
	return math.floor(80 * level ^ 1.4 + 0.5)
end

function Balance.levelUpReward(level: number)
	return { coins = 25 * level, pearls = if level % 3 == 0 then 1 else 0 }
end

function Balance.resolveCost(cost: any): number
	if cost == nil then
		return 0
	end
	if type(cost) == "number" then
		return cost
	end
	return Balance.costTiers[cost] or 0
end

return Balance
