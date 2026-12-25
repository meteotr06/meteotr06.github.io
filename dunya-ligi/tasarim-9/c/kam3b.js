

const kis = (v, a, b) => (v < a ? a : v > b ? b : v), T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); };
 
export function ekran(h, oran, [x, y, z]) {
  const f = [h[3] - h[0], h[4] - h[1], h[5] - h[2]], m = Math.hypot(...f), F = f.map((v) => v / m), r = Math.hypot(F[0], F[2]), R = [-F[2] / r, 0, F[0] / r], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], d = [x - h[0], y - h[1], z - h[2]], nk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], D = nk(d, F), t = Math.tan(h[6] * Math.PI / 360);
  return [nk(d, R) / D / t / oran, nk(d, U) / D / t];
}
 
export const YAKIN = { dik: 21, en: 28 };
 
export function yayinKam(W, H, bx, bz, sahne, top) {
  const dik = W < H, oran = W / H, X = 70, Y = 23, uc = bz < 52.5 ? 0 : 105, yon = uc ? 1 : -1, uzak = Math.abs(uc - bz), w = T3((44 - uzak) / 20);
  let gen = (dik ? YAKIN.dik : kis(W / 30, YAKIN.en, 46)) * (sahne ? .78 : 1), tz = kis(bz, 9, 96), hx = kis(bx * .55, -15, 17), hy = .6; const en = gen * (dik ? 1.7 : 1.5);
   
  const L = [[bx, .2, bz], ...[[-3.66, 0], [3.66, 0], [-3.66, 2.44], [3.66, 2.44]].map(([x, y]) => [bx + (x - bx) * w, y, bz + (uc + yon * 1.2 - bz) * w])]; if (top) L.push([top[0], .2, top[1]]);  
  const kur = () => { const cz = 52.5 + (tz - 52.5) * .72, D = Math.hypot(X - hx, Y - hy, cz - tz); return [X, Y, cz, hx, hy, tz, 2 * Math.atan(gen / oran / 2 / D) * 180 / Math.PI]; };
  for (let i = 0; i < 7; i++) { const h = kur(), N = L.map((p) => ekran(h, oran, p)), a = Math.min(...N.map((n) => n[0])), b = Math.max(...N.map((n) => n[0])), sag = ekran(h, oran, [hx, hy, tz + 1])[0] > 0 ? 1 : -1, yari = (b - a) / 2;
    if (yari > .84) gen = Math.min(en, gen * yari / .84); const tas = b > .86 ? b - .86 : a < -.86 ? a + .86 : 0; tz += sag * tas * gen / 2; }
  const h = kur(), D = Math.hypot(X - hx, Y - hy, h[2] - tz), fx = (hx - X) / D, fy = (hy - Y) / D, fz = Math.abs(tz - h[2]) / D;
  return { h, near: Math.max(1, fx * (36 - X) + fy * (0 - Y) - fz * gen * .62 - .4), gen };
}
 
export function hakemYeri(bx, bz, taraf = 1) {
  const t = bx > 6 ? -1 : bx < -6 ? 1 : taraf, uc = bz < 52.5 ? 0 : 105, ig = uc ? -1 : 1, uz = Math.abs(uc - bz), z = uc + ig * Math.max(uz + 10, 19); return { x: kis(bx + t * 9, -26, 26), z: kis(z, 19, 86), taraf: t };
}

 
export function onunden(bx, bz, vx, vz, sn = .5) { return [kis(bx + kis(vx * sn, -9, 9), -34, 34), kis(bz + kis(vz * sn, -17, 17), 0, 105)]; }
 
export function kamAdim(S, h, dt, w) {
  if (!S.k) { S.k = h.slice(); S.v = h.map(() => 0); return S.k; }
  for (let t = Math.min(dt, .25); t > 1e-5; t -= 1 / 120) { const d = Math.min(t, 1 / 120); for (let i = 0; i < 7; i++) { S.v[i] += (w * w * (h[i] - S.k[i]) - 2 * w * S.v[i]) * d; S.k[i] += S.v[i] * d; } }
  return S.k;
}
