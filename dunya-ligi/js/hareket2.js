

import { BOY, EN } from './motor2.js?v=27256664412702';

const kis = (x, a, b) => (x < a ? a : x > b ? b : x);


import { sutYolu } from './sut-yolu.js?v=27256664412702';
const uzak = (a, b) => Math.sqrt(a * a + b * b);  
const DAV = { tepki: [.35, .95], olu: 2.4, sure: [1.1, 3.2], hat: .75, adam: .55, ara: 1.5 };
const sac = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
 
export const topOran = (k, uc) => (uc ? k * (1.3 - .3 * k) : k);
 
const ILERI = { SNT: 1, SLK: 1, SGK: 1, OOS: 1 };
export const SINIR = { tepe: 8.9, kos: 5.2, ivme: 4.4, yavas: 5.8 };


const USTA = { is: 7, isYavas: 8.4, yer: 3.4, yerYavas: 4.2, yan: 3.2, yanRol: 3.6, tum: 6.2, kademe: [3.8, 5.2], yanKay: 1.6, gor: .3, bagli: 12000, sonra: 40, sonraSn: 1.2, yanTum: 4, tasma: .8 };


function yumusakAdim(o, Q, dt) {
  const n = Q.length, g = Q.map(q => q[2] / dt), M = [], dt2 = dt * dt;
  for (let i = 0; i < n; i++) { M[i] = []; for (let j = 0; j < n; j++) { const K = Math.ceil(Math.min(g[i], g[j])), t = K * g[i] * g[j] - (g[i] + g[j]) * K * (K - 1) / 2 + (K - 1) * K * (2 * K - 1) / 6; M[i][j] = t * dt2 * dt2 + (i === j ? 1 / Q[i][3] : 0); } M[i][n] = Q[i][0] - o.x - Q[i][2] * o.vx; M[i][n + 1] = Q[i][1] - o.y - Q[i][2] * o.vy; }
  for (let i = 0; i < n; i++) for (let r = i + 1; r < n; r++) { const c = M[r][i] / M[i][i]; for (let k = i; k < n + 2; k++) M[r][k] -= c * M[i][k]; }
  let ax = 0, ay = 0; const X = [], Y = []; for (let i = n - 1; i >= 0; i--) { let x = M[i][n], y = M[i][n + 1]; for (let k = i + 1; k < n; k++) { x -= M[i][k] * X[k]; y -= M[i][k] * Y[k]; } X[i] = x / M[i][i]; Y[i] = y / M[i][i]; ax += X[i] * g[i] * dt2; ay += Y[i] * g[i] * dt2; }
  return [o.vx + ax * dt, o.vy + ay * dt];
}

 
 
