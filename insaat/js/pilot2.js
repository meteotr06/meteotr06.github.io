import { RAD, sinir, sar } from './hesap.js';
import { ADIM } from './oyun.js';
import { kesitNokta } from './kinematik.js';
export class Pilot2 {
  constructor(o) { this.o = o; this.k = 'sec'; this.t = 0; this.say = 0; this.durakNo = 0; }
  gec(k) { this.k = k; this.t = 0; }
  git(x, z) { const o = this.o; return [Math.hypot(x - o.mx, z - o.mz), Math.atan2(z - o.mz, x - o.mx)]; }
  donuk(a, p = .03) { const o = this.o; o.komut.donusHedef = o.a + sar(a - o.a); return Math.abs(sar(a - o.a)) < p && Math.abs(o.wa) < .05; }
  ort(x, z, w, f) { let v = 0, n = 0; for (let i = -w; i <= w + .01; i += .15) for (let j = -w; j <= w + .01; j += .15) { v += f(x + i, z + j); n++; } return v / n; }
  aralik(kot, pay) { const o = this.o, [a, b] = o.parca(o.n); let x0 = 9, x1 = -9; for (let x = a + .08; x < b - .05; x += .1) { let v = 0; for (const z of [-.5, -.25, 0, .25, .5]) v += Math.max(0, o.zemin.yuk(x, z) - kot(x) - .01) / 5; if (v > pay) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } } return x1 > x0 - .01 ? [x0, x1] : null; }
  yiginYeri() { const o = this.o; let en = null; for (const [x, z] of [[4.6, 2.6], [5.6, 2.5], [6.7, 2.5], [5.2, 2.9], [3.9, 2.6], [7.4, 2.5]]) { const X = o.mx + x; if (X > 7.5 || (Math.abs(X - 3.4) < 1.6 || Math.abs(X - 7.2) < 1.6) && z > 3) continue; const y = this.ort(X, z, .45, (u, v) => o.zemin.yuk(u, v)); if (!en || y < en[2]) en = [X, z, y]; } return en; }
  kumYeri() { const o = this.o; let en = null; for (const d of [-1.2, -.6, 0, .6, 1.2]) { const X = o.mx + d; const y = this.ort(X, o.hk.kum.z, .45, (u, v) => { const k = o.zemin.i(u, v); return k < 0 ? 0 : o.zemin.km[k]; }); if (!en || y > en[1]) en = [X, y]; } return en; }
  serit(m, a) { const o = this.o, Z = o.zemin, c = Math.cos(a), s = Math.sin(a); let bos = 0, mr = 0, dolu = 0, r0 = 0, r1 = 0; for (let r = (-.5 - o.mz) / s; r < 9.2; r += .15) { let v = 0; for (const w of [-.45, -.15, .15, .45]) { const x = m + r * c - w * s, z = o.mz + r * s + w * c, k = Z.i(x, z); if (k >= 0) v += (Z.h(k) - o.ilk[k]) / 4; } const z = o.mz + r * s; if (z < .55) { if (!r0) r0 = r; bos += Math.max(0, -v) * .18; mr += Math.max(0, -v) * .18 * r; } else if (z > .7 && z < 4.2) { dolu += Math.max(0, v) * .18; if (v > .06) r1 = r; } } return { m, a, rv: bos > .01 ? mr / bos : r0 + .4, bos, dolu, r0: r0 + .15, r1: Math.min(9, Math.max(r1 + .15, r0 + 1.5)) }; }
  adim() {
    const o = this.o, K = o.komut, P = o.simdiki(); this.t += ADIM; o.basladi = true; K.yuru = [0, 0];
    if (this.t > 40) { this.takildi = this.k; return true; }
    if (o.asama !== this.son) { this.son = o.asama; if (o.asama === 'boru' ? !this.k.startsWith('boru') : ['kum', 'dolgu', 'tamam'].includes(o.asama) && (this.k.startsWith('boru') || o.asama === 'tamam')) { K.bosalt = false; this.gec('sec'); } }
    if (this.k === 'sec') { K.bosalt = false; if (o.asama === 'tamam') return true; if (o.asama === 'dolgu') { this.gec(o.mz > -3 ? 'yola' : 'dolguSec'); return false; }
      const hx = o.hk.durak[o.n]; if (Math.abs(o.mx - hx) > .12) { this.gec('cekil'); return false; }
      if (o.asama === 'kaz') { this.s = this.aralik(x => o.dip(x) - o.hk.yatak, .02); if (!this.s) this.s = this.aralik(x => o.dip(x) - o.hk.yatak, .004); if (!this.s) { this.takildi = 'kaz bitti sayilmadi'; return true; } this.kot = x => o.dip(x) - o.hk.yatak; this.gec('don'); }
      else if (o.asama === 'kum') { const d = o.kumDurum(); if (d.kum < .085 || d.eksik > d.fazla + .004) this.gec('kumaDon'); else { this.kot = x => o.dip(x); this.s = this.aralik(this.kot, .008) || [o.uclar(o.n)[0], o.uclar(o.n)[1]]; this.gec('don'); } }
      else if (o.asama === 'boru') this.gec('boruya'); }
    else if (this.k === 'cekil') { const e = o.hk.durak[o.n] - o.mx; K.P = [5.4, 1.4]; if (P[1] > 1) K.yuru = [sinir(e * 1.4, -1, 1), 0]; if (Math.abs(e) < .06 && Math.abs(o.vy) < .05) this.gec('sec'); }
    else if (this.k === 'don') { const r = this.s[1] - o.mx; K.P = [r, .6]; if (this.donuk(o.mh, .012) && Math.abs(P[0] - r) < .12) this.gec('dal'); }
    else if (this.k === 'dal') { const r = this.s[1] - o.mx; K.P = [r, this.kot(this.s[1])]; if (this.t > .5 && (o.gomulu > .28 || Math.abs(P[1] - K.P[1]) < .03 || this.t > 1.8)) { this.r = r; this.gec('cek'); } }
    else if (this.k === 'cek') { const r0 = this.s[0] - o.mx - .05; this.r = Math.max(r0, Math.min(this.r, P[0] + .5) - 1.4 * ADIM); K.P = [this.r, this.kot(o.mx + P[0])]; if (o.tasi || P[0] < r0 + .06 || this.t > 9) this.gec('kaldir'); }
    else if (this.k === 'kaldir') { K.P = [sinir(P[0], 4.4, 7.2), 1.7]; if (P[1] > .5) { if (o.V < .03) this.gec('sec'); else { this.y = this.yiginYeri(); this.gec(o.asama === 'kum' || o.Vk > o.V * .5 ? 'kumaIade' : 'yigina'); } } }
    else if (this.k === 'yigina') { const [r, a] = this.git(this.y[0], this.y[1]); K.P = [r, Math.max(1.5, this.y[2] + 1.1)]; if (this.donuk(a, .05) && Math.abs(P[0] - r) < .25) this.gec('dok'); }
    else if (this.k === 'dok') { K.bosalt = true; if (o.V < .005 && this.t > .5) { K.bosalt = false; this.say++; this.gec('sec'); } }
    else if (this.k === 'kumaIade' || this.k === 'kumaDon') { this.y = this.y2 || this.kumYeri(); const [x] = this.k === 'kumaDon' ? this.kumYeri() : [o.mx]; const [r, a] = this.git(x, o.hk.kum.z); this.kr = r; const iade = this.k === 'kumaIade'; K.P = [r + (iade ? 0 : .8), 1.5]; if (this.donuk(a, .04) && Math.abs(P[0] - K.P[0]) < .2) this.gec(iade ? 'dok' : 'kumDal'); }
    else if (this.k === 'kumDal') { K.P = [this.kr + .8, .05]; if (P[1] < .12 || this.t > 2) { this.r = this.kr + .8; this.gec('kumCek'); } }
    else if (this.k === 'kumCek') { this.r = Math.max(this.kr - .9, this.r - 1.2 * ADIM); K.P = [this.r, .03]; if (o.tasi || P[0] < this.kr - .82 || this.t > 5) this.gec('kumKaldir'); }
    else if (this.k === 'kumKaldir') { K.P = [6.2, 1.7]; if (P[1] > 1.1) { if (o.V < .1) this.gec('kumaDon'); else this.gec('kumGetir'); } }
    else if (this.k === 'kumGetir') { const [a, b] = o.parca(o.n); K.P = [b - o.mx - .45, 1.2]; if (this.donuk(o.mh, .03) && Math.abs(P[0] - K.P[0]) < .15) { this.r = K.P[0]; this.x0 = a; this.gec('kumSer'); } }
    else if (this.k === 'kumSer') {
      const [a, b] = o.parca(o.n); let en = null; for (let x = a + .3; x <= b - .25; x += .15) { let v = 0; for (const d of [-.15, 0, .15]) for (const z of [-.3, 0, .3]) v += Math.max(0, o.dip(x + d) - o.zemin.yuk(x + d, z)); if (!en || v > en[1]) en = [x, v]; }
      const ag = kesitNokta(o.f.B, o.f.t3, [1.25, .12])[0], h = en[0] - o.mx; this.r += sinir(h - this.r, -1.3 * ADIM, 1.3 * ADIM); K.P = [this.r + P[0] - ag, .9]; K.bosalt = this.t > .5; const d = o.kumDurum(); if (o.V < .005 || (d.kum > .10 && d.eksik < .010)) { K.bosalt = false; this.gec(o.V > .05 ? 'kumaIade' : 'sec'); } }
    else if (this.k === 'boruya') { const y = o.yatan.find(q => q.i === o.n); if (o.boru) { this.gec('boruKaldir'); return false; } if (!y) { this.gec('sec'); return false; } const H = o.kanca(), [r, a] = this.git(y.x, y.z), rh = Math.hypot(H[0] - o.mx, H[2] - o.mz), kay = P[0] - rh, d = this.donuk(a, .02), y0 = Math.abs(rh - r) < .12 && d ? 1.55 : 2.4; K.P = [r + kay, P[1] + sinir(y0 - H[1], -.6, .8)]; }
    else if (this.k === 'boruKaldir') { const b = o.boru; if (!b) { this.gec('sec'); return false; } const H = o.kanca(), x = o.merkez(b.i), [r, a] = this.git(x, 0), rh = Math.hypot(H[0] - o.mx, H[2] - o.mz), kay = P[0] - rh, yuk = H[1] > 2.15; const d = yuk || this.kalkti ? this.donuk(a, .012) : (this.donuk(o.a), false); if (yuk) this.kalkti = 1; const sakin = Math.hypot(b.p[0] - H[0], b.p[2] - H[2]) < .06; if (d && Math.abs(rh - r) < .06 && sakin) this.iniyor = 1; K.P = [r + kay, P[1] + (this.iniyor ? -.35 : sinir(2.3 - H[1], -.6, .8))]; if (b.yerles) { K.P = P; this.kalkti = this.iniyor = 0; this.gec('boruBekle'); } }
    else if (this.k === 'boruBekle') { K.P = [P[0], 1.5]; if (!o.boru) this.gec('sec'); }
    else if (this.k === 'yola') { this.k = 'yol'; this.i = 0; this.iz = [[-.4, -3.8], [4.4, -4.9]]; }
    else if (this.k === 'yol') { K.P = [5, 1.8]; this.donuk(o.mh, .1); const h = this.iz[this.i], dx = h[0] - o.mx, dz = h[1] - o.mz, L = Math.hypot(dx, dz), e = sar(Math.atan2(dz, dx) - o.mh); if (P[1] > 1.2) K.yuru = [Math.abs(e) < .25 ? sinir(L * 1.2, .15, 1) : 0, sinir(e * 3, -1, 1)]; if (L < .25) { this.i++; this.t = 0; if (this.i >= this.iz.length) this.gec('dogrul'); } }
    else if (this.k === 'dogrul') { const e = sar(-o.mh); K.yuru = [0, sinir(e * 3, -1, 1)]; if (Math.abs(e) < .02 && Math.abs(o.wy) < .02) this.gec('dolguSec'); }
    else if (this.k === 'dolguSec') { if (o.asama === 'tamam') return true;
      let en = null; for (let m = 3.2; m <= 7.01; m += .95) for (let e = -26; e <= 26; e += 6.5) { const s = this.serit(Math.abs(m - o.mx) < .5 ? o.mx : m, Math.PI / 2 + e * RAD); const p = Math.min(s.bos, s.dolu * 1.1) - (Math.abs(m - o.mx) < .5 ? 0 : .18) - Math.abs(e) * .002; if (!en || p > en.p) en = { ...s, p }; }
      this.s = en; this.hx = en.m; this.gec(Math.abs(en.m - o.mx) > .3 ? 'dolguYuru' : 'dolguDon'); }
    else if (this.k === 'dolguYuru') { K.P = [5, 1.6]; this.donuk(Math.PI / 2, .1); const e = this.hx - o.mx; if (P[1] > 1) K.yuru = [sinir(e * 1.2, -1, 1), 0]; if (o.yurEngel === 'yigin' || o.yurEngel === 'yer' || o.yurEngel === 'cukur') { this.engel = o.yurEngel; if (this.t > 6) { this.gec('dolguDon'); return false; } } if (Math.abs(e) < .1 && Math.abs(o.vy) < .05) this.gec('dolguDon'); }
    else if (this.k === 'dolguDon') { K.P = [this.s.r1, 1.2]; if (this.donuk(this.s.a, .03) && Math.abs(P[0] - this.s.r1) < .2) { this.r = this.s.r1; this.gec('dolguDal'); } }
    else if (this.k === 'dolguDal') { K.P = [this.r, .06]; if (P[1] < .14 || this.t > 2) this.gec('dolguCek'); }
    else if (this.k === 'dolguCek') { const r0 = this.s.r0; this.r = Math.max(r0, Math.min(this.r, P[0] + .5) - 1.5 * ADIM); K.P = [this.r, .05]; if (P[0] < r0 + .15 || o.tasi || this.t > 9) this.gec('dolguKaldir'); }
    else if (this.k === 'dolguKaldir') { const r = this.s.rv; K.P = [r, .8]; if (P[1] > .5 && P[0] < r + .35 || this.t > 3) this.gec(o.V < .02 ? 'dolguSec' : 'dolguDok'); }
    else if (this.k === 'dolguDok') { const r = this.s.rv; K.P = [r, .8]; K.bosalt = P[0] < r + .12 || this.t > 2; if (o.V < .02) { K.bosalt = false; this.say++; this.gec('dolguSec'); } }
    return false;
  }
}
