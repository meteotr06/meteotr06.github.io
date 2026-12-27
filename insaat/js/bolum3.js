import { sinir, sar, zar } from './hesap.js';
import { Izler } from './izler.js';
import { Parcacik } from './parcacik.js';
import { kesit } from './yukleyici.js';
import { YUKLEYICI as Y } from '../veri/yukleyici.js';
import { MAKINE as M } from '../veri/makine.js';
const KIR = Y.kir * Math.PI / 180, r = zar(97);
export const GORUS3 = { gor: { dis: { yatay: [[-7.8, 4.9, 4.4], [3.4, .7, -.3], 50], dikey: [[-8.8, 7.6, 3.6], [3.0, .1, -.1], 62] }, yan: { yatay: [[2.4, 3.1, 9.6], [1.2, .9, 0], 50], dikey: [[1.6, 5.4, 9.8], [1.4, .6, 0], 66] } }, bag: o => [o.h - o.g * .5, o.x, o.z] };
GORUS3.gor.kabin = GORUS3.gor.dis;
export class Kumanda3 {
  constructor(tuval, kamera, al) {
    this.t = tuval; this.k = kamera; this.al = al; this.p = new Map(); this.tus = new Set(); this.kapali = true; this.dokunma = matchMedia('(pointer:coarse)').matches; this.cubuk = { sol: null, sag: null }; this.kullandi = { kova: 0, donus: 0, bosalt: 0 }; this.yuru = false;
    const e = (n, f, h = tuval) => h.addEventListener(n, f, { passive: false });
    e('pointerdown', v => { v.preventDefault(); this.bas(v); }); e('pointermove', v => this.kay(v)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e(n, v => this.birak(v)); e('contextmenu', v => v.preventDefault());
    e('keydown', v => { if (this.kapali || v.ctrlKey || v.metaKey || v.altKey) return; const k = v.code; if (/^(Key[WASDK]|Arrow|Space)/.test(k)) { v.preventDefault(); if (k === 'KeyK' && !v.repeat) this.al().yolla(); this.tus.add(k); this.dokunma = false; } }, window); e('keyup', v => this.tus.delete(v.code), window); e('blur', () => this.sifirla(), window);
  }
  sifirla() { this.p.clear(); this.tus.clear(); this.cubuk.sol = this.cubuk.sag = null; const K = this.al().komut; K.gaz = K.kir = K.kol = K.kova = 0; }
  yuruSec() {}
  bas(v) {
    if (this.kapali) return; const b = this.t.getBoundingClientRect(), x = v.clientX - b.left, y = v.clientY - b.top; this.dokunma = v.pointerType !== 'mouse'; try { this.t.setPointerCapture(v.pointerId); } catch {   }
    const is = v.button === 2 ? 'bak' : this.al().komut.kip === 'usta' && x > b.width / 2 ? 'sag' : 'sol'; for (const q of this.p.values()) if (q.is === is) return; this.p.set(v.pointerId, { is, x0: x, y0: y, e: this.k.ekH }); if (is !== 'bak') this.cubuk[is] = { x0: x, y0: y, x, y };
  }
  kay(v) { const q = this.p.get(v.pointerId); if (!q) return; const b = this.t.getBoundingClientRect(), x = v.clientX - b.left, y = v.clientY - b.top; if (q.is === 'bak') this.k.ekH = sinir(q.e + (x - q.x0) / b.width * 3, -1.2, 1.2); else { const c = this.cubuk[q.is]; c.x = x; c.y = y; } }
  birak(v) { const q = this.p.get(v.pointerId); if (!q) return; this.p.delete(v.pointerId); if (q.is === 'bak') this.k.ekH = 0; else this.cubuk[q.is] = null; }
  oku(dt, bosalt) {
    if (this.kapali) return; const o = this.al(), K = o.komut, t = this.tus, usta = K.kip === 'usta', v = (a, b) => (t.has(a) ? 1 : 0) - (t.has(b) ? 1 : 0), bos = z => Math.abs(z) < .14 ? 0 : sinir((z - Math.sign(z) * .14) / .86, -1, 1), c = s => s ? [bos((s.x - s.x0) / 64), bos((s.y0 - s.y) / 64)] : null;
    let [x, y] = c(this.cubuk.sol) || [v('KeyD', 'KeyA'), v('KeyW', 'KeyS')]; if (!usta && !x && !y) [x, y] = [v('ArrowRight', 'ArrowLeft'), v('ArrowUp', 'ArrowDown')]; K.gaz = y;
    if (usta) K.kir = x; else { const f = x * KIR - o.g - o.e.g.v * .25; K.kir = Math.abs(f) < .004 ? 0 : sinir(f * 7, -1, 1); }
    const s = usta ? c(this.cubuk.sag) || [v('ArrowRight', 'ArrowLeft'), v('ArrowUp', 'ArrowDown')] : [0, 0]; K.kol = s[1]; K.kova = -s[0]; if (bosalt || t.has('Space')) { K.kova = -1; this.kullandi.bosalt = 1; } if (K.gaz) this.kullandi.kova = 1; if (x) this.kullandi.donus = 1;
  }
}
const ALAN = ['x', 'z', 'h', 'g', 'b', 'd', 'V', 'yk', 'yalpa', 'one', 'teker'], KAM = ['s', 'on', 'cok', 'eg'], al = o => ({ o: ALAN.map(k => o[k]), k: KAM.map(k => o.kamyon[k] || 0), no: o.kamyon.no }), kar = (x, y, u) => x + (y - x) * u;
export class AraKare3 {
  constructor() { this.once = this.asil = this.V = null; }
  sifirla() { this.once = this.V = null; }
  adimdanOnce(o) { this.once = al(o); }
  uygula(o, u, dt) { const s = this.asil = al(o), b = this.once; u = sinir(u, 0, 1); o.kamyon.ara = u; if (b) { ALAN.forEach((k, i) => { o[k] = k === 'h' ? sar(b.o[i] + sar(s.o[i] - b.o[i]) * u) : kar(b.o[i], s.o[i], u); }); if (b.no === s.no) KAM.forEach((k, i) => { o.kamyon[k] = kar(b.k[i], s.k[i], u); }); } if (this.V === null || dt <= 0) this.V = o.V; else this.V += (o.V - this.V) * (1 - Math.exp(-dt * 11)); o.V = this.V; }
  geri(o) { const s = this.asil; if (!s) return; ALAN.forEach((k, i) => { o[k] = s.o[i]; }); KAM.forEach((k, i) => { o.kamyon[k] = s.k[i]; }); this.asil = null; }
}
const PX = .02, YE = .245, YB = .25, HAT = 2 * Math.PI * Y.teker / 22, TAS = .08;
export class LastikIz extends Izler {
  teker4(o) { const A = o.arka(), L = []; for (const s of [-1, 1]) { L.push([...o.dunya(0, s * Y.iz / 2), o.h]); L.push([A[0] - s * Y.iz / 2 * Math.sin(A[2]), A[1] + s * Y.iz / 2 * Math.cos(A[2]), A[2]]); } return L; }
  adim(o) { const S = this.son, L = this.teker4(o), y = o.teker || 0; if (!S) { this.son = { L, y }; return false; } let d = 0; for (let i = 0; i < 4; i++) d = Math.max(d, Math.hypot(L[i][0] - S.L[i][0], L[i][1] - S.L[i][1])); const pat = Math.abs(y - S.y) - d > .06; if (d < .09 && !pat && !(d > .004 && Math.abs(o.v) < .01)) return false; for (const t of L) if (o.zemin.yuk(t[0], t[1]) < .12) this.bas4(t, y, pat); this.son = { L, y }; this.doku.needsUpdate = true; this.sayi++; return true; }
  bas4([cx, cz, a], y, pat) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.hypot(YB, YE + TAS), V = this.v, W = this.w, H = this.h, KB = this.kaba, i0 = Math.max(0, Math.floor((cx - R - this.x0) / PX)), i1 = Math.min(W - 1, Math.ceil((cx + R - this.x0) / PX)), j0 = Math.max(0, Math.floor((cz - R - this.z0) / PX)), j1 = Math.min(H - 1, Math.ceil((cz + R - this.z0) / PX));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = this.x0 + (i + .5) * PX - cx, z = this.z0 + (j + .5) * PX - cz, u = x * c + z * s, w = -x * s + z * c, m = Math.abs(w); if (Math.abs(u) > YB || m > YE + TAS) continue; const k = (j * W + i) * 2, n = this.puruz[(j & 63) * 256 + (i & 255)], kb = KB[(j & 255) * 256 + (i & 255)];
      if (m > YE) { const t = 1 - (m - YE) / TAS, h = 128 + 22 * t * (.35 + n) * (.5 + kb); if (V[k] < h && V[k + 1] < 200) V[k] = h; V[k + 1] = Math.max(V[k + 1], 80 * t); continue; }
      let q = (y + u) / HAT + m * 2.3 + (w > 0 ? .5 : 0); q -= Math.floor(q); const tz = pat ? .5 : sinir((.23 - Math.abs(q - .5)) / .08, 0, 1), tut = Math.min(1, .45 + .8 * kb), h = 120 - (28 + 62 * tz) * tut + (n - .5) * 14; V[k] += (h - V[k]) * (pat ? .5 : 1); V[k + 1] = Math.max(V[k + 1], 140 + 105 * tut * (.8 + .2 * n)); }
  }
}
export class Parcacik3 extends Parcacik {
  dudak(o) { const k = o.kes(), c = Math.cos(o.d), s = Math.sin(o.d), P = k.P, n = (u, v) => [P[0] + u * c - v * s, P[1] + u * s + v * c]; return { d: n(Y.agiz + .08, -Y.dip + .05), g: n(Y.agiz - .34, -Y.dip + .20), en: Y.kovaEn, a: o.h, x: o.x, z: o.z }; }
  sac(o, dt) {
    const c = Math.cos(o.h), s = Math.sin(o.h), k = o.kes(), W = Y.kovaEn;
    if (o.akis > 0) {
      const { d } = this.dudak(o); this.bA += Math.min(5, o.akis) * dt * 380; while (this.bA > 1) { this.bA--; const [x, z] = o.dunya(d[0] - .05 + r() * .22, (r() - .5) * W * .9), q = r(); this.at(x, d[1] - r() * .1, z, c * r() * .7 + (r() - .5) * .3, -.2 - r() * .9, s * r() * .7 + (r() - .5) * .3, q < .84 ? .008 + .018 * r() * r() : q < .98 ? .026 + .032 * r() : .058 + .04 * r()); }
      if (r() < dt * 60) { const [x, z] = o.dunya(d[0] + .2, (r() - .5) * W), y = this.zemin(o, x, z); this.bulut(x, y + .15 + r() * .5, z, 1.0 + r() * 1.3, .36, 2.2 + r() * 1.8, .55); if (r() < .4) this.bulut(x, y + (d[1] - y) * r(), z, .6 + r() * .5, .20, 1.2 + r(), .1); }
    } else if (o.V > 1.3 && Math.abs(o.v) > .2 && r() < dt * 8) { const w = r() < .5, [x, z] = o.dunya(k.uc[0] - (w ? r() * .9 : 0), w ? (r() < .5 ? -.52 : .52) * W : (r() - .5) * W); this.at(x, k.uc[1] + .1, z, 0, 0, 0, .010 + .03 * r() * r()); }
    if (o.dalan > 0 && o.F > 8e3) { this.bB += Math.min(.05, o.dalan) * 2600 * dt * 9; while (this.bB > 1) { this.bB--; const [x, z] = o.dunya(k.uc[0] + r() * .5, (r() - .5) * W), y = o.zemin.yuk(x, z) + .03; this.at(x, y, z, -c * (.2 + r() * .8), .3 + r() * .9, -s * (.2 + r() * .8), .010 + .05 * Math.pow(r(), 3)); } if (r() < dt * 10) { const [x, z] = o.dunya(k.uc[0] + .3, (r() - .5) * W); this.bulut(x, o.zemin.yuk(x, z) + .1, z, .8 + r() * .8, .16, 1.8 + r()); } }
    if ((Math.abs(o.v) > .7 || o.kayan) && r() < dt * (o.kayan ? 22 : 9)) { const w = (r() < .5 ? -1 : 1) * Y.iz / 2, A = o.arka(), on = r() < .5, u = -Math.sign(o.v || 1) * .5, [x, z] = on ? o.dunya(u, w) : [A[0] + u * Math.cos(A[2]) - w * Math.sin(A[2]), A[1] + u * Math.sin(A[2]) + w * Math.cos(A[2])]; this.bulut(x, .15, z, .6 + r() * .6, o.kayan ? .26 : .15, 1.6 + r(), .22); }
  }
}
export class SesUyar {
  constructor() { this.dv = .62; this.o = {}; }
  al(o, dt) { const K = o.komut, z = sinir(o.F / 2.2e5, 0, 1), hk = Math.abs(o.e.b.v) / .28 + Math.abs(o.e.d.v) / .8 + Math.abs(o.e.g.v) / .47 * .5, g = Math.max(Math.abs(K.gaz), Math.min(1, hk) * .7); this.dv += (.60 + .46 * g - .12 * z - this.dv) * (1 - Math.exp(-dt * 3.2)); return Object.assign(this.o, { yuk: .34 + .28 * g + .38 * z, hareket: Math.min(1.6, hk), F: z * M.kuvvet.kol, kesti: o.dalan || 0, akis: o.akis, sonDus: o.sonDus, kamyon: o.kamyon, t: o.t, vy: o.v * .8, wy: 0, devir: this.dv, geriGeri: o.v < -.15 }); }
}
export { kesit };