export const KOSU = { kapali: false, enAz: 8.1, enCok: 9.3, is: 8.63, dinc: 1.5, tempo: 1.35, pres: .22, presDinc: 1.1, uzak: 15, uzakG: 8   };
const tepeHizi = (k) => (KOSU.kapali || !k ? SINIR.tepe : KOSU.enAz + (KOSU.enCok - KOSU.enAz) * kis((k[0] - 40) / 55, 0, 1));
export function hareketKur(m, a = {}) {
  const hz = a.hz || 5, dt = 1 / hz, HX = { }, oy = m.oyuncular.map((o, i) => ({ i, id: o.id, ev: o.takim === m.ev, m: o.mevki, capa: o.capa || [50, 34], x: 0, y: 0, vx: 0, vy: 0, hedef: null, dur: null, gec: 0, faz: i * 1.7, tx: .5, ty: .5, tau: .5, px: null, py: null, pz: .5, pn: 0, hx: .5, hy: .5, tb: false, at: -1, kyan: 1, tepe: tepeHizi(o.kosu), kon: o.kosu ? kis((o.kosu[1] - 40) / 60, 0, 1) : 1, gir: o.girdi || 0 }));
  oy.forEach(o => { HX[o.id] = o; });
  const don = (o, x, y) => (o.ev ? [x, y] : [BOY - x, EN - y]);        
  const orada = new Set(m.oyuncular.filter(o => o.basladi).map(o => o.id));  
  const yarilar = [1, 2].map(yr => {
    const L = m.olaylar.filter(e => e.yari === yr), son = L.length ? L[L.length - 1].sn : 0, n = Math.ceil(son * hz) + 1;
     
    const K = []; const it = (sn, x, y, id, uc = 0) => { const s = K.length ? K[K.length - 1][0] : -1; K.push([Math.max(sn, s + .05), x, y, id, uc]); };  
    it(0, BOY / 2, EN / 2, null);
    const durum = [];            
    const isler = [];             
    let oncekiDur = 0;
    for (const [ei, e] of L.entries()) {
      if (e.tur === 'kirmizi') orada.delete(e.id); else if (e.tur === 'degisiklik') { orada.delete(e.cikanId); if (e.girenId) orada.add(e.girenId); }
      if (e.tur === 'pas') {
        const uz = uzak(e.x2 - e.x, e.y2 - e.y), hiz = uz > 30 ? 15 : 11.8, u = uz / hiz;
        it(e.sn - u, e.x, e.y, e.id); isler.push([Math.max(oncekiDur, e.sn - u), e.id, e.x, e.y]);
        it(e.sn, e.x2, e.y2, e.digerId || null, 1); if (e.digerId && e.iyi) isler.push([e.sn, e.digerId, e.x2, e.y2]);
      } else if (e.tur === 'sut') {
        it(e.sn, e.x, e.y, e.id); isler.push([e.sn, e.id, e.x, e.y]);
         
        if (e.cins === 'acik' || e.cins === 'korner' || e.cins === 'serbest') { const sg = e.takim === m.ev, ix = sg ? e.x : BOY - e.x; if (ix > 84) { const ON = { SNT: 0, SLK: 1, SGK: 1, OOS: 2, OS: 3, STP: e.cins === 'acik' ? 9 : 1 }; const ad = oy.filter(o => orada.has(o.id) && o.ev === sg && o.id !== e.id && o.id !== e.asistId && ON[o.m] != null && ON[o.m] < 9).sort((p, q) => ON[p.m] - ON[q.m] || p.i - q.i).slice(0, 3); const yn = (sg ? e.y : EN - e.y) > 34 ? -1 : 1; ad.forEach((o, i) => { const z = [[97, 34 + yn * 3], [94.5, 34 + yn * 9], [92, 34 - yn * 2], [93.5, 34 + yn * 5], [90.5, 34 + yn * 1]][i]; isler.push([e.sn, o.id, sg ? z[0] : BOY - z[0], sg ? z[1] : EN - z[1]]); }); } }
        const sag = e.takim === m.ev, sy = sutYolu(e, sag), tx = sy.x, ty = sy.y, uc = e.sn + sy.T; if (sy.ara) it(e.sn + sy.ara.T, sy.ara.x, sy.ara.y, null, 1); it(uc, kis(tx, -8, BOY + 8), ty, null, 1);
         
        if (e.sonuc === 'auta') { const q = L.slice(ei + 1).find(o => o.x != null), uz = q && q.tur === 'pas' ? uzak(q.x2 - q.x, q.y2 - q.y) : 0, bas = q ? q.sn - uz / (uz > 30 ? 15 : 11.8) : uc + 8, h = Math.max(bas - 5, uc + (bas - uc) * .5); if (bas > uc + .5) { it(h, kis(tx, -8, BOY + 8), ty, q ? q.id : null); if (q) it((h + bas) / 2, sag ? BOY : 0, EN / 2 + (ty < EN / 2 ? -1 : 1) * Math.max(6, Math.abs(ty - EN / 2)), q.id); } }
        if (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine') it(uc + 4, kis(tx, -1.5, BOY + 1.5), ty, null);    
        if (e.sonuc === 'kurtaris' && e.digerId) isler.push([uc, e.digerId, sag ? BOY - .6 : .6, ty, e.sn - .8]);      
      } else if (['calim', 'kapma', 'kesme', 'uzaklastirma', 'hava', 'topKaybi', 'ofsayt', 'faul'].includes(e.tur) && e.x != null) { it(e.sn, e.x, e.y, e.id); isler.push([e.sn, e.id, e.x, e.y]); }
      else if (e.tur === 'penalti') { const sag = e.takim === m.ev; it(e.sn + 8, sag ? 94 : 11, 34, null); const su = L.slice(ei).find(q => q.tur === 'sut' && q.sn >= e.sn); if (su) durum.push([e.sn + 2, su.sn, 'pen', su.id, sag]); }
      else if (e.tur === 'gol') { it(e.sn + 14, BOY / 2, EN / 2, null); const sp = L.slice(ei).find(q => q.tur === 'pas' && q.sn > e.sn); if (sp) durum.push([e.sn + 3, sp.sn - uzak(sp.x2 - sp.x, sp.y2 - sp.y) / 11.8 + .1, 'santra']); }
      oncekiDur = e.sn;
    }
    K.sort((p, q) => p[0] - q[0]); isler.sort((p, q) => p[0] - q[0]);
    return { yr, n, son, K, isler, L, durum };
  });
  const sahada = new Set(m.oyuncular.filter(o => o.basladi).map(o => o.id));
  const out = [], QX = new Float64Array(oy.length), QY = new Float64Array(oy.length), QE = new Uint8Array(oy.length);  
  for (const Y of yarilar) {
    const { n, K, isler, L, durum } = Y, top = new Float32Array(n * 2), poz = new Float32Array(n * oy.length * 2).fill(-99), sah = new Int16Array(n).fill(-1), sahip = new Int8Array(n);
    const olay = L.filter(e => e.tur === 'degisiklik' || e.tur === 'kirmizi'); let oi = 0, ki = 0, ii = 0, sonTakim = Y.yr === 1 ? 1 : -1;
     
    for (const o of oy) { const [x, y] = don(o, kis(o.capa[0] * .55, 4, 50), o.capa[1]); o.x = x; o.y = y; o.vx = o.vy = 0; o.hedef = null; o.tx = BOY / 2; o.ty = EN / 2; o.px = o.py = null; o.pz = 0; o.pn = 0; o.tau = DAV.tepki[0] + (DAV.tepki[1] - DAV.tepki[0]) * sac(o.i, 3); }
     
    { const G = new Set(), YR = new Map(olay.filter(e => e.sn < .3 && e.girenId).map(e => [e.girenId, e.cikanId]));   for (const w of isler) { if (w[0] > 6) break; const o = HX[YR.get(w[1]) || w[1]]; if (!o || G.has(o.id) || !sahada.has(o.id) || o.m === 'KL') continue; G.add(o.id); const u = uzak(w[2] - o.x, w[3] - o.y), yol = Math.max(0, w[0] - .4) * 3; if (u > yol) { const r = (u - yol) / u, [cx, cy] = don(o, o.x + (w[2] - o.x) * r, o.y + (w[3] - o.y) * r), [x, y] = don(o, Math.min(cx, 52.3), cy); o.x = x; o.y = y; } } }
    let ic = oy.filter(o => sahada.has(o.id));   let basan = null, kademe = null; for (let f = 0; f < n; f++) {
      const t = f * dt;
      while (oi < olay.length && olay[oi].sn <= t) { const e = olay[oi++]; if (e.tur === 'kirmizi') sahada.delete(e.id); else { sahada.delete(e.cikanId); if (e.girenId) { sahada.add(e.girenId); const g = HX[e.girenId], c = HX[e.cikanId]; if (g && c) { g.capa = c.capa; g.x = c.x; g.y = c.y; g.vx = g.vy = 0; } } } }
      if (oi !== ic.oi) { ic = oy.filter(o => sahada.has(o.id)); ic.oi = oi; } while (ki < K.length - 2 && K[ki + 1][0] <= t) ki++;
      const A = K[ki], B = K[Math.min(ki + 1, K.length - 1)], sure = B[0] - A[0]; let k = sure > 0 ? kis((t - A[0]) / sure, 0, 1) : 1;
      if (sure > 7) k = kis((t - A[0]) / Math.min(sure, 5), 0, 1); else k = topOran(k, B[4]);             
      const tx = A[1] + (B[1] - A[1]) * k, ty = A[2] + (B[2] - A[2]) * k; top[f * 2] = tx; top[f * 2 + 1] = ty;
      const sid = (A[3] && HX[A[3]]) ? A[3] : (B[3] && HX[B[3]] ? B[3] : null); if (sid) sonTakim = HX[sid].ev ? 1 : -1; sahip[f] = sonTakim; sah[f] = sid ? HX[sid].i : -1;
       
      while (ii < isler.length && isler[ii][0] < t - .25) ii++;
      for (const o of oy) o.hedef = null;
      const D = durum.find(q => t >= q[0] && t < q[1]);
      const tasi = A[3] && HX[A[3]] && A[3] === B[3] && sure <= 7 && B[0] - t > 0 ? A[3] : null;  
      for (let j = ii; j < isler.length && isler[j][0] < t + 14; j++) {
        const o = HX[isler[j][1]], kal = isler[j][0] - t; if (!o || !sahada.has(o.id) || kal < (o.m === 'KL' ? -.25 : .01 - dt) || (isler[j][4] != null && t < isler[j][4]) || (D && D[2] === 'santra' && don(o, isler[j][2], isler[j][3])[0] > 52.6)) continue;  
        if (o.hedef) { const h = o.dur, s = h[h.length - 1], ara = kal + dt - s[2]; if (o.m === 'KL' || h.length > 3 || ara >= 2.5) continue; const u2 = uzak(isler[j][2] - s[0], isler[j][3] - s[1]); if (u2 < .6 || u2 / Math.max(.05, ara) < 7.5) h.push([isler[j][2], isler[j][3], kal + dt, USTA.bagli]); continue; }
        const k0 = o.m === 'KL' ? Math.max(.2, kal) : kal + dt  , uz = uzak(isler[j][2] - o.x, isler[j][3] - o.y); if (kal < (o.m === 'KL' ? 3 : 3.6) || uz / k0 > (o.m === 'KL' ? 3.4 : 3) || o.id === tasi) { o.hedef = [isler[j][2], isler[j][3], k0]; o.dur = [[isler[j][2], isler[j][3], k0, USTA.bagli]]; }
      }
      if (tasi && HX[tasi].hedef && HX[tasi].m !== 'KL') for (const g of [1.2, .5]) if (B[0] - t > g + .3) { const k2 = topOran(kis((t + g - A[0]) / sure, 0, 1), B[4]); HX[tasi].dur.unshift([A[1] + (B[1] - A[1]) * k2, A[2] + (B[2] - A[2]) * k2, g + dt, USTA.bagli * .1]); }  
      for (const o of oy) if (o.hedef && o.m !== 'KL') { const s = o.dur[o.dur.length - 1]; o.dur.push([s[0], s[1], s[2] + USTA.sonraSn, USTA.sonra]); }  
       
      const yolda = B[4] && A[3] && B[3] && sure <= 7 && HX[A[3]] && HX[B[3]] && HX[A[3]].ev === HX[B[3]].ev && t - A[0] > USTA.gor, rx = yolda ? B[1] : tx, ry = yolda ? B[2] : ty;
      const topYavas = f > 1 && uzak(tx - top[(f - 1) * 2], ty - top[(f - 1) * 2 + 1]) * hz < 8.6, fo = Math.max(0, f - 2), bvx = yolda ? 0 : kis((tx - top[fo * 2]) / Math.max(1, f - fo) * hz, -7, 7), bvy = yolda ? 0 : kis((ty - top[fo * 2 + 1]) / Math.max(1, f - fo) * hz, -7, 7);
      const kaleX = sonTakim === 1 ? BOY : 0, kU = uzak(kaleX - rx, 34 - ry) || 1, kux = (kaleX - rx) / kU, kuy = (34 - ry) / kU, savunan = ic.filter(o => (o.ev ? 1 : -1) !== sonTakim && o.m !== 'KL');
       
      let y1 = null, y2 = null, d1 = 1e9, d2 = 1e9, p1 = 1e9, p2 = 1e9; for (const o of savunan) { const gecik = uzak(kaleX - o.x, 34 - o.y) - kU, p = uzak(o.x - rx, o.y - ry) + kis(gecik, 0, 5) * 2.2 - (o === basan ? 1.8 : 0); if (p < p1) { y1 = o; p1 = p; } }
       
      const kd = kis(3.4 + kU * .025, USTA.kademe[0], USTA.kademe[1]), kyx = rx + kux * kd, kyy = ry + kuy * kd; for (const o of savunan) { if (o === y1) continue; const p = uzak(o.x - kyx, o.y - kyy) - (o === kademe ? 2 : 0) + (o.hedef ? 5 : 0) + (ILERI[o.m] ? 2.5 : 0); if (p < p2) { y2 = o; p2 = p; } }
      if (y2) { if (Math.abs(ry - 34) > 7) y2.kyan = ry < 34 ? 1 : -1;   else if (y2 !== kademe) y2.kyan = y2.y > ry ? 1 : -1; } basan = y1; kademe = y2; if (y1) d1 = uzak(y1.x - rx, y1.y - ry); if (y2) d2 = uzak(y2.x - rx, y2.y - ry);
      const TH = [[], []];                               
      for (const o of ic) {
        
        { const yk = uzak(o.x - tx, o.y - ty), a = 1 - Math.exp(-dt / (o.tau * (yk < 12 ? .45 : 1))); o.tx += (tx - o.tx) * a; o.ty += (ty - o.ty) * a; }
        const [bx, by] = don(o, o.tx, o.ty), topBizde = (o.ev ? 1 : -1) === sonTakim; let hx, hy;
        if (o.m === 'KL') { hx = topBizde ? 8 + Math.max(0, bx - 30) * .24 : kis(2.5 + bx * .2, 2.5, 20); hy = 34 + (by - 34) * .16; }
        else if (topBizde) { hx = kis(o.capa[0] * .62 + 12 + (bx - 45) * .48, 6, 101); hy = 34 + (o.capa[1] - 34) * 1.02 + (by - 34) * .2; }
        else { hx = kis(o.capa[0] * .56 + 5 + (bx - 45) * .46, 5, 92); hy = 34 + (o.capa[1] - 34) * .78 + (by - 34) * .38; }
         
        if (bx > 64 && o.m !== 'KL') {
          const kk = kis((bx - 64) / 16, 0, 1);
          if (topBizde) {
            const uzakK = (o.m === 'SLK' || o.m === 'SGK') && Math.abs(o.capa[1] - by) > 22, h = o.m === 'SNT' ? [96.5, 34 + (o.capa[1] - 34) * .4 + (by > 34 ? -2 : 2)] : uzakK ? [95, 34 + (o.capa[1] > 34 ? 7 : -7)] : o.m === 'OOS' ? [91, 34 + (o.capa[1] - 34) * .3 + (by > 34 ? 3 : -3)] : (o.m === 'SLK' || o.m === 'SGK') && Math.abs(o.capa[1] - by) > 10 ? [93, 34 + (o.capa[1] > 34 ? 4 : -4)] : null;
            if (h) { hx += (Math.max(hx, h[0]) - hx) * kk; hy += (h[1] - hy) * kk; }
          }
        }
        if (!topBizde && bx < 38 && o.m !== 'KL') {
          const kk = kis((38 - bx) / 18, 0, 1), der = o.m === 'STP' ? 8.5 : o.m === 'SLB' || o.m === 'SGB' ? 9.5 : o.m === 'DOS' ? 14 : null;
          if (der != null) { hx += (Math.min(hx, Math.max(der, bx - 2)) - hx) * kk; hy += (34 + (o.capa[1] - 34) * .55 + (by - 34) * .2 - hy) * kk; }
        }
         
        if (topBizde && bx > 38 && ILERI[o.m]) { const w = (t * .055 + o.faz * .37) % 1; if (w < .09) hx = kis(hx + 12, 6, 102); }
        o.hx = hx; o.hy = hy; o.tb = topBizde; TH[o.ev ? 0 : 1].push(o);
      }
       
      for (const T of TH) { const B = T.filter(o => !o.tb && (o.m === 'STP' || o.m === 'SLB' || o.m === 'SGB')); if (B.length > 2) { const c = B.reduce((q, o) => q + o.hx, 0) / B.length; for (const o of B) o.hx += (c - o.hx) * DAV.hat; } }
       
      for (const T of TH) { if (!T.length || T[0].tb) continue; const R = TH[T[0].ev ? 1 : 0].filter(r => r.m !== 'KL').map(r => { const [x, yy] = don(T[0], r.x, r.y); return { r, x, y: yy }; }).filter(r => r.x < 48).sort((a, b) => a.x - b.x), D2 = T.filter(o => o.m !== 'KL' && o !== y1 && o !== y2 && !ILERI[o.m]);
        for (const r of R) { let en = null, ed = 9; for (const o of D2) { if (o.at === f) continue; const d = uzak(o.hx - r.x, o.hy - r.y); if (d < ed) { ed = d; en = o; } } if (!en) continue; en.at = f; const u = uzak(r.x, 34 - r.y) || 1, gx = r.x - r.x / u * 1.6, gy = r.y + (34 - r.y) / u * 1.6, w = DAV.adam * (en.m === 'STP' || en.m === 'SLB' || en.m === 'SGB' ? .7 : 1); en.hx += (Math.min(gx, en.hx + 3) - en.hx) * w; en.hy += (gy - en.hy) * w; } }
      const NI = ic.length; for (let j = 0; j < NI; j++) { const q = ic[j]; QX[j] = q.x; QY[j] = q.y; QE[j] = q.ev ? 1 : 0; }
      for (let oj = 0; oj < NI; oj++) { const o = ic[oj];
         let hx = o.hx, hy = o.hy;
         
        if (o.m !== 'KL') { const sx = (sac(o.i, o.pn) - .5) * 4.4, sy = (sac(o.i + 50, o.pn) - .5) * 4.4; if (o.px === null || uzak(hx + sx - o.px, hy + sy - o.py) > DAV.olu || t > o.pz) { o.pn++; o.px = hx + (sac(o.i, o.pn) - .5) * 4.4; o.py = hy + (sac(o.i + 50, o.pn) - .5) * 4.4; o.pz = t + DAV.sure[0] + (DAV.sure[1] - DAV.sure[0]) * sac(o.i + 99, o.pn); } hx = o.px; hy = o.py; } hy = kis(hy, 1, 67);
        if (D && D[2] === 'santra') { hx = Math.min(hx, 49.5); if (o.m === 'KL') hx = Math.min(hx, 8); }
        else if (D) { const huc = o.ev === D[4]; if (o.id === D[3]) { hx = 91; hy = 34; } else if (huc) hx = Math.min(hx, 85.5); else if (o.m === 'KL') { hx = .4; hy = 34; } else hx = Math.max(hx, 19.5); }
        let [mx, my] = don(o, hx, hy), hizli = SINIR.kos, v;
        const yor = KOSU.kapali ? 0 : kis(((Y.yr - 1) * 45 + t / 60 - o.gir) / 90, 0, 1) * (1.3 - .3 * o.kon);  
        if (D) { hizli = 4.2; }
        else if (o === y1 && d1 < 22 && Math.abs(tx - BOY / 2) < BOY / 2 + 3) { mx = rx + bvx * .4 + kux * 1.7; my = ry + bvy * .4 + kuy * 1.7; hizli = KOSU.kapali ? 7.2 : Math.min(o.tepe * .92, 7.2 * (KOSU.presDinc - KOSU.pres * yor)); }
        else if (o === y2 && d2 < 24 && Math.abs(tx - BOY / 2) < BOY / 2 + 3) { mx = rx + bvx * .4 + kux * kd; my = ry + bvy * .4 + kuy * kd + o.kyan * USTA.yanKay; hizli = KOSU.kapali ? 6.2 : 5.6; }
        const ux0 = mx - o.x, uy0 = my - o.y, uz0 = uzak(ux0, uy0); v = Math.min(hizli + kis((uz0 - (KOSU.kapali ? 9 : KOSU.uzak)) / (KOSU.kapali ? 14 : KOSU.uzakG), 0, 1) * 2.0 * (KOSU.kapali ? 1 : KOSU.dinc - KOSU.tempo * yor), uz0 / (1.45 + .3 * yor), o.tepe);
        const eski = o.hedef && o.m === 'KL'; if (eski) { mx = o.hedef[0]; my = o.hedef[1]; const uz = uzak(mx - o.x, my - o.y); v = Math.min(SINIR.tepe * .97, uz / Math.max(.25, o.hedef[2])); }
        const ux = mx - o.x, uy = my - o.y, uz = uzak(ux, uy) || 1, rol = !o.hedef && !D && (o === y1 && d1 < 22 || o === y2 && d2 < 24); let wx = ux / uz * v, wy = uy / uz * v;
        if (o.hedef && !eski) { const kh = o.hedef[2], zx = (o.hedef[0] - o.x) / kh, zy = (o.hedef[1] - o.y) / kh; const ard = o.dur.find(w => w[3] === USTA.bagli && w[2] > kh + .05 && w[2] < kh + 2); if (kh > dt && !ard && uzak(zx, zy) > 7.5) { const b = Math.max(1, Math.min(1.35, 1 + 1.2 * uzak(zx - o.vx, zy - o.vy) / USTA.is / kh)); wx = zx * b; wy = zy * b; }   else [wx, wy] = yumusakAdim(o, o.dur, dt); const h = uzak(wx, wy), e = KOSU.kapali ? SINIR.tepe * .97 : Math.max(KOSU.is, o.tepe * .97);   if (h > e) { wx *= e / h; wy *= e / h; } }
        else if (rol && (o === y1 && d1 < 9 || o === y2 && d2 < 14) && (topYavas || yolda)) {   wx = bvx * .92 + ux / .9; wy = bvy * .92 + uy / .9; const h = uzak(wx, wy), e = o === y1 ? 7.6 : 6.6; if (h > e) { wx *= e / h; wy *= e / h; } }
        let ax = wx - o.vx, ay = wy - o.vy; const h0 = uzak(o.vx, o.vy), yavasla = uzak(wx, wy) < h0, saha = o.m !== 'KL', ix = h0 > 2 ? o.vx / h0 : 1, iy = h0 > 2 ? o.vy / h0 : 0;
        if (!o.hedef && saha && h0 > 2) { const yl = (rol ? USTA.yanRol : USTA.yan) * dt, ileri = ax * ix + ay * iy, yan = kis(ay * ix - ax * iy, -yl, yl); ax = ix * ileri - iy * yan; ay = iy * ileri + ix * yan; }  
        const lim = (eski ? (yavasla ? SINIR.yavas : SINIR.ivme) * 1.6 : o.hedef ? (yavasla ? USTA.isYavas : USTA.is) : rol || !saha ? (yavasla ? SINIR.yavas : SINIR.ivme) : yavasla ? USTA.yerYavas : USTA.yer) * dt, an = Math.sqrt(ax * ax + ay * ay); if (an > lim) { ax *= lim / an; ay *= lim / an; }
        if (!o.hedef) { const ox = o.x, oyy = o.y, oev = o.ev ? 1 : 0; for (let j = 0; j < NI; j++) { const ex = ox - QX[j]; if (ex >= 3 || ex <= -3) continue; const ey = oyy - QY[j]; if (ey >= 3 || ey <= -3 || j === oj) continue; const e2 = ex * ex + ey * ey; if (e2 >= 9) continue; const e = Math.sqrt(e2), ay1 = QE[j] === oev, r = ay1 ? 3 : DAV.ara; if (e < r && e > .01) { const k2 = (r - e) / r * 5 * dt * (ay1 ? 1 : 2); ax += ex / e * k2; ay += ey / e * k2; } }
          if (saha && h0 > 2) { const yl = USTA.yanTum * dt, ileri = ax * ix + ay * iy, yan = kis(ay * ix - ax * iy, -yl, yl); ax = ix * ileri - iy * yan; ay = iy * ileri + ix * yan; }
          const top2 = Math.sqrt(ax * ax + ay * ay), tl = USTA.tum * dt; if (top2 > tl) { ax *= tl / top2; ay *= tl / top2; } }  
        o.vx += ax; o.vy += ay;
        if (saha) { const fren = (u, v) => Math.min(v, Math.sqrt(.25 + 10 * Math.max(0, u)) - .5); if (o.vx > 0) o.vx = fren(BOY - o.x, o.vx); else o.vx = -fren(o.x, -o.vx); if (o.vy > 0) o.vy = fren(EN + USTA.tasma - o.y, o.vy); else o.vy = -fren(o.y + USTA.tasma, -o.vy); }  
        const s = uzak(o.vx, o.vy); const ts = o.hedef && !KOSU.kapali ? Math.max(o.tepe, SINIR.tepe) : o.tepe; if (s > ts) { o.vx *= ts / s; o.vy *= ts / s; }
        o.x = kis(o.x + o.vx * dt, 0, BOY); o.y = kis(o.y + o.vy * dt, o.m === 'KL' ? 0 : -USTA.tasma, o.m === 'KL' ? EN : EN + USTA.tasma); QX[oj] = o.x; QY[oj] = o.y;
      }
      for (const o of ic) { poz[(f * oy.length + o.i) * 2] = o.x; poz[(f * oy.length + o.i) * 2 + 1] = o.y; }
    }
    out.push({ yari: Y.yr, n, son: Y.son, top, poz, sahip, sah, K: Float32Array.from(K.flatMap(q => [q[0], q[1], q[2], q[4] || 0])) });  
  }
  return { hz, oyuncu: oy.map(o => ({ id: o.id, ev: o.ev, mevki: o.m })), yari: out,
     
    an(yr, sn) {
      const Y = out[yr - 1], f = kis(sn * hz, 0, Y.n - 1), f0 = Math.floor(f), f1 = Math.min(Y.n - 1, f0 + 1), k = f - f0, N = oy.length, oyn = [];
      for (const o of oy) { const a = (f0 * N + o.i) * 2, b = (f1 * N + o.i) * 2; if (Y.poz[a] < -50) continue; const ok = Y.poz[b] >= -50; oyn.push({ id: o.id, ev: o.ev, mevki: o.m, x: ok ? Y.poz[a] + (Y.poz[b] - Y.poz[a]) * k : Y.poz[a], y: ok ? Y.poz[a + 1] + (Y.poz[b + 1] - Y.poz[a + 1]) * k : Y.poz[a + 1] }); }
      return { top: [Y.top[f0 * 2] + (Y.top[f1 * 2] - Y.top[f0 * 2]) * k, Y.top[f0 * 2 + 1] + (Y.top[f1 * 2 + 1] - Y.top[f0 * 2 + 1]) * k], oyn, sahip: Y.sahip[f0], sahipId: Y.sah[f0] >= 0 ? oy[Y.sah[f0]].id : null };
    } };
}

 
export function hareketOlc(m, h) {
  const N = h.oyuncu.length, hz = h.hz, mes = new Float64Array(N), sure = new Float64Array(N), sprint = new Float64Array(N), hi = new Float64Array(N); let enH = 0, hizAsan = 0, adim = 0, topEn = 0; const boy = [], en = [], hat = [];
  for (const Y of h.yari) for (let f = 1; f < Y.n; f++) {
    for (let i = 0; i < N; i++) { const a = (f * N + i) * 2, b = ((f - 1) * N + i) * 2; if (Y.poz[a] < -50 || Y.poz[b] < -50) continue; const d = uzak(Y.poz[a] - Y.poz[b], Y.poz[a + 1] - Y.poz[b + 1]), v = d * hz; mes[i] += d; sure[i] += 1 / hz; adim++; if (v > enH) enH = v; if (v > 9.05) hizAsan++; if (v >= 7) sprint[i] += d; if (v >= 5.5) hi[i] += d; }
    const tv = uzak(Y.top[f * 2] - Y.top[f * 2 - 2], Y.top[f * 2 + 1] - Y.top[f * 2 - 1]) * hz; if (tv > topEn) topEn = tv;
    if (f % (hz * 10) === 0) for (const ev of [true, false]) { const p = h.oyuncu.map((o, i) => [o, i]).filter(([o, i]) => o.ev === ev && o.mevki !== 'KL' && Y.poz[(f * N + i) * 2] > -50).map(([, i]) => [Y.poz[(f * N + i) * 2], Y.poz[(f * N + i) * 2 + 1]]); if (p.length < 8) continue; const xs = p.map(q => (ev ? q[0] : BOY - q[0])).sort((a, b) => a - b), ys = p.map(q => q[1]).sort((a, b) => a - b); const biz = (Y.sahip[f] === 1) === ev; boy.push([biz, xs[xs.length - 1] - xs[0]]); en.push([biz, ys[ys.length - 1] - ys[0]]); hat.push([biz, (xs[0] + xs[1] + xs[2]) / 3]); }
  }
   
  const G = { gol: 0, cizgi: 0, agda: [], santra: 0, santraKisi: 0, pen: 0, penKisi: 0, kurt: [] };
  for (const [i, e] of m.olaylar.entries()) {
    if (e.tur === 'sut' && (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine')) { G.gol++; let ic = 0; for (let z = 0; z < 8; z += .1) { const x = h.an(e.yari, e.sn + z).top[0]; if (x > BOY + .2 || x < -.2) ic += .1; } if (ic > .15) G.cizgi++; G.agda.push(ic); }
    if (e.tur === 'gol') { const sp = m.olaylar.slice(i).find(q => q.yari === e.yari && q.tur === 'pas' && q.sn > e.sn); if (sp) { const t = sp.sn - uzak(sp.x2 - sp.x, sp.y2 - sp.y) / 11.8; G.santra++; G.santraKisi += h.an(sp.yari, t).oyn.filter(o => (o.ev ? o.x : BOY - o.x) > 53.5).length; } }
    if (e.tur === 'penalti') { const su = m.olaylar.slice(i).find(q => q.yari === e.yari && q.tur === 'sut' && q.sn >= e.sn); if (su) { G.pen++; const sag = e.takim === m.ev; G.penKisi += h.an(su.yari, su.sn - .2).oyn.filter(o => o.id !== su.id && o.mevki !== 'KL' && (sag ? o.x > 88.5 : o.x < 16.5) && Math.abs(o.y - 34) < 20.16).length; } }
    if (e.tur === 'sut' && e.sonuc === 'kurtaris' && e.digerId) { let en = 99; for (let z = 0; z < 3; z += .1) { const a = h.an(e.yari, e.sn + z), k = a.oyn.find(o => o.id === e.digerId); if (k) en = Math.min(en, uzak(k.x - a.top[0], k.y - a.top[1])); const s = e.takim === m.ev ? BOY : 0; if (Math.abs(a.top[0] - s) < .3) break; } G.kurt.push(en); }
  }
  const uz = []; for (const e of m.olaylar) if (e.tur === 'pas') { const q = h.an(e.yari, Math.max(0, e.sn - uzak(e.x2 - e.x, e.y2 - e.y) / (uzak(e.x2 - e.x, e.y2 - e.y) > 30 ? 15 : 11.8))).oyn.find(o => o.id === e.id); if (q) uz.push(uzak(q.x - e.x, q.y - e.y)); const z = e.iyi && h.an(e.yari, e.sn).oyn.find(o => o.id === e.digerId); if (z) uz.push(uzak(z.x - e.x2, z.y - e.y2)); }
  uz.sort((a, b) => a - b); const yu = (l, p) => Math.round((l[Math.floor(l.length * p)] || 0) * 100) / 100, or = (l, b) => { const q = l.filter(x => x[0] === b).map(x => x[1]); return Math.round(q.reduce((a, c) => a + c, 0) / Math.max(1, q.length) * 10) / 10; };
  const km = h.oyuncu.map((o, i) => ({ m: o.mevki, dk: sure[i] / 60, km90: sure[i] > 1500 ? mes[i] / sure[i] * 5400 / 1000 : null, hi: hi[i] / Math.max(1, sure[i]) * 5400, sp: sprint[i] / Math.max(1, sure[i]) * 5400 })).filter(o => o.km90 != null);
  const sah = km.filter(o => o.m !== 'KL'), O = (l, a) => Math.round(l.reduce((x, y) => x + y[a], 0) / Math.max(1, l.length) * 100) / 100;
  let kH = 0, kS = 0, kN = 0, klx = 0, kln = 0;
  for (const e of m.olaylar) if (e.tur === 'sut' && e.cins === 'acik') { const sag = e.takim === m.ev, ix = sag ? e.x : BOY - e.x; if (ix < 88.5) continue; kN++; for (const o of h.an(e.yari, e.sn).oyn) { if (o.id === e.id || o.mevki === 'KL') continue; const ox = sag ? o.x : BOY - o.x; if (ox > 88.5 && Math.abs(o.y - 34) < 20.16) { if (o.ev === sag) kH++; else kS++; } } }
  for (const Y of h.yari) for (let f = 0; f < Y.n; f += hz * 5) h.oyuncu.forEach((o, i) => { if (o.mevki !== 'KL') return; const x = Y.poz[(f * N + i) * 2]; if (x < -50) return; klx += o.ev ? x : BOY - x; kln++; });
  G.agda.sort((a, b) => a - b); G.kurt.sort((a, b) => a - b);
  return { kutu: { sut: kN, hucum: kN ? Math.round(kH / kN * 100) / 100 : 0, savunma: kN ? Math.round(kS / kN * 100) / 100 : 0, kaleci: Math.round(klx / Math.max(1, kln) * 10) / 10 }, gorsel: { gol: G.gol, cizgi: G.cizgi, agdaOrtanca: yu(G.agda, .5), santra: G.santra, santraKisi: G.santra ? Math.round(G.santraKisi / G.santra * 100) / 100 : 0, pen: G.pen, penKisi: G.pen ? Math.round(G.penKisi / G.pen * 100) / 100 : 0, kurt: G.kurt.length, kurtOrtanca: yu(G.kurt, .5), kurt2: G.kurt.filter(x => x > 2).length, kurt5: G.kurt.filter(x => x > 5).length },
    km90: O(sah, 'km90'), kl90: O(km.filter(o => o.m === 'KL'), 'km90'), hi90: Math.round(O(sah, 'hi')), sprint90: Math.round(O(sah, 'sp')), enHiz: Math.round(enH * 100) / 100, hizAsan: Math.round(hizAsan / adim * 10000) / 100, topEnHiz: Math.round(topEn * 10) / 10, uzaklik: { ortanca: yu(uz, .5), p90: yu(uz, .9), p99: yu(uz, .99) }, boy: [or(boy, true), or(boy, false)], en: [or(en, true), or(en, false)], hat: [or(hat, true), or(hat, false)] };
}
