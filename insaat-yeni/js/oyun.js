import { MAKINE as M, TOPRAK, KAMYON as KM, AGIRLIK } from '../veri/makine.js';
import { IS } from '../veri/is.js';
import { RAD, sinir, ara, sar, yaklas, zar, bulut, yumusak } from './hesap.js';
import { eksen } from './hareket.js';
import { SINIR, HIZ, MAFSAL, KESIT, ileri, ters, kovaAlt, kesitNokta } from './kinematik.js';
import { donusIvme, kolOrani, bomHiz, bomMoment, burunEsik, burunDusus } from './agirlik.js';
import { paylas } from './hidrolik.js';
import { Izgara, direnc, TAN } from './toprak.js';
import { Kamyon } from './kamyon.js';
export const ADIM = 1 / 60;
const KAZ = -110 * RAD, TASI = -192 * RAD, DOK = -35 * RAD, FMAX = M.kuvvet.kol;
const ivme = { t1: [0, 0], ic: [0, 0], d: [0, 0] }; for (const m of MAFSAL) ivme[m] = HIZ[m].map(v => v / M.ivmeSure.kol);
const kap = t3 => { const t = Math.acos(sinir(-Math.cos(t3), -1, 1)) / RAD; return 1 - yumusak(28, 84, t); };
const it = t => [-M.kova * Math.cos(t), -M.kova * Math.sin(t)];
const _e = { v: 0, i: 0 };
export const DON = { fren: .9, pay: .14, kazanc: 2.5 };
export class Oyun {
  constructor(tohum = 17, is = IS) {
    this.is = is; this.tohum = tohum; const r = this.r = zar(tohum), a = this.is.arsa, c = this.is.hucre;
    const z = this.zemin = new Izgara(a.x0, a.z0, Math.round((a.x1 - a.x0) / c), Math.round((a.z1 - a.z0) / c), c);
    zeminKur(z, r, is);
    this.ilk = Float32Array.from(z.tb, (v, k) => v + z.gv[k]); this.yer = Float64Array.from(z.tb);
    this.kamyon = new Kamyon(r);
    this.q = { t1: 22 * RAD, ic: 92 * RAD, d: -30 * RAD }; this.w = { t1: 0, ic: 0, d: 0 }; this.iv = { t1: 0, ic: 0, d: 0, a: 0, vy: 0, wy: 0 }; this.a = -.14; this.wa = 0;
    const b = ters([6.3 - it(KAZ)[0] * 0 + .4, 2.1], KAZ); Object.assign(this.q, { t1: b.t1, ic: b.ic, d: b.d });
    this.f = ileri(this.q); this.t3c = KAZ; this.c = 0; this.tasi = false; this.V = this.Vk = 0; this.Q = this.simdiki(); this.Qv = [0, 0]; this.Qh = null;
    this.hava = []; this.t = 0; this.sure = 0; this.basladi = false; this.bitti = false; this.kepce = 0; this.kazilan = 0;
    this.F = 0; this.yuk = 0; this.durak = 0; this.ustunde = this.yolda = this.gonder = false; this.olaylar = [];
    this.kovaTepe = 0; this.kolayla = false; this.boruDegdi = 0; this.boruSon = -9; this.bosSay = 0; this.kaziBekle = 0;
    this.Fd = 0; this.burun = 0; this.burunV = 0; this.esne = 0; this.esneV = 0; this.vB = 0; this.egim = 0; this.egimV = 0; this.yan = 0; this.yanV = 0; this.akis = 0; this.gomulu = 0; this.kovaTas = 0;
    this.taslar = []; for (let i = 0; i < 16; i++) this.taslar.push({ x: r.arasi(4.7, 8.6), z: r.arasi(-1.5, 1.5), y: -r.arasi(.8, 1.27), r: r.arasi(.08, .19) });
    this.mx = this.mz = this.mh = 0; this.vy = this.wy = 0; this.palet = [0, 0]; this.yurEngel = '';
    this.komut = { yuru: [0, 0], kip: 'kolay', P: this.simdiki(), donusHedef: this.a, donusHiz: 0, bosalt: false, sol: [0, 0], sag: [0, 0] };
    this.disariIlk = this.disari(); this.kutle0 = this.kutle(); this.agir = null;
  }
  yerles(a) { this.a = a; this.wa = 0; for (const k in this.iv) this.iv[k] = 0; this.f = ileri(this.q); this.t3c = this.f.t3 > .6 ? this.f.t3 - 2 * Math.PI : this.f.t3; this.c = this.t3c < -165 * RAD ? 1 : 0; this.Q = this.simdiki(); this.Qv = [0, 0]; this.Qh = null; this.komut.P = this.simdiki(); this.komut.donusHedef = a; }
  yerles2() { this.t3c = this.f.t3 > .6 ? this.f.t3 - 2 * Math.PI : this.f.t3; this.c = this.V > .1 ? 1 : 0; this.Q = this.simdiki(); this.Qv = [0, 0]; this.Qh = null; this.komut.P = this.simdiki(); this.komut.donusHedef = this.durma(); this.komut.sabit = true; }
  kurut() { this.camur = null; this.zemin.tan = TAN; Object.assign(this.kamyon, { yog: undefined, tan: TAN }); this.kamyon.kasa.tan = TAN; }
  islat(c) { this.camur = c; this.yap = 0; const t = Math.tan(c.yigilma * RAD); this.zemin.tan = t; Object.assign(this.kamyon, { yog: c.yogunluk, tan: t }); this.kamyon.kasa.tan = t; }
  get Va() { return this.camur ? this.V * this.camur.yogunluk / TOPRAK.yogunluk : this.V; }
  cukurda(yol) { const C = this.is.cukur, B = this.is.boruPayi, z1 = yol ? 5.2 : C.z1 + .5, x1 = yol ? 10.5 : B.x1 + .4; for (const p of [this.f.T, this.f.B]) { const [x, z] = this.dunya(p[0]); if (x > C.x0 - .4 && x < x1 && z > C.z0 - .5 && z < z1) return true; } return false; }
  kot() { return this.is.cukur.y; }
  sinirla(hx) { return hx; }
  yukselt(y, kt) { return kt; }
  izle(hy) { return hy; }
  dokAci() { return DOK; }
  serpme() { return 1; }
  donusPay() { return 1; }
  surer() { return false; }
  olay(ad, v) { if (this.olaylar.length < 80) this.olaylar.push({ ad, t: this.t, ...v }); }
  simdiki() { const o1 = it(this.f ? this.f.t3 : KAZ), o2 = it(KAZ), c = this.c || 0, B = this.f.B; return [B[0] - ara(o1[0], o2[0], c), B[1] - ara(o1[1], o2[1], c)]; }
  dunya(r, w = 0, a = this.a) { const c = Math.cos(a), s = Math.sin(a); return [(this.mx || 0) + r * c - w * s, (this.mz || 0) + r * s + w * c]; }
  basar(x, z, h) {
    const Y = this.is.yur; if (z < Y.z0 || z > Y.z1 || x < Y.x0 || x > Y.x1) return 'yer'; const c = Math.cos(h), s = Math.sin(h);
    for (let u = -2.25; u <= 2.26; u += .25) for (const w of [-1.42, -1.19, -.96, .96, 1.19, 1.42]) { const X = x + u * c - w * s, Z = z + u * s + w * c, y = this.zemin.yuk(X, Z); if (y < -.24) return 'cukur'; if (Math.abs(u) < 1.9 && y > .38) return 'yigin'; for (const a of this.is.ayaklar) if (Math.abs(X - a[0]) < .85 && Math.abs(Z - a[1]) < .85) return 'yer'; }
    return '';
  }
  tikanik(x, z, h) { const Y = this.is.yur, c = Math.cos(h), s = Math.sin(h); let t = 50 * (Math.max(0, Y.z0 - z) + Math.max(0, z - Y.z1) + Math.max(0, Y.x0 - x) + Math.max(0, x - Y.x1)); for (let u = -2.25; u <= 2.26; u += .25) for (const w of [-1.42, -1.19, -.96, .96, 1.19, 1.42]) { const X = x + u * c - w * s, Z = z + u * s + w * c, y = this.zemin.yuk(X, Z), m = 3 - .5 * Math.abs(u) - .3 * Math.abs(w); if (y < -.24 || Math.abs(u) < 1.9 && y > .38) t += m; for (const a of this.is.ayaklar) if (Math.abs(X - a[0]) < .85 && Math.abs(Z - a[1]) < .85) t += m; } return t; }
  yur(dt) {
    const [i, d] = this.komut.yuru; this.yurEngel = ''; const pay = this.agir?.debi && this.hid ? this.hid.yuru : 1; let v = sinir(i, -1, 1) * .95 * (1 - .5 * Math.abs(sinir(d, -1, 1))) * pay, w = sinir(d, -1, 1) * .42 * pay; const kay = 1 - (this.camur ? this.camur.kayma : this.kaygan || 0); v *= kay; w *= kay; if ((v || w) && kovaAlt(this.f.B, this.f.t3) < this.engel(this.f.T[0], this.a, true)[0] - .17) { this.yurEngel = this.komut.kip === 'usta' ? 'kova' : 'bekle'; v = w = 0; }
    const v0 = this.vy, yon = Math.sign(this.vy || v), dm = this.vy * this.vy / 1.6 + Math.abs(this.vy) * .34 + .03; if (v * yon > 0 && !this.basar(this.mx, this.mz, this.mh)) { const e = this.basar(this.mx + yon * dm * Math.cos(this.mh), this.mz + yon * dm * Math.sin(this.mh), this.mh); if (e) { this.yurEngel = e; v = 0; } }
    const I = this.iv; _e.v = this.vy; _e.i = I.vy; this.vy = eksen(_e, v, v ? 1.0 : 1.4, M.valf.yuru, dt); I.vy = _e.i; _e.v = this.wy; _e.i = I.wy; this.wy = eksen(_e, w, .8, M.valf.yuru, dt); I.wy = _e.i; if (!this.vy && !this.wy) return;
    const h = sar(this.mh + this.wy * dt), x = this.mx + this.vy * Math.cos(h) * dt, z = this.mz + this.vy * Math.sin(h) * dt, e = this.basar(x, z, h);
    if (e && !(this.basar(this.mx, this.mz, this.mh) && this.tikanik(x, z, h) < this.tikanik(this.mx, this.mz, this.mh))) {   this.yurEngel = e; this.egimV += this.vy * .05; this.vy = this.wy = I.vy = I.wy = 0; return; }
    this.egimV -= (this.vy - v0) * .16; this.mx = x; this.mz = z; this.mh = h; const da = this.wy * dt; this.a = sar(this.a + da); this.komut.donusHedef += da;   this.palet[0] += (this.vy + this.wy * M.palet.iz / 2) * dt / kay; this.palet[1] += (this.vy - this.wy * M.palet.iz / 2) * dt / kay;
    if (((this.t * 60 + .5) | 0) % 6 === 0) { const c = Math.cos(h), s = Math.sin(h), Z = this.zemin; for (let u = -1.75; u <= 1.76; u += .13) for (const p of [-1, 1]) for (const q of [-.24, -.12, 0, .12, .24]) { const w1 = p * M.palet.iz / 2 + q, k = Z.i(x + u * c - w1 * s, z + u * s + w1 * c); if (k < 0) continue; if (Z.gv[k] > 0) { Z.tb[k] += Z.gv[k] / TOPRAK.kabarma; Z.gv[k] = 0; if (Z.km) { this.ezilenKum = (this.ezilenKum || 0) + Z.km[k] * Z.A; Z.km[k] = 0; } } if (Z.taze[k] !== .33) { Z.taze[k] = .33; Z.isaretle(k); } } }
  }
  durma() { const w = Math.abs(this.wa) + .32 * Math.max(0, this.iv.a * Math.sign(this.wa)); return this.a + Math.sign(this.wa) * (w * w * (this.agir?.donus ? 1 / (2 * donusIvme(this.f, this.Va)) : .30) + w * .165); }
  oturt(h) { const t = this.kamyonAci(); return this.komut.kip === 'kolay' && this.V > .3 && this.kamyon.durum === 'yukleniyor' && Math.abs(sar(h - t)) < .7 ? this.a + sar(t - this.a) : h; }
  kamyonAci() { const [x, z] = this.kamyon.dunya(0, 0); return Math.atan2(z - this.mz, x - this.mx); }
  engel(r, a, zemin, icine = false) {
    let y = -9, k = 0;
    for (const dr of [-.95, -.5, 0, .45]) for (const w of [-.62, 0, .62]) { const [x, z] = this.dunya(r + dr, w, a); const e = this.kamyon.engel(x, z, .12);
      if (e) { let v = e; if (icine && this.kamyon.kasada(x, z, .1)) { const [u, q] = this.kamyon.yerel(x, z), i = this.kamyon.kasa.i(sinir(u, -2, 2), sinir(q, -1, 1)); v = KM.kasa.taban + (i < 0 ? 0 : this.kamyon.kasa.h(i)) + .1; } if (v > y) y = v; k = 1; }
      if (zemin) { const h = this.zemin.yuk(x, z) + .12; if (h > y) y = h; } }
    return [y, k];
  }
  kamyonda(g, a) { const K = this.kamyon; if (K.durum === 'yok' || K.durum === 'sokakta') return 0; const [kx, kz] = K.dunya(1.3, 0); if (Math.hypot(...this.dunya(g.B[0], 0, a).map((v, i) => v - [kx, kz][i])) > 5.6) return 0; let en = 0; for (const p of KESIT) { const c = kesitNokta(g.B, g.t3, p); if (c[1] > KM.kabinUst) continue; for (const w of [-.6, -.3, 0, .3, .6]) { const [x, z] = this.dunya(c[0], w, a); en = Math.max(en, K.gomuk(x, c[1], z)); } } for (let u = .25; u < 1; u += .05) { const y = g.C[1] + (g.B[1] - g.C[1]) * u; if (y > KM.kabinUst) continue; const [x, z] = this.dunya(g.C[0] + (g.B[0] - g.C[0]) * u, 0, a); en = Math.max(en, K.gomuk(x, y - .15, z)); } return en; }
  kutle() {
    const h = this.zemin.hacim(); let g = h.g + this.V + this.kamyon.giden + (this.kamyon.durum === 'gidiyor' ? 0 : this.kamyon.hacim); for (const p of this.hava) g += p.V; return h.b + g / TOPRAK.kabarma;
  }
  disari() { const z = this.zemin, C = this.is.cukur, B = this.is.boruPayi; let g = 0; for (let k = 0; k < z.gv.length; k++) { const x = z.x0 + (k % z.nx + .5) * z.c, y = z.z0 + (Math.floor(k / z.nx) + .5) * z.c; if (x < C.x0 || x > B.x1 || y < C.z0 || y > C.z1) g += z.gv[k]; } return g * z.A; }
  adim() {
    const dt = ADIM, K = this.komut; if (!Number.isFinite(K.P[0] + K.P[1])) K.P = this.simdiki(); if (!Number.isFinite(K.donusHedef)) K.donusHedef = this.a;   const q = this.q, w = this.w, f0 = this.f, a0 = this.a, dolu = this.V / M.kovaHacim; this.t += dt; if (this.V > this.kovaTepe) this.kovaTepe = this.V; if (this.basladi && !this.bitti) { this.sure += dt; if (K.kip === 'kolay') this.kolayla = true; }
    const uc = this.dunya(f0.T[0]), yerUc = this.zemin.yuk(uc[0], uc[1]); this.gomulu = yerUc - f0.T[1];
    const hiz = this.durak > 0 ? .12 : sinir(1 - Math.pow(this.F / FMAX, 1.2), .1, 1); this.durak = Math.max(0, this.durak - dt);
    if (this.isci && K.kip !== 'kolay' && !this.cukurda()) { K.sol = [0, 0]; K.sag = [0, 0]; K.yuru = [0, 0]; }
    this.yur(dt); const G = this.agir, aD = G?.donus ? donusIvme(f0, this.Va) : 0, aE = HIZ.donus / M.ivmeSure.donus; const ist = { t1: 0, ic: 0, d: 0 }; let donus = 0;
    const alt0 = kovaAlt(f0.B, f0.t3), P0 = this.simdiki();
    if (K.kip === 'kolay') {
      const e = sar(K.donusHedef - this.a), am = aD || aE; donus = K.donusHiz ? K.donusHiz * HIZ.donus : Math.sign(e) * Math.min(HIZ.donus, Math.sqrt((aD ? DON.fren : 1.5) * am * Math.max(0, Math.abs(e) - Math.abs(this.wa) * (aD ? DON.pay : .12))), Math.abs(e) * (aD ? DON.kazanc : 4));
      if (K.sabit && G?.donus) { donus = 0; K.donusHedef = this.a; }
      if (!this.tasi) { if (!K.sabit && ((dolu >= .97 && !this.surer()) || (dolu > .1 && this.gomulu < -.1 && K.P[1] > yerUc + .05 && !this.surer()) || (dolu > .1 && Math.abs(donus) > .12))) {   this.tasi = true; this.olay('kovaDoldu', { dolu }); } }
      else if (dolu < .02 && !K.bosalt && !this.asili) this.tasi = false;
      else if (dolu < .92 && !this.asili && !K.bosalt && Math.abs(donus) < .05 && K.P[1] < this.zemin.yuk(...this.dunya(K.P[0])) - .12) { if ((this.kaziBekle += dt) > .4) { this.tasi = false; this.kaziBekle = 0; } } else this.kaziBekle = 0;
      const h3 = K.bosalt ? this.dokAci() : this.tasi ? TASI : KAZ - 32 * RAD * dolu + 45 * RAD * yumusak(7.4, 9.4, this.Q[0]);
      this.t3c += sinir(h3 - this.t3c, -HIZ.d[0] * dt * .95, HIZ.d[1] * dt * .95); this.c = yaklas(this.c, K.bosalt ? .4 : this.tasi ? 1 : 0, dt / .7);
      const Q = this.Q; let hx = sinir(K.P[0], 3.5, this.tasi || K.bosalt ? 8 : 9.7), hy = sinir(K.P[1], -2.6, 6.5);
      if (this.tasi && dolu > .1 && this.kamyon.durum === 'yukleniyor' && Math.abs(sar(this.kamyonAci() - this.a)) < .35) { const [kx, kz] = this.kamyon.dunya(0, 0), u = Math.hypot(kx - this.mx, kz - this.mz); hx = sinir(hx, u - .8, u + .9); }
      hx = this.sinirla(hx);
      const kivir = this.tasi && !K.bosalt && this.t3c > -166 * RAD;
      if (kivir) { hy = Math.min(hy, Q[1] + .02); hx = sinir(hx, Q[0] - .3, Q[0] + .1); donus = 0; }
      if (K.yardim !== false) hy = Math.max(hy, this.kot(...this.dunya(hx)) + .004);
      hy = this.izle(hy, hx);
      const altPay = alt0 - P0[1]; let yon = 1;
      if (Math.abs(donus) > .02 || this.vy) {
        const s = Math.sign(donus), il = Math.abs(this.wa) * .55 + .12; let g = -9; for (const u of [0, .5, 1]) g = Math.max(g, this.engel(f0.T[0] + .2, this.a + s * il * u, true)[0]);
        const ger = g - altPay; hy = Math.max(hy, ger); yon = sinir((P0[1] - ger + .3) / .3, 0, 1); if (yon < .25 && this.gomulu < .1 && P0[1] > ger - .12) yon = .25; }
      const [ey, kam] = this.engel(f0.T[0] + .2, this.a, false, K.bosalt); if (kam) hy = Math.max(hy, ey + (K.bosalt ? 0 : .22) - altPay);
      donus *= yon * this.donusPay();
      const H = this.Qh ||= [Q[0], Q[1]], Y = this.Qv, sz = 1 - Math.exp(-dt / .07), aq = 9 / (1 + .5 * dolu); H[0] += (hx - H[0]) * sz; H[1] += (hy - H[1]) * sz; let dx = H[0] - Q[0], dy = H[1] - Q[1], L = Math.hypot(dx, dy); const ger = Math.hypot(Q[0] - P0[0], Q[1] - P0[1]);
      { const v = L > 1e-6 ? Math.min(3.4 * hiz * sinir(1.4 - ger / .4, 0, 1), Math.sqrt(1.3 * aq * L), L / .13) / L : 0; let ax = (dx * v - Y[0]) / .07, ay = (dy * v - Y[1]) / .07; const A = Math.hypot(ax, ay), k = A > aq ? aq / A : 1; Y[0] += ax * k * dt; Y[1] += ay * k * dt; Q[0] += Y[0] * dt; Q[1] += Y[1] * dt; if (K.yardim !== false) { const kt = this.kot(...this.dunya(Q[0])) + .004; if (Q[1] < kt) { Q[1] = this.yukselt(Q[1], kt, dt); Y[1] = Math.max(0, Y[1]); } }
        if (kam && !K.bosalt && Q[1] < hy) { Q[1] = this.yukselt(Q[1], hy, dt); Y[1] = Math.max(0, Y[1]); }
        if (!this.tasi && Math.abs(dx) > .03) { let g = -9; const s = Math.sign(dx); for (const u of [-.4, 0, .4]) { const [x, z] = this.dunya(Q[0] + s * .1, u); const k = this.zemin.i(x, z); if (k >= 0) { const gev = this.zemin.gv[k]; g = Math.max(g, this.zemin.h(k) - gev * .7 - .62 * FMAX / (direnc(Q[1]) * M.kovaEn)); } } if (Q[1] < g) Q[1] = Math.min(g, Q[1] + 1.6 * dt); } }
      const o1 = it(this.t3c), o2 = it(KAZ), h = ters([Q[0] + ara(o1[0], o2[0], this.c), Q[1] + ara(o1[1], o2[1], this.c)], this.t3c);
      let tm = .09; for (const m of MAFSAL) { const e = h[m] - q[m]; tm = Math.max(tm, Math.abs(e) / Math.abs(HIZ[m][e > 0 ? 1 : 0])); }
      for (const m of MAFSAL) { const e = h[m] - q[m], y = e > 0 ? 1 : 0; ist[m] = Math.sign(e) * Math.min(Math.abs(e) / tm, Math.sqrt(1.5 * Math.abs(ivme[m][y] * e))); }
    } else {
      const eg = v => Math.abs(v) < .06 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - .06) / .94, 1.35), p = (m, v) => { ist[m] = eg(v) * Math.abs(HIZ[m][v > 0 ? 1 : 0]) * (this.agir?.debi && this.durak <= 0 ? 1 - .9 * yumusak(.9, 1, this.F / FMAX) : hiz);   };
      donus = eg(K.sol[0]) * HIZ.donus * (this.gomulu > .12 ? .12 : 1); p('ic', K.sol[1]); p('t1', -K.sag[1]); p('d', K.sag[0]); this.tasi = false; this.c = 0; this.t3c = f0.t3 > .6 ? f0.t3 - 2 * Math.PI : f0.t3;
    }
    if (G?.bom && ist.t1 > 0) ist.t1 = Math.min(ist.t1, bomHiz(f0, this.Va));
    if (G?.debi) { const iz = this.wy * M.palet.iz / 2, h = this.hid = paylas({ ist, wa: this.wa, hizlanir: Math.abs(donus) > Math.abs(this.wa) + .03, moment: bomMoment(f0, this.Va), kazi: Math.min(1, this.F / FMAX), yer: this.gomulu > .02, palet: [this.vy + iz, this.vy - iz], devir: this.devir ?? 1 }); for (const m of MAFSAL) ist[m] *= h[m]; donus *= h.donus; } const ek = 1 / (1 + .35 * dolu), agir = G?.kol ? kolOrani(f0, this.Va) : { t1: ek, ic: ek, d: ek }, I = this.iv;
    for (const m of MAFSAL) { const y = ist[m] > w[m] ? 1 : 0, am = Math.abs(ivme[m][y]) * agir[m], son = ist[m] > 0 ? SINIR[m][1] - q[m] : q[m] - SINIR[m][0]; ist[m] = Math.sign(ist[m]) * Math.min(Math.abs(ist[m]), .02 + Math.sqrt((K.kip === 'kolay' ? 1.1 : 1.5) * am * Math.max(0, son - Math.abs(w[m]) * .08)));
      _e.v = w[m]; _e.i = I[m]; w[m] = eksen(_e, ist[m], am, K.kip === 'kolay' ? .06 : M.valf.kol, dt); I[m] = _e.i; const kal = Math.max(0, w[m] > 0 ? SINIR[m][1] - q[m] : q[m] - SINIR[m][0]), yas = Math.min(.03 + Math.sqrt(1.9 * am * kal), .012 + kal * 9); if (Math.abs(w[m]) > yas) { const v1 = Math.sign(w[m]) * yas; I[m] = (v1 - w[m]) / dt + I[m]; I[m] = sinir(I[m], -am, am); w[m] = v1; }   let v = q[m] + w[m] * dt; if (v < SINIR[m][0]) { v = SINIR[m][0]; w[m] = I[m] = 0; } if (v > SINIR[m][1]) { v = SINIR[m][1]; w[m] = I[m] = 0; } q[m] = v; }
    if (K.kip !== 'kolay' && G?.debi) { const z = 1 - Math.exp(-dt * 9 * sinir((this.Fh || 0) / FMAX - 1, 0, 4)); for (const m of MAFSAL) { w[m] -= w[m] * z; I[m] -= I[m] * z; } if (this.gomulu > .12 && Math.abs(this.wa) > .06) { const y = 1 - Math.exp(-dt * (4 + 14 * Math.min(1, this.gomulu))); this.wa -= this.wa * y; I.a -= I.a * y; } }
    const wOnce = this.wa; _e.v = this.wa; _e.i = I.a; this.wa = eksen(_e, donus, aD || aE * (Math.sign(donus - this.wa) !== Math.sign(this.wa) ? 1.5 : 1) * (1 - .15 * dolu), M.valf.donus, dt); I.a = _e.i; this.a = sar(this.a + this.wa * dt);
    let f = ileri(q);
    if (K.kip !== 'kolay') this.kolT = this.t; if ((K.kip !== 'kolay' || G && this.t - (this.kolT ?? -9) < 4) && this.kamyonda(f, this.a) > .10) { const gir = (g, a) => Math.max(0, this.kamyonda(g, a) - .10);
      const kolda = !(kovaAlt(f.B, f.t3) > alt0 + 1e-6 && f.B[1] > f0.B[1] && kovaAlt(f0.B, f0.t3) > KM.kasa.taban - .35 && (gir(f0, a0) > 0 || this.kamyon.kasada(...this.dunya(f0.B[0], 0, a0)))) && gir(f, a0) > gir(f0, a0) + 1e-6, g = kolda ? f0 : f, donuste = gir(g, this.a) > gir(g, a0) + 1e-6;
      if (kolda || donuste) { if (donuste) { this.a = a0; this.wa *= -.1; I.a = 0; } if (kolda) { for (const m of MAFSAL) { q[m] -= w[m] * dt; w[m] *= -.15; I[m] = 0; } f = ileri(q); } if (K.kip !== 'kolay' && this.t - (this.carpSon || -9) > .6) this.olay('carpma'); this.carpSon = this.t; if (K.kip === 'kolay') { this.Q = (this.f = f, this.simdiki()); this.Qv = [0, 0]; this.Qh = null; } } }
    if (K.kip !== 'kolay') { this.Q = this.simdiki(); K.P = this.simdiki(); K.donusHedef = this.a; }
    this.f = f;
    this.kaz(f0, a0, f, dt);
    this.dok(f, dt);
    const [bx, bz] = this.dunya(f.B[0] - .5), alt = kovaAlt(f.B, f.t3); this.ustunde = this.kamyon.kasada(bx, bz, 1.1) && (alt < 2.9 || this.V > .15); this.yolda = bz < -3.6 && bz > -8 && bx < 3.4 && alt < 3.3; this.kamyon.adim(dt, this);
    for (let i = this.hava.length - 1; i >= 0; i--) { const p = this.hava[i]; if ((p.t -= dt) > 0) continue; this.hava.splice(i, 1); const K1 = this.kamyon;
      if (K1.durum === 'yukleniyor' && K1.kasada(p.x, p.z)) { const [u, v] = K1.yerel(p.x, p.z); p.V = K1.kasa.birak(u, v, p.V, .2); K1.cokV -= .9 * p.V0; K1.egV -= .10 * p.V0 * u; this.sonDus = 'kasa'; } else this.sonDus = 'yer';
      if (p.V > 0) { const kal = this.zemin.birak(p.x, p.z, p.V, .17, p.k); if (kal > 0) this.zemin.birak(sinir(p.x, this.is.arsa.x0 + .3, this.is.arsa.x1 - .3), sinir(p.z, this.is.arsa.z0 + .3, this.is.arsa.z1 - .3), kal, .3, p.k); } }
    if (((this.t * 60 + .5) | 0) % 9 === 0) this.gocen = this.zemin.gocur();
    this.zemin.ak(); if (this.kamyon.durum === 'yukleniyor') this.kamyon.kasa.ak();
    if (this.kamyon.kasa.tasan.length) { for (const s of this.kamyon.kasa.tasan) this.kamyon.tasti += s[2]; if (this.kamyon.tasti > .35 && this.kamyon.ton() > 4) this.gonder = true;
      for (const [u, v, h] of this.kamyon.kasa.tasan) { const s = this.kamyon.dunya(u + Math.sign(u) * .1 * (Math.abs(u) > 2.1), v + Math.sign(v) * .22 * (Math.abs(v) > 1.1)); this.zemin.birak(s[0], s[1], h, .15); } this.kamyon.kasa.tasan.length = 0; }
    const r = f.B[0], hedE = (.22 * (r - 6) / 3 + 1.15 * (this.V / M.kovaHacim) * r / 8 - .8 * Math.min(1, this.F / FMAX) + (I.t1 * .20 - I.ic * .06) * (1 + .5 * dolu)) * RAD, ww = 2 * Math.PI * .95;
    this.egimV += ((hedE - this.egim) * ww * ww - 2 * (G?.burun ? .46 - .03 * dolu : .2) * ww * this.egimV) * dt; this.egim += this.egimV * dt;
    if (G?.burun) this.burunAdim(f, f0, dt);
    this.yanV += ((-(this.wa - wOnce) / dt * .35 * RAD - this.yan) * ww * ww - 2 * .22 * ww * this.yanV) * dt; this.yan += this.yanV * dt;
    let hr = 0; for (const m of MAFSAL) hr += Math.abs(w[m]) / Math.abs(HIZ[m][1]); hr += Math.abs(this.wa) / HIZ.donus * .8 + Math.abs(this.vy) * .9 + Math.abs(this.wy) * 1.2; this.yuk = yaklas(this.yuk, sinir(.12 + .2 * hr + .75 * Math.min(1, this.F / FMAX), 0, 1), dt * 3.5); this.hareket = hr;
  }
  burunAdim(f, f0, dt) {
    const B = AGIRLIK.burun, kalk = this.Fd > burunEsik(f, this.Va); if (kalk) this.burunV = yaklas(this.burunV, B.hiz, dt * 2.5); else if (this.burun > 0) this.burunV -= burunDusus(f, this.Va) * dt; else this.burunV = 0;
    if (kalk && !(this.burun > 0)) this.olay('burun'); this.burun += this.burunV * dt; const u = B.azami * RAD; if (this.burun > u) { this.burun = u; this.burunV = Math.min(0, this.burunV); }
    if (this.burun <= 0 && this.burunV < 0) { this.burun = 0; this.egimV += Math.min(.10, -this.burunV * .22); if (this.burunV < -.12) this.olay('oturdu', { hiz: -this.burunV }); this.burunV = 0; }
    const vB = (f.B[1] - f0.B[1]) / dt, aB = sinir((vB - this.vB) / dt, -12, 12), d = this.V / M.kovaHacim, w = 2 * Math.PI * (2.4 - .5 * d), yer = this.gomulu > -.05; this.vB = vB; this.esneV += (-w * w * this.esne - 2 * (yer ? 1 : .45 - .05 * d) * w * this.esneV - (yer ? 0 : aB)) * dt; this.esne = sinir(this.esne + this.esneV * dt, -.06, .06);
  }
  kaz(f0, a0, f, dt) {
    const Z = this.zemin, W = M.kovaEn, t = f.t3 > .6 ? f.t3 - 2 * Math.PI : f.t3; this.kesti = 0; let Fh = 0, Fd = 0;
    if (t < -165 * RAD || t > -50 * RAD) { this.Fh = 0; this.F = yaklas(this.F, 0, FMAX * 5 * dt); this.Fd = yaklas(this.Fd, 0, FMAX * 5 * dt); return; }
    const kot = this.komut.kip === 'kolay' && this.komut.yardim !== false ? this.kot(...this.dunya(f.T[0])) : -99, y0 = Math.max(f0.T[1], kot), y1 = Math.max(f.T[1], kot), p0 = this.dunya(f0.T[0], 0, a0), p1 = this.dunya(f.T[0], 0, this.a), dr = f.T[0] - f0.T[0], dy = y1 - y0;
    const n = 20, m = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / .06)); let b = 0, g = 0, km = 0; const disa = dr > .0015 && dr > -dy;
    for (let j = 1; j <= m; j++) { const u = j / m, x = ara(p0[0], p1[0], u), z = ara(p0[1], p1[1], u), y = ara(y0, y1, u), aa = a0 + sar(this.a - a0) * u, sx = -Math.sin(aa), sz = Math.cos(aa);
      for (let i = 0; i <= n; i++) { const s = (i / n - .5) * (W - .02), k = Z.i(x + sx * s, z + sz * s); if (k >= 0 && Z.kes(k, y)) { b += Z.sonB; g += Z.sonG; km += Z.sonK; } } }
    const yon = Math.abs(dr) > 4e-4 ? Math.sign(dr) : 0, kk = direnc(y1); let th = 0, ks = 0;
    for (const s of [-.45, -.15, .15, .45]) { const [x, z] = this.dunya(f.T[0] + yon * .11, s), k = Z.i(x, z); if (k < 0) continue; const h = Z.h(k) - y1; if (h <= 0) continue; const gv = Math.min(h, Z.gv[k]); th += h / 4; ks += (gv * 35e3 + (h - gv) * kk) / 4; }
    if (dy < -4e-4 && th > 0) Fd = ks / th * W * .18 * Math.min(1, th / .18) * -dy / Math.hypot(dr, dy);
    if (yon || dy < -1e-4) Fh = (yon ? ks * W : 0) + (dy < -4e-4 && th > 0 ? kk * W * .18 : 0);   this.Fd = yaklas(this.Fd, Fd, FMAX * 6 * dt);
    this.Fh = Fh;   this.F = yaklas(this.F, Math.min(Fh, FMAX * 1.05), FMAX * 6 * dt);
    let V = b * TOPRAK.kabarma + g; if (V > 0) {
      this.kazilan += b; this.kesti = V; this.sonKes = [p1[0], y1, p1[1]];
      const yanK = V * .035, bos = Math.max(0, M.kovaHacim - this.V); let al = disa ? 0 : Math.min(V - yanK, bos); this.V += al; const kp = km / V; this.Vk += al * kp; let kal = V - al;
      const y = Math.min(kal, yanK); for (const s of [-1, 1]) { const [x, z] = this.dunya(f.T[0] + .15, s * (W / 2 + .14)); kal -= y / 2 - Z.birak(x, z, y / 2, .1, kp); }
      if (kal > 1e-12) { const [x, z] = this.dunya(f.T[0] + (disa ? .32 : -.3)); const art = Z.birak(x, z, kal, .16, kp); if (art > 0) this.V += art; }
      for (let i = this.taslar.length - 1; i >= 0; i--) { const s = this.taslar[i], c = Math.cos(this.a), q = Math.sin(this.a), u = (s.x - this.mx) * c + (s.z - this.mz) * q - f.T[0], v = -(s.x - this.mx) * q + (s.z - this.mz) * c; if (Math.abs(v) < W / 2 && Math.abs(u) < s.r + .05 && y1 < s.y + s.r) { this.taslar.splice(i, 1); this.durak = .16; this.kovaTas++; this.egimV += .035; this.olay('tas', { x: s.x, y: s.y, z: s.z, r: s.r }); } }
    }
    const B = this.is.boru; this.boruYakin = !this.boruDegdi && this.gomulu > .05 && Math.abs(p1[0] - B.x) < .5 && y1 < B.bant + .14 && Math.abs(p1[1]) < 3; for (const s of [-.55, 0, .55]) { const [x, z] = this.dunya(f.T[0], s); if (Math.abs(x - B.x) < B.r + .05 && Math.abs(z) < 3 && Math.abs(y1 - B.y) < B.r + .05 && this.gomulu > -.2) { if (this.t - this.boruSon > 1.5) { this.boruDegdi++; this.durak = .5; this.egimV += .03; this.olay('boru', { x: B.x, y: B.y, z }); } this.boruSon = this.t; break; } }
    const E = this.eski; if (E?.var && this.gomulu > -.05) for (const s of [-.55, 0, .55]) { const [x, z] = this.dunya(f.T[0], s), u = Math.hypot(x - E.x, y1 - E.y) - E.r; if (Math.abs(z) > 3) continue; if (u < E.ikaz) E.yakin = true; if (u < .04) { if (this.t - this.boruSon > 1.5) { this.boruDegdi++; E.degdi = true; this.durak = .5; this.egimV += .03; this.olay('boru', { x: E.x, y: E.y, z }); } this.boruSon = this.t; break; } }
  }
  dok(f, dt) {
    this.akis = 0; if (this.V <= 1e-9) { this.V = this.Vk = 0; this.yap = 0; return; }
    const kp = this.gomulu > .06 && this.komut.kip === 'kolay' && !this.tasi ? 1 : this.gomulu > .1 && f.t3 < 0 && f.t3 > -2.9 ? 1 : kap(f.t3), faz = this.V - kp * M.kovaHacim; if (faz <= 0) return; let birakmaz = 0; if (this.camur && kp * M.kovaHacim < this.camur.yapisan * M.kovaHacim) { const Y = this.camur, w = this.komut.kip === 'kolay' ? this.w.d : (this.komut.sag?.[0] || 0) * .4;   if (this.V <= Y.yapisan * M.kovaHacim + 1e-6) { this.yap += dt; if (Math.abs(w) > .12 && Math.sign(w) !== this.silkYon) { if (this.silkYon) this.yap += Y.silk; this.silkYon = Math.sign(w); } } else this.yap = this.silkYon = 0; if (this.yap < Y.bekle) birakmaz = Y.yapisan * M.kovaHacim; }
    let q = Math.min(faz, (.3 + 3 * faz / M.kovaHacim) * M.kovaHacim * dt * this.serpme()); if (this.V < .012) q = this.V; if (birakmaz) { q = Math.min(q, this.V - birakmaz); if (q <= 1e-9) return; } const kq = this.Vk > 0 ? this.Vk / this.V : 0; this.Vk -= q * kq; this.V -= q; this.akis = q / dt; if (this.V <= 1e-9) { this.V = 0; if (this.kovaTepe > .25) this.kepce++; this.kovaTepe = 0; }
    const p = kesitNokta(f.B, f.t3, [1.25, .12]), s = (this.r() - .5) * .95, [x, z] = this.dunya(p[0], s), son = this.hava[this.hava.length - 1];
    if (son && this.t - son.dog < .03) { son.k = (son.k * son.V + kq * q) / (son.V + q); son.V += q; son.V0 += q; return; }
    const alt = this.kamyon.durum === 'yukleniyor' && this.kamyon.kasada(x, z) ? KM.kasa.taban + .4 : this.zemin.yuk(x, z); this.hava.push({ x: x + (this.r() - .5) * .2, z: z + (this.r() - .5) * .1, y: p[1], V: q, V0: q, k: kq, dog: this.t, t: Math.sqrt(2 * Math.max(.05, p[1] - alt) / 9.81) });
    if ((this.komut.bosalt || this.komut.kip !== 'kolay') && this.t - (this.dokSon ?? -9) > 2) { this.olay('dokme', { kasa: this.kamyon.kasada(x, z), cukur: x > this.is.cukur.x0 && x < this.is.boruPayi.x1 && Math.abs(z) < this.is.cukur.z1 }); } this.dokSon = this.t;
  }
  olcum() {
    const Z = this.zemin, C = this.is.cukur, B = this.is.boruPayi, tol = this.is.hosgoru; let n = 0, top = 0, duz = 0, sap = 0, fazla = 0, derin = 0, kalan = 0, nb = 0, tb = 0; const hc = [], ys = new Float32Array(Math.ceil((C.x1 - C.x0) / Z.c + 1) * Math.ceil((C.z1 - C.z0) / Z.c + 1));
    for (let k = 0; k < Z.tb.length; k++) { const i = k % Z.nx, j = (k - i) / Z.nx, x = Z.x0 + (i + .5) * Z.c, z = Z.z0 + (j + .5) * Z.c, h = Z.h(k), h0 = this.ilk[k];
      if (z > C.z0 && z < C.z1 && x > C.x0 && x < C.x1) { const e = h - C.y; ys[n++] = h; const t = Math.abs(e) <= tol ? 1 : e < 0 ? sinir(1 + (e + tol) / .5, 0, 1) : sinir((h0 - h) / (h0 - C.y), 0, 1); top += t; if (Math.abs(e) <= tol) duz++; sap += Math.abs(e); if (e > tol) kalan += e * Z.A; if (e < -.12) derin += (-e) * Z.A; hc.push(x, z, e); }
      else if (z > C.z0 && z < C.z1 && x >= B.x0 && x < B.x1) { nb++; tb += h < B.y + .15 ? 1 : sinir((h0 - h) / (h0 - B.y - .15), 0, 1); }
      else if (x < C.x0 - .3 || x > B.x1 + .3 || z < C.z0 - .3 || z > C.z1 + .3) { const d = this.ilk[k] - Z.tb[k] - (h0 > .15 ? 9 : 0); if (d > .1) fazla += d * Z.A; } }
    const sekil = (top + tb) / (n + nb);
    ys.sort(); return { sekil, inilen: Math.max(0, -ys[Math.floor(ys.length * .06)]), duz: duz / n, sapma: sap / n, kalan, fazla, derin, bant: tb / nb, dokulen: Math.max(0, this.disari() - this.disariIlk), kazilan: this.kazilan, sure: this.sure, kepce: this.kepce, boru: this.boruDegdi, kip: this.kolayla ? 'kolay' : 'usta', hucre: hc };
  }
  bitir() { if (this.bitti) return this.sonuc; this.bitti = true; return this.sonuc = this.olcum(); }
}
export function zeminKur(z, r, is = IS) {
  const k0 = r() * 90;
  for (let k = 0; k < z.tb.length; k++) { const i = k % z.nx, j = (k - i) / z.nx, x = z.x0 + (i + .5) * z.c, y = z.z0 + (j + .5) * z.c; let h = (bulut(x * .35 + k0, y * .35, 4) - .5) * .22 + (bulut(x * 1.9, y * 1.9 + k0, 3) - .5) * .07;
    const yakin = Math.hypot(x - 1.5, y * 1.2); h *= .35 + .65 * yumusak(3.5, 9, yakin);
    for (const w of [-.95, .95]) { const d = Math.abs(y - is.kamyon.z - w + Math.sin(x * .4) * .06); h -= .075 * Math.exp(-d * d / .03) * yumusak(3.4, 1.5, x); h += .035 * Math.exp(-(d - .3) * (d - .3) / .015) * yumusak(3.4, 1.5, x); }
    z.tb[k] = h; z.puruz[k] = .82 + .36 * r(); z.taze[k] = .12 * r();
    let g = 0; for (const [a, b, s, u] of [[10.6, 5.2, 1.35, 1.5], [9.0, 6.4, .95, .8], [11.4, 3.0, .85, .7], [-9.5, 6.4, 1.0, .8], [11.2, -7.2, .8, .6]]) { const d = Math.hypot((x - a) * (1 + .15 * Math.sin(b * 3)), y - b) / s; g = Math.max(g, u * Math.max(0, 1 - d * .62) - .1); } if (g > 0) { z.gv[k] = g * (.8 + .45 * bulut(x * 2.2, y * 2.2, 3)); z.taze[k] = .18; } }
  z.akt = [0, 0, z.nx - 1, z.nz - 1]; for (let t = 0; t < 120; t++) z.ak(); z.akt = [1e9, 1e9, -1, -1]; z.kir = [0, 0, z.nx - 1, z.nz - 1]; for (let k = 0; k < z.taze.length; k++) z.taze[k] = Math.min(z.taze[k], .2);
}
