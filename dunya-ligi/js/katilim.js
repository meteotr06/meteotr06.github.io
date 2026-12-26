 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { uretec, tohumla } from './simulasyon.js?v=143066390915068';
import { fiksturUret } from './fikstur.js?v=143066390915068';
import { dengeliYayinGeliri, yayinGeliriniAl } from './ekonomi.js?v=143066390915068';



export const DURUM = {
  KATILIM: 'katilim',
  DRAFT: 'draft',
  KADRO: 'kadro',
  SEZON: 'sezon',
  BITTI: 'bitti',
};



export const AYRILMA = {
  HAVUZ: 'havuz',    
  DONAR: 'donar',    
  YAPAY: 'yapay',    
};



export const KATILIM_KURALLARI = {
  acik: true,

   
   
   
   
  enAzTakim: 2,
  enCokTakim: 8,
  enCokTakimSiniri: 16,      

  kisiBasiTakim: 1,          

   
   
   
   
   
   
  yapayDoldur: 'sor',        

   
   
   
   
   
  kodUzunluk: 6,
  kodAlfabe: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
   
   
   
   
   
  kodEnAzUzunluk: 4,

   
   
  adEnAz: 3,
  adEnCok: 24,
  kisaUzunluk: 3,            

  sahibiBaslatir: true,      
  otoBaslaDolunca: false,    
  hazirSarti: false,         
                             

   
   
   
   
   
   
   
  ayrilmaOnce: 'havuz',
   
   
   
   
   
   
   
   
  ayrilmaSonra: 'yapay',
   
   
   
   
   
   
   
   
  ayrilmaDraft: 'yapay',

   
   
   
  hukmenSkor: [3, 0],
  hukmenIkiTaraf: [0, 0],    

   
   
   
   
   
  yapayDevirStrateji: 'dengeli',

  ayrilanaIadeOrani: 0,      

  yerelKullaniciId: 'ben',   
  yapayOnEki: 'y',           
  insanOnEki: 't',           
};

 
function kk(kurallar) {
  const k = (kurallar && kurallar.katilim) || {};
  return Object.assign({}, KATILIM_KURALLARI, k);
}

 
function kadroKurali(kurallar) {
  return (kurallar && kurallar.kadro) || { toplam: 15, ilkOnbir: 11 };
}

 
 
 
 
 
 
 
 



export function kisaDuzelt(k) {
  return String(k == null ? '' : k)
    .trim().toLocaleUpperCase('tr').replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, '');    
}



export function insanMi(t) {
  if (!t || t.ayrildi) return false;
  if (t.kisiId) return true;
  return t.kullanici === true && t.yapay !== true;
}



export function yapayMi(t) {
  if (!t) return false;
  if (t.yapay === true) return true;
  return t.yapay === undefined && t.kullanici === false;
}



export function ikiSayi(deger, varsayilan) {
  const v = Array.isArray(varsayilan) ? varsayilan : [0, 0];
  const y0 = Number(v[0]) || 0, y1 = Number(v[1]) || 0;
  if (Array.isArray(deger)) {
    const a = Number(deger[0]), b = Number(deger[1]);
    return [Number.isFinite(a) ? a : y0, Number.isFinite(b) ? b : y1];
  }
  if (typeof deger === 'number' && Number.isFinite(deger)) return [deger, y1];
  if (deger && typeof deger === 'object') {
    const a = Number(deger.ev), b = Number(deger.dep);
    return [Number.isFinite(a) ? a : y0, Number.isFinite(b) ? b : y1];
  }
  return [y0, y1];
}



export function utf8Bayt(s) {
  const m = String(s == null ? '' : s);
  let n = 0;
  for (let i = 0; i < m.length; i++) {
    const k = m.charCodeAt(i);
    if (k < 0x80) n += 1;
    else if (k < 0x800) n += 2;
    else if (k >= 0xD800 && k <= 0xDBFF && i + 1 < m.length
             && m.charCodeAt(i + 1) >= 0xDC00 && m.charCodeAt(i + 1) <= 0xDFFF) {
      n += 4; i++;                      
    } else n += 3;
  }
  return n;
}

 
 
 



export function bosLigKur(ayar, kurallar) {
  const a = ayar || {};
  const c = kk(kurallar);
  const tohumMetni = a.tohum || a.id;
  if (!tohumMetni) {
    throw new Error('bosLigKur: lig kimligi (id) gerekli — '
      + 'kimliksiz lig her seferinde AYNI katilim kodunu uretir.');
  }
   
   
   
   
   
  const enCokHam = Math.min(Number(c.enCokTakim) || 8,
                            Number(c.enCokTakimSiniri) || 16);
  const enCok = Math.max(1, enCokHam);
  const enAzHam = Number(c.enAzTakim) || 2;
  const enAz = Math.min(Math.max(1, enAzHam), enCok);
  return {
    id: a.id || ('lig-' + tohumMetni),
    kod: katilimKodu(tohumMetni, kurallar),
    ligAdi: a.ad || (kurallar && kurallar.ligAdi) || 'Dünya Ligi',
    sezon: a.sezon || (kurallar && kurallar.sezon) || '2026-27',
    durum: DURUM.KATILIM,
    sahip: a.sahipKisiId || null,
    cevrimici: !!a.cevrimici,
    olusma: Number(a.zaman) || 0,      
    enCokTakim: enCok,
    enAzTakim: enAz,
    enAzKirpildi: enAz !== enAzHam ? { istenen: enAzHam, uygulanan: enAz } : null,

    takimlar: [],
    fikstur: [],
    sonuclar: [],
    oynananHafta: 0,
    transferler: [],
    kasaDefteri: [],
    yayinGeliri: null,                 
    yayinGeliriKaynagi: null,

    sonrakiTakimNo: 1,                 
    gunluk: [],                        
  };
}



export function katilimKodu(tohumMetni, kurallar) {
  const c = kk(kurallar);
  const alfabe = String(c.kodAlfabe || KATILIM_KURALLARI.kodAlfabe);
   
  const taban = Math.max(1, Number(c.kodEnAzUzunluk) || 4);
  const n = Math.max(taban, Number(c.kodUzunluk) || 6);
  const rast = uretec(tohumla('katilim-kodu|' + tohumMetni));
  let s = '';
  for (let i = 0; i < n; i++) {
    s += alfabe.charAt(Math.floor(rast() * alfabe.length));
  }
  return s;
}



