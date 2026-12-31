

import { tribunTel, tribunDoku } from './tribun-tel.js?v=27256664412702';
import * as T from '../varlik/three.module.min.js?v=27256664412702';
import { resim } from './cim.js?v=27256664412702';
import { SEY } from './seyirci_tablo.js?v=27256664412702';
import { KAT, PARCA, merdivenler, AGIZ, agizVar, yerlesim, DURUM_GLSL } from './seyirci.js?v=27256664412702';
 
export const DIREK = [[-60, 49, -30], [60, 49, -30], [-60, 49, 135], [60, 49, 135]];
 
const SIS = '.0135, .0205, .0235', GUC = .46, ISIK = 'float katIsik(float kat, float oran) { return kat < .5 ? mix(2.7, 1.55, sqrt(oran)) : mix(1.45, .55, oran); }\nfloat pus(float uz) { uz *= .0044; return 1. - exp(-uz * uz); }\n';  
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';                                  
const ek = (g, ad, a, n, tip = Float32Array) => g.setAttribute(ad, new T.BufferAttribute(new tip(a), n));
 
const GIYSI = [[.022, .038, .105], [.012, .013, .017], [.048, .052, .062], [.105, .110, .120], [.25, .26, .28], [.36, .27, .17], [.20, .022, .030], [.060, .125, .27], [.075, .092, .045], [.46, .47, .48]], PAYI = [23, 28, 11, 8, 6, 5, 7, 6, 3, 4]  ;
 
