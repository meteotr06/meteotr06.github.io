/* GUNUN SAATI: gokyuzu, gunes ve golge rengi tek yerden. Gok, hava saciliminin (Rayleigh + Mie, ozon sogurmasi) sayisal toplamindan hesaplanir; bulutlar CC0 gok fotografindan alinir ve yeni gunese gore yeniden boyanir.
   Gunes yukseklikleri ve parlaklik olcegi (poz) OYUN KARARI; sacilim katsayilari yayimlanmis standart degerler (deniz seviyesi: 5,8 / 13,5 / 33,1 x 1e-6 1/m). gun: fotografin kendisi, 73'teki isik */
import * as THREE from "three";
const D2 = Math.PI / 180;
/* az: gunesin yonu (0 kuzey, 90 dogu). gunR: gunese dik beyaz yuzeye dusen isik, gokR: golgedeki isik (oglen duz zemindeki toplam yaklasik 1) */
export const SAAT = {
  ikindi: { ad: "İkindi", yuk: 19, az: 262, gunR: [1.34, .92, .53], gokR: [.058, .082, .130], pus: 1 / 15300, gok: 1, gece: 0, isik: 0xffd2a0, guc: 3.5, yer: [.26, .225, .19], poz: .92, dolgu: 3.6 },
  gun: { ad: "Öğle", yuk: 0, az: 0, gunR: [1.01, .89, .70], gokR: [.30, .34, .42], pus: 1 / 19000, /* 91: mavi ve koyu pusla birlikte */ /* 88: 15300 yuksekten bakinca butun sehri beyazlatiyordu; acik havada gorus (OYUN KARARI) */ gece: 0, isik: 0xfff0dc, guc: 3.2, yer: [.34, .335, .31], poz: .9, dolgu: 1.5 },
  batim: { ad: "Gün batımı", yuk: 3.2, az: 284, gunR: [1.15, .50, .18], gokR: [.066, .066, .095], pus: 1 / 12800, gok: .9, gece: .55, isik: 0xff9a55, guc: 2.7, yer: [.14, .11, .10], poz: 1, dolgu: 2.6 },
  gece: { ad: "Gece", yuk: 42, az: 160, gunR: [.085, .105, .150], gokR: [.026, .036, .062], pus: 1 / 15300, gok: .07, gece: 1, isik: 0xa8bee8, guc: 3.4, yer: [.10, .085, .07], poz: 1, dolgu: 8 }
};
const BR = [5.8e-6, 13.5e-6, 33.1e-6], BO = [.65e-6, 1.881e-6, .085e-6], BM = 9e-6, HR = 8000, HM = 1200, RY = 6371000, RA = RY + 60000, G = .78;
function boyu(y, dy) { const b = y * dy; return -b + Math.sqrt(Math.max(0, b * b - (y * y - RA * RA))); }
/* gunese dogru gecirgenlik; h: yukseklik, mu: gunes yonu ile yukarinin kosinusu */
function gecir(h, mu, O) { const y = RY + h, L = boyu(y, mu), n = 8, ds = L / n; let r = 0, m = 0, o = 0; const b = y * mu; if (b < 0 && y * y - b * b < RY * RY && h > 0) { O[0] = O[1] = O[2] = 0; return O; } for (let i = 0; i < n; i++) { const t = (i + .5) * ds, k = Math.sqrt(y * y + t * t + 2 * y * t * mu) - RY; r += Math.exp(-k / HR) * ds; m += Math.exp(-k / HM) * ds; o += Math.max(0, 1 - Math.abs(k - 25000) / 15000) * ds; } for (let i = 0; i < 3; i++) O[i] = Math.exp(-(BR[i] * r + BM * 1.1 * m + BO[i] * o)); return O; }
/* gok isimasi: yon (dx, dy, dz), gunes g -> [r, g, b] (gunes isigi 1) */
function gokIsi(d, g, O) {
  const dy = Math.max(.004, d[1]), y = RY + 2, L = Math.min(boyu(y, dy), 400000), n = 20, mu = d[0] * g[0] + d[1] * g[1] + d[2] * g[2], pR = .0597 * (1 + mu * mu), pM = .1194 * (1 - G * G) * (1 + mu * mu) / ((2 + G * G) * Math.pow(1 + G * G - 2 * G * mu, 1.5)), T = [0, 0, 0]; let r = 0, m = 0, o = 0; O[0] = O[1] = O[2] = 0;
  for (let i = 0, t0 = 0; i < n; i++) { const t1 = L * Math.pow((i + 1) / n, 2.2), ds = t1 - t0, t = (t0 + t1) / 2; t0 = t1; const R = Math.sqrt(y * y + t * t + 2 * y * t * dy), h = R - RY, eR = Math.exp(-h / HR) * ds, eM = Math.exp(-h / HM) * ds; r += eR; m += eM; o += Math.max(0, 1 - Math.abs(h - 25000) / 15000) * ds; const ms = (y * g[1] + t * mu) / R; gecir(h, ms, T);
    for (let k = 0; k < 3; k++) { const A = Math.exp(-(BR[k] * (r - eR / 2) + BM * 1.1 * (m - eM / 2) + BO[k] * o)); O[k] += A * (T[k] * (BR[k] * eR * pR + BM * eM * pM) + .028 * (T[k] * .5 + .5 * Math.max(0, g[1]) + .012) * (BR[k] * eR + BM * eM)); /* ikinci terim: cok kez sacilan isik (yaklasik) */ } } return O;
}
/* 89: oglen gok fotografinin ufku krem beyaz; Istanbul'un havadan fotograflarinda ufuk mavi gri. Yalniz ufka yakin satirlar boyanir (yukseklik ~20 dereceye kadar), gerisi fotografin kendisi. Miktar goz karari */
function ufukMavi(h0) { const W = h0.W, H = h0.H, fh = THREE.DataUtils.fromHalfFloat, yh = THREE.DataUtils.toHalfFloat, v = new Uint16Array(h0.veri); for (let y = 0; y < H; y++) { const el = (.5 - (y + .5) / H) * Math.PI; if (el > .42 || el < -.05) continue; const k = Math.exp(-Math.pow(Math.max(0, el) / .20, 1.5)); for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, r = fh(v[o]), g = fh(v[o + 1]), m = fh(v[o + 2]), l = .2126 * r + .7152 * g + .0722 * m; if (l > 4) continue; const p = k * .85, q = (1 - .30 * k) / (1 + .55 * k * l); v[o] = yh((r * (1 - p) + l * .66 * p) * q); v[o + 1] = yh((g * (1 - p) + l * 1.01 * p) * q); v[o + 2] = yh((m * (1 - p) + l * 1.62 * p) * q); } } return { ...h0, veri: v }; }
/* h0: hdrCoz ciktisi (fotograf). Doner: ayni bicim, yeni gokle */
export function gokYap(h0, ad) {
  const S = SAAT[ad]; if (ad === "gun") return ufukMavi(h0); const W = h0.W, H = h0.H, fh = THREE.DataUtils.fromHalfFloat, yh = THREE.DataUtils.toHalfFloat, out = new Uint16Array(W * H * 4), e = S.yuk * D2, bo = (S.az - 90) * D2;
  const g = [Math.cos(e) * Math.cos(bo), Math.sin(e), Math.cos(e) * Math.sin(bo)], u0 = h0.gunes.u, v0 = h0.gunes.v, uN = bo / (2 * Math.PI) + .5, kay = Math.round((u0 - uN) * W), gGece = ad === "gece", gH = gGece ? [g[0], g[1], g[2]] : g;
  /* kaba izgara: ufka yakin satirlar sik */
  const A = 128, B = 40, K = new Float32Array((A + 1) * (B + 1) * 3), O = [0, 0, 0]; let top = 0, ag = 0;
  for (let j = 0; j <= B; j++) { const el = Math.PI / 2 * Math.pow(j / B, 1.7); for (let i = 0; i <= A; i++) { const lo = (i / A - .5) * 2 * Math.PI; gokIsi([Math.cos(el) * Math.cos(lo), Math.sin(el), Math.cos(el) * Math.sin(lo)], gH, O); const o = (j * (A + 1) + i) * 3; K[o] = O[0]; K[o + 1] = O[1]; K[o + 2] = O[2]; if (i < A && j < B) { const w = Math.cos(el) * Math.pow((j + .5) / B, .7); top += (O[0] * .2126 + O[1] * .7152 + O[2] * .0722) * w; ag += w; } } }
  const olc = .30 * S.gok / (top / ag), T = gecir(0, g[1], [0, 0, 0]), tm = Math.max(T[0], .02), gr = [1, T[1] / tm, T[2] / tm].map((x) => Math.pow(x, ad === "ikindi" ? 1 : .75)), PA = new Float32Array(3), lum = (r, q, b) => .2126 * r + .7152 * q + .0722 * b;
  /* gunesin cevresi: bulutlarin arkadan aydinlanan kenari parlar */
  const cg = gGece ? .05 : ad === "batim" ? .85 : 1.0, sat = Math.cos(.55 * D2), r0 = new Float32Array(W * 2);
  for (let i = 0; i < W; i++) { const lo = ((i + .5) / W - .5) * 2 * Math.PI; r0[i * 2] = Math.cos(lo); r0[i * 2 + 1] = Math.sin(lo); }
  const lon0 = (u0 - .5) * 2 * Math.PI, el0 = (.5 - v0) * Math.PI, g0 = [Math.cos(el0) * Math.cos(lon0), Math.sin(el0), Math.cos(el0) * Math.sin(lon0)], bir = yh(1), alt = S.yer.map(yh);
  let rs = 7; const rast = () => (rs = (rs * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let y = 0; y < H; y++) {
    const el = (.5 - (y + .5) / H) * Math.PI; if (el < -.02) { for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; out[o] = alt[0]; out[o + 1] = alt[1]; out[o + 2] = alt[2]; out[o + 3] = bir; } continue; }
    const ce = Math.cos(el), se = Math.sin(el), f = Math.pow(Math.max(0, el) / (Math.PI / 2), 1 / 1.7) * B, j = Math.min(B - 1, f | 0), q = f - j;
    for (let x = 0; x < W; x++) {
      const a = (x + .5) / W * A, i = Math.min(A - 1, a | 0), p = a - i, k0 = (j * (A + 1) + i) * 3, k1 = k0 + (A + 1) * 3; for (let c = 0; c < 3; c++) PA[c] = ((K[k0 + c] * (1 - p) + K[k0 + 3 + c] * p) * (1 - q) + (K[k1 + c] * (1 - p) + K[k1 + 3 + c] * p) * q) * olc;
      const dx = ce * r0[x * 2], dz = ce * r0[x * 2 + 1], mu = dx * g[0] + se * g[1] + dz * g[2], o = (y * W + x) * 4;
      /* bulut payi: fotografta kirmizi / mavi orani (acik gokte 0,3-0,5, bulutta 0,85+). Fotograftaki gunesin cevresi sayilmaz */
      const x0 = (((x + kay) % W) + W) % W, s = (y * W + x0) * 4, R = fh(h0.veri[s]), Q = fh(h0.veri[s + 1]), Bm = fh(h0.veri[s + 2]), l0 = lum(R, Q, Bm), m0 = ce * r0[x0 * 2] * g0[0] + se * g0[1] + ce * r0[x0 * 2 + 1] * g0[2], ork = Bm > 0 ? R / Bm : 0; let b = Math.min(1, Math.max(0, (ork - .56) / .34)); b *= b * (3 - 2 * b); b *= 1 - Math.min(1, Math.max(0, (m0 - .955) / .03)); b *= .88 * Math.min(1, el / .05);
      if (b > 0) { const pr = Math.min(1.35, l0 / .85), ar = Math.pow(Math.max(0, mu), 6), gu = cg * (.20 + .42 * pr * pr + .9 * ar * (1.2 - Math.min(1, pr))), uf = Math.max(.12, 1 - Math.exp(-el / .16)); for (let c = 0; c < 3; c++) { const cb = gr[c] * gu * .95 * uf + PA[c] * (.55 + .35 * pr) + .02 * S.gok; PA[c] = PA[c] * (1 - b) + (cb * uf + PA[c] * (1 - uf)) * b; } }
      if (gGece) { const kub = Math.exp(-Math.max(0, el) / .07) * .034 + Math.exp(-Math.max(0, el) / .30) * .004 + b * .006 * Math.exp(-Math.max(0, el) / .6); /* sehrin gokteki isik kubbesi */ PA[0] += kub * 1.25; PA[1] += kub * .78; PA[2] += kub * .46; if (b < .25 && el > .10 && rast() > .9990) { const y1 = .04 + .75 * Math.pow(rast(), 7); PA[0] += y1 * .95; PA[1] += y1; PA[2] += y1 * 1.1; } if (mu > .99994) { PA[0] += 5; PA[1] += 5.2; PA[2] += 5.6; } }
      else if (mu > sat) { const dk = Math.min(1, (mu - sat) / (1 - sat) * 6) * (ad === "batim" ? 26 : 60) * (1 - b * .8); for (let c = 0; c < 3; c++) PA[c] += dk * gr[c]; }
      out[o] = yh(PA[0]); out[o + 1] = yh(PA[1]); out[o + 2] = yh(PA[2]); out[o + 3] = bir;
    }
  }
  return { W, H, veri: out, ufuk: h0.ufuk, gunes: { u: uN - Math.floor(uN), v: .5 - e / Math.PI, guc: 1 }, yon: g };
}
