


 
const AY_FAVORI = 'dunyaligi.favoriler';
const AY_SON_SAYFA = 'dunyaligi.sonSayfa';

 
import { aramaAnahtari, oyuncuSuzgeci } from './arama.js?v=143066390915068';
export const FAVORI_ENCOK = 12;





export const KATEGORILER = [
  {
    kod: 'merkez', ad: 'Merkez',
    maddeler: [
      { ad: 'Genel Bakış', sayfa: 'portal', hedef: 'merkez' },
      { ad: 'Kasa', sayfa: 'lig', hedef: 'kasaKart' },
      

    ],
  },
  {
    kod: 'kadro', ad: 'Kadro',
    maddeler: [
      { ad: 'Diziliş ve İlk 11', sayfa: 'kadro', hedef: 'dizilisKart' },
      { ad: 'Kadrom', sayfa: 'kadro', hedef: 'kadromKart' },
      { ad: 'Antrenman', sayfa: 'kadro', hedef: 'antrenmanKart' },
      { ad: 'Oyuncu Havuzu', sayfa: 'kadro', hedef: 'havuzKart' },
    ],
  },
  {
    kod: 'lig', ad: 'Lig',
    maddeler: [
      { ad: 'Puan Durumu', sayfa: 'lig', hedef: 'ligTabloKart' },
      { ad: 'Sıradaki Maç', sayfa: 'lig', hedef: 'ligOynatKart' },
      { ad: 'Sonuçlar', sayfa: 'lig', hedef: 'ligHaftaKart' },
      { ad: 'Maç Detayı', sayfa: 'lig', hedef: 'macDetayKart' },
      { ad: 'Krallıklar', sayfa: 'lig', hedef: 'ligKralKart' },
      { ad: 'Kart ve Ceza', sayfa: 'lig', hedef: 'cezaKart' },
      { ad: 'Sezon Sonu', sayfa: 'lig', hedef: 'sezonSonuKart' },
      { ad: 'Hazırlık Maçı', sayfa: 'lig', hedef: 'hazirlikKart' },
    ],
  },
  {
    kod: 'transfer', ad: 'Transfer',
    maddeler: [
      { ad: 'Teklif Kur', sayfa: 'transfer', hedef: 'transferKart' },
      { ad: 'Serbest Oyuncular', sayfa: 'transfer', hedef: 'waiverKart' },
      { ad: 'Serbest Tarama', sayfa: 'transfer', hedef: 'serbestTarama' },
      { ad: 'Transfer Geçmişi', sayfa: 'transfer', hedef: 'transferGecmisKart' },
      { ad: 'Draft', sayfa: 'lig', hedef: 'draftKart' },
    ],
  },
  {
     
    kod: 'kulup', ad: 'Kulüp',
    maddeler: [
      

      { ad: 'Kulüp Kimliği', sayfa: 'takim', hedef: 'kulupBasi' },
      { ad: 'Kulüp Masası', sayfa: 'takim', hedef: 'kulupMasasiKart' },
      { ad: 'Teknik Direktör', sayfa: 'takim', hedef: 'tdAlan' },
      { ad: 'Maç Primi', sayfa: 'takim', hedef: 'primAlan' },
      { ad: 'Sezon Primi', sayfa: 'takim', hedef: 'sezonPrimAlan' },
      { ad: 'Ödüller', sayfa: 'takim', hedef: 'odulAlan' },
      { ad: 'Borç Durumu', sayfa: 'takim', hedef: 'borcAlan' },
      { ad: 'Kulüp Görünümü', sayfa: 'takim', hedef: 'gorunumDuzenle' },
      { ad: 'Kayıt ve Yedekleme', sayfa: 'takim', hedef: 'kayitAraclari' },
       
      { ad: 'Lig Kuralları', sayfa: 'kurallar', hedef: 'kuralAlanlar' },
      { ad: 'Başkanlık', sayfa: 'baskan', hedef: 'baskanSerit', lider: true },
      { ad: 'Lig Kur', sayfa: 'baskan', hedef: 'ligKurKart', lider: true },
      { ad: 'Ligler', sayfa: 'baskan', hedef: 'dunyaKart', lider: true },
      { ad: 'Yönetim Masası', sayfa: 'yonetim', hedef: 'yonetimSerit', lider: true },
    ],
  },
];

 
const VARSAYILAN_FAVORI = [
  'kadro/Diziliş ve İlk 11',
  'lig/Puan Durumu',
  'lig/Sıradaki Maç',
  'transfer/Teklif Kur',
  'kadro/Antrenman',
  'merkez/Kasa',
];



