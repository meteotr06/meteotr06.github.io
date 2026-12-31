

export const kapan = (L, i) => { const e = L[i], q = L.slice(i + 1, i + 4).find((z) => z.id && z.takim !== e.takim && z.yari === e.yari && z.x != null); return q && Math.hypot(q.x - e.x2, q.y - e.y2) < 3 ? q : null; };
 
export const kaptiran = (L, i) => { const e = L[i]; if (!e.iyi || !e.digerId) return null; for (let k = i + 1; k < Math.min(L.length, i + 4); k++) { const q = L[k]; if (q.yari !== e.yari) return null; if (q.tur === 'kapma' && q.takim !== e.takim && q.x != null) return Math.hypot(q.x - e.x2, q.y - e.y2) < 30 ? q : null; if (q.tur === 'topKaybi' && q.id === e.digerId && q.x != null) { const r = L[k + 1]; if (r && r.takim !== e.takim && r.yari === e.yari && r.x != null && Math.hypot(r.x - q.x, r.y - q.y) < 3 && Math.hypot(q.x - e.x2, q.y - e.y2) < 30) return r; } if (!(['calim', 'topKaybi'].includes(q.tur) && q.id === e.digerId)) return null; } return null; };
export function sahiplikler(m) {
  const L = m.olaylar, S = []; let son = -1; const kapat = () => { if (son >= 0) S.push({ i: son, tur: 'pas' }); son = -1; };
  L.forEach((e, i) => {
    if (e.bas) kapat();  
    if (e.tur === 'sut') { if (son >= 0 && L[son].takim === e.takim && L[son].yari === e.yari) son = -1; else kapat(); S.push({ i, tur: 'sut' }); return; }
    if (e.tur === 'pas') { if (son >= 0 && (L[son].takim !== e.takim || L[son].yari !== e.yari)) kapat(); if (e.iyi && e.digerId) son = i; else { if (kapan(L, i)) son = i; kapat(); } return; }
    if (['faul', 'korner', 'ofsayt', 'gol', 'devre', 'penalti'].includes(e.tur)) kapat();
  }); kapat(); return S;
}
 
export function kesim(x, y) {
  const ay = x.tk === y.tk, b = y.A.top(y.J.sure[0]), D = x.J.top.dokunuslar.filter((q) => q.tur === 'pas' && q.t < x.J.sure[1]), bas = D.length ? D[D.length - 1].t : x.J.sure[1], uz = (t) => { const a = x.A.top(t); return ay ? Math.hypot(a.x - b.x, a.y - b.y) : Math.hypot(105 - a.x - b.x, 68 - a.y - b.y); };
  let t = x.J.sure[1], en = uz(t); if (en > .5) for (let k = x.J.sure[1]; k > bas + .05; k -= .04) { const u = uz(k); if (u < en - .05) { en = u; t = k; } } return { t, top: en };
}
