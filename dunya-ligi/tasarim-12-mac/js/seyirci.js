

export const SAHA = { hx: 41.2, z0: -8.5, z1: 113.5, r: 10 }, KOLTUK = 0.52;
export const KAT = [
  { sira: 24, u0: 0, y0: 1.05, en: 0.8, boy: (k) => 0.345 + 0.0045 * k },       
  { sira: 22, u0: 17.4, y0: 13.3, en: 0.8, boy: () => 0.55 }
];
KAT.forEach((k) => { let y = k.y0; k.y = []; for (let i = 0; i < k.sira; i++) { k.y.push(y); y += k.boy(i); } k.son = y; });
const X = SAHA.hx - SAHA.r, Z0 = SAHA.z0 + SAHA.r, Z1 = SAHA.z1 - SAHA.r, P2 = Math.PI / 2;
 
const duz = (ad, ax, az, bx, bz, nx, nz, sek) => { const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L; return { ad, sek, uz: () => L, nokta: (s, u) => [ax + dx * s - nx * u, az + dz * s - nz * u, nx, nz], ara: (u, n) => Array.from({ length: n + 1 }, (_, i) => L * i / n) }; };
const kose = (ad, cx, cz, a0, sek) => ({ ad, sek, uz: (u) => (SAHA.r + u) * P2, nokta: (s, u) => { const a = a0 + s / (SAHA.r + u), c = Math.cos(a), k = Math.sin(a); return [cx + c * (SAHA.r + u), cz + k * (SAHA.r + u), -c, -k]; }, ara: (u, n) => Array.from({ length: n + 1 }, (_, i) => (SAHA.r + u) * P2 * i / n) });
export const PARCA = [
  duz('kale', -X, SAHA.z0, X, SAHA.z0, 0, 1, 5), kose('k1', X, Z0, -P2, 2), duz('sag1', SAHA.hx, Z0, SAHA.hx, 52.5, -1, 0, 4), duz('sag2', SAHA.hx, 52.5, SAHA.hx, Z1, -1, 0, 4), kose('k2', X, Z1, 0, 2),
  duz('uzak', X, SAHA.z1, -X, SAHA.z1, 0, -1, 5), kose('k3', -X, Z1, P2, 2), duz('sol1', -SAHA.hx, Z1, -SAHA.hx, 52.5, 1, 0, 4), duz('sol2', -SAHA.hx, 52.5, -SAHA.hx, Z0, 1, 0, 4), kose('k4', -X, Z0, Math.PI, 2)
];
export const merdivenler = (p, u) => Array.from({ length: p.sek + 1 }, (_, i) => p.uz(u) * i / p.sek);
 
export const AGIZ = { ilk: 9, son: 14, yari: 1.5 }; export const agizVar = (p, i, kat) => kat === 0 && i > 0 && i < p.sek && (p.sek === 2 || i % 2 === 1);
const MER = 0.62;
 
