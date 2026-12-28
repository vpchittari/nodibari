-- Small helpers for 2D grids stored as rows: grid[y + 1][x + 1].
-- Map coordinates are 0-based (x right, y down), like the briefs.

local Grid = {}

function Grid.new(w: number, h: number, value: any)
	local g = table.create(h)
	for y = 1, h do
		g[y] = table.create(w, value)
	end
	return g
end

function Grid.get(g, x: number, y: number): any
	local row = g[y + 1]
	return row and row[x + 1]
end

function Grid.set(g, x: number, y: number, v: any)
	local row = g[y + 1]
	if row and x >= 0 and x < #row then
		row[x + 1] = v
	end
end

function Grid.key(x: number, y: number): string
	return x .. "," .. y
end

return Grid
