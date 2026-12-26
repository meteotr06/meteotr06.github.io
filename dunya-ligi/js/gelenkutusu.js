


import { sezonNeti } from './merkez.js?v=143066390915068';
import { haberKapisi } from './haber-kapisi.js?v=143066390915068';
import { VARSAYILAN_KURALLAR } from './kurallar.js?v=143066390915068';

export const GONDERENLER = {
  mac: 'Maç Raporu',
  saglik: 'Sağlık Ekibi',
  disiplin: 'Disiplin Kurulu',
  mali: 'Mali İşler',
  lig: 'Lig Yönetimi',
};

const EN_FAZLA = 80;    

function sayi(x) {
  const n = Number(x);
  return Number.isFinite(n) ? n : 0;
}



let BIRIM = 'M';
 
export function birimAyarla(b) { BIRIM = String(b || 'M'); }
export function tutar(x) {
  const n = sayi(x);
  return n.toLocaleString('tr-TR', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }) + ' ' + BIRIM;
}

function takimAdi(lig, id) {
  if (!lig || !Array.isArray(lig.takimlar)) return String(id || '');
  const t = lig.takimlar.find(x => x && x.id === id);
  return (t && t.ad) || String(id || '');
}





export function beklentiKati() {
  const k = Number(((VARSAYILAN_KURALLAR || {}).simulasyon || {}).beklentiKati);
  return Number.isFinite(k) && k > 0 ? k : 1;
}


export function macBeklentisi(mac, benimId) {
  const i = (mac && mac.istatistik) || {}, e = Number(i.evGucBeklenen), q = Number(i.depGucBeklenen);
  if (!(e > 0) || !(q > 0) || (mac.ev !== benimId && mac.dep !== benimId)) return null;
   
  const P = l => { const o = [Math.exp(-l)]; for (let k = 1; k <= 30; k++) o.push(o[k - 1] * l / k); return o; }, kat = beklentiKati(), a = P(e * kat), b = P(q * kat); let w = 0, t = 0, y = 0;    
  for (let x = 0; x <= 30; x++) for (let z = 0; z <= 30; z++) { const p = a[x] * b[z]; if (x > z) w += p; else if (x < z) y += p; else t += p; }
  const top = w + t + y, evde = mac.ev === benimId, kazan = (evde ? w : y) / top, kaybet = (evde ? y : w) / top, berabere = t / top;
  const bizim = evde ? mac.evGol : mac.depGol, onlar = evde ? mac.depGol : mac.evGol, fav = kazan >= kaybet - 1e-9, fark = bizim - onlar;    
  

  const son = fav ? (fark > 0 ? 1 : fark === 0 ? berabere + kaybet : kaybet) : (fark < 0 ? 1 : fark === 0 ? berabere + kazan : kazan);
  const hukum = son >= .45 ? 'Beklenen sonuç.' : son >= .30 ? 'Olağan sonuç.' : son >= .20 ? 'Beklenmedik sonuç.' : 'Büyük sürpriz.';
  return { kazan, berabere, kaybet, sonuc: son, hukum };
}

 
export function golCumlesi(mac, benimId) {
  const bizim = sayi(mac.ev === benimId ? mac.evGol : mac.depGol);
  if (!bizim) return 'Gol atamadık.';
  const say = new Map();
  for (const o of Array.isArray(mac.olaylar) ? mac.olaylar : []) if (o && o.tur === 'gol' && o.takim === benimId && o.oyuncu) say.set(o.oyuncu, (say.get(o.oyuncu) || 0) + 1);
  return say.size ? 'Gollerimiz: ' + [...say].map(x => x[0] + (x[1] > 1 ? ' (' + x[1] + ')' : '')).join(', ') + '.' : bizim + ' gol attık.';
}

