 
 
 

export const MEVKILER = {
  KL:  { ad: 'Kaleci',          grup: 'KL'  },
  STP: { ad: 'Stoper',          grup: 'DEF' },
  SLB: { ad: 'Sol Bek',         grup: 'DEF' },
  SGB: { ad: 'Sağ Bek',         grup: 'DEF' },
  DOS: { ad: 'Defansif Orta',   grup: 'OS'  },
  OS:  { ad: 'Orta Saha',       grup: 'OS'  },
  OOS: { ad: 'Ofansif Orta',    grup: 'OS'  },
  SLK: { ad: 'Sol Kanat',       grup: 'FOR' },
  SGK: { ad: 'Sağ Kanat',       grup: 'FOR' },
  SNT: { ad: 'Santrfor',        grup: 'FOR' },
};

const ORNEK_HAVUZ = {
  surum: 0,
  tarih: 'örnek',
  ligler: [{ kod: 'TR1', ad: 'Trendyol Süper Lig', ulke: 'Türkiye' }],
  kulupler: [
    { ad: 'Galatasaray', kisa: 'GAL', lig: 'TR1', sehir: 'İstanbul' },
    { ad: 'Fenerbahçe',  kisa: 'FEN', lig: 'TR1', sehir: 'İstanbul' },
    { ad: 'Beşiktaş',    kisa: 'BJK', lig: 'TR1', sehir: 'İstanbul' },
    { ad: 'Trabzonspor', kisa: 'TRA', lig: 'TR1', sehir: 'Trabzon' },
  ],
  oyuncular: [],
};



export function nitelikleriTamamla(o) {
  if (!o || typeof o !== 'object') return o;
  const m = o.mevki, rey = Number(o.reyting) || 60;
  let eksik = false;
  const koy = (alan, deger) => {
    if (!Number.isFinite(Number(o[alan]))) { o[alan] = deger; eksik = true; }
  };
  koy('hucum', m === 'SNT' || m === 'SLK' || m === 'SGK' ? rey : Math.max(20, rey - 25));
  koy('orta', m === 'OS' || m === 'OOS' || m === 'DOS' ? rey : Math.max(25, rey - 15));
  koy('defans', m === 'STP' || m === 'SLB' || m === 'SGB' ? rey : Math.max(20, rey - 28));
  koy('kaleci', m === 'KL' ? rey : 10);
  koy('hiz', Math.max(40, rey - 6));
  if (eksik) o.nitelikTahmini = true;
  return o;
}

 
function ornekOyuncular() {
  const mevkiler = ['KL', 'STP', 'SLB', 'SGB', 'DOS', 'OS', 'OOS', 'SLK', 'SGK', 'SNT'];
  const liste = [];
  for (const k of ORNEK_HAVUZ.kulupler) {
    mevkiler.forEach((m, i) => {
      const rey = 68 + ((i * 7 + k.kisa.charCodeAt(0)) % 16);
      liste.push({
        id: `${k.kisa}-${i}`,
        ad: `${k.kisa} ${MEVKILER[m].ad} ${i + 1}`,
        kulup: k.ad, lig: 'TR1', mevki: m, ulke: 'TUR',
        yas: 21 + (i % 12), reyting: rey,
        hucum: m === 'SNT' || m === 'SLK' || m === 'SGK' ? rey : Math.max(20, rey - 25),
        orta: m === 'OS' || m === 'OOS' || m === 'DOS' ? rey : Math.max(25, rey - 15),
        defans: m === 'STP' || m === 'SLB' || m === 'SGB' ? rey : Math.max(20, rey - 28),
        kaleci: m === 'KL' ? rey : 10,
        hiz: Math.max(40, rey - 6),
        deger: Math.round((rey - 60) * 1.8 * 10) / 10,
        ornek: true,
      });
    });
  }
  return liste;
}





const DAMGA = (String(import.meta.url).split('?v=')[1] || '').split('&')[0];
const VSORGU = DAMGA ? ('?v=' + DAMGA) : '';

