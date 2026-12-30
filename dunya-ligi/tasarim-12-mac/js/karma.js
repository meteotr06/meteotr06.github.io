

import { UST, BACAK, DUR, qx, qt, qv, qara, top3, cik, kat, bir, karis, kis, ikiKemik, dizYon, qe } from './iskelet.js?v=210180800431376'; import { havuzKur, havuzAdim, Esle, ara, HIZLAR } from './esle.js?v=210180800431376';
const GS = 0.44, KEM = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]]))), USTG = [1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17], UZ = { sol: [10, 11, 12, 13], sag: [18, 19, 20, 21] }, T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, sar = (a) => Math.atan2(Math.sin(a), Math.cos(a));
let HV = null;  
function* acAdim(buf) {
  const v = new DataView(buf); if (v.getUint32(0, true) !== 0x325a5648) return buf; const n = v.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), I = new Int16Array(buf, 8 + n), OL = Float32Array.from({ length: 94 }, (_, i) => (i < 3 ? 1 : i < 6 ? 1e-4 : 1 / 32767)), K = {}; let top = 0; for (const ad in h.klip) { const k = h.klip[ad], m = k.a === 2 ? k.n * 2 - 1 : k.n; K[ad] = { n: m, yer: top, dongu: k.dongu, kaynak: k.kaynak }; top += m * 96; }
  const F = new Float32Array(top); for (const ad in K) { const k = h.klip[ad], c = K[ad]; yield; OL[0] = OL[1] = 1 / k.o[0]; OL[2] = 1 / k.o[1]; for (let f = 0; f < c.n; f++) { const i = k.a === 2 ? f >> 1 : f, ara_ = k.a === 2 && f & 1, o = c.yer + f * 96, r = (j) => k.yer + Math.max(0, Math.min(k.n - 1, j)) * 95, a = r(i - 1), b = r(i), d = r(i + 1), e = r(i + 2); for (let z = 0; z < 94; z++) F[o + z] = (ara_ ? (-I[a + z] + 9 * I[b + z] + 9 * I[d + z] - I[e + z]) / 16 : I[b + z]) * OL[z]; for (let q = 6; q < 94; q += 4) { const m = 1 / Math.hypot(F[o + q], F[o + q + 1], F[o + q + 2], F[o + q + 3]); for (let z = 0; z < 4; z++) F[o + q + z] *= m; } const x = I[b + 94]; F[o + 94] = x & 1; F[o + 95] = x >> 1; } }
  let bas = JSON.stringify({ fps: 60, gen: 96, klip: K }); const u = new TextEncoder(); while (u.encode(bas).length % 4) bas += ' '; const B = u.encode(bas), R = new Uint8Array(8 + B.length + F.byteLength); new DataView(R.buffer).setUint32(4, B.length, true); R.set(B, 8); R.set(new Uint8Array(F.buffer), 8 + B.length); return R.buffer;
}
const bitir = (g) => { let r; do r = g.next(); while (!r.done); return r.value; }, ac = (b) => bitir(acAdim(b));
 
export async function havuzYavas(buf, pay = 6) { const kos = async (g) => { let u = performance.now(), r; for (;;) { r = g.next(); if (r.done) return r.value; if (performance.now() - u > pay) { await new Promise((c) => setTimeout(c)); u = performance.now(); } } }; HV = await kos(havuzAdim(await kos(acAdim(buf)), { agirlik: { yol: 4 } })); return HV.say; }
export const havuzVer = (buf) => { HV = buf ? havuzKur(ac(buf), { agirlik: { yol: 4 } }) : null; return HV && HV.say; }; export const havuzVar = () => !!HV;
 
