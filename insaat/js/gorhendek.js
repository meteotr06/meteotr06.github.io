import * as T from '../lib/three.module.min.js';
import { Orgu } from './orgu.js';
import { koseMalzeme } from './malzeme.js';
const TURUNCU = '#a8522c', HALAT = '#3a3630';
export class HendekGoruntu {
  constructor(o) {
    const H = o.hk, B = H.boru, r = B.cap / 2, L = B.boy, mal = koseMalzeme('makine', { camur: .35 }); this.kok = new T.Group(); this.r = r;
    const b = new Orgu(); b.boru([-L / 2 + .02, 0, 0], [L / 2, 0, 0], r, TURUNCU, 'plastik', 22, r, false); b.boru([-L / 2 - .02, 0, 0], [-L / 2 + .11, 0, 0], r + .014, TURUNCU, 'plastik', 22, r + .014, false); b.boru([-L / 2 + .11, 0, 0], [-L / 2 + .15, 0, 0], r + .014, TURUNCU, 'plastik', 22, r, false); b.boru([-L / 2 - .02, 0, 0], [-L / 2 + .012, 0, 0], r + .022, TURUNCU, 'plastik', 22, r + .022, false);
    b.boru([L / 2 - .004, 0, 0], [L / 2 - .002, 0, 0], r - .006, '#17110d', 'plastik', 18); b.boru([-L / 2 + .02, 0, 0], [-L / 2 + .022, 0, 0], r + .004, '#17110d', 'plastik', 18); for (let x = -L / 2 + .5; x < L / 2 - .3; x += .62) b.kutu(.34, .003, .014, x, r + .0005, 0, '#e6d9c8', 'plastik', { pah: 0 });
    const g = b.geo(); this.boru = Array.from({ length: B.adet }, () => { const m = new T.Mesh(g, mal); m.castShadow = m.receiveShadow = true; this.kok.add(m); return m; });
    const s = new Orgu(); s.boru([0, 0, 0], [0, 1, 0], .012, HALAT, 'bez', 7); const sg = s.geo(); this.ayak = [0, 1].map(() => { const m = new T.Mesh(sg, mal); m.castShadow = true; this.kok.add(m); return m; }); const h = new Orgu(); h.boru([-.035, 0, 0], [.035, 0, 0], r + .008, HALAT, 'bez', 16, r + .008, false); const hg = h.geo(); this.halka = [0, 1].map(() => { const m = new T.Mesh(hg, mal); this.kok.add(m); return m; });
    const c = new Orgu(), X = H.hendek.x1 + .62; c.boru([X, -.35, 0], [X, .10, 0], .58, '#8f8b80', 'beton', 34); c.boru([X, .10, 0], [X, .135, 0], .40, '#3b3a38', 'celik', 30); for (let i = -3; i <= 3; i++) c.kutu(.62 - Math.abs(i) * .07, .010, .028, X, .138, i * .09, '#4b4a47', 'celik', { pah: 0 }); for (const e of [-.26, .26]) c.kutu(.07, .012, .03, X + e, .140, 0, '#1c1b1a', 'celik', { pah: 0 });
    for (let i = 0; i < B.adet; i++) for (const e of [-.95, .95]) { const x = o.merkez(i) + e, y = o.zemin.yuk(x, H.depo); for (const z of [-.13, .13]) c.kutu(.09, .06, .10, x, y + .025, H.depo + z, '#8d7247', 'tahta', { pah: .004 }); } this.sabit = c.ag(mal); this.kok.add(this.sabit);
  }
  kur(o) {
    const L = o.hk.boru.boy, r = this.r; let as = null;
    this.boru.forEach((m, i) => { const y = o.yatan.find(q => q.i === i), d = o.borular.find(q => q.i === i); m.visible = true; if (y) { m.position.set(y.x, o.zemin.yuk(y.x, y.z) + r + .02, y.z); m.rotation.set(0, 0, 0); } else if (d) { m.position.set((d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2 + r, 0); m.rotation.set(0, 0, Math.atan2(d.y1 - d.y0, L)); } else if (o.boru && o.boru.i === i) { as = o.boru; const e = as.yerles || as.temas ? Math.atan(-o.hk.boru.egim) * Math.min(1, (as.yerles || 0) * 1.5) : 0; m.position.set(...as.p); m.rotation.set(0, -as.psi, e); } else m.visible = false; });
    const ac = !!as && as.bagli; for (const m of [...this.ayak, ...this.halka]) m.visible = ac; if (!ac) return; const H = o.kanca(), c = Math.cos(as.psi), s = Math.sin(as.psi);
    [-1, 1].forEach((yon, k) => { const x = as.p[0] + yon * L * .24 * c, z = as.p[2] + yon * L * .24 * s; _a.set(x, as.p[1] + r, z); _b.set(...H); _d.subVectors(_b, _a); const u = _d.length(); this.ayak[k].position.copy(_a); this.ayak[k].quaternion.setFromUnitVectors(_y, _d.divideScalar(u)); this.ayak[k].scale.set(1, u, 1); this.halka[k].position.set(x, as.p[1], z); this.halka[k].rotation.set(0, -as.psi, 0); });
  }
}
const _a = new T.Vector3(), _b = new T.Vector3(), _d = new T.Vector3(), _y = new T.Vector3(0, 1, 0);
