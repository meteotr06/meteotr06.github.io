

import * as M from '../motor.js?v=12477806266274';
import { logoYol, kulupKit, FDESEN, FORMA_DESEN, formaYT, YAKA_TIP, DOKU_TIP, eskidenFm, formaP, pKit, depKit, depOneri, formaKucuk, formaTuval, armaUrl } from '../gorsel.js?v=12477806266274';
import { SEKIL, ALAN, SIMGE, KENAR, HARF, kulupTarif, tarifTam, armaTuval } from '../armaci.js?v=12477806266274';
import { logoHazirla } from './logo-yukle.js?v=12477806266274';

const PALET = [['Zümrüt', '#0B6E5B'], ['Yeşil', '#2E8B3A'], ['Altın', '#F2C14E'], ['Sarı', '#FFD800'], ['Turuncu', '#F57C00'], ['Kırmızı', '#C8102E'], ['Bordo', '#7B1E2B'], ['Pembe', '#E0457B'], ['Mor', '#6A1B9A'], ['Lacivert', '#12306B'], ['Gök', '#1FA4DB'], ['Beyaz', '#F5F7F7'], ['Siyah', '#14171A']];
const CIFT = ['0B6E5B F2C14E', 'C8102E F5F7F7', '12306B FFD800', '14171A F2C14E', '7B1E2B 1FA4DB', '6A1B9A F5F7F7', 'F57C00 14171A', '1FA4DB F5F7F7', '2E8B3A F5F7F7', 'C8102E 12306B', 'E0457B 14171A', '7B1E2B F2C14E', 'F5F7F7 C8102E', 'FFD800 14171A', '12306B F57C00', '14171A E0457B'].map((x) => x.split(' ').map((h) => '#' + h));
const HZ = [['kalkan', 'duz', 'lion', 'altin'], ['yuvarlak', 'duz', 'falcon', 'beyaz'], ['yuvarlakDip', 'cubuk', 'kule', 'altin'], ['sivriDip', 'kusak', 'harf', 'gumus'], ['omuzlu', 'yarim', 'stag', 'altin'], ['yuvarlak', 'halka', 'capa', 'beyaz'], ['tacli', 'cubuk', 'harf', 'altin'], ['altigen', 'duz', 'wolf', 'gumus'],
  ['kavisli', 'v', 'yildiz', 'beyaz'], ['oval', 'duz', 'horse', 'altin'], ['kalkan', 'yarim', 'top', 'beyaz'], ['rozet', 'duz', 'simsek', 'gumus'], ['yuvarlak', 'cubuk', 'harf', 'altin'], ['yuvarlakDip', 'ceyrek', 'tac', 'altin'], ['omuzlu', 'duz', 'oak', 'beyaz'], ['kalkan', 'bant', 'bridge', 'gumus'],
  ['yuvarlak', 'yarim', 'top', 'altin'], ['sivriDip', 'duz', 'kanat', 'altin'], ['kavisli', 'cubuk', 'falcon', 'beyaz'], ['altigen', 'halka', 'wheel', 'altin'], ['rozet', 'cubuk', 'lion', 'beyaz'], ['oval', 'v', 'sail', 'gumus'], ['kalkan', 'ceyrek', 'harf', 'altin'], ['tacli', 'duz', 'sunburst', 'altin']];
 
