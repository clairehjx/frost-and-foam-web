// game.js — the main flow: title screen, the per-season hub, shops, status,
// and the epilogue. This is the browser version of the terminal game.py.

import * as ui from "./ui.js";
import * as D from "./data.js";
import * as M from "./minigames.js";
import { setSeason, startParticles } from "./particles.js";
import { Player, listProfiles, profileExists, loadPlayer, deleteSave } from "./state.js";

let current = null; // the active player (for the Pokédex button)

// --- Title & new game -----------------------------------------------------
async function titleScreen() {
  ui.showHud(false);
  ui.clearStory();
  setSeason("Winter");
  startParticles();
  ui.setTitleScene("❄️🏂", "Frost & Foam", "Track the stars · Shred the slopes · Survive the freeze");
  await ui.narrate("A cozy adventure on the Alpine Boardwalk, through all four seasons.");

  // Several friends can each keep their own save on the same computer, so the
  // title screen is a "who's playing?" picker.
  while (true) {
    const profiles = listProfiles();
    if (!profiles.length) return await newGame();

    const opts = profiles.map((pr) => ({
      label: `Continue as ${pr.name}`,
      sub: `${pr.season} · Day ${pr.day} · 📖 ${pr.pokedex}`,
      icon: "▶️",
    }));
    opts.push({ label: "Start a new adventure", icon: "✨", cls: "primary" });
    opts.push({ label: "Delete a save", icon: "🗑️", cls: "ghost" });

    const c = await ui.menu("Who's playing?", opts);
    if (c < profiles.length) {
      current = loadPlayer(profiles[c].name);
      await ui.good(`Welcome back, ${current.name}. It's ${current.season}, day ${current.day}.`);
      await ui.pause();
      return current;
    }
    if (c === profiles.length) return await newGame();
    // Otherwise: manage saves, then loop back to the picker.
    await deleteMenu(profiles);
  }
}

// Let a player remove a save slot (with a confirm, so nobody's wiped by accident).
async function deleteMenu(profiles) {
  const opts = profiles.map((pr) => ({ label: pr.name, sub: `${pr.season} · Day ${pr.day}`, icon: "🗑️" }));
  opts.push({ label: "Never mind", icon: "↩️", cls: "ghost" });
  const c = await ui.menu("Delete whose save?", opts);
  if (c >= profiles.length) return;
  const name = profiles[c].name;
  if (await ui.confirm(`Really delete ${name}'s save? This can't be undone.`)) {
    deleteSave(name);
    await ui.warn(`${name}'s save was deleted.`);
    await ui.pause();
  }
}

async function newGame() {
  ui.clearStory();
  await ui.say("The shuttle drops you at the boardwalk.");
  let name;
  while (true) {
    name = (await ui.askText("What's your name?", "Rider")) || "Rider";
    if (!profileExists(name)) break;
    // Name's taken — let them pick up that game or choose another name.
    const c = await ui.menu(`There's already a saved game for ${name}.`, [
      { label: `Continue ${name}'s adventure`, icon: "▶️", cls: "primary" },
      { label: "Use a different name", icon: "✏️" },
      { label: `Start over (erase ${name})`, icon: "🗑️", cls: "ghost" },
    ]);
    if (c === 0) {
      current = loadPlayer(name);
      await ui.good(`Welcome back, ${current.name}. It's ${current.season}, day ${current.day}.`);
      await ui.pause();
      return current;
    }
    if (c === 2) {
      deleteSave(name);
      break;
    }
    // c === 1: loop and ask for a different name.
  }
  const partner = (await ui.askText(`And who's your buddy Pokémon, ${name}?`, "Eevee")) || "Eevee";
  current = new Player({ name, partner });
  current.save(); // claim the slot right away so two new players can't collide
  await ui.say(`Nice to meet you, <b>${name}</b> — and ${partner}, of course.`, "line-npc");
  await ui.narrate("The mountain doesn't care that you're new. But the cocoa is free, so.");
  await ui.pause();
  return current;
}

// --- Shops ----------------------------------------------------------------
async function shop(p, menuData, who, place, emoji) {
  const items = menuData[p.season] || [];
  ui.clearStory();
  ui.panel(`${D.SEASON_INTROS[p.season]}<br><br><b>${who}</b> greets you from behind the counter.`, `${emoji} ${place}`);
  while (true) {
    ui.updateHud(p);
    const opts = items.map((it) => ({ label: it.name, sub: it.blurb, icon: it.icon, price: it.price }));
    opts.push({ label: "Leave", icon: "🚪", cls: "ghost" });
    const c = await ui.menu(`${who}'s menu — you have 🪙 ${p.tokens}`, opts);
    if (c === items.length) break;
    const item = items[c];
    if (p.tokens < item.price) {
      await ui.warn("You're a few tokens short. Maybe hit the slopes first?");
      continue;
    }
    if (await ui.confirm(`Buy ${item.name} for ${item.price} tokens?`)) {
      p.tokens -= item.price;
      const msg = D.useItem(p, item);
      ui.updateHud(p);
      await ui.good(`${item.icon} ${item.name}: ${msg}`);
    }
  }
}

// --- Status ---------------------------------------------------------------
async function statusScreen(p) {
  ui.clearStory();
  const buffs = Object.keys(p.buffs);
  const total = D.allPokemon().size;
  ui.panel(
    `<b>${p.name}</b> &amp; ${p.partner}<br>` +
      `Season: ${p.season} · Day ${p.day}<br>` +
      `Stamina: ${p.stamina}/${p.maxStamina} · 🪙 ${p.tokens} tokens<br><br>` +
      `Active effects: ${buffs.length ? buffs.map((b) => D.BUFF_BLURBS[b] ? b.replace(/_/g, " ") : b).join(", ") : "(none)"}<br>` +
      `Pokédex: ${p.pokedex.length}/${total} discovered`,
    "📋 Your Adventure"
  );
  await ui.menu("", [
    { label: "Open the full Pokédex", icon: "📖", cls: "primary" },
    { label: "Back", icon: "↩️", cls: "ghost" },
  ]).then((c) => {
    if (c === 0) ui.showPokedex(p);
  });
}

