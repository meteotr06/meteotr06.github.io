

import * as M from '../motor.js?v=143066390915068';
import { formaKucuk, formaTuval, haritaVar, kendiKit, kulupFormaTuval, kulupKit, logoYol, numara } from '../gorsel.js?v=143066390915068';
import { kulupListesi, tabloAc } from './dunya-c.js?v=143066390915068';
import { aramaAnahtari } from '../../js/arama.js?v=143066390915068';

const C = window.C, BEN = 'ben', biz = () => M.K[M.S.biz], giyilen = () => biz().giy || null;
export { haritaVar };
let UL = null, L = [], i = 0, dep = 0, arka = false, q = '', ulke = null, is = 0, kapali = true;
const AZ = matchMedia('(prefers-reduced-motion: reduce)');

 
function giy(id) { M.S.takim.giy = id || null; biz().giy = id || null; M.kaydet(); }

function suz() {
  const S = aramaAnahtari(q).split(/\s+/).filter(Boolean);
  if (S.length) { const uy = (k) => { const a = aramaAnahtari(`${k.ad} ${k.ulke}`); return S.every((x) => a.includes(x)); }; L = UL.flatMap((u) => u.L).filter(uy).sort((a, b) => b.guc - a.guc).slice(0, 120); return; }
  const u = UL.find((x) => x.ad === ulke) || UL[0]; L = [{ id: BEN }, ...u.L];
}
const adi = (k) => (k.id === BEN ? biz().ad : k.ad), alti = (k) => (k.id === BEN ? (giyilen() ? 'Kendi forman' : 'Takımın bunu giyiyor') : k.id === giyilen() ? 'Takımın bunu giyiyor' : [k.ulke, k.lig].filter(Boolean).join(' · '));
 
const yildiz = () => { const p = biz().kadro.filter((x) => x.mevki !== 'KL').sort((a, b) => b.reyting - a.reyting)[0]; return p ? { ad: C.soyad(p.ad), dil: /^T(ü|u)rk/.test(p.ulke || '') || /[ığşİĞŞ]/.test(p.ad) ? 'tr' : 'en',   no: numara(p) || 10 } : { no: 10 }; };
 
async function boya(cv, k, w) {
  if (!cv) return; const g = cv.getContext('2d'); if (!k) { g.clearRect(0, 0, cv.width, cv.height); return; }
  const y = arka ? yildiz() : {}; cv._is = (cv._is || 0) + 1;
   
  if (k.id === BEN || k.id === giyilen()) { formaTuval(cv, M.S.biz, { w, kt: k.id === BEN ? kendiKit(dep) : kulupKit(k.id, dep) || kulupKit(k.id), arka, ...y }); return; }
  await kulupFormaTuval(cv, k.id, { w, dep, arka, ...y });
}

