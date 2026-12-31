

const EN = 68, BOY = 105, R = .11, kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (x) => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };
export const ONCE = { tac: 3.6, autVurusu: 4.2 }, TAC_EN = 34;  
export function bastanBul(m, i, J) {
  const L = m.olaylar, e = L[i], D = J.top.dokunuslar[0]; if (!D || D.tur !== 'pas' || !D.kim || D.t > .05) return null; const ev = e.takim === m.ev;
  for (let k = i; k >= 0 && k > i - 40; k--) { const q = L[k]; if (q.yari !== e.yari) return null; if (!q.bas || q.x == null) continue; const x = ev ? q.x : BOY - q.x, y = ev ? q.y : EN - q.y; return q.takim === e.takim && Math.hypot(D.top[0] - x, D.top[1] - y) < 2.5 ? q.bas : null; } return null;
}
 
const EL = [[-9, .30, 1.16], [-1.75, .30, 1.16], [-1.05, .13, 1.98], [-.62, .06, 2.06], [-.26, -.20, 1.96], [0, .40, 2.12]];
export const elYeri = (t) => { let i = 0; while (i < EL.length - 2 && t >= EL[i + 1][0]) i++; const a = EL[i], b = EL[i + 1], u = kis((t - a[0]) / (b[0] - a[0]), 0, 1), w = i === EL.length - 2 ? u * u * (1.35 - .35 * u) : yum(u); return [a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; };
function uzakYer(k, id, p, yer, tac) {
  if (k.gorev === 'kaleci' || k.id === 'hakem') return null; const rak = k.id[0] !== id[0], dx = p[0] - yer[0], dy = p[1] - yer[1], d = Math.hypot(dx, dy) || 1, en = tac ? (rak ? 3.2 : 4) : rak ? 0 : 6.5; let q = null;
  if (!tac && rak && p[0] < 17.4 && Math.abs(p[1] - 34) < 21.2) q = [17.6 + (p[1] % 1) * 1.5, p[1]]; else if (d < en) q = [yer[0] + dx / d * en, yer[1] + dy / d * en]; if (!q) return null; if (tac) q[1] = kis(q[1], 1.2, EN - 1.2); return q;
}
export function bastanAc(J, tur) {
  const D = J.top.dokunuslar.map((d) => ({ ...d })), d0 = D[0], d1 = D[1], once = ONCE[tur], id = d0.kim, T = d1.t - d0.t, tac = tur === 'tac', kose = tac ? (d0.top[1] < EN / 2 ? 0 : EN) : null; let yer, f, elde = null;
  if (tac) {
    yer = [kis(d0.top[0], 1, BOY - 1), kose ? EN + .12 : -.12]; const dx = d1.top[0] - yer[0], dy = d1.top[1] - yer[1], L = Math.hypot(dx, dy); if (L > TAC_EN || L < 2) return null; f = [dx / L, dy / L]; const ic = kose ? -1 : 1; if (f[1] * ic < .25) { f = [Math.sign(f[0]) * Math.sqrt(1 - .0625), .25 * ic]; }
    const [on, h] = elYeri(0); Object.assign(d0, { top: [yer[0] + f[0] * on, yer[1] + f[1] * on, h], ucus: true, elle: true, ayak: null, siddet: .1, oran: 1.05, donme: [-.6, 0], falso: 0 }); delete d0.ziplama; elde = { id, bas: d0.t - once, bit: d0.t, f, yer };
  } else { yer = [5.2, 34 + (d0.top[1] < 34 ? -4.5 : 4.5)]; const dx = d1.top[0] - yer[0], dy = d1.top[1] - yer[1], L = Math.hypot(dx, dy) || 1; f = [dx / L, dy / L]; d0.top = [yer[0], yer[1], R]; if (L / T > 30) return null; }
   
  const kisiler = J.kisiler.map((k, n) => { const y = k.yol, a = y[0], b = y[1] || a, dt = (b[0] - a[0]) || 1; if (a[0] > d0.t + .05) return null;
    if (k.id !== id) { const vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt, z = 12.9898 * (n + 1) + d1.top[0], r = (Math.sin(z) * 43758.5453) % 1, q = (Math.sin(z * 1.7) * 24634.6345) % 1, p1 = [a[1] - vx * .30, a[2] - vy * .30], p2 = [p1[0] - vx * .25 + r * .5, p1[1] - vy * .25 + q * .5], g = 1.2 + 2.2 * Math.abs(r);  
      const it = uzakYer(k, id, p2, yer, tac), al = J.top.dokunuslar.find((v) => v.kim === k.id && v.t > d0.t); if (it) { const y3 = y.filter((w) => w[0] > d0.t + .15 + Math.hypot(w[1] - it[0], w[2] - it[1]) / 4.6); if (y3.length && (!al || al.t >= y3[0][0] - .05)) return { ...k, yol: [[a[0] - once, it[0] + Math.abs(r) * 1.4, it[1] + q * 1.2], [a[0] - 1.6, it[0] + r * .2, it[1]], [d0.t, it[0], it[1]], ...y3] }; } return { ...k, yol: [[a[0] - once, p2[0] + r * g, p2[1] + q * g], [a[0] - once * .55, p2[0] + r * .35, p2[1] + q * .35], [a[0] - 1.1, p2[0], p2[1]], [a[0] - .5, p1[0], p1[1]], ...y] }; }
    const kon = tac ? yer : [yer[0] - f[0] * .42 , yer[1] - f[1] * .42], ge = tac ? [[-once, yer[0] - f[0] * .4 - .5, kose ? EN + 1.9 : -1.9], [-2.0, yer[0], yer[1]], [-1.5, yer[0], yer[1]], [-.6, yer[0], yer[1]], [0, yer[0] + f[0] * .05, yer[1] + f[1] * .05], [.35, yer[0] + f[0] * .15, yer[1] + f[1] * .15]] : [[-once, yer[0] - f[0] * 1.6, yer[1] - f[1] * 1.6 - .8], [-2.9, yer[0] - f[0] * 3.4 - f[1] * .9, yer[1] - f[1] * 3.4 + f[0] * .9], [-1.7, yer[0] - f[0] * 3.5 - f[1] * .9, yer[1] - f[1] * 3.5 + f[0] * .9], [-1.15, yer[0] - f[0] * 2.9 - f[1] * .7, yer[1] - f[1] * 2.9 + f[0] * .7], [-.45, yer[0] - f[0] * 1.35 - f[1] * .25, yer[1] - f[1] * 1.35 + f[0] * .25], [0, kon[0], kon[1]], [.45, yer[0] + f[0] * .7, yer[1] + f[1] * .7]];
    const s = ge[ge.length - 1], y2 = y.filter((p) => p[0] > d0.t + s[0] + Math.max(.6, Math.hypot(p[1] - s[1], p[2] - s[2]) / 3.6)); return { ...k, yol: [...ge.map((g) => [d0.t + g[0], g[1], g[2]]), ...(y2.length ? y2 : [[J.sure[1] + 1, s[1], s[2]]])] }; }); if (kisiler.some((k) => !k)) return null;
  const ek = []; if (tac) { const G = kisiler.find((k) => k.id === id).yol.slice(0, 2); for (let t = -once; t < -.001; t += t < -1.8 ? .1 : .04) { const w = kis((t - (G[0][0] - d0.t)) / (G[1][0] - G[0][0]), 0, 1), [on, h] = elYeri(t), u = yum(w), v = u * .4 + w * .6; ek.push({ t: +(d0.t + t).toFixed(3), tur: 'bekle', kim: id, ayak: null, siddet: 0, oran: 1, elle: true, falso: 0, top: [G[0][1] + (G[1][1] - G[0][1]) * v + f[0] * on, G[0][2] + (G[1][2] - G[0][2]) * v + f[1] * on, h] }); } }
  else ek.push({ t: d0.t - once, tur: 'bekle', kim: id, ayak: null, siddet: 0, oran: 1, falso: 0, top: [...d0.top] });
  return { ...J, sure: [J.sure[0] - once, J.sure[1]], kisiler, top: { ...J.top, dokunuslar: [...ek, ...D] }, elde, bastan: { tur, t: d0.t } };
}
