

export const MODEL_CM = 180  ;
export const BOY = { KL: [189.4, 4.7], STP: [187.2, 4.4], DOS: [181, 5.8], OS: [178.8, 5.6], OOS: [177.2, 5.8], SGB: [178.6, 5], SLB: [178.8, 5], SGK: [176.9, 5.6], SLK: [177.1, 5.4], SNT: [183.7, 6] };
const YAPI = { KL: [.02, .01, 0, 0], STP: [.035, .03, .03, .02], DOS: [.01, .015, .01, .015], OS: [-.01, -.01, -.01, 0], OOS: [-.02, -.02, -.03, 0], SGB: [-.015, -.02, -.02, .015], SLB: [-.015, -.02, -.02, .015], SGK: [-.03, -.035, -.03, .01], SLK: [-.03, -.035, -.03, .01], SNT: [.02, .015, .02, .025] };
const SINIR = { gogus: [-.085, .10], kalin: [-.09, .12], kol: [-.14, .13], bacak: [-.10, .13] }, kis = (v, a, b) => (v < a ? a : v > b ? b : v);
export function kisiTohum(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); let a = h >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const normal = (r) => { const u = Math.sqrt(-2 * Math.log(1 - r() * .9999)), v = 2 * Math.PI * r(); return kis(u * Math.cos(v), -2.2, 2.2); };
export function boyBul(oid, mevki, cm) { if (cm > 150 && cm < 215) return cm; const [o, s] = BOY[mevki] || [181.5, 6.6]; return o + s * normal(kisiTohum('boy' + oid)); }
export function bedenBag(k, cm) {
  if (!k.oid) return k; const m = k.kaleci ? 'KL' : k.mevki, b = boyBul(k.oid, m, cm), r = kisiTohum('beden' + k.oid), y = YAPI[m] || [0, 0, 0, 0], ince = ((BOY[m] || [181.5])[0] - b) * .0022  , iri = normal(r) * .028, D = {};
  ['gogus', 'kalin', 'kol', 'bacak'].forEach((a, i) => { D[a] = kis(y[i] + iri + ince + normal(r) * .018, ...SINIR[a]); }); D.bol = .03 + .07 * r();
  return { ...k, uzun: b / MODEL_CM, beden: { ...D, ...(k.beden || {}) }, tohum: String(k.oid) };
}
