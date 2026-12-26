


import { seritleriBagla } from './secim-seridi.js?v=143066390915068';
import { GECISLER, GECIS_NOT, gecisOku, gecisYaz } from './gecis.js?v=143066390915068';
import {
  KATEGORILER, FAVORI_ENCOK, kacis, maddeKimligi, maddeyiBul,
  tumMaddeler, favorileriOku, favoriCevir, ara,
  sayfaSahibi, kulupVurgusu,
} from './kabuk.js?v=143066390915068';


import { armaKoleksiyonSvg, armalariYukle } from './armakoleksiyon.js?v=143066390915068';
import { sebep as rolSebebi, rolAdi } from './roller.js?v=143066390915068';

let _kbArmaHazir = false;



let _secKat = KATEGORILER[0].kod;
let _secMadde = '';


let _icGezinme = false;

 
const SEKME_IKON = {
  kulup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3 20 6v6c0 4.6-3.2 7.6-8 9-4.8-1.4-8-4.4-8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  merkez: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  kadro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.5 3-5.5 6-5.5s5.4 2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.6.2 4.4 2 5 5"/></svg>',
  lig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M10 14h4l1 6H9z"/></svg>',
  transfer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>',
  atolye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z"/></svg>',
};


const KISAYOLSUZ = '(max-width: 1060px)';

 
const DIGER_HTML = '<div class="kb-diger" hidden>'
  + '<button type="button" class="kb-diger-dugme" aria-expanded="false">'
  + '<span class="kb-diger-yazi">Diğer</span> <span class="kb-diger-say">0</span>'
  + '<span class="kb-ok" aria-hidden="true"></span></button>'
  + '<div class="kb-diger-menu" hidden></div></div>';
const ARAMA_IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

 
export function kabukSecimi() { return { kat: _secKat, madde: _secMadde, kirpikDuzeltme: _kirpikDuzeltme }; }
let _kirpikDuzeltme = 0;



export const TEMALAR = ['gece-stadi', 'gece-sahasi', 'komur', 'beyaz-saha'];    
const AY_TEMA = 'dunyaligi.tema';

export function temayiOku() {
  try {
     
    if (localStorage.getItem('dunyaligi.temaSurum') !== '2') { localStorage.setItem('dunyaligi.temaSurum', '2'); localStorage.setItem(AY_TEMA, TEMALAR[0]); }
    const t = localStorage.getItem(AY_TEMA);
    return TEMALAR.indexOf(t) >= 0 ? t : TEMALAR[0];
  } catch (e) { return TEMALAR[0]; }
}



export const KIPLER = ['sahip', 'yonetici', 'menajer'];    
const AY_KIP = 'dunyaligi.kip';

export function kipiOku() {
  try {
    const k = localStorage.getItem(AY_KIP);
    return KIPLER.indexOf(k) >= 0 ? k : KIPLER[0];
  } catch (e) { return KIPLER[0]; }
}

 
export const LIDER_SAYFALARI = ['baskan', 'yonetim'];
export function liderMi(kip) { return kip === 'sahip' || kip === 'yonetici'; }

export function kipiUygula(ad) {
  const k = KIPLER.indexOf(ad) >= 0 ? ad : KIPLER[0];
  document.documentElement.setAttribute('data-kip', k);
  try { localStorage.setItem(AY_KIP, k); } catch (e) {   }
  try { idariEylemleriTazele(); } catch (e) { console.error('kipTazele:', e); }
  return k;
}



const IDARI = [
  ['#btnLigKur', 'ligKur'], ['#btnHemenOyna', 'ligKur'], ['#btnDraftBasla', 'draftBaslat'], ['#btnDunyaKur', 'digerLigler'], ['#btnBuyukLig', 'digerLigler'],
  ['#btnKuralKaydet', 'kuralDegistir'], ['#btnKuralSifirla', 'kuralDegistir'], ['#btnLigSil', 'ligSil'],
];



const AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz',
                 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export function haftaTarihi(sezon, hafta) {
  

  const yil = parseInt(String(sezon).slice(0, 4), 10) || 2026;
  const d = new Date(yil, 7, 1);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  d.setDate(d.getDate() + (Math.max(1, Number(hafta) || 1) - 1) * 7);
  return d;
}



export function devamiTazele(durum) {
  const dugme = document.querySelector('#btnDevam');
  if (!dugme) return;
  const ust = document.querySelector('.kb-tarih-ust');
  const alt = document.querySelector('.kb-tarih-alt');
  const asil = document.querySelector('#btnHafta');
  const yazi = dugme.querySelector('.kb-devam-yazi');
  if (!durum || !durum.varMi || !asil) {
    dugme.disabled = true;
    if (yazi) yazi.textContent = 'Devam';
    if (ust) ust.innerHTML = '&mdash;';
    if (alt) alt.textContent = 'Lig yok';
    dugme.setAttribute('title', 'Önce bir lig kur.');
    return;
  }
  const bitti = !!asil.disabled;
  dugme.disabled = bitti;
  const t = haftaTarihi(durum.sezon, durum.hafta);
  if (ust) {
    ust.textContent = t.getDate() + ' ' + AY_KISA[t.getMonth()]
      + ' ' + t.getFullYear();
  }
  if (alt) {
    alt.textContent = bitti
      ? 'Sezon bitti'
      : GUN_KISA[t.getDay()] + ' 16:00 \u00b7 ' + durum.hafta + '/'
        + durum.toplam + '. hafta';
  }
  if (yazi) yazi.textContent = bitti ? 'Sezon bitti' : 'Devam';
  dugme.setAttribute('title',
    bitti ? 'Sezon tamamlandı.' : durum.hafta + '. haftayı oynat');
}

