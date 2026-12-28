-- Which chapters and festival events are open.
-- Main chapters unlock one after another (weekly mode is OFF, see
-- Config/Settings). Events (type = "event") need `requires` done and,
-- if event.enforceDates is on, today between event.start and event.end.

local Shared = game:GetService("ReplicatedStorage").Shared
local Chapters = require(Shared.Chapters)
local Settings = require(Shared.Config.Settings)

local Expeditions = {}

local function dateToTime(d: string): number
	local y, m, day = string.match(d, "(%d+)-(%d+)-(%d+)")
	return os.time({ year = tonumber(y) :: number, month = tonumber(m) :: number, day = tonumber(day) :: number, hour = 0 })
end

local function mainChapters()
	local out = {}
	for _, c in Chapters.list do
		if c.type ~= "event" then
			table.insert(out, c)
		end
	end
	return out
end

-- { status = complete|active|available|locked|coming_soon|scheduled|ended, reason }
function Expeditions.status(s, ch)
	local cs = s.data.chapters[ch.id]
	if cs and cs.status == "complete" then
		return { status = "complete" }
	end
	if ch.comingSoon then
		return { status = "coming_soon", reason = "Coming soon" }
	end
	if ch.type == "event" then
		local req = ch.requires and Chapters.get(ch.requires)
		if req and not (s.data.chapters[req.id] and s.data.chapters[req.id].status == "complete") then
			return { status = "locked", reason = `Finish "{req.title}" first` }
		end
		local ev = ch.event
		if ev and ev.enforceDates then
			local now = os.time()
			if now < dateToTime(ev.start) then
				return { status = "scheduled", reason = `Opens {ev.start}` }
			end
			if now > dateToTime(ev["end"]) + 86399 then
				return { status = "ended", reason = "This festival has ended" }
			end
		end
		return { status = if cs then "active" else "available" }
	end
	local list = mainChapters()
	local i = table.find(list, ch) or 1
	local prev = list[i - 1]
	if prev and not (s.data.chapters[prev.id] and s.data.chapters[prev.id].status == "complete") then
		return { status = "locked", reason = `Finish "{prev.title}" first` }
	end
	local w = Settings.weeklyExpeditions
	if w.enabled then
		local opens = dateToTime(w.startDate) + (i - 1) * w.intervalDays * 86400
		if os.time() < opens then
			return { status = "scheduled", reason = "Arrives " .. os.date("!%Y-%m-%d", opens) }
		end
	end
	return { status = if cs then "active" else "available" }
end

function Expeditions.canPlay(s, ch): boolean
	local st = Expeditions.status(s, ch).status
	return st == "active" or st == "available" or st == "complete"
end

return Expeditions