const PARCA_R = [['govde', 'Gövde', ''], ['dr', 'Desen', ''], ['kol', 'Kol', 'Desenle aynı'], ['yaka', 'Yaka', ''], ['manset', 'Manşet', ''], ['yan', 'Yan panel', 'Yok']];
const ARMA_B = [['sekil', 'Biçim', SEKIL], ['alan', 'Desen', ALAN], ['simge', 'Simge', SIMGE], ['harf', 'Yazı', HARF], ['kenar', 'Kenar', KENAR]];
const SAYFA = 4;  

 
const nrm = (s) => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
const adAnahtar = (s) => nrm(String(s || '')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const birimler = (s) => (typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : Array.from(s));
const yarimSil = (s) => Array.from(s).filter((c) => !(c.length === 1 && c >= '\uD800' && c <= '\uDFFF')).join('');
export const kisaUret = (ad) => { const w = ad.trim().split(/\s+/).map((x) => birimler(x).filter((c) => /[\p{L}\p{N}]/u.test(c)).join('')).filter(Boolean); const k = w.length > 1 ? w.map((x) => birimler(x)[0]).join('') : (w[0] || ''); return (birimler(k).slice(0, 3).join('') || birimler(ad.trim()).slice(0, 3).join('')).toLocaleUpperCase('tr-TR'); };
const kulupDesen = (c) => (c.elle ? c.desen : 0);
 
const SOZ = { falcon: 'kartal şahin doğan= atmaca', lion: 'aslan arslan', wolf: 'kurt= kurtlar bozkurt', horse: 'at= atlı= kısrak süvari', bull: 'boğa manda', stag: 'geyik ceylan', fox: 'tilki', ram: 'koç= koçlar', ibex: 'keçi teke=', lynx: 'vaşak kaplan panter leopar', dolphin: 'yunus', whale: 'balina', octopus: 'ahtapot',
  heron: 'balıkçıl leylek turna martı', swift: 'kırlangıç ebabil güvercin', bee: 'arı= arılar', phoenix: 'anka= zümrüt', griffin: 'ejder grifon', kule: 'kale= kaleli kule hisar burç', gate: 'kapı', bridge: 'köprü', riverarch: 'nehir ırmak dere= çay=', mountain: 'dağ= dağlı dağlar tepe zirve', valley: 'vadi ova= ovalı', wavesun: 'deniz dalga sahil kıyı',
  capa: 'çapa liman', sail: 'yelken gemi= kaptan', lighthouse: 'fener', oak: 'orman meşe çınar ağaç', olive: 'zeytin', lotus: 'gül= çiçek lale nilüfer', sunburst: 'güneş', yildiz: 'yıldız', comet: 'gök= uzay', moonpeak: 'ay= hilal', snow: 'kar= buz', wind: 'rüzgar rüzgâr fırtına poyraz', simsek: 'şimşek yıldırım', torch: 'ateş alev meşale', tac: 'kral sultan şah= taç',
  anvil: 'demir çelik örs', wheel: 'makine sanayi çark', book: 'okul kitap lise', compass: 'pusula yol=', key: 'anahtar' };
const SOZ_L = Object.entries(SOZ).flatMap(([s, v]) => v.split(/\s+/).filter((x) => !x.endsWith('?')).map((x) => [x.replace('=', ''), x.endsWith('='), s])).sort((a, b) => b[0].length - a[0].length);
export const addanSimge = (ad) => { for (const w of String(ad || '').toLocaleLowerCase('tr').split(/[^\p{L}]+/u)) { const b = w && SOZ_L.find(([x, tam]) => (tam ? w === x : w.startsWith(x))); if (b && SIMGE.some((x) => x[0] === b[2])) return b[2]; } return null; };
 
const ONERI_K = [['kalkan', 'duz', 'altin'], ['yuvarlak', 'duz', 'beyaz'], ['yuvarlakDip', 'yarim', 'altin'], ['sivriDip', 'kusak', 'gumus'], ['omuzlu', 'cubuk', 'altin'], ['yuvarlak', 'halka', 'altin'], ['altigen', 'duz', 'gumus'], ['kavisli', 'v', 'beyaz']];
export const adArmalari = (ad) => { const g = addanSimge(ad); return g && ONERI_K.map(([sekil, alan, kenar], i) => ({ sekil, alan, simge: g, kenar, harf: i % 2 ? 'duz' : 'klasik', n: i % 3 ? 5 : 7 })); };
export const hazirArmalar = (sayfa) => Array.from({ length: 8 }, (_, i) => { const no = sayfa * 8 + i, h = HZ[no], v = h ? { sekil: h[0], alan: h[1], simge: h[2], kenar: h[3], harf: no % 3 ? 'klasik' : 'duz', n: no % 2 ? 7 : 5 } : kulupTarif({ kulup: 'hazir' + no, ad: '' }); if (!SIMGE.some((x) => x[0] === v.simge)) v.simge = SIMGE[(no * 7) % SIMGE.length][0]; return v; });
let TUM = null, TUML = null; const jAl = (u) => fetch(u, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : r.status === 404 ? [] : null)).catch(() => null);
const tumYukle = () => TUM || (TUM = Promise.all([jAl('gercek/kulup/tum.json'), jAl('gercek/kulup/tum-dunya.json')]).then(([a, b]) => { const L = [...(a || []), ...(b || [])]; L.tam = !!(a && b); if (L.tam) TUML = L; else TUM = null; return L; }));

