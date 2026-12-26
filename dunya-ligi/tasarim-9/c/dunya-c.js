

import * as M from '../motor.js?v=143066390915068';
import { kulupFormaUrl, logoYol } from '../gorsel.js?v=143066390915068';
import { aramaAnahtari } from '../../js/arama.js?v=143066390915068';

const C = window.C, P = M.pazar, tr = (n) => n.toLocaleString('tr-TR'), tr1 = (v) => v.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let TAB = null, soz = null, D = null;
export const tabloAc = () => soz || (soz = fetch('c/dunya-kulup.json').then((r) => { if (!r.ok) throw new Error('kulüp tablosu ' + r.status); return r.json(); }).then((t) => (TAB = t)).catch((e) => { soz = null; throw e; }));
export const hazir = () => !!TAB;
export const bayat = () => { D = null; };
const enIyi11 = (L) => { const R = L.map((p) => p.reyting).sort((a, b) => b - a).slice(0, 11); return R.reduce((a, b) => a + b, 0) / R.length; };

 
function dizin() {
  if (D) return D; const KU = new Map(), UL = new Map(), bos = [], goren = new Set();
  const koy = (p) => { if (goren.has(p.id)) return; goren.add(p.id); const id = TAB.es[`${p.lig}|${p.kulup}`]; if (!id) { if (!p.kulup || p.kulup === 'Serbest') bos.push(p); return; } let k = KU.get(id); if (!k) { const [ad, ulke, lig, r1, r2] = TAB.k[id]; KU.set(id, k = { id, ad, ulke, lig, r1, r2, L: [] }); } k.L.push(p); };
  for (const p of M.OYUNCU.values()) koy(p); for (const x of P.dunyaOyuncular()) koy(x);
  for (const k of KU.values()) { k.guc = enIyi11(k.L); k.tam = k.L.length >= 11; let u = UL.get(k.ulke); if (!u) UL.set(k.ulke, u = { ad: k.ulke, L: [], n: 0 }); u.L.push(k); u.n += k.L.length; }
  for (const u of UL.values()) { u.L.sort((a, b) => b.tam - a.tam || b.guc - a.guc || a.ad.localeCompare(b.ad, 'tr')); const T = u.L.filter((k) => k.tam).slice(0, 5); u.guc = T.length ? T.reduce((a, k) => a + k.guc, 0) / 5 : 0; }
  return (D = { KU, bos, UL: [...UL.values()].sort((a, b) => b.guc - a.guc || b.n - a.n || a.ad.localeCompare(b.ad, 'tr')) });
}
export const kulupListesi = () => dizin().UL;  
const kisaAd = (ad) => { const S = ad.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter((s) => s.length > 1 && !/^(FC|FK|SC|SK|AC|AS|CF|CD|AFC|SV|NK|IF|BK|KF)$/i.test(s)); return ((S.length > 1 ? S.slice(0, 3).map((s) => s[0]).join('') : (S[0] || ad).slice(0, 3))).toLocaleUpperCase('tr-TR'); };
const acikMi = (h) => { const n = parseInt(String(h || '#444444').slice(1), 16); return (.2126 * (n >> 16) + .7152 * ((n >> 8) & 255) + .0722 * (n & 255)) > 140; };
export const logo = (k, s = '') => { const u = logoYol(k.id); return u ? `<img class="dk-logo ${s}" src="${C.kacis(u)}" alt="" loading="lazy" decoding="async">` : `<span class="dk-logo dk-yok ${s}" style="--a:${k.r1 || '#3A4652'};--b:${k.r2 || k.r1 || '#3A4652'};color:${acikMi(k.r1 || '#3A4652') ? '#0B1117' : '#FFFFFF'}" aria-hidden="true">${C.kacis(kisaAd(k.ad))}</span>`; };
const kulupKart = (k, ulkeli) => `<button class="dk-kart dokunur" type="button" data-dkulup="${C.kacis(k.id)}">${logo(k)}<span class="satir-orta"><span class="satir-ad">${C.kacis(k.ad)}</span><span class="satir-alt e13">${ulkeli ? `${C.kacis(k.ulke)} · ` : ''}${tr(k.L.length)} oyuncu</span></span>${k.tam ? `<b class="dk-guc">${Math.round(k.guc)}</b>` : ''}</button>`;
const yol = (L) => `<nav class="dk-yol" aria-label="Neredesin">${L.map(([ad, u], i) => (i < L.length - 1 ? `<button type="button" data-dulke="${C.kacis(u)}">${C.kacis(ad)}</button><i aria-hidden="true">›</i>` : `<span aria-current="page">${C.kacis(ad)}</span>`)).join('')}</nav>`;

