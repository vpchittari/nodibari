-- Seeded random numbers: the same seed always makes the same map.

local Rng = {}
Rng.__index = Rng

local function hash(s: string): number
	local h = 2166136261
	for i = 1, #s do
		h = bit32.bxor(h, string.byte(s, i))
		h = (h * 16777619) % 4294967296
	end
	return h
end

function Rng.new(seed: any)
	local self = setmetatable({}, Rng)
	self.state = if type(seed) == "string" then hash(seed) else (seed or 1)
	return self
end

-- xorshift32 (deterministic across platforms)
function Rng:next(): number
	local x = self.state
	if x == 0 then
		x = 2463534242
	end
	x = bit32.bxor(x, bit32.lshift(x, 13))
	x = bit32.bxor(x, bit32.rshift(x, 17))
	x = bit32.bxor(x, bit32.lshift(x, 5))
	self.state = x
	return x / 4294967296
end

function Rng:int(min: number, max: number): number
	if max < min then
		min, max = max, min
	end
	return min + math.floor(self:next() * (max - min + 1))
end

function Rng:range(min: number, max: number): number
	return min + self:next() * (max - min)
end

function Rng:chance(p: number): boolean
	return self:next() < p
end

function Rng:pick<T>(list: { T }): T
	return list[math.floor(self:next() * #list) + 1]
end

-- pick from { {w = weight, ...}, ... }
function Rng:weighted(list: { any }): any
	local total = 0
	for _, x in list do
		total += x.w or 1
	end
	local r = self:next() * total
	for _, x in list do
		r -= x.w or 1
		if r <= 0 then
			return x
		end
	end
	return list[#list]
end

function Rng:shuffle<T>(list: { T }): { T }
	local a = table.clone(list)
	for i = #a, 2, -1 do
		local j = math.floor(self:next() * i) + 1
		a[i], a[j] = a[j], a[i]
	end
	return a
end

return Rng
