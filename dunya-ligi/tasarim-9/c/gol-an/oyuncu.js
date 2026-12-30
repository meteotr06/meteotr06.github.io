

import * as T from '../../../tasarim-12-mac/varlik/three.module.min.js?v=210180800431376';
import { cesitle, bedenle, yuzle, sakalPay, boyVer, KITLER, KAFALAR, tohum } from '../../../tasarim-12-mac/js/oyuncu-cesit.js?v=210180800431376';
import { yuzKur, yuzAdim, kosuCaba } from '../../../tasarim-12-mac/js/oyuncu-yuz.js?v=210180800431376';
import { GOVDE_ORTAK, GOVDE_KOSE as GK0, GOVDE_PARCA, GOVDE_RENK, GOVDE_YON, GOVDE_YON_HAFIF, GOVDE_GECIR, GOVDE_ISIK, SAC_RENK } from '../../../tasarim-12-mac/js/oyuncu-boya.js?v=210180800431376';
export { topKur } from '../../../tasarim-12-mac/js/oyuncu-top.js?v=210180800431376';
export { kaleKur } from '../../../tasarim-12-mac/js/oyuncu-kale.js?v=210180800431376';
export { KITLER, cesitle };
const YOL = new URL('../../../tasarim-12-mac/varlik/oyuncu/', import.meta.url).href, YAZI = new URL('../../../tasarim-12-mac/yazi/', import.meta.url).href;
export const AYAR = { pc: { govde: 1024, kafa: 768, sac: 512, yakin: 150, orta: 42, detay: 1, leke: .62 }, tel: { govde: 512, kafa: 384, sac: 256, yakin: 230, orta: 46, detay: 0, leke: .62 } };    
const SUT = 14, KSUT = 0;            

 
let DOSYA = null; const dosya = () => (DOSYA ||= fetch(YOL + 'oyuncu.bin').then((r) => { if (!r.ok) throw new Error('oyuncu.bin ' + r.status); return r.arrayBuffer(); }).then((b) => { const n = new DataView(b).getUint32(4, true); return { h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), b, o: 8 + n }; }));
function parca(D, ad) { const q = D.h.parca[ad], n = q.n, A = (T_, a, k) => new T_(D.b, D.o + q[a], n * k), p = A(Int16Array, 'poz', 3), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = p[i] / 16000; return { n, u: q.u, P, nor: A(Int8Array, 'nor', 3), uv: A(Uint16Array, 'uv', 2), kem: A(Uint8Array, 'kem', 4), agr: A(Uint8Array, 'agr', 4), bilgi: A(Uint8Array, 'bilgi', 4), ind: new Uint16Array(D.b, D.o + q.ind, q.u * 3) }; }
 
const resim = (ad, kez = 0) => new Promise((f, r) => { const i = new Image(); i.onload = () => f(i); i.onerror = () => (kez < 3 ? setTimeout(() => resim(ad, kez + 1).then(f, r), 250 * (kez + 1)) : r(new Error('resim ' + ad))); i.src = YOL + ad + (kez ? '?y=' + kez : ''); });
 
const KATLAR = new Map(), katDoku = (adlar, boy, aniz = 8) => { const a = [boy, aniz, ...adlar].join(); if (!KATLAR.has(a)) KATLAR.set(a, katKur(adlar, boy, aniz).catch((h) => { KATLAR.delete(a); throw h; })); return KATLAR.get(a); };
async function katKur(adlar, boy, aniz) {
  const c = document.createElement('canvas'); c.width = c.height = boy; const g = c.getContext('2d', { willReadFrequently: true }), V = new Uint8Array(boy * boy * 4 * adlar.length); g.imageSmoothingQuality = 'high';
  const R = await Promise.all(adlar.map(resim)); R.forEach((r, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, boy, boy); g.setTransform(1, 0, 0, -1, 0, boy); g.drawImage(r, 0, 0, boy, boy); V.set(g.getImageData(0, 0, boy, boy).data, i * boy * boy * 4); });
  const t = new T.DataArrayTexture(V, boy, boy, adlar.length); t.format = T.RGBAFormat; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniz; t.needsUpdate = true; return t;
}
 
