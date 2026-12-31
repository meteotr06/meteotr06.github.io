

export const R = 0.11, G = 9.81;
export const uc3 = (x, y, h = 0) => [y - 34, h, 105 - x];
export const yaw3 = (a) => Math.PI - a;
import { dogalKubik } from './egri.js?v=27256664412702'; export { dogalKubik };
import { bosTopKur } from './bostop.js?v=27256664412702';
import { kutla, hakemAc } from './kutlama.js?v=27256664412702';
const kis = (x, a, b) => (x < a ? a : x > b ? b : x);
const yum = (a, b, x) => { const u = kis((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const sar = (a) => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };

 
 
 
export const HAVA_TOP = { K: .5 * 1.2 * .038 / .43, cd: (v) => .17 + .29 * yum(15, 10.5, v)  , cl: (S) => .36 * (1 - Math.exp(-6 * S))   };
const direncPayi = (L, v) => { const k = HAVA_TOP.K * HAVA_TOP.cd(v) * L; return k > .01 ? (Math.exp(k) - 1) / k : 1; };
const falsoPayi = (L, T, dev) => { const v = L / T, S = R * Math.abs(dev) * 2 * Math.PI / v; return Math.sign(dev) * HAVA_TOP.K * HAVA_TOP.cl(S) * v * v * T * T / 8; };  
export function topParca(a, b) {
  const T = b.t - a.t, dx = b.top[0] - a.top[0], dy = b.top[1] - a.top[1], L = Math.hypot(dx, dy) || 1e-9, sx = -dy / L, sy = dx / L, fz = !!a.ucus && L > 3 && !globalThis.FIZIK_KAPALI, o = fz ? Math.min(1.6, Math.max(a.oran ?? 1, direncPayi(L, L / T))) : a.oran ?? 1, F = a.falso ?? (fz && a.tur === 'sut' && !a.kafa && a.donme ? falsoPayi(L, T, a.donme[1]) : 0);
  const h0 = a.top[2], h1 = b.top[2], ucus = !!a.ucus, vh0 = (h1 - h0) / T + G * T / 2, zip = a.ziplama || [];
  return (t) => {
    const u = kis((t - a.t) / T, 0, 1), s = o * u + (1 - o) * u * u, ds = (o + 2 * (1 - o) * u) / T, y = F * 4 * s * (1 - s), dyan = F * 4 * (1 - 2 * s) * ds, q = t - a.t;
    let h = h0 + (h1 - h0) * u, vh = (h1 - h0) / T, yerde = h < R + .004;
    if (ucus) { h = h0 + vh0 * q - G * q * q / 2; vh = vh0 - G * q; yerde = false; }
    else for (const [z0, z1] of zip) if (q > z0 && q < z1) { h += G / 2 * (q - z0) * (z1 - q); vh += G / 2 * (z0 + z1 - 2 * q); yerde = false; }
    return { x: a.top[0] + dx * s + sx * y, y: a.top[1] + dy * s + sy * y, h, vx: dx * ds + sx * dyan, vy: dy * ds + sy * dyan, vh, yerde };
  };
}

export function atakKur(J) {
  J = hakemAc(bosTopKur(kutla(J))); const KU = J.kutlama || null;  
  const [t0, t1] = J.sure, K = new Map(), KB = {}, D = J.top.dokunuslar, P = [];
  for (let i = 0; i < D.length - 1; i++) P.push(topParca(D[i], D[i + 1]));
  const sonTop = D[D.length - 1], parca = (t) => { let i = 0; while (i < D.length - 1 && t >= D[i + 1].t) i++; return i; };
  const top = (t) => {
    const i = parca(t); let r;
    if (i >= P.length) r = { x: sonTop.top[0], y: sonTop.top[1], h: sonTop.top[2], vx: 0, vy: 0, vh: 0, yerde: true };
    else r = P[i](t);
    r.v = Math.hypot(r.vx, r.vy, r.vh); return r;
  };
  const olaylar = D.map((d, i) => {
    const c = i < P.length ? P[i](d.t) : null;
    return { siddet: 0, kime: null, ayak: null, ...d, vurus: d.tur === 'pas' || d.tur === 'sut', yon: c && c.v !== 0 ? Math.atan2(c.vy, c.vx) : 0, cikis: c ? Math.hypot(c.vx, c.vy, c.vh) : 0 };
  });

   
  const TD = 1 / 240, QN = Math.ceil((t1 - t0) / TD) + 2, Q = new Float32Array(QN * 4); let q = [0, 0, 0, 1];
  for (let k = 0; k < QN; k++) {
    Q.set(q, k * 4); const t = t0 + k * TD, i = parca(t), a = D[i], c = top(t), kay = a.tur === 'pas' ? .35 + .65 * kis((t - a.t) / .35, 0, 1) : 1;
    const dv = a.donme;  
    const w = [-c.vx / R, 0, -c.vy / R], pay = dv ? dv[0] : kay; w[0] *= pay; w[2] *= pay; if (dv) w[1] = dv[1] * 2 * Math.PI;
    const n = Math.hypot(...w), A = n * TD / 2; if (n > 1e-6) { const s = Math.sin(A) / n, r = [w[0] * s, w[1] * s, w[2] * s, Math.cos(A)]; q = carp(r, q); const m = Math.hypot(...q); q = q.map((x) => x / m); }
  }
  const topQ = (t) => { const f = kis((t - t0) / TD, 0, QN - 1.001), k = Math.floor(f), u = f - k, a = Q.subarray(k * 4, k * 4 + 4), b = Q.subarray(k * 4 + 4, k * 4 + 8), s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, r = [0, 1, 2, 3].map((e) => a[e] * (1 - u) + b[e] * s * u), m = Math.hypot(...r); return r.map((x) => x / m); };

  for (const k of J.kisiler) { const { yol, ...bilgi } = k; K.set(k.id, dogalKubik(yol, k.son === 'dur')); KB[k.id] = bilgi; }
  const eg = (id) => { const e = K.get(id); if (!e) throw new Error('atak: kişi yok: ' + id); return e; };
  const yer = (id, t) => { const p = eg(id).yer(t); return { x: p[0], y: p[1] }; };
  const hiz = (id, t) => { const p = eg(id).hiz(t); return { vx: p[0], vy: p[1], v: Math.hypot(p[0], p[1]) }; };
  const ivme = (id, t) => { const p = eg(id).ivme(t); return { ax: p[0], ay: p[1], a: Math.hypot(p[0], p[1]) }; };

  

   
  const YT = J.yatan?.[0], YP = YT && yer(YT.id, YT.bas), YO = J.bag?.disari?.yon, YM = YP && YO != null ? { x: YP.x - Math.sin(YO) * .55, y: YP.y + Math.cos(YO) * .55 } : null, yaninda = (id, p, t) => (YM && id !== YT.id && id[0] === YT.id[0] && t > YT.bas + 1 && Math.hypot(p.x - YM.x, p.y - YM.y) < 5 ? YM : null);
  const HD = 1 / 60, HN = Math.ceil((t1 - t0) / HD) + 1, YON = {}, MES = {};
  for (const id of K.keys()) {
    const ham = new Float64Array(HN), mes = new Float64Array(HN), kal = KB[id].gorev === 'kaleci', vur = olaylar.filter((o) => o.kim === id && o.vurus), yan = new Map(); let fark = 0;
    for (let k = 0; k < HN; k++) {
      const t = t0 + k * HD, p = yer(id, t), v = hiz(id, t), b = top(J.kaleci && J.kaleci.id === id ? Math.min(t, J.kaleci.hamle) : t), he = KU && t > KU.t0 + .3 && (id === KU.golcu || KU.kisiler.includes(id)) ? (id === KU.golcu ? { x: p.x + KU.yon[0] * 5, y: p.y + KU.yon[1] * 5 } : yer(KU.golcu, t)) : yaninda(id, p, t) || (J.elde && id === J.elde.id && t < J.elde.bit + .5 ? { x: p.x + J.elde.f[0] * 9, y: p.y + J.elde.f[1] * 9 }   : b), bx = he.x - p.x, by = he.y - p.y, gidis = v.v > 1e-6 ? Math.atan2(v.vy, v.vx) : Math.atan2(by, bx), h0 = sar(Math.atan2(by, bx) - gidis), hizli = yum(1.5, 2.6, v.v), agir = yum(.5, 1.1, v.v);
       
      fark = k === 0 || hizli >= 1 ? h0 : fark + sar(h0 - fark); const sap = kal ? fark * (1 - yum(3, 4, v.v))   : fark * (1 - agir) + kis(fark, -1.31, 1.31) * agir * (1 - hizli); let X = Math.cos(gidis + sap), Y = Math.sin(gidis + sap); if (!kal && agir < .02) fark = sar(fark);  
      if (!kal) for (const o of vur) {  
        const L = .6 + 2.6 * (t < o.t ? 1 - yum(o.t - 1.3, o.t - .25, t) : yum(o.t + .35, o.t + 1.1, t)); if (L > 3.15) { yan.delete(o); continue; }
        const e = sar(Math.atan2(Y, X) - o.yon), q = yan.has(o) ? yan.get(o) : e, u = kis(q + sar(e - q), -L, L); yan.set(o, u); X = Math.cos(o.yon + u); Y = Math.sin(o.yon + u); }
      else for (const o of vur) { const c = .5 * (t < o.t ? yum(o.t - .42, o.t - .08, t) : 1 - yum(o.t + .12, o.t + .5, t)), n = Math.hypot(X, Y) || 1; X = X / n * (1 - c) + Math.cos(o.yon) * c; Y = Y / n * (1 - c) + Math.sin(o.yon) * c; }
      const a = Math.atan2(Y, X); ham[k] = k ? ham[k - 1] + sar(a - ham[k - 1]) : a; mes[k] = k ? mes[k - 1] + (v.v + hiz(id, t - HD).v) / 2 * HD : 0;
    }
    const S = .13 / HD, W = Math.ceil(S * 3), yu = new Float64Array(HN);
    for (let k = 0; k < HN; k++) { let g = 0, s = 0; for (let j = -W; j <= W; j++) { const e = Math.exp(-j * j / (2 * S * S)), i = kis(k + j, 0, HN - 1); g += e; s += e * ham[i]; } yu[k] = s / g; }
    YON[id] = yavaslat(yu, 4.5 * HD); MES[id] = mes;
  }
   
  function yavaslat(y, L) { for (let g = 0; g < 4000; g++) { let oldu = false; for (let k = 0; k < y.length - 1; k++) { const d = y[k + 1] - y[k], f = Math.abs(d) - L; if (f > 1e-5) { const s = Math.sign(d) * f / 2; y[k] += s; y[k + 1] -= s; oldu = true; } } if (!oldu) break; } return y; }
   
  for (const q of J.temas || []) { const S = YON[q.sur], R_ = YON[q.rakip]; if (!S || !R_) continue; let f = null; const y = Float64Array.from(R_, (a, k) => { f = f === null ? sar(S[k] - a) : f + sar(S[k] - a - f);   const t = t0 + k * HD, w = yum(q.bas - .9, q.bas - .1, t) * (1 - yum(q.bitis - .05, q.bitis + .55, t)); return a + w * f; }); YON[q.rakip] = yavaslat(y, 4.5 * HD); }
  const cet = (A, t) => { const f = kis((t - t0) / HD, 0, HN - 1.0001), k = Math.floor(f), u = f - k; return A[k] * (1 - u) + A[k + 1] * u; };
  const yon = (id, t) => cet(YON[id], t), donus = (id, t) => (cet(YON[id], t + HD) - cet(YON[id], t - HD)) / (2 * HD), mesafe = (id, t) => cet(MES[id], t);
  const gec = {}; J.kisiler.forEach((k, i) => { gec[k.id] = k.kat === 'A' ? .06 : .14 + .02 * ((i * 7) % 9); });  
   
  const BAK = {}; for (const id of K.keys()) {
    const h = new Float64Array(HN); for (let k = 0; k < HN; k++) { const t = t0 + k * HD, p = yer(id, t), b = top(Math.max(t0, t - gec[id])), d = sar(Math.atan2(b.y - p.y, b.x - p.x) - YON[id][k]); h[k] = kis(d, -1.22, 1.22) * (1 - yum(2.36, 3.1, Math.abs(d))); }
    const y = h.map((_, k) => { let s = 0, g = 0; for (let j = -9; j <= 9; j++) { const e = Math.exp(-j * j / 32); g += e; s += e * h[kis(k + j, 0, HN - 1)]; } return s / g; }); BAK[id] = yavaslat(y, 6 * HD);
  }
  const bak = (id, t) => cet(BAK[id], t);

  const onceki = (t) => { let r = null; for (const o of olaylar) if (o.t <= t) r = o; return r; }, siradaki = (t) => olaylar.find((o) => o.t > t) || null;
  const sahip = (t) => { const o = onceki(t); return !o || o.vurus || !o.kim ? null : o.kim; };
   
  let kaleci = J.kaleci || null; const st = olaylar.find((o) => o.tur === 'sut'), gl = olaylar.find((o) => o.tur === 'gol');
  if (kaleci && st && gl) { let g = null; for (let t = st.t; t <= gl.t; t += .002) { const p = yer(kaleci.id, t), b = top(t), u = Math.hypot(b.x - p.x, b.y - p.y); if (!g || u < g.uzak) g = { t, x: b.x, y: b.y, h: b.h, uzak: u }; } kaleci = { ...kaleci, gecis: g }; }
  return {
    J, kutlama: KU, sure: J.sure, takimlar: J.takimlar, kaleci, kisiler: J.kisiler.map((k) => KB[k.id]), idler: [...K.keys()], olaylar,
    yer, hiz, ivme, yon, donus, mesafe, bak, top, sahip, onceki, siradaki, kisiOlay: (id, t) => olaylar.find((o) => o.kim === id && o.t > t) || null,
    top3: (t) => { const c = top(t); return { p: uc3(c.x, c.y, c.h), q: topQ(t), v: [c.vy, c.vh, -c.vx], yerde: c.yerde }; },
    kisi3: (id, t) => { const p = yer(id, t), v = hiz(id, t); return { X: p.y - 34, Z: 105 - p.x, yaw: yaw3(yon(id, t)), v: v.v, VX: v.vy, VZ: -v.vx, donus: -donus(id, t), bak: -bak(id, t), mesafe: mesafe(id, t) }; },
  };
}
const carp = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
