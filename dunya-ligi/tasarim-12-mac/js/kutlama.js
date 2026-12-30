

import { onceki } from './egri.js?v=138053098920806';
export const SARILMA = false;  
const kis = (x, a, b) => (x < a ? a : x > b ? b : x), kes = (x) => x - Math.floor(x), H = 1 / 60;
const orneklem = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const a = N[k], b = N[k + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
export function kutla(J) {
  const D = J.top.dokunuslar, sut = D.filter((o) => o.tur === 'sut').pop(), gol = D.find((o) => o.tur === 'gol'); if (!gol || !sut || !sut.kim || J.kucak || J.sure[1] - gol.t < 3) return J;
  const kisi = Object.fromEntries(J.kisiler.map((k) => [k.id, k])), G0 = kisi[sut.kim], t0 = gol.t + .15, t1 = J.sure[1] + .3, ts = kes(gol.t * 7.31 + G0.no * .37); if (!G0) return J;
  const hal = (k) => { return { ...onceki(k, t0), yol: [], id: k.id }; };
  const g = hal(G0), ek = orneklem(G0.yol, Math.min(gol.t + 3.6, t1)); let yx = ek[0] - g.x, yy = ek[1] - g.y, m = Math.hypot(yx, yy); if (m < 2) { yx = -.4; yy = g.y < 34 ? -1 : 1; m = Math.hypot(yx, yy); } yx /= m; yy /= m;
    const DUR = gol.t + (SARILMA ? 2.15 : 3.9) + .35 * ts, adim = (o, hx, hy, ivme) => { let ax = hx - o.vx, ay = hy - o.vy; const n = Math.hypot(ax, ay), L = ivme * H; if (n > L) { ax *= L / n; ay *= L / n; } o.vx += ax; o.vy += ay; o.x += o.vx * H; o.y += o.vy * H; };
  const ark = J.kisiler.filter((k) => k.takim === G0.takim && k.id !== G0.id && k.gorev !== 'kaleci').map(hal).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y)).slice(0, 5), kucak = [], var1 = {}; let ilkGel = null;
   
  const KX = 104.5, KY = 71, ty = (() => { const o = ark[0]; if (!o) return 1; const c = Math.atan2(KY - g.y, KX - g.x), a = Math.atan2(o.y - g.y, o.x - g.x) - c; return Math.sin(a) < 0 ? -1 : 1; })();
  const yuva = !SARILMA ? [[1.25, 1.62 * ty], [1.30, -1.80 * ty], [1.60, 2.55 * ty], [1.70, -2.75 * ty], [2.0, 3.1]] : [[.47, 1.62 * ty], [.62, -1.80 * ty], [.70, 2.55 * ty], [.80, -2.75 * ty], [1.02, 3.1]], GI = [], AI = [], YI = [];  
  const kisa = (o, i, q) => { const [r, a] = yuva[i], c = Math.atan2(KY - q.y, KX - q.x) + a; return [q.x + Math.cos(c) * r, q.y + Math.sin(c) * r]; };
  let bak = null; const donme = [];
  for (let t = t0, n = 0; t <= t1 + 1e-6; t += H, n++) {
    GI.push([g.x, g.y]); AI.push(ark.map((o) => [o.x, o.y]));   const kos = t >= DUR ? 0 : !SARILMA && t > gol.t + 1.7 ? Math.max(3.1, 6.6 - (t - gol.t - 1.7) * 3.6)   : kis(4.4 + (t - t0) * 1.9, 0, 6.6), sin = g.x > 101.5 && yx > 0 || g.y < 3.5 && yy < 0 || g.y > 64.5 && yy > 0; adim(g, sin ? 0 : yx * kos, sin ? 0 : yy * kos, t < DUR ? 5.5 : var1[0] ? 5 : 5.8);
    ark.forEach((o, i) => { const w = kisa(o, i, g), dx = w[0] - o.x, dy = w[1] - o.y, d = Math.hypot(dx, dy) || 1e-6, gv = var1[i] ? 6 : 7.3, tepki = t - t0 > .12 + .1 * i, v = tepki ? Math.min(gv, Math.sqrt(2 * (i ? 4.2 : 5.2) * Math.max(0, d - .02)) + (i ? 0 : .35 * (d > .25))) : 2;
      let kx = 0, ky = 0; for (let j = 0; j < i; j++) for (const s of [0, .3]) { const q = ark[j], ex = o.x + o.vx * s - q.x - q.vx * s, ey = o.y + o.vy * s - q.y - q.vy * s, r = Math.hypot(ex, ey) || .01; const uz = SARILMA ? .8 : 1.05; if (r < uz) { const z = (uz - r) * 5 / r; kx += ex * z; ky += ey * z; } }  
      if (!SARILMA) for (const q of [g, ...ark.slice(0, i)]) {   const rx = o.x - q.x, ry = o.y - q.y, wx = o.vx - q.vx, wy = o.vy - q.vy, w2 = wx * wx + wy * wy, tc = w2 > 4 ? -(rx * wx + ry * wy) / w2 : -1; if (tc < 0 || tc > 1.1) continue; let mx = rx + wx * tc, my = ry + wy * tc, r = Math.hypot(mx, my); if (r >= 1.2) continue; if (r < .08) { const w = Math.sqrt(w2); mx = -wy / w; my = wx / w; r = 1; const k = 1.2 / Math.max(tc, .2); kx += mx * k; ky += my * k; continue; } const k = (1.2 - r) / Math.max(tc, .2) * 1.6 / r; kx += mx * k; ky += my * k; }
      adim(o, dx / d * v + g.vx * kis(1 - (d - .5) / 2.5, 0, 1) * .9 + kx, dy / d * v + g.vy * kis(1 - (d - .5) / 2.5, 0, 1) * .9 + ky, 6.4);
      if (!var1[i] && Math.hypot(o.x - g.x, o.y - g.y) < yuva[i][0] + (i ? .22 : .30)) { var1[i] = t; const it = !SARILMA ? 0 : i ? .10 : .30; g.vx += (o.vx - g.vx) * it; g.vy += (o.vy - g.vy) * it; if (!i && SARILMA) { o.vx *= .55; o.vy *= .55; } } });
      for (let i = 0; i < ark.length; i++) for (let j = -1; j < i; j++) { const a = ark[i], b = j < 0 ? g : ark[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1e-6, en = !SARILMA ? (j < 0 ? 1.08 : .92) : j < 0 ? (i ? .55 : .42) : .55; if (d < en) { const k = Math.min(SARILMA ? .010 : .005, (en - d) * .5) / d, z = Math.min(.22, (en - d) * 2) / d; a.x += dx * k; a.y += dy * k; b.x -= dx * k * .4; b.y -= dy * k * .4; a.vx += dx * z * .3; a.vy += dy * z * .3; } }
    if (n % 6 === 0) for (const o of [g, ...ark]) o.yol.push([+(t + H).toFixed(4), +o.x.toFixed(4), +o.y.toFixed(4)]);
  }
   
  const diger = J.kisiler.filter((k) => k.id !== G0.id && k.id !== 'hakem' && k.takim !== 'hakem' && k.gorev !== 'kaleci' && !ark.some((o) => o.id === k.id)).map((k) => ({ ...hal(k), k, oyn: false }));
  for (const o of diger) for (let t = t0, n = 0; n < GI.length; t += H, n++) {
    const a = orneklem(o.k.yol, t), b = orneklem(o.k.yol, t + .2); let hx = (b[0] - a[0]) / .2 + (a[0] - o.x) * 1.5, hy = (b[1] - a[1]) / .2 + (a[1] - o.y) * 1.5;
    if (t > gol.t + .5) for (const s of [0, 30, 60]) { const q = GI[Math.min(GI.length - 1, n + s)], dx = q[0] - KX, dy = q[1] - KY, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = o.x + o.vx * s * H, py = o.y + o.vy * s * H, il = (px - KX) * ux + (py - KY) * uy, yan = (py - KY) * ux - (px - KX) * uy, EN_ = .75 + 1.15 * il / L; if (il > .8 && il < L + .3 && Math.abs(yan) < EN_) { const y = (yan < 0 ? -1 : 1) * (EN_ - Math.abs(yan)) * (s ? 2.6 : 4.2); hx -= uy * y; hy += ux * y; o.oyn = true; } }
      for (const s of [0, 18, 36]) { const i = Math.min(GI.length - 1, n + s), px = o.x + o.vx * s * H, py = o.y + o.vy * s * H; for (const q of [GI[i], ...AI[i], ...YI.map((L) => L[i])]) { const dx = px - q[0], dy = py - q[1], r = Math.hypot(dx, dy) || .01; if (r < 1.1) { const z = (1.1 - r) * (s ? 4 : 7) / r; hx += dx * z; hy += dy * z; o.oyn = true; } } }
    const m = Math.hypot(hx, hy); if (m > 6.2) { hx *= 6.2 / m; hy *= 6.2 / m; } adim(o, hx, hy, 5.2); if (n % 6 === 0) o.yol.push([+(t + H).toFixed(4), +o.x.toFixed(4), +o.y.toFixed(4)]); (o.iz ||= []).push([o.x, o.y]); if (n === GI.length - 1) YI.push(o.iz);
  }
  const yeni = new Map([g, ...ark, ...diger.filter((o) => o.oyn)].map((o) => [o.id, o])), kisiler = J.kisiler.map((k) => { const o = yeni.get(k.id); return o ? { ...k, ...(o.k ? {} : { son: 'dur' }), yol: [...o.L, ...o.yol] } : k; });
  if (SARILMA) ark.forEach((o, i) => { if (var1[i]) kucak.push({ id: o.id, kime: G0.id, bas: var1[i] - (i ? .30 : .26), bitis: var1[i] + .12, tur: i ? 'tek' : 'iki', kol: i === 1 || i === 3 ? 'sag' : 'sol' }); }); if (SARILMA && var1[0]) kucak.push({ id: G0.id, kime: ark[0].id, bas: var1[0] - .16, bitis: var1[0] + .22, tur: 'iki' });
  return { ...J, kisiler, sarilan: null, kucak, kutlama: { golcu: G0.id, t0, dur: DUR, ilk: var1[0] || null, yon: [yx, yy], kisiler: ark.map((o) => o.id) } };
}