export function ulkeler(adet) {
  const d = dizin(), kn = d.UL.reduce((a, u) => a + u.L.length, 0), on = d.UL.reduce((a, u) => a + u.n, 0), G = d.UL.slice(0, adet);
  return { say: `${tr(d.UL.length)} ülke · ${tr(kn)} kulüp · ${tr(on + d.bos.length)} oyuncu`, sag: '', html: `<div class="dk-izgara">${G.map((u) => `<button class="dk-kart dokunur" type="button" data-dulke="${C.kacis(u.ad)}"><span class="dk-uc" aria-hidden="true">${u.L.slice(0, 3).map((k) => logo(k, 'dk-kucuk')).join('')}</span><span class="satir-orta"><span class="satir-ad">${C.kacis(u.ad)}</span><span class="satir-alt e13">${tr(u.L.length)} kulüp · ${tr(u.n)} oyuncu</span></span></button>`).join('')}</div>${d.UL.length > G.length ? '<button class="tr-ikincil" type="button" id="tr-daha">Daha fazla ülke</button>' : ''}<button class="tr-ikincil" type="button" data-dkulup="-">Kulüpsüz oyuncular · ${tr(d.bos.length)}</button>` };
}
export function kulupler(ad) {
  const u = dizin().UL.find((x) => x.ad === ad); if (!u) return null; const T = u.L.filter((k) => k.tam), E = u.L.filter((k) => !k.tam);
  return { say: `${ad} · ${tr(u.L.length)} kulüp`, sag: T.length ? 'en iyi 11’in ortalaması' : '', html: yol([['Ülkeler', ''], [ad, ad]]) + (T.length ? `<div class="dk-izgara">${T.map((k) => kulupKart(k)).join('')}</div>` : '') + (E.length ? `<p class="etiket dk-ara">${T.length ? 'Kadrosunun yalnız bir bölümü bilinenler' : 'Bu ülkede kadroların yalnız bir bölümü biliniyor'}</p><div class="dk-izgara">${E.map((k) => kulupKart(k)).join('')}</div>` : '') };
}
 
const formalar = (k) => { const L = [kulupFormaUrl(k.id, 0, 192), kulupFormaUrl(k.id, 1, 192)]; return L[0] ? `<div class="dk-formalar">${L.map((u, i) => (u ? `<figure><button class="dk-forma dokunur" type="button" data-forma-git="${C.kacis(k.id)}" aria-label="Forma Odası’nda aç"><img src="${u}" alt=""></button><figcaption>${i ? 'Deplasman' : 'İç saha'}</figcaption></figure>` : '')).join('')}</div>` : ''; };
const HAT_AD = [['KL', 'Kaleci'], ['DEF', 'Defans'], ['OS', 'Orta saha'], ['HUC', 'Hücum']];
 
export function kadro(id, { satir, suz, sirala, adet }) {
  const d = dizin(), serbest = id === '-', k = serbest ? null : d.KU.get(id); if (!serbest && !k) return null;
  const H = serbest ? d.bos : k.L, L = H.filter(suz).sort(sirala), S = (p) => satir(p, k);
  const bas = serbest ? yol([['Ülkeler', ''], ['Kulüpsüz oyuncular', '-']]) : `${yol([['Ülkeler', ''], [k.ulke, k.ulke], [k.ad, k.id]])}<div class="dk-bas">${logo(k, 'dk-buyuk')}<div><h2 class="dk-ad">${C.kacis(k.ad)}</h2><p class="e13 ince">${C.kacis([k.lig || k.ulke, `${tr(H.length)} oyuncu`, k.tam ? `en iyi 11’in ortalaması ${tr1(k.guc)}` : ''].filter(Boolean).join(' · '))}</p></div>${formalar(k)}</div>`;
  let ic; if (!L.length) ic = '<p class="tr-bos">Bu süzgece uyan oyuncu yok. Bir süzgeci kaldırmayı dene.</p>';
  else if (serbest) ic = `<div class="cizgili dk-kadro">${L.slice(0, adet).map(S).join('')}</div>${L.length > adet ? '<button class="tr-ikincil" type="button" id="tr-daha">Daha fazla göster</button>' : ''}`;
  else ic = HAT_AD.map(([h, ad]) => { const G = L.filter((p) => M.HAT[p.mevki] === h); return G.length ? `<p class="etiket dk-ara">${ad} · ${G.length}</p><div class="cizgili dk-kadro">${G.map(S).join('')}</div>` : ''; }).join('');
  return { say: `${tr(L.length)} oyuncu`, sag: 'güç · bedeli', html: bas + ic };
}
 
export function aramaKart(q) {
  const S = aramaAnahtari(q).split(/\s+/).filter(Boolean); if (!S.length || S.join('').length < 2) return ''; const d = dizin(), uy = (s) => { const a = aramaAnahtari(s); return S.every((x) => a.includes(x)); };
  const U = d.UL.filter((u) => uy(u.ad)).slice(0, 2), L = [...d.KU.values()].filter((k) => uy(k.ad)).sort((a, b) => b.tam - a.tam || b.guc - a.guc).slice(0, 6);
  return U.length || L.length ? `<p class="etiket dk-ara">Kulüpler</p><div class="dk-izgara">${U.map((u) => `<button class="dk-kart dokunur" type="button" data-dulke="${C.kacis(u.ad)}"><span class="dk-uc" aria-hidden="true">${u.L.slice(0, 3).map((k) => logo(k, 'dk-kucuk')).join('')}</span><span class="satir-orta"><span class="satir-ad">${C.kacis(u.ad)}</span><span class="satir-alt e13">${tr(u.L.length)} kulüp</span></span></button>`).join('')}${L.map((k) => kulupKart(k, true)).join('')}</div><p class="etiket dk-ara">Oyuncular</p>` : '';
}
