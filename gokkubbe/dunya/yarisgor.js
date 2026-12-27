/* KULE YARISI gorunusu: kapilar (tek cizim), en iyi ucusun ya da arkadasin yari saydam ucagi ve kisa izi. Mantik yaris.js'te; burasi hicbir seye carpmaz, yalniz gosterir.
   Hayaletin govdesi burada uretilen sade bir ucgen kanattir: oyundaki hicbir ucagin modeli, boyasi ya da armasi degildir.
   Kullanim: G = yarisGorKur({ sahne, ses, az }); her karede G.guncelle(dt, kam). Yaris yoksa kendisi gizlenir. Ayar: G.ayar(0 acik | 1 izsiz | 2 hayalet kapali); cihazin "hareketi azalt" secimi parlamayi kapatir. */
import * as THREE from "three";
export function yarisGorKur({ sahne, ses, az }) {
  const Y = window.YARIS, sakin = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches), kok = new THREE.Group(); kok.visible = false; sahne.add(kok); kok.name = "yaris";
  /* ---- KAPILAR: 12 cerceve tek geometride. Kalinlik uzakta da secilsin diye golgelendiricide mesafeyle buyur; siradaki parlak, sonraki ikisi soluk, gecilen soner */
  const N = Y.KAPI.length, KO = 5, poz = [], ice = [], bil = [], dz = [], orta = new THREE.Vector3(-1500, 0, 1500);
  Y.KAPI.forEach((k, no) => {
    const r = Math.min(k.en, k.boy) * .22, C = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= KO; i++) { const a = (a0 + i / KO * 90) / 57.29578; C.push([sx * (k.en - r) + Math.cos(a) * r, sy * (k.boy - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a), 1 - Math.abs(i / KO - .5) * .7]); }
    const n = C.length, b0 = poz.length / 3; for (let i = 0; i <= n; i++) { const p = C[i % n]; for (const s of [0, 1]) { poz.push(k.m[0] + k.s[0] * p[0] - orta.x, k.m[1] + p[1], k.m[2] + k.s[2] * p[0] - orta.z); ice.push(k.s[0] * p[2], p[3], k.s[2] * p[2]); bil.push(no, s, p[4]); } }
    for (let i = 0; i < n; i++) { const a = b0 + i * 2; dz.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const kG = new THREE.BufferGeometry(); kG.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3)); kG.setAttribute("disa", new THREE.Float32BufferAttribute(ice, 3)); kG.setAttribute("bil", new THREE.Float32BufferAttribute(bil, 3)); kG.setIndex(dz);
  const kU = { sira: { value: 0 }, t: { value: 0 }, son: { value: -9 }, sonT: { value: 9 }, sonK: { value: 0 } };
  const kM = new THREE.ShaderMaterial({ uniforms: kU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `
    attribute vec3 disa; attribute vec3 bil; uniform float sira, son, sonT; varying float vS, vA, vK;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.); float d = distance(w.xyz, cameraPosition), g = clamp(d * .0042, 1.6, 26.), f = bil.x - sira; vS = bil.y; vK = bil.z;
      bool gecen = abs(bil.x - son) < .5 && sonT < .7; vA = gecen ? 1. - sonT / .7 : f < -.5 ? 0. : f < .5 ? 1. : f < 1.5 ? .34 : f < 2.5 ? .16 : 0.;
      w.xyz += disa * (g * (bil.y * (f > .5 ? .6 : 1.)) + (gecen ? sonT * 40. : 0.)); vA *= smoothstep(9000., 5200., d); gl_Position = vA < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * w; if (gecen) vS += 10.; }`, fragmentShader: `
    uniform float t, sonK; varying float vS, vA, vK; void main(){ bool g = vS > 5.; float s = g ? vS - 10. : vS, e = smoothstep(0., .22, s) * smoothstep(1., .6, s); vec3 r = g ? (sonK > .5 ? vec3(1., .30, .16) : vec3(.42, 1., .62)) : vec3(1., .80, .36);
      gl_FragColor = vec4(r * (1.05 + .5 * e * vK) * (1. + .14 * sin(t * 4.)), vA * (.30 + .62 * e) * (.62 + .38 * vK));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const kapi = new THREE.Mesh(kG, kM); kapi.position.copy(orta); kapi.frustumCulled = false; kapi.renderOrder = 6; kok.add(kapi); /* ana ekrana donulunce guncelle() cagrilmaz: kapi o karede kendini gizler */ kapi.onBeforeRender = () => { const D = window.DUNYA; if (!D || !D.u) { kU.sira.value = 99; kU.son.value = -9; kok.visible = false; } kM.uniformsNeedUpdate = true; };
  /* ---- HAYALET: ince govde + ucgen kanat + tek kuyruk; kenari parlak, ici saydam */
  const hG = (() => { const L = [], K = []; const halka = [[-8.6, 0, 0], [-6.4, .42, .40], [-4, .72, .78], [-1.5, .86, .82], [3, .92, .80], [6, .74, .66], [7.4, .56, .56]], S = 10; halka.forEach(([z, a, b]) => { for (let i = 0; i < S; i++) { const q = i / S * 6.28318; L.push(Math.cos(q) * a, Math.sin(q) * b, z); } }); for (let h = 0; h < halka.length - 1; h++) for (let i = 0; i < S; i++) { const a = h * S + i, b = h * S + (i + 1) % S; K.push(a, a + S, b, b, a + S, b + S); }
    const levha = (P) => { const b = L.length / 3; for (const s of [.07, -.07]) for (const p of P) L.push(p[0] + (p[3] ? s : 0), p[1] + (p[3] ? 0 : s), p[2]); const n = P.length; for (let i = 1; i < n - 1; i++) K.push(b, b + i, b + i + 1, b + n, b + n + i + 1, b + n + i); for (let i = 0; i < n; i++) { const j = (i + 1) % n; K.push(b + i, b + n + i, b + j, b + j, b + n + i, b + n + j); } };
    for (const s of [-1, 1]) { levha([[s * .7, 0, -2.4, 0], [s * 4.9, -.05, 3.6, 0], [s * 4.9, -.05, 4.7, 0], [s * .8, 0, 5, 0]]); levha([[s * .5, .05, -4.6, 0], [s * 1.9, .1, -3.4, 0], [s * 1.9, .1, -2.9, 0], [s * .6, .05, -3, 0]]); } levha([[0, .6, 2.6, 1], [0, 3.5, 5.6, 1], [0, 3.5, 7, 1], [0, .5, 6.8, 1]]);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); g.setIndex(K); const d = g.toNonIndexed(); d.computeVertexNormals(); g.dispose(); return d; })();
  const hU = { a: { value: 1 } }, hM = new THREE.ShaderMaterial({ uniforms: hU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "varying vec3 n, b; void main(){ vec4 w = modelMatrix * vec4(position, 1.); n = normalize(mat3(modelMatrix) * normal); b = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `uniform float a; varying vec3 n, b; void main(){ float k = 1. - abs(dot(normalize(n), normalize(b))); gl_FragColor = vec4(mix(vec3(.30, .62, .95), vec3(.86, .97, 1.), k), a * (.26 + .60 * k * k));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const hay = new THREE.Mesh(hG, hM); hay.renderOrder = 5; hay.frustumCulled = false; hay.visible = false; kok.add(hay);
  /* iz: son 2,4 saniyenin yolu, serit */
  const IN = az ? 12 : 22, iP = new Float32Array((IN + 1) * 6), iA = new Float32Array((IN + 1) * 2), iG = new THREE.BufferGeometry(), iK = []; iG.setAttribute("position", new THREE.BufferAttribute(iP, 3)); iG.setAttribute("a", new THREE.BufferAttribute(iA, 1)); for (let i = 0; i < IN; i++) iK.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); iG.setIndex(iK); for (let i = 0; i <= IN; i++) iA[i * 2] = iA[i * 2 + 1] = 1 - i / IN;
  const iz = new THREE.Mesh(iG, new THREE.ShaderMaterial({ uniforms: hU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "attribute float a; varying float k; void main(){ k = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float a; varying float k; void main(){ gl_FragColor = vec4(.62, .86, 1., a * k * k * .34);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" })); iz.frustumCulled = false; iz.renderOrder = 5; iz.visible = false; kok.add(iz);

  const M4 = new THREE.Matrix4(), il = new THREE.Vector3(), sg = new THREE.Vector3(), yk = new THREE.Vector3(), Yu = new THREE.Vector3(0, 1, 0), bk = new THREE.Vector3(); let kapiT = 9, once = null, ayarN = 0; const S0 = () => window.SEFER && window.SEFER.hayaletAyar ? window.SEFER.hayaletAyar() : ayarN;
  function guncelle(dt, kam) {
    const D = window.DUNYA, g = D && D.u && D.BZ && D.BZ.tur === "yaris" ? D.BZ : null; kok.visible = !!g; if (!g) { once = null; return; } if (g !== once) { once = g; kapiT = 9; kU.son.value = -9; }
    kU.t.value = sakin ? 0 : (kU.t.value + dt) % 1000; kapiT += dt; kU.sonT.value = kapiT; kU.sira.value = g.bitti ? 99 : g.no;
    for (const o of g.olay.splice(0)) { if (o.tur === "basla" || o.tur === "kapi") { kU.son.value = o.tur === "basla" ? 0 : o.no; kU.sonK.value = o.sonuc === "kacti" ? 1 : 0; if (!sakin || o.sonuc === "kacti") kapiT = 0; if (ses && ses.kilit) { if (o.sonuc === "kacti") { if (ses.vurus) ses.vurus(); } else ses.kilit(.5); } } }
    const n = S0(), h = n < 2 ? Y.hayaletYeri(g) : null; hay.visible = !!h; iz.visible = !!h && n < 1; if (!h) return;
    il.set(...h.v).normalize(); sg.crossVectors(il, Yu).normalize(); yk.crossVectors(sg, il); const c = Math.cos(h.yatis), s = Math.sin(h.yatis); bk.copy(yk).multiplyScalar(c).addScaledVector(sg, s); sg.multiplyScalar(c).addScaledVector(yk, -s); yk.copy(bk); bk.copy(il).negate(); M4.makeBasis(sg, yk, bk); hay.quaternion.setFromRotationMatrix(M4); hay.position.set(...h.poz);
    const uz = kam.position.distanceTo(hay.position), k = Math.min(4, Math.max(1, uz / 260)); hay.scale.setScalar(k); hU.a.value = Math.min(1, Math.max(0, (uz - 14) / 45)); /* yaninda ucarken gorusu kapatmaz: 14 metreden yakinda kaybolur */
    if (!iz.visible) return; const t = g.t - g.bas; for (let i = 0; i <= IN; i++) { const q = Y.konum(g.hayalet, Math.max(0, t - i / IN * 2.4)).poz, e = .5 * k * (1 + i / IN); for (const [j, w] of [[0, -e], [1, e]]) { const o = i * 6 + j * 3; iP[o] = q[0] + sg.x * w; iP[o + 1] = q[1] + sg.y * w; iP[o + 2] = q[2] + sg.z * w; } } iG.attributes.position.needsUpdate = true;
  }
  return { guncelle, kok, kapi, hay, iz, ayar: (n) => { if (n !== undefined) ayarN = n; return ayarN; }, ucgen: dz.length / 3 + hG.attributes.position.count / 3 + IN * 2 };
}
