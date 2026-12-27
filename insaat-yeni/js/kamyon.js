import { KAMYON as K, TOPRAK } from '../veri/makine.js';
import { IS } from '../veri/is.js';
import { Izgara } from './toprak.js';
import { eksen } from './hareket.js';
const D1 = 8.5, R = 7.5, D2 = D1 + R * Math.PI / 2;
export const GERI = D2 + 2.5, UZAK = D2 + 46, SIRA = 19.5;
export function yol(s) {
  const { x, z } = IS.kamyon;
  if (s <= D1) return { x: x - s, z, y: Math.PI };
  if (s <= D2) { const a = (s - D1) / R; return { x: x - D1 - R * Math.sin(a), z: z + R - R * Math.cos(a), y: Math.PI - a }; }
  return { x: x - D1 - R, z: z + R + (s - D2), y: Math.PI / 2 };
}
export const SOKAK_X = IS.kamyon.x - D1 - R;
const _e = { v: 0, i: 0 }, RAD = Math.PI / 180;
export class Kamyon {
  constructor(rastgele) { this.r = rastgele; this.no = 0; this.giden = 0; this.gidenler = []; this.yeni(0); this.durum = 'yukleniyor'; this.eski = null; this.sira = { on: SIRA, once: SIRA, v: 0 }; }
  yeni(s) { const k = K.kasa, c = .15; this.kasa = new Izgara(-k.boy / 2, -k.en / 2, Math.round(k.boy / c), Math.round(k.en / c), c, k.yan); this.kasa.puruz.forEach((_, i, a) => a[i] = .85 + .3 * this.r()); this.s = s; this.v = 0; this.cok = 0; this.cokV = 0; this.eg = 0; this.egV = 0; this.vi = 0; this.no++; this.bekle = 0; this.tasti = 0; if (this.tan) this.kasa.tan = this.tan; }
  sur(hed, am, dt) { _e.v = this.v; _e.i = this.vi; this.v = eksen(_e, hed, am, .45, dt); this.vi = _e.i; }
  get hacim() { return this.kasa.hacim().g; }
  ton() { return this.hacim / TOPRAK.kabarma * (this.yog || TOPRAK.yogunluk); }
  poz() { return yol(this.s); }
  yerel(x, z, s0 = this.s) { const p = yol(s0), dx = x - p.x, dz = z - p.z, c = Math.cos(p.y), s = Math.sin(p.y); return [dx * c + dz * s, -dx * s + dz * c]; }
  dunya(u, w) { const p = this.poz(), c = Math.cos(p.y), s = Math.sin(p.y); return [p.x + u * c - w * s, p.z + u * s + w * c]; }
  kasada(x, z, pay = 0) { const [u, w] = this.yerel(x, z); return Math.abs(u) < K.kasa.boy / 2 + pay && Math.abs(w) < K.kasa.en / 2 + pay; }
  engel(x, z, pay = 0, s = this.s) { const [u, w] = this.yerel(x, z, s); if (Math.abs(w) > K.en / 2 + pay || u < -K.kasa.boy / 2 - pay || u > K.toplamBoy - K.kasa.boy / 2 + pay) return 0; return u > K.kasa.boy / 2 + .15 ? K.kabinUst : K.kasa.taban + K.kasa.yan; }
  gomuk(x, y, z) {
    const [u, w] = this.yerel(x, z), a = K.kasa.boy / 2, b = K.kasa.en / 2, W = Math.abs(w); if (W > b + .10 || u < -a - .10 || u > K.toplamBoy - a + .05) return 0;   if (y < K.kasa.taban - .35) return Math.max(0, Math.min(.5, b + .10 - W, u + a + .10, K.toplamBoy - a + .05 - u)); if (u > a + .15) return Math.max(0, K.kabinUst - y);
    if (b - W < .08 || a - Math.abs(u) < .08) return Math.max(0, K.kasa.taban + K.kasa.yan - y); const i = this.kasa.i(u, w); return Math.max(0, K.kasa.taban + (i < 0 ? 0 : this.kasa.h(i)) - .02 - y);
  }
  adim(dt, o) {
    const once = this.durum;
    if (this.durum === 'yukleniyor') {
      const t = this.ton(); this.bekle = (!o.elle && t >= K.yuk * .88 || o.gonder) && t > .5 && !o.ustunde ? this.bekle + dt : 0;
      if (this.bekle > (o.kamyonBekle || .9)) { this.durum = 'gidiyor'; this.giden += this.hacim; this.gidenler.push(t); o.gonder = false; }
    } else if (this.durum === 'gidiyor') { this.sur((this.tutuk = o.yolda && (this.s < 5 || !!o.onunde)) ? 0 : this.s < D2 ? 4 : 8, this.tutuk ? 2.6 : 1.25, dt); this.s += this.v * dt; if (this.s > D1 + 1.2) {
        this.eski = Object.assign(Object.create(Kamyon.prototype), { kasa: this.kasa, yog: this.yog, no: this.no, s: this.s, once: this.s, v: this.v, vi: this.vi, cok: this.cok, eg: this.eg, on: 0, durum: 'gidiyor' }); const s = this.sira; this.yeni(GERI); this.durum = 'sokakta'; this.on = s ? s.on : SIRA; this.v = s ? s.v : 0; this.sira = null; } }
    else if (this.durum === 'sokakta') { this.sur(Math.max(.30, Math.min(7, Math.sqrt(2 * 1.35 * Math.max(0, this.on - this.v * .38)))), 2.4, dt); this.on -= this.v * dt; if (this.on <= 0) { this.on = 0; this.v = this.vi = 0; this.durum = 'geri'; } }
    else if (this.durum === 'geri') { const hed = (this.tutuk = o.yolda && (this.s < 11 || !!o.onunde)) ? 0 : Math.min(3.4, Math.max(.20, Math.sqrt(2 * .95 * Math.max(0, this.s - this.v * .3)))); this.sur(hed, hed < this.v ? 2.2 : 1.5, dt); this.s = Math.max(0, this.s - this.v * dt); if (this.s <= 0) { this.v = this.vi = 0; this.tutuk = false; this.durum = 'yukleniyor'; } }
    const E = this.eski, S = this.sira; if (E) { E.once = E.s; E.sur(E.s < D2 ? 4 : 8, 1.25, dt); E.s += E.v * dt; if (E.s > UZAK) this.eski = null; }
    if (!S) { if (this.durum === 'yukleniyor' && !E && !(o.is.kamyon <= this.no)) this.sira = { on: 78, once: 78, v: 6 }; } else { S.once = S.on; if (S.on > SIRA) { S.v = Math.max(.12, Math.min(6, Math.sqrt(2 * (S.on - SIRA)))); S.on = Math.max(SIRA, S.on - S.v * dt); } else S.v = 0; }
    const hed = -.09 * this.ton() / K.yuk, w = 2 * Math.PI * 1.5; this.cokV += ((hed - this.cok) * w * w - 2 * .16 * w * this.cokV) * dt; this.cok += this.cokV * dt;
    let m = 0, g = 0; if (this.durum === 'yukleniyor' || !this.uc) { const Z = this.kasa; for (let k = 0; k < Z.gv.length; k++) if (Z.gv[k] > 0) { g += Z.gv[k]; m += Z.gv[k] * (Z.x0 + (k % Z.nx + .5) * Z.c); } this.uc = g > 0 ? m / g : 0; }
    const iv = (this.durum === 'geri' ? -1 : 1) * this.vi, hedE = (.35 + .5 * -this.uc) * RAD * this.ton() / K.yuk + iv * .010, we = 2 * Math.PI * 1.25; this.egV += ((hedE - this.eg) * we * we - 2 * .2 * we * this.egV) * dt; this.eg += this.egV * dt;
    if (once !== this.durum) o.olay(this.durum === 'gidiyor' ? 'kamyonGitti' : this.durum === 'yukleniyor' ? 'kamyonGeldi' : this.durum === 'geri' ? 'kamyonGeri' : 'kamyonSokakta');
  }
  yani(u = 1) { const E = this.eski, S = this.sira; if (E) { const s = E.s; E.s = E.once + (s - E.once) * u; const p = E.poz(); E.s = s; return { no: E.no, kasa: E.kasa, hacim: E.hacim, durum: 'gidiyor', s, on: 0, cok: E.cok, eg: E.eg, ciz: () => p }; } if (!S) return null; const on = S.once + (S.on - S.once) * u, p = yol(GERI); p.z -= on; return { no: -1, hacim: 0, durum: 'sokakta', s: GERI, on, cok: 0, eg: 0, ciz: () => p }; }
  ciz() { const p = this.poz(); if (this.durum === 'sokakta') p.z -= this.on; return p; }
}
