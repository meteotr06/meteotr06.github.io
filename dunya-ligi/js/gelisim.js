 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { oynananDk, oynayanlar } from './mac-oynayan.js?v=167955233660272';
import { uretec, tohumla } from './simulasyon.js?v=167955233660272';



export const VARSAYILAN_GELISIM = {
  acik: true,

   
   
   
   
   
  egri: [
    [15,  3.30], [16,  3.10], [17,  3.00], [18,  2.90], [19,  2.70],
    [20,  2.50], [21,  2.20], [22,  1.80], [23,  1.40], [24,  0.90],
    [25,  0.40], [26,  0.10], [27,  0.00], [28, -0.30], [29, -0.40],
    [30, -0.60], [31, -0.80], [32, -1.00], [33, -1.20], [34, -1.40],
    [35, -1.70], [36, -2.00], [37, -2.30], [38, -2.60], [39, -3.00],
    [40, -3.40],
  ],
   
   
   
  egriCarpan: 1.0,
   
   
  yaslanmaCarpani: 1.0,
   
   
   
   
  kaleciYasKaymasi: 3,
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  kaleciKaymasiBanda: false,

   
   
   
   
   
  oynamaTabani: 0.15,
   
   
   
  oynamaVarsayilani: 0.70,
   
   
  oynamaDususeEtkisi: false,

   
   
   
   
   
   
   
   
   
   
   
   
  sapmaEgimi: 1.6,
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  frenBandi: 3,
   
   
  reytingTavan: 94,
  reytingTaban: 45,

   
   
   
   
   
   
  yillikSapmaOrani: 0.35,

   
   
   
   
   
   
   
   
  hizGelisimAgirligi: 0.6,
  hizDususAgirligi: 1.5,
  ozellikTaban: 1,
  ozellikTavan: 99,

   
   
   
   
   
   
   
   
   
   
   
  degerGuncelle: true,
  degerKatPuan: 3,
   
   
   
  degerYasDususYasi: 30,
  degerYasKaybi: 0.11,
  degerTaban: 0.05,

   
   
  gecmisTut: 12,
   
   
   
   
   
   
   
   
   
  emeklilikYasi: 38,
   
  emeklilikUygula: true,
  emeklilikYedekYasi: 35,    

   
   
  tohumOneki: 'gelisim',
};






export function gelisimKurallari(kurallar) {
  const u = (kurallar && kurallar.gelisim) || null;
  if (!u) return VARSAYILAN_GELISIM;
  const g = Object.assign({}, VARSAYILAN_GELISIM, u);
   
   
   
  g.egri = egriDuzelt(g.egri);
  return g;
}



function egriDuzelt(t) {
  if (!Array.isArray(t) || !t.length) return VARSAYILAN_GELISIM.egri;
   
  if (t.every(p => !Array.isArray(p))) {
    const s = t.map(Number);
    if (t.length % 2 || !s.every(Number.isFinite)) return VARSAYILAN_GELISIM.egri;
    t = Array.from({ length: t.length / 2 }, (_, i) => [s[2 * i], s[2 * i + 1]]);
  }
  let duzgun = true;
  for (let i = 0; i < t.length; i++) {
    const p = t[i];
    if (!Array.isArray(p) || p.length < 2
      || typeof p[0] !== 'number' || !Number.isFinite(p[0])
      || typeof p[1] !== 'number' || !Number.isFinite(p[1])
      || (i > 0 && !(p[0] > t[i - 1][0]))) { duzgun = false; break; }
  }
  if (duzgun) return t;
  const temiz = [];
  for (const p of t) {
    const a = sayi(p && p[0], NaN);
    if (!Number.isFinite(a)) continue;
    temiz.push([a, sayi(p && p[1], 0)]);
  }
  temiz.sort((x, y) => x[0] - y[0]);
  const son = [];
  for (const p of temiz) {
    if (son.length && son[son.length - 1][0] === p[0]) son[son.length - 1] = p;
    else son.push(p);
  }
  return son.length ? son : VARSAYILAN_GELISIM.egri;
}

function sayi(x, varsayilan) {
  const v = Number(x);
  return Number.isFinite(v) ? v : varsayilan;
}

function kirp(x, en, cok) {
  return Math.max(en, Math.min(cok, x));
}

function yuvarla(x, basamak) {
  const k = Math.pow(10, basamak || 0);
  return Math.round(x * k) / k;
}






export function egriDegeri(yas, g, kaleciMi) {
  const t = (g && Array.isArray(g.egri) && g.egri.length)
    ? g.egri : VARSAYILAN_GELISIM.egri;
  const y = sayi(yas, 24) - (kaleciMi ? sayi(g && g.kaleciYasKaymasi, 0) : 0);
   
   
   
  let enK = null, enB = null, alt = null, ust = null;
  for (let i = 0; i < t.length; i++) {
    const a = sayi(t[i] && t[i][0], NaN);
    if (!Number.isFinite(a)) continue;
    const d = sayi(t[i] && t[i][1], 0);
    if (!enK || a < enK[0]) enK = [a, d];
    if (!enB || a > enB[0]) enB = [a, d];
    if (a <= y && (!alt || a > alt[0])) alt = [a, d];
    if (a >= y && (!ust || a < ust[0])) ust = [a, d];
  }
  if (!enK) return 0;                       
  let v;
  if (y <= enK[0]) v = enK[1];
  else if (y >= enB[0]) v = enB[1];
  else if (alt && ust) {
    v = (ust[0] === alt[0]) ? alt[1]
      : alt[1] + (ust[1] - alt[1]) * (y - alt[0]) / (ust[0] - alt[0]);
  } else v = 0;
  v *= sayi(g && g.egriCarpan, 1);
  if (v < 0) v *= sayi(g && g.yaslanmaCarpani, 1);
  return Number.isFinite(v) ? yuvarla(v, 4) : 0;
}



export function potansiyelBandi(yas, g, kaleciMi) {
  const t = (g && Array.isArray(g.egri) && g.egri.length)
    ? g.egri : VARSAYILAN_GELISIM.egri;
   
   
  let sonYas = null;
  for (let i = 0; i < t.length; i++) {
    const a = sayi(t[i] && t[i][0], NaN);
    if (Number.isFinite(a) && (sonYas === null || a > sonYas)) sonYas = a;
  }
  if (sonYas === null) return 0;
   
   
   
  const kaymaUygula = !!(g && g.kaleciKaymasiBanda) && !!kaleciMi;
  let toplam = 0;
  for (let a = sayi(yas, 24); a <= sonYas; a++) {
    const v = egriDegeri(a, g, kaymaUygula);
    if (v <= 0) break;
    toplam += v;
  }
  return yuvarla(toplam, 4);
}



export function egriTablosu(kurallar) {
  const g = gelisimKurallari(kurallar);
  return g.egri.map(([yas]) => ({
    yas,
    saha: egriDegeri(yas, g, false),
    kaleci: egriDegeri(yas, g, true),
    bant: potansiyelBandi(yas, g, false),
  }));
}




const TABAN_ALANLAR = ['yas', 'reyting', 'hucum', 'orta', 'defans', 'hiz',
  'kaleci', 'deger'];



