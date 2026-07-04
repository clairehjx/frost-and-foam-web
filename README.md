# ❄️ Frost & Foam — Web Edition 🏂

The **play-in-your-browser** version of Claire's cozy mountain adventure. No
install, no Python — friends just open the link and play, on a laptop or phone.

> Track the stars. Shred the slopes. Survive the freeze.

It's the same four-season story as the [terminal version](../frost-and-foam/),
rebuilt as a pretty **"Dreamy Watercolor Blue"** web game: illustrated season
scenes, drifting snow / cherry petals / falling leaves, an animated stamina bar,
tappable choice cards, pop-up toasts, and a full **Pokédex** modal.

## ▶️ How to play

Just open `index.html` — it's a plain static site, no build step.

```bash
# any static server works, e.g.:
npx serve .
# then open the printed http://localhost:... link
```

Add `?fast` to the URL (e.g. `index.html?fast`) to skip the typewriter effect.
Your progress saves in the browser, so you can close the tab and pick up later.

**Lots of friends, one laptop?** No problem — every player gets their own save.
The title screen asks *"Who's playing?"* and lists everyone's adventures, so
Claire, Chloe and the rest can each keep their own season, tokens and Pokédex
without overwriting each other. Start a new one any time, or delete an old save
from the same screen.

## 🗂️ How the code is organised

```
frost-and-foam-web/
├── index.html          # the page shell (HUD, scene, story, choices)
├── css/style.css       # the whole "Dreamy Watercolor Blue" look + animations
└── js/
    ├── data.js         # all items, Pokémon, tour rarities, scene text (edit me!)
    ├── state.js        # the Player + save/load to the browser
    ├── particles.js    # the drifting snow / petals / leaves
    ├── ui.js           # the only file that touches the page (menus, toasts, typewriter)
    ├── minigames.js    # the activities + blizzard/shelter + spotting tour
    └── game.js         # the main flow: title, hub, shops, seasons, epilogue
```

No frameworks, no dependencies — just HTML, CSS, and JavaScript, so it deploys to
Vercel exactly like Claire's Pokémon Coloring Book.

## 💙 Credits

Made by **Claire**. A fan project for fun — **not affiliated with or endorsed by
Nintendo / The Pokémon Company**; Pokémon names belong to their owners.
