"use strict";
/* Acids, bases and solutions at 25 °C (pH + pOH = 14). */
const KW = 1e-14;
function phFromH(h) { if (!(h > 0)) throw new Error("The concentration must be above zero."); return -Math.log10(h); }
const hFromPh = ph => Math.pow(10, -ph);
const strongAcidPh = (conc, protons = 1) => { const C = conc * protons; return phFromH(C / 2 + Math.sqrt(C * C / 4 + KW)); };   // includes the water's own H+
const strongBasePh = (conc, hydroxides = 1) => { const C = conc * hydroxides, oh = C / 2 + Math.sqrt(C * C / 4 + KW); return 14 + Math.log10(oh); };
const weakAcidPh = (conc, Ka) => phFromH((-Ka + Math.sqrt(Ka * Ka + 4 * Ka * conc)) / 2);       // solves x² / (C − x) = Ka exactly
const weakBasePh = (conc, Kb) => 14 + Math.log10((-Kb + Math.sqrt(Kb * Kb + 4 * Kb * conc)) / 2);
const phLabel = ph => ph < 6.95 ? "acidic" : ph > 7.05 ? "basic" : "neutral";
function phSummary(ph) { return {ph, poh: 14 - ph, h: hFromPh(ph), oh: hFromPh(14 - ph), label: phLabel(ph)}; }
const molarity = (moles, litres) => { if (!(litres > 0)) throw new Error("The volume must be above zero."); return moles / litres; };
function dilution({c1, v1, c2, v2}) {                               // C1·V1 = C2·V2: leave one value out and it is found
  const vals = {c1, v1, c2, v2}, bad = Object.keys(vals).filter(k => !(Number.isFinite(vals[k]) && vals[k] > 0));
  if (bad.length !== 1) throw new Error("Fill in exactly three of the four boxes with numbers above zero.");
  const m = bad[0], value = m === "c1" ? c2 * v2 / v1 : m === "v1" ? c2 * v2 / c1 : m === "c2" ? c1 * v1 / v2 : c1 * v1 / c2;
  return {missing: m, value};
}
const WEAK_ACIDS = [["Acetic acid (vinegar)", 1.8e-5], ["Hydrofluoric acid", 6.8e-4], ["Formic acid", 1.8e-4], ["Carbonic acid (1st)", 4.3e-7], ["Hypochlorous acid", 3e-8]];
