 
import * as T from '../varlik/three.module.min.js?v=49434346209524';
import { doku } from './doku.js?v=49434346209524';
import { damga } from './surum.js?v=49434346209524';
import { DUR, AD, NO, KOL, qara, qx, qt, qe, burulma } from './iskelet.js?v=49434346209524';
import { yuzKur, yuzAdim, kosuCaba } from './yuz.js?v=49434346209524';
import { cesitle, bedenle } from './cesit.js?v=49434346209524';
const YOL = new URL('../varlik/', import.meta.url).href;
const GOVDE = new Map();
 
export function govdeYukle(ad) {
  if (!GOVDE.has(ad)) GOVDE.set(ad, fetch(damga(YOL + ad)).then((r) => { if (!r.ok) throw new Error(ad + ' ' + r.status); return r.arrayBuffer(); }).then((b) => {
    const dv = new DataView(b), n = dv.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), y = (a) => [8 + n + h.yer[a][0], h.yer[a][1]], g = new T.BufferGeometry(), F = (a) => { const [o, l] = y(a); return new Float32Array(b, o, l / 4); }, U = (a) => { const [o, l] = y(a); return new Uint8Array(b, o, l); };
    g.setAttribute('position', new T.BufferAttribute(F('poz'), 3)); { const [o, l] = y('nor'); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, o, l), 4, true)); } g.setAttribute('uv', new T.BufferAttribute(F('uv'), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(U('kemikNo'), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(U('agirlik'), 4, true)); { const [o, l] = y('ind'); g.setIndex(new T.BufferAttribute(new Uint16Array(b, o, l / 2), 1)); }
    h.grup.forEach(([, bas, say], i) => g.addGroup(bas, say, i)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2); return g;
  })); return GOVDE.get(ad);
}
 
const YUZ_EN = 1024;
export const yuzYukle = (ad) => fetch(damga(YOL + ad)).then((r) => { if (!r.ok) throw new Error(ad + ' ' + r.status); return r.arrayBuffer(); }).then((b) => { const n = new DataView(b).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), D = new Int8Array(b, 8 + n), say = h.say * 5, by = Math.ceil(say / YUZ_EN), P = new Uint8Array(YUZ_EN * by * 4).fill(128); for (let i = 0; i < say; i++) for (let k = 0; k < 3; k++) P[i * 4 + k] = D[i * 3 + k] + 128; const t = new T.DataTexture(P, YUZ_EN, by, T.RGBAFormat, T.UnsignedByteType); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return { ...h, t }; }).catch((e) => { console.warn('yüz yüklenemedi', e); return null; });
const yuzU = (n) => ({ yuzT: { value: null }, yuzB: { value: new T.Vector2(0, 0) }, yuzW: { value: Array.from({ length: n }, () => new T.Vector4()) }, yuzK: { value: new Array(n).fill(0) } });
const yuzGlsl = (s, U, n) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float yuzNo; uniform sampler2D yuzT; uniform vec2 yuzB; uniform vec4 yuzW[${n}]; uniform float yuzK[${n}];\nvec3 yuzD(int e) { int j = int(yuzNo + .5) - 1 + e * int(yuzB.x); return (texelFetch(yuzT, ivec2(j % ${YUZ_EN}, j / ${YUZ_EN}), 0).xyz * 255. - 128.) / 127.; }`).replace('#include <skinning_vertex>', `if (yuzNo > .5) { ${n > 1 ? 'int yk = int(kisi + .5);' : 'const int yk = 0;'} vec4 yw = yuzW[yk]; transformed += yuzB.y * (yuzD(0) * yw.x + yuzD(1) * yw.y + yuzD(2) * yw.z + yuzD(3) * yw.w + yuzD(4) * yuzK[yk]); /* kapanan kapağın kenarı dokudaki koyu kirpik sırasını okuyup leke bırakıyordu: kapandıkça üst kapağın tenini okur */ float kpk = yuzK[yk] * smoothstep(.0015, .006, yuzB.y * length(yuzD(4))) * .013;
#ifdef USE_MAP
vMapUv.y += kpk;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv.y += kpk;
#endif
}\n#include <skinning_vertex>`); };
 
function yuzTak(m, g, N, n, malzeme, ad, ilk, tek = false) {
  const U = malzeme[1].userData.yuz; if (!U) return; m.yuzler = Array.from({ length: n }, (_, i) => yuzKur(ilk + i)); const yer = new Array(n).fill(null), hiz = new Float32Array(n), giy = m.giy; g.setAttribute('yuzNo', new T.BufferAttribute(new Uint16Array(N * n), 1));
  yuzYukle(ad).then((h) => { if (!h || h.n !== N) return; const a = g.attributes.yuzNo; for (let i = 0; i < n; i++) for (let j = 0; j < h.say; j++) a.array[i * N + h.bas + j] = j + 1; a.needsUpdate = true; U.yuzT.value = h.t; U.yuzB.value.set(h.say, h.olcek); });
  const gor = (i, c) => { const p = c.P[0], o = yer[i]; if (o) { o[2] = p[0]; o[3] = p[2]; } else yer[i] = [p[0], p[2], p[0], p[2]]; }; m.giy = tek ? (c) => { gor(0, c); giy(c); } : (i, c) => { gor(i, c); giy(i, c); };
   
  m.yuz = (dt, hal) => { if (!(dt > 0)) return; for (let i = 0; i < n; i++) { const o = yer[i]; if (o) { const v = Math.hypot(o[2] - o[0], o[3] - o[1]) / dt; if (v < 13) hiz[i] += (v - hiz[i]) * (1 - Math.exp(-dt * 7)); o[0] = o[2]; o[1] = o[3]; } const h = hal(i), w = yuzAdim(m.yuzler[i], dt, h.hal, Math.max(h.caba || 0, kosuCaba(hiz[i])), h.sabit); U.yuzW.value[i].set(w[0], w[1], w[2], w[3]); U.yuzK.value[i] = w[4]; } };
}
 
