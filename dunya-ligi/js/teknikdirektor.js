 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { uretec, tohumla } from './simulasyon.js?v=143066390915068';
import { haftalikMaas, paraYaz } from './ekonomi.js?v=143066390915068';
import { harcanabilirKasa } from './sezonprimi.js?v=143066390915068';



import { potansiyel as potansiyelHesapla, gelisimProfili } from './gelisim.js?v=143066390915068';

export const KADEMELER = [
  { kod: 'cirak',  ad: 'Çırak',      maasOrani: 0.10, gelisimKat: 0.90,
    sakatlikKat: 1.05, toparlanmaEk: 0, yargiHatasi: 0.12,
    aciklama: 'Ucuz. Gelişimi yavaşlatır, sakatlık riskini biraz artırır.' },
  { kod: 'usta',   ad: 'Usta',       maasOrani: 0.20, gelisimKat: 1.00,
    sakatlikKat: 0.96, toparlanmaEk: 1, yargiHatasi: 0.06,
    aciklama: 'Dengeli. Gelişime dokunmaz, sakatlığı biraz azaltır.' },
  { kod: 'hoca',   ad: 'Büyük hoca', maasOrani: 0.33, gelisimKat: 1.15,
    sakatlikKat: 0.88, toparlanmaEk: 3, yargiHatasi: 0.00,
    aciklama: 'Pahalı. Gelişimi hızlandırır, sakatlığı %12 azaltır, '
      + 'kondisyon toparlanmasını hızlandırır.' },
];

export const VARSAYILAN_TD = {
  acik: true,
  adaySayisi: 3,
  

  kovmaHaftasi: 2,
};

export function tdAyari(kurallar) {
  return Object.assign({}, VARSAYILAN_TD, (kurallar && kurallar.td) || {});
}

export function kademe(kod) {
  return KADEMELER.find(k => k.kod === kod) || null;
}




const AD = ['Hakan', 'Serkan', 'Volkan', 'Tolga', 'Ümit', 'Bülent', 'Cengiz',
  'Fatih', 'Levent', 'Mesut', 'Okan', 'Rıdvan', 'Sinan', 'Tayfun', 'Yılmaz',
  'Zafer', 'Burak', 'Erdem', 'Gökhan', 'Hüseyin', 'İlhan', 'Kemal', 'Murat',
  'Necati', 'Oğuz', 'Polat', 'Selim', 'Tarık', 'Uğur', 'Vedat'];
const SOYAD = ['Aydın', 'Barut', 'Ceylan', 'Demirtaş', 'Eroğlu', 'Fidan',
  'Güneş', 'Hoca', 'Irmak', 'Kaplan', 'Löker', 'Mutlu', 'Nalbant', 'Okur',
  'Pamuk', 'Reis', 'Sarıca', 'Tuna', 'Ulaş', 'Varol', 'Yalçın', 'Zengin',
  'Akkaya', 'Bozkurt', 'Çelebi', 'Dalkıran', 'Ergin', 'Fırat', 'Gülsoy'];



export const GERCEK_KISI = new Set(['Tolga Zengin', 'Burak Kaplan', 'Murat Ceylan', 'Oğuz Aydın']);
export const HOCA_AD_PARCALARI = { AD, SOYAD };

function adUret(rast, yasak) {
  for (let i = 0; i < 200; i++) {
    const a = AD[Math.floor(rast() * AD.length)] + ' '
      + SOYAD[Math.floor(rast() * SOYAD.length)];
    if (!yasak.has(a) && !GERCEK_KISI.has(a)) { yasak.add(a); return a; }
  }
  throw new Error('Teknik direktör adı üretilemedi.');
}



export function hocaAdiUret(tohum, yasak) {
  const rast = uretec(tohumla(String(tohum)));
  try { return adUret(rast, yasak); } catch (e) {   }
  for (const x of AD) for (const y of SOYAD) { const a = x + ' ' + y; if (!yasak.has(a) && !GERCEK_KISI.has(a)) { yasak.add(a); return a; } }
  return null;
}






export function adaylar(lig, takimId, kurallar) {
  const a = tdAyari(kurallar);
  if (!a.acik) return [];
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return [];
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const toplamHafta = (lig.fikstur || []).length || 14;

  const rast = uretec(tohumla('td|' + (lig.sezon || '') + '|' + takimId));
  const yasak = new Set();
  const liste = [];
  for (let i = 0; i < a.adaySayisi; i++) {
    

    const k = KADEMELER[i % KADEMELER.length];
    const haftalik = Math.round(maas * k.maasOrani * 1000) / 1000;
    liste.push({
      ad: adUret(rast, yasak),
      kademe: k.kod,
      kademeAdi: k.ad,
      aciklama: k.aciklama,
      haftalikMaas: haftalik,
      sezonMaliyeti: Math.round(haftalik * toplamHafta * 100) / 100,
      gelisimKat: k.gelisimKat,
      sakatlikKat: k.sakatlikKat,
      toparlanmaEk: k.toparlanmaEk,
      yargiHatasi: k.yargiHatasi,
    });
  }
  return liste;
}






