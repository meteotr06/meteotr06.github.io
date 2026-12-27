import * as T from '../lib/three.module.min.js';
import { zar, sinir, ara } from './hesap.js';
import { ortak, GUNES } from './malzeme.js';
const KABUK = [0, .90, .42, 0], ALTIN = 2.39996;
function govdeBoru(P, R, k, pur) {
  const g = new T.CylinderGeometry(1, 1, 1, k, P.length - 1, true), p = g.attributes.position, q = new T.Quaternion(), a = new T.Vector3(0, 1, 0), b = new T.Vector3(), Q = []; for (let i = 0; i < P.length; i++) { b.copy(P[Math.min(P.length - 1, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize(); q.premultiply(new T.Quaternion().setFromUnitVectors(a, b)); a.copy(b); Q.push(q.clone()); }
  for (let i = 0; i < P.length; i++) for (let j = 0; j <= k; j++) { const w = j % k / k * 6.28318, f = 1 + pur * (Math.sin(w * 3 + i * .5) * .5 + Math.sin(w * 7 + i * 1.3) * .35); b.set(Math.sin(w) * R[i] * f, 0, Math.cos(w) * R[i] * f).applyQuaternion(Q[i]).add(P[i]); p.setXYZ((P.length - 1 - i) * (k + 1) + j, b.x, b.y, b.z); }
  g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < P.length; i++) { const u = i * (k + 1), v = u + k; b.set(n.getX(u) + n.getX(v), n.getY(u) + n.getY(v), n.getZ(u) + n.getZ(v)).normalize(); n.setXYZ(u, b.x, b.y, b.z); n.setXYZ(v, b.x, b.y, b.z); } return g;
}
export class Yapraklar {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.w = []; }
  kart(d, y, u, s, orta, ton, no, ince, sal) {
    const Y = y.clone().normalize(), X = new T.Vector3().crossVectors(Y, u).normalize(), Z = new T.Vector3().crossVectors(X, Y), U0 = (no % 2) * .5 + .10, V0 = no < 2 ? .5 : 0, m = ince ? 3 : 2, en = s * .62, K = [];
    for (let j = 0; j < m; j++) { const t = j / (m - 1); for (let i = -1; i <= 1; i++) { const q = d.clone().addScaledVector(Y, s * (t - .02)).addScaledVector(X, i * en * .5).addScaledVector(Z, Math.abs(i) * s * .10 - s * .16 * t * t); K.push({ q, uv: [U0 + .15 + .155 * i, V0 + .006 + .488 * t] }); } }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; for (const k of [a, a + 1, a + 4, a, a + 4, a + 3]) { const { q, uv } = K[k], n = q.clone().sub(orta).normalize().multiplyScalar(.62).addScaledVector(Z, .55).normalize(); this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(...ton); this.uv.push(...uv); this.w.push(sal); } }
  }
  golgele(bas, h) {
    const S = new Map(), N = this.p.length / 3, an = (x, y, z) => Math.round(x / h) * 73856093 ^ Math.round(y / h) * 19349663 ^ Math.round(z / h) * 83492791, P = this.p, al = (x, y, z) => S.get(an(x, y, z)) || 0;
    for (let i = bas; i < N; i += 6) { const k = an(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); S.set(k, (S.get(k) || 0) + 1); } let top = 0; for (const v of S.values()) top += v; const ort = top / S.size;
    for (let i = bas; i < N; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let u = 0, g = 0; for (let q = 1; q <= 4; q++) { u += al(x, y + q * h, z) + .5 * (al(x + q * h * .6, y + q * h * .8, z) + al(x - q * h * .6, y + q * h * .8, z) + al(x, y + q * h * .8, z + q * h * .6) + al(x, y + q * h * .8, z - q * h * .6)); g += al(x + GUNES.x * q * h, y + GUNES.y * q * h, z + GUNES.z * q * h); }
      const k = .27 + .80 * Math.exp(-(u * .055 + g * .13) / ort); this.c[i * 3] *= k; this.c[i * 3 + 1] *= k * (1 + .05 * (1 - k)); this.c[i * 3 + 2] *= k * (1 + .18 * (1 - k)); }
  }
  get ucgen() { return this.p.length / 9; }
  ag(mal) { const g = new T.BufferGeometry(), A = (ad, a, n) => g.setAttribute(ad, new T.Float32BufferAttribute(a, n)); A('position', this.p, 3); A('normal', this.n, 3); A('uv', this.uv, 2); g.setAttribute('color', new T.BufferAttribute(Uint8Array.from(this.c, v => 255 * sinir(v, 0, 1)), 3, true)); g.setAttribute('sal', new T.BufferAttribute(Uint8Array.from(this.w, v => 255 * sinir(v, 0, 1)), 1, true)); g.computeBoundingSphere(); const a = new T.Mesh(g, mal); a.castShadow = a.receiveShadow = true; return a; }
}
export function agac(o, Y, x, z, b, t, yakin = false) {
  const r = zar(t), V = (a, c, d) => new T.Vector3(a, c, d), kok = V(x, 0, z), orta = V(x, b * .66, z), ek = yakin ? 7 : 5;
  const bas = Y.p.length / 3;
  const cubuk = (P, R) => o.ekle(govdeBoru(P, R, R[0] > b * .012 ? ek + 5 : R[0] > b * .005 ? ek : 4, R[0] > b * .012 ? .07 : 0), null, R[0] > b * .012 ? '#5d5447' : R[0] > b * .005 ? '#5a4f42' : '#5c5038', KABUK);
  const uza = (p, y, L, R0, R1, n, yuk, bk = 1) => { const P = [p.clone()], R = [R0], d = y.clone().normalize(); for (let i = 1; i <= n; i++) { d.x += r.arasi(-.16, .16) * bk; d.z += r.arasi(-.16, .16) * bk; d.y += r.arasi(-.10, .10) + yuk; d.normalize(); P.push(P[i - 1].clone().addScaledVector(d, L / n)); R.push(ara(R0, R1, i / n)); } cubuk(P, R); return { P, d }; };
  const yer = (P, u) => { const k = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)); return [P[i].clone().lerp(P[i + 1], k - i), P[i + 1].clone().sub(P[i]).normalize()]; };
  const yaprakla = (p, y, L, kac) => { for (let i = 0; i < kac; i++) { const u = (i + .6) / kac, q = p.clone().addScaledVector(y, L * u), a = i * ALTIN + r() * .8, yan = V(Math.cos(a), r.arasi(-.15, .55), Math.sin(a)), yo = y.clone().multiplyScalar(i === kac - 1 ? 1.2 : .55).add(yan.multiplyScalar(i === kac - 1 ? .2 : .75)).add(V(0, -.10, 0)), s = (yakin ? .33 : b * .105) * r.arasi(.78, 1.18), yuz = V(r.arasi(-.5, .5), 1, r.arasi(-.5, .5)), ic = sinir(q.distanceTo(orta) / (b * .36), 0, 1), k = (.52 + .48 * ic) * r.arasi(.86, 1.10) * (.80 + .20 * sinir((q.y - b * .42) / (b * .4), 0, 1)), sar = r() < .06 ? .16 : r.arasi(-.04, .07); Y.kart(q, yo, yuz, s, orta, [k * (1 + sar), k, k * (.92 - sar)], Math.floor(r() * 3.35), yakin, .35 + .65 * ic); } };
  const G = uza(kok, V(r.arasi(-.05, .05), 1, r.arasi(-.05, .05)), b * .84, b * .024, b * .005, 12, .02, .62), ana = yakin ? 17 : 13;
  o.ekle(govdeBoru([-.06, .01, .05, .12].map((v, i) => i ? yer(G.P, v)[0] : V(x, -.06, z)), [.040, .032, .0265, .0236].map(v => v * b), ek + 5, .16), null, '#5d5447', KABUK);
  for (let i = 0; i < ana; i++) { const u = .40 + .57 * (i + r() * .5) / ana, [p, y0] = yer(G.P, u), a = i * ALTIN + r.arasi(-.3, .3), k = (u - .40) / .60, L = b * ara(.44, .23, k) * r.arasi(.80, 1.16), eg = ara(.30, .90, k), D = uza(p, V(Math.cos(a), eg, Math.sin(a)).addScaledVector(y0, .1), L, b * ara(.0105, .006, k), b * .0026, 6, .018), yan = Math.round(ara(yakin ? 13 : 8, yakin ? 7 : 5, k));
    for (let j = 0; j < yan; j++) { const v = ara(.20, .98, (j + r() * .5) / yan), [q, y] = yer(D.P, v), c = j * ALTIN + r(), yo = V(Math.cos(c), r.arasi(-.05, .7), Math.sin(c)).addScaledVector(y, .9), l = b * ara(.13, .075, v) * r.arasi(.8, 1.25), S = uza(q, yo, l, b * .0030, b * .0011, 3, .03); yaprakla(S.P[1], S.d, l * .72, yakin ? 8 : 5); }
    yaprakla(D.P[5], D.d, L / 6, yakin ? 7 : 4); }
  yaprakla(G.P[11], G.d, b * .08, yakin ? 9 : 5); Y.golgele(bas, b * .062);
}
export function yaprakMalzeme(doku) {
  const m = new T.MeshStandardMaterial({ map: doku, vertexColors: true, roughness: .62, metalness: 0, side: T.DoubleSide, alphaTest: .42, alphaToCoverage: true, envMapIntensity: .55 }); m.customProgramCacheKey = () => 'yaprak';
  m.onBeforeCompile = s => { s.uniforms.zaman = ortak.zaman; s.uniforms.ruzgar = ortak.ruzgar;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sal; uniform float zaman; uniform float ruzgar; varying vec3 vD;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 q=position; float a=sal*ruzgar; transformed.x+=a*(.030*(sin(zaman*1.1+q.x*.6+q.z*.8)+.5)+.012*sin(zaman*4.3+q.y*7.+q.z*9.)); transformed.z+=a*(.022*sin(zaman*1.5+q.z*.7+q.y*.9)+.010*sin(zaman*5.1+q.x*8.+q.y*6.)); transformed.y+=a*.012*sin(zaman*3.7+q.x*6.+q.z*5.); }
      vD=transformed;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 bt=vMapUv*768.; float kat=max(0.,.5*log2(max(dot(dFdx(bt),dFdx(bt)),dot(dFdy(bt),dFdy(bt))))); diffuseColor.a=min(1.,diffuseColor.a*(1.+.34*kat)); }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection; nonPerturbedNormal=normal;\n#endif')
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      { vec3 yg=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition))); float ark=max(0.,-dot(yg,directLight.direction)), gor=pow(max(0.,dot(normalize(vViewPosition),-directLight.direction)),3.); // yg hep bakana dönüktür: eksi ise güneş yaprağın öbür yüzünde
        vec3 ic=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.80))*vec3(1.18,1.06,.34); reflectedLight.directDiffuse+=directLight.color*ic*RECIPROCAL_PI*(.55*ark+.50*ark*gor); }
      #endif`); };
  return m;
}
