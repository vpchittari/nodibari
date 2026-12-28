-- Who can speak in dialogue. NPCs in the world are Roblox
-- characters; `look` sets their colours. `nila` is the player's
-- own Roblox avatar.

local Characters = {
	nila = { name = "Nila", side = "left", player = true },
	karim = { name = "Karim Chacha", side = "right", look = { skin = "#a7754d", shirt = "#f2efe6", pants = "#3f6f7a", hair = "#e8e6e0", beard = true } },
	pishima = { name = "Pishima", side = "right", look = { skin = "#b98258", shirt = "#f4ead8", pants = "#b3261e", hair = "#2a1d16" } },
	hari = { name = "Hari Kaka", side = "right", look = { skin = "#9c6a43", shirt = "#d9c27a", pants = "#6b4f2a", hair = "#3a2a1c", hat = true } },
	hen = { name = "Mother Hen", side = "right" },
	narrator = { name = "", side = "none" },
}

return Characters
