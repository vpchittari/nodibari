-- Festival event: Nabanna — The New Rice Festival (two levels).
-- Content (objects, items...) is in Content.luau.

local Content = require(script.Content)

local Chapter = {
	id = "ev_nabanna",
	["type"] = "event",
	number = 0,
	title = "Nabanna — The New Rice Festival",
	region = "Sonargaon",
	blurb = "Celebrate the harvest of the new rice in a village near Sonargaon — and find Lakkhi, the runaway mother hen, and her five chicks.",
	mapPos = { x = 0.7, y = 0.5 },
	requires = "ch01",
	event = { start = "2026-11-19", ["end"] = "2026-12-02", enforceDates = false },
	collections = { "mughal_coins" },
	introDialogue = "intro",
	completeFlag = "ev_nabanna_complete",
	completeRewards = {
		coins = 300,
		pearls = 8,
		xp = 200,
		decor = { hen_coop = 1 },
	},
	completeDialogue = "finale",
	completeIcon = "kn_hen",
	levels = {
		{
			id = "fields",
			name = "Village Fields",
			brief = {
				seed = "nabanna-fields-1",
				startZone = "ghat",
				zones = {
					{
						id = "ghat",
						name = "Village Ghat",
						biome = "nb_village",
						size = { 9, 6 },
						budget = 0.4,
					},
					{
						id = "paddy",
						name = "Paddy Fields",
						biome = "nb_paddy",
						size = { 11, 7 },
						attach = "east",
						budget = 0.5,
						unlock = { mission = "n2" },
						gate = { closed = "kn_gate", open = nil, cost = 10, name = "Bamboo Gate", verb = "Open" },
					},
					{
						id = "orchard",
						name = "Mango Orchard",
						biome = "nb_orchard",
						size = { 11, 7 },
						attach = "south",
						from = "paddy",
						budget = 0.5,
						boundary = "water",
						unlock = { mission = "n4" },
						gate = {
							closed = "kn_bridge_broken",
							open = "kn_bridge",
							cost = 15,
							name = "Broken Sanko Bridge",
							verb = "Fix",
							overWater = true,
						},
					},
					{
						id = "courtyard",
						name = "Village Courtyard",
						biome = "nb_village",
						size = { 10, 7 },
						attach = "west",
						from = "orchard",
						budget = 0.4,
						unlock = { mission = "n5" },
						gate = { closed = "kn_fallen_tree", open = nil, cost = 25, name = "Fallen Tree", verb = "Clear" },
					},
				},
				place = {
					{ object = "nb_hari", zone = "ghat", id = "hari", at = "near_start" },
					{ object = "nb_feather", zone = "ghat", id = "feather", count = 4 },
					{ object = "nb_cow", zone = "ghat", id = "cow" },
					{ object = "nb_lantern_chest", zone = "ghat", id = "lanterns-a" },
					{ object = "nb_fence", zone = "paddy", id = "fence", count = 6, at = "wall" },
					{ object = "nb_sheaf", zone = "paddy", id = "sheaf", count = 4 },
					{ object = "nb_tool_box", zone = "paddy", id = "toolbox", count = 3 },
					{ object = "nb_lantern_chest", zone = "paddy", id = "lanterns-b" },
					{ object = "nb_jackal", zone = "orchard", id = "jackal", count = 4 },
					{ object = "nb_palm", zone = "orchard", id = "palm", count = 2, at = "edge" },
					{ object = "nb_sweetpotato", zone = "orchard", id = "alu", count = 4 },
					{ object = "nb_veg_crate", zone = "orchard", id = "crate", count = 3 },
					{ object = "nb_pumpkin_patch", zone = "orchard", id = "pumpkins", count = 3 },
					{ object = "nb_lantern_chest", zone = "orchard", id = "lanterns-c" },
					{ object = "nb_kitchen", zone = "courtyard", id = "kitchen", at = "wall" },
					{ object = "nb_table", zone = "courtyard", id = "table", at = "center" },
					{ object = "nb_muri_stall", zone = "courtyard", id = "muri", at = "wall" },
					{ object = "nb_barrel", zone = "courtyard", id = "barrel", count = 3 },
					{
						object = "nb_exit_maze",
						zone = "courtyard",
						id = "to-maze",
						at = "edge",
						props = {
							to = "maze",
							lock = { mission = "n6" },
						},
					},
					{ object = "nb_lantern_chest", zone = "courtyard", id = "lanterns-d" },
				},
			},
			clearRewards = {
				{
					pct = 20,
					title = "Village Fields",
					rewards = {
						coins = 60,
						items = { cha = 2 },
					},
				},
				{
					pct = 50,
					title = "Village Fields",
					rewards = {
						pearls = 2,
						items = { muri = 2 },
					},
				},
				{
					pct = 70,
					title = "Village Fields",
					rewards = {
						coins = 100,
						decor = { fanush = 1 },
					},
				},
				{
					pct = 100,
					title = "A harvest cart for home",
					rewards = {
						pearls = 3,
						decor = { harvest_cart = 1 },
					},
					icon = "kn_cart",
				},
			},
		},
		{
			id = "maze",
			name = "Sugarcane Maze",
			introDialogue = "maze_intro",
			brief = {
				seed = "nabanna-maze-1",
				startZone = "entry",
				zones = {
					{
						id = "entry",
						name = "Cane Gate",
						biome = "nb_cane_open",
						size = { 9, 7 },
						budget = 0.35,
					},
					{
						id = "inner",
						name = "Deep in the Cane",
						biome = "nb_cane_maze",
						size = { 13, 9 },
						attach = "east",
						budget = 0.4,
						unlock = { mission = "n8" },
						gate = { closed = "kn_gate", open = nil, cost = 15, name = "Harvest Gate", verb = "Open" },
					},
					{
						id = "hollow",
						name = "Hen's Hollow",
						biome = "nb_cane_open",
						size = { 9, 6 },
						attach = "south",
						from = "inner",
						budget = 0.3,
						unlock = { mission = "n9" },
						gate = { closed = "kn_gate", open = nil, cost = 5, name = "Little Gate", verb = "Open" },
					},
				},
				place = {
					{
						object = "nb_exit_fields",
						zone = "entry",
						id = "to-fields",
						at = "near_start",
						props = { to = "fields" },
					},
					{
						object = "nb_dropzone",
						zone = "entry",
						id = "gate_area",
						at = "near_exit",
						props = { hint = "Bring the pots of new rice here, by the gate" },
					},
					{ object = "nb_rice_pot", zone = "entry", id = "pot", count = 5 },
					{ object = "nb_lantern_chest", zone = "entry", id = "lanterns-e" },
					{ object = "nb_signpost", zone = "entry", id = "sign-a", count = 2 },
					{ object = "nb_pit", zone = "entry", id = "pit-a", count = 2 },
					{ object = "nb_rubbish", zone = "entry", id = "rubbish-a", count = 3 },
					{ object = "nb_old_box", zone = "entry", id = "box-a", count = 2 },
					{ object = "nb_banana_crate", zone = "entry", id = "bananas-a" },
					{ object = "nb_chick", zone = "inner", id = "chick-a", count = 3 },
					{ object = "nb_signpost", zone = "inner", id = "sign-b", count = 3 },
					{ object = "nb_pit", zone = "inner", id = "pit-b", count = 3 },
					{ object = "nb_monkey", zone = "inner", id = "monkey", count = 5 },
					{ object = "nb_pumpkin_plot", zone = "inner", id = "plot", count = 3 },
					{ object = "nb_fert_sack", zone = "inner", id = "fert", count = 3 },
					{ object = "nb_overgrown", zone = "inner", id = "overgrown" },
					{ object = "nb_rubbish", zone = "inner", id = "rubbish-b", count = 5 },
					{ object = "nb_old_box", zone = "inner", id = "box-b", count = 2 },
					{ object = "nb_bale", zone = "inner", id = "bale", count = 3 },
					{ object = "nb_banana_crate", zone = "inner", id = "bananas-b", count = 2 },
					{ object = "nb_cane_press", zone = "inner", id = "press" },
					{ object = "nb_lantern_chest", zone = "inner", id = "lanterns-f", count = 3 },
					{ object = "nb_hen", zone = "hollow", id = "hen", at = "center" },
					{ object = "nb_nest", zone = "hollow", id = "nest", at = "wall" },
					{
						object = "nb_dropzone",
						zone = "hollow",
						id = "nest_area",
						at = "center",
						props = { hint = "Bring the chicks here, to their mother" },
					},
					{ object = "nb_chick_count", zone = "hollow", id = "basket", at = "wall" },
					{ object = "nb_chick", zone = "hollow", id = "chick-b", count = 2 },
					{ object = "nb_signpost", zone = "hollow", id = "sign-c", count = 2 },
					{ object = "nb_pit", zone = "hollow", id = "pit-c", count = 2 },
					{ object = "nb_rubbish", zone = "hollow", id = "rubbish-c", count = 2 },
					{ object = "nb_old_box", zone = "hollow", id = "box-c" },
					{ object = "nb_lantern_chest", zone = "hollow", id = "lanterns-g" },
				},
			},
			clearRewards = {
				{
					pct = 20,
					title = "Sugarcane Maze",
					rewards = {
						coins = 60,
						items = { cane_juice = 2 },
					},
				},
				{
					pct = 50,
					title = "Sugarcane Maze",
					rewards = {
						pearls = 2,
						items = { harvest_lantern = 4 },
					},
				},
				{
					pct = 70,
					title = "Sugarcane Maze",
					rewards = {
						coins = 100,
						items = { mishti_doi = 1 },
					},
				},
				{
					pct = 100,
					title = "Lanterns for the garden",
					rewards = {
						pearls = 5,
						decor = { lantern = 2 },
					},
					icon = "deco_lantern",
				},
			},
		},
	},
	missions = {
		{
			id = "n1",
			title = "Festival Morning",
			desc = "Find Hari Kaka at the village ghat.",
			objectives = {
				{ ["type"] = "talk", npc = "hari", text = "Talk to Hari Kaka" },
			},
			rewards = { coins = 30, xp = 20 },
		},
		{
			id = "n2",
			title = "First Clues",
			desc = "Hens leave feathers wherever they go.",
			objectives = {
				{ ["type"] = "collect", item = "hen_feather", count = 4, text = "Find and examine 4 hen feathers" },
			},
			rewards = { coins = 40, xp = 30 },
			endDialogue = "n2_end",
		},
		{
			id = "n3",
			title = "Key Evidence",
			desc = "The trail leads to the paddy fields.",
			objectives = {
				{ ["type"] = "door", zone = "paddy", text = "Open the bamboo gate (10⚡)" },
			},
			rewards = { coins = 30, xp = 20 },
			endDialogue = "n3_end",
		},
		{
			id = "n4",
			title = "A Helping Hand",
			desc = "Mend the fences and gather the first rice.",
			objectives = {
				{
					["type"] = "repair",
					object = "nb_fence",
					count = 6,
					text = "Fix 6 fences (find Building Tools in tool boxes)",
				},
				{ ["type"] = "collect", item = "new_paddy", count = 5, text = "Gather 5 new paddy from rice sheaves" },
				{ ["type"] = "give", npc = "hari", item = "new_paddy", text = "Give the new paddy to Hari Kaka" },
			},
			rewards = {
				coins = 60,
				xp = 50,
				items = { harvest_lantern = 3 },
			},
		},
		{
			id = "n5",
			title = "Rough Road",
			desc = "Something white was seen past the stream.",
			objectives = {
				{ ["type"] = "door", zone = "orchard", text = "Fix and cross the sanko bridge (15⚡)" },
				{ ["type"] = "clear", object = "nb_jackal", count = 4, text = "Chase away 4 jackals" },
			},
			rewards = { coins = 60, xp = 50 },
			endDialogue = "n5_end",
		},
		{
			id = "n6",
			title = "Fragrant Dishes",
			desc = "Set the Nabanna table in three steps.",
			objectives = {
				{ ["type"] = "door", zone = "courtyard", text = "Clear the fallen tree (25⚡)" },
				{ ["type"] = "repair", object = "nb_kitchen", text = "Repair the village kitchen (15⚡)" },
				{ ["type"] = "project", object = "nb_table", text = "Set the table: payesh, 2 pitha, 3 roasted mishti alu" },
			},
			rewards = { coins = 100, xp = 80, pearls = 1 },
			endDialogue = "n6_end",
		},
		{
			id = "n7",
			title = "Into the Cane",
			desc = "Cheeping was heard in the sugarcane maze.",
			objectives = {
				{ ["type"] = "repair", object = "nb_exit_maze", text = "Fix the bridge to the maze (15⚡)" },
				{ ["type"] = "flag", flag = "entered_ev_nabanna_maze", text = "Go to the Sugarcane Maze" },
			},
			rewards = { coins = 50, xp = 40 },
		},
		{
			id = "n8",
			title = "The Next Barrier",
			desc = "The harvest gate opens for pots of new rice.",
			objectives = {
				{
					["type"] = "move",
					object = "nb_rice_pot",
					target = "gate_area",
					count = 5,
					text = "Carry 5 pots of new rice to the gate",
				},
			},
			rewards = { coins = 50, xp = 40 },
			endDialogue = "n8_end",
		},
		{
			id = "n9",
			title = "Through the Gate",
			desc = "Open the harvest gate.",
			objectives = {
				{ ["type"] = "door", zone = "inner", text = "Open the harvest gate (15⚡)" },
			},
			rewards = { coins = 40, xp = 30 },
		},
		{
			id = "n10",
			title = "Searching Every Corner",
			desc = "Somewhere in the maze, a hen is clucking.",
			objectives = {
				{ ["type"] = "door", zone = "hollow", text = "Find the way into the hen's hollow" },
				{ ["type"] = "talk", npc = "hen", text = "Find Lakkhi the mother hen" },
			},
			rewards = { coins = 60, xp = 50 },
		},
		{
			id = "n11",
			title = "Family Reunited",
			desc = "Bring every chick back to its mother.",
			objectives = {
				{
					["type"] = "move",
					object = "nb_chick",
					target = "nest_area",
					count = 5,
					text = "Carry 5 chicks to their mother",
				},
				{ ["type"] = "repair", object = "nb_chick_count", text = "Count the chicks (15⚡)" },
			},
			rewards = { coins = 80, xp = 60, pearls = 1 },
			endDialogue = "n11_end",
		},
		{
			id = "n12",
			title = "A Cosy Home",
			desc = "Lakkhi needs a proper nest.",
			objectives = {
				{ ["type"] = "project", object = "nb_nest", text = "Build the nest with 8 straw bundles" },
			},
			rewards = { coins = 80, xp = 60 },
		},
	},
	goals = {
		{
			id = "g1",
			title = "Bountiful Harvest",
			desc = "Fill the three harvest barrels in the courtyard (3 produce each). Produce comes from vegetable crates and pumpkin patches.",
			objectives = {
				{ ["type"] = "project", object = "nb_barrel", count = 3, text = "Fill 3 harvest barrels" },
			},
			rewards = { pearls = 3, xp = 60 },
		},
		{
			id = "g2",
			title = "Orienteering",
			desc = "Set up the fallen signposts so no one gets lost in the maze.",
			objectives = {
				{ ["type"] = "repair", object = "nb_signpost", count = 7, text = "Set up 7 signposts (10⚡ each)" },
			},
			rewards = {
				coins = 150,
				xp = 100,
				items = { harvest_lantern = 5 },
			},
		},
	},
	tasks = {
		{
			id = "t1",
			title = "Pumpkin Problem",
			objectives = {
				{ ["type"] = "clear", object = "nb_overgrown", text = "Cut down the overgrown pumpkin" },
			},
			rewards = { coins = 40, xp = 30 },
		},
		{
			id = "t2",
			title = "Giant Pumpkins",
			objectives = {
				{
					["type"] = "project",
					object = "nb_pumpkin_plot",
					count = 3,
					text = "Grow 3 giant pumpkins (3 fertilizer each)",
				},
			},
			rewards = { pearls = 2, xp = 50 },
		},
		{
			id = "t3",
			title = "Mind the Pits",
			objectives = {
				{ ["type"] = "repair", object = "nb_pit", count = 7, text = "Fill 7 pits in the maze (15⚡ each)" },
			},
			rewards = { coins = 100, xp = 60 },
		},
		{
			id = "t4",
			title = "Curious Boxes",
			objectives = {
				{ ["type"] = "clear", object = "nb_old_box", count = 5, text = "Examine 5 old boxes" },
			},
			rewards = {
				coins = 50,
				items = { harvest_lantern = 3 },
			},
		},
		{
			id = "t5",
			title = "Tidy Maze",
			objectives = {
				{ ["type"] = "clear", object = "nb_rubbish", count = 10, text = "Clear 10 rubbish heaps" },
			},
			rewards = { coins = 120, xp = 80 },
		},
		{
			id = "t6",
			title = "Cheeky Monkeys",
			objectives = {
				{ ["type"] = "clear", object = "nb_monkey", count = 5, text = "Give 5 monkeys a banana to shoo them" },
			},
			rewards = { coins = 60, pearls = 1 },
		},
	},
	npcs = {
		hari = {
			{
				when = { missionActive = "n1" },
				dialogue = "hari_hello",
			},
			{
				when = { missionActive = "n4", notFlag = "nb_paddy_given" },
				needs = { new_paddy = 5 },
				needsWho = "hari",
				needsText = "Could you gather 5 bundles of new paddy from the sheaves? Nabanna begins with the first rice.",
				dialogue = "hari_paddy",
				consume = { new_paddy = 5 },
				give = { milk = 1, gur = 2 },
				flag = "nb_paddy_given",
			},
			{ dialogue = "hari_idle" },
		},
		hen = {
			{
				when = { missionActive = "n10" },
				dialogue = "hen_found",
			},
			{ dialogue = "hen_idle" },
		},
	},
	dialogues = {
		intro = {
			{
				who = "narrator",
				text = "A village near Sonargaon, on the morning of Nabanna — the festival of the new rice.",
			},
			{
				who = "nila",
				text = "The whole village smells of fresh paddy and woodsmoke. Hari Kaka invited me to the feast!",
			},
			{ who = "nila", text = "But why is everyone running about? Let me find Hari Kaka by the ghat." },
		},
		hari_hello = {
			lines = {
				{
					who = "hari",
					text = "Nila-ma! Thank goodness you came. Our prize mother hen — Lakkhi — vanished before dawn!",
				},
				{
					who = "hari",
					text = "Her five chicks have scattered, and there is a feast to prepare. Nabanna without Lakkhi? Unthinkable.",
				},
				{ who = "nila", text = "Don't worry, Kaka. I'll look for clues. Hens leave feathers wherever they go." },
				{
					who = "hari",
					text = "Take these lanterns too. Hang them on your festival stage at home — Nabanna should glow!",
				},
			},
			rewards = {
				items = { harvest_lantern = 4 },
			},
		},
		hari_idle = {
			{ who = "hari", text = "The new rice is the sweetest of the year, Nila-ma." },
		},
		n2_end = {
			{
				who = "nila",
				text = "Four feathers — and they lead towards the paddy fields. The gate is shut, but I can open it.",
			},
		},
		n3_end = {
			{
				who = "nila",
				text = "The fences are broken! Lakkhi must have slipped through. And look — the paddy is ready to cut.",
			},
		},
		hari_paddy_need = {
			{
				who = "hari",
				text = "Could you gather 5 bundles of new paddy from the sheaves? Nabanna begins with the first rice.",
			},
		},
		hari_paddy = {
			lines = {
				{ who = "hari", text = "Five bundles of new paddy! The first offering of Nabanna. Bless you, ma." },
				{ who = "hari", text = "Here — milk and gur from my kitchen. You will need them for payesh and pitha." },
				{ who = "hari", text = "A farmer saw something white past the stream. But the old sanko bridge is broken." },
			},
		},
		n5_end = {
			{ who = "nila", text = "The jackals are gone. No wonder Lakkhi ran — but she is not in the orchard." },
			{ who = "nila", text = "A fallen tree blocks the courtyard, where the feast table stands. First, the feast!" },
		},
		n6_end = {
			{ who = "nila", text = "Payesh, pitha and roasted mishti alu — the Nabanna table is set!" },
			{ who = "hari", text = "Wonderful! And the children say they heard cheeping deep in the sugarcane maze..." },
		},
		maze_intro = {
			{ who = "narrator", text = "The sugarcane maze. Tall cane rustles on every side." },
			{
				who = "nila",
				text = "The harvest gate is closed. Custom says it opens when pots of new rice are set before it.",
			},
		},
		n8_end = {
			{ who = "nila", text = "Five pots of new rice before the gate. Now to open it." },
		},
		hen_found = {
			{ who = "hen", text = "Bok... bok bok?" },
			{ who = "nila", text = "Lakkhi! There you are. You've been looking for your chicks too, haven't you?" },
			{ who = "nila", text = "Let's bring them all home. I'll carry them here one by one." },
		},
		hen_idle = {
			{ who = "hen", text = "Bok bok! (She looks very pleased.)" },
		},
		n11_end = {
			{ who = "nila", text = "One, two, three, four, five — every chick is safe. Now they need a proper nest." },
		},
		finale = {
			{
				who = "hari",
				text = "Lakkhi and all five chicks, home for Nabanna! The whole village is celebrating you, Nila-ma.",
			},
			{ who = "nila", text = "And the feast smells wonderful. Thank you for having me, Kaka." },
			{ who = "hari", text = "Take this basket for your own garden at Nodi Bari. A little of our Nabanna, for you." },
			{ who = "narrator", text = "Festival complete! A Hen's Basket has been added to your decorations." },
		},
	},
}

for k, v in Content do
	Chapter[k] = v
end

return Chapter
