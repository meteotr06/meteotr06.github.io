

import * as T from '../varlik/three.module.min.js?v=95791071350724';
import { doku } from './doku.js?v=95791071350724';
import { SEY } from './seyirci_tablo.js?v=95791071350724';
import { KAT, PARCA, merdivenler, AGIZ, agizVar, yerlesim, DURUM_GLSL } from './seyirci.js?v=95791071350724';
const SIS = '.010, .016, .021', GUC = .75, ISIK = 'float katIsik(float kat, float oran) { return kat < .5 ? mix(1.4, .66, oran) : mix(.55, .34, oran); }\nfloat pus(float uz) { return 1. - exp(-max(0., uz - 18.) * .0062); }\n';
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';                                  
const ek = (g, ad, a, n, tip = Float32Array) => g.setAttribute(ad, new T.BufferAttribute(new tip(a), n));
 
const GIYSI = [[.018, .026, .062], [.011, .012, .015], [.040, .043, .050], [.075, .078, .084], [.19, .20, .215], [.30, .24, .165], [.11, .016, .022], [.050, .085, .165], [.060, .066, .038], [.36, .37, .38]], PAYI = [20, 29, 18, 12, 6, 3, 4, 4, 3, 1];
function basamaklar() {
  const V = [], B = [], I = []; const kat4 = (a, b, c, d, bil) => { const n = V.length / 3; V.push(...a, ...b, ...c, ...d); for (const q of bil) B.push(...q); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
   
  for (const [kat, K] of KAT.entries()) for (const p of PARCA) {
    const n = p.sek === 2 ? 10 : 1;
    for (let k = 0; k < K.sira; k++) {
      const u0 = K.u0 + k * K.en, u1 = u0 + K.en, y = K.y[k], y0 = k ? K.y[k - 1] : (kat ? y - .1 : 0), A = p.ara(u0, n), C = p.ara(u1, n), D = p.ara(u0 + .56, n), o = k / K.sira;
      for (let i = 0; i < n; i++) {
        const a = p.nokta(A[i], u0), b = p.nokta(A[i + 1], u0), c = p.nokta(C[i + 1], u1), d = p.nokta(C[i], u1), e = p.nokta(D[i], u0 + .56), f = p.nokta(D[i + 1], u0 + .56);
        kat4([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [[1, A[i], o, kat], [1, A[i + 1], o, kat], [1, A[i + 1], o, kat], [1, A[i], o, kat]]);
        kat4([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], [[0, A[i], o, kat], [0, A[i + 1], o, kat], [0, C[i + 1], o, kat], [0, C[i], o, kat]]);
        kat4([e[0], y + .02, e[1]], [f[0], y + .02, f[1]], [f[0], y + .80, f[1]], [e[0], y + .80, e[1]], [[4, D[i], 0, kat + o], [4, D[i + 1], 0, kat + o], [4, D[i + 1], 1, kat + o], [4, D[i], 1, kat + o]]);
      }
       
      const M0 = merdivenler(p, u0), M1 = merdivenler(p, u1); M0.forEach((m, j) => { if (j === p.sek) return; const agz = agizVar(p, j, kat); if (agz && k >= AGIZ.ilk - 1 && k < AGIZ.son) return; const yari = .55, yk = (y + (k + 1 < K.sira ? K.y[k + 1] : y + .4)) / 2; const q = (ss, uu, s2) => p.nokta(Math.max(0, ss + s2 * yari), uu); const L = q(m, u0, -1), R = q(m, u0, 1), O = (u0 + u1) / 2, m2 = (m + M1[j]) / 2, L2 = q(m2, O, -1), R2 = q(m2, O, 1), L3 = q(M1[j], u1, -1), R3 = q(M1[j], u1, 1), bl = (z) => [[2, z, o, kat], [2, z, o, kat], [2, z + .5, o, kat], [2, z + .5, o, kat]];
        kat4([L[0], y + .012, L[1]], [R[0], y + .012, R[1]], [R2[0], y + .012, R2[1]], [L2[0], y + .012, L2[1]], bl(0)); kat4([L2[0], y, L2[1]], [R2[0], y, R2[1]], [R2[0], yk, R2[1]], [L2[0], yk, L2[1]], bl(1)); kat4([L2[0], yk, L2[1]], [R2[0], yk, R2[1]], [R3[0], yk, R3[1]], [L3[0], yk, L3[1]], bl(0));
      });
    }
     
    merdivenler(p, K.u0 + AGIZ.ilk * K.en).forEach((m, j) => { if (!agizVar(p, j, kat)) return; const k = AGIZ.ilk, u0 = K.u0 + k * K.en - .05, u1 = K.u0 + AGIZ.son * K.en + .3, y = K.y[k - 1], ust = y + 2.55, yr = 1.32, q = (s2, u) => p.nokta(m * p.uz(u) / p.uz(K.u0 + AGIZ.ilk * K.en) + s2 * yr, u), a = q(-1, u0), b = q(1, u0), c = q(1, u1), d = q(-1, u1), bl = [[3, 0, 0, kat], [3, 1, 0, kat], [3, 1, 1, kat], [3, 0, 1, kat]], bd = Array(4).fill([5, 0, .35, kat]);
      kat4([a[0], y, a[1]], [b[0], y, b[1]], [b[0], ust, b[1]], [a[0], ust, a[1]], bl); kat4([a[0], ust, a[1]], [b[0], ust, b[1]], [c[0], ust, c[1]], [d[0], ust, d[1]], bd); kat4([b[0], y, b[1]], [c[0], y, c[1]], [c[0], ust, c[1]], [b[0], ust, b[1]], bd); kat4([d[0], y, d[1]], [a[0], y, a[1]], [a[0], ust, a[1]], [d[0], ust, d[1]], bd); });
     
    const duvar = (u, y0, y1, o) => { const A = p.ara(u, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], u), b = p.nokta(A[i + 1], u); kat4([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [[5, A[i], o, kat], [5, A[i + 1], o, kat], [5, A[i + 1], o, kat], [5, A[i], o, kat]]); } };
    if (kat === 0) duvar(K.u0 + K.sira * K.en, K.son - .4, 13.2, .95); else { duvar(K.u0 - .02, 11.7, 13.3, .3); duvar(K.u0 + K.sira * K.en, K.son - .6, 31, 1); const A = p.ara(17.4, n), C = p.ara(19.3, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], 17.4), b = p.nokta(A[i + 1], 17.4), c = p.nokta(C[i + 1], 19.3), d = p.nokta(C[i], 19.3); kat4([a[0], 11.7, a[1]], [b[0], 11.7, b[1]], [c[0], 11.7, c[1]], [d[0], 11.7, d[1]], Array(4).fill([5, 0, 1, 1])); } }
  }
  const g = new T.BufferGeometry(); ek(g, 'position', V, 3); ek(g, 'bil', B, 4); g.setIndex(new T.BufferAttribute(new Uint32Array(I), 1)); g.computeBoundingSphere();
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, uniforms: { kol: { value: new T.Color(.02, .05, .09) } },
    vertexShader: 'attribute vec4 bil; varying vec4 vB; varying vec3 vY; varying float vU; void main() { vB = bil; vY = position; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; gl_Position = projectionMatrix * g; }',
    fragmentShader: `varying vec4 vB; varying vec3 vY; varying float vU; uniform vec3 kol; ${ISIK}
      float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
      void main() { float tur = floor(vB.x + .5); vec3 c; float is;
        if (tur == 4.) { float kt = floor(vB.w), o = fract(vB.w); vec2 q = vec2(fract(vB.y / .52), vB.z); float e = max(abs(q.x - .5) - .40, abs(q.y - .52) - .44), kn = fwidth(vB.y / .52); e += .10 * smoothstep(.25, .48, abs(q.x - .5)) * smoothstep(.70, 1., q.y); if (e > 0. && kn < .5) discard; float ton = .75 + .5 * hs(vec2(floor(vB.y / .52), o * 90.)); c = kol * ton * (.55 + .6 * q.y); is = katIsik(kt, o); }
        else if (tur == 3.) { vec2 q = vec2(abs(vB.y - .5) * 2., vB.z); float ic = step(q.x, .80) * step(q.y, .88); c = mix(vec3(.085, .09, .095), mix(vec3(.10, .085, .055), vec3(.012, .014, .016), smoothstep(.0, .9, q.y)), ic); c += vec3(.0, .30, .12) * step(abs(q.x - .0), .16) * step(abs(q.y - .94), .035); is = 1.; }
        else if (tur == 2.) { float kn = fract(vB.y * 2.); c = vec3(.105, .108, .112) + vec3(.16, .13, .02) * smoothstep(.10, .0, kn); is = katIsik(vB.w, vB.z); }
        else if (tur == 5.) { c = vec3(.020, .024, .028); is = 1.; }
        else { c = tur == 1. ? vec3(.055, .058, .062) : vec3(.030, .032, .035); is = katIsik(vB.w, vB.z); }
        c = mix(c * is * ${GUC}, vec3(${SIS}), pus(vU)); gl_FragColor = vec4(c, 1.); ${SON}
      }` });
  const y = new T.Mesh(g, m); y.renderOrder = -6; return y;
}
 
