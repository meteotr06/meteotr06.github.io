

import { sutYolu } from '../../js/sut-yolu.js?v=27256664412702';
import { atakKur, topParca } from './yol.js?v=27256664412702';
import { dogalKubik } from './egri.js?v=27256664412702';
import { bosTopKur } from './bostop.js?v=27256664412702';
import { kutla, hakemAc } from './kutlama.js?v=27256664412702';
import { kapan, kaptiran } from './sahiplik.js?v=27256664412702';
const SARILMA = false;  
const BOY = 105, EN = 68, G = 9.81, R = .11;
const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (x) => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); }, uz = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), yv = (x, n = 3) => +x.toFixed(n);
const SIYIR = { ara: .5, sure: 1 };  
const SEKME = .6;  
const AY = { once: 13, enAz: 5.5, tepe: 7.8, ivme: 4.2, surme: 6.3, adim: .62, sonra: 2.4 };  

 
export function anlar(m, enCok = 12) {
  const L = m.olaylar, S = [];
  L.forEach((e, i) => { if (e.tur !== 'sut') return; const gol = e.sonuc === 'gol' || e.sonuc === 'kendiKalesine', x = e.xg || 0; const onem = gol ? 1000 : e.cins === 'penalti' ? 900 : (e.sonuc === 'direk' ? 300 : e.sonuc === 'kurtaris' ? 100 : e.sonuc === 'auta' ? 60 : 0) + 400 * x; if (onem > 60) S.push({ i, yari: e.yari, sn: e.sn, dk: e.dk, tur: gol ? 'gol' : e.sonuc, onem }); });
  return S.sort((a, b) => b.onem - a.onem).filter((a, k) => k < enCok || a.onem >= 900).sort((a, b) => a.yari - b.yari || a.sn - b.sn);
}

 
function izYer(iz, yr) {
  const Y = iz.yari[yr - 1], N = iz.oyuncu.length, P = Y.poz, hz = iz.hz;
  return (n, sn) => {
    const f = kis(sn * hz, 0, Y.n - 1), f0 = Math.floor(f), k = f - f0, q = [Math.max(0, f0 - 1), f0, Math.min(Y.n - 1, f0 + 1), Math.min(Y.n - 1, f0 + 2)].map((c) => (c * N + n) * 2);
    if (P[q[1]] < -50) return null; const w = [(1 - k) ** 3 / 6, (4 - 6 * k * k + 3 * k ** 3) / 6, (1 + 3 * k + 3 * k * k - 3 * k ** 3) / 6, k ** 3 / 6], tam = q.every((c) => P[c] > -50);
    return [0, 1].map((j) => (tam ? q.reduce((s, c, z) => s + P[c + j] * w[z], 0) : P[q[1] + j]));
  };
}

 
export const tacMi = (L, k) => { const e = L[k]; if (e.tur !== 'pas' || !(e.y <= 1.2 || e.y >= 66.8) || e.x < 1.5 || e.x > 103.5) return false; for (let j = k - 1; j >= 0 && j > k - 6; j--) { const o = L[j]; if (o.yari !== e.yari) return false; if (o.tur === 'korner' || o.tur === 'faul' || o.tur === 'ofsayt') return false; if (o.x == null) continue; const y = o.y2 ?? o.y; return e.sn - o.sn >= 12 && Math.min(y, 68 - y) <= 3 && (y < 34) === (e.y < 34); } return false; };
 
 
export const CALIM = { enAz: 2.4, enCok: 12, gelis: 4.6, giris: 4.3, cikis: 5.1, yan: 1.15, adim: .42 };
function duraklar(m, i, cev, tam = false) {
  const L = m.olaylar, s = L[i], D = [], koy = (o) => { const c = cev(o.x, o.y); D.unshift({ ...o, x: c[0], y: c[1] }); };
  koy({ sn: s.sn, id: s.id, x: s.x, y: s.y, tur: 'sut' });
  for (let k = i - 1; k >= 0; k--) {
    const e = L[k], once = s.sn - e.sn; if (e.yari !== s.yari || once > (tam ? 240 : 45)) break;
    if (['gol', 'devre', 'basla', 'ikinciYari', 'penalti'].includes(e.tur)) break;
    if (tam && e.tur === 'sut') break;  
    if (e.x == null || e.sn > D[0].sn) continue;
    if (e.tur === 'pas') {
      const d = Math.hypot(e.x2 - e.x, e.y2 - e.y), u = d / (d > 30 ? 15 : 11.8); if (e.takim === s.takim && e.iyi && e.digerId) { if (D[0].id !== e.digerId || uz(cev(e.x2, e.y2), [D[0].x, D[0].y]) > .4 || D[0].tur !== 'sut') koy({ sn: e.sn, id: e.digerId, x: e.x2, y: e.y2, tur: 'kontrol' }); else D[0].tek = true;  
        koy({ sn: e.sn - u, id: e.id, x: e.x, y: e.y, tur: 'pas', kime: e.digerId, cins: e.cins }); }
      else if (e.takim !== s.takim) {   if (tam && !e.iyi) { const g = L.slice(k + 1, k + 4).find((q) => q.id && q.takim === s.takim && q.yari === s.yari && q.x != null); if (g && Math.hypot(g.x - e.x2, g.y - e.y2) < 3 && (D[0].id !== g.id || uz(cev(g.x, g.y), [D[0].x, D[0].y]) > .8)) koy({ sn: Math.min(g.sn, D[0].sn - .05), id: g.id, x: g.x, y: g.y, tur: 'kontrol' }); } break; } else break;
      if (tam && e.bas) break;  
      if (tacMi(L, k) && D.length > 1 && D[0].id === e.id) { D.shift(); break; }  
    } else if (['kapma', 'kesme', 'hava', 'uzaklastirma'].includes(e.tur) && e.takim === s.takim) { if (!(tam && L[k - 1]?.takim === s.takim && L[k - 1].tur === 'pas' && L[k - 1].iyi) && ((e.tur === 'hava' && havaTopu(L, k, D, cev)) || (e.tur === 'uzaklastirma' && uzakKafa(L, k, D, cev)))) break; { const c = L[k - 1], g = L[k - 2]; koy({ sn: e.sn, id: e.id, x: e.x, y: e.y, tur: 'kapma', ...(!globalThis.KAPMA_KAPALI && !tam && e.tur === 'kapma' && c?.tur === 'calim' && !c.iyi && c.digerId === e.id && g?.tur === 'pas' && g.iyi && g.digerId === c.id && g.yari === e.yari && D[0].id === e.id && D[0].tur === 'pas' && !D[0].kafa ? { kap: { sur: c.id, ver: g.id, sn: c.sn, g: cev(g.x, g.y) } } : {}) }); } break; }
    else if (e.tur === 'calim' && e.takim === s.takim && e.id === D[0].id) { const c = cev(e.x, e.y), z = !globalThis.CALIM_KAPALI && e.iyi && e.digerId && !D[0].cal && ['pas', 'sut'].includes(D[0].tur) && !D[0].kafa && uz(c, [D[0].x, D[0].y]) >= CALIM.enAz && uz(c, [D[0].x, D[0].y]) <= CALIM.enCok; koy({ sn: e.sn, id: e.id, x: e.x, y: e.y, tur: 'surme', ...(z ? { cal: e.digerId } : {}) }); }
    else if (e.tur === 'faul' || e.tur === 'korner' || e.tur === 'ofsayt') break;
  }
   
  for (let k = 0; k < D.length - 1; k++) { const a = D[k], b = D[k + 1]; if (a.tur === 'pas' || a.tur === 'gelen' || a.id === b.id || uz([a.x, a.y], [b.x, b.y]) < 1.5) continue; const u = uz([a.x, a.y], [b.x, b.y]) / 11.8, ara = Math.max(a.sn + .3, b.sn - u); D.splice(k + 1, 0, { sn: ara, id: a.id, x: a.x, y: a.y, tur: 'pas', kime: b.id, ek: true }); if (b.tur !== 'sut') D.splice(k + 2, 0, { sn: b.sn, id: b.id, x: b.x, y: b.y, tur: 'kontrol' }); }
   
  for (let k = 0; k < D.length - 2; k++) { const a = D[k], b = D[k + 1], c = D[k + 2], o = D[k - 1]; if (!b.cal) continue; if (a.id !== b.id || a.tur === 'pas' || uz([a.x, a.y], [b.x, b.y]) > 1.2) { if (a.id !== b.id) delete b.cal; continue; }
    const n = uz([b.x, b.y], [c.x, c.y]) || 1; let q = null; for (const L of [CALIM.gelis, 3.4, 2.4]) { const p = [b.x - (c.x - b.x) / n * L, b.y - (c.y - b.y) / n * L]; if (p[0] > 1.5 && p[0] < 103.5 && p[1] > 1.5 && p[1] < 66.5 && (!o || o.id === a.id || uz(p, [o.x, o.y]) >= 5)) { q = p; break; } } if (q) { a.x = q[0]; a.y = q[1]; } else delete b.cal; }
   
  for (let k = tam ? 1 : 0; k < D.length - 1; k++) { const a = D[k], b = D[k + 1]; if (a.tur === 'pas' || a.id !== b.id || uz([a.x, a.y], [b.x, b.y]) > .8) continue; const h = D[k + 2] ? [D[k + 2].x, D[k + 2].y] : [BOY, EN / 2], n = uz([b.x, b.y], h) || 1; a.x = kis(b.x - (h[0] - b.x) / n * 2, 1, 104); a.y = kis(b.y - (h[1] - b.y) / n * 2, 1, 67); }
  if (D[0]?.kap) kapmaKur(D); return D;
}

 
export const KAPMA = { gelis: 4.4, hiz: 4.1 };
function kapmaKur(D) {
  const a = D[0], q = a.kap, G = q.g, n = uz(G, [a.x, a.y]); if (n < 6 || n > 42) { delete a.kap; return; }
  let ux = -.6 + .4 * (a.x - G[0]) / n, uy = .4 * (a.y - G[1]) / n; const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m; const b = D[1], c = D[2]; if (b && c && b.id === a.id) {   const l = uz([b.x, b.y], [c.x, c.y]) || 1, h = [(c.x - b.x) / l, (c.y - b.y) / l]; if (h[0] * ux + h[1] * uy > -.5) { const y = h[0] * -uy + h[1] * ux > 0 ? 1 : -1; a.x = kis(b.x + uy * y * 1.8, 1.5, 103.5); a.y = kis(b.y - ux * y * 1.8, 1.5, EN - 1.5); } } const p = [a.x - ux * KAPMA.gelis, a.y - uy * KAPMA.gelis];
  if (p[0] < 1.5 || p[0] > 103.5 || p[1] < 1.5 || p[1] > EN - 1.5 || uz(p, G) < 5) { delete a.kap; return; }
  q.u = [ux, uy]; D.unshift({ sn: q.sn - .9 - uz(p, G) / 11.8, id: q.ver, x: G[0], y: G[1], tur: 'pas', kime: q.sur }, { sn: q.sn - .9, id: q.sur, x: p[0], y: p[1], tur: 'kontrol', tut: KAPMA.gelis / KAPMA.hiz });
}



export const HAVA = { pas: [4, 17], gelen: [9, 46], uz: .3 };
function havaTopu(L, k, D, cev) {
  if (globalThis.KAFA_KAPALI) return false; const e = L[k], a = D[0], b = D[1]; if (!a || !b || a.tur !== 'pas' || a.id !== e.id) return false; const B = cev(e.x, e.y); if (uz(B, [a.x, a.y]) > .5) return false;
  const P = [b.x - a.x, b.y - a.y], d = Math.hypot(...P); if (d < HAVA.pas[0] || d > HAVA.pas[1]) return false;
  let g = null; for (let j = k - 1; j >= Math.max(0, k - 5) && !g; j--) { const q = L[j]; if (q.yari === e.yari && q.x != null && q.takim !== e.takim && e.sn - q.sn < 6 && (q.tur === 'pas' || q.tur === 'uzaklastirma')) g = q; } if (!g) return false;
  const G = cev(g.x, g.y), f = uz(G, B); if (f < HAVA.gelen[0] || f > HAVA.gelen[1] || ((B[0] - G[0]) * P[0] + (B[1] - G[1]) * P[1]) / (f * d) > .55) return false;  
  a.kafa = true; a.rakip = e.digerId; D.unshift({ sn: e.sn - 1.6, id: g.id, x: G[0], y: G[1], tur: 'gelen' }); return true;
}

 
export const UZAK = { pas: [8, 22], gelen: [14, 46] };
function uzakKafa(L, k, D, cev) {
  if (globalThis.KAFA_KAPALI || globalThis.UZAK_KAPALI) return false; const e = L[k], b = D[0], g = L[k - 1]; if (!b || b.id === e.id || b.tur !== 'pas' || b.kafa || b.kap) return false;
  if (!g || g.tur !== 'pas' || g.iyi || g.takim === e.takim || g.yari !== e.yari || g.x == null || e.sn - g.sn > 2) return false;
  const B = cev(e.x, e.y), G = cev(g.x, g.y), P = [b.x - B[0], b.y - B[1]], d = Math.hypot(...P), f = uz(G, B); if (d < UZAK.pas[0] || d > UZAK.pas[1] || f < UZAK.gelen[0] || f > UZAK.gelen[1]) return false;
  if (((B[0] - G[0]) * P[0] + (B[1] - G[1]) * P[1]) / (f * d) > .3 || B[0] < 1.5 || B[1] < 1.5 || B[1] > EN - 1.5) return false;
  const u = d / 13; D.unshift({ sn: e.sn - 1.6, id: g.id, x: G[0], y: G[1], tur: 'gelen' }, { sn: e.sn, id: e.id, x: B[0], y: B[1], tur: 'pas', kime: b.id, kafa: true, uzak: true }, { sn: Math.min(b.sn - .3, e.sn + u), id: b.id, x: b.x, y: b.y, tur: 'kontrol' }); return true;
}

 
function kafaOrta(D, m, i, cev, KIM, yer0, huc) {
  const e = m.olaylar[i], st = D[D.length - 1]; let N = D.slice(0, -1); while (N.length && N[N.length - 1].id === st.id && N[N.length - 1].tur !== 'pas') N.pop();
  const son = N[N.length - 1]; if (son && son.tur === 'pas' && son.id !== st.id && uz([son.x, son.y], [st.x, st.y]) > 5 && uz([son.x, son.y], [st.x, st.y]) < 48  ) { son.kime = st.id; return [...N, { ...st, kafa: true }]; }
  const kose = e.cins === 'korner', y = st.y < EN / 2 ? (kose ? .86 : 7) : (kose ? EN - .86 : EN - 7), x = kose ? BOY - .28 : kis(st.x - 6, 60, 100);
  let id = e.asistId && e.asistId !== e.id && KIM[e.asistId] ? e.asistId : null; if (!id) { let en = 1e9; for (const [o, k] of Object.entries(KIM)) { if (o === e.id || k.h !== huc || k.kaleci) continue; const p = yer0(k.n, e.sn); if (!p) continue; const c = cev(p[0], p[1]), u = uz(c, [x, y]); if (u < en) { en = u; id = o; } } }
  if (!id) throw new Error('kafa golünde ortalayacak oyuncu yok');
  return [{ sn: e.sn - 1.6, id, x, y, tur: 'pas', kime: st.id, cins: e.cins, ek: true }, { ...st, kafa: true }];
}

 