export function idariEylemleriTazele() {
  const kip = document.documentElement.getAttribute('data-kip') || 'sahip';
  for (const [sec, eylem] of IDARI) {
    const d = document.querySelector(sec);
    if (!d) continue;
    const neden = rolSebebi(kip, eylem);
     
    if (neden) { if (!d.disabled) d.dataset.rolKapali = '1'; d.disabled = true; d.setAttribute('title', neden); d.setAttribute('aria-describedby', 'kipNotu'); }
    else { if (d.dataset.rolKapali) { d.disabled = false; delete d.dataset.rolKapali; } d.removeAttribute('title'); d.removeAttribute('aria-describedby'); }
  }
  const not = document.querySelector('#kipNotu');
  if (not) { not.textContent = kip === 'sahip' ? '' : rolAdi(kip) + ' rolündesin: ' + rolSebebi(kip, 'ligKur') + ' Rolü ligi kuran belirler.'; not.hidden = kip === 'sahip'; }
   
  for (const s of LIDER_SAYFALARI) { const n = document.querySelector('nav button[data-sayfa="' + s + '"]'); if (n) n.hidden = !liderMi(kip); }
  try { const kk = document.querySelector('.kb'); if (kk) altSekmeyiCiz(kk); } catch (e) {   }
  try { if (typeof window.__yonetimiTazele === 'function') window.__yonetimiTazele(); } catch (e) { console.error('yonetimTazele:', e); }
}

export const YOGUNLUKLAR = ['rahat', 'dengeli', 'sikisik'];
const AY_YOGUNLUK = 'dunyaligi.yogunluk';

export function yogunlugaOku() {
  try {
    const y = localStorage.getItem(AY_YOGUNLUK);
    return YOGUNLUKLAR.indexOf(y) >= 0 ? y : YOGUNLUKLAR[0];
  } catch (e) { return YOGUNLUKLAR[0]; }
}

 
export function yogunluguUygula(ad) {
  const y = YOGUNLUKLAR.indexOf(ad) >= 0 ? ad : YOGUNLUKLAR[0];
  document.documentElement.setAttribute('data-yogunluk', y);
  try { localStorage.setItem(AY_YOGUNLUK, y); } catch (e) {   }
  return y;
}

export function temayiUygula(ad) {
  const t = TEMALAR.indexOf(ad) >= 0 ? ad : TEMALAR[0];
  document.documentElement.setAttribute('data-tema', t);
   
  try { const m = document.querySelector('meta[name="theme-color"]'); const z = getComputedStyle(document.documentElement).getPropertyValue('--t-0').trim(); if (m && z) m.setAttribute('content', z); } catch (e) {   }
  try { localStorage.setItem(AY_TEMA, t); } catch (e) {   }
  return t;
}

 
function eskiDugme(sayfa) {
  return document.querySelector('nav.yl-nav button[data-sayfa="' + sayfa + '"]');
}



