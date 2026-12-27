

(function () {
  const a = document.getElementById('c-acilis'), f = a && a.querySelector('.c-acilis-foto'); if (!f) return;
  const ORAN = 2400 / 1000, el = (t, c, u) => { const e = document.createElement(t); if (c) e.className = c; if (u) u.appendChild(e); return e; };
  const tribun = (x, y) => (x < .62 && y > .18 && y < .45) || (x < .25 && y >= .45 && y < .72 - x) || (x >= .62 && y > .34 && y < .57 + (x - .62));
  let t = 7; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }, yer = () => { for (let i = 0; i < 40; i++) { const x = r(), y = r(); if (tribun(x, y)) return [x, y]; } return [.8, .5]; };
  const kap = el('div', 'ac-kap'), kay = el('div', 'ac-kay', kap), par = el('div', 'ac-par', kay); kap.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 4; i++) { const g = el('img', 'ac-' + i, par); g.alt = ''; g.src = f.currentSrc || f.src; }
  const isik = (c, x, y, w) => { const e = el('i', 'ac-isik ' + c, par); e.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;aspect-ratio:1;translate:-50% -50%`; }; isik('bir', .095, .1, .34); isik('iki', .78, .2, .3); isik('iki', .94, .15, .34);
  const flas = (x, y, tek, b, s) => { const e = el('i', 'ac-fl' + (tek ? ' tek' : ''), par); e.style.cssText = `left:${x * 100}%;top:${y * 100}%;--b:${b.toFixed(2)}s;--s:${s.toFixed(2)}s`; if (tek) setTimeout(() => e.remove(), 1400); };
  for (let i = 0; i < 70; i++) { const [x, y] = yer(); flas(x, y, false, 1.3 + r() * 6, 5 + r() * 5); }
  el('i', 'ac-duman', kap);
  const boyla = () => { const W = innerWidth, H = innerHeight, h = Math.max(H, W / ORAN), w = h * ORAN, dar = W < 700, sol = (o) => `${(-Math.max(0, Math.min(w - W, w * o - W / 2))).toFixed(0)}px`; kay.style.width = w + 'px'; kay.style.height = h + 'px'; kay.style.setProperty('--x0', sol(dar ? .62 : .36)); kay.style.setProperty('--x1', sol(dar ? .84 : .6)); };
  boyla(); addEventListener('resize', boyla); f.replaceWith(kap);
  const b = a.querySelector('.c-acilis-ic > b'); if (b) { const y = b.textContent; b.setAttribute('aria-label', y); b.textContent = ''; [...y].forEach((h, i) => { if (h === ' ') { b.append(' '); return; } const k = el('span', 'hf', b), n = el('i', '', k); k.setAttribute('aria-hidden', 'true'); n.textContent = h; n.style.setProperty('--n', i); }); }
  const yz = document.getElementById('c-acilis-yazi'); if (yz) { const c = el('i', 'ac-cz'); c.setAttribute('aria-hidden', 'true'); (document.getElementById('c-acilis-cubuk') || yz).after(c); }
  const sade = matchMedia('(prefers-reduced-motion: reduce)');
  a.addEventListener('pointermove', (e) => { if (sade.matches || e.pointerType === 'touch') return; par.style.transform = `translate3d(${((.5 - e.clientX / innerWidth) * 26).toFixed(1)}px, ${((.5 - e.clientY / innerHeight) * 14).toFixed(1)}px, 0)`; }, { passive: true });
  a.addEventListener('pointerdown', (e) => { if (sade.matches || e.target.closest('button, a')) return; const k = par.getBoundingClientRect(), x = (e.clientX - k.left) / k.width, y = (e.clientY - k.top) / k.height; let n = 0; for (let i = 0; i < 160 && n < 16; i++) { const q = r() * 6.283, d = Math.sqrt(r()) * .13, u = x + Math.cos(q) * d / 1.4, v = y + Math.sin(q) * d * 2; if (tribun(u, v)) { flas(u, v, true, n * .035, 1); n++; } } }, { passive: true });
   
  new MutationObserver(() => a.querySelectorAll('.c-acilis-arma img').forEach((g, i) => g.style.setProperty('--n', i))).observe(a.querySelector('.c-acilis-ic'), { childList: true });
})();