export const TASIMA = { hemen: .24, sur: .40, enAz: 3, enCok: 8.5 };
function cesitle(D, tohum) {
  if (globalThis.TASIMA_KAPALI) return D; for (let k = 1; k < D.length - 1; k++) {
    const a = D[k], b = D[k + 1], o = D[k - 1]; if (a.tur !== 'kontrol' || a.id !== b.id || a.kafa || b.kafa || (b.tur !== 'pas' && b.tur !== 'sut') || uz([a.x, a.y], [b.x, b.y]) > 3) continue;
    const r = karma32(`${tohum}|${k}|${a.id}`), z = karma32(`${a.id}|${tohum}|${k}s`); if (r < TASIMA.hemen) { a.tut = .55 + .3 * z; continue; } if (r >= TASIMA.hemen + TASIMA.sur) { a.tut = 1 + .9 * z; continue; }
    if (D.some((q, j) => q.id === a.id && j < k)) { a.tut = 1 + .9 * z; continue; }  
    const L = TASIMA.enAz + (TASIMA.enCok - TASIMA.enAz) * z, ac = (karma32(`${k}|${a.id}|${tohum}a`) - .5) * 1.3; let x = b.x - Math.cos(ac) * L, y = b.y - Math.sin(ac) * L;
    if (x < 2 || y < 2 || y > EN - 2 || uz([x, y], [o.x, o.y]) < 6) { a.tut = 1 + .9 * z; continue; } a.x = x; a.y = y; a.tut = L / (4 + 1.4 * karma32(`${tohum}h${k}${a.id}`)) + .3;
  } return D;
}
function zamanla(D, yer = null) {
  const T = [0]; const gor = new Set(D.length ? [D[0].id] : []); for (let k = 1; k < D.length; k++) {
    const a = D[k - 1], b = D[k], d = uz([a.x, a.y], [b.x, b.y]), g = b.sn - a.sn; let s;
    if (a.tur === 'gelen') s = Math.max(1.25, d * (1 - HAVA.uz) / 14); else if (a.cal) s = Math.max(.85, d / CALIM.cikis); else if (b.cal && a.id === b.id) s = Math.max(.7, d / CALIM.giris); else if (a.tur === 'pas') s = Math.max(.35, d / (d > 30 ? 17 : d > 16 ? 13.5 : 11.5)); else s = a.tut ? Math.max(a.tut, .55, d / AY.surme) : kis(g, Math.max(.55, d / AY.surme), d / 2.8 + .75);
    if (a.tur === 'pas' && b.kafa) s = Math.max(s, 1.05);  
    if (yer && !gor.has(b.id)) {   gor.add(b.id); const p = yer(b.id); if (p) { const ek = uz(p, [b.x, b.y]) / 6.4 + .35 - (T[k - 1] + s); if (ek > 0) { let j = k; while (j > 0 && D[j - 1].tur === 'pas') j--;   if (j === 0) s += ek; else { for (let q = j; q < k; q++) T[q] += ek; if (j === k) s += ek; } } } }
    T.push(T[k - 1] + s);
     
    for (let j = k - 1; j >= 0; j--) if (D[j].id === b.id) { const gerek = uz([D[j].x, D[j].y], [b.x, b.y]) / 6.6 + (j < k - 1 ? .5 : 0), ek = gerek - (T[k] - T[j]); if (ek > 0) { const A = []; for (let q = j + 1; q <= k; q++) if (D[q - 1].tur !== 'pas') A.push(q); if (!A.length) A.push(k); let top = 0; for (let q = j + 1; q <= k; q++) { if (A.includes(q)) top += ek / A.length; T[q] += top; } } break; }
  } return T;
}



function yumusat(N, kaleci, baglar = [.5, .15, .05, .015, .004, .001]) {
  const n = N.length; if (n < 4) return N; const H = []; for (let i = 0; i < n - 1; i++) H.push(N[i + 1][0] - N[i][0]);
  const S = []; for (let i = 1; i < n - 1; i++) { const a = H[i - 1], b = H[i], c = 2 / (a + b); S.push([i - 1, c / a, -c / a - c / b, c / b, (a + b) / 2]); }
  let en = null; for (const bag of baglar) {
    const M = Array.from({ length: n }, () => new Float64Array(n + 2)); for (let i = 0; i < n; i++) { const w = N[i][3] ? 1e5 : bag; M[i][i] += w; M[i][n] += w * N[i][1]; M[i][n + 1] += w * N[i][2]; }
    for (const [k, a, b, c, g] of S) { const q = [a, b, c]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[k + i][k + j] += q[i] * q[j] * g * .05; }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < Math.min(n, i + 3); j++) { const f = M[j][i] / M[i][i]; if (f) { for (let k = i; k < Math.min(n, i + 3); k++) M[j][k] -= f * M[i][k]; M[j][n] -= f * M[i][n]; M[j][n + 1] -= f * M[i][n + 1]; } }
    const X = Array.from({ length: n }, () => [0, 0]); for (let i = n - 1; i >= 0; i--) for (const e of [0, 1]) { let t = M[i][n + e]; for (let j = i + 1; j < Math.min(n, i + 3); j++) t -= M[i][j] * X[j][e]; X[i][e] = t / M[i][i]; }
    en = N.map((q, i) => [q[0], X[i][0], X[i][1], q[3]]); let hz = 0, iv = 0; for (let i = 0; i < n - 1; i++) hz = Math.max(hz, Math.hypot(X[i + 1][0] - X[i][0], X[i + 1][1] - X[i][1]) / H[i]); for (const [k, a, b, c] of S) iv = Math.max(iv, Math.hypot(a * X[k][0] + b * X[k + 1][0] + c * X[k + 2][0], a * X[k][1] + b * X[k + 1][1] + c * X[k + 2][1]));
    if (hz < (kaleci ? 6 : 8) && iv < 5) break;
  } return en;
}

