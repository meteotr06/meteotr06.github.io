/* ══════════════════════════════════════════════════════════════════════════
   HAREKET-2 (25 Kas 2026) — motor2 olay gunlugunden 22 oyuncu + top.
   Kullanici: "her oyuncunun hareketleri çalışılmalı".
   Top ve topu oynayan OLAYDAN gelir (pas kimden kime, nerede, ne zaman). Oteki oyuncular dizilis capasi + topun yeri + savunma
   kaymasi + pres ile yurur; hiz ve ivme insan sinirinda. Olayin yerine gitmesi gereken oyuncu ONCEDEN yola cikar.
   Konumlar benzetimdir (motor konum kaydi degil, olaylarin yerlesimi); ekranda soylenir.
   Yalniz okur, kayda yazmaz. Ayni mac ayni hareket (zar: macin tohumlu olaylarindan degil, oyuncu sirasindan sabit salinim).
   ══════════════════════════════════════════════════════════════════════════ */
import { BOY, EN } from './motor2.js?v=1797972897';

const kis = (x, a, b) => (x < a ? a : x > b ? b : x);
/* Rol tepe hizlari 28,5-32,0 km/sa = 7,9-8,9 m/s; ivme 4,4-4,7 m/s2 (P06, 2. lig tek takim; bant). */
const ILERI = { SNT: 1, SLK: 1, SGK: 1, OOS: 1 };
export const SINIR = { tepe: 8.9, kos: 5.2, ivme: 4.4, yavas: 5.8 };

