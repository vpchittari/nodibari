-- Chapter 1 — The House on the Buriganga (tutorial). Data only.

local Chapter = {
	id = "ch01",
	number = 1,
	title = "The House on the Buriganga",
	region = "Dhaka",
	blurb = "Open up the old family house, find the scattered pages of the Basak Chronicle and bind them together again.",
	mapPos = { x = 0.62, y = 0.42 },
	collections = { "mughal_coins", "muslin_swatches" },
	introDialogue = "intro",
	completeFlag = "ch01_complete",
	completeRewards = { coins = 150, pearls = 5, xp = 100 },
	completeDialogue = "finale",
	brief = {
		seed = "buriganga-1896",
		startZone = "verandah",
		zones = {
			{
				id = "verandah",
				name = "Front Verandah",
				biome = "verandah",
				size = { 9, 6 },
				budget = 0.5,
			},
			{
				id = "hall",
				name = "Baithak Khana",
				biome = "hall",
				size = { 10, 8 },
				attach = "east",
				unlock = { mission = "m1" },
			},
			{
				id = "courtyard",
				name = "Inner Courtyard",
				biome = "courtyard",
				size = { 11, 8 },
				attach = "south",
				unlock = { mission = "m2" },
			},
			{
				id = "loomroom",
				name = "Weaving Room",
				biome = "workshop",
				size = { 9, 7 },
				attach = "west",
				unlock = { mission = "m3" },
			},
			{
				id = "study",
				name = "Dadu's Study",
				biome = "study",
				size = { 8, 6 },
				attach = "south",
				unlock = { mission = "m4", item = "study_key" },
				budget = 0.7,
			},
		},
		place = {
			{ object = "npc_karim", zone = "verandah", id = "karim", at = "near_start" },
			{
				object = "page",
				zone = "verandah",
				id = "page-1",
				at = { x = 6, y = 2 },
			},
			{ object = "npc_pishima", zone = "courtyard", id = "pishima", at = "center" },
			{ object = "loom", zone = "loomroom", id = "loom", at = "wall" },
			{ object = "desk", zone = "study", id = "desk", at = "wall" },
			{ object = "chest_ornate", zone = "study", id = "study-chest" },
		},
		hide = {
			{ item = "chronicle_page", zone = "hall", count = 3 },
			{ item = "chronicle_page", zone = "courtyard", count = 2 },
			{ item = "chronicle_page", zone = "loomroom", count = 2 },
			{ item = "study_key", zone = "loomroom", count = 1 },
			{ item = "silk_cord", zone = "study", count = 1 },
			{ item = "wooden_covers", zone = "study", count = 1 },
		},
		overrides = {},
	},
	missions = {
		{
			id = "m1",
			title = "Homecoming",
			desc = "Karim Chacha is waiting on the dusty verandah.",
			objectives = {
				{ ["type"] = "talk", npc = "karim", text = "Talk to Karim Chacha" },
				{ ["type"] = "clear", tag = "dust", zone = "verandah", count = 6, text = "Sweep away dust and cobwebs" },
				{ ["type"] = "collect", item = "chronicle_page", count = 1, text = "Pick up the torn page" },
			},
			rewards = {
				coins = 40,
				xp = 30,
				items = { bamboo = 2, clay = 2 },
			},
			endDialogue = "m1_end",
		},
		{
			id = "m2",
			title = "Pages in the Hall",
			desc = "The great hall is full of dust — and perhaps more pages.",
			objectives = {
				{ ["type"] = "door", zone = "hall", text = "Open the door to the hall" },
				{ ["type"] = "collect", item = "chronicle_page", count = 3, text = "Find 3 pages under the clutter" },
				{ ["type"] = "chest", text = "Open an old chest" },
			},
			rewards = {
				coins = 50,
				xp = 40,
				energy = 30,
				items = { rope = 2 },
			},
			endDialogue = "m2_end",
		},
		{
			id = "m3",
			title = "After the Rains",
			desc = "The monsoon has left the courtyard in a mess.",
			objectives = {
				{ ["type"] = "talk", npc = "pishima", text = "Find Pishima in the courtyard" },
				{ ["type"] = "clear", tag = "plant", zone = "courtyard", count = 8, text = "Clear 8 weeds, leaves or branches" },
				{ ["type"] = "collect", item = "chronicle_page", count = 2, text = "Find 2 rain-soaked pages" },
			},
			rewards = {
				coins = 60,
				xp = 50,
				items = { tea_leaves = 2, milk = 2 },
			},
			endDialogue = "m3_end",
		},
		{
			id = "m4",
			title = "The Weaver's Room",
			desc = "Dadu's loom has stood silent for years.",
			objectives = {
				{ ["type"] = "puzzle", puzzle = "loom_sort", text = "Tidy up the old loom" },
				{ ["type"] = "collect", item = "chronicle_page", count = 2, text = "Find the last 2 pages" },
				{ ["type"] = "collect", item = "study_key", count = 1, text = "Find Dadu's study key" },
			},
			rewards = {
				coins = 70,
				xp = 60,
				items = { wood = 3 },
			},
			endDialogue = "m4_end",
		},
		{
			id = "m5",
			title = "Binding the Chronicle",
			desc = "All eight pages are found. Now to bind them.",
			objectives = {
				{ ["type"] = "door", zone = "study", text = "Unlock Dadu's study" },
				{ ["type"] = "collect", item = "silk_cord", count = 1, text = "Find the silk cord" },
				{ ["type"] = "collect", item = "wooden_covers", count = 1, text = "Find the carved covers" },
				{ ["type"] = "puzzle", puzzle = "bind_chronicle", text = "Bind the chronicle at the desk" },
			},
			rewards = { coins = 80, xp = 80, pearls = 2 },
			endDialogue = "m5_end",
		},
		{
			id = "m6",
			title = "Echoes of Jahangirnagar",
			desc = "Read the story of the city — and of your family.",
			objectives = {
				{ ["type"] = "read", book = "chronicle", text = "Read the Basak Chronicle at the desk" },
			},
			rewards = {
				coins = 50,
				xp = 50,
				items = { mishti_doi = 1 },
			},
		},
	},
	stations = {
		loom = {
			{
				when = { missionActive = "m4", notFlag = "loom_tidy" },
				puzzle = "loom_sort",
				onSolve = { flag = "loom_tidy" },
			},
			{
				when = { flag = "loom_tidy" },
				say = { who = "nila", text = "Tidy at last. One day this loom will weave again." },
			},
			{
				say = { who = "nila", text = "Dadu's loom... covered in dust. I'll come back to it." },
			},
		},
		desk = {
			{
				when = { missionActive = "m5", notFlag = "chronicle_bound" },
				needs = { chronicle_page = 8, silk_cord = 1, wooden_covers = 1 },
				needsText = "I need all 8 pages, the silk cord and the carved covers first.",
				puzzle = "bind_chronicle",
				onSolve = {
					consume = { chronicle_page = 8, silk_cord = 1, wooden_covers = 1 },
					give = { chronicle = 1 },
					flag = "chronicle_bound",
					done = true,
				},
			},
			{
				when = { flag = "chronicle_bound" },
				read = "chronicle",
			},
			{
				say = { who = "nila", text = "Dadu's writing desk. His ink has dried in the pot." },
			},
		},
	},
	npcs = {
		karim = {
			{
				when = { missionActive = "m1" },
				dialogue = "karim_m1",
			},
			{
				when = { missionDone = "m6" },
				dialogue = "karim_done",
			},
			{ dialogue = "karim_idle" },
		},
		pishima = {
			{
				when = { missionActive = "m3", notFlag = "pishima_cha" },
				dialogue = "pishima_m3",
			},
			{ dialogue = "pishima_idle" },
		},
	},
	puzzles = {
		loom_sort = {
			["type"] = "sort",
			title = "Tidy the Loom",
			intro = "Drag each thing to where it belongs.",
			bins = {
				{ id = "spools", label = "Spool basket", icon = "item_bin_basket" },
				{ id = "shuttles", label = "Shuttle box", icon = "item_bin_box" },
				{ id = "cloth", label = "Cloth rack", icon = "item_bin_shelf" },
			},
			items = {
				{ icon = "item_spool", bin = "spools" },
				{ icon = "item_spool", bin = "spools" },
				{ icon = "item_spool", bin = "spools" },
				{ icon = "item_shuttle", bin = "shuttles" },
				{ icon = "item_shuttle", bin = "shuttles" },
				{ icon = "item_shuttle", bin = "shuttles" },
				{ icon = "item_cloth_fold", bin = "cloth" },
				{ icon = "item_cloth_fold", bin = "cloth" },
				{ icon = "item_cloth_fold", bin = "cloth" },
			},
		},
		bind_chronicle = {
			["type"] = "sequence",
			title = "Bind the Chronicle",
			intro = "Put the pages in order — look for the Bengali numbers ১ to ৮ — then thread the silk cord.",
			pieces = {
				{ label = "১", hint = "1" },
				{ label = "২", hint = "2" },
				{ label = "৩", hint = "3" },
				{ label = "৪", hint = "4" },
				{ label = "৫", hint = "5" },
				{ label = "৬", hint = "6" },
				{ label = "৭", hint = "7" },
				{ label = "৮", hint = "8" },
			},
			pieceIcon = "item_page",
			finalDrag = { icon = "item_silk_cord", label = "Drag the silk cord onto the pages to bind them" },
			resultIcon = "item_chronicle",
		},
	},
	dialogues = {
		intro = {
			{ who = "narrator", text = "The great house of the Basaks. Its shutters have been closed for three monsoons." },
			{ who = "nila", text = "It smells of rain and old paper... just like Dadu." },
			{ who = "nila", text = "Karim Chacha must be on the verandah. Let me find him." },
		},
		karim_m1 = {
			{
				who = "karim",
				text = "Nila-ma! Come, come. Mind your step — the verandah has not been swept since your Dadu left us.",
			},
			{
				who = "karim",
				text = "Before he passed, he made me promise: \"Give Nila the chronicle.\" The book of our family, written by every Basak who sat at the loom.",
			},
			{ who = "nila", text = "Then where is it, Chacha?" },
			{
				who = "karim",
				text = "The roof leaked in the great storm. The pages were scattered all over the house. One blew out here, by the pillars.",
			},
			{
				who = "karim",
				text = "Tap the dust and cobwebs to sweep them away. It takes energy — watch the bar at the top. Rest, or eat something, and it comes back.",
			},
		},
		karim_idle = {
			{ who = "karim", text = "This old house has good bones, Nila-ma. Just a little dust on them." },
		},
		karim_done = {
			{ who = "karim", text = "My boat is tied at the ghat whenever you are ready for Calcutta." },
		},
		m1_end = {
			{ who = "nila", text = "A page! \"The Chronicle of the Basak Weavers\" — in Dadu's own hand." },
			{
				who = "karim",
				text = "Seven more, if I counted right. I have unbolted the door to the Baithak Khana, the great hall.",
			},
			{ who = "narrator", text = "Tip: you can tap several things in a row — Nila will work through them in order." },
		},
		m2_end = {
			{ who = "nila", text = "Four pages now... and Dadu's old chest still had a few coins in it." },
			{ who = "nila", text = "The courtyard door is open. The wind must have carried some pages outside." },
		},
		pishima_m3 = {
			lines = {
				{ who = "pishima", text = "Nila! Esho, ma — come here! Look at you, all dust and no food." },
				{
					who = "pishima",
					text = "I brought you cha from the market. Drink it when you feel tired — open your bag and tap it.",
				},
				{
					who = "pishima",
					text = "Once the Rannaghor is rebuilt at home, I will cook for you every day. Shingara, jilapi, mishti doi...",
				},
				{ who = "nila", text = "Thank you, Pishima. I think I saw something white under those wet leaves." },
			},
			rewards = {
				items = { cha = 2 },
			},
			flag = "pishima_cha",
		},
		pishima_idle = {
			{ who = "pishima", text = "Don't work on an empty stomach, ma. The kitchen at home can make you something." },
		},
		m3_end = {
			{
				who = "nila",
				text = "Six pages. The last ones must be in the weaving room — the tant ghor, where Dadu worked.",
			},
		},
		m4_end = {
			{
				who = "nila",
				text = "Spools in the basket, shuttles in the box... and here, in the folds of cloth: Dadu's study key!",
			},
			{ who = "nila", text = "All eight pages. Now I need something to bind them with." },
		},
		m5_end = {
			{ who = "nila", text = "The chronicle is whole again. The cord, the covers, the pages — just as Dadu kept it." },
		},
		finale = {
			{ who = "nila", text = "Seven threads... hidden across the land. And the first one is in Calcutta." },
			{
				who = "karim",
				text = "Your Dadu always said the river remembers everything. The house is yours again, Nila-ma.",
			},
			{ who = "karim", text = "When you are ready, my boat is at the ghat. Calcutta is only a steamer ride away." },
			{ who = "narrator", text = "Chapter 1 complete! Nodi Bari, the main house, has been restored. (+50 max energy)" },
		},
	},
	books = {
		chronicle = {
			title = "The Basak Chronicle",
			pages = {
				{
					heading = "The City of Jahangirnagar",
					text = "In the year 1610, the Mughal governor Islam Khan made Dhaka the capital of Bengal, and named it Jahangirnagar after the emperor Jahangir. Boats crowded the Buriganga — \"the old Ganges\" — carrying rice, salt, spices and cloth to the whole world.",
				},
				{
					heading = "Woven Air",
					text = "Our forefathers were weavers of muslin. The cotton was phuti karpas, grown on the banks of the Meghna and spun so fine the thread could hardly be seen. Travellers called our cloth \"woven air\". It was said a whole length of it could be drawn through a finger ring.",
				},
				{
					heading = "The Names of the Cloth",
					text = "Every cloth had a name. Abrawan — running water. Shabnam — evening dew, for laid on wet grass it vanished like dew. Malmal Khas, woven only for the emperor's court. And jamdani, with flowers woven right into the cloth.",
				},
				{
					heading = "Forts and Caravanserais",
					text = "Prince Shah Shuja raised the Bara Katra, a great caravanserai by the river, in the 1640s. Prince Muhammad Azam began Lalbagh Fort in 1678, and the governor Shaista Khan carried on the work — but it was left unfinished after his daughter, Pari Bibi, died.",
				},
				{
					heading = "Merchants from Afar",
					text = "Armenian, Portuguese, Dutch, French and English traders all came to Dhaka for its cloth. The Armenians built their church in Armanitola in 1781. In Shankhari Bazaar the conch-shell carvers worked from dawn to dusk.",
				},
				{
					heading = "The Silent Looms",
					text = "In the early 1700s the capital moved away to Murshidabad. Later came cheap machine-made cloth from the mills of Lancashire. One by one, the looms of Dhaka fell silent, and the secret of the finest muslin began to fade.",
				},
				{
					heading = "A Note from Dadu",
					text = "Nila — our ancestors feared the secret of abrawan would be lost forever. So they divided it into seven threads of knowledge, and gave each to a trusted friend in a distant place: from the river ghats of Calcutta to the mountains of the north.",
				},
				{
					heading = "The First Thread",
					text = "The first thread is kept by Bimala Debi, in a house by the Kumartuli ghat in Calcutta. Show her this chronicle and she will know you. Find all seven threads, and the looms of Nodi Bari will sing again. — your Dadu",
				},
			},
		},
	},
}

return Chapter
