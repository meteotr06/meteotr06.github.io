 
const kis = (x, a, b) => (x < a ? a : x > b ? b : x);
export function dogalKubik(N, sonDur = false) {
  const n = N.length, T = N.map((p) => p[0]), M = [new Float64Array(n), new Float64Array(n)];
  for (const e of [0, 1]) {
    const Y = N.map((p) => p[e + 1]), a = [], b = [], c = [], d = [];
    for (let i = 0; i < n; i++) {
      if (i === 0) { a[i] = 0; b[i] = 1; c[i] = 0; d[i] = 0; continue; }
      const h0 = T[i] - T[i - 1];
      if (i === n - 1) { if (sonDur) { a[i] = h0 / 6; b[i] = h0 / 3; c[i] = 0; d[i] = -(Y[i] - Y[i - 1]) / h0; } else { a[i] = 0; b[i] = 1; c[i] = 0; d[i] = 0; } continue; }
      const h1 = T[i + 1] - T[i]; a[i] = h0 / 6; b[i] = (h0 + h1) / 3; c[i] = h1 / 6; d[i] = (Y[i + 1] - Y[i]) / h1 - (Y[i] - Y[i - 1]) / h0;
    }
    for (let i = 1; i < n; i++) { const m = a[i] / b[i - 1]; b[i] -= m * c[i - 1]; d[i] -= m * d[i - 1]; }
    for (let i = n - 1; i >= 0; i--) M[e][i] = (d[i] - (i < n - 1 ? c[i] * M[e][i + 1] : 0)) / b[i];
  }
  const al = (t, k) => {  
    const s = kis(t, T[0], T[n - 1]), dis = t - s; let i = 0; while (i < n - 2 && s > T[i + 1]) i++;
    const h = T[i + 1] - T[i], A = (T[i + 1] - s) / h, B = 1 - A, o = [0, 0];
    for (const e of [0, 1]) {
      const y0 = N[i][e + 1], y1 = N[i + 1][e + 1], m0 = M[e][i], m1 = M[e][i + 1];
      const v = (y1 - y0) / h + h / 6 * ((3 * B * B - 1) * m1 - (3 * A * A - 1) * m0);
      if (k === 0) o[e] = A * y0 + B * y1 + h * h / 6 * ((A * A * A - A) * m0 + (B * B * B - B) * m1) + v * dis;
      else if (k === 1) o[e] = v; else o[e] = dis !== 0 ? 0 : A * m0 + B * m1;
    }
    if (dis > 0 && sonDur) return k === 0 ? [N[n - 1][1], N[n - 1][2]] : [0, 0];
    return o;
  };
  return { yer: (t) => al(t, 0), hiz: (t) => al(t, 1), ivme: (t) => al(t, 2) };
}

export function onceki(k, t0) {
  const E = dogalKubik(k.yol, k.son === 'dur'), a = k.yol[0][0], L = []; for (let t = a; t < t0 - .06; t += .1) { const p = E.yer(t); L.push([+t.toFixed(4), p[0], p[1]]); } const p = E.yer(t0), v = E.hiz(t0); return { L, x: p[0], y: p[1], vx: v[0], vy: v[1] };
}
