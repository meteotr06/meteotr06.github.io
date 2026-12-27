import { RAD, sinir, sar, zar } from './hesap.js';
import { Izgara } from './toprak.js';
import { Kamyon } from './kamyon.js';
import { eksen } from './hareket.js';
import { ADIM } from './oyun.js';
import { TOPRAK, KAMYON as KM } from '../veri/makine.js';
import { YUKLEYICI as Y, YUKIS } from '../veri/yukleyici.js';
const KIR = Y.kir * RAD, K0 = Y.kolAci[0] * RAD, K1 = Y.kolAci[1] * RAD, D0 = Y.kovaAci[0] * RAD, D1 = Y.kovaAci[1] * RAD;
export const HIZ = { kalk: (K1 - K0) / Y.sure.kaldir, in: (K1 - K0) / Y.sure.indir, bosalt: (D1 - D0) / Y.sure.bosalt, kivir: (D1 - D0) / Y.sure.kivir, kir: 2 * KIR / Y.sure.kir };
const TUT = [[-45, 0], [-30, .04], [-15, .30], [0, .62], [20, .88], [38, 1], [90, 1]];
export function tutar(t) { t /= RAD; for (let i = 1; i < TUT.length; i++) if (t <= TUT[i][0]) { const [a, p] = TUT[i - 1], [b, q] = TUT[i]; return p + (q - p) * sinir((t - a) / (b - a), 0, 1); } return 1; }
export function kesit(b, t) { const P = [Y.mil[0] + Y.kol * Math.cos(b), Y.mil[1] + Y.kol * Math.sin(b)], c = Math.cos(t), s = Math.sin(t), n = (u, v) => [P[0] + u * c - v * s, P[1] + u * s + v * c]; return { P, uc: n(Y.agiz, -Y.dip), topuk: n(0, -Y.dip) }; }
export class Yukleyici {
  constructor(tohum = 7, is = YUKIS) {
    this.tohum = tohum; this.is = is; const r = this.r = zar(tohum), A = is.arsa, c = is.hucre, z = this.zemin = new Izgara(A.x0, A.z0, Math.round((A.x1 - A.x0) / c), Math.round((A.z1 - A.z0) / c), c, null); for (let k = 0; k < z.puruz.length; k++) z.puruz[k] = .85 + .3 * r();
    for (let i = 0; i < 40; i++) z.birak(is.yigin.x + r.arasi(-.5, .5), is.yigin.z + r.arasi(-.5, .5) * is.yigin.boy, is.yigin.hacim / 40, .55); for (let i = 0; i < 500 && z.ak() > 1e-6; i++);
    this.kamyon = new Kamyon(r); this.x = Y.yer.x; this.z = Y.yer.z; this.h = 0; this.g = 0; this.v = 0; this.b = K0; this.d = 0; this.e = { v: { v: 0, i: 0 }, g: { v: 0, i: 0 }, b: { v: 0, i: 0 }, d: { v: 0, i: 0 } };
    this.V = 0; this.hava = []; this.olaylar = []; this.t = this.sure = 0; this.yk = 0; this.F = 0; this.patinaj = 0; this.tur = 0; this.dokulen = 0; this.carpma = 0; this.carpT = -9; this.devril = 0; this.w = 0; this.teker = 0; this.ustunde = this.yolda = this.gonder = false; this.basladi = this.bitti = false; this.yalpa = 0;
    this.kivir = this.tasi = this.kolayla = false; this.enV = this.kasaya = 0; this.one = this.oneV = 0; this.komut = { kip: 'usta', gaz: 0, kir: 0, kol: 0, kova: 0 }; this.kutle0 = this.kutle();
  }
  olay(ad, v = {}) { this.olaylar.push({ ad, ...v }); }
  kutle() { const h = this.zemin.hacim(); let g = h.g + this.V + this.kamyon.giden + (this.kamyon.durum === 'gidiyor' ? 0 : this.kamyon.hacim); for (const p of this.hava) g += p.V; return h.b + g / TOPRAK.kabarma; }
  ton() { return this.V / TOPRAK.kabarma * TOPRAK.yogunluk; }
  dunya(u, w = 0, x = this.x, z = this.z, h = this.h) { const c = Math.cos(h), s = Math.sin(h); return [x + u * c - w * s, z + u * s + w * c]; }
  mafsal() { return this.dunya(-Y.on); }
  arka() { const [x, z] = this.mafsal(), h = this.h - this.g; return [x - Y.arka * Math.cos(h), z - Y.arka * Math.sin(h), h]; }
  kes(b = this.b, d = this.d) { const k = kesit(b, d); for (const p of Object.values(k)) p[1] += this.yk; return k; }
  static CEVRE = (() => { const L = []; for (const w of [-1.25, 1.25]) for (const u of [-.72, 0, .72]) L.push([u, w, 0]); for (const w of [-1.2, 1.2]) for (const u of [0, -.8, -Y.arka, -Y.arka - .9, -Y.arka - 1.75]) L.push([u, w, 1]); L.push([-Y.arka - 1.75, 0, 1]); return L; })();
  deger(x, z, h, g, b, d) {
    const k = this.kes(b, d), alt = Math.min(k.uc[1], k.topuk[1]), A = this.is.sinir; let en = 0, gom = 0; const KT = this.kamyon, ic = (p, pay) => { const [a, b] = KT.yerel(p[0], p[1]), z = KT.durum === 'sokakta' ? 0 : KT.engel(...p, pay); return z ? [z, Math.max(.001, Math.min(KM.toplamBoy - KM.kasa.boy / 2 + pay - a, a + KM.kasa.boy / 2 + pay, KM.en / 2 + pay - Math.abs(b)))] : null; }; const dis = p => { en = Math.max(en, A.x0 - p[0], p[0] - A.x1, A.z0 - p[1], p[1] - A.z1); for (const [a, b, c, d] of this.is.engel) en = Math.max(en, Math.min(p[0] - a, b - p[0], p[1] - c, d - p[1])); };
    for (const w of [-Y.kovaEn / 2, 0, Y.kovaEn / 2]) for (const u of [k.topuk[0], k.uc[0]]) { const p = this.dunya(u, w, x, z, h); dis(p); const e = ic(p, .04), y = Math.max(alt, .05); if (e && e[0] > y) gom = Math.max(gom, Math.min(e[1], e[0] - y)); }
    const m = this.dunya(-Y.on, 0, x, z, h), ha = h - g; for (const [u, w, ar] of Yukleyici.CEVRE) { const p = ar ? this.dunya(u, w, m[0], m[1], ha) : this.dunya(u, w, x, z, h); dis(p); const e = ic(p, .06); if (e) gom = Math.max(gom, e[1]); }
    this.tasma = Math.max(0, en); this.gomme = gom; return gom > 0 ? 'kamyon' : en > 0 ? 'kenar' : '';
  }
  onunde() {
    const K = this.kamyon, yon = K.durum === 'geri' ? -1 : 1; if (K.durum !== 'geri' && K.durum !== 'gidiyor') return false; const k = this.kes(), alt = Math.min(k.uc[1], k.topuk[1]), m = this.mafsal(), ha = this.h - this.g, N = Yukleyici.CEVRE.map(([u, w, ar]) => [...(ar ? this.dunya(u, w, m[0], m[1], ha) : this.dunya(u, w)), 0]); for (const w of [-Y.kovaEn / 2, 0, Y.kovaEn / 2]) for (const u of [k.topuk[0], k.uc[0]]) N.push([...this.dunya(u, w), Math.max(alt, .05)]);
    const son = .5 + K.v * .5 + K.v * K.v / 3.2; for (let y = 0; ; y = Math.min(son, y + .5)) { const s = Math.max(0, K.s + yon * y); for (const [x, z, a] of N) if (K.engel(x, z, .12, s) > a) return true; if (y >= son || s === 0 && yon < 0) return false; }
  }
  carp(ne) { if (this.t - this.carpT > .8) { this.carpma += ne === 'kamyon'; this.olay(ne === 'kamyon' ? 'carpma' : 'kenar'); } this.carpT = this.t; }
  adim() {
    const dt = ADIM, H = this.komut, K = H.kip === 'kolay' ? this.yardim(H) : H, E = this.e, Z = this.zemin; this.t += dt; if (this.basladi && !this.bitti) this.sure += dt; if (H.gaz || H.kir || H.kol || H.kova) this.basladi = true; if (this.basladi && H.kip === 'kolay') this.kolayla = true;
    const m = Y.kutle + this.ton() * 1000, cek = Y.tutunma * m * 9.81;
    const zor = 1 - .7 * sinir(this.F / Y.koparma, 0, 1), kol = sinir(K.kol, -1, 1), kova = sinir(K.kova, -1, 1), yas = (v, a, b, h) => v > 0 ? Math.min(1, Math.sqrt(Math.max(0, b - a) / .10)) * h : Math.min(1, Math.sqrt(Math.max(0, a - (b === K1 ? K0 : D0)) / .10)) * h;
    eksen(E.b, kol > 0 ? yas(1, this.b, K1, kol * HIZ.kalk * zor) : yas(-1, this.b, K1, kol * HIZ.in), HIZ.kalk / .45, .2, dt); eksen(E.d, kova > 0 ? yas(1, this.d, D1, kova * HIZ.kivir * zor) : yas(-1, this.d, D1, kova * HIZ.bosalt), HIZ.bosalt / .30, .14, dt);
    let b = sinir(this.b + E.b.v * dt, K0, K1), d = sinir(this.d + E.d.v * dt, D0, D1); if (b === K0 || b === K1) E.b.v = E.b.i = 0; if (d === D0 || d === D1) E.d.v = E.d.i = 0;
    { const k = this.kes(b, d), alt = Math.min(k.uc[1], k.topuk[1]); if (alt < 0) { b = Math.min(K1, b - alt / (Y.kol * Math.max(.3, Math.cos(b)))); if (E.b.v < 0) E.b.v = E.b.i = 0; } }
    if (b !== this.b || d !== this.d) {
      this.deger(this.x, this.z, this.h, this.g, this.b, this.d); const g0 = this.gomme + 1e-9, t0 = this.tasma + 1e-9, bak = (x, z) => { this.deger(x, z, this.h, this.g, b, d); return Math.max(this.gomme - g0, this.tasma - t0); }, art = bak(this.x, this.z);
      if (art > 0) { const ne = this.gomme > g0 ? 'kamyon' : 'kenar', it = art * 1.2 + 1e-4, x = this.x - Math.cos(this.h) * it, z = this.z - Math.sin(this.h) * it; if (bak(x, z) <= 0) { this.x = x; this.z = z; } else { b = this.b; d = this.d; E.b.v = E.b.i = E.d.v = E.d.i = 0; } this.carp(ne); }
    } this.b = b; this.d = d;
    const gk = sinir(K.kir, -1, 1) * HIZ.kir, pay = gk > 0 ? KIR - this.g : this.g + KIR; eksen(E.g, gk * Math.min(1, Math.sqrt(Math.max(0, pay) / .12)), HIZ.kir / .35, .16, dt);
    const gaz = sinir(K.gaz, -1, 1), hed = gaz * (gaz > 0 ? Y.hiz.ileri : Y.hiz.geri) * (1 - .35 * sinir((this.b - 0) / K1, 0, 1)) * (1 - .3 * Math.abs(this.g) / KIR); E.v.v = this.v; const v0 = this.v; let v = eksen(E.v, hed, Math.abs(hed) < Math.abs(this.v) || hed * this.v < 0 ? 2.4 : 1.5, .3, dt);
    const Fd = this.v > -.01 && gaz > 0 ? this.F : 0, ist = m * (v - this.v) / dt + Fd; this.kayan = false; if (Math.abs(ist) > cek) { const n = this.v + (Math.sign(ist) * cek - Fd) / m * dt; v = Fd && this.v >= 0 ? Math.max(0, Math.min(v, n)) : n; E.v.i = 0; if (gaz > .3 && Fd > .6 * cek) { this.kayan = true; this.patinaj += dt; } } E.v.v = v;
    const tas = (v, gv) => { const g = sinir(this.g + gv * dt, -KIR, KIR), w = (v * Math.sin(this.g) + Y.arka * gv) / (Y.on * Math.cos(this.g) + Y.arka), hm = this.h + w * dt / 2; return { v, w, g, h: sar(this.h + w * dt), x: this.x + v * Math.cos(hm) * dt, z: this.z + v * Math.sin(hm) * dt }; }, ol = p => this.deger(p.x, p.z, p.h, p.g, this.b, this.d);
    const bak = p => { const n = ol(p), d = this.tasma, g = this.gomme; if (!n) return ''; ol(this); this.art = Math.max(g - this.gomme, d - this.tasma); return g > this.gomme + 1e-9 ? 'kamyon' : d > this.tasma + 1e-9 ? 'kenar' : ''; };
    const siyir = p => { const it = this.art * 1.05 + 1e-6; if (it > .4 * Math.max(Math.abs(p.v) * dt, .002)) return null; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = { ...p, x: p.x + a * it, z: p.z + c * it }; if (!bak(q)) return q; } return null; };
    let p = tas(v, E.g.v), ne = bak(p); this.siyrik = false; let sy = null; if (ne && (sy = siyir(p))) { p = sy; this.siyrik = true; if (ne === 'kamyon') this.carp(ne); } else if (ne) { const q = tas(v, 0); if (!bak(q)) { p = q; E.g.v = E.g.i = 0; } else { p = null; this.v = this.w = E.v.v = E.v.i = E.g.v = E.g.i = 0; } this.carp(ne); } if (p) { Object.assign(this, p); this.teker += v * dt + (this.kayan ? 1.4 * dt : 0); }
    { let y = 0; for (const s of [-1, 1]) { const p = this.dunya(0, s * Y.iz / 2); y += Math.min(.35, Z.yuk(...p)) / 2; } this.yk += (y - this.yk) * Math.min(1, dt * 7); }
    this.dal(dt); this.bosal(dt); this.dus(dt);
    for (let i = 0; i < 3; i++) Z.ak(); if (this.kamyon.durum === 'yukleniyor') { this.kamyon.kasa.ak(); this.kamyonKasa(); }   const u = this.kes().uc, [ux, uz] = this.dunya(u[0]); this.ustunde = this.kamyon.kasada(ux, uz, .3) && (this.V > .1 || this.d < -.2); this.yolda = this.kamyon.durum === 'yukleniyor' ? this.kamyon.engel(ux, uz, .4) > 0 : this.onunde(); this.kamyon.adim(dt, this); this.say();
    const T = this.ton() * 1000, hc = (1.15 * Y.kutle + (this.kes().P[1] + .3) * T) / (Y.kutle + T), yan = Math.abs(this.v * this.w) * hc / (9.81 * Y.iz / 2); this.devril = Math.max(this.devril, yan); this.yalpa += ((this.v * this.w) * -.012 - this.yalpa) * Math.min(1, dt * 5);
    { const w = 2 * Math.PI * 1.5, hed = sinir((this.v - v0) / dt, -3, 3) * .006 - this.ton() * .0021 - (this.d > .1 ? sinir(this.F / Y.koparma, 0, 1) * .014 : -sinir(this.F / Y.koparma, 0, 1) * .006); this.oneV += ((hed - this.one) * w * w - 2 * .22 * w * this.oneV) * dt; this.one += this.oneV * dt; }
  }
  yardim(H) {
    const o = { gaz: H.gaz, kir: H.kir, kol: H.kol, kova: H.kova }, k = this.kes(), alt = Math.min(k.uc[1], k.topuk[1]), git = (f, k, d) => Math.abs(f) < d ? 0 : sinir(f * k, -1, 1), KT = this.kamyon, var_ = KT.durum === 'yukleniyor';
    const [kx, kz] = KT.yerel(...this.dunya(k.uc[0])), sag = Math.abs(kz) - KM.kasa.en / 2, on = Math.abs(kx) < KM.kasa.boy / 2 + .6, bak = Math.cos(this.h - Math.atan2(KT.dunya(0, 0)[1] - this.z, KT.dunya(0, 0)[0] - this.x)) > .6, ara = Math.max(sag, Math.abs(kx) - KM.kasa.boy / 2), yakin = bak && ara < 4.2, pay = 1.1 + (this.b < 0 ? Y.kol * (1 - Math.cos(this.b)) : 0) + .45 * Math.max(0, this.v);
    if (!this.kivir && H.gaz > .2 && alt < .5 && this.F > 1.5e4 && (this.v < .30 || this.V > .55 * Y.kovaHacim)) this.kivir = true; if (this.d > .74 || H.gaz < -.1) { if (this.V > .15) this.tasi = true; this.kivir = false; } if (this.V < .12) this.tasi = false;
    if (this.tasi && !yakin && H.gaz > .2 && this.V < .55 * Y.kovaHacim) { let e = 0; for (const u of [.6, 1.2, 1.8]) e = Math.max(e, this.zemin.yuk(...this.dunya(k.uc[0] + u))); if (e > .3) this.tasi = false; } const dolu = this.tasi;
    if (!H.kova) o.kova = this.kivir ? (Math.floor(this.t * 2.2) % 3 ? 1 : 0) : dolu ? git((yakin ? .6 : .76) - this.d, 6, .01) : this.ustunde || yakin && alt > 1 ? 0 : git(-this.d, 6, .01);
    if (!H.kol) o.kol = this.kivir ? .45 : dolu ? (H.gaz > .2 && this.F > 1.5e4 ? 0 : yakin ? (this.b > .84 ? 0 : 1) : git(.45 - alt, 3, .02)) : yakin || this.yolda ? 0 : git((H.gaz < -.1 ? .12 : 0) - alt, 3, .02);
    if (dolu && yakin && H.gaz > 0) { if (ara < pay && (k.topuk[1] < 2.75 || !var_)) o.gaz = 0; else o.gaz = Math.min(H.gaz, on ? (Math.abs(kz) < .16 ? 0 : sinir(Math.abs(kz) * .55, .14, .75)) : .5); }
    return o;
  }
  say() { if (this.komut.kip !== 'kolay') { this.kivir = false; this.tasi = this.V > .3; } this.enV = Math.max(this.enV, this.V); if (this.enV > .4 && (this.V < .05 && !this.hava.length || this.dalan > 0 && this.kasaya > .3)) { if (this.kasaya > .3) this.tur++; this.enV = this.kasaya = 0; } if (!this.bitti && this.kamyon.gidenler.length >= this.is.kamyon) { this.bitti = true; this.olay('bitti'); } }
  dal(dt) {
    const Z = this.zemin, k = this.kes(), c = Z.c, u0 = k.topuk[0], u1 = k.uc[0], W = Y.kovaEn / 2, F0 = this.F; this.F = 0; this.dalan = 0; if (u1 - u0 < .15 || Math.min(k.uc[1], k.topuk[1]) > 2.6) return; const yer = u => k.topuk[1] + (k.uc[1] - k.topuk[1]) * (u - u0) / (u1 - u0);
    let H = 0, n = 0; for (let w = -W + c / 2; w < W; w += c) for (const e of [.08, .20]) { const p = this.dunya(u1 + e, w), i = Z.i(...p); if (i >= 0) { H += sinir(Z.h(i) - Math.max(k.uc[1], Z.tb[i]), 0, 1.6); n++; } } H /= n || 1; this.F = Y.gevsek * Y.kovaEn * H * (1 + .9 * this.V / Y.kovaHacim); this.F = F0 + (this.F - F0) * Math.min(1, dt / .14);
    const kap = Y.kovaHacim * tutar(this.d); let al = 0; const gor = this._g ||= new Set(); gor.clear(); for (let u = u0; u <= u1; u += c * .5) for (let w = -W; w <= W; w += c * .5) { const p = this.dunya(u, w), i = Z.i(...p); if (i < 0 || gor.has(i)) continue; gor.add(i); const y = Math.max(yer(u), Z.tb[i]); if (Z.h(i) > y + .004) { Z.kes(i, y); al += Z.sonG + Z.sonB * TOPRAK.kabarma; } }
    if (al > 0) { const yerV = Math.max(0, kap - this.V), gir = Math.min(al, yerV), art = al - gir; this.V += gir; this.dalan = gir; if (art > 0) { const e = Math.min(6, Math.ceil(art / .01)); for (let i = 0; i < e; i++) { const p = this.dunya(u1 + .22, (this.r() - .5) * Y.kovaEn * .9), A = this.is.arsa; Z.birak(sinir(p[0], A.x0 + .3, A.x1 - .3), sinir(p[1], A.z0 + .3, A.z1 - .3), art / e, .16); } } }
  }
  bosal(dt) {
    const kap = Y.kovaHacim * tutar(this.d), f = this.V - kap; this.akis = 0; if (f <= 1e-6) return; const q = Math.min(f, Math.max(.004, f * 5 * dt)), k = this.kes(); this.V -= q; if (this.V < 1e-6) {   } this.akis = q / dt;
    const P = 3; for (let i = 0; i < P; i++) { const [x, z] = this.dunya(k.uc[0] + .05 + this.r() * .12, (this.r() - .5) * Y.kovaEn * .82), kasa = this.kamyon.durum === 'yukleniyor' && this.kamyon.kasada(x, z), alt = kasa ? KM.kasa.taban + .4 : this.zemin.yuk(x, z); this.hava.push({ x, z, y: k.uc[1], V: q / P, dog: this.t, t: Math.sqrt(2 * Math.max(.02, k.uc[1] - alt) / 9.81) }); }
  }
  dus(dt) {
    const A = this.is.arsa; for (let i = this.hava.length - 1; i >= 0; i--) { const p = this.hava[i]; if ((p.t -= dt) > 0) continue; this.hava.splice(i, 1); let kal = p.V; if (this.kamyon.durum === 'yukleniyor' && this.kamyon.kasada(p.x, p.z)) { kal = this.kamyon.kasa.birak(...this.kamyon.yerel(p.x, p.z), p.V, .3); this.kamyon.cokV -= .9 * p.V; this.kamyon.egV -= .10 * p.V * this.kamyon.yerel(p.x, p.z)[0]; this.kasaya += p.V - kal; this.sonDus = 'kasa'; } if (kal > 0) { this.zemin.birak(sinir(p.x, A.x0 + .3, A.x1 - .3), sinir(p.z, A.z0 + .3, A.z1 - .3), kal, .22); this.sonDus = 'yer'; if (this.kamyon.engel(p.x, p.z, .9)) this.dokulen += kal; } }
  }
  kamyonKasa() { const K = this.kamyon, A = this.is.arsa; if (!K.kasa.tasan.length) return; for (const [u, v, h] of K.kasa.tasan) { K.tasti += h; this.dokulen += h; const s = K.dunya(u + Math.sign(u) * .1 * (Math.abs(u) > 2.1), v + Math.sign(v) * .22 * (Math.abs(v) > 1.1)); this.zemin.birak(sinir(s[0], A.x0 + .3, A.x1 - .3), sinir(s[1], A.z0 + .3, A.z1 - .3), h, .15); } K.kasa.tasan.length = 0; if (K.tasti > .35 && K.ton() >= this.is.enAz) this.gonder = true; }
  yolla() { const K = this.kamyon, t = K.ton(); if (K.durum !== 'yukleniyor') return false; if (t < this.is.enAz) { this.olay('azYuk', { t }); return false; } this.gonder = true; this.olay('korna'); return true; }
  bitir() { this.bitti = true; return this.olcum(); }
  olcum() { return { kip: this.kolayla ? 'kolay' : 'usta', sure: this.sure, tur: this.tur + (this.kasaya > .3 ? 1 : 0), tonlar: [...this.kamyon.gidenler], kasada: this.kamyon.durum === 'yukleniyor' ? this.kamyon.ton() : 0, dokulen: this.dokulen, carpma: this.carpma, patinaj: this.patinaj, devril: this.devril, bitti: this.kamyon.gidenler.length >= this.is.kamyon }; }
}