export function tdTut(lig, takimId, adayAdi, kurallar) {
  const a = tdAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Teknik direktör kapalı.' };
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const liste = adaylar(lig, takimId, kurallar);
  const aday = liste.find(x => x.ad === adayAdi);
  if (!aday) return { tamam: false, sebep: 'Aday listede yok.' };

  

  if (t.td) {
    return { tamam: false, sebep: 'Önce ' + t.td.ad + ' ile yollarını ayırmalısın.' };
  }
  const kasa = harcanabilirKasa(lig, t);    
  if (aday.haftalikMaas > kasa) {
    return { tamam: false,
       
      sebep: 'Kasanda ' + paraYaz(kasa, (kurallar || {}).ekonomi) + ' var; ' + aday.ad
        + ' haftada ' + paraYaz(aday.haftalikMaas, (kurallar || {}).ekonomi) + ' istiyor.' };
  }
  const kdm = kademe(aday.kademe) || {};
  t.td = {
    ad: aday.ad, kademe: aday.kademe, kademeAdi: aday.kademeAdi,
    haftalikMaas: aday.haftalikMaas, gelisimKat: aday.gelisimKat,
    sakatlikKat: Number(kdm.sakatlikKat) || 1,
    toparlanmaEk: Number(kdm.toparlanmaEk) || 0,
    yargiHatasi: Number(kdm.yargiHatasi) || 0,
    baslamaHaftasi: Number(lig.oynananHafta) || 0,
  };
  return { tamam: true, td: t.td };
}



export function tdKov(lig, takimId, kurallar) {
  const a = tdAyari(kurallar);
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  if (!t.td) return { tamam: false, sebep: 'Teknik direktörün yok.' };
  const tazminat = Math.round(t.td.haftalikMaas * (Number(a.kovmaHaftasi) || 0) * 1000) / 1000;
  const kasa = harcanabilirKasa(lig, t);    
  if (tazminat > kasa) {
    return { tamam: false, tazminat,
      sebep: 'Tazminat ' + paraYaz(tazminat, (kurallar || {}).ekonomi) + ', harcanabilir kasan ' + paraYaz(kasa, (kurallar || {}).ekonomi) + '. Kovamazsın.' };
  }
  const giden = t.td.ad;
  t.kasa = Math.round(((Number(t.kasa) || 0) - tazminat) * 1000) / 1000;
  delete t.td;
  return { tamam: true, tazminat, giden };
}




 
export function tdGelisimKati(takim) {
  const td = takim && takim.td;
  if (!td) return 1;
  const k = Number(td.gelisimKat);
  return Number.isFinite(k) && k > 0 ? k : 1;
}

 
export function tdSakatlikKati(takim) {
  const td = takim && takim.td;
  const k = td && Number(td.sakatlikKat);
  return Number.isFinite(k) && k > 0 ? k : 1;
}

 
export function tdToparlanmaEki(takim) {
  const td = takim && takim.td;
  const k = td && Number(td.toparlanmaEk);
  return Number.isFinite(k) ? k : 0;
}



export const TD_YOK_YARGI_HATASI = 0.15;

export function tdYargiHatasi(takim) {
  const td = takim && takim.td;
  const h = td && Number(td.yargiHatasi);
  if (Number.isFinite(h) && h >= 0) return h;
  

  return TD_YOK_YARGI_HATASI;
}



