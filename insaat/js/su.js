export const SIZ = .012, KAZ = .04, YOK = -9;
export class Birikinti {
  constructor(Z, ilk, yer) {
    this.Z = Z; const n = Z.tb.length, { nx, nz } = Z, h = this.h0 = Float64Array.from(ilk), w = new Float64Array(n).fill(1e9), Q = new Yigin(); this.yer = yer;
    for (let k = 0; k < n; k++) { const a = k % nx, b = (k - a) / nx; if (!a || !b || a === nx - 1 || b === nz - 1) { w[k] = h[k]; Q.koy(h[k], k); } }
    while (Q.v.length) { const [v, k] = Q.al(); if (v > w[k]) continue; this.komsu(k, p => { const y = Math.max(h[p], v); if (y < w[p]) { w[p] = y; Q.koy(y, p); } }); }
    this.L = Float64Array.from(w, (v, k) => v - SIZ > h[k] ? v - SIZ : YOK); this.bosalt(0, 0, nx - 1, nz - 1);
  }
  komsu(k, f) { const { nx, nz } = this.Z, a = k % nx, b = (k - a) / nx; if (a) f(k - 1); if (a < nx - 1) f(k + 1); if (b) f(k - nx); if (b < nz - 1) f(k + nx); }
  kazik(k) { return this.yer[k] - this.Z.tb[k] > KAZ; }
  bosalt(a0, b0, a1, b1) {
    const { nx } = this.Z, L = this.L, Q = new Yigin(); let deg = false; for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const k = b * nx + a; if (!this.kazik(k)) continue; if (L[k] !== YOK) { L[k] = YOK; deg = true; } Q.koy(this.Z.tb[k], k); }
    while (Q.v.length) { const [v, k] = Q.al(); this.komsu(k, p => { if (L[p] === YOK || this.kazik(p)) return; const y = Math.max(this.h0[p], v); if (y >= L[p] - 1e-6) return; L[p] = y - this.h0[p] < 1e-4 ? YOK : y; deg = true; Q.koy(y, p); }); } return deg;
  }
  derin(k) { const Z = this.Z, h = Z.tb[k] + Z.gv[k]; if (this.kazik(k)) return -.05; let l = this.L[k]; if (l === YOK) this.komsu(k, p => { l = Math.max(l, this.L[p]); }); return l === YOK ? -.05 : Math.max(-.05, l - h); }
}
class Yigin { constructor() { this.v = []; } koy(y, k) { const q = this.v; let i = q.length; q.push([y, k]); while (i) { const p = (i - 1) >> 1; if (q[p][0] <= q[i][0]) break; [q[p], q[i]] = [q[i], q[p]]; i = p; } } al() { const q = this.v, t = q[0], s = q.pop(); if (q.length) { q[0] = s; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= q.length) break; if (a + 1 < q.length && q[a + 1][0] < q[a][0]) a++; if (q[i][0] <= q[a][0]) break; [q[a], q[i]] = [q[i], q[a]]; i = a; } } return t; } }
