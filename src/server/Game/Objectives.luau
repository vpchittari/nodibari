-- Kinds of mission objectives: which event each listens to and
-- whether an event counts. Add a new kind by adding an entry.
--
--   { type = "clear",   tag = "dust", count = 6, zone = "verandah" }
--   { type = "collect", item = "chronicle_page", count = 3 }
--   { type = "talk",    npc = "karim" }      { type = "give", npc = "hari", item = "new_paddy" }
--   { type = "puzzle",  puzzle = "loom_sort" }   { type = "read", book = "chronicle" }
--   { type = "restore", building = "kitchen" }   { type = "cook", item = "cha" }
--   { type = "repair",  object = "nb_fence", count = 6 }   { type = "harvest", tag = "sheaf" }
--   { type = "project", object = "nb_table" }   { type = "move", object = "nb_chick", target = "nest_area" }
--   { type = "door",    zone = "hall" }   { type = "chest" }   { type = "flag", flag = "x" }
--   { type = "craft",   item = "payesh" }   { type = "eat" }   { type = "decorate" }

local function has(list, v)
	return list ~= nil and table.find(list, v) ~= nil
end

local function objMatch(o, e)
	return (not o.object or e.type == o.object) and (not o.tag or has(e.tags, o.tag)) and (not o.zone or e.zone == o.zone)
end

local Objectives = {
	clear = { event = "object:cleared", matches = objMatch },
	collect = {
		event = "item:gained",
		matches = function(o, e)
			return e.item == o.item
		end,
		amount = function(_, e)
			return e.qty
		end,
	},
	talk = { event = "npc:talked", matches = function(o, e) return e.npc == o.npc end },
	give = { event = "npc:gave", matches = function(o, e) return e.npc == o.npc and (not o.item or (e.items and e.items[o.item] ~= nil)) end },
	puzzle = { event = "puzzle:solved", matches = function(o, e) return e.puzzle == o.puzzle end },
	read = { event = "book:read", matches = function(o, e) return e.book == o.book end },
	restore = { event = "building:restored", matches = function(o, e) return not o.building or e.building == o.building end },
	upgrade = { event = "building:upgraded", matches = function(o, e) return not o.building or e.building == o.building end },
	cook = { event = "food:cooked", matches = function(o, e) return not o.item or e.item == o.item end },
	eat = { event = "food:eaten", matches = function(o, e) return not o.item or e.item == o.item end },
	decorate = { event = "decor:placed", matches = function(o, e) return not o.decor or e.type == o.decor end },
	door = { event = "door:opened", matches = function(o, e) return not o.zone or e.zone == o.zone end },
	chest = { event = "chest:opened", matches = function(o, e) return not o.object or e.type == o.object end },
	flag = { event = "flag:set", matches = function(o, e) return e.flag == o.flag end },
	repair = { event = "object:repaired", matches = objMatch },
	harvest = { event = "object:harvested", matches = objMatch },
	project = { event = "project:done", matches = objMatch },
	move = { event = "object:moved", matches = function(o, e) return objMatch(o, e) and (not o.target or e.target == o.target) end },
	craft = { event = "item:crafted", matches = function(o, e) return not o.item or e.item == o.item end },
}

function Objectives.text(o): string
	if o.text then
		return o.text
	end
	return `{o.type} {o.tag or o.object or o.item or o.npc or ""}`
end

return Objectives
