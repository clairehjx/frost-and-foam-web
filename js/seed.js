// seed.js — starter saves that ship with the game, so the deployed site already
// has someone "in there" (handy for showing the portfolio off, and so Claire's
// friends like Chloe have a ready-made adventure waiting).
//
// These are written into the save registry on first load. If you change a seed's
// numbers, bump SEED_VERSION — that pushes the correction into browsers that
// already loaded the game once (it re-applies the seed for that one version).

export const SEED_VERSION = 2;

export const SEED_PROFILES = [
  {
    name: "Chloe",
    partner: "Eevee",
    stamina: 30,
    maxStamina: 30,
    tokens: 40,
    seasonIndex: 2, // Summer — where Leafeon & Bellossom turn up
    day: 1,
    inventory: [],
    buffs: {},
    pokedex: ["Leafeon", "Bellossom"], // already caught
  },
];
