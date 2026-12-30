

import './hareket.js?v=233207707890016';  
const C = window.C || (window.C = {}), { EGRI, YAY, SURE } = C.hareket, mq = matchMedia('(prefers-reduced-motion: reduce)');
const sade = () => document.hidden || (C.hareket && C.hareket.sade ? C.hareket.sade() : mq.matches), sayfa = () => document.body.dataset.sayfa || '', macta = () => sayfa() === 'mac';
 
const ODA = ['merkez', 'kadro', 'mac', 'transfer', 'lig'], burada = () => ODA.includes(sayfa());
if (!document.querySelector('link[href*="canli.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./canli.css', import.meta.url).href; document.head.appendChild(l); }

 
const DOK = 'button, a[href], [role="button"], [role="switch"], [role="tab"], .dokunur, summary';
addEventListener('pointerdown', (e) => {
  const el = !e.button && e.target.closest && e.target.closest(DOK); if (!el || el.disabled || !burada() || sade()) return; const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.height > innerHeight * .5) return;
  const s = getComputedStyle(el), k = document.createElement('div'), i = document.createElement('i'), m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(s.backgroundColor), acik = m && (m[4] === undefined || +m[4] > .5) && (+m[1] + +m[2] + +m[3]) > 480;
  k.className = 'cn-isik' + (acik ? ' koyu' : ''); k.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${s.borderRadius}`; i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px'; k.appendChild(i); document.body.appendChild(k);
  const b = Math.max(3, Math.hypot(Math.max(e.clientX - r.left, r.right - e.clientX), Math.max(e.clientY - r.top, r.bottom - e.clientY)) / 14); const a = i.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `scale(${b})`, opacity: 0 }], { duration: 250, easing: 'cubic-bezier(.1, .6, .3, 1)' }); a.onfinish = a.oncancel = () => k.remove(); setTimeout(() => k.remove(), 500);
}, { capture: true, passive: true });

 
const EGIL = '.esles-arma img, .k-kart .yuz, .k-kart .t-arma'; let egik = null;
const birak = () => { if (!egik) return; const { el, x, y } = egik; egik = null; el.style.removeProperty('transform'); if (el.isConnected && !sade()) el.animate([{ transform: `perspective(600px) rotateX(${x}deg) rotateY(${y}deg) scale(1.05)` }, { transform: `perspective(600px) rotateX(${-x * .35}deg) rotateY(${-y * .35}deg)`, offset: .5 }, { transform: 'none' }], { duration: 240, easing: EGRI }); };
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || macta()) return; const el = e.target.closest && e.target.closest(EGIL); if (egik && egik.el !== el) birak(); if (!el || sade()) return;
  const r = egik ? egik.r : el.getBoundingClientRect(), x = -((e.clientY - r.top) / r.height - .5) * 22, y = ((e.clientX - r.left) / r.width - .5) * 30; egik = { el, x, y, r }; el.style.transform = `perspective(600px) rotateX(${x.toFixed(1)}deg) rotateY(${y.toFixed(1)}deg) scale(1.05)`;
}, { passive: true });
document.addEventListener('pointerleave', birak);
document.addEventListener('click', (e) => {
  const el = e.target.closest && e.target.closest('.esles-arma img'); if (!el || sade() || macta()) return; if (egik && egik.el === el) { egik = null; el.style.removeProperty('transform'); }
  el.getAnimations().forEach((a) => a.id === 'cn' && a.cancel()); const a = el.animate([{ transform: 'rotateY(0) scale(1)' }, { transform: 'rotateY(200deg) scale(1.16)', offset: .4, easing: 'ease-out' }, { transform: 'rotateY(372deg) scale(1.04)', offset: .78 }, { transform: 'rotateY(360deg) scale(1)' }], { duration: 480, easing: 'cubic-bezier(.3, .2, .3, 1)' }); a.id = 'cn'; flas(el.closest('.sahne'), 14);
});

 
let kare = 0, fx = 0, fy = 0, sx = 0, sy = 0; const derin = () => {
  kare = 0; const f = document.querySelector('.sahne .sahne-foto'); if (!f || macta()) return; if (sade()) { f.style.scale = f.style.translate = ''; return; }
  const hx = fx * -20, hy = fy * -9 + Math.min(260, Math.max(0, scrollY)) * .22; sx += (hx - sx) * .14; sy += (hy - sy) * .14; f.style.scale = '1.07'; f.style.translate = `${sx.toFixed(2)}px ${sy.toFixed(2)}px`; if (Math.abs(hx - sx) + Math.abs(hy - sy) > .1) iste();
}, iste = () => { if (!kare) kare = requestAnimationFrame(derin); };
 
const salin = () => { const f = document.querySelector('.sahne-merkez .sahne-foto'); if (!f || f._cn || sade()) return; f._cn = f.animate([{ translate: '-7px 0' }, { translate: '7px -3px' }], { duration: 9000, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out', composite: 'add' }); iste(); };
mq.addEventListener('change', () => document.querySelectorAll('.sahne-foto').forEach((f) => { if (f._cn && sade()) { f._cn.cancel(); f._cn = null; } }));
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || !document.querySelector('.sahne-merkez')) return; fx = e.clientX / innerWidth - .5; fy = e.clientY / innerHeight - .5; iste(); }, { passive: true }); addEventListener('scroll', iste, { passive: true });
function flas(s, n) {
  if (!s || sade()) return; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'cn-fl'; e.style.left = 4 + Math.random() * 92 + '%'; e.style.top = 14 + Math.random() * 26 + '%'; s.appendChild(e); const a = e.animate([{ opacity: 0, scale: .5 }, { opacity: 1, scale: 2.2, offset: .14 }, { opacity: .5, scale: 1.2, offset: .4 }, { opacity: 0, scale: .8 }], { duration: 460, delay: i * (n > 3 ? 45 : 300), fill: 'both' }); a.onfinish = a.oncancel = () => e.remove(); }
}
 
const telefon = matchMedia('(pointer: coarse)'), benim = (a) => { const t = a.effect?.target; return a.animationName === 'cn-cizgi' || (a.constructor.name === 'Animation' && t?.classList?.contains('sahne-foto')); };  
let flasZ = 0, uyuZ = 0, uyuyan = [];
const flasKur = () => { if (flasZ || sayfa() !== 'merkez' || document.hidden) return; flasZ = setTimeout(() => { flasZ = 0; if (sayfa() === 'merkez' && scrollY < 200 && !sade()) flas(document.querySelector('.sahne-merkez'), 1 + (Math.random() * 2 | 0)); flasKur(); }, 2600); };
const uyu = () => { uyuZ = 0; if (macta()) return; clearTimeout(flasZ); flasZ = 0; uyuyan = document.getAnimations().filter((a) => { return a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && benim(a); }); uyuyan.forEach((a) => a.pause()); };
const uyan = () => { if (uyuyan.length) { uyuyan.forEach((a) => { if (a.playState === 'paused') a.play(); }); uyuyan = []; } flasKur(); clearTimeout(uyuZ); uyuZ = telefon.matches ? setTimeout(uyu, 6000) : 0; };
for (const t of ['pointerdown', 'scroll', 'keydown', 'hashchange']) addEventListener(t, uyan, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(flasZ); flasZ = 0; } else uyan(); });
setTimeout(uyan, 0);

 
const BOLUM = '.bolum, .kars-satir, .k-kart .satir', CUBUK = '.kars-cubuk i, .serit-h', gorulen = new Set();
const goz = new IntersectionObserver((L) => { let n = 0; for (const { target: t, isIntersecting: g } of L) { if (!g) continue; goz.unobserve(t); if (sade() || macta() || !burada()) continue; if (t.matches('.serit-h')) { t.style.transformOrigin = '50% 100%'; t.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: SURE.uzun, delay: Math.min(560, n++ * 16), easing: YAY, fill: 'backwards' }); } else if (t.matches(CUBUK)) t.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: SURE.orta, delay: Math.min(150, n++ * 8), easing: EGRI, fill: 'backwards' }).effect.target.style.transformOrigin = t.matches('.kars-cubuk i:last-child') ? '100% 50%' : '0 50%'; else t.animate([{ opacity: .25, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: SURE.orta, delay: Math.min(90, n++ * 18), easing: EGRI, fill: 'backwards' }); } }, { rootMargin: '0px 0px -4% 0px' });
const anahtar = (e) => { let s = 0; for (let p = e; (p = p.previousElementSibling);) s++; return `${sayfa()}|${(e.closest('[id]') || {}).id || ''}|${e.className}|${s}`; };
 
const DON = '.gs-skor, .gs-yazi', son = new WeakMap(), sonYazi = {};
const cevir = () => { for (const e of document.querySelectorAll('.sahne-merkez :is(' + DON + ')')) {
  const t = e.textContent, ad = e.classList.contains('gs-skor') ? 's' : 'd', o = son.get(e) ?? sonYazi[ad]; son.set(e, t); sonYazi[ad] = t; if (o === undefined || o === t || o.length !== t.length || !/\d/.test(t) || sade()) continue;
  const p = document.createDocumentFragment(), L = []; [...t].forEach((x, i) => { if (x === o[i]) { p.append(x); return; } const s = document.createElement('span'), b = document.createElement('b'); s.className = 'cn-h'; b.textContent = x; b.dataset.o = o[i]; s.append(b); p.append(s); L.push(b); });
  e.replaceChildren(p); L.forEach((b, i) => { const a = b.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: SURE.uzun, delay: i * 40, easing: EGRI, fill: 'backwards' }); a.onfinish = a.oncancel = () => { if (b.isConnected && L.every((q) => q === b || !q.getAnimations().some((z) => z.playState === 'running')) && e.textContent === t) e.textContent = t; }; });
  if (ad === 's') { flas(e.closest('.sahne'), 10); e.animate([{ transform: 'scale(1.09)' }, { transform: 'none' }], { duration: SURE.uzun, easing: YAY }); }
} };
 
let sayildi = false; const sifir = (t) => t.replace(/\d[\d.]*(?:,\d+)?/, (x) => x.replace(/\./g, '').replace(/\d/g, '0').replace(/^0+(?=0)/, ''));
const sayGoz = new IntersectionObserver((L) => { for (const { target: e, isIntersecting: g } of L) if (g) { sayGoz.unobserve(e); const t = e.textContent; if (e.isConnected && !sade() && sayfa() === 'merkez') C.hareket.say(e, sifir(t), t, { ms: 560 }); } });
const sayac = () => { if (sayildi || sade() || !document.querySelector('#c-ana .sahne-merkez')) return; sayildi = true;
  document.querySelectorAll('#c-ana .hedef-alt .beyaz, #c-ana .esles-satir .e13, #c-ana .satir-ad').forEach((e) => { const t = e.textContent; if (e.childElementCount) return; if (e.matches('.satir-ad')) { if (/^Kasa [−-]?\d/.test(t)) sayGoz.observe(e); return; } if (e.matches('.beyaz')) { if (/^\d+ puan$/.test(t)) sayGoz.observe(e); return; }
    const m = /güç \d+(?:,\d+)?$/.exec(t); if (!m) return; const s = document.createElement('span'); s.textContent = m[0]; e.replaceChildren(t.slice(0, m.index), s); sayGoz.observe(s); }); };

let sonSayfa = '', bekle = 0; const tara = () => { bekle = 0; if (macta()) return; if (sayfa() !== sonSayfa) { sonSayfa = sayfa(); gorulen.clear(); sayildi = false; cizgi(); } const kok = document.getElementById('c-ana'); if (!kok) return; if (sayfa() === 'kadro') { profil(); kartlar(); panel(); } else { kisi = ''; if (burada()) { kartlar(); panel(); } } if (sayfa() === 'merkez') { salin(); cevir(); sayac(); } if (birakilan) otur(); for (const e of document.querySelectorAll(`#c-ana :is(${BOLUM}, ${CUBUK}), .k-kart-kutu :is(${BOLUM}, ${CUBUK})`)) { const a = anahtar(e); if (gorulen.has(a)) continue; gorulen.add(a); goz.observe(e); } for (const k of [...gorulen]) if (gorulen.size > 1500) gorulen.delete(k); };
new MutationObserver(() => { if (!bekle) bekle = requestAnimationFrame(tara); }).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['data-sayfa', 'class'] });

 
let kisi = '', boylar = []; const profil = () => {
  const k = document.querySelector('.k-profil'), ad = k && k.querySelector('.k-pr-ad'); if (!ad || ad.textContent === kisi) return; const ilk = !kisi; kisi = ad.textContent; const L = [...k.querySelectorAll('.k-cubuk i')], once = boylar; boylar = L.map((e) => parseFloat(e.style.width) || 0); if (sade()) return;
  L.forEach((e, i) => { const b = boylar[i]; if (b > 0) { e.style.transformOrigin = '0 50%'; e.animate([{ transform: `scaleX(${((ilk ? 0 : once[i] || 0) / b).toFixed(3)})` }, { transform: 'none' }], { duration: SURE.uzun, easing: EGRI }); } });
  if (ilk) return; const y = k.querySelector('.k-pr-yuz > *'), a = k.querySelector('.k-pr-ad'); if (!uc(y)) y?.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: SURE.orta, easing: EGRI }); a.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: SURE.orta, delay: 60, easing: EGRI, fill: 'backwards' });
};

 
let kalkis = null; addEventListener('pointerdown', (e) => { const o = !e.button && burada() && !macta() && e.target.closest && e.target.closest(sayfa() === 'kadro' ? '#k-saha [data-id], #k-liste [data-id]' : '#c-ana [data-id], #c-ana [data-oyuncu], #c-ana .t-satir, #c-ana .satir, #c-ana button'), g = o && o.querySelector('.k-karo .yuz, .k-karo, .yuz'); kalkis = g ? { g, r: g.getBoundingClientRect(), z: performance.now() } : null; }, { capture: true, passive: true });
const kopya = (e) => { const k = e.cloneNode(true), A = [e, ...e.querySelectorAll('*')], K = [k, ...k.querySelectorAll('*')]; A.forEach((x, i) => { const s = getComputedStyle(x); for (const n of s) if (!n.startsWith('--')) K[i].style.setProperty(n, s.getPropertyValue(n)); K[i].removeAttribute('id'); if (x.tagName === 'CANVAS') K[i].getContext('2d').drawImage(x, 0, 0); }); return k; };
 