let ACIK = PARCA;
function basamaklar() {
  const V = [], B = [], I = []; const kat4 = (a, b, c, d, bil) => { const n = V.length / 3; V.push(...a, ...b, ...c, ...d); for (const q of bil) B.push(...q); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
   
  for (const [kat, K] of KAT.entries()) for (const p of ACIK) {
    const n = p.sek === 2 ? 10 : 1;
    for (let k = 0; k < K.sira; k++) {
      const u0 = K.u0 + k * K.en, u1 = u0 + K.en, y = K.y[k], y0 = k ? K.y[k - 1] : (kat ? y - .1 : 0), A = p.ara(u0, n), C = p.ara(u1, n), o = k / K.sira, us = u0 + .56, MD = merdivenler(p, us);
      for (let i = 0; i < n; i++) {
        const a = p.nokta(A[i], u0), b = p.nokta(A[i + 1], u0), c = p.nokta(C[i + 1], u1), d = p.nokta(C[i], u1);
        kat4([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [[1, A[i], o, kat], [1, A[i + 1], o, kat], [1, A[i + 1], o, kat], [1, A[i], o, kat]]);
        kat4([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], [[0, A[i], o, kat], [0, A[i + 1], o, kat], [0, C[i + 1], o, kat], [0, C[i], o, kat]]);
      }
       
      for (let j = 0; j < p.sek; j++) { const s0 = MD[j] + .62, s1 = MD[j + 1] - .62, r = p.sek === 2 ? 5 : 1; if (s1 > s0) for (let q = 0; q < r; q++) { const ea = s0 + (s1 - s0) * q / r, eb = s0 + (s1 - s0) * (q + 1) / r, e = p.nokta(ea, us), f = p.nokta(eb, us); kat4([e[0], y + .02, e[1]], [f[0], y + .02, f[1]], [f[0], y + .80, f[1]], [e[0], y + .80, e[1]], [[4, ea, 0, kat + o], [4, eb, 0, kat + o], [4, eb, 1, kat + o], [4, ea, 1, kat + o]]); } }
       
      const M0 = merdivenler(p, u0), M1 = merdivenler(p, u1); M0.forEach((m, j) => { if (j === p.sek) return; const agz = agizVar(p, j, kat); if (agz && k >= AGIZ.ilk - 1 && k < AGIZ.son) return; const yari = .55, yk = (y + (k + 1 < K.sira ? K.y[k + 1] : y + .4)) / 2; const q = (ss, uu, s2) => p.nokta(Math.max(0, ss + s2 * yari), uu); const L = q(m, u0, -1), R = q(m, u0, 1), O = (u0 + u1) / 2, m2 = (m + M1[j]) / 2, L2 = q(m2, O, -1), R2 = q(m2, O, 1), L3 = q(M1[j], u1, -1), R3 = q(M1[j], u1, 1), bl = (z) => [[2, z, o, kat], [2, z, o, kat], [2, z + .5, o, kat], [2, z + .5, o, kat]];
        kat4([L[0], y + .012, L[1]], [R[0], y + .012, R[1]], [R2[0], y + .012, R2[1]], [L2[0], y + .012, L2[1]], bl(0)); kat4([L2[0], y, L2[1]], [R2[0], y, R2[1]], [R2[0], yk, R2[1]], [L2[0], yk, L2[1]], bl(1)); kat4([L2[0], yk, L2[1]], [R2[0], yk, R2[1]], [R3[0], yk, R3[1]], [L3[0], yk, L3[1]], bl(0));
      });
    }
     
    if ((p.ad === 'k1' || p.ad === 'k2') && !ACIK.some((q) => /^sag/.test(q.ad))) for (let k = 0; k < K.sira; k++) { const u0 = K.u0 + k * K.en, u1 = u0 + K.en, s = (u) => (p.ad === 'k1' ? p.uz(u) : 0), a = p.nokta(s(u0), u0), b = p.nokta(s(u1), u1), al = kat ? 11.7 : 0, yu = K.y[k] + .95; kat4([a[0], al, a[1]], [b[0], al, b[1]], [b[0], yu, b[1]], [a[0], yu, a[1]], Array(4).fill([1, 0, k / K.sira, kat])); }
     
    merdivenler(p, K.u0 + AGIZ.ilk * K.en).forEach((m, j) => { if (!agizVar(p, j, kat)) return; const k = AGIZ.ilk, u0 = K.u0 + k * K.en - .05, u1 = K.u0 + AGIZ.son * K.en + .3, y = K.y[k - 1], ust = y + 2.55, yr = 1.32, q = (s2, u) => p.nokta(m * p.uz(u) / p.uz(K.u0 + AGIZ.ilk * K.en) + s2 * yr, u), a = q(-1, u0), b = q(1, u0), c = q(1, u1), d = q(-1, u1), bl = [[3, 0, 0, kat], [3, 1, 0, kat], [3, 1, 1, kat], [3, 0, 1, kat]], bd = Array(4).fill([5, 0, .35, kat]);
      kat4([a[0], y, a[1]], [b[0], y, b[1]], [b[0], ust, b[1]], [a[0], ust, a[1]], bl); kat4([a[0], ust, a[1]], [b[0], ust, b[1]], [c[0], ust, c[1]], [d[0], ust, d[1]], bd); kat4([b[0], y, b[1]], [c[0], y, c[1]], [c[0], ust, c[1]], [b[0], ust, b[1]], bd); kat4([d[0], y, d[1]], [a[0], y, a[1]], [a[0], ust, a[1]], [d[0], ust, d[1]], bd); });
     
    const duvar = (u, y0, y1, o) => { const A = p.ara(u, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], u), b = p.nokta(A[i + 1], u); kat4([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [[5, A[i], o, kat], [5, A[i + 1], o, kat], [5, A[i + 1], o, kat], [5, A[i], o, kat]]); } };
    if (kat === 0) duvar(K.u0 + K.sira * K.en, K.son - .4, 13.2, .95); else { duvar(K.u0 - .02, 11.7, 13.3, .3); duvar(K.u0 + K.sira * K.en, K.son - .6, p.sek === 2 ? K.son + 1.1 : 31, 1); const A = p.ara(17.4, n), C = p.ara(19.3, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], 17.4), b = p.nokta(A[i + 1], 17.4), c = p.nokta(C[i + 1], 19.3), d = p.nokta(C[i], 19.3); kat4([a[0], 11.7, a[1]], [b[0], 11.7, b[1]], [c[0], 11.7, c[1]], [d[0], 11.7, d[1]], Array(4).fill([5, 0, 1, 1])); } }
  }
  const g = new T.BufferGeometry(); ek(g, 'position', V, 3); ek(g, 'bil', B, 4); g.setIndex(new T.BufferAttribute(new Uint32Array(I), 1)); g.computeBoundingSphere();
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, uniforms: { kol: { value: new T.Color(.02, .05, .09) } },
    vertexShader: 'attribute vec4 bil; varying vec4 vB; varying vec3 vY; varying float vU; void main() { vB = bil; vY = position; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; gl_Position = projectionMatrix * g; }',
    fragmentShader: `varying vec4 vB; varying vec3 vY; varying float vU; uniform vec3 kol; ${ISIK}
      float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
      void main() { float tur = floor(vB.x + .5); vec3 c; float is;
        if (tur == 4.) { float kt = floor(vB.w), o = fract(vB.w); vec2 q = vec2(fract(vB.y / .52), vB.z); float e = max(abs(q.x - .5) - .40, abs(q.y - .52) - .44), kn = fwidth(vB.y / .52); e += .10 * smoothstep(.25, .48, abs(q.x - .5)) * smoothstep(.70, 1., q.y); if (e > 0. && kn < .5) discard; float ton = .75 + .5 * hs(vec2(floor(vB.y / .52), o * 90.)); c = kol * .45 * ton * (.55 + .6 * q.y); is = katIsik(kt, o); }
        else if (tur == 3.) { vec2 q = vec2(abs(vB.y - .5) * 2., vB.z); float ic = step(q.x, .80) * step(q.y, .88); c = mix(vec3(.085, .09, .095), mix(vec3(.030, .028, .024), vec3(.012, .014, .016), smoothstep(.0, .9, q.y)), ic); c += vec3(.0, .10, .045) * step(abs(q.x - .0), .16) * step(abs(q.y - .94), .035); is = 1.; }
        else if (tur == 2.) { float kn = fract(vB.y * 2.); c = vec3(.105, .108, .110) + vec3(.045, .038, .012) * smoothstep(.10, .0, kn); is = katIsik(vB.w, vB.z); }
        else if (tur == 5.) { c = vec3(.020, .024, .028); is = 1.; }
        else { c = tur == 1. ? vec3(.055, .058, .062) : vec3(.030, .032, .035); is = katIsik(vB.w, vB.z); }
        c = mix(c * is * ${GUC}, vec3(${SIS}), pus(vU)); c = mix(c, vec3(.026, .036, .048), .20 * smoothstep(12., 24., vY.y)); gl_FragColor = vec4(c, 1.); ${SON}
      }` });
  const y = new T.Mesh(g, m); y.renderOrder = -6; return y;
}
 