export function tabanAl(oyuncu) {
  if (oyuncu.gelisimTaban) return oyuncu.gelisimTaban;
  const t = {};
  for (const a of TABAN_ALANLAR) t[a] = sayi(oyuncu[a], a === 'yas' ? 24 : 0);
  if (!t.reyting) t.reyting = 60;
  oyuncu.gelisimTaban = t;
  return t;
}



export function potansiyel(oyuncu, kurallar, hazir) {
  const g = hazir ? hazir.g : gelisimKurallari(kurallar);
  const taban = tabanAl(oyuncu);
  const r = uretec(tohumla('potansiyel|' + String(oyuncu.id)))();
  const kl = oyuncu.mevki === 'KL', an = (kl ? 'k' : 's') + taban.yas;
  let bant = hazir ? hazir.bant.get(an) : undefined;
  if (bant === undefined) { bant = potansiyelBandi(taban.yas, g, kl); if (hazir) hazir.bant.set(an, bant); }
  const pay = Math.pow(r, sayi(g.sapmaEgimi, 1.6));
  return yuvarla(Math.min(sayi(g.reytingTavan, 94), taban.reyting + bant * pay), 2);
}




export const GELISIM_PROFILLERI = [
  

  { kod: 'duzenli',   ad: 'Düzenli',        pay: 34, hizKat: 1.00, yasEsigi: 28,
    aciklama: 'Beklendiği gibi gelişir.' },
  { kod: 'erken',     ad: 'Erken patlayan', pay: 16, hizKat: 1.35, yasEsigi: 24,
    aciklama: 'Hızlı açılır, erken zirveye ulaşır ve erken yavaşlar.' },
  { kod: 'gec',       ad: 'Geç gelişen',    pay: 16, hizKat: 0.70, yasEsigi: 31,
    aciklama: 'Uzun süre yavaş, sonra geç yaşta açılır.' },
  { kod: 'uzunZirve', ad: 'Uzun zirveli',   pay: 14, hizKat: 1.00, yasEsigi: 33,
    aciklama: 'Normal gelişir ama zirvesini çok uzun korur.' },
  { kod: 'gecOlgun',  ad: 'Geç olgunlaşan', pay: 12, hizKat: 0.85, yasEsigi: 30,
    aciklama: '25 yaşından sonra bile gelişmeye devam eder.' },
  { kod: 'sonen',     ad: 'Çabuk sönen',    pay:  8, hizKat: 1.25, yasEsigi: 22,
    aciklama: 'Çok hızlı açılır ama çok erken durur.' },
];



export function gelisimProfili(oyuncu) {
  const kimlik = String((oyuncu && oyuncu.id) || '');
  const toplam = GELISIM_PROFILLERI.reduce((t, x) => t + x.pay, 0);
  const r = uretec(tohumla('profil|' + kimlik))();
  let esik = r * toplam;
  for (const pr of GELISIM_PROFILLERI) {
    esik -= pr.pay;
    if (esik <= 0) return pr;
  }
  return GELISIM_PROFILLERI[0];
}






export function gelistir(durum, secenek) {
  const g = gelisimKurallari(secenek.kurallar);
  const yas = sayi(durum.yas, 24);
  const eski = sayi(durum.reytingHam, 60);
  const pot = sayi(secenek.potansiyel, eski);
  const ham = egriDegeri(yas, g, !!durum.kaleciMi);

  let oynamaCarpani = 1;
  let fren = 1;
  let degisim;
  if (ham > 0) {
    const taban = kirp(sayi(g.oynamaTabani, 0.15), 0, 1);
    const pay = kirp(sayi(secenek.oynamaPayi, 1), 0, 1);
    oynamaCarpani = taban + (1 - taban) * pay;
    fren = kirp((pot - eski) / Math.max(0.01, sayi(g.frenBandi, 3)), 0, 1);
    degisim = ham * oynamaCarpani * fren;
  } else {
    if (g.oynamaDususeEtkisi) {
      const taban = kirp(sayi(g.oynamaTabani, 0.15), 0, 1);
      oynamaCarpani = taban + (1 - taban) * kirp(sayi(secenek.oynamaPayi, 1), 0, 1);
      degisim = ham * oynamaCarpani;
    } else {
      degisim = ham;
    }
  }

   
  let sapmaCarpani = 1;
  const oran = sayi(g.yillikSapmaOrani, 0);
  if (oran > 0) {
    const r = uretec(tohumla(String(g.tohumOneki || 'gelisim') + '|'
      + String(durum.id) + '|' + String(secenek.indeks)))();
    sapmaCarpani = 1 + (r - 0.5) * 2 * oran;
  }
  degisim *= sapmaCarpani;

   
   
  const tavan = ham > 0
    ? Math.min(sayi(g.reytingTavan, 94), Math.max(pot, eski))
    : sayi(g.reytingTavan, 94);
  let yeni = kirp(eski + degisim, sayi(g.reytingTaban, 45), tavan);
   
   
   
   
   
   
   
   
  let sayisalHata = false;
  if (!Number.isFinite(yeni)) { yeni = eski; degisim = 0; sayisalHata = true; }
  const gercekDegisim = yeni - eski;
   
   
   
   
   
  const kirpildi = Math.abs(degisim - gercekDegisim) > 0.005;

   
  const hizAgirlik = gercekDegisim >= 0
    ? sayi(g.hizGelisimAgirligi, 1) : sayi(g.hizDususAgirligi, 1);
  const hizDegisimi = gercekDegisim * hizAgirlik;

  return {
    yas, yeniYas: yas + 1,
    eski: yuvarla(eski, 2), yeni: yuvarla(yeni, 2),
    degisim: yuvarla(gercekDegisim, 2),
    carpimDegisimi: yuvarla(degisim, 2), kirpildi, sayisalHata,
    tavan: yuvarla(tavan, 2),
    ham, oynamaCarpani: yuvarla(oynamaCarpani, 3), fren: yuvarla(fren, 3),
    sapmaCarpani: yuvarla(sapmaCarpani, 3),
    hizDegisimi: yuvarla(hizDegisimi, 2),
    yeniHiz: yuvarla(sayi(durum.hizHam, 0) + hizDegisimi, 2),
  };
}



