// ui.js — the only file that touches the DOM. Everything visual goes through
// these helpers, which return Promises so the game logic can `await` them and
// read top-to-bottom just like the original terminal version.

import { allPokemon, pokeEmoji, SEASON_EMOJI } from "./data.js";

const el = {
  hud: document.getElementById("hud"),
  scene: document.getElementById("scene"),
  story: document.getElementById("story"),
  choices: document.getElementById("choices"),
  toasts: document.getElementById("toasts"),
  staminaFill: document.getElementById("staminaFill"),
  staminaText: document.getElementById("staminaText"),
  seasonChip: document.getElementById("seasonChip"),
  tokenChip: document.getElementById("tokenChip"),
};

// Typewriter speed (ms per character). Add ?fast to the URL to skip it.
const FAST = new URLSearchParams(location.search).has("fast");
const TYPE_MS = FAST ? 0 : 14;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function scrollDown() {
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

export function clearStory() {
  el.story.innerHTML = "";
}
export function clearChoices() {
  el.choices.innerHTML = "";
}

// Type one line with a gentle typewriter effect. Click to finish instantly.
export function say(text, cls = "") {
  return new Promise((resolve) => {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    p.classList.add("cursor");
    el.story.appendChild(p);
    scrollDown();

    if (TYPE_MS === 0) {
      p.innerHTML = text;
      p.classList.remove("cursor");
      resolve();
      return;
    }
    let i = 0;
    let skip = false;
    const onClick = () => (skip = true);
    document.addEventListener("click", onClick);
    (async () => {
      while (i < text.length) {
        if (skip) {
          p.innerHTML = text;
          break;
        }
        i++;
        p.innerHTML = text.slice(0, i);
        await sleep(TYPE_MS);
      }
      p.classList.remove("cursor");
      document.removeEventListener("click", onClick);
      resolve();
    })();
  });
}

export const narrate = (t) => say(t, "line-narrator");
export const good = (t) => say(t, "line-good");
export const warn = (t) => say(t, "line-warn");
export const system = (t) => say(t, "line-system");
export function npc(name, text) {
  return say(`<b>${name}:</b> ${text}`, "line-npc");
}

// A bordered info card inside the story area (used for scores, summaries).
export function panel(html, title = "") {
  const div = document.createElement("div");
  div.className = "panel-card";
  div.innerHTML = (title ? `<div class="panel-title">${title}</div>` : "") + html;
  el.story.appendChild(div);
  scrollDown();
}

// Show a numbered set of choice cards; resolve with the chosen index.
// options: array of { label, sub?, icon?, price?, cls?, disabled? } or plain strings.
export function menu(prompt, options) {
  return new Promise((resolve) => {
    clearChoices();
    if (prompt) {
      const h = document.createElement("div");
      h.className = "prompt";
      h.textContent = prompt;
      el.choices.appendChild(h);
    }
    options.forEach((opt, idx) => {
      const o = typeof opt === "string" ? { label: opt } : opt;
      const btn = document.createElement("button");
      btn.className = "choice" + (o.cls ? " " + o.cls : "");
      btn.disabled = !!o.disabled;
      btn.innerHTML =
        (o.icon ? `<span class="c-icon">${o.icon}</span>` : "") +
        `<span class="c-body">${o.label}${o.sub ? `<span class="c-sub">${o.sub}</span>` : ""}</span>` +
        (o.price != null ? `<span class="c-price">${o.price} 🪙</span>` : "");
      btn.addEventListener("click", () => {
        clearChoices();
        resolve(idx);
      });
      el.choices.appendChild(btn);
    });
    scrollDown();
  });
}

// A single "continue" step.
export function pause(label = "Continue") {
  return menu("", [{ label: "▸ " + label, cls: "ghost" }]).then(() => {});
}

// Yes / No.
export async function confirm(prompt) {
  const i = await menu(prompt, [
    { label: "Yes", cls: "primary", icon: "✅" },
    { label: "No thanks", cls: "ghost", icon: "↩️" },
  ]);
  return i === 0;
}

// Ask for free text (name / partner). Resolves with the trimmed string.
export function askText(prompt, placeholder = "") {
  return new Promise((resolve) => {
    clearChoices();
    const wrap = document.createElement("div");
    wrap.innerHTML = `<div class="prompt">${prompt}</div>`;
    const input = document.createElement("input");
    input.className = "text-input";
    input.placeholder = placeholder;
    input.maxLength = 16;
    const btn = document.createElement("button");
    btn.className = "choice primary";
    btn.style.marginTop = "12px";
    btn.innerHTML = `<span class="c-icon">➜</span><span class="c-body">Continue</span>`;
    const done = () => {
      const v = input.value.trim();
      clearChoices();
      resolve(v);
    };
    btn.addEventListener("click", done);
    input.addEventListener("keydown", (e) => e.key === "Enter" && done());
    wrap.appendChild(input);
    wrap.appendChild(btn);
    el.choices.appendChild(wrap);
    input.focus();
  });
}

// --- Toasts ---------------------------------------------------------------
export function toast(text, cls = "") {
  const t = document.createElement("div");
  t.className = "toast " + cls;
  t.innerHTML = text;
  el.toasts.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

// --- HUD & scene ----------------------------------------------------------
export function showHud(show) {
  el.hud.classList.toggle("hidden", !show);
}

export function updateHud(p) {
  el.seasonChip.innerHTML = `${SEASON_EMOJI[p.season]} ${p.season} · Day ${p.day}`;
  el.tokenChip.innerHTML = `🪙 ${p.tokens}`;
  const pct = p.maxStamina === 0 ? 0 : Math.round((p.stamina / p.maxStamina) * 100);
  el.staminaFill.style.width = pct + "%";
  el.staminaFill.classList.toggle("low", p.stamina / p.maxStamina <= 0.3);
  el.staminaText.textContent = `${p.stamina}/${p.maxStamina}`;
}

export function setScene(season, title, sub) {
  document.body.dataset.season = season;
  el.scene.innerHTML =
    `<div class="scene-emoji">${SEASON_EMOJI[season] || "🏔️"}</div>` +
    `<h2>${title}</h2>` +
    (sub ? `<div class="scene-sub">${sub}</div>` : "") +
    `<div class="mountains"></div>`;
}

export function setTitleScene(emoji, title, sub) {
  el.scene.innerHTML =
    `<div class="scene-emoji">${emoji}</div><h2>${title}</h2>` +
    (sub ? `<div class="scene-sub">${sub}</div>` : "") +
    `<div class="mountains"></div>`;
}

// --- Pokedex modal --------------------------------------------------------
export function showPokedex(p) {
  const all = [...allPokemon()].sort();
  const seen = new Set(p.pokedex);
  const cells = all
    .map((name) => {
      const cls = seen.has(name) ? "dex-cell" : "dex-cell unseen";
      const label = seen.has(name) ? name : "???";
      return `<div class="${cls}"><span class="e">${pokeEmoji(name)}</span>${label}</div>`;
    })
    .join("");
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal">
      <h3>📖 Pokédex</h3>
      <div class="dex-count">${seen.size} of ${all.length} discovered</div>
      <div class="dex-grid">${cells}</div>
      <button class="close">Close</button>
    </div>`;
  const close = () => backdrop.remove();
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.classList.contains("close")) close();
  });
  document.body.appendChild(backdrop);
}
