-- The latest snapshot from the server (save data + derived values),
-- and a signal that fires whenever it changes.

local State = {
	snap = nil,
	changed = Instance.new("BindableEvent"),
}

function State.set(snap)
	State.snap = snap
	State.changed:Fire(snap)
end

-- Subscribe; returns a function that unsubscribes.
function State.watch(fn): () -> ()
	local c = State.changed.Event:Connect(fn)
	return function()
		c:Disconnect()
	end
end

function State.data()
	return State.snap and State.snap.data
end

-- Server clock in seconds (matches os.time() on the server).
function State.now(): number
	return workspace:GetServerTimeNow()
end

function State.count(id: string): number
	local d = State.data()
	if not d then
		return 0
	end
	if id == "coins" or id == "pearls" then
		return d.wallet[id] or 0
	end
	return d.inventory[id] or 0
end

return State