export function onIzle(oyuncu, sezonSayisi, secenek) {
  const s = secenek || {};
  const o = oyuncu || {};
  const kayit = (s.lig && s.lig.gelisimDefteri && s.lig.gelisimDefteri.oyuncular)
    ? s.lig.gelisimDefteri.oyuncular[o.id] : null;
  let durum, bas = null, pot = null, tabandanBasladi = false;

  if (s.durum) {
    durum = Object.assign({}, s.durum);
  } else if (kayit && kayit.taban) {
    durum = {
      id: o.id,
      kaleciMi: (kayit.kaleciMi === undefined) ? (o.mevki === 'KL') : !!kayit.kaleciMi,
      yas: sayi(kayit.yas, sayi(kayit.taban.yas, 24)),
      reytingHam: sayi(kayit.reytingHam, sayi(kayit.taban.reyting, 60)),
      hizHam: sayi(kayit.hizHam, sayi(kayit.taban.hiz, 0)),
    };
    bas = sayi(kayit.sezonSayisi, 0) + 1;
    if (Number.isFinite(Number(kayit.potansiyel))) pot = Number(kayit.potansiyel);
  } else {
    const taban = tabanAl(o);
    durum = {
      id: o.id, kaleciMi: o.mevki === 'KL',
      yas: taban.yas, reytingHam: taban.reyting, hizHam: taban.hiz,
    };
    tabandanBasladi = true;
  }
   
  if (Number.isFinite(Number(s.potansiyel))) pot = Number(s.potansiyel);
  if (s.baslangicIndeks !== undefined) bas = sayi(s.baslangicIndeks, 1);
  if (pot === null) pot = potansiyel(o, s.kurallar);
  if (bas === null) bas = 1;

  const satirlar = [];
  for (let i = 0; i < Math.max(0, sayi(sezonSayisi, 0)); i++) {
    const a = gelistir(durum, {
      kurallar: s.kurallar, potansiyel: pot,
      oynamaPayi: sayi(s.oynamaPayi, 1), indeks: bas + i,
    });
    satirlar.push(Object.assign({ indeks: bas + i }, a));
    durum.yas = a.yeniYas;
    durum.reytingHam = a.yeni;
    durum.hizHam = a.yeniHiz;
  }
  return { satirlar, son: durum, potansiyel: pot, tabandanBasladi,
    baslangicIndeks: bas };
}






export function oynamaPaylari(lig, kurallar) {
  const g = gelisimKurallari(kurallar);
  const oynanan = {};
   
  const eksikSay = {};
   
   
   
   
   
  const takimMac = {};
  const tumTakimMac = {};
  let kayitliMac = 0, toplamSonuc = 0;
  for (const s of ((lig && lig.sonuclar) || [])) {
    toplamSonuc++;
    tumTakimMac[s.ev] = (tumTakimMac[s.ev] || 0) + 1;
    tumTakimMac[s.dep] = (tumTakimMac[s.dep] || 0) + 1;
     
     
     
    const evL = Array.isArray(s.evOnbirId) ? s.evOnbirId
      : (Array.isArray(s.evOnbirIdler) ? s.evOnbirIdler : null);
    const depL = Array.isArray(s.depOnbirId) ? s.depOnbirId
      : (Array.isArray(s.depOnbirIdler) ? s.depOnbirIdler : null);
    if (!evL && !depL) continue;
    kayitliMac++;
     
     
    if (evL) {
      takimMac[s.ev] = (takimMac[s.ev] || 0) + 1;
      for (const id of (s.evDakika ? oynayanlar(s, 'ev') : evL)) oynanan[id] = (oynanan[id] || 0) + (s.evDakika ? Math.min(1, oynananDk(s, 'ev', id) / 90) : 1);
      for (const id of s.evEksikId || []) if (!evL.includes(id)) eksikSay[id] = (eksikSay[id] || 0) + 1;
    }
    if (depL) {
      takimMac[s.dep] = (takimMac[s.dep] || 0) + 1;
      for (const id of (s.depDakika ? oynayanlar(s, 'dep') : depL)) oynanan[id] = (oynanan[id] || 0) + (s.depDakika ? Math.min(1, oynananDk(s, 'dep', id) / 90) : 1);
      for (const id of s.depEksikId || []) if (!depL.includes(id)) eksikSay[id] = (eksikSay[id] || 0) + 1;
    }
  }
   
  const oyuncuTakim = {};
  for (const t of ((lig && lig.takimlar) || [])) {
    for (const o of (t.kadro || [])) if (o && o.id) oyuncuTakim[o.id] = t.id;
  }
  const maclar = Object.values(tumTakimMac);
  const toplamMac = maclar.length
    ? Math.max.apply(null, maclar)
    : Math.max(1, sayi((lig || {}).oynananHafta, 1));
  const varsayilan = kirp(sayi(g.oynamaVarsayilani, 0.7), 0, 1);
  const kapsam = toplamSonuc ? yuvarla(kayitliMac / toplamSonuc, 4) : 0;
  if (!kayitliMac) {
    return {
      kaynak: 'tahmin', toplamMac, kayitliMac, toplamSonuc, kapsam,
      oynanan: {}, takimMac, tumTakimMac, pay: {}, varsayilan,
      uyari: 'Oynama süresi ölçülemedi (maç sonuçlarında ilk onbir kaydı '
        + 'yok); herkes için varsayılan ' + varsayilan + ' kullanıldı.',
    };
  }
   
   
   
   
  const pay = {};
  for (const t of ((lig && lig.takimlar) || [])) {
    const bolen = sayi(takimMac[t.id], 0);
    if (bolen <= 0) continue;
    for (const o of (t.kadro || [])) {
      if (!o || !o.id) continue;
      const bu = bolen - Math.min(bolen, sayi(eksikSay[o.id], 0));    
      pay[o.id] = bu > 0 ? kirp(sayi(oynanan[o.id], 0) / bu, 0, 1) : 0;
    }
  }
  for (const id of Object.keys(oynanan)) {
    if (pay[id] !== undefined) continue;
    const bolen = Math.max(1, sayi(takimMac[oyuncuTakim[id]], kayitliMac));
    pay[id] = kirp(oynanan[id] / bolen, 0, 1);
  }
  const tam = kayitliMac === toplamSonuc;
  return {
    kaynak: tam ? 'olculen' : 'kismi',
    toplamMac, kayitliMac, toplamSonuc, kapsam,
    oynanan, takimMac, tumTakimMac, pay, varsayilan,
    uyari: tam ? null
      : ('Oynama süresi KISMEN ölçüldü: sezonun ' + toplamSonuc
        + ' maçından ' + kayitliMac + ' tanesinde ilk onbir kaydı var ('
        + Math.round(kapsam * 100) + '%). Pay yalnızca o maçlardan '
        + 'hesaplandı; kaydı hiç olmayan takımın oyuncuları için '
        + 'varsayılan ' + varsayilan + ' kullanıldı.'),
  };
}



function payiAl(paylar, id) {
  if (!paylar) return 1;
  if (paylar.kaynak === 'tahmin') return sayi(paylar.varsayilan, 0.7);
  const p = paylar.pay ? paylar.pay[id] : undefined;
  if (p === undefined) return sayi(paylar.varsayilan, 0.7);
  return sayi(p, 0);    
}

 
function payOlculduMu(paylar, id) {
  if (!paylar || paylar.kaynak === 'tahmin') return false;
  return !!(paylar.pay && paylar.pay[id] !== undefined);
}