export function kur(_, C) {
  { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'c/takim-kur.css'; document.head.append(l); }
  let t = null, el = null, kip = 'yeni', gercekMi = false, kisaElle = false, giyilen = null, giyAn = '', sayfa = 0, renkAc = false, ara = '', ulke = '', lig = null, ilkLig = null, bitince = null, mesgul = false, logoDosya = null, logoBeyaz = false, logoSil = true, dep_ = false, forAc = false, parcaS = 'govde', armaAc = false, armaL = [], armaS = 'sekil', gecmis = [];
  const biz = () => M.S.biz, $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], k = C.kacis;
  const uygula = (x) => Object.assign(M.K[biz()], { ad: x.ad, kisa: x.kisa, renk: [...x.renk], fm: x.fm ? { ...x.fm } : null, forma: x.forma, dep: x.dep || null, numara: x.numara || null, giy: x.giy || null, kulup: x.kulup || null, kendi: !!(x.kendi && x.kulup), arma: x.arma ? { ...x.arma } : null });
  const fmAl = () => (t.fm || (t.fm = eskidenFm(t.forma ?? 9)));
  function adSahibi(ad, L) {
    const a = adAnahtar(ad); if (!a) return null; const r = M.K.find((q, i) => i !== biz() && adAnahtar(q.ad) === a && !(t.kulup && M.ayniKulupNo(q.kulup, t.kulup))); if (r) return `${r.ad} (ligde)`;
    const kendi = t.kulup && L.find((c) => c.id === t.kulup); if (kendi && adAnahtar(kendi.ad) === a) return null; const w = L.find((c) => adAnahtar(c.ad) === a && c.id !== t.kulup); return w ? `${w.ad}${w.ligAd ? ` (${w.ligAd})` : ''}` : null;
  }
  const adUyar = (soz) => { if (!el) return; const o = $('#tk2-uyari'), sa = soz ? null : TUML && adSahibi(t.ad, TUML); o.textContent = soz || (sa ? `Bu ad alınmış: ${sa}. Başka bir ad yaz.` : ''); $('#tk2-ad').setAttribute('aria-invalid', String(!!o.textContent)); };
  const px = (w) => Math.round(w * Math.min(2, devicePixelRatio || 1));
  const koy = (cv, c) => { cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); };

   
  let bekle = 0;
  

  const formaAn = () => JSON.stringify([t.forma, t.fm || eskidenFm(t.forma ?? 9), t.renk, t.dep, t.kulup]);
  function onizle() {
    t.giy = giyilen && formaAn() === giyAn ? giyilen : null;
    uygula(t); cancelAnimationFrame(bekle); bekle = requestAnimationFrame(() => vitrin());
  }
  const formaCiz = () => formaTuval($('#tk2-forma'), biz(), { w: px(260) }), depCiz = () => formaTuval($('#tk2-dep'), biz(), { w: px(150), kt: depKit(biz()) });
  function vitrin(ilk) {
    if (!el) return; const b = biz();
    if (ilk === true) { const e = el, sira = (f, ms) => setTimeout(() => { if (el === e) f(); }, ms); sira(formaCiz, 60); sira(depCiz, 90); } else { formaCiz(); depCiz(); }  
    const u = armaUrl(b), im = $('#tk2-arma'); if (im.getAttribute('src') !== u) im.src = u; $$('.tk2-kucuk img').forEach((m) => { if (m.getAttribute('src') !== u) m.src = u; }); $('#tk2-adi').textContent = t.ad.trim() || M.S.takim.ad; el.style.setProperty('--tk-renk', t.renk[0]);
  }
   
  const renkAyni = (c) => c[0].toUpperCase() === t.renk[0].toUpperCase() && c[1].toUpperCase() === String(t.renk[1]).toUpperCase();
  const bas = (ad, sag = '') => `<div class="bolum-bas"><h3 class="etiket">${ad}</h3>${sag}</div>`;
  function renkler() {
    const satir = (i) => { const v = String(t.renk[i]).toUpperCase(); return `<div class="tk2-palet" role="group" aria-label="${i ? 'İkinci' : 'Ana'} renk"><span class="e13 ince">${i ? 'İkinci' : 'Ana'}</span>${PALET.map(([a, x]) => `<button type="button" data-tk="renk:${i}:${x}" style="--r:${x}" aria-label="${a}" aria-pressed="${v === x}"></button>`).join('')}<label ${PALET.some((p) => p[1] === v) ? '' : `style="--r:${v}" class="sec"`}><input type="color" value="${v}" data-ozel="${i}" aria-label="${i ? 'İkinci' : 'Ana'} renk, özel"><i aria-hidden="true">+</i></label></div>`; };
    $('#tk2-renk').innerHTML = bas('Renk', `<button class="tk2-bag" type="button" data-tk="renkac" aria-expanded="${renkAc}">${renkAc ? 'Hazır renkler' : 'Başka renk'}</button>`) + (renkAc ? satir(0) + satir(1) : `<div class="tk2-cift">${CIFT.slice(0, 14).map((c, i) => `<button type="button" data-tk="cift:${i}" style="--a:${c[0]};--b:${c[1]}" aria-label="${c.map((h) => PALET.find((p) => p[1] === h)[0]).join(' ve ')}" aria-pressed="${renkAyni(c)}"></button>`).join('')}</div>`);
  }
  function armalar() {
    const T = tarifTam(t.arma, t), oneri = adArmalari(t.ad), L = armaL = (sayfa === 0 && oneri) || hazirArmalar(oneri ? sayfa - 1 : sayfa), R = t.arma?.resim, kendiArma = !(t.kulup && !t.kendi) && !R;
    $('#tk2-armalar').innerHTML = bas('Arma', '<button class="tk2-bag" type="button" data-tk="armasayfa">Başka 8 arma</button>') + `${sayfa === 0 && oneri ? '<p class="e13 ince" id="tk2-oneri">Takımının adına göre</p>' : ''}<div class="tk2-arma-iz">${L.map((x, i) => `<button type="button" data-tk="arma:${i}" aria-label="Hazır arma ${sayfa * 8 + i + 1}" aria-pressed="${kendiArma && ['sekil', 'alan', 'simge', 'kenar', 'harf', 'n'].every((a) => x[a] === T[a])}"><canvas data-hz="${i}" aria-hidden="true"></canvas></button>`).join('')}</div>
      <div class="tk2-logo">${R ? `<img src="${k(R)}" alt="Senin logon">` : ''}<label class="tk2-logo-sec"><input type="file" id="tk2-logo" accept="image/png,image/jpeg,image/webp,image/svg+xml">${R ? 'Başka resim seç' : 'Kendi logonu ekle'}</label>${R && logoDosya && logoBeyaz ? `<button class="tk2-bag" type="button" data-tk="logozemin">${logoSil ? 'Beyaz zemini geri getir' : 'Beyaz zemini sil'}</button>` : ''}${R ? '<button class="tk2-bag" type="button" data-tk="logokaldir">Kaldır</button>' : ''}</div><p id="tk2-logo-uyari" role="alert"></p>`;
     
    const b = ARMA_B.find((x) => x[0] === armaS); $('#tk2-armalar').insertAdjacentHTML('beforeend', `<button class="tk2-ac" type="button" data-tk="armaac" aria-expanded="${armaAc}"><span>Armanı kendin yap</span><i aria-hidden="true">${armaAc ? '−' : '+'}</i></button>${armaAc ? `<div class="tk2-cipler" role="group" aria-label="Armanın parçası">${ARMA_B.map(([a, ad]) => `<button type="button" data-tk="armab:${a}" aria-pressed="${a === armaS}">${ad}</button>`).join('')}</div><div class="tk2-serit tk2-arma-serit" role="group" aria-label="${b[1]}">${b[2].map(([v, ad]) => `<button type="button" data-tk="av:${v}" aria-pressed="${!R && T[armaS] === v}"><canvas data-av="${v}" aria-hidden="true"></canvas><span>${ad}</span></button>`).join('')}</div>` : ''}`);
    $$('#tk2-armalar [data-hz]').forEach((cv) => koy(cv, armaTuval({ ...L[+cv.dataset.hz], renk: [...t.renk], ad: t.ad }, px(64))));
    if (armaAc) { const S = $('.tk2-arma-serit'), ciz = (cv) => koy(cv, armaTuval({ ...T, [armaS]: cv.dataset.av, renk: [...t.renk], ad: t.ad }, px(60))), g = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { g.unobserve(e.target); if (t) ciz(e.target); } }), { root: S, rootMargin: '0px 120px' }); S.querySelectorAll('canvas').forEach((c) => g.observe(c)); const y = S.querySelector('[aria-pressed="true"]'); if (y) S.scrollLeft = y.offsetLeft - S.clientWidth / 2 + 46; }
  }
   
  const depCift = () => { const R = t.renk.map((x) => x.toUpperCase()), G = new Set(), L = []; for (const c of [[R[1], R[0]], ['#F5F7F7', R[0]], ['#14171A', R[1]], ...CIFT]) { const k_ = c.join(); if (c[0].toUpperCase() === R[0] || c[0] === c[1] || G.has(k_)) continue; G.add(k_); L.push(c); if (L.length === 14) break; } return L; };
  const cipler = (ad, etiket, L, sec) => `<div class="tk2-sat"><span class="e13 ince">${etiket}</span><div class="tk2-cipler" role="group" aria-label="${etiket}">${L.map(([v, y]) => `<button type="button" data-tk="${ad}:${v}" aria-pressed="${sec === v}">${y}</button>`).join('')}</div></div>`;
  function formalar() {
    const d = $('#tk2-formalar'), x = d.querySelector('.tk2-serit')?.scrollLeft || 0, ust = bas('Forma', `<div class="dilim tk2-yuz" role="group" aria-label="Hangi forma"><button type="button" data-tk="yuz:0" aria-pressed="${!dep_}">İç saha</button><button type="button" data-tk="yuz:1" aria-pressed="${dep_}">Deplasman</button></div>`);
    if (dep_) {
      const q = depKit(biz()), C_ = depCift(), ay = (c) => c[0].toUpperCase() === String(q.a).toUpperCase() && c[1].toUpperCase() === String(q.b).toUpperCase();
      d.innerHTML = ust + `<div class="tk2-serit"><button type="button" data-tk="doneri" aria-pressed="${!t.dep}"><canvas data-oneri aria-hidden="true"></canvas><span>Önerilen</span></button>${FORMA_DESEN.map((ad, n) => `<button type="button" data-tk="ddesen:${n}" aria-pressed="${!!t.dep && q.ds === n}"><canvas data-dd="${n}" aria-hidden="true"></canvas><span>${ad}</span></button>`).join('')}</div><div class="tk2-cift tk2-dep-renk" role="group" aria-label="Deplasman renkleri">${C_.map((c, n) => `<button type="button" data-tk="dcift:${n}" style="--a:${c[0]};--b:${c[1]}" aria-label="Deplasman rengi ${n + 1}" aria-pressed="${!!t.dep && ay(c)}"></button>`).join('')}</div>`;
      d.querySelectorAll('[data-dd]').forEach((cv) => koy(cv, formaKucuk({ a: q.a, b: q.b, ds: +cv.dataset.dd }, px(60)))); koy(d.querySelector('[data-oneri]'), formaKucuk(depOneri(biz())[0], px(60)));
    } else {
      const fm = fmAl(), P = formaP(fm, t.renk), YT = formaYT(biz(), pKit(P)),   pr = PARCA_R.filter(([a]) => a !== 'dr' || fm.desen !== 'duz'), ps = pr.find(([a]) => a === parcaS) || pr[0], v = fm[ps[0]] ?? null, gercek = v && v[0] === '#' ? v.toUpperCase() : v; parcaS = ps[0];
      const KK = [['1', t.renk[0], 'Ana renk'], ['2', t.renk[1], 'İkinci renk'], ...PALET.filter(([, h]) => !t.renk.some((r) => r.toUpperCase() === h)).map(([a, h]) => [h, h, a])];
      d.innerHTML = ust + `<div class="tk2-serit">${FDESEN.map(([a, ad]) => `<button type="button" data-tk="desen:${a}" aria-pressed="${!t.giy && fm.desen === a}"><canvas data-fd="${a}" aria-hidden="true"></canvas><span>${ad}</span></button>`).join('')}</div>
        <button class="tk2-ac" type="button" data-tk="forac" aria-expanded="${forAc}"><span>Yaka, kumaş ve parça renkleri</span><i aria-hidden="true">${forAc ? '−' : '+'}</i></button>${forAc ? (fm.desen === 'cubuk' || fm.desen === 'halka' ? cipler('sayi', fm.desen === 'cubuk' ? 'Çubuk sayısı' : 'Halka sayısı', [3, 5, 7, 9].map((n) => [n, n]), P.n) : '') + cipler('yaka', 'Yaka', YAKA_TIP.map(([a, ad]) => [a, ad.replace(/ yaka$/, '')]), YT.yt) + cipler('doku', 'Kumaş', DOKU_TIP.map((ad, n) => [n, ad]), YT.dk) + cipler('parca', 'Rengi değişecek yer', pr, parcaS) + `<div class="tk2-palet" role="group" aria-label="${ps[1]} rengi">${ps[2] ? `<button type="button" class="tk2-yokr" data-tk="prenk:yok" aria-pressed="${!v}">${ps[2]}</button>` : ''}${KK.map(([kod, h, ad]) => `<button type="button" data-tk="prenk:${kod}" style="--r:${h}" aria-label="${ad}" aria-pressed="${gercek === kod}"></button>`).join('')}</div>` : ''}`;
      d.querySelectorAll('[data-fd]').forEach((cv) => koy(cv, formaKucuk(pKit({ ...P, desen: cv.dataset.fd }), px(60))));
    }
    d.querySelector('.tk2-serit').scrollLeft = x;
  }
  const ulkeAd = (c) => c.ligAd.split(' · ')[0];
  async function kulupler() {
    const L = await tumYukle(); if (!el || !t) return; const o = $('#tk2-tur'); if (!L.length) { o.hidden = true; return; } o.hidden = false;
    $$('#tk2-tur .dilim button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.tk === 'tur:1') === gercekMi))); const kl = $('#tk2-kulup'); kl.hidden = !gercekMi; if (!gercekMi) return;
    const us = $('#tk2-ulke'); if (us.options.length < 2) { const U = new Map(); for (const c of L) { const u = ulkeAd(c); U.set(u, (U.get(u) || false) || /^\d+$/.test(c.id)); } us.insertAdjacentHTML('beforeend', [...U].sort((a, b) => b[1] - a[1] || (a[1] ? 0 : a[0].localeCompare(b[0], 'tr'))).map(([u]) => `<option>${k(u)}</option>`).join('')); }
    const q = nrm(ara.trim()), S_ = L.filter((c) => (!ulke || ulkeAd(c) === ulke) && (!q || nrm(c.ad + ' ' + c.ligAd).includes(q))), sec = t.kulup && S_.find((c) => c.id === t.kulup), G = (sec ? [sec, ...S_.filter((c) => c !== sec)] : S_).slice(0, 40);
    $('#tk2-liste').innerHTML = G.map((c) => { const u = logoYol(c.id), renk = kulupKit(c.id) || c.elle ? '' : String(c.renk[0]).toUpperCase() === '#808080' ? 'renk verisi yok' : 'renk tahmini'; return `<button class="satir" type="button" data-tk="kulup:${k(c.id)}" aria-pressed="${t.kulup === c.id}">${u ? `<img class="t-arma" src="${k(u)}" alt="">` : `<i class="t-arma tk2-yok" aria-hidden="true">${k(c.kisa || c.ad.slice(0, 3))}</i>`}<span class="satir-orta"><span class="satir-ad">${k(c.ad)}</span><span class="satir-alt e13">${k([c.ligAd, renk].filter(Boolean).join(' · '))}</span></span></button>`; }).join('') + (S_.length > G.length ? `<p class="e13 ince">${S_.length} kulüpten ${G.length} tanesi. Aramayı daralt.</p>` : S_.length ? '' : '<p class="ince">Bu adda kulüp yok.</p>');
  }
  const secimler = () => { renkler(); armalar(); formalar(); };

   
  async function logoAl(dosya, sil) {
    const ben = t;
    try { const x = await logoHazirla(dosya, sil); if (t !== ben || !t) return; if (dosya !== logoDosya) sakla(); logoDosya = dosya; logoBeyaz = x.beyaz; logoSil = sil; t.arma = { ...(t.arma || {}), resim: x.resim }; t.kendi = !!t.kulup; onizle(); armalar(); }
    catch (e) { if (t === ben && t) { $('#tk2-logo').value = ''; $('#tk2-logo-uyari').textContent = e.message; } }
  }
   
  const an_ = () => JSON.stringify({ renk: t.renk, fm: t.fm || null, forma: t.forma, dep: t.dep, arma: t.arma, kendi: t.kendi, giy: giyilen });
  const sakla = () => { const x = an_(); if (gecmis[gecmis.length - 1] !== x) gecmis.push(x); if (gecmis.length > 30) gecmis.shift(); geriYaz(); };
  const geriYaz = () => { const b = el && $('#tk2-geri'); if (b) b.disabled = !gecmis.length; };
  function geriAl() { let x = gecmis.pop(); if (x === an_()) x = gecmis.pop(); if (x) { const v = JSON.parse(x); giyilen = v.giy; delete v.giy; Object.assign(t, v); logoDosya = null; onizle(); secimler(); } geriYaz(); }
  async function is(a) {
    const [ad, v, w] = a.split(':');
    if (ad === 'hazir') { kapat(); C.kariyer.hazir(); return; } if (ad === 'kaydet') { kaydet(); return; }
    if (ad === 'geri') { geriAl(); return; }
    if (ad === 'yuz') { dep_ = v === '1'; formalar(); $(`[data-tk="${a}"]`)?.focus({ preventScroll: true }); return; } if (ad === 'forac') { forAc = !forAc; formalar(); $('[data-tk="forac"]')?.focus({ preventScroll: true }); return; } if (ad === 'parca') { parcaS = v; formalar(); $(`[data-tk="${a}"]`)?.focus({ preventScroll: true }); return; }
    if (ad === 'armaac') { armaAc = !armaAc; armalar(); $('[data-tk="armaac"]')?.focus({ preventScroll: true }); return; } if (ad === 'armab') { armaS = v; armalar(); $(`[data-tk="${a}"]`)?.focus({ preventScroll: true }); return; }
    if (['cift', 'renk', 'desen', 'arma', 'yaka', 'doku', 'sayi', 'prenk', 'ddesen', 'doneri', 'dcift', 'av', 'logokaldir'].includes(ad)) sakla();
    if (ad === 'renkac') { renkAc = !renkAc; renkler(); return; } if (ad === 'armasayfa') { sayfa = (sayfa + 1) % (SAYFA + (adArmalari(t.ad) ? 1 : 0)); armalar(); return; }
    if (ad === 'logozemin') { await logoAl(logoDosya, !logoSil); if (t) $('[data-tk="logozemin"]')?.focus({ preventScroll: true }); return; }
    if (ad === 'logokaldir') { const { resim, ...kalan } = t.arma || {}; t.arma = Object.keys(kalan).length ? kalan : null; if (!t.arma) t.kendi = false; logoDosya = null; onizle(); armalar(); $('#tk2-logo').focus({ preventScroll: true }); return; }
    if (ad === 'tur') { gercekMi = v === '1'; if (!gercekMi && t.kulup) { t.kulup = null; onizle(); secimler(); } await kulupler(); return; }
    if (ad === 'kulup') { const c = (await tumYukle()).find((x) => x.id === v); if (!c || !t) return; Object.assign(t, { kulup: c.id, kendi: false, ad: c.ad, kisa: c.kisa, renk: [...c.renk], dep: null }); t.forma = kulupDesen(c); t.fm = eskidenFm(t.forma); kisaElle = true; $('#tk2-ad').value = t.ad; $('#tk2-kisa').value = t.kisa; onizle(); secimler(); $$('#tk2-liste button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tk === a))); adUyar(); return; }
    if (ad === 'cift') t.renk = [...CIFT[+v]]; else if (ad === 'renk') t.renk[+v] = w; else if (ad === 'desen') { giyilen = null; t.fm = { ...fmAl(), desen: v }; }
    else if (ad === 'yaka') { giyilen = null; t.fm = { ...fmAl(), yt: v }; } else if (ad === 'doku') { giyilen = null; t.fm = { ...fmAl(), dk: +v }; } else if (ad === 'sayi') { giyilen = null; t.fm = { ...fmAl(), n: +v }; } else if (ad === 'prenk') { giyilen = null; t.fm = { ...fmAl(), [parcaS]: v === 'yok' ? null : v }; }
    else if (ad === 'doneri') { giyilen = null; t.dep = null; } else if (ad === 'ddesen') { giyilen = null; const q = depKit(biz()); t.dep = { a: q.a, b: q.b, ds: +v }; } else if (ad === 'dcift') { giyilen = null; const q = depKit(biz()), [x, y] = depCift()[+v]; t.dep = { a: x, b: y, ds: q.ds }; }
    else if (ad === 'av') { const { resim, ...e_ } = t.arma || {}; t.arma = { ...tarifTam(e_, t), [armaS]: v }; t.kendi = !!t.kulup; logoDosya = null; } else if (ad === 'arma') { const vardi = !!t.arma?.resim; t.arma = { ...armaL[+v] }; t.kendi = !!t.kulup; if (vardi) { logoDosya = null; armalar(); } } else return;
    onizle(); if (['yaka', 'doku', 'sayi', 'prenk', 'ddesen', 'doneri', 'dcift'].includes(ad)) formalar(); else if (ad === 'av') armalar(); else if ((ad === 'arma' && !armaAc) || (ad === 'desen' && !forAc)) $$(`[data-tk^="${ad}:"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tk === a))); else secimler();
    const y = $(`[data-tk="${a}"]`); if (y) y.focus({ preventScroll: true });
  }
  async function kaydet() {
    if (mesgul) return; mesgul = true; const d = $('#tk2-kaydet'); d.disabled = true; const yz = d.querySelector('.ana-ad'), yz0 = yz.textContent; yz.textContent = kip === 'yeni' ? 'Kariyerin hazırlanıyor' : 'Kaydediliyor'; await new Promise((r) => setTimeout(r, 40));  
    try {
      const L = TUML || await tumYukle(); if (!t) return;
      if (!L.tam) { adUyar('Kulüp listesi açılamadı, ad denetlenemedi. Biraz sonra yeniden dene.'); $('#tk2-ad').scrollIntoView({ block: 'center' }); return; }
      if (kip === 'yeni' && lig && lig !== M.ligKalibi()) M.ligKalibiSec(lig);  
      if (adSahibi(t.ad.trim() || M.S.takim.ad, L)) { adUyar(); $('#tk2-ad').scrollIntoView({ block: 'center' }); $('#tk2-ad').focus({ preventScroll: true }); return; }
      const x = t, yer = x.kulup ? M.benKulupSec(x.kulup) : null; x.ad = yarimSil(x.ad).trim() || M.S.takim.ad; x.kisa = (yarimSil(x.kisa).trim() || kisaUret(x.ad)).toLocaleUpperCase('tr-TR');
      M.S.takim = { ...x, renk: [...x.renk], nolar: M.S.takim.nolar }; if (kip === 'yeni') { M.S.takimKuruldu = true; if (C.ilkGun) C.ilkGun.basla(); } M.kaydet();
      const f = bitince, yeni = kip === 'yeni'; t = null; uygula(M.S.takim); C.vurguKur(M.S.takim.renk[0]); kapat(); if (f) f(); if (C.armalariAc) C.armalariAc();
      if (!yeni || yer) C.bildir(yeni ? 'Takımın hazır' : 'Takım kaydedildi', yer ? `Ligdeki öbür ${M.S.takim.ad} yerine ${yer} geldi.` : M.S.takim.ad, yer ? 2600 : 1200);  
    } finally { mesgul = false; if (el && el.contains(d)) { d.disabled = false; yz.textContent = yz0; } }
  }
  function kapat() { const e = el; if (!e) return; if (t) { t = null; if (kip === 'yeni' && ilkLig !== M.ligKalibi()) M.ligKalibiSec(ilkLig); uygula(M.S.takim); } el = null; e.classList.remove('acik'); document.documentElement.classList.remove('tk2-acik'); setTimeout(() => e.remove(), 220); }

  function ac(k2 = 'duzenle', sonra) {
    if (k2 === 'yeni' && M.kayitUyari === 'kilit') return; document.querySelectorAll('.k-kart-kutu').forEach((e) => e.remove());
    kip = k2; bitince = sonra || (() => dispatchEvent(new Event('hashchange'))); const T0 = M.S.takim;
    t = { forma: 9, dep: null, numara: null, ...T0, renk: [...T0.renk] }; delete t.armaS; delete t.koyu; delete t.buyuk; if (t.fm) t.fm = { ...t.fm }; if (t.arma) t.arma = { ...t.arma }; t.dep = t.dep ? { ...t.dep } : null; t.numara = t.numara ? { ...t.numara } : null;
    kisaElle = kip !== 'yeni' && t.kisa !== kisaUret(t.ad) && t.ad !== 'Dünya XI'; gercekMi = !!t.kulup; giyilen = t.giy || null; giyAn = formaAn(); sayfa = 0; ara = ulke = ''; lig = ilkLig = M.ligKalibi(); renkAc = !CIFT.slice(0, 14).some(renkAyni) && kip !== 'yeni'; mesgul = false; logoDosya = null; logoBeyaz = false; logoSil = true; dep_ = forAc = armaAc = false; parcaS = 'govde'; armaS = 'sekil'; gecmis = [];
    { const T = tarifTam(t.arma, t); for (let s = 0; s < SAYFA && t.arma; s++) if (hazirArmalar(s).some((x) => ['sekil', 'alan', 'simge', 'kenar', 'harf', 'n'].every((a) => x[a] === T[a]))) sayfa = s; }
    const LG = [];   if (LG.length && !LG.some((x) => x.k === lig)) lig = LG[0].k;
    el = document.createElement('div'); el.className = 'k-kart-kutu tk2'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', kip === 'yeni' ? 'Takımını kur' : 'Takımı düzenle');
    el.innerHTML = `<div class="tk2-vitrin"><img class="tk2-foto" src="c/stad/gece-stadi-dortmund.webp" alt=""><div class="tk2-sahne"><canvas id="tk2-forma" role="img" aria-label="Forman"></canvas><canvas id="tk2-dep" role="img" aria-label="Deplasman forman"></canvas><img id="tk2-arma" alt="Arman"></div><b id="tk2-adi" aria-live="polite"></b><div class="tk2-kucuk" aria-hidden="true"><span>Tabloda</span><img data-km="24" alt=""><img data-km="40" alt=""></div></div>
      <div class="tk2-bas"><button class="geri" type="button" data-kapat aria-label="${kip === 'yeni' ? 'Geri' : 'Vazgeç'}">${C.simge.geri}</button><h2>${kip === 'yeni' ? 'Takımını kur' : 'Takımı düzenle'}</h2><button class="tk2-bag" type="button" id="tk2-geri" data-tk="geri" disabled>Geri al</button>${kip === 'yeni' ? '<button class="tk2-bag" type="button" data-tk="hazir">Hazır takımla başla</button>' : ''}</div>
      <div class="tk2-form">
        <section id="tk2-tur" hidden><div class="dilim" role="group" aria-label="Takım türü"><button type="button" data-tk="tur:0" aria-pressed="${!gercekMi}">Kendi takımın</button><button type="button" data-tk="tur:1" aria-pressed="${gercekMi}">Gerçek kulüp</button></div>
          <div id="tk2-kulup" hidden><div class="tr-ara"><input id="tk2-ara" type="search" autocomplete="off" placeholder="Kulüp ara" aria-label="Kulüp ara"><select id="tk2-ulke" aria-label="Ülke"><option value="">Bütün ülkeler</option></select></div><div class="cizgili" id="tk2-liste" role="group" aria-label="Kulüpler"></div></div></section>
        <section><div class="tk2-adlar"><label><span class="etiket">Takım adı</span><input id="tk2-ad" maxlength="18" autocomplete="off" spellcheck="false" aria-describedby="tk2-uyari"></label><label><span class="etiket">Kısa ad</span><input id="tk2-kisa" maxlength="3" autocomplete="off" spellcheck="false"></label></div><p id="tk2-uyari" role="alert"></p></section>
        <section id="tk2-renk"></section><section id="tk2-armalar"></section><section id="tk2-formalar"></section>
        ${LG.length > 1 ? `<section>${bas('Rakiplerin')}<div class="tk2-lig" role="group" aria-label="Rakiplerin">${LG.map((x) => `<button type="button" data-lig="${k(x.k)}" aria-pressed="${x.k === lig}">${k(x.ad)}</button>`).join('')}</div></section>` : ''}
      </div>
      <div class="tk2-alt"><button class="ana" type="button" id="tk2-kaydet" data-tk="kaydet"><span class="ana-yazi"><span class="ana-ad">${kip === 'yeni' ? 'Kariyere başla' : 'Kaydet'}</span></span><span class="ana-ok">${C.simge.ileri}</span></button></div>`;
    document.body.append(el); $('#tk2-ad').value = t.ad; $('#tk2-kisa').value = t.kisa || '';
    el.addEventListener('click', (e) => { if (e.target.closest('[data-kapat]')) { kapat(); return; } const g = e.target.closest('[data-lig]'); if (g) { lig = g.dataset.lig; $$('[data-lig]').forEach((b) => b.setAttribute('aria-pressed', String(b === g))); return; } const b = e.target.closest('[data-tk]'); if (b && !b.disabled && t) is(b.dataset.tk); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } });
    el.addEventListener('input', (e) => {
      if (!t) return; const d = e.target;
      if (d.id === 'tk2-ad') { t.ad = d.value; if (!kisaElle) { t.kisa = kisaUret(t.ad); $('#tk2-kisa').value = t.kisa; } onizle(); if (TUML) adUyar(); else tumYukle().then(() => t && adUyar()); }
      else if (d.id === 'tk2-kisa') { kisaElle = true; t.kisa = d.value.toLocaleUpperCase('tr-TR'); onizle(); }
      else if (d.dataset.ozel) { if (!d._sak) { d._sak = 1; sakla(); } t.renk[+d.dataset.ozel] = d.value.toUpperCase(); onizle(); d.closest('label').style.setProperty('--r', d.value); d.closest('label').classList.add('sec'); d.closest('.tk2-palet').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); }
      else if (d.id === 'tk2-ara') { ara = d.value; kulupler(); } else if (d.id === 'tk2-ulke') { ulke = d.value; kulupler(); }
    });
    el.addEventListener('change', (e) => { if (!t) return; if (e.target.id === 'tk2-logo') { if (e.target.files[0]) logoAl(e.target.files[0], true); return; } if (e.target.id === 'tk2-ad') { sayfa = 0; armalar(); } if (e.target.dataset.ozel) { armalar(); formalar(); } });
    onizle(); cancelAnimationFrame(bekle); vitrin(true); secimler(); kulupler(); document.documentElement.classList.add('tk2-acik'); el.getBoundingClientRect(); el.classList.add('acik'); el.querySelector('.geri').focus({ preventScroll: true });
  }
  C.takimKur = { ac, kapat, acikMi: () => !!el };
}
