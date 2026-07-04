// data.js — all the words and numbers of the world.
// This is the browser port of the Python game's content.py: shop menus, item
// effects, Pokemon (with emoji), tour rarities, and per-season scene text.
// Edit values here to tweak prices, add a drink, or write new flavour text.

export const SEASON_ORDER = ["Winter", "Spring", "Summer", "Autumn"];

export const START_STAMINA = 30;

// --- Items ----------------------------------------------------------------
// effect is a small instruction the game reads, e.g. ["restore", 12]
// or ["buff", "speed_boost", 1].
export const CAFE_MENU = {
  Winter: [
    { name: "Moomoo Spiced Chai", icon: "🍵", price: 3, blurb: "A speed boost on the snow.", effect: ["buff", "speed_boost", 1] },
    { name: "Peppermint Snover Mocha", icon: "🌿", price: 4, blurb: "Locks your stamina bar once.", effect: ["buff", "stamina_lock", 1] },
    { name: "Lum Berry Herbal Tea", icon: "🫖", price: 3, blurb: "Cures frost fatigue.", effect: ["cure"] },
  ],
  Spring: [
    { name: "Sakura Matcha Latte", icon: "🍵", price: 3, blurb: "Calm & refreshing. (+10 stamina)", effect: ["restore", 10] },
    { name: "Pink Berry Smoothie", icon: "🥤", price: 4, blurb: "Sweet energy. (+14 stamina)", effect: ["restore", 14] },
  ],
  Summer: [
    { name: "Chilled Aspear Berry Lemonade", icon: "🍋", price: 3, blurb: "Beats the heat. (+12 stamina)", effect: ["restore", 12] },
    { name: "Iced Matcha Latte", icon: "🧋", price: 4, blurb: "Cool & steady. (+15 stamina)", effect: ["restore", 15] },
  ],
  Autumn: [
    { name: "Spiced Pumpkin Mocha", icon: "🎃", price: 3, blurb: "Cozy warmth. (+12 stamina)", effect: ["restore", 12] },
    { name: "Warm Apple Cider", icon: "🍎", price: 3, blurb: "Crisp & comforting. (+11 stamina)", effect: ["restore", 11] },
  ],
};

export const OUTPOST_MENU = {
  Winter: [
    { name: "Bouffalant Tallow Pemmican", icon: "🥩", price: 5, blurb: "Total cold immunity in a blizzard.", effect: ["buff", "cold_immunity", 1] },
    { name: "Combee Honey Nut Butter", icon: "🍯", price: 4, blurb: "Restores stamina mid-climb. (+16)", effect: ["restore", 16] },
  ],
  Spring: [
    { name: "Sakura Mochi Rations", icon: "🍡", price: 4, blurb: "Spring Step: cheaper sprinting.", effect: ["buff", "spring_step", 2] },
    { name: "Cherry Blossom Tea Wafers", icon: "🌸", price: 4, blurb: "Your partner gets quick for photos.", effect: ["buff", "partner_speed", 2] },
  ],
  Summer: [
    { name: "Trail Berry Mix", icon: "🫐", price: 3, blurb: "Light foraging snack. (+10 stamina)", effect: ["restore", 10] },
    { name: "Pine-Tapped Syrup Bar", icon: "🍫", price: 4, blurb: "Sweet woodland fuel. (+13 stamina)", effect: ["restore", 13] },
  ],
  Autumn: [
    { name: "Roasted Pumpkaboo Seeds", icon: "🌰", price: 4, blurb: "Healthy fats for the trail. (+13)", effect: ["restore", 13] },
    { name: "Hearty Nut Mix", icon: "🥜", price: 5, blurb: "Prep for the winter chill. (+18 stamina)", effect: ["restore", 18] },
  ],
};

export const BUFF_BLURBS = {
  speed_boost: "Zoom! You'll carry extra speed on the snow.",
  stamina_lock: "Your stamina bar is locked — the next big effort is free.",
  cold_immunity: "Toasty to the core. The cold can't touch you.",
  spring_step: "Light as a petal — sprinting will cost less.",
  partner_speed: "Your partner is quick and eager for photos.",
  frost_fatigue: "Brrr — frost fatigue is slowing you down.",
};

// Apply an item's effect to the player; returns a friendly message.
export function useItem(p, item) {
  const kind = item.effect[0];
  if (kind === "restore") {
    const gained = p.restoreStamina(item.effect[1]);
    return `You feel warmer. (+${gained} stamina)`;
  }
  if (kind === "max_up") {
    p.raiseMaxStamina(item.effect[1]);
    return `Your limits grow. (max stamina +${item.effect[1]})`;
  }
  if (kind === "buff") {
    p.grantBuff(item.effect[1], item.effect[2]);
    return BUFF_BLURBS[item.effect[1]] || "You feel ready.";
  }
  if (kind === "cure") {
    return p.useBuff("frost_fatigue")
      ? "The frost fatigue melts away. Much better."
      : "You weren't fatigued, but it was tasty anyway.";
  }
  return "Nothing happens. (Odd.)";
}

// --- Pokemon --------------------------------------------------------------
export const POKEMON = {
  cosmic: ["Cosmog", "Solrock", "Lunatone", "Minior", "Clefairy"],
  yoga: ["Leafeon", "Bellossom", "Comfey", "Petilil"],
  leaf_crunch: ["Phantump", "Pumpkaboo", "Sandile", "Trubbish", "Stunky"],
  safari: ["Cherrim", "Flabebe", "Ribombee", "Cutiefly", "Oddish"],
  shelter: ["Sylveon"],
};

