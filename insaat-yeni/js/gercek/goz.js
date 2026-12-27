import * as T from '../../lib/three.module.min.js';
import { sinir, sar } from '../hesap.js';
const HAL = { bos: [9.6, 4.3, .95], hazir: [10.6, 4.4, 1.0], don: [9.4, 3.9, .9], dal: [8.2, 3.0, .85], cek: [7.8, 2.8, .85], kaldir: [9.2, 3.4, .95], tasi: [11.2, 4.4, 1.0], dok: [9.8, 4.0, .9], cekil: [11.2, 4.4, 1.0] };
export class Goz {
  constructor(kam) { this.k = kam; this.h = new T.Vector3(5, .8, 0); this.a = 0; this.u = 10; this.y = 4; this.yan = 0; this.cevir = 0; this.odak = 9; this.t = 0; this.sars = 0; kam.fov = 42; kam.updateProjectionMatrix(); }
  adim(o, d, dt) {
      { const f = 2 * Math.atan(Math.tan(21 * Math.PI / 180) * Math.max(1, 1.2 / (this.k.aspect || 1.2))) * 180 / Math.PI; if (Math.abs(f - this.k.fov) > .01) { this.k.fov = f; this.k.updateProjectionMatrix(); } }
    this.t += dt; this.sars = Math.max(0, this.sars - dt * 2.6); const [U, Y, F] = HAL[d.k] || HAL.bos, e = 1 - Math.exp(-dt * 1.5), uc = o.dunya(o.f.T[0], 0), dok = d.k === 'tasi' || d.k === 'dok' || d.k === 'hazir'; this.yan = sinir(this.yan + this.cevir * dt * .9, -1.3, 1.3); const hx = uc[0] * .62 + o.mx * .38, hz = uc[1] * .62 + o.mz * .38, hy = sinir(o.f.T[1] * .55 + .35, -.2, 2);
    this.h.x += (hx - this.h.x) * e * 1.3; this.h.y += (hy - this.h.y) * e; this.h.z += (hz - this.h.z) * e * 1.3; const ha = (dok ? .15 : 0) + F + this.yan; this.a += sar(ha - this.a) * e; this.u += (U - this.u) * e; this.y += (Y - this.y) * e;
    const s = this.t, el = .012; const px = this.h.x + Math.cos(this.a) * this.u * .72, pz = this.h.z + Math.sin(this.a) * this.u * .72, X = sinir(px, -11, 11.9), Z = sinir(pz, -7.6, 7.2); this.k.position.set(X + Math.sin(s * .7) * el, this.y + .7 * Math.hypot(px - X, pz - Z) + Math.sin(s * .93 + 1) * el, Z);   { const v = this.sars * this.sars; this.k.position.y += Math.sin(this.t * 41) * .022 * v; this.k.position.x += Math.sin(this.t * 33 + 1) * .010 * v; } this.k.lookAt(this.h.x + Math.sin(s * .51) * el, this.h.y + .3, this.h.z); const m = Math.hypot(uc[0] - this.k.position.x, o.f.T[1] - this.k.position.y, uc[1] - this.k.position.z); this.odak += (m - this.odak) * e * 1.6;
  }
}