export function defteriHazirla(lig, yazilacakMi) {
  const bos = { gecenSezon: 0, islenenSezonlar: [], oyuncular: {} };
  if (!lig) return bos;
  if (!lig.gelisimDefteri) {
    if (!yazilacakMi) return bos;
    lig.gelisimDefteri = {};
  }
  const d = lig.gelisimDefteri;
  if (!yazilacakMi) {
    return {
      gecenSezon: Number.isFinite(d.gecenSezon) ? d.gecenSezon : 0,
      islenenSezonlar: Array.isArray(d.islenenSezonlar) ? d.islenenSezonlar : [],
      oyuncular: (d.oyuncular && typeof d.oyuncular === 'object') ? d.oyuncular : {},
    };
  }
  if (!Number.isFinite(d.gecenSezon)) d.gecenSezon = 0;
  if (!Array.isArray(d.islenenSezonlar)) d.islenenSezonlar = [];
  if (!d.oyuncular || typeof d.oyuncular !== 'object') d.oyuncular = {};
  return d;
}



function kayittanGiydir(oyuncu, kayit, g) {
  const taban = kayit.taban;
  if (kayit.kaleciMi === undefined) kayit.kaleciMi = (oyuncu.mevki === 'KL');
  if (!kayit.mevki && oyuncu.mevki) kayit.mevki = oyuncu.mevki;
   
   
   
  const bozuk = !Number.isFinite(Number(kayit.reytingHam));
  const delta = sayi(kayit.reytingHam, taban.reyting) - taban.reyting;
  const enAz = sayi(g.ozellikTaban, 1);
  const enCok = sayi(g.ozellikTavan, 99);
  const oz = k => Number(kayit.ozel && kayit.ozel[k]) || 0;    

  oyuncu.gelisimTaban = taban;
  if (bozuk) oyuncu.gelisimBozuk = true;
  else if (oyuncu.gelisimBozuk) delete oyuncu.gelisimBozuk;
  oyuncu.yas = kayit.yas;
  oyuncu.reytingHam = yuvarla(sayi(kayit.reytingHam, taban.reyting), 2);
  oyuncu.reyting = Math.round(oyuncu.reytingHam);
  for (const alan of ['hucum', 'orta', 'defans']) {
    oyuncu[alan] = Math.round(kirp(taban[alan] + delta + oz(alan), enAz, enCok));
  }
   
   
   
   
   
  oyuncu.kaleci = oyuncu.mevki === 'KL'
    ? Math.round(kirp(taban.kaleci + delta + oz('kaleci'), enAz, enCok))
    : taban.kaleci;
  oyuncu.hizHam = yuvarla(sayi(kayit.hizHam, taban.hiz), 2);
  oyuncu.hiz = Math.round(kirp(oyuncu.hizHam + oz('hiz'), enAz, enCok));
  oyuncu.potansiyel = kayit.potansiyel;
  oyuncu.gelisimSezon = kayit.sezonSayisi;
  if (g.degerGuncelle) {
    oyuncu.deger = degerHesapla(taban.deger, taban.yas, delta, kayit.yas, g);
  }
  return oyuncu;
}



export function degerHesapla(tabanDeger, tabanYas, reytingDegisimi, yas, g) {
  const havuzDeger = Math.max(0, sayi(tabanDeger, 0));
  let d = havuzDeger;
  d *= Math.pow(2, sayi(reytingDegisimi, 0)
    / Math.max(0.5, sayi(g && g.degerKatPuan, 3)));
  const esik = Math.max(sayi(g && g.degerYasDususYasi, 30), sayi(tabanYas, 24));
  const fazla = Math.max(0, sayi(yas, 24) - esik);
  if (fazla > 0) {
    d *= Math.pow(1 - kirp(sayi(g && g.degerYasKaybi, 0), 0, 0.9), fazla);
  }
  if (!Number.isFinite(d)) d = havuzDeger;
  const dip = Math.min(Math.max(0, sayi(g && g.degerTaban, 0.05)), havuzDeger);
  return yuvarla(Math.max(dip, d), 2);
}





export function antrenmanKazanciniIsle(lig, oyuncu, yeniReyting, kurallar) {
  const bos = { islendi: false, once: 0, sonra: 0, delta: 0 };
  if (!lig || !oyuncu || !oyuncu.id) return bos;
  const yr = Number(yeniReyting);
  if (!Number.isFinite(yr)) return bos;

  const g = gelisimKurallari(kurallar);
  const d = defteriHazirla(lig, true);         
  if (!d || !d.oyuncular) return bos;

  const taban = tabanAl(oyuncu);
  let kayit = d.oyuncular[oyuncu.id];
  if (!kayit || !kayit.taban) {
    

    kayit = {
      taban: taban,
      yas: Number.isFinite(Number(oyuncu.yas)) ? Number(oyuncu.yas) : taban.yas,
      reytingHam: taban.reyting,
      hizHam: Number.isFinite(Number(oyuncu.hizHam)) ? Number(oyuncu.hizHam) : taban.hiz,
      

      potansiyel: Number.isFinite(Number(oyuncu.potansiyel))
        ? Number(oyuncu.potansiyel) : potansiyel(oyuncu, kurallar),
      sezonSayisi: Number(d.gecenSezon) || 0,
    };
    d.oyuncular[oyuncu.id] = kayit;
  }
  const once = Number(kayit.reytingHam);
  kayit.reytingHam = Math.round(yr * 100) / 100;
   
  { const k2 = Math.round((Number(kayit.antrenmanSezon) || 0) * 100 + (kayit.reytingHam - once) * 100) / 100; if (k2) kayit.antrenmanSezon = Math.round(k2 * 100) / 100; else delete kayit.antrenmanSezon; }
   
  kayittanGiydir(oyuncu, kayit, g);
  return { islendi: true, once: once, sonra: kayit.reytingHam,
    delta: Math.round((kayit.reytingHam - once) * 100) / 100 };
}

 
export const OZEL_TAVAN = 8;
export function ozellikKazanci(lig, oyuncu, alan, miktar, kurallar) {
  const d = defteriHazirla(lig, true), k0 = d && d.oyuncular && oyuncu && d.oyuncular[oyuncu.id]; if (!k0 && miktar > 0) antrenmanKazanciniIsle(lig, oyuncu, Number.isFinite(Number(oyuncu.reytingHam)) ? Number(oyuncu.reytingHam) : Number(oyuncu.reyting), kurallar);
  const k = d && d.oyuncular && d.oyuncular[oyuncu && oyuncu.id]; if (!k || !['hiz', 'hucum', 'orta', 'defans', 'kaleci'].includes(alan) || !(miktar > 0)) return 0;
  if (!k.ozel) k.ozel = {}; const a = Number(k.ozel[alan]) || 0, b = Math.min(OZEL_TAVAN, Math.round((a + miktar) * 1000) / 1000); k.ozel[alan] = b; kayittanGiydir(oyuncu, k, gelisimKurallari(kurallar)); return Math.round((b - a) * 1000) / 1000;
}



export function sahipsizSezon(o, d) {
  const dogum = Math.max(0, Number(o && o.dogumGecen) || 0);
  return Math.max(0, (Number(d && d.gecenSezon) || 0) - dogum);
}

