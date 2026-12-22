// Run with: node tests/run.js   (no packages needed)
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const ctx = {document: {querySelector: () => null}, console, Math, Date, JSON};
vm.createContext(ctx);
for (const f of ["util", "fractions", "elements-data", "elements", "config", "formula", "balance", "solutions", "gas", "quiz", "storage", "views"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f + ".js"), "utf8"), ctx, {filename: f});
const run = c => vm.runInContext(c, ctx);
const J = c => JSON.parse(run(`JSON.stringify(${c})`));
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok  " + name); };
const bal = s => J(`(()=>{const r=balanceText(${JSON.stringify(s)});return {c:r.coefficients,text:r.text,ok:isBalanced(r.eq,r.coefficients)}})()`);

t("exact fractions", () => { assert.deepStrictEqual(J("fadd(F(1,2),F(1,3))"), {n: 5, d: 6}); assert.deepStrictEqual(J("F(6,-8)"), {n: -3, d: 4}); assert.deepStrictEqual(J("fdiv(F(1,2),F(1,4))"), {n: 2, d: 1}); assert.strictEqual(run("lcm(4,6)"), 12); assert.strictEqual(run("gcd(-12,18)"), 6); });
t("rref finds pivots of a fraction matrix", () => { const r = J("rref([[F(1),F(2),F(3)],[F(2),F(4),F(7)]])"); assert.deepStrictEqual(r.pivots, [0, 2]); });
t("118 elements, unique symbols, sensible numbers", () => { assert.strictEqual(run("ELEMENTS.length"), 118); assert.strictEqual(run("new Set(ELEMENTS.map(e=>e.symbol)).size"), 118); assert.strictEqual(run("new Set(ELEMENTS.map(e=>e.name)).size"), 118); assert.ok(run("ELEMENTS.every(e=>e.mass>0&&e.z>=1&&/^[A-Z][a-z]{0,2}$/.test(e.symbol))")); });
t("well-known elements are where they should be", () => { assert.strictEqual(run("BY_SYMBOL.Fe.z"), 26); assert.strictEqual(run("BY_SYMBOL.Au.z"), 79); assert.strictEqual(run("ELEMENTS[0].name"), "Hydrogen"); assert.strictEqual(run("ELEMENTS[117].symbol"), "Og"); assert.strictEqual(run("BY_SYMBOL.U.z"), 92); near(run("BY_SYMBOL.C.mass"), 12.011, 0.001); });
t("periods", () => { assert.deepStrictEqual(J("[1,3,11,19,37,55,87,10,18,36,54,86,118].map(periodOf)"), [1, 2, 3, 4, 5, 6, 7, 2, 3, 4, 5, 6, 7]); });
t("table positions", () => {
  const p = s => J(`position(BY_SYMBOL.${s}.z)`);
  assert.deepStrictEqual([p("H"), p("He"), p("Li"), p("B"), p("Ne"), p("Fe"), p("Zn"), p("Ga"), p("Kr")], [{row: 1, col: 1}, {row: 1, col: 18}, {row: 2, col: 1}, {row: 2, col: 13}, {row: 2, col: 18}, {row: 4, col: 8}, {row: 4, col: 12}, {row: 4, col: 13}, {row: 4, col: 18}]);
  assert.deepStrictEqual([p("Cs"), p("Ba"), p("La"), p("Ce"), p("Yb"), p("Lu"), p("Hf"), p("Rn")], [{row: 6, col: 1}, {row: 6, col: 2}, {row: 9, col: 3}, {row: 9, col: 4}, {row: 9, col: 16}, {row: 6, col: 3}, {row: 6, col: 4}, {row: 6, col: 18}]);
  assert.deepStrictEqual([p("Fr"), p("Ac"), p("No"), p("Lr"), p("Rf"), p("Og")], [{row: 7, col: 1}, {row: 10, col: 3}, {row: 10, col: 16}, {row: 7, col: 3}, {row: 7, col: 4}, {row: 7, col: 18}]);
});
t("every element has its own square on the table", () => assert.ok(run("(()=>{const seen=new Set();return ELEMENTS.every(e=>{const p=position(e.z),k=p.row+','+p.col;if(seen.has(k))return false;seen.add(k);return p.row>=1&&p.row<=10&&p.col>=1&&p.col<=18})})()")));
t("groups and blocks", () => { assert.deepStrictEqual(J("['Fe','Zn','Cl','He','Na','Lu','La','Pb'].map(s=>groupOf(BY_SYMBOL[s].z))"), [8, 12, 17, 18, 1, 3, null, 14]); assert.deepStrictEqual(J("['Na','He','Cl','Fe','Ce','Lu','Zn','Ga'].map(s=>blockOf(BY_SYMBOL[s].z))"), ["s", "s", "p", "d", "f", "d", "d", "p"]); });
t("block sizes: s 14, p 36, d 40, f 28", () => { const c = J("ELEMENTS.reduce((a,e)=>{const b=blockOf(e.z);a[b]=(a[b]||0)+1;return a},{})"); assert.deepStrictEqual(c, {s: 14, p: 36, d: 40, f: 28}); });
t("categories", () => {
  const cat = J("Object.fromEntries(['Na','Ca','Fe','Zn','Al','Si','C','Cl','At','Ar','Og','Ce','Lu','U','Lr','Pb','Nh','Ts','H','Ge'].map(s=>[s,categoryOf(BY_SYMBOL[s].z)]))");
  assert.deepStrictEqual(cat, {Na: "alkali", Ca: "alkaline", Fe: "transition", Zn: "transition", Al: "post", Si: "metalloid", C: "nonmetal", Cl: "halogen", At: "halogen", Ar: "noble", Og: "noble", Ce: "lanthanide", Lu: "lanthanide", U: "actinide", Lr: "actinide", Pb: "post", Nh: "post", Ts: "halogen", H: "nonmetal", Ge: "metalloid"});
});
t("category counts", () => { const c = J("ELEMENTS.reduce((a,e)=>{const k=categoryOf(e.z);a[k]=(a[k]||0)+1;return a},{})"); assert.deepStrictEqual([c.alkali, c.alkaline, c.noble, c.halogen, c.lanthanide, c.actinide, c.metalloid], [6, 6, 7, 6, 15, 15, 6]); assert.strictEqual(Object.values(c).reduce((a, b) => a + b), 118); });
t("phases at room temperature", () => assert.deepStrictEqual(J("['Hg','Br','O','Fe','H','Cl','Og','Ga'].map(s=>phaseOf(BY_SYMBOL[s].z))"), ["liquid", "liquid", "gas", "solid", "gas", "gas", "unknown", "solid"]));
t("finding elements by number, symbol and name", () => { assert.strictEqual(run('findElements("26")[0].symbol'), "Fe"); assert.strictEqual(run('findElements("gold")[0].symbol'), "Au"); assert.strictEqual(run('findElements("fe")[0].name'), "Iron"); assert.deepStrictEqual(J('findElements("zzz")'), []); assert.deepStrictEqual(J('findElements("")'), []); });
t("electron configurations of familiar atoms", () => {
  const f = z => run(`fmtOrbitals(configuration(${z}))`);
  assert.strictEqual(f(11), "1s2 2s2 2p6 3s1"); assert.strictEqual(f(26), "1s2 2s2 2p6 3s2 3p6 3d6 4s2"); assert.strictEqual(f(8), "1s2 2s2 2p4"); assert.strictEqual(f(1), "1s1");
});
t("shorthand with the noble-gas core", () => { assert.deepStrictEqual(J("[1,2,3,11,26,24,29,46,79,57,64,92,103,10,18].map(shorthand)"), ["1s1", "1s2", "[He] 2s1", "[Ne] 3s1", "[Ar] 3d6 4s2", "[Ar] 3d5 4s1", "[Ar] 3d10 4s1", "[Kr] 4d10", "[Xe] 4f14 5d10 6s1", "[Xe] 5d1 6s2", "[Xe] 4f7 5d1 6s2", "[Rn] 5f3 6d1 7s2", "[Rn] 5f14 7s2 7p1", "[He] 2s2 2p6", "[Ne] 3s2 3p6"]); });
t("the electrons always add up to the atomic number, for all 118", () => assert.ok(run("ELEMENTS.every(e=>configuration(e.z).reduce((s,o)=>s+o.e,0)===e.z)")));
t("no orbital is overfilled", () => assert.ok(run("ELEMENTS.every(e=>configuration(e.z).every(o=>o.e<=CAPACITY[o.l]))")));
t("electrons per shell", () => { assert.deepStrictEqual(J("[11,26,17,79,24,118].map(shellCounts)"), [[2, 8, 1], [2, 8, 14, 2], [2, 8, 7], [2, 8, 18, 32, 18, 1], [2, 8, 13, 1], [2, 8, 18, 32, 32, 18, 8]]); assert.deepStrictEqual(J("[17,11,18,2,6].map(outerElectrons)"), [7, 1, 8, 2, 4]); });
t("formulas: simple, brackets, hydrates and nested brackets", () => {
  assert.deepStrictEqual(J('parseFormula("H2O")'), {H: 2, O: 1}); assert.deepStrictEqual(J('parseFormula("Ca(OH)2")'), {Ca: 1, O: 2, H: 2}); assert.deepStrictEqual(J('parseFormula("Al2(SO4)3")'), {Al: 2, S: 3, O: 12});
  assert.deepStrictEqual(J('parseFormula("CuSO4·5H2O")'), {Cu: 1, S: 1, O: 9, H: 10}); assert.deepStrictEqual(J('parseFormula("K4[Fe(CN)6]")'), {K: 4, Fe: 1, C: 6, N: 6}); assert.deepStrictEqual(J('parseFormula("CuSO4.5H2O")'), {Cu: 1, S: 1, O: 9, H: 10});
});
t("formulas: Co is cobalt, CO is carbon monoxide", () => { assert.deepStrictEqual(J('parseFormula("Co")'), {Co: 1}); assert.deepStrictEqual(J('parseFormula("CO")'), {C: 1, O: 1}); assert.deepStrictEqual(J('parseFormula("NaCl")'), {Na: 1, Cl: 1}); });
t("formula mistakes get a clear message", () => { for (const [f, re] of [["Xx2", /not an element/], ["H2O)", /closing bracket/], ["(H2O", /opening bracket/], ["", /Type a formula/], ["2H2O", /Remove the number/], ["H2O#", /Unexpected/], ["h2o", /Unexpected|not an element/], ["CuSO4.", /missing/]]) assert.throws(() => run(`parseFormula(${JSON.stringify(f)})`), re, f); });
t("molar masses", () => { for (const [f, m] of [["H2O", 18.015], ["CO2", 44.009], ["NaCl", 58.44], ["C6H12O6", 180.156], ["Ca(OH)2", 74.092], ["CuSO4·5H2O", 249.677], ["H2SO4", 98.079]]) near(run(`molarMass(parseFormula(${JSON.stringify(f)}))`), m, 0.01); });
t("composition adds to 100 percent", () => { near(run('composition(parseFormula("Al2(SO4)3")).reduce((s,c)=>s+c.percent,0)'), 100, 1e-9); near(run('composition(parseFormula("H2O")).find(c=>c.symbol==="O").percent'), 88.81, 0.01); });
t("mole conversions", () => { near(run("gramsToMoles(36,18.015)"), 1.9983, 0.001); near(run("molesToGrams(2,18.015)"), 36.03, 0.001); near(run("molesToParticles(2)") / 1e24, 1.2044, 0.001); });
t("balance: the classic examples", () => {
  assert.deepStrictEqual(bal("H2 + O2 -> H2O").c, [2, 1, 2]); assert.deepStrictEqual(bal("Fe + O2 -> Fe2O3").c, [4, 3, 2]); assert.deepStrictEqual(bal("C3H8 + O2 -> CO2 + H2O").c, [1, 5, 3, 4]);
  assert.deepStrictEqual(bal("Al + HCl -> AlCl3 + H2").c, [2, 6, 2, 3]); assert.deepStrictEqual(bal("Na + H2O -> NaOH + H2").c, [2, 2, 2, 1]); assert.deepStrictEqual(bal("NH3 + O2 -> NO + H2O").c, [4, 5, 4, 6]);
});
t("balance: harder equations with brackets and many substances", () => {
  assert.deepStrictEqual(bal("KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O").c, [2, 16, 2, 2, 5, 8]); assert.deepStrictEqual(bal("Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O").c, [3, 2, 1, 6]);
  assert.deepStrictEqual(bal("C2H5OH + O2 -> CO2 + H2O").c, [1, 3, 2, 3]); assert.deepStrictEqual(bal("Al2(SO4)3 + NaOH -> Al(OH)3 + Na2SO4").c, [1, 6, 2, 3]); assert.deepStrictEqual(bal("C6H12O6 + O2 -> CO2 + H2O").c, [1, 6, 6, 6]);
});
t("balance: output text and atom check", () => { const r = bal("H2 + O2 -> H2O"); assert.strictEqual(r.text, "2 H2 + O2 → 2 H2O"); assert.ok(r.ok); for (const e of ["Fe + O2 -> Fe2O3", "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O", "C3H8 + O2 -> CO2 + H2O"]) assert.ok(bal(e).ok, e); });
t("balance: ignores coefficients you typed and accepts other arrows", () => { assert.deepStrictEqual(bal("N2 + 3H2 -> 2NH3").c, [1, 3, 2]); assert.deepStrictEqual(bal("H2 + O2 → H2O").c, [2, 1, 2]); assert.deepStrictEqual(bal("H2 + O2 = H2O").c, [2, 1, 2]); });
t("balance: sensible errors", () => { for (const [e, re] of [["H2 -> O2", /only one side/], ["H2 + O2", /arrow/], ["Xx + O2 -> XxO", /not an element/], ["H2 + O2 -> H2O + H2O2", /more than one independent/], ["H2O -> ", /arrow|Each side/]]) assert.throws(() => run(`balanceText(${JSON.stringify(e)})`), re, e); });
t("balance: an equation that is already balanced stays the same", () => assert.deepStrictEqual(bal("2 H2 + O2 -> 2 H2O").c, [2, 1, 2]));
t("pH basics", () => { near(run("phFromH(1e-3)"), 3); near(run("hFromPh(2)"), 0.01); assert.throws(() => run("phFromH(0)"), /above zero/); const s = J("phSummary(7)"); assert.deepStrictEqual([s.poh, s.label], [7, "neutral"]); assert.strictEqual(run("phSummary(3).label"), "acidic"); assert.strictEqual(run("phSummary(11).label"), "basic"); });
t("strong acids and bases", () => { near(run("strongAcidPh(0.01)"), 2, 0.001); near(run("strongAcidPh(0.005,2)"), 2, 0.001); near(run("strongBasePh(0.01)"), 12, 0.001); near(run("strongBasePh(0.005,2)"), 12, 0.001); near(run("strongAcidPh(1e-8)"), 6.98, 0.01); });
t("weak acids and bases", () => { near(run("weakAcidPh(0.1,1.8e-5)"), 2.875, 0.005); near(run("weakBasePh(0.1,1.8e-5)"), 11.125, 0.005); assert.ok(run("weakAcidPh(0.1,1e-3)<weakAcidPh(0.1,1e-6)")); });
t("molarity and dilution", () => {
  near(run("molarity(0.5,2)"), 0.25); assert.throws(() => run("molarity(1,0)"), /above zero/);
  assert.deepStrictEqual(J("dilution({c1:2,v1:50,c2:0.5,v2:NaN})"), {missing: "v2", value: 200}); near(run("dilution({c1:NaN,v1:50,c2:0.5,v2:200}).value"), 2); near(run("dilution({c1:2,v1:NaN,c2:0.5,v2:200}).value"), 50);
  assert.throws(() => run("dilution({c1:1,v1:1,c2:1,v2:1})"), /exactly three/); assert.throws(() => run("dilution({c1:NaN,v1:NaN,c2:1,v2:1})"), /exactly three/);
});
t("gas law: molar volume and every unknown", () => { near(run("solveGas({P:1,V:NaN,n:1,T:273.15}).value"), 22.414, 0.01); near(run("solveGas({P:NaN,V:10,n:2,T:300}).value"), 4.923, 0.001); near(run("solveGas({P:2,V:10,n:NaN,T:300}).value"), 0.8124, 0.001); near(run("solveGas({P:2,V:10,n:1,T:NaN}).value"), 243.7, 0.1); near(run("molarVolume()"), 22.414, 0.01); });
t("gas law: input checks and unit conversion", () => { assert.throws(() => run("solveGas({P:1,V:1,n:1,T:1})"), /exactly one box/); assert.throws(() => run("solveGas({P:NaN,V:NaN,n:1,T:1})"), /exactly one box/); assert.throws(() => run("solveGas({P:-1,V:NaN,n:1,T:1})"), /exactly one box/); near(run("cToK(25)"), 298.15); near(run("kToC(0)"), -273.15); near(run("atmToKpa(1)"), 101.325); near(run("kpaToAtm(202.65)"), 2); });
t("quiz questions are well formed and repeatable", () => { for (const k of ["symbol", "name", "number"]) for (const l of ["easy", "medium", "hard"]) for (let s = 1; s <= 15; s++) { const q = J(`quizQuestion("${k}","${l}",mulberry32(${s}))`); assert.strictEqual(new Set(q.choices.map(c => c.value)).size, 4); assert.ok(q.choices.some(c => c.value === q.answer)); if (l === "easy") assert.ok(run(`ELEMENTS.slice(0,20).some(e=>e.symbol==="${q.answer}")`)); } assert.strictEqual(run('JSON.stringify(quizQuestion("symbol","hard",mulberry32(4)))'), run('JSON.stringify(quizQuestion("symbol","hard",mulberry32(4)))')); });
t("quiz labels match the question type", () => { const a = J('quizQuestion("name","easy",mulberry32(2))'); assert.ok(a.choices.every(c => c.label === c.value)); const b = J('quizQuestion("symbol","easy",mulberry32(2))'); assert.ok(b.choices.every(c => run(`BY_SYMBOL.${c.value}.name`) === c.label)); assert.strictEqual(b.prompt, b.answer); });
t("quiz scoring and storage", () => { assert.strictEqual(run('quizCorrect({answer:"Fe"},"Fe")'), true); assert.strictEqual(run("pct(3,4)"), 75); assert.deepStrictEqual(J('(()=>{const S=blank();[true,true,false,true].forEach(o=>recordQuiz(S,o));return S.quiz})()'), {total: 4, correct: 3, run: 1, best: 2}); });
t("table drawing: 118 elements, legend and a detail panel", () => {
  const S = "{settings:{colorBy:'category'}}", ui = "{q:'',filter:null,z:26}";
  const h = run(`tableView(${S},${ui})`); assert.strictEqual((h.match(/data-act="pickel"/g) || []).length, 118); assert.strictEqual((h.match(/class="lg /g) || []).length, 10); assert.ok(h.includes("grid-row:9;grid-column:3")); assert.ok(h.includes("Iron") && h.includes("[Ar] 3d6 4s2") && h.includes("2 · 8 · 14 · 2"));
});
t("table filter and search dim the other elements", () => { const dim = (S, ui) => (run(`tableView(${S},${ui})`).match(/ dim"/g) || []).length; assert.strictEqual(dim("{settings:{colorBy:'category'}}", "{q:'',filter:'noble',z:null}"), 111); assert.strictEqual(dim("{settings:{colorBy:'block'}}", "{q:'',filter:'f',z:null}"), 90); assert.strictEqual(dim("{settings:{colorBy:'phase'}}", "{q:'iron',filter:null,z:null}"), 117); });
t("Bohr model draws one dot per electron", () => { for (const z of [1, 11, 26, 79, 118]) assert.strictEqual((run(`bohrSVG(${z})`).match(/class="elec"/g) || []).length, z); });
t("result panels", () => { const m = run('massResult(parseFormula("H2O"))'); assert.ok(m.includes("18.015") && m.includes("88.81%")); const b = run('balanceResult(balanceText("H2 + O2 -> H2O"))'); assert.ok(b.includes("2 H<sub>2</sub>") && (b.match(/✓/g) || []).length === 2 && b.includes("H: ")); const p = run("phResult(3)"); assert.ok(p.includes("pH 3") && p.includes("acidic")); });
t("subscripts helper", () => assert.strictEqual(run('subscripts("Ca3(PO4)2")'), "Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub>"));
console.log(`\n${n} tests passed`);