export function iletileriUret(h, benimId, lig) {
  const cikti = [];
  if (!h || !benimId) return cikti;
  const hafta = sayi(h.hafta);

   
  const maclar = Array.isArray(h.sonuclar) ? h.sonuclar : [];
  const mac = maclar.find(m => m && (m.ev === benimId || m.dep === benimId));
  if (mac) {
    const evde = mac.ev === benimId;
    const bizim = evde ? sayi(mac.evGol) : sayi(mac.depGol);
    const onlar = evde ? sayi(mac.depGol) : sayi(mac.evGol);
    const rakip = takimAdi(lig, evde ? mac.dep : mac.ev);
    const nasil = bizim > onlar ? 'Kazandık'
      : (bizim < onlar ? 'Kaybettik' : 'Berabere kaldık');
    cikti.push({
      tur: 'mac', gonderen: GONDERENLER.mac, onem: 3, kanit: { i: maclar.indexOf(mac) },
      baslik: nasil + ' · ' + bizim + '-' + onlar + ' ' + rakip,
      metin: (evde ? 'Sahamızda' : 'Deplasmanda') + ' oynandı. ' + (bk => (bk
        ? 'Maç öncesi kazanma ihtimalimiz %' + Math.round(bk.kazan * 100) + ' idi. ' + bk.hukum
        : golCumlesi(mac, benimId)))(macBeklentisi(mac, benimId)),
    });
  }

   
  const kond = h.kondisyon || {};
  const sakatlar = Array.isArray(kond.yeniSakatlar) ? kond.yeniSakatlar : [];
  for (const s of sakatlar) {
    if (!s || s.takim !== benimId) continue;
    const kalan = sayi(s.hafta);
    cikti.push({
      tur: 'sakatlik', gonderen: GONDERENLER.saglik, onem: 1, kanit: { i: sakatlar.indexOf(s) },
      baslik: (s.ad || 'Oyuncu') + (s.bant === 'hastalık' ? ' hastalandı' : ' sakatlandı'),    
      metin: [s.mevki, s.bant, s.sebep,
        kalan > 0 ? (kalan + ' hafta yok') : null,
      ].filter(Boolean).join(' · '),
    });
  }

   
  if (h.olay && h.olay.ileti && h.olay.ileti.baslik) {
    cikti.push({ tur: 'olay', gonderen: 'Kulüp', onem: 2, kanit: { kod: h.olay.olay }, baslik: h.olay.ileti.baslik, metin: h.olay.ileti.metin || '' });
  }

   
  const iyi = Array.isArray(kond.iyilesenler) ? kond.iyilesenler : [];
  for (const o of iyi) {
    if (!o || o.takim !== benimId) continue;
    cikti.push({
      tur: 'iyilesme', gonderen: GONDERENLER.saglik, onem: 4, kanit: { i: iyi.indexOf(o) },
      baslik: (o.ad || 'Oyuncu') + ' iyileşti',
       
      metin: [o.mevki, (Number.isInteger(o.sure) && o.sure > 0 ? o.sure + ' hafta sonra ' : '') + 'yeniden kadroda', Number.isInteger(o.kondisyon) ? 'kondisyon ' + o.kondisyon : null].filter(Boolean).join(' · '),
    });
  }

   
  const cezalar = Array.isArray(h.yeniCezalar) ? h.yeniCezalar : [];
  for (const c of cezalar) {
    if (!c || c.takim !== benimId) continue;
    const kac = sayi(c.mac);
    cikti.push({
      tur: 'ceza', gonderen: GONDERENLER.disiplin, onem: 2, kanit: { i: cezalar.indexOf(c) },
      baslik: (c.ad || 'Oyuncu') + ' cezalı',
      metin: [c.sebep, kac > 0 ? (kac + ' maç') : null]
        .filter(Boolean).join(' · '),
    });
  }

   
  const kasa = Array.isArray(h.kasaHareketi) ? h.kasaHareketi : [];
  const benimKasa = kasa.find(k => k && k.takim === benimId);
  if (benimKasa) {
    const kasaSon = Number.isFinite(Number(benimKasa.kasaSon)) ? Number(benimKasa.kasaSon) : benimKasa.kasa;    
    const ekKalem = Math.round((Number(kasaSon) - Number(benimKasa.kasa)) * 1000) / 1000 || 0;
    cikti.push({
      tur: 'kasa', gonderen: GONDERENLER.mali, onem: 5, kanit: { i: kasa.indexOf(benimKasa) },
      baslik: 'Hafta kapanışı · kasa ' + tutar(kasaSon),
      metin: 'Gelir ' + tutar(benimKasa.gelir)
        + ' · Gider ' + tutar(benimKasa.gider)
        + ' · Net ' + tutar(Math.round(Number(benimKasa.gelir) * 100) / 100 - Math.round(Number(benimKasa.gider) * 100) / 100)    
        + (Math.abs(ekKalem) >= 0.005 ? ' · Prim, ödül ve satış ' + tutar(ekKalem) : '')
        + ((sn => (sn === null ? '' : ' · Sezon maç neti ' + tutar(sn)))(lig ? sezonNeti(lig, benimId) : null)),      
    });
  }

   
  const odul = (h.odulSonucu && Array.isArray(h.odulSonucu.secilen))
    ? h.odulSonucu.secilen : [];
  for (const o of odul) {
    if (!o || o.takim !== benimId) continue;
    cikti.push({
      tur: 'odul', gonderen: GONDERENLER.lig, onem: 2, kanit: { i: odul.indexOf(o) },
      baslik: (o.ad || 'Oyuncu') + ' maçın oyuncusu',
      metin: (r => (r ? r + ' maçında ' : ''))((m => m && takimAdi(lig, m.ev === o.takim ? m.dep : m.ev))(maclar.find(m => m && (m.ev === o.takim || m.dep === o.takim)))) + sayi(o.gol) + ' gol · ' + sayi(o.asist) + ' asist · ödül '
        + tutar(o.odul),
    });
  }

   
  const borcO = (h.borcSonucu && Array.isArray(h.borcSonucu.olaylar)) ? h.borcSonucu.olaylar : [];
  for (const o of borcO) {
    if (!o || o.takim !== benimId || !Array.isArray(o.zorlaSatilan) || !o.zorlaSatilan.length) continue;
    cikti.push({
      tur: 'borc', gonderen: GONDERENLER.mali, onem: 1, kanit: { i: borcO.indexOf(o) },
      baslik: 'Zorunlu satış · ' + o.zorlaSatilan.map(x => x.ad || 'Oyuncu').join(', '),
      metin: 'Kasa açığının süresi doldu. ' + o.zorlaSatilan.map(x => (x.ad || 'Oyuncu') + ' ' + tutar(x.tutar)).join(' · ') + ' karşılığında satıldı. Yeni kasa ' + tutar(o.yeniKasa) + '.',
    });
  }

  for (const i of cikti) i.hafta = hafta;
   
  return haberKapisi(cikti, h, { benimId, lig, defter: true }, 'kutu');
}