export function topsuz(A, id, D) {
  if (!HV || id === 'hakem' || A.kaleci?.id === id || A.kisiler.find((k) => k.id === id)?.gorev === 'kaleci' || A.J?.seremoni) return []; const [t0, t1] = A.sure, gol = A.olaylar.find((o) => o.tur === 'gol')?.t ?? 1e9, ol = A.olaylar.filter((o) => o.kim === id), L = []; let a = null; const h = .1;
  for (let t = t0; t <= t1 + h; t += h) { let u = t <= t1 && t < gol - .5 && !ol.some((o) => o.t > t - (o.kafa ? 1.9 : 1.1) && o.t < t + (o.kafa ? 2.4 : 2)); if (u) { const d = D(t), p = d.iz(t - .1), q = d.iz(t + .1), v = Math.hypot(q[0] - p[0], q[1] - p[1]) / .2; if (d.ust && d.ust.w > 0) u = false; else if (v > 7.3) u = false; else if (v > 2.6 && Math.abs(sar(Math.atan2(q[0] - p[0], q[1] - p[1]) - d.iz(t)[2])) > 1.05) u = false; } if (u && a === null) a = t; if (!u && a !== null) { if (t - a > 2) L.push([a, t]); a = null; } }
  return L;
}
export function pozKaris(p, q, w) {  
  const G = [qara(p.G[0], q.G[0], w)], P = [karis(p.P[0], q.P[0], w)]; for (const i of USTG) { const u = UST[i]; P[i] = top3(P[u], qv(G[u], KEM[i])); G[i] = qx(G[u], qara(qx(qt(p.G[u]), p.G[i]), qx(qt(q.G[u]), q.G[i]), w)); }
  for (const y of ['sol', 'sag']) { const [i, j, k, l] = UZ[y], kal = (P[i] = top3(P[0], qv(G[0], KEM[i]))), h = karis(p.P[k], q.P[k], w), yn = bir(cik(h, kal)), dn = cik(karis(p.P[j], q.P[j], w), kal), ic = dn[0] * yn[0] + dn[1] * yn[1] + dn[2] * yn[2], r = ikiKemik(BACAK[y], kal, h, bir(dizYon(cik(dn, kat(yn, ic)), yn, karis(qv(p.G[i], [0, 0, 1]), qv(q.G[i], [0, 0, 1]), w))), .05, .004); G[i] = r.G1; G[j] = r.G2; P[j] = top3(kal, qv(G[i], KEM[j])); P[k] = top3(P[j], qv(G[j], KEM[k])); G[k] = qara(p.G[k], q.G[k], w); G[l] = qara(p.G[l], q.G[l], w); P[l] = top3(P[k], qv(G[k], KEM[l])); } return { ...p, G, P };
}
 
const yonu = (g) => 2 * Math.atan2(g[1], g[3])  , egri = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)], yonsuz = (g) => qx(egri(-yonu(g)), g), KOPUK = .42, DV = { tut: .85, w: 12, don: 8, dus: 12, ust: .05 };
const kutup = (k, f) => { const m = Math.hypot(...k), w = T3((m - .01) / .04); return bir(top3(kat(k, w / (m || 1)), kat(f, 1 - w))); };  
function ayakKoy(p, y, h, G2) { const [i, j, k, l] = UZ[y], P = p.P, G = p.G, kal = P[i], yn = bir(cik(P[k], kal))  , dn = cik(P[j], kal), ic = dn[0] * yn[0] + dn[1] * yn[1] + dn[2] * yn[2], r = ikiKemik(BACAK[y], kal, h, kutup(cik(dn, kat(yn, ic)), qv(G[i], [0, 0, 1])), .05, .004), uc = qx(qt(G[k]), G[l]); G[i] = r.G1; G[j] = r.G2; P[j] = top3(kal, qv(G[i], KEM[j])); P[k] = top3(P[j], qv(G[j], KEM[k])); G[k] = G2; G[l] = qx(G2, uc); P[l] = top3(P[k], qv(G[k], KEM[l])); }
 
