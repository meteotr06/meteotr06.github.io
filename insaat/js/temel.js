import { TEMEL as A, EL, PUAN2 as P } from '../veri/temel.js';
import { TOPRAK } from '../veri/makine.js';
import { sinir } from './hesap.js';
import { Izgara } from './toprak.js';
import { ADIM } from './oyun.js';
const alan = d => Math.PI * d * d / 4, CELIK = 7850;
export const ADIMLAR = {
  dip: { ad: 'Dibi temizle', soz: 'Gevşek toprağa basılı tut', bak: t => { let g = 0, y = 0; t.gez(k => { const e = t.Z.h(k) - t.kot; if (e > A.kalin - A.enAz + .001) y = 9;   else if (t.Z.gv[k] > A.gevsek) g++; else if (e > .03) y++; }); return g > 2 || y > 2 && t.gevsekMi() ? 'Dipte gevşek toprak kaldı' : y > 2 ? 'Tümsek kaldı, beton orada ince olur' : ''; } },
  dok: { ad: 'Grobeton dök', soz: 'Basılı tut, oluğu gezdir', bak: t => t.beton < t.gereken * .98 ? 'Beton yetmez, biraz daha dök' : '' },
  mastar: { ad: 'Mastarla', soz: 'Mastarı bütün yüzeyde gezdir', bak: t => { const [i, d] = t.yuzey(); return i < A.enAz ? 'Beton bir yerde 5 santimden ince' : d > A.duz ? 'Yüzey dalgalı, mastarı bir daha geçir' : ''; } },
  takoz: { ad: 'Takoz koy', soz: 'Takozları aralıklı koy', bak: t => t.sarkan() ? 'Takozlar seyrek, demir betona değer' : '' },
  alt: { ad: 'Alt demirler', soz: 'Basılı tut, yavaşça sağa yürü', bak: t => t.demirBak('x') },
  ust: { ad: 'Üst demirler', soz: 'Basılı tut, yavaşça aşağı yürü', bak: t => t.demirBak('z') },
  bag: { ad: 'Bağla', soz: 'Kesişimlerin üstünde gezdir', bak: t => t.bagBak() },
  filiz: { ad: 'Kolon filizi', soz: 'Filizi ipin kesiştiği yere kaydır', bak: t => !t.filiz ? 'Kolon filizi yok' : Math.hypot(t.filiz.x - t.mx, t.filiz.z - t.mz) > A.filiz.sapma ? 'Filiz ekseninden kaçık' : '' },
};
export const SIRA = Object.keys(ADIMLAR);
const SAKLA = ['no', 'geri', 'beton', 'gereken', 'elle', 'takozlar', 'demirler', 'baglar', 'filiz', 'sure', 'atilan', 'yuk'], KAYIT = 1;
export class Temel {
  constructor(o) {
    const C = o.is.cukur, Z = this.Z = o.zemin; this.C = C; this.kot = C.y; this.ustKot = C.y + A.kalin; this.x0 = C.x0 + A.tasma; this.x1 = C.x1 - A.tasma; this.z0 = C.z0 + A.tasma; this.z1 = C.z1 - A.tasma; this.mx = (C.x0 + C.x1) / 2; this.mz = (C.z0 + C.z1) / 2;
    this.no = 0; this.geri = 0; this.sure = 0; this.beton = 0; this.gereken = 0; this.elle = 0; this.atilan = 0; this.yuk = 0; this.takozlar = []; this.demirler = { x: [], z: [] }; this.baglar = {}; this.filiz = null; this.G = null; this.tut = null; this.oluk = [this.mx, this.mz]; this.bekle = 0; this.uyari = null; this.sonuc = null; this.olaylar = [];
    const ic = i => Z.x0 + (i + .5) * Z.c, jc = j => Z.z0 + (j + .5) * Z.c; this.i0 = 0; while (ic(this.i0) < C.x0) this.i0++; this.i1 = this.i0; while (ic(this.i1 + 1) < C.x1) this.i1++; this.j0 = 0; while (jc(this.j0) < C.z0) this.j0++; this.j1 = this.j0; while (jc(this.j1 + 1) < C.z1) this.j1++;
  }
  get ad() { return SIRA[this.no]; }
  get bitti_() { return this.no >= SIRA.length; }
  olay(ad, v) { if (this.olaylar.length < 60) this.olaylar.push({ ad, ...v }); }
  gez(f) { const Z = this.Z; for (let j = this.j0; j <= this.j1; j++) for (let i = this.i0; i <= this.i1; i++) f(j * Z.nx + i, Z.x0 + (i + .5) * Z.c, Z.z0 + (j + .5) * Z.c, (j - this.j0) * (this.i1 - this.i0 + 1) + i - this.i0); }
  betonKur() { const Z = this.Z, G = this.G = new Izgara(Z.x0 + this.i0 * Z.c, Z.z0 + this.j0 * Z.c, this.i1 - this.i0 + 1, this.j1 - this.j0 + 1, Z.c); G.tan = EL.oluk.tan; let v = 0; this.gez((k, x, z, g) => { G.tb[g] = Z.h(k); v += Math.max(0, this.ustKot - G.tb[g]) * G.A; }); return v; }
  yuzey() { const G = this.G; let ince = 9, sap = 0; for (let k = 0; k < G.gv.length; k++) { ince = Math.min(ince, G.gv[k]); sap = Math.max(sap, Math.abs(G.h(k) - this.ustKot)); } return [ince, sap]; }
  sarkan() { for (let x = this.x0 + A.pasPayi; x <= this.x1 - A.pasPayi + 1e-6; x += .1) for (let z = this.z0 + A.pasPayi; z <= this.z1 - A.pasPayi + 1e-6; z += .1) if (!this.takozlar.some(t => Math.hypot(t[0] - x, t[1] - z) <= A.takozMenzil)) return true; return false; }
  sinirlar(y) { const p = A.pasPayi + A.cap / 2; return y === 'x' ? [this.x0 + p, this.x1 - p] : [this.z0 + p, this.z1 - p]; }
  bosluk(y) { const [a, b] = this.sinirlar(y), L = [...this.demirler[y]].sort((p, q) => p - q); if (L.length < 2) return 9; let en = Math.max(L[0] - a, b - L.at(-1)) * 2; for (let i = 1; i < L.length; i++) en = Math.max(en, L[i] - L[i - 1]); return en; }
  donati(y) { const en = y === 'x' ? this.x1 - this.x0 : this.z1 - this.z0; return this.demirler[y].length * alan(A.cap) / en / A.yukseklik; }
  demirBak(y) { return this.bosluk(y) > A.aralik + .005 ? 'İki demir arası 25 santimi geçiyor' : this.donati(y) < A.oran ? 'Demir eksik, birkaç tane daha ekle' : ''; }
  kesisim() { const L = []; for (const x of this.demirler.x) for (const z of this.demirler.z) L.push([x, z, x.toFixed(3) + ',' + z.toFixed(3)]); return L; }
  bagBak() { const L = this.kesisim(), B = L.filter(q => this.baglar[q[2]]); if (B.length < L.length * A.bagPay) return 'Kesişimlerin yarısı bile bağlı değil'; return L.some(q => !B.some(b => Math.hypot(b[0] - q[0], b[1] - q[1]) <= A.bagUzak)) ? 'Bağlanmamış bir köşe var' : ''; }
  kg() { return (this.demirler.x.length * (this.z1 - this.z0 - 2 * A.pasPayi) + this.demirler.z.length * (this.x1 - this.x0 - 2 * A.pasPayi)) * alan(A.cap) * CELIK; }
  enAzKg() { const n = y => { const [a, b] = this.sinirlar(y), en = y === 'x' ? this.x1 - this.x0 : this.z1 - this.z0; return Math.max(Math.ceil((b - a) / A.aralik - 1e-9), Math.ceil(A.oran * A.yukseklik * en / alan(A.cap) - 1e-9)); }; return (n('x') * (this.z1 - this.z0 - 2 * A.pasPayi) + n('z') * (this.x1 - this.x0 - 2 * A.pasPayi)) * alan(A.cap) * CELIK; }
  gevsekMi() { let v = 0, s = 0; this.gez(k => { const e = this.Z.h(k) - this.kot; if (e > .03) { v += Math.min(e, this.Z.gv[k]); s += e; } }); return v > s / 2; }
  bas(x, z) { if (this.bitti_ || !Number.isFinite(x + z)) return false; this.uyari = null; this.tut = [x, z]; this.son = [x, z]; this.bekle = 0; if (this.ad === 'takoz') { const p = [sinir(x, this.x0, this.x1), sinir(z, this.z0, this.z1)], i = this.takozlar.findIndex(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < .15); if (i >= 0) this.takozlar.splice(i, 1); else if (this.takozlar.length < 40) { this.takozlar.push(p); this.olay('takoz'); } } if (this.ad === 'filiz' && !this.filiz) this.filiz = { x: sinir(x, this.x0 + .3, this.x1 - .3), z: sinir(z, this.z0 + .3, this.z1 - .3) }; return true; }
  kay(x, z) { if (!this.tut || !Number.isFinite(x + z)) return; if (this.ad === 'filiz' && this.filiz) {   this.filiz.x = sinir(this.filiz.x + (x - this.tut[0]) * EL.filiz, this.x0 + .3, this.x1 - .3); this.filiz.z = sinir(this.filiz.z + (z - this.tut[1]) * EL.filiz, this.z0 + .3, this.z1 - .3); } this.tut = [x, z]; }
  birak() { this.tut = null; }
  bitti() { if (this.bitti_) return ''; const u = ADIMLAR[this.ad].bak(this); if (u) { this.geri++; this.uyari = u; this.olay('geri', { u }); return u; } this.tut = null; this.uyari = null; this.no++; if (this.ad === 'dok') this.gereken = this.betonKur(); if (this.ad === 'takoz') { this.atilan += this.yuk; this.yuk = 0; } if (this.bitti_) this.degerlendir(); this.olay('adim', { no: this.no }); return ''; }
  degerlendir() { const p = f => sinir(1 - (f - P.israf[0]) / (P.israf[1] - P.israf[0]), 0, 1), fb = this.beton / this.gereken - 1, fd = this.kg() / this.enAzKg() - 1, m = Math.round(P.malzeme * (p(fb) + p(fd)) / 2), d = Math.max(0, P.denetim - P.geri * this.geri); this.sonuc = { malzeme: m, denetim: d, toplam: m + d, beton: this.beton, gereken: this.gereken, kg: this.kg(), enAzKg: this.enAzKg(), geri: this.geri, sure: this.sure }; }
  adim(dt = ADIM) {
    if (this.bitti_) return; this.sure += dt; const is = this[this.ad]; if (typeof is === 'function') is.call(this, dt); if (this.G && ((this.sure * 60 + .5) | 0) % 2 === 0) this.G.ak();
  }
  dip(dt) { if (!this.tut) return; const Z = this.Z, L = []; let v = 0; this.gez((k, x, z) => { if (Math.hypot(x - this.tut[0], z - this.tut[1]) > EL.kurek.r) return; const h = Z.h(k), e = Math.max(h - this.kot, Z.gv[k] - .01); if (e > .004) { L.push([k, h, e]); v += e * Z.A; } }); if (!v) return; const u = Math.min(1, EL.kurek.hiz * dt / v); for (const [k, h, e] of L) { Z.kes(k, h - e * u); this.elle += Z.sonB + Z.sonG / TOPRAK.kabarma; } }
  dok(dt) { if (!this.tut) return; const O = this.oluk, G = this.G, dx = sinir(this.tut[0], this.C.x0 + .2, this.C.x1 - .2) - O[0], dz = sinir(this.tut[1], this.C.z0 + .2, this.C.z1 - .2) - O[1], L = Math.hypot(dx, dz), k = L > 1e-6 ? Math.min(1, EL.oluk.hiz * dt / L) : 0; O[0] += dx * k; O[1] += dz * k; const V = EL.oluk.debi * dt; this.beton += V - G.birak(O[0], O[1], V, EL.oluk.menzil); }
  mastar() { if (!this.tut) return; const G = this.G, L = []; for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const x = G.x0 + (i + .5) * G.c, z = G.z0 + (j + .5) * G.c, u = Math.hypot(x - this.tut[0], z - this.tut[1]); if (u < EL.mastar.r) L.push(j * G.nx + i); }
    for (const k of L) { const f = G.h(k) - this.ustKot; if (f > 0 && this.yuk < EL.mastar.tasir) { const q = Math.min(f, G.gv[k], (EL.mastar.tasir - this.yuk) / G.A) * .25; G.gv[k] -= q; this.yuk += q * G.A; G.isaretle(k); } } for (const k of L) { const f = this.ustKot - G.h(k); if (f > 0 && this.yuk > 0) { const q = Math.min(f, this.yuk / G.A) * .25; G.gv[k] += q; this.yuk = Math.max(0, this.yuk - q * G.A); G.isaretle(k); } }
    const C = this.C, [x, z] = this.tut; if (this.yuk > 0 && Math.min(x - C.x0, C.x1 - x, z - C.z0, C.z1 - z) < EL.mastar.kenar) { let v = this.yuk; for (const g of G.gv) v += g * G.A; const q = Math.min(this.yuk, Math.max(0, v - this.gereken), EL.mastar.at * ADIM); this.yuk -= q; this.atilan += q; } }
  serDemir(y, dt) { if (!this.tut) return; if ((this.bekle -= dt) > 0) return; const [a, b] = this.sinirlar(y), p = sinir(this.tut[y === 'x' ? 0 : 1], a, b), L = this.demirler[y]; if (L.length > 60 || L.some(q => Math.abs(q - p) < EL.demirYakin)) return; L.push(p); this.bekle = EL.demir; this.olay('demir', { y, p }); }
  alt(dt) { this.serDemir('x', dt); }
  ust(dt) { this.serDemir('z', dt); }
  bag(dt) { if (!this.tut || (this.bekle -= dt) > 0) return; let en = null, d = EL.bag.r; for (const q of this.kesisim()) if (!this.baglar[q[2]]) { const u = Math.hypot(q[0] - this.tut[0], q[1] - this.tut[1]); if (u < d) { d = u; en = q; } } if (en) { this.baglar[en[2]] = 1; this.bekle = EL.bag.sure; this.olay('bag'); } }
  soz() { return this.sonuc ? 'Demir hazır, kalıp gelebilir' : this.uyari || (this.tut ? '' : ADIMLAR[this.ad].soz); }
  sayi() { if (this.bitti_) return ''; const m = v => v.toFixed(2).replace('.', ','); switch (this.ad) { case 'dok': return m(this.beton) + ' / ' + m(this.gereken) + ' m³'; case 'mastar': { const G = this.G; let n = 0; for (let k = 0; k < G.gv.length; k++) if (Math.abs(G.h(k) - this.ustKot) <= A.duz && G.gv[k] >= A.enAz) n++; return '%' + Math.floor(100 * n / G.gv.length) + ' düz'; } case 'takoz': return this.takozlar.length + ' takoz'; case 'alt': case 'ust': { const L = this.demirler[this.ad === 'alt' ? 'x' : 'z']; const b = this.bosluk(this.ad === 'alt' ? 'x' : 'z'); return L.length + ' demir' + (L.length > 1 ? ' · en geniş ara ' + Math.round(b * 100) + ' cm' : ''); } case 'bag': { const n = this.kesisim().length; return '%' + Math.round(100 * Object.keys(this.baglar).length / Math.max(1, n)) + ' bağlı'; } case 'filiz': return this.filiz ? Math.round(100 * Math.hypot(this.filiz.x - this.mx, this.filiz.z - this.mz)) + ' cm kaçık' : ''; default: return ''; } }
  yaz(mm) { const v = { s: KAYIT, ad: this.ad || 'son' }; for (const a of SAKLA) v[a] = this[a]; v.gv = this.G ? mm(this.G.gv) : null; return JSON.parse(JSON.stringify(v)); }
  static oku(o, v, m) { if (!v || v.s !== KAYIT || !(v.no >= 0 && v.no <= SIRA.length) || (SIRA[v.no] || 'son') !== v.ad) return null; const t = new Temel(o); for (const a of SAKLA) t[a] = v[a]; if (v.gv) { t.betonKur(); const g = m(v.gv); if (g.length !== t.G.gv.length) return null; t.G.gv.set(g); } if (t.bitti_) t.degerlendir(); return Number.isFinite(t.beton + t.sure) ? t : null; }
}