export function giydir(oyuncular, lig, kurallar) {
  const g = gelisimKurallari(kurallar), hazir = { g, bant: new Map() };
   
   
   
   
   
   
  if (!lig) {
    return { giydirilen: 0, defterden: 0, sahipsiz: 0, havuzHali: 0, bozuk: 0 };
  }
  const d = defteriHazirla(lig, false);    
   
   
   
   
  let defterden = 0, sahipsiz = 0, bozuk = 0, havuzHali = 0;
  for (const o of (oyuncular || [])) {
    if (!o || !o.id) continue;
    const kayit = d.oyuncular[o.id];
    if (kayit && kayit.taban) {
      kayittanGiydir(o, kayit, g);
      if (o.gelisimBozuk) bozuk++;
      defterden++;
      continue;
    }
    const taban = tabanAl(o);
    const gecen = sahipsizSezon(o, d);
    if (gecen <= 0) {
       
       
      kayittanGiydir(o, {
        taban, yas: taban.yas, reytingHam: taban.reyting, hizHam: taban.hiz,
        potansiyel: potansiyel(o, kurallar, hazir), sezonSayisi: 0,
      }, g);
      havuzHali++;
      continue;
    }
    const ileri = onIzle(o, gecen, { kurallar, oynamaPayi: 0 });
    kayittanGiydir(o, {
      taban, yas: ileri.son.yas, reytingHam: ileri.son.reytingHam,
      hizHam: ileri.son.hizHam, potansiyel: ileri.potansiyel,
      sezonSayisi: gecen,
    }, g);
    o.gelisimSahipsiz = true;
    sahipsiz++;
  }
  return { giydirilen: defterden + sahipsiz + havuzHali,
    defterden, sahipsiz, havuzHali, bozuk };
}



export function ligiGiydir(lig, kurallar) {
  if (!lig || !Array.isArray(lig.takimlar)) return { takim: 0, oyuncu: 0 };
  let oyuncu = 0;
  for (const t of lig.takimlar) {
    if (Array.isArray(t.kadro)) oyuncu += giydir(t.kadro, lig, kurallar).giydirilen;
    if (Array.isArray(t.sabitOnbir)) giydir(t.sabitOnbir, lig, kurallar);
  }
  if (Array.isArray(lig.serbestHavuz)) giydir(lig.serbestHavuz, lig, kurallar);
  if (Array.isArray(lig.waiverListesi)) giydir(lig.waiverListesi, lig, kurallar);
  return { takim: lig.takimlar.length, oyuncu };
}






export function gecmisiSadelestir(kayit, kadroda, tut) {
  const n = kadroda ? tut : Math.min(tut, 3), tam = kadroda ? 2 : 1, l = (kayit.gecmis || []).slice(-n);
  kayit.gecmis = l.map((x, i) => (i >= l.length - tam || !x || x.ham === undefined) ? x
    : Object.assign({ indeks: x.indeks, sezon: x.sezon, yas: x.yas, eski: x.eski, yeni: x.yeni, degisim: x.degisim }, x.antrenman ? { antrenman: x.antrenman } : {}));
}



export function sezonuIsle(lig, kurallar, secenek) {
  const g = gelisimKurallari(kurallar);
  const s = secenek || {};
  const sezon = String(s.sezon || (lig && lig.sezon) || '');
  if (!g.acik) {
    return { atlandi: true, sebep: 'Gelişim kuralı kapalı.',
      sezon, indeks: 0, oynamaKaynagi: 'yok', satirlar: [], ozet: {} };
  }
   
  const d = defteriHazirla(lig, true);
  if (sezon && d.islenenSezonlar.indexOf(sezon) >= 0) {
    return { atlandi: true,
      sebep: sezon + ' sezonu için gelişim daha önce işlendi; iki kez uygulanmaz.',
      sezon, indeks: d.gecenSezon, oynamaKaynagi: 'yok', satirlar: [], ozet: {} };
  }

  const paylar = oynamaPaylari(lig, kurallar);
  const indeks = d.gecenSezon + 1;
  const satirlar = [];

  for (const t of (lig.takimlar || [])) {
    for (const o of (t.kadro || [])) {
      if (!o || !o.id) continue;
      const taban = tabanAl(o);
      let kayit = d.oyuncular[o.id];

       
       
      if (!kayit || !kayit.taban) {
        const pot = potansiyel(o, kurallar);
        let durum = {
          id: o.id, kaleciMi: o.mevki === 'KL',
          yas: taban.yas, reytingHam: taban.reyting, hizHam: taban.hiz,
        };
        const gecen = sahipsizSezon(o, d);
        if (gecen > 0) {
          durum = onIzle(o, gecen,
            { kurallar, oynamaPayi: 0, potansiyel: pot, durum }).son;
        }
        kayit = d.oyuncular[o.id] = {
          taban, potansiyel: pot, sezonSayisi: d.gecenSezon,
           
           
           
          kaleciMi: o.mevki === 'KL', mevki: o.mevki,
          yas: durum.yas, reytingHam: durum.reytingHam, hizHam: durum.hizHam,
          gecmis: [],
        };
      }

      const pay = payiAl(paylar, o.id);
      const payOlculdu = payOlculduMu(paylar, o.id);
      const a = gelistir({
        id: o.id, kaleciMi: o.mevki === 'KL',
        yas: kayit.yas, reytingHam: kayit.reytingHam, hizHam: kayit.hizHam,
      }, { kurallar, potansiyel: kayit.potansiyel, oynamaPayi: pay, indeks });

      kayit.yas = a.yeniYas;
      kayit.reytingHam = a.yeni;
      kayit.hizHam = a.yeniHiz;
      kayit.sezonSayisi = indeks;
      kayit.gecmis = (kayit.gecmis || []).concat([{
        indeks, sezon, yas: a.yas, eski: a.eski, yeni: a.yeni,
        degisim: a.degisim, carpimDegisimi: a.carpimDegisimi,
        kirpildi: a.kirpildi, tavan: a.tavan,
        ham: a.ham, oynama: a.oynamaCarpani,
        oynamaPayi: yuvarla(pay, 3), fren: a.fren, sapma: a.sapmaCarpani,
        sayisalHata: a.sayisalHata,
        ...(Number(kayit.antrenmanSezon) ? { antrenman: kayit.antrenmanSezon } : {}),    
         
         
         
        oynamaKaynagi: payOlculdu ? paylar.kaynak : 'tahmin',
      }]);
      gecmisiSadelestir(kayit, true, Math.max(1, sayi(g.gecmisTut, 12)));
      delete kayit.antrenmanSezon;

      kayittanGiydir(o, kayit, g);
      satirlar.push({
        takim: t.id, takimAd: t.ad, id: o.id, ad: o.ad, mevki: o.mevki,
        yas: a.yeniYas, eskiReyting: Math.round(a.eski),
        yeniReyting: Math.round(a.yeni), degisim: a.degisim,
        potansiyel: kayit.potansiyel, oynamaPayi: yuvarla(pay, 3),
        payOlculdu, sayisalHata: a.sayisalHata,
        ham: a.ham, fren: a.fren, sapma: a.sapmaCarpani,
      });
    }
  }

   
   
   
   
   
   
   
   
   
   
   
   
   
  let sahipsizKayit = 0;
   
   
   
   
  let havuzHaritasi = null;
  const mevkiBul = (id) => {
    if (!Array.isArray(s.havuz)) return undefined;
    if (!havuzHaritasi) {
      havuzHaritasi = new Map();
      for (const x of s.havuz) if (x && x.id) havuzHaritasi.set(String(x.id), x.mevki);
    }
    return havuzHaritasi.get(String(id));
  };
  for (const id of Object.keys(d.oyuncular)) {
    const k = d.oyuncular[id];
    if (!k || !k.taban) continue;
    const gecen = indeks - sayi(k.sezonSayisi, 0);
    if (gecen <= 0) continue;
    if (k.kaleciMi === undefined) {
      const mv = mevkiBul(id);
      if (mv !== undefined) { k.kaleciMi = (mv === 'KL'); if (!k.mevki) k.mevki = mv; }
    }
    const ileri = onIzle({ id, mevki: k.kaleciMi ? 'KL' : (k.mevki || '') }, gecen, {
      kurallar, oynamaPayi: 0, potansiyel: k.potansiyel,
      baslangicIndeks: sayi(k.sezonSayisi, 0) + 1,
      durum: { id, kaleciMi: !!k.kaleciMi, yas: k.yas,
        reytingHam: k.reytingHam, hizHam: k.hizHam },
    });
    const yeniGecmis = ileri.satirlar.map(a => ({
      indeks: a.indeks, sezon: (a.indeks === indeks ? sezon : ''),
      yas: a.yas, eski: a.eski, yeni: a.yeni,
      degisim: a.degisim, carpimDegisimi: a.carpimDegisimi,
      kirpildi: a.kirpildi, tavan: a.tavan, sayisalHata: a.sayisalHata,
      ham: a.ham, oynama: a.oynamaCarpani, oynamaPayi: 0,
      fren: a.fren, sapma: a.sapmaCarpani, oynamaKaynagi: 'kadrosuz',
    }));
    k.yas = ileri.son.yas;
    k.reytingHam = ileri.son.reytingHam;
    k.hizHam = ileri.son.hizHam;
    k.sezonSayisi = indeks;
    k.gecmis = (k.gecmis || []).concat(yeniGecmis);
    gecmisiSadelestir(k, false, Math.max(1, sayi(g.gecmisTut, 12)));
    sahipsizKayit++;
  }

  d.gecenSezon = indeks;
  if (sezon) d.islenenSezonlar = d.islenenSezonlar.concat([sezon]).slice(-60);

   
  if (Array.isArray(s.havuz)) giydir(s.havuz, lig, kurallar);
  ligiGiydir(lig, kurallar);

  const gelisen = satirlar.filter(x => x.degisim > 0.05);
  const erisen = satirlar.filter(x => x.degisim < -0.05);
  const sirali = satirlar.slice().sort((a, b) => b.degisim - a.degisim);
  const tahminli = satirlar.filter(x => !x.payOlculdu).length;
  const hatali = satirlar.filter(x => x.sayisalHata).length;
  return {
    atlandi: false, sezon, indeks, oynamaKaynagi: paylar.kaynak,
    satirlar,
    ozet: {
      oyuncu: satirlar.length,
      gelisen: gelisen.length, erisen: erisen.length,
      enCokGelisen: sirali.slice(0, 5),
      enCokErisen: sirali.slice(-5).reverse(),
      ortalamaDegisim: satirlar.length
        ? yuvarla(satirlar.reduce((t, x) => t + x.degisim, 0) / satirlar.length, 2)
        : 0,
       
      kadrosuzKayit: sahipsizKayit,
       
      tahminliOyuncu: tahminli,
      oynamaKapsami: paylar.kapsam,
       
       
      oynamaUyarisi: paylar.uyari || null,
       
       
      sayisalHataUyarisi: hatali
        ? (hatali + ' oyuncu için gelişim sayısı üretilemedi (eğri tablosu '
          + 'bozuk olabilir); o oyuncular olduğu yerde bırakıldı.')
        : null,
    },
  };
}






