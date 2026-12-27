import { HAVA } from '../../veri/hava.js';
export function havaMenu($, oku, sec, acilinca) {
  const b = $('hava'), L = $('hava-liste'), D = [['oto', 'Güne göre'], ...Object.entries(HAVA).map(([k, h]) => [k, h.dugme])];
  const isaret = () => { const a = oku(); for (const e of L.children) e.setAttribute('aria-checked', e.dataset.h === a); };
  for (const [k, ad] of D) { const e = document.createElement('button'); e.dataset.h = k; e.textContent = ad; e.setAttribute('role', 'menuitemradio'); e.onclick = () => { L.hidden = true; b.setAttribute('aria-expanded', 'false'); if (oku() !== k) sec(k); isaret(); }; L.append(e); }
  b.onclick = () => { L.hidden = !L.hidden; b.setAttribute('aria-expanded', String(!L.hidden)); if (!L.hidden) acilinca?.(); }; isaret();
  addEventListener('pointerdown', e => { if (!L.hidden && !L.contains(e.target) && !b.contains(e.target)) { L.hidden = true; b.setAttribute('aria-expanded', 'false'); } }, true);
}
