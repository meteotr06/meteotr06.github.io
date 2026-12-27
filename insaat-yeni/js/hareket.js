import { yaklas, sinir, sar } from './hesap.js';
import { ileri } from './kinematik.js';
export function eksen(e, hedef, am, tau, dt) {
  const J = am / tau, f = hedef - e.v, h = Math.sign(f) * Math.min(am, Math.sqrt(1.6 * J * Math.abs(f)), Math.abs(f) / (3 * dt)); e.i = yaklas(e.i, h, J * dt);
  const v = e.v + e.i * dt; if (((hedef - v) * f <= 0 || Math.abs(hedef - v) < 1e-3 * am) && Math.abs(e.i) <= 1.3 * J * dt) { e.v = hedef; e.i = 0; } else e.v = v; return e.v;
}
const ALAN = ['a', 'egim', 'yan', 'mx', 'mz', 'mh', 'V'], ACI = new Set(['a', 'mh']), KAM = ['s', 'on', 'cok', 'eg'];
const al = o => ({ o: ALAN.map(k => o[k]), q: [o.q.t1, o.q.ic, o.q.d], p: [...o.palet], k: KAM.map(k => o.kamyon[k] || 0), no: o.kamyon.no, dur: o.kamyon.durum, b: o.boru ? [...o.boru.p, o.boru.psi] : null });
const kar = (x, y, u) => x + (y - x) * u;
export class AraKare {
  constructor() { this.once = null; this.asil = null; this.V = null; }
  sifirla() { this.once = null; this.V = null; }
  adimdanOnce(o) { this.once = al(o); }
  uygula(o, u, dt) {
    const s = this.asil = al(o), b = this.once; this.f = o.f; u = sinir(u, 0, 1); o.kamyon.ara = u;
    if (b) { ALAN.forEach((k, i) => { o[k] = ACI.has(k) ? sar(b.o[i] + sar(s.o[i] - b.o[i]) * u) : kar(b.o[i], s.o[i], u); }); ['t1', 'ic', 'd'].forEach((k, i) => { o.q[k] = kar(b.q[i], s.q[i], u); }); o.palet[0] = kar(b.p[0], s.p[0], u); o.palet[1] = kar(b.p[1], s.p[1], u); if (b.no === s.no) KAM.forEach((k, i) => { o.kamyon[k] = kar(b.k[i], s.k[i], u); }); o.f = ileri(o.q); if (b.b && s.b && o.boru) { const g = b.b.map((v, i) => kar(v, s.b[i], u)); o.boru.p = g.slice(0, 3); o.boru.psi = g[3]; } }
    if (this.V === null || dt <= 0) this.V = o.V; else this.V += (o.V - this.V) * (1 - Math.exp(-dt * 11)); o.V = this.V;
  }
  geri(o) { const s = this.asil; if (!s) return; ALAN.forEach((k, i) => { o[k] = s.o[i]; }); ['t1', 'ic', 'd'].forEach((k, i) => { o.q[k] = s.q[i]; }); o.palet[0] = s.p[0]; o.palet[1] = s.p[1]; KAM.forEach((k, i) => { o.kamyon[k] = s.k[i]; }); if (s.b && o.boru) { o.boru.p = s.b.slice(0, 3); o.boru.psi = s.b[3]; } o.f = this.f; this.asil = null; }
}