export function gelisimDokumu(lig, takimId, kurallar) {
  const g = gelisimKurallari(kurallar);
  const d = defteriHazirla(lig, false);    
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return [];
  return (t.kadro || []).map(o => {
    const k = d.oyuncular[o.id];
    const pot = k ? k.potansiyel : potansiyel(o, kurallar);
    const rey = k ? sayi(k.reytingHam, o.reyting) : sayi(o.reyting, 0);
    const son = k && k.gecmis && k.gecmis.length ? k.gecmis[k.gecmis.length - 1] : null;
     
     
     
     
    const kalanBant = potansiyelBandi(sayi(o.yas, 24), g, o.mevki === 'KL');
    return {
      id: o.id, ad: o.ad, mevki: o.mevki, yas: o.yas,
      reyting: Math.round(rey), reytingHam: yuvarla(rey, 2),
      potansiyel: pot,
      kalanBant,
      gelisebilir: kalanBant > 0 && pot > rey,
      bosluk: yuvarla(Math.max(0, Math.min(pot - rey, kalanBant)), 2),
      sonDegisim: son ? son.degisim : 0,
      sonOynamaPayi: son ? son.oynamaPayi : null,
      gecmis: k ? (k.gecmis || []) : [],
    };
  }).sort((a, b) => b.sonDegisim - a.sonDegisim);
}



export function emekliAdaylari(lig, kurallar) {
  const g = gelisimKurallari(kurallar);
  const yas = sayi(g.emeklilikYasi, 0);
  if (!yas) return [];
  const liste = [];
  for (const t of ((lig && lig.takimlar) || [])) {
    for (const o of (t.kadro || [])) {
      if (sayi(o.yas, 0) >= yas) {
        liste.push({ takim: t.id, takimAd: t.ad, id: o.id, ad: o.ad, yas: o.yas });
      }
    }
  }
  return liste.sort((a, b) => b.yas - a.yas);
}