export async function ozetiYukle() {
  try {
    const y = await fetch('veri/ozet.json' + VSORGU);
    if (!y.ok) return null;
    const h = await y.json();
    if (!h || !Array.isArray(h.oyuncular) || !h.oyuncular.length) return null;
    h.oyuncular.forEach((o, i) => {
      if (!o.id) o.id = 'z' + i;
       
      nitelikleriTamamla(o);
    });
    if (KURGU_AD) await kurguAdlariUygula(h.oyuncular);    
    h.ornekMi = false;
    h.ozetMi = true;
    FOTO_KOK = h.fotoKok || '';
    return h;
  } catch (e) {
    return null;
  }
}

export async function havuzuYukle() {
  try {
     
     
     
    const y = await fetch('veri/oyuncular.json' + VSORGU);
    if (!y.ok) throw new Error('dosya yok');
    const h = await y.json();
    if (!h || !Array.isArray(h.oyuncular) || h.oyuncular.length === 0) {
      throw new Error('havuz boş');
    }
    h.oyuncular.forEach((o, i) => { if (!o.id) o.id = 'o' + i; });
    if (KURGU_AD) await kurguAdlariUygula(h.oyuncular);    
    h.ornekMi = false;
    FOTO_KOK = h.fotoKok || '';
    return h;
  } catch (e) {
    const h = JSON.parse(JSON.stringify(ORNEK_HAVUZ));
    h.oyuncular = ornekOyuncular();
    h.ornekMi = true;
    h.hataSebebi = String(e && e.message ? e.message : e);
    return h;
  }
}

let FOTO_KOK = '';



export const KURGU_AD = false;


let KURGU_TABLO = null;
export function kurguTablosu() {
  if (!KURGU_TABLO) KURGU_TABLO = fetch('veri/kurgu-adlar.json' + VSORGU).then(y => (y.ok ? y.json() : null)).then(t => (t && t.adlar && typeof t.adlar === 'object' ? t.adlar : null)).catch(() => null);
  return KURGU_TABLO;
}
 
export function kurguAdVer(oyuncular, adlar) {
  let tablodan = 0, yedek = 0;
  for (const o of oyuncular || []) {
    if (!o) continue;
    const a = adlar && adlar[String(o.id)];
    if (a) { o.ad = String(a); tablodan++; } else { o.ad = 'Oyuncu ' + (String(o.id).replace(/\D/g, '') || String(o.id)); yedek++; }
  }
  return { tablodan, yedek };
}
export async function kurguAdlariUygula(oyuncular) { return kurguAdVer(oyuncular, await kurguTablosu()); }



export function yayinKipiMi(host) { return !/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(String(host == null ? '' : host)); }
export const YAYIN_KIPI = (() => { try { return yayinKipiMi(location.hostname); } catch (e) { return false; } })();



export function gorunenKulup(o, yayin = YAYIN_KIPI) { return yayin ? '' : String((o && o.kulup) || ''); }
export function gorunenLig(ad, yayin = YAYIN_KIPI) { return yayin ? '' : String(ad || ''); }



const AVATAR_RENK = [
  ['#C8102E', '#FFFFFF'], ['#0B4EA2', '#FFFFFF'], ['#F2C200', '#14213D'], ['#14213D', '#E5E5E5'],
  ['#6CABDD', '#14213D'], ['#1A1A1A', '#FFFFFF'], ['#00843D', '#FFFFFF'], ['#7A263A', '#9CC6E8'],
  ['#F26522', '#1A1A1A'], ['#F4F4F4', '#C8102E'], ['#5C2D91', '#FFFFFF'], ['#0E7C86', '#F2C200'],
  ['#9B111E', '#F2C200'], ['#F4F4F4', '#0B4EA2'], ['#2E7D32', '#F4F4F4'], ['#003C71', '#E4002B']];
const SAC = ['M33 38c0-13 7-20 15-20s15 7 15 20c-3-6-8-9-15-9s-12 3-15 9z',
  'M32 44c-2-17 6-27 16-27s18 10 16 27c-2-9-7-14-16-14s-14 5-16 14z',
  'M35 33c2-9 7-13 13-13s11 4 13 13c-4-3-8-4-13-4s-9 1-13 4z'];
