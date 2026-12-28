-- Treasure sets (Data/Collections).

local Shared = game:GetService("ReplicatedStorage").Shared
local CollectionsData = require(Shared.Data.Collections)
local Items = require(Shared.Data.Items)
local Inventory = require(script.Parent.Inventory)
local Rewards = require(script.Parent.Rewards)

local Collections = {}

function Collections.progress(s, id)
	local c = CollectionsData[id]
	local owned = 0
	for _, p in c.pieces do
		if Inventory.count(s, p) > 0 then
			owned += 1
		end
	end
	return { owned = owned, total = #c.pieces, complete = owned == #c.pieces, claimed = s.data.collectionsClaimed[id] == true }
end

function Collections.onItem(s, item)
	for id, c in CollectionsData do
		if not table.find(c.pieces, item) then
			continue
		end
		local p = Collections.progress(s, id)
		if p.complete and not p.claimed then
			s:toast(`Collection complete: {c.name}! Claim it in your bag.`, Items[item] and Items[item].icon)
		elseif Inventory.count(s, item) == 1 then
			s:toast(`New collectible! {c.name} {p.owned}/{p.total}`, Items[item] and Items[item].icon)
		end
	end
end

function Collections.claim(s, id): boolean
	local p = Collections.progress(s, id)
	if not p.complete or p.claimed then
		return false
	end
	s.data.collectionsClaimed[id] = true
	Rewards.grant(s, CollectionsData[id].reward)
	return true
end

return Collections
