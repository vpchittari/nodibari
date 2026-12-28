-- Items, coins and pearls.

local Inventory = {}

function Inventory.count(s, id: string): number
	if id == "coins" or id == "pearls" then
		return s.data.wallet[id]
	end
	return s.data.inventory[id] or 0
end

function Inventory.has(s, id: string, qty: number?): boolean
	return Inventory.count(s, id) >= (qty or 1)
end

function Inventory.canAfford(s, cost): boolean
	for id, q in cost or {} do
		if id == "energy" then
			continue -- energy is checked by the energy system
		end
		if not Inventory.has(s, id, q) then
			return false
		end
	end
	return true
end

function Inventory.add(s, id: string, qty: number?)
	qty = qty or 1
	if qty <= 0 then
		return
	end
	if string.sub(id, 1, 6) == "decor:" then
		local t = string.sub(id, 7)
		s.data.home.decorStore[t] = (s.data.home.decorStore[t] or 0) + qty
	elseif id == "coins" or id == "pearls" then
		s.data.wallet[id] += qty
	else
		s.data.inventory[id] = (s.data.inventory[id] or 0) + qty
	end
	s:changed()
	s:fire("item:gained", { item = id, qty = qty })
end

function Inventory.remove(s, id: string, qty: number?): boolean
	qty = qty or 1
	if not Inventory.has(s, id, qty) then
		return false
	end
	if id == "coins" or id == "pearls" then
		s.data.wallet[id] -= qty
	else
		s.data.inventory[id] -= qty
		if s.data.inventory[id] <= 0 then
			s.data.inventory[id] = nil
		end
	end
	s:changed()
	s:fire("item:spent", { item = id, qty = qty })
	return true
end

-- Pay a whole cost table. Pays nothing if it can't afford all of it.
function Inventory.pay(s, cost): boolean
	if not Inventory.canAfford(s, cost) then
		return false
	end
	for id, q in cost or {} do
		if id ~= "energy" then
			Inventory.remove(s, id, q)
		end
	end
	return true
end

return Inventory
