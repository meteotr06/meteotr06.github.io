import { MAKINE as M, TOPRAK, AGIRLIK as A } from '../veri/makine.js';
const G = 9.81, cubuk = (m, a, b) => m * (a * a + a * b + b * b) / 3;
export const yukKg = V => V / TOPRAK.kabarma * TOPRAK.yogunluk * 1000;
export function donusAtalet(f, V) { const u = A.ust, uzak = f.B[0] + .45; return A.karsi * u.karsiR * u.karsiR + u.kutle * ((u.boy * u.boy + M.govde.en * M.govde.en) / 12 + u.kayik * u.kayik) + cubuk(A.bom, f.A[0], f.C[0]) + cubuk(A.kol, f.C[0], f.B[0]) + (A.kova + yukKg(V)) * uzak * uzak; }
export const donusIvme = (f, V) => A.tork / donusAtalet(f, V);
export function kolOrani(f, V) {
  const y = yukKg(V), d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), rB = d(f.B, f.A) + .3, ro = (I, r) => I / (I + y * r * r), orta = d([(f.B[0] + f.C[0]) / 2, (f.B[1] + f.C[1]) / 2], f.A), kr = M.kova * .45;
  return { t1: ro(A.bom * M.bom * M.bom / 3 + A.kol * (orta * orta + M.kol * M.kol / 12) + A.kova * rB * rB, rB), ic: ro(A.kol * M.kol * M.kol / 3 + A.kova * (M.kol + .3) ** 2, M.kol + .3), d: ro(A.kova * kr * kr * 1.35, kr) };
}
export function bomHiz(f, V) { const t = bomMoment(f, V); return t > 1 ? A.guc / t : 99; }
export function bomMoment(f, V) { const x = q => q - f.A[0]; return G * (A.bom * x(f.C[0]) / 2 + A.kol * (x(f.C[0]) + x(f.B[0])) / 2 + (A.kova + yukKg(V)) * x(f.B[0])); }
export const tutunma = (zemin = 'kuru') => Math.min(A.cer, A.tutunma[zemin] * M.kutle * G);
export function merkez(f, V) { const u = A.ust, y = yukKg(V), m = M.kutle + y; return (-A.karsi * u.karsiR - u.kutle * u.kayik + A.bom * (f.A[0] + f.C[0]) / 2 + A.kol * (f.C[0] + f.B[0]) / 2 + (A.kova + y) * f.B[0]) / m; }
export const burunEsik = (f, V) => (M.kutle + yukKg(V)) * G * (merkez(f, V) + A.dayanak) / (f.T[0] + A.dayanak);
export const burunDusus = (f, V) => G * (merkez(f, V) + A.dayanak) / ((merkez(f, V) + A.dayanak) ** 2 + A.burun.r2);
