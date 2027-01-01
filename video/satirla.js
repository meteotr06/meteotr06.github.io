// Zamanlı kelimelerden altyazı satırı. Dikte 18, yatayda 21 harflik en çok iki sıra; uzun susmada, 6 saniyede ya da yer bitince yeni satır.
export function satirla(W, dik) { const SIRA = dik ? 18 : 21, L = []; let s = [];
  const sigar = (K) => { let n = 1, u = 0; for (const k of K) { const e = [...k].length; if (!u) u = e; else if (u + 1 + e <= SIRA) u += 1 + e; else { n++; u = e; } } return n <= 2; };
  for (const w of W) { const o = s[s.length - 1]; if (o && (w.a - o.b > .6 || w.b - s[0].a > 6 || !sigar([...s, w].map((x) => x.m)))) { L.push(s); s = []; } s.push(w); } if (s.length) L.push(s);
  return L.map((s, i) => { const a = s[0].a, b = s[s.length - 1].b, sonra = L[i + 1]?.[0].a ?? Infinity; return { m: s.map((w) => w.m).join(' '), t: a, s: +Math.min(sonra, Math.max(b + .5, a + .9)).toFixed(2), k: s.map((w) => +(w.a - a).toFixed(2)) }; }); }
// Aynı yanlış kelime başka satırlarda da varsa bulunur: tek kelime değiştiyse [eski, yeni].
export function degisen(eski, yeni) { const a = eski.trim().split(/\s+/), b = yeni.trim().split(/\s+/); if (a.length !== b.length) return null; const f = a.map((x, i) => i).filter((i) => a[i] !== b[i]); return f.length === 1 ? [a[f[0]], b[f[0]]] : null; }
