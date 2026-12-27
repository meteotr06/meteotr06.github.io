import { RAD, sinir } from './hesap.js';
import { TOPRAK } from '../veri/makine.js';
export const TAN = Math.tan(TOPRAK.yigilma * RAD);
const KOM = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, -1, Math.SQRT2]];
export class Izgara {
  constructor(x0, z0, nx, nz, c, duvar = null) {
    Object.assign(this, { x0, z0, nx, nz, c, duvar, A: c * c });
    const n = nx * nz;
    this.tb = new Float64Array(n); this.gv = new Float64Array(n);
    this.taze = new Float32Array(n);
    this.puruz = new Float32Array(n).fill(1);
    this.tan = TAN; this.km = null;   this.sonB = 0; this.sonG = 0; this.sonK = 0; this.tur = 0; this.tasan = [];
    this.akt = [1e9, 1e9, -1, -1]; this.kir = [0, 0, nx - 1, nz - 1]; this.ince = [1e9, 1e9, -1, -1];
  }
  i(x, z) { const a = Math.floor((x - this.x0) / this.c), b = Math.floor((z - this.z0) / this.c); return a < 0 || b < 0 || a >= this.nx || b >= this.nz ? -1 : b * this.nx + a; }
  h(k) { return this.tb[k] + this.gv[k]; }
  yuk(x, z) { const k = this.i(x, z); return k < 0 ? 0 : this.tb[k] + this.gv[k]; }
  isaretle(k, p = 1) { const a = k % this.nx, b = (k - a) / this.nx; for (const r of [this.akt, this.kir]) { if (a - p < r[0]) r[0] = Math.max(0, a - p); if (b - p < r[1]) r[1] = Math.max(0, b - p); if (a + p > r[2]) r[2] = Math.min(this.nx - 1, a + p); if (b + p > r[3]) r[3] = Math.min(this.nz - 1, b + p); } }
  kes(k, y) {
    this.sonB = this.sonG = this.sonK = 0; let d = this.tb[k] + this.gv[k] - y; if (d <= 1e-9) return false;
    const g = Math.min(d, this.gv[k]); if (this.km && g > 0) { const q = this.km[k] * g / this.gv[k]; this.km[k] -= q; this.sonK = q * this.A; } this.gv[k] -= g; d -= g; this.sonG = g * this.A;
    if (d > 0) { this.tb[k] -= d; this.sonB = d * this.A; }
    this.taze[k] = 1; this.isaretle(k); const a = k % this.nx, b = (k - a) / this.nx, r = this.ince; if (a - 1 < r[0]) r[0] = a - 1; if (b - 1 < r[1]) r[1] = b - 1; if (a + 1 > r[2]) r[2] = a + 1; if (b + 1 > r[3]) r[3] = b + 1; return true;
  }
  gocur() {
    const [a0, b0, a1, b1] = this.ince; if (a1 < 0) return 0; this.ince = [1e9, 1e9, -1, -1]; const { nx, nz } = this; let top = 0;
    for (let b = Math.max(1, b0); b <= Math.min(nz - 2, b1); b++) for (let a = Math.max(1, a0); a <= Math.min(nx - 2, a1); a++) { const k = b * nx + a, h = this.tb[k], x0 = h - this.h(k - 1), x1 = h - this.h(k + 1), z0 = h - this.h(k - nx), z1 = h - this.h(k + nx), u = Math.max(Math.min(x0, x1), Math.min(z0, z1)), v = Math.min(Math.max(x0, x1), Math.max(z0, z1)); if (u < .28 && v < .5) continue; const d = u < .28 ? v * .45 : u * .7; this.tb[k] -= d; this.gv[k] += d * TOPRAK.kabarma; this.taze[k] = 1; top += d; this.isaretle(k); const r = this.ince; if (a - 1 < r[0]) r[0] = a - 1; if (b - 1 < r[1]) r[1] = b - 1; if (a + 1 > r[2]) r[2] = a + 1; if (b + 1 > r[3]) r[3] = b + 1; }
    return top;
  }
  birak(x, z, V, s, kum = 0) {
    if (V <= 0) return 0; const c = this.c, R = Math.max(1, Math.ceil(2 * s / c)), a0 = Math.floor((x - this.x0) / c), b0 = Math.floor((z - this.z0) / c); let T = 0; const L = [], G = [];
    for (let b = b0 - R; b <= b0 + R; b++) for (let a = a0 - R; a <= a0 + R; a++) {
      if (a < 0 || b < 0 || a >= this.nx || b >= this.nz) continue;
      const dx = this.x0 + (a + .5) * c - x, dz = this.z0 + (b + .5) * c - z, g = Math.exp(-(dx * dx + dz * dz) / (2 * s * s)); if (g < .02) continue; L.push(b * this.nx + a); G.push(g); T += g;
    }
    if (!T) return V;
    for (let i = 0; i < L.length; i++) { const k = L[i]; this.gv[k] += V * G[i] / T / this.A; if (this.km && kum > 0) this.km[k] += kum * V * G[i] / T / this.A; this.taze[k] = Math.max(this.taze[k], .8); this.isaretle(k); }
    return 0;
  }
  ak() {
    const [a0, b0, a1, b1] = this.akt; if (a1 < 0) return 0;
    const { nx, nz, c, tb, gv, A, duvar, km } = this; this.akt = [1e9, 1e9, -1, -1]; let top = 0; const t = this.tur++, ters = t & 1, ters2 = t & 2;
    for (let bb = b0; bb <= b1; bb++) { const b = ters ? b1 - (bb - b0) : bb;
      for (let aa = a0; aa <= a1; aa++) { const a = ters2 ? a1 - (aa - a0) : aa, k = b * nx + a; if (gv[k] < 1e-4) continue;
        for (let n = 0; n < 8; n++) { const m = KOM[(n + t) & 7], na = a + m[0], nb = b + m[1], dis = na < 0 || nb < 0 || na >= nx || nb >= nz; let nk = 0, hn;
          if (dis) { if (duvar === null) continue; hn = duvar - .1; } else { nk = nb * nx + na; hn = tb[nk] + gv[nk]; }
          const faz = tb[k] + gv[k] - hn - this.tan * this.puruz[k] * c * m[2]; if (faz < .004) continue;
          const q = Math.min(gv[k], faz * .24); if (q <= 0) continue; if (km && !dis && km[k] > 0) { const e = q * km[k] / gv[k]; km[k] -= e; km[nk] += e; } gv[k] -= q; top += q;
          if (dis) this.tasan.push([this.x0 + (na + .5) * c, this.z0 + (nb + .5) * c, q * A]); else { gv[nk] += q; if (this.taze[nk] < .55) this.taze[nk] = .55; this.isaretle(nk); }
          this.isaretle(k);
        } } }
    return top * A;
  }
  hacim() { let b = 0, g = 0; for (let k = 0; k < this.tb.length; k++) { b += this.tb[k]; g += this.gv[k]; } return { b: b * this.A, g: g * this.A }; }
}
export const direnc = y => { const K = TOPRAK.katman; let k = K[0].k; for (const s of K) if (y < s.ust) k = s.k; return k; };
