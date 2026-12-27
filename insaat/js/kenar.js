import * as T from '../lib/three.module.min.js';
import { sinir, ara, gurultu } from './hesap.js';
import { kesekGeo } from './gorzemin.js';
const S = 11, UZ = .95, DIP = .62, KABUK = 460, UFAK = 3400;
const kar = (k, i) => { let h = Math.imul(k + 1, 374761393) ^ Math.imul(i + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function kabukGeo() {
  const g = new T.BoxGeometry(2, 2, 2, 4, 2, 4).toNonIndexed(), p = g.attributes.position, v = new T.Vector3(), H = new Uint8Array(p.count * 4);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const ust = v.y > .9, yr = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x), R = (.62 + .62 * gurultu(Math.cos(a) * 2.6 + 5, Math.sin(a) * 2.6 + 5)) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** .8, k = Math.min(1, R / Math.max(.6, yr)); v.x *= k; v.z *= k; const e = gurultu(v.x * 2.3 + 9, v.z * 2.3 + v.y * 1.9 + 9) - .5; v.y = ust ? .42 + .10 * e : v.y * (.62 + .5 * e) - .1; if (!ust) { v.x *= .93 + .35 * e; v.z *= .93 + .35 * e; } p.setXYZ(i, v.x, v.y, v.z); H.set([ust ? 105 : 245, ust ? 80 : 215, 0, 0], i * 4); }
  g.computeVertexNormals(); const h = new T.BufferAttribute(H, 4, true); g.setAttribute('hal', h); g.deleteAttribute('uv'); return g;
}
export class Kenar {
  constructor(zemin, oyun, mal) {
    this.z = zemin; const n = oyun.zemin.nx * oyun.zemin.nz; this.kn = new T.BufferAttribute(new Uint8Array(n * 4), 4, true); this.kn.setUsage(T.DynamicDrawUsage); zemin.ag.geometry.setAttribute('kn', this.kn);
    this.d = new Float32Array(n); this.s = new Float32Array(n); this.di = new Float32Array(n); this.b = new Float32Array(n * S); this.h = new Float32Array(n * S);
    const kur = (g, m, golge) => { const a = new T.InstancedMesh(g, mal, m); a.castShadow = golge; a.receiveShadow = true; a.frustumCulled = false; a.count = 0; return a; };
    this.kabuk = kur(kabukGeo(), KABUK, true); this.ufak = kur(kesekGeo(3, 150, 0), UFAK, false); this.kok = new T.Group(); this.kok.add(this.kabuk, this.ufak); this.sifirla(oyun);
  }
  sifirla(o) { this.o = o; this.iz = o.zemin; this.ilk = o.ilk; this.yer = o.yer; this.b.fill(0); this.h.fill(0); this.kn.array.fill(0); this.kn.clearUpdateRanges(); this.kn.addUpdateRange(0, this.kn.array.length); this.kn.needsUpdate = true; this.kutu = this.alan = null; this.bekle = 0; this.canli = true; this.hesapla(); this.b.set(this.h); this.diz(1); }
  hesapla() {
    const { nx, nz, c, tb, gv } = this.iz, D = this.d, E = this.s, F = this.di, I = this.ilk, Y = this.yer, N = this.kn.array, KK = c * Math.SQRT2; let a0 = nx, b0 = nz, a1 = -1, b1 = -1;
    for (let b = 1, k; b < nz - 1; b++) for (let a = 1; a < nx - 1; a++) { k = b * nx + a; const d = Math.min(I[k] - tb[k] - gv[k], Y[k] - tb[k]);   F[k] = d; if (d > .28) { if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; } }
    const P = 8, e = this.kutu; if (a1 < 0 && !e) return; const yeni = a1 < 0 ? null : [Math.max(1, a0 - P), Math.max(1, b0 - P), Math.min(nx - 2, a1 + P), Math.min(nz - 2, b1 + P)], K = !yeni ? e : !e ? yeni : [Math.min(e[0], yeni[0]), Math.min(e[1], yeni[1]), Math.max(e[2], yeni[2]), Math.max(e[3], yeni[3])]; this.kutu = K; this.alan = K;
    for (const ic of [0, 1]) {
      for (let b = K[1] - 1; b <= K[3] + 1; b++) for (let a = K[0] - 1; a <= K[2] + 1; a++) { const k = b * nx + a, cu = F[k] > .28; D[k] = (cu ? 1 : 0) !== ic ? 0 : 9; E[k] = ic ? 0 : cu ? F[k] : 0; }
      const at = (k, j, m) => { if (D[j] + m < D[k]) { D[k] = D[j] + m; E[k] = E[j]; } };
      for (let b = K[1]; b <= K[3]; b++) for (let a = K[0]; a <= K[2]; a++) { const k = b * nx + a; if (!D[k]) continue; at(k, k - 1, c); at(k, k - nx, c); at(k, k - nx - 1, KK); at(k, k - nx + 1, KK); }
      for (let b = K[3]; b >= K[1]; b--) for (let a = K[2]; a >= K[0]; a--) { const k = b * nx + a; if (!D[k]) continue; at(k, k + 1, c); at(k, k + nx, c); at(k, k + nx + 1, KK); at(k, k + nx - 1, KK); }
      for (let b = K[1]; b <= K[3]; b++) for (let a = K[0]; a <= K[2]; a++) { const k = b * nx + a, t = k * 4, cu = F[k] > .28; if ((cu ? 1 : 0) !== ic) continue;
        if (!ic) { const g = sinir((E[k] - .20) / .45, 0, 1), y = D[k] > UZ ? 0 : (1 - (D[k] - c) / UZ) * g; N[t] = 255 * sinir(y, 0, 1); N[t + 1] = 0; const q = gurultu(a * .9 + 7, b * .9 + 3); N[t + 2] = 255 * sinir((D[k] < c * 1.5 ? .22 + .78 * q * q : D[k] < c * 2.6 ? .30 * q * q : 0) * g, 0, 1); }
        else { const y = D[k] > DIP ? 0 : (1 - (D[k] - c) / DIP) * sinir((F[k] - .35) / .5, 0, 1); N[t] = N[t + 2] = 0; N[t + 1] = 255 * sinir(y, 0, 1); } } }
    this.kn.addUpdateRange((K[1] - 1) * nx * 4, (K[3] - K[1] + 3) * nx * 4); this.kn.needsUpdate = true; this.hedef();
  }
  hedef() {
    const { nx } = this.iz, N = this.kn.array, H = this.h, K = this.alan; for (let b = K[1]; b <= K[3]; b++) for (let a = K[0]; a <= K[2]; a++) { const k = b * nx + a, x = N[k * 4] / 255, y = N[k * 4 + 1] / 255; for (let i = 0; i < S; i++) { const r = kar(k, i * 3), u = kar(k, i * 3 + 1); let h = 0;
      if (i < 2) { if (x > .84) h = r < (i ? .22 : .60) ? .040 + .062 * u * u : 0; else if (y > .70 && i) h = r < .16 ? .035 + .06 * u : 0; }
      else { if (x > .05) h = r < x ** 2.6 * 1.05 ? (.006 + .034 * u ** 3.5) * (.45 + .7 * x) : 0; else if (y > .05) h = r < y * .80 ? (.007 + .052 * u ** 3.5) * (.6 + .5 * y) : 0; } H[k * S + i] = h; } }
  }
  adim(degisti, dt) {
    this.bekle -= dt; if (degisti) this.kirli = true; if (this.kirli && this.bekle <= 0) { this.kirli = false; this.bekle = .10; this.hesapla(); this.canli = true; } if ((this.canli || degisti) && this.alan) this.diz(1 - Math.exp(-dt * 7));
  }
  diz(e) {
    const K = this.alan; if (!K) { this.kabuk.count = this.ufak.count = 0; return; } const { nx, nz, c, x0, z0 } = this.iz, P = this.z.p.array, N = this.kn.array, B = this.b, H = this.h, D = this.di; let nk = 0, nu = 0, can = false;
    for (let b = K[1]; b <= K[3]; b++) for (let a = K[0]; a <= K[2]; a++) { const k = b * nx + a; for (let i = 0; i < S; i++) { const j = k * S + i, h = H[j]; let v = B[j]; if (!h && !v) continue; if (Math.abs(h - v) > .0006) { v += (h - v) * e; can = true; } else v = h; B[j] = v; if (v < .003) { if (!h) B[j] = 0; continue; }
      const kb = i < 2; if (kb ? nk >= KABUK : nu >= UFAK) continue; const r1 = kar(k, 40 + i), r2 = kar(k, 60 + i), r3 = kar(k, 80 + i), dis = N[k * 4] > 0; let x = x0 + (a + r1) * c, z = z0 + (b + r2) * c, y = P[k * 3 + 1] - N[k * 4 + 2] / 255 * .12, eg = 0, yon = r3 * 6.283;
      if (kb && dis) {
        const gx = D[k + 1] - D[k - 1] + .5 * (D[k + 1 + nx] - D[k - 1 + nx] + D[k + 1 - nx] - D[k - 1 - nx]), gz = D[k + nx] - D[k - nx] + .5 * (D[k + nx + 1] - D[k - nx + 1] + D[k + nx - 1] - D[k - nx - 1]), L = Math.hypot(gx, gz) || 1, it = ara(-.06, .085, r1); x = x0 + (a + .5) * c + gx / L * it - gz / L * (r2 - .5) * c * 1.1; z = z0 + (b + .5) * c + gz / L * it + gx / L * (r2 - .5) * c * 1.1; eg = ara(.02, .50, r1 * r1 * .8 + .2 * r3); yon = Math.atan2(gz, gx); y -= v * .42 * ara(.55, .95, r3) - .006 + Math.max(0, it) * .5 * eg; _q.setFromAxisAngle(_k.set(-gz / L, 0, gx / L), -eg); _q.multiply(_r.setFromAxisAngle(_k.set(0, 1, 0), r3 * 6.283)); _s.set(v * ara(.8, 1.5, r2), v * ara(.55, .95, r3), v * ara(.8, 1.4, r1)); this.kabuk.setMatrixAt(nk++, _m.compose(_p.set(x, y, z), _q, _s)); continue; }
      _q.setFromEuler(_e.set(kb ? r1 * .8 : r1 * 6.283, yon, kb ? r2 * .8 : r2 * 6.283)); _s.set(v * ara(.8, 1.35, r3), v * ara(.7, 1, r1), v * ara(.8, 1.2, r2)); if (kb) this.kabuk.setMatrixAt(nk++, _m.compose(_p.set(x, y + v * .1, z), _q, _s)); else this.ufak.setMatrixAt(nu++, _m.compose(_p.set(x, y + v * .25, z), _q, _s)); } }
    for (const [g, n] of [[this.kabuk, nk], [this.ufak, nu]]) { g.count = n; g.instanceMatrix.clearUpdateRanges(); g.instanceMatrix.addUpdateRange(0, Math.max(1, n) * 16); g.instanceMatrix.needsUpdate = true; g.visible = n > 0; } this.canli = can; this.say = [nk, nu];
  }
}
const _m = new T.Matrix4(), _q = new T.Quaternion(), _r = new T.Quaternion(), _k = new T.Vector3(), _p = new T.Vector3(), _s = new T.Vector3(), _e = new T.Euler();