// --- Activities -----------------------------------------------------------
async function activities(p) {
  if (p.season === "Winter") {
    const c = await ui.menu("Thrills or wonder?", [
      { label: "Snowboard the half-pipe", icon: "🏂" },
      { label: "Stargaze at the Cosmic Ridge", icon: "🌌" },
      { label: "Back", icon: "↩️", cls: "ghost" },
    ]);
    if (c === 0) {
      await M.snowboard(p);
      await weatherCheck(p);
    } else if (c === 1) {
      await M.stargazing(p);
      await weatherCheck(p);
    }
  } else if (p.season === "Spring") {
    const c = await ui.menu("Spring on the boardwalk:", [
      { label: "Cherry-blossom photo safari", icon: "🌸" },
      { label: "Back", icon: "↩️", cls: "ghost" },
    ]);
    if (c === 0) await M.photoSafari(p);
  } else if (p.season === "Summer") {
    const c = await ui.menu("A peaceful summer day:", [
      { label: "Outdoor yoga session", icon: "🧘" },
      { label: "Hit the hiking trails", icon: "🥾" },
      { label: "Back", icon: "↩️", cls: "ghost" },
    ]);
    if (c === 0) await M.yoga(p);
    else if (c === 1) await M.hiking(p);
  } else if (p.season === "Autumn") {
    const c = await ui.menu("Autumn colours:", [
      { label: "Canopy hike & Leaf Crunch hunt", icon: "🍁" },
      { label: "Back", icon: "↩️", cls: "ghost" },
    ]);
    if (c === 0) await M.leafCrunch(p);
  }
}

// Winter only: clear nights can turn into a whiteout in an instant.
async function weatherCheck(p) {
  if (p.season === "Winter" && Math.random() < 0.4) await M.blizzard(p);
}

// --- The boardwalk hub — one season = one chapter -------------------------
async function seasonChapter(p) {
  setSeason(p.season);
  ui.setScene(p.season, `${p.season} on the Alpine Boardwalk`, D.SEASON_BLURBS[p.season]);
  ui.showHud(true);
  ui.updateHud(p);
  ui.clearStory();
  await ui.narrate(D.SEASON_INTROS[p.season]);
  await ui.pause();

  while (true) {
    ui.updateHud(p);
    ui.clearStory();
    const moveLabel = p.isLastSeason ? "Finish the year →" : "Move on to the next season →";
    const c = await ui.menu("Where to?", [
      { label: "Frost & Foam Café (Chloe)", icon: "☕" },
      { label: "Alpine Outpost (Claire)", icon: "🏪" },
      { label: "Season activities", icon: "🎿" },
      { label: "Join a Pokémon spotting tour", icon: "🔭" },
      { label: "Check status", icon: "📋", cls: "ghost" },
      { label: "Save game", icon: "💾", cls: "ghost" },
      { label: moveLabel, icon: "➡️", cls: "primary" },
    ]);
    if (c === 0) await shop(p, D.CAFE_MENU, "Chloe", "Frost & Foam Café", "☕");
    else if (c === 1) await shop(p, D.OUTPOST_MENU, "Claire", "Alpine Outpost", "🏪");
    else if (c === 2) await activities(p);
    else if (c === 3) await M.pokemonTour(p);
    else if (c === 4) await statusScreen(p);
    else if (c === 5) {
      p.save();
      ui.toast("💾 Saved");
      await ui.good("Saved. You can close the tab and continue later.");
      await ui.pause();
    } else if (c === 6) {
      if (await ui.confirm(`Leave ${p.season} behind and move on?`)) break;
    }
  }
}

// --- Epilogue -------------------------------------------------------------
async function epilogue(p) {
  setSeason("Spring");
  ui.setTitleScene("🏆", "A Full Year on the Mountain", "Frost & Foam");
  ui.clearStory();
  await ui.narrate(
    "Winter froze, spring bloomed, summer breathed, autumn fell. You shredded, stargazed, stretched, hiked, and crunched your way through all of it."
  );
  const total = D.allPokemon().size;
  ui.panel(
    `<b>${p.name}</b> &amp; ${p.partner} — final tally:<br>` +
      `🪙 Boardwalk Tokens: ${p.tokens}<br>` +
      `Max stamina reached: ${p.maxStamina}<br>` +
      `Pokédex: ${p.pokedex.length}/${total}`,
    "🏔️ Adventure Complete"
  );
  if (p.pokedex.length >= total) await ui.good("You met every Pokémon on the mountain. Show-off. (Well done.)");
  await ui.narrate("The shuttle pulls away. The boardwalk will be here next year. It always is.");
  deleteSave(p.name);
  await ui.menu("", [{ label: "Play again", icon: "🔁", cls: "primary" }]);
  location.reload();
}

// --- Main loop ------------------------------------------------------------
async function main() {
  const p = await titleScreen();
  while (true) {
    await seasonChapter(p);
    p.save();
    if (p.isLastSeason) {
      await epilogue(p);
      break;
    }
    p.nextSeason();
    p.save();
  }
}

// Wire the persistent Pokédex button, then start.
document.getElementById("dexBtn").addEventListener("click", () => {
  if (current) ui.showPokedex(current);
});

main();
