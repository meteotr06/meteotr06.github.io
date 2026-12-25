/* F-16: FlightGear modeli (GPL-2.0 veya sonrasi). 23-25 Aralık 2026'da GÖKKUBBE için değiştirildi: biçim çevrildi, dokular uyarlandı, filo amblemi, kuyruk numarası, lastik markası, koltuktaki üretici logosu ve seri numarası ile rakibin ülke işaretleri silindi. Bkz. lisans.html. Hareketli parcalar: kumanda yuzeyleri, takimlar, hava freni, lule, fan, pilotun basi. */
import * as THREE from "three";
import { getir } from "./paket.js";
const AL = {}, tek = new THREE.TextureLoader();
/* resim inmezse 3 kez daha ister */
export const resimAl = (u, ok, hata, k = 0) => tek.load(u, ok, undefined, () => k < 3 ? setTimeout(() => resimAl(u, ok, hata, k + 1), 300 * 3 ** k) : hata(new Error(u)));
const doku = (ad, renk, an) => AL[ad + renk] || (AL[ad + renk] = new Promise((ok, hata) => resimAl("veri/f16/" + ad, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; if (renk) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an || 8; ok(t); }, hata)));
export async function binOku(ad) {
  const b = await getir(ad), n = new DataView(b).getUint32(0, true), bas = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o0 = 4 + n;
  for (const g of bas) { const G = g.geo = new THREE.BufferGeometry(); let o = o0 + g.p; const al = (T, k, m, nor) => { const a = new THREE.BufferAttribute(new T(b, o, g.n * k), k, nor); o += g.n * m; return a; }; G.setAttribute("position", al(Float32Array, 3, 12)); G.setAttribute("normal", al(Int8Array, 4, 4, true)); G.setAttribute("uv", al(Float32Array, 2, 8)); G.setAttribute("color", al(Uint8Array, 4, 4, true)); G.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o0 + g.x, g.i), 1)); G.computeBoundingSphere(); }
  return bas;
}
/* modelde bacaklarin yanindaki bos halkalar (hortumu, kayisi yok): havada duran yay gibi gorunuyordu */
export function halkasiz(g) { const P = g.geo.attributes.position, I = g.geo.index.array, Y = []; for (let i = 0; i < I.length; i += 3) if (P.getY(I[i]) > .45 || P.getZ(I[i]) > -4.33) Y.push(I[i], I[i + 1], I[i + 2]); g.geo.setIndex(new THREE.BufferAttribute(new Uint32Array(Y), 1)); return I.length - Y.length; }
/* camin yansimasi saydamliktan etkilenmesin */
export function camMal(o) { const m = new THREE.MeshPhysicalMaterial(Object.assign({ transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .04, metalness: 0, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, o)); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "gl_FragColor = vec4( totalDiffuse * diffuseColor.a + totalSpecular, clamp( diffuseColor.a + dot( totalSpecular, vec3( .25 ) ), 0., 1. ) );"); }; return m; }
/* koseye gomulu gok gorunurlugu (renk alfasi): yalniz ortam isigina uygulanir */
const kapan = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb *= vColor.rgb;").replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vColor.a; reflectedLight.indirectSpecular *= vColor.a * vColor.a; reflectedLight.directDiffuse *= .55 + .45 * vColor.a;"); }; return m; };
/* kopan kanat: govde kesim cizgisinin disini, kopan parca icini cizmez. kes = (yon -1/1 ya da 0, 0 govde | 1 parca); gT: dunya -> ucak */
export function kesli(m, U) {
  const o = m.ilk || m.onBeforeCompile; m.ilk = o; const ad = "kes" + o.toString();
  m.onBeforeCompile = (s, r) => { o.call(m, s, r); s.uniforms.kes = U.kes; s.uniforms.gT = U.gT; s.uniforms.esne = U.esne; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vKes; uniform mat4 gT; uniform vec2 esne;").replace("#include <project_vertex>", "#include <project_vertex>\nvKes = (gT * modelMatrix * vec4(transformed, 1.)).xyz;\n{ float ex = clamp((abs(vKes.x) - 1.3) / 3.4, 0., 1.15); ex *= ex * (esne.x + esne.y * sign(vKes.x)); mvPosition.xyz += mat3(viewMatrix) * vec3(gT[0][1], gT[1][1], gT[2][1]) * ex; gl_Position = projectionMatrix * mvPosition; }");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vKes; uniform vec2 kes;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (kes.x != 0.) { float ke = vKes.x * kes.x - (1.62 + .13 * sin(vKes.z * 7.) + .07 * sin(vKes.z * 19. + 1.)); bool kd = ke > 0. && vKes.z < 2.95; if (kd != (kes.y > .5)) discard; }"); };
  m.customProgramCacheKey = () => ad; return m;
}
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), V = new THREE.Vector3();
const ara = (I, x) => { if (x <= I[0][0]) return I[0][1]; for (let i = 1; i < I.length; i++) if (x <= I[i][0]) return I[i - 1][1] + (I[i][1] - I[i - 1][1]) * (x - I[i - 1][0]) / (I[i][0] - I[i - 1][0]); return I[I.length - 1][1]; };
export function zincir(Z, d, M) {
  M.identity(); for (const s of Z) { if (s.t === "m") { M.multiply(M1.fromArray(s.m)); continue; } let x = d[s.p] || 0; x = (s.i ? ara(s.i, x) : x * s.f) + s.o; if (s.mn !== undefined) x = Math.max(s.mn, x); if (s.mx !== undefined) x = Math.min(s.mx, x);
    if (s.t === "k") { M.multiply(M1.makeTranslation(s.a[0] * x, s.a[1] * x, s.a[2] * x)); continue; } M.multiply(M1.makeTranslation(s.c[0], s.c[1], s.c[2])).multiply(M2.makeRotationAxis(V.fromArray(s.a), x * Math.PI / 180)).multiply(M1.makeTranslation(-s.c[0], -s.c[1], -s.c[2])); }
  return M;
}
/* PILOTUN KOLLARI: modelde eller kollarin yanindaki boslukta duruyordu. Sol el gaz koluna, sag el kumanda koluna oturur ve onlarla birlikte gider. Kol bagli parcalara ayrilir (govde ve bacak oynamaz); agirlik omuzda 0, dirsekte .35, elde 1. */
const SOL_EL = [-.104, -.050, -.040], SAG_EL = [.026, -.018, .082];
export function kollar(L) {
  const P = []; for (const n of L) {
    const g = n.geometry, a = g.attributes.position, I = g.index.array, N = a.count, m = new Map(), kim = new Int32Array(N), ata = []; for (let i = 0; i < N; i++) { const k = Math.round(a.getX(i) * 5e3) + "," + Math.round(a.getY(i) * 5e3) + "," + Math.round(a.getZ(i) * 5e3); let j = m.get(k); if (j === undefined) { j = ata.length; ata.push(j); m.set(k, j); } kim[i] = j; }
    const bul = (i) => { while (ata[i] !== i) { ata[i] = ata[ata[i]]; i = ata[i]; } return i; }; for (let i = 0; i < I.length; i += 3) { const x = bul(kim[I[i]]), y = bul(kim[I[i + 1]]), z = bul(kim[I[i + 2]]); ata[y] = x; ata[bul(z)] = x; }
    const ku = new Map(); for (let i = 0; i < N; i++) { const k = bul(kim[i]), x = a.getX(i), q = ku.get(k); if (!q) ku.set(k, [x, x]); else { q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); } }
    const ix = [], ag = []; for (let i = 0; i < N; i++) { const q = ku.get(bul(kim[i])), o = (q[0] + q[1]) / 2; if (Math.abs(o) < .2) continue; const y = a.getY(i), z = a.getZ(i), kd = (v) => v < 0 ? 0 : v > 1 ? 1 : v, f = kd(((o < 0 ? -3.86 : -4.14) - z) / (o < 0 ? .22 : .26)), w = .35 * kd((.64 - y) / .3) + .65 * f; ix.push(o < 0 ? i : -i - 1); ag.push(w); }
    if (ix.length) { g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(a.array), 3)); g.boundingSphere && (g.boundingSphere.radius += .15); P.push([g.attributes.position, new Float32Array(a.array), ix, ag]); }
  }
  let e = null; return (gaz, kP, kR) => { const t = (40 - 80 * gaz) / 57.29578, dy = .15 * (Math.cos(t) - 1), dz = .15 * Math.sin(t), v = [SOL_EL[0], SOL_EL[1] + dy, SOL_EL[2] + dz, SAG_EL[0] + .013 * kR, SAG_EL[1], SAG_EL[2] - .013 * kP]; if (e && v.every((x, i) => Math.abs(x - e[i]) < 4e-4)) return; e = v;
    for (const [a, h, ix, ag] of P) { const r = a.array; for (let k = 0; k < ix.length; k++) { const s = ix[k] < 0 ? 3 : 0, i = 3 * (s ? -ix[k] - 1 : ix[k]), w = ag[k]; r[i] = h[i] + v[s] * w; r[i + 1] = h[i + 1] + v[s + 1] * w; r[i + 2] = h[i + 2] + v[s + 2] * w; } a.needsUpdate = true; } };
}
/* KANADIN ONU: gercek ucakta on kenar kapagi hucum acisiyla asagi iner (en cok 25 derece), yerde 2 derece yukaridadir. Modelde kanat tek parcaydi: govde boyasindaki mentese cizgisinden kesilir (ustten okundu: kokte x 1,40 z -0,43, ucta x 4,54 z 1,815).
   Mentese ust yuzdedir: kapak inince ustte aralik acilmaz, alt arka kenari kanadin icine girer. Kesilen uclar kapatilir: yandan bakinca kanadin ici bos gorunmez */
