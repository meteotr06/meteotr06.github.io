 
 
 

import { ulkeAnahtari, kulupAnahtari } from './ulke.js?v=271295938438500';
import { haftayiIsle, oynayabilirler } from './ceza.js?v=271295938438500';
import { macKadrosu, kondisyonHaftasiniIsle, kondisyonAcikMi, kondisyonGoruntusu, macSakatlikRiskleri, nuksBolgeleri } from './kondisyon.js?v=271295938438500';
import { haftaOlayiniIsle } from './olay-motoru.js?v=271295938438500';
import { haftaHastaliginiIsle } from './hastalik.js?v=271295938438500';
import { keskinlikHaftasiniIsle } from './keskinlik.js?v=271295938438500';
import { sozlesmeHazirla } from './sozlesme.js?v=271295938438500';
import { mevkiIlerlemesi, haftayiIsle as antrenmanHaftasiniIsle } from './antrenman.js?v=271295938438500';
import { fiyat, haftalikMaas, macGeliri, siralamaGeliri, kadroDegeri, dengeliYayinGeliri, yayinGeliriniAl, yayinPaylari, taraftarHazirla, taraftarAdim, formaPaylari, formaPayOrani }
  from './ekonomi.js?v=271295938438500';
import { fiksturUret } from './fikstur.js?v=271295938438500';
import { macOynat, uretec, tohumla, onbirSec } from './simulasyon.js?v=271295938438500';
import { uyumuUygula } from './uyum.js?v=271295938438500';    
import { macHavasi, havaliKural } from './hava-durumu.js?v=271295938438500'; import { SAYI2 } from './motor2.js?v=271295938438500';
export { macHavasi };
import { hakemAcikMi, hakemSec, hakemliKural } from './hakem.js?v=271295938438500';
import { macOynat2, motor2Mi } from './motor2-kopru.js?v=271295938438500';
import { kisaOzet, tamOzet } from './mac-depo.js?v=271295938438500';
import { mevkiGrubu } from './veri.js?v=271295938438500';
import { defteriYenile as moralDefteriniYenile, onbiriUygula as moraliUygula, gucCarpani as moralGucCarpani, defterTaze as moralDefterTaze }
  from './moral.js?v=271295938438500';
import { primiMoraleIsle, primiOde } from './prim.js?v=271295938438500';
import { tdMaasi } from './teknikdirektor.js?v=271295938438500';
import { rakipHocaHaftasi } from './rakip-hoca.js?v=271295938438500';
import { haftaOdulleriniIsle, odulMoraliniIsle, sezonOdulleri } from './oduller.js?v=271295938438500';
import { borcHaftasiniIsle } from './borc.js?v=271295938438500';
import { sezonPriminiMoraleIsle, sezonPriminiKapat } from './sezonprimi.js?v=271295938438500';
import { sozuMoraleIsle } from './soz.js?v=271295938438500';
import { kararMoraliniIsle } from './karar.js?v=271295938438500';
import { planGucunuIsle } from './haftaplan.js?v=271295938438500';
import { tavirMoraliniIsle, tavirGucunuIsle, tavirHaftasiniKapat, tavirAyari, tavirSecimi } from './tavir.js?v=271295938438500';