function kusak(U) {
  const V = [], Q = [], I = []; for (const p of ACIK) { const u = 17.3, n = p.sek === 2 ? 14 : 1, A = p.ara(u, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], u), b = p.nokta(A[i + 1], u), k = V.length / 3; V.push(a[0], 12.1, a[1], b[0], 12.1, b[1], b[0], 12.9, b[1], a[0], 12.9, a[1]); Q.push(A[i], 0, A[i + 1], 0, A[i + 1], 1, A[i], 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } }
  const g = new T.BufferGeometry(); ek(g, 'position', V, 3); ek(g, 'uv', Q, 2); g.setIndex(I); g.computeBoundingSphere();
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, uniforms: U, vertexShader: 'varying vec2 v; varying float vU; void main() { v = uv; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; gl_Position = projectionMatrix * g; }', fragmentShader: `varying vec2 v; varying float vU; uniform vec3 kusRenk; ${ISIK} void main() { float e = smoothstep(0., .12, v.y) * smoothstep(1., .88, v.y); vec3 c = kusRenk * e * (.75 + .25 * step(.5, fract(v.x / 12.))); c = mix(c, vec3(${SIS}), pus(vU)); gl_FragColor = vec4(c, 1.); ${SON}\n }` });
  const y = new T.Mesh(g, m); y.renderOrder = -5; return y;
}
function cati() {
  const V = [], B = [], I = [], P = [[36, 31.0], [22, 32.6], [5.2, 30.2], [5.2, 29.3]]; let s0 = 0;
  for (const p of ACIK) { if (p.sek === 2) continue; const n = 1;   for (let j = 0; j < 3; j++) { const [u0, y0] = P[j], [u1, y1] = P[j + 1], A = p.ara(u0, n), C = p.ara(u1, n); for (let i = 0; i < n; i++) { const a = p.nokta(A[i], u0), b = p.nokta(A[i + 1], u0), c = p.nokta(C[i + 1], u1), d = p.nokta(C[i], u1), k = V.length / 3, t0 = s0 + p.uz(20) * i / n, t1 = s0 + p.uz(20) * (i + 1) / n; V.push(a[0], y0, a[1], b[0], y0, b[1], c[0], y1, c[1], d[0], y1, d[1]); B.push(t0, j, t1, j, t1, j + 1, t0, j + 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } } s0 += p.uz(20); }
  const g = new T.BufferGeometry(); ek(g, 'position', V, 3); ek(g, 'uv', B, 2); g.setIndex(I); g.computeBoundingSphere();
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, vertexShader: 'varying vec2 v; varying float vU; void main() { v = uv; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; gl_Position = projectionMatrix * g; }', fragmentShader: `varying vec2 v; varying float vU; ${ISIK} void main() { float al = step(2., v.y), y = fract(v.y), kn = fwidth(v.x) + .02, kr = 1. - smoothstep(.10, .10 + kn, abs(fract(v.x / 6.) - .5) * 6.); vec3 c = mix(vec3(.010, .013, .016), vec3(.075, .085, .095), kr * (1. - al)); float as = abs(fract(v.y * 3.) - .5) * 2., an = fwidth(v.y * 3.) * 1.5 + .001, asik = smoothstep(.86 - an, .86 + an, as), pay = abs(fract(v.x / 6.) - .5) * 2.; c = mix(c, c * .55 + vec3(.030, .034, .038), asik * (1. - al)); c += vec3(.070, .082, .092) * smoothstep(1.35, 2., v.y) * (.45 + .55 * pay * pay) * (1. - .45 * asik) * (1. - al); /* çatı altı lambadan aydınlanır; kirişlerin arası gölgeli, boyuna aşıklar seçilir */
      if (al > .5) { c = vec3(.020, .024, .028) + vec3(.10, .115, .13) * (1. - smoothstep(.05, .09, abs(y - .12))); float dz = step(abs(fract(v.x / 26.) - .5), .40), lb = 1. - smoothstep(.30, .46, abs(fract(v.x / 1.3) - .5)), ku = smoothstep(.50, .66, y) * (1. - smoothstep(.76, .92, y)), hl = exp(-abs(y - .71) * 5.) ; c += vec3(2.5, 2.65, 2.8) * dz * ku * mix(lb, .62, smoothstep(.3, 1., fwidth(v.x))) + vec3(.34, .37, .40) * hl * smoothstep(.5, .36, abs(fract(v.x / 26.) - .5)); /* lambanın ışığı çevresine yumuşak yayılır */ } /* çatı alnı: koyu, altında ince soluk çizgi ve projektör sırası (gerçek stat fotoğrafındaki gibi 21 m dizi, 5 m boşluk) */ c += vec3(.16, .13, .08) * (1. - al) * step(.9, y) * step(v.y, 1.) * (1. - smoothstep(.2, .2 + kn, abs(fract(v.x / 9.) - .5) * 9.)); gl_FragColor = vec4(mix(c, vec3(${SIS}), pus(vU) * .55 * (1. - al)), 1.); ${SON}\n }` });
  const y = new T.Mesh(g, m); y.renderOrder = -6; return y;
}
const giysiSec = (u) => { let t = u * PAYI.reduce((a, b) => a + b, 0), i = 0; while (i < PAYI.length - 1 && t >= PAYI[i]) t -= PAYI[i++]; return i; };
function insanlar(U, seyrek = 1) {
  const kose = new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), N = SEY.kisi;
  const m = new T.ShaderMaterial({ fog: false, alphaToCoverage: true, side: T.DoubleSide, uniforms: U,
    vertexShader: `attribute vec4 yer; attribute vec4 kis; attribute vec4 ek; uniform float t, ger, hayal; uniform vec4 golT; uniform vec2 alT; uniform vec3 pal[10], kul[4]; uniform vec4 sat[${SEY.satir.length}]; varying vec2 vU; varying vec3 vR, vA, vA2; varying vec4 vI; varying float vS, vH, vP, vY_; ${DURUM_GLSL} ${ISIK}
      void main() { float kim = floor(kis.x + .5), taraf = floor(ek.x), es = fract(ek.x) / .98, yn = mod(ek.y, 32.) > 15.5 ? 1. : -1., kat = floor(ek.w), oran = fract(ek.w); vec2 kend = taraf < 1.5 ? golT.xy : golT.yx, kac = taraf < 1.5 ? golT.zw : golT.wz; float mes = clamp(length(vec2(yer.x, yer.z)) / 120., 0., 1.);
        vec3 du = seyirciDurum(t, kis.yzw, es, mes, ayakPay(taraf, sin(ek.z), kat), ger, kend.x, kend.y, kac.x, taraf < 1.5 ? alT.x : alT.y); bool gor_ = kat > 2.5; if (gor_) du = vec3(3. + step(.5, fract(kis.y * 7.)), 0., 0.); /* görevli: işini yapar, sevinmez */ bool cos_ = t > kend.x && t - kend.x < 16. && du.x > 6.5 && (du.x < 9.5 || (du.x > 10.5 && du.x < 11.5)); if (cos_) du.y += .12; else if (ek.y > 31.5 && kis.z < .22 && du.x < 4.5) { du.x = 11.; du.y = -.12; } float aci = ek.z + du.z * yn; vec2 yon = vec2(cos(aci), sin(aci)); vec4 s = sat[int(du.x + .5)];
        vec3 p = yer.xyz; p.y += du.y; vec2 k = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xz - p.xz; k = normalize(k); vec2 sag = vec2(k.y, -k.x); float ac = yon.x * k.x + yon.y * k.y, cp = yon.x * k.y - yon.y * k.x; float yan = step(ac, .93), ters = cp > 0. ? 1. : -1.; if (yan < .5) ters = kis.w > .5 ? 1. : -1.;
        float sal = sin(t * (.7 + .9 * kis.z) + kis.y * 40.) * (du.x > 6.5 && du.x < 9.5 ? .045 : .014) * position.y * s.z; vec3 q = p + vec3(sag.x, 0., sag.y) * (sal + position.x * ${SEY.gen.toFixed(3)} * yer.w); q.y += position.y * s.z * yer.w * (cos_ ? 1.07 : 1.); vU = vec2((yan * ${N}. + kim + .5 + position.x * ters * .985) * ${(SEY.hucre / SEY.boyut).toFixed(8)}, s.x - (1. - position.y) * s.y);
        float pa = floor(mod(ek.y, 16.) + .5); if (pa > 9.5 && fract(kis.w * 61.7) > .22) pa = floor(fract(kis.y * 47.3) * 6.); /* kulüp montu giyen azınlıktır */ vR = pa < 9.5 ? pal[int(pa)] : kul[int(clamp((taraf - 1.) * 2. + pa - 10., 0., 3.))]; if (pa > 9.5 && dot(vR, vec3(.2126, .7152, .0722)) > .30) vR = fract(kis.y * 91.7) > .16 ? pal[int(floor(fract(kis.z * 53.3) * 3.))] : vR * .7; /* açık renkli forma kışın montun altında kalır */ vS = du.x > 10.5 && du.x < 11.5 ? position.x * 5.6 : position.y * s.z * 6.4; int tk = int(clamp((taraf - 1.) * 2., 0., 2.)); vA = kul[tk]; vA2 = kul[tk + 1]; if (gor_) vR = kis.y < .55 ? vec3(.60, .15, .02) : vec3(.21, .37, .03);
        { /* atkı kişiden kişiye değişir: boynundakilerin yarısı montuyla aynı koyu renkte, kalanı düz, geniş ya da ince çizgili; havaya kaldırılan hep kulüp atkısıdır */ bool hava = du.x > 10.5 && du.x < 11.5; float r = fract(kis.y * 217.3 + kis.z * 31.7); r = hava ? .5 + .5 * r : r * .56; if (r < .5) { vA = vA2 = mix(pal[int(floor(fract(kis.w * 77.1) * 3.))], vR, .4) * .8; } else if (r < .64) vA2 = vA; else if (r < .72) vA = vA2; else if (r < .88) vS = vS * .42 + .25; }
        vec4 g = modelViewMatrix * vec4(q, 1.); float parlak = .78 + .46 * fract(kis.y * 13.7); vH = position.y * min(s.z, 1.3); if (gor_) vA = vA2 = vR * .5; vI = vec4((gor_ ? 2.1 : katIsik(kat, oran)) * parlak * (cos_ ? 1.22 : 1.), kis.z, kis.w, pus(-g.z)); vP = .20 * smoothstep(12., 24., p.y); vY_ = smoothstep(3., 17., p.y); gl_Position = projectionMatrix * g; if (fract(kis.y * 37.) < max(hayal, .06 + .42 * smoothstep(.62, .88, .5 + .5 * sin(yer.x * .21 + yer.z * .17 + yer.y * .9) * cos(yer.z * .31 - yer.x * .13 + kat * 2.)))) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform sampler2D d, mk; uniform float egim, guc; varying vec2 vU; varying vec3 vR, vA, vA2; varying vec4 vI; varying float vS, vH, vP, vY_;
      void main() { vec4 c = texture2D(d, vU, egim); float bul = clamp((egim - .3) / 1.9, 0., 1.), a = (c.a - .42) / max(fwidth(c.a) * (1. + 1.6 * bul), .06 + .34 * bul) + .5; /* uzun odakta arka plan bulanık: kenar yumuşar, renkler birbirine yaklaşır */ if (a < .06) discard; vec3 k = min(texture2D(mk, vU, egim).rgb / clamp(c.a, .25, 1.), 1.); /* giysi ve atkı resimde beyazdır, maske kenarda yumuşar: boyanmamış beyaz çerçeve kalmasın */ k.b = smoothstep(.01, .20, k.b); k.r = smoothstep(.02, .38, k.r) * (1. - k.b); k.g *= 1. - k.b; float l = dot(c.rgb, vec3(.2126, .7152, .0722)); vec3 b = c.rgb; { /* baş örtüsü resimde bembeyaz: kişiye göre koyu ve sakin renk alır */ float ki = mod(floor(vU.x * ${(SEY.boyut / SEY.hucre).toFixed(6)}), ${N}.), ac_ = smoothstep(.30, .55, l) * (1. - k.r) * (1. - k.b) * smoothstep(.70, .86, min(c.r, c.b) / max(max(c.r, c.g), .001)); if (ki > 7.5) { vec3 or = vI.z < .3 ? vec3(.05, .055, .075) : (vI.z < .55 ? vec3(.16, .11, .08) : (vI.z < .8 ? vec3(.12, .03, .05) : vec3(.20, .20, .21))); b = mix(b, or * l * 1.3, ac_); } }
        vec3 gy = vR * clamp(l / .30, .12, 2.); gy *= min(1., .28 / max(dot(gy, vec3(.2126, .7152, .0722)), .001)); /* beyaz forma ve kapüşon gece tribününde kâğıt gibi parlamaz; doygun renkler değişmez */ b = mix(b, gy, k.r); b *= mix(1., .38 + .42 * vI.y, clamp(1. - k.r - k.g - k.b, 0., 1.)); /* pantolon ve etek: gece ışığında koyu */ b *= mix(1., .55 + .55 * vI.z, k.g); float sf = abs(fract(vS) - .5) * 2., sw = fwidth(vS) * 1.4; vec3 at = mix(vA, vA2, mix(smoothstep(.5 - sw, .5 + sw, sf), .5, smoothstep(.35, .9, sw))); at = min(at, vec3(.46)); /* atkının çizgisi enine; uzakta iki renk karışır; yün beyazı kâğıt beyazı değildir */ b = mix(b, at * clamp(l / .55, .15, 1.35), k.b); b = mix(b, vec3(.060, .058, .060) + vR * .10, .16 * bul);
        b = mix(vec3(dot(b, vec3(.2126, .7152, .0722))), b, mix(.60, .82, k.b)) /* gece ışığında renk söner; atkı yine takım rengidir */ * vec3(1.07, 1., .86) /* gerçek gece tribünü sıcak tonda: ort. 70,63,54 */; b *= mix(.40, 1.30, smoothstep(.16, .74, vH)); /* alt gövde öndeki sıranın gölgesinde; baş ve omuz çatı projektöründen ışık alır */ b *= vI.x * guc * (1. - .34 * vY_) * (1. - .10 * k.r - .48 * k.b); /* yukarı sıralar ve kulüp renkleri sönük: göz sahada kalır */ b = mix(b, vec3(${SIS}), vI.w); b = mix(b, vec3(.026, .036, .048), vP); gl_FragColor = vec4(b, clamp(a, 0., 1.)); ${SON}
      }` });
  const O = [], BY_ = []; const gur = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g_ = y - j, h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, u = f * f * (3 - 2 * f), w = g_ * g_ * (3 - 2 * g_); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w; };
  for (const o of yerlesim({ kisi: N })) { if (!ACIK.some((p) => p.ad === o.ad)) continue; if (seyrek < 1) o.L = o.L.filter((c) => (c.r2 * 977.3) % 1 < seyrek);
    const n = o.L.length, yer = new Float32Array(n * 4), kis = new Float32Array(n * 4), e = new Float32Array(n * 4), K = KAT[o.kat], g = new T.InstancedBufferGeometry(); o.L.sort((a, b) => a.k - b.k);
    o.L.forEach((c, i) => { const h = (c.r1 * 7919 + c.r3 * 104729) % 1, kume = gur(c.s / 5.5 + o.kat * 17.3 + o.ad.length * 3.1, c.k / 5 + o.ad.charCodeAt(0)) > .66, kulup = kume ? .86 : (c.taraf === 2 ? .34 : .09), pa = h < kulup ? (h < kulup * .6 ? 10 : 11) : giysiSec((h - kulup) / (1 - kulup)); yer.set([c.x, c.y, c.z, c.boy], i * 4); kis.set([c.kim, c.r1, c.r2, c.r3], i * 4); if (kume && (c.r3 * 613.7) % 1 < .0045) BY_.push([c.x, c.y, c.z, c.taraf, c.r1]); e.set([c.taraf + .98 * Math.min(.999, c.es), pa + (c.yan > 0 ? 16 : 0) + (kume ? 32 : 0), Math.atan2(c.bz, c.bx), o.kat + c.k / K.sira * .999], i * 4); });
    g.setAttribute('position', new T.BufferAttribute(kose, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('yer', new T.InstancedBufferAttribute(yer, 4)); g.setAttribute('kis', new T.InstancedBufferAttribute(kis, 4)); g.setAttribute('ek', new T.InstancedBufferAttribute(e, 4)); g.instanceCount = n;
    const kt = new T.Box3(); for (const c of o.L) kt.expandByPoint(new T.Vector3(c.x, c.y + 1, c.z)); g.boundingSphere = kt.getBoundingSphere(new T.Sphere()); g.boundingSphere.radius += 1.5; const y = new T.Mesh(g, m); y.renderOrder = -4; O.push(y);
  }
   
  if (ACIK.some((p) => p.ad === 'kale')) { const L = []; for (const x of [-29, -21.5, -13, -7.4, 8.1, 13.8, 22, 30]) L.push([x, -7.35, 0, 1], [x + 1.3, 112.35, 0, -1]); for (let z = 6; z < 101; z += 11.5) L.push([-39.85, z + (z * 7.3) % 3, 1, 0]);
    const n = L.length, yer = new Float32Array(n * 4), kis = new Float32Array(n * 4), e = new Float32Array(n * 4), g = new T.InstancedBufferGeometry(), h = (i, q) => { const v = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); };
    L.forEach(([x, z, bx, bz], i) => { yer.set([x, 0, z, .97 + .06 * h(i, 1)], i * 4); kis.set([[0, 2, 3, 5][Math.floor(h(i, 2) * 4)], h(i, 3), h(i, 4), h(i, 5)], i * 4); e.set([1 + .97, 0, Math.atan2(bz, bx) + (h(i, 6) - .5) * 1.1, 4.3], i * 4); });
    g.setAttribute('position', new T.BufferAttribute(kose, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('yer', new T.InstancedBufferAttribute(yer, 4)); g.setAttribute('kis', new T.InstancedBufferAttribute(kis, 4)); g.setAttribute('ek', new T.InstancedBufferAttribute(e, 4)); g.instanceCount = n; g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 52.5), 80); const y = new T.Mesh(g, m); y.renderOrder = -4; y.name = 'gorevli'; O.push(y); }
  if (BY_.length && seyrek >= 1) O.push(tribunBayrak(U, BY_));
  return O;
}
 
