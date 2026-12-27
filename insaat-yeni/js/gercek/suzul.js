import { zar, sinir } from '../hesap.js';
const r = zar(911), OMUR = 3.4, EN = 24;
export class Suzul {
  constructor(par, az = 1) { this.par = par; this.az = az; this.L = []; this.sayi = 0; this.birik = 0; }
  kenar(Z, x, z) { const h = Z.yuk(x, z); let en = .22, y = null; const a0 = r() * 6.283; for (let k = 0; k < 6; k++) { const a = a0 + k * 1.0472, c = Math.cos(a), s = Math.sin(a), d = h - Z.yuk(x + c * .25, z + s * .25); if (d > en) { en = d; y = [c, s]; } } return y && { h, c: y[0], s: y[1], d: en }; }
  adim(o, dt) {
    if (!(dt > 0)) return; const k = o.sonKes, L = this.L;
    if (o.kesti > 0 && k) { const s = L[L.length - 1]; if (!s || Math.hypot(s.x - k[0], s.z - k[2]) > .30) { L.push({ x: k[0], z: k[2], t: 0, g: 1 }); if (L.length > EN) L.shift(); } else s.t = 0; }
    for (let i = L.length - 1; i >= 0; i--) if ((L[i].t += dt) > OMUR) L.splice(i, 1);
    if (!L.length) return; let guc = 0; for (const s of L) guc += Math.exp(-s.t / 1.1); this.birik = Math.min(12, this.birik + dt * Math.min(170, guc * 70) * this.az);
    while (this.birik >= 1) { this.birik--; const s = L[Math.floor(r() * L.length)]; if (r() > Math.exp(-s.t / 1.3) + .12) continue; const x = s.x + (r() - .5) * 1.7, z = s.z + (r() - .5) * 1.7, e = this.kenar(o.zemin, x, z); if (!e) continue; const iri = r(), b = iri < .80 ? .005 + .012 * r() : iri < .975 ? .014 + .016 * r() : .032 + .035 * r(), v = .15 + .35 * r();
      this.par.at(x + e.c * .10, e.h + b * .3, z + e.s * .10, e.c * v, -.05, e.s * v, b); this.sayi++; if (b > .030 && e.h > -.5) this.par.bulut(x + e.c * .3, e.h - e.d * .7, z + e.s * .3, .30 + .3 * r(), .06 * sinir(this.par.kuru ?? 1, .3, 1), 1.1 + r(), .05); }
  }
}