export const CEVIK = { al: .105, egil: .24, kol: .30, once: [.95, .4], sonra: [.3, .75] };
export function alcal(p0, m) {
  const p = { ...p0, P: p0.P.slice(), G: p0.G.slice() }, P = p.P, G = p.G, f = qv(G[0], [0, 0, 1]), n = Math.hypot(f[0], f[2]) || 1, sagY = [f[2] / n, 0, -f[0] / n], il = [f[0] / n, 0, f[2] / n], E = qe(sagY, CEVIK.egil * m), g = [P[13], P[21]], gG = [G[12], G[20]];
  P[0] = [P[0][0] - il[0] * .05 * m, P[0][1] - CEVIK.al * m, P[0][2] - il[2] * .05 * m];
  for (const i of USTG) { const u = UST[i]; P[i] = top3(P[u], qv(G[u], KEM[i])); const kol = i >= 7 && i <= 9 ? 1 : i >= 15 ? -1 : 0; let q = i === 5 ? G[i] : i === 1 ? qx(qe(sagY, CEVIK.egil * m * .5), G[i]) : kol ? G[i] : qx(E, G[i]); if (kol) q = qx(qe(il, kol * CEVIK.kol * m), q); G[i] = q; }
  for (const y of ['sol', 'sag']) { P[UZ[y][0]] = top3(P[0], qv(G[0], KEM[UZ[y][0]])); ayakKoy(p, y, p0.P[UZ[y][2]], p0.G[UZ[y][2]]); }
  return p;
}
export class Karma {
  constructor(g, son, D, aralik, { tohum = 0, sira = 0 } = {}) { this.g = g; this.gson = son; this.D = D; this.A = aralik; this.e = new Esle(HV, { tohum, ayar: { basisPay: .25, ucusPay: 1.2, ...(globalThis.KARMA_AYAR || {}) } }); this.sira = sira; this._t = null; this.kip = null; this.bl = null; this.poz = null; this.once = null; this.fr = null; this.say = { gecis: 0 }; }
  get t() { return this._t; } set t(v) { this._t = v; if (v === null) { this.fr = null; this.kip = null; this.bl = null; this.poz = null; this.once = null; this.g.t = null; } }
  get ol() { return this.g.ol; }
  get kf() { return this.g.kf; }
  get ayak() { const s = (y, i) => { const a = () => !!this.g.ayak[y].bas, b = () => !!(this.e.ay && this.e.ay[i].kil); return { bas: this.bl ? a() && b() && Math.hypot((this.g.f?.[y]?.k?.x ?? 99) - this.e.ay[i].L[0], (this.g.f?.[y]?.k?.z ?? 99) - this.e.ay[i].L[2]) < .02 : this.kip === 'e' ? b() : a() }; }; return { sol: s('sol', 0), sag: s('sag', 1) }; }
  esleBas(t, d) { const e = this.e, H = HV; e.t = null; e.basla(t, d.iz); e.araT = (this.sira % 6) / 60; if (!this.poz) return; const w = H.w, q = e.q, n = this.poz, o = this.once || n, dt = this.dt || 1 / 30, C = Math.cos(e.yaw), S = Math.sin(e.yaw), don = (x, z) => [C * x - S * z, S * x + C * z]; e.sorgu(t, d.iz); [13, 21, 0].forEach((k, j) => { const a = n.P[k], b = o.P[k], r = don(a[0] - e.x, a[2] - e.z), v = don((a[0] - b[0]) / dt, (a[2] - b[2]) / dt); if (j < 2) { q[12 + j * 3] = r[0] * w[12 + j * 3]; q[13 + j * 3] = a[1] * w[13 + j * 3]; q[14 + j * 3] = r[1] * w[14 + j * 3]; } q[18 + j * 3] = v[0] * w[18 + j * 3]; q[19 + j * 3] = (a[1] - b[1]) / dt * w[19 + j * 3]; q[20 + j * 3] = v[1] * w[20 + j * 3]; });
    const A = this.g.ayak, [i] = ara(H, q, (A.sol.bas ? 1 : 0) + (A.sag.bas ? 2 : 0), 1.5); if (i >= 0) { e.c = H.K[H.ID[i * 3]]; e.f = H.ID[i * 3 + 1]; e.r = HIZLAR[H.ID[i * 3 + 2]]; }
      [[A.sol, 13], [A.sag, 21]].forEach(([f, k], j) => { if (f.bas) { const L = this.poz.P[k].slice(); e.ay[j] = { kil: true, L, x: [0, 0, 0], v: [0, 0, 0], on: null, cik: L.slice() }; } }); }
  govdeBas(t, d) { const g = this.g, f0 = g.k.faz; let en = 1e9, ne = f0; for (let i = 0; i < 6; i++) { g.k.faz = (f0 + i / 6) % 1; g.t = null; g.adim(0, d); const p = this.gson(), m = [12, 20].reduce((s, k) => s + Math.hypot(p.P[k][0] - this.poz.P[k][0], (p.P[k][1] - this.poz.P[k][1]) * 1.5, p.P[k][2] - this.poz.P[k][2]), 0); if (m < en) { en = m; ne = g.k.faz; } } g.k.faz = ne; g.t = null; g.adim(0, d); g.k.faz = f0; for (const [y, j, k] of [['sol', 0, 13], ['sag', 1, 21]]) { const F = g.f[y], S = this.e.ay[j]; if (F && F.k && S.kil && Math.hypot(F.k.x - S.L[0], F.k.z - S.L[2]) < .35) { F.k.x = S.L[0]; F.k.z = S.L[2]; } } }
  devir(p, yeni, dt, eski = yeni, w = 1) { let kalan = 0;
    for (const y of ['sol', 'sag']) { const f = this.fr[y], [, , k, l] = UZ[y], A = yeni.P[k], hav = Math.min(A[1] + f.x[1] - .102, yeni.P[l][1] + f.x[1] - .02), m = Math.hypot(f.x[0], f.x[2]), q = Math.max(T3(hav / DV.ust), m > KOPUK ? .4 : 0);
      if (f.bas) {   if (w < DV.tut && Math.min(eski.P[k][1] + f.b.x[1] - .102, eski.P[l][1] + f.b.x[1] - .02) < .012) { f.x = top3(cik(eski.P[k], A), f.b.x); f.a = sar(yonu(eski.G[k]) - yonu(yeni.G[k]) + f.b.a); } else f.bas = false; }
      if (!f.bas) { const e = Math.exp(-DV.w * q * dt); f.x[0] *= e; f.x[2] *= e; f.a *= Math.exp(-DV.don * q * dt); f.x[1] *= Math.exp(-DV.dus * dt); }
      ayakKoy(p, y, top3(A, f.x), qx(egri(sar(yonu(yeni.G[k]) + f.a)), qara(yonsuz(eski.G[k]), yonsuz(yeni.G[k]), w))  ); kalan = Math.max(kalan, Math.hypot(...f.x), Math.abs(f.a) * .15); } if (!this.bl && kalan < .001) this.fr = null; }
  adim(dt, d) {
    const t = d.t, ic = this.A.some(([a, b]) => t >= a - 1e-6 && t < b - GS), eD = this.eD || (this.eD = (x) => ({ t: x.t, iz: x.iz, bak: x.bak, olaylar: null })); this.dt = dt || 1 / 30;
    if (this.kip === null) { this.kip = ic ? 'e' : 'g'; if (ic) { this.poz = null; this.esleBas(t, d); } } else if (!this.bl && ic !== (this.kip === 'e')) { if (ic) this.esleBas(t, d); else this.govdeBas(t, d); this.bl = { t, yon: ic ? 'e' : 'g', ilk: true }; this.say.gecis++; }
    const eli = this.kip === 'e' || this.bl, gli = this.kip === 'g' || this.bl; let pe = null, pg = null; if (eli) pe = this.e.adim(dt, eD(d)); if (gli) { if (!(this.bl && this.bl.yon === 'g' && this.bl.ilk)) this.g.adim(dt, d); pg = this.gson(); } let p = pe || pg;
    if (this.bl) { const ilk = this.bl.ilk, yeni = this.bl.yon === 'e' ? pe : pg, eski = this.bl.yon === 'e' ? pg : pe; if (ilk) { const f0 = this.fr; this.fr = {}; for (const y of ['sol', 'sag']) { const k = UZ[y][2], f = f0?.[y] || { x: [0, 0, 0], a: 0 }; this.fr[y] = { x: top3(cik(eski.P[k], yeni.P[k]), f.x), a: sar(yonu(eski.G[k]) - yonu(yeni.G[k]) + f.a), b: { x: f.x.slice(), a: f.a }, bas: true }; } }
      this.bl.ilk = false; const w = T3((t - this.bl.t + dt) / GS), v = this.bl.yon === 'e' ? w : 1 - w; p = pozKaris(pg, pe, v); this.devir(p, yeni, dt, eski, w); if (w >= 1) { this.kip = this.bl.yon; this.bl = null; } } else if (this.fr) { p = { ...p, P: p.P.slice(), G: p.G.slice() }; this.devir(p, p, dt); }
    this.once = this.poz; this.poz = p; this._t = t; let m = 0; for (const c of this.cevik || []) m = Math.max(m, T3((t - c + CEVIK.once[0]) / (CEVIK.once[0] - CEVIK.once[1])) * (1 - T3((t - c - CEVIK.sonra[0]) / (CEVIK.sonra[1] - CEVIK.sonra[0])))); return (this.cikti = m > .002 ? alcal(p, m) : p);
  }
}
