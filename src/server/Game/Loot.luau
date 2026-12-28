-- Rolls loot tables (Data/Loot). Returns { {item, qty}, ... }.

local Shared = game:GetService("ReplicatedStorage").Shared
local LootData = require(Shared.Data.Loot)
local Collections = require(Shared.Data.Collections)
local Inventory = require(script.Parent.Inventory)

local Loot = {}
local rng = Random.new()

local function qtyOf(q): number
	if type(q) == "table" then
		return rng:NextInteger(q[1], q[2])
	end
	return q or 1
end

local function weighted(entries)
	local total = 0
	for _, e in entries do
		total += e.w or 1
	end
	local r = rng:NextNumber() * total
	for _, e in entries do
		r -= e.w or 1
		if r <= 0 then
			return e
		end
	end
	return entries[#entries]
end

-- Prefer pieces the player doesn't have yet, so sets complete.
function Loot.pickCollectionPiece(s, collectionIds)
	local all, missing = {}, {}
	for _, cid in collectionIds or {} do
		local c = Collections[cid]
		for _, p in (c and c.pieces) or {} do
			table.insert(all, p)
			if Inventory.count(s, p) == 0 then
				table.insert(missing, p)
			end
		end
	end
	if #all == 0 then
		return nil
	end
	local pool = if #missing > 0 and rng:NextNumber() < 0.75 then missing else all
	return pool[rng:NextInteger(1, #pool)]
end

local function merge(list)
	local by, order = {}, {}
	for _, x in list do
		if not by[x.item] then
			table.insert(order, x.item)
		end
		by[x.item] = (by[x.item] or 0) + x.qty
	end
	local out = {}
	for _, item in order do
		table.insert(out, { item = item, qty = by[item] })
	end
	return out
end

function Loot.roll(s, tableId, collections)
	local t = if type(tableId) == "string" then LootData[tableId] else tableId
	local out = {}
	if not t then
		return out
	end
	local function push(e)
		if e.item == "collection" then
			local piece = Loot.pickCollectionPiece(s, collections)
			table.insert(out, if piece then { item = piece, qty = 1 } else { item = "coins", qty = rng:NextInteger(10, 20) })
		else
			table.insert(out, { item = e.item, qty = qtyOf(e.qty) })
		end
	end
	if t[1] ~= nil then
		for _, e in t do -- chance table
			if rng:NextNumber() < (e.chance or 1) then
				push(e)
			end
		end
	else
		for _ = 1, t.rolls or 1 do -- pick table
			push(weighted(t.entries))
		end
	end
	return merge(out)
end

function Loot.rollCollectionDrop(s, collections)
	if not collections or #collections == 0 or rng:NextNumber() >= LootData.COLLECTION_DROP_CHANCE then
		return {}
	end
	local piece = Loot.pickCollectionPiece(s, collections)
	return if piece then { { item = piece, qty = 1 } } else {}
end

return Loot
