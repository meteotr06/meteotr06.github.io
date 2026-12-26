 
import * as M from './motor.js?v=143066390915068';
import { DEKUPE, basHarf, esc, fotoUrl, S, anlik, bizXI, aiXI, HAT, kisaAd, tr1 } from './motor.js?v=143066390915068';
import { YAYIN } from './yayin.js?v=143066390915068';

 
export const ligAdi = M.KOPRU ? 'Dünya Ligi' : 'Süper Lig';
export const formYaz = v => (M.KOPRU ? String(Math.round(v)) : tr1(v));
 
export const hastaMi = d => !d.ceza && !!(d.hasta && d.hasta.kalan > 0);
export const yokTur = d => (d.ceza ? 'Cezalı' : hastaMi(d) ? 'Hasta' : 'Sakat');
export const yokYaz = (d, kisa) => (d.ceza ? `Cezalı ${d.ceza} maç` : kisa ? `${d.sakat} hf` : `${yokTur(d)} ${d.sakat} hf`);
export const yokUzun = d => (d.ceza ? `Cezalı, ${d.ceza} maç yok` : hastaMi(d) ? `Hasta (${d.hasta.ad}), ${d.sakat} hafta yok` : `Sakat, ${d.sakat} hafta yok`);

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
 
export const ui = { oda: 'merkez', kadroKip: 'saha', sirala: ['anlik', -1], secili: null, ligKip: 'puan', ligH: null, macKip: 'akis', akisTumu: false };
export const EY = {};   
export const E = {};    

const azMq = matchMedia('(prefers-reduced-motion: reduce)');
const azSec = () => { try { return localStorage.getItem('dl7-hareket'); } catch { return null; } };
 
export const az = () => azSec() === 'sade' || (azSec() !== 'tam' && azMq.matches);
export const hareketUygula = () => document.documentElement.classList.toggle('az-hareket', az());
hareketUygula(); azMq.addEventListener?.('change', hareketUygula);
 
export const YAZI = { normal: ['Normal', 1], buyuk: ['Büyük', 1.15], cokbuyuk: ['Çok büyük', 1.3] };
export const yaziSec = () => { try { const k = localStorage.getItem('dl7-yazi'); return YAZI[k] ? k : 'normal'; } catch { return 'normal'; } };
export const yaziUygula = () => { const z = YAZI[yaziSec()][1]; if (z === 1) document.documentElement.style.removeProperty('--yo'); else document.documentElement.style.setProperty('--yo', String(z)); };
yaziUygula();
export const YAY = 'cubic-bezier(.16,1,.3,1)', ITIS = 'cubic-bezier(.34,1.4,.5,1)';
export function canlandir(el, kf, o = {}) { if (!el || az()) return null; return el.animate(kf, { duration: 280, easing: YAY, fill: 'backwards', ...o }); }
export const titre = x => { if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(x); } catch (e) {   } };
 
