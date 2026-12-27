import * as T from '../lib/three.module.min.js';
const _m = new T.Matrix4(), _n = new T.Matrix3(), _v = new T.Vector3(), _c = new T.Color();
export const yer = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
export const MAL = {
  boya: [.0, .42, .55, .7], koyu: [.25, .55, .6, .45], celik: [.95, .34, .35, 0], krom: [1, .13, .02, 0], lastik: [0, .88, .8, 0], plastik: [0, .62, .4, .1], duvar: [0, .93, .55, 0], cam: [.0, .06, .12, 0], beton: [0, .9, .5, 0], tahta: [0, .82, .5, 0], bez: [0, .95, .2, 0], pas: [.35, .8, .5, 0], isikli: [0, .3, .1, 0] };
export class Orgu {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.kok = null; }
  get ucgen() { return this.p.length / 9; }
  ekle(g, M, renk, mal = 'boya', oyna = 0) {
    const a = g.index ? g.toNonIndexed() : g, P = a.attributes.position, N = a.attributes.normal, K = a.userData && a.userData.kose, W = typeof mal === 'string' ? MAL[mal] : mal; _m.copy(M || yer()); if (this.kok) _m.premultiply(this.kok); _n.getNormalMatrix(_m); const ters = _m.determinant() < 0; _c.set(renk);
    if (oyna) { const h = { h: 0, s: 0, l: 0 }; _c.getHSL(h); _c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l * (1 + oyna)))); }
    const r = _c.r, gg = _c.g, b = _c.b, kose = g.attributes.kose && a.attributes.kose;
    for (let i = 0; i < P.count; i++) { const j = ters ? i - i % 3 + [0, 2, 1][i % 3] : i; _v.fromBufferAttribute(P, j).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, j).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(r, gg, b); this.m.push(W[0], W[1], W[2], kose ? W[3] * (kose.getX(j) > .5 ? 1 : .0) : 0); }
    return this;
  }
  kutu(w, h, d, x, y, z, renk, mal, o = {}) { return this.ekle(pahli(w, h, d, o.pah ?? Math.min(.02, w / 5, h / 5, d / 5)), yer(x, y, z, o.rx, o.ry, o.rz), renk, mal, o.oyna); }
  boru(a, b, r, renk, mal, n = 8, r2 = r, kapak = true) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(r2, r, L, n, 1, !kapak); return this.ekle(g, new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1)), renk, mal); }
  hat(noktalar, r, renk, mal, n = 6, adim = 5) { const e = new T.CatmullRomCurve3(noktalar.map(p => new T.Vector3(...p)), false, 'catmullrom', .3); return this.ekle(new T.TubeGeometry(e, (noktalar.length - 1) * adim, r, n, false), null, renk, mal); }
  ray(noktalar, r, renk, mal, n = 7) { for (let i = 1; i < noktalar.length; i++) this.boru(noktalar[i - 1], noktalar[i], r, renk, mal, n, r, i === 1 || i === noktalar.length - 1); return this; }
  kesit(sekil, kal, M, renk, mal, pah = .012, delik = []) { return this.ekle(cikma(sekil, kal, pah, delik), M, renk, mal); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.BufferAttribute(Int8Array.from(this.n, v => Math.round(v * 127)), 3, true)); g.setAttribute('color', new T.BufferAttribute(Uint8Array.from(this.c, v => Math.round(Math.sqrt(Math.max(0, Math.min(1, v))) * 255)), 3, true)); g.setAttribute('mal', new T.BufferAttribute(Uint8Array.from(this.m, v => Math.round(Math.max(0, Math.min(1, v)) * 255)), 4, true)); g.computeBoundingSphere(); this.p = this.n = this.c = this.m = null; return g; }
  ag(malzeme, o = {}) { const a = new T.Mesh(this.geo(), malzeme); a.castShadow = o.golge !== false; a.receiveShadow = o.al !== false; return a; }
}
const bellek = new Map();
export function pahli(w, h, d, p) {
  const an = [w, h, d, p].map(v => v.toFixed(4)).join(); if (bellek.has(an)) return bellek.get(an);
  const X = w / 2, Y = h / 2, Z = d / 2, P = [], N = [], K = [], s2 = Math.SQRT1_2, s3 = 1 / Math.sqrt(3);
  const dort = (a, b, c, e, n, k) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], y = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; for (const q of y > 0 ? [a, b, c, a, c, e] : [a, c, b, a, e, c]) { P.push(...q); N.push(...n); K.push(k); } };
  const D = [X, Y, Z], I = [X - p, Y - p, Z - p];
  for (let e = 0; e < 3; e++) { const a = (e + 1) % 3, b = (e + 2) % 3; for (const s of [1, -1]) { const q = (i, j) => { const v = [0, 0, 0]; v[e] = s * D[e]; v[a] = i * I[a]; v[b] = j * I[b]; return v; }, n = [0, 0, 0]; n[e] = s; dort(q(1, 1), q(-1, 1), q(-1, -1), q(1, -1), n, 0); }
    if (p > 0) for (const s of [1, -1]) for (const t of [1, -1]) { const q = (i, k) => { const v = [0, 0, 0]; v[e] = i * I[e]; v[a] = s * (k ? D[a] : I[a]); v[b] = t * (k ? I[b] : D[b]); return v; }, n = [0, 0, 0]; n[a] = s * s2; n[b] = t * s2; dort(q(1, 0), q(-1, 0), q(-1, 1), q(1, 1), n, 1); } }
  if (p > 0) for (const i of [1, -1]) for (const j of [1, -1]) for (const k of [1, -1]) { const u = [[i * X, j * I[1], k * I[2]], [i * I[0], j * Y, k * I[2]], [i * I[0], j * I[1], k * Z]]; if (i * j * k < 0) u.reverse(); for (const q of u) { P.push(...q); N.push(i * s3, j * s3, k * s3); K.push(1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('kose', new T.Float32BufferAttribute(K, 1)); if (bellek.size < 4000) bellek.set(an, g); return g;
}
export function cikma(sekil, kal, pah = .012, delik = []) {
  let P = sekil.map(p => [p[0], p[1]]); const alan = T.ShapeUtils.area(P.map(p => new T.Vector2(...p))); if (alan < 0) P.reverse(); const n = P.length;
  const kn = P.map((p, i) => { const q = P[(i + 1) % n], x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [y / L, -x / L]; }), kose = P.map((p, i) => { const a = kn[(i + n - 1) % n], b = kn[i], x = a[0] + b[0], y = a[1] + b[1], L = Math.hypot(x, y) || 1, c = Math.max(.35, (x * a[0] + y * a[1]) / L); return [p[0] - x / L * pah / c, p[1] - y / L * pah / c]; });
  const v = [], N = [], K = [], Z = kal / 2, it = (q, no, k) => { v.push(...q); N.push(...no); K.push(k); };
  const V2 = kose.map(p => new T.Vector2(...p)), H = delik.map(d => { const h = d.map(p => new T.Vector2(...p)); if (T.ShapeUtils.area(h) > 0) h.reverse(); return h; }), uc = T.ShapeUtils.triangulateShape(V2, H), hep = V2.concat(...H);
  for (const [a, b, c] of uc) { for (const i of [a, b, c]) it([hep[i].x, hep[i].y, Z], [0, 0, 1], 0); for (const i of [a, c, b]) it([hep[i].x, hep[i].y, -Z], [0, 0, -1], 0); }
  const yn = (i, uc) => { const o = kn[uc ? (i + 1) % n : (i + n - 1) % n], b = kn[i]; if (o[0] * b[0] + o[1] * b[1] < .77) return b; const x = o[0] + b[0], y = o[1] + b[1], L = Math.hypot(x, y); return [x / L, y / L]; };
  const dort = (a, b, c, d, na, nb, k) => { it(a, na, k); it(b, nb, k); it(c, nb, k); it(a, na, k); it(c, nb, k); it(d, na, k); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = P[i], b = P[j], A = kose[i], B = kose[j], n0 = yn(i, 0), n1 = yn(i, 1), z = Z - pah, s = Math.SQRT1_2;
    dort([...a, -z], [...b, -z], [...b, z], [...a, z], [...n0, 0], [...n1, 0], 0);
    if (pah >= .03) { const o0 = [...n0, 0], o1 = [...n1, 0]; for (const s of [1, -1]) { const u = [0, 0, s], L = [[...a, s * z, o0], [...b, s * z, o1], [...B, s * Z, u], [...a, s * z, o0], [...B, s * Z, u], [...A, s * Z, u]]; for (const i of s > 0 ? [0, 1, 2, 3, 4, 5] : [0, 2, 1, 3, 5, 4]) it(L[i].slice(0, 3), L[i][3], 1); } }
    else if (pah > 0) { dort([...a, z], [...b, z], [...B, Z], [...A, Z], [n0[0] * s, n0[1] * s, s], [n1[0] * s, n1[1] * s, s], 1); dort([...A, -Z], [...B, -Z], [...b, -z], [...a, -z], [n0[0] * s, n0[1] * s, -s], [n1[0] * s, n1[1] * s, -s], 1); } }
  for (const h of H) for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], x = b.x - a.x, y = b.y - a.y, L = Math.hypot(x, y), no = [y / L, -x / L, 0]; dort([a.x, a.y, -Z], [b.x, b.y, -Z], [b.x, b.y, Z], [a.x, a.y, Z], no, no, 0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('kose', new T.Float32BufferAttribute(K, 1)); return g;
}