export function maddeyeGit(madde) {
  if (!madde) return false;
  const d = eskiDugme(madde.sayfa);
  if (!d) return false;
  d.click();                                    
  if (!madde.hedef) return true;
  const h = document.getElementById(madde.hedef);
  if (!h) return true;
  try { if (window.__kadroGorunumunuAc) window.__kadroGorunumunuAc(madde.hedef); } catch (e) { console.error('kadroGorunumu:', e); }    
  try { if (window.__transferGorunumunuAc) window.__transferGorunumunuAc(madde.hedef); } catch (e) { console.error('transferGorunumu:', e); }
   
  const det = h.closest && h.closest('details');
  if (det && !det.open) det.open = true;
  if (h.tagName === 'DETAILS' && !h.open) h.open = true;
  try { h.scrollIntoView({ block: 'start', behavior: (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth' }); }
  catch (e) { h.scrollIntoView(); }
  return true;
}

 
function maddeKapaliMi(madde) {
  const hedef = madde && madde.hedef ? document.getElementById(madde.hedef) : null;
   
  if (hedef && /^(kadromKart|havuzKart|dizilisKart|antrenmanKart)$/.test(hedef.id) && window.__kadroGorunumunuAc) return !!hedef.hidden;
  if (hedef && /^(transferKart|waiverKart|serbestTarama|transferGecmisKart)$/.test(hedef.id) && window.__transferAcikMi) return !window.__transferAcikMi(hedef.id);
  return !!(hedef && (hedef.hidden || getComputedStyle(hedef).display === 'none'));
}

 
function sekmeleriIsaretle() {
  document.querySelectorAll('.kb-sekme, .kb-mobil-sekme').forEach(b => {
    if (b.dataset.kat === _secKat) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  });
}

 
function altSekmeyiCiz(kap) {
  const kutu = kap.querySelector('.kb-altsekme');
  const liste = kap.querySelector('.kb-altsekme-liste');
  if (!kutu || !liste) return;
  const menu = kutu.querySelector('.kb-diger-menu');
  if (menu) menu.innerHTML = '';
  const kat = KATEGORILER.find(k => k.kod === _secKat) || KATEGORILER[0];
  kutu.setAttribute('aria-label', kat.ad + ' ekranları');
  const lider = liderMi(document.documentElement.getAttribute('data-kip') || kipiOku());
  let bolumBasi = false;
  liste.innerHTML = kat.maddeler.map((m, i) => {
    if (m.lider && !lider) return '';    
    const kimlik = maddeKimligi(kat.kod, m.ad);
    const secili = kimlik === _secMadde;
    const bas = m.lider && !bolumBasi; if (bas) bolumBasi = true;
    return '<div class="kb-menu-satir' + (secili ? ' secili' : '') + (bas ? ' kb-lider-bas' : '') + (m.lider ? ' kb-lider' : '') + '" data-sira="' + i + '">'
      + '<button type="button" class="kb-menu-git" data-kimlik="' + kacis(kimlik) + '"'
      + (secili ? ' aria-current="page"' : '') + '>' + kacis(m.ad) + '</button>'
      + '<button type="button" class="kb-menu-yildiz" data-yildiz="' + kacis(kimlik)
      + '" aria-pressed="false" aria-label="' + kacis(m.ad)
      + ' kısayolunu ekle veya kaldır" title="Kısayollara ekle veya çıkar">★</button>'
      + '</div>';
  }).join('');
  erisimiTazele(kutu);
  yildizlariTazele(kap);
}



function geriAl(liste, diger) {
  if (!liste || !diger) return [];
  const menu = diger.querySelector('.kb-diger-menu');
  const ogeler = [...liste.children, ...(menu ? [...menu.children] : [])]
    .filter(o => o.dataset && o.dataset.sira != null)
    .sort((a, b) => Number(a.dataset.sira) - Number(b.dataset.sira));
  ogeler.forEach(o => liste.appendChild(o));
  if (menu) menu.hidden = true;
  const d = diger.querySelector('.kb-diger-dugme');
  if (d) d.setAttribute('aria-expanded', 'false');
  diger.hidden = true;
  return ogeler;
}

function sigdir(liste, diger, pay) {
  const ogeler = geriAl(liste, diger);
  if (!ogeler.length || liste.scrollWidth <= liste.clientWidth + 1) return 0;
  diger.hidden = false;                         
  const W = liste.clientWidth - (pay || 0);
  const ara = parseFloat(getComputedStyle(liste).columnGap) || 0;
  const w = ogeler.map(o => o.getBoundingClientRect().width);
  const s = ogeler.findIndex(o => o.classList.contains('secili'));
  let top = 0, k = 0;
  while (k < ogeler.length && top + w[k] + (k ? ara : 0) <= W) { top += w[k] + (k ? ara : 0); k++; }
  const gorunur = ogeler.slice(0, k);
  if (s >= k) {
     
    let t = top;
    while (gorunur.length && t + ara + w[s] > W) {
      const son = gorunur.pop();
      t -= w[ogeler.indexOf(son)] + ara;
    }
    gorunur.push(ogeler[s]);
  }
  const menu = diger.querySelector('.kb-diger-menu');
  const tasan = ogeler.filter(o => gorunur.indexOf(o) < 0);
  tasan.forEach(o => menu.appendChild(o));
  const say = diger.querySelector('.kb-diger-say');
  if (say) say.textContent = String(tasan.length);
  const d = diger.querySelector('.kb-diger-dugme');
  if (d) d.setAttribute('aria-label', 'Diğer: ' + tasan.length + ' öğe daha');
  return tasan.length;
}

 
function yerlesimiKur(kap) {
  const alt = kap.querySelector('.kb-alt');
  if (!alt || getComputedStyle(alt).display === 'none') return;
  const altListe = kap.querySelector('.kb-altsekme-liste');
  const altDiger = kap.querySelector('.kb-altsekme > .kb-diger');
  const fav = kap.querySelector('.kb-favori-serit');
  const favListe = kap.querySelector('.kb-favori-liste');
  const favDiger = kap.querySelector('.kb-favori-serit > .kb-diger');
  geriAl(altListe, altDiger);
  geriAl(favListe, favDiger);
  if (fav && favListe && favDiger && getComputedStyle(fav).display !== 'none') {
    

    const st = getComputedStyle(alt);
    const satirW = alt.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
    const bosluk = parseFloat(st.columnGap) || 0;
    const izin = Math.max(satirW * 0.36, satirW - altListe.scrollWidth - bosluk - 52);
    fav.style.maxWidth = Math.floor(izin) + 'px';
    sigdir(favListe, favDiger, 0);
  }
  

  const dar = typeof matchMedia === 'function' && matchMedia(KISAYOLSUZ).matches;
  if (altListe && altDiger) sigdir(altListe, altDiger, dar ? 0 : 44);
  

  kirpigiTemizle(altListe, altDiger);
  kirpigiTemizle(favListe, favDiger);
}

function kirpigiTemizle(liste, diger) {
  if (!liste || !diger) return;
  const menu = diger.querySelector('.kb-diger-menu');
  let koruma = 20;
  while (koruma-- > 0 && liste.scrollWidth > liste.clientWidth + 1) {
    const adaylar = [...liste.children].filter(o => o.dataset && o.dataset.sira != null
      && !o.classList.contains('secili'));
    const son = adaylar[adaylar.length - 1];
    if (!son || !menu) return;
    _kirpikDuzeltme++;                
    diger.hidden = false;
    const sonraki = [...menu.children].find(m => Number(m.dataset.sira) > Number(son.dataset.sira));
    menu.insertBefore(son, sonraki || null);
    const say = diger.querySelector('.kb-diger-say');
    if (say) say.textContent = String(menu.children.length);
    const d = diger.querySelector('.kb-diger-dugme');
    if (d) d.setAttribute('aria-label', 'Diğer: ' + menu.children.length + ' öğe daha');
  }
}

function digerleriKapa(kap) {
  kap.querySelectorAll('.kb-diger-menu').forEach(m => { m.hidden = true; });
  kap.querySelectorAll('.kb-diger-dugme').forEach(d => d.setAttribute('aria-expanded', 'false'));
}



export function kabukMaddesiniIsaretle(katKod, maddeAd) {
  const kap = document.querySelector('.kb');
  const kat = KATEGORILER.find(x => x.kod === katKod);
  if (!kap || !kat || !(kat.maddeler || []).some(m => m.ad === maddeAd)) return false;
  const kimlik = maddeKimligi(kat.kod, maddeAd);
  if (_secKat === kat.kod && _secMadde === kimlik) return true;
  _secKat = kat.kod; _secMadde = kimlik;
  kabuguCiz(kap);
  return true;
}

function kabuguCiz(kap) {
  sekmeleriIsaretle();
  altSekmeyiCiz(kap);
  yerlesimiKur(kap);
}

 
function kabuktanGit(kap, b) {
  if (!b) return false;
  _secKat = b.kategori.kod;
  _secMadde = b.kimlik;
  _icGezinme = true;
  let oldu = false;
  try { oldu = maddeyeGit(b.madde); } finally { _icGezinme = false; }
  kabuguCiz(kap);
  return oldu;
}



function sekmeyeGit(kap, kod) {
  const kat = KATEGORILER.find(k => k.kod === kod);
  if (!kat) return;
  const m = kat.maddeler.find(x => !maddeKapaliMi(x));
  if (m) { kabuktanGit(kap, maddeyiBul(maddeKimligi(kat.kod, m.ad))); return; }
  _secKat = kat.kod;
  _secMadde = '';
  kabuguCiz(kap);
}



function erisimiTazele(kat) {
  let degisti = false;
  kat.querySelectorAll('.kb-menu-git').forEach(g => {
    const b = maddeyiBul(g.dataset.kimlik);
    const satir = g.closest('.kb-menu-satir');
    if (!b || !satir) return;
    

    const kapali = maddeKapaliMi(b.madde);
    if (g.disabled !== kapali) degisti = true;
    g.disabled = kapali;
    g.setAttribute('aria-disabled', kapali ? 'true' : 'false');
    satir.classList.toggle('kapali', kapali);
    let not = satir.querySelector('.kb-menu-not');
    if (kapali) {
      if (!not) {
        not = document.createElement('span');
        not.className = 'kb-menu-not';
        satir.appendChild(not);
      }
       
      not.innerHTML = '<span class="kb-menu-not-uzun">şu an </span>kapalı';
      g.title = 'Bu bölüm şu an bu ekranda görünmüyor; oyunun durumuna göre açılır.';
    } else {
      if (not) not.remove();
      g.title = '';
    }
  });
  return degisti;
}

function yildizlariTazele(kap) {
  const l = favorileriOku();
  kap.querySelectorAll('.kb-menu-yildiz').forEach(y => {
    const acik = l.indexOf(y.dataset.yildiz) >= 0;
    y.setAttribute('aria-pressed', acik ? 'true' : 'false');
    y.classList.toggle('acik', acik);
  });
}

function favorileriCiz(kap) {
  const serit = kap.querySelector('.kb-favori-liste');
  if (!serit) return;
  const liste = favorileriOku();
  if (!liste.length) {
    serit.innerHTML = '<span class="kb-favori-bos">Kısayol yok — '
      + 'bir ekranı açıp yanındaki yıldıza bas.</span>';
    return;
  }
  const menu = kap.querySelector('.kb-favori-serit .kb-diger-menu');
  if (menu) menu.innerHTML = '';
  const lider = liderMi(document.documentElement.getAttribute('data-kip') || kipiOku());
  serit.innerHTML = liste.map((k, i) => {
    const b = maddeyiBul(k);
    if (!b || (b.madde.lider && !lider)) return '';    
    return '<button type="button" class="kb-favori" data-sira="' + i + '" data-kimlik="'
      + kacis(k) + '">' + kacis(b.madde.ad) + '</button>';
  }).join('');
}

function aramaCiz(kap, sorgu) {
  const kutu = kap.querySelector('.kb-arama-sonuc');
  if (!kutu) return;
  if (!String(sorgu || '').trim()) { kutu.hidden = true; kutu.innerHTML = ''; return; }
  const lider = liderMi(document.documentElement.getAttribute('data-kip') || kipiOku());
   
  const s = ara(sorgu, 10).filter(x => lider || x.tur !== 'ekran' || !((maddeyiBul(x.kimlik) || {}).madde || {}).lider);
  if (!s.length) {
    kutu.hidden = false;
    kutu.innerHTML = '<p class="kb-arama-bos">' + (String(sorgu).trim().length < 3 ? 'En az üç harf yaz: ekran, takım ya da oyuncu adı.' : 'Sonuç yok. Ekran, takım ya da oyuncu adını deneyebilirsin.') + '</p>';
    return;
  }
  const etiket = { ekran: 'Ekran', takim: 'Takım', oyuncu: 'Oyuncu' };
  kutu.hidden = false;
  const kapaliMi = x => { if (x.tur !== 'ekran') return false; try { const b = maddeyiBul(x.kimlik); return !!(b && maddeKapaliMi(b.madde)); } catch (e) { return false; } };    
  kutu.innerHTML = s.map(x =>
    '<button type="button" class="kb-sonuc"' + (kapaliMi(x) ? ' disabled' : '') + ' data-sayfa="' + kacis(x.sayfa || '')
    + '" data-hedef="' + kacis(x.hedef || '') + '"' + (x.oyuncu ? ' data-oyuncu="' + kacis(x.oyuncu) + '"' : '') + '>'
    + '<span class="kb-sonuc-tur">' + kacis(etiket[x.tur] || x.tur) + '</span>'
    + '<span class="kb-sonuc-ad">' + kacis(x.ad) + '</span>'
    + '<span class="kb-sonuc-alt">' + kacis((x.alt || '') + (kapaliMi(x) ? ' · şu an kapalı' : '')) + '</span>'
    + '</button>').join('');
}



export function basligiTazele(kapDisari) {
  const kap = kapDisari || document.querySelector('.kb');
  if (!kap) return null;
  const oku = a => {
    try { const h = localStorage.getItem(a); return h ? JSON.parse(h) : null; }
    catch (e) { return null; }
  };
  const lig = oku('dunyaligi.lig');
  const takim = oku('dunyaligi.takim');
  const ben = lig && Array.isArray(lig.takimlar)
    ? lig.takimlar.find(t => t && t.id === 'ben') : null;
  const ad = (ben && ben.ad) || (takim && takim.ad) || 'Dünya Ligi';

  const kulupE = kap.querySelector('.kb-kulup');
  if (kulupE) { kulupE.textContent = ad; kulupE.title = ad; }
   
  const markaE = kap.querySelector('.kb-marka');
  if (markaE) markaE.title = ad + ' — kulüp sayfası';

  

  try {
    const r1 = (ben && ben.renk1) || (takim && takim.renk1) || '';
    const r2 = (ben && ben.renk2) || (takim && takim.renk2) || '';
    const zm = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(getComputedStyle(kap).backgroundColor || '');
    const zemin = zm ? [Number(zm[1]), Number(zm[2]), Number(zm[3])] : null;
    const vurgu = kulupVurgusu(r1, r2, zemin);
    if (vurgu) kap.style.setProperty('--kb-kulup', vurgu);
    else kap.style.removeProperty('--kb-kulup');
     
    if (r1) kap.style.setProperty('--kb-renk1', r1); else kap.style.removeProperty('--kb-renk1');
    if (r2) kap.style.setProperty('--kb-renk2', r2); else kap.style.removeProperty('--kb-renk2');
    const mobil = document.querySelector('.kb-mobil');
    if (mobil) {
      if (vurgu) mobil.style.setProperty('--kb-kulup', vurgu);
      else mobil.style.removeProperty('--kb-kulup');
    }
  } catch (e) {   }

  const donemE = kap.querySelector('.kb-donem');
  if (donemE) {
    const p = [];
    if (lig && lig.sezon) p.push(String(lig.sezon));
    if (lig && Number.isFinite(Number(lig.oynananHafta))) {
       
      const top = Array.isArray(lig.fikstur) ? lig.fikstur.length : 0, oyn = Number(lig.oynananHafta);
      p.push(top > 0 && oyn >= top ? 'sezon bitti' : (oyn + 1) + '. hafta');
    }
    donemE.textContent = p.join(' · ');
  }

  const durumE = kap.querySelector('.kb-durum');
  if (durumE) {
    if (!lig) durumE.textContent = 'Lig kurulmadı';
    else {
      const n = Array.isArray(lig.takimlar) ? lig.takimlar.length : 0;
      const m = Array.isArray(lig.sonuclar) ? lig.sonuclar.length : 0;
      durumE.textContent = n + ' takım · ' + m + ' maç';
    }
  }

   
  const takimNesnesi = ben || takim;
  const armaKabi = kap.querySelector('.kb-marka-arma');
  if (armaKabi && _kbArmaHazir && takimNesnesi) {
    let svg = '';
    try { svg = armaKoleksiyonSvg(takimNesnesi, 32) || ''; }
    catch (e) { svg = ''; }
    if (svg) {
      armaKabi.innerHTML = svg;
      armaKabi.classList.add('armali');
      armaKabi.style.background = 'transparent';
      armaKabi.style.borderColor = 'transparent';
      const donem2 = kap.querySelector('.kb-donem');
      if (donem2) {   }
      return { ad: ad };
    }
  }
   
  const armaE = kap.querySelector('.kb-marka-arma');
  if (armaE) {
    const r1 = (ben && ben.renk1) || (takim && takim.renk1);
    const r2 = (ben && ben.renk2) || (takim && takim.renk2);
    if (r1) armaE.style.background = r1;
    if (r2) armaE.style.borderColor = r2;
    armaE.textContent = String(ad).trim().charAt(0).toLocaleUpperCase('tr');
    if (r2) armaE.style.color = r2;
  }
  return { ad: ad };
}



export function capalariDenetle(belge) {
  const b = belge || document;
  const eksik = [];
  for (const x of tumMaddeler()) {
    if (!x.madde.hedef) continue;
    if (!b.getElementById(x.madde.hedef)) eksik.push(x.kimlik + ' -> #' + x.madde.hedef);
  }
  if (eksik.length) console.error('KABUK: menude olmayan capa var:', eksik.join(', '));
  return { eksik: eksik, toplam: tumMaddeler().filter(x => x.madde.hedef).length };
}



export function kabuguKur() {
  const nav = document.querySelector('nav.yl-nav');
  if (!nav || document.querySelector('.kb')) return null;

  const kap = document.createElement('header');
  

  kap.className = 'kb y-oyun-kabuk';
  kap.setAttribute('data-yg-stages', 'kabuk');
  kap.innerHTML =
    '<div class="kb-ust">'
    + '<button type="button" class="kb-marka" aria-label="Kulüp sayfasına git">'
    + '<span class="kb-marka-arma" aria-hidden="true"></span>'
    + '<span class="kb-marka-yazi"><b class="kb-kulup">Dünya Ligi</b>'
    + '<small class="kb-donem"></small></span></button>'
    

    + '<div class="kb-sekmeler" role="navigation" aria-label="Oyun bölümleri">'
    + KATEGORILER.map(k =>
        '<button type="button" class="kb-sekme" data-kat="' + kacis(k.kod) + '">'
        + (SEKME_IKON[k.kod] || '') + '<span class="kb-sekme-ad">' + kacis(k.ad) + '</span>'
        + '</button>').join('')
    + '</div>'
    + '<div class="kb-arama">'
    + '<span class="kb-arama-ikon" aria-hidden="true">' + ARAMA_IKON + '</span>'
    + '<input type="search" class="kb-arama-girdi" autocomplete="off" '
    + 'placeholder="Ara: ekran, takım, oyuncu" aria-label="Oyun içinde ara">'
    + '<div class="kb-arama-sonuc" hidden aria-label="Arama sonuçları"></div>'
    + '</div>'
    + '<div class="kb-durum" role="status"></div>'
    

    + '<div class="kb-ayar">'
    + '<button type="button" class="kb-ayar-dugme" aria-expanded="false" '
    + 'aria-label="Görünüm ayarları" '
    + 'title="Görünüm ayarları">'
    + '<span aria-hidden="true">&#9881;</span></button>'
    + '<div class="kb-ayar-panel" hidden>'
    + '<div class="kb-tema">'
    + '<label class="kb-tema-etiket" for="kbTema">Renk</label>'
    + '<select id="kbTema" class="kb-tema-sec">'
    + '<option value="gece-stadi">Mavi Gece Stadı</option>'
    + '<option value="gece-sahasi">Gece Sahası</option>'
    + '<option value="komur">Kömür</option>'
    + '<option value="beyaz-saha">Beyaz Saha</option>'
    + '</select></div>'
    

    + '<div class="kb-tema">'
    + '<label class="kb-tema-etiket" for="kbYogunluk">Sıklık</label>'
    + '<select id="kbYogunluk" class="kb-tema-sec">'
    + '<option value="rahat">Rahat</option>'
    + '<option value="dengeli">Dengeli</option>'
    + '<option value="sikisik">Sıkışık</option>'
    + '</select></div>'
    + '<div class="kb-tema">'
    + '<label class="kb-tema-etiket" for="kbYayin">Maç yayını</label>'
    + '<select id="kbYayin" class="kb-tema-sec">'
    + '<option value="acik">Göster</option>'
    + '<option value="kapali">Gösterme</option>'
    + '</select></div>'
    + '<div class="kb-tema">'
    + '<label class="kb-tema-etiket" for="kbGecis">Hafta geçişi</label>'
    + '<select id="kbGecis" class="kb-tema-sec" aria-describedby="kbGecisNot">' + GECISLER.map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join('') + '</select></div>'
    + '<p class="kb-ayar-not" id="kbGecisNot"></p>'
     
    + '</div></div>'
    

    + '<div class="kb-devam-kutu">'
    + '<div class="kb-tarih"><b class="kb-tarih-ust">&mdash;</b>'
    + '<small class="kb-tarih-alt">Lig yok</small></div>'
    + '<button type="button" id="btnDevam" class="kb-devam" disabled>'
    + '<span class="kb-devam-yazi">Devam</span>'
    + '<span class="kb-devam-ok" aria-hidden="true">&raquo;</span></button>'
    + '</div>'
    + '</div>'
     
    + '<div class="kb-alt">'
    + '<div class="kb-altsekme" role="navigation" aria-label="Ekranlar">'
    + '<div class="kb-altsekme-liste"></div>'
    + DIGER_HTML
    + '</div>'
    + '<div class="kb-favori-serit"><span class="kb-favori-etiket">Kısayollar</span>'
    + '<div class="kb-favori-liste"></div>'
    + DIGER_HTML
    + '</div>'
    + '</div>';

  nav.parentNode.insertBefore(kap, nav);
  nav.classList.add('kb-eski-nav');         

  

  const gosterge = document.getElementById('kayitGostergesi');
  const ayarKutusu = kap.querySelector('.kb-ayar');
  if (gosterge && ayarKutusu) ayarKutusu.parentNode.insertBefore(gosterge, ayarKutusu);

  

  const mobil = document.createElement('div');
  mobil.className = 'kb-mobil';
  mobil.setAttribute('role', 'navigation');
  mobil.setAttribute('aria-label', 'Oyun bölümleri');
  mobil.innerHTML = KATEGORILER.map(k =>
    '<button type="button" class="kb-mobil-sekme" data-kat="' + kacis(k.kod) + '">'
    + (SEKME_IKON[k.kod] || '') + '<span>' + kacis(k.ad) + '</span></button>').join('');
  document.body.appendChild(mobil);
  mobil.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.kb-mobil-sekme');
    if (b) sekmeyeGit(kap, b.dataset.kat);
  });

  

  nav.addEventListener('click', e => {
    if (_icGezinme) return;
    const d = e.target.closest && e.target.closest('button[data-sayfa]');
    if (!d) return;
    const s = sayfaSahibi(d.dataset.sayfa);
    if (s) { _secKat = s.kat; _secMadde = s.kimlik; }
    kabuguCiz(kap);
  });

  kap.addEventListener('click', e => {
    const t = e.target;
    if (!t || !t.closest) return;

    if (t.closest('.kb-marka')) {
      const d = eskiDugme('takim'); if (d) d.click(); return;
    }

    const sekme = t.closest('.kb-sekme');
    if (sekme) { sekmeyeGit(kap, sekme.dataset.kat); return; }

    const digerD = t.closest('.kb-diger-dugme');
    if (digerD) {
      const menu = digerD.parentNode.querySelector('.kb-diger-menu');
      const acikti = menu && !menu.hidden;
      digerleriKapa(kap);
      if (menu && !acikti) { menu.hidden = false; digerD.setAttribute('aria-expanded', 'true'); }
      return;
    }

    const yildiz = t.closest('.kb-menu-yildiz');
    if (yildiz) {
      const r = favoriCevir(yildiz.dataset.yildiz);
       
      yildiz.title = r.doldu
        ? 'Kısayol listesi dolu (en çok ' + FAVORI_ENCOK + ').' : 'Kısayollara ekle veya çıkar';
      yildizlariTazele(kap);
      favorileriCiz(kap);
      yerlesimiKur(kap);
      return;
    }

    const git = t.closest('.kb-menu-git');
    if (git) { kabuktanGit(kap, maddeyiBul(git.dataset.kimlik)); return; }

    const fav = t.closest('.kb-favori');
    if (fav) { kabuktanGit(kap, maddeyiBul(fav.dataset.kimlik)); return; }

    const sonuc = t.closest('.kb-sonuc');
    if (sonuc) {
      const hedef = sonuc.dataset.hedef || '';
      if (sonuc.dataset.oyuncu && typeof window.__oyuncuKarti === 'function' && window.__oyuncuKarti(sonuc.dataset.oyuncu)) {
        const g0 = kap.querySelector('.kb-arama-girdi'); if (g0) g0.value = '';
        aramaCiz(kap, ''); return;
      }
      

      const esles = hedef ? tumMaddeler().find(x => x.madde.hedef === hedef) : null;
      if (esles) kabuktanGit(kap, maddeyiBul(esles.kimlik));
      else maddeyeGit({ sayfa: sonuc.dataset.sayfa, hedef: hedef || undefined });
      const g = kap.querySelector('.kb-arama-girdi');
      if (g) g.value = '';
      aramaCiz(kap, '');
      return;
    }
  });

   
  const aramaKutusu = kap.querySelector('.kb-arama');
  const sonucKutusu = kap.querySelector('.kb-arama-sonuc');
  const sonuclariKapa = () => { if (sonucKutusu) { sonucKutusu.hidden = true; sonucKutusu.innerHTML = ''; } };
  document.addEventListener('click', e => {
    if (aramaKutusu && !aramaKutusu.contains(e.target)) sonuclariKapa();
    if (!(e.target && e.target.closest && e.target.closest('.kb-diger'))) digerleriKapa(kap);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    sonuclariKapa();
    digerleriKapa(kap);
  });

   
  const altSatir = kap.querySelector('.kb-alt');
  if (altSatir && typeof ResizeObserver === 'function') {
    let kare = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(kare);
      kare = requestAnimationFrame(() => yerlesimiKur(kap));
    }).observe(altSatir);
  }
   
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => yerlesimiKur(kap)); }
  catch (e) {   }

  const girdi = kap.querySelector('.kb-arama-girdi');
  if (girdi) {
     
    let aramaZaman = null;
    girdi.addEventListener('input', () => { clearTimeout(aramaZaman); aramaZaman = setTimeout(() => aramaCiz(kap, girdi.value), 140); });
    girdi.addEventListener('focus', () => aramaCiz(kap, girdi.value));
  }

   
  const ayarD = kap.querySelector('.kb-ayar-dugme');
  const ayarP = kap.querySelector('.kb-ayar-panel');
  if (ayarD && ayarP) {
    const ayariKapa = () => {
      ayarP.hidden = true;
      ayarD.setAttribute('aria-expanded', 'false');
    };
    ayarD.addEventListener('click', e => {
      e.stopPropagation();
      const acik = !ayarP.hidden;
      ayarP.hidden = acik;
      ayarD.setAttribute('aria-expanded', acik ? 'false' : 'true');
    });
    document.addEventListener('click', e => {
      if (!ayarP.hidden && !ayarP.contains(e.target) && e.target !== ayarD) ayariKapa();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !ayarP.hidden) { ayariKapa(); ayarD.focus(); }
    });
  }

  

  const devamD = kap.querySelector('#btnDevam');
  if (devamD) devamD.addEventListener('click', () => {
    const asil = document.querySelector('#btnHafta');
    if (asil && !asil.disabled) asil.click();
  });

  const temaSec = kap.querySelector('#kbTema');
  if (temaSec) {
    temaSec.value = temayiUygula(temayiOku());
     
    temaSec.addEventListener('change', () => { temayiUygula(temaSec.value); basligiTazele(kap); });
  }
  const yogSec = kap.querySelector('#kbYogunluk');
  if (yogSec) {
    yogSec.value = yogunluguUygula(yogunlugaOku());
    yogSec.addEventListener('change', () => yogunluguUygula(yogSec.value));
  }
  const yayinSec = kap.querySelector('#kbYayin');
  if (yayinSec) {
    try { yayinSec.value = localStorage.getItem('dunyaligi.yayin') === 'kapali' ? 'kapali' : 'acik'; } catch (e) { yayinSec.value = 'acik'; }
    yayinSec.addEventListener('change', () => { try { localStorage.setItem('dunyaligi.yayin', yayinSec.value); } catch (e) {   } });
  }
  const gecisSec = kap.querySelector('#kbGecis');
  if (gecisSec) {
    const not = kap.querySelector('#kbGecisNot'), goster = k => { gecisSec.value = k; if (not) not.textContent = GECIS_NOT[k]; };
    goster(gecisOku()); gecisSec.addEventListener('change', () => goster(gecisYaz(gecisSec.value)));
  }
   
  try { if (!localStorage.getItem('dunyaligi.kipGoc15')) { localStorage.setItem('dunyaligi.kipGoc15', '1'); if (kipiOku() !== 'sahip') localStorage.setItem(AY_KIP, 'sahip'); } } catch (e) {   }
  kipiUygula(kipiOku());
  seritleriBagla(kap);    

  

  const acikSayfa = document.querySelector('.sayfa.acik');
  const ilkSayfa = acikSayfa && acikSayfa.id ? acikSayfa.id.replace(/^sayfa-/, '') : 'portal';
  const s0 = sayfaSahibi(ilkSayfa);
  if (s0) { _secKat = s0.kat; _secMadde = s0.kimlik; }

  

  const alan = document.querySelector('main.dunya-ligi') || document.querySelector('main');
  if (alan && typeof MutationObserver === 'function') {
    let bekliyor = false;
    const gozcu = new MutationObserver(() => {
      if (bekliyor) return;
      bekliyor = true;
      setTimeout(() => {
        bekliyor = false;
        const kutu = kap.querySelector('.kb-altsekme');
        if (kutu && erisimiTazele(kutu)) yerlesimiKur(kap);   
      }, 60);
    });
    gozcu.observe(alan, { subtree: true, childList: true, attributes: true,
                          attributeFilter: ['hidden', 'style', 'class', 'open'] });
  }

  favorileriCiz(kap);           
  kabuguCiz(kap);
  basligiTazele(kap);
   
  try {
    Promise.resolve(armalariYukle())
      .then(() => { _kbArmaHazir = true; basligiTazele(kap); })
      .catch(() => {   });
  } catch (e) {   }
  try { capalariDenetle(document); } catch (e) { console.error('capalariDenetle:', e); }
  return { kap: kap };
}



try { window.__devamiTazele = devamiTazele; window.__basligiTazele = () => basligiTazele(); } catch (e) {}