const ME = { x0: 1.40, y0: .142, z0: -.43, x1: 4.53, y1: -.036, z1: 1.808 };
export function onKenar(bas) {
  const dx = ME.x1 - ME.x0, ez = (ME.z1 - ME.z0) / dx, ey = (ME.y1 - ME.y0) / dx, bo = Math.hypot(1, ey, ez), ek = [];
  for (const g of bas) {
    if (g.ad || g.s || g.z.length || (g.d !== "ust" && g.d !== "alt")) continue; const A = g.geo.attributes, P = A.position.array, I = g.geo.index.array, N = P.length / 3, on = (i, sg) => P[i * 3 + 2] - ME.z0 - (P[i * 3] * sg - ME.x0) * ez;
    /* kanat derisi: bolgedeki ucgenler birlesiklik bilesenlerine ayrilir; kanat boyu 1,5 m'den uzun bilesen ya da tumu menteşenin onunde duran ince parca (on kenardaki anten) */
    const m = new Map(), kim = new Int32Array(N).fill(-1), ata = [], bul = (i) => { while (ata[i] !== i) i = ata[i] = ata[ata[i]]; return i; }, B = [];
    for (let t = 0; t < I.length; t += 3) { let iyi = 1; const sg = P[I[t] * 3] < 0 ? -1 : 1; for (let k = 0; k < 3; k++) { const i = I[t + k] * 3, x = P[i] * sg; if (x < 1.3 || x > 4.6 || Math.abs(P[i + 1]) > .22 || P[i + 2] < -1.4 || P[i + 2] > 3) { iyi = 0; break; } } if (!iyi) continue; B.push(t);
      const u = [0, 1, 2].map((k) => { const v = I[t + k]; if (kim[v] < 0) { const q = Math.round(P[v * 3] * 2e3) + "," + Math.round(P[v * 3 + 1] * 2e3) + "," + Math.round(P[v * 3 + 2] * 2e3); let j = m.get(q); if (j === undefined) { j = ata.length; ata.push(j); m.set(q, j); } kim[v] = j; } return bul(kim[v]); }); ata[u[1]] = u[0]; ata[bul(u[2])] = bul(u[0]); }
    const bil = new Map(); for (const t of B) { const k = bul(kim[I[t]]); let b = bil.get(k); if (!b) bil.set(k, b = [9, -9, 9, -9]); for (let j = 0; j < 3; j++) { const v = I[t + j], sg = P[v * 3] < 0 ? -1 : 1, x = P[v * 3] * sg; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], P[v * 3 + 1]); b[3] = Math.max(b[3], on(v, sg)); } }
    const sec = new Set(); for (const t of B) { const b = bil.get(bul(kim[I[t]])); if (b[1] - b[0] > 1.5 || (b[3] < .02 && b[0] > 1.5 && b[2] > -.1)) sec.add(t); } if (!sec.size) continue;
    /* kose: [x,y,z, nx,ny,nz,nw, u,v, r,g,b,a] */
    const al = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], ...A.normal.array.subarray(i * 4, i * 4 + 4), A.uv.array[i * 2], A.uv.array[i * 2 + 1], ...A.color.array.subarray(i * 4, i * 4 + 4)], bol = (L, f) => { const a = [], b = [], kes = []; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], d = f(p), e = f(q); (d < 0 ? a : b).push(p); if ((d < 0) !== (e < 0)) { const s = d / (d - e), r = p.map((x, k) => x + (q[k] - x) * s); a.push(r); b.push(r); kes.push(r); } } return [a, b, kes]; };
    const kur = (U) => { const n = U.length, G = new THREE.BufferGeometry(), p = new Float32Array(n * 3), o = new Int8Array(n * 4), w = new Float32Array(n * 2), c = new Uint8Array(n * 4); U.forEach((v, i) => { p.set(v.slice(0, 3), i * 3); const h = Math.hypot(v[3], v[4], v[5]) || 1; o.set([v[3] / h * 127, v[4] / h * 127, v[5] / h * 127, v[6]], i * 4); w.set(v.slice(7, 9), i * 2); c.set(v.slice(9), i * 4); }); G.setAttribute("position", new THREE.BufferAttribute(p, 3)); G.setAttribute("normal", new THREE.BufferAttribute(o, 4, true)); G.setAttribute("uv", new THREE.BufferAttribute(w, 2)); G.setAttribute("color", new THREE.BufferAttribute(c, 4, true)); const x = new Uint32Array(n); for (let i = 0; i < n; i++) x[i] = i; G.setIndex(new THREE.BufferAttribute(x, 1)); G.computeBoundingSphere(); return G; };
    const sabit = [], oy = { 1: [], "-1": [] }, yel = (L, h) => { for (let i = 1; i + 1 < L.length; i++) h.push(L[0], L[i], L[i + 1]); };
    /* kapak ucu: kesik kenar parcasi ile kesitin ortasi arasinda ucgen; yon -1 govdeye bakar, 1 uca bakar */
    const uc = (k, h, sg, yon, x0) => { if (k.length < 2) return; const [a, b] = k, o = a.map((x, i) => (x + b[i]) / 2); o[0] = x0 * sg; o[1] = ME.y0 + (x0 - ME.x0) * ey - (x0 < 2 ? .10 : .03); o[2] = ME.z0 + (x0 - ME.x0) * ez - (x0 < 2 ? .30 : .10); const ny = (b[2] - a[2]) * (o[1] - a[1]) - (b[1] - a[1]) * (o[2] - a[2]), n = [yon * sg * 127, 0, 0, 0], q = [a, b, o].map((v) => { v = v.slice(); v.splice(3, 4, ...n); return v; }); if ((-ny) * yon * sg < 0) q.reverse(); h.push(...q); };
    for (const t of sec) { let L = [al(I[t]), al(I[t + 1]), al(I[t + 2])]; const sg = L[0][0] < 0 ? -1 : 1; let [a, b] = bol(L, (v) => v[2] - ME.z0 - (v[0] * sg - ME.x0) * ez); if (b.length > 2) yel(b, sabit); if (a.length < 3) continue; let k; [a, b, k] = bol(a, (v) => ME.x0 - v[0] * sg); if (b.length > 2) yel(b, sabit); uc(k, oy[sg], sg, -1, ME.x0); uc(k, sabit, sg, 1, ME.x0); if (a.length < 3) continue; [a, b, k] = bol(a, (v) => v[0] * sg - ME.x1); if (b.length > 2) yel(b, sabit); uc(k, oy[sg], sg, 1, ME.x1); if (a.length > 2) yel(a, oy[sg]); }
    if (!oy[1].length || !oy[-1].length) continue; 
    /* degismeyen ucgenler eski kose tamponunda kalir; kesilen parcanin sabit yani ayri, kucuk bir parcadir */
    const J = new Uint32Array(I.length - sec.size * 3); let n = 0; for (let t = 0; t < I.length; t += 3) if (!sec.has(t)) { J[n++] = I[t]; J[n++] = I[t + 1]; J[n++] = I[t + 2]; } g.geo.setIndex(new THREE.BufferAttribute(J, 1)); if (sabit.length) ek.push(Object.assign({}, g, { geo: kur(sabit) }));
    for (const sg of [1, -1]) ek.push(Object.assign({}, g, { on: 1, geo: kur(oy[sg]), z: [{ t: "r", p: "lef", c: [ME.x0 * sg, ME.y0, ME.z0], a: [sg / bo, ey / bo, ez / bo], f: -sg, o: 0 }] }));
  }
  bas.push(...ek); return ek.length;
}
const ARA = new THREE.Matrix4().makeRotationZ(Math.PI / 12).multiply(new THREE.Matrix4().makeScale(.982, .982, 1));
export async function f16Kur({ az, boya = "boya", sade = false }) {
  const bas = await binOku(az || sade ? "f16_dis_k.bin" : "f16_dis.bin"), onP = onKenar(bas), k = az ? "_k" : "", grup = new THREE.Group(), hare = [], cam = [], isik = { k: [], y: [], b: [], f: [] }, fuze = [[], [], [], []], pilot = [], takim = [], kap = [];
  const mal = { "": new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .1, side: THREE.DoubleSide }), motor: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .75, side: THREE.DoubleSide }) };
  const [bo, eg, orm] = await Promise.all([doku(boya + k + ".jpg", 1, az ? 4 : 16), doku("egim" + k + ".png", 0, az ? 2 : 8), doku("orm" + k + ".jpg", 0)]);
  const govde = mal.f16 = new THREE.MeshPhysicalMaterial({ map: bo, normalMap: eg, normalScale: new THREE.Vector2(.22, .22), aoMap: orm, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, side: THREE.DoubleSide, vertexColors: true, clearcoat: az ? 0 : .06, clearcoatRoughness: .45 });
  const camD = camMal({ color: 0x5c5236, opacity: .13, envMapIntensity: 1.25, clearcoat: 0 }), kor = { value: 0 };
  await Promise.all([...new Set(bas.map((g) => g.d))].filter((d) => d && !mal[d]).map(async (d) => { const t = await doku(d + ".webp", 1), l = /nozzle-GE/.test(d); mal[d] = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: l ? .38 : .6, metalness: l ? .85 : .05, side: THREE.DoubleSide, transparent: /trans$/.test(d), alphaTest: /trans$/.test(d) ? .03 : 0, polygonOffset: /trans$/.test(d), polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }));
  for (const k in mal) if (!/trans$/.test(k)) kapan(mal[k]);
  for (const g of bas) {
    if (sade && (g.ad === "pilot" || g.ad === "takim" || g.ad === "kapak" || g.ad === "yuva" || g.ad === "fan")) continue; if (g.ad === "tup" && !az && !sade) continue; let m = g.ad === "motor" ? mal.motor : mal[g.d];
    if (g.ad === "cam" && g.d) continue;   /* bu govdede caminin dokulu ikinci kati cizilmez */
    if (g.ad === "pilot" && !g.d && !g.z.length) halkasiz(g); if (g.ad === "cam") { m = camD; } else if (g.s && g.d !== "f16trans") m = camMal({ vertexColors: true, color: 0xffffff, opacity: g.ad === "pilot" ? .75 : .35 });
    if (g.ad.startsWith("isik")) m = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: { k: 0xff2010, y: 0x10ff50, b: 0xffffff, f: 0xb8d060 }[g.ad[5]], emissiveIntensity: g.ad[5] === "f" ? .1 : g.ad[5] === "b" ? .5 : .07, roughness: .2 });
    if (!g.c && !g.s && (g.ad !== "cerceve" || sade) && m.side === THREE.DoubleSide) { /* cam cercevesi ve arka kemer iceriden de gorunur */ m = m.tekYuz || (m.tekYuz = kapan(Object.assign(m.clone(), { side: THREE.FrontSide }))); }
    const n = new THREE.Mesh(g.geo, m); n.castShadow = !g.s; n.receiveShadow = !g.s; n.matrixAutoUpdate = false; n.renderOrder = g.s ? 3 : 0; n.name = g.ad || g.d; grup.add(n); if (g.z.length) hare.push([n, g.z]);
    /* lule yapraklarinin arasi: gercekte yapraklar ust uste biner; ayni yaprak yarim adim donuk ve biraz iceride */
    if (g.ad === "lule" && g.z.length && !sade) { const e = new THREE.Mesh(g.geo, m); e.matrixAutoUpdate = false; e.castShadow = false; e.receiveShadow = true; e.ara = true; grup.add(e); hare.push([e, g.z]); }
    if (g.ad === "kapak" || g.ad === "yuva") kap.push(n); if (g.ad === "yuva") n.castShadow = false; if (g.ad === "cam") cam.push(n); if (g.ad === "pilot") { n.govdesi = !g.z.length; /* kask, yuz, maske zincirlidir: iceriden bakarken yalniz onlar gizlenir */ pilot.push(n); } if (g.ad === "takim") takim.push(n); if (g.ad.startsWith("fuze")) fuze[+g.ad[4]].push(n); if (g.ad.startsWith("isik")) isik[g.ad[5]].push(n);
  }
  /* motorun icinden gorunen kizil isima: turbin diski */
  const ic = new THREE.Mesh(new THREE.CircleGeometry(.44, 40), new THREE.ShaderMaterial({ uniforms: { kor }, vertexShader: "varying vec2 v; void main(){ v=position.xy/.44; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `varying vec2 v; uniform float kor; void main(){ float r=length(v), a=atan(v.y,v.x); float h=.5+.5*cos(r*34.), k=.55+.45*cos(a*24.); vec3 c=vec3(.018,.016,.015)*(.6+k*h); float s=smoothstep(1.,.2,r); c+=kor*vec3(1.,.22,.04)*(.18+.5*h*k)*s+max(0.,kor-1.)*vec3(1.6,1.0,.55)*(h*.8+.4)*s; if(r<.16) c*=.4; gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); ic.position.set(0, 0, 3.7); grup.add(ic);
  const dip = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .62), new THREE.MeshBasicMaterial({ color: 0x020202, side: THREE.DoubleSide })); dip.position.set(-.025, -.36, -1.3); grup.add(dip);   /* hava alignin dibi */
  /* pilotun yakasi: kafa gizliyken (kokpit) boyun acikligi karanlik delik gorunuyordu. Aciklik modelden olculdu: 13 x 14 cm, y 0,68 */
  if (!sade) { const y = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 8, 0, Math.PI * 2, 0, 1.45).scale(.072, .020, .077), new THREE.MeshStandardMaterial({ color: 0x2b3120, roughness: .95 })); y.position.set(0, .668, -4.007); y.name = "yaka"; y.receiveShadow = true; y.govdesi = true; pilot.push(y); grup.add(y); }
  const kolOyna = sade ? null : kollar(pilot.filter((n) => n.govdesi && n.material.map));
  const D = { kp: 1, t0: 1, t1: 1, t2: 1, lule: 1, luleG: 1 }; function guncelle(d) { Object.assign(D, d); if (d.kor !== undefined) kor.value = d.kor; for (const [n, z] of hare) { zincir(z, D, n.matrix); if (n.ara) n.matrix.premultiply(ARA); n.matrixWorldNeedsUpdate = true; } for (const n of takim) n.visible = D.t1 > .01; for (const n of kap) n.visible = D.kp > .02; }
  const kes = { kes: { value: new THREE.Vector2() }, gT: { value: new THREE.Matrix4() }, esne: { value: new THREE.Vector2() } }, KD = new Map(); grup.traverse((n) => { if (n.isMesh && n.material.isMeshStandardMaterial) kesli(n.material, kes); });
  /* kopan kanat parcasi: ayni parcalar, ters kesimle; merkezi kanadin ortasi */
  const kapak = new THREE.MeshStandardMaterial({ color: 0x15110f, roughness: .9, emissive: 0xff5a18, emissiveIntensity: .35, side: THREE.DoubleSide }), kapakG = new THREE.CircleGeometry(1, 14); kapakG.scale(1.12, .085, 1); kapakG.rotateY(Math.PI / 2);
  const govdeK = new THREE.Mesh(kapakG, kapak); govdeK.visible = false; grup.add(govdeK);
  function kanat(yon) {
    if (KD.has(yon)) return KD.get(yon); const G = new THREE.Group(), I = new THREE.Group(), U = { kes: { value: new THREE.Vector2(yon, 1) }, gT: { value: new THREE.Matrix4() }, esne: { value: new THREE.Vector2() } }, mm = new Map(), ku = new THREE.Box3(), cift = []; I.position.set(-3 * yon, -.1, -.6); G.add(I); G.updateMatrixWorld(true);
    for (const n of grup.children) { if (!n.isMesh || !n.material.isMeshStandardMaterial || n === govdeK || n.renderOrder === 3) continue; n.geometry.computeBoundingBox(); ku.copy(n.geometry.boundingBox).applyMatrix4(n.matrix); if ((yon > 0 ? ku.max.x : -ku.min.x) < 1.7 || ku.min.z > 2.95) continue;
      let m = mm.get(n.material); if (!m) { m = n.material.clone(); m.ilk = n.material.ilk; kesli(m, U); mm.set(n.material, m); } const k = new THREE.Mesh(n.geometry, m); k.matrixAutoUpdate = false; k.matrix.copy(n.matrix); I.add(k); cift.push([k, n]); }
    const c = new THREE.Mesh(kapakG, kapak); c.position.set(1.62 * yon, .13, .35); I.add(c);
    const o = { G, guncelle() { for (const [k, n] of cift) k.visible = n.visible; I.updateWorldMatrix(true, false); U.gT.value.copy(I.matrixWorld).invert(); } }; KD.set(yon, o); return o;
  }
  /* yon 0: saglam */
  function kir(yon) { kes.kes.value.set(yon, 0); govdeK.visible = !!yon; govdeK.position.set(1.62 * yon, .13, .35); }
  const kesGuncelle = () => { grup.updateWorldMatrix(true, false); kes.gT.value.copy(grup.matrixWorld).invert(); };
  /* KANAT ESNEMESI: tasima kuvveti kanat uclarini yukari buker; akim koptukca uclar titrer. Olcu: govdeden 3,6 m cikan, kokte 20 cm, ucta 4-5 cm kalin kanatta dayanim sinirina yakin gerilmeyle kiris hesabi 9 g'de 12-28 cm verir; 14 cm secildi (AYAR). Titreme 8 ve 11 Hz (AYAR). g: kanadin tasidigi agirlik kati, b: titreme 0-1, t: saat */
  const esne = (g, b, t) => kes.esne.value.set(.0155 * Math.max(-3, Math.min(9.5, g)) + .012 * b * Math.sin(t * 50.3), .010 * b * Math.sin(t * 69.1 + 1));
  guncelle({}); return { kolOyna, kir, kanat, kesGuncelle, esne, onP, grup, guncelle, cam, camD, fuze, pilot, takim, isik, govde, D, kor };
}