export function emeklilikIletisi(lig, enCokAd) {
  const n = Number.isFinite(Number(enCokAd)) && Number(enCokAd) > 0 ? Math.floor(Number(enCokAd)) : 3;
  const d = lig && Array.isArray(lig.emeklilikDefteri) ? lig.emeklilikDefteri.find(x => x && x.sezon === (lig.sezon || null)) : null;
  const l = d && Array.isArray(d.degisen) ? d.degisen.filter(x => x && x.giden && x.gelen && x.giden.ad && x.gelen.ad) : [];
  if (!l.length) return [];
  const ust = l.slice().sort((a, b) => (Number(b.giden.reyting) || 0) - (Number(a.giden.reyting) || 0) || (Number(b.giden.yas) || 0) - (Number(a.giden.yas) || 0)).slice(0, n);
  const metin = ust.map(x => x.giden.ad + ' (' + x.giden.yas + ' yaş, reyting ' + x.giden.reyting + ') ' + takimAdi(lig, x.takim) + ' kulübünden ayrıldı; yerine ' + x.gelen.ad + ' (' + x.gelen.yas + ' yaş) geldi').join('. ') + '.'
    + (l.length > ust.length ? ' Toplam ' + l.length + ' oyuncu değişti.' : '');
  return [{ tur: 'veda', gonderen: GONDERENLER.lig, onem: 4, hafta: 0, kanit: { sezon: d.sezon, adet: l.length },
    baslik: 'Sezon arası: ' + l.length + ' oyuncu rakip kulüplerden ayrıldı', metin }];
}

export function kutuyuAl(lig) {
  if (!lig) return [];
  if (!Array.isArray(lig.gelenKutusu)) lig.gelenKutusu = [];
  return lig.gelenKutusu;
}