const ISIK_GLSL = `{ float si_ = 1.05 - .27 * smoothstep(6., 36., abs(vSaha.x)) - .17 * smoothstep(14., 48., abs(vSaha.y - 20.)), kn_ = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); kn_ = kn_ * kn_ * kn_ * smoothstep(-.35, .75, dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)) + .25 * abs(normal.x)); outgoingLight = (outgoingLight + kn_ * (diffuseColor.rgb * .60 + .05) * vec3(.88, .96, 1.10)) * si_; }
#include <opaque_fragment>`;
function isikla(G) { for (const m of G) { if (m.userData.isik) continue; m.userData.isik = true; const once = m.onBeforeCompile, ad = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : once.toString(); m.customProgramCacheKey = () => 'isik|' + ad; m.onBeforeCompile = (s, r) => { once.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSaha;').replace('#include <project_vertex>', '#include <project_vertex>\nvSaha = (modelMatrix * vec4(transformed, 1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSaha;').replace('#include <opaque_fragment>', ISIK_GLSL); }; } return G; }
export function giysi({ govde, govdeN, kafa, kafaN, sac, alt }) {
  const G = [
    new T.MeshStandardMaterial({ map: doku(govde), normalMap: doku(govdeN, false), normalScale: new T.Vector2(0.9, 0.9), roughness: 0.72, metalness: 0, envMapIntensity: 0.75 }),
    new T.MeshStandardMaterial({ map: doku(kafa), normalMap: doku(kafaN, false), normalScale: new T.Vector2(0.8, 0.8), roughness: 0.58, metalness: 0, envMapIntensity: 0.6 }),
    new T.MeshStandardMaterial({ map: doku(sac), alphaTest: 0.38, alphaToCoverage: true, side: T.DoubleSide, roughness: 0.94, metalness: 0, envMapIntensity: 0.2 })
  ], U = G[1].userData.yuz = yuzU(1); G[1].customProgramCacheKey = () => 'yuz-tek'; G[1].onBeforeCompile = (s) => { yuzGlsl(s, U, 1); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat kafaSac = smoothstep(.20, .07, dot(sampledDiffuseColor.rgb, vec3(.2126, .7152, .0722)));' + AGIZ_GLSL).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, .42, .7), .94, max(agiz, kafaSac));').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= 1. - .85 * max(agiz, kafaSac * .9); material.specularF90 *= mix(1., .12, max(agiz, kafaSac));'); }; G[2].customProgramCacheKey = () => 'sac-tek'; G[2].onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= .18; material.specularF90 *= .25;'); }; if (alt) G.push(formaGiysi(alt)[0]); return isikla(G);
}


export const DESENLER = ['duz', 'cubuk', 'ince', 'yarim', 'kusak', 'bant', 'halka', 'ceyrek', 'v', 'orta', 'omuz', 'ikiz', 'yatay', 'dama', 'gecis', 'kenar'];
const DESEN_GLSL = `
float ck(float d) { return clamp(.5 - d / max(fwidth(d), .35), 0., 1.); }
float tri_(float v, float p) { return abs(v / p - floor(v / p + .5)) * p; }
float desenOrt(vec2 q, int d, float n) {
  float x = q.x - 270., y = q.y;
  if (d == 1) { float p = 330. / n; return ck(tri_(x, p) - p / 4.); } if (d == 2) return ck(tri_(x + 15., 30.) - 2.2); if (d == 3) return ck(x);
  if (d == 4) return ck(abs(((x + 175.) * 590. - (y - 20.) * 330.) / 676.) - 46.); if (d == 5) return ck(abs(y - 236.) - 42.); if (d == 6) { float p = 600. / (n + .5); return ck(tri_(y - 236., p) - p / 4.); }
  if (d == 7) { float a = ck(x), b = ck(y - 300.); return a * (1. - b) + (1. - a) * b; } if (d == 8) return ck(abs(y - (268. - abs(x) * .8)) - 22.); if (d == 9) return ck(abs(x) - 38.); if (d == 10) return ck(y - 136. + abs(x) * .1);
  if (d == 11) return ck(abs(abs(x) - 42.) - 13.); if (d == 12) return ck(tri_(y, 24.) - 2.6); if (d == 13) { float a = ck(tri_(x, 120.) - 30.), b = ck(tri_(y - 236., 120.) - 30.); return a * b + (1. - a) * (1. - b); } if (d == 14) return smoothstep(140., 580., y); if (d == 15) return ck(abs(abs(x) - 134.) - 12.); return 0.;
}
`;
const renk = (h) => new T.Color(h), BOS_ARMA = new T.DataTexture(new Uint8Array(4), 1, 1); BOS_ARMA.needsUpdate = true;
 
function sirtYazisi(ad, no) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.anisotropy = 8;
  t.userData.yaz = (a, n) => { ad = a; no = n; t.userData.ciz(); }; t.userData.ciz = () => { g.clearRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const A = String(ad || '').toLocaleUpperCase('tr'); let p = 92; g.font = `800 ${p}px "Big Shoulders", "Arial Narrow", sans-serif`; const en = g.measureText(A).width; if (en > 440) { p *= 440 / en; g.font = `800 ${p}px "Big Shoulders", "Arial Narrow", sans-serif`; } g.fillText(A, 256, 78); g.font = '800 440px "Big Shoulders", "Arial Narrow", sans-serif'; g.fillText(String(no ?? ''), 256, 466); t.needsUpdate = true; };
  t.userData.ciz(); if (document.fonts) document.fonts.load('800 92px "Big Shoulders"', 'ÇĞİÖŞÜ' + ad + no).then(() => t.userData.ciz()); return t;
}
 
 
const goz = (n) => (n > 6 ? [4, 3] : [3, 2]);
function takimYazisi(L) {
  const [SU, SA] = goz(L.length), c = document.createElement('canvas'); c.width = SU * 256; c.height = SA * 256; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.anisotropy = 8;
  t.userData.yaz = (Y) => { L = Y; t.userData.ciz(); }; t.userData.ciz = () => { g.clearRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; const yz = (m, x, y, k) => { g.strokeStyle = '#000'; g.lineWidth = k; g.strokeText(m, x, y); g.fillStyle = '#fff'; g.fillText(m, x, y); }; L.forEach((k, i) => { if (!k) return; const x = (i % SU) * 256 + 128, y = Math.floor(i / SU) * 256, A = String(k.sirt || k.ad || '').toLocaleUpperCase(k.dil || 'en'); let p = 46; g.font = `800 ${p}px "Big Shoulders", "Arial Narrow", sans-serif`; const en = g.measureText(A).width; if (en > 210) { p *= 210 / en; g.font = `800 ${p}px "Big Shoulders", "Arial Narrow", sans-serif`; } yz(A, x, y + 42, 12); g.font = '800 206px "Big Shoulders", "Arial Narrow", sans-serif'; yz(String(k.no ?? ''), x, y + 228, 18); }); t.needsUpdate = true; };
  t.userData.ciz(); if (document.fonts) document.fonts.load('800 92px "Big Shoulders"', 'ÇĞİÖŞÜ0123456789').then(() => t.userData.ciz()); return t;
}
 