const YS = 6, YA = 6;
async function yaziDoku(L, boy) {
  try { const F = [new FontFace('Mac Yazi', `url(${YAZI}big-shoulders-latin.woff2)`, { weight: '100 900' }), new FontFace('Mac Yazi', `url(${YAZI}big-shoulders-latin-ext.woff2)`, { weight: '100 900', unicodeRange: 'U+0100-024F' })]; await Promise.all(F.map((f) => f.load().then((x) => document.fonts.add(x)))); } catch (e) { console.warn('forma yazı tipi yüklenemedi', e); }
  const c = document.createElement('canvas'), z = boy; c.width = YS * z; c.height = YA * z; const g = c.getContext('2d'), o = z / 256; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const yaz = (m, x, y, k, p, en) => { g.font = `800 ${p}px "Mac Yazi", "Arial Narrow", sans-serif`; const w = g.measureText(m).width; g.save(); g.translate(x, y); if (w > en) g.scale(en / w, 1); g.strokeStyle = '#000'; g.lineWidth = k; g.strokeText(m, 0, 0); g.fillStyle = '#fff'; g.fillText(m, 0, 0); g.restore(); };
  L.forEach((k, i) => { if (k.takim === 'hakem') return; const x = (i % YS) * z + z / 2, y = Math.floor(i / YS) * z; yaz(String(k.sirt || k.ad || '').toLocaleUpperCase('tr'), x, y + 50 * o, 9 * o, 53 * o, 226 * o); yaz(String(k.no ?? ''), x, y + 236 * o, 15 * o, 232 * o, 190 * o); });
  const t = new T.CanvasTexture(c); t.anisotropy = 8; t.yeniden = (i, k) => { const X = (i % YS) * z, Y = Math.floor(i / YS) * z; g.clearRect(X, Y, z, z); g.save(); g.beginPath(); g.rect(X, Y, z, z); g.clip(); yaz(String(k.ad || '').toLocaleUpperCase('tr'), X + z / 2, Y + 50 * o, 9 * o, 53 * o, 226 * o); yaz(String(k.no ?? ''), X + z / 2, Y + 236 * o, 15 * o, 232 * o, 190 * o); g.restore(); t.needsUpdate = true; }; return t;
}
const lin = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };

 
const DUR = [[0, .895, 0], [0, 1.015, -.002], [0, 1.168, -.009], [0, 1.321, -.02], [0, 1.521, -.012], [0, 1.587, .008], [.073, 1.459, -.024], [.21, 1.428, -.025], [.416, 1.23, -.019], [.588, 1.046, .081], [.088, .895, 0], [.109, .497, .016], [.117, .102, -.015], [.151, .002, .119], [-.073, 1.459, -.024], [-.21, 1.428, -.025], [-.416, 1.23, -.019], [-.588, 1.046, .081], [-.088, .895, 0], [-.109, .497, .016], [-.117, .102, -.015], [-.151, .002, .119]];
const ORAN = (x, y) => { const N2 = 1.533, H2 = .102 + .793 * 1.07, k = (q) => q <= .102 ? q : q < .895 ? .102 + (q - .102) * 1.07 : q < 1.521 ? H2 + (q - .895) * (N2 - H2) / .626 : N2 + (q - 1.521) * .96, w = y > 1 ? Math.max(0, Math.min(1, (Math.abs(x) - .15) / .09)) : 0; return k(y) * (1 - w) + w * (y + k(1.43) - 1.43); };
DUR.forEach((q) => { q[1] = ORAN(q[0], q[1]); });
 
const GOVDE_KOSE = GK0.replace('vYer0 = position;', `vYer0 = position; { float y_ = position.y, g_ = y_ < .102 ? y_ : y_ < .95051 ? .102 + (y_ - .102) / 1.07 : y_ < 1.533 ? .895 + (y_ - .95051) * .626 / .58249 : 1.521 + (y_ - 1.533) / .96, w_ = y_ > 1. ? clamp((abs(position.x) - .15) / .09, 0., 1.) : 0.; vYer0.y = mix(g_, y_ - .0183, w_); if (y_ > 1.57) { vYer0.x /= .965; vYer0.z = .008 + (vYer0.z - .008) / .965; } }`); if (GOVDE_KOSE === GK0) throw new Error('boya yaması tutmadı');
const KN = 30, YARDIM = [[10, 11], [18, 19], [7, 8], [15, 16]], KOLLAR = [[6, 7, 8], [14, 15, 16]], KEKS = KOLLAR.map(([, a, b]) => { const d = DUR[b].map((v, i) => v - DUR[a][i]), n = Math.hypot(...d); return d.map((v) => v / n); });
const qx = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const orta = (a, b) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = [0, 1, 2, 3].map((i) => a[i] + s * b[i]), n = Math.hypot(...q) || 1; return q.map((v) => v / n); };
function kemikYaz(M, o, p, q, d, u) {
  const [x, y, z, w] = q, a = u * (1 - 2 * (y * y + z * z)), b = u * 2 * (x * y + w * z), c = u * 2 * (x * z - w * y), e = u * 2 * (x * y - w * z), f = u * (1 - 2 * (x * x + z * z)), g = u * 2 * (y * z + w * x), h = u * 2 * (x * z + w * y), i = u * 2 * (y * z - w * x), j = u * (1 - 2 * (x * x + y * y));
  o *= 16; M[o] = a; M[o + 1] = b; M[o + 2] = c; M[o + 3] = 0; M[o + 4] = e; M[o + 5] = f; M[o + 6] = g; M[o + 7] = 0; M[o + 8] = h; M[o + 9] = i; M[o + 10] = j; M[o + 11] = 0; M[o + 12] = p[0] - (a * d[0] + e * d[1] + h * d[2]); M[o + 13] = p[1] - (b * d[0] + f * d[1] + i * d[2]); M[o + 14] = p[2] - (c * d[0] + g * d[1] + j * d[2]); M[o + 15] = 1;
}
function giydir(M, o, c) {
  const u = c.boy || 1, { P, G } = c; for (let i = 0; i < 22; i++) kemikYaz(M, o + i, P[i], G[i], DUR[i], u); YARDIM.forEach(([a, b], j) => kemikYaz(M, o + 22 + j, P[b], orta(G[a], G[b]), DUR[b], u));    
  KOLLAR.forEach(([ku, k], j) => { const t = G[ku], ters = [-t[0], -t[1], -t[2], t[3]], r = qx(ters, G[k]), e = KEKS[j]; let a = 2 * Math.atan2(r[0] * e[0] + r[1] * e[1] + r[2] * e[2], r[3]); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; for (const [i, f] of [[26 + j, 1], [28 + j, .5]]) { const s = Math.sin(-a * f / 2); kemikYaz(M, o + i, P[k], qx(t, qx(r, [e[0] * s, e[1] * s, e[2] * s, Math.cos(a * f / 2)])), DUR[k], u); } });    
}

 
const sacNo = (k) => k.sacTur ?? k.kafaTur;
 
