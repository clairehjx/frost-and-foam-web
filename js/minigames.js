// minigames.js — the things you actually *do* each season, ported to the
// browser. Each is an async function that awaits the UI helpers, so the logic
// reads in order. All forgiving: no game-overs, blizzards route you to shelter.

import * as ui from "./ui.js";
import * as D from "./data.js";

const rnd = () => Math.random();
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];

function weightedPick(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

async function maybeDiscover(p, name) {
  if (p.discover(name)) {
    await ui.good(`✨ New Pokémon spotted: ${D.pokeEmoji(name)} ${name}!`);
    ui.toast(`✨ New: ${D.pokeEmoji(name)} ${name}!`);
  } else {
    await ui.say(`You see a ${name} again. Still cute.`, "line-narrator");
  }
}

// ==========================================================================
// WINTER 1 — Snowboard Half-Pipe
// ==========================================================================
const TRICKS = [
  ["Ollie", 1, 0.95],
  ["Indy Grab", 2, 0.85],
  ["Method Air", 3, 0.78],
  ["360 Spin", 4, 0.68],
  ["Backflip", 5, 0.58],
  ["Cosmic 1080", 8, 0.42],
];

export async function snowboard(p) {
  ui.clearStory();
  ui.panel(
    "Neon lights flare across the half-pipe. Chain tricks and the crowd throws Boardwalk Tokens. Bail and you just lose a little pride (and a sliver of stamina).",
    "🏂 Snowboard Half-Pipe"
  );
  let speedy = p.useBuff("speed_boost");
  if (speedy) await ui.good("The Moomoo Spiced Chai kicks in — extra air on every trick!");

  const combo = [];
  let banked = 0;
  while (true) {
    ui.updateHud(p);
    if (combo.length) await ui.say(`Combo: ${combo.join(" → ")} (worth ${banked} pts)`, "line-system");
    if (p.stamina < 2) {
      await ui.warn("You're too tired to drop in again. Time to land it.");
      break;
    }
    const opts = TRICKS.map(([name, pts, ch]) => ({
      label: name,
      sub: `+${pts} pts · ${Math.round(ch * 100)}% land`,
      icon: "🪂",
    }));
    opts.push({ label: "Stop and land it cleanly", icon: "✅", cls: "ghost" });
    const pick = await ui.menu("Pick your next trick:", opts);
    if (pick === TRICKS.length) break;

    const [name, pts, chance] = TRICKS[pick];
    p.spendStamina(2);
    const odds = speedy ? chance + 0.12 : chance;
    if (rnd() <= odds) {
      combo.push(name);
      banked += pts;
      await ui.good(`Stomped the ${name}! (+${pts})`);
    } else {
      await ui.warn(`You bail on the ${name}. Snow everywhere. Combo banked.`);
      speedy = false;
      break;
    }
  }
  const bonus = combo.length >= 3 ? combo.length * 2 : 0;
  const total = banked + bonus;
  p.tokens += total;
  ui.updateHud(p);
  ui.panel(
    `Combo: ${combo.length ? combo.join(" → ") : "(none)"}<br>Points: ${banked}${
      bonus ? ` +${bonus} combo bonus` : ""
    }<br><b>🪙 Earned ${total} Boardwalk Tokens.</b>`,
    "Score"
  );
  if (total) ui.toast(`🪙 +${total} tokens`, "token");
  await ui.pause();
}

// ==========================================================================
// WINTER 2 — Cosmic Ridge Observatory
// ==========================================================================
const CONSTELLATIONS = [
  ["the Snowflake", [["Vega", 9], ["Sirius", 7], ["Polaris", 5], ["Mira", 3]]],
  ["the Sled", [["Castor", 8], ["Rigel", 6], ["Altair", 4], ["Wezen", 2], ["Nashira", 1]]],
  ["the Sylveon's Ribbon", [["Spica", 10], ["Deneb", 8], ["Antares", 5], ["Saiph", 2]]],
];

export async function stargazing(p) {
  ui.clearStory();
  const [name, stars] = choice(CONSTELLATIONS);
  ui.panel(
    "Away from the neon, the sky is enormous. Connect a constellation's stars from <b>brightest to dimmest</b>.",
    "🌌 Cosmic Ridge Observatory"
  );
  await ui.say(`Tonight's pattern: <b>${name}</b>`, "line-system");

  let remaining = [...stars];
  const order = [...stars].sort((a, b) => b[1] - a[1]);
  let step = 0;
  while (remaining.length) {
    const opts = remaining.map(([star, mag]) => ({ label: star, sub: `brightness ${mag}`, icon: "✦" }));
    const pick = await ui.menu(`Connect star #${step + 1} (brightest remaining):`, opts);
    const chosen = remaining[pick];
    if (chosen[0] === order[step][0]) {
      await ui.good(`─── line drawn to ${chosen[0]} ✦`);
      remaining = remaining.filter((s) => s !== chosen);
      step++;
    } else {
      await ui.warn("That one's dimmer than another up there. Look again.");
    }
  }
  ui.panel(`<b>The ${name} blazes to life across the ridge!</b>`, "Pattern complete");
  p.tokens += 4;
  ui.updateHud(p);
  ui.toast("🪙 +4 tokens", "token");
  if (rnd() < 0.7) {
    await ui.say("A shooting star streaks overhead... and something stirs.", "line-npc");
    await maybeDiscover(p, choice(D.POKEMON.cosmic));
  }
  p.restoreStamina(3);
  ui.updateHud(p);
  await ui.pause();
}

// ==========================================================================
// WINTER EVENT — Blizzard → Eclipse Ridge Shelter
// ==========================================================================
export async function blizzard(p) {
  ui.clearStory();
  ui.panel(
    "The clear night turns on you. Wind howls, snow flies sideways, and your freezing-stamina bar starts to drain. Emergency lanterns glow to your left, marking the way to the Eclipse Ridge Shelter.",
    "🌪️ Whiteout!"
  );
  if (p.useBuff("cold_immunity")) {
    await ui.good("Bouffalant Tallow Pemmican keeps you toasty — the cold can't bite.");
    await ui.say("You ride out the gust and carry on, unbothered.");
    await ui.pause();
    return;
  }
  const c = await ui.menu("What do you do?", [
    { label: "Follow the lanterns to the shelter", sub: "safe", icon: "🏮" },
    { label: "Push on through the storm", sub: "risky", icon: "🌬️" },
  ]);
  if (c === 1 && p.stamina > 10) {
    p.spendStamina(8);
    ui.updateHud(p);
    if (rnd() < 0.5) {
      p.tokens += 3;
      ui.updateHud(p);
      await ui.good("You tough it out and find a stash of dropped tokens! (+3)");
      ui.toast("🪙 +3 tokens", "token");
      await ui.pause();
      return;
    }
    await ui.warn("The cold gets in your bones. Frost fatigue sets in.");
    p.grantBuff("frost_fatigue", 1);
  }
  await shelter(p);
}

export async function shelter(p) {
  ui.clearStory();
  ui.panel(
    "You stumble in to a roaring stone fireplace, bunk beds, and the smell of cocoa. A Sylveon trots over, feelers glowing warm, and starts brushing the snow off your gear.",
    "🏚️ Eclipse Ridge Shelter (free, community-funded)"
  );
  await maybeDiscover(p, "Sylveon");
  while (true) {
    const c = await ui.menu("Make yourself at home:", [
      { label: "Drink Claire's free emergency cocoa", sub: "restore stamina", icon: "☕" },
      { label: "Let Sylveon brush off your gear", sub: "clear frost fatigue", icon: "🎀" },
      { label: "Crash in a bunk to wait out the storm", sub: "rest", icon: "🛏️" },
      { label: "Head back out — the sky is clearing", icon: "🚪", cls: "ghost" },
    ]);
    if (c === 0) {
      const g = p.restoreStamina(p.maxStamina);
      await ui.good(`Warm to your toes. (+${g} stamina)`);
    } else if (c === 1) {
      if (p.useBuff("frost_fatigue")) await ui.good("Sylveon's warm feelers melt the frost away. Good as new.");
      else await ui.say("No frost on you — Sylveon just enjoys the fuss.", "line-narrator");
    } else if (c === 2) {
      p.day += 1;
      p.restoreStamina(p.maxStamina);
      await ui.say("You sleep deeply in the bunk. The storm passes by morning.", "line-system");
    } else {
      await ui.say("You step back out into calm, glittering snow.");
      break;
    }
    ui.updateHud(p);
  }
}

// ==========================================================================
// SUMMER 1 — Outdoor Yoga Studio
// ==========================================================================
const BREATHS = ["IN", "OUT", "IN", "HOLD", "OUT", "IN", "OUT"];

export async function yoga(p) {
  ui.clearStory();
  ui.panel(
    "The deck is a calm yoga studio now. Flow through the session and your maximum stamina grows for the whole season.",
    "🧘 Outdoor Yoga Studio"
  );
  await ui.say("Peaceful Pokémon settle in around your mat.", "line-system");
  await maybeDiscover(p, choice(D.POKEMON.yoga));
  await ui.say("Match the rhythm — tap each cue to breathe with it.");
  const cue = { IN: "◗ breathe in", OUT: "◖ breathe out", HOLD: "● hold" };
  for (let i = 0; i < BREATHS.length; i++) {
    await ui.menu("", [{ label: `${i + 1}. ${cue[BREATHS[i]]}…`, cls: "ghost", icon: "🌬️" }]);
  }
  const boost = p.day === 1 ? 3 : 2;
  p.raiseMaxStamina(boost);
  ui.updateHud(p);
  ui.panel(`<b>Session complete. You feel centered and strong.</b><br>Maximum stamina permanently +${boost} this season.`, "Namaste");
  ui.toast(`💪 Max stamina +${boost}`);
  await ui.pause();
}

// ==========================================================================
// SUMMER 2 — Hiking & Foraging
// ==========================================================================
export async function hiking(p) {
  ui.clearStory();
  ui.panel(
    "Sunlit trails wind through deep pine. Forage berries, tap pine trees, and photograph wildlife.",
    "🥾 Hiking Trails"
  );
  while (true) {
    ui.updateHud(p);
    const cost = p.hasBuff("spring_step") ? 1 : 2;
    if (p.stamina < cost) {
      await ui.warn("You're worn out from the trail. Time to head back.");
      break;
    }
    const c = await ui.menu("On the trail you can:", [
      { label: "Forage for fresh berries", icon: "🫐" },
      { label: "Tap a pine tree for syrup", icon: "🌲" },
      { label: "Photograph summer wildlife", icon: "📷" },
      { label: "Head back to the boardwalk", icon: "🚪", cls: "ghost" },
    ]);
    if (c === 3) break;
    if (p.hasBuff("spring_step")) p.useBuff("spring_step");
    p.spendStamina(cost);
    if (c === 0) {
      const found = randInt(1, 3);
      p.tokens += found;
      await ui.good(`You gather sweet berries and trade them for ${found} tokens.`);
      ui.toast(`🪙 +${found} tokens`, "token");
    } else if (c === 1) {
      const g = p.restoreStamina(4);
      await ui.good(`Fresh pine syrup — a quick lift. (+${g} stamina)`);
    } else if (c === 2) {
      if (rnd() < 0.6) await maybeDiscover(p, choice(D.POKEMON.safari));
      else await ui.say("The critter darts off before you focus. Maybe next time.", "line-narrator");
    }
  }
  await ui.pause();
}

// ==========================================================================
// AUTUMN — The Canopy Hike & Leaf Crunch (warmer/colder hunt)
// ==========================================================================
export async function leafCrunch(p) {
  ui.clearStory();
  ui.panel(
    "Under the gold-and-crimson canopy, rare Ground and Ghost types hide in the leaves. Tiptoe to a pile to sense how close you are.",
    "🍁 The Canopy Hike — Leaf Crunch"
  );
  const piles = 6;
  const hidden = randInt(1, piles);
  const quarry = choice(D.POKEMON.leaf_crunch);
  let tries = 0;
  while (true) {
    const opts = [];
    for (let i = 1; i <= piles; i++) opts.push({ label: `Leaf pile #${i}`, icon: "🍂" });
    opts.push({ label: "Give up and enjoy the foliage", icon: "🍁", cls: "ghost" });
    const pick = await ui.menu("Which pile do you sneak toward?", opts);
    if (pick === piles) {
      await ui.say("You let it be and admire the colours instead. Peaceful.", "line-system");
      break;
    }
    tries++;
    const dist = Math.abs(pick + 1 - hidden);
    if (dist === 0) {
      await ui.good("*rustle* — there it is!");
      await maybeDiscover(p, quarry);
      p.tokens += 5;
      ui.updateHud(p);
      ui.toast("🪙 +5 tokens", "token");
      await ui.say(`A rare find in ${tries} tries!`, "line-system");
      break;
    } else if (dist === 1) await ui.warn("*soft crunch* — very warm. It's right next to you!");
    else if (dist === 2) await ui.say("A faint rustle nearby. Getting warmer.", "line-system");
    else await ui.say("Silent leaves. Cold — try further along.", "line-narrator");
  }
  await ui.pause();
}

// ==========================================================================
// SPRING — Cherry-Blossom Photo Safari
// ==========================================================================
export async function photoSafari(p) {
  ui.clearStory();
  ui.panel(
    "Pink petals drift over the square. Your partner flushes out shy wild Pokémon — guess which way each one darts and snap the photo!",
    "🌸 Cherry-Blossom Photo Safari"
  );
  let attempts = 4;
  if (p.useBuff("partner_speed")) {
    attempts += 2;
    await ui.good(`The Tea Wafers kick in — ${p.partner} is lightning fast! (+2 photos)`);
  }
  let snaps = 0;
  const dirs = ["left", "right", "up into the blossoms"];
  for (let i = 1; i <= attempts; i++) {
    await ui.say(`Photo chance ${i}/${attempts}: a wild Pokémon flickers in the petals!`, "line-system");
    const g = await ui.menu(`Which way did it dart, ${p.partner} chasing close behind?`, [
      { label: "Left", icon: "⬅️" },
      { label: "Right", icon: "➡️" },
      { label: "Up into the blossoms", icon: "⬆️" },
    ]);
    if (g === Math.floor(Math.random() * dirs.length)) {
      await ui.good("📸 *click* — perfect shot!");
      snaps++;
      await maybeDiscover(p, choice(D.POKEMON.safari));
    } else {
      await ui.say("It vanishes into the pink. Just petals in frame.", "line-narrator");
    }
  }
  p.tokens += snaps * 2;
  ui.updateHud(p);
  ui.panel(`Safari done — ${snaps} great photo(s).<br><b>🪙 Earned ${snaps * 2} Boardwalk Tokens.</b>`, "Photo Album");
  if (snaps) ui.toast(`🪙 +${snaps * 2} tokens`, "token");
  await ui.pause();
}

// ==========================================================================
// ANY SEASON — Pokémon Spotting Tour (common → legendary)
// ==========================================================================
const TOUR_STOPS = 5;
const TIER_STYLE = { Common: "line-narrator", Uncommon: "line-system", Rare: "line-npc", Legendary: "line-good" };

export async function pokemonTour(p) {
  ui.clearStory();
  const table = D.TOUR_POKEMON[p.season] || {};
  ui.panel(
    `A ranger leads small groups up the mountain to spot wild Pokémon. The higher you climb, the better your shot at something <b>Rare</b> — or even <b>Legendary</b>. Rarer sightings are trickier, but worth far more.`,
    `🔭 ${p.season} Pokémon Spotting Tour`
  );
  await ui.npc("Ranger", `Eyes peeled, ${p.name}. Today's route shows off our ${p.season} locals.`);
  const helper = p.useBuff("partner_speed");
  if (helper) await ui.good(`${p.partner} bounds ahead, flushing Pokémon into view — better odds today!`);

  const spotted = [];
  let earned = 0;
  for (let stop = 1; stop <= TOUR_STOPS; stop++) {
    ui.updateHud(p);
    if (p.stamina < 2) {
      await ui.warn("You're too worn out to climb to the next lookout. Tour's end.");
      break;
    }
    p.spendStamina(2);
    const weights = D.tourRarityWeights(stop, TOUR_STOPS);
    const tier = weightedPick(D.TIER_ORDER, weights);
    const info = D.TOUR_RARITY[tier];
    const mon = choice(table[tier] || ["a mystery Pokémon"]);

    await ui.say(
      `Lookout ${stop}: a <b>${info.icon} ${tier}</b> silhouette stirs in the ${p.season.toLowerCase()} brush…`,
      TIER_STYLE[tier]
    );
    const approach = await ui.menu("How do you approach?", [
      { label: "Watch patiently through the binoculars", sub: "better odds", icon: "🔭" },
      { label: "Creep in quietly for a closer look", icon: "👣" },
    ]);
    let odds = info.spot;
    if (approach === 0) odds += 0.18;
    if (helper) odds += 0.1;

    if (rnd() <= Math.min(0.98, odds)) {
      spotted.push([tier, mon]);
      p.tokens += info.reward;
      earned += info.reward;
      const isNew = p.discover(mon);
      await ui.say(
        `${isNew ? "<b class='line-good'>NEW!</b> " : ""}You spot a ${D.pokeEmoji(mon)} <b>${mon}</b>! 🪙 +${info.reward} tokens`,
        "line-good"
      );
      if (isNew) ui.toast(`${info.icon} ${D.pokeEmoji(mon)} ${mon}!`);
      ui.updateHud(p);
    } else {
      await ui.say(`The ${mon} slips away before you focus. So close.`, "line-narrator");
    }
  }
  if (spotted.length) {
    const rarest = spotted.reduce((a, b) => (D.TIER_ORDER.indexOf(b[0]) > D.TIER_ORDER.indexOf(a[0]) ? b : a));
    const list = spotted.map(([t, m]) => `${D.TOUR_RARITY[t].icon} ${t}: ${D.pokeEmoji(m)} ${m}`).join("<br>");
    ui.panel(
      `You spotted ${spotted.length} Pokémon:<br>${list}<br><br>Rarest sighting: <b>${D.pokeEmoji(rarest[1])} ${rarest[1]}</b> (${rarest[0]})<br><b>🪙 Total earned: ${earned} tokens.</b>`,
      "🔭 Tour Log"
    );
  } else {
    ui.panel("No luck this time — they were all too shy. The mountain air was nice, though.", "🔭 Tour Log");
  }
  await ui.pause();
}
