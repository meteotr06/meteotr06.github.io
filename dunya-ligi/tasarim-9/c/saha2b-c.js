

import * as M from '../motor.js?v=271295938438500';

const azMq = matchMedia('(prefers-reduced-motion: reduce)');
const azSec = () => { try { return localStorage.getItem('dl7-hareket'); } catch { return null; } };
const az = () => azSec() === 'sade' || (azSec() !== 'tam' && azMq.matches);

const BOY = 105, EN = 68;
import { sutYolu, sutZ } from '../../js/sut-yolu.js?v=271295938438500';  
const SAKIN = 1.6;  
const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (x) => x * x * (3 - 2 * x);
 
const ONEM = (e) => (e.tur === 'gol' ? 100 : e.tur === 'sut' ? 20 + 60 * (e.xg || 0) : e.tur === 'penalti' ? 70 : e.tur === 'kirmizi' ? 50 : e.tur === 'sari' ? 8 : e.tur === 'korner' ? 6 : e.tur === 'faul' ? 4 : 0);

 
let isci = null, isNo = 0, saklanan = { m2: null, h: null }; const bekler = new Map();
const isciAc = () => {
  if (isci !== null) return isci; const dus = () => { isci = false; const L = [...bekler.values()]; bekler.clear(); L.forEach((f) => f(null)); };
  try { isci = new Worker(new URL('./iz-isci.js?v=271295938438500', import.meta.url), { type: 'module' }); isci.onmessage = (e) => { const f = bekler.get(e.data.no); bekler.delete(e.data.no); if (f) f(e.data.hata ? null : e.data); }; isci.onerror = dus; } catch { dus(); } return isci;
};
 
const topOran = (k, uc) => (uc ? k * (1.3 - .3 * k) : k);  
const izAn = ({ hz, oyuncu, yari }) => ({
  an(yr, sn) {
    const Y = yari[yr - 1], f = kis(sn * hz, 0, Y.n - 1), f0 = Math.floor(f), f1 = Math.min(Y.n - 1, f0 + 1), k = f - f0, N = oyuncu.length, P = Y.poz, oyn = [], fa = Math.max(0, f0 - 1), fb = Math.min(Y.n - 1, f0 + 2);
     
    const k2 = k * k, k3 = k2 * k, w0 = (1 - 3 * k + 3 * k2 - k3) / 6, w1 = (4 - 6 * k2 + 3 * k3) / 6, w2 = (1 + 3 * k + 3 * k2 - 3 * k3) / 6, w3 = k3 / 6;
    for (let i = 0; i < N; i++) { const a = (f0 * N + i) * 2, b = (f1 * N + i) * 2, c = (fa * N + i) * 2, d = (fb * N + i) * 2; if (P[a] < -50) continue; const o = oyuncu[i], ok = P[b] >= -50 && P[c] >= -50 && P[d] >= -50, eg = (j) => (ok ? P[c + j] * w0 + P[a + j] * w1 + P[b + j] * w2 + P[d + j] * w3 : P[a + j]); oyn.push({ id: o.id, ev: o.ev, mevki: o.mevki, x: eg(0), y: eg(1) }); }
    const K = Y.K, n = K.length / 4; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (K[m * 4] <= sn) lo = m; else hi = m; }
    const a = lo * 4, b = Math.min(n - 1, lo + 1) * 4, sure = K[b] - K[a]; let u = sure > 0 ? kis((sn - K[a]) / sure, 0, 1) : 1; if (sure > 7) u = kis((sn - K[a]) / Math.min(sure, 5), 0, 1); else u = topOran(u, K[b + 3]);
    return { top: [K[a + 1] + (K[b + 1] - K[a + 1]) * u, K[a + 2] + (K[b + 2] - K[a + 2]) * u], oyn, ucan: K[b + 3] === 1 && u < 1, sahip: Y.sahip[f0], sahipId: Y.sah[f0] >= 0 ? oyuncu[Y.sah[f0]].id : null };
  } });
