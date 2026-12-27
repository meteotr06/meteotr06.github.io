import * as T from '../../lib/three.module.min.js';
const _i = new T.Matrix4(), _g = new T.Vector3(), _k = new T.Vector3();
export class Seyrek {
  constructor(m, katlar) { this.m = m; const n = m.instanceMatrix.count; this.kat = [[m.geometry, katlar[0]], ...katlar.slice(1)].map(([g, px]) => { const a = new T.InstancedMesh(g, m.material, n); a.castShadow = m.castShadow; a.receiveShadow = m.receiveShadow; a.renderOrder = m.renderOrder; a.frustumCulled = false; a.matrixAutoUpdate = false; a.count = 0; a.instanceMatrix.setUsage(T.DynamicDrawUsage); m.add(a); return { a, px }; }); this.golge = m.castShadow; m.castShadow = false; m.layers.mask = 0; this.goz = new T.Vector3(1e9, 0, 0); this.su = -1; this.od = 0; }
  adim(kam, H) {
    const m = this.m, M = m.instanceMatrix; if (!m.count) { for (const k of this.kat) k.a.count = 0; return; } _i.copy(m.matrixWorld).invert(); _g.setFromMatrixPosition(kam.matrixWorld).applyMatrix4(_i); const od = H / Math.tan(kam.fov * Math.PI / 360)  ; if (M.version === this.su && m.count === this.n && Math.abs(od / this.od - 1) < .02 && _g.distanceToSquared(this.goz) < .09) return;
    this.su = M.version; this.n = m.count; this.od = od; this.goz.copy(_g); const A = M.array, K = this.kat, S = K.map(() => 0); for (let i = 0; i < m.count; i++) { const o = i * 16, b = Math.sqrt(Math.max(A[o] ** 2 + A[o + 1] ** 2 + A[o + 2] ** 2, A[o + 4] ** 2 + A[o + 5] ** 2 + A[o + 6] ** 2, A[o + 8] ** 2 + A[o + 9] ** 2 + A[o + 10] ** 2)); if (b < .0012) continue; const d = Math.max(.05, Math.sqrt((A[o + 12] - _g.x) ** 2 + (A[o + 13] - _g.y) ** 2 + (A[o + 14] - _g.z) ** 2) - b), px = b * od / d; let k = 0; while (px < K[k].px) k++; const H_ = K[k].a.instanceMatrix.array, j = S[k]++ * 16; for (let e = 0; e < 16; e++) H_[j + e] = A[o + e]; }
    K.forEach((k, j) => { const a = k.a, q = a.instanceMatrix; a.count = S[j]; a.visible = S[j] > 0; if (S[j]) { q.clearUpdateRanges(); q.addUpdateRange(0, S[j] * 16); q.needsUpdate = true; } });
  }
}
export class Kademe {
  constructor(m, sade, uzak, mal = null) { this.m = m; this.g = [m.geometry, sade]; this.mal = [m.material, mal || m.material]; this.uzak = uzak; this.k = 0; }
  adim(d) { const k = d > this.uzak + (this.k ? -1.2 : 0) ? 1 : 0; if (k !== this.k) { this.k = k; this.m.geometry = this.g[k]; this.m.material = this.mal[k]; } }
}
export const uzaklik = (kam, a) => _k.setFromMatrixPosition(a.matrixWorld).distanceTo(_g.setFromMatrixPosition(kam.matrixWorld));
export const kisaltilmis = (g, id) => { const y = new T.BufferGeometry(); for (const k in g.attributes) y.setAttribute(k, g.attributes[k]); y.setIndex(new T.BufferAttribute(id, 1)); y.boundingBox = g.boundingBox; y.boundingSphere = g.boundingSphere; return y; };
export async function sadeYukle() { const b = await (await fetch(new URL('../../varlik/gercek/sade.bin', import.meta.url).href)).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), L = {}; for (const k in H) L[k] = new (H[k].b === 2 ? Uint16Array : Uint32Array)(b, 4 + n + H[k].y, H[k].m); return L; }
