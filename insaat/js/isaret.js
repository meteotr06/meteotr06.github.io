import { sinir } from './hesap.js';
const YAKIN = .86, R = .42;
export class Isaret {
  constructor() { this.v = { x: 0, y: 0, z: R, w: 0 }; this.hed = null; this.t = 0; }
  sil() { this.hed = null; this.v.w = 0; this.t = 0; }
  static cevre(h, x, z) { let t = 0; for (let i = 0; i < h.length; i += 3) { const e = h[i + 2]; if (e <= .08) continue; const d = Math.hypot(h[i] - x, h[i + 1] - z); if (d < R) t += Math.min(e, .5) * (1 - .5 * d / R); } return t; }
  static ara(h) { let en = 0, p = null; for (let i = 0; i < h.length; i += 3) { if (h[i + 2] <= .08) continue; const t = Isaret.cevre(h, h[i], h[i + 1]); if (t > en) { en = t; p = [h[i], h[i + 1], t]; } } return p; }
  adim(m, tamam, dt) {
    if ((this.t -= dt) <= 0) { this.t = .5; const h = m && m.hucre, uygun = h && !tamam && m.sekil >= YAKIN; if (!uygun) this.hed = null; else { if (this.hed && Isaret.cevre(h, this.hed[0], this.hed[1]) < this.hed[2] * .35) this.hed = null; if (!this.hed && this.v.w < .02) { this.hed = Isaret.ara(h); if (this.hed) { this.v.x = this.hed[0]; this.v.y = this.hed[1]; } } } }
    this.v.w = sinir(this.v.w + (this.hed ? 1 : -1) * dt / .7, 0, 1); return this.v;
  }
}
