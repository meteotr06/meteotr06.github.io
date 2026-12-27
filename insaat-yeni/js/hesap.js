export const RAD = Math.PI / 180;
export const sinir = (v, a, b) => v < a ? a : v > b ? b : v;
export const ara = (a, b, t) => a + (b - a) * t;
export const yumusak = (a, b, v) => { const t = sinir((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const sar = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export const yaklas = (v, h, d) => v < h ? Math.min(h, v + d) : Math.max(h, v - d);
export function zar(t) { let s = t >>> 0; const f = () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; f.arasi = (a, b) => a + (b - a) * f(); f.sec = d => d[Math.floor(f() * d.length)]; f.durum = () => s; f.kur = v => { s = v >>> 0; }; return f; }
const karma = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function gurultu(x, y) { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return ara(ara(karma(a, b), karma(a + 1, b), s), ara(karma(a, b + 1), karma(a + 1, b + 1), s), t); }
export const bulut = (x, y, k = 4) => { let t = 0, g = 0.5, n = 0; for (let i = 0; i < k; i++) { t += g * gurultu(x, y); n += g; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; g *= 0.5; } return t / n; };