function tribunBayrak(U, L) {
  const q = new T.PlaneGeometry(1, 1, 6, 1); q.translate(.5, .5, 0); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', q.attributes.position); g.setIndex(q.index); const yer = new Float32Array(L.length * 4), tr = new Float32Array(L.length); L.forEach(([x, y, z, taraf, r], i) => { yer.set([x, y, z, r], i * 4); tr[i] = taraf; }); g.setAttribute('yer', new T.InstancedBufferAttribute(yer, 4)); g.setAttribute('tr', new T.InstancedBufferAttribute(tr, 1)); g.instanceCount = L.length;
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, uniforms: U, vertexShader: `attribute vec4 yer; attribute float tr; uniform float t; uniform vec4 golT; uniform vec3 kul[4]; varying vec3 vC, vC2; varying float vB_; ${ISIK}
    void main() { float kend = tr < 1.5 ? golT.x : golT.y, coskun = step(kend, t) * step(t - kend, 16.), hiz = 2.2 + 3.5 * coskun, f = yer.w * 30.; vec2 k = normalize((inverse(modelMatrix) * vec4(cameraPosition, 1.)).xz - yer.xz); vec3 sag = vec3(k.y, 0., -k.x); float u = position.x, yat = sin(t * hiz * .6 + f) * (.25 + .3 * coskun); vec3 p = yer.xyz + vec3(0., 1.75, 0.) + sag * (u * (1.3 + .5 * yer.w) + yat * position.y) + vec3(0., position.y * .90 - .12 * u + .07 * u * sin(u * 7. - t * hiz * 2. + f), 0.); p.xz += k * (.3 + .14 * u * sin(u * 7. - t * hiz * 2. + f));
      int tk = int(clamp((tr - 1.) * 2., 0., 2.)); vB_ = u * 3. + step(.5, yer.w); vec4 gp = modelViewMatrix * vec4(p, 1.); float golge = (.80 + .18 * cos(u * 7. - t * hiz * 2. + f)) * mix(.85, .48, smoothstep(3., 17., p.y)) * (1. - .5 * pus(-gp.z)); vC = min(kul[tk], vec3(.42)) * golge; vC2 = min(kul[tk + 1], vec3(.42)) * golge; gl_Position = projectionMatrix * gp; }`,
    fragmentShader: `varying vec3 vC, vC2; varying float vB_; void main() { gl_FragColor = vec4(mod(floor(vB_), 2.) < .5 ? vC : vC2, 1.); ${SON}\n }` });
  const y = new T.Mesh(g, m); y.frustumCulled = false; y.renderOrder = -3; return y;
}

 
const YAZI = [['DÜNYA LİGİ', '#f0faf6', '#0a4a3c'], ['ADİL OYUN', '#0b2a55', '#a9b4bd'], ['MAÇ GECESİ', '#dfe9e5', '#14231f'], ['SAYGI', '#f6efe2', '#6a1226'], ['FUTBOL HERKESİN', '#0a4636', '#b3bab6'], ['IRKÇILIĞA HAYIR', '#f2f6fa', '#143a6e'], ['GENÇLİK AKADEMİSİ', '#fff3d6', '#7a3b10'], ['TRİBÜN SENİN', '#7a1424', '#b8b3a8']], SATIR = 8, BOY = .95, TUR = 15.2;
function panoDokusu() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; const L = YAZI.slice();
  const ciz = () => { for (let i = 0; i < SATIR; i++) { const [a, r, z] = L[i % L.length], y = i * 128; g.fillStyle = z; g.fillRect(0, y, 2048, 128); g.font = '800 78px "Pano", "Big Shoulders", "Arial Narrow", sans-serif'; g.textBaseline = 'middle'; g.fillStyle = r; const en = g.measureText(a).width, n = Math.max(1, Math.floor(2048 / (en + 330))), ara = 2048 / n; (t.userData.n ||= [])[i] = n; for (let k = 0; k < n; k++) { g.fillText(a, ara * k + (ara - en) / 2, y + 69); } } t.needsUpdate = true; };
  ciz();  
  if (typeof FontFace !== 'undefined') { const Y = (d) => 'url(' + new URL('../varlik/' + d, import.meta.url).href + ')'; t.userData.hazir = Promise.all([new FontFace('Pano', Y('pano-yazi.woff2'), { weight: '100 900', unicodeRange: 'U+0000-00FF' }), new FontFace('Pano', Y('pano-yazi-ek.woff2'), { weight: '100 900', unicodeRange: 'U+0100-02BA' })].map((f) => f.load().then((q) => document.fonts.add(q)))).then(ciz).catch(() => {}); }
  t.userData.yazi = (i, a) => { L[i] = a; ciz(); }; return t;
}
const PANO_GLSL = `
uniform sampler2D panoD; uniform vec4 panoA; /* x: saniye, y: parlaklık, z: tur süresi, w: kaydırma (levha boyu) */
vec3 panoRenk(vec2 u, float yumusak) { float s = panoA.x / panoA.z, i = floor(s), f = smoothstep(.90, 1., fract(s)); u.x = u.x / ${TUR.toFixed(1)} + i + f + panoA.w; u.y = clamp(u.y, .07, .93); vec2 dx = vec2(dFdx(u.x), dFdx(u.y) / ${SATIR}.), dy = vec2(dFdy(u.x), dFdy(u.y) / ${SATIR}.); i = floor(u.x) * 3.;
  vec2 p = vec2(u.x, 1. - (mod(i, ${SATIR}.) + 1. - u.y) / ${SATIR}.); vec3 a;
  if (yumusak > 4.) { a = textureLod(panoD, p, yumusak).rgb; } else { a = textureGrad(panoD, p, dx * 1.25, dy * 1.25).rgb; } return a * panoA.y; }
`;
function panolar(U, yan = false) {
  const g = new T.Group(), arka = new T.MeshStandardMaterial({ color: 0x0a0d10, roughness: .9, envMapIntensity: .2 }), on = new T.ShaderMaterial({ fog: false, uniforms: U, vertexShader: 'varying vec2 v; varying float vU, vB; void main() { v = uv; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; vec3 n = normalize(normalMatrix * normal); vB = abs(dot(n, normalize(g.xyz))); gl_Position = projectionMatrix * g; }',
    fragmentShader: `varying vec2 v; varying float vU, vB; ${PANO_GLSL} ${ISIK} void main() { vec3 c = panoRenk(v, .9) * mix(.7, 1., vB); c = max(vec3(0.), mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.18)); /* yandan bakınca söner */ float cer = smoothstep(.0, .035, v.y) * smoothstep(1., .965, v.y) * mix(1., smoothstep(.0, .012, fract(v.x / 1.92)), step(fwidth(v.x), .006)); c = mix(vec3(.006), c, cer); c = mix(c, vec3(${SIS}), pus(vU)); gl_FragColor = vec4(c, 1.); ${SON}\n }` });
  for (const [x, z, a, L] of [[0, -5.72, 0, 74], [0, 110.72, Math.PI, 74], [-38.2, 52.5, Math.PI / 2, 108], [38.2, 52.5, -Math.PI / 2, 108]]) {
    if ((x > 0) !== yan) continue;   const q = new T.PlaneGeometry(L, BOY), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L); const o = new T.Group(), l = new T.Mesh(q, on), b = new T.Mesh(new T.BoxGeometry(L, BOY + .03, .28), arka); l.position.set(0, .52, .145); b.position.set(0, .5, 0); o.add(l, b); o.position.set(x, 0, z); o.rotation.y = a; g.add(o);
  }
  return g;
}
 