export function potansiyelTahmini(oyuncu, kurallar, takim) {
  let gercek = Number(oyuncu && oyuncu.potansiyel);
  if (!Number.isFinite(gercek)) {
    try { gercek = Number(potansiyelHesapla(oyuncu, kurallar)); }
    catch (e) { gercek = NaN; }
  }
  if (!Number.isFinite(gercek)) {
    return { alt: NaN, ust: NaN, kesin: false, hata: 1, genislik: NaN };
  }
  const hata = tdYargiHatasi(takim);
  if (!(hata > 0)) {
    return { alt: gercek, ust: gercek, kesin: true, hata: 0, genislik: 0 };
  }
   
  const yari = hata * 40;
  const tdKimlik = (takim && takim.td && (takim.td.kod || takim.td.kademe)) || 'tdyok';
  const r = uretec(tohumla('tahmin|' + String(oyuncu && oyuncu.id) + '|' + tdKimlik))();
  const kayma = (r * 2 - 1) * yari * 0.5;    
  

  const g = (kurallar && kurallar.gelisim) || {};
  const ustSinir = Number(g.reytingTavan) || 94;
  const simdiki = Number(oyuncu && oyuncu.reyting);
  const altSinir = Number.isFinite(simdiki) ? simdiki : 0;
   
  

  const alt0 = gercek + kayma - yari, altK = Math.max(altSinir, alt0);
  const r2 = uretec(tohumla('tahmin2|' + String(oyuncu && oyuncu.id) + '|' + tdKimlik))();
  const ust0 = altK > alt0 ? gercek + Math.min(yari + kayma, Math.max(0, gercek - altK) * (0.5 + 0.6 * r2)) : gercek + kayma + yari;
  const y1 = Math.floor(altK + 1e-9);
  const y2 = Math.ceil(Math.min(ustSinir, ust0) - 1e-9);
  return { alt: y1, ust: y2, kesin: y1 === y2, hata: hata,
    genislik: Math.round((y2 - y1) * 10) / 10 };
}



export function profilYazisi(oyuncu, takim) {
  let pr = null;
  try { pr = gelisimProfili(oyuncu); } catch (e) { pr = null; }
  if (!pr) return '';
  return tdYargiHatasi(takim) <= 0.06 ? pr.ad : 'henüz belli değil';
}

 
export function profilAciklamasi(oyuncu, takim) {
  if (tdYargiHatasi(takim) > 0.06) return '';
  try { return gelisimProfili(oyuncu).aciklama || ''; } catch (e) { return ''; }
}

 
export function potansiyelYazisi(oyuncu, kurallar, takim) {
  const t = potansiyelTahmini(oyuncu, kurallar, takim);
  if (!Number.isFinite(t.alt)) return 'bilinmiyor';
  const bic = x => String(Math.round(x));
  return t.kesin ? bic(t.alt) : bic(t.alt) + ' - ' + bic(t.ust);
}

 
export function tdMaasi(takim) {
  const td = takim && takim.td;
  if (!td) return 0;
  return Number(td.haftalikMaas) || 0;
}

 
export function tdDokumu(lig, takimId, kurallar) {
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return null;
  const a = tdAyari(kurallar);
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const toplamHafta = (lig.fikstur || []).length || 14;
  return {
    acik: a.acik,
    td: t.td || null,
    kasa: Number(t.kasa) || 0,
    kadroMaasi: Math.round(maas * 1000) / 1000,
    tazminat: t.td
      ? Math.round(t.td.haftalikMaas * (Number(a.kovmaHaftasi) || 0) * 1000) / 1000
      : 0,
    kalanHafta: Math.max(0, toplamHafta - (Number(lig.oynananHafta) || 0)),
    adaylar: t.td ? [] : adaylar(lig, takimId, kurallar),
  };
}




