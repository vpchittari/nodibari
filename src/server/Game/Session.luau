-- One player's game session: their saved data plus a small event bus.
--
-- Systems talk through events instead of requiring each other:
--   s:on("object:cleared", function(e) ... end)
--   s:fire("object:cleared", { type = "dust", tags = {...} })
-- Events used: object:cleared, object:repaired, object:harvested,
-- object:moved, project:done, item:gained, item:spent, item:crafted,
-- npc:talked, npc:gave, puzzle:solved, book:read, door:opened,
-- chest:opened, building:restored, building:upgraded, food:cooked,
-- food:eaten, decor:placed, flag:set, mission:started,
-- mission:completed, track:completed, level:up, chapter:completed
--
-- s:emit(kind, ...) sends a message to the player's client (UI).

local Session = {}
Session.__index = Session

function Session.new(player, data, send: (string, ...any) -> ())
	local self = setmetatable({}, Session)
	self.player = player
	self.data = data
	self.send = send
	self.listeners = {}
	self.dirty = true
	return self
end

function Session:on(name: string, fn)
	self.listeners[name] = self.listeners[name] or {}
	table.insert(self.listeners[name], fn)
	return function()
		local list = self.listeners[name]
		local i = list and table.find(list, fn)
		if i then
			table.remove(list, i)
		end
	end
end

function Session:fire(name: string, payload: any)
	for _, key in { name, "*" } do
		local list = self.listeners[key]
		if list then
			for _, fn in table.clone(list) do
				local ok, err = pcall(fn, payload, name)
				if not ok then
					warn(`[event {name}] {err}`)
				end
			end
		end
	end
end

-- Send something to this player's client.
function Session:emit(kind: string, ...)
	self.send(kind, ...)
end

-- Data changed: the client gets a fresh copy soon, and it is saved.
function Session:changed()
	self.dirty = true
end

-- Convenience: show a short message on the player's screen.
function Session:toast(text: string, icon: string?)
	self:emit("toast", text, icon)
end

return Session
