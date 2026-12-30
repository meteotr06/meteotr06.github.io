

import * as T from '../varlik/three.module.min.js?v=210180800431376';
import { KAT, merdivenler } from './seyirci.js?v=210180800431376';
const EN = 16, W = 512, H = 512, SIRA = 24, SIS = '.0105, .0150, .0190';
const rast = (t) => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const MONT =   ['#2c2a2a', '#3f3b38', '#4b5058', '#5e5348', '#35373a', '#78726a', '#46423f', '#573a3a', '#96918a', '#29292b', '#4f5a68', '#c0b8ab', '#6a4f3a', '#3a4a40'], TEN = ['#b08a70', '#c9a084', '#8d6c56', '#d4ad92', '#735440'], SAC = ['#181412', '#2e2118', '#4a3521', '#777779', '#1a1a1a'];
const soluk = (h, k, s = .82) => { const n = parseInt(h.slice(1, 7), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, l = .3 * r + .6 * g + .1 * b, m = (x) => Math.round((x * s + l * (1 - s)) * k); return `rgb(${m(r)},${m(g)},${m(b)})`; };
 
function ciz(c, renk, ayakta, tohum) {
  const buyuk = document.createElement('canvas'); buyuk.width = W * 2; buyuk.height = H * 2; const g = buyuk.getContext('2d'), r = rast(tohum), sh = H / SIRA, n = Math.floor(EN / .52), sw = W / n; g.scale(2, 2);
  g.fillStyle = '#10161d'; g.fillRect(0, 0, W, H); const R = [soluk(renk[0], .80, .66), soluk(renk[1], .78, .66)];
  for (let k = 0; k < SIRA; k++) {  
    const y = k * sh, kay = r() * sw; g.fillStyle = k % 2 ? '#1c2632' : '#18212c'; g.fillRect(0, y + sh * .5, W, sh * .5);
    for (let i = 0; i < n; i++) {
      const bos = r() < .05, x0 = (i + .5) * sw + kay + (r() - .5) * sw * .45, mont = MONT[(r() * MONT.length) | 0], ten = TEN[(r() * TEN.length) | 0], sac = SAC[(r() * SAC.length) | 0], a = r(), b = r(), e = r();
      if (bos) continue;
      const kume = Math.sin(i * .55 + k * .31 + tohum) * Math.sin(k * .77 - i * .21) > .42, forma = kume ? a < .40 : a < .07, atki = !forma && e < .14, gov = forma ? R[b < .72 ? 0 : 1] : soluk(mont, .9);
      for (const x of x0 > W - sw ? [x0, x0 - W] : x0 < sw ? [x0, x0 + W] : [x0]) {  
        const taban = y + sh * 1.42 + (e - .5) * sh * .16, boy = ayakta ? sh * (1.62 + .16 * b) : sh * (1.20 + .18 * b), omuz = taban - boy * .64, bas = taban - boy * .83, gw = sw * (.80 + .12 * e);
        g.fillStyle = gov; g.beginPath(); g.moveTo(x - gw / 2, taban); g.lineTo(x - gw / 2, omuz + 4); g.quadraticCurveTo(x - gw * .46, omuz, x - gw * .14, omuz - 2); g.lineTo(x + gw * .14, omuz - 2); g.quadraticCurveTo(x + gw * .46, omuz, x + gw / 2, omuz + 4); g.lineTo(x + gw / 2, taban); g.fill();
        g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(x + gw * .12, omuz + 3, gw * .38, taban - omuz - 3);  
        if (ayakta && b < .80) { g.strokeStyle = gov; g.lineWidth = sw * .17; g.lineCap = 'round'; const s1 = .15 + .45 * a, s2 = .15 + .45 * e; g.beginPath(); g.moveTo(x - gw * .40, omuz + 3); g.lineTo(x - gw * (.40 + s1), bas - sh * (.05 + .4 * e)); g.moveTo(x + gw * .40, omuz + 3); g.lineTo(x + gw * (.40 + s2), bas - sh * (.05 + .4 * a)); g.stroke(); g.fillStyle = ten; g.beginPath(); g.arc(x - gw * (.40 + s1), bas - sh * (.07 + .4 * e), sw * .09, 0, 7); g.arc(x + gw * (.40 + s2), bas - sh * (.07 + .4 * a), sw * .09, 0, 7); g.fill(); }
        g.fillStyle = ten; g.beginPath(); g.ellipse(x, bas, sw * .22, sw * .27, 0, 0, 7); g.fill();
        g.fillStyle = e > .86 ? R[0] : sac; g.beginPath(); g.ellipse(x, bas - sw * .09, sw * .25, sw * .23, 0, Math.PI * .92, Math.PI * 2.08); g.fill();
        if (atki || (ayakta && b > .84)) { const hava = ayakta && b > .84, ay = hava ? bas - sh * .55 : omuz - 1; g.fillStyle = R[0]; g.fillRect(x - gw * (hava ? .55 : .28), ay, gw * (hava ? 1.1 : .56), sh * .15); g.fillStyle = R[1]; g.fillRect(x - gw * .18, ay, gw * .12, sh * .15); g.fillRect(x + gw * .08, ay, gw * .12, sh * .15); }
      }
    }
    const gl = g.createLinearGradient(0, y + sh * .75, 0, y + sh * 1.15); gl.addColorStop(0, 'rgba(8,12,18,0)'); gl.addColorStop(1, 'rgba(8,12,18,.42)'); g.fillStyle = gl; g.fillRect(0, y + sh * .75, W, sh * .4);  
  }
  const s = c.getContext('2d'); s.imageSmoothingQuality = 'high'; s.drawImage(buyuk, 0, 0, W, H);
}
const DOKU = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t; };
export function tribunDoku(U, ev, dep) {
  const R = [[ev, 0, 11], [ev, 1, 11], [dep, 0, 29], [dep, 1, 29]], ad = ['e0', 'e1', 'd0', 'd1'];
  R.forEach(([renk, ayakta, tohum], i) => { const k = ad[i]; if (!U.doku) U.doku = {}; let d = U.doku[k]; if (!d) { const c = document.createElement('canvas'); c.width = W; c.height = H; d = U.doku[k] = { c, t: DOKU(c) }; } ciz(d.c, renk, ayakta, tohum); d.t.needsUpdate = true; });
}
export function tribunTel(U, parcalar) {
  const P = [], UV = [], Q = [], I = [];
  const dort = (a, b, c, d, uv, q) => { const n = P.length / 3; P.push(...a, ...b, ...c, ...d); UV.push(...uv); for (let i = 0; i < 4; i++) Q.push(...q[i]); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  for (const [kat, K] of KAT.entries()) for (const p of parcalar) {
    const ua = K.u0 + .2, ub = K.u0 + K.sira * K.en, ya = K.y[0] + (kat ? .1 : .3), yb = K.y[K.sira - 1] + 1.25, ks = K.sira / SIRA;
    const n = p.sek === 2 ? 6 : (p.ad === 'kale' && !kat ? 5 : 1), A = p.ara(ua, n), C = p.ara(ub, n), LA = p.uz(ua), LC = p.uz(ub), sek = p.sek || 1;
    for (let i = 0; i < n; i++) {
      const a = p.nokta(A[i], ua), b = p.nokta(A[i + 1], ua), c = p.nokta(C[i + 1], ub), d = p.nokta(C[i], ub), dep = !kat && p.ad === 'kale' && i >= 3 ? 1 : 0;
      const u0 = (A[i] + C[i]) / 2 / EN, u1 = (A[i + 1] + C[i + 1]) / 2 / EN, f0 = i / n * sek, f1 = (i + 1) / n * sek, len = (LA + LC) / 2 / sek;
      dort([a[0], ya, a[1]], [b[0], ya, b[1]], [c[0], yb, c[1]], [d[0], yb, d[1]], [u0, 1 - ks, u1, 1 - ks, u1, 1, u0, 1], [[0, f0, len, dep + 2 * kat], [0, f1, len, dep + 2 * kat], [1, f1, len, dep + 2 * kat], [1, f0, len, dep + 2 * kat]]);
       
      const w0 = kat ? ya - .55 : 0; const a0 = p.nokta(A[i], ua), b0 = p.nokta(A[i + 1], ua);
      dort([a0[0], w0, a0[1]], [b0[0], w0, b0[1]], [b0[0], ya, b0[1]], [a0[0], ya, a0[1]], [u0, 0, u1, 0, u1, 0, u0, 0], [[-1, f0, len, 2 * kat], [-1, f1, len, 2 * kat], [-1, f1, len, 2 * kat], [-1, f0, len, 2 * kat]]);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('q', new T.Float32BufferAttribute(Q, 4)); g.setIndex(I); g.computeBoundingSphere();
  const u = { t: U.t, golT: U.golT, alT: U.alT, guc: U.guc, e0: { value: U.doku.e0.t }, e1: { value: U.doku.e1.t }, d0: { value: U.doku.d0.t }, d1: { value: U.doku.d1.t } };
  const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, uniforms: u,
    vertexShader: 'attribute vec4 q; varying vec2 v; varying vec4 vq; varying float vU; void main() { v = uv; vq = q; vec4 g = modelViewMatrix * vec4(position, 1.); vU = -g.z; gl_Position = projectionMatrix * g; }',
    fragmentShader: `uniform sampler2D e0, e1, d0, d1; uniform float t, guc; uniform vec4 golT; uniform vec2 alT; varying vec2 v; varying vec4 vq; varying float vU;
      /* yakın planda (doku ekranda büyüyünce) arka plan netlik dışı kalır: gerçek yayın merceği gibi */
      vec3 oku(sampler2D s, vec2 u, float b) { vec2 o = vec2(.22, .48) * exp2(b) / 512.; return b < .05 ? texture2D(s, u).rgb : (texture2D(s, u + o, b).rgb + texture2D(s, u - o, b).rgb + texture2D(s, u + vec2(o.y, -o.x), b).rgb + texture2D(s, u + vec2(-o.y, o.x), b).rgb) * .25; }
      void main() { float ayri = max(length(dFdx(v)), length(dFdy(v))) * 512., bul = 2.3 * (1. - smoothstep(.7, 1.7, ayri)); float kat = step(1.5, vq.w) /* 11.2: floor(w / 2) ara değerde 1,9999 olunca üst katta beyaz nokta ve çizgi yapıyordu */, dep = vq.w - 2. * kat, oran = clamp(vq.x, 0., 1.);
        float sutun = floor(v.x * 30.), h = fract(sin(sutun * 12.9898 + floor(v.y * 8.) * 78.233) * 43758.5453);
        float gol = dep > .5 ? golT.y : golT.x, al = (dep > .5 ? alT.y : alT.x) - 1000., d = t - gol - .3 - h * .8, da = t - al - .2 - h * 2.2;
        float ayak = d > 0. ? 1. - smoothstep(9., 13., d) : 0.; if (al > -500. && da > 0.) ayak = max(ayak, 1. - smoothstep(6., 9., da));
        vec2 uv = v; uv.y += ayak * .006 * abs(sin(t * 9. + h * 6.28)) * step(.25, h);
        float k = smoothstep(h * .9 - .04, h * .9 + .04, ayak) * step(.001, ayak); vec3 c = dep > .5 ? mix(oku(d0, uv, bul), oku(d1, uv, bul), k) : mix(oku(e0, uv, bul), oku(e1, uv, bul), k);
        float isik = kat < .5 ? mix(2.35, .62, sqrt(oran)) : mix(.86, .34, oran); c *= isik * guc * (1. + .2 * ayak);
        if (vq.x < -.5) c = vec3(.014, .018, .024); else { float m = abs(fract(vq.y + .5) - .5) * vq.z; if (m < .55) c = vec3(.030, .036, .044) * (kat < .5 ? 1. : .5); }
        float uz = vU * .0044; c = mix(c, vec3(${SIS}), 1. - exp(-uz * uz)); gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
      }` });
  const y = new T.Mesh(g, m); y.renderOrder = -4; y.name = 'tribun-tel'; return y;
}
