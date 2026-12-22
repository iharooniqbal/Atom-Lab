"use strict";
/* Tabs, live calculations and the quiz. */
let S = load();
const ui = {z: null, q: "", filter: null, phMode: "h", phv: "0.001", qq: null, answered: false, picked: null, feedback: "", quizKind: "symbol", quizLevel: "easy"};
const app = $("#app");
const route = () => location.hash.replace(/^#\/?/, "") || "table";
const persist = () => { if (!save(S) && !persist.warned) { persist.warned = true; toast("Your browser blocks saving. Your score will reset when you leave."); } };
const num = id => { const el = $("#" + id); return el && el.value.trim() !== "" ? parseFloat(el.value) : NaN; };
const bad = msg => `<p class="msg">${esc(msg)}</p>`;

function render() {
  const rt = route();
  document.querySelectorAll(".nav a").forEach(a => a.setAttribute("aria-current", String(a.dataset.r === rt)));
  app.innerHTML = rt === "mass" ? massView(S) : rt === "balance" ? balanceView(S) : rt === "solutions" ? solutionsView(S, ui) : rt === "gas" ? gasView() : rt === "quiz" ? quizView(S, ui) : tableView(S, ui);
  if (rt === "mass") { updateMass(); } else if (rt === "balance") updateBalance(); else if (rt === "solutions") { updatePh(); updateMolarity(); updateDilution(); } else if (rt === "gas") updateGas();
}
addEventListener("hashchange", render);

/* ---------- calculators ---------- */
let massCounts = null;
function updateMass() {
  const out = $("#massout"); if (!out) return;
  try { massCounts = parseFormula($("#formula").value); out.innerHTML = massResult(massCounts); S.settings.formula = $("#formula").value; persist(); }
  catch (e) { massCounts = null; out.innerHTML = bad(e.message); }
  updateConv();
}
function updateConv() {
  const out = $("#convout"); if (!out) return;
  if (!massCounts) { out.textContent = "Enter a valid formula first."; return; }
  const M = molarMass(massCounts), g = num("grams"), n = num("moles"), field = document.activeElement && document.activeElement.id;
  const mol = field === "moles" && Number.isFinite(n) ? n : Number.isFinite(g) ? gramsToMoles(g, M) : n;
  if (!Number.isFinite(mol)) { out.textContent = "Uses the molar mass above. Fill in either box."; return; }
  const grams = field === "moles" || !Number.isFinite(g) ? molesToGrams(mol, M) : g;
  out.innerHTML = `<b>${sig(grams, 5)} g</b> = <b>${sig(mol, 5)} mol</b> = <b>${molesToParticles(mol).toExponential(3)}</b> molecules or formula units`;
}
function updateBalance() {
  const out = $("#balout"); if (!out) return;
  try { out.innerHTML = balanceResult(balanceText($("#eq").value)); S.settings.equation = $("#eq").value; persist(); } catch (e) { out.innerHTML = bad(e.message); }
}
function updatePh() {
  const out = $("#phout"); if (!out) return;
  const v = num("phv"), m = ui.phMode, n = num("phn") || 1;
  if (!Number.isFinite(v)) { out.innerHTML = `<p class="muted">Enter a number.</p>`; return; }
  try {
    const ph = m === "h" ? phFromH(v) : m === "ph" ? v : m === "acid" ? strongAcidPh(v, n) : m === "base" ? strongBasePh(v, n) : weakAcidPh(v, num("phka"));
    if (!Number.isFinite(ph)) throw new Error("Check the numbers. Concentrations must be above zero.");
    out.innerHTML = phResult(ph);
  } catch (e) { out.innerHTML = bad(e.message); }
}
function updateMolarity() {
  const out = $("#molout"); if (!out) return;
  try { const M = molarMass(parseFormula($("#mf").value)), g = num("mg"), mL = num("mv"); if (!Number.isFinite(g) || !Number.isFinite(mL)) throw new Error("Enter the mass and the volume."); const mol = gramsToMoles(g, M);
    out.innerHTML = `<div class="big">${sig(molarity(mol, mL / 1000), 4)} <small>mol/L</small></div><p class="muted">${sig(mol, 4)} mol of a substance with molar mass ${sig(M, 5)} g/mol in ${sig(mL, 4)} mL</p>`; }
  catch (e) { out.innerHTML = bad(e.message); }
}
function updateDilution() {
  const out = $("#dilout"); if (!out) return;
  try { const r = dilution({c1: num("dc1"), v1: num("dv1"), c2: num("dc2"), v2: num("dv2")}), name = {c1: "C₁", v1: "V₁", c2: "C₂", v2: "V₂"}[r.missing];
    out.innerHTML = `<div class="big">${name} = ${sig(r.value, 4)}</div>${r.missing === "v2" ? `<p class="muted">Add ${sig(r.value - num("dv1"), 4)} of solvent to the ${sig(num("dv1"), 4)} you started with.</p>` : ""}`; }
  catch (e) { out.innerHTML = bad(e.message); }
}
function updateGas() {
  const out = $("#gasout"); if (!out) return;
  const pu = $("#gpu").value, tu = $("#gtu").value, p = num("gp"), t = num("gt");
  const P = pu === "kPa" ? kpaToAtm(p) : p, T = tu === "C" ? cToK(t) : t;
  try {
    const r = solveGas({P, V: num("gv"), n: num("gn"), T});
    const text = r.missing === "P" ? `${sig(pu === "kPa" ? atmToKpa(r.value) : r.value, 5)} ${pu}` : r.missing === "V" ? `${sig(r.value, 5)} L` : r.missing === "n" ? `${sig(r.value, 5)} mol` : tu === "C" ? `${sig(kToC(r.value), 5)} °C (${sig(r.value, 5)} K)` : `${sig(r.value, 5)} K`;
    out.innerHTML = `<div class="big">${{P: "Pressure", V: "Volume", n: "Amount", T: "Temperature"}[r.missing]} = ${text}</div>`;
  } catch (e) { out.innerHTML = bad(Number.isFinite(T) && T <= 0 && tu === "C" ? "That temperature is at or below absolute zero." : e.message); }
}

/* ---------- quiz ---------- */
function nextQuestion() { ui.qq = quizQuestion(ui.quizKind, ui.quizLevel); ui.answered = false; ui.picked = null; ui.feedback = ""; render(); }
function answerQuiz(v) {
  const q = ui.qq, ok = quizCorrect(q, v); recordQuiz(S, ok); persist(); ui.answered = true; ui.picked = v;
  const e = BY_SYMBOL[q.answer]; ui.feedback = (ok ? "Correct! " : "Not quite. ") + `${e.name} (${e.symbol}) is element ${e.z}, ${categoryName(categoryOf(e.z)).toLowerCase()}.`; render();
}

/* ---------- events ---------- */
app.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  if (a === "pickel") { ui.z = +b.dataset.z; render(); const d = $("#detail"); if (d && innerWidth < 900) d.scrollIntoView({behavior: "smooth", block: "nearest"}); }
  else if (a === "filter") { ui.filter = ui.filter === v ? null : v; render(); }
  else if (a === "exformula") { $("#formula").value = v; updateMass(); }
  else if (a === "exeq") { $("#eq").value = v; updateBalance(); }
  else if (a === "ka") { $("#phka").value = v; updatePh(); }
  else if (a === "qnext") nextQuestion();
  else if (a === "qanswer") answerQuiz(v);
});
app.addEventListener("input", e => {
  const id = e.target.id;
  if (id === "find") { ui.q = e.target.value; const pos = e.target.selectionStart; render(); const f = $("#find"); f.focus(); f.setSelectionRange(pos, pos); }
  else if (id === "formula") updateMass();
  else if (id === "grams") { $("#moles").value = ""; updateConv(); } else if (id === "moles") { $("#grams").value = ""; updateConv(); }
  else if (id === "eq") updateBalance();
  else if (["phv", "phn", "phka"].includes(id)) updatePh();
  else if (["mf", "mg", "mv"].includes(id)) updateMolarity();
  else if (["dc1", "dv1", "dc2", "dv2"].includes(id)) updateDilution();
  else if (["gp", "gv", "gn", "gt"].includes(id)) updateGas();
});
app.addEventListener("change", e => {
  const id = e.target.id, v = e.target.value;
  if (id === "colorby") { S.settings.colorBy = v; ui.filter = null; persist(); render(); }
  else if (id === "phmode") { ui.phMode = v; ui.phv = {h: "0.001", ph: "7", acid: "0.01", base: "0.01", weak: "0.1"}[v]; render(); }
  else if (["phn"].includes(id)) updatePh();
  else if (id === "gpu" || id === "gtu") updateGas();
  else if (id === "qkind") { ui.quizKind = v; ui.qq = null; ui.answered = false; render(); }
  else if (id === "qlevel") { ui.quizLevel = v; ui.qq = null; ui.answered = false; render(); }
});
try { const t = localStorage.getItem("atomlab:theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* ignore */ }
$("#tg").addEventListener("click", () => {
  const el = document.documentElement, dark = el.dataset.theme === "dark" || (!el.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches), n = dark ? "light" : "dark";
  el.dataset.theme = n; try { localStorage.setItem("atomlab:theme", n); } catch (e) { /* ignore */ }
});
render();