// A little emoji for each Pokemon so the Pokedex looks cute (no copyrighted art).
export const POKEMON_EMOJI = {
  // Eevee & all eight evolutions — each one is catchable somewhere on the mountain.
  Eevee: "🦊", Vaporeon: "🌊", Jolteon: "⚡", Flareon: "🔥", Espeon: "🔮",
  Umbreon: "🌑", Leafeon: "🍃", Glaceon: "❄️", Sylveon: "🎀",
  Cosmog: "🌌", Solrock: "☀️", Lunatone: "🌙", Minior: "☄️", Clefairy: "🧚",
  Bellossom: "🌺", Comfey: "💐", Petilil: "🌷",
  Phantump: "👻", Pumpkaboo: "🎃", Sandile: "🐊", Trubbish: "🗑️", Stunky: "🦨",
  Cherrim: "🌸", Flabebe: "🌼", Ribombee: "🐝", Cutiefly: "🦋", Oddish: "🌱",
  Swinub: "🐗", Snover: "🌲", Spheal: "🦭", Cubchoo: "🐻", Sneasel: "🐾",
  Vanillite: "🍦", Snom: "🐛", Delibird: "🐦", Froslass: "👰", Beartic: "🐻‍❄️", Articuno: "🕊️",
  Hoppip: "🎈", Petilil2: "🌷", Cherubi: "🍒", Cutiefly2: "🦋", Florges: "💮", Shaymin: "🦔",
  Caterpie: "🐛", Sentret: "🐿️", Pidgey: "🐦", Sunkern: "🌻", Heracross: "🪲", Scyther: "🦗", Sceptile: "🦎", Virizion: "🦌",
  Sandshrew: "🦔", Phanpy: "🐘", Hoothoot: "🦉", Seedot: "🌰", Stantler: "🦌", Mightyena: "🐺", Trevenant: "🌳", Gourgeist: "🎃", Spiritomb: "🪬",
};

export function pokeEmoji(name) {
  return POKEMON_EMOJI[name] || "✨";
}

// --- Spotting Tour (common → legendary), per season -----------------------
export const TIER_ORDER = ["Common", "Uncommon", "Rare", "Legendary"];

export const TOUR_RARITY = {
  Common: { baseWeight: 50, spot: 0.93, reward: 1, icon: "•" },
  Uncommon: { baseWeight: 28, spot: 0.74, reward: 3, icon: "◆" },
  Rare: { baseWeight: 15, spot: 0.5, reward: 6, icon: "★" },
  Legendary: { baseWeight: 5, spot: 0.27, reward: 12, icon: "✦" },
};

export const TOUR_POKEMON = {
  Winter: {
    Common: ["Swinub", "Snover", "Spheal", "Cubchoo"],
    Uncommon: ["Sneasel", "Vanillite", "Snom", "Delibird", "Flareon"],
    Rare: ["Glaceon", "Froslass", "Beartic"],
    Legendary: ["Articuno"],
  },
  Spring: {
    Common: ["Oddish", "Hoppip", "Petilil", "Cherubi"],
    Uncommon: ["Cherrim", "Cutiefly", "Flabebe"],
    Rare: ["Ribombee", "Florges", "Espeon", "Sylveon"],
    Legendary: ["Shaymin"],
  },
  Summer: {
    Common: ["Caterpie", "Sentret", "Pidgey", "Sunkern"],
    Uncommon: ["Leafeon", "Bellossom", "Heracross", "Jolteon"],
    Rare: ["Scyther", "Sceptile", "Vaporeon"],
    Legendary: ["Virizion"],
  },
  Autumn: {
    Common: ["Sandshrew", "Phanpy", "Hoothoot", "Seedot"],
    Uncommon: ["Pumpkaboo", "Stantler", "Mightyena"],
    Rare: ["Phantump", "Trevenant", "Gourgeist", "Umbreon"],
    Legendary: ["Spiritomb"],
  },
};

// Rarity weights at a given tour stop — leans rarer as you climb higher.
export function tourRarityWeights(stop, totalStops) {
  const progress = totalStops <= 1 ? 0 : (stop - 1) / (totalStops - 1);
  return TIER_ORDER.map((tier, rank) => {
    const base = TOUR_RARITY[tier].baseWeight;
    return Math.max(1, Math.round(base * (1 + progress * rank)));
  });
}

// Every discoverable Pokemon (for the Pokedex total).
export function allPokemon() {
  const names = new Set();
  for (const group of Object.values(POKEMON)) group.forEach((n) => names.add(n));
  for (const season of Object.values(TOUR_POKEMON))
    for (const group of Object.values(season)) group.forEach((n) => names.add(n));
  return names;
}

// --- Scene text -----------------------------------------------------------
export const SEASON_INTROS = {
  Winter: "Snow squeaks under your boots. Neon lights hum over the half-pipe, the Cosmic Ridge glitters above, and somewhere a blizzard is thinking about ruining your evening.",
  Spring: "The ice has given up. Cherry blossoms drift over the town square and settle in your hot chocolate. Honestly? An improvement.",
  Summer: "Green valleys, endless pine, and a yoga deck where the half-pipe used to be. The mountain is suspiciously peaceful.",
  Autumn: "Red and gold everywhere, and a thick blanket of leaves that crunches when you step. Things are hiding under there. Probably.",
};

export const SEASON_BLURBS = {
  Winter: "Shred the slopes, track the stars, survive the freeze.",
  Spring: "Cherry blossoms, sakura snacks, and gentle photo safaris.",
  Summer: "Yoga, hiking, foraging, and very calm Pokemon.",
  Autumn: "Foliage, harvest snacks, and the Leaf Crunch hunt.",
};

export const SEASON_EMOJI = { Winter: "❄️", Spring: "🌸", Summer: "☀️", Autumn: "🍁" };