export function koduDuzelt(kod) {
  return String(kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

 
 
 



export function kulupDenetle(kulup, lig, kurallar) {
  const c = kk(kurallar);
  const h = [];
  const ad = String((kulup && kulup.ad) || '').trim();
   
   
  const kisaHam = String((kulup && kulup.kisa) || '');
  const kisa = kisaDuzelt(kisaHam);

  if (ad.length < c.adEnAz) {
    h.push(`Kulüp adı en az ${c.adEnAz} harf olmalı.`);
  }
  if (ad.length > c.adEnCok) {
    h.push(`Kulüp adı en çok ${c.adEnCok} harf olabilir (şu an ${ad.length}).`);
  }
  if (kisaHam.trim() !== kisa) {
    h.push('Kısa kodda sadece harf ve rakam olabilir '
      + '(boşluk ve işaret atılır): "' + kisaHam + '" yerine "' + kisa + '".');
  }
  if (kisa.length !== Number(c.kisaUzunluk)) {
    h.push(`Kısa kod ${c.kisaUzunluk} harf olmalı (şu an ${kisa.length}).`);
  }
  const takimlar = (lig && lig.takimlar) || [];
  if (takimlar.some(t => String(t.ad || '').trim().toLocaleLowerCase('tr')
                         === ad.toLocaleLowerCase('tr'))) {
    h.push(`"${ad}" adı bu ligde kullanılıyor.`);
  }
  if (takimlar.some(t => kisaDuzelt(t.kisa) === kisa)) {
    h.push(`"${kisa}" kısa kodu bu ligde kullanılıyor.`);
  }
  return h;
}



export function doluluk(lig, kurallar) {
  const c = kk(kurallar);
  const t = (lig && lig.takimlar) || [];
  const enCok = Math.max(1, Number((lig && lig.enCokTakim) || c.enCokTakim) || 8);
   
   
   
  const insan = t.filter(insanMi).length;
  const yapay = t.filter(yapayMi).length;
  const ayrilan = t.filter(x => x.ayrildi).length;
  const bosluk = t.filter(x => x.ayrildi && x.ayrilmaTuru === AYRILMA.HAVUZ).length;
   
  const enAz = Math.min(
    Math.max(1, Number((lig && lig.enAzTakim) || c.enAzTakim) || 2), enCok);
  return {
    yuva: t.length, insan, yapay, ayrilan, bosluk,
    bos: Math.max(0, enCok - t.length),
    enAz, enCok,
  };
}



export function katil(lig, kulup, kisi, kurallar, havuzBoyu) {
  const c = kk(kurallar);
  if (!lig) return { tamam: false, sebep: 'Lig yok.' };
  if (lig.durum !== DURUM.KATILIM) {
    return { tamam: false,
      sebep: 'Lig başladı, artık katılım kapalı (durum: ' + lig.durum + ').' };
  }
  const d = doluluk(lig, kurallar);
  if (d.bos <= 0) {
    return { tamam: false,
      sebep: `Lig dolu: ${d.yuva}/${d.enCok} takım.` };
  }
  const kisiId = String((kisi && kisi.id) || '').trim();
  if (!kisiId) return { tamam: false, sebep: 'Katılan kişinin kimliği yok.' };

  const kendi = (lig.takimlar || []).filter(t => t.kisiId === kisiId && !t.ayrildi);
  if (kendi.length >= (Number(c.kisiBasiTakim) || 1)) {
    return { tamam: false,
      sebep: `Bir kişi bu ligde en çok ${c.kisiBasiTakim} takım yönetebilir.` };
  }

  const hatalar = kulupDenetle(kulup, lig, kurallar);
  if (hatalar.length) return { tamam: false, sebep: hatalar[0], hatalar };

   
   
  const yeniId = takimKimligi(lig, kisiId, false, kurallar);
  if ((lig.takimlar || []).some(t => t.id === yeniId)) {
     
     
     
     
    return { tamam: false,
      sebep: 'İç hata: takım kimliği çakıştı (' + yeniId + '). '
           + 'Yeniden denemek çözmez, ligi kaydedip bildir.' };
  }

  const takim = takimNesnesi(lig, kulup, kisiId, false, kurallar);
  lig.takimlar.push(takim);
  lig.gunluk = (lig.gunluk || []).concat([{
    ne: 'katildi', takim: takim.id, kisi: kisiId, hafta: lig.oynananHafta || 0,
  }]);

   
   
   
   
   
   
  let baslatma = null;
  if (c.otoBaslaDolunca && doluluk(lig, kurallar).bos === 0) {
    baslatma = baslat(lig, kurallar, havuzBoyu);
  }
  return { tamam: true, takim, baslatma };
}



export function takimKimligi(lig, kisiId, yapayDaMi, kurallar) {
  const c = kk(kurallar);
  const varOlan = (lig && lig.takimlar) || [];
  const dolu = id => varOlan.some(t => t.id === id);
  if (yapayDaMi) {
     
     
    let no = Number((lig && lig.sonrakiTakimNo)) || 1;
    while (dolu(c.yapayOnEki + no)) no++;
    return c.yapayOnEki + no;
  }
   
   
   
   
  const ilkInsan = !varOlan.some(t => t.id === c.yerelKullaniciId);
  if (lig && !lig.cevrimici && ilkInsan) return c.yerelKullaniciId;
  const temiz = String(kisiId || '').replace(/[^A-Za-z0-9_-]/g, '');
  const taban = temiz
    ? c.insanOnEki + '_' + temiz
    : c.insanOnEki + (Number((lig && lig.sonrakiTakimNo)) || 1);
   
   
   
   
   
   
   
   
  if (!dolu(taban)) return taban;
  let n = 2;
  while (dolu(taban + '_' + n)) n++;
  return taban + '_' + n;
}

 
function takimNesnesi(lig, kulup, kisiId, yapayDaMi, kurallar) {
  const c = kk(kurallar);
  const k = kulup || {};
  const id = takimKimligi(lig, kisiId, yapayDaMi, kurallar);
  lig.sonrakiTakimNo = (Number(lig.sonrakiTakimNo) || 1) + 1;

  const ad = String(k.ad || '').trim();
  return {
    id,
    ad,
     
     
     
    kisa: kisaDuzelt(k.kisa) || kisaDuzelt(ad.slice(0, 3)),
    renk1: k.renk1 || '#13335C', renk2: k.renk2 || '#FFFFFF',
    renk3: k.renk3 || '#1A1A1A',
    sekil: k.sekil || 'kalkan', desen: k.desen || 'yok',
    monogram: k.monogram || ad.slice(0, 1),
    yil: Number(k.yil) || 2026, yildiz: Number(k.yildiz) || 0,
    fDesen: k.fDesen, fYaka: k.fYaka, sponsor: k.sponsor,
    numara: k.numara, kolRenk: k.kolRenk, formadaArma: k.formadaArma,
    foto: k.foto || '',                  
    kullanici: !yapayDaMi,               
    yapay: !!yapayDaMi,
    strateji: yapayDaMi ? (k.strateji || c.yapayDevirStrateji) : null,
    kisiId: yapayDaMi ? null : kisiId,
    hazir: !c.hazirSarti,
    ayrildi: false, ayrilmaTuru: null, ayrilmaHafta: null,
    kadro: [],
    kasa: undefined,                     
  };
}



export function yapaylarlaDoldur(lig, kurallar, adet) {
  const c = kk(kurallar);
  if (!lig || lig.durum !== DURUM.KATILIM) {
    return { tamam: false, sebep: 'Yapay takım sadece katılım açıkken eklenir.',
             eklenen: [] };
  }
  if (c.yapayDoldur === 'asla') {
    return { tamam: false, sebep: 'Kurallar yapay takıma kapalı '
      + '(katilim.yapayDoldur = "asla").', eklenen: [] };
  }
   
   
   
   
   
   
   
   
   
   
  const ligKimlik = String(lig.id || lig.kod || '');
  if (!ligKimlik) {
     
     
    return { tamam: false, eklenen: [],
      sebep: 'Ligin kimliği yok; yapay takım tohumu kurulamaz.' };
  }
  const d = doluluk(lig, kurallar);
  const n = Math.max(0, Math.min(Number(adet) || d.bos, d.bos));
  const eklenen = [];
  let adBitti = false;
  for (let i = 0; i < n; i++) {
    const yuva = (lig.takimlar || []).length;       
    const kalanAdlar = YAPAY_ADLAR.filter(
      x => !(lig.takimlar || []).some(t => t.ad === x[0]));
    if (!kalanAdlar.length) { adBitti = true; break; }
    const rast = uretec(tohumla('yapay-takim|' + ligKimlik + '|' + yuva));
    const j = Math.floor(rast() * kalanAdlar.length);
    const [ad, kisa, r1, r2, r3] = kalanAdlar[j];
    const t = takimNesnesi(lig, {
      ad, kisa, renk1: r1, renk2: r2, renk3: r3,
      sekil: SEKILLER[yuva % SEKILLER.length],
      desen: DESENLER[yuva % DESENLER.length],
      monogram: kisa.slice(0, 1), yil: 1950 + ((yuva * 7) % 70),
      strateji: STRATEJI_SIRASI[yuva % STRATEJI_SIRASI.length],
    }, null, true, kurallar);
    lig.takimlar.push(t);
    eklenen.push(t);
  }
  if (adBitti || eklenen.length < n) {
    return { tamam: true, eklenen,
      sebep: `Hazır yapay takım adı ${YAPAY_ADLAR.length} tane; `
           + `${n} istendi, ${eklenen.length} eklendi.` };
  }
  return { tamam: true, eklenen };
}

 
 
 
const YAPAY_ADLAR = [
  ['Kuzey Kartalları', 'KUZ', '#8B1E2D', '#F2E6C9', '#1A1A1A'],
  ['Ege Fırtınası', 'EGE', '#0E6B63', '#FFFFFF', '#06332F'],
  ['Anadolu Atmacaları', 'AND', '#D97706', '#1A1A1A', '#FFFFFF'],
  ['Marmara United', 'MAR', '#1E3A8A', '#FFFFFF', '#F5C518'],
  ['Toros Aslanları', 'TOR', '#B45309', '#FFF7E6', '#3B1F05'],
  ['Karadeniz FK', 'KRD', '#064E3B', '#A7F3D0', '#022C22'],
  ['Başkent Spor', 'BSK', '#4C1D95', '#EDE9FE', '#2E1065'],
  ['Akdeniz Kalesi', 'AKD', '#0369A1', '#E0F2FE', '#082F49'],
  ['Fırat Gücü', 'FRT', '#7F1D1D', '#FEE2E2', '#450A0A'],
  ['Bozkır Kurtları', 'BOZ', '#374151', '#F3F4F6', '#111827'],
  ['Kapadokya SK', 'KPD', '#9D174D', '#FCE7F3', '#500724'],
  ['Trakya Birlik', 'TRK', '#115E59', '#CCFBF1', '#042F2E'],
  ['Van Yıldızları', 'VAN', '#1D4ED8', '#DBEAFE', '#172554'],
  ['Çukurova FK', 'CUK', '#A16207', '#FEF9C3', '#422006'],
  ['Boğaziçi SK', 'BOG', '#0F172A', '#E2E8F0', '#64748B'],
];
const SEKILLER = ['kalkan', 'daire', 'altigen', 'kalkanus', 'rozet'];
const DESENLER = ['yok', 'dikey', 'capraz', 'yatay', 'yarim'];
const STRATEJI_SIRASI = ['dengeli', 'yildiz', 'kelepir', 'genc'];

 
 
 



export function baslatilabilirMi(lig, kurallar, havuzBoyu) {
  const c = kk(kurallar);
  const k = kadroKurali(kurallar);
   
   
   
   
   
  const t = (lig && lig.takimlar) || [];
  const d = doluluk(lig, kurallar);
  const gerekliHavuz = d.yuva * (Number(k.toplam) || 15);
   
   
  const hazirOlmayan = c.hazirSarti
    ? t.filter(x => insanMi(x) && x.hazir === false).map(x => x.ad || x.id)
    : [];
  const secenekler = [];
  if (d.bos > 0 && c.yapayDoldur !== 'asla') {
    secenekler.push(`${d.bos} boş yuvayı yapay takımla doldur`);
  }
  const cevap = {
    tamam: false, eksikTakim: Math.max(0, d.enAz - d.yuva),
    gerekliHavuz, havuzBoyu: Number(havuzBoyu) || 0,
    hazirOlmayan, secenekler,
  };
  if (!lig || lig.durum !== DURUM.KATILIM) {
    cevap.sebep = 'Lig zaten başlamış (durum: ' + ((lig || {}).durum) + ').';
    return cevap;
  }
  if (d.yuva < d.enAz) {
    cevap.sebep = `Lig için en az ${d.enAz} takım gerekiyor, ${d.yuva} var.`;
    return cevap;
  }
  if (havuzBoyu !== undefined && Number(havuzBoyu) < gerekliHavuz) {
    cevap.sebep = `Havuz yetmiyor: ${d.yuva} takım × ${k.toplam} oyuncu = `
      + `${gerekliHavuz} gerekiyor, havuzda ${havuzBoyu} var.`;
    return cevap;
  }
  if (hazirOlmayan.length) {
    cevap.sebep = 'Hazır olmayan yönetici var: ' + hazirOlmayan.join(', ');
    return cevap;
  }
  cevap.tamam = true;
  return cevap;
}



export function hazirOl(lig, takimId, hazirMi, kurallar, kisiId) {
  if (!lig) return { tamam: false, sebep: 'Lig yok.' };
  if (lig.durum !== DURUM.KATILIM) {
    return { tamam: false,
      sebep: 'Hazır bildirimi sadece katılım açıkken olur (durum: '
             + lig.durum + ').' };
  }
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı: ' + takimId };
  if (kisiId !== undefined && kisiId !== null && t.kisiId
      && String(t.kisiId) !== String(kisiId)) {
    return { tamam: false, sebep: 'Bu takım senin değil.' };
  }
  t.hazir = !!hazirMi;
  const insanlar = (lig.takimlar || []).filter(insanMi);
  const hazirSayisi = insanlar.filter(x => x.hazir !== false).length;
  return { tamam: true, hazir: t.hazir, hazirSayisi,
    insan: insanlar.length, hepsiHazir: hazirSayisi === insanlar.length };
}



export function baslat(lig, kurallar, havuzBoyu) {
  const d = baslatilabilirMi(lig, kurallar, havuzBoyu);
  if (!d.tamam) return { tamam: false, sebep: d.sebep, secenekler: d.secenekler };

  const e = (kurallar && kurallar.ekonomi) || {};
  const bas = e.acik ? (Number(e.baslangicKasa) || 0) : 0;
  for (const t of lig.takimlar) {
    if (t.kasa === undefined || t.kasa === null) t.kasa = bas;
  }

  lig.fikstur = fiksturUret(lig.takimlar.map(t => t.id),
    (kurallar && kurallar.fikstur) || {});
  lig.sonuclar = [];
  lig.oynananHafta = 0;
  lig.durum = ((kurallar && kurallar.draft) || {}).acik
    ? DURUM.DRAFT : DURUM.KADRO;
  lig.basladi = true;
  lig.gunluk = (lig.gunluk || []).concat([{ ne: 'basladi', durum: lig.durum }]);
  return { tamam: true, durum: lig.durum,
    takimIdler: lig.takimlar.map(t => t.id), hafta: lig.fikstur.length };
}



export function sezonaGec(lig, kurallar) {
  if (!lig || (lig.durum !== DURUM.DRAFT && lig.durum !== DURUM.KADRO)) {
    return { tamam: false,
      sebep: 'Sezona ancak draft/kadro aşamasından geçilir (durum: '
             + ((lig || {}).durum) + ').' };
  }
  const k = kadroKurali(kurallar);
  const enAz = Number(k.ilkOnbir) || 11;
  const eksikler = (lig.takimlar || [])
    .filter(t => !(t.ayrildi && t.ayrilmaTuru === AYRILMA.HAVUZ))
    .filter(t => (t.kadro || []).length < enAz)
    .map(t => ({ takim: t.ad || t.id, kadro: (t.kadro || []).length }));
  if (eksikler.length) {
    return { tamam: false, eksikler,
      sebep: `${eksikler.length} takım ilk 11 çıkaramıyor (en az ${enAz} oyuncu).` };
  }
  const g = gelirleriYaz(lig, kurallar);
  lig.durum = DURUM.SEZON;
  lig.gunluk = (lig.gunluk || []).concat([{ ne: 'sezon', yayin: g.yayinGeliri }]);
  return { tamam: true, yayinGeliri: g.yayinGeliri };
}



export function gelirleriYaz(lig, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || {};
  const kadrolar = (lig.takimlar || []).map(t => t.kadro || []);
  const dolu = kadrolar.filter(x => x.length);
  const otoHesap = dengeliYayinGeliri(kadrolar, kurallar);
   
   
   
   
   
   
   
   
  const y = e.yayinGeliri;
  const otoMu = (y === 'oto' || y === undefined || y === null || y === '');
  const yururlukte = otoMu ? otoHesap : (Number(y) || 0);
  lig.yayinGeliri = yururlukte;
  lig.yayinGeliriKaynagi = otoMu
    ? `oto · ${dolu.length} kadro üzerinden`
    : `kural · sabit ${yururlukte} (oto olsaydı ${otoHesap})`;
  return { yayinGeliri: yururlukte, kaynak: lig.yayinGeliriKaynagi,
           oto: otoMu, otoHesap, kadroSayisi: dolu.length };
}



export function haftaOynanabilirMi(lig, kurallar) {
  const k = kadroKurali(kurallar);
  const enAz = Number(k.ilkOnbir) || 11;
  const t = (lig && lig.takimlar) || [];
  const f = (lig && lig.fikstur) || [];
  const oynanan = Number((lig && lig.oynananHafta)) || 0;
  const cevap = { tamam: false, durum: (lig && lig.durum) || null,
    oynanan, hafta: f.length, bosKadro: [] };
  if (!lig) { cevap.sebep = 'Lig yok.'; return cevap; }
  if (!f.length) { cevap.sebep = 'Fikstür yok.'; return cevap; }
  if (oynanan >= f.length) {
    cevap.sebep = `Sezon bitti: ${oynanan}/${f.length} hafta oynandı.`;
    return cevap;
  }
   
  if (lig.durum !== undefined && lig.durum !== null && lig.durum !== '') {
    if (lig.durum !== DURUM.SEZON) {
      cevap.sebep = lig.durum === DURUM.DRAFT || lig.durum === DURUM.KADRO
        ? 'Kadrolar bitmeden hafta oynanmaz: önce kadroları tamamla, '
          + 'sonra sezona geç (durum: ' + lig.durum + ').'
        : 'Lig sezonda değil (durum: ' + lig.durum + ').';
      return cevap;
    }
  }
   
   
  cevap.bosKadro = t
    .filter(x => !(x.ayrildi && x.ayrilmaTuru === AYRILMA.HAVUZ))
    .filter(x => (x.kadro || []).length < enAz)
    .map(x => x.ad || x.id);
  if (cevap.bosKadro.length) {
    cevap.sebep = `${cevap.bosKadro.length} takım ilk 11 çıkaramıyor `
      + `(en az ${enAz} oyuncu): ` + cevap.bosKadro.join(', ')
      + '. Bu kadrolarla üretilen skor gerçek değildir.';
    return cevap;
  }
  cevap.tamam = true;
  return cevap;
}



export function sezonuBitir(lig) {
  if (!lig || lig.durum !== DURUM.SEZON) {
    return { tamam: false, sebep: 'Sezon açık değil.' };
  }
  if (lig.oynananHafta < (lig.fikstur || []).length) {
    return { tamam: false,
      sebep: `Oynanmamış hafta var: ${lig.oynananHafta}/${lig.fikstur.length}.` };
  }
  lig.durum = DURUM.BITTI;
  return { tamam: true };
}

 
 
 



export function ayril(lig, takimId, kurallar, secim) {
  const c = kk(kurallar);
  if (!lig) return { tamam: false, sebep: 'Lig yok.' };
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı: ' + takimId };
  if (t.ayrildi) return { tamam: false, sebep: 'Bu takımın yöneticisi zaten ayrılmış.' };

  const basladi = lig.durum !== DURUM.KATILIM;
  const draftta = lig.durum === DURUM.DRAFT;
  const istenen = secim
    || (basladi ? (draftta ? c.ayrilmaDraft : c.ayrilmaSonra) : c.ayrilmaOnce);
  if (istenen !== AYRILMA.HAVUZ && istenen !== AYRILMA.DONAR
      && istenen !== AYRILMA.YAPAY) {
    return { tamam: false, sebep: 'Bilinmeyen ayrılma türü: ' + istenen };
  }
   
   
   
   
   
   
   
   
  let tur = istenen;
  const notlar = [];
  if (!basladi && istenen !== AYRILMA.HAVUZ) {
    return { tamam: false, istenen, uygulanan: null,
      sebep: 'Lig başlamadan yapay devir ya da dondurma yok: takım tamamen '
           + 'silinir. Kadro havuza dönsün diyorsan "havuz" seç.' };
  }
   
   
   
   
   
   
   
   
   
   
  if (draftta && tur !== c.ayrilmaDraft) {
    notlar.push('Draft sürerken ayrılma türü "' + tur + '" yerine "'
      + c.ayrilmaDraft + '" uygulandı: yoksa draft sırası bu takımda '
      + 'durur ve lig kilitlenir.');
    tur = c.ayrilmaDraft;
  }

   
  if (!basladi) {
    const donen = (t.kadro || []).map(o => o.id);
    lig.takimlar = lig.takimlar.filter(x => x.id !== takimId);
    lig.gunluk = (lig.gunluk || []).concat([{
      ne: 'ayrildi', takim: takimId, tur: AYRILMA.HAVUZ, hafta: 0,
    }]);
    return { tamam: true, tur: AYRILMA.HAVUZ, istenen,
      uygulanan: AYRILMA.HAVUZ, takim: takimId, silindi: true,
      kisa: t.kisa || null, kisiId: t.kisiId || null,
      havuzaDonen: donen, serbesteDonen: donen, hukmenMac: 0, notlar,
      kalanInsan: doluluk(lig, kurallar).insan };
  }

   
  t.ayrildi = true;
  t.ayrilmaTuru = tur;
  t.ayrilmaHafta = lig.oynananHafta || 0;
  t.kisiId = null;
  t.hazir = true;

  let havuzaDonen = [];
  let serbesteDonen = [];
  let hukmen = 0;
  if (tur === AYRILMA.HAVUZ) {
    const kadro = (t.kadro || []).slice();
     
     
     
     
     
     
     
    const sezondaMi = lig.durum === DURUM.SEZON;
    havuzaDonen = kadro.map(o => o.id);
    if (sezondaMi) {
      serbesteDonen = [];
      lig.waiverListesi = (lig.waiverListesi || []).concat(
        kadro.map(o => ({
          oyuncuId: o.id, oyuncuAd: o.ad, eskiTakim: takimId,
          dusenHafta: lig.oynananHafta || 0, ayrilmaIle: true,
        })));
    } else {
       
       
      serbesteDonen = kadro.map(o => o.id);
    }
    t.kadro = [];
    t.sabitOnbir = null;
    t.kullanici = false;
     
    hukmen = kalanMacSayisi(lig, takimId);
  } else if (tur === AYRILMA.DONAR) {
    t.donuk = true;           
    t.kullanici = false;
  } else {
    t.yapay = true;
    t.kullanici = false;
    t.strateji = t.strateji || c.yapayDevirStrateji;
  }

   
   
  lig.gunluk = (lig.gunluk || []).concat([{
    ne: 'ayrildi', takim: takimId, tur, hafta: lig.oynananHafta || 0,
  }]);

  const kalanInsan = doluluk(lig, kurallar).insan;
  return {
    tamam: true, tur, istenen, uygulanan: tur, takim: takimId,
    kisa: t.kisa || null, havuzaDonen, serbesteDonen, hukmenMac: hukmen,
    kalanInsan, sahipsiz: kalanInsan === 0, notlar,
     
     
     
    draftTemizligi: draftta ? takimId : null,
     
    yapayHenuzOynamiyor: tur === AYRILMA.YAPAY,
  };
}

 
function kalanMacSayisi(lig, takimId) {
  let n = 0;
  const f = lig.fikstur || [];
  for (let h = lig.oynananHafta || 0; h < f.length; h++) {
    for (const m of (f[h].maclar || [])) {
      if (m.ev === takimId || m.dep === takimId) n++;
    }
  }
  return n;
}



export function hukmenMac(lig, hafta, evId, depId, kurallar) {
  const c = kk(kurallar);
  const bosMu = id => {
    const t = (lig.takimlar || []).find(x => x.id === id);
    return !!(t && t.ayrildi && t.ayrilmaTuru === AYRILMA.HAVUZ);
  };
  const ev = bosMu(evId), dep = bosMu(depId);
  if (!ev && !dep) return null;
   
   
   
   
   
   
   
  const [g, k] = ikiSayi(c.hukmenSkor, KATILIM_KURALLARI.hukmenSkor);
  const [i1, i2] = ikiSayi(c.hukmenIkiTaraf, KATILIM_KURALLARI.hukmenIkiTaraf);
  let evGol, depGol;
  if (ev && dep) { evGol = i1; depGol = i2; }
  else if (ev) { evGol = k; depGol = g; }
  else { evGol = g; depGol = k; }
  return {
    hafta, ev: evId, dep: depId,
     
    evGol: Number(evGol) || 0, depGol: Number(depGol) || 0,
    olaylar: [],                       
    istatistik: { evSut: 0, depSut: 0, evGuc: 0, depGuc: 0,
                  evBeklenen: 0, depBeklenen: 0, hukmen: true },
    hukmen: true,
    hukmenSebep: (ev && dep) ? 'iki takımın da yöneticisi ayrıldı'
      : 'yöneticisi ayrıldı, kadro havuza döndü',
  };
}



export function haftaninHukmenleri(lig, kurallar) {
  const h = (lig.fikstur || [])[lig.oynananHafta || 0];
  if (!h) return [];
  return (h.maclar || [])
    .map(m => hukmenMac(lig, h.hafta, m.ev, m.dep, kurallar))
    .filter(Boolean);
}



export function benimTakimId(lig, kisiId, kurallar) {
  const c = kk(kurallar);
  const t = (lig && lig.takimlar) || [];
  const benim = t.find(x => x.kisiId && x.kisiId === kisiId && !x.ayrildi);
  if (benim) return benim.id;
   
   
   
   
   
   
   
  if (!(lig && lig.cevrimici)) {
    const yerel = t.find(x => x.id === c.yerelKullaniciId && !x.ayrildi);
    if (yerel) return yerel.id;
  }
  return null;
}



export function ozet(lig, kurallar) {
  const d = doluluk(lig, kurallar);
  const k = kadroKurali(kurallar);
  return {
    durum: (lig || {}).durum || null,
    kod: (lig || {}).kod || null,
    yuva: d.yuva, insan: d.insan, yapay: d.yapay,
    ayrilan: d.ayrilan, bosluk: d.bosluk, bos: d.bos,
    enAz: d.enAz, enCok: d.enCok,
    gerekliHavuz: d.yuva * (Number(k.toplam) || 15),
    hafta: ((lig || {}).fikstur || []).length,
    oynanan: (lig || {}).oynananHafta || 0,
    yayinGeliri: (lig || {}).yayinGeliri,
    yayinGeliriKaynagi: (lig || {}).yayinGeliriKaynagi,
     
     
     
     
     
     
    tutarli: d.yuva === d.insan + d.yapay
      + ((lig || {}).takimlar || []).filter(
          t => t.ayrildi && !yapayMi(t)).length,
  };
}

 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 



export function ligBelgesi(lig, kurallar) {
  const c = kk(kurallar);
  const k = kadroKurali(kurallar);
  const d = doluluk(lig, kurallar);
  return {
    durum: (lig || {}).durum || DURUM.KATILIM,
    sezon: (lig || {}).sezon || null,
    takimSayisi: d.yuva,
    enCokTakim: d.enCok,
    enAzTakim: d.enAz,
    kisiBasiTakim: Math.max(1, Number(c.kisiBasiTakim) || 1),
    kadroToplam: Number(k.toplam) || 15,
    enCokKaleci: Number(k.enCokKaleci) || 2,
     
     
    butce: Number(((kurallar || {}).ekonomi || {}).butce) || 0,
    butceKullan: ((kurallar || {}).draft || {}).butceKullan !== false,
    sonrakiTakimNo: Number((lig || {}).sonrakiTakimNo) || 1,
  };
}



export function katilmaPlani(lig, kulup, kisi, kurallar) {
  const c = kk(kurallar);
   
   
  const kisa = kisaDuzelt((kulup || {}).kisa);
  const kisiId = String((kisi || {}).id || '').trim();
  const takimId = takimKimligi(lig, kisiId, false, kurallar);
   
   
   
   
  for (const [ad, deger] of [['kişi kimliği', kisiId],
                             ['kısa kod', kisa], ['takım kimliği', takimId]]) {
    if (!belgeKimligiGuvenliMi(deger)) {
      return { ad: 'ligeKatil', hata: 'Belge kimliği olarak kullanılamaz ('
        + ad + '): "' + deger + '".', kosullar: [], yazilar: [] };
    }
  }
  const k = kulup || {};
   
   
   
   
   
  const takimVeri = {
    id: takimId, kisiId, kisa, ad: String(k.ad || '').trim(),
    renk1: k.renk1, renk2: k.renk2, renk3: k.renk3,
    sekil: k.sekil, desen: k.desen, monogram: k.monogram,
    yil: Number(k.yil) || 0, yildiz: Number(k.yildiz) || 0,
    fDesen: k.fDesen, fYaka: k.fYaka, sponsor: k.sponsor,
    numara: k.numara, kolRenk: k.kolRenk, formadaArma: k.formadaArma,
    foto: k.foto || '',
    kullanici: true, yapay: false, hazir: !c.hazirSarti,
    ayrildi: false, kadro: [],
  };
  return {
    ad: 'ligeKatil',
    kosullar: [
      { yol: ['ligler', lig.id], alan: 'durum', esit: DURUM.KATILIM,
        sebep: 'Lig başladı, katılım kapalı.' },
      { yol: ['ligler', lig.id], alan: 'takimSayisi', kucuk: 'enCokTakim',
        sebep: 'Lig dolu.' },
       
       
       
       
      { yol: ['ligler', lig.id, 'uyeler', kisiId], dizi: 'takimlar',
        kucuk: 'kisiBasiTakim', sinirYol: ['ligler', lig.id],
        sebep: 'Bu kişi bu ligde izin verilen takım sayısına ulaştı.' },
      { yol: ['ligler', lig.id, 'kisalar', kisa], olmali: 'yok',
        sebep: `"${kisa}" kısa kodu alınmış.` },
      { yol: ['ligler', lig.id, 'takimlar', takimId], olmali: 'yok',
        sebep: 'İç hata: takım kimliği çakıştı (' + takimId + ').' },
    ],
    yazilar: [
      { yol: ['ligler', lig.id, 'takimlar', takimId], islem: 'birlestir',
        veri: takimVeri },
      { yol: ['ligler', lig.id, 'uyeler', kisiId], islem: 'diziyeEkle',
        dizi: 'takimlar', deger: takimId },
      { yol: ['ligler', lig.id, 'kisalar', kisa], islem: 'yaz',
        veri: { takim: takimId } },
      { yol: ['ligler', lig.id], islem: 'artir',
        alan: 'takimSayisi', deger: 1 },
      { yol: ['ligler', lig.id], islem: 'artir',
        alan: 'sonrakiTakimNo', deger: 1 },
    ],
  };
}



export function draftSecimPlani(lig, draft, takimId, oyuncu, kurallar) {
  const sira = Number((draft || {}).simdiki) || 0;
   
  const o = (oyuncu && typeof oyuncu === 'object') ? oyuncu : { id: oyuncu };
  const oyuncuId = String(o.id == null ? '' : o.id);
  if (!belgeKimligiGuvenliMi(oyuncuId)) {
    return { ad: 'draftSecimi', hata: 'Oyuncu kimliği belge kimliği olarak '
      + 'kullanılamaz: "' + oyuncuId + '".', kosullar: [], yazilar: [] };
  }
  const kosullar = [
    { yol: ['ligler', lig.id], alan: 'durum', esit: DURUM.DRAFT,
      sebep: 'Draft açık değil.' },
    { yol: ['ligler', lig.id, 'draft', 'durum'], alan: 'simdiki', esit: sira,
      sebep: 'Sıra ilerledi, seçimin geçersiz — ekranı tazele.' },
     
     
     
     
     
     
     
     
     
    { yol: ['ligler', lig.id, 'draft', 'durum'], dizi: 'secimSirasi',
      indeksAlan: 'simdiki', altAlan: 'takim', esit: takimId,
      sebep: 'Sıra sende değil.' },
    { yol: ['ligler', lig.id, 'sahipler', oyuncuId], olmali: 'yok',
      sebep: 'Bu oyuncu bir saniye önce başka takıma gitti.' },
     
     
     
     
     
    { yol: ['ligler', lig.id, 'takimlar', takimId], dizi: 'kadro',
      kucuk: 'kadroToplam', sinirYol: ['ligler', lig.id],
      sebep: 'Kadro dolu.' },
  ];
  const yazilar = [
    { yol: ['ligler', lig.id, 'sahipler', oyuncuId], islem: 'yaz',
      veri: { takim: takimId, nasil: 'draft', sira } },
    { yol: ['ligler', lig.id, 'draft', 'durum'], islem: 'artir',
      alan: 'simdiki', deger: 1 },
    { yol: ['ligler', lig.id, 'takimlar', takimId], islem: 'kadroyaEkle',
      deger: oyuncuId },
  ];
   
   
   
  const kaleciMi = o.kaleciMi;
  if (kaleciMi === true) {
    kosullar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      dizi: 'kaleciler', kucuk: 'enCokKaleci', sinirYol: ['ligler', lig.id],
      sebep: 'Kaleci sınırı dolu.' });
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      islem: 'diziyeEkle', dizi: 'kaleciler', deger: oyuncuId });
  }
   
   
   
   
   
  const fiyat = Number(o.fiyat);
  const butceAcik = ((kurallar || {}).draft || {}).butceKullan !== false;
  const fiyatVar = butceAcik && Number.isFinite(fiyat) && fiyat > 0;
  if (fiyatVar) {
    kosullar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      alan: 'harcanan', kucuk: 'butce', sinirYol: ['ligler', lig.id],
      sebep: 'Bütçe doldu.' });
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      islem: 'artir', alan: 'harcanan', deger: fiyat });
  }
  return { ad: 'draftSecimi', kosullar, yazilar,
     
    kadroDenetimi: true,
    kaleciDenetimi: kaleciMi === true,
    paraDenetimi: fiyatVar ? 'kismi' : false,
    yerelSiradaki: (((draft || {}).secimSirasi || [])[sira] || {}).takim || null,
  };
}



