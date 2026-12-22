"use strict";
/* Electron configuration with the Aufbau (building-up) order, plus the well-known exceptions. */
const ORBITAL_ORDER = [[1, "s"], [2, "s"], [2, "p"], [3, "s"], [3, "p"], [4, "s"], [3, "d"], [4, "p"], [5, "s"], [4, "d"], [5, "p"], [6, "s"], [4, "f"], [5, "d"], [6, "p"], [7, "s"], [5, "f"], [6, "d"], [7, "p"]];
const CAPACITY = {s: 2, p: 6, d: 10, f: 14}, L_RANK = {s: 0, p: 1, d: 2, f: 3};
const EXCEPTIONS = {24: {"3d": 5, "4s": 1}, 29: {"3d": 10, "4s": 1}, 41: {"4d": 4, "5s": 1}, 42: {"4d": 5, "5s": 1}, 44: {"4d": 7, "5s": 1}, 45: {"4d": 8, "5s": 1}, 46: {"4d": 10, "5s": 0}, 47: {"4d": 10, "5s": 1},
  57: {"4f": 0, "5d": 1}, 58: {"4f": 1, "5d": 1}, 64: {"4f": 7, "5d": 1}, 78: {"5d": 9, "6s": 1}, 79: {"5d": 10, "6s": 1}, 89: {"5f": 0, "6d": 1}, 90: {"5f": 0, "6d": 2}, 91: {"5f": 2, "6d": 1}, 92: {"5f": 3, "6d": 1}, 93: {"5f": 4, "6d": 1}, 96: {"5f": 7, "6d": 1}, 103: {"6d": 0, "7p": 1}};
const NOBLE_Z = [2, 10, 18, 36, 54, 86], NOBLE_SYMBOL = {2: "He", 10: "Ne", 18: "Ar", 36: "Kr", 54: "Xe", 86: "Rn"};
function filling(z) {                                              // the plain Aufbau result, as {"1s": 2, "2s": 2, ...}
  const out = {}; let left = z;
  for (const [n, l] of ORBITAL_ORDER) { if (left <= 0) break; const e = Math.min(CAPACITY[l], left); out[n + l] = e; left -= e; }
  return out;
}
function configuration(z) {                                        // list of {n, l, e} sorted by shell, then s p d f
  const occ = filling(z), fix = EXCEPTIONS[z] || {};
  Object.entries(fix).forEach(([orb, e]) => { occ[orb] = e; });
  return Object.entries(occ).filter(([, e]) => e > 0).map(([orb, e]) => ({n: +orb[0], l: orb[1], e}))
    .sort((a, b) => a.n - b.n || L_RANK[a.l] - L_RANK[b.l]);
}
const fmtOrbitals = list => list.map(o => `${o.n}${o.l}${o.e}`).join(" ");
function shorthand(z) {                                            // [Ar] 3d5 4s1
  const core = NOBLE_Z.filter(n => n < z).pop();
  if (!core) return fmtOrbitals(configuration(z));
  const used = filling(core);
  const rest = configuration(z).map(o => ({...o, e: o.e - (used[o.n + o.l] || 0)})).filter(o => o.e > 0);
  return `[${NOBLE_SYMBOL[core]}] ${fmtOrbitals(rest)}`;
}
function shellCounts(z) {                                          // electrons per shell: [2, 8, 1] for sodium
  const s = [];
  configuration(z).forEach(o => { s[o.n - 1] = (s[o.n - 1] || 0) + o.e; });
  return s.map(x => x || 0);
}
const outerElectrons = z => { const s = shellCounts(z); return s[s.length - 1]; };
