"use strict";
/* Element quiz: pick the right answer from four. */
const QUIZ_KINDS = [["symbol", "Symbol → name"], ["name", "Name → symbol"], ["number", "Number → name"]];
const QUIZ_LEVELS = {easy: 20, medium: 54, hard: 118};
function quizQuestion(kind, level, rng = Math.random) {
  const pool = ELEMENTS.slice(0, QUIZ_LEVELS[level]), target = pick(pool, rng);
  const options = shuffle([target, ...shuffle(pool.filter(e => e !== target), rng).slice(0, 3)], rng);
  return {kind, level, prompt: kind === "symbol" ? target.symbol : kind === "name" ? target.name : String(target.z),
    question: kind === "symbol" ? "Which element has the symbol" : kind === "name" ? "What is the symbol of" : "Which element has atomic number",
    choices: options.map(e => ({value: e.symbol, label: kind === "name" ? e.symbol : e.name})), answer: target.symbol};
}
const quizCorrect = (q, v) => v === q.answer;
const pct = (c, t) => t ? Math.round(c / t * 100) : 0;