const GORUNUM = { '02': [['02', 0, 0], ['', 0, .8], ['08', 1, .8], ['', 2, .8]], '05': [['', 0, 0], ['08', 0, .75], ['', 3, .8], ['08', 2, .7]], '08': [['08', 0, 0], ['', 0, .85], ['', 1, .85], ['08', 3, .8]], 10: [['10', 0, 0], ['', 1, .7], ['08', 0, .5], ['', 2, .7]], 12: [['', 0, 0], ['', 0, .95], ['', 1, .9], ['', 2, .85]], 13: [['', 0, .15], ['', 0, .95], ['', 1, .9], ['', 2, .9]] };
 
const YUZLER = [{}, { en: .075, cene: .13, burunEn: .24, uz: -.004, ceneUc: .005, kas: -.003 }, { en: -.075, cene: -.10, burun: .007, uz: .011, elmacik: .004, kas: .004 }, { en: .02, cene: .05, burun: -.004, burunEn: -.14, agizEn: -.11, alin: .007, gozAra: .0022 }];
 
function ayir(L) { const S = {}; for (const k of L) { if (k.tip) continue; const a = k.takim + k.kafaTur, j = k.tohum ? Math.floor(tohum('sac' + k.tohum)() * 4) : (S[a] = (S[a] ?? -1) + 1), G = GORUNUM[k.kafaTur], g = G && G[j % G.length], y = k.tohum ? {} : YUZLER[j % YUZLER.length]; if (!g) continue; k.sacTur = g[0]; k.sakalTur = g[1]; k.sakal = g[2]; for (const n in y) k.kafa[n] = y[n]; } return L; }
 
function seyrelt(p, hedef) {
  if (p.u <= hedef) return p; const P = p.P, yerAd = (i) => P[i * 3].toFixed(4) + ',' + P[i * 3 + 1].toFixed(4) + ',' + P[i * 3 + 2].toFixed(4), kim = new Array(p.n), say = new Map(); for (let i = 0; i < p.n; i++) { kim[i] = yerAd(i); say.set(kim[i], (say.get(kim[i]) || 0) + 1); }
  let F = []; for (let i = 0; i < p.u; i++) F.push([p.ind[i * 3], p.ind[i * 3 + 1], p.ind[i * 3 + 2]]);
  while (F.length > hedef) {
    const kenar = new Map(), kom = new Map(); for (const f of F) for (let e = 0; e < 3; e++) { const a = f[e], b = f[(e + 1) % 3], A = kim[a], B = kim[b], k = A < B ? A + '|' + B : B + '|' + A; kenar.set(k, (kenar.get(k) || 0) + 1); if (!kom.has(a)) kom.set(a, new Set()); if (!kom.has(b)) kom.set(b, new Set()); kom.get(a).add(b); kom.get(b).add(a); }
    const acik = new Set(); for (const [k, n] of kenar) if (n !== 2) for (const y of k.split('|')) acik.add(y);
    let en = null, d = Infinity; for (const f of F) for (let e = 0; e < 3; e++) for (const [a, b] of [[f[e], f[(e + 1) % 3]], [f[(e + 1) % 3], f[e]]]) { if (say.get(kim[b]) > 1 || acik.has(kim[b])) continue; const u = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]); if (u >= d) continue; let ortak = 0; for (const c of kom.get(a)) if (kom.get(b).has(c)) ortak++; if (ortak !== 2) continue; d = u; en = [a, b]; }
    if (!en) break; const [a, b] = en; F = F.map((f) => f.map((v) => (v === b ? a : v))).filter((f) => f[0] !== f[1] && f[1] !== f[2] && f[0] !== f[2]);
  }
  return { ...p, u: F.length, ind: Uint16Array.from(F.flat()) };
}
const KAFA_UZAK = new Map();
 