export function hakemAc(J, UZ = 2.2) {
  const h = J.kisiler.find((k) => k.id === 'hakem'); if (!h || h.yol.length < 2) return J; const t0 = J.sure[0], t1 = J.sure[1], dt = .05, n = Math.ceil((t1 - t0) / dt) + 1, IL = 16, D = J.top.dokunuslar.map((d) => [d.t, d.top[0], d.top[1]]), O = J.kisiler.filter((k) => k !== h).map((k) => k.yol); if (D.length > 1) O.push(D);
  const Q = O.map((Y) => { const c = []; for (let i = 0; i < n + IL; i++) c.push(orneklem(Y, t0 + i * dt)); return c; }), B = Array.from({ length: n + IL }, (_, i) => orneklem(h.yol, t0 + i * dt)), yol = [];
  let x = B[0][0], y = B[0][1], vx = (B[4][0] - x) / (4 * dt), vy = (B[4][1] - y) / (4 * dt); for (const Y of Q) { const dx = x - Y[0][0], dy = y - Y[0][1], d = Math.hypot(dx, dy); if (d < 1.4) { const k = (1.4 - d) / Math.max(d, .05); x += dx * k; y += dy * k; } }
  for (let i = 0; i < n; i++) {
    if (i % 5 === 0 || i === n - 1) yol.push([+(t0 + i * dt).toFixed(3), +x.toFixed(4), +y.toFixed(4)]);
    let ax = (B[i][0] - x) * 1.6 + ((B[i + 4][0] - B[i][0]) / (4 * dt) - vx) * 2.4, ay = (B[i][1] - y) * 1.6 + ((B[i + 4][1] - B[i][1]) / (4 * dt) - vy) * 2.4; const m0 = Math.hypot(ax, ay); if (m0 > 3) { ax *= 3 / m0; ay *= 3 / m0; }
    for (const Y of Q) for (const e of [0, 5, 10, 16]) { const s = e * dt, dx = x + vx * s - Y[i + e][0], dy = y + vy * s - Y[i + e][1], d = Math.hypot(dx, dy); if (d < UZ) { let nx = dx, ny = dy; const wx = (Y[i + 4][0] - Y[i][0]) / (4 * dt), wy = (Y[i + 4][1] - Y[i][1]) / (4 * dt), w = Math.hypot(wx, wy); if (w > .8) {   const yn = -wy * dx + wx * dy, g = (yn < 0 ? -1 : 1) * Math.max(d, .5), o = e ? .85 : .5; nx = dx * (1 - o) + -wy / w * g * o; ny = dy * (1 - o) + wx / w * g * o; } else if (d < .3) { nx = 0; ny = 1; } const L = Math.hypot(nx, ny) || 1, k = 7 * (1 - d / UZ) * (1 - .035 * e); ax += nx / L * k; ay += ny / L * k; } }
    const m = Math.hypot(ax, ay); if (m > 4.5) { ax *= 4.5 / m; ay *= 4.5 / m; } vx += ax * dt; vy += ay * dt; const v = Math.hypot(vx, vy); if (v > 6.5) { vx *= 6.5 / v; vy *= 6.5 / v; } x += vx * dt; y += vy * dt;
  }
  return { ...J, kisiler: J.kisiler.map((k) => (k === h ? { ...k, yol } : k)) };
}
