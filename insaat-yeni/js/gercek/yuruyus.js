import * as T from '../../lib/three.module.min.js';
import { sinir, yumusak } from '../hesap.js';
export const YOL = [[-14.4, 1.0], [-13.7, -1.2], [-12.4, -2.75], [-10.2, -3.35], [-6.4, -3.65], [-2.6, -3.75], [.6, -3.70], [2.5, -3.25], [3.55, -2.55]], HIZ = 1.52, GOZ = 1.65;
const BAKIS = [[0, [-15.8, 2.5, -13]], [1.0, [-13.4, 2.3, -10]], [2.6, [-8.5, 2.1, -7.5]], [5.2, [-1, 1.9, -4.2]], [8.5, [1.8, 2.0, -.8]], [11.5, [2.8, 1.6, -.5]], [14.8, [5.0, .7, -.5]], [17.6, [6.0, -.5, .1]], [30, [6.2, -.75, .2]]];
const egri = new T.CatmullRomCurve3(YOL.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); egri.arcLengthDivisions = 600;
export const BOY = egri.getLength(), KALK = .9, DUR = 1.6, SURE = BOY / HIZ + (KALK + DUR) / 2;
export function yol(t) { t = sinir(t, 0, SURE); const son = SURE - DUR; if (t < KALK) return HIZ * t * t / (2 * KALK); if (t < son) return HIZ * (t - KALK / 2); const k = t - son; return HIZ * (son - KALK / 2 + k - k * k / (2 * DUR)); }
const hizi = t => t <= 0 || t >= SURE ? 0 : t < KALK ? t / KALK : t > SURE - DUR ? (SURE - t) / DUR : 1;
const N = 30, IZ = (() => { const A = []; let onc = null; for (let i = 0; i <= Math.ceil(SURE * N); i++) { const s = yol(i / N), p = egri.getPointAt(sinir(s / BOY, 0, 1)), L = BAKIS; let j = 0; while (j < L.length - 2 && s > L[j + 1][0]) j++; const k = yumusak(0, 1, sinir((s - L[j][0]) / (L[j + 1][0] - L[j][0]), 0, 1)), b = L[j][1], c = L[j + 1][1], x = b[0] + (c[0] - b[0]) * k - p.x, y = b[1] + (c[1] - b[1]) * k - GOZ, z = b[2] + (c[2] - b[2]) * k - p.z; let a = Math.atan2(z, x); if (onc !== null) { while (a - onc > Math.PI) a -= 2 * Math.PI; while (a - onc < -Math.PI) a += 2 * Math.PI; } onc = a; A.push([a, Math.atan2(y, Math.hypot(x, z))]); }
  return A.map((_, i) => { let w = 0, a = 0, b = 0; for (let j = -40; j <= 40; j++) { const q = A[sinir(i + j, 0, A.length - 1)], g = Math.exp(-((j / N / .45) ** 2) / 2); w += g; a += q[0] * g; b += q[1] * g; } return [a / w, b / w]; }); })();
export function yuru(kam, t) {
  t = sinir(t, 0, SURE); const s = yol(t), u = sinir(s / BOY, 0, 1), p = egri.getPointAt(u), v = hizi(t), adim = s / .76, yon = egri.getTangentAt(u);
  const yan = .013 * Math.sin(Math.PI * adim) * v; kam.position.set(p.x - yon.z * yan, GOZ + .019 * Math.cos(2 * Math.PI * adim) * v + .004 * Math.sin(t * 1.7) + .003 * Math.sin(t * .83 + 1), p.z + yon.x * yan);
  const f = Math.min(t * N, IZ.length - 1), i = Math.min(Math.floor(f), IZ.length - 2), k = f - i, a = IZ[i][0] * (1 - k) + IZ[i + 1][0] * k, b = IZ[i][1] * (1 - k) + IZ[i + 1][1] * k + .0022 * Math.sin(2 * Math.PI * adim + .7) * v;
  const h = new T.Vector3(kam.position.x + Math.cos(a) * Math.cos(b), kam.position.y + Math.sin(b), kam.position.z + Math.sin(a) * Math.cos(b)); kam.lookAt(h); kam.rotateZ(.0035 * Math.sin(Math.PI * adim + .4) * v); return h;
}