function kademeKur(D, L, ad, kat, yuzYer, tel = false) {
  const kafaAl = (k) => { if (!tel || kat !== '2') return parca(D, 'kafa' + k.kafaTur + kat); if (!KAFA_UZAK.has(k.kafaTur)) KAFA_UZAK.set(k.kafaTur, seyrelt(parca(D, 'kafa' + k.kafaTur + kat), 800 - 1 - parca(D, 'govde2').u)); return KAFA_UZAK.get(k.kafaTur); };
  const Q = L.map((k) => (kat === 's' ? (D.h.parca['sac' + sacNo(k)] ? [parca(D, 'sac' + sacNo(k))] : []) : [parca(D, (k.kaleci ? 'kaleci' : 'govde') + kat), kafaAl(k)])), N = Q.reduce((s, q) => s + q.reduce((a, p) => a + p.n, 0), 0), U = Q.reduce((s, q) => s + q.reduce((a, p) => a + p.u, 0), 0);
  const poz = new Float32Array(N * 3), nor = new Int8Array(N * 4), uv = new Uint16Array(N * 2), kem = new Uint16Array(N * 4), agr = new Uint8Array(N * 4), bil = new Uint8Array(N * 4), yz = kat === '0' ? new Float32Array(N) : null, IND = new Uint32Array(U * 3), yer = []; let v = 0, t = 0;
  L.forEach((k, i) => {
    const b = t; Q[i].forEach((p, j) => {
      poz.set(p.P, v * 3); for (let a = 0; a < p.n; a++) { nor[(v + a) * 4] = p.nor[a * 3]; nor[(v + a) * 4 + 1] = p.nor[a * 3 + 1]; nor[(v + a) * 4 + 2] = p.nor[a * 3 + 2]; } uv.set(p.uv, v * 2); agr.set(p.agr, v * 4); bil.set(p.bilgi, v * 4); for (let a = 0; a < p.n * 4; a++) kem[v * 4 + a] = p.kem[a] + i * KN;
      if (kat === 's') yuzle(poz, v, v + p.n, k, true); else if (j) { if (k.sakal) for (let a = 0; a < p.n; a++) bil[(v + a) * 4 + 3] = 255 * Math.min(1, k.sakal * sakalPay(p.P[a * 3], p.P[a * 3 + 1], p.P[a * 3 + 2], k.sakalTur)); yuzle(poz, v, v + p.n, k, false, kat === '0' ? 0 : KAFALAR[k.kafaTur].kalkik || 0); if (yz) for (let a = 0; a < p.n; a++) yz[v + a] = yuzYer[k.kafaTur] + a + 1; } else bedenle(poz, v, v + p.n, k.beden, p.bilgi);
      for (let a = 0; a < p.u * 3; a++) IND[t * 3 + a] = p.ind[a] + v; v += p.n; t += p.u;
    }); yer.push([b, t - b]);
  });
  const g = new T.BufferGeometry(), A = (a, d, n, nz) => g.setAttribute(a, new T.BufferAttribute(d, n, nz)); for (let i = 0; i < poz.length; i += 3) { const y0 = poz[i + 1]; poz[i + 1] = ORAN(poz[i], y0); if (y0 > 1.56) { poz[i] *= .965; poz[i + 2] = .008 + (poz[i + 2] - .008) * .965; } } A('position', poz, 3); A('normal', nor, 4, true); A('uv', uv, 2); A('skinIndex', kem, 4); A('skinWeight', agr, 4, true); A('bilgi', bil, 4); if (yz) A('yuzNo', yz, 1);
  const iki = kat === '2', dizi = new Uint32Array(U * 3 * (iki ? 2 : 1)); if (iki) dizi.set(IND, U * 3); const ix = new T.BufferAttribute(dizi, 1); ix.setUsage(T.DynamicDrawUsage); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4); g.setDrawRange(0, 0);
  let imza = null, imza2 = null; return { ad, g, U, N, IND, yer, secili: 0, golge: 0, golgeSec(V) { const y = V.join(); if (y === imza2) return; imza2 = y; let o = 0; for (const i of V) { const [b, n] = yer[i]; dizi.set(IND.subarray(b * 3, (b + n) * 3), U * 3 + o); o += n * 3; } this.golge = o / 3; if (o) ix.addUpdateRange(U * 3, o); ix.needsUpdate = true; }, sec(V) { const y = V.join(); if (y === imza) return; imza = y; let o = 0; for (const i of V) { const [b, n] = yer[i]; dizi.set(IND.subarray(b * 3, (b + n) * 3), o); o += n * 3; } this.secili = o / 3; if (o) ix.addUpdateRange(0, o); ix.needsUpdate = true; g.setDrawRange(0, o); } };
}

 
function malzeme(kademe, U, detay, kisiSay, sac = false, tel = false) {
  const m = new T.MeshStandardMaterial(sac ? { roughness: .82, metalness: 0, alphaTest: .36, alphaToCoverage: true, side: T.DoubleSide } : { roughness: .6, metalness: 0 }); m.customProgramCacheKey = () => 'oyuncu|' + kademe + detay + sac + kisiSay + tel;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); const T_ = `#define KADEME ${kademe}\n#define DETAY ${detay}\n#define SAC ${sac ? 1 : 0}\n#define KSATIR ${kisiSay}\n`;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + T_ + GOVDE_KOSE).replace('#include <begin_vertex>', '#include <begin_vertex>\nkoseBas(transformed); koseSort(transformed, ( boneMatX * vec4(0., skinWeight.x, 0., 0.) + boneMatY * vec4(0., skinWeight.y, 0., 0.) + boneMatZ * vec4(0., skinWeight.z, 0., 0.) + boneMatW * vec4(0., skinWeight.w, 0., 0.) ).xyz * -1.);').replace('#include <skinning_vertex>', '#include <skinning_vertex>\nkoseSon(transformed, objectNormal);');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + T_ + GOVDE_ORTAK).replace('#include <map_fragment>', sac ? SAC_RENK : GOVDE_RENK).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = puruz;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= parlak; material.specularF90 *= parlak;').replace('#include <opaque_fragment>', GOVDE_ISIK + '\n#include <opaque_fragment>');
    if (!sac) f = f.replace('#include <normal_fragment_maps>', tel ? GOVDE_YON_HAFIF : GOVDE_YON); s.fragmentShader = f.replace('void main() {', GOVDE_PARCA + '\n' + GOVDE_GECIR + '\nvoid main() {');
  }; return m;
}

 
function lekeKur(n, guc) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const Y = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); Y.setUsage(T.DynamicDrawUsage); B.setUsage(T.DynamicDrawUsage); g.setAttribute('yer', Y); g.setAttribute('boy', B); g.instanceCount = 0;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'attribute vec4 yer; attribute vec3 boy; varying vec2 u; varying float k; void main() { u = position.xz; k = boy.z; vec2 a = vec2(cos(yer.z), sin(yer.z)), q = position.xz * boy.xy; vec3 w = vec3(yer.x + q.x * a.x + q.y * a.y, yer.w, yer.y - q.x * a.y + q.y * a.x); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
    fragmentShader: 'varying vec2 u; varying float k; void main() { float r = length(u * vec2(1. + .22 * u.y, 1.)), g = max(0., 1. - r), c = clamp((.72 - r) / .40, 0., 1.); g = g * g * (3. - 2. * g); c = c * c * (3. - 2. * c); gl_FragColor = vec4(mix(vec3(1.), vec3(.05, .06, .05), min(.74, g * k + c * k * 1.5)), 1.); }' });
  const M = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 1; let s = 0;
  return { M, guc, basla() { s = 0; }, koy(x, z, yon, en, boy, k, y = .006) { if (k < .012 || s >= n) return; Y.setXYZW(s, x, z, yon, y); B.setXYZ(s, en, boy, k); s++; }, bitir() { g.instanceCount = s; Y.needsUpdate = B.needsUpdate = true; } };
}
const T3 = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

 
const AD_EV = ['Tuna', 'Akbel', 'Sarper', 'Gürel', 'Ötüken', 'Yalın', 'Karsu', 'Demiray', 'Bozok', 'Erkal', 'Işıldar'], AD_DEP = ['Nadir', 'Uçar', 'Selvi', 'Toprak', 'Köksal', 'Ergün', 'Çınar', 'Aytaç', 'Şahan', 'Göktan', 'Pekin'], MEVKI = ['KL', 'SĞB', 'SLB', 'STP', 'STP', 'DOS', 'KNT', 'OS', 'FRV', 'OOS', 'KNT'];
 
