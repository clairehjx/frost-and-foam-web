# CLAUDE.md — Frost & Foam (Web Edition)

Project-specific guidance for Claude Code in this folder. This is the **browser
version** of the Frost & Foam terminal RPG (see `../frost-and-foam/`) — a static
site so friends can play by clicking a link. Part of Claire's portfolio (P5
student, MGS DSA). Keep the code simple and readable.

## What this is

A vanilla **HTML/CSS/JS** static web game (no framework, no build step). One
season = one chapter; a hub menu leads to two shops, season activities, a Pokémon
spotting tour, and a status/Pokédex screen. Progress saves to `localStorage`.
Deploys to **Vercel** like the other static sites (repo suggestion:
`frost-and-foam-web`, owner `clairehjx`).

## Layout

| File | Purpose |
|------|---------|
| `index.html` | Page shell: HUD, scene banner, story area, choice area. |
| `css/style.css` | The entire "Dreamy Watercolor Blue" look + animations. Tokens (`--blue`, `--sky`, …) at the top — same hex values as the other sites. Per-season accents via `body[data-season]`. |
| `js/data.js` | Data only: shop items + effects, Pokémon (+emoji), season-keyed tour rarities, scene text. Edit here to add content. |
| `js/seed.js` | Starter saves that ship with the game (e.g. **Chloe**). Written into the registry on first load; bump `SEED_VERSION` to push corrected values into browsers that already loaded once. |
| `js/state.js` | `Player` class + `localStorage` saves. **Multi-profile:** all saves live in one registry object (key `frost_and_foam_saves`, `{ name: data }`), one slot per player name, so several friends can each keep a save on the same browser. An old single-save key (`frost_and_foam_save`) is migrated in automatically on first read. |
| `js/particles.js` | Canvas ambient particles (snow / petals / leaves / fireflies) per season. |
| `js/ui.js` | **The only file that touches the DOM.** Promise-based helpers (`say`, `menu`, `pause`, `confirm`, `toast`, `showPokedex`) so game logic reads top-to-bottom. |
| `js/minigames.js` | The activities + blizzard/shelter + spotting tour, as `async` functions. |
| `js/game.js` | Main flow: title, hub, shops, status, seasons, epilogue. |

## Conventions

- **Match the watercolour design system** — change colours only via the CSS
  tokens at the top of `style.css`.
- **All DOM access goes through `ui.js`.** Game/minigame code never touches the
  page directly, so the logic stays clean and portable from the Python version.
- **Tone:** warm NPCs, dry low-key narrator. Forgiving — no game-overs.
- Add `?fast` to the URL to disable the typewriter effect (handy when testing).

## Safety / notes

- No secrets, no `.env`, no build tooling, no school names.
- Pokémon names are kept as-is; a "fan project, not affiliated with Nintendo"
  line sits in the page footer. No copyrighted sprite images are bundled —
  creatures are shown with emoji.
- This env has **no browser tooling**. Verify by syntax-checking (`node --check
  js/*.js`) and, for logic/flow, with a small Node fake-DOM driver (this is how
  the full four-season playthrough was tested).
