/* RUZGAR TULUMU: pistin iki basinda, iniste ve kalkista ruzgarin yonunu ve gucunu gosterir. Bes boguntunun her biri yaklasik 3 knot'ta kalkar: iki boguntu yatay ise ruzgar 6 knot, hepsi yatay ise 15 knot ve ustu.
   Olculer (boy 3,6 m, agiz capi 0,9 m, turuncu-beyaz bes bant) ezberden yazildi, kaynak sayfasi acilmadi. Yeri oyun karari: pist ortasindan 62 m yanda. */
import * as THREE from "three";
import { PIST } from "./pist.js";
export function tulumKur({ UN, ORTAK, sahne }) {
  const BOG = 5, DIL = 12, BOY = 3.6, R0 = .45, R1 = .24, DIREK = 6, KN = 1.943844, H = PIST.h, grup = [], n = BOG * 2 * (DIL + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), B = new Float32Array(n), I = [];
  for (let b = 0; b < BOG; b++) { const o = b * 2 * (DIL + 1); for (let i = 0; i < DIL; i++) { const a = o + i, c = a + DIL + 1; I.push(a, a + 1, c, c, a + 1, c + 1); } for (let i = 0; i < 2 * (DIL + 1); i++) B[o + i] = b % 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("bant", new THREE.BufferAttribute(B, 1)); g.setIndex(I);
  const mal = (renk) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...UN, renk: { value: new THREE.Color(...renk) } }, vertexShader: `attribute float bant; varying vec3 vP; varying vec3 vN; varying float vB; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vB=bant; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: ORTAK + `varying vec3 vP; varying vec3 vN; varying float vB; uniform vec3 renk; void main(){ vec3 N=normalize(vN); float d=dot(N,gunYon); vec3 c=mix(renk,vec3(.72,.72,.70),vB)*(gokR*(1.+.35*N.y)+gunR*(.95*max(d,0.)*bulutGolge(vP)+.30*max(-d,0.))); gl_FragColor=vec4(sisle(c,vP),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const kumas = mal([.80, .20, .035]), demir = mal([.55, .56, .56]), dG = new THREE.CylinderGeometry(.045, .07, DIREK, 8); dG.translate(0, DIREK / 2, 0); dG.setAttribute("bant", new THREE.BufferAttribute(new Float32Array(dG.attributes.position.count), 1));
  for (const s of [-(PIST.yari - 420), PIST.yari - 420]) { const G = new THREE.Group(), y = 62; G.position.set(PIST.m[0] + PIST.d[0] * s - PIST.d[1] * y, H, PIST.m[1] + PIST.d[1] * s + PIST.d[0] * y); const m = new THREE.Mesh(g, kumas), d = new THREE.Mesh(dG, demir); m.position.y = DIREK - .1; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8); G.add(m, d); sahne.add(G); grup.push(G); }
  let t = 0; const T = { grup, aci: [] };
  /* ruz: tulumun yerindeki esinti [x, z] m/sn; uzaktaysa (2,5 km) hic hesaplanmaz */
  T.guncelle = (dt, ruz, kamP) => {
    t += dt; let yakin = 1e9; for (const G of grup) yakin = Math.min(yakin, G.position.distanceTo(kamP)); for (const G of grup) G.visible = yakin < 4000; if (yakin > 2500 && t > 1) return;
    const w = Math.hypot(ruz[0], ruz[1]) * (1 + .13 * Math.sin(t * .7) + .09 * Math.sin(t * 1.9 + 1)), k = w * KN, bas = Math.atan2(ruz[0], -ruz[1]) + .10 * Math.sin(t * .53) + .05 * Math.sin(t * 1.7); let cx = 0, cy = 0, cz = 0; T.aci.length = 0;
    for (let b = 0; b < BOG; b++) {
      const kalk = Math.max(0, Math.min(1, (k - 3 * b) / 3)), a = (1 - kalk * kalk * (3 - 2 * kalk)) * 1.42 + .05 * (b + 1) * Math.sin(t * (5 + k * .35) - b * 1.1) * Math.min(1, k / 6), y = bas + .06 * b * Math.sin(t * (4.1 + k * .3) - b * 1.3) * Math.min(1, k / 6), d = [Math.sin(y) * Math.cos(a), -Math.sin(a), -Math.cos(y) * Math.cos(a)], yan = [Math.cos(y), 0, Math.sin(y)], ust = [Math.sin(y) * Math.sin(a), Math.cos(a), -Math.cos(y) * Math.sin(a)], L = BOY / BOG; T.aci.push(a);
      for (let u = 0; u < 2; u++) { const r = R0 + (R1 - R0) * (b + u) / BOG, X = cx + d[0] * L * u, Y = cy + d[1] * L * u, Z = cz + d[2] * L * u; for (let i = 0; i <= DIL; i++) { const f = i / DIL * 6.283185, c = Math.cos(f), s = Math.sin(f), o = (b * 2 * (DIL + 1) + u * (DIL + 1) + i) * 3; for (let q = 0; q < 3; q++) { const e = yan[q] * c + ust[q] * s; N[o + q] = e; P[o + q] = [X, Y, Z][q] + e * r; } } }
      cx += d[0] * L; cy += d[1] * L; cz += d[2] * L;
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  T.guncelle(0, [0, 0], new THREE.Vector3(...grup[0].position)); return T;
}