const secenek = { pas: [.35, .28], sut: [.41, .17], kontrol: [.48, .12], surme: [.50, .12], kapma: [.45, .10] };

 
export function farkOnce(m, i, takim) { const L = m.olaylar, v = L.some((e) => e.tur === 'gol'); let f = 0; for (let k = 0; k < i; k++) { const e = L[k]; if (v ? e.tur === 'gol' : e.tur === 'sut' && (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine')) f += e.takim === takim ? 1 : -1; } return f; }
 
export const kaleciCikar = (m, i) => { const e = m.olaylar[i]; return e.yari === 2 && e.sn >= 2700 && farkOnce(m, i, e.takim) === -1; };
const disariYolu = (e) => { const d = Math.hypot(e.disari.x - e.x, e.disari.y - e.y), hiz = 12.5; return { x: e.disari.x, y: e.disari.y, z: R, hiz, T: d / hiz, yer: true }; };


export const ESLIK = { enAzSurme: 1.2, uzak: 6, yan: .66, geri: .06, yanAlt: .60, yanUst: .75, sure: [.8, 2], hiz: 7.8, ivme: 4.5, pay: .5, enAzHiz: 1.2 };
const karma32 = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
 
function cozYol(O, Q, W, h, serbestBas, serbestSon) {
  const n = O.length, M = Array.from({ length: n }, () => new Float64Array(n + 2));
  for (let i = 0; i < n; i++) { const w = W[i]; M[i][i] += w; M[i][n] += w * Q[i][0]; M[i][n + 1] += w * Q[i][1]; }
  const d = [1, -2, 1].map((x) => x / (h * h)); for (let k = 1; k < n - 1; k++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[k - 1 + a][k - 1 + b] += d[a] * d[b] * h * 4;
  for (const i of [...(serbestBas ? [] : [0, 1]), ...(serbestSon ? [] : [n - 2, n - 1])]) { M[i][i] += 1e7; M[i][n] += 1e7 * O[i][0]; M[i][n + 1] += 1e7 * O[i][1]; }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < Math.min(n, i + 3); j++) { const f = M[j][i] / M[i][i]; for (let k = i; k < Math.min(n, i + 3); k++) M[j][k] -= f * M[i][k]; M[j][n] -= f * M[i][n]; M[j][n + 1] -= f * M[i][n + 1]; }
  const X = Array.from({ length: n }, () => [0, 0]); for (let i = n - 1; i >= 0; i--) for (const e of [0, 1]) { let t = M[i][n + e]; for (let j = i + 1; j < Math.min(n, i + 3); j++) t -= M[i][j] * X[j][e]; X[i][e] = t / M[i][i]; }
  return X;
}
const DENE = []; for (const ag of [120, 30]) for (const Tg of [2.8, 5, 1.4]) for (const Tc of [2.8, 5, 1.4]) DENE.push([Tg, Tc, ag]);
export function eslikKur(J, say = {}) {
  J.temas = []; if (globalThis.TEMAS_KAPALI) return J; if (J.bag?.disari || J.bag?.cins === 'penalti') return J;
  const [t0, t1] = J.sure, V = J.top.dokunuslar, ts = J.bag?.sutT ?? t1, duran = /serbest|frikik|korner/.test(J.bag?.cins || ''), KS = J.kaleci?.id;
   
  const B = []; for (let k = 0; k < V.length;) { const id = V[k].kim; if (!id) { k++; continue; } let j = k; while (V[j].tur !== 'pas' && V[j].tur !== 'sut' && V[j + 1] && V[j + 1].kim === id) j++; const son = V[j].tur === 'pas' || V[j].tur === 'sut' ? V[j].t : (V[j + 1] ? V[j + 1].t : V[j].t); B.push({ id, a: V[k].t, b: Math.min(son, ts, t1), ilk: k }); k = j + 1; }
  let A = null; const SP = new Map(), YER = (id, t) => { const p = SP.get(id).yer(t); return { x: p[0], y: p[1] }; };
  for (const S of B) {
    if (S.b - S.a < .8 - 1e-6 || S.id === KS || (duran && S.ilk === 0) || V[S.ilk].tur === 'bekle' || (J.kapma || []).some((q) => [q.sur, q.kapan].includes(S.id) && q.t > S.a - 1.5 && q.t < S.b + 1.5) || (J.calim || []).some((q) => q.sur === S.id && q.t > S.a - .1 && q.t < S.b + .1)) continue;
    if (!A) { A = hakemAc(bosTopKur(kutla(J)))  ; for (const k of A.kisiler) SP.set(k.id, dogalKubik(k.yol, k.son === 'dur')); } const d = S.id, h = .1;
    const duz = (t) => { let x = 0, y = 0, g = 0; for (let j = -6; j <= 6; j++) { const e = Math.exp(-j * j / 8), p = YER(d, kis(t + j * .1, t0, t1)); x += p.x * e; y += p.y * e; g += e; } return [x / g, y / g]; };
    const u0 = duz(S.a), u1 = duz(S.b); const hizO = uz(u0, u1) / (S.b - S.a), hizli = hizO > 2.6;   if (hizO < ESLIK.enAzHiz || (!hizli && S.b - S.a < ESLIK.enAzSurme - 1e-6)) continue;  
    say.aday = (say.aday || 0) + 1; if (karma32(`${J.bag?.yari}|${Math.round(J.bag?.sn || 0)}|${J.bag?.id}|${d}|${Math.round(S.a * 10)}`) >= (hizli ? .85 : ESLIK.pay)) continue; if (hizli) say.hizliAday = (say.hizliAday || 0) + 1; say.secilen = (say.secilen || 0) + 1;
    const c1u = Math.min(S.b - .05, t1 - .3), boy_ = Math.min(ESLIK.sure[1], c1u - S.a); if (boy_ < ESLIK.sure[0]) continue;
    const rakipler = J.kisiler.filter((k) => k.takim !== 'hakem' && k.takim !== d[0] && k.gorev !== 'kaleci' && !(J.kayan || []).some((q) => q.id === k.id) && !(J.yatan || []).some((q) => q.id === k.id) && J.sarilan?.id !== k.id);
    let sonuc = null;
    for (const sure of [boy_, 1.4, 1.1, .85]) { if (sonuc || sure > boy_ + 1e-9) continue;
      for (const kay of [1, .5, 0]) { if (sonuc) break; const c1 = c1u - (c1u - sure - S.a) * (1 - kay), c0 = c1 - sure; if (c0 < t0 + .1) continue;
        const orta = duz((c0 + c1) / 2), o1 = duz((c0 + c1) / 2 + .1), o0 = duz((c0 + c1) / 2 - .1), vx = o1[0] - o0[0], vy = o1[1] - o0[1], vm = Math.hypot(vx, vy) || 1, yan = (-vy / vm) * (BOY - orta[0]) + (vx / vm) * (EN / 2 - orta[1]) >= 0 ? 1 : -1;
        const hedef = (t) => { const p = duz(t), a = duz(t - .15), b = duz(t + .15), x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1; return [p[0] - y / m * yan * ESLIK.yan - x / m * ESLIK.geri, p[1] + x / m * yan * ESLIK.yan - y / m * ESLIK.geri]; };
        const q0 = hedef(c0), ad = rakipler.map((k) => { const p = YER(k.id, c0), s = YER(d, c0); return { k, m: Math.hypot(p.x - s.x, p.y - s.y), h: Math.hypot(p.x - q0[0], p.y - q0[1]) }; }).filter((q) => q.m <= (hizli ? 10 : ESLIK.uzak)).sort((a, b) => a.h - b.h).slice(0, hizli ? 5 : 3);
        for (const { k } of ad) { if (sonuc) break;
          for (const [Tg, Tc, ag] of DENE) { if (sonuc) break; {
            const tA = Math.max(t0, c0 - Tg), tB = Math.min(t1, c1 + Tc); const bs = tA <= t0 + 1e-6, ss = tB >= t1 - 1e-6;   if ((!bs && c0 - tA < .6) || (!ss && tB - c1 < .25)) continue;
            if (V.some((v) => v.kim === k.id && v.t > tA - .35 && v.t < tB + .35) || J.temas.some((q) => q.rakip === k.id && q.bas - 3 < tB && q.bitis + 3 > tA)) continue;
            const n = Math.round((tB - tA) / h) + 1, hh = (tB - tA) / (n - 1), T = Array.from({ length: n }, (_, i) => tA + i * hh), O = T.map((t) => { const p = YER(k.id, t); return [p.x, p.y]; });
            const Q = T.map((t, i) => (t >= c0 - .1 && t <= c1 + .05 ? hedef(t) : O[i])), W = T.map((t) => (t >= c0 - .1 && t <= c1 + .05 ? ag : (bs && t < c0) || (ss && t > c1) ? .4 : .03)), X = cozYol(O, Q, W, hh, bs, ss);
            const N = X.map((p, i) => [yv(T[i], 4), yv(p[0]), yv(p[1])]).filter((_, i) => i % 2 === 0 || i === n - 1); if (N.length > 2 && N[N.length - 1][0] - N[N.length - 2][0] < .12) N.splice(N.length - 2, 1);
            const yol = [...k.yol.filter((q) => q[0] < tA - .12), ...N, ...k.yol.filter((q) => q[0] > tB + .12)], E = dogalKubik(yol, k.son === 'dur'), E0 = dogalKubik(k.yol, k.son === 'dur');
            let iyi = true, asan = 0; for (let t = Math.max(t0, tA - .5); iyi && t <= Math.min(t1, tB + .5); t += .04) { const hz = Math.hypot(...E.hiz(t)), iv = Math.hypot(...E.ivme(t)); if ((hz > ESLIK.hiz && hz > Math.hypot(...E0.hiz(t)) + .05) || (iv > ESLIK.ivme && iv > Math.hypot(...E0.ivme(t)) + .05)) iyi = false; }
            if (!iyi) { say.sinir = (say.sinir || 0) + 1; continue; }
            const Y2 = (t) => { const p = E.yer(t); return { x: p[0], y: p[1] }; };
             
            let g0 = null, b0 = null, b1 = null; for (let t = c0; t <= c1 + 1e-9; t += .05) { const p = Y2(t), s = YER(d, t), u = Math.hypot(p.x - s.x, p.y - s.y), ic = u >= ESLIK.yanAlt - .04 && u <= ESLIK.yanUst + .06; if (ic && g0 === null) g0 = t; if (ic && (b0 === null || t - g0 > b1 - b0)) { b0 = g0; b1 = t; } if (!ic) g0 = null; }
            if (b0 === null || b1 - b0 < ESLIK.sure[0] - .001) { say.uzaklik = (say.uzaklik || 0) + 1; continue; }
            for (let t = tA; iyi && t <= tB; t += .08) { const p = Y2(t), p0 = YER(k.id, t); if (p.x > 104.7 && p0.x <= 104.7) iyi = false; for (const o of J.kisiler) { if (o.id === k.id) continue; const r = YER(o.id, t), u = Math.hypot(p.x - r.x, p.y - r.y), en = o.id === d ? .58 : o.id === KS ? 1.6 : .85; if (u < en && u < Math.hypot(p0.x - r.x, p0.y - r.y) - .02) { iyi = false; say.carpisma = (say.carpisma || 0) + 1; break; } } }
             
            for (const v of V) { if (!iyi || !v.kime || v.t < tA || v.t > tB || v.kime[0] !== d[0]) continue; const cizgi = (yeni) => Math.max(J.kisiler.filter((o) => o.takim !== d[0] && o.takim !== 'hakem').map((o) => (yeni && o.id === k.id ? Y2(v.t).x : YER(o.id, v.t).x)).sort((x, y) => y - x)[1], v.top[0], BOY / 2), al = YER(v.kime, v.t).x; if (al <= cizgi(false) + .1 && al > cizgi(true) + .1) iyi = false; }
            if (iyi) { sonuc = { k, yol, E, q: { sur: d, rakip: k.id, bas: yv(b0), bitis: yv(b1), yan } }; break; }
          } } } } }

    if (sonuc) { sonuc.k.yol = sonuc.yol; SP.set(sonuc.k.id, sonuc.E); J.temas.push(sonuc.q); say.kurulan = (say.kurulan || 0) + 1; }
  }
  return J;
}
export function atakCikar(m, iz, i, o = {}) {
  const e = m.olaylar[i], evden = e.takim === m.ev, kendi = e.sonuc === 'kendiKalesine', cev = (x, y) => (evden ? [x, y] : [BOY - x, EN - y]), L = m.olaylar;
   
  const saha = new Set(m.oyuncular.filter((p) => p.basladi).map((p) => p.id)), yerine = {}; for (const q of L) { if (q.yari > e.yari || (q.yari === e.yari && q.sn > e.sn)) break; if (q.tur === 'kirmizi') saha.delete(q.id); if (q.tur === 'degisiklik') { saha.delete(q.cikanId); if (q.girenId) { saha.add(q.girenId); yerine[q.girenId] = q.cikanId; } } }
  const kisi = [], KIM = {}; for (const [h, tk] of [['e', m.ev], ['r', m.dep]]) { const P = m.oyuncular.map((p, n) => ({ p, n })).filter(({ p }) => p.takim === tk && saha.has(p.id)), KL = P.find(({ p }) => p.mevki === 'KL') || P[0]; [KL, ...P.filter((x) => x !== KL)].slice(0, 11).forEach(({ p, n }, k) => { const q = { id: h + (k + 1), oid: p.id, ad: p.ad, n, h, kaleci: k === 0, mevki: p.mevki }; kisi.push(q); KIM[p.id] = q; }); }
  const huc = evden ? 'e' : 'r', sav = evden ? 'r' : 'e', KS = kisi.find((k) => k.h === sav && k.kaleci), yer0 = izYer(iz, e.yari);

   
  let D = duraklar(m, i, cev, o.tam).filter((d) => KIM[d.id]);
  let kafaGol = e.vucut === 'kafa' && !e.disari && !globalThis.KAFA_KAPALI; if (kafaGol) try { D = kafaOrta(D, m, i, cev, KIM, yer0, huc); } catch (h) { if (e.sonuc === 'gol') throw h; kafaGol = false; }  
  cesitle(D, `${m.olaylar[i].yari}|${Math.round(m.olaylar[i].sn)}|${m.olaylar[i].id}`); let T = zamanla(D, o.basla ? (id) => (o.basla[id] ? cev(o.basla[id][0], o.basla[id][1]) : null) : null); { let k = 0; while (k < D.length - 2 && T[T.length - 1] - T[k] > (o.tam ? 240 : AY.once)) k++;   D = D.slice(k); const b = T[k]; T = T.slice(k).map((x) => x - b); }
  if (T[T.length - 1] < AY.enAz && !(o.tam && D.length > 1)) {   const ek = kis(AY.enAz - T[T.length - 1], 1.5  , 2.2), a = D[0]; if (a.tur === 'pas' || a.tur === 'sut') { D.unshift({ ...a, sn: a.sn - ek, tur: 'bekle' }); T = [0, ...T.map((x) => x + ek)]; } }
    for (const d of D.slice(0, 2)) if (d.x > 103.2 && (d.y < 1.8 || d.y > EN - 1.8) && (d.tur === 'bekle' || d.tur === 'pas')) { d.x = BOY - .28; d.y = d.y < EN / 2 ? .86 : EN - .86; }  
  const ts = T[T.length - 1], sy = e.disari ? disariYolu(e) : sutYolu(e, evden), son = cev(sy.x, sy.y), st = D[D.length - 1], kafa = e.vucut === 'kafa', gol = e.sonuc === 'gol' || kendi;

   
  const mot = (t) => { if (t >= ts) return e.sn + (t - ts); let k = 0; while (k < T.length - 2 && t > T[k + 1]) k++; const u = T[k + 1] > T[k] ? (t - T[k]) / (T[k + 1] - T[k]) : 0; return D[k].sn + (D[k + 1].sn - D[k].sn) * u; };

   
  const kafaZ = (id) => 1.98 + (KIM[id].n * 7 % 11) / 100, V = [], ayakSec = (id, no) => ((no + (KIM[id].n % 2)) % 2 ? 'sag' : 'sol'), vur = (id) => (o.ayak && o.ayak[id]) || 'sag'; let say = 0;
  const CAL = []; const koy = (t, tur, d, x) => V.push({ t: yv(t), tur, kim: d ? KIM[d.id].id : null, ...x });
  for (let k = 0; k < D.length - 1; k++) {
    const a = D[k], b = D[k + 1], t0 = T[k], t1 = T[k + 1], A = [a.x, a.y], B = [b.x, b.y], d = uz(A, B);
    if (a.tur === 'bekle') {  
      const durur = e.cins === 'penalti' || /serbest|frikik|korner/.test(e.cins || '') || A[1] < 1.8 || A[1] > EN - 1.8, on = durur ? null : L.filter((q) => q.yari === e.yari && q.sn < b.sn - .3 && q.sn > b.sn - 25 && q.x != null && q.y != null).pop(); let C = A;
      if (!durur) { const c = on ? cev(on.x, on.y) : [A[0] - 8, A[1] + (A[1] > EN / 2 ? -5 : 5)]; let x = c[0] - A[0], y = c[1] - A[1], m = Math.hypot(x, y); if (m < 3) { x = -8; y = A[1] > EN / 2 ? -5 : 5; m = Math.hypot(x, y); } const u = Math.min(m, 6.2 * (t1 - t0)); C = [kis(A[0] + x / m * u, 1, BOY - 1.5), kis(A[1] + y / m * u, 1, EN - 1)]; }
      koy(t0, 'yer', null, { top: [...C, R], ...(durur ? {} : { oran: 1.25 }) }); continue; }
    if (a.tur === 'gelen') { const u = HAVA.uz, tf = (t1 - t0) / (1 - u), zb = kafaZ(b.id), v0 = (zb - R) / tf + 4.905 * tf, q = tf * u; koy(t0, 'yer', null, { top: [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, R + v0 * q - 4.905 * q * q], ucus: true, oran: 1.04, siddet: 0 }); continue; }
    if (a.tur === 'pas' && a.kafa) { koy(t0, 'pas', a, { kime: KIM[b.id].id, ayak: null, kafa: true, top: [...A, kafaZ(a.id)], siddet: .3, ucus: true, oran: 1.04 }); continue; }
    if (a.tur === 'pas') {
      const g = t1 - t0, x = { kime: KIM[b.id].id, ayak: vur(a.id), top: [...A, R], siddet: yv(kis(d / 32, .35, .9), 2) }, bas = b.tur === 'sut' && kafa;
      if (bas) { x.ucus = true; x.oran = 1.04; } else { x.oran = m.hava === 'yagmur' ? 1.16 : 1.22;   if (d > 24) { const u = Math.min(g * .62, 1.75); x.ziplama = [[.02, yv(u)]]; for (let p = u, w = u * (globalThis.FIZIK_KAPALI ? .24 : SEKME); w > .08 && p < g - .08; p += w, w *= SEKME) x.ziplama.push([yv(p), yv(Math.min(g - .02, p + w))]); } else if (d > 9) x.ziplama = [[.02, yv(Math.min(.24, g * .3))], [yv(Math.min(.24, g * .3)), yv(Math.min(.38, g * .5))]]; }
      koy(t0, 'pas', a, x); continue;
    }
     
    if (a.cal && KIM[a.cal] && !KIM[a.cal].kaleci) {  
      const ux = (B[0] - A[0]) / d, uy = (B[1] - A[1]) / d, p = yer0(KIM[a.cal].n, a.sn - .4), c = p ? cev(p[0], p[1]) : null, q = c ? (c[0] - A[0]) * -uy + (c[1] - A[1]) * ux : 0, yn = Math.abs(q) > .25 ? (q > 0 ? -1 : 1) : (KIM[a.id].n % 2 ? 1 : -1), s0 = A[1] - uy * 0 + yn * ux * 2 < 1.5 || A[1] + yn * ux * 2 > EN - 1.5 ? -yn : yn, n = Math.max(2, Math.round((t1 - t0) / CALIM.adim)), gz = Math.min(CALIM.yan, d * .32);
      for (let j = 0; j < n; j++) { const u = j / n, s = Math.sin(Math.PI * u ** .7) * gz * s0; koy(t0 + (t1 - t0) * u, 'surme', a, { ayak: j ? ayakSec(a.id, say++) : (s0 > 0 ? 'sag' : 'sol'), top: [A[0] + ux * d * u - uy * s, A[1] + uy * d * u + ux * s, R], oran: j ? 1.12 : 1.05, siddet: j ? .25 : .4, ...(j ? {} : { calim: true }) }); }
      CAL.push({ t: t0, sur: a.id, rk: a.cal, A, u: [ux, uy], y: [-uy * s0, ux * s0] }); continue; }
    const n = Math.max(1, Math.round((t1 - t0) / AY.adim)), eg = (KIM[a.id].n % 2 ? 1 : -1) * Math.min(.7, d * .05), dx = d > .01 ? (B[0] - A[0]) / d : 1, dy = d > .01 ? (B[1] - A[1]) / d : 0;
    for (let j = 0; j < n; j++) { const u = j / n, s = Math.sin(Math.PI * u) * eg; koy(t0 + (t1 - t0) * u, j ? 'surme' : a.tur === 'bekle' ? 'surme' : a.tur, a, { ayak: ayakSec(a.id, say++), top: [A[0] + (B[0] - A[0]) * u - dy * s, A[1] + (B[1] - A[1]) * u + dx * s, R], oran: j ? 1.12 : 1.15, siddet: j ? .2 : .35 }); }
  }
   
  const z0 = kafaGol ? 1.98 + ((e.dk * 7 + KIM[e.id].n) % 11) / 100 : kafa ? 1.85 : R, S0 = [st.x, st.y]; let bitis, kal = null; const yon = [son[0] - S0[0], son[1] - S0[1]], ileri = (X) => { const u = (X - S0[0]) / (yon[0] || 1e-6); return S0[1] + yon[1] * u; };
  koy(ts, 'sut', st, { kime: null, ayak: vur(st.id), top: [...S0, z0], oran: 1.06, siddet: e.disari ? .5 : 1, ucus: !sy.yer, donme: [-.1, yv((vur(st.id) === 'sol' ? -1 : 1) * (1 + 4.5 * (((e.dk * 7 + (e.sn | 0) * 3 + KIM[e.id].n) % 10) / 9)), 1)]  , ...(kafaGol ? { kafa: true, ayak: null } : {}) });
  if (gol) {
    const yl = kis(sy.ara ? cev(sy.ara.x, sy.ara.y)[1] : ileri(BOY), EN / 2 - 3.5, EN / 2 + 3.5), h = kis(sy.z, .13, 2.2),   SK = kendi ? (() => { const L_ = Math.hypot(BOY - S0[0], yl - S0[1]), d = kis(L_ * .45, 1.8, 6), ya = kis(yl + (yl > EN / 2 ? -1 : 1) * 2.4, EN / 2 - 3.2, EN / 2 + 3.2), u = 1 - d / L_; if (u < .2) throw new Error('kendi kalesine: şut çok yakından'); const p = [S0[0] + (BOY - S0[0]) * u, S0[1] + (ya - S0[1]) * u], t = ts + Math.max(.14, Math.hypot(p[0] - S0[0], p[1] - S0[1]) / sy.hiz); return { p, t, ya, z: kis(h * u, .3, 1.15), tg: t + Math.max(.12, Math.hypot(BOY - p[0], yl - p[1]) / (sy.hiz * .62)) }; })() : null, B0 = SK ? SK.p : S0, tg = SK ? SK.tg : ts + Math.max(.12, Math.hypot(BOY - S0[0], yl - S0[1]) / sy.hiz), eg = kis((yl - B0[1]) / Math.max(.8, BOY - B0[0]), -1.2, 1.2), ys = (d) => kis(yl + eg * d, EN / 2 - 3.6, EN / 2 + 3.6);
    if (SK) koy(SK.t, 'blok', null, { top: [...SK.p, SK.z], oran: 1.1, siddet: .4, kapatan: true });
    koy(tg, 'gol', null, { top: [105.11, yl, h], oran: 1.02, siddet: 0 }); koy(tg + .06, 'ag', null, { top: [105.95, ys(.85), h * .92], oran: 1.4, siddet: .8 }); koy(tg + .17, 'ag', null, { top: [106.45, ys(1.3), h * .8], oran: 1.1, siddet: .3 });
    koy(tg + .17 + Math.sqrt(2 * h * .8 / G) + .1, 'yer', null, { top: [106.3, ys(1.1), R], oran: 1.6, siddet: .15 }); koy(tg + 1.6, 'dur', null, { top: [106.1, ys(.9), R] }); bitis = tg + 6.4;   kal = { t: tg, y: SK ? SK.ya : yl, h, tut: false };  
  } else if (e.sonuc === 'kurtaris') {
    const X = 103.9, yk = ileri(X), h = kis(sy.z, .2, 2.1), tk = ts + Math.max(.18, Math.hypot(X - S0[0], yk - S0[1]) / sy.hiz), q = L.slice(i + 1, i + 5).find((a) => a.tur === 'korner' && a.sn - e.sn < 60), yn = yk >= EN / 2 ? 1 : -1;
    koy(tk, 'kurtaris', null, { kalan: KS.id, top: [X, yk, h], oran: 1.3, siddet: .4 });
    if (q) { koy(tk + .75, 'yer', null, { top: [106.2, yk + yn * 5.2, R], oran: 1.3, siddet: .1 }); koy(tk + 1.8, 'dur', null, { top: [108.5, yk + yn * 7.4, R] }); }
    else { koy(tk + .45, 'yer', null, { top: [102.9, yk + yn * .5, R], oran: 1.5, siddet: .1 }); koy(tk + 1.1, 'dur', null, { top: [102.6, yk + yn * .7, R] }); }
    bitis = tk + AY.sonra; kal = { t: tk, y: yk, h, tut: true };
  } else {
    const h = kis(sy.z, R, 10), tk = ts + sy.T, dir = e.sonuc === 'direk', blk = e.sonuc === 'blok', n = Math.hypot(...yon) || 1; koy(tk, dir ? 'direk' : blk ? 'blok' : 'yer', null, { top: [son[0], son[1], h], oran: 1.2, siddet: .3, ...(blk ? { kapatan: true } : {}), ...(e.disari ? { disari: true } : {}) });
     
    const S1 = blk && !e.disari ? L.slice(i + 1, i + 5).find((a) => a.yari === e.yari && a.id && a.x != null) : null, S1g = S1 && !S1.bas && ['pas', 'sut', 'kapma', 'kesme', 'uzaklastirma', 'hava', 'calim'].includes(S1.tur) && S1.sn - e.sn <= 8 ? cev(S1.x, S1.y) : null;
    const dus = Math.max(.35, Math.sqrt(2 * Math.max(.05, h - R) / G)), S1d = S1g ? Math.hypot(S1g[0] - son[0], S1g[1] - son[1]) : 0, S1t = S1g ? kis(S1.sn - e.sn - sy.T, Math.max(dus + .2, S1d / 16), Math.max(3.5, S1d / 5)) : 0, S1u = S1g ? kis(1.25 * dus / S1t, .15, .8) : 0, g = S1g ? [son[0] + (S1g[0] - son[0]) * S1u, son[1] + (S1g[1] - son[1]) * S1u] : e.disari ? [son[0] + yon[0] / n * .8, son[1] + yon[1] / n * .8] : dir || blk ? [son[0] - 5, son[1] + (son[1] > EN / 2 ? 3 : -3)] : [son[0] + yon[0] / n * 3, son[1] + yon[1] / n * 3]; koy(tk + dus, 'yer', null, { top: [...g, R], oran: 1.3, siddet: .1 });   const S1k = S1g && o.tam && KIM[S1.id] ? S1 : null; koy(tk + (S1g ? S1t : dus + 1.1), S1k ? 'kontrol' : 'dur', S1k, { top: S1g ? [...S1g, R] : [g[0] + (e.disari ? .2 : dir || blk ? -2 : 1.2), g[1], R] });
    bitis = S1g && o.tam ? Math.max(ts + .7, tk + S1t + .02) : tk + (e.disari ? 3.4 : Math.max(AY.sonra, S1g ? S1t + .1 : 0)); kal = blk || e.disari ? null : { t: ts + (sy.x === (evden ? BOY : 0) ? sy.T : sy.T * .8), y: ileri(103.5), h, tut: false };
  }
  V.sort((a, b) => a.t - b.t); for (let k = 1; k < V.length; k++) if (V[k].t < V[k - 1].t + .02) V[k].t = yv(V[k - 1].t + .02);
  const topYer = (t) => { let k = 0; while (k < V.length - 2 && t > V[k + 1].t) k++; const a = V[k], b = V[k + 1], u = kis((t - a.t) / (b.t - a.t), 0, 1), r = a.oran ?? 1, s = r * u + (1 - r) * u * u; return [a.top[0] + (b.top[0] - a.top[0]) * s, a.top[1] + (b.top[1] - a.top[1]) * s]; };

   
  const DEG = {}; { const tk = V.filter((v) => v.kim); tk.forEach((v, k) => { const a = tk[k - 1], b = tk[k + 1], on = a && a.kim === v.kim ? a : null, ar = b && b.kim === v.kim ? b : null; let g = on && ar ? [ar.top[0] - on.top[0], ar.top[1] - on.top[1]] : ar ? [ar.top[0] - v.top[0], ar.top[1] - v.top[1]] : on ? [v.top[0] - on.top[0], v.top[1] - on.top[1]] : v.tur === 'sut' ? [BOY - v.top[0], EN / 2 - v.top[1]] : v.kime ? (() => { const z = V.find((q) => q.t > v.t && q.kim); return z ? [z.top[0] - v.top[0], z.top[1] - v.top[1]] : [1, 0]; })() : [1, 0]; const n = Math.hypot(...g); g = n > .3 ? [g[0] / n, g[1] / n] : [1, 0]; const [il, ya0] = secenek[v.kafa ? 'sut' : v.tur] || secenek.surme, ya = v.ayak === 'sag' ? ya0 : -ya0; (DEG[v.kim] ||= []).push({ t: v.t, p: [v.top[0] - il * g[0] + ya * g[1], v.top[1] - il * g[1] - ya * g[0]] }); }); }

  if (kafaGol) { const v = V.find((q) => q.tur === 'sut'), L_ = DEG[v.kim], k = L_.find((q) => Math.abs(q.t - v.t) < .002), o_ = V.filter((q) => q.t < v.t && q.tur === 'pas').pop(), a = o_ ? [o_.top[0], o_.top[1]] : [v.top[0] - 6, v.top[1]], h = [v.top[0] - 7, v.top[1] + (EN / 2 - v.top[1]) * .45], n = uz(h, v.top) || 1, g = [(v.top[0] - h[0]) / n, (v.top[1] - h[1]) / n], m_ = k.p;
     
    for (const [dt_, geri] of [[-1.25, 3.9], [-.55, 1.45], [.6, -.8]]) if (v.t + dt_ > .2 && !L_.some((q) => Math.abs(q.t - v.t - dt_) < .3)) L_.push({ t: yv(v.t + dt_), p: [m_[0] - g[0] * geri, m_[1] - g[1] * geri] }); L_.sort((p, q) => p.t - q.t); }

  const SICRA = []; for (const v of V) if (v.kafa && v.tur === 'pas') { const L_ = DEG[v.kim], k = L_.find((q) => Math.abs(q.t - v.t) < .002), z_ = V.find((q) => q.t > v.t && q.kim), n = uz(z_.top, v.top) || 1, g = [(z_.top[0] - v.top[0]) / n, (z_.top[1] - v.top[1]) / n], m_ = k.p, ADIM = [[-1.05, 3.1], [-.5, 1.3], [.6, -.7]];
    for (const [dt_, geri] of ADIM) if (v.t + dt_ > .05 && !L_.some((q) => Math.abs(q.t - v.t - dt_) < .3)) L_.push({ t: yv(v.t + dt_), p: [m_[0] - g[0] * geri, m_[1] - g[1] * geri] }); L_.sort((p, q) => p.t - q.t);
    const ra = D.find((q) => q.kafa && q.tur === 'pas' && KIM[q.id].id === v.kim)?.rakip, rk = ra && KIM[ra]; if (!rk || rk.kaleci || DEG[rk.id]) continue;  
    const y0_ = yer0(rk.n, e.sn - (ts - v.t)), c_ = y0_ ? cev(y0_[0], y0_[1]) : m_, yn = [-g[1], g[0]], s_ = (c_[0] - m_[0]) * yn[0] + (c_[1] - m_[1]) * yn[1] < 0 ? -1 : 1, p_ = [m_[0] + yn[0] * s_ * .82 - g[0] * .12, m_[1] + yn[1] * s_ * .82 - g[1] * .12], t_ = v.t + .05;
    DEG[rk.id] = [...ADIM.filter(([q]) => t_ + q > .05), [0, 0]].map(([q, geri]) => ({ t: yv(t_ + q), p: [p_[0] - g[0] * geri + yn[0] * s_ * (q < 0 ? -q * .5 : q * .4), p_[1] - g[1] * geri + yn[1] * s_ * (q < 0 ? -q * .5 : q * .4)] })).sort((p, q) => p.t - q.t);
    SICRA.push({ t: yv(t_), kim: rk.id, tur: 'pas', kafa: true, ayak: null, siddet: .2, yon: Math.atan2(g[1], g[0]), top: [p_[0] + g[0] * .41, p_[1] + g[1] * .41, v.top[2] - .06] }); }

   
  const KAPMALAR = []; { const k = D.findIndex((q) => q.kap), a = D[k], t = k > 0 ? T[k] : 0, kz = a && KIM[a.id], ky = a && KIM[a.kap.sur]; if (kz && ky && t > .9 && DEG[kz.id] && DEG[ky.id]) { const [ux, uy] = a.kap.u, h = D[k + 1], s_ = ((h.x - a.x) * -uy + (h.y - a.y) * ux) > 0 ? -1 : 1, ek = (id, L_) => { for (const [q, il, yn] of L_) if (t + q > .05 && !DEG[id].some((z) => Math.abs(z.t - t - q) < .28)) DEG[id].push({ t: yv(t + q), p: [a.x + ux * il - uy * yn * s_, a.y + uy * il + ux * yn * s_] }); DEG[id].sort((x, z) => x.t - z.t); };
    const k_ = DEG[kz.id].find((z) => Math.abs(z.t - t) < .002); if (k_) k_.p = [a.x + ux * .5 + uy * .1 * s_, a.y + uy * .5 - ux * .1 * s_]; ek(kz.id, [[-1.3, 3.3, 0], [-.65, 1.9, 0]]); ek(ky.id, [[0, -.62, .42], [.32, .2, 1.02], [.8, 1.15, 1.25]]); KAPMALAR.push({ t: yv(t), sur: ky.id, kapan: kz.id }); } }

   
  const CALIMLAR = []; for (const c of CAL) { const rk = KIM[c.rk]; if (!rk || rk.kaleci || DEG[rk.id] || c.t < .9) continue; const [ux, uy] = c.u, [yx_, yy_] = c.y;
    DEG[rk.id] = [[-1.3, 3.5, .1], [-.65, 2.15, .05], [-.05, 1.3, 0], [.3, 1.05, -.5], [.75, 1.35, -.72]].filter(([q]) => c.t + q > .05).map(([q, il, yn]) => ({ t: yv(c.t + q), p: [c.A[0] + ux * il + yx_ * yn, c.A[1] + uy * il + yy_ * yn] })); CALIMLAR.push({ t: yv(c.t), sur: KIM[c.sur].id, rakip: rk.id }); }

   
  const dt = 1 / 30, n = Math.ceil(bitis / dt) + 1, YOL = {}, golcu = KIM[e.id].id, tg = gol ? V.find((v) => v.tur === 'gol').t : Infinity, kose = [101.5, 60];
  const golY = (t) => yum((t - tg - .15) / .5), hed = (k, t) => {
    if (k.id === KS.id) { if (e.cins === 'penalti') return [BOY - .35, EN / 2];   const b = topYer(Math.min(t, ts)), d = Math.hypot(BOY - b[0], EN / 2 - b[1]) || 1, r = kis(1.1 + d * .055, 1.4, d > 45 ? 9 : 3.4); return [BOY - (BOY - b[0]) / d * r, EN / 2 + (b[1] - EN / 2) / d * r]; }
    const p = yer0(k.n, mot(t + .35)); let c = p ? cev(p[0], p[1]) : null; if (!c) return null;
    if (e.disari) {   const z = SAKAT(); if (z) { if (k.id === z.id && t >= z.t) return z.p; const s = z.yan.indexOf(k.id); if (s >= 0 && t > ts - .2 + s * .5) { if (e.disari.yon == null) return [z.p[0] + (s ? -1.1 : 1.1), z.p[1] + (s ? 1.2 : -1)];   const c = Math.cos(e.disari.yon), n = Math.sin(e.disari.yon), Y = z.taraf ||= z.yan.map((id) => { const q = DUR.find((d) => d.k.id === id).p; return (q[0] - z.p[0]) * c + (q[1] - z.p[1]) * n < 0 ? -1 : 1; }), b = Y[s] * 1.3, u = Y[0] === Y[1] ? (s ? 1.15 : .1) : .55; return [z.p[0] - n * u + c * b, z.p[1] + c * u + n * b]; } } } if (golY(t) > 0 && !k.kaleci && k.h === huc) { const w = golY(t), z = k.id === golcu ? kose : [kose[0] - 5 - (k.n * 3) % 9, kose[1] - 8 - (k.n * 5) % 11]; if (c[0] > 55) c = [c[0] + (z[0] - c[0]) * w, c[1] + (z[1] - c[1]) * w]; } return c;
  };
  let skt; const SAKAT = () => { if (skt !== undefined) return skt; const k = KIM[e.disari.sakat], p = k && yer0(k.n, e.disari.sn + .5); if (!p) return (skt = null); const c = cev(p[0], p[1]), t = Math.max(0, ts - (e.sn - e.disari.sn)), Y = kisi.filter((q) => q.h === k.h && !q.kaleci && q.id !== k.id).map((q) => { const w = yer0(q.n, e.disari.sn + .5), v = w && cev(w[0], w[1]); return [v ? Math.hypot(v[0] - c[0], v[1] - c[1]) : 99, q.id]; }).sort((a, b) => a[0] - b[0]).slice(0, 2).map((q) => q[1]); return (skt = { id: k.id, p: c, t, yan: Y }); };
  const DUR = kisi.map((k) => { const a = hed(k, 0) || [50, 34], b = hed(k, .3) || a, v = [(b[0] - a[0]) / .3, (b[1] - a[1]) / .3], h = Math.hypot(...v), c = h > 6 ? 6 / h : 1, B0 = o.basla?.[k.oid]; if (B0) {   const y = evden ? 1 : -1; return { k, p: cev(B0[0], B0[1]), v: [B0[2] * y, B0[3] * y], iz: [], hd: a, sabit: true }; } return { k, p: [...a], v: v.map((x) => x * c), iz: [], hd: a }; });
  for (let f = 0; f < n; f++) { const t = f * dt; for (const s of DUR) {
    s.iz.push([...s.p]); const c = hed(s.k, t) || s.hd; s.hd = c; const sevin = golY(t) > 0 && s.k.h === huc, tepe = s.k.id === KS.id ? 4.5 : sevin ? (s.k.id === golcu ? 4.9 : 6) : e.disari?.yon != null && t > ts - .2 && SAKAT()?.yan.includes(s.k.id) ? Math.min(AY.tepe, Math.sqrt(4.4 * Math.hypot(c[0] - s.p[0], c[1] - s.p[1])))   : AY.tepe; let ix = (c[0] - s.p[0]) * 1.5, iy = (c[1] - s.p[1]) * 1.5; const h = Math.hypot(ix, iy), q = h > tepe ? tepe / h : 1; ix *= q; iy *= q;
    for (const r of DUR) { if (r === s) continue; const dx = s.p[0] - r.p[0], dy = s.p[1] - r.p[1]; if (dx * dx + dy * dy > 2.2501) continue;   const d = Math.hypot(dx, dy); if (d < 1.5 && d > .001) { ix += dx / d * (1.5 - d) * 3; iy += dy / d * (1.5 - d) * 3; } }
    if (e.disari?.yon != null) { const z = SAKAT(); if (z && s.k.id !== z.id && t > z.t + .5) {   const rx = -Math.sin(e.disari.yon), ry = Math.cos(e.disari.yon), u = kis((s.p[0] - z.p[0]) * rx + (s.p[1] - z.p[1]) * ry, -.2, 1.25), dx = s.p[0] - z.p[0] - rx * u, dy = s.p[1] - z.p[1] - ry * u, d = Math.hypot(dx, dy); if (d < 1.25 && d > .001) { ix += dx / d * (1.25 - d) * 9; iy += dy / d * (1.25 - d) * 9; } } }
    let ax = (ix - s.v[0]) * 3.2, ay = (iy - s.v[1]) * 3.2; const a = Math.hypot(ax, ay), w = a > AY.ivme ? AY.ivme / a : 1; s.v[0] += ax * w * dt; s.v[1] += ay * w * dt; } for (const s of DUR) { s.p[0] += s.v[0] * dt; s.p[1] += s.v[1] * dt; } }
  const al = (s, t) => { const f = kis(t / dt, 0, n - 1.001), k = Math.floor(f), u = f - k; return [0, 1].map((j) => s.iz[k][j] * (1 - u) + s.iz[k + 1][j] * u); };
   
  if (e.sonuc === 'blok' || kendi) { const b = V.find((v) => v.tur === 'blok'), L = Math.hypot(...yon) || 1, g = DUR.filter((s) => s.k.h !== huc && s.k.id !== KS.id && !DEG[s.k.id]).map((s) => { const q = al(s, b.t); return [Math.hypot(q[0] - b.top[0], q[1] - b.top[1]), s]; }).sort((x, y) => x[0] - y[0])[0]; if (kendi) {   const d_ = DUR.find((s) => s.k.oid === e.kendiId); if (!g || g[0] > 12 || !d_ || (d_ !== g[1] && DEG[d_.k.id])) throw new Error('kendi kalesine: savunmacı uzakta ' + (!g ? 'yok' : g[0] > 12 ? 'uzak ' + g[0].toFixed(0) : !d_ ? 'sahada yok' : 'topla isi var')); if (d_ !== g[1]) { const q = d_.k; d_.k = g[1].k; g[1].k = q; } } if (g) DEG[g[1].k.id] = [{ t: b.t, p: [b.top[0] + yon[0] / L * .22, b.top[1] + yon[1] / L * .22] }]; }
  for (const s of DUR) {
    const Q = DEG[s.k.id]; let ek = null;
    if (Q) { const F = Q.map((q) => { const p = al(s, q.t); return { t: q.t, d: [q.p[0] - p[0], q.p[1] - p[1]] }; });
      const ilk = F[0], sn1 = F[F.length - 1], b0 = Math.hypot(...ilk.d), s0 = s.sabit && ilk.t > .05 ? Math.min(ilk.t, Math.max(1.2, b0 / 2.2)) : Math.max(1.2, b0 / 2.2), s1 = Math.max(1.4, Math.hypot(...sn1.d) / 2.2);  
      ek = (t) => { if (t <= ilk.t) { const w = ilk.t >= s0 ? yum(1 - (ilk.t - t) / s0) : 1; return ilk.d.map((x) => x * w); } if (t >= sn1.t) { const w = yum(1 - (t - sn1.t) / s1); return sn1.d.map((x) => x * w); } let k = 0; while (t > F[k + 1].t) k++; const a = F[k], b = F[k + 1], u = yum((t - a.t) / (b.t - a.t)); return [0, 1].map((j) => a.d[j] + (b.d[j] - a.d[j]) * u); }; }
    if (s.k.id === KS.id && kal) {   const th = Math.max(.02, ts), p = al(s, th), fark = kal.y - p[1], a = Math.abs(fark), yn = fark >= 0 ? 1 : -1, ist = kal.tut ? kis(a, .2, Math.abs(S0[1] - EN / 2) > (BOY - S0[0]) * 1.2 ? .3 : 1.75)   : gol ? kis(a, S0[0] > BOY - 4 ? 2.75 : 2.05, 2.8) : a, kay = kal.y - yn * ist - p[1], kx = Math.max(0, Math.min(104.7 - p[0], S0[0] + Math.sqrt(Math.max(0, 1.75 ** 2 - (p[1] + kay - S0[1]) ** 2)) - p[0]))  ; ek = (t) => [kx, kay].map((v) => v * (t < th ? yum(1 - (th - t) / Math.max(1.5, Math.abs(kay) / 1.6)) : 1)); s.dur = th; }
    if (s.k.id === KS.id && !kal && e.sonuc === 'blok') {   const q = Object.values(DEG).flat().find((q) => q.p[0] > 100 && q.t > ts); if (q) { const p = al(s, q.t), d = p[1] - q.p[1]; if (Math.abs(d) < 1.15 && Math.abs(p[0] - q.p[0]) < 4) { const k = (d < 0 ? -1 : 1) * 1.15 - d; ek = (t) => [0, k * (t < q.t ? yum(1 - (q.t - t) / 1.5) : 1)]; } } }
    const Z = new Set([0, bitis]); if (s.dur) Z.add(s.dur); if (Q) Q.forEach((q) => Z.add(q.t)); const zor = Q ? Q.map((q) => q.t) : s.dur ? [s.dur] : []; for (let t = .5; t < bitis - .25; t += .5) if (!zor.some((z) => Math.abs(z - t) < .34)) Z.add(t);
    YOL[s.k.id] = [...Z].sort((a, b) => a - b).map((t) => { const q = Q && Q.find((q) => q.t === t), p = q ? q.p : (() => { const c = al(s, s.dur ? Math.min(t, s.dur + .02) : t), g = ek ? ek(t) : [0, 0]; return [c[0] + g[0], c[1] + g[1]]; })(); return [t, p[0], p[1], q || (s.dur && t >= s.dur) || (s.sabit && t === 0) ? 1 : 0]; });
    YOL[s.k.id] = yumusat(YOL[s.k.id], s.k.id === KS.id);
  }
   
  { const xt = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const u = kis((t - N[k][0]) / (N[k + 1][0] - N[k][0]), 0, 1); return N[k][1] + (N[k + 1][1] - N[k][1]) * u; }, SV = DUR.filter((s) => s.k.h !== huc).map((s) => YOL[s.k.id]);
    const cizgi = (t) => Math.max(SV.map((N) => xt(N, t)).sort((x, y) => y - x)[1], topYer(Math.min(t, ts))[0], BOY / 2);
    for (const s of DUR) { if (s.k.h !== huc) continue; const id = s.k.id, N = YOL[id]; for (const q of N) { if (q[3] || q[0] > ts) continue; const f = N.find((x) => x[3] && x[0] > q[0]); let en = cizgi(q[0]) - .4;
      if (f) { const pas = V.filter((v) => v.kime === id && v.t < f[0]).pop(); if (pas && q[0] > pas.t) continue; const m = 7 * (f[0] - q[0]), dy = f[2] - q[2]; en = Math.max(en, f[1] - Math.sqrt(Math.max(0, m * m - dy * dy))); }
      if (q[1] > en) q[1] = en; } YOL[id] = yumusat(N, false); }
     
    const HC = DUR.filter((s) => s.k.h === huc).map((s) => { const id = s.k.id, v = V.find((v) => v.kime === id || v.kim === id); return { N: YOL[id], son: v ? v.t : ts }; }), ileri2 = (t) => Math.max(0, ...HC.filter((h) => t <= h.son).map((h) => xt(h.N, t)));
    let acik = 0, sonT = 0; for (let t = 0; t <= ts; t += .1) { const g = ileri2(t) - cizgi(t); if (g > .5) { acik = Math.max(acik, g); sonT = t; } }
    if (acik) { const b = DUR.filter((s) => s.k.h !== huc && s.k.id !== KS.id && !DEG[s.k.id]).map((s) => [xt(YOL[s.k.id], sonT), s.k.id]).sort((x, y) => y[0] - x[0])[0]; if (b) { const N = YOL[b[1]]; let kay = 0; for (const q of N) { if (q[0] <= sonT + .3) { const x = Math.min(BOY - 2, ileri2(Math.min(q[0], sonT)) + .5); kay = Math.max(kay * .9, x - q[1]); q[1] = Math.min(BOY - 2, q[1] + kay); } else q[1] += kay * (1 - yum((q[0] - sonT - .3) / Math.max(2.5, kay / 1.2))); } YOL[b[1]] = yumusat(N, false, [8, 3, 1, .5, .15, .05]); } } }
   
  if (st.x > 82 && e.cins !== 'penalti') { const son = (N) => { let q = N[0]; for (const w of N) if (w[0] <= ts + .05) q = w; return q; }, SV = DUR.filter((s) => s.k.h !== huc && s.k.id !== KS.id), ic = (q) => q[1] > 88.5 && Math.abs(q[2] - EN / 2) < 20.2, say = SV.filter((s) => ic(son(YOL[s.k.id]))).length;
    if (say < 4) { const YER = [[93.5, 28.5], [93.5, 39], [97.5, 31.5], [97.5, 37.5]].filter(([x, y]) => { const d = (y - st.y) * (BOY - st.x) - (x - st.x) * (EN / 2 - st.y); return Math.abs(d) / Math.hypot(BOY - st.x, EN / 2 - st.y) > 1.4 || x < st.x; }), bosY = YER.filter(([x, y]) => !SV.some((s) => { const q = son(YOL[s.k.id]); return Math.hypot(q[1] - x, q[2] - y) < 2.5; })), al = new Set();
      for (const [x, y] of bosY.slice(0, 4 - say)) { const g = SV.filter((s) => !DEG[s.k.id] && !al.has(s.k.id) && !ic(son(YOL[s.k.id]))).map((s) => { const q = son(YOL[s.k.id]); return [Math.hypot(q[1] - x, q[2] - y), s.k.id, x - q[1], y - q[2]]; }).sort((a, b) => a[0] - b[0])[0]; if (!g || g[0] > 34) continue; al.add(g[1]); const N = YOL[g[1]], ilkN = N.map((q) => [q[1], q[2]]);   for (let hz = Math.min(.75, 1.7 * ts / Math.max(g[0], .1)), k = 0; k < 8; k++, hz *= .75) { N.forEach((q, z) => { const w = 1 - hz * (1 - yum(q[0] / ts)); q[1] = ilkN[z][0] + g[2] * w; q[2] = ilkN[z][1] + g[3] * w; }); if (!N.some((q, z) => z && q[0] > N[z - 1][0] && Math.hypot(q[1] - N[z - 1][1], q[2] - N[z - 1][2]) / (q[0] - N[z - 1][0]) > 8.6)) break; } YOL[g[1]] = yumusat(N, false, [8, 3, 1, .5, .15, .05]); } } }
   
  const agiz = (x, y, ust) => { const w = 1 - yum((Math.abs(y - EN / 2) - 4) / 5), d = x - 101.2; return d > 0 && w > 0 ? x + (Math.min(ust, 101.2 + 3.2 * Math.tanh(d / 3.2)) - x) * w : x; };
  const CZ = new Set([KS.id, ...Object.keys(DEG).filter((id) => DEG[id].some((q) => q.p[0] > 102))]);  
  for (const s of DUR) if (!CZ.has(s.k.id) && YOL[s.k.id].some((q) => !q[3] && q[1] > 101.2 && Math.abs(q[2] - EN / 2) < 9)) YOL[s.k.id] = YOL[s.k.id].map((q) => (q[3] ? q : [q[0], agiz(q[1], q[2], 104.4), q[2], q[3]]));
   
   
  let koseId = null, kor = null, kaleciOn = null; const penal = e.cins === 'penalti'; { const v = V.find((q) => (q.tur === 'pas' || q.tur === 'sut') && q.kim && q.t > .7), T = v && topYer(0); const kosede = T && T[0] > 103.2 && (T[1] < 1.8 || T[1] > EN - 1.8); if (v && (kosede || /serbest|frikik/.test(e.cins || '')) && Math.hypot(topYer(v.t)[0] - T[0], topYer(v.t)[1] - T[1]) < .4) {
    kor = v; const tv = v.t, tar = T[1] < EN / 2 ? -1 : 1, xy = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const a = N[k], b = N[k + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }, mesgul = (id) => (DEG[id] || []).some((q) => q.t < tv + 3.2);
    const HY = [[100.6, 3.6], [98.6, -.6], [96.2, 2.6], [99.8, -4.8], [95.2, -3.2], [93.4, 6.2]], SY = [...HY.slice(0, 5).map(([x, y]) => [x + 1.05, y + .45]), [102.6, 6.2], [97.6, 7.6], [92.6, .8]], konum = ([x, y]) => [x, EN / 2 + tar * y], HD = {};
    const dagit = (yer, kim) => { const K = kim.slice(); for (const z of yer.map(konum)) { if (!K.length) break; K.sort((a, b) => Math.hypot(xy(YOL[a], tv)[0] - z[0], xy(YOL[a], tv)[1] - z[1]) - Math.hypot(xy(YOL[b], tv)[0] - z[0], xy(YOL[b], tv)[1] - z[1])); const id = K.shift(), u = xy(YOL[id], tv); if (Math.hypot(u[0] - z[0], u[1] - z[1]) < 52) HD[id] = z; } }, sah = (k) => DUR.filter((d) => d.k.id !== KS.id && !d.k.kaleci && d.k.id !== v.kim && !mesgul(d.k.id) && (d.k.h === huc) === k).map((d) => d.k.id);
    const kutuda = DUR.filter((d) => d.k.h === huc && mesgul(d.k.id) && d.k.id !== v.kim).length; if (kosede) { dagit(HY.slice(0, Math.max(4, 6 - kutuda)), sah(true)); dagit(SY, sah(false)); }
    if (kaleciCikar(m, i) && T[0] > 68) { const kl = DUR.find((d) => d.k.h === huc && d.k.kaleci); if (kl && kl.k.id !== v.kim && !mesgul(kl.k.id)) { HD[kl.k.id] = konum([97.4, -7.4]); kaleciOn = kl.k.id; } }
    for (const d of DUR) { const id = d.k.id; if (id === v.kim) continue; const z = HD[id], rakip = d.k.h !== huc && id !== KS.id; if (!z && !rakip) continue; let son = xy(YOL[id], tv); if (!z) for (let t = 0; t < tv; t += .15) { const q = xy(YOL[id], t); if (Math.hypot(q[0] - T[0], q[1] - T[1]) < Math.hypot(son[0] - T[0], son[1] - T[1])) son = q; } const z0 = z || (() => { const x = son[0] - T[0], y = son[1] - T[1], m = Math.hypot(x, y); if (kosede && m < 15) {   const a = (52 + (d.k.n % 3) * 9) * Math.PI / 180, r = Math.max(10, m); return [T[0] - Math.sin(a) * r, T[1] - tar * Math.cos(a) * r]; } return m < 9.9 ? [T[0] + (m > .1 ? x / m : -.7) * 10, T[1] + (m > .1 ? y / m : -tar * .7) * 10] : null; })(); if (!z0) continue;
      const uz = Math.hypot(xy(YOL[id], tv + 1.5)[0] - z0[0], xy(YOL[id], tv + 1.5)[1] - z0[1]), S = Math.max(1.6, uz * .54), fz = (d.k.n * 2.399) % 6.283, N = []; let sn0 = null, hz = [0, 0], tut = false; for (let t = 0; t <= bitis + .001; t += .25) { const o = xy(YOL[id], t), g = [z0[0] + .42 * Math.sin(t * 1.15 + fz), z0[1] + .42 * Math.cos(t * .95 + fz * 1.7)]; if (t <= tv || tut) { const c = tut ? o : g; N.push([yv(t), c[0], c[1], 0]); sn0 = c; continue; }   const hd = [o[0] - sn0[0], o[1] - sn0[1]], uz1 = Math.hypot(...hd), ist = Math.min(7, uz1 / .25), dv = [hd[0] / (uz1 || 1) * ist - hz[0], hd[1] / (uz1 || 1) * ist - hz[1]], dm = Math.hypot(...dv), kk = dm > 1.5 ? 1.5 / dm : 1; hz = [hz[0] + dv[0] * kk, hz[1] + dv[1] * kk]; sn0 = [sn0[0] + hz[0] * .25, sn0[1] + hz[1] * .25]; if (Math.hypot(sn0[0] - o[0], sn0[1] - o[1]) < .15) tut = true; N.push([yv(t), sn0[0], sn0[1], 0]); } for (const q of YOL[id]) if (q[3]) { const k = N.findIndex((x) => Math.abs(x[0] - q[0]) < .13); if (k >= 0) N[k] = q; else N.push(q); } N.sort((a, b) => a[0] - b[0]); YOL[id] = N; }
    } }
  { const v = kor || (penal && V.find((q) => q.tur === 'sut' && q.kim && q.t > .7)); if (v) { const tar = v.top[1] < EN / 2 ? -1 : 1, tv = v.t, dg = DEG[v.kim].find((q) => Math.abs(q.t - tv) < .02), z = V.find((q) => q.t > tv && q.kim), g0 = penal ? [BOY - v.top[0], EN / 2 - v.top[1]] : z ? [z.top[0] - v.top[0], z.top[1] - v.top[1]] : [-.3, -tar], m = Math.hypot(...g0) || 1, g = [g0[0] / m, g0[1] / m], c = [dg.p[0] - v.top[0], dg.p[1] - v.top[1]], y = c[0] * g[1] - c[1] * g[0] < 0 ? -1 : 1, L = [g[1] * y, -g[0] * y]  , [ge, ya] = penal ? [3.5, 1.5] : [2.9, 2.3], B = [dg.p[0] - g[0] * ge + L[0] * ya, dg.p[1] - g[1] * ge + L[1] * ya], t0 = Math.max(.25, tv - 1.75), N = []; for (let t = 0; t < tv - .06; t += .12) { const u = kis((t - t0) / (tv - t0), 0, 1), k = u * u * (1.35 - .35 * u); N.push([yv(t), B[0] + (dg.p[0] - B[0]) * k, B[1] + (dg.p[1] - B[1]) * k, 1]); } YOL[v.kim] = [...N, ...YOL[v.kim].filter((q) => q[0] >= tv - .011)]; koseId = v.kim; } }
  let sarilan = null; if (gol && e.sonuc === 'gol') { const xy = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const a = N[k], b = N[k + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }, G = YOL[golcu], t0 = tg + .3, g0 = xy(G, t0), YK = DUR.filter((s) => s.k.h === huc && !s.k.kaleci && s.k.id !== golcu && !(DEG[s.k.id] || []).some((q) => q.t > t0)).map((s) => { const a = xy(YOL[s.k.id], t0); return [Math.hypot(a[0] - g0[0], a[1] - g0[1]), s.k.id]; }).sort((a, b) => a[0] - b[0]).slice(0, 3); let ilkTaraf = 0;
    YK.forEach(([, id], sira) => { const N = YOL[id], p = xy(N, t0), q = xy(N, t0 - .2), v = [(p[0] - q[0]) / .2, (p[1] - q[1]) / .2], W = N.filter((x) => x[0] < t0 - .05); let yan = 0, var_ = 0; const h = 1 / 30; for (let f = 0, t = t0; t <= bitis + 1e-6; f++, t += h) { if (f % 9 === 0) W.push([t, p[0], p[1], 0]); const a = xy(G, Math.min(bitis, t + .1)), b = xy(G, Math.max(0, t - .3)), gv = [(a[0] - b[0]) / .4, (a[1] - b[1]) / .4], gh = Math.hypot(...gv), u = gh > .4 ? gv.map((x) => x / gh) : [0, 1], r = [-u[1], u[0]], g = xy(G, t); if (!yan) { const w = (p[0] - g[0]) * r[0] + (p[1] - g[1]) * r[1]; yan = sira === 0 ? (w < 0 ? -1 : 1) : sira === 1 ? -ilkTaraf : ilkTaraf; if (sira === 0) ilkTaraf = yan; }
        const of = (SARILMA ? [[.84, .28], [1.25, .85], [1.75, 1.45]] : [[1.15, .30], [1.45, .95], [1.95, 1.6]])[sira], hx = g[0] + r[0] * yan * of[0] - u[0] * of[1], hy = g[1] + r[1] * yan * of[0] - u[1] * of[1], dx = hx - p[0], dy = hy - p[1], m = Math.hypot(dx, dy);   const kp = m > .01 ? Math.min(2.2, Math.sqrt(6 * m) / m) : 2.2; let ix = gv[0] + dx * kp, iy = gv[1] + dy * kp; const hz = Math.hypot(ix, iy), k = hz > 7.6 ? 7.6 / hz : 1; let ax = (ix * k - v[0]) * 5, ay = (iy * k - v[1]) * 5; const am = Math.hypot(ax, ay), z = am > 5.5 ? 5.5 / am : 1; v[0] += ax * z * h; v[1] += ay * z * h; p[0] += v[0] * h; p[1] += v[1] * h; if (!SARILMA) for (const [o, ara] of [[g, .98], ...YK.slice(0, sira).map(([, k]) => [xy(YOL[k], t), .92])]) {   const ex = p[0] - o[0], ey = p[1] - o[1], q = Math.hypot(ex, ey) || 1e-6; if (q >= ara) continue; const it = Math.min(ara - q, 3.2 * h), nx = q > 1e-5 ? ex / q : r[0] * yan, ny = q > 1e-5 ? ey / q : r[1] * yan; p[0] += nx * it; p[1] += ny * it; const ic = (v[0] - gv[0]) * nx + (v[1] - gv[1]) * ny; if (ic < 0) { v[0] -= nx * ic; v[1] -= ny * ic; } } if (sira === 0 && !var_ && m < .3) { var_ = t; if (SARILMA && t + .6 < bitis) sarilan = { id, kime: golcu, bas: yv(t - tg), bitis: yv(t - tg + .55), kol: null, yan }; } }
      if (W[W.length - 1][0] < bitis) W.push([bitis, p[0], p[1], 0]); YOL[id] = W; }); }
   
  if (gol && e.sonuc === 'gol') { const xy = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const a = N[k], b = N[k + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }, G = YOL[golcu], CX = 104.5, CY = 71, EN_ = 1.75, t0 = tg + .35, h = .25, n = Math.ceil((bitis - t0) / h), yakinlar = new Set([golcu, KS.id, ...(sarilan ? [sarilan.id] : [])]);
    for (const s of DUR) { const id = s.k.id; if (yakinlar.has(id) || (DEG[id] || []).some((q) => q.t > t0)) continue; const N = YOL[id], I = []; let en = 0, yon = 0;
      for (let i = 0; i <= n; i++) { const t = t0 + i * h, p = xy(N, t), g = xy(G, t), dx = g[0] - CX, dy = g[1] - CY, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, il = (p[0] - CX) * ux + (p[1] - CY) * uy, yan = (p[1] - CY) * ux - (p[0] - CX) * uy, ic = t > tg + 1 && il > 1.5 && il < L - .2, eks = ic ? Math.max(0, EN_ - Math.abs(yan)) : 0; if (eks > en) { en = eks; yon = yan < 0 ? -1 : 1; } I.push({ t, p, ux, uy, yan, ic }); }
      if (!en) continue; const F = I.map((q) => (q.ic ? kis(EN_ - q.yan * yon, 0, 3.4) : 0)), w = Math.round(1.4 / h), S = I.map((_, i) => { let m = 0; for (let k = -w; k <= w; k++) { const f = F[i + k]; if (f) m = Math.max(m, f * (1 - yum(Math.abs(k) / (w + 1)))); } return m; });
       
      const bas_ = N.filter((q) => q[0] < t0 - .05), yap = (o) => I.map((q, i) => { const b = yum((q.t - t0) / 1.3) * o; return [q.t, q.p[0] - q.uy * yon * S[i] * b, q.p[1] + q.ux * yon * S[i] * b, 0]; }), sert = (L) => { let h = 0, a = 0, v0 = null; for (let i = 1; i < L.length; i++) { const v = [(L[i][1] - L[i - 1][1]) / .25, (L[i][2] - L[i - 1][2]) / .25]; h = Math.max(h, Math.hypot(...v)); if (v0) a = Math.max(a, Math.hypot(v[0] - v0[0], v[1] - v0[1]) / .25); v0 = v; } return [h, a]; }, ilk = sert(yap(0)); let o = 1, Yn = yap(1); for (let k = 0; k < 7; k++) { const [h, a] = sert(Yn); if (h <= Math.max(7.4, ilk[0] + .05) && a <= Math.max(7, ilk[1] + .05)) break; o *= .8; Yn = yap(o); } YOL[id] = [...bas_, ...Yn]; } }
   
  if (e.cins === 'penalti') for (const s of DUR) { const id = s.k.id; if (id === KS.id || s.k.kaleci || (DEG[id] || []).some((q) => q.t <= ts + .05)) continue; YOL[id] = YOL[id].map((q) => { const dy = Math.abs(q[2] - EN / 2), en = Math.min(88, dy < 9.5 ? 94 - Math.sqrt(90.25 - dy * dy) : 94) + 6 * Math.max(0, q[0] - ts - .5); return q[1] > en ? [q[0], en, q[2], q[3]] : q; }); }
   
  { const xt = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const u = kis((t - N[k][0]) / (N[k + 1][0] - N[k][0]), 0, 1); return N[k][1] + (N[k + 1][1] - N[k][1]) * u; }; for (const v of V) { if (!v.kime || v.kime[0] !== huc || v.t > ts + .01 || v.t < 0 || !YOL[v.kime]) continue; for (let tur = 0; tur < 4; tur++) {
    const SV = DUR.filter((s) => s.k.h !== huc).map((s) => [xt(YOL[s.k.id], v.t), s.k.id]).sort((x, y) => y[0] - x[0]), sinir = Math.max(SV[1][0], v.top ? v.top[0] : topYer(v.t)[0], BOY / 2), ac = xt(YOL[v.kime], v.t) - sinir + .3; if (ac <= .1) break;
    const b = SV.find(([, id]) => id !== KS.id && !(DEG[id] || []).some((q) => Math.abs(q.t - v.t) < 3)); if (!b) break; const d = xt(YOL[v.kime], v.t) + .35 - b[0]; if (d <= 0) break; const T = Math.max(1.2, d * 1.25);
    YOL[b[1]] = YOL[b[1]].map((q) => { const u = Math.min(1, Math.abs(q[0] - v.t) / T); return q[3] ? q : [q[0], Math.min(BOY - 2, q[1] + d * (1 - yum(u))), q[2], q[3]]; }); } } }
   
  if (o.basla) for (const q of DUR) { const N = YOL[q.k.id], b = q.sabit && q.iz[0]; if (!b || !N?.length) continue; const dx = b[0] - N[0][1], dy = b[1] - N[0][2], u = Math.hypot(dx, dy); if (u < .02 || (DEG[q.k.id] || []).some((v) => v.t < .05)) continue; const ilk = (DEG[q.k.id] || []).map((v) => v.t).sort((a, c) => a - c)[0] ?? 99, T = Math.min(Math.max(2.5, u / 1.6), ilk); for (const v of N) if (!v[3] || v[0] === 0) { const w = 1 - yum(v[0] / T); v[1] += dx * w; v[2] += dy * w; } N[0][3] = 1; }
   
  { const I = Object.keys(YOL), yer = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const u = kis((t - N[k][0]) / (N[k + 1][0] - N[k][0]), 0, 1); return [k, u, N[k][1] + (N[k + 1][1] - N[k][1]) * u, N[k][2] + (N[k + 1][2] - N[k][2]) * u]; };
    for (let tur = 0; tur < 14; tur++) { let en = 0; for (let t = 0; t <= bitis; t += .12) { const P = I.map((id) => yer(YOL[id], t)); for (let a = 0; a < I.length; a++) for (let b = a + 1; b < I.length; b++) {
      let dx = P[a][2] - P[b][2], dy = P[a][3] - P[b][3]; if (dx * dx + dy * dy > 2.5601) continue;   let h = Math.hypot(dx, dy); const SN = (I[a] === KS.id && I[b][0] === huc) || (I[b] === KS.id && I[a][0] === huc) ? 1.6 : .85;   if (h >= SN) continue; en = 1; if (h < .05) { dx = (a % 2) - .5; dy = .5; h = Math.hypot(dx, dy); } if ((I[a] === KS.id || I[b] === KS.id) && P[a][2] > 102.5) { dy = (dy < 0 ? -1 : 1) * Math.max(Math.abs(dy), .1); dx *= .2; }   const it = (SN - Math.min(h, SN)) * .45;
      const serbest = (i) => { const [k, u] = P[i], N = YOL[I[i]]; return I[i] === KS.id && t > ts ? 0 : (N[k][3] ? 0 : 1 - u) + (N[k + 1][3] ? 0 : u); }, fa = serbest(a), fb = serbest(b), g = fa + fb; if (g < .05) continue;
      for (const [i, f, y] of [[a, fa / g, 1], [b, fb / g, -1]]) { const [k, u] = P[i], N = YOL[I[i]], w = it * f * y * 1.6; if (!N[k][3]) { N[k][1] += dx / h * w * (1 - u); N[k][2] += dy / h * w * (1 - u); } if (!N[k + 1][3]) { N[k + 1][1] += dx / h * w * u; N[k + 1][2] += dy / h * w * u; } } } } for (const id of I) if (!CZ.has(id)) for (const q of YOL[id]) if (!q[3] && q[1] > 104.7 && Math.abs(q[2] - EN / 2) < 4.4) q[1] = 104.7; if (!en) break; }
    for (const id of I) YOL[id] = yumusat(YOL[id].map((q) => [q[0], id !== KS.id && !q[3] && Math.abs(q[2] - EN / 2) < 4.4 ? Math.min(q[1], CZ.has(id) ? 105.4 : 104.7) : kis(q[1], .3, id === koseId ? 109 : 106.8), id === koseId ? kis(q[2], -4.5, 72.5) : kis(q[2], -.8, 68.8), q[3]]), id === KS.id, [40, 12, 3, 1]).map((q) => [yv(q[0]), yv(q[1], 2), yv(q[2], 2)]); }
   
  { const hakYer = (b) => { const g = yum(kis((b[0] - 20) / 24, 0, 1)); return [kis(b[0] + 14 - 27 * g, 19, 88), kis(b[1] + (b[1] > 34 ? -12 : 12), 8, 60)]; };   const w = [], p = (() => { const b = topYer(0); return hakYer(b); })(), v = [0, 0]; for (let f = 0; f < n; f++) { const t = f * dt, b = topYer(Math.min(t, ts)); if (f % 18 === 0) w.push([yv(t), yv(p[0], 2), yv(p[1], 2)]); const c = hakYer(b); let ix = (c[0] - p[0]) * .8, iy = (c[1] - p[1]) * .8; const h = Math.hypot(ix, iy), q = h > 6 ? 6 / h : 1; ix *= q; iy *= q; const a = Math.hypot(ix - v[0], iy - v[1]) * 3, g = a > 3.5 ? 3.5 / a : 1; v[0] += (ix - v[0]) * 3 * g * dt; v[1] += (iy - v[1]) * 3 * g * dt; p[0] += v[0] * dt; p[1] += v[1] * dt; } YOL.hakem = w; }

   
   
  if (!gol && e.cins !== 'penalti' && !e.disari && YOL[golcu] && !V.some((v) => v.kim === golcu && v.t > ts + .02)) { const N = YOL[golcu], nx = (t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const a = N[k], b = N[k + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }; YOL[golcu] = N.map((q) => (q[0] <= ts + .02 ? q : [q[0], ...nx(ts + 1.2 * (1 - Math.exp(-(q[0] - ts) / 1.2))).map((v) => Math.round(v * 100) / 100), ...q.slice(3)])); }
  let kayan = null; if (gol && e.cins !== 'penalti') { const xy = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const a = N[k], b = N[k + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }, v = xy(YOL[golcu], ts), aday = DUR.filter((s) => s.k.h !== huc && s.k.id !== KS.id && !DEG[s.k.id]).map((s) => { const N = YOL[s.k.id], a = xy(N, ts - .1), b = xy(N, ts + .1), h = [(b[0] - a[0]) / .2, (b[1] - a[1]) / .2], hh = Math.hypot(...h), dx = v[0] - a[0], dy = v[1] - a[1], m = Math.hypot(dx, dy); return { id: s.k.id, m, hh, h, yon: (dx * h[0] + dy * h[1]) / (m * hh || 1) }; }).filter((q) => q.m > 1.6 && q.m < 5.2 && q.hh > 3.2 && q.yon > .7).sort((a, b) => a.m - b.m)[0]; if (aday) { const S = (BOY - v[0]) * aday.h[1] - (EN / 2 - v[1]) * aday.h[0]; kayan = [{ id: aday.id, bas: yv(ts - .28), taraf: S > 0 ? 1 : -1, otur: yv(ts + 1.15) }]; } }
  if (sarilan) { sarilan.kol = sarilan.yan > 0 ? 'sol' : 'sag'; delete sarilan.yan; }
  const KY = YOL[KS.id], yk = (() => { let r = KY[0]; for (const q of KY) if (q[0] <= ts + .05) r = q; return r; })(), yx = kal && kal.y < yk[2] ? -1 : 1, svn = kal ? kal.t : ts + .5;
   
  if (!globalThis.SIYIR_KAPALI) for (let k = 0; k < V.length - 1; k++) { const a = V[k], b = V[k + 1]; const sutM = a.tur === 'sut' && !penal && b.tur !== 'blok'; if (!(a.tur === 'pas' || sutM) || b.t - a.t < .3) continue; const top_ = topParca(a, b), dx = b.top[0] - a.top[0], dy = b.top[1] - a.top[1], L = Math.hypot(dx, dy); if (L < 3) continue; const nx = -dy / L, ny = dx / L;
    for (const q of kisi) { const id = q.id, N = YOL[id]; if (!N || N.length < 2 || (sutM && id === KS.id)   || KIM[id]?.id === a.kim || id === a.kim || id === b.kim || KIM[id]?.id === b.kim) continue; const xy = (t) => { let j = 0; while (j < N.length - 2 && t > N[j + 1][0]) j++; const c = N[j], d = N[j + 1], u = kis((t - c[0]) / (d[0] - c[0] || 1), 0, 1); return [c[1] + (d[1] - c[1]) * u, c[2] + (d[2] - c[2]) * u]; };
      let en = SIYIR.ara, te = 0, w = 0; for (let t = a.t + .1; t < b.t - .1; t += .03) { const T = top_(t); if (T.h > 1.85) continue; const p = xy(t), m = Math.hypot(p[0] - T.x, p[1] - T.y); if (m < en) { en = m; te = t; w = (p[0] - T.x) * nx + (p[1] - T.y) * ny; } } if (!te) continue;
      const kendi_ = Math.min(9, ...(DEG[id] || []).map((g) => Math.abs(g.t - te)), ...N.filter((g) => g[3]).map((g) => Math.abs(g[0] - te))), g = Math.min(SIYIR.sure, kendi_ - .05); if (g < .45) continue; const pay = (w < 0 ? -1 : 1) * (SIYIR.ara - Math.abs(w)), Z = [...new Set([...N.map((c) => c[0]), ...[-1, -.75, -.5, -.25, 0, .25, .5, .75, 1].map((u) => yv(kis(te + u * g, N[0][0], N[N.length - 1][0])))])].sort((x, y) => x - y), SB = new Map(N.map((c) => [c[0], c[3]]));
      YOL[id] = Z.filter((t, j) => SB.has(t) || !Z.some((o, h) => h !== j && SB.has(o) && Math.abs(o - t) < .06)).map((t) => { const p = xy(t), f = pay * (1 - yum(Math.abs(t - te) / g)); return [t, p[0] + nx * f, p[1] + ny * f, SB.get(t) || 0]; }); } }
   
  for (const id of Object.keys(YOL)) { const N = YOL[id]; if (!N?.length) continue; const R = []; for (const q of N) { const o = R[R.length - 1]; if (o && q[0] - o[0] < .02) { if (q[3] && !o[3]) R[R.length - 1] = q; continue; } R.push(q); } if (id === KS.id) for (const q of R) if (!q[3]) q[1] = Math.min(q[1], 104.7); YOL[id] = R; }
  const CIKTI = {
    ...(sarilan ? { sarilan } : {}), ...(kayan ? { kayan } : {}), ad: `y${e.yari}-${Math.round(e.sn)}`, sure: [0, yv(bitis)], takimlar: { e: { yon: evden ? 1 : -1 }, r: { yon: evden ? -1 : 1 } },
    kisiler: [...kisi.map((k) => ({ id: k.id, takim: k.h, no: +k.id.slice(1), gorev: k.kaleci ? 'kaleci' : k.mevki, kat: DEG[k.id] ? 'A' : 'B', oid: k.oid, yol: YOL[k.id] })), { id: 'hakem', takim: 'hakem', no: 0, gorev: 'hakem', kat: 'B', yol: YOL.hakem }],
    kaleci: { id: KS.id, taraf: yx < 0 ? 'sag' : 'sol', yerelX: yx, hamle: e.disari ? yv(bitis + 1.5)   : yv(Math.max(ts - .24, svn - .46))  , uzanma: yv(e.disari ? bitis + 1.9 : svn - .02), yana: kal ? yv(kis(Math.abs(kal.y - yk[2]) - (kal.tut ? 0 : .3), 0, !kal.tut && S0[0] > BOY - 4 ? 1.55 : 1.95)) : 0, y: kal ? yv(kis(kal.h, .2, 2.2), 2) : .6, tut: !!(kal && kal.tut) },
    ...(KAPMALAR.length ? { kapma: KAPMALAR } : {}), ...(CALIMLAR.length ? { calim: CALIMLAR } : {}), ...(SICRA.length ? { sicra: SICRA } : {}),  
    top: { yaricap: R, dokunuslar: V.map((v) => ({ ...v, top: v.top.map((x) => yv(x)) })) },
    bag: { yari: e.yari, sn: e.sn, dk: e.dk, takim: e.takim, evden, id: e.id, ad: e.ad, asistId: e.asistId || null, sonuc: e.sonuc, cins: e.cins, kafa, sutT: ts, golT: gol ? tg : null, ...(kaleciOn ? { kaleciOn } : {}), ...(e.disari ? { disari: { ...e.disari, sahneId: SAKAT()?.id || null } } : {}) },
  };
  return o.eslik === false ? CIKTI : eslikKur(CIKTI);
}
 
export function sakatCikar(m, iz, i) {
  const L = m.olaylar, k = L[i]; if (k.tur !== 'sakatlik') throw new Error('sakatlık değil');
  const ard = L.slice(i + 1).find((q) => q.tur !== 'degisiklik' && q.tur !== 'sakatlik'); if (!ard || ard.yari !== k.yari || ard.sn - k.sn < 15) throw new Error('oyun durmamış');
  let j = i - 1; while (j >= 0 && L[j].tur === 'sakatlik') j--; const o = L[j], pas = o && o.tur === 'pas' && o.iyi && o.digerId; if (!o || o.yari !== k.yari || k.sn - o.sn > 6 || !(pas || o.tur === 'kapma' || o.tur === 'kesme')) throw new Error('oyun zaten durmuş');
  const id = pas ? o.digerId : o.id; if (id === k.id) throw new Error('top sakatlananda'); const x0 = pas ? o.x2 : o.x, y0 = pas ? o.y2 : o.y, yn = y0 < EN / 2 ? -1 : 1, y = o.takim === m.ev ? 1 : -1, x = kis(x0 + y * 2.2, 3, BOY - 3), yy = kis(y0 + yn * 3.2, 2.5, EN - 2.5);
  const sn = Math.max(o.sn, k.sn) + 2.1, s = { yari: k.yari, sn, dk: k.dk, tur: 'sut', takim: o.takim, id, ad: pas ? o.diger : o.ad, x, y: yy, sonuc: 'auta', xg: 0, cins: 'acik', vucut: 'ayak', disari: { sakat: k.id, takim: k.takim, ad: k.ad, sn: k.sn, x: kis(x + y * 5, 3, BOY - 3), y: yn < 0 ? -1.7 : EN + 1.7 } };
  const kur = () => atakCikar({ ...m, olaylar: [...L.slice(0, i + 1), s] }, iz, i + 1); let J = kur(); const sid = J.bag.disari.sahneId; if (sid) {  
    const bul = () => { const A = atakKur(J); let t = .3; while (t < 1.6 && A.hiz(sid, t).v > .55) t += .05; return [t, A.yon(sid, t)]; }; s.disari.yon = bul()[1]; J = kur(); const [bas, yon] = bul(); J.yatan = [{ id: sid, bas: yv(bas) }]; J.bag.disari.yon = yv(yon); }
  J.parca = true; return J;
}
 
 
function tacaCikar(J, son, al) {
  const V = J.top.dokunuslar, n = V.indexOf(al), c = al.top[1] < EN / 2 ? -1 : 1, kim = al.kim, tA = al.t; if (n < 1 || Math.min(al.top[1], EN - al.top[1]) > 4) return; const a = V[n - 1].top, dy = (c < 0 ? -.9 : EN + .9) - a[1], dx = al.top[0] - a[0], L = Math.hypot(dx, dy) || 1, v = Math.min(9, L / Math.max(.3, al.t - V[n - 1].t)) * .5;
  V.length = n; V.push({ t: tA, tur: 'yer', kim: null, ayak: null, siddet: 0, oran: 1.3, top: [al.top[0], a[1] + dy, R] }, { t: yv(tA + 1.3), tur: 'yer', kim: null, ayak: null, siddet: 0, top: [al.top[0] + dx / L * v, a[1] + dy + Math.sign(dy) * Math.max(.8, Math.abs(dy / L * v)), R] });
  const k = J.kisiler.find((q) => q.id === kim); if (k) k.yol = k.yol.map(([t, x, y]) => [t, x, yv(y - c * 2.2 * yum((t - tA + 2) / 1.7))]); J.sure[1] = yv(tA + 1.1); J.golcu = V[n - 1].kim || J.kisiler[0].id;  
}
export function parcaCikar(m, iz, i, o = {}) {
  let e = m.olaylar[i], kap = null; if (o.kayip && e.tur === 'pas' && !e.iyi) {   kap = kapan(m.olaylar, i); if (!kap) throw new Error('topu alan belli değil'); e = { ...e, iyi: 1, digerId: kap.id, diger: kap.ad }; } if (e.tur !== 'pas' || !e.iyi || !e.digerId) throw new Error('isabetli pas değil'); const ev = e.takim === m.ev, y = (ev ? 1 : -1) * (kap ? -1 : 1), x = kis(e.x2 + y * 6, 2, BOY - 2), d = Math.hypot(e.x2 - e.x, e.y2 - e.y) / 11.8;
  const kpt = o.kayip && !kap ? kaptiran(m.olaylar, i) : null, su = kpt ? Math.hypot(kpt.x - e.x2, kpt.y - e.y2) || 1 : 1, s = { yari: e.yari, sn: e.sn + 1.6, dk: e.dk, tur: 'sut', takim: e.takim, id: e.digerId, ad: e.diger, x, y: o.tam && Math.abs(x - e.x2) < 4 ? e.y2 + (e.y2 > EN / 2 ? -6 : 6) : e.y2, sonuc: 'auta', xg: 0, cins: 'acik', vucut: 'ayak' }, J = (kpt && Object.assign(s, { sn: kpt.sn + .8, ...(su > 1.5 ? { x: kis(kpt.x + (kpt.x - e.x2) / su * 5, 1, BOY - 1), y: kis(kpt.y + (kpt.y - e.y2) / su * 5, 1, EN - 1) } : {})   }), 0) || atakCikar({ ...m, olaylar: [...m.olaylar.slice(0, i), e, s] }, iz, i + 1, { ...o, eslik: false }), pas = J.top.dokunuslar.filter((q) => q.tur === 'pas');
  const son = pas[pas.length - 1], al = J.top.dokunuslar.find((q) => q.t > son.t && q.kim); let bit = Math.min(J.bag.sutT - (o.tam ? .3 : .75), (al ? al.t : son.t + d) + (o.tam ? .02 : 1.2)); if (!(al && bit > al.t + (o.tam ? 0 : .15))) throw new Error('alıcıya yer yok');
  if (kpt) {   const A = atakKur(J), h = e.takim === m.ev ? [kpt.x, kpt.y] : [BOY - kpt.x, EN - kpt.y]; let en = 1e9; for (let t = al.t; t < J.bag.sutT - .3; t += .05) { const c = A.top(t), u = Math.hypot(c.x - h[0], c.y - h[1]); if (u < en) { en = u; bit = t; } } bit = Math.max(bit, al.t + .02); }
  J.sure = [J.sure[0], +bit.toFixed(3)]; J.parca = true; if (kap && kap.bas === 'tac') tacaCikar(J, son, al); return eslikKur(J);
}
