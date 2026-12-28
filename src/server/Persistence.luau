-- Saving and loading with a Roblox DataStore. Progress follows the
-- player to any device. In Studio, turn on "Enable Studio Access to API
-- Services" (Game Settings > Security) to test saving; otherwise the
-- game still runs and simply doesn't save.

local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Settings = require(ReplicatedStorage.Shared.Config.Settings)
local DataTemplate = require(script.Parent.Game.DataTemplate)

local Persistence = {}
local store = nil
local warned = false

local function getStore()
	if store == nil then
		local ok, res = pcall(function()
			return DataStoreService:GetDataStore(Settings.dataStoreName)
		end)
		store = if ok then res else false
	end
	return store or nil
end

-- Fill in keys a new version of the game added to the template.
local function fill(data, template)
	for k, v in template do
		if data[k] == nil then
			data[k] = v
		elseif type(v) == "table" and type(data[k]) == "table" and next(v) ~= nil and v[1] == nil then
			fill(data[k], v)
		end
	end
	return data
end

function Persistence.load(player: Player)
	local ds = getStore()
	if ds then
		local ok, data = pcall(function()
			return ds:GetAsync("u_" .. player.UserId)
		end)
		if ok and type(data) == "table" then
			return fill(data, DataTemplate()), true
		elseif not ok and not warned then
			warned = true
			warn("[Persistence] DataStore unavailable — progress will not be saved this session.", data)
		end
		return DataTemplate(), ok
	end
	return DataTemplate(), false
end

function Persistence.save(player: Player, data): boolean
	local ds = getStore()
	if not ds then
		return false
	end
	local ok, err = pcall(function()
		ds:SetAsync("u_" .. player.UserId, data)
	end)
	if not ok then
		warn("[Persistence] save failed:", err)
	end
	return ok
end

function Persistence.wipe(player: Player)
	local ds = getStore()
	if ds then
		pcall(function()
			ds:RemoveAsync("u_" .. player.UserId)
		end)
	end
end

return Persistence