export function ayrilmaPlani(lig, takimId, tur, oyuncuIdler, kurallar) {
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  const t = ((lig || {}).takimlar || []).find(x => x.id === takimId) || {};
  const kisa = kisaDuzelt(t.kisa);
  const kisiId = String(t.kisiId == null ? '' : t.kisiId).trim();
  const kadro = (oyuncuIdler && oyuncuIdler.length)
    ? oyuncuIdler.slice()
    : (t.kadro || []).map(o => (o && o.id !== undefined ? o.id : o));
  const basladi = (lig || {}).durum !== DURUM.KATILIM;
  const kosullar = [
    { yol: ['ligler', lig.id, 'takimlar', takimId], olmali: 'var',
      sebep: 'Takım yok.' },
    { yol: ['ligler', lig.id, 'takimlar', takimId], alan: 'ayrildi',
      esit: false, sebep: 'Bu takım zaten bırakılmış.' },
  ];
  const yazilar = [];

  if (!basladi) {
     
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId], islem: 'sil' });
    if (kisa) {
      yazilar.push({ yol: ['ligler', lig.id, 'kisalar', kisa], islem: 'sil' });
    }
    if (kisiId) {
      yazilar.push({ yol: ['ligler', lig.id, 'uyeler', kisiId],
        islem: 'dizidenCikar', dizi: 'takimlar', deger: takimId });
    }
    for (const id of kadro) {
      yazilar.push({ yol: ['ligler', lig.id, 'sahipler', id], islem: 'sil' });
    }
    yazilar.push({ yol: ['ligler', lig.id], islem: 'artir',
      alan: 'takimSayisi', deger: -1 });
    return { ad: 'takimAyril', baslamadan: true, tur: AYRILMA.HAVUZ,
      kisa: kisa || null, kisiId: kisiId || null, kosullar, yazilar };
  }

  yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
    islem: 'birlestir',
    veri: { ayrildi: true, ayrilmaTuru: tur, kisiId: null,
            kullanici: false, yapay: tur === AYRILMA.YAPAY,
            donuk: tur === AYRILMA.DONAR } });
  if (kisiId) {
     
     
    yazilar.push({ yol: ['ligler', lig.id, 'uyeler', kisiId],
      islem: 'dizidenCikar', dizi: 'takimlar', deger: takimId });
  }
  if (tur === AYRILMA.HAVUZ) {
    for (const id of kadro) {
      yazilar.push({ yol: ['ligler', lig.id, 'sahipler', id], islem: 'sil' });
    }
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      islem: 'birlestir', veri: { kadro: [], kaleciler: [], harcanan: 0 } });
  }
  return { ad: 'takimAyril', baslamadan: false, tur,
    kisa: kisa || null, kisiId: kisiId || null, kosullar, yazilar };
}