const OLAY_ALAN = ['yari', 'sn', 'tur', 'id', 'takim', 'x', 'y', 'x2', 'y2', 'digerId', 'asistId', 'iyi', 'cins', 'vucut', 'sonuc', 'girenId', 'cikanId'];
async function izKur(m2, hz) {
  if (saklanan.m2 === m2) return saklanan.h; const url = new URL(`../../js/hareket2.js?v=${M._ic.DAMGA}`, import.meta.url).href, w = isciAc(); let r = null;
  if (w) r = await new Promise((coz) => {
    const no = ++isNo; bekler.set(no, coz);
    try { w.postMessage({ no, url, hz, m: { ev: m2.ev, oyuncular: m2.oyuncular.map((o) => ({ id: o.id, takim: o.takim, mevki: o.mevki, capa: o.capa, basladi: o.basladi })), olaylar: m2.olaylar.map((e) => { const q = {}; for (const k of OLAY_ALAN) if (e[k] !== undefined) q[k] = e[k]; return q; }) } }); } catch { bekler.delete(no); coz(null); }
  });
  const h = izAn(r || (await import(url)).hareketKur(m2, { hz })); saklanan = { m2, h }; return h;
}

let AKTIF = null;
export function saha2bDur() { if (AKTIF) { AKTIF.bit(); AKTIF = null; } }

 
export function saha2bAc(cv, c, o) {
  saha2bDur();
  let Vr = [[], []], bitti = false, raf = 0, iz = null, Ev = null, Dr = [[], []], seg = null, son = performance.now(), zs = 0, carpan = 1, cizim = null, iste = 0, aliniyor = false;
   
  const izAl = () => {
    const z = ++iste, yavas = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4; aliniyor = true;
     
    return Promise.resolve(M.sahaIz(.02)).then(async (r) => {
      const h = r && await izKur(r.m2, yavas ? 2 : 4); if (z !== iste) return; aliniyor = false; if (bitti || !h) return; iz = { h, m2: r.m2 }; Ev = { 1: r.m2.olaylar.filter((e) => e.yari === 1), 2: r.m2.olaylar.filter((e) => e.yari === 2) };
      Dr = [1, 2].map((yr) => Ev[yr].filter((e) => e.tur === 'sut' && e.sonuc === 'direk' && e.x != null).map((e) => { const ev = e.takim === r.m2.ev, ust = e.y > EN / 2 ? 1 : -1; return { sn: e.sn, x: e.x, y: e.y, v: sutYolu(e, ev).T, gx: ev ? BOY : 0, gy: EN / 2 + 3.66 * ust, dx: ev ? -.94 : .94, dy: .34 * ust }; }));
      Vr = vurKur(); if (!seg) api.dakika(c.t);
    }).catch(() => { if (z === iste) aliniyor = false; });
  };
   
  const yarSon = (yr) => { const L = Ev?.[yr] || []; return L.length ? L[L.length - 1].sn : 45 * 60; };
  const aralik = (t) => { if (t < c.b1) return { yr: 1, a: t * 60, b: t === c.b1 - 1 ? Math.max(t * 60 + 60, yarSon(1)) : t * 60 + 60 }; const u = t - c.b1; return { yr: 2, a: u * 60, b: t === c.dak.length - 1 ? Math.max(u * 60 + 60, yarSon(2)) : u * 60 + 60 }; };
   
   
  const direkYolu = (yr, sn, top) => {
    const e = Dr[yr - 1].find((q) => sn > q.sn && sn < q.sn + q.v + 2.2); if (!e) return top; const g = sn - e.sn; if (g <= e.v) { const u = g / e.v; return [e.x + (e.gx - e.x) * u, e.y + (e.gy - e.y) * u]; }
    const s = g - e.v, r = Math.min(s, 1.4), d = 9 * r - 3.2 * r * r, x = e.gx + e.dx * d, y = e.gy + e.dy * d, f = kis((s - 1.4) / .8, 0, 1); return [x + (top[0] - x) * f, y + (top[1] - y) * f];
  };
   
  const uzakta = (a) => { const p = a.oyn.find((q) => q.id === a.sahipId); return !p || Math.hypot(p.x - a.top[0], p.y - a.top[1]) > 6; };
  const an = (yr, sn) => { const a = iz.h.an(yr, kis(sn, 0, 1e5)), cev = yr === 2, d = (x, y) => (cev ? [BOY - x, EN - y] : [x, y]); const tp = direkYolu(yr, sn, a.top); return { top: d(tp[0], tp[1]), oyn: a.oyn.map((p) => ({ id: p.id, ev: p.ev, kl: p.mevki === 'KL', xy: d(p.x, p.y) })), ucan: a.ucan, sahipId: sn < 4 && uzakta(a) ? null : a.sahipId }; };
   
  const vurKur = () => [1, 2].map((yr) => { const c2 = yr === 2, d = (x, y) => (c2 ? [BOY - x, EN - y] : [x, y]); return Ev[yr].filter((e) => (e.tur === 'pas' || e.tur === 'sut') && e.x != null).map((e) => { const ev = e.takim === iz.m2.ev, sut = e.tur === 'sut', gol = sut && e.sonuc === 'gol', x2 = sut ? (ev ? BOY : 0) : e.x2, sy = sut ? sutYolu(e, ev) : null, y2 = sut ? sy.y : e.y2, uz = Math.hypot(x2 - e.x, y2 - e.y), A = d(e.x, e.y), B = d(x2, y2); return { sn: sut ? e.sn : e.sn - uz / (uz > 30 ? 15 : 11.8), id: e.id, x: A[0], y: A[1], x2: B[0], y2: B[1], uz, sut, gol, ev, kafa: e.vucut === 'kafa', kale: B[0] > 52.5 ? 0 : 1, var: sut ? sy.T : 0, z2: sut ? sy.z : 0, sonuc: sut ? e.sonuc : '', korner: sut && Ev[yr][Ev[yr].indexOf(e) + 1]?.tur === 'korner', yuk: sut ? (s) => sutZ(sy, s) : null }; }); });
  const karis = (A, B, f) => { const m = new Map(A.oyn.map((p) => [p.id, p.xy])); return { top: [A.top[0] + (B.top[0] - A.top[0]) * f, A.top[1] + (B.top[1] - A.top[1]) * f], topSil: 1 - Math.min(1, Math.abs(f - .5) * 2), oyn: B.oyn.map((p) => { const a = m.get(p.id); return a ? { ...p, xy: [a[0] + (p.xy[0] - a[0]) * f, a[1] + (p.xy[1] - a[1]) * f] } : p; }), sahipId: f < .5 ? A.sahipId : B.sahipId }; };
  const simdi = () => {
    if (!iz || !seg) return null; const g = zs - seg.t0, hz = (seg.b - seg.a) / seg.dur; const sn = g <= seg.dur ? seg.a + Math.max(0, g) * hz : Math.min(seg.b + (seg.tas || 0), seg.b + (g - seg.dur) * hz);
    seg.sn = sn; const B = an(seg.yr, sn), f = seg.once && seg.blend ? kis(g / seg.blend, 0, 1) : 1; return f >= 1 ? B : karis(seg.once, B, yum(f));
  };
   
  const topZ = (yr, sn) => { const L = Ev?.[yr]; if (!L) return 0; let zS = 0; for (const e of L) { if (e.sn < sn - 2 || e.sn > sn + 6) continue;
    if (e.tur === 'pas' && (e.cins === 'orta' || e.cins === 'uzun')) { const d = Math.hypot(e.x2 - e.x, e.y2 - e.y), D = d / (d > 30 ? 15 : 11.8), u = (sn - e.sn + D) / D; if (u > 0 && u < 1) return 4 * u * (1 - u) * (e.cins === 'uzun' ? Math.min(8, d * .18) : Math.min(5, 1.4 + d * .1)); }
    if (e.tur === 'sut' && sn > e.sn) zS = sutZ(sutYolu(e, e.takim === iz.m2.ev), sn - e.sn); } return zS; };
   
  const ileri = (yr, sn) => { const k = cv.clientWidth < cv.clientHeight ? .5 : .6; let x = 0, y = 0; for (const u of [.5, 1, 1.5]) { const q = an(yr, sn + k * u).top; x += q[0] / 3; y += q[1] / 3; } return [x, y]; };
  const ciz = () => { const A = simdi(); if (A) cizim = A; o.cizer.kare(A, { hazir: !!iz, z: A && !A.topSil ? topZ(seg.yr, seg.sn) : 0, sn: seg ? seg.sn : 0, yr: seg ? seg.yr : 1, ucan: !!(A && A.ucan), vur: seg ? Vr[seg.yr - 1] : [], olay: seg && Ev ? Ev[seg.yr] : [], ileri: A ? ileri(seg.yr, seg.sn) : null }); };
   
  const segKur = (s) => { const e = seg; s.kanca = (s.kanca || []).sort((a, b) => a[0] - b[0]); s.sn = s.a; seg = s; if (e && e.bitince) { const f = e.bitince; e.bitince = null; f(false); } };
   
  const gecis = (kes, ms) => { if (!kes) return { once: null, blend: 0 }; const sert = o.cizer.kesim && o.cizer.kesim(); return sert || !cizim || !ms ? { once: null, blend: 0 } : { once: cizim, blend: ms }; };
  const kancaBak = () => {
    const g = seg; if (!g) return; while (seg === g && g.kanca.length && g.kanca[0][0] <= g.sn + 1e-6) g.kanca.shift()[1]();
    if (seg !== g || !g.bitince || zs - g.t0 < g.dur) return; while (seg === g && g.kanca.length) g.kanca.shift()[1](); if (g.bitince) { const f = g.bitince; g.bitince = null; f(true); }
  };
   
  let cizSon = -1e9, bekZ = 0;
   
  const tel = matchMedia('(pointer: coarse)').matches, ARALIK = tel ? ((navigator.deviceMemory || 8) <= 4 ? 30 : 15.5) : 10.5;
  const kare = (t) => {
    if (bitti) return; if (!cv.isConnected) { api.bit(); if (AKTIF === api) AKTIF = null; return; }
    const dt = kis(t - son, 0, 250); son = t; if (!document.hidden && !(o.dur && o.dur())) zs += dt * carpan;
    const bek = !!(o.dur && o.dur()); if (t - cizSon >= (bek ? 500 : ARALIK)) { cizSon = t; ciz(); } kancaBak(); if (az()) raf = 0; else if (bek) bekZ = setTimeout(() => { raf = requestAnimationFrame(kare); }, 250); else raf = requestAnimationFrame(kare);  
  };
   
   
  const varis = (ol) => { const L = Ev ? [...Ev[1], ...Ev[2]] : [], e = L.find((q) => q.tur === 'sut' && Math.abs(q.sn - ol.sn) < .06 && (ol.x == null || q.x === ol.x)); return sutYolu(e || { sn: ol.sn, x: ol.x, y: ol.y, sonuc: ol.tip === 'sut0' ? 'blok' : 'gol' }, e ? e.takim === iz.m2.ev : ol.s === 0).T; };
  const api = {
    varis,
     
    hazir() { if (M.sahaIzBayat() || (!iz && !aliniyor)) { izAl(); return false; } return !!iz && !aliniyor; },
     
    dakika(t, p = {}) {
      if (!iz) { if (!aliniyor) izAl(); ciz(); return; }
      if (t < 0) { segKur({ yr: 1, a: 0, b: .001, t0: zs, dur: 1 }); ciz(); return; }
      const R = aralik(t), uz = R.b - R.a, ms = Math.max(120, p.ms || M.dakikaMs(c)), W = p.tam ? uz : kis(ms / 1000 * SAKIN, Math.min(4, uz), uz), L = (Ev[R.yr] || []).filter((e) => e.sn >= R.a && e.sn < R.b), e = L.reduce((m, x) => (ONEM(x) > (m ? ONEM(m) : 0) ? x : m), null);
      const once = seg && seg.yr === R.yr ? seg.sn : -1e9; let a = p.tam ? R.a : e ? kis(e.sn - W * .7, R.a, Math.max(R.a, R.b - W)) : once >= R.a - 3 && once <= R.b - W ? Math.max(R.a, once) : Math.max(R.a, R.b - W);
      const b = Math.min(R.b, a + W), kes = Math.abs(a - once) > .6, kanca = (p.kanca || []).slice(), hz = (b - a) / (ms / 1000); let zk = -1e9;
      if (o.an && !p.tam) { const x = (Ev[R.yr] || []).filter((q) => q.sn <= a && q.sn > a - 20 && o.an(t, q, 1)).pop(); if (x) { zk = a; kanca.push([a, () => o.an(t, x)]); } }
      if (o.an) for (const x of L) { if (x.sn < a || x.sn > b) continue; const z = x.sn + (x.tur === 'sut' ? sutYolu(x, x.takim === iz.m2.ev).T : .05); if ((z - zk) / hz < 1.7 || !o.an(t, x, 1)) continue; zk = z; kanca.push([z, () => o.an(t, x)]); }
      segKur({ yr: R.yr, a, b, t0: zs, dur: ms, ...gecis(kes, Math.min(380, ms * .3)), tas: p.tam ? 0 : Math.min(2, R.b - b), kanca });
      if (az()) { seg.t0 = zs - seg.dur; ciz(); const s = seg.kanca.pop(); if (s) s[1](); seg.kanca = []; }
    },
     
    oynat(ol, p = {}) {
      if (bitti || !iz || ol?.sn == null) return Promise.resolve(false);
      const yr = ol.yr || (ol.t < c.b1 ? 1 : 2), k0 = p.once ?? 6, k1 = p.sonra ?? 2.5, hz = (k0 + k1) / (p.ms || 6800); let sn = ol.sn;
      if (p.korner) { const kim = ol.s ? iz.m2.dep : iz.m2.ev, v = Ev[yr].find((e) => e.sn > ol.sn + 4 && e.takim === kim && (e.tur === 'pas' || e.tur === 'sut')); if (!v || v.sn > ol.sn + 80) return Promise.resolve(false); sn = v.sn; }
       
      const eski = seg && seg.yr === yr && !p.tekrar ? seg.sn : -1e9, a0 = Math.max(0, sn - k0), a = eski > a0 && eski < sn - Math.min(1.2, k0) ? eski : a0, b = sn + k1, kes = Math.abs(a - eski) > .6;
      return new Promise((coz) => {
        segKur({ yr, a, b, t0: zs, dur: (b - a) / hz, ...gecis(kes, p.tekrar ? 0 : 380), tas: p.tekrar ? 0 : 2.5, kanca: (p.kanca || []).map(([z, f]) => [sn + z, f]), bitince: coz });
        if (az()) { const s = seg; s.t0 = zs - s.dur; ciz(); while (s.kanca.length) s.kanca.shift()[1](); setTimeout(() => { if (s.bitince) { const f = s.bitince; s.bitince = null; f(!bitti); } }, Math.min(1400, p.ms || 1400)); }
      });
    },
     
    gec() { if (seg && seg.bitince) seg.t0 = Math.min(seg.t0, zs - seg.dur); },
    hiz(x) { carpan = x; },
    durum: () => ({ hazir: !!iz && !aliniyor && !M.sahaIzBayat(), isci: !!isci, karisim: !!(seg?.once && seg.blend && zs - seg.t0 < seg.blend), yr: seg?.yr ?? null, sn: seg?.sn ?? null, pencere: seg ? [seg.a, seg.b] : null, akti: seg ? kis((zs - seg.t0) / seg.dur, 0, 9) : null, zs, oyuncu: cizim?.oyn?.length ?? 0, top: cizim?.top ?? null, sahip: cizim?.sahipId ?? null, ekran: o.cizer.ekran(), cizer: o.cizer.durum() }),
    bit() { bitti = true; cancelAnimationFrame(raf); clearTimeout(bekZ); if (seg && seg.bitince) { const f = seg.bitince; seg.bitince = null; f(false); } },
  };
  AKTIF = api; izAl(); raf = requestAnimationFrame(kare); return api;
}