const OZEL = { ev9: { ten: .78, kafaTur: '08', sac: 'siyah', sakal: .75, sacOlc: .85 }, ev10: { ten: .60, kafaTur: '05', sac: 'koyu', sakal: 0 }, ev7: { ten: .22, kafaTur: '12', sac: 'siyah', sakal: .2 }, ev6: { ten: .95, kafaTur: '13', sac: 'koyu' }, dep1: { ten: .86, kafaTur: '08', sac: 'koyu', sakal: .35 }, dep9: { ten: .66, kafaTur: '05', sac: 'siyah' } };
export const ornekKadro = () => [...[['ev', AD_EV], ['dep', AD_DEP]].flatMap(([t, A]) => A.map((ad, i) => ({ ad, no: i + 1, takim: t, mevki: MEVKI[i], kaleci: i === 0, ...(OZEL[t + (i + 1)] || {}) }))), { ad: 'Hakem', no: 0, takim: 'hakem', ten: .8, sac: 'kir', kafaTur: '13' }];

 
const ARMA = { t: null, var: new T.Vector2(0, 0), soz: 0 };
const armaDoku = () => { if (!ARMA.t) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; ARMA.t = new T.CanvasTexture(c); ARMA.t.colorSpace = T.SRGBColorSpace; ARMA.t.premultiplyAlpha = true; ARMA.t.anisotropy = 4; } return ARMA.t; };
export async function armaKoy(yol) {
  if (!yol) return; const s = ++ARMA.soz, d = armaDoku(), g = d.image.getContext('2d'), R = await Promise.all([0, 1].map((i) => new Promise((ok) => { if (!yol[i]) return ok(null); const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = yol[i]; })));
  if (s !== ARMA.soz) return; g.clearRect(0, 0, 512, 256); g.imageSmoothingQuality = 'high';
  R.forEach((im, i) => { if (!im) return; const w = im.naturalWidth || 256, h = im.naturalHeight || 256, o = 232 / Math.max(w, h); g.drawImage(im, i * 256 + 128 - w * o / 2, 128 - h * o / 2, w * o, h * o); });  
  ARMA.var.set(R[0] ? 1 : 0, R[1] ? 1 : 0); d.needsUpdate = true;
}
 
