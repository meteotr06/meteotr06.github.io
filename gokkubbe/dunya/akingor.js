/* BOGAZ SAVUNMASI gorunumu: IHA (delta kanat, arkada pervane) ve seyir fuzesi; bicimler burada kurulur, indirilen model yok. BUTCE: tur basina 1 cizim, en cok 16 parca, toplam ~3.000 ucgen. */
import * as THREE from "three";
const ucg = (L, renk, C) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(L.flat(), 3)); const c = []; for (let i = 0; i < L.length; i++) c.push(...renk); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
const boya = (g, r) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv"); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(r, i * 3); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
const kat = (A) => { const g = new THREE.BufferGeometry(); for (const k of ["position", "normal", "color"]) { const n = A.reduce((a, b) => a + b.attributes[k].array.length, 0), d = new Float32Array(n); let o = 0; for (const b of A) { d.set(b.attributes[k].array, o); o += b.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(d, 3)); } return g; };
function iha() {
  const G = [.34, .36, .37], K = [.09, .09, .10], P = [], kanat = (s) => { const u0 = [0, .16, -1.5], u1 = [0, .16, 1.0], uc0 = [1.55 * s, .02, .72], uc1 = [1.55 * s, .02, 1.05], a0 = [0, -.16, -1.5], a1 = [0, -.16, 1.0], b0 = [1.55 * s, -.03, .72], b1 = [1.55 * s, -.03, 1.05], y = s > 0 ? [u0, uc1, uc0, u0, u1, uc1, a0, b0, b1, a0, b1, a1] : [u0, uc0, uc1, u0, uc1, u1, a0, b1, b0, a0, a1, b1]; P.push(ucg(y, G)); P.push(boya(new THREE.BoxGeometry(.05, .62, .42).translate(1.55 * s, .02, .92), G)); };
  kanat(1); kanat(-1); P.push(boya(new THREE.CylinderGeometry(.22, .25, 2.5, 12).rotateX(Math.PI / 2).translate(0, .02, -.1), G), boya(new THREE.SphereGeometry(.22, 12, 8).scale(1, 1, 1.9).translate(0, .02, -1.34), [.20, .21, .22]), boya(new THREE.CylinderGeometry(.13, .16, .34, 10).rotateX(Math.PI / 2).translate(0, .02, 1.3), K), boya(new THREE.BoxGeometry(.95, .06, .03).translate(0, .02, 1.48), K)); return kat(P);
}
function seyir() {
  const G = [.55, .57, .56], K = [.12, .12, .13], P = [boya(new THREE.CylinderGeometry(.27, .27, 4.6, 14).rotateX(Math.PI / 2), G), boya(new THREE.SphereGeometry(.27, 14, 8).scale(1, 1, 2.2).translate(0, 0, -2.3), [.30, .31, .32]), boya(new THREE.CylinderGeometry(.20, .27, .5, 14).rotateX(Math.PI / 2).translate(0, 0, 2.5), K), boya(new THREE.BoxGeometry(2.7, .05, .42).translate(0, 0, -.1), G), boya(new THREE.BoxGeometry(.26, .26, .9).translate(0, -.36, .9), G)];
  for (let i = 0; i < 4; i++) P.push(boya(new THREE.BoxGeometry(.04, .62, .36).translate(0, .5, 2.2).rotateZ(i * Math.PI / 2 + Math.PI / 4), G)); return kat(P);
}
function bot() {   /* surat teknesi: 9 m, sivri bas, alcak kabin, onde namlu; kiyida zaten var olan gemilerden kucuk */
  const G = [.20, .22, .24], K = [.07, .07, .08], U = [.42, .40, .36], a = [0, .9, -4.6], b = [1.3, .8, -1.6], c = [1.35, .7, 4.2], d = [-1.35, .7, 4.2], e = [-1.3, .8, -1.6], s = [0, -.6, -3.4], t = [0, -.6, 4.2];
  return kat([ucg([a, s, b, b, s, t, b, t, c, a, e, s, e, t, s, e, d, t, c, t, d], G), ucg([a, b, e, b, c, d, b, d, e], U), boya(new THREE.BoxGeometry(1.7, .9, 2).translate(0, 1.15, .6), G), boya(new THREE.BoxGeometry(1.5, .4, .06).translate(0, 1.3, -.42), K), boya(new THREE.CylinderGeometry(.05, .05, 1.5, 8).rotateX(.9).translate(0, 1.7, -2.2), K), boya(new THREE.BoxGeometry(1, .8, .5).translate(0, .8, 4.3), K)]); }
export function akinGorKur({ sahne, efekt }) {
  const N = 16, M = {}, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), b = new THREE.Vector3(), p = new THREE.Vector3(); let t0 = 0;
  for (const [k, g] of [["iha", iha()], ["seyir", seyir()], ["bot", bot()]]) { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .15 }), N); m.frustumCulled = false; m.count = 0; m.castShadow = m.receiveShadow = false; sahne.add(m); M[k] = m; }
  return { M, guncelle(H, dt, kam) {
    const n = { iha: 0, seyir: 0, bot: 0 }; t0 -= dt; const iz = t0 <= 0; if (iz) t0 = .03;
    if (H) for (const d of H) { if (n[d.tip] >= N) continue; const V = Math.hypot(...d.v) || 1; e.set(Math.asin(d.v[1] / V), -d.yon, -d.yat, "YXZ"); p.set(...d.poz); /* uzakta secilsin diye en cok 2 kat buyur (oyun karari) */ const s = 1.35 * Math.min(2, Math.max(1, p.distanceTo(kam.position) / 900)); m4.compose(p, q.setFromEuler(e), b.set(s, s, s)); M[d.tip].setMatrixAt(n[d.tip]++, m4);
      if (iz && d.avci && p.distanceTo(kam.position) < 4000) efekt.iz.fuze([d.poz[0], d.poz[1], d.poz[2]], d.v);   /* uzaktan iz */
      if (iz && d.tip === "seyir" && p.distanceTo(kam.position) < 6000) efekt.iz.fuze([d.poz[0] - d.v[0] / V * 4, d.poz[1] - d.v[1] / V * 4, d.poz[2] - d.v[2] / V * 4], d.v); }
    for (const k in M) { M[k].count = n[k]; M[k].visible = n[k] > 0; M[k].instanceMatrix.needsUpdate = true; } } };
}
