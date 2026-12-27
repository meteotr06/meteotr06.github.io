import { MAKINE as M } from '../veri/makine.js';
import { HENDEK } from '../veri/hendek.js';
import { RAD, sinir, sar } from './hesap.js';
import { kesitNokta, PIM } from './kinematik.js';
import { Oyun, ADIM } from './oyun.js';
const BOS = { x: 1e6, y: -50, r: 0, bant: -50 };
export class Hendek extends Oyun {
  constructor(tohum = 17, is = HENDEK) {
    super(tohum, { ...is, boru: BOS }); this.hk = is; this.kamyon.durum = 'yok'; this.kamyon.s = 60; this.taslar = this.taslar.filter(t => Math.abs(t.z) < .55).map(t => ({ ...t, y: t.y * .8 }));
    const Z = this.zemin, K = is.kum; Z.km = new Float64Array(Z.gv.length); for (let i = 0; i < 40; i++) Z.birak(K.x0 + (i + .5) / 40 * (K.x1 - K.x0), K.z, K.hacim / 40, .28, 1); for (let i = 0; i < 90; i++) Z.ak(); Z.taze.forEach((v, k, a) => { a[k] = Math.min(v, .2); });
    this.yer = Float64Array.from(Z.tb); this.ilk = Float32Array.from(Z.tb, (v, k) => v + Z.gv[k]); this.disariIlk = this.disari(); this.kutle0 = this.kutle();
    this.asama = 'kaz'; this.n = 0; this.asili = false; this.boru = null; this.borular = []; this.kesimler = []; this.tut = 0; this.otur = 0; this.boruHata = ''; this.bosluk = 0;
    this.yatan = Array.from({ length: is.boru.adet }, (_, i) => ({ i, x: this.merkez(i), z: is.depo }));
  }
  get kayitAdi() { return 'is2-'; }
  kayitEk(mm) { const y = [...this.yatan]; if (this.boru) y.push({ i: this.boru.i, x: this.merkez(this.boru.i), z: this.hk.depo }); return { as: this.asama, n: this.n, km: mm(this.zemin.km), Vk: this.Vk, ezk: this.ezilenKum || 0, yatan: y, borular: this.borular, kes: this.kesimler, bos: this.bosluk }; }
  kayittan(e, m) { this.zemin.km.set(m(e.km)); for (let k = 0; k < this.zemin.km.length; k++) this.zemin.km[k] = Math.min(this.zemin.km[k], this.zemin.gv[k]); Object.assign(this, { asama: e.as, n: e.n, Vk: e.Vk, ezilenKum: e.ezk, yatan: e.yatan, borular: e.borular, kesimler: e.kes, bosluk: e.bos, boru: null, asili: false }); }
  uclar(i) { const B = this.hk.boru, b = B.uc - i * B.boy; return [b - B.boy, b]; }
  merkez(i) { const [a, b] = this.uclar(i); return (a + b) / 2; }
  dip(x) { const B = this.hk.boru; return -(B.dip - B.egim * (B.uc - x)); }
  parca(i) { const H = this.hk.hendek, [a, b] = this.uclar(i); return [i === this.hk.boru.adet - 1 ? H.x0 : a - .4, i ? b : H.x1]; }
  boruda(x) { return this.borular.find(b => x > b.x0 && x < b.x1); }
  boruAlti(b, x) { return b.y0 + (b.y1 - b.y0) * (x - b.x0) / (b.x1 - b.x0); }
  kot(x, z) {
    const H = this.hk.hendek, Z = this.zemin; if (x === undefined) return -9; if (x > H.x0 && x < H.x1 && Math.abs(z) < H.en / 2 + .1) { const b = this.boruda(x); if (b) return this.boruAlti(b, x) + this.hk.boru.cap + this.hk.ortu; return this.dip(x) - (this.asama === 'kaz' ? this.hk.yatak : 0); }
    const k = Z.i(x, z); return k < 0 ? 0 : this.yer[k];
  }
  sinirla(hx) { if (this.gomuluHendek()) { const c = Math.cos(this.a); if (c > .8) hx = Math.min(hx, ((this.borular.length ? this.borular.at(-1).x0 : this.hk.hendek.x1 + .08) - .14 - this.mx) / c); } return hx; }
  gomuluHendek() { const [x, z] = this.dunya(this.Q[0]); return this.Q[1] < -.25 && Math.abs(z) < .8 && !this.boruda(x); }
  yukselt(y, kt, dt) { return Math.min(kt, y + 2.2 * dt); }
  izle(hy, hx) { if (this.asama !== 'dolgu' || this.komut.yardim === false || hy > .2) return hy; const [x, z] = this.dunya(hx), H = this.hk.hendek; return Math.abs(z) < H.en / 2 + .1 && x > H.x0 && x < H.x1 ? Math.max(hy, .03) : this.kot(x, z) + .01; }
  surer() { return this.asama === 'dolgu' && this.komut.P[1] < .35; }
  serper() { if (this.asama !== 'kum' || this.komut.kip !== 'kolay' || !this.komut.bosalt) return false; const [x, z] = this.dunya(this.f.T[0]); return Math.abs(z) < 1.2 && x < this.hk.hendek.x1 + 1; }
  dokAci() { if (!this.serper()) return super.dokAci(); const f = sinir(1 - (this.V / M.kovaHacim - .12), 0, 1), y = .5 - Math.sin(Math.asin(1 - 2 * f) / 3); return (-180 + 28 + 56 * y) * RAD; }
  donusPay() { return this.boru ? .32 : 1; }
  serpme() { return this.serper() ? .28 : 1; }
  oturt(h) { return this.komut.kip === 'kolay' && this.asama !== 'dolgu' && (this.V < .1 || this.boru) && Math.abs(sar(h - this.hiza())) < .2 ? this.a + sar(this.hiza() - this.a) : h; }
  hiza() { return Math.atan2(-this.mz, 6); }
  basar(x, z, h) { const y = super.basar(x, z, h); if (y || !this.yatan.length) return y; const c = Math.cos(h), s = Math.sin(h), L = this.hk.boru.boy / 2; for (let u = -2.2; u <= 2.2; u += .4) for (const w of [-1.45, 1.45]) { const X = x + u * c - w * s, Q = z + u * s + w * c; for (const b of this.yatan) if (Math.abs(Q - b.z) < .15 && Math.abs(X - b.x) < L) return 'boru'; } return ''; }
  engel(r, a, zemin, icine) { const e = super.engel(r, a, zemin, icine); if (this.boru && this.boru.bagli) { e[0] += this.hk.sapan * .8; return e; } for (const b of this.yatan) for (const dr of [-.6, 0]) { const [x, z] = this.dunya(r + dr, 0, a); if (zemin && Math.abs(z - b.z) < .5 && Math.abs(x - b.x) < this.hk.boru.boy / 2 + .4 && !this.asili) e[0] = Math.max(e[0], .45); } return e; }
  kanca(f = this.f) { const p = kesitNokta(f.B, f.t3, PIM.kovaKulak), [x, z] = this.dunya(p[0]); return [x, p[1], z]; }
  adim() {
    if (this.asama === 'boru' && this.V < .02 && !this.komut.bosalt) { this.asili = true; this.tasi = true; } else if (this.asili) { this.asili = false; this.tasi = this.V > .1; }
    super.adim(); this.askida(ADIM); this.isciler(ADIM); if (((this.t * 60 + .5) | 0) % 15 === 0 && this.basladi) this.denetle();
  }
  askida(dt) {
    const A = this.hk, r = A.boru.cap / 2, L = A.boru.boy / 2, H = this.kanca(), kh = this.kh || H, hiz = Math.hypot(H[0] - kh[0], H[1] - kh[1], H[2] - kh[2]) / dt; this.kh = H; let b = this.boru;
    if (!b) { if (!this.asili) { this.tut = 0; return; } const y = this.yatan.find(q => q.i === this.n), d = y ? Math.hypot(H[0] - y.x, H[2] - y.z) : 9, g = y ? this.zemin.yuk(y.x, y.z) : 0; this.tut = d < .4 && H[1] - g < A.sapan + .35 && hiz < .25 ? this.tut + dt : 0; if (this.tut > .8) { this.yatan.splice(this.yatan.indexOf(y), 1); this.boru = b = { i: y.i, p: [y.x, g + r, y.z], o: [y.x, g + r, y.z], psi: 0, w: 0, bagli: true, yerles: 0 }; this.tut = 0; this.olay('boruBagli', { i: y.i }); } else return; }
    if (b.yerles) {
      b.yerles += dt; this.elle(b.i, .06 * dt / 1.2); const u = 1 - Math.exp(-dt * 3.5); b.p[0] += (this.merkez(b.i) - b.p[0]) * u; b.p[2] -= b.p[2] * u; b.psi -= b.psi * u; const s = this.yaslan(b.i); b.p[1] += ((s[0] + s[1]) / 2 + r - b.p[1]) * u;
      if (b.yerles > 1.6) { const [x0, x1] = this.uclar(b.i); this.borular.push({ i: b.i, x0, x1, y0: s[0], y1: s[1], destek: this.destek(b.i, s), kum: this.yukler(b.i).filter((_, k) => k % 3 === 0) }); this.boru = null; this.olay('boruYerinde', { i: b.i }); this.ilerle(); } return; }
    const p = b.p, vx = (p[0] - b.o[0]) * .990, vy = p[1] - b.o[1], vz = (p[2] - b.o[2]) * .990;   b.o = [...p]; const n = [p[0] + vx, p[1] + vy - 9.81 * dt * dt, p[2] + vz], S = A.sapan;
    for (let t = 0; t < 3; t++) { const dx = n[0] - H[0], dy = n[1] - H[1], dz = n[2] - H[2], d = Math.hypot(dx, dy, dz); if (d > S) { const k = S / d; n[0] = H[0] + dx * k; n[1] = H[1] + dy * k; n[2] = H[2] + dz * k; } }
    b.gergin = Math.hypot(n[0] - H[0], n[1] - H[1], n[2] - H[2]) > S - .004;
    const alt = (x, z) => { let y = -9; for (let i = -5; i <= 5; i++) y = Math.max(y, this.zemin.yuk(x + i / 5 * L * Math.cos(b.psi), z + i / 5 * L * Math.sin(b.psi))); return y; }; let g = alt(n[0], n[2]); b.duvar = false;
    if (g > n[1] - r + .12 && p[1] - r < g - .12) { const gx = alt(p[0], n[2]), gz = alt(n[0], p[2]); b.duvar = true; if (gz <= n[1] - r + .12) { n[2] = p[2]; g = gz; } else if (gx <= n[1] - r + .12) { n[0] = p[0]; g = gx; } else { n[0] = p[0]; n[2] = p[2]; g = alt(p[0], p[2]); } }
    b.temas = n[1] - r <= g + .002; if (b.temas) { n[1] = g + r; b.o[0] += (n[0] - b.o[0]) * .4; b.o[2] += (n[2] - b.o[2]) * .4; b.o[1] = n[1]; }
    b.w += (-6 * b.psi - 1.6 * b.w - .35 * this.wa * (b.temas ? 0 : 1)) * dt; b.psi += b.w * dt; if (b.temas) b.w *= .9; b.p = n;
    const v = Math.hypot(n[0] - b.o[0], n[2] - b.o[2]) / dt, m = this.merkez(b.i), icte = n[1] < -.35; this.boruHata = !b.temas ? '' : !icte ? 'kenar' : Math.abs(n[0] - m) > .35 ? 'boyuna' : Math.abs(n[2]) > .3 ? 'yana' : '';
    this.otur = b.temas && icte && !this.boruHata && v < .2 && Math.abs(b.psi) < .15 ? this.otur + dt : 0; if (this.otur > .4) { b.yerles = dt; b.bagli = false; this.otur = 0; this.olay('boruIndi', { i: b.i }); }
  }
  yukler(i) { const [a, b] = this.uclar(i), Y = []; for (let x = a + .05; x < b; x += .1) { let y = -9; for (const z of [-.05, .05]) y = Math.max(y, this.zemin.yuk(x, z)); Y.push([x, y]); } return Y; }
  yaslan(i) { const [a, b] = this.uclar(i), c = (a + b) / 2, Y = this.yukler(i); let en = -99, s = [0, 0]; for (const [x0, y0] of Y) if (x0 < c) for (const [x1, y1] of Y) if (x1 >= c) { const e = (y1 - y0) / (x1 - x0), m = y0 + e * (c - x0); if (m > en) { en = m; s = [y0 + e * (a - x0), y0 + e * (b - x0)]; } } return s; }
  destek(i, s) { const [a, b] = this.uclar(i), Y = this.yukler(i); return Y.filter(([x, y]) => s[0] + (s[1] - s[0]) * (x - a) / (b - a) - y < .025).length / Y.length; }
  isciler(dt) {
    if (this.f.T[1] < -.1 || !this.basladi) return; const Z = this.zemin; if (((this.t * 60 + .5) | 0) % 15) return; dt *= 15;
    if (this.asama === 'kum') { const k = this.kumDurum(); if (k.kum > .085 && k.oran < .97 && this.V < .3) this.elle(this.n, .02 * dt); }
    else if (this.asama === 'dolgu' && this.dolguDurum().oran > .82) { const H = this.hk.hendek, al = [], ver = []; for (const [k, x, z] of this.hucreler(H.x0, H.x1, 1.6)) { const e = this.ilk[k] - Z.h(k); if (Math.abs(z) < H.en / 2) { if (e > .05) al.push([e, k]); else if (e < -.03 && Z.gv[k] > .03) ver.push([-e, k]); } else if (e < -.03 && Z.gv[k] > .03) ver.push([-e, k]); }
      al.sort((a, b) => b[0] - a[0] || a[1] - b[1]); ver.sort((a, b) => b[0] - a[0] || a[1] - b[1]); let q = .015 * dt / Z.A; for (let i = 0; i < Math.min(al.length, ver.length) && q > 0; i++) { const n = al[i][1], k = ver[i][1], v = Math.min(q, al[i][0], ver[i][0] * .5, Z.gv[k]), m = v * Z.km[k] / Z.gv[k]; Z.km[k] -= m; Z.km[n] += m; Z.gv[k] -= v; Z.gv[n] += v; Z.isaretle(k); Z.isaretle(n); q -= v; } }
  }
  elle(i, en) {
    const [a, b] = this.uclar(i), Z = this.zemin, orta = new Map(), yan = new Map(); for (const [k, x, z] of this.hucreler(a - .1, b + .1, .55)) { const q = Math.round(x * 100), M = Math.abs(z) < .2 ? orta : yan; if (!M.has(q)) M.set(q, []); M.get(q).push(k); }
    const aktar = (k, n, q) => { q = Math.min(q, Z.gv[k]); if (q <= 0) return; const m = q * Z.km[k] / Z.gv[k]; Z.km[k] -= m; Z.km[n] += m; Z.gv[k] -= q; Z.gv[n] += q; Z.isaretle(k); Z.isaretle(n); };
    for (const [q, L] of orta) { const Y = yan.get(q) || [], h = this.dip(q / 100); L.forEach((k, j) => { const e = Z.h(k) - h, n = Y.length; if (!n) return; if (e > 0) aktar(k, Y[(j * 3 + (this.t * 60 | 0)) % n], Math.min(e, Math.abs(q / 100 - b) < .4 ? en * 2.5 : en)); else for (let c = 0, g = Math.min(-e, en); c < n && g > 0; c++) { const y = Y[(c + (this.t * 60 | 0)) % n], v = Math.min(g, Z.gv[y]); if (v > 0) { aktar(y, k, v); g -= v; } } }); }
  }
  *hucreler(x0, x1, w) { const Z = this.zemin; for (let j = 0; j < Z.nz; j++) { const z = Z.z0 + (j + .5) * Z.c; if (Math.abs(z) > w) continue; for (let i = 0; i < Z.nx; i++) { const x = Z.x0 + (i + .5) * Z.c; if (x > x0 && x < x1) yield [j * Z.nx + i, x, z]; } } }
  kaziDurum(i = this.n) { const [a, b] = this.parca(i); let n = 0, t = 0, kal = 0, sap = 0; for (const [k, x] of this.hucreler(a + .1, b - .1, .52)) { const e = this.zemin.h(k) - (this.dip(x) - this.hk.yatak); n++; if (e <= this.hk.hosgoru) t++; kal += Math.max(0, e) * this.zemin.A; sap += Math.abs(e); } return { oran: t / n, kalan: kal, sapma: sap / n }; }
  kumDurum(i = this.n) { const [a, b] = this.uclar(i), Z = this.zemin; let n = 0, t = 0, kum = 0, eksik = 0, fazla = 0; for (const [k, x] of this.hucreler(a, b, .32)) { const e = Z.h(k) - this.dip(x); n++; kum += Z.km[k]; if (Math.abs(e) <= .035 && Z.km[k] > .04) t++; if (e < 0) eksik -= e; else fazla += e; } return { oran: t / n, kum: kum / n, eksik: eksik / n, fazla: fazla / n }; }
  dolguDurum() { const H = this.hk.hendek; let n = 0, t = 0, kal = 0; for (const [k] of this.hucreler(H.x0, H.x1, H.en / 2)) { const e = this.ilk[k] - this.zemin.h(k); n++; if (e <= .10) t++; kal += Math.max(0, e) * this.zemin.A; } return { duz: t / n, kalan: kal, oran: this.bosluk ? sinir(1 - kal / this.bosluk, 0, 1) : 0 }; }
  enOlc(i) { const [a, b] = this.parca(i), Z = this.zemin, say = new Map(); for (const [k, x] of this.hucreler(a + .3, b - .3, 2)) { const q = Math.round(x * 100); say.set(q, (say.get(q) || 0) + (Z.h(k) < this.dip(x) / 2 ? Z.c : 0)); } const v = [...say.values()]; return { ort: v.reduce((x, y) => x + y, 0) / v.length, en: Math.max(...v) }; }
  havada() { return this.hava.some(h => Math.abs(h.z) < .8); }
  denetle() {
    if (this.asama === 'kaz') { const d = this.kaziDurum(); if (d.oran >= .92) { this.kesimler.push({ sapma: d.sapma, en: this.enOlc(this.n) }); this.asama = 'kum'; this.olay('asama', { ad: 'kum' }); } }
    else if (this.asama === 'kum') { if (this.kumDurum().oran >= .85 && this.f.T[1] > -.3 && this.V < .02 && !this.komut.bosalt && !this.havada()) { this.asama = 'boru'; this.olay('asama', { ad: 'boru' }); } }
    else if (this.asama === 'boru') { if (!this.boru && this.kumDurum().oran < .78) { this.asama = 'kum'; this.olay('asama', { ad: 'yatak' }); } }
    else if (this.asama === 'dolgu') { if (this.dolguDurum().oran >= this.hk.dolguYeter) { this.asama = 'tamam'; this.olay('asama', { ad: 'tamam' }); } }
  }
  ilerle() { this.n++; this.asili = false; this.tasi = false; this.asama = this.n < this.hk.boru.adet ? 'kaz' : 'dolgu'; if (this.asama === 'dolgu') this.bosluk = this.dolguDurum().kalan; this.olay('asama', { ad: this.asama }); }
  kaz(f0, a0, f, dt) { super.kaz(f0, a0, f, dt); for (const s of [-.5, 0, .5]) { const [x, z] = this.dunya(f.T[0], s), b = this.boruda(x); if (b && Math.abs(z) < this.hk.boru.cap / 2 + .04) { const y = this.boruAlti(b, x); if (f.T[1] < y + this.hk.boru.cap + .01 && f.T[1] > y - .3) { if (this.t - this.boruSon > 1.5) { this.boruDegdi++; this.durak = .5; this.olay('boru', { x, y, z }); } this.boruSon = this.t; break; } } } }
  olcum() {
    const B = this.borular, E = B.map(b => (b.y0 - b.y1) / (b.x1 - b.x0)), kad = B.slice(1).map((b, i) => Math.abs(b.y1 - B[i].y0)), d = this.dolguDurum(), ort = v => v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0;
    return { sure: this.sure, kepce: this.kepce, kazilan: this.kazilan, en: ort(this.kesimler.map(k => k.en.ort)), enBuyuk: Math.max(0, ...this.kesimler.map(k => k.en.en)), taban: ort(this.kesimler.map(k => k.sapma)), egim: E, tersAkan: B.reduce((t, b, i) => t + (E[i] <= 0 ? b.x1 - b.x0 : 0), 0), kademe: Math.max(0, ...kad), destek: ort(B.map(b => b.destek)), boruSayi: B.length, dolgu: d.oran, boru: this.boruDegdi, kip: this.kolayla ? 'kolay' : 'usta', tamam: this.asama === 'tamam' };
  }
}