/** @param {object} m mac2 sonucu @param {object} [a] {hz, tepe: {id: m/s}} */
export function hareketKur(m, a = {}) {
  const hz = a.hz || 5, dt = 1 / hz, HX = { }, oy = m.oyuncular.map((o, i) => ({ i, id: o.id, ev: o.takim === m.ev, m: o.mevki, capa: o.capa || [50, 34], x: 0, y: 0, vx: 0, vy: 0, hedef: null, gec: 0, faz: i * 1.7 }));
  oy.forEach(o => { HX[o.id] = o; });
  const don = (o, x, y) => (o.ev ? [x, y] : [BOY - x, EN - y]);       // kendi cercevesi -> mutlak (kendisi tersidir)
  const yarilar = [1, 2].map(yr => {
    const L = m.olaylar.filter(e => e.yari === yr), son = L.length ? L[L.length - 1].sn : 0, n = Math.ceil(son * hz) + 1;
    /* top anahtar kareleri: [sn, x, y, sahip id] */
    const K = []; const it = (sn, x, y, id) => { const s = K.length ? K[K.length - 1][0] : -1; K.push([Math.max(sn, s + .05), x, y, id]); };
    it(0, BOY / 2, EN / 2, null);
    const durum = [];           // DENETIM 7: [bas, son, 'santra'] herkes kendi yarisinda; [bas, son, 'pen', atan, hucum ev mi] ceza sahasi bos
    const isler = [];            // oyuncunun bir anda bir yerde olmasi gereken isler
    let oncekiDur = 0;
    for (const [ei, e] of L.entries()) {
      if (e.tur === 'pas') {
        const uz = Math.hypot(e.x2 - e.x, e.y2 - e.y), hiz = uz > 30 ? 15 : 11.8, u = uz / hiz;
        it(e.sn - u, e.x, e.y, e.id); isler.push([Math.max(oncekiDur, e.sn - u), e.id, e.x, e.y]);
        it(e.sn, e.x2, e.y2, e.digerId || null); if (e.digerId && e.iyi) isler.push([e.sn, e.digerId, e.x2, e.y2]);
      } else if (e.tur === 'sut') {
        it(e.sn, e.x, e.y, e.id); isler.push([e.sn, e.id, e.x, e.y]);
        /* G-4: acik oyun sutunda kutuya kosanlar (sutcu ve pasci disinda en cok dort aday; yetisemeyen kutu disinda kalir) */
        if (e.cins === 'acik' || e.cins === 'korner' || e.cins === 'serbest') { const sg = e.takim === m.ev, ix = sg ? e.x : BOY - e.x; if (ix > 84) { const ON = { SNT: 0, SLK: 1, SGK: 1, OOS: 2, OS: 3, STP: e.cins === 'acik' ? 9 : 1 }; const ad = oy.filter(o => o.ev === sg && o.id !== e.id && o.id !== e.asistId && ON[o.m] != null && ON[o.m] < 9).sort((p, q) => ON[p.m] - ON[q.m] || p.i - q.i).slice(0, 3); const yn = (sg ? e.y : EN - e.y) > 34 ? -1 : 1; ad.forEach((o, i) => { const z = [[97, 34 + yn * 3], [94.5, 34 + yn * 9], [92, 34 - yn * 2], [93.5, 34 + yn * 5], [90.5, 34 + yn * 1]][i]; isler.push([e.sn, o.id, sg ? z[0] : BOY - z[0], sg ? z[1] : EN - z[1]]); }); } }
        const sag = e.takim === m.ev, gx = sag ? BOY : 0, blok = e.sonuc === 'blok'; const gy = e.sonuc === 'gol' || e.sonuc === 'kurtaris' || e.sonuc === 'kendiKalesine' ? EN / 2 + ((e.y * 7) % 5 - 2.5) : EN / 2 + (e.y > EN / 2 ? 6 : -6);
        const tx = blok ? e.x + (sag ? 3 : -3) : gx + (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine' ? (sag ? 1.4 : -1.4) : 0), ty = blok ? e.y : gy, uc = e.sn + Math.hypot(tx - e.x, ty - e.y) / 22; it(uc, kis(tx, -1.5, BOY + 1.5), ty, null);
        if (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine') it(uc + 4, kis(tx, -1.5, BOY + 1.5), ty, null);   // top agda kalir
        if (e.sonuc === 'kurtaris' && e.digerId) isler.push([uc, e.digerId, sag ? BOY - .6 : .6, ty, e.sn - .8]);     // kaleci sut CIKTIKTAN sonra topun gidecegi yere
      } else if (['calim', 'kapma', 'kesme', 'uzaklastirma', 'hava', 'topKaybi', 'ofsayt', 'faul'].includes(e.tur) && e.x != null) { it(e.sn, e.x, e.y, e.id); isler.push([e.sn, e.id, e.x, e.y]); }
      else if (e.tur === 'penalti') { const sag = e.takim === m.ev; it(e.sn + 8, sag ? 94 : 11, 34, null); const su = L.slice(ei).find(q => q.tur === 'sut' && q.sn >= e.sn); if (su) durum.push([e.sn + 2, su.sn, 'pen', su.id, sag]); }
      else if (e.tur === 'gol') { it(e.sn + 14, BOY / 2, EN / 2, null); const sp = L.slice(ei).find(q => q.tur === 'pas' && q.sn > e.sn); if (sp) durum.push([e.sn + 3, sp.sn - Math.hypot(sp.x2 - sp.x, sp.y2 - sp.y) / 11.8 + .1, 'santra']); }
      oncekiDur = e.sn;
    }
    K.sort((p, q) => p[0] - q[0]); isler.sort((p, q) => p[0] - q[0]);
    return { yr, n, son, K, isler, L, durum };
  });
  const sahada = new Set(m.oyuncular.filter(o => o.basladi).map(o => o.id));
  const out = [];
  for (const Y of yarilar) {
    const { n, K, isler, L, durum } = Y, top = new Float32Array(n * 2), poz = new Float32Array(n * oy.length * 2).fill(-99), sah = new Int16Array(n).fill(-1), sahip = new Int8Array(n);
    const olay = L.filter(e => e.tur === 'degisiklik' || e.tur === 'kirmizi'); let oi = 0, ki = 0, ii = 0, sonTakim = Y.yr === 1 ? 1 : -1;
    /* yarinin basi: dizilis yerleri */
    for (const o of oy) { const [x, y] = don(o, kis(o.capa[0] * .55, 4, 50), o.capa[1]); o.x = x; o.y = y; o.vx = o.vy = 0; o.hedef = null; }
    for (let f = 0; f < n; f++) {
      const t = f * dt;
      while (oi < olay.length && olay[oi].sn <= t) { const e = olay[oi++]; if (e.tur === 'kirmizi') sahada.delete(e.id); else { sahada.delete(e.cikanId); if (e.girenId) { sahada.add(e.girenId); const g = HX[e.girenId], c = HX[e.cikanId]; if (g && c) { g.capa = c.capa; g.x = c.x; g.y = c.y; g.vx = g.vy = 0; } } } }
      while (ki < K.length - 2 && K[ki + 1][0] <= t) ki++;
      const A = K[ki], B = K[Math.min(ki + 1, K.length - 1)], sure = B[0] - A[0]; let k = sure > 0 ? kis((t - A[0]) / sure, 0, 1) : 1;
      if (sure > 7) k = kis((t - A[0]) / Math.min(sure, 5), 0, 1);            // durma: top yeni yerine konur, bekler
      const tx = A[1] + (B[1] - A[1]) * k, ty = A[2] + (B[2] - A[2]) * k; top[f * 2] = tx; top[f * 2 + 1] = ty;
      const sid = (A[3] && HX[A[3]]) ? A[3] : (B[3] && HX[B[3]] ? B[3] : null); if (sid) sonTakim = HX[sid].ev ? 1 : -1; sahip[f] = sonTakim; sah[f] = sid ? HX[sid].i : -1;
      /* yaklasan isler: oyuncu yeri icin yola cikar (en cok 4 sn once) */
      while (ii < isler.length && isler[ii][0] < t - .25) ii++;
      for (const o of oy) o.hedef = null;
      const D = durum.find(q => t >= q[0] && t < q[1]);
      for (let j = ii; j < isler.length && isler[j][0] < t + 14; j++) { const o = HX[isler[j][1]]; if (!o || o.hedef || !sahada.has(o.id) || (isler[j][4] != null && t < isler[j][4]) || (D && D[2] === 'santra' && don(o, isler[j][2], isler[j][3])[0] > 52.6)) continue; const kal = Math.max(.2, isler[j][0] - t), uz = Math.hypot(isler[j][2] - o.x, isler[j][3] - o.y); if (kal < 3 || uz / kal > 3.4) o.hedef = [isler[j][2], isler[j][3], kal]; }
      /* pres: savunmadaki en yakin iki oyuncu */
      let y1 = null, y2 = null, d1 = 1e9, d2 = 1e9; for (const o of oy) if (sahada.has(o.id) && (o.ev ? 1 : -1) !== sonTakim && o.m !== 'KL') { const d = Math.hypot(o.x - tx, o.y - ty); if (d < d1) { y2 = y1; d2 = d1; y1 = o; d1 = d; } else if (d < d2) { y2 = o; d2 = d; } }
      for (const o of oy) {
        if (!sahada.has(o.id)) continue;
        const [bx, by] = don(o, tx, ty), topBizde = (o.ev ? 1 : -1) === sonTakim; let hx, hy;
        if (o.m === 'KL') { hx = topBizde ? 8 + Math.max(0, bx - 30) * .24 : kis(2.5 + bx * .2, 2.5, 20); hy = 34 + (by - 34) * .16; }
        else if (topBizde) { hx = kis(o.capa[0] * .62 + 12 + (bx - 45) * .48, 6, 101); hy = 34 + (o.capa[1] - 34) * 1.02 + (by - 34) * .2; }
        else { hx = kis(o.capa[0] * .56 + 5 + (bx - 45) * .46, 5, 92); hy = 34 + (o.capa[1] - 34) * .78 + (by - 34) * .38; }
        /* G-4 (G-013: kutu ici sutta 2,5 hucumcu, 5,3 savunmaci): top son ucte birdeyken santrfor, uzak kanat, ofansif orta ve bir orta saha kutuya; savunma kutuya toplanir */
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
        /* arkaya kosu: kanat ve forvetler top ilerideyken kisa patlamalarla hat arkasina gider (G-013: santrfor ~26 / 90 dk) */
        if (topBizde && bx > 38 && ILERI[o.m]) { const w = (t * .055 + o.faz * .37) % 1; if (w < .09) hx = kis(hx + 12, 6, 102); }
        hx += Math.sin(t * .31 + o.faz) * 2.8 + Math.sin(t * .083 + o.faz * 2.1) * 2.5; hy += Math.cos(t * .27 + o.faz * 1.3) * 2.6; hy = kis(hy, 1, 67);
        if (D && D[2] === 'santra') { hx = Math.min(hx, 49.5); if (o.m === 'KL') hx = Math.min(hx, 8); }
        else if (D) { const huc = o.ev === D[4]; if (o.id === D[3]) { hx = 91; hy = 34; } else if (huc) hx = Math.min(hx, 85.5); else if (o.m === 'KL') { hx = .4; hy = 34; } else hx = Math.max(hx, 19.5); }
        let [mx, my] = don(o, hx, hy), hizli = SINIR.kos, v;
        if (D) { hizli = 4.2; }
        else if (o === y1 && d1 < 22) { const gx = o.ev ? 0 : BOY; const u = Math.hypot(gx - tx, 34 - ty) || 1; mx = tx + (gx - tx) / u * 1.6; my = ty + (34 - ty) / u * 1.6; hizli = 7.2; }
        else if (o === y2 && d2 < 16) { const gx = o.ev ? 0 : BOY; const u = Math.hypot(gx - tx, 34 - ty) || 1; mx = tx + (gx - tx) / u * 6; my = ty + (34 - ty) / u * 6 + (o.y > ty ? 2 : -2); hizli = 6; }
        const ux0 = mx - o.x, uy0 = my - o.y, uz0 = Math.hypot(ux0, uy0); v = Math.min(hizli + kis((uz0 - 9) / 14, 0, 1) * 2.0, uz0 / 1.45);
        if (o.hedef) { mx = o.hedef[0]; my = o.hedef[1]; const uz = Math.hypot(mx - o.x, my - o.y); v = Math.min(SINIR.tepe * .97, uz / Math.max(.25, o.hedef[2])); }
        const ux = mx - o.x, uy = my - o.y, uz = Math.hypot(ux, uy) || 1; let wx = ux / uz * v, wy = uy / uz * v; const ax = wx - o.vx, ay = wy - o.vy, an = Math.hypot(ax, ay), lim = (Math.hypot(wx, wy) < Math.hypot(o.vx, o.vy) ? SINIR.yavas : SINIR.ivme) * (o.hedef ? 1.6 : 1) * dt;
        if (an > lim) { o.vx += ax / an * lim; o.vy += ay / an * lim; } else { o.vx = wx; o.vy = wy; }
        const s = Math.hypot(o.vx, o.vy); if (s > SINIR.tepe) { o.vx *= SINIR.tepe / s; o.vy *= SINIR.tepe / s; }
        o.x = kis(o.x + o.vx * dt, 0, BOY); o.y = kis(o.y + o.vy * dt, 0, EN);
      }
      for (const o of oy) if (sahada.has(o.id)) { poz[(f * oy.length + o.i) * 2] = o.x; poz[(f * oy.length + o.i) * 2 + 1] = o.y; }
    }
    out.push({ yari: Y.yr, n, son: Y.son, top, poz, sahip, sah });
  }
  return { hz, oyuncu: oy.map(o => ({ id: o.id, ev: o.ev, mevki: o.m })), yari: out,
    /** Bir an: {top:[x,y], oyn:[{id,ev,x,y}], sahip: 1 ev / -1 dep, sahipId} (iki kare arasi dogrusal). */
    an(yr, sn) {
      const Y = out[yr - 1], f = kis(sn * hz, 0, Y.n - 1), f0 = Math.floor(f), f1 = Math.min(Y.n - 1, f0 + 1), k = f - f0, N = oy.length, oyn = [];
      for (const o of oy) { const a = (f0 * N + o.i) * 2, b = (f1 * N + o.i) * 2; if (Y.poz[a] < -50) continue; const ok = Y.poz[b] >= -50; oyn.push({ id: o.id, ev: o.ev, mevki: o.m, x: ok ? Y.poz[a] + (Y.poz[b] - Y.poz[a]) * k : Y.poz[a], y: ok ? Y.poz[a + 1] + (Y.poz[b + 1] - Y.poz[a + 1]) * k : Y.poz[a + 1] }); }
      return { top: [Y.top[f0 * 2] + (Y.top[f1 * 2] - Y.top[f0 * 2]) * k, Y.top[f0 * 2 + 1] + (Y.top[f1 * 2 + 1] - Y.top[f0 * 2 + 1]) * k], oyn, sahip: Y.sahip[f0], sahipId: Y.sah[f0] >= 0 ? oy[Y.sah[f0]].id : null };
    } };
}

/** Hareket karnesi: hiz, mesafe, takim sekli, olay aninda oyuncunun topa uzakligi. */
export function hareketOlc(m, h) {
  const N = h.oyuncu.length, hz = h.hz, mes = new Float64Array(N), sure = new Float64Array(N), sprint = new Float64Array(N), hi = new Float64Array(N); let enH = 0, hizAsan = 0, adim = 0, topEn = 0; const boy = [], en = [], hat = [];
  for (const Y of h.yari) for (let f = 1; f < Y.n; f++) {
    for (let i = 0; i < N; i++) { const a = (f * N + i) * 2, b = ((f - 1) * N + i) * 2; if (Y.poz[a] < -50 || Y.poz[b] < -50) continue; const d = Math.hypot(Y.poz[a] - Y.poz[b], Y.poz[a + 1] - Y.poz[b + 1]), v = d * hz; mes[i] += d; sure[i] += 1 / hz; adim++; if (v > enH) enH = v; if (v > 9.05) hizAsan++; if (v >= 7) sprint[i] += d; if (v >= 5.5) hi[i] += d; }
    const tv = Math.hypot(Y.top[f * 2] - Y.top[f * 2 - 2], Y.top[f * 2 + 1] - Y.top[f * 2 - 1]) * hz; if (tv > topEn) topEn = tv;
    if (f % (hz * 10) === 0) for (const ev of [true, false]) { const p = h.oyuncu.map((o, i) => [o, i]).filter(([o, i]) => o.ev === ev && o.mevki !== 'KL' && Y.poz[(f * N + i) * 2] > -50).map(([, i]) => [Y.poz[(f * N + i) * 2], Y.poz[(f * N + i) * 2 + 1]]); if (p.length < 8) continue; const xs = p.map(q => (ev ? q[0] : BOY - q[0])).sort((a, b) => a - b), ys = p.map(q => q[1]).sort((a, b) => a - b); const biz = (Y.sahip[f] === 1) === ev; boy.push([biz, xs[xs.length - 1] - xs[0]]); en.push([biz, ys[ys.length - 1] - ys[0]]); hat.push([biz, (xs[0] + xs[1] + xs[2]) / 3]); }
  }
  /* DENETIM 7 gorsel olculeri: gol cizgisi, agda kalma, santrada rakip yari, penaltida ceza sahasi, kurtaranin topun yoluna uzakligi */
  const G = { gol: 0, cizgi: 0, agda: [], santra: 0, santraKisi: 0, pen: 0, penKisi: 0, kurt: [] };
  for (const [i, e] of m.olaylar.entries()) {
    if (e.tur === 'sut' && (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine')) { G.gol++; let ic = 0; for (let z = 0; z < 8; z += .1) { const x = h.an(e.yari, e.sn + z).top[0]; if (x > BOY + .2 || x < -.2) ic += .1; } if (ic > .15) G.cizgi++; G.agda.push(ic); }
    if (e.tur === 'gol') { const sp = m.olaylar.slice(i).find(q => q.yari === e.yari && q.tur === 'pas' && q.sn > e.sn); if (sp) { const t = sp.sn - Math.hypot(sp.x2 - sp.x, sp.y2 - sp.y) / 11.8; G.santra++; G.santraKisi += h.an(sp.yari, t).oyn.filter(o => (o.ev ? o.x : BOY - o.x) > 53.5).length; } }
    if (e.tur === 'penalti') { const su = m.olaylar.slice(i).find(q => q.yari === e.yari && q.tur === 'sut' && q.sn >= e.sn); if (su) { G.pen++; const sag = e.takim === m.ev; G.penKisi += h.an(su.yari, su.sn - .2).oyn.filter(o => o.id !== su.id && o.mevki !== 'KL' && (sag ? o.x > 88.5 : o.x < 16.5) && Math.abs(o.y - 34) < 20.16).length; } }
    if (e.tur === 'sut' && e.sonuc === 'kurtaris' && e.digerId) { let en = 99; for (let z = 0; z < 3; z += .1) { const a = h.an(e.yari, e.sn + z), k = a.oyn.find(o => o.id === e.digerId); if (k) en = Math.min(en, Math.hypot(k.x - a.top[0], k.y - a.top[1])); const s = e.takim === m.ev ? BOY : 0; if (Math.abs(a.top[0] - s) < .3) break; } G.kurt.push(en); }
  }
  const uz = []; for (const e of m.olaylar) if (e.tur === 'pas') { const q = h.an(e.yari, Math.max(0, e.sn - Math.hypot(e.x2 - e.x, e.y2 - e.y) / (Math.hypot(e.x2 - e.x, e.y2 - e.y) > 30 ? 15 : 11.8))).oyn.find(o => o.id === e.id); if (q) uz.push(Math.hypot(q.x - e.x, q.y - e.y)); const z = e.iyi && h.an(e.yari, e.sn).oyn.find(o => o.id === e.digerId); if (z) uz.push(Math.hypot(z.x - e.x2, z.y - e.y2)); }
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