const haritaDoku = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const TEN = { acik: [1, 1, 1], sari: [1.03, .97, .90], bugday: [.86, .76, .68], esmer: [.62, .48, .39], koyu: [.25, .17, .13] }, SAC = { kahve: [1, 1, 1], siyah: [.34, .30, .28], kumral: [1.55, 1.46, 1.28], sari: [2.7, 2.15, 1.35] };
export function formaGiysi(f, kisiler = null) {
  const bas = f.bas || '08', kafa = bas === '10' ? '10o' : bas, G = [
    new T.MeshStandardMaterial({ map: doku('oyuncu-govde.webp'), normalMap: doku('oyuncu-govde-n.webp', false), normalScale: new T.Vector2(1, 1), roughness: 0.66, metalness: 0, envMapIntensity: 0.7 }),
    new T.MeshStandardMaterial({ map: doku(`kafa${kafa}.webp`), normalMap: doku(`kafa${bas}-n.webp`, false), normalScale: new T.Vector2(0.8, 0.8), roughness: 0.55, metalness: 0, envMapIntensity: 0.6 }),
    new T.MeshStandardMaterial({ map: doku(`sac${bas === '02' || bas === '10' ? bas : '08'}.webp`  ), alphaTest: 0.38, alphaToCoverage: true, side: T.DoubleSide, roughness: 0.94, metalness: 0, envMapIntensity: 0.2 })
  ], U = { maske: { value: doku('oyuncu-maske.webp', false) }, arma: { value: f.arma ? doku(/^(data|blob|https?):/.test(f.arma) ? f.arma : '../' + f.arma) : BOS_ARMA }, yazi: { value: kisiler ? takimYazisi(kisiler) : sirtYazisi(f.ad, f.no) }, kG: { value: renk(f.govde) }, kD: { value: renk(f.dr || f.govde) }, kK: { value: renk(f.kol || f.govde) }, kY: { value: renk(f.yaka || f.govde) }, kM: { value: renk(f.manset || f.kol || f.govde) }, kYan: { value: renk(f.yan || f.govde) }, kS: { value: renk(f.sort || f.govde) }, kC: { value: renk(f.corap || f.govde) }, kCB: { value: renk(f.corapB || f.corap || f.govde) }, kKr: { value: renk(f.krampon || '#e9edf0') }, kNo: { value: renk(f.yazi || '#ffffff') }, kKon: { value: renk(f.kontur || f.yazi || '#ffffff') }, kVar: { value: new T.Vector2(f.kol ? 1 : 0, f.yan ? 1 : 0) }, desenNo: { value: Math.max(0, DESENLER.indexOf(f.desen)) }, desenN: { value: (f.n || 5) * .64 }, harita: { value: f.harita ? haritaDoku(f.harita) : BOS_ARMA }, harVar: { value: f.harita ? 1 : 0 }, ten: { value: new T.Color(...(f.ten || [1, 1, 1])) } };
  if (kisiler) { const d = (al) => ({ value: kisiler.map((k) => new T.Vector3(...al(k || {}))) }); U.tenK = d((k) => TEN[k.ten] || TEN.acik); U.sacK = d((k) => SAC[k.sac] || SAC.kahve);   U.gozK = d((k) => (bas === '02' || bas === '10' || bas === '12' || bas === '05'   || !k.ten || k.ten === 'acik' ? [1, 1, 1] : k.ten === 'koyu' || k.ten === 'esmer' ? [.24, .12, .06] : [.60, .33, .17])); U.kramponK = d((k) => { const c = renk(k.krampon || f.krampon || '#e9edf0'); return [c.r, c.g, c.b]; }); G[1].userData.yuz = yuzU(kisiler.length); takimEk(G, U, kisiler.length); }
  G[0].userData.U = U; G[0].customProgramCacheKey = () => (kisiler ? 'forma-takim' + kisiler.length : 'forma'); G[0].onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer0; varying vec3 vNor0; varying float vIc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer0 = position; vNor0 = normal; vIc = step(length(normal), .72); /* iç yüz köşeden okunur: yumuşatılan yön iri üçgende kısalıp dış yüzü de iç sanıyordu */');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer0; varying vec3 vNor0; varying float vIc; uniform sampler2D maske, yazi, arma, harita; uniform float harVar; uniform vec3 kG, kD, kK, kY, kM, kYan, kS, kC, kCB, kKr, kNo, kKon, ten; uniform vec2 kVar; uniform int desenNo; uniform float desenN;\n' + DESEN_GLSL).replace('#include <map_fragment>', `
      vec4 dk = texture2D(map, vMapUv); vec3 ms = texture2D(maske, vMapUv).rgb, tm = 1. - ms; float kolda = step(vMapUv.y, .5645) * step(.1915, abs(vMapUv.x - .5));
      vec2 fq = vec2(270. + vYer0.x * 830., 80. + (1.47 - vYer0.y) * 830.); float icyuz = step(.98, vIc);
      if (kolda < .5) fq.x = 270. + 830. * mix(.178 * atan(vYer0.x / .178, max(abs(vYer0.z + .008), .012) / .125), vYer0.x, smoothstep(1.16, 1.34, vYer0.y)); /* göğüsten yukarıda düz izdüşüm: çubuk omuza kırılmadan çıkar */ /* çevre boyunca: yan tarafta şerit yayılmaz */
      else if (desenNo == 1 || desenNo == 2 || desenNo == 6 || desenNo == 12) { vec3 kl = vec3(abs(vYer0.x) - .21, vYer0.y - 1.428, vYer0.z + .025); const vec3 ku = vec3(.7212, -.6929, .021); float kb = dot(kl, ku); vec3 kd = kl - ku * kb; float ka = atan(kd.z, dot(kd, vec3(.6929, .7212, 0.))) / 6.28319, ks = desenNo == 1 ? 330. / desenN : 30.; fq = desenNo < 3 ? vec2(270. + (desenNo == 2 ? 15. : 0.) + ka * ks * floor(345. / ks + .5), fq.y) : vec2(fq.x, 236. + kb * 830.); }
      float ds = desenOrt(fq, desenNo, desenN); vec3 kf = mix(kG, kD, ds);
      if (harVar > .5) { if (kolda < .5) { vec2 hq = vec2((fq.x - 120.) / 300., (fq.y - 14.) / 596.); if (vNor0.z < 0. && abs(hq.x - .5) < .27) hq.y = max(hq.y, .3); kf = texture2D(harita, clamp(vec2(hq.x, 1. - hq.y), .004, .996)).rgb; } else kf = kG; } /* kulübün gerçek forma çizimi */
      kf = mix(kf, kYan, kVar.y * (1. - kolda) * smoothstep(.78, .86, abs(vNor0.x))); kf = mix(kf, kK, kVar.x * kolda);
      { vec2 yq = vec2(.5 - vYer0.x / .36, (vYer0.y - 1.045) / .36); vec2 ya = vec2(1., 0.); if (vNor0.z < -.05 && kolda < .5 && icyuz < .5 && all(greaterThan(yq, vec2(0.))) && all(lessThan(yq, vec2(1.)))) ya = texture2D(yazi, yq).ra;
        /* numara zemini: numaranın rengi desenin bir rengine yakınsa (siyah-beyaz çubuk) sırtta öbür renkten düz alan açılır; gerçek formalarda da öyledir */
        { const vec3 lm = vec3(.2126, .7152, .0722); float n_ = dot(kNo, lm), gf = abs(dot(kG, lm) - n_), df = abs(dot(kD, lm) - n_); if (desenNo > 0 && min(gf, df) < .22 && vNor0.z < -.05 && kolda < .5 && icyuz < .5) { vec2 pq = abs(yq - vec2(.5, .47)) - vec2(.36, .49); kf = mix(kf, gf > df ? kG : kD, smoothstep(.012, -.012, max(pq.x, pq.y))); } }
        vec2 gq = vec2(.5 + (vYer0.x - .0) / .36, (vYer0.y - 1.225) / .36) ; kf = mix(kf, mix(kKon, kNo, ya.x), ya.y * .96); }
      { /* göğüste kulüp arması: kalbin üstünde, 7 cm */ vec2 aq = (vYer0.xy - vec2(.082, 1.338)) / .070 + .5; vec4 ar = texture2D(arma, clamp(aq, 0., 1.)); kf = mix(kf, ar.rgb, ar.a * step(.2, vNor0.z) * step(kolda, .5) * step(icyuz, .5) * step(abs(aq.x - .5), .5) * step(abs(aq.y - .5), .5)); }
      float mF = ms.r * tm.g * tm.b, mS = ms.g * tm.r * tm.b, mC = ms.b * tm.r * tm.g, mY = ms.r * ms.g * tm.b, mB = ms.r * ms.b * tm.g, mK = ms.g * ms.b * tm.r, mT = mF + mS + mC + mY + mB + mK;
      vec3 kr = (kf * mF + kS * mS + kC * mC + mix(kY, kM, kolda) * mY + kCB * mB + kKr * mK) / max(mT, 1e-3);
      if (mK > .3) { /* krampon: koyu taban, bağcık bölgesi, bilek ağzı */ float kx = abs(vYer0.x) - (.117 + .254 * (vYer0.z + .0145)), tb = 1. - smoothstep(.013, .017, vYer0.y), bg = smoothstep(.55, .8, vNor0.y / max(length(vNor0), .01)) * smoothstep(.021, .017, abs(kx)) * smoothstep(.035, .045, vYer0.z) * smoothstep(.125, .115, vYer0.z), ip = step(.5, fract(vYer0.z * 95.)); kr = mix(kr, mix(vec3(.020), vec3(.62), ip * .8), bg * .85); kr = mix(kr, kr * .35, smoothstep(.074, .080, vYer0.y)); kr = mix(kr, vec3(.018), tb); }
      vec2 og = vYer0.xy * 1500.; float of_ = 1. - smoothstep(.5, 2.4, length(fwidth(og))); float orgu = 1. + of_ * .07 * sin(og.x) * sin(og.y);
      diffuseColor.rgb *= mix(dk.rgb * ten, dk.rgb * 2. * kr * orgu, clamp(mT, 0., 1.)) * (1. - .62 * icyuz);`)
       .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .94, clamp(mT - mK, 0., 1.));').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= 1. - .6 * clamp(mT - mK, 0., 1.);') .replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (1. + .8 * clamp(mT - mK, 0., 1.));'));
    if (kisiler) { kisiGir(s, `uniform vec3 tenK[${kisiler.length}], kramponK[${kisiler.length}];`); s.fragmentShader = s.fragmentShader.replace('dk.rgb * ten', 'dk.rgb * tenK[int(vKisi + .5)]').replace('kKr * mK', 'kramponK[int(vKisi + .5)] * mK').replace('texture2D(yazi, yq).ra', 'texture2D(yazi, (vec2(mod(floor(vKisi + .5), SU.), SA. - 1. - floor((vKisi + .5) / SU.)) + yq) / vec2(SU., SA.)).ra'.replaceAll('SU', goz(kisiler.length)[0]).replaceAll('SA', goz(kisiler.length)[1])); }
  }; return isikla(G);
}
 
