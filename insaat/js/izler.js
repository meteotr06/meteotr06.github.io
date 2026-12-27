import * as T from '../lib/three.module.min.js';
import { MAKINE as M } from '../veri/makine.js';
import { zar, sinir, gurultu } from './hesap.js';
const KURU = [118, 82, 14, 60, .09], ISLAK = [92, 80, 40, 66, .15];
const PX = .02, ADIMI = .19, KABURGA = [-.07, 0, .07], TEMAS = 1.83;
export class Izler {
  constructor(arsa) {
    this.x0 = arsa.x0; this.z0 = arsa.z0; this.w = Math.ceil((arsa.x1 - arsa.x0) / PX / 4) * 4; this.h = Math.ceil((arsa.z1 - arsa.z0) / PX);
    this.v = new Uint8Array(this.w * this.h * 2); this.puruz = new Float32Array(256 * 64); const r = zar(31); for (let i = 0; i < this.puruz.length; i++) this.puruz[i] = r(); this.kaba = new Float32Array(65536); for (let j = 0, k = 0; j < 256; j++) for (let i = 0; i < 256; i++, k++) { const f = Math.min(1, Math.min(i, j) / 40); this.kaba[k] = gurultu(i * .035 + 9, j * .035) * f + gurultu(((i + 256) % 296) * .035 + 9, ((j + 256) % 296) * .035) * (1 - f); }
    this.tablo = Float32Array.from({ length: 64 }, (_, i) => { let q = i / 64; if (q > .5) q -= 1; q *= ADIMI; let g = 0; for (const b of KABURGA) g = Math.max(g, 1 - Math.abs(q - b) / .017); return sinir((Math.abs(q) > .087 ? Math.max(g, .35) : g) * 1.4, 0, 1); });
    const t = this.doku = new T.DataTexture(this.v, this.w, this.h, T.RGFormat, T.UnsignedByteType); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; this.alan = new T.Vector4(this.x0, this.z0, 1 / (this.w * PX), 1 / (this.h * PX)); this.sil();
  }
  gecmis() {
    let x = 0, z = 0, h = 0; for (let i = 0; i < 26; i++) { this.damga(x, z, h, [0, 0], i > 2 && i < 13 ? .3 : 0); x += Math.cos(h) * .45; z += Math.sin(h) * .45; if (i > 1 && h < 1.5) h += .15; }
    const V = this.v, KB = this.kaba; for (let j = 0, k = 1; j < this.h; j++) for (let i = 0; i < this.w; i++, k += 2) if (V[k]) V[k] *= .25 + .75 * sinir((KB[((j >> 1) & 255) * 256 + ((i >> 1) & 255)] - .34) * 4, 0, 1);   for (const [zc, w, g] of [[-6.80, .15, 1], [-4.90, .15, 1], [-6.62, .14, .6], [-4.74, .14, .6]]) for (let j = Math.max(0, Math.floor((zc - w - .05 - this.z0) / PX)); j <= Math.min(this.h - 1, Math.ceil((zc + w + .05 - this.z0) / PX)); j++) for (let i = 0; i < this.w; i++) { const X = i * PX, dz = this.z0 + (j + .5) * PX - zc - .05 * Math.sin(X * .4 + zc), a = Math.abs(dz), k = (j * this.w + i) * 2; if (a > w) continue; const blok = Math.sin(X * 42 + Math.sign(dz) * 1.5 + dz * 9) > -.2 ? 1 : .35, t = Math.min(1, .3 + .9 * KB[(j & 255) * 256 + (i & 255)]) * g; V[k] = 128 - 46 * blok * t; V[k + 1] = Math.max(V[k + 1], 190 * t); }
    this.tekerYolu([[-12.0, -3.4], [-9.0, -3.3], [-6.4, -2.2], [-4.9, -.2], [-4.4, 2.2], [-4.7, 4.4]], 1.42, .095, 34, 3); this.tekerYolu([[-12.0, -4.4], [-8.4, -4.1], [-5.2, -3.0], [-3.8, -.9], [-3.7, 1.6]], 1.42, .095, 24, 5); this.tekerYolu([[-10.4, 3.9], [-7.8, 2.6], [-5.6, 1.4], [-3.7, 1.9], [-2.6, 4.6]], 0, .038, 30, 7);
    this.adimYolu([[-9.3, 3.2], [-9.2, -1.7]], 11, 3); this.adimYolu([[-8.0, 4.2], [-6.2, .4], [-5.6, -3.4], [-6.6, -7.2]], 13, 3); this.adimYolu([[-7.2, 4.1], [-4.0, 1.0], [-3.4, -3.2]], 17, 2);
    this.doku.needsUpdate = true;
  }
  egri(P, f) { const n = P.length; let son = null, yol = 0; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(n - 1, i + 2)], m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / .015); for (let q = 0; q < m; q++) { const t = q / m, h = k => b[k] + .5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k] + t * (3 * (b[k] - c[k]) + e[k] - a[k]))), x = h(0), z = h(1); if (son) { const dx = x - son[0], dz = z - son[1], u = Math.hypot(dx, dz) || 1; yol += u; f(x, z, dx / u, dz / u, yol); } son = [x, z]; } } }
  nokta(x, z, y, g) { const i = Math.floor((x - this.x0) / PX), j = Math.floor((z - this.z0) / PX); if (i < 0 || j < 0 || i >= this.w || j >= this.h) return; const k = (j * this.w + i) * 2; this.v[k] += (y - this.v[k]) * g; this.v[k + 1] = Math.max(this.v[k + 1], 190 * g); }
  tekerYolu(P, en, w, der, no) { const KB = this.kaba, r = zar(no); this.egri(P, (x, z, dx, dz, s) => { for (const t of en ? [-en / 2, en / 2] : [0]) for (let a = -w - .04; a <= w + .04; a += PX * .7) { const X = x - dz * (t + a), Z = z + dx * (t + a), kb = KB[(Math.floor(Z / PX) & 255) * 256 + (Math.floor(X / PX) & 255)], b = Math.abs(a), sil = sinir((kb - .30) * 3.2, 0, 1), dis = Math.sin((s + b * .7) * 70 + (a > 0 ? 1.6 : 0)) > -.1 ? 1 : .45; if (b > w) this.nokta(X, Z, 128 + 13 * r(), .35 * sil); else this.nokta(X, Z, 128 - der * dis * (.8 + .3 * r()), (.25 + .7 * sil)); } }); }
  adimYolu(P, no, kez) { const r = zar(no), KB = this.kaba; for (let q = 0; q < kez; q++) { let son = r() * .3, sol = 1; const ka = (r() - .5) * .5, L = q & 1 ? [...P].reverse() : P; this.egri(L, (x, z, dx, dz, s) => { if (s - son < .62 + .16 * r()) return; son = s; sol = -sol; const X = x - dz * (ka + sol * .10), Z = z + dx * (ka + sol * .10), ac = sol * .14, c = dx * Math.cos(ac) - dz * Math.sin(ac), e = dz * Math.cos(ac) + dx * Math.sin(ac), gu = .30 + .6 * r(); for (let u = -.14; u <= .15; u += .012) for (let v = -.052; v <= .052; v += .012) { const ta = u > -.02, b = ta ? Math.hypot((u - .055) / .098, v / .050) : Math.hypot((u + .092) / .046, v / .038); if (b > 1) continue; const px = X + c * u - e * v, pz = Z + e * u + c * v, kb = KB[(Math.floor(pz / PX) & 255) * 256 + (Math.floor(px / PX) & 255)]; this.nokta(px, pz, 128 - (22 + 16 * (Math.sin(u * 210) > 0 ? 1 : 0)) * gu, .8 * sinir((kb - .22) * 3, .1, 1)); } }); } }
  sil() { for (let i = 0; i < this.v.length; i += 2) { this.v[i] = 128; this.v[i + 1] = 0; } this.doku.needsUpdate = true; this.son = null; this.sayi = 0; }
  adim(o) {
    const p = o.palet || [0, 0], S = this.son; if (!S) { this.son = { x: o.mx, z: o.mz, h: o.mh, p: [...p] }; return false; }
    const d = Math.hypot(o.mx - S.x, o.mz - S.z), dh = Math.abs(o.mh - S.h); const durdu = !o.vy && !o.wy; if (durdu ? d < .004 && dh < .002 : d < .10 && dh < .035) return false;   const kay = sinir(dh * 2 / (d + dh * 2 + 1e-6), 0, 1);
    this.damga(o.mx, o.mz, o.mh, p, kay); this.son = { x: o.mx, z: o.mz, h: o.mh, p: [...p] }; this.doku.needsUpdate = true; this.sayi++; return true;
  }
  damga(mx, mz, mh, p, kay) {
    const c = Math.cos(mh), s = Math.sin(mh), yE = M.palet.pabuc / 2, V = this.v, W = this.w, H = this.h, [cok, kab, tasY, tasK, tas] = this.camur ? ISLAK : KURU, KB = this.kaba, TS = this.tablo;
    for (let t = 0; t < 2; t++) { const w0 = (t ? 1 : -1) * M.palet.iz / 2, cx = mx - w0 * s, cz = mz + w0 * c, R = Math.hypot(TEMAS, yE + tas);
      const i0 = Math.max(0, Math.floor((cx - R - this.x0) / PX)), i1 = Math.min(W - 1, Math.ceil((cx + R - this.x0) / PX)), j0 = Math.max(0, Math.floor((cz - R - this.z0) / PX)), j1 = Math.min(H - 1, Math.ceil((cz + R - this.z0) / PX));
      for (let j = j0; j <= j1; j++) { const z = this.z0 + (j + .5) * PX - cz; for (let i = i0; i <= i1; i++) { const x = this.x0 + (i + .5) * PX - cx, u = x * c + z * s, w = -x * s + z * c, a = Math.abs(w); if (Math.abs(u) > TEMAS || a > yE + tas) continue; const k = (j * W + i) * 2, n = this.puruz[(j & 63) * 256 + (i & 255)];
        if (a > yE) {
          const y = 128 + (tasY + tasK * kay) * (1 - (a - yE) / tas) * (.35 + n) * (.5 + KB[((j * 3) & 255) * 256 + ((i * 3) & 255)]); if (V[k] < y && V[k + 1] < 200) V[k] = y; V[k + 1] = Math.max(V[k + 1], 90 * (1 - (a - yE) / tas)); continue; }
        const q = (u + p[t]) / ADIMI, g = TS[((q - Math.floor(q)) * 64) | 0];
        const uc = sinir((TEMAS - Math.abs(u)) / .22, 0, 1)  , tut = sinir(-.05 + 1.35 * KB[(j & 255) * 256 + (i & 255)], .12, 1), y = Math.max(0, cok - kab * g * tut + (n - .5) * 16); V[k] += (y - V[k]) * (1 - .55 * kay) * uc; V[k + 1] = Math.max(V[k + 1], (110 + 145 * tut * (.8 + .2 * n)) * uc); } } }
  }
}