const AVATAR_ONBELLEK = new Map();
function ozetSayi(x) { let h = 2166136261; const s = String(x); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function avatarRengi(o) { return AVATAR_RENK[ozetSayi((o && o.kulup) || (o && o.id) || '') % AVATAR_RENK.length]; }
export function avatarAdresi(o) {
  const [r1, r2] = avatarRengi(o), sac = ozetSayi('sac' + ((o && o.id) || '')) % SAC.length, k = r1 + r2 + sac;
  let a = AVATAR_ONBELLEK.get(k);
  if (a) return a;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'
    + '<rect width="96" height="96" fill="#26303C"/>'
    + '<rect x="41" y="52" width="14" height="18" rx="6" fill="#AEB7C2"/>'
    + '<path class="forma" fill="' + r1 + '" d="M12 96c0-19 14-30 36-30s36 11 36 30z"/>'
    + '<path d="M39 66l9 11 9-11" fill="none" stroke="' + r2 + '" stroke-width="4" stroke-linejoin="round"/>'
    + '<ellipse cx="48" cy="40" rx="15" ry="18" fill="#C3CAD3"/>'
    + '<path d="' + SAC[sac] + '" fill="#4A5361"/></svg>';
  a = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  AVATAR_ONBELLEK.set(k, a);
  return a;
}

 
const FOTO_SAHIBI = (typeof window !== 'undefined') ? (window.__fotoSahibi || (window.__fotoSahibi = new Map())) : new Map();    

 
export function fotoAdresi(o, yayin = YAYIN_KIPI) {
  const a = fotoHam(o, yayin);
  if (a && !/^data:/.test(a)) FOTO_SAHIBI.set(a, o);    
  return a;
}

function fotoHam(o, yayin) {
  if (!o) return '';
  if (!o.foto || yayin) return avatarAdresi(o);
  

  const ad = String(o.foto);
  if (/^default\.(jpg|jpeg|png|webp)/i.test(ad)) return avatarAdresi(o);
  return /^https?:/.test(ad) ? ad : FOTO_KOK + ad;
}

 
export function fotoHatasi(im) {
  if (!im) return;
  im.onerror = null;    
  const o = FOTO_SAHIBI.get(im.getAttribute('src'));
  if (o) { im.src = avatarAdresi(o); return; }
  im.style.visibility = 'hidden';
}
if (typeof window !== 'undefined') window.fotoHatasi = fotoHatasi;

 
export function gercekFotoMu(o, yayin = YAYIN_KIPI) { const a = fotoHam(o, yayin); return !!a && !/^data:/.test(a); }

 
export async function yayinKapisiSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  ok('yerel adresler yayin degil (localhost, 127.0.0.1, ::1, dosya); baska her ad yayin', [yayinKipiMi('localhost'), yayinKipiMi('127.0.0.1'), yayinKipiMi('[::1]'), yayinKipiMi(''), yayinKipiMi(undefined)].every(x => x === false) && yayinKipiMi('meteotr06.github.io') && yayinKipiMi('localhost.ornek.com') && yayinKipiMi('192.168.1.5'));
  { const av = x => /^data:image\/svg\+xml/.test(x);    
    ok('yayinda gercek oyuncu fotografi yok (avatar); yerelde adres ayni, varsayilan siluet yerine avatar', av(fotoAdresi({ foto: 'a.jpg' }, true)) && av(fotoAdresi({ foto: 'https://x.y/a.jpg' }, true)) && fotoAdresi({ foto: 'https://x.y/a.jpg' }, false) === 'https://x.y/a.jpg' && av(fotoAdresi({ foto: 'default.jpg' }, false))); }
  ok('yayinda gercek kulup ve lig adi yok; yerelde ayni', gorunenKulup({ kulup: 'Inter' }, true) === '' && gorunenKulup({ kulup: 'Inter' }, false) === 'Inter' && gorunenKulup(null, false) === '' && gorunenLig('Serie A', true) === '' && gorunenLig('Serie A', false) === 'Serie A');
  ok('kurgu ad anahtari varsayilan KAPALI (oyuncu adlari gercek)', KURGU_AD === false);
  { const l = [{ id: 'tm7', ad: 'Gercek Ad' }, { id: 'x9', ad: 'Gercek Iki' }, null], r = kurguAdVer(l, { tm7: 'Can Akson' }), l2 = [{ id: 'tm5', ad: 'Gercek' }], r2 = kurguAdVer(l2, null);
    ok('tabloda olmayan oyuncu gercek adla KALMAZ (Oyuncu <no>); tablo inmezse hepsi yedek ad', l[0].ad === 'Can Akson' && l[1].ad === 'Oyuncu 9' && r.tablodan === 1 && r.yedek === 1 && l2[0].ad === 'Oyuncu 5' && r2.yedek === 1, JSON.stringify([r, r2])); }
  ok('yazim haritasinda ad yoksa (kurgu acikken) ad degismez', yazimDuzelt([{ id: 'a', ad: 'Can Akson', kulup: 'K' }], { kulupAd: null, ad: null }) === 0);
  try {
    const [t, hv, oz] = await Promise.all([kurguTablosu(), fetch('veri/oyuncular.json' + VSORGU).then(y => y.json()), fetch('veri/ozet.json' + VSORGU).then(y => y.json())]);
    const tum = hv.oyuncular, adlar = t ? Object.values(t) : [], gercek = new Set(tum.map(o => o.ad));
    const eksik = tum.filter(o => !(t && t[String(o.id)])).length, tekrar = adlar.length - new Set(adlar).size, ayniGercek = adlar.filter(a => gercek.has(a)).length;
    const bicim = adlar.filter(a => !/^\S+ \S+$/.test(a) || a.indexOf("'") >= 0).length;
    ok('kurgu ad tablosu TAM havuzu kapsiyor: eksik 0, ayni ad 0, gercek bir oyuncunun adi 0, bicim hatasi 0 (bagimsiz JS olcumu)', t && eksik === 0 && tekrar === 0 && ayniGercek === 0 && bicim === 0 && tum.length > 40000, [tum.length, eksik, tekrar, ayniGercek, bicim].join('/'));
    const ozK = oz.oyuncular.map(o => ({ id: o.id, ad: o.ad })), tamK = tum.filter(o => ozK.some(z => z.id === o.id)).map(o => ({ id: o.id, ad: o.ad }));
    kurguAdVer(ozK, t); kurguAdVer(tamK, t); const harita = new Map(tamK.map(o => [o.id, o.ad]));
    ok('ozet asamasi ile tam havuz ayni oyuncuya AYNI kurgu adi verir', ozK.length > 1000 && ozK.every(o => harita.get(o.id) === o.ad), String(ozK.length));
  } catch (e) { ok('kurgu ad tablosu olculdu', false, String(e)); }
  ok('bu sinama yerelde kosuyor: yayin kipi kapali', YAYIN_KIPI === false);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}