export function kutuyaEkle(lig, iletiler) {
  const kutu = kutuyuAl(lig);
  if (!Array.isArray(iletiler) || !iletiler.length) return kutu;
  let sira = sayi(lig.gelenSira);
  const yeniler = iletiler.map(i => {
    sira += 1;
    return Object.assign({ kimlik: 'g' + sira, okundu: false, sezon: lig.sezon || null }, i);
  });
  

  kutu.unshift(...yeniler);
  lig.gelenSira = sira;
  if (kutu.length > EN_FAZLA) kutu.length = EN_FAZLA;
  return kutu;
}

export function okunmamisSayisi(lig) {
  return kutuyuAl(lig).filter(i => i && !i.okundu).length;
}

export function hepsiniOku(lig) {
  const kutu = kutuyuAl(lig);
  let n = 0;
  for (const i of kutu) if (i && !i.okundu) { i.okundu = true; n += 1; }
  return n;
}



const AD_EKI = { sakatlik: ' sakatlandı', iyilesme: ' iyileşti', ceza: ' cezalı', odul: ' maçın oyuncusu' };
export function iletiBagi(lig, ileti, benimId) {
  if (!lig || !ileti) return null;
  const ben = benimId || 'ben';
  if (ileti.tur === 'mac') {
    if (ileti.sezon && lig.sezon && ileti.sezon !== lig.sezon) return null;
    const s = (Array.isArray(lig.sonuclar) ? lig.sonuclar : []).filter(x => x && Number(x.hafta) === Number(ileti.hafta) && (x.ev === ben || x.dep === ben));
    return s.length === 1 ? { tur: 'mac', mac: s[0] } : null;
  }
  if (ileti.tur === 'kasa') return { tur: 'yer', sayfa: 'lig', hedef: 'kasaKart' };
  if (ileti.tur === 'borc') return { tur: 'yer', sayfa: 'takim', hedef: 'borcAlan' };
  const ek = AD_EKI[ileti.tur];
  if (ek && typeof ileti.baslik === 'string' && ileti.baslik.endsWith(ek)) {
    const ad = ileti.baslik.slice(0, -ek.length).trim();
    const t = (lig.takimlar || []).find(x => x && x.id === ben);
    const eslesen = (t && Array.isArray(t.kadro) ? t.kadro : []).filter(o => o && o.ad === ad);
    return eslesen.length === 1 ? { tur: 'oyuncu', id: eslesen[0].id } : null;
  }
  return null;
}

export function okunduIsaretle(lig, kimlik) {
  const i = kutuyuAl(lig).find(x => x && x.kimlik === kimlik);
  if (i && !i.okundu) { i.okundu = true; return true; }
  return false;
}

 
function ok(ad, bekleme, gercek, not) {
  const a = JSON.stringify(bekleme), b = JSON.stringify(gercek);
  return { ad, gecti: a === b, bekleme: a, gercek: b, not: not || '' };
}