const RAKIP_ADLARI = [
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



export const HARCAMA_SEKILLERI = {
  yildiz:  { ad: 'Yıldız avcısı',  agirlik: [3, 3, 3].concat(Array(15).fill(0.5)) },
  ikili:   { ad: 'İki süperstar',  agirlik: [4, 4].concat(Array(16).fill(7 / 16)) },
  dengeli: { ad: 'Dengeli',        agirlik: Array(18).fill(1) },
  derin:   { ad: 'Geniş kadro',    agirlik: [0.7, 0.7, 0.7, 0.7, 0.7].concat(Array(13).fill(1.12)) },
};
export const HARCAMA_SIRASI = ['dengeli', 'yildiz', 'derin', 'ikili'];

const SEKILLER = ['kalkan', 'daire', 'altigen', 'kalkanus', 'rozet'];
const DESENLER = ['yok', 'dikey', 'capraz', 'yatay', 'yarim'];

 


export const LIG_DUZENI = { esit: 'Eşit kulüpler', gercekci: 'Gerçekçi: büyük, orta, küçük' };
const DUZEN_CARPAN = [2, 1.6, 1.3, 1, 0.85, 0.7, 0.55];
export function duzenCarpanlari(duzen, n, tohum) {
  if (duzen !== 'gercekci') return Array(n).fill(1);
  const c = Array.from({ length: n }, (_, i) => { const x = n > 1 ? i / (n - 1) * (DUZEN_CARPAN.length - 1) : 0, a = Math.floor(x), b = Math.min(DUZEN_CARPAN.length - 1, a + 1); return DUZEN_CARPAN[a] + (DUZEN_CARPAN[b] - DUZEN_CARPAN[a]) * (x - a); });
  const r = uretec(tohumla('duzen|' + tohum)); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}
export function ligKur(kullaniciTakim, kullaniciKadro, havuz, kurallar, takimSayisi, secenek) {
  const rast = uretec(tohumla('lig-' + kurallar.sezon + '-' + takimSayisi));
  const alinan = new Set(kullaniciKadro.map(o => o.id));

  const takimlar = [{
    id: 'ben',
    ad: kullaniciTakim.ad || 'Takımım',
    kisa: (kullaniciTakim.kisa || 'BEN').toLocaleUpperCase('tr'),
    renk1: kullaniciTakim.renk1, renk2: kullaniciTakim.renk2,
    renk3: kullaniciTakim.renk3,
    sekil: kullaniciTakim.sekil, desen: kullaniciTakim.desen,
    monogram: kullaniciTakim.monogram, yil: kullaniciTakim.yil,
    yildiz: kullaniciTakim.yildiz,
    kullanici: true,
    kadro: kullaniciKadro.slice(),
  }];

  const n = Math.max(2, Math.min(RAKIP_ADLARI.length + 1, takimSayisi));
  const duzen = secenek && LIG_DUZENI[secenek.duzen] ? secenek.duzen : 'esit', carpan = duzenCarpanlari(duzen, n - 1, kurallar.sezon + '|' + n);
  for (let i = 0; i < n - 1; i++) {
    const [ad, kisa, r1, r2, r3] = RAKIP_ADLARI[i];
    

    const harcamaKod = HARCAMA_SIRASI[i % HARCAMA_SIRASI.length];
    const kurT = carpan[i] === 1 ? kurallar : Object.assign({}, kurallar, { ekonomi: Object.assign({}, kurallar.ekonomi, { butce: (Number((kurallar.ekonomi || {}).butce) || 0) * carpan[i] }) });
    const kadro = kadroCek(havuz.oyuncular, alinan, kurT, rast,
      HARCAMA_SEKILLERI[harcamaKod].agirlik);
    takimlar.push({
      id: 'r' + i, ad, kisa,
      renk1: r1, renk2: r2, renk3: r3,
      sekil: SEKILLER[i % SEKILLER.length],
      desen: DESENLER[i % DESENLER.length],
      monogram: kisa.slice(0, 1), yil: 1950 + ((i * 7) % 70), yildiz: 0,
      kullanici: false,
      kadro,
    });
  }

  

  return ligiTamamla(takimlar, kurallar);
}



export function ligiTamamla(takimlar, kurallar) {
  paletleriAyir(takimlar, kurallar);

  const fikstur = fiksturUret(takimlar.map(t => t.id), kurallar.fikstur);

   
  const e = kurallar.ekonomi || {};
  const bas = e.acik ? (Number(e.baslangicKasa) || 0) : 0;
  takimlar.forEach(t => { t.kasa = bas; });

  return {
    sezon: kurallar.sezon, ligAdi: kurallar.ligAdi,
    takimlar, fikstur, sonuclar: [], oynananHafta: 0,
    yayinGeliri: dengeliYayinGeliri(takimlar.map(t => t.kadro), kurallar),
    kasaDefteri: [],
  };
}

 


const MEVKI_DILIM = new WeakMap();
const dilimle = (havuz, tur, al) => { let m = MEVKI_DILIM.get(havuz); if (!m || m.boy !== havuz.length) MEVKI_DILIM.set(havuz, m = { boy: havuz.length, x: new Map() }); if (!m.x.has(tur)) m.x.set(tur, havuz.filter(al)); return m.x.get(tur); };
export function kadroCek(havuz, alinan, kurallar, rast, sekil) {
  const k = kurallar.kadro;
  const kadro = [];
  const kulupSay = {};
  const ulkeSay = {};
   
  const doluKulup = new Set(), doluUlke = new Set();
  

  const kaleciSay = () => kadro.filter(x => x && x.mevki === 'KL').length;
  const enCokKaleci = Number(k && k.enCokKaleci) || 0;

  const uygunMu = o => {
    if (alinan.has(o.id) || o.pasif) return false;    
    if (enCokKaleci > 0 && o.mevki === 'KL' && kaleciSay() >= enCokKaleci) {
      return false;
    }
     
    if (doluKulup.size && doluKulup.has(kulupAnahtari(o.kulup))) return false;
    

    if (doluUlke.size && o.ulke && doluUlke.has(ulkeAnahtari(o.ulke))) return false;
    return true;
  };
  const ekle = o => {
    kadro.push(o); alinan.add(o.id);
    { const ku = kulupAnahtari(o.kulup); if (ku) { kulupSay[ku] = (kulupSay[ku] || 0) + 1; if (k.enCokAyniKulupten > 0 && kulupSay[ku] >= k.enCokAyniKulupten) doluKulup.add(ku); } }
    if (o.ulke) { const u = ulkeAnahtari(o.ulke); ulkeSay[u] = (ulkeSay[u] || 0) + 1; if (k.enCokAyniUlkeden > 0 && ulkeSay[u] >= k.enCokAyniUlkeden) doluUlke.add(u); }
  };

   
  const ekAyar = (kurallar && kurallar.ekonomi) || {};
  const butceSiniri = ekAyar.acik ? (Number(ekAyar.butce) || 0) : 0;

   
   
   
   
   
   
   
   
   
  const kaleciler = dilimle(havuz, 'KL', o => o.mevki === 'KL').filter(uygunMu);
  karistir(kaleciler, rast);
   
   
   
   
  const kaleciHedef = Math.min(Math.max(1, k.enAzKaleci) + 1,
    Math.max(1, Number(k.enCokKaleci) || 1));
  for (let i = 0; i < kaleciHedef && i < kaleciler.length; i++) {
    ekle(kaleciler[i]);
  }
   
   
   
   
   
   
   
  if (!kadro.some(o => o.mevki === 'KL')) {
    const sonCare = havuz.filter(o => o.mevki === 'KL' && !alinan.has(o.id));
    karistir(sonCare, rast);
    if (sonCare.length) ekle(sonCare[0]);
  }
  

  const mevkiEnAz = (k && k.enAzMevki) || {
    

    STP: 2, SLB: 1, SGB: 1,
    OS: 2, SLK: 1, SGK: 1,
    SNT: 1,
  };
  

  const agirlik = i => {
    if (!Array.isArray(sekil) || !sekil.length) return 1;
    return Number(sekil[Math.min(i, sekil.length - 1)]) || 1;
  };
  let yuvaSayaci = 0;
  

  const sekilliHedef = () => {
    const kalanButce = butceSiniri - kadroDegeri(kadro, ekAyar);
    const kalanYuva = Math.max(1, k.toplam - kadro.length);
    let toplamAgirlik = 0;
    for (let j = 0; j < kalanYuva; j++) toplamAgirlik += agirlik(yuvaSayaci + j);
    if (toplamAgirlik <= 0) toplamAgirlik = 1;
    const pay = kalanButce * agirlik(yuvaSayaci) / toplamAgirlik;
    return Math.max(0.05, pay * (0.85 + 0.30 * rast()));
  };

   
  for (const mv of Object.keys(mevkiEnAz)) {
    const gerek = Number(mevkiEnAz[mv]) || 0;
    if (gerek <= 0) continue;
    let varOlan = kadro.filter(o => o.mevki === mv).length;
    if (varOlan >= gerek) continue;
    const adaylar = dilimle(havuz, mv, o => o.mevki === mv).filter(uygunMu);
    karistir(adaylar, rast);
    

    if (butceSiniri > 0) {
      for (let n = 0; n < adaylar.length && varOlan < gerek; n++) {
        if (kadro.length >= k.toplam) break;
        const harcanan = kadroDegeri(kadro, ekAyar);
        const hedefFiyat = sekilliHedef();    
        let enIyi = -1, enIyiFark = Infinity;
        

        const tara = hedefFiyat > 12 ? 4000 : 400;
        const son = Math.min(adaylar.length, tara);
        for (let i = 0; i < son; i++) {
          const o = adaylar[i];
          if (!o || alinan.has(o.id)) continue;
          const f = fiyat(o, ekAyar);
          if (harcanan + f > butceSiniri) continue;    
          const fark = Math.abs(f - hedefFiyat);
          if (fark < enIyiFark) { enIyiFark = fark; enIyi = i; }
        }
        if (enIyi < 0) break;                  
        const sec = adaylar[enIyi];
        if (!uygunMu(sec)) continue;           
        ekle(sec); varOlan++; yuvaSayaci++;
      }
    } else {
      for (let i = 0; i < adaylar.length && varOlan < gerek; i++) {
        if (kadro.length >= k.toplam) break;
        ekle(adaylar[i]); varOlan++;
      }
    }
    

    if (varOlan < gerek) {
      const sonCare = havuz.filter(o => o.mevki === mv && !alinan.has(o.id));
      karistir(sonCare, rast);
      for (let i = 0; i < sonCare.length && varOlan < gerek; i++) {
        if (kadro.length >= k.toplam) break;
        ekle(sonCare[i]); varOlan++;
      }
    }
  }
  

  const TARAMA = 400;         

  

   

  

   
  const yuvaHedefi = () => {
    const kalanButce = butceSiniri - kadroDegeri(kadro, ekAyar);
    const kalanYuva = Math.max(1, k.toplam - kadro.length);
    let toplamAgirlik = 0;
    for (let j = 0; j < kalanYuva; j++) toplamAgirlik += agirlik(yuvaSayaci + j);
    if (toplamAgirlik <= 0) toplamAgirlik = 1;
    const pay = kalanButce * agirlik(yuvaSayaci) / toplamAgirlik;
    return pay * (0.85 + 0.30 * rast());
  };
  

  const enUygunu = (liste, bastan, kullanildi) => {
    if (butceSiniri <= 0) return bastan;               
    const hedefFiyat = yuvaHedefi();
    const harcanan = kadroDegeri(kadro, ekAyar);
    let enIyi = -1, enIyiFark = Infinity;
    

    const tara = hedefFiyat > 12 ? TARAMA * 10 : TARAMA;
    const son = Math.min(liste.length, bastan + tara);
    for (let i = bastan; i < son; i++) {
      if (kullanildi.has(i)) continue;
      const f = fiyat(liste[i], ekAyar);
      if (harcanan + f > butceSiniri) continue;        
      const fark = Math.abs(f - hedefFiyat);
      if (fark < enIyiFark) { enIyiFark = fark; enIyi = i; }
    }
    return enIyi;
  };

   
  const hedef = { DEF: 5, OS: 5, FOR: 4 };
  for (const grup of ['DEF', 'OS', 'FOR']) {
    const adaylar = dilimle(havuz, 'grup-' + grup, o => mevkiGrubu(o.mevki) === grup && o.mevki !== 'KL').filter(uygunMu);
    karistir(adaylar, rast);
    let eklenen = 0;
    const kullanildi = new Set();
    let guvenlik = 0;
     
    while (eklenen < hedef[grup] && kadro.length < k.toplam
           && guvenlik++ < adaylar.length + 50) {
       
      let bastan = 0;
      while (bastan < adaylar.length && kullanildi.has(bastan)) bastan++;
      if (bastan >= adaylar.length) break;
      const sec = enUygunu(adaylar, bastan, kullanildi);
      if (sec < 0) break;                  
      kullanildi.add(sec);
      const o = adaylar[sec];
      if (!uygunMu(o)) continue;           
      ekle(o); eklenen++; yuvaSayaci++;
    }
     
     
    for (const o of (butceSiniri > 0 ? [] : adaylar)) {
      if (eklenen >= hedef[grup] || kadro.length >= k.toplam) break;
       
       
       
       
       
       
       
       
       
       
      if (butceSiniri > 0) {
        const harcanan = kadroDegeri(kadro, ekAyar);
        if (harcanan + fiyat(o, ekAyar) > butceSiniri) continue;
      }
      ekle(o); eklenen++;
    }
  }
   
  if (kadro.length < k.toplam) {
    const kalan = havuz.filter(uygunMu);
    karistir(kalan, rast);
    for (const o of kalan) {
      if (kadro.length >= k.toplam) break;
      const harcanan = kadro.reduce((t, x) => t + (Number(x.deger) || 0), 0);
      if (k.butce > 0 && harcanan + (Number(o.deger) || 0) > k.butce) continue;
      ekle(o);
    }
  }
  return kadro;
}

export function karistir(dizi, rast) {
  for (let i = dizi.length - 1; i > 0; i--) {
    const j = Math.floor(rast() * (i + 1));
    [dizi[i], dizi[j]] = [dizi[j], dizi[i]];
  }
}



export function macaHazirla(lig, t, kurallar) {
    const temel = Object.assign({}, t, {
      kadro: oynayabilirler(lig, t.kadro),
      sabitOnbir: Array.isArray(t.sabitOnbir)
        ? oynayabilirler(lig, t.sabitOnbir) : null,
    });
    

    temel._ogrenme = (oyuncuId, mevki) => mevkiIlerlemesi(lig, oyuncuId, mevki);
    const mk = macKadrosu(lig, temel, kurallar);
    

    const dur = (lig.moralDefteri || {}).durumlar || null;
    if (dur) {
      try {
        mk.kadro = moraliUygula(mk.kadro || [], dur, kurallar);
        if (Array.isArray(mk.sabitOnbir)) {
          mk.sabitOnbir = moraliUygula(mk.sabitOnbir, dur, kurallar);
        }
      } catch (e) { console.error('moraliUygula:', e); }
    }
    return Object.assign(temel, mk);
  }



export function moralHazirla(lig, kurallar) {
  try { moralDefteriniYenile(lig, kurallar); }
  catch (e) { console.error('moralDefteri:', e); }
  

  try { sozuMoraleIsle(lig, kurallar); }
  catch (e) { console.error('sozuMoraleIsle:', e); }
   
  try { odulMoraliniIsle(lig, kurallar); }
  catch (e) { console.error('odulMoraliniIsle:', e); }
   
  try { tavirMoraliniIsle(lig, kurallar); }
  catch (e) { console.error('tavirMoraliniIsle:', e); }
   
  try { kararMoraliniIsle(lig, kurallar); }
  catch (e) { console.error('kararMoraliniIsle:', e); }

  

  let primEtkisi = null;
  try { primEtkisi = primiMoraleIsle(lig, kurallar); }
  catch (e) { console.error('primiMoraleIsle:', e); }
  

  try { sezonPriminiMoraleIsle(lig, kurallar); }
  catch (e) { console.error('sezonPrimi:', e); }
   
  try { tavirGucunuIsle(lig, kurallar); }
  catch (e) { console.error('tavirGucunuIsle:', e); }
   
  try { planGucunuIsle(lig); }
  catch (e) { console.error('planGucunuIsle:', e); }
  return primEtkisi;
}



export function moralDefteriniTazeTut(lig, kurallar) {
  if (!lig || !Array.isArray(lig.takimlar) || !lig.takimlar.length) return false;
  let taze = true;
  try { taze = !!moralDefterTaze(lig, kurallar).taze; } catch (e) { console.error('defterTaze:', e); return false; }
  if (taze) return false;
  moralHazirla(lig, kurallar);
  return true;
}



export function motorOnbiri(lig, takim, kurallar) {
  let L = lig;
  if (!kondisyonAcikMi(kurallar)) { L = JSON.parse(JSON.stringify(lig)); moralHazirla(L, kurallar); }
  return onbirSec(macaHazirla(L, takim, kurallar), kurallar);
}



export function anlikReytingler(lig, takimId, kurallar) {
  if (!lig || !Array.isArray(lig.takimlar)) return {};
  const L = JSON.parse(JSON.stringify(lig));
  try { moralHazirla(L, kurallar); } catch (e) { console.error('anlikReytingler moral:', e); }
  const t = L.takimlar.find(x => x.id === takimId);
  if (!t) return {};
  const taban = new Map((t.kadro || []).filter(Boolean).map(o => [o.id, Number(o.reyting) || 0]));
  const mk = macaHazirla(L, t, kurallar), dur = (L.moralDefteri || {}).durumlar || {};
   
  const uyum = new Map((uyumuUygula(onbirSec(mk, kurallar) || [], kurallar, undefined, mk._ogrenme) || []).filter(Boolean).map(o => [o.id, o._uyum ? (Number(o._uyum.kat) || 1) : 1]));
  const ta = tavirAyari(kurallar), tv = tavirSecimi(L, takimId);
  const r = {};
  for (const o of mk.kadro || []) {
    if (!o || !taban.has(o.id)) continue;
    const d = dur[o.id] || null, kc = Number(o.kondisyonCarpani) || 1, ks = Number(o.keskinlikCarpani) || 1, g = d ? (Number(d.gucCarpani) || 1) : 1;
    const tavir = d && d.tavirGucIslendi ? (tv === 'sezonunMaci' ? 1 + ta.sezonunMaciGuc : tv === 'rahat' ? 1 - ta.rahatGuc : 1) : 1;
    const onbirde = uyum.has(o.id), uk = onbirde ? uyum.get(o.id) : 1;
    r[o.id] = { taban: taban.get(o.id), onbirde,
      etkenler: { kondisyon: kc, keskinlik: ks, moralForm: d ? moralGucCarpani(d, kurallar) : 1, prim: d ? (Number(d.primGucEk) || 1) : 1, sezonPrimi: d ? (Number(d.sezonPrimGucEk) || 1) : 1, tavir, uyum: uk },
      anlik: Math.round(taban.get(o.id) * kc * ks * g * uk * 10) / 10 };
  }
  return r;
}

 
export const m2Tam = new WeakMap();

 
 
export function haftaOynat(lig, kurallar) { const u = haftaParcali(lig, kurallar); let r; do r = u.next(); while (!r.done); return r.value; }
export function* haftaParcali(lig, kurallar) {
  const hafta = lig.fikstur[lig.oynananHafta];
  if (!hafta) return null;
  try { sozlesmeHazirla(lig, kurallar); } catch (e) { console.error('sozlesme:', e); }    

  

  const primEtkisi = moralHazirla(lig, kurallar);    
  const bul = id => lig.takimlar.find(t => t.id === id);
   
  const m2Risk = motor2Mi(kurallar) ? macSakatlikRiskleri(lig, kurallar, [].concat(...hafta.maclar.map(m => [m.ev, m.dep])).map(id => (onbirSec(macaHazirla(lig, bul(id), kurallar), kurallar) || []).map(o => o && o.id).filter(Boolean))) : undefined;
  const macBir = m => {
    const ev = bul(m.ev), dep = bul(m.dep);
     
     
     
     
     
     
    const suz = t => macaHazirla(lig, t, kurallar);    
    const sEv = suz(ev), sDep = suz(dep);
    const hakem = hakemAcikMi(kurallar) ? hakemSec(lig.sezon, hafta.hafta, m.ev, m.dep) : null;    
    const hava = (kurallar.simulasyon || {}).hava === false ? null : macHavasi(lig, hafta.hafta, m.ev, m.dep);    
    const mac = (motor2Mi(kurallar) ? macOynat2 : macOynat)(sEv, sDep, havaliKural(hakem ? hakemliKural(kurallar, hakem) : kurallar, hava, SAYI2),
      `${lig.sezon}|${hafta.hafta}|${m.ev}|${m.dep}` + (lig.macTuzu ? '|' + lig.macTuzu : ''), m2Risk, m2Risk ? nuksBolgeleri(lig) : undefined);    
     
     
     
    const idler = liste => (liste || []).map(o => o && o.id).filter(Boolean);
    const ortCarpan = liste => { const d = (lig.moralDefteri || {}).durumlar || null; const l = (liste || []).filter(o => o && o.id);
      if (!d || !l.length) return null; return Math.round(l.reduce((t, o) => t + (Number((d[o.id] || {}).gucCarpani) || 1), 0) / l.length * 10000) / 10000; };
    const eksikler = (t, sz) => { const var_ = new Set(idler(sz && sz.kadro)); return idler(t && t.kadro).filter(id => !var_.has(id)); };
    

    const renkAl = t => (t ? { renk1: t.renk1, renk2: t.renk2, renk3: t.renk3 } : null);
    const sonuc = {
      hafta: hafta.hafta, ev: m.ev, dep: m.dep,
      evGol: mac.evGol, depGol: mac.depGol,
      olaylar: mac.olaylar, istatistik: mac.istatistik,
      evOnbirId: idler(mac.evOnbir), depOnbirId: idler(mac.depOnbir),
      

      evEksikId: eksikler(ev, sEv), depEksikId: eksikler(dep, sDep),
      

      evGucCarpani: ortCarpan(mac.evOnbir), depGucCarpani: ortCarpan(mac.depOnbir),
      evRenk: renkAl(ev), depRenk: renkAl(dep),
    };
    

    if (hakem) sonuc.hakem = hakem.tip; if (hava) sonuc.hava = [hava.tur, hava.derece];
    if (mac.evDakika) { sonuc.evDakika = mac.evDakika; sonuc.depDakika = mac.depDakika; if (mac.sakatlar) sonuc.sakatlar = mac.sakatlar; }    
    if (mac.m2) { sonuc.m2 = (m.ev === 'ben' || m.dep === 'ben' || (ev && ev.kullanici && ev.kaynak) || (dep && dep.kullanici && dep.kaynak)) ? tamOzet(mac.m2) : kisaOzet(mac.m2); m2Tam.set(sonuc, mac.m2); }
    return sonuc;
  };
  const sonuclar = []; for (const m of hafta.maclar) { yield; sonuclar.push(macBir(m)); } yield;
  lig.sonuclar = lig.sonuclar.concat(sonuclar);
  lig.oynananHafta++;
  try { tavirHaftasiniKapat(lig, sonuclar, kurallar); } catch (e) { console.error('tavirKapat:', e); }
  const kondisyonOncesi = kondisyonGoruntusu(lig, kurallar);    
  const antrenmanSonuc = antrenmanHaftasiniIsle(lig, kurallar);
  const yeniCezalar = haftayiIsle(lig, kurallar, sonuclar);
  const kasaAn = () => new Map(lig.takimlar.map(t => [t.id, Number(t.kasa)])), an = [kasaAn()];    
  const kasaHareketi = kasayiIsle(lig, kurallar, sonuclar); an.push(kasaAn());
  

  let primOdemesi = [];
  try { primOdemesi = primiOde(lig, kurallar, sonuclar); }
  catch (e) { console.error('primiOde:', e); }
  an.push(kasaAn());

  

  let odulSonucu = null;
  try { odulSonucu = haftaOdulleriniIsle(lig, kurallar, sonuclar); }
  catch (e) { console.error('oduller:', e); }
  an.push(kasaAn());

  

  let borcSonucu = null;
  try { borcSonucu = borcHaftasiniIsle(lig, kurallar); }
  catch (e) { console.error('borc:', e); }
  an.push(kasaAn());
  kasaKalemleriniYaz(lig, kasaHareketi, an);
  for (const k of kasaHareketi || []) { const t = lig.takimlar.find(x => x.id === k.takim); if (t) k.kasaSon = t.kasa; }    
   
   
  const kondisyon = kondisyonHaftasiniIsle(lig, kurallar, sonuclar, kondisyonOncesi);
   
  let olay = null; try { olay = haftaOlayiniIsle(lig, kurallar, Number(lig.oynananHafta) || 0, kondisyon); } catch (e) { console.error('olay:', e); }
   
   
  try { haftaHastaliginiIsle(lig, kurallar, (sonuclar && sonuclar[0] && Number(sonuclar[0].hafta)) || Number(lig.oynananHafta) || 0, kondisyon); } catch (e) { console.error('hastalik:', e); }
   
  try { keskinlikHaftasiniIsle(lig, kurallar, sonuclar); } catch (e) { console.error('keskinlik:', e); }

  

  try {
    const yeni = (kondisyon && kondisyon.yeniSakatlar) || [];
    for (const sk of yeni) {
      if (!sk || sk.sebep !== 'maçta sakatlandı') continue;
      const mac = (sonuclar || []).find(m => m && (m.ev === sk.takim || m.dep === sk.takim));
      if (!mac || !Array.isArray(mac.olaylar) || Array.isArray(mac.sakatlar)) continue;    
      

      const temel = Number(mac.istatistik && mac.istatistik.macDakika)
        || Number((kurallar.simulasyon || {}).macDakika) || 90;
      const uzatma = Number(mac.istatistik && mac.istatistik.uzatmaDk) || 0;
      mac.olaylar.push({
        dakika: temel + uzatma, dakikaBilinmiyor: true,
        tur: 'sakatlik', takim: sk.takim,
        oyuncu: sk.ad, oyuncuId: sk.id,
      });
      mac.olaylar.sort((x, y) => x.dakika - y.dakika);
    }
  } catch (e) { console.error('sakatlik olayi:', e); }

  

  try { moralHazirla(lig, kurallar); } catch (e) { console.error('moral (hafta sonu):', e); }
   
  let hocaDegisimi = [];
  try { hocaDegisimi = rakipHocaHaftasi(lig, kurallar, hafta.hafta); } catch (e) { console.error('rakip hoca:', e); }
  return { hafta: hafta.hafta, sonuclar, yeniCezalar, kasaHareketi, kondisyon,
    primEtkisi, primOdemesi, odulSonucu, borcSonucu, hocaDegisimi, olay };
}

 
export function puanDurumu(lig, kurallar) {
  const p = kurallar.puan;
  const tablo = {};
  for (const t of lig.takimlar) {
    tablo[t.id] = { id: t.id, ad: t.ad, kisa: t.kisa, kullanici: t.kullanici,
      O: 0, G: 0, B: 0, M: 0, A: 0, Y: 0, AV: 0, P: 0 };
  }
  for (const s of lig.sonuclar) {
    const e = tablo[s.ev], d = tablo[s.dep];
    if (!e || !d) continue;
    e.O++; d.O++;
    e.A += s.evGol; e.Y += s.depGol;
    d.A += s.depGol; d.Y += s.evGol;
    if (s.evGol > s.depGol) { e.G++; d.M++; e.P += p.galibiyet; d.P += p.maglubiyet; }
    else if (s.evGol < s.depGol) { d.G++; e.M++; d.P += p.galibiyet; e.P += p.maglubiyet; }
    else { e.B++; d.B++; e.P += p.beraberlik; d.P += p.beraberlik; }
  }
  const liste = Object.values(tablo);
  liste.forEach(t => { t.AV = t.A - t.Y; });

  

  const olcutler = p.siralama || ['puan', 'averaj', 'attigiGol'];
  const anahtar = (olcut, grup) => {
    if (olcut === 'puan') return t => t.P;
    if (olcut === 'averaj') return t => t.AV;
    if (olcut === 'attigiGol') return t => t.A;
    if (olcut === 'ikiliAveraj') {
      const ic = new Set(grup.map(t => t.id)), gf = Object.fromEntries(grup.map(t => [t.id, 0]));
      for (const s of lig.sonuclar) if (ic.has(s.ev) && ic.has(s.dep) && s.ev !== s.dep) { gf[s.ev] += s.evGol - s.depGol; gf[s.dep] += s.depGol - s.evGol; }
      return t => gf[t.id];
    }
    return () => 0;
  };
  const diz = (grup, i) => {
    if (grup.length < 2) return grup;
    if (i >= olcutler.length) return grup.slice().sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    const f = anahtar(olcutler[i], grup), g = grup.slice().sort((a, b) => f(b) - f(a)), out = [];
    for (let j = 0; j < g.length;) { let k = j + 1; while (k < g.length && f(g[k]) === f(g[j])) k++; out.push(...diz(g.slice(j, k), i + 1)); j = k; }
    return out;
  };
  return diz(liste, 0);
}

 
export function kralliklar(lig) {
  const gol = {}, asist = {}, kart = {};
  for (const s of lig.sonuclar) {
    for (const o of s.olaylar) {
      if (o.tur === 'gol') {
        if (o.oyuncuId) {
          

          gol[o.oyuncuId] = gol[o.oyuncuId]
            || { oyuncuId: o.oyuncuId, ad: o.oyuncu, takim: o.takim, n: 0 };
          gol[o.oyuncuId].n++;
           
          { const g = gol[o.oyuncuId]; g._t = g._t || {}; g._t[o.takim] = (g._t[o.takim] || 0) + 1;
            if (g._t[o.takim] >= (g._t[g.takim] || 0)) g.takim = o.takim; }
        }
        if (o.asistId) {
          asist[o.asistId] = asist[o.asistId]
            || { oyuncuId: o.asistId, ad: o.asist, takim: o.takim, n: 0 };
          asist[o.asistId].n++;
          { const g = asist[o.asistId]; g._t = g._t || {}; g._t[o.takim] = (g._t[o.takim] || 0) + 1;
            if (g._t[o.takim] >= (g._t[g.takim] || 0)) g.takim = o.takim; }
        }
      } else if (o.tur === 'sari' || o.tur === 'kirmizi') {
        if (o.oyuncuId) {
          kart[o.oyuncuId] = kart[o.oyuncuId]
            || { oyuncuId: o.oyuncuId, ad: o.oyuncu, takim: o.takim, sari: 0, kirmizi: 0 };
          if (o.tur === 'sari') kart[o.oyuncuId].sari++;
          else kart[o.oyuncuId].kirmizi++;
        }
      }
    }
  }
  

  const sirala = (o, oteki) => Object.values(o).sort((a, b) => (b.n - a.n) || (((oteki[b.oyuncuId] || {}).n || 0) - ((oteki[a.oyuncuId] || {}).n || 0)) || String(a.oyuncuId).localeCompare(String(b.oyuncuId)));
  for (const g of [...Object.values(gol), ...Object.values(asist)]) delete g._t;        
  const golT = sirala(gol, asist), asistT = sirala(asist, gol);
  return { gol: golT.slice(0, 12), asist: asistT.slice(0, 12), kart: Object.values(kart), tum: { gol: golT, asist: asistT } };
}






function kasaKalemleriniYaz(lig, hareket, an) {
  if (!hareket) return;
  const y = x => Math.round(x * 1000) / 1000, defter = lig.kasaDefteri || [], once = defter[defter.length - 2] || {}, onceki = (once.sezon === undefined || once.sezon === (lig.sezon || null)) && Number(lig.oynananHafta) > 1 ? once.hareket || [] : [];    
  for (const k of hareket) {
    const f = i => y((an[i].get(k.takim) || 0) - (an[i - 1].get(k.takim) || 0)), eski = onceki.find(x => x.takim === k.takim);
    k.prim = f(2); k.odul = f(3); k.borc = f(4);
    k.diger = eski && Number.isFinite(Number(eski.kasaSon)) && Number.isFinite(an[0].get(k.takim)) ? y(an[0].get(k.takim) - Number(eski.kasaSon)) : 0;
  }
}

 
export function sezonKasaSatirlari(lig) {
  const n = Number(lig && lig.oynananHafta) || 0, d = (lig && lig.kasaDefteri) || []; if (!n) return null;
  const s = lig.sezon || null, l = d.filter(x => x && (x.sezon === undefined || x.sezon === s)).slice(-n);
  return l.length === n && l.every((x, i) => Number(x.hafta) === i + 1) ? l : null;
}

 
export function kasaTablosu(lig, takimId) {
  const l = sezonKasaSatirlari(lig); if (!l) return null;
  const n = l.length, d = l.map(x => (x.hareket || []).find(h => h.takim === takimId)).filter(Boolean);
  if (d.length < n || d.some(h => h.kasaSon === undefined || h.prim === undefined)) return null;
  const top = f => Math.round(d.reduce((t, h) => t + (Number(f(h)) || 0), 0) * 1000) / 1000;
  const satirlar = [[top(h => h.yayin) < 0 ? 'Lig payı' : 'Yayın geliri', top(h => h.yayin)], ...(top(h => h.forma || 0) ? [['Forma satışı', top(h => h.forma || 0)]] : []), ['Maç geliri', top(h => h.gelir - h.yayin - (h.forma || 0))], ['Oyuncu maaşları', -top(h => h.oyuncuMaasi)], ['Teknik direktör', -top(h => h.tdGider)], ['Yuvarlama', top(h => h.net - (h.gelir - h.oyuncuMaasi - h.tdGider))], ['Prim', top(h => h.prim)], ['Ödül', top(h => h.odul)], ['Borç', top(h => h.borc)], ['Transfer ve diğer', top(h => h.diger)], ['Sıralama ve sezon ödülü', top(h => h.sezonSonu || 0)], ['Tesis ve altyapı gideri', -top(h => h.kulupGideri || 0)]].filter(x => Math.abs(x[1]) >= .0005 || x[0] === 'Oyuncu maaşları');
  const ilk = d[0], bas = Math.round((ilk.kasaSon - ilk.net - ilk.prim - ilk.odul - ilk.borc - ilk.diger - (ilk.sezonSonu || 0) + (ilk.kulupGideri || 0)) * 1000) / 1000;
  return { satirlar, toplam: Math.round(satirlar.reduce((t, x) => t + x[1], 0) * 1000) / 1000, fark: Math.round((d[d.length - 1].kasaSon - bas) * 1000) / 1000, bas, son: d[d.length - 1].kasaSon, hafta: d.length };
}

export function kasayiIsle(lig, kurallar, haftaSonuclari) {
  const e = kurallar.ekonomi;
  if (!e || !e.acik) return null;

  const hareket = [];
  

  const yayinOrt = yayinGeliriniAl(lig, kurallar);
  let yayinPayi = null;
  if (yayinOrt > 0) {
    try {
      const tb = puanDurumu(lig, kurallar) || [], sira = {}, unvan = {};
      tb.forEach((x, i) => { if (x && x.id) sira[x.id] = i + 1; });
      for (const s of lig.sezonArsivi || []) if (s && s.sampiyon) unvan[s.sampiyon] = (unvan[s.sampiyon] || 0) + 1;
      yayinPayi = yayinPaylari(yayinOrt, lig.takimlar.map(x => x.id), id => sira[id], id => unvan[id], e);
    } catch (x) { yayinPayi = null; }
  }
  

  let tSira = {};
  try { (puanDurumu(lig, kurallar) || []).forEach((x, i) => { if (x && x.id) tSira[x.id] = i + 1; }); } catch (x) { tSira = {}; }
  const sonucBul = id => { let r = null; for (const s of (haftaSonuclari || [])) { if (s.ev === id) r = s.evGol > s.depGol ? 'G' : (s.evGol < s.depGol ? 'M' : 'B'); else if (s.dep === id) r = s.depGol > s.evGol ? 'G' : (s.depGol < s.evGol ? 'M' : 'B'); } return r; };
  taraftarHazirla(lig.takimlar, e);
  for (const t of lig.takimlar) t.taraftar = taraftarAdim(t, sonucBul(t.id), tSira[t.id], lig.takimlar.length, e);
  const fp = yayinOrt > 0 ? formaPayOrani(e) : 0, formaPayi = fp > 0 ? formaPaylari(yayinOrt * lig.takimlar.length * fp, lig.takimlar, e) : null;
  for (const t of lig.takimlar) {
    if (t.kasa === undefined || t.kasa === null) {
      t.kasa = Number(e.baslangicKasa) || 0;
    }
    let sonuc = null;
    for (const s of (haftaSonuclari || [])) {
      if (s.ev === t.id) sonuc = s.evGol > s.depGol ? 'G' : (s.evGol < s.depGol ? 'M' : 'B');
      else if (s.dep === t.id) sonuc = s.depGol > s.evGol ? 'G' : (s.depGol < s.evGol ? 'M' : 'B');
    }
    const yayinTam = yayinPayi && Number.isFinite(yayinPayi[t.id]) ? yayinPayi[t.id] : yayinOrt;
    const yayin = fp > 0 ? Math.round(yayinTam * (1 - fp) * 1000) / 1000 : yayinTam;
    const forma = formaPayi && Number.isFinite(formaPayi[t.id]) ? formaPayi[t.id] : 0;
    const gelir = Math.round(((sonuc ? macGeliri(sonuc, e) : 0) + yayin + forma) * 1000) / 1000;
    

    const oyuncuMaasi = haftalikMaas(t.kadro, e);
    const tdGider = tdMaasi(t);
    const gider = Math.round((oyuncuMaasi + tdGider) * 1000) / 1000;
    const net = Math.round((gelir - gider) * 1000) / 1000;
    t.kasa = Math.round((t.kasa + net) * 1000) / 1000;
    hareket.push({ takim: t.id, ad: t.ad, sonuc, gelir, gider, net,
      yayin, forma, taraftar: t.taraftar, kasa: t.kasa, oyuncuMaasi, tdGider });
  }

  lig.kasaDefteri = (lig.kasaDefteri || []).concat([{
    hafta: lig.oynananHafta, sezon: lig.sezon || null, hareket,
  }]).slice(-Math.max(30, (lig.fikstur || []).length));    
  return hareket;
}

 
export function sezonGeliriDagit(lig, kurallar, siraliTablo) {
  const e = kurallar.ekonomi;
  if (!e || !e.acik) return null;

  

  let sezonPrimiSonucu = [];
  try { sezonPrimiSonucu = sezonPriminiKapat(lig, kurallar, siraliTablo); }
  catch (err) { console.error('sezonPrimiKapat:', err); }
  if (sezonPrimiSonucu.length) lig._sonSezonPrimi = sezonPrimiSonucu;

  

  const anahtar = String(lig.sezon || kurallar.sezon || '0');
  if (!lig.sezonGeliriDefteri) lig.sezonGeliriDefteri = {};
  

  const eski = lig.sezonGeliriDefteri[anahtar];
  if (eski) {
    return { atlandi: true, sezon: anahtar,
             dagitim: (eski && Array.isArray(eski.dagitim)) ? eski.dagitim : [], oduller: (eski && Array.isArray(eski.oduller)) ? eski.oduller : [] };
  }

  const n = siraliTablo.length;
  const dagitim = siraliTablo.map((x, i) => {
    const t = lig.takimlar.find(y => y.id === x.id);
    const gelir = siralamaGeliri(i + 1, n, e);
    if (t) t.kasa = Math.round(((t.kasa || 0) + gelir) * 1000) / 1000;
    return { takim: x.id, ad: x.ad, sira: i + 1, gelir, kasa: t ? t.kasa : 0 };
  });
   
  const oduller = [];
  try {
    const so = sezonOdulleri(lig, kurallar, siraliTablo);
    for (const [ad, o] of [['Altın Ayakkabı', so && so.altinAyakkabi], ['Yılın Oyuncusu', so && so.yilinOyuncusu]]) {
      const t = o && o.odul > 0 ? lig.takimlar.find(y => y.id === o.takim) : null;
      if (!t) continue;
      t.kasa = Math.round(((Number(t.kasa) || 0) + o.odul) * 1000) / 1000;
      oduller.push({ odul: ad, takim: t.id, oyuncu: o.ad, tutar: o.odul });
      const dg = dagitim.find(x => x.takim === t.id); if (dg) dg.kasa = t.kasa;
    }
  } catch (err) { console.error('sezonOdulleri:', err); }
  

  const gOran = Math.max(0, Math.min(1, Number(e.kulupGideriOrani === undefined ? 0.25 : e.kulupGideriOrani) || 0)), gEsik = Number(e.baslangicKasa) || 0, gider = {};
  for (const dg of dagitim) { const t = lig.takimlar.find(y => y.id === dg.takim); if (!t) continue; const g = gOran > 0 ? Math.round(Math.max(0, (Number(t.kasa) || 0) - gEsik) * gOran * 1000) / 1000 : 0; if (g > 0) { t.kasa = Math.round((t.kasa - g) * 1000) / 1000; gider[t.id] = g; dg.kasa = t.kasa; } dg.gider = g; }
   
  const sonSatir = (lig.kasaDefteri || [])[(lig.kasaDefteri || []).length - 1];
  if (sonSatir && (sonSatir.sezon === undefined || sonSatir.sezon === (lig.sezon || null))) for (const h of sonSatir.hareket || []) { const t = lig.takimlar.find(y => y.id === h.takim); if (t && h.kasaSon !== undefined) { const g = gider[h.takim] || 0; h.sezonSonu = Math.round((t.kasa + g - h.kasaSon) * 1000) / 1000; if (g) h.kulupGideri = g; h.kasaSon = t.kasa; } }
  lig.sezonGeliriDefteri[anahtar] = { odendi: true, dagitim, oduller };
  return { atlandi: false, sezon: anahtar, dagitim, oduller };
}

 
function hexRgb(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(h || ''));
  if (!m) return null;
  const v = parseInt(m[1], 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function rgbHex(c) {
  return '#' + c.map(x => Math.max(0, Math.min(255, Math.round(x)))
    .toString(16).padStart(2, '0')).join('').toUpperCase();
}
function rgbHsl(c) {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  h = (h * 60 + 360) % 360;
  const l = (mx + mn) / 2;
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [h, sat, l];
}
function hslRgb(x) {
  const h = ((x[0] % 360) + 360) % 360, s = x[1], l = x[2];
  const c = (1 - Math.abs(2 * l - 1)) * s, m = l - c / 2;
  const hp = h / 60, k = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0, g = 0, b = 0;
  if (hp < 1) { r = c; g = k; } else if (hp < 2) { r = k; g = c; }
  else if (hp < 3) { g = c; b = k; } else if (hp < 4) { g = k; b = c; }
  else if (hp < 5) { r = k; b = c; } else { r = c; b = k; }
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
function renkUzak(a, b) {
  const x = hexRgb(a), y = hexRgb(b);
  if (!x || !y) return 999;
  return Math.sqrt((x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 + (x[2] - y[2]) ** 2);
}



export function paletleriAyir(takimlar, kurallar) {
  if (!Array.isArray(takimlar) || takimlar.length < 2) return 0;
  const esik = Math.max(12,
    Number((kurallar && kurallar.kimlik && kurallar.kimlik.enAzRenkFarki)) || 12) * 4;
  const sabit = [];
  takimlar.forEach(t => { if (t && t.kullanici && t.renk1) sabit.push(t.renk1); });
  let degisen = 0;
  takimlar.forEach(t => {
    if (!t || t.kullanici || !t.renk1) return;
    let renk = t.renk1;
    const yakinMi = r => sabit.some(x => renkUzak(x, r) < esik);
    if (!yakinMi(renk)) { sabit.push(renk); return; }
    const taban = hexRgb(renk);
    if (!taban) { sabit.push(renk); return; }
    const hsl = rgbHsl(taban);
    

    for (let i = 1; i <= 11; i++) {
      const deneme = rgbHex(hslRgb([hsl[0] + i * (360 / 11), hsl[1], hsl[2]]));
      if (!yakinMi(deneme)) { renk = deneme; break; }
    }
    if (renk !== t.renk1) { t.renk1 = renk; degisen++; }
    sabit.push(renk);
  });
  return degisen;
}

 
export function ligSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad: ad, gecti: !!sart, not: not || '' });
  const uz = (a, b) => {
    const h = x => [1, 3, 5].map(i => parseInt(String(x).slice(i, i + 2), 16));
    const p = h(a), q = h(b);
    return Math.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
  };
  const k = { kimlik: { enAzRenkFarki: 12 } };

  const t = [
    { id: 'ben', kullanici: true, renk1: '#8B1E2D' },
    { id: 'r0', renk1: '#8B1E2D' },    
    { id: 'r1', renk1: '#0E6B63' },    
    { id: 'r2', renk1: '#8C1F2E' },    
  ];
  const once = t.map(x => x.renk1);
  const degisen = paletleriAyir(t, k);

  ok('kullanicinin rengine DOKUNULMADI', t[0].renk1 === once[0], t[0].renk1);
  ok('birebir ayni olan degisti', t[1].renk1 !== once[1], once[1] + ' -> ' + t[1].renk1);
  ok('cok yakin olan degisti', t[3].renk1 !== once[3], once[3] + ' -> ' + t[3].renk1);
  ok('zaten uzak olana dokunulmadi', t[2].renk1 === once[2]);
  ok('degisen sayisi dogru', degisen === 2, degisen);
  const esik = 12 * 4;
  let enYakin = 999;
  for (let i = 0; i < t.length; i++) {
    for (let j = i + 1; j < t.length; j++) enYakin = Math.min(enYakin, uz(t[i].renk1, t[j].renk1));
  }
  ok('hicbir cift esigin altinda degil', enYakin >= esik,
     'en yakin cift ' + Math.round(enYakin) + ' / esik ' + esik);
  ok('uretilen renkler gecerli hex', t.every(x => /^#[0-9A-F]{6}$/i.test(x.renk1)),
     t.map(x => x.renk1).join(','));
  ok('bos listede cokmez', paletleriAyir([], k) === 0 && paletleriAyir(null, k) === 0);

  

  const sahteLig = { sonuclar: [{ olaylar: [
    { tur: 'gol', oyuncuId: 'p1', oyuncu: 'Ali', asistId: 'p2', asist: 'Veli', takim: 'ben' },
    { tur: 'gol', oyuncuId: 'p1', oyuncu: 'Ali', takim: 'ben' },
    { tur: 'sari', oyuncuId: 'p3', oyuncu: 'Can', takim: 'ben' },
  ] }] };
  const kr = kralliklar(sahteLig);
  ok('gol satirinda oyuncuId var', !!(kr.gol[0] && kr.gol[0].oyuncuId),
     String(kr.gol[0] && kr.gol[0].oyuncuId));
  ok('asist satirinda oyuncuId var', !!(kr.asist[0] && kr.asist[0].oyuncuId),
     String(kr.asist[0] && kr.asist[0].oyuncuId));
  ok('kart satirinda oyuncuId var',
     !!(kr.kart && kr.kart[0] && kr.kart[0].oyuncuId));
  ok('gol sayisi dogru', !!kr.gol[0] && kr.gol[0].n === 2,
     String(kr.gol[0] && kr.gol[0].n));
  const G = (id, as, n) => Array.from({ length: n }, () => ({ tur: 'gol', oyuncuId: id, oyuncu: id, asistId: as, asist: as, takim: 'T' }));
  const es = kralliklar({ sonuclar: [{ olaylar: [...G('erken', 'x', 3), ...G('gec', 'x', 3), ...G('x', 'gec', 1)] }] });
  ok('Ö-38: gol esitliginde asisti cok olan birinci (once atan degil)', es.gol[0].oyuncuId === 'gec', es.gol.map(x => x.oyuncuId).join());
  const cok = kralliklar({ sonuclar: [{ olaylar: Array.from({ length: 20 }, (_, i) => G('p' + i, 'a' + i, 1)).flat() }] });
  ok('Ö-39: ekran listesi 12, odul hesabi icin liste KESILMEMIS (20)', cok.gol.length === 12 && cok.tum.gol.length === 20 && cok.tum.asist.length === 20);
   
  const pk = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0, siralama: ['puan', 'averaj', 'attigiGol', 'ikiliAveraj'] } };
  const ta = ad => ({ id: ad, ad, kisa: ad });
  const sn = (ev, dep, e, d) => ({ ev, dep, evGol: e, depGol: d, olaylar: [] });
  const dongu = [sn('Ca', 'Ab', 1, 0), sn('Ab', 'Bc', 1, 0), sn('Bc', 'Ca', 1, 0)];
  const perm = [['Ab', 'Bc', 'Ca'], ['Ca', 'Bc', 'Ab'], ['Bc', 'Ca', 'Ab'], ['Ab', 'Ca', 'Bc'], ['Bc', 'Ab', 'Ca'], ['Ca', 'Ab', 'Bc']];
  const sonuc = new Set(perm.flatMap(o => [dongu, dongu.slice().reverse()].map(S => puanDurumu({ takimlar: o.map(ta), sonuclar: S }, pk).map(t => t.id).join())));
  ok('#104: üçlü döngüde (A>B>C>A) sıra girdi düzeninden bağımsız ve tek (mini lig eşit -> ad)', sonuc.size === 1 && [...sonuc][0] === 'Ab,Bc,Ca', [...sonuc].join(' | '));
  const iki = puanDurumu({ takimlar: ['Ab', 'Bc', 'Dd'].map(ta), sonuclar: [sn('Ab', 'Bc', 0, 2), sn('Bc', 'Dd', 0, 2), sn('Dd', 'Ab', 0, 2)] }, pk).map(t => t.id).join();
  ok('#104: üçlü döngü 2 farkla da geçişli (hepsi 3 puan, 0 averaj, 2 gol -> mini lig 0 -> ad)', iki === 'Ab,Bc,Dd', iki);
   
  const ikili = puanDurumu({ takimlar: ['Xx', 'Aa', 'Zz', 'Ww'].map(ta), sonuclar: [sn('Zz', 'Aa', 1, 0), sn('Ww', 'Zz', 1, 0), sn('Aa', 'Xx', 1, 0)] }, pk).map(t => t.id).join();
  ok('#104: iki takım eşit -> aralarındaki maç (Zz 1-0 Aa) belirler, ad sırası değil', ikili === 'Ww,Zz,Aa,Xx', ikili);
  return s;
}