export async function fotoAvatarSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const avatarMi = x => /^data:image\/svg\+xml/.test(String(x || ''));
  const formaRengi = x => { const m = /class="forma" fill="(#[0-9A-Fa-f]{6})"/.exec(decodeURIComponent(String(x).split(',').slice(1).join(','))); return m ? m[1] : ''; };
  try {
    const [hv, ym] = await Promise.all([fetch('veri/oyuncular.json' + VSORGU).then(y => y.json()), fetch('veri/havuz-yama.json' + VSORGU).then(y => y.json())]);
    const eski = new Set(Object.values(ym.eskiSezon || {}).flat()), cikar = new Set(ym.cikar || []);
    if (hv.fotoKok) FOTO_KOK = hv.fotoKok;
    const aktif = hv.oyuncular.filter(o => !cikar.has(o.id) && !eski.has(o.id));
    const varsayilan = aktif.filter(o => /^default\./i.test(String(o.foto || '')));
    const adres = aktif.map(o => fotoAdresi(o, false));
    const bos = adres.filter(a => !a).length, av = adres.filter(avatarMi).length, gercek = adres.filter(a => /^https:\/\/img\.a\.transfermarkt/.test(a)).length;
     
    ok('eskiSezon disi havuzda (oyunun aktif kumesini kapsar) ekranda bos/default kalan oyuncu 0 (yerel kip)', aktif.length > 28000 && bos === 0 && adres.every(a => !/default\./i.test(a)), 'aktif ' + aktif.length + ', bos ' + bos);
    ok('fotosuz (default.jpg) her aktif oyuncu ozgun avatar alir; gercek fotolu oyuncu gercek fotosunu korur', av === varsayilan.length && gercek === aktif.length - varsayilan.length, 'avatar ' + av + ' / fotosuz ' + varsayilan.length + ', gercek ' + gercek);
    const yay = aktif.map(o => fotoAdresi(o, true));
    ok('yayin kipinde HIC dis adres yok, herkes avatar (gercek portre gosterilmez)', yay.every(avatarMi), String(yay.filter(a => !avatarMi(a)).length));
    ok('kurgu genc (foto bos) ve fotosuz nesne de avatar alir; nesne yoksa bos', avatarMi(fotoAdresi({ id: 'g1', ad: 'Genc', foto: '', kulup: '' }, false)) && avatarMi(fotoAdresi({ id: 'g2' }, false)) && fotoAdresi(null, false) === '');
    const kulupler = new Map();
    for (const o of varsayilan) { const r = formaRengi(fotoAdresi(o, false)); if (!kulupler.has(o.kulup)) kulupler.set(o.kulup, new Set()); kulupler.get(o.kulup).add(r); }
    const tutarsiz = [...kulupler.values()].filter(k => k.size !== 1 || [...k][0] === '').length;
    ok('ayni kulubun her oyuncusu ayni forma renginde (tek kapi, sabit)', kulupler.size > 50 && tutarsiz === 0, kulupler.size + ' kulup, tutarsiz ' + tutarsiz);
    const ornek = decodeURIComponent(String(fotoAdresi(varsayilan[0], false)).split(',').slice(1).join(','));
    ok('avatar ozgun: dis resim, yazi/logo yok; cizim kendi siluetimiz', !/<image|<text|href=|https?:\/\/(?!www\.w3\.org)/.test(ornek) && /class="forma"/.test(ornek), String(ornek.length) + ' harf');
    

    { let yerel = -1, yayinda = -1; try { yerel = aktif.filter(o => gercekFotoMu(o, false)).length; yayinda = aktif.filter(o => gercekFotoMu(o, true)).length; } catch (e) {   }
      ok('fotografli sayisi ekranla ayni kapidan: yerelde gercek portre sayisi, yayinda 0', yerel === gercek && yayinda === 0, 'yerel ' + yerel + ', yayinda ' + yayinda); }
    ok('ayni avatar bir kez uretilir (onbellek): iki cagri ayni dizge', avatarMi(fotoAdresi(varsayilan[1], false)) && fotoAdresi(varsayilan[1], false) === fotoAdresi(varsayilan[1], false));
  } catch (e) { ok('foto/avatar olculdu', false, String(e)); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}



