

import * as M from '../motor.js?v=233207707890016';
import { logoYol, kulupKit, FDESEN, FORMA_DESEN, formaYT, YAKA_TIP, DOKU_TIP, eskidenFm, formaP, pKit, kendiKit, depKit, depOneri, formaKucuk, formaTuval, armaUrl, gozFark, ESIK } from '../gorsel.js?v=233207707890016';
import { SEKIL, ALAN, SIMGE, KENAR, HARF, kulupTarif, tarifTam, armaTuval } from '../armaci.js?v=233207707890016';
import { logoAc, logoKayitli, logoKes, logoCiz, logoSinir, GOMULU, EN_AZ, EN_COK } from './logo-yukle.js?v=233207707890016';

const PALET = [['Zümrüt', '#0B6E5B'], ['Yeşil', '#2E8B3A'], ['Altın', '#F2C14E'], ['Sarı', '#FFD800'], ['Turuncu', '#F57C00'], ['Kırmızı', '#C8102E'], ['Bordo', '#7B1E2B'], ['Pembe', '#E0457B'], ['Mor', '#6A1B9A'], ['Lacivert', '#12306B'], ['Gök', '#1FA4DB'], ['Beyaz', '#F5F7F7'], ['Siyah', '#14171A']];
const CIFT = ['0B6E5B F2C14E', 'C8102E F5F7F7', '12306B FFD800', '14171A F2C14E', '7B1E2B 1FA4DB', '6A1B9A F5F7F7', 'F57C00 14171A', '1FA4DB F5F7F7', '2E8B3A F5F7F7', 'C8102E 12306B', 'E0457B 14171A', '7B1E2B F2C14E', 'F5F7F7 C8102E', 'FFD800 14171A', '12306B F57C00', '14171A E0457B'].map((x) => x.split(' ').map((h) => '#' + h));
const HZ = [['kalkan', 'duz', 'lion', 'altin'], ['yuvarlak', 'duz', 'falcon', 'beyaz'], ['yuvarlakDip', 'cubuk', 'kule', 'altin'], ['sivriDip', 'kusak', 'harf', 'gumus'], ['omuzlu', 'yarim', 'stag', 'altin'], ['yuvarlak', 'halka', 'capa', 'beyaz'], ['tacli', 'cubuk', 'harf', 'altin'], ['altigen', 'duz', 'wolf', 'gumus'],
  ['kavisli', 'v', 'yildiz', 'beyaz'], ['oval', 'duz', 'horse', 'altin'], ['kalkan', 'yarim', 'top', 'beyaz'], ['rozet', 'duz', 'simsek', 'gumus'], ['yuvarlak', 'cubuk', 'harf', 'altin'], ['yuvarlakDip', 'ceyrek', 'tac', 'altin'], ['omuzlu', 'duz', 'oak', 'beyaz'], ['kalkan', 'bant', 'bridge', 'gumus'],
  ['yuvarlak', 'yarim', 'top', 'altin'], ['sivriDip', 'duz', 'kanat', 'altin'], ['kavisli', 'cubuk', 'falcon', 'beyaz'], ['altigen', 'halka', 'wheel', 'altin'], ['rozet', 'cubuk', 'lion', 'beyaz'], ['oval', 'v', 'sail', 'gumus'], ['kalkan', 'ceyrek', 'harf', 'altin'], ['tacli', 'duz', 'sunburst', 'altin']];
 