export function denetimDokumu(lig, oyuncuId) {
  const d = defteriHazirla(lig, false);    
  const k = d.oyuncular[oyuncuId];
  if (!k) {
    return { bulundu: false,
      satirlar: ['Bu oyuncu hiç kadroya girmemiş; sahipsiz olarak '
        + d.gecenSezon + ' sezon yaşlandırıldı (oynama payı 0).'] };
  }
  const satirlar = [
    'Havuzdaki hâli: ' + k.taban.yas + ' yaş, ' + k.taban.reyting + ' reyting.',
    'Potansiyel (id\'den tohumlu): ' + k.potansiyel + '.',
  ];
  for (const s of (k.gecmis || [])) {
    if (s.ham === undefined) {    
      satirlar.push(s.indeks + '. sezon (' + (s.sezon || '-') + '): ' + s.yas + ' yaş · ' + s.eski + ' → ' + s.yeni + ' (' + (s.degisim >= 0 ? '+' : '') + s.degisim + ')');
      continue;
    }
    const carpim = (s.carpimDegisimi === undefined) ? s.degisim : s.carpimDegisimi;
    satirlar.push(s.indeks + '. sezon (' + (s.sezon || '-') + '): ' + s.yas
      + ' yaş · eğri ' + (s.ham >= 0 ? '+' : '') + s.ham
      + ' × oynama ' + s.oynama + ' (pay ' + s.oynamaPayi
      + (s.oynamaKaynagi === 'tahmin' ? ', TAHMİN'
        : (s.oynamaKaynagi === 'kismi' ? ', KISMİ ÖLÇÜM'
          : (s.oynamaKaynagi === 'kadrosuz' ? ', KADROSUZ' : '')))
      + ') × fren ' + s.fren + ' × sapma ' + s.sapma
      + ' = ' + (carpim >= 0 ? '+' : '') + carpim
      + (s.kirpildi
          ? ' ama ' + s.tavan + ' tavanında kesildi → ' + (s.degisim >= 0 ? '+' : '')
            + s.degisim
          : '')
      + ' → ' + s.yeni
      + (Number(s.antrenman) ? ' (sezon içinde antrenmandan ' + (s.antrenman >= 0 ? '+' : '') + s.antrenman + ')' : ''));
  }
  satirlar.push('Şimdi: ' + sayi(k.yas, '?') + ' yaş, '
    + yuvarla(sayi(k.reytingHam, sayi(k.taban.reyting, 0)), 2)
    + ' (ekranda ' + Math.round(sayi(k.reytingHam, sayi(k.taban.reyting, 0)))
    + ').');
  if (!Number.isFinite(Number(k.reytingHam))) {
    satirlar.push('UYARI: kayıttaki reyting sayı değil (kayıt bozulmuş); '
      + 'oyuncu havuz reytingine döndü.');
  }
  return { bulundu: true, taban: k.taban, potansiyel: k.potansiyel, satirlar };
}




 
function sinaOyuncu(id, uzer) {
  return Object.assign({
    id, ad: 'Sınama ' + id, mevki: 'OS', yas: 22, reyting: 70,
    hucum: 70, orta: 70, defans: 70, hiz: 70, kaleci: 8, deger: 1.0,
  }, uzer || {});
}

 
function sinaLig(kadro) {
  return { sezon: 'S0', takimlar: [{ id: 'A', ad: 'A Takımı', kadro: kadro || [] }],
    sonuclar: [], oynananHafta: 0 };
}



