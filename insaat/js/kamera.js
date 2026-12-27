import * as T from '../lib/three.module.min.js';
import { ara, sinir } from './hesap.js';
import { IS } from '../veri/is.js';
const GOR = { dis: { yatay: [[-5.4, 5.2, 6.4], [4.9, .7, -.2], 46], dikey: [[-6.6, 7.6, 6.0], [4.9, .1, .1], 61] }, yan: { yatay: [[5.4, 2.9, 8.4], [5.3, .3, 0], 48], dikey: [[5.2, 5.6, 8.2], [5.4, -.2, 0], 66] }, kabin: { yatay: [[.36, 2.46, -.92], [6.2, -1.0, -.25], 72], dikey: [[.30, 2.44, -.92], [5.6, .0, -.2], 84] } };
export const GORUSLER = ['dis', 'yan', 'kabin'];
export class Kamera {
  constructor(kam, b = {}) { this.gor = b.gor || GOR; this.bag = b.bag || (o => [o.a, o.mx || 0, o.mz || 0]); this.yuksel = b.gor ? .75 : 0; this.k = kam; this.ad = 'dis'; this.i = new T.PerspectiveCamera(); this.a = null; this.ek = 0; this.ekH = 0; this.sars = 0; this.gec = 1; this.boyut(1280, 720); }
  boyut(w, h) { this.w = w; this.h = h; const g = this.gor[this.ad][w > h * .95 ? 'yatay' : 'dikey']; this.g = g; const i = this.i; i.fov = g[2]; i.aspect = w / h; i.position.set(...g[0]); i.up.set(0, 1, 0); i.lookAt(...g[1]); i.updateProjectionMatrix(); i.updateMatrixWorld(true); }
  sec(ad) { this.ad = ad === 'kabin' && this.gor !== GOR ? 'dis' : ad;   this.boyut(this.w, this.h); this.gec = 0; this.p0 = this.k.position.clone(); this.q0 = this.k.quaternion.clone(); }
  nokta(px, py) { _v.set(px / this.w * 2 - 1, 1 - py / this.h * 2, .5).unproject(this.i).sub(this.i.position); const t = -this.i.position.z / _v.z; if (!(t > 0)) return null; return [this.i.position.x + _v.x * t, this.i.position.y + _v.y * t]; }
  ekran(r, y) { _v.set(r, y, 0).project(this.i); return [(_v.x + 1) / 2 * this.w, (1 - _v.y) / 2 * this.h]; }
  adim(o, dt, kepce) {
    const [ya, bx, bz] = this.bag(o); if (this.a === null) this.a = ya; let d = ya - this.a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const kb = this.ad === 'kabin'; this.a += kb ? d : d * (1 - Math.exp(-dt * 5.5)); this.ek += (this.ekH - this.ek) * (1 - Math.exp(-dt * 8)); const a = this.a + this.ek * (kb ? .8 : 1), c = Math.cos(a), s = Math.sin(a), g = this.g, D = (p, v) => v.set(bx + p[0] * c - p[2] * s, p[1], bz + p[0] * s + p[2] * c), P = D(g[0], _a), B = D(g[1], _b), k = this.k;
    if (kb) { kepce.yatak.updateMatrixWorld(true); const e = o.egim; P.y -= Math.sin(e) * .4; B.y -= Math.sin(e) * 6; }
    else { const R = IS.arsa, x = P.x, z = P.z; P.x = sinir(P.x, R.x0 + .6, R.x1 + 1); P.z = sinir(P.z, R.z0 + .55, R.z1 + 1.1); P.y += this.yuksel * Math.hypot(P.x - x, P.z - z); }
    this.sars = Math.max(0, this.sars - dt * 2.6); if (this.sars > 0) { const t = o.t * 60; P.x += Math.sin(t * 1.9) * .018 * this.sars; P.y += Math.sin(t * 2.7) * .03 * this.sars; }
    k.position.copy(P); k.up.set(0, 1, 0); k.lookAt(B); if (this.gec < 1) { this.gec = Math.min(1, this.gec + dt / .7); const t = this.gec * this.gec * (3 - 2 * this.gec); k.position.lerpVectors(this.p0, P, t); _q.copy(k.quaternion); k.quaternion.slerpQuaternions(this.q0, _q, t); }
    if (k.fov !== g[2]) { k.fov = Math.abs(k.fov - g[2]) < .1 ? g[2] : ara(k.fov, g[2], 1 - Math.exp(-dt * 6)); } k.near = kb ? .05 : .15; k.updateProjectionMatrix();
  }
}
const _v = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), _q = new T.Quaternion();
