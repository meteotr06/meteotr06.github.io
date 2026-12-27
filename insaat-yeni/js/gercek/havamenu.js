import { HAVA } from '../../veri/hava.js';
export function havaMenu($, oku, sec, acilinca, gor) {
  const b = $('hava'), L = $('hava-liste'), kapat = () => { L.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  const bolum = (ad, D, oku, sec) => {
    const h = document.createElement('b'), G = []; h.textContent = ad; L.append(h); const isaret = () => { const a = oku(); for (const e of G) e.setAttribute('aria-checked', e.dataset.h === a); };
    for (const [k, yazi] of D) { const e = document.createElement('button'); e.dataset.h = k; e.textContent = yazi; e.setAttribute('role', 'menuitemradio'); e.onclick = () => { kapat(); if (oku() !== k) sec(k); isaret(); }; G.push(e); L.append(e); } isaret();
  };
  bolum('Hava', [['oto', 'Güne göre'], ...Object.entries(HAVA).map(([k, h]) => [k, h.dugme])], oku, sec); if (gor) bolum('Görüntü', gor.D, gor.oku, gor.sec);
  b.onclick = () => { L.hidden = !L.hidden; b.setAttribute('aria-expanded', String(!L.hidden)); if (!L.hidden) acilinca?.(); };
  addEventListener('pointerdown', e => { if (!L.hidden && !L.contains(e.target) && !b.contains(e.target)) kapat(); }, true);
}