export function gelenKutusuSinamasi() {
  const satir = [];

  const lig = {
    takimlar: [{ id: 'ben', ad: 'Takımım' }, { id: 'r6', ad: 'Ege Fırtınası' }],
  };

   
  const h = {
    hafta: 1,
    sonuclar: [{ hafta: 1, ev: 'ben', dep: 'r6', evGol: 2, depGol: 4,
      olaylar: [{}, {}, {}] }],
    kondisyon: {
      yeniSakatlar: [
        { id: 'a1', ad: 'Jaydee Canvot', mevki: 'STP', takim: 'ben',
          hafta: 3, bant: 'orta', sebep: 'maçta sakatlandı' },
        { id: 'a2', ad: 'Baskasi', mevki: 'OS', takim: 'r6',
          hafta: 2, bant: 'hafif', sebep: 'maçta sakatlandı' },
      ],
      iyilesenler: [],
    },
    yeniCezalar: [{ id: 'c1', ad: 'Robin Le Normand', takim: 'ben',
      sebep: 'kırmızı kart', mac: 1 }],
    kasaHareketi: [{ takim: 'ben', gelir: 0.04, gider: 1.4,
      net: -1.36, kasa: 13.64 }],
    odulSonucu: { secilen: [{ oyuncuId: 'o1', ad: 'Omri Altman',
      takim: 'r6', gol: 3, asist: 0, odul: 0.15 }], odul: 0.15 },
  };

  const ur = iletileriUret(h, 'ben', lig);

  

  satir.push(ok('uretim bos degil', true, ur.length > 0,
    'Ileti uretilmediyse geri kalan sinamalar bos yere gecer.'));

  satir.push(ok('yalniz benim olaylarim', 4, ur.length,
    'mac + 1 sakat (benim) + 1 ceza + kasa = 4; rakibin sakati ve '
    + 'rakibin odulu DISARIDA kalmali.'));

  const sakat = ur.find(x => x.tur === 'sakatlik');
  satir.push(ok('sakat benim takimdan', 'Jaydee Canvot sakatlandı',
    sakat && sakat.baslik));
  satir.push(ok('kalan hafta dogru yazildi', true,
    !!(sakat && sakat.metin.indexOf('3 hafta yok') >= 0),
    'kondisyon.yeniSakatlar.hafta KALAN haftadir; "1. hafta" yazmak kusur.'));

  const macI = ur.find(x => x.tur === 'mac');
  satir.push(ok('mac sonucu bizim gozumuzden', 'Kaybettik · 2-4 Ege Fırtınası',
    macI && macI.baslik, 'Evde 2-4; bizim gol onde, rakip adi yazili.'));

  const kasaI = ur.find(x => x.tur === 'kasa');
  satir.push(ok('kasa iki basamak virgullu', true,
    !!(kasaI && kasaI.baslik.indexOf('13,64 M') >= 0)));
  satir.push(ok('eksi net korunur', true,
    !!(kasaI && kasaI.metin.indexOf('-1,36 M') >= 0),
    'Isaret kaybolursa zarar kar gibi gorunur.'));

  satir.push(ok('rakibin odulu gelmez', undefined,
    ur.find(x => x.tur === 'odul'),
    'Odul r6 oyuncusunun; bizim kutuya DUSMEMELI.'));

   
  const l2 = { takimlar: lig.takimlar };
  kutuyaEkle(l2, ur);
  satir.push(ok('depo lig icinde', 4, l2.gelenKutusu.length));
  satir.push(ok('okunmamis sayisi', 4, okunmamisSayisi(l2)));
  const ilk = l2.gelenKutusu[0].kimlik;
  okunduIsaretle(l2, ilk);
  satir.push(ok('tek ileti okundu', 3, okunmamisSayisi(l2)));
  satir.push(ok('hepsini oku', 0, (hepsiniOku(l2), okunmamisSayisi(l2))));

   
  kutuyaEkle(l2, ur);
  const kimlikler = l2.gelenKutusu.map(x => x.kimlik);
  satir.push(ok('kimlikler benzersiz', kimlikler.length,
    new Set(kimlikler).size,
    'Ayni kimlik iki kez olursa okundu isareti yanlis iletiye gider.'));

   
  const l3 = { takimlar: lig.takimlar };
  kutuyaEkle(l3, ur);
  satir.push(ok('hafta ici sira korunur', ['mac', 'sakatlik', 'ceza', 'kasa'],
    l3.gelenKutusu.map(x => x.tur),
    'Dongu icinde unshift sirayi ters cevirir; tek seferde unshift korur.'));

   
  const bm = (e, q, eg, dg, evde) => ({ hafta: 2, ev: evde ? 'ben' : 'r6', dep: evde ? 'r6' : 'ben', evGol: eg, depGol: dg, olaylar: [], istatistik: { evGucBeklenen: e, depGucBeklenen: q } });
  const yz = m => iletileriUret({ hafta: 2, sonuclar: [m] }, 'ben', lig)[0].metin;
  satir.push(ok('favori 0-1 ile zayif 0-1 ayni cumle degil', true, yz(bm(2.4, .7, 0, 1, true)) !== yz(bm(.7, 2.4, 0, 1, true))));
  satir.push(ok('favori yenilirse beklenmedik ya da buyuk surpriz', true, /Beklenmedik|Büyük sürpriz/.test(yz(bm(2.4, .7, 0, 1, true)))));
  { const H = x => ['Beklenen sonuç.', 'Olağan sonuç.', 'Beklenmedik sonuç.', 'Büyük sürpriz.'].indexOf(macBeklentisi(x, 'ben').hukum); let bz = 0; for (let i = 0; i < 60; i++) { const e = 1 + i * .03, q = 1.6 - i * .02; if (e <= q) continue; const g = H(bm(e, q, 1, 0, true)), b = H(bm(e, q, 1, 1, true)), y = H(bm(e, q, 0, 1, true)); if (!(g <= b && b <= y)) bz++; } satir.push(ok('DENETIM 8 favori icin saskinlik: galibiyet <= beraberlik <= yenilgi', 0, bz)); }
  satir.push(ok('zayif yenilirse beklenen sonuc', true, /Beklenen sonuç/.test(yz(bm(.7, 2.4, 0, 1, true)))));
  const gm = (eg, ol) => yz({ hafta: 2, ev: 'ben', dep: 'r6', evGol: eg, depGol: 1, olaylar: ol }), go = (oyuncu, takim) => ({ tur: 'gol', oyuncu, takim });
  satir.push(ok('beklenti kaydi yoksa golculer yazar; olay sayisi yazilmaz', 'Sahamızda oynandı. Gollerimiz: Ali (2), Can.', gm(3, [go('Ali', 'ben'), go('Veli', 'r6'), go('Ali', 'ben'), { tur: 'sari', oyuncu: 'Can', takim: 'ben' }, go('Can', 'ben'), null])));
  satir.push(ok('beklenti yok, gol yok ya da golcu kaydi yok: uydurma yok', 'Sahamızda oynandı. Gol atamadık.|Sahamızda oynandı. 2 gol attık.', gm(0, [{}]) + '|' + gm(2, [])));
  birimAyarla('₺M'); const bt = tutar(1.5); birimAyarla(''); satir.push(ok('para birimi kuraldan; bossa M', '1,50 ₺M|1,50 M', bt + '|' + tutar(1.5)));
  let yon = 0, top1 = 0, tam = 0; for (let i = 0; i < 400; i++) { const e = .4 + (i % 20) * .13, q = .4 + Math.floor(i / 20) * .13, b1 = macBeklentisi(bm(e, q, 1, 0, true), 'ben'), b2 = macBeklentisi(bm(e, q, 1, 0, false), 'ben'); top1++; if (Math.abs(b1.kazan + b1.berabere + b1.kaybet - 1) < 1e-9) tam++; if ((e > q) === (b1.kazan > b1.kaybet) && Math.abs(b1.kazan - b2.kaybet) < 1e-9) yon++; }
  satir.push(ok('400 durumda yon ve simetri dogru, toplam 1', [top1 - 20, top1].join(), [yon >= top1 - 20 ? top1 - 20 : yon, tam].join(), 'esit guclerde (20 durum) yon aranmaz'));
  {  
    const kk = beklentiKati(), P = l => { const o = [Math.exp(-l)]; for (let j = 1; j <= 40; j++) o.push(o[j - 1] * l / j); return o; }, A = P(1.7 * kk), B = P(0.9 * kk);
    let w = 0, s = 0; A.forEach((x, i) => B.forEach((z, j) => { s += x * z; if (i > j) w += x * z; }));
    const b = macBeklentisi(bm(1.7, 0.9, 1, 0, true), 'ben');
    satir.push(ok('22 Ara kalibrasyon: kazanma = Poisson(lambda x beklentiKati), katsayi pozitif sayi', true, Number.isFinite(kk) && kk > 0 && !!b && Math.abs(b.kazan - w / s) < 1e-9, 'katsayi ' + kk)); }

  

  {
    const gol = (o, t) => ({ tur: 'gol', oyuncu: o, takim: t });
    const B = [
      { sonuclar: [{ ev: 'ben', dep: 'r6', evGol: '2', depGol: 1, olaylar: [] }] },
      { sonuclar: [{ ev: 'ben', dep: 'r6', evGol: NaN, depGol: 1, olaylar: [] }] },
      { sonuclar: [{ ev: 'ben', dep: 'r6', evGol: -1, depGol: 1, olaylar: [] }] },
      { sonuclar: [{ ev: 'ben', dep: 'kayip', evGol: 1, depGol: 1, olaylar: [] }] },
      { sonuclar: [{ ev: 'ben', dep: 'r6', evGol: 1, depGol: 0, olaylar: [], istatistik: { evGucBeklenen: -1, depGucBeklenen: 1 } }] },
      { sonuclar: [{ ev: 'ben', dep: 'r6', evGol: 1, depGol: 0, olaylar: [gol('Ali', 'ben'), gol('Ali', 'ben')] }] },
      { kondisyon: { yeniSakatlar: [{ ad: 'Ali', takim: 'ben', hafta: '3' }] } },
      { kondisyon: { yeniSakatlar: [{ takim: 'ben', hafta: 2 }] } },
      { kondisyon: { yeniSakatlar: [{ ad: 'Ali', takim: 'ben', hafta: 2, mevki: 5 }] } },
      { kondisyon: { iyilesenler: [{ takim: 'ben' }] } },
      { yeniCezalar: [{ ad: 'Ali', takim: 'ben', mac: 'x', sebep: 'kırmızı kart' }] },
      { kasaHareketi: [{ takim: 'ben', gider: 1, net: -1, kasa: 5 }] },
      { kasaHareketi: [{ takim: 'ben', gelir: 2, gider: 1, net: 3, kasa: 5 }] },
      { kasaHareketi: [{ takim: 'ben', gelir: 2, gider: 1, net: 1, kasa: 5, kasaSon: 'abc' }] },
      { odulSonucu: { secilen: [{ ad: 'Ali', takim: 'ben', gol: null, asist: 0, odul: 0.1 }] } },
      { borcSonucu: { olaylar: [{ takim: 'ben', zorlaSatilan: [{ ad: 'Veli', tutar: NaN }], yeniKasa: 1 }] } },
    ];
    const lb = { takimlar: lig.takimlar }; let cumle = 0, cokme = 0;
    for (const x of B) { try { cumle += iletileriUret(Object.assign({ hafta: 4 }, x), 'ben', lb).length; } catch (e) { cokme++; } }
    satir.push(ok('16 bozuk kayit: cumle / cokme / defterdeki atilan', '0/0/16', cumle + '/' + cokme + '/' + ((lb.haberDefteri || {}).atilan || 0)));
    satir.push(ok('temiz uretim kayda haber defteri eklemez', false, 'haberDefteri' in lig));
  }

   
  { const lt = { sezon: 's', oynananHafta: 1, takimlar: lig.takimlar, kasaDefteri: [{ hafta: 1, sezon: 's', hareket: [{ takim: 'ben', net: -1.36 }] }] };
    const u = iletileriUret({ hafta: 1, sonuclar: [{ hafta: 1, ev: 'ben', dep: 'r6', evGol: 1, depGol: 0, olaylar: [] }], kasaHareketi: h.kasaHareketi, kondisyon: { iyilesenler: [{ ad: 'Can', takim: 'ben', sure: 3, kondisyon: 60 }] }, odulSonucu: { secilen: [{ ad: 'Can', takim: 'ben', gol: 1, asist: 0, odul: 0.15 }] } }, 'ben', lt);
    const m = t => (u.find(x => x.tur === t) || {}).metin;
    satir.push(ok('1c: donus suresi, rakip, sezon neti', ['3 hafta sonra yeniden kadroda · kondisyon 60', 'Ege Fırtınası maçında 1 gol · 0 asist · ödül 0,15 M', true], [m('iyilesme'), m('odul'), /Sezon maç neti -1,36 M$/.test(m('kasa') || '')])); }

   
  { const L = { sezon: 's1', takimlar: [{ id: 'ben', kadro: [{ id: 'p1', ad: 'Ali Kaya' }, { id: 'p2', ad: 'Can Er' }, { id: 'p3', ad: 'Can Er' }] }],
      sonuclar: [{ hafta: 1, ev: 'r', dep: 'ben', evGol: 0, depGol: 1 }, { hafta: 1, ev: 'x', dep: 'y', evGol: 2, depGol: 2 }, { hafta: 2, ev: 'ben', dep: 'r', evGol: 2, depGol: 0 }] };
    const B = i => JSON.stringify(iletiBagi(L, i, 'ben'));
    satir.push(ok('bag: mac iletisi o haftanin BIZIM sonucunu acar', JSON.stringify({ tur: 'mac', mac: L.sonuclar[2] }), B({ tur: 'mac', hafta: 2, sezon: 's1' })));
    satir.push(ok('bag: baska sezonun mac iletisi acilmaz', 'null', B({ tur: 'mac', hafta: 2, sezon: 's0' })));
    satir.push(ok('bag: sakat oyuncu kartini acar', JSON.stringify({ tur: 'oyuncu', id: 'p1' }), B({ tur: 'sakatlik', baslik: 'Ali Kaya sakatlandı' })));
    satir.push(ok('bag: ayni adli iki oyuncu varsa hic acilmaz', 'null', B({ tur: 'odul', baslik: 'Can Er maçın oyuncusu' })));
    satir.push(ok('bag: kasa ve borc yerine gider', JSON.stringify([{ tur: 'yer', sayfa: 'lig', hedef: 'kasaKart' }, { tur: 'yer', sayfa: 'takim', hedef: 'borcAlan' }]), JSON.stringify([iletiBagi(L, { tur: 'kasa' }), iletiBagi(L, { tur: 'borc' })])));
    satir.push(ok('bag: bilinmeyen tur ve bos girdi null', 'null,null,null', [B({ tur: 'haber' }), JSON.stringify(iletiBagi(null, {})), JSON.stringify(iletiBagi(L, null))].join())); }

   
  satir.push(ok('h yoksa patlamaz', 0, iletileriUret(null, 'ben', lig).length));
   
  { const dg = (ad, yas, rey, tk, gAd, gYas) => ({ takim: tk, giden: { id: ad, ad, yas, reyting: rey }, gelen: { id: gAd, ad: gAd, yas: gYas, reyting: 60 }, bedel: 0 });
    const Lv = { sezon: 's2', takimlar: [{ id: 'r1', ad: 'Kartal' }, { id: 'r2', ad: 'Aslan' }], emeklilikDefteri: [{ sezon: 's1', degisen: [dg('Eski', 39, 90, 'r1', 'Y', 18)] }, { sezon: 's2', degisen: [dg('Ali', 38, 70, 'r1', 'Can', 17), dg('Veli', 36, 81, 'r2', 'Efe', 19), dg('Deniz', 35, 75, 'r1', 'Ege', 20), dg('Mert', 38, 72, 'r2', 'Arda', 16)] }] };
    const v = emeklilikIletisi(Lv);
    satir.push(ok('veda: tek ileti, baslikta bu sezonun sayisi', 'Sezon arası: 4 oyuncu rakip kulüplerden ayrıldı', v.length === 1 ? v[0].baslik : 'yok'));
    satir.push(ok('veda: en yuksek 3 reyting sirayla, kulup ve yerine gelen kayittan; toplam yazilir; birakti denmez', true,
      v.length === 1 && v[0].metin === 'Veli (36 yaş, reyting 81) Aslan kulübünden ayrıldı; yerine Efe (19 yaş) geldi. Deniz (35 yaş, reyting 75) Kartal kulübünden ayrıldı; yerine Ege (20 yaş) geldi. Mert (38 yaş, reyting 72) Aslan kulübünden ayrıldı; yerine Arda (16 yaş) geldi. Toplam 4 oyuncu değişti.'
      && !/bıraktı/.test(v[0].metin), v.length ? v[0].metin : ''));
    satir.push(ok('veda: bu sezonun defteri yoksa ya da bossa ileti yok', 0, emeklilikIletisi(Object.assign({}, Lv, { sezon: 's3' })).length + emeklilikIletisi(null).length + emeklilikIletisi({ sezon: 's1', emeklilikDefteri: [{ sezon: 's1', degisen: [] }] }).length)); }
  satir.push(ok('benimId yoksa patlamaz', 0, iletileriUret(h, null, lig).length));

  return satir;
}