const AD_TAKMA = {
   
  'Kulüp Görselleri': 'Kulüp Görünümü',
  'Hazır Kimlik': 'Kulüp Görünümü',
  'Kural Ara': 'Lig Kuralları',
  'Ligi Sil': 'Başkanlık',
  'Takas İnceleme': 'Yönetim Masası',
  'Üyeler': 'Yönetim Masası',
  'Lig Günlüğü': 'Yönetim Masası',
};




 
export function kacis(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

 
export function maddeKimligi(katKod, maddeAd) {
  return katKod + '/' + maddeAd;
}



export function maddeyiBul(kimlik) {
  const s = String(kimlik || '');
  const i = s.indexOf('/');
  if (i < 0) return null;
  const katKod = s.slice(0, i);
  let ad = s.slice(i + 1);
  const kat = KATEGORILER.find(k => k.kod === katKod);
  const tam = kat && (kat.maddeler || []).find(x => x.ad === ad);
  if (tam) return { kategori: kat, madde: tam, kimlik: maddeKimligi(kat.kod, tam.ad) };
  if (Object.prototype.hasOwnProperty.call(AD_TAKMA, ad)) ad = AD_TAKMA[ad];
  for (const k of KATEGORILER) {
    const m = (k.maddeler || []).find(x => x.ad === ad);
    if (m) return { kategori: k, madde: m, kimlik: maddeKimligi(k.kod, m.ad) };
  }
  return null;
}

 
export function tumMaddeler() {
  const c = [];
  for (const k of KATEGORILER) {
    for (const m of (k.maddeler || [])) {
      c.push({ kimlik: maddeKimligi(k.kod, m.ad), kategori: k, madde: m });
    }
  }
  return c;
}

function oku(anahtar, varsayilan) {
  try {
    const h = localStorage.getItem(anahtar);
    return h == null ? varsayilan : JSON.parse(h);
  } catch (e) { return varsayilan; }
}

function yazKayit(anahtar, deger) {
  try { localStorage.setItem(anahtar, JSON.stringify(deger)); return true; }
  catch (e) { return false; }
}



export function favoriListesiniTemizle(liste) {
  const gor = new Set(), c = [];
  for (const x of (liste || [])) {
    const b = maddeyiBul(x);
    if (b && !gor.has(b.kimlik)) { gor.add(b.kimlik); c.push(b.kimlik); }
  }
  return c.slice(0, FAVORI_ENCOK);
}

 
export function favorileriOku() {
  const ham = oku(AY_FAVORI, null);
  const liste = Array.isArray(ham) && ham.length ? ham : VARSAYILAN_FAVORI;
  return favoriListesiniTemizle(liste);
}

export function favorileriYaz(liste) {
  return yazKayit(AY_FAVORI, favoriListesiniTemizle(liste));
}



export function favoriCevir(kimlik) {
  const l = favorileriOku();
  const b = maddeyiBul(kimlik);
  if (!b) return { liste: l, doldu: false };
  const i = l.indexOf(b.kimlik);
  if (i >= 0) l.splice(i, 1);
  else if (l.length < FAVORI_ENCOK) l.push(b.kimlik);
  else return { liste: l, doldu: true };
  favorileriYaz(l);
  return { liste: l, doldu: false };
}




 
export function kucult(s) { return aramaAnahtari(s); }

function ligiOku() {
  try {
    const h = localStorage.getItem('dunyaligi.lig');
    return h ? JSON.parse(h) : null;
  } catch (e) { return null; }
}



 
export function oyuncuSirala(l, q) {
  const bas = x => kucult(x.ad).split(/\s+/).some(p => p.indexOf(q) === 0) ? 0 : 1;
  return l.slice().sort((a, b) => bas(a) - bas(b) || (Number(b.reyting) || 0) - (Number(a.reyting) || 0));
}


export function ara(sorgu, enCok, secenek) {
  const q = kucult(sorgu).trim();
  const sinir = Number(enCok) > 0 ? Number(enCok) : 12;
  if (q.length < 2) return [];
  const ekran = [], takim = [], benim = [], rakip = [], lig = secenek && secenek.lig !== undefined ? secenek.lig : ligiOku(), ligde = new Set(), suz = oyuncuSuzgeci(sorgu) || (() => false);    
  for (const x of tumMaddeler()) {
    if (kucult(x.madde.ad).indexOf(q) >= 0 || kucult(x.kategori.ad).indexOf(q) >= 0) {
      ekran.push({ tur: 'ekran', ad: x.madde.ad, alt: x.kategori.ad, kimlik: x.kimlik, sayfa: x.madde.sayfa, hedef: x.madde.hedef });
    }
  }
  if (lig && Array.isArray(lig.takimlar)) {
    for (const t of lig.takimlar) {
      if (!t) continue;
      if (kucult(t.ad).indexOf(q) >= 0) takim.push({ tur: 'takim', ad: t.ad, alt: t.id === 'ben' ? 'senin takımın' : 'rakip', sayfa: 'lig' });
      for (const o of t.kadro || []) {
        if (!o) continue;
        ligde.add(o.id);
        if (!suz(o)) continue;
        (t.id === 'ben' ? benim : rakip).push({ tur: 'oyuncu', ad: o.ad, reyting: o.reyting, alt: (o.mevki || '') + ' · reyting ' + (o.reyting == null ? '?' : o.reyting) + (t.id === 'ben' ? ' · senin oyuncun' : ' · ' + t.ad), sayfa: 'kadro', oyuncu: o.id });
      }
    }
  }
  const havuzAra = secenek && 'havuzAra' in secenek ? secenek.havuzAra : (typeof window !== 'undefined' ? window.__havuzAra : null);
  let serbest = [];
  if (q.length >= 3 && typeof havuzAra === 'function') { try { serbest = (havuzAra(sorgu, 8, ligde) || []).filter(x => x && !ligde.has(x.id)).map(x => ({ tur: 'oyuncu', ad: x.ad, reyting: x.reyting, alt: (x.mevki || '') + ' · reyting ' + (x.reyting == null ? '?' : x.reyting) + (x.kulup ? ' · ' + x.kulup : ''), sayfa: 'kadro', oyuncu: x.id })); } catch (e) { serbest = []; } }
  const oy = oyuncuSirala(benim, q).concat(oyuncuSirala(rakip, q), oyuncuSirala(serbest, q));
   
  const bas = ekran.slice(0, oy.length ? 5 : sinir).concat(takim.slice(0, 3));
  return bas.concat(oy).slice(0, sinir);
}



export function sayfaSahibi(sayfa) {
  let enIyi = null;
  for (const k of KATEGORILER) {
    const adaylar = (k.maddeler || []).filter(x => x.sayfa === sayfa);
    if (adaylar.length && (!enIyi || adaylar.length > enIyi.adaylar.length)) {
      enIyi = { kat: k, adaylar: adaylar };
    }
  }
  if (!enIyi) return null;
  return { kat: enIyi.kat.kod,
           kimlik: enIyi.adaylar.length === 1 ? maddeKimligi(enIyi.kat.kod, enIyi.adaylar[0].ad) : '' };
}



export function hexRgb(h) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(h == null ? '' : h).trim());
  if (!m) return null;
  let x = m[1];
  if (x.length === 3) x = x.split('').map(c => c + c).join('');
  const n = parseInt(x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function karsitlikOrani(a, b) {
  const p = c => {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const A = p(a), B = p(b);
  return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05);
}

export function kulupVurgusu(renk1, renk2, zemin) {
  if (!Array.isArray(zemin) || zemin.length < 3) return null;
  for (const r of [renk1, renk2]) {
    const c = hexRgb(r);
    if (c && karsitlikOrani(c, zemin) >= 3) return String(r).trim();
  }
  return null;
}



export function kabukSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });

   
  ok('33 madde; kalkan 7 eski adin hepsi yeni maddeyi buluyor', tumMaddeler().length === 33
     && ['kulup/Kulüp Görselleri', 'kulup/Hazır Kimlik', 'kulup/Kural Ara', 'kulup/Ligi Sil', 'kulup/Takas İnceleme', 'kulup/Üyeler', 'kulup/Lig Günlüğü',
         'merkez/Kulüp Masası', 'merkez/Teknik Direktör', 'merkez/Borç Durumu', 'merkez/Ödüller'].every(k => !!maddeyiBul(k)), String(tumMaddeler().length));
  ok('Kulup sayfasinin sahibi Kulup sekmesi (Merkez yanmaz)', (sayfaSahibi('takim') || {}).kat === 'kulup', JSON.stringify(sayfaSahibi('takim')));
  ok('bes oda var (K-DL13: Merkez, Kadro, Lig, Transfer, Kulup)', KATEGORILER.length === 5, KATEGORILER.length + ' sekme');

   
  const kesmeli = tumMaddeler().filter(x => /['’]/.test(x.madde.ad))
    .map(x => x.madde.ad);
  ok('menu metninde kesme isareti yok', kesmeli.length === 0,
     kesmeli.join(', ') || 'temiz');

   
  const sayfalar = ['takim', 'kadro', 'lig', 'transfer', 'kurallar', 'portal', 'yonetim', 'baskan'];
  const kotu = tumMaddeler().filter(x => sayfalar.indexOf(x.madde.sayfa) < 0)
    .map(x => x.kimlik + ' -> ' + x.madde.sayfa);
  ok('her menu maddesi var olan bir sayfaya gidiyor', kotu.length === 0,
     kotu.join(', ') || 'hepsi gecerli');

   
  const kimlikler = tumMaddeler().map(x => x.kimlik);
  ok('menu kimlikleri benzersiz',
     new Set(kimlikler).size === kimlikler.length,
     kimlikler.length + ' madde');

  

  const olu = VARSAYILAN_FAVORI.filter(x => !maddeyiBul(x));
  ok('varsayilan favorilerin hepsi gercek', olu.length === 0,
     olu.join(', ') || VARSAYILAN_FAVORI.length + ' favori');

  ok('favori siniri FM26 ile ayni', FAVORI_ENCOK === 12, String(FAVORI_ENCOK));

  

  ok('Turkce kucultme I/İ tuzagina dusmuyor',
     

     kucult('İSTANBUL') === kucult('istanbul') && kucult('ILIK') === kucult('ılık') && kucult('Ivan') === kucult('ivan'),
     kucult('İSTANBUL') + ' · ' + kucult('ILIK') + ' · ' + kucult('Ivan'));

   
  ok('tek harfte arama sonuc dokmez', ara('k').length === 0, 'bos');
  ok('iki harfte ekran bulunur', ara('ka').length > 0,
     ara('ka').length + ' sonuc');
  {  
    const L = { takimlar: [{ id: 'ben', ad: 'Magma', kadro: [{ id: 'b1', ad: 'Ali Pedroza', mevki: 'OS', reyting: 60 }] }, { id: 'r', ad: 'Marmara United', kadro: [{ id: 'r1', ad: 'Pedri', mevki: 'OS', reyting: 90 }, { id: 'r2', ad: 'Juan Pedrito', mevki: 'SNT', reyting: 95 }, null] }] };
    const hv = (q, n) => [{ id: 'r1', ad: 'Pedri', reyting: 90 }, { id: 's1', ad: 'Pedro Neto', mevki: 'SLK', reyting: 84, kulup: 'Porto' }].slice(0, n), A = (q, h) => ara(q, 12, { lig: L, havuzAra: h === undefined ? hv : h }).filter(x => x.tur === 'oyuncu');
    ok('arama: senin, rakip, serbest sirasiyla; ligdeki oyuncu havuzdan iki kez gelmez', A('pedr').map(x => x.oyuncu).join() === 'b1,r2,r1,s1', A('pedr').map(x => x.oyuncu).join());
    ok('arama: adi sorguyla baslayan ya da soyadi baslayan once, esitse reyting', oyuncuSirala([{ ad: 'Xpedri', reyting: 99 }, { ad: 'Pedri', reyting: 70 }, { ad: 'A Pedra', reyting: 80 }], 'pedr').map(x => x.ad).join() === 'A Pedra,Pedri,Xpedri');
    ok('arama: rakip satirinda takim adi, kendi satirinda senin oyuncun yazar', /Marmara United/.test(A('pedri')[0].alt) && /senin oyuncun/.test(A('pedroza')[0].alt));
    { const L2 = { takimlar: [{ id: 'r', ad: 'R', kadro: [{ id: 'x', ad: 'Heung-min Son', kulup: 'LAFC', mevki: 'SNT', reyting: 84 }] }] }, B = q => ara(q, 12, { lig: L2, havuzAra: null }).filter(x => x.oyuncu).length; ok('arama: ters ad sirasi ve kulup adi ligdeki oyuncuyu bulur; yabanci sozcuk bulmaz', B('son heung') === 1 && B('lafc') === 1 && B('son pele') === 0); }
    ok('arama: iki harfte havuz taranmaz, havuz yoksa ya da hata verirse oyun bozulmaz', !ara('pe', 12, { lig: null, havuzAra: hv }).some(x => x.oyuncu) && A('pedr', null).length === 3 && A('pedr', () => { throw new Error('x'); }).length === 3);
    { const L4 = { takimlar: [{ id: 'ben', ad: 'M', kadro: [1, 2, 3].map(i => ({ id: 'k' + i, ad: 'Kara ' + i, mevki: 'OS', reyting: 60 + i })) }] }, sz = ['ka', 'ar', 'an', 'la', 'er', 'li'].map(q => [q, ara(q, 30, { lig: null, havuzAra: null }).filter(x => x.tur === 'ekran').length]).sort((x, y) => y[1] - x[1])[0], q = sz[0]; L4.takimlar[0].kadro.forEach(o => { o.ad = q + 'zz ' + o.ad; }); const r = ara(q, 12, { lig: L4, havuzAra: null }), e = r.filter(x => x.tur === 'ekran').length, oy = r.filter(x => x.tur === 'oyuncu').length;
      ok('arama: oyuncu varken ekran en cok bes (yokken daha cok), oyuncular listeden dusmez, toplam sinir asilmaz (denetim 34)', sz[1] > 5 && e === 5 && oy === 3 && ara('a', 12).length === 0 && ara(q, 6, { lig: L4, havuzAra: null }).length <= 6, [q, sz[1], e, oy].join('/')); }
  }

   
  ok('gecersiz favori eleniyor', maddeyiBul('yok/Olmayan Madde') === null,
     'bilinmeyen kimlik null doner');

  

  const adlar = tumMaddeler().map(x => x.madde.ad);
  ok('menu madde adlari benzersiz (ad ile eslesme buna dayaniyor)',
     new Set(adlar).size === adlar.length, adlar.length + ' ad');

  const ornek = tumMaddeler()[0];
  const tasinan = maddeyiBul('eskiKategori/' + ornek.madde.ad);
  ok('kategorisi degisen kisayol yine bulunuyor',
     !!tasinan && tasinan.kimlik === ornek.kimlik,
     ornek.madde.ad + ' -> ' + (tasinan ? tasinan.kimlik : 'BULUNAMADI'));

  const korunan = favoriListesiniTemizle(['eskiKategori/' + ornek.madde.ad]);
  ok('yer degistiren kisayol kayittan SILINMIYOR',
     korunan.length === 1 && korunan[0] === ornek.kimlik,
     korunan.join(', ') || 'SILINDI');

  const tekil = favoriListesiniTemizle(
    [ornek.kimlik, ornek.kimlik, 'yok/Olmayan Madde']);
  ok('tekrar eden kisayol teke iner, menuden kalkan elenir',
     tekil.length === 1 && tekil[0] === ornek.kimlik,
     tekil.join(', ') || 'bos');

  

  const ESKI_KISAYOL = ['kadro/Diziliş ve İlk 11', 'rekabet/Puan Durumu',
    'rekabet/Sıradaki Maç', 'transfer/Teklif Kur', 'kadro/Antrenman', 'yonetim/Kasa'];
  const gocen = favoriListesiniTemizle(ESKI_KISAYOL);
  ok('eski kodlu 6 kisayolun 6si de yeni menude bulunuyor', gocen.length === 6,
     gocen.length + '/6: ' + gocen.join(', '));

  const takmaKirik = Object.keys(AD_TAKMA)
    .filter(e => adlar.indexOf(AD_TAKMA[e]) < 0);
  ok('takma adlarin hepsi gercek bir maddeye gidiyor', takmaKirik.length === 0,
     takmaKirik.join(', ') || Object.keys(AD_TAKMA).length + ' takma ad');

  

  const sayfaKumesi = [...new Set(tumMaddeler().map(x => x.madde.sayfa))];
  const sahipsiz = sayfaKumesi.filter(p => !sayfaSahibi(p));
  ok('menudeki her sayfanin bir sahip sekmesi var', sahipsiz.length === 0,
     sahipsiz.join(', ') || sayfaKumesi.length + ' sayfa');

   
  const sahipHatasi = sayfaKumesi.filter(p => {
    const say = KATEGORILER.map(k => k.maddeler.filter(m => m.sayfa === p).length);
    const enCok = Math.max.apply(null, say);
    const s0 = sayfaSahibi(p);
    const kat = KATEGORILER.find(k => k.kod === s0.kat);
    return kat.maddeler.filter(m => m.sayfa === p).length !== enCok;
  });
  ok('sahip sekme o sayfaya en cok maddesi giden sekme', sahipHatasi.length === 0,
     sahipHatasi.join(', ') || 'hepsi dogru');

  

  const ligSahibi = sayfaSahibi('lig');
  ok('ana ekrandan lig sayfasina gidince Lig sekmesi secilir (Kasa yanmaz)',
     !!ligSahibi && ligSahibi.kat === 'lig' && ligSahibi.kimlik === '',
     ligSahibi ? ligSahibi.kat + ' / "' + ligSahibi.kimlik + '"' : 'null');

   
  const tekli = sayfaKumesi.find(p => {
    const s0 = sayfaSahibi(p);
    return KATEGORILER.find(k => k.kod === s0.kat).maddeler.filter(m => m.sayfa === p).length === 1;
  });
  const tekliS = tekli ? sayfaSahibi(tekli) : null;
  ok('tek maddeli sayfada o madde isaretlenir',
     !!tekliS && !!maddeyiBul(tekliS.kimlik), tekli ? tekli + ' -> ' + tekliS.kimlik : 'tek maddeli sayfa yok');
  const coklu = sayfaKumesi.find(p => {
    const s0 = sayfaSahibi(p);
    return KATEGORILER.find(k => k.kod === s0.kat).maddeler.filter(m => m.sayfa === p).length > 1;
  });
  const cokluS = coklu ? sayfaSahibi(coklu) : null;
  ok('cok maddeli sayfada madde tahmin edilmiyor', !!cokluS && cokluS.kimlik === '',
     coklu ? coklu + ' -> "' + cokluS.kimlik + '"' : 'yok');
  ok('olmayan sayfa icin secim uydurulmuyor', sayfaSahibi('olmayanSayfa') === null, 'null');

   
  const koyu = [12, 14, 18];
  ok('karsitlik hesabi WCAG ornegini veriyor (siyah-beyaz 21)',
     Math.abs(karsitlikOrani([0, 0, 0], [255, 255, 255]) - 21) < 0.01,
     karsitlikOrani([0, 0, 0], [255, 255, 255]).toFixed(2));
  ok('acik kulup rengi koyu zeminde secilir', kulupVurgusu('#feb27c', '#a62b2b', koyu) === '#feb27c',
     String(kulupVurgusu('#feb27c', '#a62b2b', koyu)));
  ok('koyu birinci renk elenir, ikinci denenir', kulupVurgusu('#1a1a1a', '#f2c200', koyu) === '#f2c200',
     String(kulupVurgusu('#1a1a1a', '#f2c200', koyu)));
  ok('iki renk de gorunmezse null (oyun rengine duser)',
     kulupVurgusu('#101010', '#151515', koyu) === null,
     String(kulupVurgusu('#101010', '#151515', koyu)));
  ok('bozuk renk metni cokertmez', kulupVurgusu('kirmizi', null, koyu) === null && hexRgb('#abc').join() === '170,187,204',
     'null · ' + String(hexRgb('#abc')));

   
  { const L = tumMaddeler().filter(x => x.madde.lider).map(x => x.madde.ad);
    ok('K-DL15: lider maddeleri tam dort, hepsi Kulup odasinda; Lig Kurallari lider degil', L.join() === 'Başkanlık,Lig Kur,Ligler,Yönetim Masası' && tumMaddeler().filter(x => x.madde.lider).every(x => x.kategori.kod === 'kulup' && (x.madde.sayfa === 'baskan' || x.madde.sayfa === 'yonetim')) && !maddeyiBul(maddeKimligi('kulup', 'Lig Kuralları')).madde.lider, L.join()); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
