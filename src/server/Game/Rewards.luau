-- Give rewards in one call.
--   Rewards.grant(s, { coins = 50, xp = 20, items = { bamboo = 2 }, decor = { lantern = 1 } }, { at = cell })
--   Rewards.grant(s, { { item = "wood", qty = 2 } })
-- The client shows them flying up from `at` (a map cell).

local Inventory = require(script.Parent.Inventory)
local Energy = require(script.Parent.Energy)
local Progression = require(script.Parent.Progression)

local Rewards = {}

function Rewards.toList(r)
	local list = {}
	if not r then
		return list
	end
	if r[1] ~= nil then
		for _, x in r do
			if x.qty and x.qty > 0 then
				table.insert(list, x)
			end
		end
		return list
	end
	for _, k in { "coins", "pearls", "xp", "energy" } do
		if r[k] and r[k] > 0 then
			table.insert(list, { item = k, qty = r[k] })
		end
	end
	local function sorted(t)
		local keys = {}
		for k in t or {} do
			table.insert(keys, k)
		end
		table.sort(keys)
		return keys
	end
	for _, k in sorted(r.items) do
		table.insert(list, { item = k, qty = r.items[k] })
	end
	for _, k in sorted(r.decor) do
		table.insert(list, { item = "decor:" .. k, qty = r.decor[k] })
	end
	return list
end

function Rewards.grant(s, r, opts)
	local list = Rewards.toList(r)
	for _, x in list do
		if x.item == "xp" then
			Progression.addXp(s, x.qty)
		elseif x.item == "energy" then
			Energy.add(s, x.qty)
		else
			Inventory.add(s, x.item, x.qty)
		end
	end
	if #list > 0 and not (opts and opts.silent) then
		s:emit("rewards", list, opts and opts.at)
	end
	return list
end

return Rewards
