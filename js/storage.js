"use strict";
/* Saves your quiz score and settings in the browser. */
const KEY = "atomlab:v1";
let memory = null;
const blank = () => ({quiz: {total: 0, correct: 0, run: 0, best: 0}, settings: {colorBy: "category", formula: "C6H12O6", equation: "C3H8 + O2 -> CO2 + H2O"}});
function load() {
  try { const t = localStorage.getItem(KEY); if (t) { const s = JSON.parse(t), b = blank(); return {...b, ...s, quiz: {...b.quiz, ...s.quiz}, settings: {...b.settings, ...s.settings}}; } } catch (e) { /* ignore */ }
  return memory || blank();
}
function save(s) { memory = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
function recordQuiz(S, ok) {
  const q = S.quiz; q.total++;
  if (ok) { q.correct++; q.run++; q.best = Math.max(q.best, q.run); } else q.run = 0;
}