export function planiYerelUygula(plan, depo, baglam) {
  const anahtar = yol => yol.join('/');
   
   
  if (plan && plan.hata) return { tamam: false, sebep: plan.hata };
  for (const k of (plan.kosullar || [])) {
    const a = anahtar(k.yol);
    const belge = depo[a];
    if (k.olmali === 'yok' && belge !== undefined) {
      return { tamam: false, sebep: k.sebep || (a + ' dolu.') };
    }
    if (k.olmali === 'var' && belge === undefined) {
      return { tamam: false, sebep: k.sebep || (a + ' yok.') };
    }
    if (k.alan !== undefined && k.esit !== undefined) {
      const v = belge ? belge[k.alan] : undefined;
       
      const ayni = (k.esit === false) ? !v : v === k.esit;
      if (!ayni) return { tamam: false, sebep: k.sebep || (a + '.' + k.alan + ' uymadı.') };
    }
     
    if (k.dizi !== undefined && k.indeksAlan !== undefined) {
      const dizi = (belge || {})[k.dizi];
      const i = Number((belge || {})[k.indeksAlan]);
      const satir = (Array.isArray(dizi) && Number.isFinite(i)) ? dizi[i] : undefined;
      const v = (satir && k.altAlan !== undefined) ? satir[k.altAlan] : satir;
      if (v !== k.esit) {
        return { tamam: false,
          sebep: k.sebep || (a + '.' + k.dizi + '[' + i + '] uymadı.') };
      }
      continue;
    }
    if (k.kucuk !== undefined) {
       
       
       
       
       
      const olculen = (k.dizi !== undefined)
        ? ((Array.isArray((belge || {})[k.dizi]) ? belge[k.dizi] : []).length)
        : (Number((belge || {})[k.alan]) || 0);
      const sinirBelge = k.sinirYol ? depo[anahtar(k.sinirYol)] : belge;
      const ham = (sinirBelge || {})[k.kucuk];
      if (ham === undefined || ham === null || ham === '') {
         
         
        return { tamam: false, sebep: 'Sınır sunucuda yazılı değil: '
          + (k.sinirYol ? anahtar(k.sinirYol) : a) + '.' + k.kucuk };
      }
      const sinir = Number(ham) || 0;
      if (!(olculen < sinir)) {
        return { tamam: false,
          sebep: k.sebep || (a + ' sınırda (' + olculen + '/' + sinir + ').') };
      }
    }
  }
  void baglam;    
  const yazilanlar = [];
  for (const y of (plan.yazilar || [])) {
    const a = anahtar(y.yol);
    if (y.islem === 'sil') { delete depo[a]; yazilanlar.push('-' + a); continue; }
    const simdiki = depo[a] || {};
    if (y.islem === 'yaz') depo[a] = Object.assign({}, y.veri);
    else if (y.islem === 'birlestir') depo[a] = Object.assign({}, simdiki, y.veri);
    else if (y.islem === 'artir') {
      depo[a] = Object.assign({}, simdiki,
        { [y.alan]: (Number(simdiki[y.alan]) || 0) + (Number(y.deger) || 0) });
    } else if (y.islem === 'kadroyaEkle' || y.islem === 'diziyeEkle') {
      const ad2 = y.dizi || 'kadro';
      const dizi = (Array.isArray(simdiki[ad2]) ? simdiki[ad2] : []).slice();
      if (dizi.indexOf(y.deger) < 0) dizi.push(y.deger);
      depo[a] = Object.assign({}, simdiki, { [ad2]: dizi });
    } else if (y.islem === 'dizidenCikar') {
      const ad3 = y.dizi || 'kadro';
      const dizi = (Array.isArray(simdiki[ad3]) ? simdiki[ad3] : [])
        .filter(x => x !== y.deger);
      depo[a] = Object.assign({}, simdiki, { [ad3]: dizi });
    }
    yazilanlar.push(a);
  }
  return { tamam: true, yazilanlar };
}



