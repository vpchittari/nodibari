-- Floor types. `color` (hex) + Roblox `material` draw the floor;
-- `walk` says whether you can walk on it. `wall` floors become
-- low walls (so the camera can see into rooms).
-- To add a floor: add an entry and use its id in a biome or map.

local Tiles = {
	grass = { color = "#6fa64a", material = "Grass", walk = true, outdoor = true, jitter = 0.06 },
	dirt = { color = "#9a7448", material = "Ground", walk = true, outdoor = true, jitter = 0.05 },
	brick = { color = "#b0523a", material = "Brick", walk = true, outdoor = true, jitter = 0.04 },
	sand = { color = "#d9c08a", material = "Sand", walk = true, outdoor = true, jitter = 0.04 },
	ghat = { color = "#b9a88a", material = "Slate", walk = true, outdoor = true, jitter = 0.03 },
	water = { color = "#4f7f78", material = "Water", walk = false, outdoor = true, water = true },
	redfloor = { color = "#9c3324", material = "SmoothPlastic", walk = true, jitter = 0.03 },
	wood = { color = "#6b4426", material = "WoodPlanks", walk = true, jitter = 0.04 },
	tiled = { color = "#d8c7a4", material = "Marble", walk = true, jitter = 0.03 },
	wall = { color = "#e6d2a6", material = "Plaster", walk = false, wall = true, height = 3 },
	void = { walk = false },
}

return Tiles