function direkler(kademe, U) {
  const g = new T.Group(), celik = new T.MeshStandardMaterial({ color: 0x2a3036, roughness: .7, metalness: .5 });
  const c = document.createElement('canvas'); c.width = c.height = 256; const r = c.getContext('2d'), a = r.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [d, o] of [[0, 1], [.05, .62], [.12, .30], [.25, .12], [.5, .035], [.78, .008], [1, 0]]) a.addColorStop(d, `rgba(225,238,255,${o})`); r.fillStyle = a; r.fillRect(0, 0, 256, 256); const hd = new T.CanvasTexture(c);
  const lm = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform float lambaGuc; void main() { vec2 q = v * vec2(9., 6.), f = fract(q) - .5; float kn = fwidth(q.x), l = mix(1. - smoothstep(.30, .42, length(f)), .5, smoothstep(.4, 1.2, kn)), h = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 43758.5); vec3 k = mix(vec3(.02), vec3(.96, 1., 1.05) * lambaGuc * (.75 + .4 * h), l); gl_FragColor = vec4(k, 1.); ${SON}\n }` });
  for (const [x, y, z] of DIREK) {
    const b = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(.35, .8, y - 3, 10), celik); p.position.y = (y - 3) / 2; const k = new T.Group(); const s = new T.Mesh(new T.PlaneGeometry(8.4, 5.4), lm), ar = new T.Mesh(new T.BoxGeometry(8.8, 5.8, .5), celik); ar.position.z = -.35; k.add(s, ar); b.position.set(x * 1.02, 0, z > 52 ? z + 1 : z - 1); k.position.set(0, y, 0); b.add(p, k); g.add(b); g.updateMatrixWorld(true); k.lookAt(0, 0, 52.5);
    const buyuk = kademe === 'pc' ? [[14, .95], [46, .30]] : [[14, .95]]; for (const [e, o] of buyuk) { const h = new T.Sprite(new T.SpriteMaterial({ map: hd, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o * (kademe === 'pc' ? .8 : 1), fog: false })); h.position.set(x * .985, y, z > 52 ? z - 1.5 : z + 1.5); h.scale.set(e * 1.25, e, 1); h.renderOrder = 5; g.add(h); }
  }
  const gok = new T.Mesh(new T.SphereGeometry(400, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 v; void main() { float y = normalize(v).y; vec3 c = mix(vec3(.0065, .0092, .0135), vec3(.0014, .0024, .0048), smoothstep(.02, .55, y)); c += vec3(.007, .006, .004) * exp(-max(y, 0.) * 9.); gl_FragColor = vec4(c, 1.); ${SON}\n }` })); gok.position.set(0, -2, 52.5); gok.renderOrder = -10; g.add(gok); return g;
}
 
