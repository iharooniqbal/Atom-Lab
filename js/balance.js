"use strict";
/* Balances chemical equations exactly. Each element gives one linear equation (atoms on the left = atoms on the right).
   The coefficients are the one-dimensional solution space of that system, found with exact fractions. */
function parseEquation(text) {
  const parts = String(text).split(/\s*(?:->|→|=>|⟶|=)\s*/);
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error("Write the equation with an arrow, for example H2 + O2 -> H2O.");
  const side = s => s.split("+").map(x => x.trim().replace(/^\d+\s*/, "")).filter(Boolean).map(x => ({text: x, counts: parseFormula(x)}));
  const left = side(parts[0]), right = side(parts[1]);
  if (!left.length || !right.length) throw new Error("Each side of the arrow needs at least one substance.");
  return {left, right};
}
function balance(eq) {
  const species = [...eq.left, ...eq.right], nl = eq.left.length;
  const elements = [...new Set(species.flatMap(s => Object.keys(s.counts)))];
  for (const el of elements) if (!eq.left.some(s => s.counts[el]) || !eq.right.some(s => s.counts[el]))
    throw new Error(`${el} appears on only one side of the arrow, so the equation cannot be balanced. Check the formulas.`);
  const rows = elements.map(el => species.map((s, j) => F((s.counts[el] || 0) * (j < nl ? 1 : -1))));
  const {M, pivots} = rref(rows), free = species.map((_, i) => i).filter(c => !pivots.includes(c));
  if (!free.length) throw new Error("These formulas cannot be balanced as written. Check each one for mistakes.");
  if (free.length > 1) throw new Error("This equation can be balanced in more than one independent way. That usually means two reactions are mixed together, so try splitting it up.");
  const f = free[0], x = species.map(() => FZERO); x[f] = FONE;
  pivots.forEach((p, r) => { x[p] = fsub(FZERO, M[r][f]); });
  const L = x.reduce((l, v) => lcm(l, v.d), 1);
  let ints = x.map(v => v.n * (L / v.d));
  if (ints.every(v => v <= 0)) ints = ints.map(v => -v);
  if (ints.some(v => v <= 0)) throw new Error("No positive whole-number coefficients balance this equation. Check that the reactants and products are right.");
  const g = ints.reduce((a, b) => gcd(a, b)); ints = ints.map(v => v / g);
  return {coefficients: ints, elements, matrix: rows, reduced: M, pivots, free: f, species};
}
function formatEquation(eq, c, html = false) {
  const side = (arr, off) => arr.map((s, i) => (c[off + i] === 1 ? "" : c[off + i] + " ") + (html ? subscripts(s.text) : s.text)).join(" + ");
  return side(eq.left, 0) + " → " + side(eq.right, eq.left.length);
}
function atomCount(eq, c) {                                         // atoms of each element on each side, for the check table
  const tot = (arr, off) => { const t = {}; arr.forEach((s, i) => addCounts(t, s.counts, c[off + i])); return t; };
  const L = tot(eq.left, 0), R = tot(eq.right, eq.left.length);
  return Object.keys({...L, ...R}).map(element => ({element, left: L[element] || 0, right: R[element] || 0}));
}
const isBalanced = (eq, c) => atomCount(eq, c).every(r => r.left === r.right);
const balanceText = text => { const eq = parseEquation(text), r = balance(eq); return {eq, ...r, text: formatEquation(eq, r.coefficients)}; };