export async function formaGoster(alt) {
  const v = C.motorVeri(); C.vurguKur(v.biz.renkler[0]); C.ustKur('forma', v); await tabloAc();
  UL = kulupListesi().map((u) => ({ ...u, L: u.L.filter((k) => haritaVar(k.id)) })).filter((u) => u.L.length); kapali = false; dep = 0; arka = false; q = '';
  UL.sort((a, b) => (b.ad === 'Türkiye') - (a.ad === 'Türkiye'));
  const ilk = alt || giyilen(), yer = ilk || biz().kulup, uu = yer && UL.find((u) => u.L.some((k) => k.id === yer)); ulke = (uu || UL[0]).ad; suz(); i = Math.max(0, L.findIndex((k) => k.id === ilk));
  const $ = (s) => document.querySelector(s), sahne = $('#fo-sahne'), ray = $('#fo-ray'), liste = $('#fo-liste');
  const BOY = () => Math.min(540, Math.round((ray.children[1].clientWidth || 300) * Math.min(2, devicePixelRatio || 1)));

  function yazi() {
    const k = L[i], ben = k.id === BEN, u = ben ? C.arma(M.S.biz) : logoYol(k.id), takili = ben ? !giyilen() : giyilen() === k.id, dv = ben || kulupKit(k.id, 1);
    $('#fo-ad').innerHTML = `${u ? `<img src="${C.kacis(u)}" alt="">` : ''}<span><b>${C.kacis(adi(k))}</b><small class="e13 ince">${C.kacis(alti(k))}</small></span>${takili && !ben ? '<button type="button" id="fo-don">Kendi formana dön</button>' : ''}`;
    document.querySelectorAll('[data-yuz]').forEach((b) => { b.setAttribute('aria-pressed', String(+b.dataset.yuz === dep)); b.disabled = b.dataset.yuz === '1' && !dv; }); $('#fo-cevir span').textContent = arka ? 'Önü' : 'Sırtı';
    const [ad, alt_] = ben ? (giyilen() ? ['Kendi formana dön', 'İç saha ve deplasman'] : ['Formanı kendin tasarla', 'Desen, yaka, kumaş ve renk']) : takili ? ['Kadroda gör', 'İlk 11 bu formayla sahada'] : ['Takımıma giydir', dv ? 'İç saha ve deplasman, kendi armanla' : 'İç saha forması, kendi armanla'];
    const b = $('#fo-giy'); b.querySelector('.ana-ad').textContent = ad; b.querySelector('.ana-alt').textContent = alt_;
    const r = ben ? biz().renk[0] : kulupKit(k.id).a; sahne.style.setProperty('--isik', r); sahne.classList.toggle('takili', takili);
    liste.querySelectorAll('[data-i]').forEach((e) => { const s = +e.dataset.i === i; if (s !== (e.getAttribute('aria-current') === 'true')) e.setAttribute('aria-current', String(s)); });
  }
   
  let bekle = 0;
  function kareler(yalnizOrta) {
    const w = BOY(), no = ++is; boya(ray.children[1], L[i], w); if (yalnizOrta) return;
    clearTimeout(bekle); bekle = setTimeout(() => { if (no !== is || kapali) return; boya(ray.children[2], L[i + 1], w); requestAnimationFrame(() => no === is && boya(ray.children[0], L[i - 1], w)); }, 30);
  }
  const kay = (x, ms = 0) => { ray.style.transition = ms && !AZ.matches ? `transform ${ms}ms cubic-bezier(.2,.8,.2,1)` : 'none'; ray.style.transform = `translate3d(${x}px,0,0)`; };
  let mesgul = false;
  const adimPx = () => ray.children[2].offsetLeft - ray.children[1].offsetLeft;
  function git(yon) {
    if (mesgul || !L[i + yon]) { kay(0, 220); return; } mesgul = true; i += yon; yazi(); goster(); kay(-yon * adimPx(), 260);
    setTimeout(() => { if (kapali) return; if (yon > 0) ray.append(ray.children[0]); else ray.prepend(ray.children[2]); kay(0); mesgul = false; const w = BOY(), no = ++is; boya(ray.children[yon > 0 ? 2 : 0], L[i + yon], w); if (no === is) yanlar(); }, AZ.matches ? 0 : 270);
  }
  const yanlar = () => [...ray.children].forEach((c, n) => { c.className = n === 1 ? 'fo-orta' : 'fo-yan'; });
  function sec(n) { if (n === i || !L[n] || mesgul) return; if (Math.abs(n - i) === 1) { git(n - i); return; } i = n; yazi(); goster(); don(() => kareler()); }
   
  function don(degis) { const c = ray.children[1]; if (AZ.matches || !c.animate) { degis(); return; } c.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.04)' }], { duration: 120, easing: 'ease-in' }).onfinish = () => { if (kapali) return; degis(); c.animate([{ transform: 'scaleX(.04)' }, { transform: 'scaleX(1)' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' }); }; }
  const yuzSec = (d, a) => { if (d === dep && a === arka) return; dep = d; arka = a; yazi(); don(() => kareler()); };

   
  let goz = null; const kuyruk = []; let calis = false;
  const isle = () => { const e = kuyruk.shift(); if (!e || kapali) { calis = false; return; } if (e.isConnected) { const k = L[+e.dataset.i], w = Math.round(64 * Math.min(2, devicePixelRatio || 1)), kt = k.id === BEN ? kendiKit(0) : kulupKit(k.id), s = kt && formaKucuk(kt, w * 2), c = e.querySelector('canvas'); if (s) { c.width = w; c.height = Math.round(s.height / 2); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, c.width, c.height); c.classList.add('var'); } } requestAnimationFrame(isle); };
  function listeCiz() {
    goz?.disconnect(); kuyruk.length = 0; liste.scrollTo(0, 0);
    liste.innerHTML = L.length ? L.map((k, n) => `<button class="fo-kucuk" type="button" data-i="${n}"><canvas width="64" height="74" aria-hidden="true"></canvas><span>${C.kacis(k.id === BEN ? 'Senin forman' : k.ad)}</span></button>`).join('') : '<p class="tr-bos">Bu adda bir kulüp bulunamadı.</p>';
    goz = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { goz.unobserve(e.target); kuyruk.push(e.target); if (!calis) { calis = true; requestAnimationFrame(isle); } } }), { root: liste, rootMargin: '160px' });
    liste.querySelectorAll('[data-i]').forEach((e) => goz.observe(e));
  }
  const goster = () => { const e = liste.querySelector(`[data-i="${i}"]`); if (!e) return; const yatay = liste.scrollWidth > liste.clientWidth + 4, b = AZ.matches ? 'auto' : 'smooth'; liste.scrollTo(yatay ? { left: e.offsetLeft - (liste.clientWidth - e.offsetWidth) / 2, behavior: b } : { top: e.offsetTop - (liste.clientHeight - e.offsetHeight) / 2, behavior: b }); };
  const ulkeCiz = () => { $('#fo-ulke').innerHTML = UL.map((u) => `<button type="button" data-ulke="${C.kacis(u.ad)}" aria-pressed="${!q && u.ad === ulke}">${C.kacis(u.ad)}</button>`).join(''); const e = $('#fo-ulke [aria-pressed="true"]'); if (e) e.parentElement.scrollLeft = e.offsetLeft - 16; };
  const yenile = () => { suz(); i = L.length > 1 && L[0].id === BEN ? 1 : 0; listeCiz(); if (L.length) { yazi(); kareler(); } };

   
  let p = null;
  sahne.onpointerdown = (e) => { if (e.target.closest('button') || mesgul) return; p = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, id: e.pointerId }; };
  sahne.onpointermove = (e) => { if (!p || e.pointerId !== p.id) return; p.dx = e.clientX - p.x; if (!p.tut && Math.abs(p.dx) > 8) { p.tut = true; sahne.setPointerCapture(p.id); } if (p.tut) kay(L[i + (p.dx < 0 ? 1 : -1)] ? p.dx : p.dx * .25); };
  const birak = (e) => { if (!p) return; const { dx, t, tut, y } = p; p = null; if (tut) { const hiz = Math.abs(dx) / (performance.now() - t); if (e.type === 'pointerup' && (Math.abs(dx) > adimPx() * .28 || (hiz > .45 && Math.abs(dx) > 24))) git(dx < 0 ? 1 : -1); else kay(0, 220); } else if (e.type === 'pointerup' && Math.abs(e.clientY - y) < 10) yuzSec(dep, !arka); };
  sahne.onpointerup = birak; sahne.onpointercancel = birak;
  const tus = (e) => { if (e.target.matches('input') || document.querySelector('.k-kart-kutu')) return; if (e.key === 'ArrowRight') git(1); else if (e.key === 'ArrowLeft') git(-1); };
  document.addEventListener('keydown', tus); let ara = 0;
  $('#fo-q').oninput = (e) => { clearTimeout(ara); ara = setTimeout(() => { q = e.target.value.trim(); yenile(); ulkeCiz(); }, 180); };
  $('#c-ana').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) sec(+b.dataset.i); else if (b.dataset.yuz) yuzSec(+b.dataset.yuz, arka); else if (b.id === 'fo-cevir') yuzSec(dep, !arka); else if (b.id === 'fo-don') giydir(null); else if (b.id === 'fo-geri') C.git('merkez.html'); else if (b.dataset.git) git(+b.dataset.git);
    else if (b.dataset.ulke) { ulke = b.dataset.ulke; q = ''; $('#fo-q').value = ''; ulkeCiz(); yenile(); }
  };
  const alan = document.createElement('div'); alan.className = 'ana-alan'; alan.innerHTML = `<button class="ana" type="button" id="fo-giy"><span class="ana-yazi"><span class="ana-ad"></span><span class="ana-alt"></span></span><span class="ana-ok">${C.simge.ileri}</span></button>`; document.body.appendChild(alan);
   
  const giydir = (id) => { giy(id); yazi(); don(() => kareler()); sahne.classList.remove('giydi'); void sahne.offsetWidth; sahne.classList.add('giydi'); };
  $('#fo-giy').onclick = () => {
    const k = L[i]; if (!k) return; const ben = k.id === BEN;
    if (ben && !giyilen()) { M.kaydet(); location.href = 'index.html?takim'; return; }
    if (!ben && giyilen() === k.id) { C.git('kadro.html'); return; } giydir(ben ? null : k.id);
  };
  C.temizle(() => { kapali = true; goz?.disconnect(); clearTimeout(bekle); clearTimeout(ara); document.removeEventListener('keydown', tus); const a = $('#c-ana'); if (a) a.onclick = null; });
  ulkeCiz(); listeCiz(); yanlar(); yazi(); kareler(); requestAnimationFrame(goster);
}
export const ISKELET = { sinif: 'forma', ust: 'ust', html: `<section class="fo-sahne" id="fo-sahne" aria-label="Forma"><div class="fo-isik" aria-hidden="true"></div><div class="fo-ray" id="fo-ray"><canvas></canvas><canvas></canvas><canvas></canvas></div>
    <button class="fo-geri" type="button" id="fo-geri">${C.simge.geri}<span>Forma Odası</span></button><button class="fo-cevir" type="button" id="fo-cevir">${C.simge.degis}<span>Sırtı</span></button>
    <button class="fo-ok" type="button" data-git="-1" aria-label="Önceki kulüp">${C.simge.geri}</button><button class="fo-ok fo-sag" type="button" data-git="1" aria-label="Sonraki kulüp">${C.simge.ileri}</button></section>
  <section class="fo-bilgi"><div class="fo-ad" id="fo-ad" aria-live="polite"></div><div class="fo-yuz" role="group" aria-label="Görünüş"><button type="button" data-yuz="0">İç saha</button><button type="button" data-yuz="1">Deplasman</button></div></section>
  <section class="fo-secim" aria-label="Kulüpler"><div class="tr-ara"><input id="fo-q" type="search" placeholder="Kulüp ya da ülke ara" autocomplete="off" aria-label="Kulüp ya da ülke ara"></div><div class="fo-ulke" id="fo-ulke" role="group" aria-label="Ülkeler"></div><div class="fo-liste" id="fo-liste"></div></section><div class="alt-bosluk"></div>` };
