// state.js — you, the player. Holds stamina, tokens, bag, buffs, Pokedex, and
// which season/day you're on. Saving writes to the browser's localStorage.
//
// Saves are kept as a *registry* of profiles — one slot per name — so a whole
// family of friends (Claire, Chloe, ...) can each keep their own adventure on
// the same computer without stepping on each other. Older single-save files are
// migrated into the registry automatically the first time they're read.

import { SEASON_ORDER, START_STAMINA } from "./data.js";
import { SEED_PROFILES, SEED_VERSION } from "./seed.js";

const REGISTRY_KEY = "frost_and_foam_saves"; // { [name]: playerData }
const LEGACY_KEY = "frost_and_foam_save"; // the old one-save-only key
const SEED_VERSION_KEY = "frost_and_foam_seed_version"; // tracks applied seed

export class Player {
  constructor(data = {}) {
    this.name = data.name ?? "Rider";
    this.partner = data.partner ?? "Eevee";
    this.stamina = data.stamina ?? START_STAMINA;
    this.maxStamina = data.maxStamina ?? START_STAMINA;
    this.tokens = data.tokens ?? 0;
    this.seasonIndex = data.seasonIndex ?? 0;
    this.day = data.day ?? 1;
    this.inventory = data.inventory ?? [];
    this.buffs = data.buffs ?? {}; // name -> charges
    this.pokedex = data.pokedex ?? [];
  }

  // --- seasons ---
  get season() {
    return SEASON_ORDER[this.seasonIndex];
  }
  get isLastSeason() {
    return this.seasonIndex >= SEASON_ORDER.length - 1;
  }
  nextSeason() {
    this.seasonIndex += 1;
    this.day = 1;
    this.stamina = this.maxStamina;
    this.buffs = {}; // seasonal buffs wear off when the weather changes
  }

  // --- stamina ---
  spendStamina(amount) {
    if (this.hasBuff("stamina_lock")) {
      this.useBuff("stamina_lock");
      return;
    }
    this.stamina = Math.max(0, this.stamina - amount);
  }
  restoreStamina(amount) {
    const before = this.stamina;
    this.stamina = Math.min(this.maxStamina, this.stamina + amount);
    return this.stamina - before;
  }
  raiseMaxStamina(amount) {
    this.maxStamina += amount;
    this.stamina += amount;
  }

  // --- items & buffs ---
  addItem(item) {
    this.inventory.push(item);
  }
  grantBuff(name, charges = 1) {
    this.buffs[name] = (this.buffs[name] || 0) + charges;
  }
  hasBuff(name) {
    return (this.buffs[name] || 0) > 0;
  }
  useBuff(name) {
    if ((this.buffs[name] || 0) > 0) {
      this.buffs[name] -= 1;
      if (this.buffs[name] <= 0) delete this.buffs[name];
      return true;
    }
    return false;
  }

  // --- pokedex ---
  discover(pokemon) {
    if (this.pokedex.includes(pokemon)) return false;
    this.pokedex.push(pokemon);
    return true;
  }

  // --- save ---
  // Each player saves into their own slot, keyed by name, so other players'
  // adventures are left untouched.
  save() {
    const reg = readRegistry();
    reg[this.name] = plainData(this);
    writeRegistry(reg);
  }
}

// Only the plain game data — getters (season, isLastSeason) live on the
// prototype and are correctly left out of the saved JSON.
function plainData(p) {
  return {
    name: p.name,
    partner: p.partner,
    stamina: p.stamina,
    maxStamina: p.maxStamina,
    tokens: p.tokens,
    seasonIndex: p.seasonIndex,
    day: p.day,
    inventory: p.inventory,
    buffs: p.buffs,
    pokedex: p.pokedex,
  };
}

// --- registry helpers -----------------------------------------------------

function readRegistry() {
  let reg = {};
  try {
    reg = JSON.parse(localStorage.getItem(REGISTRY_KEY)) || {};
  } catch {
    reg = {};
  }

  let changed = false;

  // One-time migration: fold an old single-save file into the registry so
  // nobody loses the game they already started.
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) {
    try {
      const data = JSON.parse(legacy);
      const name = data.name || "Rider";
      if (!reg[name]) reg[name] = data;
    } catch {
      /* corrupted old save — just drop it */
    }
    localStorage.removeItem(LEGACY_KEY);
    changed = true;
  }

  // Apply the ship-with-the-game seed saves (e.g. Chloe). Re-applied whenever
  // SEED_VERSION goes up, so curated demo saves can be corrected over time.
  const storedVer = Number(localStorage.getItem(SEED_VERSION_KEY) || 0);
  if (storedVer < SEED_VERSION) {
    for (const seed of SEED_PROFILES) {
      reg[seed.name] = JSON.parse(JSON.stringify(seed)); // own copy, no shared refs
    }
    localStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION));
    changed = true;
  }

  if (changed) writeRegistry(reg);
  return reg;
}

function writeRegistry(reg) {
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(reg));
}

// --- public API -----------------------------------------------------------

// A short summary of each saved game, for the "who's playing?" picker.
export function listProfiles() {
  const reg = readRegistry();
  return Object.values(reg).map((d) => ({
    name: d.name ?? "Rider",
    partner: d.partner ?? "Eevee",
    season: SEASON_ORDER[d.seasonIndex ?? 0],
    day: d.day ?? 1,
    pokedex: (d.pokedex ?? []).length,
  }));
}

export function saveExists() {
  return listProfiles().length > 0;
}

export function profileExists(name) {
  return Object.prototype.hasOwnProperty.call(readRegistry(), name);
}

export function loadPlayer(name) {
  const reg = readRegistry();
  return new Player(reg[name] || {});
}

export function deleteSave(name) {
  const reg = readRegistry();
  delete reg[name];
  writeRegistry(reg);
}