export function gelisimiSina(kurallar) {
  const g = gelisimKurallari(kurallar);
  const satirlar = [];
  let gecti = 0, basarisiz = 0;

  function bak(ad, beklenen, gercek, not) {
    let olur;
    if (typeof beklenen === 'number' && typeof gercek === 'number') {
      olur = Math.abs(beklenen - gercek) < 0.005;
    } else {
      olur = String(beklenen) === String(gercek);
    }
    if (olur) gecti++; else basarisiz++;
    satirlar.push({ ad, beklenen, gercek, gecti: olur, not: not || '' });
  }

   
  bak('deger · 0,03M oyuncu, hiç gelişim yok', 0.03,
    degerHesapla(0.03, 24, 0, 24, g),
    'Havuzda 0,03 olan 3165 oyuncu var (OLCULDU). Eski kod 0,05 '
    + 'döndürüyordu: hiç sezon oynatmadan +%67.');
  bak('deger · erimiş oyuncu tabana takılır', 0.05,
    degerHesapla(0.05, 30, -8, 36, g),
    'Eski kod 0,0039 → ekranda "0,00" yazıyordu.');
  bak('deger · 0,80M oyuncu 70→80 reyting', 8.06,
    degerHesapla(0.80, 24, 10, 24, g),
    'Havuzun 80 reyting medyanı 8,00M (OLCULDU) — dayanak var.');
  bak('deger · 0,80M oyuncu 70→85 reyting', 25.60,
    degerHesapla(0.80, 24, 15, 24, g),
    'Havuzun 85 reyting medyanı 25,00M (OLCULDU).');
  bak('deger · 0,03M oyuncu 10 reyting gelişti', 0.30,
    degerHesapla(0.03, 24, 10, 24, g),
    'Taban artık SONUÇTA ve kendi değerini aşmıyor; gelişim işliyor.');

   
  bak('bant · 18 yaş saha oyuncusu', 14.9, potansiyelBandi(18, g, false),
    'Eğrinin 18-26 arası artı toplamı.');
  bak('bant · 18 yaş KALECI saha ile AYNI', potansiyelBandi(18, g, false),
    potansiyelBandi(18, g, true),
    'Eski kod kaleciye 24,30 bant veriyordu (OLCULDU): 2,12 kat '
    + 'gelişim avantajı ve "en genç iyi kaleciyi al" baskın stratejisi.');
  bak('eğri · kaleci yıllığı GEÇ yaşamaya devam ediyor', 3.3,
    egriDegeri(18, g, true),
    '18 yaşındaki kaleci 15 yaşındaki saha oyuncusu gibi gelişir; '
    + 'kayma yalnızca BANTTAN çıkarıldı.');
  const gBant = gelisimKurallari({ gelisim: Object.assign({}, g,
    { kaleciKaymasiBanda: true }) });
  bak('bant · kaleciKaymasiBanda=true eski hâli geri verir', 24.3,
    potansiyelBandi(18, gBant, true),
    'Eski davranış bir kuralla geri alınabilir (isteyen açar).');
  const kaleciP = sinaOyuncu('sina-kl', { mevki: 'KL', yas: 20, reyting: 80 });
  const sahaP = sinaOyuncu('sina-kl', { mevki: 'OS', yas: 20, reyting: 80 });
  bak('potansiyel · aynı id/yaş/reytingte kaleci = saha',
    potansiyel(sahaP, kurallar), potansiyel(kaleciP, kurallar),
    'Aynı tohum, aynı bant → bire bir aynı sayı. Eski kod: saha 87,9 · '
    + 'kaleci 94,0 (OLCULDU).');

   
  const gStr = gelisimKurallari({ gelisim: { egri: [[18, '2.90'], [24, '0.90'],
    [30, '-0.60']] } });
  bak('eğri · string değerli tablo (21 yaş)', 1.9, egriDegeri(21, gStr),
    'Eski kod NaN döndürüyordu; kayda null gidip oyuncu sessizce havuz '
    + 'reytingine dönüyordu.');
  const gSirasiz = gelisimKurallari({ gelisim: { egri: [[24, 0.9], [18, 2.9],
    [30, -0.6]] } });
  bak('eğri · sırasız tablo (21 yaş)', 1.9, egriDegeri(21, gSirasiz),
    'Eski kod 0 döndürüyordu: kimse gelişmiyor, uyarı da yok.');
  bak('bant · sırasız tabloda da çalışır', true,
    potansiyelBandi(21, gSirasiz) > 0, '');
  const gCop = gelisimKurallari({ gelisim: { egri: 'bozuk' } });
  bak('eğri · tablo hiç tablo değilse varsayılana döner', 2.9,
    egriDegeri(18, gCop), 'Sessizce sıfır gelişim üretmez.');

   
  function payLig(kayitli, kayitsiz, ad2) {
    const l = { takimlar: [
      { id: 'A', ad: 'A', kadro: [sinaOyuncu('p1'), sinaOyuncu('p2')] },
      { id: 'B', ad: 'B', kadro: [sinaOyuncu('p3')] }] , sonuclar: [] };
    for (let i = 0; i < kayitsiz; i++) {
      l.sonuclar.push({ hafta: i + 1, ev: 'A', dep: 'B', evGol: 1, depGol: 0 });
    }
    for (let i = 0; i < kayitli; i++) {
      const m = { hafta: kayitsiz + i + 1, ev: 'A', dep: 'B', evGol: 1, depGol: 0 };
      if (ad2) { m.evOnbirIdler = ['p1']; m.depOnbirIdler = ['p3']; }
      else { m.evOnbirId = ['p1']; m.depOnbirId = ['p3']; }
      l.sonuclar.push(m);
    }
    return l;
  }
  const tam = oynamaPaylari(payLig(14, 0), kurallar);
  bak('oynama · tam kapsam kaynağı', 'olculen', tam.kaynak, '');
  bak('oynama · her maç oynayanın payı', 1, tam.pay.p1, '');
  bak('oynama · hiç oynamayanın payı', 0, tam.pay.p2, '');
  bak('oynama · tam kapsamda uyarı YOK', 'null', String(tam.uyari), '');
  const kismi = oynamaPaylari(payLig(4, 10), kurallar);
  bak('oynama · kısmi kapsam kaynağı', 'kismi', kismi.kaynak,
    'Eski kod "olculen" diyordu, uyarı yazmıyordu.');
  bak('oynama · kısmi kapsamda pay DOĞRU', 1, kismi.pay.p1,
    'Eski kod 4/14 = 0,286 veriyordu: o sezonun gelişiminin %61\'i '
    + 'sessizce kayboluyordu.');
  bak('oynama · kısmi kapsamda uyarı DOLU', true, !!kismi.uyari, '');
  bak('oynama · kapsam oranı', 0.2857, kismi.kapsam, '4/14');
  const hic = oynamaPaylari(payLig(0, 14), kurallar);
  bak('oynama · hiç kayıt yoksa kaynak', 'tahmin', hic.kaynak, '');
  bak('oynama · hiç kayıt yoksa uyarı DOLU', true, !!hic.uyari, '');
  const ikinciAd = oynamaPaylari(payLig(14, 0, true), kurallar);
  bak('oynama · evOnbirIdler adı da okunur', 1, ikinciAd.pay.p1,
    'piyasa.js bu adı yazıyor; tek isimle yamalanırsa sessizce kapalı '
    + 'kalmasın diye iki ad da kabul edilir.');

   
  const okLig = sinaLig([sinaOyuncu('p9')]);
  giydir(okLig.takimlar[0].kadro, okLig, kurallar);
  gelisimDokumu(okLig, 'A', kurallar);
  denetimDokumu(okLig, 'p9');
  ligiGiydir(okLig, kurallar);
  bak('defter · okuma yolları anahtarı YARATMAZ', 'yok',
    okLig.gelisimDefteri === undefined ? 'yok' : 'var',
    'piyasa.js bu anahtarın VARLIĞINA bakıp yaş terimini sıfırlıyor; '
    + 'eski kod gelişim kapalıyken bile defteri yaratıyordu.');
  bak('defter · okuma yolunda değer SICRAMAZ', 1.0,
    okLig.takimlar[0].kadro[0].deger, '');

   
  const birakilan = sinaOyuncu('sina-birakilan');
  const ikiz = sinaOyuncu('sina-ikiz');
  const lig2 = sinaLig([birakilan]);
  sezonuIsle(lig2, kurallar, { sezon: 'S1' });
  lig2.takimlar[0].kadro = [];                  
  sezonuIsle(lig2, kurallar, { sezon: 'S2' });
  sezonuIsle(lig2, kurallar, { sezon: 'S3' });
  sezonuIsle(lig2, kurallar, { sezon: 'S4' });
  const kayit = lig2.gelisimDefteri.oyuncular['sina-birakilan'];
  bak('kadrosuz · defterdeki yaş', 26, kayit.yas,
    'Eski kod 23\'te donuyordu (1. sezon sonu); 4 sezon sonra hâlâ 23.');
  bak('kadrosuz · işlenen sezon sayısı', 4, kayit.sezonSayisi, '');
  giydir([ikiz], lig2, kurallar);
  bak('kadrosuz · hiç alınmamış ikiziyle AYNI yaş', ikiz.yas, kayit.yas,
    'Ekranda ikisi arasında yaş farkı görünmemeli.');
  bak('kadrosuz · özet sayacı', true,
    sezonuIsle(lig2, kurallar, { sezon: 'S5' }).ozet.kadrosuzKayit >= 1, '');

   
  const lig3 = sinaLig([sinaOyuncu('sina-tek')]);
  const ilk = sezonuIsle(lig3, kurallar, { sezon: 'T1' });
  const yine = sezonuIsle(lig3, kurallar, { sezon: 'T1' });
  bak('tekrar · aynı sezon ikinci kez', true, yine.atlandi === true, '');
  const r1 = lig3.takimlar[0].kadro[0].reytingHam;
  giydir(lig3.takimlar[0].kadro, lig3, kurallar);
  giydir(lig3.takimlar[0].kadro, lig3, kurallar);
  bak('tekrar · giydir iki kez = aynı reyting', r1,
    lig3.takimlar[0].kadro[0].reytingHam, 'Hesap daima gelisimTaban\'dan.');
  bak('tekrar · ilk işlem bir oyuncu işledi', 1, ilk.ozet.oyuncu, '');

   
  const tp = sinaOyuncu('sina-tohum');
  bak('tohum · potansiyel iki çağrıda aynı', potansiyel(tp, kurallar),
    potansiyel(tp, kurallar), '');
  const i1 = onIzle(tp, 5, { kurallar }).satirlar.map(x => x.yeni).join('|');
  const i2 = onIzle(tp, 5, { kurallar }).satirlar.map(x => x.yeni).join('|');
  bak('tohum · önizleme iki çağrıda aynı', i1, i2, '');

   
  const ileriKayit = onIzle(birakilan, 2, { kurallar, lig: lig2 });
  bak('önizleme · defter varsa BUGÜNKÜ yaştan başlar', 27,
    ileriKayit.satirlar[0].yas,
    'Oyuncu defterde 27 yaşında (5 sezon işlendi). Eski kod havuz hâli '
    + '22\'den başlayıp GEÇMİŞİ gösteriyordu.');
  bak('önizleme · sapma tohumu kayıttan devam eder', 6,
    ileriKayit.baslangicIndeks,
    'Eski kod her zaman 1\'den sayıyordu: ileriye dönük sayılar da '
    + 'gürültü kadar farklı çıkıyordu.');
  bak('önizleme · defterden başladı damgası', false,
    ileriKayit.tabandanBasladi, '');
  const ileriTaban = onIzle(birakilan, 2, { kurallar });
  bak('önizleme · lig verilmezse havuz hâlinden', 22,
    ileriTaban.satirlar[0].yas, '');
  bak('önizleme · havuzdan başladı damgası', true,
    ileriTaban.tabandanBasladi,
    'Ekranda "havuz hâlinden" yazılmalı — bu bayrak onun için.');

  return { tumu: basarisiz === 0, gecti, basarisiz, satirlar };
}