function bayraklar(U) {
  const g = new T.Group(), dm = new T.MeshStandardMaterial({ color: 0xe9ecec, roughness: .5 }), km = new T.MeshStandardMaterial({ color: 0xd8571c, roughness: .85, side: T.DoubleSide }), dg = new T.CylinderGeometry(.016, .020, 1.5, 10), kg = new T.PlaneGeometry(.44, .32, 14, 5); dg.translate(0, .75, 0); kg.translate(.236, 1.32, 0);
  km.onBeforeCompile = (s) => { s.uniforms.t = U.t; s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
    { float u = clamp((position.x - .016) / .44, 0., 1.), f = modelMatrix[3].x * .7 + modelMatrix[3].z * .3, a = u * 7.5 - t * 6.2 + f + position.y * 3., b = u * 12. - t * 9.7 + f * 2.; objectNormal = normalize(vec3(-((cos(a) * 7.5 * .055 + cos(b) * 12. * .018) * u + sin(a) * .055 + sin(b) * .018) / .44, 0., 1.)); }`).replace('#include <begin_vertex>', `#include <begin_vertex>
    { float u = clamp((position.x - .016) / .44, 0., 1.), f = modelMatrix[3].x * .7 + modelMatrix[3].z * .3, w = sin(u * 7.5 - t * 6.2 + f + position.y * 3.) * .055 + sin(u * 12. - t * 9.7 + f * 2.) * .018; transformed.z += w * u; transformed.y -= .10 * u * u + .02 * u * sin(t * 1.7 + f); transformed.x -= .05 * u * u; }`); };
  for (const [x, z] of [[-34, 0], [34, 0], [-34, 105], [34, 105]]) { const k = new T.Group(), d = new T.Mesh(dg, dm), b = new T.Mesh(kg, km); d.castShadow = b.castShadow = true; k.position.set(x, 0, z); k.rotation.y = z > 52 ? Math.PI * .8 : -.2 * Math.PI; k.add(d, b); g.add(k); }
  g.name = 'bayrak'; return g;
}
export function kaleDirekleri() {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xf1f4f4, roughness: .38, envMapIntensity: .8 }), r = .06, dx = 3.66 + r, dy = 2.44 + r;
  const cu = (h, x, y, z, yat) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 16), m); c.position.set(x, y, z); if (yat) c.rotation.z = Math.PI / 2; c.castShadow = true; g.add(c); }; cu(dy, -dx, dy / 2, 0); cu(dy, dx, dy / 2, 0); cu(dx * 2 + r * 2, 0, dy, 0, true); return g;
}
export function statKur({ kademe = 'pc', yakin = false, ev = ['#1f4fa3', '#e8ecef'], dep = ['#c4472f', '#1b1b20'] } = {}) {
  ACIK = PARCA.filter((p) => !/^sag/.test(p.ad)); const tel = kademe !== 'pc';
  const YOK = -999, U = { t: { value: 0 }, ger: { value: 0 }, hayal: { value: 0 }, golT: { value: new T.Vector4(YOK, YOK, YOK, YOK) }, alT: { value: new T.Vector2(YOK, YOK) }, pal: { value: GIYSI.map((c) => new T.Vector3(...c)) }, kul: { value: [0, 1, 2, 3].map(() => new T.Vector3(.1, .1, .1)) }, sat: { value: SEY.satir.map((s) => new T.Vector4(...s)) }, d: { value: tel ? null : resim('seyirci.webp') }, mk: { value: tel ? null : resim('seyirci-m.webp', false) }  , egim: { value: tel ? 1.1 : 2.0 }, guc: { value: GUC },
    kusRenk: { value: new T.Vector3(.05, .085, .10) }, lambaGuc: { value: 34 }, yakin: { value: yakin }, panoD: { value: panoDokusu() }, panoA: { value: new T.Vector4(0, 2.0, 9, 0) }   };
  if (tel) tribunDoku(U, ev, dep); const g = new T.Group(), b = tel ? tribunTel(U, ACIK) : basamaklar(), k = kusak(U), c = cati(), P = panolar(U), D = direkler(kademe, U), BY = bayraklar(U), L = tel ? [] : insanlar(U, 1); g.add(b, k, c, P, D, BY, ...L); g.name = 'stat'; let t0 = 0;
   
  ACIK = PARCA.filter((p) => /^sag/.test(p.ad)); const yan = new T.Group(), b2 = tel ? tribunTel(U, ACIK) : basamaklar(), L2 = tel ? [] : insanlar(U, 1); yan.add(b2, kusak(U), cati(), panolar(U, true), ...L2); yan.visible = yakin; g.add(yan);
  const lin = (h) => { const q = new T.Color(h || '#33404a'); return new T.Vector3(q.r, q.g, q.b); }; let sonRenk = [ev, dep].join();
  const S = { grup: g, U, yan(v) { yan.visible = v || yakin; }, pano: { U: { panoD: U.panoD, panoA: U.panoA }, GLSL: PANO_GLSL }, insan: L,
    renk(e, d) { if (tel && [e, d].join() !== sonRenk) { sonRenk = [e, d].join(); tribunDoku(U, e, d); } U.kul.value = [lin(e[0]), lin(e[1] || e[0]), lin(d[0]), lin(d[1] || d[0])]; if (tel) return; const l = (q) => q.r * .2126 + q.g * .7152 + q.b * .0722, a = new T.Color(e[0]); b.material.uniforms.kol.value.copy(a).multiplyScalar(Math.min(1, .10 / Math.max(.02, l(a)))).multiplyScalar(.50).addScalar(.026); if (b2.material !== b.material) b2.material.uniforms.kol.value.copy(b.material.uniforms.kol.value); },
    yazi(i, a) { U.panoD.value.userData.yazi(i, a); },
     
    olay(tur, taraf) { const i = taraf === 2 ? 1 : 0; if (tur === 'gol') U.golT.value.setComponent(i, t0); else if (tur === 'kacti') U.golT.value.setComponent(2 + i, t0); else if (tur === 'alkis') U.alT.value.setComponent(i, t0); },
    sifirla() { U.golT.value.set(YOK, YOK, YOK, YOK); U.alT.value.set(YOK, YOK); },
    hazir: () => U.panoD.value.userData.hazir || Promise.resolve(),
    guncelle(t, ger = 0) { t0 = t; U.t.value = t; U.ger.value = ger; if (S.panoSabit == null) { U.panoA.value.x = t + 58; U.panoA.value.w = 0; } else { U.panoA.value.x = 0; U.panoA.value.w = S.panoSabit; } },
    panoSabit: null,
     
    panoOrtala(yer, yon) { let en = Infinity, uz = 0; for (const [x, z, a, L] of [[0, -5.72, 0, 74], [0, 110.72, Math.PI, 74], [-38.2, 52.5, Math.PI / 2, 108], [38.2, 52.5, -Math.PI / 2, 108]]) { const n = [Math.sin(a), Math.cos(a)], pay = yon[0] * n[0] + yon[1] * n[1]; if (pay > -.05) continue; const s = ((x - yer[0]) * n[0] + (z - yer[1]) * n[1]) / pay; if (s < 1 || s > en) continue; const dx = yer[0] + yon[0] * s - x, dz = yer[1] + yon[1] * s - z, lx = dx * Math.cos(a) - dz * Math.sin(a); if (Math.abs(lx) > L / 2) continue; en = s; uz = lx + L / 2; }
      if (en === Infinity) return null; const u = uz / TUR, i = 1, sat = (i * 3) % SATIR, n = U.panoD.value.userData.n?.[sat] || 2, k = Math.floor(n / 2); S.panoSabit = i + (k + .5) / n - u; if (S.panoSabit < 0) S.panoSabit += SATIR; return { uz: en, satir: YAZI[sat][0] }; } };
  S.renk(ev, dep); return S;
}