function kisiGir(s, ek) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kisi; varying float vKisi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKisi = kisi;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKisi; ' + ek); }
 
const AGIZ_GLSL = '\nfloat agiz = step(vMapUv.x, .2) * step(vMapUv.y, .405); { vec3 ai_ = texture2D(map, vMapUv).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, ai_ * (.62 + .34 * smoothstep(.10, .30, ai_.g)), agiz); }';
function takimEk(G, U, n) {
  for (const [i, ad] of [[1, 'tenK'], [2, 'sacK']]) { G[i].customProgramCacheKey = () => 'takim-' + ad + n; G[i].onBeforeCompile = (s) => { s.uniforms[ad] = U[ad]; kisiGir(s, `uniform vec3 ${ad}[${n}];`); if (i === 1) yuzGlsl(s, G[1].userData.yuz, n); let ek = `#include <map_fragment>\ndiffuseColor.rgb *= ${ad}[int(vKisi + .5)];`; if (i === 1) {   ek += '\nfloat kafaSac = smoothstep(.20, .07, dot(sampledDiffuseColor.rgb, vec3(.2126, .7152, .0722))); diffuseColor.rgb = mix(diffuseColor.rgb, sampledDiffuseColor.rgb * sacK[int(vKisi + .5)], kafaSac);'; s.uniforms.sacK = U.sacK; s.uniforms.gozK = U.gozK; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sakal; varying float vSakal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSakal = sakal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vSakal; uniform vec3 sacK[${n}], gozK[${n}];`); ek += '\n{ float kil = fract(sin(dot(floor(vMapUv * 900.), vec2(12.98, 78.23))) * 43758.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030, .021, .015) * sacK[int(vKisi + .5)], clamp(vSakal * (.62 + .5 * kil), 0., .92)); } /* göz yuvarı ten boyası almaz: akı ak kalır */ float gzU = length(vMapUv - vec2(.2625, .0682)), gozA = 1. - smoothstep(.052, .068, gzU); diffuseColor.rgb = mix(diffuseColor.rgb, sampledDiffuseColor.rgb * mix(vec3(.88), gozK[int(vKisi + .5)], 1. - smoothstep(.0165, .0195, gzU)), gozA);' + AGIZ_GLSL; s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .94, max(agiz, kafaSac * (1. - gozA))); { /* ter: alın, burun ve elmacık projektörde parlar */ float ter = (1. - max(agiz, kafaSac)) * (1. - clamp(vSakal, 0., 1.)); ter *= .55 + .9 * fract(sin(dot(floor(vMapUv * 420.), vec2(39.35, 11.13))) * 24634.6); /* gözenek: parlama düz bir leke olmasın */ roughnessFactor = mix(roughnessFactor, .47, .30 * clamp(ter, 0., 1.)); roughnessFactor = mix(roughnessFactor, .16, gozA); }').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n{ float ks_ = kafaSac * (1. - gozA), mat_ = 1. - .85 * max(agiz, ks_ * .8); material.specularColor *= mat_; material.specularF90 *= mix(1., .12, max(agiz, ks_)); }'); } else s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= .18; material.specularF90 *= .25; /* koyu saç projektörde gri levha gibi parlamasın */'); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', ek); }; }
}
 
const KAL_RENK = ['#fd621d', '#b9d017'], kalAlt = (r) => ({ govde: r, sort: r, corap: r, corapB: '#15191d', krampon: '#2a2f35', ten: TEN.sari });
export const KALECI_GIYSI = { govde: 'kaleci-govde.webp', govdeN: 'kaleci-govde-n.webp', kafa: 'kafa10.webp', kafaN: 'kafa10-n.webp', sac: 'sac10.webp', alt: kalAlt(KAL_RENK[0]) };
export function kaleciRenk(m, i, resim) { m.material[0].map = resim; const U = m.material[3] && m.material[3].userData.U; if (U) for (const a of ['kG', 'kS', 'kC']) U[a].value.copy(renk(KAL_RENK[i])); }
const v = new T.Vector3(), q = new T.Quaternion(), bir = new T.Vector3(1, 1, 1);
 
const YARDIM = [['solDiz', NO.solUyluk, NO.solBaldir], ['sagDiz', NO.sagUyluk, NO.sagBaldir], ['solDirsek', NO.solKol, NO.solOnKol], ['sagDirsek', NO.sagKol, NO.sagOnKol]];
const KEMIK = [...AD, ...YARDIM.map((y) => y[0]), 'solKolS', 'sagKolS', 'solKolY', 'sagKolY'], KN = KEMIK.length, TERS = [...DUR, ...YARDIM.map((y) => DUR[y[2]]), ...['solKol', 'sagKol', 'solKol', 'sagKol'].map((a) => DUR[NO[a]])];
const iskeletKur = (n) => { const kemik = [], ters = []; for (let i = 0; i < n * KN; i++) { const k = new T.Bone(), p = TERS[i % KN]; k.name = KEMIK[i % KN]; k.matrixAutoUpdate = false; k.matrixWorldAutoUpdate = false; kemik.push(k); ters.push(new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2])); } return new T.Skeleton(kemik, ters); };
 
function giydir(kemik, o, c) {
  if (c.boy) bir.setScalar(c.boy); else bir.setScalar(1);
  for (let i = 0; i < 22; i++) { const a = c.P[i], b = c.G[i]; kemik[o + i].matrixWorld.compose(v.set(a[0], a[1], a[2]), q.set(b[0], b[1], b[2], b[3]), bir); } YARDIM.forEach(([, u, e], j) => { const a = c.P[e], b = qara(c.G[u], c.G[e], .5); kemik[o + 22 + j].matrixWorld.compose(v.set(a[0], a[1], a[2]), q.set(b[0], b[1], b[2], b[3]), bir); });
   
  ['sol', 'sag'].forEach((y, j) => { const u = NO[y + 'Kurek'], k = NO[y + 'Kol'], r = qx(qt(c.G[u]), c.G[k]), t = burulma(r, KOL[y].u), a = c.P[k]; for (const [i, f] of [[26 + j, 1], [28 + j, .5]]) { const b = qx(c.G[u], qx(r, qe(KOL[y].u, -t * f))); kemik[o + i].matrixWorld.compose(v.set(a[0], a[1], a[2]), q.set(b[0], b[1], b[2], b[3]), bir); } });
}
export async function insanKur(govde, malzeme) {
  const g = await govdeYukle(govde), m = new T.SkinnedMesh(g, malzeme), sk = iskeletKur(1); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.giy = (c) => giydir(sk.bones, 0, c); yuzTak(m, g, g.attributes.position.count, 1, malzeme, 'yuz-kaleci.bin', 40, true); return m;
}
 
const ye = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const sakalPay = (x, y, z) => { x = Math.abs(x); const yanak = ye(1.655, 1.612, y) * ye(-.02, .03, z), favori = ye(.052, .066, x) * ye(1.715, 1.66, y) * ye(-.01, .02, z) * ye(.09, .06, z), dudak = ye(.030, .020, x) * ye(1.588, 1.594, y) * ye(1.616, 1.609, y) * ye(.10, .115, z), burun = ye(.026, .016, x) * ye(1.622, 1.632, y); return Math.max(yanak, favori) * (1 - dudak * .85) * (1 - burun) * ye(1.525, 1.55, y); };
function yuzle(P, o, bas, son, k, sac) {
  const f = k.kafa || {}, hc = Math.min(.98, k.sacKes ?? k.sacOlc ?? .98);   for (let v = bas; v < son; v++) { const i = v * 3; let x = P[i], y = P[i + 1], z = P[i + 2]; const w = ye(1.53, 1.57, y); if (sac && !hc) { P[i] = P[i + 2] = 0; P[i + 1] = 1.7; continue; }
    if (sac) { y = 1.755 + (y - 1.755) * hc; x *= 1 + (hc - 1) * .25; z = .02 + (z - .02) * (1 + (hc - 1) * .15); } const cene = ye(1.545, 1.575, y) * ye(1.645, 1.60, y), on = ye(.03, .09, z), burun = ye(.024, .010, Math.abs(x)) * ye(1.63, 1.65, y) * ye(1.685, 1.665, y) * ye(.118, .135, z);
    x *= 1 + (f.en || 0) * w + (f.cene || 0) * cene; y -= (f.uz || 0) * ye(1.612, 1.57, y) * on * w; z += (f.burun || 0) * burun; x *= 1 + (f.burunEn || 0) * ye(.028, .012, Math.abs(x)) * ye(1.628, 1.64, y) * ye(1.675, 1.66, y) * on; y += (f.alin || 0) * ye(1.70, 1.80, y); if (!sac && (f.kas || f.kasEg)) {   const ax = Math.abs(x); y += ((f.kas || 0) + (f.kasEg || 0) * (ax - .034) / .022) * ye(1.690, 1.703, y) * ye(1.738, 1.716, y) * ye(.068, .056, ax) * on; } if (f.dudak && !sac) {   const d = f.dudak * ye(.034, .020, Math.abs(x)) * ye(1.580, 1.590, y) * ye(1.626, 1.614, y) * ye(.095, .112, z); y = 1.602 + (y - 1.602) * (1 + .38 * d); z += .0035 * d; } P[i] = x; P[i + 1] = y; P[i + 2] = z; }
}
 
 
export function kadroHazir(forma, kisiler) { const C = cesitle(kisiler), G = new Map(); C.forEach((k, i) => { if (!G.has(k.bas)) G.set(k.bas, []); G.get(k.bas).push(i); }); return [...G].map(([bas, ix]) => { const L = ix.map((i) => C[i]); return { bas, ix, L, malzeme: formaGiysi({ ...forma, bas }, L) }; }); }
 
function boyla(c, u) { if (u === 1 || (c.boy || 1) !== 1) return c; const a = c.P[0], x = a[0], z = a[2]; return { G: c.G, boy: u, P: c.P.map((p) => [x + (p[0] - x) * u, p[1] * u, z + (p[2] - z) * u]) }; }
export async function kadroKur(D) {
  const M = await Promise.all(D.map((q) => takimKur(q.bas === '08' ? 'oyuncu-hafif.bin' : `oyuncu-${q.bas}.bin`, q.malzeme, q.L, q.bas === '08' ? 'yuz-oyuncu.bin' : `yuz-oyuncu-${q.bas}.bin`))), g = new T.Group(), yer = []; D.forEach((q, a) => q.ix.forEach((i, j) => { yer[i] = [M[a], j]; })); g.add(...M); g.yuzler = yer.map(([m, j]) => m.yuzler[j]);
  const uz = []; D.forEach((q) => q.ix.forEach((i, j) => { uz[i] = q.L[j].uzun || 1; })); g.giy = (i, c) => { c = boyla(c, uz[i]); yer[i][0].giy(yer[i][1], c); }; { const giy = g.giy; g.son = []; g.giy = (i, c) => { g.son[i] = c; giy(i, c); }; }   g.gizle = (i) => { if (i == null) { g.son.length = 0; M.forEach((m) => m.gizle()); } else { g.son[i] = null; yer[i][0].gizle(yer[i][1]); } }; g.yuz = (dt, hal) => M.forEach((m, a) => m.yuz(dt, (j) => hal(D[a].ix[j]))); g.hepsi = (f) => M.reduce((s, m) => () => m.hepsi(s), f)(); return g;
}
 
export async function uzakKur(forma, L) { const m = await takimKur('oyuncu-uzak.bin', formaGiysi(forma, L), L, null); m.castShadow = false; const uz = cesitle(L).map((k) => k.uzun || 1), giy = m.giy; m.giy = (i, c) => giy(i, boyla(c, uz[i])); return m; }
export async function takimKur(govde, malzeme, kisiler, yuzAd = 'yuz-oyuncu.bin') {
  const n = kisiler.length; kisiler = cesitle(kisiler);
  const g0 = await govdeYukle(govde), N = g0.attributes.position.count, g = new T.BufferGeometry(), cok = (a, D) => { const s = a.array, o = new D(s.length * n); for (let i = 0; i < n; i++) o.set(s, i * s.length); return new T.BufferAttribute(o, a.itemSize, a.normalized); };
  const pa = cok(g0.attributes.position, Float32Array), sk_ = new Uint8Array(N * n); { const I = g0.index.array, sinir = (q) => { let a = N, b = 0; for (let i = q.start; i < q.start + q.count; i++) { a = Math.min(a, I[i]); b = Math.max(b, I[i] + 1); } return [a, b]; }, [ka, kb] = sinir(g0.groups[1]), [sa, sb] = sinir(g0.groups[2]), P0 = g0.attributes.position.array; for (let i = 0; i < n; i++) { const k = kisiler[i] || {}; if (k.sakal) for (let v = ka; v < kb; v++) sk_[i * N + v] = 255 * k.sakal * sakalPay(P0[v * 3], P0[v * 3 + 1], P0[v * 3 + 2]); bedenle(pa.array, i * N, i * N + ka, k.beden); yuzle(pa.array, 0, i * N + ka, i * N + kb, k, false); yuzle(pa.array, 0, i * N + sa, i * N + sb, k, true); } } g.setAttribute('sakal', new T.BufferAttribute(sk_, 1, true));
  g.setAttribute('position', pa); g.setAttribute('normal', cok(g0.attributes.normal, Int8Array)); g.setAttribute('uv', cok(g0.attributes.uv, Float32Array)); g.setAttribute('skinWeight', cok(g0.attributes.skinWeight, Uint8Array));
  { const a = cok(g0.attributes.skinIndex, KN * n > 256 ? Uint16Array : Uint8Array), k = new Uint8Array(N * n); for (let i = 0; i < n; i++) { for (let j = i * N * 4; j < (i + 1) * N * 4; j++) a.array[j] += i * KN; k.fill(i, i * N, (i + 1) * N); } g.setAttribute('skinIndex', a); g.setAttribute('kisi', new T.BufferAttribute(k, 1)); }
  { const s = g0.index.array, I = N * n > 65535 ? new Uint32Array(s.length * n) : new Uint16Array(s.length * n); let y = 0; g0.groups.forEach((q, j) => { const b = y; for (let i = 0; i < n; i++) for (let a = q.start; a < q.start + q.count; a++) I[y++] = s[a] + i * N; if (q.count) g.addGroup(b, y - b, j); }); g.setIndex(new T.BufferAttribute(I, 1)); } g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 60);
  const m = new T.SkinnedMesh(g, malzeme), sk = iskeletKur(n), yok = new T.Matrix4().makeScale(0, 0, 0).setPosition(0, -5, 0); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; const G0 = g.groups.map((q) => ({ b: q.start, boy: q.count / n })), var_ = new Uint8Array(n), aralik = () => { let a = 0, b = n - 1; while (a < n && !var_[a]) a++; while (b > a && !var_[b]) b--; const say = a < n ? b - a + 1 : 0; g.groups.forEach((q, j) => { q.start = G0[j].b + a * G0[j].boy; q.count = say * G0[j].boy; }); m.visible = say > 0; };
  m.giy = (i, c) => { giydir(sk.bones, i * KN, c); if (!var_[i]) { var_[i] = 1; aralik(); } }; m.gizle = (i) => { if (i == null) { for (let j = 0; j < n; j++) if (var_[j]) m.gizle(j); return; } for (let j = 0; j < KN; j++) sk.bones[i * KN + j].matrixWorld.copy(yok); if (var_[i]) { var_[i] = 0; aralik(); } }; m.hepsi = (f) => { const y = g.groups.map((q) => [q.start, q.count]), v_ = m.visible; g.groups.forEach((q, j) => { q.start = G0[j].b; q.count = G0[j].boy * n; }); m.visible = true; const s = f(); g.groups.forEach((q, j) => { [q.start, q.count] = y[j]; }); m.visible = v_; return s; }; for (let i = 0; i < n; i++) { var_[i] = 1; m.gizle(i); } if (yuzAd) yuzTak(m, g, N, n, malzeme, yuzAd, (kisiler[0] && kisiler[0].no || 1) * 3); return m;
}