const kafaDosya = (a, D, tel) => [`kafa${a}.webp`, ...(tel ? [] : [`kafa${a}-n.webp`]), ...(D.h.parca['sac' + a] ? [`sac${a}.webp`] : [])], evde = (u) => caches.match(YOL + u, { ignoreSearch: true });
export const inenKafa = async (A, D, tel = false) => { if (typeof caches === 'undefined' || navigator.onLine !== false) return A; try { const v = await Promise.all(A.map(async (a) => (await Promise.all(kafaDosya(a, D, tel).map(evde))).every(Boolean))), E = A.filter((_, i) => v[i]); return E.length ? E : A; } catch { return A; } };
let INDI = false; export const kalanKafa = async (A, D) => { if (INDI || typeof caches === 'undefined' || !navigator.serviceWorker?.controller || navigator.onLine === false || navigator.connection?.saveData) return 0; INDI = true; let n = 0; try { for (const u of A.flatMap((a) => kafaDosya(a, D))) if (!(await evde(u))) { await (await fetch(YOL + u, { priority: 'low' })).arrayBuffer(); n++; } } catch { INDI = false; } return n; };
export async function oyuncularKur({ kisiler = ornekKadro(), kitler = KITLER, kalite = 'pc', ayar = {} } = {}) {
  const A = { ...AYAR[kalite], ...ayar }, D = await dosya(), VR = Object.keys(KAFALAR).filter((a) => D.h.parca['kafa' + a + '0'] && D.h.yuz[a]), L = ayir(cesitle(kisiler, await inenKafa(VR, D, kalite === 'tel'))), n = L.length, kitAd = Object.keys(kitler);
   
  const KAFA = [...new Set(L.map((k) => k.kafaTur))].sort(), SACLAR = [...new Set(L.map(sacNo))].filter((a) => D.h.parca['sac' + a]).sort(); if (!SACLAR.length) SACLAR.push('02'); for (const k of L) k.kafaNo = KAFA.indexOf(k.kafaTur);
   
  if (ayar.kafa == null && typeof matchMedia === 'function') { if ((navigator.deviceMemory || 8) <= 4) A.kafa = Math.min(A.kafa, 384); else if (matchMedia('(pointer: coarse)').matches) A.kafa = Math.min(A.kafa, 512); }
  if (n > YS * YA) throw new Error('en çok 36 kişi');
  const [govdeT, kafaT, sacT, yazi] = await Promise.all([katDoku(['oyuncu-govde.webp', 'kaleci-golge.webp', 'oyuncu-maske.webp', ...(kalite === 'tel' ? [] : ['oyuncu-govde-n.webp', 'kaleci-govde-n.webp'])], A.govde), katDoku([...KAFA.map((k) => `kafa${k}.webp`), ...(kalite === 'tel' ? [] : KAFA.map((k) => `kafa${k}-n.webp`))], A.kafa), katDoku(SACLAR.map((k) => `sac${k}.webp`), A.sac, 4), yaziDoku(L, kalite === 'tel' ? 128 : 256)]);
  if (kalite !== 'tel') setTimeout(() => kalanKafa(VR, D), 9000);  
   
  const KS = YS * YA, sat = KS + kitAd.length, V = new Float32Array(SUT * sat * 4), kisiT = new T.DataTexture(V, SUT, sat, T.RGBAFormat, T.FloatType), koy = (r, s, a) => V.set(a, (r * SUT + s) * 4), kitNo = (k) => kitAd.indexOf(k.kit || (k.takim === 'hakem' ? 'hakem' : k.takim + (k.kaleci ? 'Kaleci' : '')));
  L.forEach((k, i) => { const kn = kitNo(k); if (kn < 0) throw new Error('forma yok: ' + k.takim); koy(i, 0, [...k.tenR, kn]); koy(i, 1, [...k.sacR, k.kafaNo]); koy(i, 2, [...lin(k.krampon), k.corapBoy]); koy(i, 3, [...k.gozR, k.kaleci ? 1 : 0]); koy(i, 6, [k.takim === 'hakem' ? -1 : i, k.kirisik, .5, Math.max(0, SACLAR.indexOf(sacNo(k)))]); const m_ = KAFALAR[k.kafaTur]; koy(i, 8, [m_.oran, KAFA.length, 0, 0]); koy(i, 9, [...(m_.renk || [1, 1, 1]), 1]); });
  kitAd.forEach((a, i) => { const f = kitler[a], r = KS + i, K = (s, c, x = 0) => koy(r, s, [...lin(c || f.govde), x]); K(0, f.govde, f.desen || 0); K(1, f.desenR, f.desenN || 5); K(2, f.kol); K(3, f.yaka); K(4, f.manset); K(5, f.yan); K(6, f.sort); K(7, f.corap); K(8, f.corapB); K(9, f.yazi); K(10, f.kontur); K(11, f.eldiven); K(12, f.serit, f.serit && f.serit !== f.govde ? 1 : 0); K(13, f.sortYan, a.startsWith('ev') ? 1 : a.startsWith('dep') ? 2 : 0); });
   
  const YE = 1024, yuzYer = {}, KO = Object.fromEntries(KAFA.map((k) => [k, D.h.yuz[k]])); let top_ = 0; for (const k of KAFA) { yuzYer[k] = top_; top_ += KO[k].n; } const yb = Math.ceil(top_ * 5 / YE), YV = new Uint8Array(YE * yb * 4).fill(128), olcek = Math.max(...KAFA.map((k) => KO[k].olcek)); for (const k of KAFA) { const q = KO[k], T0 = new Int8Array(D.b, D.o + q.yer, (q.m ?? q.n) * 15), o = q.olcek / olcek; let S = T0; if (q.m != null) {   const ix = new Uint16Array(D.b, D.o + q.ix, q.m); S = new Int8Array(q.n * 15); for (let e = 0; e < 5; e++) for (let j = 0; j < q.m; j++) for (let c = 0; c < 3; c++) S[(e * q.n + ix[j]) * 3 + c] = T0[(e * q.m + j) * 3 + c]; } for (let e = 0; e < 5; e++) for (let v = 0; v < q.n; v++) { const y = ((yuzYer[k] + v) * 5 + e) * 4; for (let c = 0; c < 3; c++) YV[y + c] = Math.round(S[(e * q.n + v) * 3 + c] * o) + 128; } } const yuzT = new T.DataTexture(YV, YE, yb); yuzT.needsUpdate = true;
  const U = { kisiT: { value: kisiT }, govdeT: { value: govdeT }, kafaT: { value: kafaT }, sacT: { value: sacT }, yaziT: { value: yazi }, armaT: { value: armaDoku() }, armaVar: { value: ARMA.var }, yuzT: { value: yuzT }, yuzOlcek: { value: olcek }, zaman: { value: 0 }, yaziGoz: { value: new T.Vector2(YS, YA) }, yumruk: { value: new T.Vector2(-9, 0) },   gecir: { value: .7 } };
  const kemik = new T.Bone(), sk = new T.Skeleton(new Array(n * KN).fill(kemik), Array.from({ length: n * KN }, () => new T.Matrix4())); sk.computeBoneTexture(); const M = sk.boneMatrices; sk.update = () => { sk.boneTexture.needsUpdate = true; }; M.fill(0);
  const grup = new T.Group(), KD = [['yakin', '0', 0], ['orta', '1', 1], ['uzak', '2', 2], ['sac', 's', 0]].map(([ad, kat, no]) => { const k = kademeKur(D, L, ad, kat, yuzYer, kalite === 'tel'), m = new T.SkinnedMesh(k.g, malzeme(no, U, A.detay, KS, kat === 's', kalite === 'tel')); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.receiveShadow = kalite === 'pc'; m.castShadow = kalite === 'pc' ? ad === 'uzak' || kat !== 's' : false; m.name = 'oyuncu-' + ad; grup.add(m); k.m = m; return k; }), [yakin, ortak, uzak, sacK] = KD;
   
  let golgeAra = null; uzak.m.onBeforeShadow = () => { golgeAra = [uzak.g.drawRange.start, uzak.g.drawRange.count]; uzak.g.setDrawRange(uzak.U * 3, uzak.golge * 3); }; uzak.m.onAfterShadow = () => { if (golgeAra) uzak.g.setDrawRange(...golgeAra); golgeAra = null; };
  const leke = lekeKur(n * 3 + 2, A.leke); grup.add(leke.M);
  const son = new Array(n).fill(null), eski = L.map(() => null), hiz = L.map(() => [0, 0, 0]), dal = L.map(() => [0, 0, 0]), yz = L.map((k, i) => yuzKur(i * 3 + 1)), hal = L.map(() => ['odak', 0]), kad = new Int8Array(n).fill(1), F = new T.Frustum(), PM = new T.Matrix4(), KY = new T.Vector3(), SF = new T.Sphere(new T.Vector3(), 1.5);
  const O = {
    grup, kisiler: L, ayar: A, malzemeler: KD.map((k) => k.m.material),
    giy(i, c) { son[i] = c.boy && c.boy !== 1 ? c : boyVer(c, L[i].uzun); giydir(M, i * KN, son[i]); }, gizle(i) { son[i] = null; eski[i] = null; M.fill(0, i * KN * 16, (i + 1) * KN * 16); }, yuz(i, h, caba = 0) { hal[i] = [h, caba]; }, poz: (i) => son[i], yumruk(i, k) { U.yumruk.value.set(i, k); }, yaziDegis(i, k) { yazi.yeniden(i, k); }, iskelet: (i) => ({ giy: (c) => O.giy(i, c) }),
    guncelle(dt, kam, ekran = 1080, top = null) {
      U.zaman.value += dt; kam.updateMatrixWorld(); F.setFromProjectionMatrix(PM.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); kam.getWorldPosition(KY); const S = [[], [], []], GS = [], BOY = []; leke.basla();
      for (let i = 0; i < n; i++) {
        const c = son[i]; if (!c) continue; const k = c.P[0], e = eski[i]; if (e && dt > 1e-4) { const w = 1 - Math.exp(-dt * 9), v = hiz[i]; let u = 0; for (let a = 0; a < 3; a++) u += (k[a] - e[a]) ** 2; if (Math.sqrt(u) / dt < 13) for (let a = 0; a < 3; a++) { const h = (k[a] - e[a]) / dt, iv = (h - v[a]); v[a] += iv * w; dal[i][a] += (Math.max(-6, Math.min(6, iv * 3)) - dal[i][a]) * w; } } eski[i] = [k[0], k[1], k[2]];
        const v = hiz[i], sur = Math.hypot(v[0], v[2]), y = yuzAdim(yz[i], dt, hal[i][0], Math.max(hal[i][1], kosuCaba(sur))); V.set([y[0], y[1], y[2], y[3]], (i * SUT + 4) * 4); V.set([y[4], sur, 0, 0], (i * SUT + 5) * 4); V.set([-v[0] - dal[i][0], -.35 * v[1], -v[2] - dal[i][2], 0], (i * SUT + 7) * 4);
         
        SF.center.set(k[0], Math.max(.3, k[1]), k[2]); const px = kam.projectionMatrix.elements[5] * ekran * .5 * 1.82 / Math.max(.5, SF.center.distanceTo(KY)), pay = [1.12, 1, .88]; if (kalite === 'tel') { if (F.intersectsSphere(SF)) BOY.push([px, i]); } else if (F.intersectsSphere(SF)) { kad[i] = px > A.yakin * (kad[i] === 0 ? pay[2] : pay[0]) ? 0 : px > A.orta * (kad[i] <= 1 ? pay[2] : pay[0]) ? 1 : 2; S[kad[i]].push(i); if (kad[i] === 2) GS.push(i); } else GS.push(i);
        const u = c.boy || 1; for (const [a, b] of [[12, 13], [20, 21]]) { const p = c.P[a], q = c.P[b], h1 = p[1] - .102 * u, h2 = q[1] - .004, al = Math.max(0, Math.min(h1, h2)), t = T3((h1 - h2) / .12), dx = q[0] - p[0], dz = q[2] - p[2], s = 1 - al / .09; if (s <= 0) continue; const o = .42 + .42 * t; leke.koy(p[0] + dx * o, p[2] + dz * o, Math.atan2(dx, dz), .12 * (1 + al * 3), (.21 - .08 * t) * (1 + al * 2), A.leke * s * s); }
        if (k[1] < .62) { const g = c.P[3], x = (k[0] + g[0]) / 2, z = (k[2] + g[2]) / 2, dx = g[0] - k[0], dz = g[2] - k[2]; leke.koy(x, z, Math.atan2(dx, dz), .26, .30 + Math.hypot(dx, dz) * .6, A.leke * .8 * T3((.62 - k[1]) / .45)); }    
      }
      if (BOY.length) { BOY.sort((a, b) => b[0] - a[0]); BOY.forEach(([px, i], s) => { const pay = (k, h) => px > h * (kad[i] <= k ? .88 : 1.12); kad[i] = s < 2 && pay(0, A.yakin) ? 0 : pay(1, Math.max(70, ekran * .2)) ? 1 : 2;   S[kad[i]].push(i); }); }
      if (top) { const h = Math.max(0, top[1] - .11), s = 1 - h / .5; if (s > 0) leke.koy(top[0], top[2], 0, .10 + h * .12, .10 + h * .12, .45 * s * s, .006); }
      leke.bitir(); yakin.sec(S[0]); ortak.sec(S[1]); uzak.sec(S[2]); if (kalite === 'pc') uzak.golgeSec(GS); sacK.sec(S[0]); for (const k of KD) if (k !== uzak) k.m.visible = k.secili > 0; uzak.m.visible = uzak.secili + uzak.golge > 0; kisiT.needsUpdate = true;
    },
    say: () => ({ yakin: yakin.secili + sacK.secili, orta: ortak.secili, uzak: uzak.secili, toplam: KD.reduce((s, k) => s + k.secili, 0), golge: uzak.golge + (kalite === 'pc' ? yakin.secili + ortak.secili : 0), kisiBasi: { yakin: Math.round((yakin.U + sacK.U) / n), orta: Math.round(ortak.U / n), uzak: Math.round(uzak.U / n) }, cizim: KD.filter((k) => k.secili).length + 1 }), kademe: (i) => kad[i],
    at() { for (const k of KD) { k.g.dispose(); k.m.material.dispose(); } leke.M.geometry.dispose(); leke.M.material.dispose(); for (const t of [yazi, kisiT, yuzT]) t.dispose();   sk.dispose(); grup.removeFromParent(); }
  };
  kisiT.needsUpdate = true; for (let i = 0; i < n; i++) O.gizle(i); return O;
}
