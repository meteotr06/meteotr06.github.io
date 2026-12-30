

const el = (t, s) => { const e = document.createElement(t); e.className = s; return e; }, STIL = `.gs{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:0 16px;pointer-events:none;transition:opacity .25s}.gs.gizli{opacity:0}
.gs-ad{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700;line-height:1.2;color:#E6EBF0;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 10px rgba(0,0,0,.5)}.gs-ad.sag{flex-direction:row-reverse}
.gs-ad b{flex:none;min-width:30px;height:28px;padding:0 6px;border-radius:7px;display:grid;place-items:center;font:800 17px/1 "Big Shoulders","Plus Jakarta Sans",sans-serif;text-shadow:none;box-shadow:0 0 0 1px rgba(255,255,255,.28)}.gs-ad span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gs-ad i{flex:none;width:7px;height:7px;border-radius:50%;background:#fff;opacity:0;transition:opacity .15s}.gs-ad.topta i{opacity:1}.gs-ad:not(.topta) span{color:#C3CCD5}
.gs canvas{flex:none;display:block;border-radius:6px;background:rgba(9,14,19,.46)}/* dik ekran: harita sağ üstte, altta adlara yer kalır ve top hep açıkta */@media (max-aspect-ratio:1/1){.gs canvas{position:fixed;top:10px;right:10px;width:104px!important;height:68px!important;background:rgba(9,14,19,.66)}.gs-ad{font-size:16px;gap:7px}}@media (max-width:360px){.gs{padding:0 12px;gap:8px}}`;
 
export function secici() {
  const son = { e: null, r: null };
  return (A, t) => { const T = A.top(t), tut = A.sahip(t) || null, D = { e: [], r: [] }; for (const id of A.idler) { if (id === 'hakem') continue; const p = A.yer(id, t); D[id[0]].push([Math.hypot(p.x - T.x, p.y - T.y), id]); }
    const c = { tut }; for (const h of ['e', 'r']) { const L = D[h].sort((a, b) => a[0] - b[0]), y = L[0]?.[1] || null, s = son[h], sd = s && L.find((q) => q[1] === s.id); if (!y) { c[h] = null; continue; }
      if (!sd || (tut && tut[0] === h && tut !== s.id) || t < s.t) son[h] = { id: tut && tut[0] === h ? tut : y, t }; else if (y !== s.id && !(tut === s.id) && t - s.t > .9 && sd[0] - L[0][0] > 2) son[h] = { id: y, t }; c[h] = son[h].id; }
    return c; };
}
 
export const haritaYeri = (x, y, ters) => (ters ? [1 - x / 105, 1 - y / 68] : [x / 105, y / 68]);
export function gostergeKur(kok, { renk, yazi, kisi }) {
  if (!document.getElementById('gs-stil')) { const s = document.createElement('style'); s.id = 'gs-stil'; s.textContent = STIL; document.head.append(s); }
  const K = el('div', 'gs gizli'), P = {}, t0 = document.createElement('canvas'), W = 138, H = 90, o = Math.min(3, Math.max(1, devicePixelRatio || 1)), g = t0.getContext('2d'); t0.width = W * o; t0.height = H * o; t0.style.width = W + 'px'; t0.style.height = H + 'px'; K.setAttribute('aria-hidden', 'true');
  for (const h of ['e', 'r']) { const k = el('div', 'gs-ad' + (h === 'r' ? ' sag' : '')), b = document.createElement('b'), a = document.createElement('span'), i = document.createElement('i'); b.style.background = renk[h]; b.style.color = yazi[h]; k.append(b, a, i); P[h] = { k, b, a, id: '' }; }
  K.append(P.e.k, t0, P.r.k); kok.append(K); let sec = secici(), sA = null, gor = false; const goster = (v) => { if (v !== gor) { gor = v; K.classList.toggle('gizli', !v); } };
  const zemin = () => { g.setTransform(o, 0, 0, o, 0, 0); g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 1; const x = 4.5, y = 4.5, w = W - 9, h = H - 9, c = h * .593, d = w * .157; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke(); g.beginPath(); g.arc(x + w / 2, y + h / 2, h * .135, 0, 7); g.stroke(); g.strokeRect(x, y + (h - c) / 2, d, c); g.strokeRect(x + w - d, y + (h - c) / 2, d, c); return (q) => [x + q[0] * w, y + q[1] * h]; };
  return { K, gizle: () => goster(false), sifirla() { sec = secici(); }, kare(A, t, ters) {
    if (A !== sA) { sA = A; sec = secici(); } const s = sec(A, t);
    for (const h of ['e', 'r']) { const p = P[h], k = s[h] && kisi(s[h], A), im = k ? k.no + '|' + k.ad : ''; if (im !== p.id) { p.id = im; p.b.textContent = k?.no ?? ''; p.a.textContent = k?.ad ?? ''; p.k.style.visibility = k ? '' : 'hidden'; } const tp = !!s[h] && s.tut === s[h]; if (tp !== p.tp) { p.tp = tp; p.k.classList.toggle('topta', tp); } }
    const yr = zemin(), nk = (q, r, c, k) => { const [x, y] = yr(q); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = k ? 1.6 : .8; g.strokeStyle = k ? '#fff' : 'rgba(255,255,255,.65)'; g.stroke(); };
    for (const id of A.idler) { if (id === 'hakem') continue; const p = A.yer(id, t); nk(haritaYeri(p.x, p.y, ters), id === s.tut ? 3.6 : 2.9, renk[id[0]], id === s.tut); } const T = A.top(t); nk(haritaYeri(T.x, T.y, ters), 1.9, '#fff', false); goster(true); } };
}