function kusak(serit) {
  const V = [], U = [], I = []; let s0 = 0; for (const p of PARCA) { const u = 17.3, n = p.sek === 2 ? 14 : 1, A = p.ara(u, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], u), b = p.nokta(A[i + 1], u), k = V.length / 3; V.push(a[0], 12.0, a[1], b[0], 12.0, b[1], b[0], 13.1, b[1], a[0], 13.1, a[1]); U.push(s0 + A[i], 0, s0 + A[i + 1], 0, s0 + A[i + 1], 1, s0 + A[i], 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } s0 += p.uz(u); }
  const g = new T.BufferGeometry(); ek(g, 'position', V, 3); ek(g, 'uv', U, 2); g.setIndex(I); g.computeBoundingSphere();
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, uniforms: { d: { value: serit }, oran: { value: 1 / 9 }, t: { value: 0 }, cos: { value: 0 } }, vertexShader: 'varying vec2 v; varying float vU; void main() { v = uv; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; gl_Position = projectionMatrix * g; }', fragmentShader: `uniform sampler2D d; uniform float oran, t, cos; varying vec2 v; varying float vU; ${ISIK} void main() { vec3 c = texture2D(d, vec2(v.x * oran - t * .02, v.y)).rgb * (.62 + .5 * cos) + vec3(.004, .010, .010); c = mix(c, vec3(${SIS}), pus(vU) * .7); gl_FragColor = vec4(c, 1.); ${SON}\n }` });
  const y = new T.Mesh(g, m); y.renderOrder = -5; y.userData.tur = s0; return y;
}
function cati() {
  const V = [], B = [], I = [], P = [[36, 31.0], [22, 32.6], [5.2, 30.2], [5.2, 29.3]]; let s0 = 0;
  for (const p of PARCA) { const n = p.sek === 2 ? 14 : 1; for (let j = 0; j < 3; j++) { const [u0, y0] = P[j], [u1, y1] = P[j + 1], A = p.ara(u0, n), C = p.ara(u1, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], u0), b = p.nokta(A[i + 1], u0), c = p.nokta(C[i + 1], u1), d = p.nokta(C[i], u1), k = V.length / 3, t0 = s0 + p.uz(20) * i / n, t1 = s0 + p.uz(20) * (i + 1) / n; V.push(a[0], y0, a[1], b[0], y0, b[1], c[0], y1, c[1], d[0], y1, d[1]); B.push(t0, j, t1, j, t1, j + 1, t0, j + 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } } s0 += p.uz(20); }
  const g = new T.BufferGeometry(); ek(g, 'position', V, 3); ek(g, 'uv', B, 2); g.setIndex(I); g.computeBoundingSphere();
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, vertexShader: 'varying vec2 v; varying float vU; void main() { v = uv; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; gl_Position = projectionMatrix * g; }', fragmentShader: `varying vec2 v; varying float vU; ${ISIK} void main() { float al = step(2., v.y), y = fract(v.y), kn = fwidth(v.x) + .02, kr = 1. - smoothstep(.10, .10 + kn, abs(fract(v.x / 6.) - .5) * 6.); vec3 c = mix(vec3(.010, .013, .016), vec3(.075, .085, .095), kr * (1. - al)); c += vec3(.030, .036, .042) * smoothstep(1.2, 2., v.y) * (1. - al);
      if (al > .5) { float x = abs(fract(v.x / 2.4) - .5) * 2.4, l = (1. - smoothstep(.78, .78 + kn, x)) * step(.16, y) * step(y, .84), ob = step(.42, fract(v.x / 24.)); { /* her pano sıra sıra yuvarlak lambadır; uzakta tek parça görünür */ vec2 h = vec2(fract(v.x / .39) - .5, fract(y * 3.) - .5) * vec2(.39, .30); float r = length(h), lam = 1. - smoothstep(.085, .085 + max(kn, .02), r); l *= mix(.10 + 1.05 * lam, .62, smoothstep(.12, .34, kn)); l *= .82 + .36 * fract(sin(floor(v.x / 2.4) * 12.9898) * 43758.5); } c = mix(vec3(.02, .024, .028), vec3(9., 9.6, 10.5), l * ob); } gl_FragColor = vec4(mix(c, vec3(${SIS}), pus(vU) * .55 * (1. - al)), 1.); ${SON}\n }` });
  const y = new T.Mesh(g, m); y.renderOrder = -6; return y;
}
const giysiSec = (u) => { let t = u * PAYI.reduce((a, b) => a + b, 0), i = 0; while (i < PAYI.length - 1 && t >= PAYI[i]) t -= PAYI[i++]; return i; };
function insanlar(U) {
  const kose = new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), N = SEY.kisi;
  const m = new T.ShaderMaterial({ fog: false, alphaToCoverage: true, side: T.DoubleSide, uniforms: U,
    vertexShader: `attribute vec4 yer; attribute vec4 kis; attribute vec4 ek; uniform float t, ger, hayal; uniform vec4 golT; uniform vec2 alT; uniform vec3 pal[10], kul[4]; uniform vec4 sat[${SEY.satir.length}]; varying vec2 vU; varying vec3 vR, vA, vA2; varying vec4 vI; varying float vS; ${DURUM_GLSL} ${ISIK}
      void main() { float kim = floor(kis.x + .5), taraf = floor(ek.x), es = fract(ek.x) / .98, yn = ek.y > 15.5 ? 1. : -1., kat = floor(ek.w), oran = fract(ek.w); vec2 kend = taraf < 1.5 ? golT.xy : golT.yx, kac = taraf < 1.5 ? golT.zw : golT.wz; float mes = clamp(length(vec2(yer.x, yer.z)) / 120., 0., 1.);
        vec3 du = seyirciDurum(t, kis.yzw, es, mes, ayakPay(taraf, sin(ek.z), kat), ger, kend.x, kend.y, kac.x, taraf < 1.5 ? alT.x : alT.y); float aci = ek.z + du.z * yn; vec2 yon = vec2(cos(aci), sin(aci)); vec4 s = sat[int(du.x + .5)];
        vec3 p = yer.xyz; p.y += du.y; vec2 k = cameraPosition.xz - p.xz; k = normalize(k); vec2 sag = vec2(k.y, -k.x); float ac = yon.x * k.x + yon.y * k.y, cp = yon.x * k.y - yon.y * k.x; float yan = step(ac, .93), ters = cp > 0. ? 1. : -1.; if (yan < .5) ters = kis.w > .5 ? 1. : -1.;
        float sal = sin(t * (.7 + .9 * kis.z) + kis.y * 40.) * (du.x > 6.5 && du.x < 9.5 ? .045 : .014) * position.y * s.z; vec3 q = p + vec3(sag.x, 0., sag.y) * (sal + position.x * ${SEY.gen.toFixed(3)} * yer.w); q.y += position.y * s.z * yer.w; vU = vec2((yan * ${N}. + kim + .5 + position.x * ters * .985) * ${(SEY.hucre / SEY.boyut).toFixed(8)}, s.x - (1. - position.y) * s.y);
        float pa = floor(mod(ek.y, 16.) + .5); vR = pa < 9.5 ? pal[int(pa)] : kul[int(clamp((taraf - 1.) * 2. + pa - 10., 0., 3.))]; if (pa > 9.5 && dot(vR, vec3(.2126, .7152, .0722)) > .30) vR = fract(kis.y * 91.7) > .16 ? pal[int(floor(fract(kis.z * 53.3) * 3.))] : vR * .7; /* açık renkli forma kışın montun altında kalır */ vS = du.x > 10.5 && du.x < 11.5 ? position.x * 5.6 : position.y * s.z * 6.4; int tk = int(clamp((taraf - 1.) * 2., 0., 2.)); vA = kul[tk]; vA2 = kul[tk + 1];
        { /* atkı kişiden kişiye değişir: boynundakilerin yarısı montuyla aynı koyu renkte, kalanı düz, geniş ya da ince çizgili; havaya kaldırılan hep kulüp atkısıdır */ bool hava = du.x > 10.5 && du.x < 11.5; float r = fract(kis.y * 217.3 + kis.z * 31.7); r = hava ? .5 + .5 * r : r; if (r < .5) { vA = vA2 = mix(pal[int(floor(fract(kis.w * 77.1) * 3.))], vR, .4) * .8; } else if (r < .64) vA2 = vA; else if (r < .72) vA = vA2; else if (r < .88) vS = vS * .42 + .25; }
        vec4 g = modelViewMatrix * vec4(q, 1.); float parlak = .80 + .34 * kis.y; vI = vec4(katIsik(kat, oran) * parlak, kis.z, kis.w, pus(-g.z)); gl_Position = projectionMatrix * g; if (hayal > 0. && fract(kis.y * 37.) < hayal) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform sampler2D d, mk; uniform float egim, guc; varying vec2 vU; varying vec3 vR, vA, vA2; varying vec4 vI; varying float vS;
      void main() { vec4 c = texture2D(d, vU, egim); float bul = clamp((egim - .3) / 1.9, 0., 1.), a = (c.a - .42) / max(fwidth(c.a) * (1. + 1.6 * bul), .06 + .34 * bul) + .5; /* uzun odakta arka plan bulanık: kenar yumuşar, renkler birbirine yaklaşır */ if (a < .06) discard; vec3 k = texture2D(mk, vU, egim).rgb; /* giysi ve atkı resimde beyazdır, maske kenarda yumuşar: boyanmamış beyaz çerçeve kalmasın */ k.b = smoothstep(.01, .20, k.b); k.r = smoothstep(.02, .38, k.r) * (1. - k.b); k.g *= 1. - k.b; float l = dot(c.rgb, vec3(.2126, .7152, .0722)); vec3 b = c.rgb; { /* baş örtüsü resimde bembeyaz: kişiye göre koyu ve sakin renk alır */ float ki = mod(floor(vU.x * ${(SEY.boyut / SEY.hucre).toFixed(6)}), ${N}.), ac_ = smoothstep(.30, .55, l) * (1. - k.r) * (1. - k.b) * smoothstep(.70, .86, min(c.r, c.b) / max(max(c.r, c.g), .001)); if (ki > 7.5) { vec3 or = vI.z < .3 ? vec3(.05, .055, .075) : (vI.z < .55 ? vec3(.16, .11, .08) : (vI.z < .8 ? vec3(.12, .03, .05) : vec3(.20, .20, .21))); b = mix(b, or * l * 1.3, ac_); } }
        vec3 gy = vR * clamp(l / .30, .12, 2.); gy *= min(1., .28 / max(dot(gy, vec3(.2126, .7152, .0722)), .001)); /* beyaz forma ve kapüşon gece tribününde kâğıt gibi parlamaz; doygun renkler değişmez */ b = mix(b, gy, k.r); b *= mix(1., .38 + .42 * vI.y, clamp(1. - k.r - k.g - k.b, 0., 1.)); /* pantolon ve etek: gece ışığında koyu */ b *= mix(1., .55 + .55 * vI.z, k.g); float sf = abs(fract(vS) - .5) * 2., sw = fwidth(vS) * 1.4; vec3 at = mix(vA, vA2, mix(smoothstep(.5 - sw, .5 + sw, sf), .5, smoothstep(.35, .9, sw))); at = min(at, vec3(.46)); /* atkının çizgisi enine; uzakta iki renk karışır; yün beyazı kâğıt beyazı değildir */ b = mix(b, at * clamp(l / .55, .15, 1.35), k.b); b = mix(b, vec3(.060, .058, .060) + vR * .10, .42 * bul);
        b *= vI.x * guc; b = mix(b, vec3(${SIS}), vI.w); gl_FragColor = vec4(b, clamp(a, 0., 1.)); ${SON}
      }` });
  const O = []; for (const o of yerlesim({ kisi: N })) {
    const n = o.L.length, yer = new Float32Array(n * 4), kis = new Float32Array(n * 4), e = new Float32Array(n * 4), K = KAT[o.kat], g = new T.InstancedBufferGeometry(); o.L.sort((a, b) => a.k - b.k);
    o.L.forEach((c, i) => { const h = (c.r1 * 7919 + c.r3 * 104729) % 1, kulup = c.taraf === 2 ? .52 : .26, pa = h < kulup ? (h < kulup * .6 ? 10 : 11) : giysiSec((h - kulup) / (1 - kulup)); yer.set([c.x, c.y, c.z, c.boy], i * 4); kis.set([c.kim, c.r1, c.r2, c.r3], i * 4); e.set([c.taraf + .98 * Math.min(.999, c.es), pa + (c.yan > 0 ? 16 : 0), Math.atan2(c.bz, c.bx), o.kat + c.k / K.sira * .999], i * 4); });
    g.setAttribute('position', new T.BufferAttribute(kose, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('yer', new T.InstancedBufferAttribute(yer, 4)); g.setAttribute('kis', new T.InstancedBufferAttribute(kis, 4)); g.setAttribute('ek', new T.InstancedBufferAttribute(e, 4)); g.instanceCount = n;
    const kt = new T.Box3(); for (const c of o.L) kt.expandByPoint(new T.Vector3(c.x, c.y + 1, c.z)); g.boundingSphere = kt.getBoundingSphere(new T.Sphere()); g.boundingSphere.radius += 1.5; const y = new T.Mesh(g, m); y.renderOrder = -4; O.push(y);
  }
  return O;
}
export function tribunKur(serit) {
  const YOK = -999, U = { t: { value: 0 }, ger: { value: 0 }, hayal: { value: 0 }, golT: { value: new T.Vector4(YOK, YOK, YOK, YOK) }, alT: { value: new T.Vector2(YOK, YOK) }, pal: { value: GIYSI.map((c) => new T.Vector3(...c)) }, kul: { value: [0, 1, 2, 3].map(() => new T.Vector3(.1, .1, .1)) }, sat: { value: SEY.satir.map((s) => new T.Vector4(...s)) }, d: { value: doku('seyirci.webp') }, mk: { value: doku('seyirci-m.webp', false) }, egim: { value: 0 }, guc: { value: GUC } };
  const g = new T.Group(), b = basamaklar(), k = kusak(serit), c = cati(), L = insanlar(U); g.add(b, k, c, ...L); let t0 = 0;
  const lin = (h) => { const q = new T.Color(h || '#33404a'); return new T.Vector3(q.r, q.g, q.b); };
  return { grup: g, U, insan: L,
     
    renk(ev, dep) { U.kul.value = [lin(ev[0]), lin(ev[1] || ev[0]), lin(dep[0]), lin(dep[1] || dep[0])]; const l = (c) => c.r * .2126 + c.g * .7152 + c.b * .0722, a = new T.Color(ev[0]), b2 = new T.Color(ev[1] || ev[0]), q = l(a) > .35 && l(b2) < l(a) ? b2 : a; b.material.uniforms.kol.value.copy(q).multiplyScalar(Math.min(1, .16 / Math.max(.02, l(q)))).multiplyScalar(.75).addScalar(.022);   },
    yazilar(oran) { const c = k.userData.tur;   k.material.uniforms.oran.value = Math.max(1, Math.round(c / (1.1 * oran))) / c; },
     
    olay(tur, taraf) { const i = taraf === 2 ? 1 : 0; if (tur === 'gol') U.golT.value.setComponent(i, t0); else if (tur === 'kacti') U.golT.value.setComponent(2 + i, t0); else if (tur === 'alkis') U.alT.value.setComponent(i, t0); },
    sifirla() { U.golT.value.set(YOK, YOK, YOK, YOK); U.alT.value.set(YOK, YOK); },
    guncelle(t, cos = 0, ger = 0) { t0 = t; U.t.value = t; U.ger.value = ger; k.material.uniforms.t.value = t; k.material.uniforms.cos.value = cos; } };
}