export function tdSinamasi(kurallar) {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });
  const ku = kurallar || {};

  const oyuncu = i => ({ id: 'p' + i, ad: 'O' + i, mevki: 'OS', yas: 24,
    reyting: 70, potansiyel: 80, hucum: 60, orta: 70, defans: 55,
    kaleci: 10, hiz: 64, deger: 5 });
  const yeniLig = () => ({
    sezon: '2026-27', oynananHafta: 0,
    fikstur: Array.from({ length: 14 }, (_, i) => ({ hafta: i + 1, maclar: [] })),
    takimlar: [{ id: 'ben', ad: 'Benim', kasa: 20,
      kadro: Array.from({ length: 15 }, (_, i) => oyuncu(i)) }],
  });

   
  const lig = yeniLig();
  const liste = adaylar(lig, 'ben', ku);
  ok('üç aday üretildi', liste.length === 3, liste.length + '');
  ok('üç aday üç AYRI kademeden',
    new Set(liste.map(x => x.kademe)).size === 3,
    liste.map(x => x.kademe).join(','));
  ok('adlar benzersiz', new Set(liste.map(x => x.ad)).size === 3,
    liste.map(x => x.ad).join(' · '));

   
  const liste2 = adaylar(yeniLig(), 'ben', ku);
  ok('aday listesi tohumlu (yenileyince değişmez)',
    liste.map(x => x.ad).join('|') === liste2.map(x => x.ad).join('|'));

   
  const kadroMaasi = haftalikMaas(lig.takimlar[0].kadro, ku.ekonomi || {});
  const hoca = liste.find(x => x.kademe === 'hoca');
  ok('büyük hoca maaşı kadro maaşının %33ü',
    Math.abs(hoca.haftalikMaas - kadroMaasi * 0.33) < 0.002,
    hoca.haftalikMaas + ' / ' + (kadroMaasi * 0.33).toFixed(3));
  ok('sezon maliyeti 14 hafta',
    Math.abs(hoca.sezonMaliyeti - hoca.haftalikMaas * 14) < 0.02,
    hoca.sezonMaliyeti + '');

   
  const r1 = tdTut(lig, 'ben', hoca.ad, ku);
  ok('TD tutuldu', r1.tamam, r1.sebep || '');
  ok('gelişim çarpanı 1,15', tdGelisimKati(lig.takimlar[0]) === 1.15,
    tdGelisimKati(lig.takimlar[0]) + '');
  ok('TD maaşı okunuyor', tdMaasi(lig.takimlar[0]) === hoca.haftalikMaas);

   
  const r2 = tdTut(lig, 'ben', liste[0].ad, ku);
  ok('ikinci TD doğrudan tutulamaz', !r2.tamam && /yollarını ayırmalısın/.test(r2.sebep || ''),
    r2.sebep || '');

   
  const kasaOnce = lig.takimlar[0].kasa;
  const r3 = tdKov(lig, 'ben', ku);
  ok('TD kovuldu', r3.tamam, r3.sebep || '');
  ok('tazminat iki haftalık maaş',
    Math.abs(r3.tazminat - hoca.haftalikMaas * 2) < 0.002, r3.tazminat + '');
  ok('kasa tazminat kadar düştü',
    Math.abs((kasaOnce - lig.takimlar[0].kasa) - r3.tazminat) < 0.002,
    (kasaOnce - lig.takimlar[0].kasa).toFixed(3));
  ok('TD yokken çarpan 1', tdGelisimKati(lig.takimlar[0]) === 1);

   
  const fakir = yeniLig();
  fakir.takimlar[0].kasa = 0.01;
  const r4 = tdTut(fakir, 'ben', adaylar(fakir, 'ben', ku).find(x => x.kademe === 'hoca').ad, ku);
  ok('kasa yetmezse TD tutulamaz', !r4.tamam && /istiyor/.test(r4.sebep || ''),
    r4.sebep || '');

   
  const sikisik = yeniLig();
  tdTut(sikisik, 'ben', adaylar(sikisik, 'ben', ku).find(x => x.kademe === 'hoca').ad, ku);
  sikisik.takimlar[0].kasa = 0.01;
  const r5 = tdKov(sikisik, 'ben', ku);
  ok('tazminat yoksa kovulamaz', !r5.tamam && /Kovamazsın/.test(r5.sebep || ''),
    r5.sebep || '');

   
  const d = tdDokumu(yeniLig(), 'ben', ku);
  ok('dökümde TD yokken aday listesi var', d && d.adaylar.length === 3);
  ok('dökümde kalan hafta doğru', d && d.kalanHafta === 14, d ? d.kalanHafta + '' : '');

   
  { const g10 = { gelisim: { reytingTavan: 94 } }; let dis = 0; const sap = {};
    for (let i = 0; i < 1200; i++) { const kalan = [0, 0, .4, 1.6, 4.5, 8][i % 6], rt = 62 + i % 20, t = potansiyelTahmini({ id: 'g10-' + i, reyting: rt, potansiyel: rt + kalan, yas: 25 }, g10, null); if (t.alt > rt + kalan + 1e-9 || t.ust < rt + kalan - 1e-9) dis++; const q = sap[kalan] = sap[kalan] || [0, 0]; q[0] += (t.alt + t.ust) / 2 - rt - kalan; q[1]++; }
    const en = Object.entries(sap).map(([k, q]) => [k, Math.round(q[0] / q[1] * 100) / 100]);
    ok('G-10 aralığın ortası her kalan gelişimde en çok 0,6 sapar, gerçek hep içinde', dis === 0 && en.every(x => Math.abs(x[1]) <= .6), JSON.stringify([dis, en]));
    const z = potansiyelTahmini({ id: 'g10-son', reyting: 80, potansiyel: 80, yas: 33 }, g10, null); ok('G-10 gelişimi bitmiş oyuncuda tek sayı', z.alt === 80 && z.ust === 80 && z.kesin); }

  return { toplam: sonuc.length, gecen: sonuc.filter(x => x.gecti).length, sonuc };
}