export async function fotoYedekSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  try {
    const o = { id: 'tmYedekSinama', kulup: 'Yedek Sinama Kulubu', foto: location.origin + '/yok-portre-sinama-' + Date.now() + '.jpg' };
    const u = fotoAdresi(o, false), d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:-9999px;top:0;width:40px;height:40px';
    d.innerHTML = '<img src="' + u + '" alt="" onerror="fotoHatasi(this)">';
    document.body.appendChild(d);
    const im = d.querySelector('img');
    for (let i = 0; i < 40 && !/^data:/.test(im.getAttribute('src') || ''); i++) await new Promise(r => setTimeout(r, 100));
    const src = im.getAttribute('src') || '';
    ok('acilmayan gercek portre ayni oyuncunun avatarina duser (gizlenmez)', /^data:image\/svg\+xml/.test(src) && src === avatarAdresi(o) && im.style.visibility !== 'hidden' && im.isConnected, src.slice(0, 40) + ' / gorunurluk ' + (im.style.visibility || 'acik'));
    d.remove();
    const yok = { id: 'tmSahipsiz' }, d2 = document.createElement('div');
    d2.style.cssText = d.style.cssText;
    d2.innerHTML = '<img src="' + location.origin + '/sahipsiz-' + Date.now() + '.jpg" alt="" onerror="fotoHatasi(this)">';
    document.body.appendChild(d2);
    const im2 = d2.querySelector('img');
    for (let i = 0; i < 40 && im2.style.visibility !== 'hidden'; i++) await new Promise(r => setTimeout(r, 100));
    ok('sahibi bilinmeyen resim eskisi gibi gizlenir (yanlis kisinin avatari konmaz)', im2.style.visibility === 'hidden' && !/^data:/.test(im2.getAttribute('src') || ''), yok.id);
    d2.remove();
  } catch (e) { ok('portre yedegi olculdu', false, String(e)); }
  try {
    const dosyalar = ['js/uygulama.js', 'js/oyuncu-karti.js', 'js/yayin.js'];
    const metin = await Promise.all(dosyalar.map(f => fetch(f + '?t=' + Date.now()).then(y => y.text())));
    const eski = metin.map(m => (m.match(/onerror=\\?["']this\.(style\.visibility|remove)/g) || []).length);
    const yeni = metin.reduce((t, m) => t + (m.match(/fotoHatasi\(this\)/g) || []).length, 0);
    ok('oyuncu portrelerinde gizleyen/silen eski onerror 0; hepsi tek kapidan (fotoHatasi)', eski.every(n => n === 0) && yeni >= 10, 'eski ' + eski.join('/') + ', kapi ' + yeni);
  } catch (e) { ok('kaynak taramasi', false, String(e)); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}

export function mevkiGrubu(mevki) {
  return (MEVKILER[mevki] && MEVKILER[mevki].grup) || 'OS';
}

export function mevkiAdi(mevki) {
  return (MEVKILER[mevki] && MEVKILER[mevki].ad) || mevki;
}



export function havuzDilimi(oyuncular, kurallar, takimSayisi) {
  

  oyuncular = (oyuncular || []).filter(o => o && !o.pasif);
  const h = (kurallar && kurallar.havuz) || {};
  const mod = h.mod || 'orantili';
  if (mod === 'yok') return oyuncular.slice();

  if (mod === 'reytingEnAz') {
    const en = Number(h.reytingEnAz) || 0;
    return oyuncular.filter(o => o.reyting >= en);
  }

  const sirali = oyuncular.slice().sort((a, b) => b.reyting - a.reyting);
  let n;
  if (mod === 'enIyiN') {
    n = Number(h.enIyiN) || sirali.length;
  } else {
    const t = Math.max(2, Number(takimSayisi) || 2);
    const kadro = Number(((kurallar || {}).kadro || {}).toplam) || 15;
    n = t * kadro * (Number(h.orantiliCarpan) || 4);
  }
   
  const taban = Math.max(2, Number(takimSayisi) || 2)
    * ((Number(((kurallar || {}).kadro || {}).toplam) || 15) + 2);
  return sirali.slice(0, Math.max(taban, Math.min(n, sirali.length)));
}






export function reytingHesapla(degerMilyon, yas) {
  const d = Math.max(0.001, Number(degerMilyon) || 0.001);
  const ham = 4.343 * Math.log(d * 1e6) + 11;
  const y = Number(yas) || 27;
  let duzeltme = 0;
  if (y <= 20) duzeltme = -4.2;
  else if (y <= 22) duzeltme = -2.1;
  else if (y <= 31) duzeltme = 0;
  else if (y <= 34) duzeltme = 1.5;
  else duzeltme = 3.0;
  return Math.max(51, Math.min(94, Math.round(ham + duzeltme)));
}



export function yamayiUygula(havuz, yama) {
  const rapor = { tasinan: 0, degeri: 0, eklenen: 0, cikarilan: 0,
                  bulunamayan: [], reytingDegisen: 0, pasif: 0 };
  if (!havuz || !Array.isArray(havuz.oyuncular) || !yama) return rapor;
  const dizin = new Map(havuz.oyuncular.map(o => [o.id, o]));

  for (const t of (yama.tasi || [])) {
    const o = dizin.get(t.id);
    if (!o) { rapor.bulunamayan.push(t.id); continue; }
    if (t.kulup) o.kulup = t.kulup;
    if (t.lig) o.lig = t.lig;
    rapor.tasinan++;
  }

  for (const d of (yama.deger || [])) {
    const o = dizin.get(d.id);
    if (!o) { rapor.bulunamayan.push(d.id); continue; }
    const yeniDeger = Number(d.deger);
    if (!Number.isFinite(yeniDeger) || yeniDeger < 0) continue;
    o.deger = yeniDeger;
    const eskiRey = o.reyting;
    o.reyting = reytingHesapla(yeniDeger, o.yas);    
    if (o.reyting !== eskiRey) rapor.reytingDegisen++;
    rapor.degeri++;
  }

  for (const y of (yama.ekle || [])) {
    if (!y || !y.id || dizin.has(y.id)) continue;
    if (!Number.isFinite(Number(y.reyting))) {
      y.reyting = reytingHesapla(y.deger, y.yas);
    }
    havuz.oyuncular.push(y);
    dizin.set(y.id, y);
    rapor.eklenen++;
  }

  if (Array.isArray(yama.cikar) && yama.cikar.length) {
    const cikar = new Set(yama.cikar);
    const once = havuz.oyuncular.length;
    havuz.oyuncular = havuz.oyuncular.filter(o => !cikar.has(o.id));
    rapor.cikarilan = once - havuz.oyuncular.length;
  }

   
  rapor.yazim = 0;
  const kulupAd = yama.kulupAd && typeof yama.kulupAd === 'object' ? yama.kulupAd : null, ad = yama.ad && typeof yama.ad === 'object' ? yama.ad : null;
  if (kulupAd || ad) { havuz.yazim = { kulupAd, ad: KURGU_AD ? null : ad }; rapor.yazim = yazimDuzelt(havuz.oyuncular, havuz.yazim); }    
   
  if (havuz.ozetMi && Number(havuz.tamAdet) > 0 && !havuz.tamAdetYamali) { havuz.tamAdetYamali = true; havuz.tamAdet = Number(havuz.tamAdet) - new Set(Array.isArray(yama.cikar) ? yama.cikar : []).size + (Array.isArray(yama.ekle) ? yama.ekle : []).filter(y => y && y.id).length; }

   
  if (Array.isArray(yama.etkin38) && yama.etkin38.length) {
    const etkin = new Set(yama.etkin38);
    for (const o of havuz.oyuncular) if (Number(o.yas) >= 38 && !etkin.has(o.id)) { o.pasif = true; rapor.pasif++; }
  }
  

  rapor.eski = 0;
  if (yama.eskiSezon && typeof yama.eskiSezon === 'object') {
    const ss = new Map();
    for (const [sezon, idler] of Object.entries(yama.eskiSezon)) if (Array.isArray(idler)) for (const id of idler) ss.set(id, Number(sezon));
    for (const o of havuz.oyuncular) { const s = ss.get(o.id); if (s) { if (!o.pasif) rapor.pasif++; o.pasif = true; o.sonSezon = s; rapor.eski++; } }
  }
  if (Number(yama.pasifAdet) > 0) havuz.pasifAdet = Number(yama.pasifAdet);

  if (yama.tarih) havuz.yamaTarihi = yama.tarih;
  return rapor;
}

 
export function yazimDuzelt(liste, harita) {
  const var1 = (h, a) => !!h && Object.prototype.hasOwnProperty.call(h, a); let n = 0;
  if (harita && Array.isArray(liste)) for (const o of liste) {
    if (!o || typeof o !== 'object') continue;
    if (var1(harita.kulupAd, o.kulup)) { o.kulup = String(harita.kulupAd[o.kulup]); n++; }
    if (var1(harita.ad, o.id) && o.ad !== String(harita.ad[o.id])) { o.ad = String(harita.ad[o.id]); n++; }
  }
  return n;
}



export async function havuzYamasiniUygula(havuz) {
  const r = await yamaGetirUygula(havuz);
  if (KURGU_AD && havuz && !havuz.ornekMi && Array.isArray(havuz.oyuncular)) await kurguAdlariUygula(havuz.oyuncular);    
  return r;
}
async function yamaGetirUygula(havuz) {
  try {
    const y = await fetch('veri/havuz-yama.json' + VSORGU);
    if (!y.ok) return null;
    const yama = await y.json();
    if (!yama || typeof yama !== 'object') return null;
    return yamayiUygula(havuz, yama);
  } catch (e) {
    return null;
  }
}
