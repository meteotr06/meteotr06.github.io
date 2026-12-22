/* ODA GEÇİŞİ — iki odada da duran şey (aynı oyuncu, aynı forma, aynı arma) eski yerinden yeni yerine uçar; yeni gelenler hat hat dizilir; giden formalar öne doğru çıkar. Salon ise kamera gibi kayar (salon.css --mz/--mt).
   Ekran hemen kurulur, hareket yalnız üstüne eklenir: düğmeler ilk karede çalışır. */
import { $$, E, az } from './ekran.js';

const YOL = 'cubic-bezier(.22,.9,.24,1)', SEC = [['#oda .saha .oy[data-slot]', e => 'o' + e.dataset.slot], ['#oda .dk-o[data-i]', e => 'o' + e.dataset.i], ['#oda .formalar .forma', (e, i) => 'f' + i], ['#oda .karsi .tk .arma', (e, i) => 'a' + i]];
const gor = r => r.width > 0 && r.bottom > -60 && r.top < innerHeight + 60;
const topla = () => { const m = new Map(); for (const [q, ad] of SEC) $$(q).forEach((e, i) => m.set(ad(e, i), e)); return m; };
E.gecOlc = () => {
  if (az() || document.hidden) return null; const m = new Map(); topla().forEach((e, k) => { const r = e.getBoundingClientRect(); if (gor(r)) m.set(k, r); });
  const f = document.querySelector('#oda .formalar'), r = f?.getBoundingClientRect(); return { m, giden: f && gor(r) ? [f.cloneNode(true), r] : null };
};
E.gecOynat = g => {
  if (!g) return; const yeni = topla(); yeni.forEach((e, k) => { if (k[0] === 'f' && g.m.has(k)) e.style.animation = 'none'; }); const yer = [...yeni].map(([k, e]) => [k, e, e.getBoundingClientRect(), getComputedStyle(e)]), bas = []; let forma = false;
  for (const [k, e, r, st] of yer) {
    if (!gor(r)) continue; const o = g.m.get(k), cs = st.scale === 'none' ? 1 : parseFloat(st.scale), ct = st.translate === 'none' ? '0px 0px' : st.translate; if (!o) { if (k[0] === 'o') bas.push([e, r, cs]); continue; }
    if (k[0] === 'f') forma = true; const b = Math.max(.3, Math.min(3, k[0] === 'o' ? Math.sqrt(o.width / r.width) : o.width / r.width)), dx = o.x + o.width / 2 - r.x - r.width / 2, dy = o.y + o.height / 2 - r.y - r.height / 2;
    e.animate([{ translate: `${dx}px ${dy}px`, scale: cs * b }, { translate: ct, scale: cs }], { duration: 520, easing: YOL, fill: 'backwards' });
  }
  /* ilk kez gelen oyuncular: kaleciden forvete hat hat */
  const sira = [...new Set(bas.map(x => Math.round(x[1].y / 26)))].sort((a, b) => b - a);
  bas.forEach(([e, r, cs]) => e.animate([{ opacity: 0, translate: '0 40px', scale: cs * .86 }, { opacity: 1, translate: '0 0', scale: cs }], { duration: 380, delay: sira.indexOf(Math.round(r.y / 26)) * 34, easing: YOL, fill: 'backwards' }));
  $$('#oda .yd .oy, #oda .yedekler .oy').slice(0, 7).forEach((e, i) => e.animate([{ opacity: 0, translate: '46px 0' }, { opacity: 1, translate: '0 0' }], { duration: 340, delay: 120 + i * 30, easing: YOL, fill: 'backwards' }));
  $$('#oda tbody tr, #oda .pd-l > *').slice(0, 14).forEach((e, i) => e.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 300, delay: 60 + i * 20, easing: YOL, fill: 'backwards' }));
  if (g.giden && !forma) { const [f, r] = g.giden; f.className = 'formalar gec-g'; f.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`; f.setAttribute('aria-hidden', 'true'); document.body.append(f); f.animate([{ transform: 'none', opacity: .9 }, { transform: 'translateY(-4%) scale(1.16)', opacity: 0, offset: .6 }, { transform: 'translateY(-6%) scale(1.22)', opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }).onfinish = () => f.remove(); setTimeout(() => f.remove(), 900); }
};
