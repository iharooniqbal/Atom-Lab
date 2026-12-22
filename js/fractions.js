"use strict";
/* Exact fractions, so the equation balancer never suffers rounding errors. */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return {n: n / g, d: d / g}; };
const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d), fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => F(a.n * b.n, a.d * b.d), fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
const fzero = a => a.n === 0;
const FZERO = F(0), FONE = F(1);
function rref(matrix) {                                            // Gauss-Jordan on a matrix of fractions
  const M = matrix.map(r => r.slice()), R = M.length, C = M[0].length, pivots = [];
  let r = 0;
  for (let c = 0; c < C && r < R; c++) {
    let p = r; while (p < R && fzero(M[p][c])) p++;
    if (p === R) continue;
    [M[p], M[r]] = [M[r], M[p]];
    const pv = M[r][c]; M[r] = M[r].map(x => fdiv(x, pv));
    for (let i = 0; i < R; i++) if (i !== r && !fzero(M[i][c])) { const f = M[i][c]; M[i] = M[i].map((x, j) => fsub(x, fmul(f, M[r][j]))); }
    pivots.push(c); r++;
  }
  return {M, pivots};
}
