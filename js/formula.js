"use strict";
/* Reads chemical formulas such as Ca(OH)2, Al2(SO4)3, K4[Fe(CN)6] and CuSO4·5H2O into element counts. */
function addCounts(into, from, times = 1) { for (const [k, v] of Object.entries(from)) into[k] = (into[k] || 0) + v * times; return into; }
function parseGroup(s) {
  const stack = [{}]; let i = 0;
  const num = () => { let j = i; while (j < s.length && /\d/.test(s[j])) j++; const v = j > i ? +s.slice(i, j) : 1; i = j; return v; };
  while (i < s.length) {
    const ch = s[i];
    if (ch === "(") { stack.push({}); i++; }
    else if (ch === ")") {
      i++; const times = num(), top = stack.pop();
      if (!stack.length) throw new Error("There is a closing bracket without an opening one.");
      addCounts(stack[stack.length - 1], top, times);
    } else if (/[A-Z]/.test(ch)) {
      let sym = ch; i++;
      while (i < s.length && /[a-z]/.test(s[i])) sym += s[i++];
      if (!BY_SYMBOL[sym]) throw new Error(`“${sym}” is not an element symbol. Capital letter first, then small letters (Co is cobalt, CO is carbon plus oxygen).`);
      addCounts(stack[stack.length - 1], {[sym]: num()});
    } else throw new Error(`Unexpected character “${ch}”.`);
  }
  if (stack.length !== 1) throw new Error("There is an opening bracket without a closing one.");
  return stack[0];
}
function parseFormula(text) {
  const s = String(text).replace(/\s+/g, "").replace(/[·•*]/g, ".").replace(/[\[{]/g, "(").replace(/[\]}]/g, ")");
  if (!s) throw new Error("Type a formula, for example H2O.");
  if (/^\d/.test(s)) throw new Error("Remove the number at the start. Type one unit of the substance, such as H2O.");
  const total = {};
  s.split(".").forEach(part => {
    const m = part.match(/^(\d+)(.*)$/), times = m ? +m[1] : 1, body = m ? m[2] : part;
    if (!body) throw new Error("Something is missing after the dot.");
    addCounts(total, parseGroup(body), times);
  });
  return total;
}
const molarMass = counts => Object.entries(counts).reduce((s, [sym, n]) => s + BY_SYMBOL[sym].mass * n, 0);
function composition(counts) {                                     // each element's count, mass contribution and share of the total
  const total = molarMass(counts);
  return Object.entries(counts).map(([symbol, count]) => ({symbol, name: BY_SYMBOL[symbol].name, count, atomic: BY_SYMBOL[symbol].mass, mass: BY_SYMBOL[symbol].mass * count, percent: BY_SYMBOL[symbol].mass * count / total * 100}));
}
const AVOGADRO = 6.02214076e23;
const gramsToMoles = (g, M) => g / M, molesToGrams = (n, M) => n * M, molesToParticles = n => n * AVOGADRO;
