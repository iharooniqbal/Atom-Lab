"use strict";
/* Everything we can work out from the name, symbol and mass: number, period, group, block, category, phase and table position. */
const ELEMENTS = ELEMENT_DATA.map(([name, symbol, mass], i) => ({z: i + 1, name, symbol, mass}));
const BY_SYMBOL = Object.fromEntries(ELEMENTS.map(e => [e.symbol, e]));
const PERIOD_ENDS = [2, 10, 18, 36, 54, 86, 118];
const periodOf = z => PERIOD_ENDS.findIndex(e => z <= e) + 1;
function position(z) {                                             // {row, col} in the usual table; f-block elements go to rows 9 and 10
  if (z === 1) return {row: 1, col: 1};
  if (z === 2) return {row: 1, col: 18};
  const p = periodOf(z), k = z - (PERIOD_ENDS[p - 2] + 1);
  if (p === 2 || p === 3) return {row: p, col: k < 2 ? k + 1 : k + 11};
  if (p === 4 || p === 5) return {row: p, col: k + 1};
  if (k < 2) return {row: p, col: k + 1};
  if (k <= 15) return {row: p + 3, col: k + 1};                    // La-Yb (57-70) and Ac-No (89-102)
  if (k === 16) return {row: p, col: 3};                           // Lu and Lr sit under yttrium
  return {row: p, col: k - 13};
}
const isFBlock = z => (z >= 57 && z <= 70) || (z >= 89 && z <= 102);
const groupOf = z => isFBlock(z) ? null : position(z).col;
function blockOf(z) {
  if (isFBlock(z)) return "f";
  const g = groupOf(z);
  return g <= 2 || z === 2 ? "s" : g <= 12 ? "d" : "p";
}
const CATEGORY_SETS = {
  alkali: [3, 11, 19, 37, 55, 87], alkaline: [4, 12, 20, 38, 56, 88], metalloid: [5, 14, 32, 33, 51, 52],
  nonmetal: [1, 6, 7, 8, 15, 16, 34], halogen: [9, 17, 35, 53, 85, 117], noble: [2, 10, 18, 36, 54, 86, 118],
  post: [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116]
};
function categoryOf(z) {
  for (const [k, list] of Object.entries(CATEGORY_SETS)) if (list.includes(z)) return k;
  if (z >= 57 && z <= 71) return "lanthanide";
  if (z >= 89 && z <= 103) return "actinide";
  return "transition";
}
const CATEGORIES = [["alkali", "Alkali metal"], ["alkaline", "Alkaline earth metal"], ["transition", "Transition metal"], ["post", "Post-transition metal"], ["metalloid", "Metalloid"], ["nonmetal", "Reactive nonmetal"], ["halogen", "Halogen"], ["noble", "Noble gas"], ["lanthanide", "Lanthanide"], ["actinide", "Actinide"]];
const GASES = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86], LIQUIDS = [35, 80];
const phaseOf = z => GASES.includes(z) ? "gas" : LIQUIDS.includes(z) ? "liquid" : z >= 104 ? "unknown" : "solid";
const categoryName = id => CATEGORIES.find(c => c[0] === id)[1];
function findElements(q) {                                         // by number, symbol or part of the name
  q = String(q).trim().toLowerCase();
  if (!q) return [];
  return ELEMENTS.filter(e => String(e.z) === q || e.symbol.toLowerCase() === q || e.name.toLowerCase().includes(q));
}
