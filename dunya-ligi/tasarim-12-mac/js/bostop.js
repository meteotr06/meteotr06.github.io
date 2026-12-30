

import { onceki } from './egri.js?v=163160239982226';
const kis = (x, a, b) => (x < a ? a : x > b ? b : x), H = 1 / 60;
const orn = (N, t) => { let k = 0; while (k < N.length - 2 && t > N[k + 1][0]) k++; const a = N[k], b = N[k + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
export function bosTopKur(J) {
  const D = J.top.dokunuslar, i0 = D.findIndex((d) => d.tur === 'blok' || d.tur === 'kurtaris'), son = D[D.length - 1]; if (i0 < 1 || !son || son.tur !== 'dur' || D.slice(i0 + 1).some((d) => d.kim) || J.bosTop) return J;
  const kap = D[i0], t0 = kap.t + .22, t1 = J.sure[1] + .3; if (t1 - t0 < .8 || son.top[0] > 105 || son.top[0] < 0 || son.top[1] < 0 || son.top[1] > 68) return J;
  const TY = D.slice(i0 - 1).map((d) => [d.t, d.top[0], d.top[1]]), top = (t) => orn(TY, t), sut = D.slice(0, i0).filter((d) => d.kim).pop(), vur = sut && J.kisiler.find((k) => k.id === sut.kim), bek = J.kisiler.filter((k) => k.id !== 'hakem' && k.gorev !== 'kaleci' && k.id !== (vur && vur.id) && k.id !== kap.kim);
    const sure = (k) => { const o = onceki(k, t0), p = [o.x + o.vx * .55, o.y + o.vy * .55];   for (let t = t0; t < t1 + 2; t += .1) { const b = top(t); if (Math.hypot(b[0] - p[0], b[1] - p[1]) < Math.max(0, (t - t0) * 5.4 - 1.2)) return t; } return 99; };
  const hk = vur ? vur.takim : null, sec = (h) => bek.filter((k) => (k.takim === hk) === h).map((k) => [sure(k), k]).sort((a, b) => a[0] - b[0])[0], sv = sec(false), hc = sec(true), S = [sv, hc].filter(Boolean).sort((a, b) => a[0] - b[0]).map(([v, k]) => { return { k, ...onceki(k, t0), yol: [] }; }); if (!S.length) return J;
  const O = J.kisiler.filter((k) => !S.some((s) => s.k === k)).map((k) => k.yol);
  for (let t = t0, n = 0; t <= t1 + 1e-6; t += H, n++) {
    S.forEach((o, i) => { const kal = Math.max(.05, Math.hypot(top(t)[0] - o.x, top(t)[1] - o.y) / 5.5), b = top(t + Math.min(kal, 1)), r = S[1 - i]; let hx = b[0], hy = b[1];
        if (r) { let dx = i ? o.x - b[0] : r.x - b[0], dy = i ? o.y - b[1] : r.y - b[1]; const m = Math.hypot(dx, dy) || 1, u = i ? 1.35 : .42; hx += dx / m * u; hy += dy / m * u; }
      const dx = hx - o.x, dy = hy - o.y, d = Math.hypot(dx, dy) || 1e-6, v = t < t0 + .10 * i ? Math.hypot(o.vx, o.vy) : Math.min(7.2, Math.sqrt(2 * 4.6 * Math.max(0, d - .03))); let tx = dx / d * v, ty = dy / d * v; for (const q of [...O.map((Y) => orn(Y, t + .12)), ...(r ? [[r.x, r.y]] : [])]) { const ex = o.x + o.vx * .12 - q[0], ey = o.y + o.vy * .12 - q[1], e = Math.hypot(ex, ey) || 1e-6; if (e < .95) { const k = 3.4 * (.95 - e) / e; tx += ex * k; ty += ey * k; } const V = Math.hypot(o.vx, o.vy); if (V > 2) {   const ux = o.vx / V, uy = o.vy / V, gx = q[0] - o.x, gy = q[1] - o.y, il = gx * ux + gy * uy, yn = gx * -uy + gy * ux; if (il > 0 && il < 3.5 && Math.abs(yn) < .85) { const g = (yn > 0 ? -1 : 1) * 3.6 * (1 - Math.abs(yn) / .85) * (1 - il / 4.5); tx += -uy * g; ty += ux * g; } } } let ax = tx - o.vx, ay = ty - o.vy; const m = Math.hypot(ax, ay), L = 6.2 * H; if (m > L) { ax *= L / m; ay *= L / m; } o.vx += ax; o.vy += ay; o.x += o.vx * H; o.y += o.vy * H; });
    for (const o of S) if (n % 6 === 0) o.yol.push([+(t + H).toFixed(4), +o.x.toFixed(4), +o.y.toFixed(4)]);
  }
  return { ...J, bosTop: { t0, kim: S.map((s) => s.k.id) }, kisiler: J.kisiler.map((k) => { const o = S.find((s) => s.k === k); return o ? { ...k, son: 'dur', yol: [...o.L, ...o.yol] } : k; }) };
}
