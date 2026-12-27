import { sinir, sar } from './hesap.js';
export class Kumanda {
  constructor(tuval, kamera, al) {
    this.t = tuval; this.k = kamera; this.al = al; this.p = new Map(); this.tus = new Set(); this.kepce = null; this.kapali = true; this.dokunma = matchMedia('(pointer:coarse)').matches; this.cubuk = { sol: null, sag: null }; this.kullandi = { kova: 0, donus: 0, bosalt: 0 }; this.yuru = false;
    const e = (n, f, h = tuval) => h.addEventListener(n, f, { passive: false });
    e('pointerdown', v => { v.preventDefault(); this.bas(v); }); e('pointermove', v => this.kay(v)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e(n, v => this.birak(v)); e('contextmenu', v => v.preventDefault());
    e('keydown', v => { if (this.kapali || v.ctrlKey || v.metaKey || v.altKey) return; const k = v.code; if (/^(Key[WASDQE]|Arrow|Space)/.test(k)) { v.preventDefault(); this.tus.add(k); this.dokunma = false; } }, window); e('keyup', v => this.tus.delete(v.code), window); e('blur', () => this.sifirla(), window);
  }
  sifirla() { this.p.clear(); this.tus.clear(); this.cubuk.sol = this.cubuk.sag = null; const o = this.al(); o.komut.bosalt = false; o.komut.yuru = [0, 0]; o.komut.donusHiz = 0; o.komut.P = o.simdiki(); o.komut.donusHedef = o.a; }
  yuruSec(a) { this.sifirla(); this.yuru = a; const o = this.al(); if (a && o.komut.kip === 'kolay') { const P = o.simdiki(); o.komut.P = [sinir(P[0], 4.6, 6.4), Math.max(P[1], 1.3)]; } }
  bas(v) {
    if (this.kapali) return; const o = this.al(), r = this.t.getBoundingClientRect(), x = v.clientX - r.left, y = v.clientY - r.top; this.dokunma = v.pointerType !== 'mouse'; try { this.t.setPointerCapture(v.pointerId); } catch {   }
    let is; if (this.yuru && v.button !== 2) is = 'yur'; else if (v.pointerType === 'mouse') { const P = o.simdiki(), e = this.k.ekran(P[0], P[1]); is = v.button === 2 ? 'bak' : o.komut.kip === 'usta' ? (x < r.width / 2 ? 'sol' : 'sag') : x < r.width * .38 && Math.hypot(x - e[0], y - e[1]) > 170 ? 'don' : 'kova'; } else is = x < r.width / 2 ? (o.komut.kip === 'usta' ? 'sol' : 'don') : (o.komut.kip === 'usta' ? 'sag' : 'kova');
    for (const q of this.p.values()) if (q.is === is) return; const q = { is, x0: x, y0: y, x, y }; this.p.set(v.pointerId, q);
    if (is === 'kova') { const P = o.simdiki(), e = this.k.ekran(P[0], P[1]); q.ex = e[0] - x; q.ey = e[1] - y; q.P = P; o.komut.P = P; } if (is === 'don') q.a = o.komut.donusHedef = o.a; if (is === 'bak') q.e = this.k.ekH; if (is === 'yur') this.cubuk.sol = { x0: x, y0: y, x, y }; if (is === 'sol' || is === 'sag') this.cubuk[is] = { x0: x, y0: y, x, y };
  }
  kay(v) {
    const q = this.p.get(v.pointerId); if (!q) return; const o = this.al(), r = this.t.getBoundingClientRect(), W = r.width, x = q.x = v.clientX - r.left, y = q.y = v.clientY - r.top;
    if (q.is === 'kova') { if (this.k.ad === 'kabin') { const u = 7 / Math.min(W, r.height); o.komut.P = [sinir(q.P[0] + (x - q.x0) * u, 3.5, 9.7), sinir(q.P[1] - (y - q.y0) * u, -2.6, 6.5)]; } else { const n = this.k.nokta(x + q.ex, y + q.ey); if (n) o.komut.P = [sinir(n[0], 3.2, 10), sinir(n[1], -2.6, 6.5)]; } if (Math.hypot(x - q.x0, y - q.y0) > 40) this.kullandi.kova = 1; }
    else if (q.is === 'don') { o.komut.donusHedef = sinir(q.a + (x - q.x0) / Math.min(W / 2, 350) * 2.8, o.a - 2.8, o.a + 2.8); if (Math.abs(x - q.x0) > 40) this.kullandi.donus = 1; }
    else if (q.is === 'bak') this.k.ekH = sinir(q.e + (x - q.x0) / W * 3, -1.2, 1.2);
    else { const c = this.cubuk[q.is === 'yur' ? 'sol' : q.is]; c.x = x; c.y = y; }
  }
  birak(v) { const q = this.p.get(v.pointerId); if (!q) return; this.p.delete(v.pointerId); if (q.is === 'yur') this.cubuk.sol = null; if (q.is === 'sol' || q.is === 'sag') this.cubuk[q.is] = null; if (q.is === 'bak') this.k.ekH = 0; if (q.is === 'don') { const o = this.al(); o.komut.donusHedef = o.oturt(o.komut.donusHedef); } if (q.is === 'kova') { const o = this.al(); if (!o.tasi) o.komut.P = o.simdiki(); } }
  oku(dt, bosaltDugme) {
    if (this.kapali) return; const o = this.al(), K = o.komut, t = this.tus, v = (a, b) => (t.has(a) ? 1 : 0) - (t.has(b) ? 1 : 0);
    if (this.yuru) { const s = this.cubuk.sol, bos = z => Math.abs(z) < .15 ? 0 : sinir(z, -1, 1); K.yuru = s ? [bos((s.y0 - s.y) / 64), bos((s.x - s.x0) / 64)] : [v('KeyW', 'KeyS') || v('ArrowUp', 'ArrowDown'), v('KeyD', 'KeyA') || v('ArrowRight', 'ArrowLeft')]; K.sol = K.sag = [0, 0]; K.donusHiz = 0; K.bosalt = false; return; }
    if (K.kip === 'usta') { const R = 64, c = (q, y) => { const s = this.cubuk[q]; return s ? [sinir((s.x - s.x0) / R, -1, 1), sinir(-(s.y - s.y0) / R, -1, 1)] : y; }; K.sol = c('sol', [v('KeyD', 'KeyA'), v('KeyW', 'KeyS')]); K.sag = c('sag', [v('ArrowRight', 'ArrowLeft'), v('ArrowUp', 'ArrowDown')]); K.bosalt = false; if (Math.hypot(...K.sol) > .2) this.kullandi.donus = 1; if (Math.hypot(...K.sag) > .2) this.kullandi.kova = 1; return; }
    const d = v('KeyD', 'KeyA') || v('ArrowRight', 'ArrowLeft'); if (d) { K.donusHiz = d; this.kullandi.donus = 1; this.dk = 1; } else if (this.dk) { this.dk = 0; K.donusHiz = 0; K.donusHedef = o.oturt(o.durma()); }
    const u = v('KeyW', 'KeyS') || v('ArrowUp', 'ArrowDown'), h = v('KeyQ', 'KeyE'); if (u || h) { const P = o.simdiki(), z = 1.1; K.P = [sinir(P[0] + u * z, 3.2, 10), sinir(h ? P[1] + h * z : (this.uh ? K.P[1] : P[1]), -2.6, 6.5)]; this.uh = 1; this.kullandi.kova = 1; } else if (this.uh) { this.uh = 0; K.P = o.simdiki(); }
    K.bosalt = bosaltDugme || t.has('Space'); if (K.bosalt && o.V > .1) this.kullandi.bosalt = 1;
  }
}