export function belgeKimligiGuvenliMi(id) {
  const s = String(id == null ? '' : id);
   
   
   
  if (!s || utf8Bayt(s) > 1500) return false;
  if (s === '.' || s === '..') return false;
  if (s.indexOf('/') >= 0) return false;
  if (/^__.*__$/.test(s)) return false;
  return true;
}



export function havuzKimlikleriniDenetle(oyuncular) {
  const kotu = [];
  const gorulen = new Set();
  for (const o of (oyuncular || [])) {
    if (!belgeKimligiGuvenliMi(o && o.id)) kotu.push(String((o || {}).id));
    else if (gorulen.has(o.id)) kotu.push(String(o.id) + ' (tekrar)');
    else gorulen.add(o.id);
  }
   
   
   
   
   
   
  return {
    tamam: kotu.length === 0,
    kotuSayi: kotu.length,
    ornekler: kotu.slice(0, 20),
    ornekSiniri: 20,
    toplam: (oyuncular || []).length,
  };
}
 
 
 
 
 
 
 
 
 
 
 
 
 

 
function denetimKurallari(ek) {
  const temel = {
    sezon: '2026-27',
    kadro: { toplam: 15, ilkOnbir: 11, enAzKaleci: 1, enCokKaleci: 2 },
    fikstur: {},
    draft: { acik: true, butceKullan: true },
    ekonomi: { acik: true, butce: 100, yayinGeliri: 'oto', baslangicKasa: 15,
               galibiyetGeliri: 3, beraberlikGeliri: 1, maglubiyetGeliri: 0,
               beraberlikVarsayimi: 0.25, haftalikNetHedef: 0 },
    katilim: {},
  };
  const k = JSON.parse(JSON.stringify(temel));
  for (const ad of Object.keys(ek || {})) {
    k[ad] = Object.assign({}, k[ad], ek[ad]);
  }
  return k;
}

 
function denetimKulup(ad, kisa) {
  return { ad, kisa, renk1: '#13335C', renk2: '#FFFFFF', renk3: '#1A1A1A' };
}

 
function denetimKadro(n, onEk) {
  const d = [];
  for (let i = 0; i < n; i++) d.push({ id: (onEk || 'o') + i, ad: 'O' + i });
  return d;
}