export const depYeri = (p, s, kat) => kat === 0 && ((p.ad === 'kale' && s > p.uz(0) * .6) || p.ad === 'k1' && s < 1e9 && false);
function karma(s) { s |= 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
 
 
export const KISI_PAY = [1.5, .8, 1.5, 1.5, .8, 1.5, .8, .4, .3];
export function yerlesim({ kisi = 9, doluluk = .955, tohum = 7 } = {}) {
  const r = karma(tohum), O = []; let no = 0;
  for (const [kat, K] of KAT.entries()) for (const p of PARCA) {
    const o = { ad: p.ad, kat, L: [] }; let once = [];
    for (let k = 0; k < K.sira; k++) {
      const u = K.u0 + k * K.en + .42, L = p.uz(u), M = merdivenler(p, u), n = Math.floor(L / KOLTUK), pay = (L - n * KOLTUK) / 2, sira = [];
      for (let i = 0; i < n; i++) {
        const s = pay + (i + .5) * KOLTUK; let bos = false; for (let m = 0; m < M.length; m++) { const d = Math.abs(s - M[m]); if (d < MER || (d < AGIZ.yari && k >= AGIZ.ilk && k <= AGIZ.son && agizVar(p, m, kat))) bos = true; }
        if (bos || r() > doluluk) { sira.push(null); continue; }
        const yasak = new Set(); for (const q of [i - 1, i - 2]) if (sira[q]) yasak.add(sira[q].kim); const j = Math.round((s / L) * once.length - .5); for (const q of [j - 1, j, j + 1]) if (once[q]) yasak.add(once[q].kim); if (o.L.length && i < 2 && once.son) yasak.add(once.son);
        let top = 0, kim = -1; for (let q = 0; q < kisi; q++) if (!yasak.has(q)) top += KISI_PAY[q] || 1; { let t = r() * top; for (let q = 0; q < kisi; q++) if (!yasak.has(q)) { kim = q; t -= KISI_PAY[q] || 1; if (t < 0) break; } } const [x, z, bx, bz] = p.nokta(s, u), c = { kim, i, k, s, x: x + (r() - .5) * .06, y: K.y[k], z: z + (r() - .5) * .06, bx, bz, r1: r(), r2: r(), r3: r(), taraf: depYeri(p, s, kat) ? 2 : 1, boy: .94 + r() * .1, no: no++ };
        sira.push(c); o.L.push(c); c.es = 1; c.yan = 0;
      }
      for (let i = 0; i + 1 < n; i += 2) if (sira[i] && sira[i + 1]) { const e = r(); sira[i].es = sira[i + 1].es = e; sira[i].yan = -1; sira[i + 1].yan = 1; }       
      once = sira;
    }
    O.push(o);
  }
  return O;
}
 
export const POZ = ['otur1', 'otur2', 'otur3', 'dur1', 'dur2', 'alkis1', 'alkis2', 'gol1', 'gol2', 'gol3', 'eyvah', 'atki', 'hayret', 'savur'];


export const DURUM_GLSL = `
float karma1(float x) { return fract(sin(x * 12.9898 + 4.1414) * 43758.5453); }
float ayakPay(float taraf, float bz, float kat) { float p = bz > .5 ? .15 : (bz < -.5 ? .11 : .05); if (kat > .5) p = p * .5; if (taraf > 1.5) p = .36; return p; }
float yenik1(float q) { return q < .20 ? 10. : (q < .37 ? 12. : (q < .50 ? 13. : (q < .72 ? 3. : 1.))); }
float yenik2(float q) { return q < .10 ? 10. : (q < .17 ? 12. : (q < .25 ? 13. : (q < .43 ? 3. : (q < .50 ? 4. : (q < .80 ? 1. : 0.))))); }
float kacik(float q) { return q < .19 ? 10. : (q < .33 ? 12. : (q < .42 ? 13. : 3.)); }
float sonuk(float d) { return d > 0. ? smoothstep(3., 6., d) * (1. - smoothstep(13., 22., d)) : 0.; }
float alcak(float m) { return m > 0. ? .42 * (1. - smoothstep(0., .02, m)) : .42; }
vec3 seyirciDurum(float t, vec3 a, float es, float mes, float ayak, float ger, float gB, float gR, float kc, float al) {
  float no = a.x * 61.7 + a.y * 13.3 + a.z * 7.1; float esik = ayak + ger * (.04 + .22 * a.z); float otur = step(esik, a.y); float alc = alcak(esik - a.y);
  float d = t - gB; float gec = .30 + .50 * (.55 * mes + .45 * a.x); float sur = 6.5 + 6.5 * a.y;
  if (d > gec && d < sur) {
    float e = d - gec; float kk = floor((t + a.z * 3.) / (.55 + .6 * a.y)); float c = karma1(kk + no); float poz = 7.;
    if (c > .40) poz = 8.; if (c > .66) poz = 9.; if (c > .86) poz = 11.;
    float zip = .27 * abs(sin(3.14159 * (1.9 + .5 * a.x) * (t + a.z))) * smoothstep(.05, .35, e) * (1. - smoothstep(sur - 2.5, sur, d));
    return vec3(poz, zip - alc * (1. - smoothstep(0., .22, e)), 0.);
  }
  float alk = sur + 4. + 7. * a.z;
  if (d >= sur && d < alk) return vec3(5. + step(.5, fract(t * 3.6 + a.x)), -alc * smoothstep(alk - .3, alk, d), 0.);
  float d2 = t - gR; float kus = sonuk(d2);
  if (d2 > 0. && d2 < 16.) {
    if (es < .16) { float b = .5 + 9. * es, n = 4.2 + 8. * es; float alc2 = alcak(esik * (1. - .7 * sonuk(b + n)) - a.y), alc1 = alcak(esik * (1. - .7 * sonuk(b)) - a.y); if (d2 > b && d2 < b + n) return otur > .5 ? vec3(2., 0., .85) : vec3(4., -alc1 * (1. - smoothstep(0., .26, d2 - b)) - alc2 * smoothstep(b + n - .3, b + n, d2), .85); }
    float bas = .30 + 1.5 * a.x * a.x, s1 = 1.1 + 1.7 * a.y, s2 = 1.8 + 2.8 * a.z; float u = d2 - bas;
    if (es >= .16 && u > 0. && u < s1 + s2) {
      float ik = step(s1, u); float p1 = yenik1(karma1(no + 3.)), p2 = yenik2(karma1(no + 14.)), alc2 = alcak(esik * (1. - .7 * sonuk(bas + s1 + s2)) - a.y); float p = ik > .5 ? p2 : p1, once = ik > .5 ? (p1 > 2.5 ? 0. : .42) : alc, sonra = ik > .5 ? alc2 : (p2 > 2.5 ? 0. : .42), son = ik > .5 ? s2 : s1; u = u - ik * s1; float h = 0.;
      if (p > 2.5) h = -once * (1. - smoothstep(0., .26, u)) - sonra * smoothstep(son - .3, son, u);
      else if (ik < .5 && once < .41 && u < .26) { p = 3.; h = -once - (.42 - once) * smoothstep(0., .26, u); }      /* ayaktaki önce çöker, sonra oturur */
      else if (ik > .5 && sonra < .41 && u > son - .3) { p = 3.; h = -.42 + (.42 - sonra) * smoothstep(son - .3, son, u); }
      if (p == 13. && u > 1.25) p = 3.;
      return vec3(p, h, (karma1(no + 21.) - .5) * 1.3);
    }
  }
  d = t - kc - .12 - .4 * a.x; float ks = 1.6 + 1.5 * a.y;
  if (d > 0. && d < ks && a.z < .62) { float p = kacik(a.z / .62); if (p == 13. && d > .95) p = 3.; return vec3(p, -alc * (1. - smoothstep(0., .2, d) + smoothstep(ks - .3, ks, d)), 0.); }
  if (al > 500.) { /* takımlar sahaya çıkarken (al = 1000 + başlangıç): sırayla ayağa kalkılır; alkış, açılan atkı, el sallama ve bakıp duran karışıktır */
    float e = t - (al - 1000.) - .2 - 2.2 * a.x; if (e > 0. && a.z < .9) { float c = karma1(floor((t + a.z * 5.) / (2.2 + 2.4 * a.y)) + no); float p = c < .40 ? 5. + step(.5, fract(t * 3.6 + a.x)) : (c < .62 ? 11. : (c < .74 ? 8. : 3. + step(.5, karma1(no + 5.)))); return vec3(p, -alc * (1. - smoothstep(0., .3, e)), (karma1(no + 21.) - .5) * .7); }
  }
  d = t - al;
  if (d > .25 + .9 * a.x && d < 3.5 + 3. * a.y && a.z < .7) return vec3(5. + step(.5, fract(t * 3.6 + a.x)), -alc * (1. - smoothstep(0., .25, d - .25 - .9 * a.x) + smoothstep(3.2 + 3. * a.y, 3.5 + 3. * a.y, d)), 0.);
  float kon = floor(t / 8. + es * 13.); float don = es < .7 && karma1(kon + es * 91.) < .16 ? .85 : (karma1(floor(t / 11. + a.x * 9.) + no) - .5) * .5;
  float per = 7. + 9. * a.x; float k = floor(t / per + a.y * 17.); float q = karma1(k + no); float m = esik * (1. - .7 * kus) - a.y;
  if (m > 0.) { float h = -alcak(m); if (q > .92 && kus < .1) return vec3(5. + step(.5, fract(t * 3.4 + a.x)), h, 0.); return vec3(3. + step(.5, karma1(k + no + 5.)), h, don); }
  return vec3(floor(karma1(k + no + 9.) * 2.999), 0., don);
}
`;
 
export function durumJS() {
  const g = DURUM_GLSL.replace(/(?:float|vec3) (\w+)\(([^)]*)\) \{/g, (_, a, p) => `function ${a}(${p.replace(/(float|vec3) /g, '')}) {`).replace(/\bfloat /g, 'let ').replace(/vec3\(/g, 'V3(');
  return new Function('const { sin, abs, floor } = Math, fract = (x) => x - Math.floor(x), step = (e, x) => (x < e ? 0 : 1), smoothstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, V3 = (x, y, z) => [x, y, z];\n' + g + '\nreturn { seyirciDurum, ayakPay };')();
}
