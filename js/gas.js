"use strict";
/* Ideal gas law: P × V = n × R × T, with pressure in atm, volume in litres, amount in moles and temperature in kelvin. */
const R = 0.082057366;
function solveGas({P, V, n, T}) {
  const vals = {P, V, n, T}, bad = Object.keys(vals).filter(k => !(Number.isFinite(vals[k]) && vals[k] > 0));
  if (bad.length !== 1) throw new Error("Leave exactly one box empty and fill in the other three with numbers above zero.");
  const m = bad[0], value = m === "P" ? n * R * T / V : m === "V" ? n * R * T / P : m === "n" ? P * V / (R * T) : P * V / (n * R);
  return {missing: m, value};
}
const cToK = c => c + 273.15, kToC = k => k - 273.15, atmToKpa = p => p * 101.325, kpaToAtm = k => k / 101.325;
const molarVolume = (T = 273.15, P = 1) => R * T / P;               // litres per mole
