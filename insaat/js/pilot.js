import { IS } from '../veri/is.js';
import { MAKINE as M } from '../veri/makine.js';
import { RAD, sinir, sar, yaklas } from './hesap.js';
import { ADIM } from './oyun.js';
export class Pilot {
  constructor(o, { titrek = 0 } = {}) { this.o = o; this.k = 'sec'; this.t = 0; this.titrek = titrek; this.sayac = 0; }
  gec(k) { this.k = k; this.t = 0; }
  serit() {
    const o = this.o, C = IS.cukur, B = IS.boruPayi, Z = o.zemin; let en = null;
    for (let d = -15; d <= 15; d += 1.5) { const a = d * RAD; let V = 0, r0 = 0, r1 = 0, yuk = -9; const uy = [];
      for (let r = 4.3; r < 8.9; r += .1) { let v = 0, ic = true; for (const w of [-.55, -.3, 0, .3, .55]) { const [x, z] = o.dunya(r, w, a); if (z < C.z0 - .12 || z > C.z1 + .12 || x < C.x0 - .08 || x > B.x1) { ic = false; break; } const kot = x < C.x1 ? C.y : B.y; const h = Z.yuk(x, z) - kot; if (h > .05) v += h; } uy.push([r, ic ? v / 5 : 0, ic]); }
      const ic = uy.filter(u => u[2] && u[0] < 7.75); if (!ic.length) continue; for (const u of ic) V += u[1] * .1; const v = ic.filter(u => u[1] > .03); if (!v.length) continue; r0 = v[0][0]; r1 = v[v.length - 1][0]; const p = V * (r1 - r0 > .6 ? 1 : .6); if (!en || p > en.p) en = { p, V, a, r0, r1, kot: C.y }; }
    if (!en || en.V < .12) for (const d of [-7, -3.5, 0, 3.5, 7]) { const a = d * RAD; let v = 0; for (let r = 7.95; r < 8.5; r += .1) for (const w of [-.5, 0, .5]) { const [x, z] = o.dunya(r, w, a); v += Math.max(0, Z.yuk(x, z) - B.y - .1) / 3 * .1; } if (v > .025 && (!en || v > en.V)) en = { p: v, V: v, a, r0: 7.6, r1: 8.45, kot: B.y }; }
    return en;
  }
  adim() {
    const o = this.o, K = o.komut, yaz = this.titrek ? Math.sin(o.t * 5.3) * this.titrek : 0; this.t += ADIM; o.basladi = true; const P = o.simdiki(), dA = Math.abs(sar(K.donusHedef - o.a));
    if (this.k === 'sec') { K.bosalt = false; const s = this.s = this.serit(); if (!s || s.V < .022 || this.sayac > 45) { this.gec('bitti'); return true; } this.sayac++; K.donusHedef = s.a; K.P = [s.r1, 1.0]; this.gec('don'); }
    else if (this.k === 'don') { K.P = [this.s.r1, dA > .5 ? 1.3 : .75]; if (dA < .02 && Math.abs(o.wa) < .04 && Math.abs(P[0] - this.s.r1) < .15) this.gec('dal'); }
    else if (this.k === 'dal') { K.P = [this.s.r1 + yaz, this.s.kot]; if (this.t > .5 && (o.gomulu > .28 || Math.abs(P[1] - this.s.kot) < .05 || this.t > 1.6)) { this.r = this.s.r1; this.gec('cek'); } }
    else if (this.k === 'cek') { this.r = Math.max(this.s.r0, Math.min(this.r, P[0] + .5) - 1.5 * ADIM); K.P = [this.r, this.s.kot + yaz]; if (o.tasi || (P[0] < this.s.r0 + .06) || this.t > 9) this.gec('kaldir'); }
    else if (this.k === 'kaldir') { K.P = [sinir(P[0], 5, 7.4), 2.3]; if (P[1] > .35) { if (o.V < .03) this.gec('sec'); else this.gec('tasi'); } if (this.t > 6) this.gec('sec'); }
    else if (this.k === 'tasi') { const h = o.kamyon.durum === 'yukleniyor' && !(o.kamyon.ton() >= 8.8); K.donusHedef = h ? -Math.PI / 2 + (o.kepce % 3 - 1) * .15 : -.75; K.P = [5.95, 2.35]; if (h && Math.abs(sar(K.donusHedef - o.a)) < .05 && Math.abs(o.wa) < .08 && P[1] > 2 && Math.abs(P[0] - 5.95) < .25) this.gec('dok'); }
    else if (this.k === 'dok') { K.bosalt = true; if (o.V < .005 && this.t > .5) { K.bosalt = false; this.gec('sec'); } }
    else return true;
    return false;
  }
}