export function denetim() {
  const satirlar = [];
  const bak = (ad, beklenen, gorulen) => {
    satirlar.push({ ad, gecti: String(beklenen) === String(gorulen),
      beklenen: String(beklenen), gorulen: String(gorulen) });
  };

   
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D1' }, k);
    katil(L, denetimKulup('Deneme Bir', 'DB1'), { id: 'ali' }, k);
    katil(L, denetimKulup('Deneme Iki', 'DB2'), { id: 'veli' }, k);
    const b = baslat(L, k, 30);
    bak('1a baslat durumu draft olur', 'draft', b.durum);
    bak('1b fikstur uretildi', true, (L.fikstur || []).length > 0);
    const h = haftaOynanabilirMi(L, k);
    bak('1c bos kadroda hafta OYNANMAZ', false, h.tamam);
    bak('1d sebep yazili', true, !!h.sebep);
     
    for (const t of L.takimlar) t.kadro = denetimKadro(15, t.id + '-');
    const sg = sezonaGec(L, k);
    bak('1e sezona gecis', true, sg.tamam);
    bak('1f dolu kadroda hafta OYNANIR', true, haftaOynanabilirMi(L, k).tamam);
     
    L.oynananHafta = L.fikstur.length;
    bak('1g sezon sonunda durur', false, haftaOynanabilirMi(L, k).tamam);
     
    const eski = { fikstur: [{ hafta: 1, maclar: [] }], oynananHafta: 0,
      takimlar: [{ id: 'ben', kullanici: true, kadro: denetimKadro(15) }] };
    bak('1h durumsuz eski lig oynar', true, haftaOynanabilirMi(eski, k).tamam);
  } catch (e) { bak('1 hafta kapisi', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const temel = { takimlar: [
      { id: 'a', ayrildi: true, ayrilmaTuru: AYRILMA.HAVUZ },
      { id: 'b' }] };
    const m1 = hukmenMac(temel, 1, 'a', 'b', denetimKurallari(
      { katilim: { hukmenSkor: [3] } }));
    bak('2a eksik dizi: gol sayi', true,
      Number.isFinite(m1.evGol) && Number.isFinite(m1.depGol));
    bak('2b eksik dizi: 0-3', '0-3', m1.evGol + '-' + m1.depGol);
    const m2 = hukmenMac(temel, 1, 'a', 'b', denetimKurallari(
      { katilim: { hukmenSkor: 3 } }));
    bak('2c sayi verildi: coker mu', true,
      Number.isFinite(m2.evGol) && Number.isFinite(m2.depGol));
    const m3 = hukmenMac(temel, 1, 'a', 'b', denetimKurallari(
      { katilim: { hukmenSkor: 'uc sifir' } }));
    bak('2d metin verildi: varsayilana doner', '0-3',
      m3.evGol + '-' + m3.depGol);
    bak('2e ikiSayi nesne kabul eder', '2-1',
      ikiSayi({ ev: 2, dep: 1 }, [3, 0]).join('-'));
  } catch (e) { bak('2 hukmen skoru', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const eskiLig = { durum: undefined, enCokTakim: 8, takimlar: [
      { id: 'ben', ad: 'Takımım', kullanici: true, kadro: [] }] };
    for (let i = 1; i <= 7; i++) {
      eskiLig.takimlar.push({ id: 'r' + i, ad: 'R' + i, kullanici: false,
        kadro: [] });
    }
    const d = doluluk(eskiLig, k);
    bak('3a eski ligde insan sayisi', 1, d.insan);
    bak('3b eski ligde yapay sayisi', 7, d.yapay);
    bak('3c yuva', 8, d.yuva);
    bak('3d ozet tutarli', true, ozet(eskiLig, k).tutarli);
    bak('3e bos yuva', 0, d.bos);
  } catch (e) { bak('3 geriye donuk sayim', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari({ ekonomi: { yayinGeliri: 3 } });
    const L = bosLigKur({ id: 'D4' }, k);
    katil(L, denetimKulup('Dort Bir', 'D41'), { id: 'ali' }, k);
    katil(L, denetimKulup('Dort Iki', 'D42'), { id: 'veli' }, k);
    baslat(L, k, 30);
    for (const t of L.takimlar) t.kadro = denetimKadro(15, t.id + '-');
    const g = gelirleriYaz(L, k);
    bak('4a sabit kural: lige yazilan', 3, L.yayinGeliri);
    bak('4b kasaya giren (ekonomi.js)', 3, yayinGeliriniAl(L, k));
    bak('4c ikisi ayni mi', true, L.yayinGeliri === yayinGeliriniAl(L, k));
    bak('4d kaynak sabit oldugunu yazar', true,
      String(g.kaynak).indexOf('sabit') >= 0);
    const k2 = denetimKurallari();
    const g2 = gelirleriYaz(L, k2);
    bak('4e oto kural: ikisi ayni', true,
      L.yayinGeliri === yayinGeliriniAl(L, k2) && g2.oto === true);
  } catch (e) { bak('4 yayin geliri', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D5' }, k);
    katil(L, denetimKulup('Bes Bir', 'B51'), { id: 'ali' }, k);
    katil(L, denetimKulup('Bes Iki', 'B52'), { id: 'veli' }, k);
    const r1 = ayril(L, L.takimlar[1].id, k, AYRILMA.YAPAY);
    bak('5a baslamadan yapay devir REDDEDILIR', false, r1.tamam);
    bak('5b istenen tur raporda', AYRILMA.YAPAY, r1.istenen);
    const r2 = ayril(L, L.takimlar[1].id, k, AYRILMA.HAVUZ);
    bak('5c baslamadan havuz: takim silinir', 1, L.takimlar.length);
    bak('5d uygulanan tur dogru', AYRILMA.HAVUZ, r2.uygulanan);
     
    katil(L, denetimKulup('Bes Uc', 'B53'), { id: 'can' }, k);
    baslat(L, k, 30);
    const r3 = ayril(L, L.takimlar[1].id, k, AYRILMA.HAVUZ);
    bak('5e draftta istenen', AYRILMA.HAVUZ, r3.istenen);
    bak('5f draftta uygulanan', AYRILMA.YAPAY, r3.uygulanan);
    bak('5g takim ligde KALIR', 2, L.takimlar.length);
    bak('5h yapay bayragi', true, L.takimlar[1].yapay === true);
    bak('5i draft temizligi bildirildi', true, !!r3.draftTemizligi);
    bak('5j aciklama notu var', true, (r3.notlar || []).length > 0);
     
    for (const t of L.takimlar) t.kadro = denetimKadro(15, t.id + '-');
    sezonaGec(L, k);
    const r4 = ayril(L, L.takimlar[0].id, k, AYRILMA.HAVUZ);
    bak('5k sezonda havuz -> waiver', 15, (L.waiverListesi || []).length);
    bak('5l sezonda serbeste donen yok', 0, (r4.serbesteDonen || []).length);
  } catch (e) { bak('5 ayrilma', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D5b' }, k);
    katil(L, denetimKulup('Serbest Bir', 'S51'), { id: 'ali' }, k);
    katil(L, denetimKulup('Serbest Iki', 'S52'), { id: 'veli' }, k);
    baslat(L, k, 30);
    L.durum = DURUM.KADRO;                  
    L.takimlar[1].kadro = denetimKadro(15, 'x-');
    const r = ayril(L, L.takimlar[1].id, k, AYRILMA.HAVUZ);
    bak('5m kadro asamasi: waiver bos', 0, (L.waiverListesi || []).length);
    bak('5n kadro asamasi: serbeste donen', 15, (r.serbesteDonen || []).length);
  } catch (e) { bak('5m kadro asamasi havuz', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    bak('6a kisaDuzelt bosluk atar', 'GSK', kisaDuzelt(' gsk '));
    bak('6b kisaDuzelt isaret atar', 'GSK', kisaDuzelt('G-S.K'));
    const L = bosLigKur({ id: 'D6' }, k);
    katil(L, denetimKulup('Alti Bir', 'GSK'), { id: 'ali' }, k);
    const h = kulupDenetle(denetimKulup('Alti Iki', ' GSK'), L, k);
    bak('6c bosluklu ayni kisa kod REDDEDILIR', true, h.length > 0);
    const r = katil(L, denetimKulup('Alti Iki', ' GSK'), { id: 'veli' }, k);
    bak('6d katilma reddedilir', false, r.tamam);
    bak('6e saklanan kisa kod temiz', 'GSK', L.takimlar[0].kisa);
  } catch (e) { bak('6 kisa kod', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const oyuncular = [];
    for (let i = 0; i < 25; i++) oyuncular.push({ id: 'a/b' + i });
    oyuncular.push({ id: 'temiz1' });
    const r = havuzKimlikleriniDenetle(oyuncular);
    bak('7a kotu kimlik sayisi', 25, r.kotuSayi);
    bak('7b ornek listesi 20 ile sinirli', 20, r.ornekler.length);
    bak('7c toplam oyuncu', 26, r.toplam);
    bak('7d tamam yanlis', false, r.tamam);
    bak('7e utf8 bayt olcumu', 2, utf8Bayt('ğ'));
    let uzun = '';
    for (let i = 0; i < 800; i++) uzun += 'ğ';      
    bak('7f 1600 baytlik kimlik guvensiz', false, belgeKimligiGuvenliMi(uzun));
    bak('7g 1500 bayt siniri altinda guvenli', true,
      belgeKimligiGuvenliMi('ali_veli-1'));
  } catch (e) { bak('7 havuz kimlikleri', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari({ katilim: { kisiBasiTakim: 2 } });
    const L = bosLigKur({ id: 'D8', cevrimici: true }, k);
    const r1 = katil(L, denetimKulup('Sekiz Bir', 'S81'), { id: 'ali' }, k);
    const r2 = katil(L, denetimKulup('Sekiz Iki', 'S82'), { id: 'ali' }, k);
    const r3 = katil(L, denetimKulup('Sekiz Uc', 'S83'), { id: 'ali' }, k);
    bak('8a birinci takim', true, r1.tamam);
    bak('8b ikinci takim (kural 2)', true, r2.tamam);
    bak('8c ucuncu takim reddedilir', false, r3.tamam);
    bak('8d kimlikler farkli', true,
      r1.takim.id !== r2.takim.id);
    bak('8e kimlik bicimi', 't_ali|t_ali_2', r1.takim.id + '|' + r2.takim.id);
     
    const depo = {};
    depo['ligler/D8'] = ligBelgesi(bosLigKur({ id: 'D8', cevrimici: true }, k), k);
    const L2 = bosLigKur({ id: 'D8', cevrimici: true }, k);
    const p1 = planiYerelUygula(
      katilmaPlani(L2, denetimKulup('Plan Bir', 'P81'), { id: 'ali' }, k), depo);
    L2.takimlar.push({ id: 't_ali', kisiId: 'ali', kisa: 'P81' });
    const p2 = planiYerelUygula(
      katilmaPlani(L2, denetimKulup('Plan Iki', 'P82'), { id: 'ali' }, k), depo);
    L2.takimlar.push({ id: 't_ali_2', kisiId: 'ali', kisa: 'P82' });
    const p3 = planiYerelUygula(
      katilmaPlani(L2, denetimKulup('Plan Uc', 'P83'), { id: 'ali' }, k), depo);
    bak('8f plan: birinci kabul', true, p1.tamam);
    bak('8g plan: ikinci kabul', true, p2.tamam);
    bak('8h plan: ucuncu RED', false, p3.tamam);
    bak('8i uyelik dizisi', 2,
      ((depo['ligler/D8/uyeler/ali'] || {}).takimlar || []).length);
    bak('8j takimSayisi', 2, (depo['ligler/D8'] || {}).takimSayisi);
  } catch (e) { bak('8 kisiBasiTakim', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari({ katilim: { hazirSarti: true } });
    const L = bosLigKur({ id: 'D9' }, k);
    katil(L, denetimKulup('Dokuz Bir', 'D91'), { id: 'ali' }, k);
    katil(L, denetimKulup('Dokuz Iki', 'D92'), { id: 'veli' }, k);
    bak('9a hazir olmadan baslamaz', false, baslatilabilirMi(L, k, 30).tamam);
    const h1 = hazirOl(L, L.takimlar[0].id, true, k);
    const h2 = hazirOl(L, L.takimlar[1].id, true, k);
    bak('9b hazirOl calisti', true, h1.tamam && h2.tamam);
    bak('9c hepsi hazir', true, h2.hepsiHazir);
    bak('9d lig baslatilabilir', true, baslatilabilirMi(L, k, 30).tamam);
     
    let coktu = false, cevap = null;
    try { cevap = baslatilabilirMi(null, k, 30); } catch (e) { coktu = true; }
    bak('9e null lig coktu mu', false, coktu);
    bak('9f null ligde tamam yanlis', false, (cevap || {}).tamam);
     
    const eski = { durum: DURUM.KATILIM, enCokTakim: 8, takimlar: [
      { id: 'ben', ad: 'T', kullanici: true, kadro: [] },
      { id: 'r1', ad: 'R', kullanici: false, kadro: [] }] };
    bak('9g eski kayit kilitlenmez', true, baslatilabilirMi(eski, k, 30).tamam);
  } catch (e) { bak('9 hazirSarti', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const cevrimici = { cevrimici: true, takimlar: [
      { id: 'ben', kullanici: true }, { id: 't_ali', kisiId: 'ali' }] };
    bak('10a cevrimici: yabanciya ben verilmez', null,
      benimTakimId(cevrimici, 'zeynep', k));
    bak('10b cevrimici: sahibine kendi takimi', 't_ali',
      benimTakimId(cevrimici, 'ali', k));
    const yerel = { cevrimici: false, takimlar: [
      { id: 'ben', kullanici: true, ayrildi: true }] };
    bak('10c ayrilmis ben geri verilmez', null, benimTakimId(yerel, 'ali', k));
    const yerel2 = { cevrimici: false, takimlar: [
      { id: 'ben', kullanici: true }] };
    bak('10d cevrimdisi ben korunur', 'ben', benimTakimId(yerel2, 'ali', k));
  } catch (e) { bak('10 benimTakimId', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const L = { id: 'D11', durum: DURUM.DRAFT };
    const draft = { simdiki: 0, secimSirasi: [
      { tur: 1, takim: 't_ali' }, { tur: 1, takim: 't_veli' }] };
    const depo = {
      'ligler/D11': Object.assign(ligBelgesi(
        { durum: DURUM.DRAFT, takimlar: [], enCokTakim: 8 }, k)),
      'ligler/D11/draft/durum': { simdiki: 0, secimSirasi: draft.secimSirasi },
      'ligler/D11/takimlar/t_ali': { id: 't_ali', kadro: [] },
      'ligler/D11/takimlar/t_veli': { id: 't_veli', kadro: [] },
    };
    const iyi = planiYerelUygula(
      draftSecimPlani(L, draft, 't_ali', { id: 'p1', fiyat: 5 }, k), depo);
    bak('11a siradaki takimin secimi KABUL', true, iyi.tamam);
    bak('11b sahiplik yazildi', 't_ali',
      (depo['ligler/D11/sahipler/p1'] || {}).takim);
    bak('11c simdiki ilerledi', 1,
      (depo['ligler/D11/draft/durum'] || {}).simdiki);
    const kotu = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_ali', { id: 'p2', fiyat: 5 }, k), depo);
    bak('11d sirasi olmayan takim RED', false, kotu.tamam);
    bak('11e red sebebi sira', true, String(kotu.sebep).indexOf('Sıra') >= 0);
     
    depo['ligler/D11/takimlar/t_veli'] = { id: 't_veli',
      kadro: denetimKadro(15).map(o => o.id) };
    const dolu = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_veli', { id: 'p3', fiyat: 1 }, k), depo);
    bak('11f kadro dolu: 16. oyuncu RED', false, dolu.tamam);
     
    depo['ligler/D11/takimlar/t_veli'] = { id: 't_veli', kadro: [],
      kaleciler: ['k1', 'k2'] };
    const kaleci = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_veli', { id: 'k3', kaleciMi: true }, k), depo);
    bak('11g ucuncu kaleci RED', false, kaleci.tamam);
     
    depo['ligler/D11/takimlar/t_veli'] = { id: 't_veli',
      kadro: denetimKadro(15).map(o => o.id) };
    const hile = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_veli', { id: 'p9' }, k), depo, { kadroToplam: 99 });
    bak('11h baglam ile tavan yukseltilemez', false, hile.tamam);
  } catch (e) { bak('11 draft plani', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D12', cevrimici: true }, k);
    const depo = { 'ligler/D12': ligBelgesi(L, k) };
    for (const [kisi, kisa, ad] of [['ali', 'A12', 'On Iki Bir'],
                                    ['veli', 'V12', 'On Iki Iki']]) {
      const plan = katilmaPlani(L, denetimKulup(ad, kisa), { id: kisi }, k);
      planiYerelUygula(plan, depo);
      katil(L, denetimKulup(ad, kisa), { id: kisi }, k);
    }
    bak('12a sunucu takimSayisi', 2, depo['ligler/D12'].takimSayisi);
    bak('12b yerel yuva', 2, doluluk(L, k).yuva);
    const takimId = L.takimlar[1].id;
    const plan = ayrilmaPlani(L, takimId, AYRILMA.HAVUZ, null, k);
    const u = planiYerelUygula(plan, depo);
    ayril(L, takimId, k, AYRILMA.HAVUZ);
    bak('12c plan uygulandi', true, u.tamam);
    bak('12d sunucu takimSayisi AZALDI', 1, depo['ligler/D12'].takimSayisi);
    bak('12e yerel yuva', 1, doluluk(L, k).yuva);
    bak('12f ikisi ayni mi', true,
      depo['ligler/D12'].takimSayisi === doluluk(L, k).yuva);
    bak('12g kisa kod serbest kaldi', undefined,
      depo['ligler/D12/kisalar/V12']);
    bak('12h uyelik dusuruldu', 0,
      ((depo['ligler/D12/uyeler/veli'] || {}).takimlar || []).length);
     
    const yine = planiYerelUygula(
      katilmaPlani(L, denetimKulup('On Iki Uc', 'V12'), { id: 'veli' }, k), depo);
    bak('12i ayrilan kisi yeniden katilabilir', true, yine.tamam);
  } catch (e) { bak('12 ayrilma plani', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D12b', cevrimici: true }, k);
    const depo = { 'ligler/D12b': ligBelgesi(L, k) };
    for (const [kisi, kisa, ad] of [['ali', 'A13', 'On Uc Bir'],
                                    ['veli', 'V13', 'On Uc Iki']]) {
      planiYerelUygula(
        katilmaPlani(L, denetimKulup(ad, kisa), { id: kisi }, k), depo);
      katil(L, denetimKulup(ad, kisa), { id: kisi }, k);
    }
    baslat(L, k, 30);
    depo['ligler/D12b'].durum = L.durum;
    const takimId = L.takimlar[1].id;
    planiYerelUygula(ayrilmaPlani(L, takimId, AYRILMA.YAPAY, null, k), depo);
    bak('12j basladiktan sonra takim belgesi KALIR', true,
      !!depo['ligler/D12b/takimlar/' + takimId]);
    bak('12k kisa kod REZERVE kalir', true,
      !!depo['ligler/D12b/kisalar/V13']);
    bak('12l takimSayisi degismez', 2, depo['ligler/D12b'].takimSayisi);
    bak('12m ayrildi bayragi', true,
      depo['ligler/D12b/takimlar/' + takimId].ayrildi);
  } catch (e) { bak('12j basladiktan sonra', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari();
    const A = bosLigKur({ id: 'D13' }, k);
    yapaylarlaDoldur(A, k, 4);
    const B = bosLigKur({ id: 'D13' }, k);
    yapaylarlaDoldur(B, k, 2);
    yapaylarlaDoldur(B, k, 2);
    bak('13a 4 birden = 2+2 (adlar)',
      A.takimlar.map(t => t.ad).join('|'),
      B.takimlar.map(t => t.ad).join('|'));
    bak('13b sekiller ayni',
      A.takimlar.map(t => t.sekil).join('|'),
      B.takimlar.map(t => t.sekil).join('|'));
    bak('13c kurulus yillari ayni',
      A.takimlar.map(t => t.yil).join('|'),
      B.takimlar.map(t => t.yil).join('|'));
    bak('13d ayni lig iki kere kurulunca ayni',
      A.takimlar.map(t => t.ad).join('|'),
      (() => { const C = bosLigKur({ id: 'D13' }, k);
        yapaylarlaDoldur(C, k, 4);
        return C.takimlar.map(t => t.ad).join('|'); })());
    const D = bosLigKur({ id: 'BASKA' }, k);
    yapaylarlaDoldur(D, k, 4);
    bak('13e baska lig baska kadro', true,
      A.takimlar.map(t => t.ad).join('|') !== D.takimlar.map(t => t.ad).join('|'));
    bak('13f yapay kimlikleri benzersiz', 4,
      new Set(A.takimlar.map(t => t.id)).size);
  } catch (e) { bak('13 yapay tohum', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k = denetimKurallari({ katilim: { enAzTakim: 10, enCokTakim: 8 } });
    const L = bosLigKur({ id: 'D14' }, k);
    bak('14a enAz tavana kirpildi', 8, L.enAzTakim);
    bak('14b kirpma bildirildi', true, !!L.enAzKirpildi);
    for (let i = 0; i < 8; i++) {
      katil(L, denetimKulup('Takim ' + i, 'T' + (10 + i)),
        { id: 'k' + i }, k);
    }
    bak('14c lig doldu', 8, doluluk(L, k).yuva);
    bak('14d lig baslatilabilir', true, baslatilabilirMi(L, k, 200).tamam);
  } catch (e) { bak('14 enAz/enCok', 'hata yok', 'HATA: ' + e.message); }

   
  try {
    const k3 = denetimKurallari({ katilim: { kodUzunluk: 3 } });
    bak('15a kodUzunluk 3 -> taban 4', 4, katilimKodu('x', k3).length);
    const k2 = denetimKurallari({
      katilim: { kodUzunluk: 3, kodEnAzUzunluk: 3 } });
    bak('15b taban kuraldan degistirilebilir', 3, katilimKodu('x', k2).length);
    bak('15c ayni tohum ayni kod',
      katilimKodu('lig-1'), katilimKodu('lig-1'));
  } catch (e) { bak('15 katilim kodu', 'hata yok', 'HATA: ' + e.message); }

  const gecen = satirlar.filter(x => x.gecti).length;
  return { gecen, kalan: satirlar.length - gecen, satirlar };
}
