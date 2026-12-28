-- Every inventory item. `icon` is an emoji shown in the UI;
-- set `image = "rbxassetid://..."` to use your own picture instead.
-- category: material | ingredient | food | special | collectible

local Items = {
	bamboo = { name = "Bamboo", category = "material", icon = "🎋", sell = 3, desc = "Strong, light poles from the grove." },
	wood = { name = "Wood", category = "material", icon = "🪵", sell = 4, desc = "Sturdy planks of sal wood." },
	rope = { name = "Jute Rope", category = "material", icon = "🪢", sell = 3, desc = "Golden Bengal jute, twisted tight." },
	clay = {
		name = "River Clay",
		category = "material",
		icon = "🟤",
		sell = 2,
		desc = "Soft clay from the Buriganga banks.",
	},
	cloth = { name = "Cotton Cloth", category = "material", icon = "🧵", sell = 5, desc = "Plain handloom cotton." },
	brick = { name = "Bricks", category = "material", icon = "🧱", sell = 4, desc = "Fired red bricks." },
	milk = { name = "Milk", category = "ingredient", icon = "🥛", sell = 2, desc = "Fresh from the cowshed." },
	tea_leaves = { name = "Tea Leaves", category = "ingredient", icon = "🍃", sell = 2, desc = "Fragrant leaves for cha." },
	rice = { name = "Rice", category = "ingredient", icon = "🍚", sell = 2, desc = "Fine Bengal rice." },
	flour = { name = "Flour", category = "ingredient", icon = "🌾", sell = 2, desc = "Wheat flour for pastries." },
	gur = { name = "Gur", category = "ingredient", icon = "🟫", sell = 3, desc = "Date-palm jaggery, sweet and smoky." },
	cha = { name = "Cha", category = "food", icon = "☕", energy = 25, sell = 4, desc = "Milky tea in a clay cup." },
	muri = { name = "Muri", category = "food", icon = "🍿", energy = 40, sell = 6, desc = "Crunchy puffed rice." },
	shingara = { name = "Shingara", category = "food", icon = "🥟", energy = 60, sell = 9, desc = "Golden fried pastries." },
	jilapi = { name = "Jilapi", category = "food", icon = "🍥", energy = 90, sell = 13, desc = "Syrupy spirals of joy." },
	mishti_doi = {
		name = "Mishti Doi",
		category = "food",
		icon = "🍮",
		energy = 120,
		sell = 18,
		desc = "Sweet yogurt set in a clay pot.",
	},
	chronicle_page = { name = "Chronicle Page", category = "special", icon = "📜", desc = "A page of the Basak family chronicle." },
	chronicle = {
		name = "The Basak Chronicle",
		category = "special",
		icon = "📖",
		desc = "Your family history, bound once more.",
	},
	silk_cord = { name = "Silk Cord", category = "special", icon = "🧶", desc = "Red silk cord for binding a manuscript." },
	wooden_covers = { name = "Carved Covers", category = "special", icon = "📒", desc = "Wooden covers for a manuscript." },
	study_key = { name = "Dadu's Study Key", category = "special", icon = "🗝️", desc = "Opens grandfather's study." },
	brass_key = { name = "Brass Key", category = "special", icon = "🔑", desc = "Opens brass-bound chests." },
	coin_dam = { name = "Copper Dam", category = "collectible", icon = "🟠" },
	coin_rupee = { name = "Silver Rupee", category = "collectible", icon = "⚪" },
	coin_mohur = { name = "Gold Mohur", category = "collectible", icon = "🟡" },
	coin_zodiac = { name = "Zodiac Coin", category = "collectible", icon = "🌞" },
	coin_tanka = { name = "Sultanate Tanka", category = "collectible", icon = "🔶" },
	muslin_abrawan = { name = "Abrawan — \"Running Water\"", category = "collectible", icon = "💧" },
	muslin_shabnam = { name = "Shabnam — \"Evening Dew\"", category = "collectible", icon = "🌫️" },
	muslin_malmal = { name = "Malmal Khas", category = "collectible", icon = "🤍" },
	muslin_jamdani = { name = "Jamdani", category = "collectible", icon = "🌸" },
	muslin_tanzeb = { name = "Tanzeb", category = "collectible", icon = "✨" },
}

-- pseudo-items used in rewards
Items.coins = { name = "Taka", category = "currency", icon = "🪙" }
Items.pearls = { name = "Pearls", category = "currency", icon = "🦪" }
Items.xp = { name = "XP", category = "currency", icon = "⭐" }
Items.energy = { name = "Energy", category = "currency", icon = "⚡" }

return Items