let dokunAn = 0; document.addEventListener('pointerdown', () => { dokunAn = performance.now(); }, true);
export function say(el, a, b, ms = 600, yaz = Math.round) {
  if (!el) return; if (az() || a === b) { el.textContent = yaz(b); return; }
  const t0 = performance.now(); el.textContent = yaz(a);
  const f = t => { const k = dokunAn > t0 ? 1 : Math.min(1, (t - t0) / ms); el.textContent = yaz(a + (b - a) * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

 
const siluet = (cls, bh) => `<span class="${cls} basharf siluet"><svg viewBox="0 0 100 130" aria-hidden="true"><path d="M50 14c13 0 22 10 22 25 0 11-5 20-11 25v6c3 3 9 5 17 8 13 5 20 12 22 26v26H0v-26c2-14 9-21 22-26 8-3 14-5 17-8v-6c-6-5-11-14-11-25 0-15 9-25 22-25z"/></svg><b>${bh}</b></span>`;
 
document.addEventListener('error', e => { const i = e.target; if (i?.tagName !== 'IMG' || i.dataset.bas === undefined || i.dataset.dus) return; i.dataset.dus = 1; const c = [...i.classList].filter(x => x !== 'uzak').join(' '); i.insertAdjacentHTML('afterend', siluet(c, esc(i.dataset.bas))); i.remove(); }, true);


const FK = YAYIN ? {} : await fetch('foto-kes.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
const KES_BOZUK = new Set(FK.bozuk || []), KES_ORTA = FK.orta || {};
const kesPay = id => { const d = KES_ORTA[id]; return d ? ` style="${d < 0 ? `--kes-sol:${d}%` : `--kes-sag:${-d}%`}"` : ''; };
export function foto(p, cls = '') {
  const bh = esc(basHarf(p.ad));
  if (YAYIN) return siluet(cls, bh);  
  if (DEKUPE.has(p.id) && !KES_BOZUK.has(p.id)) return `<img class="${cls} kes" src="${esc(fotoUrl(p))}"${kesPay(p.id)} alt="" decoding="async" draggable="false" data-bas="${bh}">`;
  if (M.KOPRU && p.foto && !p.foto.startsWith('default')) return `<img class="${cls} uzak" src="${esc(M.VERI.fotoKok + p.foto)}" alt="" loading="lazy" decoding="async" draggable="false" data-bas="${bh}">`;
  return siluet(cls, bh);  
}
document.addEventListener('error', e => { const t = e.target; if (t?.dataset?.forma) { const f = t.dataset.forma; delete t.dataset.forma; t.className = 'oy-f fr'; t.src = E.formaYedek(f); return; } if (t && t.tagName === 'IMG' && t.dataset.bas !== undefined) { const s = document.createElement('span'); s.className = t.className + ' basharf'; s.textContent = t.dataset.bas; t.replaceWith(s); } }, true);

const SONUC = { G: 'Galibiyet', B: 'Beraberlik', M: 'Mağlubiyet' };
 
export const kademe = v => 1 + [5.5, 6, 6.5, 7, 7.5, 8].filter(x => v >= x).length;
export const puanR = (v, n = 1) => (v == null ? '<em class="pu p0">–</em>' : `<em class="pu p${kademe(v)}">${v.toFixed(n).replace('.', ',')}</em>`);
export const formHtml = (f = []) => `<span class="form" role="img" aria-label="Son maçlar: ${f.length ? f.map(x => SONUC[x]).join(', ') : 'henüz yok'}">${[0, 1, 2, 3, 4].map(i => { const x = f[f.length - 5 + i]; return `<i class="${x || ''}">${x || ''}</i>`; }).join('')}</span>`;
export const tamAnlik = p => (M.KOPRU || p.ki === S.biz ? anlik(p) : p.reyting);
export const tamAnlikHam = p => (M.KOPRU || p.ki === S.biz ? (M.anlikHam || M.anlik)(p) : p.reyting);  
export const etkin = s => Math.round(tamAnlikHam(s.p) * s.k); 

export const yildiz = ki => (ki === S.biz ? bizXI() : aiXI(ki)).filter(s => s.p && HAT[s.p.mevki] !== 'KL').map(s => s.p).sort((a, b) => tamAnlik(b) - tamAnlik(a))[0];
export const yon = (a, b) => (a > b ? 'iyi' : a < b ? 'kotu' : '');
 
const EK = /^(van|von|de|der|den|del|della|di|da|do|dos|das|du|el|al|la|le|ten|ter|st\.?|mc|ben|bin|abu)$/i;
export const soyad = ad => { const p = String(ad).trim().split(/\s+/); let i = p.length - 1; while (i > 1 && EK.test(p[i - 1])) i--; return p.slice(Math.max(p.length > 1 ? 1 : 0, i)).join(' '); };
export const dil = p => (/^T(ü|u)rk/.test(p?.ulke || '') || /[ığşİĞŞ]/.test(p?.ad || '') ? 'tr' : 'en');
 
export const adBoy = ad => { const n = String(ad).length, s = Math.max(...String(ad).split(/[\s-]+/).map(x => x.length)); return n > 30 || s > 13 ? 'uz2' : n > 18 || s > 10 ? 'uz' : ''; };
export const onad = ad => { const p = String(ad).trim().split(/\s+/); return p.length > 1 ? p[0] : ''; };

let bz = null;
export function bildir(baslik, metin = '', kalici = false) {
  const b = $('#bildirim'); b.innerHTML = `<b>${esc(baslik)}</b>${metin ? `<span>${esc(metin)}</span>` : ''}`; b.classList.add('acik'); clearTimeout(bz);
  if (!kalici) bz = setTimeout(() => b.classList.remove('acik'), 3400);
}

 
let odakGeri = null;
export function sayfaAc(html, cls = '') {
  const s = $('#sayfa'), acikti = s.classList.contains('acik');
  if (!acikti) odakGeri = document.activeElement;
  s.className = cls + (acikti ? ' acik' : ''); s.innerHTML = html; s.scrollTop = 0; void s.offsetWidth;
  s.classList.add('acik'); $('#perde').classList.add('acik'); document.documentElement.classList.add('sayfa-acik');
  if (!acikti) { E.geriKur('sayfa'); s.focus({ preventScroll: true }); }
}
export function sayfaKapat(geridenMi) {
  const s = $('#sayfa'); if (!s.classList.contains('acik')) return;
  if (geridenMi !== true) E.geriSil('sayfa');
  E.sayfaKapandi?.(); s.style.transform = ''; s.classList.remove('acik'); $('#perde').classList.remove('acik'); document.documentElement.classList.remove('sayfa-acik');
  if (odakGeri && odakGeri.isConnected) odakGeri.focus({ preventScroll: true }); odakGeri = null;
}

 
 
export const yak = (v, tah, ne = 'değer') => (tah ? `<span class="s1-yak" title="Tahmini ${ne}"><i aria-hidden="true">≈</i><span class="s1-gizli">yaklaşık </span>${v}</span>` : String(v));
export const gucYaz = (p, v = p.reyting) => yak(v, !!p.reytingTahmini, 'güç');
export const yasYaz = p => yak(p.yas, !!p.yasTahmini, 'yaş');
 
const CC = { 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 3.0 de': 'https://creativecommons.org/licenses/by-sa/3.0/de/deed.en', 'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'Kamu malı': 'https://commons.wikimedia.org/wiki/Commons:Public_domain', 'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/' };
const F = (baslik, yazar, lisans, sayfa) => ({ baslik, yazar, lisans, lisansUrl: CC[lisans], kaynak: 'https://commons.wikimedia.org/wiki/File:' + sayfa });
const NOU = { ...F('CampNouPano2010', 'Niels Elgaard Larsen', 'CC BY-SA 3.0', 'CampNouPano2010.jpg'), degisiklik: 'kırpıldı, aydınlatıldı, pano yazıları ve skorbord kapatıldı' };
export const FOTO = {
  'stad-gece-1': NOU, 'stad-gece-1-orta': NOU,
  'stad-gece-2': { ...F('The Peninsula Stadium at night - Salford City - Aug 24', 'Emessem T', 'CC BY-SA 4.0', 'The_Peninsula_Stadium_at_night_-_Salford_City_-_Aug_24.jpg'), degisiklik: 'küçültüldü, çatıdaki yazı kapatıldı' },
  'stad-ic-2-orta': NOU,
  'tribun-1': { ...F('Allianz-Arena-Rang.3', 'User:Mattes', 'Kamu malı', 'Allianz-Arena-Rang.3.JPG'), degisiklik: 'küçültüldü' },
  'tunel-2': { ...F('Euro 2008 players tunnel salzburg 1', 'Arne Müseler', 'CC BY-SA 3.0 de', 'Euro_2008_players_tunnel_salzburg_1.jpg'), degisiklik: 'küçültüldü, pano yazıları kapatıldı' },
  'tunel-4': { ...F('The Tunnel of Hope', 'Udit Kapoor', 'CC BY-SA 4.0', 'The_Tunnel_of_Hope.jpg'), degisiklik: 'kırpıldı, küçültüldü, marka yazıları kapatıldı' }
};


const TUN = F('The Tunnel of Hope', 'Udit Kapoor', 'CC BY-SA 4.0', 'The_Tunnel_of_Hope.jpg'), TUN_DEG = 'açıklıktaki marka yazıları bulanıklaştırılıp ışığa çevrildi, kırpıldı, küçültüldü; zemindeki trafik konisi rötuşla kaldırıldı (karşı duvarın aynalanmış dokusuyla)';
FOTO['sahne-saha'] = { ...F('Signal Iduna Park, Dortmund, Germany (Unsplash)', 'Marvin Ronsdorf', 'CC0', 'Signal_Iduna_Park,_Dortmund,_Germany_(Unsplash).jpg'), yol: 'gercek-s1/gece-stadi-dortmund.webp', sahne: 'Maç girişi, gol, imza ve kupa sahnelerinde saha', degisiklik: 'kırpıldı; koltuktaki kulüp adı ve pano yazıları rötuşla silindi' };
FOTO['sahne-yayin'] = { ...F('Estádio Nilton Santos 2017', 'Phill ad', 'CC BY-SA 4.0', 'Est%C3%A1dio_Nilton_Santos_2017.jpg'), yol: 'gercek-s1/yayin-nilton.webp', sahne: 'Maç yayını (canlı maç, yayın görünümü)', degisiklik: 'kırpıldı ve küçültüldü; koltuk armaları, marka panoları (sönükleştirildi), maç öncesi bando, sahadaki pankart ve boyalı saha armaları rötuşla kaldırıldı; sol kale çerçevesi yeniden çizildi; tribün maskesi (gercek-s1/tribun-nilton.webp) aynı kareden üretildi; tribüne ve panoya oyunda kulüp rengi basılır' };
for (const [b, ekran] of [['desktop', 'geniş ekran'], ['mobile', 'dik ekran']]) FOTO[`sahne-tunel-${b}`] = { ...TUN, yol: `gercek-s1/mekan/stadium-${b}.webp`, sahne: `Maç girişi tüneli · ${ekran} · her havada`, degisiklik: TUN_DEG };
const fotoYolu = ad => FOTO[ad].yol || `foto-s1/${ad}.webp`;
 
export const fotoAtif = ad => { const f = FOTO[ad]; return f ? `Fotoğraf: ${f.yazar} · ${f.lisans}` : ''; };
 
let YOLA = null; const yolu = u => decodeURI(new URL(String(u), document.baseURI).pathname);
export const kunyeAd = src => { if (!src) return ''; try { YOLA ||= new Map(Object.keys(FOTO).map(ad => [yolu(fotoYolu(ad)), ad])); return YOLA.get(yolu(src)) || ''; } catch { return ''; } };
 
const KULLANILAN = new Map();
export const fotoKullan = (ad, yer = '') => { if (!FOTO[ad]) return; const s = KULLANILAN.get(ad) || new Set(); if (yer) s.add(yer); KULLANILAN.set(ad, s); };
export function fotoListesi() {
  const L = new Map([...KULLANILAN].map(([k, v]) => [k, new Set(v)])), sira = Object.keys(FOTO);
  for (const sh of document.styleSheets) { let t = ''; try { t = [...sh.cssRules].map(r => r.cssText).join(' '); } catch { continue; } for (const m of t.matchAll(/foto-s1\/([a-z0-9-]+)\.webp/g)) if (FOTO[m[1]] && !L.has(m[1])) L.set(m[1], new Set()); }
  for (const ad of sira) if (FOTO[ad].sahne && !L.has(ad)) L.set(ad, new Set());    
  return [...L].map(([ad, yer]) => ({ ad, yer: [...yer], ...FOTO[ad], yol: fotoYolu(ad) })).sort((a, b) => (!!a.sahne - !!b.sahne) || (a.sahne ? sira.indexOf(a.ad) - sira.indexOf(b.ad) : 0));
}


export function sahneKunye(el, kay, yer = '') {
  if (!el) return; const ad = kunyeAd(kay && (kay.currentSrc || kay.src)), t = ad ? fotoAtif(ad) : ''; let p = el.querySelector(':scope > .sn-kunye');
  if (ad) fotoKullan(ad, yer);
  if (!t) { if (p) p.hidden = true; return; }
  if (!p) { p = document.createElement('p'); p.className = 'sn-kunye'; el.append(p); }
  if (p.textContent !== t) p.textContent = t; p.hidden = false;
}


export function sahneIzle(s, el, yer = '') {
  const K = {}, dk = s.doku, ci = s.ciz; let son;
  s.doku = (ad, kay, on) => { K[ad] = kay; if (ad === son) son = undefined; return dk(ad, kay, on); };
  s.ciz = (o, L) => { if (o && o.resim !== son) { son = o.resim; sahneKunye(el, K[son], typeof yer === 'string' ? yer : yer[son] || ''); } return ci(o, L); };
  return K;
}
