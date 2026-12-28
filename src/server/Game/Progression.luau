-- XP and player level.

local Shared = game:GetService("ReplicatedStorage").Shared
local Balance = require(Shared.Config.Balance)

local Progression = {}

function Progression.addXp(s, n: number)
	if n <= 0 then
		return
	end
	local p = s.data.player
	p.xp += n
	while p.xp >= Balance.xpToNext(p.level) do
		p.xp -= Balance.xpToNext(p.level)
		p.level += 1
		s:fire("level:up", { level = p.level, reward = Balance.levelUpReward(p.level) })
	end
	s:changed()
end

return Progression
