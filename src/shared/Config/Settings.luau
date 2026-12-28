-- Feature switches and technical settings.

local Settings = {
	gameTitle = "Nodi Bari",
	dataStoreName = "NodiBari_v1",

	-- Weekly expeditions: OFF for now. When on, main chapter N opens
	-- on startDate + (N-1) * intervalDays.
	weeklyExpeditions = { enabled = false, startDate = "2026-12-07", intervalDays = 7 },

	-- World
	cell = 4, -- studs per map cell
	walkSeconds = 0.18, -- time to walk one cell

	-- Fake-2D camera: a narrow field of view from far away looks almost flat.
	camera = {
		fieldOfView = 12,
		pitch = 52, -- degrees looking down
		distance = 260, -- studs from the focus point at zoom 1
		minZoom = 0.5,
		maxZoom = 1.8,
	},

	debug = false, -- extra buttons in Settings (also on automatically in Studio)
}

return Settings
