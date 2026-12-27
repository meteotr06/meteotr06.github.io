

const C = window.C || (window.C = {}), SECIM = 'dl7-hareket', EGRI = 'cubic-bezier(.2, .7, .2, 1)', GEC = 240, KART = 240, SAY = 420;
 
const YAY = window.CSS && CSS.supports('transition-timing-function', 'linear(0, 1)') ? 'linear(0, .32 12%, .78 26%, 1.04 40%, 1.1 50%, 1.06 62%, .99 78%, .985 86%, 1)' : 'cubic-bezier(.3, 1.6, .5, 1)', SURE = { kisa: 180, orta: GEC, uzun: 340 };
const mq = matchMedia('(prefers-reduced-motion: reduce)'), oku = () => { try { return localStorage.getItem(SECIM); } catch { return null; } };
let secim = oku(); const sade = () => secim === 'sade' || (secim !== 'tam' && mq.matches), isaret = () => document.documentElement.classList.toggle('hk-sade', sade());
if (!document.querySelector('link[href*="hareket.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./hareket.css', import.meta.url).href; document.head.appendChild(l); }
isaret(); mq.addEventListener('change', isaret); addEventListener('storage', (e) => { if (e.key === SECIM) { secim = oku(); isaret(); } });
const sec = (v) => { secim = v || null; try { if (v) localStorage.setItem(SECIM, v); else localStorage.removeItem(SECIM); } catch {   } isaret(); };

 
const DOK = 'button, a[href], [role="button"], [role="switch"], [role="tab"], .dokunur, summary, select, .esles-arma'; let basili = null, nokta = null;
const birak = () => {
  if (!basili) return; const { el, L, k, op } = basili; clearTimeout(basili.z); basili = null; L.forEach((a) => a.cancel()); if (!el.isConnected) return;
  if (k < 1) el.animate([{ transform: `scale(${k})` }, { transform: 'scale(1)' }], { duration: SURE.uzun, easing: YAY, composite: 'add' }); el.animate([{ opacity: op }, {}], { duration: 140, easing: 'ease-out' });
};
const bas = (h) => {
  const el = h && h.closest && h.closest(DOK); birak(); if (!el || el.disabled || !el.animate) return; const w = el.offsetWidth || 100, k = sade() || (el.offsetHeight || 0) > innerHeight * .4 ? 1 : 1 - Math.min(.1, 11 / w), op = Number(getComputedStyle(el).opacity) * .72, L = [], ay = { duration: 70, fill: 'forwards', easing: 'ease-out' };
  if (k < 1) L.push(el.animate([{ transform: `scale(${1 - (1 - k) * .5})` }, { transform: `scale(${k})` }], { ...ay, composite: 'add' })); L.push(el.animate([{ opacity: op / .72 * .86 }, { opacity: op }], ay)); basili = { el, L, k, op, z: setTimeout(birak, 1500) };
};
addEventListener('pointerdown', (e) => { if (e.button) return; nokta = { x: e.clientX, y: e.clientY, z: performance.now() }; bas(e.target); }, { capture: true, passive: true });
for (const t of ['pointerup', 'pointercancel', 'dragend', 'blur']) addEventListener(t, birak, { capture: true, passive: true });
addEventListener('keydown', (e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { nokta = null; bas(document.activeElement); } }, true); addEventListener('keyup', birak, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) birak(); });

 
function kart(k, n = nokta) {
  if (!k || !k.animate || sade() || !n || performance.now() - n.z > 1200) return null; const kutu = k.closest('.k-kart-kutu') || k.parentElement, w = k.offsetWidth, h = k.offsetHeight; if (!w || !h) return null;
   
  let x = 0, y = 0; for (let e = k; e && e !== kutu; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } const dx = n.x - x - w / 2, dy = n.y - y - h / 2, s = Math.max(.12, Math.min(.5, 90 / Math.min(w, h)));
  const a = k.animate([{ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${s.toFixed(3)})`, opacity: 0 }, { opacity: 1, offset: .5 }, { transform: 'translate(0, 0) scale(1)', opacity: 1 }], { duration: KART, easing: EGRI });
  const g = new MutationObserver(() => { if (!kutu.classList.contains('acik')) { a.cancel(); g.disconnect(); } }); const izle = () => { if (a.playState === 'running') g.observe(kutu, { attributes: true, attributeFilter: ['class'] }); }; setTimeout(izle, 0); a.onfinish = a.oncancel = () => g.disconnect(); return a;
}
new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('k-kart-kutu')) kart(n.querySelector('.k-kart')); }).observe(document.body, { childList: true });

 
const akan = new Map(), SAYI = /[-−+]?\d+(?:\.\d{3})*(?:,\d+)?/;
const coz = (t) => { const m = SAYI.exec(t); if (!m) return null; const h = m[0], ond = (h.split(',')[1] || '').length, v = Number(h.replace(/[−-]/, '').replace('+', '').replace(/\./g, '').replace(',', '.')); return Number.isFinite(v) ? { v: /^[−-]/.test(h) ? -v : v, ond, bas: t.slice(0, m.index), son: t.slice(m.index + h.length), arti: h[0] === '+', eksi: h[0] === '-' ? '-' : '−', bin: /\.\d{3}/.test(h) } : null; };
const bitir = (el) => { const a = akan.get(el); if (!a) return; akan.delete(el); cancelAnimationFrame(a.raf); clearTimeout(a.z); if (el.textContent === a.yazdi) el.textContent = a.son; };
 
 
function say(el, once, sonra, o = {}) {
  if (!el) return; bitir(el); const yaz = (x) => (typeof x === 'number' ? x.toLocaleString('tr-TR', { maximumFractionDigits: 2 }).replace('-', '−') : String(x)), son = yaz(sonra), A = coz(yaz(once)), B = coz(son);
  if (!A || !B || A.v === B.v || A.bas !== B.bas || A.son !== B.son || sade() || document.hidden || !el.isConnected) { el.textContent = son; return; }
  const bas = performance.now(), sure = Math.max(120, Math.min(600, o.ms || SAY)), a = { son, raf: 0, z: 0, yazdi: null }; const bin = B.bin || A.bin || Math.abs(B.v) >= 1000 && /\d\.\d{3}/.test(son);
  const kare = () => {
    if (akan.get(el) !== a) return; if (a.yazdi !== null && el.textContent !== a.yazdi) { akan.delete(el); clearTimeout(a.z); return; } const u = Math.min(1, (performance.now() - bas) / sure); if (u >= 1) { bitir(el); return; }
    const v = A.v + (B.v - A.v) * (1 - Math.pow(1 - u, 3)), n = Math.abs(v).toLocaleString('tr-TR', { minimumFractionDigits: B.ond, maximumFractionDigits: B.ond, useGrouping: bin }), sifir = !/[1-9]/.test(n); a.yazdi = B.bas + (sifir ? '' : v < 0 ? B.eksi : B.arti ? '+' : '') + n + B.son; if (el.textContent !== a.yazdi) el.textContent = a.yazdi; a.yazdi = el.textContent; a.raf = requestAnimationFrame(kare);
  };
  akan.set(el, a); a.z = setTimeout(() => bitir(el), sure + 80); kare();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) [...akan.keys()].forEach(bitir); });

 
function liste(kap, q) {
  if (!kap || sade() || document.hidden) return []; const L = [...(q ? kap.querySelectorAll(q) : kap.children)].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.height < 260 && r.top < innerHeight && r.bottom > 0; }).slice(0, 14);
  return L.map((e, i) => e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 170, delay: Math.min(120, i * 11), easing: EGRI, fill: 'backwards' }));
}

 
const ODA = ['merkez', 'kadro', 'transfer', 'lig'], SATIR = '.t-satir, .tr-s, .k-satir, .satir', girildi = new Set(); let gec = [];
function gecis(is) {
  gec.forEach((a) => a.cancel()); gec = []; const once = document.body.dataset.sayfa, sonuc = is && is(), s = document.body.dataset.sayfa, ana = document.getElementById('c-ana');
  if (!ana || !ana.animate || document.hidden || sade()) return sonuc; const a0 = ODA.indexOf(once), a1 = ODA.indexOf(s), x = a0 >= 0 && a1 >= 0 && a0 !== a1 ? Math.sign(a1 - a0) * 34 : 0;
   
  const a = ana.animate(s === 'mac' ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translate(${x}px, ${x ? 0 : 8}px)` }, { opacity: 1, transform: 'translate(0, 0)' }], { duration: GEC, easing: EGRI }); gec.push(a); a.onfinish = () => { gec = gec.filter((q) => q !== a); };
  if (s !== 'mac' && !girildi.has(s)) { girildi.add(s); requestAnimationFrame(() => { if (gec.includes(a)) gec.push(...liste(ana, SATIR)); }); } return sonuc;
}
C.hareket = { EGRI, YAY, SURE, gecis, say, liste, kart, sade, sec, surer: () => gec.filter((a) => a.playState === 'running').length + akan.size };