const yeri = (e) => { const kutu = e.closest('.k-kart-kutu'); if (!kutu) return e.getBoundingClientRect(); let x = 0, y = 0; for (let p = e; p && p !== kutu; p = p.offsetParent) { x += p.offsetLeft - p.scrollLeft; y += p.offsetTop - p.scrollTop; } const k = kutu.getBoundingClientRect(); return { left: x + k.left, top: y + k.top, width: e.offsetWidth, height: e.offsetHeight, bottom: y + k.top + e.offsetHeight }; };
const kartlar = () => document.querySelectorAll('.k-kart-kutu').forEach((q) => { const k = q.querySelector('.k-kart'); if (!k || !q.classList.contains('acik')) { q._cn = 0; return; } if (q._cn) return; q._cn = 1; if (sade()) return; C.hareket.kart(k); uc(k.querySelector('.k-kart-bas .yuz')); });
 
let panelKisi = ''; const panel = () => { const p = [...document.querySelectorAll('.oyuncu-kat, #c-ana .k-pr-bas')].find((e) => e.querySelector('.k-pr-yuz, .ok-yuz')); const y = p && p.querySelector('.k-pr-yuz, .ok-yuz'), ad = p ? ((p.querySelector('.k-pr-ad, .ok-ad, h1, h2') || p).textContent || '').slice(0, 60) : ''; if (ad === panelKisi) return; panelKisi = ad; if (y && kalkis && !sade()) uc(y); };
const uc = (y) => {
  const b = kalkis; kalkis = null; if (!b || !y || performance.now() - b.z > 1500) return false; const r = yeri(y), o = b.r; if (!r.width || !o.width || r.bottom < 0 || r.top > innerHeight) return false;
  const s = Math.min(1, o.width / r.width), dx = o.left + o.width / 2 - r.left - r.width / 2, dy = o.top - r.top + (o.height - r.height) / 2, kap = document.createElement('div'); kap.className = 'cn-uc'; kap.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; const k = kopya(y); k.style.margin = '0'; k.style.position = 'relative'; k.style.inset = 'auto'; kap.append(k); document.body.append(kap);
  y.style.visibility = 'hidden'; const bit = () => { kap.remove(); y.style.visibility = ''; }, yay = Math.min(60, Math.hypot(dx, dy) * .16);
  const a = kap.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: `translate(${dx * .42}px, ${dy * .42 - yay}px) scale(${s + (1 - s) * .55})`, offset: .42 }, { transform: 'none' }], { duration: SURE.uzun, easing: EGRI }); a.onfinish = a.oncancel = bit; setTimeout(bit, SURE.uzun * 4);
  if (b.g.isConnected) b.g.animate([{ opacity: .15, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: SURE.uzun + 80, easing: YAY }); return true;
};

 
let acan = null, birakilan = null; const geri = () => { if (!acan) return; const { ic } = acan; acan = null; ic.style.translate = ''; };
addEventListener('pointermove', () => {
  if (!document.body.classList.contains('tasiyor')) { if (acan) geri(); return; } const h = document.querySelector('#k-saha [data-id].hedef'), s = document.querySelector('.kalkti'); if (acan && acan.h === h) return; geri(); if (!h || !s || sade()) return;
  const a = h.getBoundingClientRect(), b = s.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top, u = Math.hypot(dx, dy) || 1, g = Math.min(34, u * .3), ic = h.querySelector('.k-ic'); if (!ic) return; acan = { h, ic, x: dx / u * g, y: dy / u * g }; ic.style.transition = `translate ${SURE.kisa}ms ${EGRI}`; ic.style.translate = `${acan.x.toFixed(1)}px ${acan.y.toFixed(1)}px`;
}, { passive: true });
addEventListener('pointerup', () => { if (acan) birakilan = { id: acan.h.dataset.id, x: acan.x, y: acan.y, z: performance.now() }; setTimeout(geri, 0); }, true); addEventListener('pointercancel', geri, true);
const otur = () => { const b = birakilan; if (performance.now() - b.z > 1500) { birakilan = null; return; } const e = document.querySelector(`#k-saha [data-id="${CSS.escape(b.id)}"] .k-ic`); if (!e || !e.getAnimations().length) return; birakilan = null; e.animate([{ translate: `${b.x}px ${b.y}px` }, { translate: '0 0' }], { duration: 300, easing: EGRI }); };

 
let yer = null; function cizgi() { requestAnimationFrame(() => {
  const s = document.querySelector('.ust .sekme[aria-current="page"]'); if (!s) return; const r = s.getBoundingClientRect(), y = { x: r.left + 8, w: r.width - 16, y: r.bottom - 8 }, o = yer; yer = y; if (!o || Math.abs(o.x - y.x) < 2 || sade()) return;
  const e = document.createElement('i'); e.className = 'cn-cizgi'; e.style.cssText = `left:${y.x}px;top:${y.y}px;width:${y.w}px`; document.body.appendChild(e); const a = e.animate([{ transform: `translateX(${o.x - y.x}px) scaleX(${o.w / y.w})` }, { transform: `translateX(${(o.x - y.x) * .4}px) scaleX(${1 + Math.abs(o.x - y.x) / y.w * .35})`, offset: .45 }, { transform: 'none' }], { duration: SURE.orta, easing: EGRI }); a.onfinish = a.oncancel = () => e.remove(); }); }
C.canli = { flas };
