

import { az } from './ekran.js?v=143066390915068';

const VARLIK = 'img.arma, img.forma, .gl-p img, .kb img, .oy img, img.uzak, .foto img, img.foto, .ks-yz';
const sur = new WeakMap();
function tepki(el) {
  if (!el?.animate) return; sur.get(el)?.cancel();
  const k = az() ? [{ filter: 'brightness(1)' }, { filter: 'brightness(1.28)' }, { filter: 'brightness(1)' }]
    : [{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(.92)', filter: 'brightness(1.3)', offset: .35 }, { transform: 'scale(1.05)', filter: 'brightness(1.12)', offset: .7 }, { transform: 'scale(1)', filter: 'brightness(1)' }];
  sur.set(el, el.animate(k, { duration: 280, easing: 'cubic-bezier(.3,.7,.4,1)', composite: 'add' }));  
}
 
addEventListener('pointerdown', e => { const t = e.target; if (!t?.closest) return; const el = t.closest(VARLIK) || t.closest('button, [data-e], [role=option]')?.querySelector(VARLIK); if (el) tepki(el); }, { passive: true, capture: true });

 
const io = 'IntersectionObserver' in window ? new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle('canli-gor', x.isIntersecting)), { rootMargin: '40px' }) : null;
let n = 0;
function bagla(kok) {
  if (!io) return; kok.querySelectorAll?.('img.arma, img.forma, .oy img, img.uzak').forEach(el => { if (el.dataset.cnl) return; el.dataset.cnl = 1; el.style.setProperty('--cg', `${-((n++ * 0.73) % 7).toFixed(2)}s`); el.classList.add(el.classList.contains('arma') ? 'canli-a' : el.classList.contains('forma') ? 'canli-f' : 'canli-p'); io.observe(el); });
}
const mo = new MutationObserver(L => { for (const m of L) for (const d of m.addedNodes) if (d.nodeType === 1) { if (d.matches?.('img')) bagla(d.parentNode || d); else bagla(d); } });
mo.observe(document.documentElement, { childList: true, subtree: true }); bagla(document);
 
addEventListener('keydown', e => { const el = e.target; if ((e.key === 'Enter' || e.key === ' ') && el?.matches?.('[role=button][data-e]:not(button)')) { e.preventDefault(); el.click(); } });
export const canliDurum = () => ({ izlenen: document.querySelectorAll('[data-cnl]').length, gorunen: document.querySelectorAll('.canli-gor').length });
