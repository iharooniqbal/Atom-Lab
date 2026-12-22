"use strict";
/* HTML for each screen. */
const TABS = [["table", "Periodic table"], ["mass", "Molar mass"], ["balance", "Balance"], ["solutions", "pH and solutions"], ["gas", "Gas law"], ["quiz", "Quiz"]];
const PHASES = [["solid", "Solid"], ["liquid", "Liquid"], ["gas", "Gas"], ["unknown", "Unknown"]], BLOCKS = [["s", "s-block"], ["p", "p-block"], ["d", "d-block"], ["f", "f-block"]];
const keyOf = (e, by) => by === "block" ? blockOf(e.z) : by === "phase" ? phaseOf(e.z) : categoryOf(e.z);
const prefix = by => by === "block" ? "b-" : by === "phase" ? "p-" : "c-";
const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;

function bohrSVG(z) {
  const sh = shellCounts(z), c = 120;
  let g = `<circle cx="${c}" cy="${c}" r="16" class="nuc"/><text x="${c}" y="${c + 5}" text-anchor="middle" class="nt">${ELEMENTS[z - 1].symbol}</text>`;
  sh.forEach((n, i) => {
    const r = 28 + i * 13; g += `<circle cx="${c}" cy="${c}" r="${r}" class="orbit"/>`;
    for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n - Math.PI / 2 + i * 0.35; g += `<circle cx="${(c + r * Math.cos(a)).toFixed(1)}" cy="${(c + r * Math.sin(a)).toFixed(1)}" r="3.3" class="elec"/>`; }
  });
  return `<svg viewBox="0 0 240 240" class="bohr" role="img" aria-label="Bohr model of ${ELEMENTS[z - 1].name}: ${sh.join(", ")} electrons in each shell">${g}</svg>`;
}
function detailHTML(z) {
  const e = ELEMENTS[z - 1], cfg = configuration(z), sh = shellCounts(z), g = groupOf(z), cat = categoryOf(z);
  const row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
  const orbitals = cfg.map(o => `${o.n}${o.l}<sup>${o.e}</sup>`).join(" ");
  return `<div class="detail"><div class="elbig c-${cat}"><small>${z}</small><b>${esc(e.symbol)}</b><span>${esc(e.name)}</span><em>${sig(e.mass, 5)}</em></div>
    <div>${bohrSVG(z)}<p class="note">Electrons in each shell: <b>${sh.join(" · ")}</b></p></div>
    <table class="props">${row("Atomic mass", sig(e.mass, 5) + " u")}${row("Category", categoryName(cat))}${row("Group", g === null ? "f-block (no group)" : g)}${row("Period", periodOf(z))}${row("Block", blockOf(z) + "-block")}${row("Phase at 25 °C", phaseOf(z))}
    ${row("Outer-shell electrons", outerElectrons(z))}${row("Configuration", `<span class="cfg">${orbitals}</span>`)}${row("Shorthand", `<span class="cfg">${esc(shorthand(z))}</span>`)}</table></div>`;
}
function tableView(S, ui) {
  const by = S.settings.colorBy, legend = by === "block" ? BLOCKS : by === "phase" ? PHASES : CATEGORIES;
  const hits = ui.q ? findElements(ui.q) : null;
  const cells = ELEMENTS.map(e => {
    const p = position(e.z), key = keyOf(e, by), dim = (ui.filter && key !== ui.filter) || (hits && !hits.includes(e));
    return `<button class="el ${prefix(by)}${key}${dim ? " dim" : ""}${ui.z === e.z ? " sel" : ""}" data-act="pickel" data-z="${e.z}" style="grid-row:${p.row};grid-column:${p.col}" aria-label="${esc(e.name)}, number ${e.z}"><small>${e.z}</small><b>${esc(e.symbol)}</b><i>${esc(e.name)}</i><em>${sig(e.mass, 5)}</em></button>`;
  }).join("");
  return `<section class="card"><div class="bar"><label>Colour by ${sel("colorby", [["category", "Category"], ["block", "Block"], ["phase", "Phase at 25 °C"]], by)}</label>
    <label>Find an element<input id="find" type="search" value="${esc(ui.q)}" placeholder="Name, symbol or number" autocomplete="off"></label></div>
    <div class="legend">${legend.map(([id, l]) => `<button class="lg ${prefix(by)}${id}${ui.filter === id ? " on" : ""}" data-act="filter" data-v="${id}">${esc(l)}</button>`).join("")}</div>
    <div class="pscroll"><div class="ptable">${cells}<span class="fnote" style="grid-row:9;grid-column:1/3">Lanthanides</span><span class="fnote" style="grid-row:10;grid-column:1/3">Actinides</span></div></div></section>
    <section class="card" id="detail">${ui.z ? detailHTML(ui.z) : `<p class="muted">Click any element to see its electrons, configuration and properties.</p>`}</section>`;
}
function massView(S) {
  const ex = ["H2O", "CO2", "NaCl", "C6H12O6", "Ca(OH)2", "Al2(SO4)3", "CuSO4·5H2O", "K4[Fe(CN)6]"];
  return `<section class="card"><label>Chemical formula<input id="formula" type="text" value="${esc(S.settings.formula)}" autocomplete="off" spellcheck="false"></label>
    <div class="chips">${ex.map(f => `<button class="chip" data-act="exformula" data-v="${esc(f)}">${subscripts(f)}</button>`).join("")}</div>
    <p class="note">Capital letter first, then small letters. Brackets and hydrates (a dot then a number) work.</p><div id="massout"></div></section>
    <section class="card"><h2>Grams, moles and particles</h2><div class="bar"><label>Mass (g)<input id="grams" type="number" step="any" min="0" placeholder="e.g. 36"></label><label>Amount (mol)<input id="moles" type="number" step="any" min="0" placeholder="e.g. 2"></label></div><div id="convout" class="muted">Uses the molar mass above. Fill in either box.</div></section>`;
}
function massResult(counts) {
  const M = molarMass(counts), comp = composition(counts);
  return `<div class="big">${sig(M, 6)} <small>g/mol</small></div><div class="scroll"><table class="list"><tr><th>Element</th><th>Atoms</th><th>Atomic mass</th><th>Mass in formula</th><th>Share</th></tr>
    ${comp.map(c => `<tr><td><b>${esc(c.symbol)}</b> ${esc(c.name)}</td><td>${c.count}</td><td>${sig(c.atomic, 5)}</td><td>${sig(c.mass, 5)}</td><td><span class="pbar"><i style="width:${c.percent}%"></i></span>${c.percent.toFixed(2)}%</td></tr>`).join("")}</table></div>`;
}
function balanceView(S) {
  const ex = ["H2 + O2 -> H2O", "Fe + O2 -> Fe2O3", "C3H8 + O2 -> CO2 + H2O", "Al + HCl -> AlCl3 + H2", "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O", "Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O"];
  return `<section class="card"><label>Unbalanced equation<input id="eq" type="text" value="${esc(S.settings.equation)}" autocomplete="off" spellcheck="false"></label>
    <div class="chips">${ex.map(f => `<button class="chip" data-act="exeq" data-v="${esc(f)}">${esc(f)}</button>`).join("")}</div>
    <p class="note">Separate substances with + and use an arrow: -> or →. Charges are not supported.</p><div id="balout"></div></section>`;
}
function balanceResult(res) {
  const letters = "abcdefghijklmnopqrstuvwxyz", eq = res.eq, c = res.coefficients;
  const lines = res.elements.map((el, r) => `${el}: ` + res.matrix[r].map((f, j) => f.n === 0 ? null : `${f.n < 0 ? "−" : "+"} ${Math.abs(f.n) === 1 ? "" : Math.abs(f.n)}${letters[j]}`).filter(Boolean).join(" ").replace(/^\+ /, "") + " = 0").join("\n");
  const check = atomCount(eq, c);
  return `<div class="big eqn">${formatEquation(eq, c, true)}</div>
    <div class="scroll"><table class="list"><tr><th>Element</th><th>Atoms on the left</th><th>Atoms on the right</th><th></th></tr>${check.map(r => `<tr><td>${esc(r.element)}</td><td>${r.left}</td><td>${r.right}</td><td class="ok">✓</td></tr>`).join("")}</table></div>
    <details class="help"><summary>How was this solved?</summary><p>Give every substance a letter for its coefficient (${res.species.map((s, i) => `${letters[i]} = ${subscripts(s.text)}`).join(", ")}). Atoms must balance, so each element gives one equation. Substances on the right count as negative:</p>
    <pre class="code">${esc(lines)}</pre><p>Solving these equations exactly (with fractions, so there is no rounding) gives ${c.map((v, i) => `${letters[i]} = ${v}`).join(", ")}. The coefficients are then scaled to the smallest whole numbers.</p></details>`;
}
function solutionsView(S, ui) {
  const m = ui.phMode, labels = {h: "[H⁺] in mol/L", ph: "pH value", acid: "Acid concentration (mol/L)", base: "Base concentration (mol/L)", weak: "Acid concentration (mol/L)"};
  return `<div class="grid2"><section class="card"><h2>pH calculator</h2><div class="bar"><label>I know ${sel("phmode", [["h", "the [H⁺] concentration"], ["ph", "the pH"], ["acid", "a strong acid"], ["base", "a strong base"], ["weak", "a weak acid (Ka)"]], m)}</label></div>
    <div class="bar"><label>${labels[m]}<input id="phv" type="number" step="any" value="${esc(ui.phv)}"></label>
    ${m === "acid" ? `<label>H⁺ per molecule ${sel("phn", [[1, "1 (HCl, HNO₃)"], [2, "2 (H₂SO₄)"], [3, "3 (H₃PO₄)"]], 1)}</label>` : ""}${m === "base" ? `<label>OH⁻ per unit ${sel("phn", [[1, "1 (NaOH, KOH)"], [2, "2 (Ca(OH)₂)"]], 1)}</label>` : ""}
    ${m === "weak" ? `<label>Ka<input id="phka" type="number" step="any" value="1.8e-5"></label>` : ""}</div>
    ${m === "weak" ? `<div class="chips">${WEAK_ACIDS.map(([n, k]) => `<button class="chip" data-act="ka" data-v="${k}">${esc(n)}</button>`).join("")}</div>` : ""}<div id="phout"></div></section>
  <section class="card"><h2>Molarity</h2><div class="bar"><label>Formula<input id="mf" type="text" value="NaCl" autocomplete="off"></label><label>Mass (g)<input id="mg" type="number" step="any" value="5.85"></label><label>Volume (mL)<input id="mv" type="number" step="any" value="100"></label></div><div id="molout"></div>
    <h2 style="margin-top:22px">Dilution</h2><p class="note">C₁V₁ = C₂V₂. Fill in three boxes and leave one empty. Use the same units for both volumes.</p>
    <div class="bar"><label>C₁ (start)<input id="dc1" type="number" step="any" value="2"></label><label>V₁<input id="dv1" type="number" step="any" value="50"></label><label>C₂ (final)<input id="dc2" type="number" step="any" value="0.5"></label><label>V₂<input id="dv2" type="number" step="any" placeholder="?"></label></div><div id="dilout"></div></section></div>`;
}
function phResult(ph) {
  const s = phSummary(ph);
  return `<div class="big">pH ${sig(s.ph, 4)} <small class="tagph ${s.label}">${s.label}</small></div><div class="phbar" role="img" aria-label="pH scale from 0 to 14"><i style="left:${clamp(s.ph / 14 * 100, 0, 100)}%"></i></div><div class="phlab"><span>0 acid</span><span>7</span><span>14 base</span></div>
    <p class="muted">pOH ${sig(s.poh, 4)} · [H⁺] ${s.h.toExponential(2)} mol/L · [OH⁻] ${s.oh.toExponential(2)} mol/L</p>`;
}
function gasView() {
  return `<section class="card"><h2>Ideal gas law: PV = nRT</h2><p class="note">Fill in three values and leave one box empty. The empty one is calculated.</p>
    <div class="bar"><label>Pressure<span class="two"><input id="gp" type="number" step="any" value="1">${sel("gpu", [["atm", "atm"], ["kPa", "kPa"]], "atm")}</span></label>
    <label>Volume (L)<input id="gv" type="number" step="any" placeholder="?"></label><label>Amount (mol)<input id="gn" type="number" step="any" value="1"></label>
    <label>Temperature<span class="two"><input id="gt" type="number" step="any" value="0">${sel("gtu", [["C", "°C"], ["K", "K"]], "C")}</span></label></div><div id="gasout"></div></section>
    <details class="help"><summary>Good to know</summary><p>R = 0.08206 L·atm/(mol·K). At 0 °C and 1 atm one mole of any ideal gas takes up 22.4 litres. Real gases behave this way best at low pressure and high temperature.</p></details>`;
}
function quizView(S, ui) {
  const q = ui.qq, z = S.quiz, tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="tiles">${tile(z.total ? pct(z.correct, z.total) + "%" : "–", "correct")}${tile(z.total, "questions")}${tile(z.run, "current streak")}${tile(z.best, "best streak")}</div>
  <section class="card"><div class="bar"><label>Quiz ${sel("qkind", QUIZ_KINDS, ui.quizKind)}</label><label>Elements ${sel("qlevel", [["easy", "First 20"], ["medium", "First 54"], ["hard", "All 118"]], ui.quizLevel)}</label></div>
    ${q ? `<h2>${esc(q.question)} <span class="qprompt">${esc(q.prompt)}</span>?</h2><div class="choices">${q.choices.map(c => `<button class="choice ${ui.answered ? (c.value === q.answer ? "right" : c.value === ui.picked ? "wrong" : "") : ""}" data-act="qanswer" data-v="${esc(c.value)}" ${ui.answered ? "disabled" : ""}>${esc(c.label)}</button>`).join("")}</div>
    <p class="status" aria-live="polite">${esc(ui.feedback)}</p><div class="row"><button class="btn pri" data-act="qnext" ${ui.answered ? "" : "disabled"}>Next question</button></div>` : `<p class="muted">Press start to begin.</p><div class="row"><button class="btn pri" data-act="qnext">Start</button></div>`}</section>`;
}