const PARCA_R = [['govde', 'Gövde', ''], ['dr', 'Desen', ''], ['kol', 'Kol', 'Desenle aynı'], ['yaka', 'Yaka', ''], ['manset', 'Manşet', ''], ['yan', 'Yan panel', 'Yok']];
const ARMA_B = [['sekil', 'Biçim', SEKIL], ['alan', 'Desen', ALAN], ['simge', 'Simge', SIMGE], ['harf', 'Yazı', HARF], ['kenar', 'Kenar', KENAR]];
const ARMA_YOL = [['hazir', 'Hazır', 'armayol:hazir'], ['yap', 'Kendin yap', 'armaac'], ['resim', 'Resim', 'armayol:resim']];
const svg = (yol) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${yol}</svg>`;
const SEKME = [['ad', 'Ad', '#tk2-adlar', svg('<path d="M5 6.5V5h14v1.5M12 5v14M9.5 19h5"/>')], ['renk', 'Renk', '#tk2-renk', svg('<path d="M12 3.5s6.2 6.6 6.2 11a6.2 6.2 0 0 1-12.4 0c0-4.400 6.2-11 6.2-11z"/><path d="M12 17.300a2.800 2.800 0 0 1-2.800-2.800"/>')], ['arma', 'Arma', '#tk2-armalar', svg('<path d="M12 3.200 19 5.500v6c0 4.500-2.900 7.600-7 9.300-4.100-1.700-7-4.800-7-9.300v-6z"/><path d="M12 3.200v17.600M5 11h14"/>')], ['forma', 'Forma', '#tk2-formalar', svg('<path d="M8.500 4 3.500 6.800l1.700 4.400 2.300-.8V20h9v-9.600l2.300.8 1.700-4.400L15.500 4c-.6 1.700-1.900 2.600-3.500 2.600S9.100 5.700 8.500 4z"/>')]];
const ARTI = svg('<path d="M12 5v14M5 12h14"/>'), YENILE = svg('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 4v4h-4"/>'), SURUKLE = svg('<path d="M12 4v16M4 12h16M9.500 6.500 12 4l2.500 2.500M9.500 17.500 12 20l2.500-2.500M6.500 9.500 4 12l2.500 2.500M17.500 9.500 20 12l-2.500 2.500"/>'), SAG = svg('<path d="m9 5 7 7-7 7"/>');
const HEX = /^#[0-9a-f]{6}$/i, CIFT_N = 14;
const ayniTarif = (x, y) => ['sekil', 'alan', 'simge', 'kenar', 'harf', 'n'].every((a) => x[a] === y[a]);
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
  let t = null, el = null, kip = 'yeni', kisaElle = false, giyilen = null, giyAn = '', sayfa = 0, renkAc = false, ara = '', ulke = '', lig = null, ilkLig = null, bitince = null, mesgul = false, dep_ = false, sekme = 'ad', bolum = 'desen', kulupAcik = false, parcaS = 'govde', yol = 'hazir', renkElle = false, kulupC = null, ay = null, ayIyi = '', resimOnce = true, armaL = [], armaS = 'sekil', gecmis = [];
  const biz = () => M.S.biz, $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], k = C.kacis;
  const uygula = (x) => Object.assign(M.K[biz()], { ad: x.ad, kisa: x.kisa, renk: [...x.renk], fm: x.fm ? { ...x.fm } : null, forma: x.forma, dep: x.dep || null, numara: x.numara || null, giy: x.giy || null, kulup: x.kulup || null, kendi: !!(x.kendi && x.kulup), arma: x.arma ? { ...x.arma } : null });
  const fmAl = () => (t.fm || (t.fm = eskidenFm(t.forma ?? 9)));
  function adSahibi(ad, L) {
    const a = adAnahtar(ad); if (!a) return null; const r = M.K.find((q, i) => i !== biz() && adAnahtar(q.ad) === a && !(t.kulup && M.ayniKulupNo(q.kulup, t.kulup))); if (r) return `${r.ad} (ligde)`;
    const kendi = t.kulup && L.find((c) => c.id === t.kulup); if (kendi && adAnahtar(kendi.ad) === a) return null; const w = L.find((c) => adAnahtar(c.ad) === a && c.id !== t.kulup); return w ? `${w.ad}${w.ligAd ? ` (${w.ligAd})` : ''}` : null;
  }
  const adUyar = (soz) => { if (!el) return; const o = $('#tk2-uyari'), sa = soz ? null : TUML && adSahibi(t.ad, TUML); o.textContent = soz || (sa ? `Bu ad alınmış: ${sa}. Başka bir ad yaz.` : ''); $('#tk2-ad').setAttribute('aria-invalid', String(!!o.textContent)); $('#tk2-s-ad').classList.toggle('uyar', !!o.textContent); };
  const px = (w) => Math.round(w * Math.min(2, devicePixelRatio || 1));
  const sade = () => (C.hareket && C.hareket.sade ? C.hareket.sade() : matchMedia('(prefers-reduced-motion: reduce)').matches);
   
  const oyna = (e, kareler) => { if (e && e.animate && !sade()) e.animate(kareler, { duration: 160, easing: 'cubic-bezier(.2, .7, .2, 1)' }); };
  const koy = (cv, c) => { cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); };

   
  let bekle = 0;
  

  const formaAn = () => JSON.stringify([t.forma, t.fm || eskidenFm(t.forma ?? 9), t.renk, t.dep, t.kulup]);
  let bekleS = 0;
  function onizle(yazi) {
    t.giy = giyilen && formaAn() === giyAn ? giyilen : null;
    uygula(t); cancelAnimationFrame(bekle); clearTimeout(bekleS); bekle = requestAnimationFrame(() => { bekleS = setTimeout(vitrin, 0, yazi); });  
  }
   
  const onde = () => dep_ && sekme === 'forma', en = (on) => px(Math.max(90, $('#tk2-forma').offsetWidth * (on ? 1 : .62)));
  const formaCiz = () => formaTuval($('#tk2-forma'), biz(), { w: en(!onde()) }), depCiz = () => formaTuval($('#tk2-dep'), biz(), { w: en(onde()), kt: depKit(biz()) });
   
  let formaS = 0; const formaSonra = (ms) => { const e = el; clearTimeout(formaS); formaS = setTimeout(() => { if (el !== e || !t) return; (onde() ? depCiz : formaCiz)(); formaS = setTimeout(() => { if (el === e && t) (onde() ? formaCiz : depCiz)(); }, 0); }, ms); };
  function sahneYon() { const s = $('.tk2-sahne'); if (s.classList.contains('dep') === onde()) return; s.classList.toggle('dep', onde()); formaSonra(0); }
   
  function adSigdir() { const b = $('#tk2-adi'); b.classList.remove('uzun'); b.style.fontSize = ''; const w = b.clientWidth, g = b.scrollWidth; if (g <= w) return; const f = parseFloat(getComputedStyle(b).fontSize), y = f * w / g; if (y < 26) b.classList.add('uzun'); b.style.fontSize = Math.max(26, Math.floor(y)) + 'px'; }
  function vitrin(ilk) {
    if (!el) return; const b = biz();
    if (ilk === true) { const e = el, sira = (f, ms) => setTimeout(() => { if (el === e) f(); }, ms); sira(formaCiz, 60); sira(depCiz, 90); } else formaSonra(ilk === 'yazi' ? 220 : 0);  
    const u = armaUrl(b), im = $('#tk2-arma'); if (im.getAttribute('src') !== u) { im.src = u; if (ilk !== true) oyna(im, [{ transform: 'scale(.88)' }, { transform: 'none' }]); } $$('.tk2-kucuk img').forEach((m) => { if (m.getAttribute('src') !== u) m.src = u; });
    const ad = t.ad.trim() || M.S.takim.ad, a = $('#tk2-adi'); if (a.textContent !== ad) { a.textContent = ad; adSigdir(); } $('#tk2-kod').textContent = t.kisa.trim() || kisaUret(ad); el.style.setProperty('--r1', t.renk[0]); el.style.setProperty('--r2', t.renk[1]);
  }
   
  

  const oran = (a, b) => { const x = M.lum(a), y = M.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  function kulupCift() {
    const kt = t.kulup ? kendiKit(0) : null, p = kt && kt.p; if (!p || !(p.harita || p.vek) || !HEX.test(p.govde)) return null; const a = p.govde, iki = p.desen !== 'duz' && HEX.test(p.dr || '') && gozFark(a, p.dr) >= ESIK;
    const b = iki ? p.dr : [p.kol, p.dr, p.yaka, p.manset].find((x) => HEX.test(x || '') && oran(a, x) >= 2) || (M.lum(a) > .3 ? '#14171A' : '#F5F7F7'); return [a.toUpperCase(), b.toUpperCase(), iki];
  }
  const tutar = ([x, y], [a, b, iki]) => { const z = (m, n) => gozFark(m, n) < ESIK; return iki ? (z(x, a) && z(y, b)) || (z(x, b) && z(y, a)) : z(x, a) || z(y, a); };
  const formaRenk = () => { const c = renkElle ? null : kulupCift(); return c && !tutar(t.renk, c) ? c.slice(0, 2) : null; };
   
  const renkAni = () => JSON.stringify([t.renk, kulupCift(), formaRenk()]);
   
  const renkYaz = (r) => { if (r.join() === t.renk.join()) return; const g = giyilen && formaAn() === giyAn; t.renk = [...r]; if (g) giyAn = formaAn(); };
   
  const resimVar = () => { const r = t.arma?.resim; return typeof r === 'string' && r.length <= 60000 && GOMULU.test(r) ? r : null; };
  const etkin = () => (resimVar() ? 'resim' : t.kulup && !t.kendi && logoYol(t.kulup) ? 'kulup' : 'tarif'), tarif = () => tarifTam(t.arma, M.K[biz()]);
  const resimsiz = () => { const { resim, ...kalan } = t.arma || {}; t.arma = Object.keys(kalan).length ? kalan : null; };
  const renkAyni = (c) => c[0].toUpperCase() === t.renk[0].toUpperCase() && c[1].toUpperCase() === String(t.renk[1]).toUpperCase();
   
  const yaz_ = (d, h) => { const E = new Map([...d.querySelectorAll('[data-s]')].map((s) => [s.dataset.s, [s.scrollLeft, s.scrollTop]])); d.innerHTML = h; d.querySelectorAll('[data-s]').forEach((s) => { const e = E.get(s.dataset.s); if (e) { [s.scrollLeft, s.scrollTop] = e; return; } const y = s.querySelector('[aria-pressed="true"], .sec'); if (y) { s.scrollLeft = y.offsetLeft - (s.clientWidth - y.offsetWidth) / 2; s.scrollTop = y.offsetTop - (s.clientHeight - y.offsetHeight) / 2; } }); };
   
  const tembel = (S, ciz) => { const g = new IntersectionObserver((L) => L.forEach((e) => { if (e.isIntersecting) { g.unobserve(e.target); if (t && e.target.isConnected) ciz(e.target); } }), { root: S, rootMargin: '120px' }); S.querySelectorAll('canvas').forEach((c) => g.observe(c)); };
  const cip = (kod, ad, sec) => `<button type="button" data-tk="${kod}" aria-pressed="${sec}">${ad}</button>`;
  function renkler() {
    if (sekme !== 'renk') return;
    const satir = (i) => { const v = String(t.renk[i]).toUpperCase(), oz = !PALET.some((p) => p[1] === v), ad = i ? 'İkinci' : 'Ana'; return `<div class="tk2-palet tk2-serit" data-s="r${i}" role="group" aria-label="${ad} renk"><label ${oz ? `style="--r:${v}" class="sec"` : ''}><input type="color" value="${v}" data-ozel="${i}" aria-label="${ad} renk, özel"><i>${ARTI}</i></label>${PALET.map(([a, x]) => `<button type="button" data-tk="renk:${i}:${x}" style="--r:${x}" aria-label="${a}" aria-pressed="${v === x}"></button>`).join('')}</div>`; };
    const c = kulupCift(), H = CIFT.slice(0, CIFT_N); kulupC = c && (tutar(t.renk, c) && !H.some(renkAyni) ? [...t.renk] : c.slice(0, 2));  
    const L = [...(kulupC ? [[kulupC, 'k']] : []), ...H.map((x, i) => [x, i]).filter(([x]) => !kulupC || x.join() !== kulupC.join().toUpperCase())]; if (L.length > CIFT_N) L.splice(renkAyni(L[CIFT_N][0]) ? CIFT_N - 1 : CIFT_N, 1);
    yaz_($('#tk2-renk'), renkAc ? `<div class="tk2-satirbas"><span>Ana renk</span><button class="tk2-bag" type="button" data-tk="renkac" aria-expanded="true">Hazır renkler</button></div>${satir(0)}<div class="tk2-satirbas"><span>İkinci renk</span></div>${satir(1)}`
      : `<div class="tk2-cift" role="group" aria-label="Takımın renkleri">${L.map(([c_, i]) => `<button type="button" data-tk="cift:${i}" style="--a:${c_[0]};--b:${c_[1]}" aria-label="${i === 'k' ? 'Kulübün renkleri' : c_.map((h) => PALET.find((p) => p[1] === h)[0]).join(' ve ')}" aria-pressed="${renkAyni(c_)}"></button>`).join('')}<button class="tk2-baska" type="button" data-tk="renkac" aria-expanded="false" aria-label="Başka renk">${ARTI}<span>Başka</span></button></div>`);
  }
   
  const sayfaSay = () => SAYFA + (adArmalari(t.ad) ? 1 : 0), sayfaL = (s) => { const o = adArmalari(t.ad); return (s === 0 && o) || hazirArmalar(o ? s - 1 : s); };
  const yapRenk = () => (etkin() !== 'tarif' && formaRenk()) || t.renk;  
  function armalar() {
    if (sekme !== 'arma') return; const E = etkin(), kl = t.kulup && logoYol(t.kulup), d = $('#tk2-armalar');
    yaz_(d, `<div class="tk2-yollar">${kl ? `<button class="tk2-kl" type="button" data-tk="kuluplogo" aria-label="Kulübün logosu" aria-pressed="${E === 'kulup'}"><img src="${k(kl)}" alt=""></button>` : ''}<div class="tk2-yol" role="group" aria-label="Armanı nasıl seçeceksin">${ARMA_YOL.map(([v, ad, kod]) => cip(kod, ad, v === yol)).join('')}</div></div>${(yol === 'yap' ? yapCiz : yol === 'resim' ? resimCiz : hazirCiz)(E)}`); boya(d, E);
  }
  function boya(d, E) {
    if (yol === 'hazir') d.querySelectorAll('[data-hz]').forEach((cv) => { const a = armaL[+cv.dataset.hz]; koy(cv, armaTuval({ ...a.x, renk: [...a.renk], ad: t.ad }, px(64))); });
    else if (yol === 'yap') { const T = tarif(), R = yapRenk(); tembel(d.querySelector('.tk2-arma-serit'), (cv) => koy(cv, armaTuval({ ...T, [armaS]: cv.dataset.av, renk: [...R], ad: t.ad }, px(60)))); }
    else { const cv = $('#tk2-kadraj'); if (!cv) return; kadrajBagla(cv); boyYaz(); if (ay && KY.get(ay.id)) kadrajCiz(); else kayitliAc(); }
  }
  function hazirCiz(E) {
    const T = tarif(), f = formaRenk(), ada = sayfa === 0 && adArmalari(t.ad); armaL = sayfaL(sayfa).map((x) => { const se = E === 'tarif' && ayniTarif(x, T); return { x, se, renk: se || !f ? t.renk : f }; });  
    return `${ada ? '<p class="tk2-not" id="tk2-oneri">Takımının adına göre</p>' : ''}<div class="tk2-arma-iz">${armaL.map((a, i) => `<button type="button" data-tk="arma:${i}" aria-label="Hazır arma ${sayfa * 8 + i + 1}" aria-pressed="${a.se}"><canvas data-hz="${i}" aria-hidden="true"></canvas></button>`).join('')}<button class="tk2-baska" type="button" data-tk="armasayfa" aria-label="Başka 8 arma">${YENILE}<span>Başka</span></button></div>`;
  }
   
  function yapCiz(E) {
    const T = tarif(), b = ARMA_B.find((x) => x[0] === armaS);
    return `<div class="tk2-cipler" role="group" aria-label="Armanın parçası">${ARMA_B.map(([a, ad]) => cip(`armab:${a}`, ad, a === armaS)).join('')}</div><div class="tk2-serit tk2-ornek tk2-arma-serit" data-s="av-${armaS}" role="group" aria-label="${b[1]}">${b[2].map(([v, ad]) => `<button type="button" data-tk="av:${v}" aria-pressed="${E === 'tarif' && T[armaS] === v}"><canvas data-av="${v}" aria-hidden="true"></canvas><span>${ad}</span></button>`).join('')}</div>`;
  }
   
  const KY = new Map(); let kyNo = 0, cizS = 0, tekerS = 0; const kucuk_ = document.createElement('canvas'), yeniAy = (q, sil) => { KY.set(++kyNo, q); return { id: kyNo, sil, o: 1, x: 0, y: 0 }; };
  function resimCiz(E) {
    const R = E === 'resim', q = ay && KY.get(ay.id), sec = (yazi, sinif = '') => `<label class="tk2-logo-sec${sinif}"><input type="file" id="tk2-logo" accept="image/png,image/jpeg,image/webp,image/svg+xml">${yazi}</label>`, uy = '<p id="tk2-logo-uyari" role="alert"></p>';
    if (!R && !q) return `<div class="tk2-bos">${sec('Resim seç', ' tk2-logo-ilk')}${uy}<p class="tk2-not">PNG, JPG ya da WebP. Resim yalnız bu cihazda kalır.</p></div>`;
    return `<div class="tk2-ayar"><div class="tk2-kadraj-yer"><canvas id="tk2-kadraj" tabindex="0" role="img" aria-label="Logon. Kaydırmak için sürükle ya da ok tuşlarını kullan"></canvas><i>${SURUKLE}</i></div><div class="tk2-ayar-yan">${R ? (q && q.beyaz ? `<button class="tk2-dug" type="button" data-tk="logozemin">${ay.sil ? 'Zemini geri getir' : 'Beyaz zemini sil'}</button>` : '') : '<button class="tk2-dug guclu" type="button" data-tk="logokullan">Bu resmi kullan</button>'}<label class="tk2-boy"><span>Boyut</span><input type="range" id="tk2-boy" min="${EN_AZ * 100}" max="${EN_COK * 100}" step="1" value="${Math.round((ay ? ay.o : 1) * 100)}"></label><div class="tk2-ikili">${sec('Değiştir')}<button class="tk2-dug" type="button" data-tk="logokaldir">Kaldır</button></div></div></div>${uy}`;
  }
   
  async function kayitliAc() { const ben = t, r = resimVar(); try { const q = await logoKayitli(r); if (t !== ben || !t || ay || resimVar() !== r) return; ay = yeniAy(q, false); if (yol === 'resim') armalar(); } catch (e) { if (t === ben) logoUyar(e.message); } }
  const logoUyar = (s) => { const p = el && $('#tk2-logo-uyari'); if (p) p.textContent = s; };
  const boyYaz = () => { const b = $('#tk2-boy'); if (!b || !ay) return; const v = Math.round(ay.o * 100); if (+b.value !== v) b.value = v; b.setAttribute('aria-valuetext', `Yüzde ${v}`); b.style.setProperty('--v', `${(ay.o - EN_AZ) / (EN_COK - EN_AZ) * 100}%`); };
  const kadrajCiz = () => { const cv = $('#tk2-kadraj'), q = ay && KY.get(ay.id); if (!cv || !q) return; const N = px(168); cv.width = cv.height = N; logoCiz(cv.getContext('2d'), N, q, ay); };
   
  const canli = () => { cancelAnimationFrame(cizS); cizS = requestAnimationFrame(() => { if (!el || !t || !ay) return; kadrajCiz(); kucuk_.width = kucuk_.height = 128; logoCiz(kucuk_.getContext('2d'), 128, KY.get(ay.id), ay); const u = kucuk_.toDataURL('image/webp', .8); [$('#tk2-arma'), ...$$('.tk2-kucuk img')].forEach((m) => { m.src = u; }); }); };
  function resimTak(yeni, once) { const r = logoKes(KY.get(yeni.id), yeni); if (once) sakla(); if (etkin() !== 'resim') resimOnce = !!t.kendi; ay = yeni; t.arma = { ...(t.arma || {}), resim: r }; t.kendi = !!t.kulup; onizle(); }
  const ayBasla = () => { sakla(); ayIyi = JSON.stringify(ay); };
  function ayOyna(m0, m1, buyut) { if (!ay) return; const o = Math.max(EN_AZ, Math.min(EN_COK, ay.o * buyut)), c = o / ay.o; ay.x = m1[0] + (ay.x - m0[0]) * c; ay.y = m1[1] + (ay.y - m0[1]) * c; ay.o = o; logoSinir(KY.get(ay.id), ay); boyYaz(); canli(); }
  function ayBitir() {
    clearTimeout(tekerS); tekerS = 0; cancelAnimationFrame(cizS); if (!t || !ay) return; const once = etkin(), od = document.activeElement?.id; let hata = '';
    try { resimTak(ay); } catch (e) { ay = JSON.parse(ayIyi); onizle(); hata = e.message; }
    if (once !== etkin()) { armalar(); if (od) $(`#${od}`)?.focus({ preventScroll: true }); } else { kadrajCiz(); boyYaz(); } logoUyar(hata);
  }
   
  const ayAdim = (f) => { if (!ay) return; if (!tekerS) ayBasla(); f(); clearTimeout(tekerS); tekerS = setTimeout(ayBitir, 300); };
  function kadrajBagla(cv) {
    const P = new Map(); let ilk = null, oynadi = false; const yer = (x, y) => { const r = cv.getBoundingClientRect(); return [(x - r.left) / r.width - .5, (y - r.top) / r.height - .5]; };
    const ort = () => { const L = [...P.values()], [a, b] = L; return b ? { m: yer((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), d: Math.hypot(a[0] - b[0], a[1] - b[1]) } : { m: yer(a[0], a[1]), d: 0 }; };
    cv.addEventListener('pointerdown', (e) => { if (e.button || !ay || P.size > 1) return; P.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); if (P.size === 1) { ilk = [e.clientX, e.clientY]; oynadi = false; } });
    cv.addEventListener('pointermove', (e) => {
      if (!P.has(e.pointerId) || !t) return; const a = ort(); P.set(e.pointerId, [e.clientX, e.clientY]); const b = ort();
      if (!oynadi) { if (P.size < 2 && Math.hypot(e.clientX - ilk[0], e.clientY - ilk[1]) < 4) return; oynadi = true; if (tekerS) ayBitir(); ayBasla(); }
      ayOyna(a.m, b.m, a.d > 8 && b.d > 8 ? b.d / a.d : 1);
    });
    const birak = (e) => { if (P.delete(e.pointerId) && !P.size && oynadi) { oynadi = false; ayBitir(); } };
    for (const o of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(o, birak);
    cv.addEventListener('wheel', (e) => { if (document.activeElement !== cv || !ay || P.size) return; e.preventDefault(); const m = yer(e.clientX, e.clientY); ayAdim(() => ayOyna(m, m, Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0015))); }, { passive: false });  
    cv.addEventListener('keydown', (e) => { const y = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (!y) return; e.preventDefault(); ayAdim(() => ayOyna([0, 0], y, 1)); });
  }
   
  const depCift = () => { const R = t.renk.map((x) => x.toUpperCase()), G = new Set(), L = []; for (const c of [[R[1], R[0]], ['#F5F7F7', R[0]], ['#14171A', R[1]], ...CIFT]) { const k_ = c.join(); if (c[0].toUpperCase() === R[0] || c[0] === c[1] || G.has(k_)) continue; G.add(k_); L.push(c); if (L.length === 14) break; } return L; };
  const bolumler = (desen) => [['desen', 'Desen'], ...(desen === 'cubuk' || desen === 'halka' ? [['sayi', 'Sayı']] : []), ['yaka', 'Yaka'], ['doku', 'Kumaş'], ['renk', 'Renkler']], bolumCip = (desen) => bolumler(desen).map(([a, ad]) => cip(`fbol:${a}`, ad, a === bolum)).join('');
   
  const yakin = (cv, kt, [x, y, w, h], kucuk) => { const tam = kucuk ? formaKucuk(kt, 270) : formaTuval(document.createElement('canvas'), biz(), { w: 540, kt }), o = tam.width / 540; cv.width = px(68); cv.height = Math.round(cv.width * h / w); const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(tam, x * o, y * o, w * o, h * o, 0, 0, cv.width, cv.height); };
  const ornek = (ad, L, sec, veri) => `<div class="tk2-serit tk2-ornek" data-s="${ad}" role="group">${L.map(([v, y]) => `<button type="button" data-tk="${ad}:${v}" aria-pressed="${sec === v}"><canvas data-${veri}="${v}" aria-hidden="true"></canvas><span>${y}</span></button>`).join('')}</div>`;
  function formalar() {
    if (sekme !== 'forma') return; const d = $('#tk2-formalar'), ust = `<div class="tk2-yol tk2-yuz" role="group" aria-label="Hangi forma">${cip('yuz:0', 'İç saha', !dep_)}${cip('yuz:1', 'Deplasman', dep_)}</div>`;
    if (dep_) {
      const q = depKit(biz()), C_ = depCift(), ay = (c) => c[0].toUpperCase() === String(q.a).toUpperCase() && c[1].toUpperCase() === String(q.b).toUpperCase();
      yaz_(d, ust + `<div class="tk2-serit tk2-ornek" data-s="dd" role="group" aria-label="Deplasman deseni"><button type="button" data-tk="doneri" aria-pressed="${!t.dep}"><canvas data-oneri aria-hidden="true"></canvas><span>Önerilen</span></button>${FORMA_DESEN.map((ad, n) => `<button type="button" data-tk="ddesen:${n}" aria-pressed="${!!t.dep && q.ds === n}"><canvas data-dd="${n}" aria-hidden="true"></canvas><span>${ad}</span></button>`).join('')}</div><div class="tk2-serit tk2-dep-renk" data-s="dc" role="group" aria-label="Deplasman renkleri">${C_.map((c, n) => `<button type="button" data-tk="dcift:${n}" style="--a:${c[0]};--b:${c[1]}" aria-label="Deplasman rengi ${n + 1}" aria-pressed="${!!t.dep && ay(c)}"></button>`).join('')}</div>`);
      tembel(d.querySelector('.tk2-ornek'), (cv) => koy(cv, formaKucuk(cv.dataset.dd ? { a: q.a, b: q.b, ds: +cv.dataset.dd } : depOneri(biz())[0], px(60)))); return;
    }
    const fm = fmAl(), rk = formaRenk() || t.renk  , P = formaP(fm, rk), YT = formaYT(biz(), pKit(P)),   pr = PARCA_R.filter(([a]) => a !== 'dr' || fm.desen !== 'duz'), ps = pr.find(([a]) => a === parcaS) || pr[0], v = fm[ps[0]] ?? null, gercek = v && v[0] === '#' ? v.toUpperCase() : v; parcaS = ps[0]; if (!bolumler(fm.desen).some(([a]) => a === bolum)) bolum = 'desen';
    const KK = [['1', rk[0], 'Ana renk'], ['2', rk[1], 'İkinci renk'], ...PALET.filter(([, h]) => !rk.some((r) => r.toUpperCase() === h)).map(([a, h]) => [h, h, a])];
    const ic = bolum === 'sayi' ? `<div class="tk2-cipler tk2-iri" role="group" aria-label="${fm.desen === 'cubuk' ? 'Çubuk sayısı' : 'Halka sayısı'}">${[3, 5, 7, 9].map((n) => cip(`sayi:${n}`, n, P.n === n)).join('')}</div>`
      : bolum === 'yaka' ? ornek('yaka', YAKA_TIP.map(([a, ad]) => [a, ad.replace(/ yaka$/, '')]), YT.yt, 'yk') : bolum === 'doku' ? ornek('doku', DOKU_TIP.map((ad, n) => [n, ad]), YT.dk, 'dk')
      : bolum === 'renk' ? `<div class="tk2-serit tk2-parca" data-s="pr" role="group" aria-label="Rengi değişecek yer">${pr.map(([a, ad]) => cip(`parca:${a}`, ad, a === parcaS)).join('')}</div><div class="tk2-palet tk2-serit" data-s="pk-${parcaS}" role="group" aria-label="${ps[1]} rengi">${ps[2] ? `<button type="button" class="tk2-yokr" data-tk="prenk:yok" aria-pressed="${!v}">${ps[2]}</button>` : ''}${KK.map(([kod, h, ad]) => `<button type="button" data-tk="prenk:${kod}" style="--r:${h}" aria-label="${ad}" aria-pressed="${gercek === kod}"></button>`).join('')}</div>`
      : `<div class="tk2-serit tk2-ornek" data-s="fd" role="group" aria-label="Desen">${FDESEN.map(([a, ad]) => `<button type="button" data-tk="desen:${a}" aria-pressed="${!t.giy && fm.desen === a}"><canvas data-fd="${a}" aria-hidden="true"></canvas><span>${ad}</span></button>`).join('')}</div>`;
    yaz_(d, ust + `<div class="tk2-cipler tk2-bolumler" role="group" aria-label="Formanın neyi">${bolumCip(fm.desen)}</div>` + ic);
    if (bolum === 'desen') tembel(d.querySelector('.tk2-ornek'), (cv) => koy(cv, formaKucuk(pKit({ ...P, desen: cv.dataset.fd }), px(60))));
    if (bolum === 'yaka' || bolum === 'doku') d.querySelectorAll('.tk2-ornek canvas').forEach((cv, i) => setTimeout(() => { if (t && cv.isConnected) yakin(cv, pKit({ ...P, yt: YT.yt, dk: YT.dk, ...(cv.dataset.yk ? { yt: cv.dataset.yk } : { dk: +cv.dataset.dk }) }), cv.dataset.yk ? [138, 0, 270, 210] : [190, 210, 180, 140], !cv.dataset.yk); }, 16 * i));
  }
  const ulkeAd = (c) => c.ligAd.split(' · ')[0];
   
  function turCiz() { const o = $('#tk2-tur'); o.innerHTML = t.kulup ? `<button class="tk2-dug" type="button" data-tk="tur:1">Kulübü değiştir</button><button class="tk2-dug" type="button" data-tk="tur:0">Kendi takımın</button>` : `<button class="tk2-dug tk2-satirdug" type="button" data-tk="tur:1"><span>Gerçek kulüp seç</span>${SAG}</button>`; }
   
  function kulupKat(ac) { kulupAcik = ac; const q = $('#tk2-kulup'); q.hidden = !ac; for (const s of ['.tk2-bas', '.tk2-form', '.tk2-sekmeler', '.tk2-alt']) $(s).inert = ac; if (ac) { kulupler(); oyna(q, [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }]); q.querySelector('.geri').focus({ preventScroll: true }); } else $('[data-tk="tur:1"]')?.focus({ preventScroll: true }); }
  async function kulupler() {
    const L = await tumYukle(); if (!el || !t) return; $('#tk2-tur').hidden = !L.length; if (!L.length) { if (kulupAcik) kulupKat(false); return; } if (!kulupAcik) return;
    const us = $('#tk2-ulke'); if (us.options.length < 2) { const U = new Map(); for (const c of L) { const u = ulkeAd(c); U.set(u, (U.get(u) || false) || /^\d+$/.test(c.id)); } us.insertAdjacentHTML('beforeend', [...U].sort((a, b) => b[1] - a[1] || (a[1] ? 0 : a[0].localeCompare(b[0], 'tr'))).map(([u]) => `<option>${k(u)}</option>`).join('')); }
    const q = nrm(ara.trim()), S_ = L.filter((c) => (!ulke || ulkeAd(c) === ulke) && (!q || nrm(c.ad + ' ' + c.ligAd).includes(q))), sec = t.kulup && S_.find((c) => c.id === t.kulup), G = (sec ? [sec, ...S_.filter((c) => c !== sec)] : S_).slice(0, 40);
    $('#tk2-liste').innerHTML = G.map((c) => { const u = logoYol(c.id), renk = kulupKit(c.id) || c.elle ? '' : String(c.renk[0]).toUpperCase() === '#808080' ? 'renk verisi yok' : 'renk tahmini'; return `<button class="satir" type="button" data-tk="kulup:${k(c.id)}" aria-pressed="${t.kulup === c.id}">${u ? `<img class="t-arma" src="${k(u)}" alt="" loading="lazy">` : `<i class="t-arma tk2-yok" aria-hidden="true">${k(c.kisa || c.ad.slice(0, 3))}</i>`}<span class="satir-orta"><span class="satir-ad">${k(c.ad)}</span><span class="satir-alt">${k([c.ligAd, renk].filter(Boolean).join(' · '))}</span></span></button>`; }).join('') + (S_.length > G.length ? `<p class="tk2-not">${S_.length} kulüpten ${G.length} tanesi. Aramayı daralt.</p>` : S_.length ? '' : '<p class="tk2-not">Bu adda kulüp yok.</p>'); $('#tk2-liste').scrollTop = 0;
  }
   
  const secimler = () => { renkler(); armalar(); formalar(); };
  function sekmeAc(v, ilk) {
    const once = SEKME.findIndex((x) => x[0] === sekme), i = SEKME.findIndex((x) => x[0] === v); if (i < 0 || (i === once && !ilk)) return; sekme = v;
    SEKME.forEach(([a, , yer], n) => { const b = $(`#tk2-s-${a}`), q = $(yer), ac = n === i; b.setAttribute('aria-selected', String(ac)); b.tabIndex = ac ? 0 : -1; q.hidden = !ac; if (!ac && a !== 'ad') q.innerHTML = ''; });
    $('.tk2-sekmeler').style.setProperty('--i', i); el.dataset.sekme = v; $('.tk2-form').scrollTop = 0; sahneYon(); secimler(); if (!ilk) oyna($(SEKME[i][2]), [{ opacity: 0, transform: `translateX(${i > once ? 18 : -18}px)` }, { opacity: 1, transform: 'none' }]);
  }

   
  async function logoAl(dosya) {
    const ben = t;
    try { const q = await logoAc(dosya); if (t !== ben || !t) return; resimTak(yeniAy(q, true), true); yol = 'resim'; armalar(); $('#tk2-kadraj')?.focus({ preventScroll: true }); }
    catch (e) { if (t === ben && t) { const g = $('#tk2-logo'); if (g) g.value = ''; logoUyar(e.message); } }
  }
   
  const an_ = () => JSON.stringify({ kulup: t.kulup, renk: t.renk, fm: t.fm || null, forma: t.forma, dep: t.dep || null, arma: t.arma || null, kendi: !!t.kendi, giy: giyilen, giyAn, elle: renkElle, once: resimOnce, ay });
  const gecAd = new Map();  
  const sakla = () => { const x = an_(); if (gecmis[gecmis.length - 1] !== x) gecmis.push(x); gecAd.set(x, [t.ad, t.kisa, kisaElle]); if (gecmis.length > 30) gecmis.shift(); geriYaz(); };
  const geriYaz = () => { const b = el && $('#tk2-geri'); if (b) b.disabled = !gecmis.length; };
  function geriAl() { let x = gecmis.pop(); if (x === an_()) x = gecmis.pop(); if (x) { const { giy, giyAn: g_, elle, once, ay: a_, ...v } = JSON.parse(x); giyilen = giy; giyAn = g_; renkElle = elle; resimOnce = once; ay = a_; const kd = v.kulup !== t.kulup, A = gecAd.get(x); if (!('kulup' in v)) delete t.kulup; Object.assign(t, v); if (kd && A) { [t.ad, t.kisa, kisaElle] = A; $('#tk2-ad').value = t.ad; $('#tk2-kisa').value = t.kisa; turCiz(); adUyar(); } onizle(); secimler(); } geriYaz(); }
  async function is(a) {
    const [ad, v, w] = a.split(':'), odak = () => $(`[data-tk="${a}"]`)?.focus({ preventScroll: true }); if (tekerS) ayBitir();
    if (ad === 'sekme') { sekmeAc(v); return; } if (ad === 'kaydet') { kaydet(); return; }
    if (ad === 'geri') { geriAl(); return; }
    if (ad === 'yuz') { dep_ = v === '1'; sahneYon(); formalar(); odak(); return; } if (ad === 'fbol') { bolum = v; formalar(); odak(); return; } if (ad === 'parca') { parcaS = v; formalar(); $(`[data-tk="${a}"]`)?.focus({ preventScroll: true }); return; }
    if (ad === 'armaac' || ad === 'armayol') { yol = ad === 'armaac' ? 'yap' : v; armalar(); odak(); return; } if (ad === 'armab') { armaS = v; armalar(); $(`[data-tk="${a}"]`)?.focus({ preventScroll: true }); return; }
    if (['kulup', 'cift', 'renk', 'desen', 'arma', 'yaka', 'doku', 'sayi', 'prenk', 'ddesen', 'doneri', 'dcift', 'av', 'logokaldir'].includes(ad)) sakla(); const ani = renkAni();
    if (ad === 'renkac') { renkAc = !renkAc; renkler(); odak(); return; } if (ad === 'armasayfa') { sayfa = (sayfa + 1) % sayfaSay(); armalar(); odak(); return; }
    if (ad === 'kuluplogo') { if (etkin() === 'kulup') return; sakla(); resimsiz(); t.kendi = false; onizle(); armalar(); odak(); return; }
    if (ad === 'logozemin' || ad === 'logokullan') { if (!ay) return; try { resimTak(ad === 'logozemin' ? { ...ay, sil: !ay.sil, o: 1, x: 0, y: 0 } : { ...ay }, true); armalar(); } catch (e) { logoUyar(e.message); } ($(`[data-tk="${a}"]`) || $('#tk2-kadraj'))?.focus({ preventScroll: true }); return; }
    if (ad === 'logokaldir') { if (etkin() === 'resim') { resimsiz(); t.kendi = !!(t.arma && t.kulup && resimOnce); } ay = null; onizle(); armalar(); $('#tk2-logo')?.focus({ preventScroll: true }); return; }
    if (ad === 'tur') { if (v === '1') { kulupKat(true); return; } if (t.kulup) { sakla(); t.kulup = null; onizle(); secimler(); turCiz(); adUyar(); $('[data-tk="tur:1"]').focus({ preventScroll: true }); } return; } if (ad === 'kulupgeri') { kulupKat(false); return; }
    if (ad === 'kulup') { const c = (await tumYukle()).find((x) => x.id === v); if (!c || !t) return; renkElle = false; Object.assign(t, { kulup: c.id, kendi: false, ad: c.ad, kisa: c.kisa, renk: [...c.renk], dep: null }); t.forma = kulupDesen(c); t.fm = eskidenFm(t.forma); kisaElle = true; $('#tk2-ad').value = t.ad; $('#tk2-kisa').value = t.kisa; onizle(); secimler(); turCiz(); adUyar(); kulupKat(false); oyna($('.tk2-sahne'), [{ opacity: .35, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }]); return; }
    if (['desen', 'yaka', 'doku', 'sayi', 'prenk'].includes(ad)) { const f = formaRenk(); if (f) renkYaz(f); }  
    if (ad === 'cift' && v === 'k') { renkElle = false; renkYaz(kulupC); } else if (ad === 'cift') { renkElle = true; t.renk = [...CIFT[+v]]; } else if (ad === 'renk') { renkElle = true; t.renk[+v] = w; } else if (ad === 'desen') { giyilen = null; t.fm = { ...fmAl(), desen: v }; }
    else if (ad === 'yaka') { giyilen = null; t.fm = { ...fmAl(), yt: v }; } else if (ad === 'doku') { giyilen = null; t.fm = { ...fmAl(), dk: +v }; } else if (ad === 'sayi') { giyilen = null; t.fm = { ...fmAl(), n: +v }; } else if (ad === 'prenk') { giyilen = null; t.fm = { ...fmAl(), [parcaS]: v === 'yok' ? null : v }; }
    else if (ad === 'doneri') { giyilen = null; t.dep = null; } else if (ad === 'ddesen') { giyilen = null; const q = depKit(biz()); t.dep = { a: q.a, b: q.b, ds: +v }; } else if (ad === 'dcift') { giyilen = null; const q = depKit(biz()), [x, y] = depCift()[+v]; t.dep = { a: x, b: y, ds: q.ds }; }
    else if (ad === 'av') { const R = yapRenk(), T = tarif(); t.arma = { ...T, [armaS]: v }; t.kendi = !!t.kulup; renkYaz(R); } else if (ad === 'arma') { const h = armaL[+v]; if (!h) return; t.arma = { ...h.x }; t.kendi = !!t.kulup; renkYaz(h.renk); } else return;
    onizle(); if (renkAni() !== ani) secimler(); else if (['yaka', 'doku', 'sayi', 'prenk', 'ddesen', 'doneri', 'dcift'].includes(ad)) formalar(); else if (ad === 'av' || ad === 'arma') armalar(); else if (ad === 'desen') { $$(`[data-tk^="${ad}:"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tk === a))); $('.tk2-bolumler').innerHTML = bolumCip(v); } else secimler();
    if (ad !== 'av' && ad !== 'arma') oyna($('.tk2-sahne'), [{ transform: 'scale(.975)' }, { transform: 'none' }]);
    const y = $(`[data-tk="${a}"]`); if (y) y.focus({ preventScroll: true });
  }
  async function kaydet() {
    if (mesgul) return; mesgul = true; const d = $('#tk2-kaydet'); d.disabled = true; const yz = d.querySelector('.ana-ad'), yz0 = yz.textContent; yz.textContent = kip === 'yeni' ? 'Kariyerin hazırlanıyor' : 'Kaydediliyor'; await new Promise((r) => setTimeout(r, 40));  
    try {
      const L = TUML || await tumYukle(); if (!t) return;
       
      if (!L.tam && !(kip === 'yeni' && !t.kulup && t.ad.trim() === M.S.takim.ad)) { sekmeAc('ad'); adUyar('Kulüp listesi açılamadı, ad denetlenemedi. Biraz sonra yeniden dene.'); return; }
      if (kip === 'yeni' && lig && lig !== M.ligKalibi()) M.ligKalibiSec(lig);  
      if (adSahibi(t.ad.trim() || M.S.takim.ad, L)) { sekmeAc('ad'); adUyar(); $('#tk2-ad').focus({ preventScroll: true }); return; }
      const x = t, yer = x.kulup ? M.benKulupSec(x.kulup) : null; x.ad = yarimSil(x.ad).trim() || M.S.takim.ad; x.kisa = (yarimSil(x.kisa).trim() || kisaUret(x.ad)).toLocaleUpperCase('tr-TR');
      M.S.takim = { ...x, renk: [...x.renk], nolar: M.S.takim.nolar }; if (x.kulup && renkElle) M.S.takim.rkElle = 1; else delete M.S.takim.rkElle; if (kip === 'yeni') { M.S.takimKuruldu = true; if (C.ilkGun) C.ilkGun.basla(); } M.kaydet();
      const f = bitince, yeni = kip === 'yeni'; t = null; uygula(M.S.takim); C.vurguKur(M.S.takim.renk[0]); kapat(); if (f) f(); if (C.armalariAc) C.armalariAc();
      if (!yeni || yer) C.bildir(yeni ? 'Takımın hazır' : 'Takım kaydedildi', yer ? `Ligdeki öbür ${M.S.takim.ad} yerine ${yer} geldi.` : M.S.takim.ad, yer ? 2600 : 1200);  
    } finally { mesgul = false; if (el && el.contains(d)) { d.disabled = false; yz.textContent = yz0; } }
  }
  function kapat() { const e = el; if (!e) return; clearTimeout(tekerS); tekerS = 0; cancelAnimationFrame(cizS); KY.clear(); ay = null; if (t) { t = null; if (kip === 'yeni' && ilkLig !== M.ligKalibi()) M.ligKalibiSec(ilkLig); uygula(M.S.takim); } el = null; e.classList.remove('acik'); document.documentElement.classList.remove('tk2-acik'); setTimeout(() => e.remove(), 220); }

  function ac(k2 = 'duzenle', sonra) {
    if (k2 === 'yeni' && M.kayitUyari === 'kilit') return; document.querySelectorAll('.k-kart-kutu').forEach((e) => e.remove());
    kip = k2; bitince = sonra || (() => dispatchEvent(new Event('hashchange'))); const T0 = M.S.takim;
    t = { forma: 9, dep: null, numara: null, ...T0, renk: [...T0.renk] }; delete t.armaS; delete t.koyu; delete t.buyuk; if (t.fm) t.fm = { ...t.fm }; if (t.arma) t.arma = { ...t.arma }; t.dep = t.dep ? { ...t.dep } : null; t.numara = t.numara ? { ...t.numara } : null;
    kisaElle = kip !== 'yeni' && t.kisa !== kisaUret(t.ad) && t.ad !== 'Dünya XI'; giyilen = t.giy || null; giyAn = formaAn(); sayfa = 0; ara = ulke = ''; lig = ilkLig = M.ligKalibi(); mesgul = false; yol = 'hazir'; renkElle = !!(t.kulup && t.rkElle); ay = null; resimOnce = true; KY.clear(); dep_ = kulupAcik = false; sekme = 'ad'; bolum = 'desen'; parcaS = 'govde'; armaS = 'sekil'; gecmis = [];
     
    el = document.createElement('div'); el.className = 'k-kart-kutu tk2'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', kip === 'yeni' ? 'Takımını kur' : 'Takımı düzenle');
    const yeni = kip === 'yeni', bas = (geri, ad, sag) => `<button class="geri" type="button" ${geri}>${C.simge.geri}</button><h2>${ad}</h2>${sag}`;
    el.innerHTML = `<div class="tk2-vitrin"><img class="tk2-foto" src="c/stad/gece-stadi-dortmund.webp" alt=""><div class="tk2-sahne" data-git="forma"><canvas id="tk2-forma" role="img" aria-label="Forman"></canvas><canvas id="tk2-dep" role="img" aria-label="Deplasman forman"></canvas></div><div class="tk2-kimlik"><img id="tk2-arma" alt="Arman" data-git="arma"><div class="tk2-isim" data-git="ad"><b id="tk2-adi" aria-live="polite"></b><span class="tk2-kod"><i aria-hidden="true"></i><span id="tk2-kod"></span></span></div></div><div class="tk2-kucuk" aria-hidden="true"><span>Tabloda</span><img data-km="24" alt=""><img data-km="40" alt=""></div></div>
      <div class="tk2-bas">${bas(`data-kapat aria-label="${yeni ? 'Geri' : 'Vazgeç'}"`, yeni ? 'Takımını kur' : 'Takımı düzenle', '<button class="tk2-bag" type="button" id="tk2-geri" data-tk="geri" disabled>Geri al</button>')}</div>
      <div class="tk2-sekmeler" role="tablist" aria-label="Neyi değiştireceksin">${SEKME.map(([a, ad, yer, sim]) => `<button type="button" role="tab" id="tk2-s-${a}" data-tk="sekme:${a}" aria-controls="${yer.slice(1)}">${sim}<span>${ad}</span></button>`).join('')}</div>
      <div class="tk2-form">
        <section id="tk2-adlar" role="tabpanel" aria-labelledby="tk2-s-ad"><div class="tk2-adlar"><label><span>Takım adı</span><input id="tk2-ad" maxlength="18" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-describedby="tk2-uyari"></label><label><span>Kısa ad</span><input id="tk2-kisa" maxlength="3" autocomplete="off" spellcheck="false" enterkeyhint="done"></label></div><p id="tk2-uyari" role="alert"></p><div id="tk2-tur"></div></section>
        <section id="tk2-renk" role="tabpanel" aria-labelledby="tk2-s-renk" hidden></section><section id="tk2-armalar" role="tabpanel" aria-labelledby="tk2-s-arma" hidden></section><section id="tk2-formalar" role="tabpanel" aria-labelledby="tk2-s-forma" hidden></section>
      </div>
      <div class="tk2-alt"><button class="ana" type="button" id="tk2-kaydet" data-tk="kaydet"><span class="ana-yazi"><span class="ana-ad">${yeni ? 'Kariyere başla' : 'Kaydet'}</span></span><span class="ana-ok">${C.simge.ileri}</span></button></div>
      <div id="tk2-kulup" hidden><div class="tk2-bas">${bas('data-tk="kulupgeri" aria-label="Geri"', 'Gerçek kulüp', '')}</div><div class="tr-ara"><input id="tk2-ara" type="search" autocomplete="off" enterkeyhint="search" placeholder="Kulüp ara" aria-label="Kulüp ara"><select id="tk2-ulke" aria-label="Ülke"><option value="">Bütün ülkeler</option></select></div><div class="cizgili" id="tk2-liste" role="group" aria-label="Kulüpler"></div></div>`;
    document.body.append(el); $('#tk2-ad').value = t.ad; $('#tk2-kisa').value = t.kisa || '';
    el.addEventListener('click', (e) => { if (e.target.closest('[data-kapat]')) { if (kulupAcik) { kulupKat(false); if (!(history.state && history.state.kart)) history.pushState({ kart: 1 }, ''); return; } kapat(); return; }  
      const b = e.target.closest('[data-tk]'), g = b ? null : e.target.closest('[data-git]'); if (b && !b.disabled && t) is(b.dataset.tk); else if (g && t) { if (e.target.id === 'tk2-dep') dep_ = true; else if (e.target.id === 'tk2-forma' && sekme !== 'forma') dep_ = false; if (sekme === g.dataset.git) { sahneYon(); secimler(); } else sekmeAc(g.dataset.git); } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (kulupAcik) kulupKat(false); else kapat(); }
      else if (e.key === 'Enter' && (e.target.id === 'tk2-ad' || e.target.id === 'tk2-kisa')) e.target.blur();  
      else if (e.target.getAttribute('role') === 'tab') { const i = SEKME.findIndex((x) => x[0] === sekme), y = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 3 }[e.key]; if (y === undefined) return; e.preventDefault(); const v = SEKME[(y + 4) % 4][0]; sekmeAc(v); $(`#tk2-s-${v}`).focus({ preventScroll: true }); } });
    el.addEventListener('input', (e) => {
      if (!t) return; const d = e.target;
      if (d.id === 'tk2-ad') { t.ad = d.value; if (!kisaElle) { t.kisa = kisaUret(t.ad); $('#tk2-kisa').value = t.kisa; } onizle('yazi'); if (TUML) adUyar(); else tumYukle().then(() => t && adUyar()); }
      else if (d.id === 'tk2-kisa') { kisaElle = true; t.kisa = d.value.toLocaleUpperCase('tr-TR'); onizle('yazi'); }
      else if (d.dataset.ozel) { if (!d._sak) { d._sak = 1; sakla(); } renkElle = true; t.renk[+d.dataset.ozel] = d.value.toUpperCase(); onizle(); d.closest('label').style.setProperty('--r', d.value); d.closest('label').classList.add('sec'); d.closest('.tk2-palet').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); }
      else if (d.id === 'tk2-boy') { if (!ay) return; if (!d._sak) { d._sak = 1; if (tekerS) ayBitir(); ayBasla(); } ayOyna([0, 0], [0, 0], d.value / 100 / ay.o); }
      else if (d.id === 'tk2-ara') { ara = d.value; kulupler(); } else if (d.id === 'tk2-ulke') { ulke = d.value; kulupler(); }
    });
      for (const o of ['pointerup', 'pointercancel', 'focusout']) el.addEventListener(o, (e) => { if (t && e.target.id === 'tk2-boy' && e.target._sak) { e.target._sak = 0; ayBitir(); } });
    el.addEventListener('change', (e) => { if (!t) return; if (e.target.id === 'tk2-logo') { if (e.target.files[0]) logoAl(e.target.files[0]); return; } if (e.target.id === 'tk2-boy') { if (e.target._sak) { e.target._sak = 0; ayBitir(); } return; } if (e.target.id === 'tk2-ad') { sayfa = 0; armalar(); } if (e.target.dataset.ozel) { armalar(); formalar(); } });
    onizle(); cancelAnimationFrame(bekle); vitrin(true); { const c = kulupCift(); renkAc = kip !== 'yeni' && !CIFT.slice(0, CIFT_N).some(renkAyni) && !(c && tutar(t.renk, c)); }
     
    if (etkin() === 'resim') yol = 'resim'; else if (etkin() === 'tarif' && t.arma) { const T = tarif(), s = Array.from({ length: sayfaSay() }, (_, i) => i).find((i) => sayfaL(i).some((x) => ayniTarif(x, T))); if (s === undefined) yol = 'yap'; else sayfa = s; }
    fmAl();   sekmeAc('ad', true); turCiz(); kulupler(); document.documentElement.classList.add('tk2-acik'); el.getBoundingClientRect(); el.classList.add('acik'); el.querySelector('.geri').focus({ preventScroll: true });
  }
   
  addEventListener('dl-arma', () => { if (el && t) { formaCiz(); depCiz(); } });
  let boyS = 0; addEventListener('resize', () => { if (!el) return; clearTimeout(boyS); boyS = setTimeout(() => { if (el && t) { formaCiz(); depCiz(); adSigdir(); } }, 160); });
  C.takimKur = { ac, kapat, acikMi: () => !!el };
}
