// ANTRENMAN — haftalik hazirlik donemi.
//
// NEDEN VAR: kullanicinin kendi sozleri (12 Kas 2026):
//   "haftada 1 gun belirlenecek, o gun maclar yapilacak"
//   "o gune kadar transferler yapilacak, ANTRENMANLAR, oyuncular,
//    takimlari duzenleyecek"
// Sorulunca antrenmanin UC etkisini birden secti:
//   kondisyon/form · reyting gelisimi · mevki uyumu
//
// BU MODUL YENI. Projede daha once antrenman YOKTU; `gelisim.js` var ama
// o SEZON SONUNDA yasa ve oynama payina gore calisiyor. Bu modul HAFTA
// ICINDE calisir ve gelisim.js'in yerini ALMAZ.
//
// ═══ BU DOSYADAKI SAYILAR HENUZ OLCULMEDI ═══ (etki OLCULDU 24 Kas 2026, ayarlar degismedi)
// OLCUM (js/antrenman-olcum.js, eslesmis kopya, 35 sezon, hedef takimin 490 maci, haftada 3 seans, antrenman
// kapaliyken fark 0). YENIDEN OLCULDU 24 Kas aksam (gol orani 1,19 + S-1: antrenman sakatlik riski ve TD sakatlik kati o gune kadar
// motora HIC ulasmiyordu, sakatlikRiskiCarpani 1 / 1,25 / 3 bit bit ayni sonuc veriyordu). IKI KEZ OLCULDU: 35 sezon (SH ~0,5 puan)
// YETERSIZDI ('kondisyon +0,5 puan' gurultuymus) -> 105 SEZON: GELISIM (en gencler) egitilen oyuncu sezonda +0,49 reyting · puan/mac
// 1,422 -> 1,381 (sezonda -0,6: bugunu yarina satar) · takim sakatligi 5,68 -> 5,81. KONDISYON (en yorgunlar) puan/mac 1,422 -> 1,414
// (sezonda -0,1, fark YOK) · sakatlik 5,68 -> 5,53 (kondisyon yukselir, risk duser; egitim riski carpani bunu asmaz).
// Asagidaki varsayilanlar BASLANGIC DEGERIDIR, olculerek secilmedi.
// Projenin kurali: "olculmeyen sayi tahmindir ve oyle isaretlenir."
// `KURAL_BILGI` icinde bunlar "Olculmedi — tahmin" rozetiyle gorunur.
// Dengeleme olcumleri yapildikca bu not guncellenecek.

import { oynayanlar } from './mac-oynayan.js?v=1797972897';
import { uretec, tohumla } from './simulasyon.js?v=1797972897';
import { antrenmanKazanciniIsle, ozellikKazanci, OZEL_TAVAN, giydir } from './gelisim.js?v=1797972897';
import { tdGelisimKati } from './teknikdirektor.js?v=1797972897';
import { potansiyel as potansiyelHesapla, gelisimProfili, gelisimKurallari, egriDegeri } from './gelisim.js?v=1797972897';

/** Antrenman turleri — kullanicinin sectigi uc etki. */
export const OZ_KAT = 2;
export const TURLER = {
  kondisyon: {
    ad: 'Kondisyon', kisa: 'KND',
    aciklama: 'Bu haftaki maça biraz yorgun çıkar; maçtan sonra fazlasıyla toparlar.',
  },
  gelisim: {
    ad: 'Gelişim', kisa: 'GLS',
    aciklama: 'Oyuncu potansiyeline doğru ilerler. Genç oyuncuda daha hızlı.',
  },
  mevki: {
    ad: 'Mevki çalışması', kisa: 'MVK',
    aciklama: 'Oyuncuyu yeni bir mevkide çalıştırırsın; o yuvadaki uyum cezası azalır.',
  },
};

/* ONLEME CALISMASI (26 Kas 2026, DERINLIK 13b; G-261 O4/O5/O7, FIFA 11+): TAKIM seansi, TURLER'de DEGIL (kural kapaliyken ekranda
   hic gorunmesin). Haftanin seans hakkindan `hak` kadarini alir; etkisi kondisyon.js sakatlik cekilisinde UYUMA bagli carpan. */
export const ONLEME = { ad: 'Önleme', kisa: 'ÖNL', aciklama: 'Takım seansı. Düzenli yapılırsa sakatlık riskini azaltır; haftalık hakkın ikisini alır.' };

export const VARSAYILAN_ANTRENMAN = {
  acik: true,

  // ONLEME (DERINLIK 13b) — VARSAYILAN KAPALI, Kurallar sayfasinda YOK (olcum ve ekran dugmesi gelmeden acilmaz).
  // tamKat 0,75: kaynak bandi %30-45 azalma, biz bandin altinda [KARAR]; tamUyum 5/6 (kaynak uyum esigi %75) [KARAR].
  onleme: { acik: false, hak: 2, tamKat: 0.75, pencere: 6, tamUyum: 5 },

  // Haftada kac oyuncuya antrenman verilebilir. 0 = sinirsiz.
  // OLCULMEDI: 3 secildi ki "kimi calistiracagim" gercek bir soru olsun.
  haftalikSeans: 3,

  // --- KONDISYON ---
  // Seans kondisyonu ANINDA dusurur, hafta islenince fazlasiyla geri verir.
  // OLCULMEDI.
  kondisyonMaliyeti: 6,      // seans aninda dusen kondisyon
  kondisyonKazanci: 10,      // hafta islenince eklenen
  kondisyonTavani: 100,

  // --- GELISIM ---
  // Hafta basina reyting kazanci. Potansiyele yaklastikca ERIR.
  // OLCULMEDI. Sezonda ~14 hafta oldugu icin kucuk tutuldu.
  gelisimAdim: 0.25,         // tam potansiyel farkinda haftalik kazanc
  gelisimYasEsigi: 28,       // bu yastan sonra kazanc azalir
  gelisimYasliCarpan: 0.35,

  /* --- DAKIKA BIR BUTCEDIR (13 Kas 2026) ---
     ARASTIRMA BULGUSU (EA FC 27): "yedekte buyume YOKTUR". Oynamayan
     oyuncu pasif buyumez, reytingi DUSER; buyume dakika ister.
     OLCULDU (degistirmeden once): `antrenman.js` icinde kadro ya da
     dakika HIC gecmiyordu — hic oynamayan oyuncu, her hafta oynayanla
     AYNI hizda buyuyordu. Kullanicinin amaci "bireyleri gelistirmek"
     oldugu halde oynatmak hicbir sey degistirmiyordu.
     Bu dort sayi TASARIM SECIMI, olculmus degil. */
  oynamaPenceresi: 6,        // son kac hafta bakilir
  oynamaDipKat: -0.5,        // hic oynamadiysa: GERILER
  oynamaOrtaKat: 1.0,        // yarisinda oynadiysa: normal hiz
  oynamaTepeKat: 1.25,       // hepsinde oynadiysa: hizlanir

  // --- MEVKI CALISMASI ---
  // Her seans hedef mevkide 0..1 arasi ILERLEME biriktirir. Ilerleme,
  // uyum katsayisini TAM UYUMA dogru tasir (asla ustune cikmaz).
  // OLCULMEDI: 0,12 ile tam ogrenme ~9 seans surer.
  mevkiAdim: 0.12,
  /* TAVAN — KULLANICININ KARARI (12 Kas 2026, olcum gosterildikten sonra):
     *"Ceza tamamen kalkmasin"*. Olctugumuz hal 9 seansta ×0,90 → ×1,00
     yapiyordu, yani oyuncunun DOGAL MEVKISI anlamsizlasiyordu.
     0,5 ile ogrenme cezayi EN FAZLA YARIYA indirir: ×0,90 → ×0,95,
     ×0,78 → ×0,89, ×0,55 → ×0,775. Dogal mevki her zaman bir anlam
     tasir. Bu sayi OLCULDU VE KULLANICI SECTI. */
  mevkiEnCok: 0.5,           // ilerleme tavani (1 = ceza tamamen kalkar)

  // --- RISK ---
  // Antrenman sakatlik riskini artirir. Kondisyon modulu KAPALIYSA
  // bu da islemez (olmayan sisteme risk eklenmez).
  // OLCULMEDI.
  sakatlikRiskiCarpani: 1.25,
};

/** Kurallari varsayilanla birlestirir. */
export function antrenmanAyari(kurallar) {
  const k = (kurallar && kurallar.antrenman) || {};
  const a = Object.assign({}, VARSAYILAN_ANTRENMAN);
  for (const anahtar in VARSAYILAN_ANTRENMAN) {
    if (k[anahtar] !== undefined && k[anahtar] !== null) a[anahtar] = k[anahtar];
  }
  return a;
}

export function antrenmanAcikMi(kurallar) {
  return !!antrenmanAyari(kurallar).acik;
}

/**
 * ANTRENMAN DEFTERI.
 *
 * DIKKAT — gelisim.js'teki olumcul hatanin AYNISINI yapmiyorum:
 * okuma yolunda `lig.antrenmanDefteri` anahtari YARATILMAZ. O modulde
 * salt-okuma yollari anahtari yaratinca baska bir modul "defter var"
 * diye davranip yas etkisini sessizce sifirlamisti.
 *
 * @param {object} lig
 * @param {boolean} [yazilacakMi] true ise defter lig nesnesine YAZILIR
 * @returns {{hafta:number, seanslar:object, mevki:object}}
 */
export function defteriHazirla(lig, yazilacakMi) {
  const bos = { hafta: -1, seanslar: {}, mevki: {}, birikim: {} };
  if (!lig) return bos;
  if (lig.antrenmanDefteri) {
    const d = lig.antrenmanDefteri;
    const eksik = !d.seanslar || !d.mevki || !d.birikim
      || typeof d.hafta !== 'number';
    if (!eksik) return d;
    /* KUSUR 21 — ChatGPT kod okuyarak buldu, ben olctum ve DOGRULADIM.
       NE YANLISTI: defter VARSA ama alanlari EKSIKSE (eski kayit),
       SALT OKUMA cagrisi bile eksik alanlari deftere YAZIYORDU.
       OLCULDU: eksik semali bir kayitta `defteriHazirla(lig)` +
       `kullanilanSeans` + `antrenmanDokumu` cagrilari kaydi
       **233 → 268 bayta** cikardi ve dort alan ekledi.
       Yani "okuma yolu yan etkisizdir" sozum KOSULSUZ degildi —
       gelisim.js'in olumcul hatasinin daha sinsi hali.
       DUZELTME: yazma izni YOKSA normalize edilmis bir KOPYA doner;
       defterin kendisine dokunulmaz. */
    const tam = {
      hafta: typeof d.hafta === 'number' ? d.hafta : -1,
      seanslar: d.seanslar || {},
      mevki: d.mevki || {},
      birikim: d.birikim || {},
    };
    if (!yazilacakMi) return tam;
    d.seanslar = tam.seanslar; d.mevki = tam.mevki;
    d.birikim = tam.birikim; d.hafta = tam.hafta;
    return d;
  }
  if (!yazilacakMi) return bos;
  lig.antrenmanDefteri = { hafta: lig.oynananHafta || 0, seanslar: {}, mevki: {}, birikim: {} };
  return lig.antrenmanDefteri;
}

/** Bu hafta bu takimin kullandigi seans sayisi. */
export function kullanilanSeans(lig, takimId) {
  const d = defteriHazirla(lig);
  const liste = d.seanslar[takimId];
  return Array.isArray(liste) ? liste.reduce((t, s) => t + (Number(s && s.hak) > 0 ? Number(s.hak) : 1), 0) : 0;   // onleme takim seansi 'hak' kadar sayilir
}

/** Bu hafta kac seans kaldi. Sinirsizsa Infinity. */
export function kalanSeans(lig, takimId, kurallar) {
  const a = antrenmanAyari(kurallar);
  if (!a.acik) return 0;
  const sinir = Number(a.haftalikSeans) || 0;
  if (sinir <= 0) return Infinity;
  return Math.max(0, sinir - kullanilanSeans(lig, takimId));
}

/**
 * Bir oyuncunun bir mevkideki ogrenme ilerlemesi (0..1).
 * `uyum.js` bunu okuyup katsayiyi tam uyuma dogru tasir.
 */
export function mevkiIlerlemesi(lig, oyuncuId, mevkiKodu) {
  const d = defteriHazirla(lig);
  const o = d.mevki[oyuncuId];
  if (!o) return 0;
  const v = Number(o[mevkiKodu]);
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
}

/** ONLEME seansi (takim): kural acik olmali, haftada bir, `hak` kadar bos hak gerekir. Oyuncuya bagli degil (oyuncuId null). */
function onlemeYaz(lig, takimId, a) {
  const o = a.onleme || {};
  if (o.acik !== true) return { tamam: false, sebep: 'Önleme çalışması kapalı.' };
  const takim = lig && lig.takimlar && lig.takimlar.find(t => t.id === takimId);
  if (!takim) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const d = defteriHazirla(lig, true);
  if (!Array.isArray(d.seanslar[takimId])) d.seanslar[takimId] = [];
  if (d.seanslar[takimId].some(s => s && s.tur === 'onleme')) return { tamam: false, sebep: 'Bu hafta önleme zaten yazıldı.' };
  const hak = Math.max(1, Math.round(Number(o.hak) || 2)), kalan = kalanSeans(lig, takimId, { antrenman: a });
  if (kalan < hak) return { tamam: false, sebep: 'Önleme için bu hafta ' + hak + ' boş hak gerekir.' };
  d.seanslar[takimId].push({ oyuncuId: null, tur: 'onleme', hak });
  return { tamam: true, kalan: kalan - hak };
}

/**
 * SEANS YAZ — kullanici bir oyuncuyu calistirir.
 * Etki HEMEN uygulanmaz; hafta islenince uygulanir (mac gunu mantigi).
 * Tek istisna: kondisyon maliyeti ANINDA duser, cunku "bugun yoruldu".
 *
 * @returns {{tamam:boolean, sebep?:string, kalan?:number}}
 */
export function seansYaz(lig, takimId, oyuncuId, tur, kurallar, hedefMevki) {
  const a = antrenmanAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Antrenman kapalı.' };
  if (tur === 'onleme') return onlemeYaz(lig, takimId, a);
  if (typeof tur !== 'string' || !Object.prototype.hasOwnProperty.call(TURLER, tur)) return { tamam: false, sebep: 'Böyle bir antrenman türü yok.' };   // Ö-7a ile ayni sinif
  if (tur === 'mevki' && !hedefMevki) {
    return { tamam: false, sebep: 'Hangi mevkide çalışacağını seç.' };
  }
  const takim = lig && lig.takimlar && lig.takimlar.find(t => t.id === takimId);
  if (!takim) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const oyuncu = (takim.kadro || []).find(o => o && o.id === oyuncuId);
  if (!oyuncu) return { tamam: false, sebep: 'Bu oyuncu kadronda değil.' };
  if (tur === 'mevki' && oyuncu.mevki === hedefMevki) return { tamam: false, sebep: 'Bu zaten kendi mevkisi; çalışma işe yaramaz.' };   // GELISIM-3

  const kalan = kalanSeans(lig, takimId, kurallar);
  if (kalan <= 0) {
    return { tamam: false, sebep: 'Bu haftanın antrenman hakkı doldu.' };
  }

  const d = defteriHazirla(lig, true);
  if (!Array.isArray(d.seanslar[takimId])) d.seanslar[takimId] = [];
  // Ayni oyuncuya ayni hafta ikinci seans YOK — hak baska oyuncuya gitsin.
  if (d.seanslar[takimId].some(s => s.oyuncuId === oyuncuId)) {
    return { tamam: false, sebep: 'Bu oyuncu bu hafta zaten çalıştı.' };
  }
  // Kondisyon maliyeti ANINDA — "bugun yoruldu".
  // GERCEKTEN DUSULEN miktar KAYDEDILIR (kusur 22) — iade icin sart.
  let dusen = 0;
  if (lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu
      && lig.kondisyonDefteri.oyuncu[oyuncuId]) {
    const kay = lig.kondisyonDefteri.oyuncu[oyuncuId];
    const simdi = Number(kay.kondisyon);
    if (Number.isFinite(simdi)) {
      const yeni = Math.max(0, simdi - (Number(a.kondisyonMaliyeti) || 0));
      dusen = Math.round((simdi - yeni) * 1000) / 1000;
      kay.kondisyon = yeni;
    }
  }
  d.seanslar[takimId].push({
    oyuncuId, tur, hedefMevki: hedefMevki || null, kondisyonDusen: dusen });

  return { tamam: true, kalan: kalanSeans(lig, takimId, kurallar) };
}

/** Seansi geri al (kullanici fikrini degistirirse). */
export function seansSil(lig, takimId, oyuncuId, kurallar) {
  const d = defteriHazirla(lig);
  const liste = d.seanslar[takimId];
  if (!Array.isArray(liste)) return { tamam: false, sebep: 'Kayıt yok.' };
  const i = liste.findIndex(s => s.oyuncuId === oyuncuId);
  if (i < 0) return { tamam: false, sebep: 'Bu oyuncunun seansı yok.' };
  /* KUSUR 22 — ChatGPT kod okuyarak buldu, ben olctum ve DOGRULADIM.
     NE YANLISTI: `seansSil` seansi listeden cikariyor ama `seansYaz`in
     ANINDA dustugu kondisyonu IADE ETMIYORDU.
     OLCULDU: ayni oyuncuda 10 kez yaz-sil dongusu kondisyonu
     **100 → 40**'a dusurdu (−60), seans hakki 3'te KALDI.
     Yani kullanici fikrini 10 kez degistirirse oyuncusunun formunu
     yok ediyor, karsiliginda hicbir sey almiyor ve uyari da gormuyor.
     DUZELTME: seansin GERCEKTEN dusurdugu miktar kayitli (`kondisyonDusen`);
     silerken TAM O KADARI geri verilir — sabit +6 degil, cunku taban
     0'a dayanmissa dusen miktar daha az olmus olabilir. */
  const seans = liste[i];
  const iade = Number(seans && seans.kondisyonDusen) || 0;
  if (iade > 0 && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu
      && lig.kondisyonDefteri.oyuncu[oyuncuId]) {
    const a2 = antrenmanAyari(kurallar);
    const kay = lig.kondisyonDefteri.oyuncu[oyuncuId];
    const simdi = Number(kay.kondisyon);
    if (Number.isFinite(simdi)) {
      kay.kondisyon = Math.min(Number(a2.kondisyonTavani) || 100, simdi + iade);
    }
  }
  liste.splice(i, 1);
  return { tamam: true, iade };
}

/**
 * HAFTAYI ISLE — mac oynandiktan sonra antrenman etkileri uygulanir.
 *
 * TOHUMLU: `Math.random()` KULLANILMAZ. Tohum sezon+hafta+oyuncu'dan
 * uretilir, yani ayni hafta iki cihazda AYNI sonucu verir. Bu projenin
 * temel kurali ve cok kisili oyun icin SART.
 *
 * @returns {{islenen:number, satirlar:Array}}
 */
/**
 * DAKIKA BUTCESI — oyuncunun son haftalardaki oynama orani, gelisim
 * carpanina cevrilir.
 *
 * KRITIK GUVENLIK: pencere icindeki maclarda HIC kadro kaydi yoksa
 * 1 (notr) doner ve sebebi bildirilir. Kullanicinin 14 haftalik eski
 * kaydinda kadro yok (kadro kaydi sonradan eklendi) — oradaki
 * oyunculari "oynamamis" sayip CEZALANDIRMAK sessiz bir yanlis olurdu.
 *
 * @returns {{kat:number, oynanan:number, bakilan:number, veriVar:boolean}}
 */
export function oynamaKati(lig, oyuncuId, kurallar) {
  const a = antrenmanAyari(kurallar);
  const pencere = Math.max(1, Number(a.oynamaPenceresi) || 6);
  const sonuclar = (lig && lig.sonuclar) || [];
  const haftalar = [...new Set(sonuclar.map(m => m && m.hafta).filter(Number.isFinite))]
    .sort((x, y) => y - x).slice(0, pencere);
  if (!haftalar.length) return { kat: 1, oynanan: 0, bakilan: 0, veriVar: false };

  let bakilan = 0;
  let oynanan = 0;
  for (const h of haftalar) {
    const macBu = sonuclar.filter(m => m && m.hafta === h);
    /* O haftada kadro kaydi olan mac var mi? Yoksa o hafta SAYILMAZ. */
    const kadroluMaclar = macBu.filter(m =>
      (Array.isArray(m.evOnbirId) && m.evOnbirId.length) ||
      (Array.isArray(m.depOnbirId) && m.depOnbirId.length));
    if (!kadroluMaclar.length) continue;
    /* HARITA-3: o hafta sakat/cezali oldugu icin cikamadiysa hafta sayilmaz. */
    if (kadroluMaclar.some(m => [].concat(m.evEksikId || [], m.depEksikId || []).some(x => String(x) === String(oyuncuId)))) continue;
    bakilan++;
    const cikti = kadroluMaclar.some(m =>
      [].concat(oynayanlar(m, 'ev') || [], oynayanlar(m, 'dep') || [])
        .some(x => String(x) === String(oyuncuId)));
    if (cikti) oynanan++;
  }
  if (!bakilan) return { kat: 1, oynanan: 0, bakilan: 0, veriVar: false };

  const oran = oynanan / bakilan;
  const dip = Number(a.oynamaDipKat);
  const orta = Number(a.oynamaOrtaKat);
  const tepe = Number(a.oynamaTepeKat);
  /* Parcali dogrusal: 0 -> dip, 0,5 -> orta, 1 -> tepe.
     Duz dogrusal yapilsaydi yarisinda oynayan oyuncu da neredeyse
     hic buyumezdi; oysa "yarisinda oynadi" normal bir durumdur. */
  const kat = oran <= 0.5
    ? dip + (orta - dip) * (oran / 0.5)
    : orta + (tepe - orta) * ((oran - 0.5) / 0.5);
  return { kat: Math.round(kat * 1000) / 1000, oynanan, bakilan, veriVar: true };
}

/** Haftalik gelisim kazancinin TEK formulu: motor (haftayiIsle) ve ekran (kazancAraligi) ayni sayiyi buradan alir.
    @returns {{pot,rey,taban0,kalanPay,oy}|null} pot <= rey: potansiyeline ulasmis (reyting artmaz, ozellik calismasi surer) */
export function gelisimTemeli(lig, takim, oyuncu, kurallar) {
  const a = antrenmanAyari(kurallar);
  let pot = Number(oyuncu.potansiyel);
  if (!Number.isFinite(pot)) {
    try { pot = Number(potansiyelHesapla(oyuncu, kurallar)); }
    catch (e) { pot = NaN; }
  }
  /* KESIRLI KAYNAKTAN OKU — 17 Kas 2026, sinama yakaladi.
     Kazanc artik GELISIM DEFTERINE yaziliyor ve defter kesirli
     `reytingHam` tutuyor; `oyuncu.reyting` onun YUVARLANMIS
     hali. Buradan yuvarlanmis degeri okumak, her hafta
     kesirleri silip birikimi sifirlardi: 0,2'lik haftalik
     kazanc 70,0 -> 70,2 -> (yuvarlanir) 70 -> 70,2 ... dongusune
     girer ve oyuncu HIC gelismezdi. Projenin KUSUR 20'de
     cozdugu seyin aynisi, baska kapidan geri gelmis hali.
     Yazdigimiz kaynaktan OKUYORUZ: reytingHam varsa o. */
  const rey = Number.isFinite(Number(oyuncu.reytingHam))
    ? Number(oyuncu.reytingHam) : Number(oyuncu.reyting);
  if (!Number.isFinite(pot) || !Number.isFinite(rey)) return null;
  const yas = Number(oyuncu.yas) || 25;
  /* GELISIM PROFILI (13 Kas 2026) — ayni yas + ayni potansiyel
     != ayni oyuncu. Profil iki seyi degistirir: buyume hizi
     ve yaslanma esigi. Tohumlu, yani ayni oyuncu hep ayni
     profili tasir. Profil yoksa (eski kayit) varsayilan
     kurallar aynen isler. */
  let profil = null;
  try { profil = gelisimProfili(oyuncu); } catch (e) { profil = null; }
  const profilHiz = profil ? Number(profil.hizKat) || 1 : 1;
  /* O-2 (24 Kas aksam): kural ekrandaki 'gelisimin yavasladigi yas' (varsayilan 28) profil esigini KAYDIRIR; 28 iken
     davranis ayni. Eskiden profili olan oyuncuda (hepsinde var) kural hic okunmuyordu (olu kural). */
  const kayma = Number.isFinite(Number(a.gelisimYasEsigi)) ? Number(a.gelisimYasEsigi) - 28 : 0;
  const esikYas = profil && Number.isFinite(Number(profil.yasEsigi))
    ? Number(profil.yasEsigi) + kayma
    : (Number(a.gelisimYasEsigi) || 28);
  const yasKat = yas > esikYas
    ? (Number(a.gelisimYasliCarpan) || 0.35) : 1;
  // Potansiyele yaklastikca erir: kalan farkin orani kadar.
  const kalanPay = Math.max(0, Math.min(1, (pot - rey) / 10));
  /* TEKNIK DIREKTOR CARPANI (13 Kas 2026) — kullanicinin istegi:
     "kullanici teknik direktor tutmali". TD burada etki eder,
     yeni bir carpan yolu ACILMAZ: motorda zaten var olan
     `gelisimAdim` noktasina biniyor. TD yoksa 1 doner, yani
     tek bir sayi bile degismez. */
  const tdKat = tdGelisimKati(takim);
  /* DAKIKA BUTCESI — oynamayan buyumez, GERILER.
     Kadro kaydi yoksa 1 doner, yani eski kayit cezalandirilmaz. */
  const oy = oynamaKati(lig, oyuncu.id, kurallar);
  return { pot, rey, kalanPay, oy, taban0: (Number(a.gelisimAdim) || 0) * tdKat * yasKat * profilHiz };
}
/** Secilen ozelligin haftalik ek kazanci; OZEL_TAVAN'a yaklastikca erir. Oynamayan oyuncuda 0. */
export const ozellikHesap = (lig, oyuncu, B, alan, dal) => { const k = ((((lig || {}).gelisimDefteri || {}).oyuncular || {})[oyuncu.id] || {}).ozel || {}; return B.taban0 * OZ_KAT * dal * Math.max(0, B.oy.kat) * Math.max(0, 1 - (Number(k[alan]) || 0) / OZEL_TAVAN); };
const rast2 = (lig, tid, s) => uretec(tohumla([lig.sezon || '', 'ozellik', lig.oynananHafta || 0, tid, s.oyuncuId, s.ozellik, lig.macTuzu || ''].join('|')))();
const kazancHesap = (B, dal, kat) => (kat >= 0 ? B.taban0 * dal * B.kalanPay * kat : B.taban0 * dal * kat);
/** Bu hafta calisirsa reyting kazancinin araligi (tohumlu dalga 0,75-1,25). Seans MACTAN SONRA islendigi icin oynarsa ve oynamazsa ayri.
    @returns {{oynar:[number,number], oynamaz:[number,number], pot:number}|null} */
export function kazancAraligi(lig, takim, oyuncu, kurallar) {
  const h = (Number(lig.oynananHafta) || 0) + 1, dene = l => { const B = gelisimTemeli({ ...lig, sonuclar: [...(lig.sonuclar || []), { hafta: h, ev: takim.id, dep: '-', evOnbirId: l, depOnbirId: [] }] }, takim, oyuncu, kurallar); if (!B) return null; const r = B.pot > B.rey ? [kazancHesap(B, .75, B.oy.kat), kazancHesap(B, 1.25, B.oy.kat)].sort((x, y) => x - y) : [0, 0]; return Object.assign(r, { oz: Object.fromEntries(['hiz', 'hucum', 'orta', 'defans', 'kaleci'].map(a => [a, [ozellikHesap(lig, oyuncu, B, a, .75), ozellikHesap(lig, oyuncu, B, a, 1.25)]])) }); };
  const o = dene([oyuncu.id]); if (!o) return null; return { oynar: o, oynamaz: dene(['-']), pot: gelisimTemeli(lig, takim, oyuncu, kurallar).pot };
}

/**
 * OYNAMA ROZETI (25 Kas 2026, OLCULDU): rozet kulupsuz oyuncuda da "6 haftada 0 mac · geriliyor" yaziyordu (Mbappé dahil butun havuz).
 * Haftalik gerileme YALNIZ gelisim seansi verilmis oyuncuya isler (haftayiIsle), sezon sonu oynama payi da yalniz egrisi artan oyuncunun buyumesini kisar.
 * Rozet artik gercekten olani yazar; ligde olmayan oyuncuda hic cikmaz.
 * @returns {{yazi:string, agir:boolean, bakilan:number, oynanan:number}|null}
 */
export function oynamaRozeti(lig, oyuncu, kurallar) {
  if (!lig || !oyuncu) return null;
  const takim = (lig.takimlar || []).find(t => t && (t.kadro || []).some(x => x && x.id === oyuncu.id));
  if (!takim) return null;
  const oy = oynamaKati(lig, oyuncu.id, kurallar);
  if (!oy.veriVar || oy.kat >= 1) return null;
  const o = takim.kadro.find(x => x && x.id === oyuncu.id), a = antrenmanAyari(kurallar);
  const seans = (((lig.antrenmanDefteri || {}).seanslar || {})[takim.id] || []).some(s => s && s.oyuncuId === o.id && s.tur === 'gelisim');
  const agir = oy.kat < 0 && !!a.acik && seans, g = gelisimKurallari(kurallar);
  let ek = '';
  if (agir) ek = ' · antrenmanda geriliyor';
  else if (g.acik !== false && egriDegeri(Number(o.yas) || 24, g, o.mevki === 'KL') > 0) ek = ' · gelişimi yavaş';
  return { yazi: oy.bakilan + ' haftada ' + oy.oynanan + ' maç' + ek, agir, bakilan: oy.bakilan, oynanan: oy.oynanan };
}

export function haftayiIsle(lig, kurallar) {
  const a = antrenmanAyari(kurallar);
  if (!a.acik || !lig) return { islenen: 0, satirlar: [] };
  const d = defteriHazirla(lig);
  const satirlar = [];
  let islenen = 0;

  for (const takimId in d.seanslar) {
    const liste = d.seanslar[takimId];
    if (!Array.isArray(liste) || !liste.length) continue;
    const takim = (lig.takimlar || []).find(t => t.id === takimId);
    if (!takim) continue;

    for (const seans of liste) {
      const oyuncu = (takim.kadro || []).find(o => o && o.id === seans.oyuncuId);
      if (!oyuncu) continue;
      const rast = uretec(tohumla(
        String(lig.sezon || '') + '|antrenman|' + (lig.oynananHafta || 0)
        + '|' + takimId + '|' + seans.oyuncuId + '|' + seans.tur + (lig.macTuzu ? '|' + lig.macTuzu : '')));   // Ö-7b

      if (seans.tur === 'kondisyon') {
        const kay = lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu
          && lig.kondisyonDefteri.oyuncu[seans.oyuncuId];
        if (kay) {
          const once = Number(kay.kondisyon) || 0;
          const tavan = Number(a.kondisyonTavani) || 100;
          kay.kondisyon = Math.min(tavan, once + (Number(a.kondisyonKazanci) || 0));
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'kondisyon',
            ad: oyuncu.ad, once, sonra: kay.kondisyon });
          islenen++;
        } else {
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'kondisyon',
            ad: oyuncu.ad, atlandi: 'Kondisyon defteri yok (modül kapalı).' });
        }

      } else if (seans.tur === 'gelisim') {
        /* KUSUR 31 — OLCULDU 13 Kas 2026: ANTRENMANIN GELISIM TURU HIC
           CALISMIYORDU.
           Burasi `oyuncu.potansiyel` okuyor. Ama havuzdaki 50.034
           oyuncunun HICBIRINDE o alan YOK (olculdu: 0/3000). Alani
           yazan tek yer `gelisim.js:833` ve o da yalniz "giydirilmis"
           oyuncularda, yani sezon islemesinden gecenlerde calisiyor.
           Sonuc: `Number(undefined)` = NaN, `Number.isFinite(NaN)` false,
           gelisim SESSIZCE atlaniyordu. Kullanici her hafta seans
           hakkini harciyor, hicbir sey olmuyor, uyari da yok.
           NASIL YAKALANDI: teknik direktor eklendikten sonra "pahali
           hoca kendini oduyor mu" diye olcum yapildi; dort kademede de
           reyting kazanci TAM 0 cikti. TD'nin kusuru degilmis —
           gelisim zaten hic islemiyormus.
           DUZELTME: alan yoksa potansiyel `gelisim.js`in KENDI islevi
           ile turetilir. Ikinci bir formul yazilmaz; tek dogru kaynak
           orasi. Islev tohumlu (oyuncu kimliginden), yani ayni oyuncu
           her zaman ayni potansiyeli alir. */
        const B = gelisimTemeli(lig, takim, oyuncu, kurallar);
        if (B && B.pot > B.rey) {
          const { pot, rey, kalanPay, oy } = B;
          const taban = B.taban0 * (0.75 + rast() * 0.5);   // tohumlu dalgalanma
          /* ARTIDA `kalanPay` ile erir (potansiyele yaklastikca yavaslar).
             EKSIDE `kalanPay` KULLANILMAZ — kullanilsaydi KACAK DONGU
             olurdu: reyting dustukce (pot - rey) buyur, kalanPay buyur,
             gerileme HIZLANIRDI. Gerileme sabit hizda kalir. */
          const kazanc = oy.kat >= 0
            ? taban * kalanPay * oy.kat
            : taban * oy.kat;
          /* KUSUR 20 — 13 Kas 2026, SESSIZ HICBIR SEY.
             NE YANLISTI: kazanc her hafta DOGRUDAN reytinge eklenip
             bir ondaliga yuvarlaniyordu. Haftalik kazanc 0,05'in
             altindaysa yuvarlama onu SILIYOR ve oyuncu HIC
             gelismiyordu — kac sezon calisirsa calissin.
             OLCULDU: 40 yasindaki Aganovic (67 → pot 69) 14 hafta
             araliksiz calisti, kazanci **TAM SIFIR**. Kullanici her
             hafta seans hakkini ona harciyor ve karsiliginda hicbir
             sey almiyor, uyari da gormuyor.
             DUZELTME: kazanc deftere KESIRLI olarak birikir; reytinge
             ancak yuvarlamayi gecince yansir. Hicbir calisma bosa
             gitmez. Birikim `defter.birikim` altinda tutulur. */
          if (!d.birikim) d.birikim = {};
          const oncekiBirikim = Number(d.birikim[seans.oyuncuId]) || 0;
          const toplam = oncekiBirikim + kazanc;
          /* GERILEME SINIRI — ILK HALI YANLISTI, OLCUMLE BULUNDU.
             Once taban olarak `pot - 12` konulmustu. 19 yasinda,
             reytingi 70, potansiyeli 85 olan oyuncuda bu 73 ediyor,
             yani taban BASLANGICIN USTUNDE kaliyordu: oyuncu 70'ten
             73'e serbestce cikti ve orada kilitlendi, gerileme hic
             gorunmedi. Taban potansiyele degil, oyuncunun KENDI
             durumuna bagli olmaliydi.
             DUZELTME: reytinge taban koymak yerine BIRIKEN GERILEME
             sinirlanir (asagida, `birikimDibi`). Boylece oyuncu nerede
             olursa olsun en cok o kadar erir ve sinir anlamli kalir.
             Mutlak 40 yine de sagduyu tabani olarak durur. */
          const yeni = Math.min(pot,
            Math.max(40, Math.round((rey + toplam) * 10) / 10));
          const uygulanan = Math.round((yeni - rey) * 100) / 100;
          /* Uygulanan kadari birikimden dusulur, kalani SAKLANIR.
             NEGATIF BIRIKIM DE SAKLANIR: eskiden `Math.max(0, ...)`
             vardi ve gerilemeyi siliyordu — "dakika butcesi" eklenince
             o kelepce gerilemeyi SESSIZCE etkisiz birakirdi.
             AMA sinirsiz birikemez: sinirsiz olsaydi uzun sure
             oynamayan oyuncu sahaya dondugunde, once o devasa eksiyi
             kapatmak zorunda kalir ve haftalarca HICBIR SEY olmazdi —
             yani "oynat ki gelissin" kurali kendi kendini bozardi.
             En cok `birikimDibi` kadar eksi tasinir. TASARIM SECIMI. */
          const birikimDibi = -2.5;
          d.birikim[seans.oyuncuId] = Math.max(birikimDibi,
            Math.round((toplam - uygulanan) * 10000) / 10000);
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'gelisim',
            ad: oyuncu.ad, once: rey, sonra: yeni, kazanc: uygulanan,
            birikim: d.birikim[seans.oyuncuId] });
          /* TEK KAPI (17 Kas 2026): kazanc GELISIM DEFTERINE yazilir.
             Eskiden yalniz `oyuncu.reyting` yaziliyordu; motor reytingi
             okumadigi icin saha degismiyor, `giydir()` de her acilista
             kazanci geri aliyordu. Ayrintili olcum gelisim.js icinde. */
          const defterSonuc = antrenmanKazanciniIsle(lig, oyuncu, yeni, kurallar);
          if (!defterSonuc.islendi) oyuncu.reyting = yeni;   // defter yoksa eski yol
          /* HAFTANIN ANTRENMANI (haftaplan.js): secilen ozellik reyting kazancinin OZ_KAT katini AYRICA alir. Secilmemisse hicbir sey. */
          satirlar[satirlar.length - 1].ham = Math.round(kazanc * 10000) / 10000;
          islenen++;
        } else {
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'gelisim',
            ad: oyuncu.ad, atlandi: 'Potansiyeline ulaşmış.' });
        }
        /* HAFTANIN ANTRENMANI (haftaplan.js): secilen ozellik ayri kazanir, potansiyel sinirlamaz; biriktikce yavaslar. Secilmemisse hicbir sey. */
        if (seans.ozellik && B) { const dal = rast2(lig, takimId, seans), ek = ozellikKazanci(lig, oyuncu, seans.ozellik, ozellikHesap(lig, oyuncu, B, seans.ozellik, 0.75 + dal * 0.5), kurallar); Object.assign(satirlar[satirlar.length - 1], { ozellik: seans.ozellik, ozEk: ek }); }

      } else if (seans.tur === 'mevki') {
        const hedef = seans.hedefMevki;
        if (!d.mevki[seans.oyuncuId]) d.mevki[seans.oyuncuId] = {};
        const once = Number(d.mevki[seans.oyuncuId][hedef]) || 0;
        const sonra = Math.min(Number(a.mevkiEnCok) || 1,
          Math.round((once + (Number(a.mevkiAdim) || 0)) * 1000) / 1000);
        d.mevki[seans.oyuncuId][hedef] = sonra;
        satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'mevki',
          ad: oyuncu.ad, hedefMevki: hedef, once, sonra });
        islenen++;
      }
    }
  }

  // Hafta kapandi: seanslar temizlenir, mevki ilerlemesi KALIR.
  /* S-1 (24 Kas aksam, OLCULDU): bu islev kondisyonHaftasiniIsle'den ONCE calisiyor (lig.js haftaOynat) ve seanslari siliyordu;
     sakatlik cekilisi antrenman riskini (sakatlikRiskiCarpani) hic goremiyordu. Islenen haftanin seanslari ayri tutulur:
     kondisyon.js sakatlikOlasiligi hem bekleyen (ekran) hem bu haftanin islenmis seanslarini (motor) okur — ayni oyuncu, ayni carpan. */
  /* ONLEME UYUMU (DERINLIK 13b): bu hafta onleme yapan takimin haftasi deftere yazilir (son 12; kondisyon.js uyumu buradan sayar). */
  for (const tid in d.seanslar) {
    if (!(d.seanslar[tid] || []).some(s => s && s.tur === 'onleme')) continue;
    if (!d.onleme || typeof d.onleme !== 'object') d.onleme = {};
    const l = Array.isArray(d.onleme[tid]) ? d.onleme[tid] : (d.onleme[tid] = []);
    l.push({ sezon: lig.sezon || null, hafta: (lig.oynananHafta || 0) });
    if (l.length > 12) l.splice(0, l.length - 12);
  }
  d.islenenSeanslar = { hafta: (lig.oynananHafta || 0), seanslar: d.seanslar };
  d.seanslar = {};
  d.hafta = (lig.oynananHafta || 0);
  d.sonRapor = { hafta: (lig.oynananHafta || 0), satirlar };   // Ö-8: yalniz son hafta (kayit buyumesin)
  return { islenen, satirlar };
}

/** Ö-8: gecen haftanin calisma sonuclari, ekran cumlesi olarak. Sayilar motorun yazdigi satirlardan; tahmin yok. */
export function antrenmanRaporu(lig, takimId) {
  const r = lig && lig.antrenmanDefteri && lig.antrenmanDefteri.sonRapor;
  if (!r || !Array.isArray(r.satirlar)) return [];
  const bir = x => (Math.round(Number(x) * 10) / 10).toFixed(1).replace('.', ','), yz = x => '%' + Math.round(Number(x) * 100);
  return r.satirlar.filter(s => s.takimId === takimId).map(s => {
    const ek = (metin, bosaGitti) => ({ ad: s.ad, tur: s.tur, hafta: r.hafta, metin, bosaGitti: !!bosaGitti });
    if (s.tur === 'gelisim') {
      if (s.atlandi) return ek('potansiyeline ulaşmış; gelişim çalışması işe yaramadı.', true);
      if (s.kazanc > 0 && bir(s.once) !== bir(s.sonra)) return ek('reyting ' + bir(s.once) + ' → ' + bir(s.sonra) + '.');
      if (s.kazanc < 0) return ek('az oynadığı için geriledi: reyting ' + bir(s.once) + ' → ' + bir(s.sonra) + '.', true);
      return s.kazanc > 0 || s.birikim > 0 ? ek('gelişiyor; kazanç birikti, henüz reytinge yansımadı.') : ek('az oynadığı için gelişmedi.', true);
    }
    if (s.tur === 'kondisyon') {
      if (s.atlandi) return ek('kondisyon çalışması işlenmedi: ' + s.atlandi, true);
      return s.sonra > s.once ? ek('kondisyon ' + Math.round(s.once) + ' → ' + Math.round(s.sonra) + '.') : ek('kondisyonu zaten tavanda; çalışma işe yaramadı.', true);
    }
    return s.sonra > s.once ? ek(s.hedefMevki + ' mevkisine alışma ' + yz(s.once) + ' → ' + yz(s.sonra) + '.') : ek(s.hedefMevki + ' mevkisinde tavana ulaşmış; çalışma işe yaramadı.', true);
  });
}

/** Ekran icin dokum: bu hafta kim calisti, mevki ilerlemeleri ne durumda. */
export function antrenmanDokumu(lig, takimId, kurallar) {
  const a = antrenmanAyari(kurallar);
  const d = defteriHazirla(lig);
  const seanslar = Array.isArray(d.seanslar[takimId]) ? d.seanslar[takimId] : [];
  const takim = (lig && lig.takimlar || []).find(t => t.id === takimId);
  const kadro = (takim && takim.kadro) || [];
  const ad = id => {
    const o = kadro.find(x => x && x.id === id);
    return o ? o.ad : id;
  };
  const ilerlemeler = [];
  for (const o of kadro) {
    const m = d.mevki[o.id];
    if (!m) continue;
    for (const kod in m) {
      if (m[kod] > 0) ilerlemeler.push({ oyuncuId: o.id, ad: o.ad, mevki: kod, oran: m[kod] });
    }
  }
  return {
    acik: !!a.acik,
    sinir: Number(a.haftalikSeans) || 0,
    kullanilan: kullanilanSeans(lig, takimId),
    kalan: kalanSeans(lig, takimId, kurallar),
    seanslar: seanslar.map(s => ({ ...s, ad: s.tur === 'onleme' ? 'Takım' : ad(s.oyuncuId), turAd: (TURLER[s.tur] || (s.tur === 'onleme' ? ONLEME : {})).ad })),
    ilerlemeler,
    rapor: antrenmanRaporu(lig, takimId),
  };
}

/**
 * KENDI SINAMASI — tarayici konsolundan:
 *   import('./js/antrenman.js?v=1797972897').then(m => console.table(m.antrenmanSinamasi().satirlar))
 */
export function antrenmanSinamasi() {
  const satirlar = [];
  const bak = (ad, beklenen, bulunan, not) => satirlar.push({
    ad, beklenen, bulunan, gecti: JSON.stringify(beklenen) === JSON.stringify(bulunan),
    not: not || '',
  });

  const ligKur = () => ({
    sezon: '2026-27', oynananHafta: 3,
    takimlar: [{ id: 'ben', ad: 'Sınama', kadro: [
      { id: 'p1', ad: 'Genç Oyuncu', reyting: 70, potansiyel: 80, yas: 20, mevki: 'OS' },
      { id: 'p2', ad: 'Yaşlı Oyuncu', reyting: 70, potansiyel: 80, yas: 34, mevki: 'OS' },
      { id: 'p3', ad: 'Tavan Oyuncu', reyting: 80, potansiyel: 80, yas: 24, mevki: 'STP' },
    ] }],
    kondisyonDefteri: { oyuncu: { p1: { kondisyon: 90 }, p2: { kondisyon: 90 }, p3: { kondisyon: 90 } } },
  });
  const k = {};

  // 1) SALT OKUMA DEFTERI YARATMAZ (gelisim.js'teki olumcul hatanin esi)
  const okLig = ligKur();
  defteriHazirla(okLig);
  kullanilanSeans(okLig, 'ben');
  antrenmanDokumu(okLig, 'ben', k);
  bak('defter · okuma yolu anahtarı YARATMAZ', 'yok',
    okLig.antrenmanDefteri === undefined ? 'yok' : 'var',
    'gelisim.js aynı hatayı yapıp başka modülü yanıltmıştı.');

  // 2) SEANS SINIRI
  const l2 = ligKur();
  bak('başlangıç kalan seans', 3, kalanSeans(l2, 'ben', k));
  seansYaz(l2, 'ben', 'p1', 'gelisim', k);
  seansYaz(l2, 'ben', 'p2', 'gelisim', k);
  seansYaz(l2, 'ben', 'p3', 'gelisim', k);
  bak('üç seans sonrası kalan', 0, kalanSeans(l2, 'ben', k));
  const dorduncu = seansYaz(l2, 'ben', 'p1', 'gelisim', k);
  bak('dördüncü seans REDDEDİLİR', false, dorduncu.tamam, dorduncu.sebep);

  // 3) AYNI OYUNCUYA IKINCI SEANS YOK
  const l3 = ligKur();
  seansYaz(l3, 'ben', 'p1', 'gelisim', k);
  const ikinci = seansYaz(l3, 'ben', 'p1', 'kondisyon', k);
  bak('aynı oyuncuya ikinci seans REDDEDİLİR', false, ikinci.tamam, ikinci.sebep);

  // 4) KONDISYON: seans ANINDA dusurur, hafta islenince net ARTIRIR
  const l4 = ligKur();
  seansYaz(l4, 'ben', 'p1', 'kondisyon', k);
  const sonrasiAnlik = l4.kondisyonDefteri.oyuncu.p1.kondisyon;
  bak('kondisyon · seans anında düşer', 84, sonrasiAnlik, '90 − 6');
  haftayiIsle(l4, k);
  bak('kondisyon · hafta işlenince artar', 94, l4.kondisyonDefteri.oyuncu.p1.kondisyon, '84 + 10');

  // 5) GELISIM: genc > yasli, tavandaki ATLANIR
  const l5 = ligKur();
  seansYaz(l5, 'ben', 'p1', 'gelisim', k);
  seansYaz(l5, 'ben', 'p2', 'gelisim', k);
  seansYaz(l5, 'ben', 'p3', 'gelisim', k);
  const r5 = haftayiIsle(l5, k);
  const genc = r5.satirlar.find(x => x.oyuncuId === 'p1');
  const yasli = r5.satirlar.find(x => x.oyuncuId === 'p2');
  const tavan = r5.satirlar.find(x => x.oyuncuId === 'p3');
  bak('gelişim · genç oyuncu kazandı', true, (genc.kazanc || 0) > 0, 'kazanç: ' + genc.kazanc);
  bak('gelişim · genç > yaşlı', true, genc.kazanc > yasli.kazanc,
    genc.kazanc + ' > ' + yasli.kazanc);
  bak('gelişim · potansiyel tavanında ATLANIR', true, !!tavan.atlandi, tavan.atlandi);

  // 6) TOHUMLU: ayni kurulum ayni sonucu verir
  const l6a = ligKur(); seansYaz(l6a, 'ben', 'p1', 'gelisim', k);
  const l6b = ligKur(); seansYaz(l6b, 'ben', 'p1', 'gelisim', k);
  const a6 = haftayiIsle(l6a, k).satirlar[0].sonra;
  const b6 = haftayiIsle(l6b, k).satirlar[0].sonra;
  bak('tohumlu · iki koşum AYNI sonuç', a6, b6, 'çok kişili oyun için şart');

  // 7) MEVKI ILERLEMESI birikir ve TAVANI asmaz
  const l7 = ligKur();
  for (let i = 0; i < 12; i++) {
    seansYaz(l7, 'ben', 'p1', 'mevki', k, 'STP');
    haftayiIsle(l7, k);
  }
  const ilerleme = mevkiIlerlemesi(l7, 'p1', 'STP');
  bak('mevki · 12 seans sonrası ilerleme TAVANDA', 0.5, ilerleme,
    'tavan 0,5 — kullanıcı kararı: ceza tamamen kalkmasın');
  bak('mevki · çalışılmayan mevki 0', 0, mevkiIlerlemesi(l7, 'p1', 'SNT'));

  // 8) HAFTA KAPANINCA seanslar temizlenir, mevki KALIR
  bak('hafta kapanınca seans sıfırlanır', 0, kullanilanSeans(l7, 'ben'));
  bak('mevki ilerlemesi KALICI', 0.5, mevkiIlerlemesi(l7, 'p1', 'STP'));

  // 9) KESIRLI BIRIKIM — kucuk kazanc SILINMEZ (kusur 20)
  const lYasli = {
    sezon: '2026-27', oynananHafta: 0,
    takimlar: [{ id: 'ben', ad: 'S', kadro: [
      { id: 'y1', ad: 'Yaşlı', reyting: 67, potansiyel: 69, yas: 40, mevki: 'OS' },
    ] }],
    kondisyonDefteri: { oyuncu: { y1: { kondisyon: 90 } } },
  };
  for (let h = 0; h < 14; h++) {
    seansYaz(lYasli, 'ben', 'y1', 'gelisim', k);
    haftayiIsle(lYasli, k);
    lYasli.oynananHafta++;
  }
  /* KESIRLI ALANDAN OKU — 17 Kas 2026. Kazanc artik GELISIM DEFTERINE
     yaziliyor; projenin kendi kurali `reyting = Math.round(reytingHam)`
     (bkz. gelisim.js kayittanGiydir). Yani kucuk kazanclar `reytingHam`
     icinde birikir, `reyting` ancak yuvarlamayi gecince kipirdar.
     Bu sinamanin sordugu sey "calisma BOSA GITMIYOR mu", o yuzden
     birikimin durdugu alana bakar. EKRANDA ne gorundugu AYRI bir soru
     ve SIRA.md'de kullaniciya acildi. */
  /* Ö-8 (24 Kas aksam, olculdu): sonuc satirlari uretilip HICBIR YERDE gosterilmiyordu; potansiyeli dolu oyuncuya (ilk sezonda 27 yas ve ustu hepsi)
     yazilan gelisim seansi sessizce bosa gidiyordu. Artik son haftanin raporu defterde ve dokumde. */
  { const lR = { sezon: 'r', oynananHafta: 3, sonuclar: [], takimlar: [{ id: 'ben', ad: 'B', kadro: [
      { id: 'd1', ad: 'Dolu', mevki: 'OS', yas: 30, reyting: 74, potansiyel: 74, hucum: 70, orta: 70, defans: 60, kaleci: 10, hiz: 60 },
      { id: 'd2', ad: 'Genc', mevki: 'OS', yas: 19, reyting: 70, potansiyel: 90, hucum: 70, orta: 70, defans: 60, kaleci: 10, hiz: 60 },
      { id: 'd3', ad: 'Yorgun', mevki: 'OS', yas: 25, reyting: 70, potansiyel: 72, hucum: 70, orta: 70, defans: 60, kaleci: 10, hiz: 60 } ] }],
      kondisyonDefteri: { oyuncu: { d1: { kondisyon: 90 }, d2: { kondisyon: 90 }, d3: { kondisyon: 60 } } } };
    seansYaz(lR, 'ben', 'd1', 'gelisim', k); seansYaz(lR, 'ben', 'd2', 'gelisim', k); seansYaz(lR, 'ben', 'd3', 'kondisyon', k);
    lR.oynananHafta = 4; haftayiIsle(lR, k);
    const dr = (antrenmanDokumu(lR, 'ben', k).rapor || []), bul = ad => dr.find(x => x.ad === ad) || {};
    bak('Ö-8 rapor · potansiyeli dolu oyuncuda calisma ise yaramadi der', true, bul('Dolu').bosaGitti === true && /potansiyeline ulaşmış/.test(bul('Dolu').metin || ''), JSON.stringify(bul('Dolu')));
    bak('Ö-8 rapor · gelisen oyuncu ve kondisyon satiri gercek sayilarla (54 -> 64)', true, bul('Genc').bosaGitti === false && /(reyting|birikti)/.test(bul('Genc').metin || '') && /kondisyon 54 → 64/.test(bul('Yorgun').metin || ''), JSON.stringify([bul('Genc'), bul('Yorgun')]));
    bak('Ö-8 rapor · yalniz o takimin ve yalniz SON haftanin satirlari, kesme isareti yok', true, dr.length === 3 && antrenmanDokumu(lR, 'yok', k).rapor.length === 0 && dr.every(x => x.metin.indexOf("'") < 0), String(dr.length));
    lR.oynananHafta = 5; haftayiIsle(lR, k);
    bak('Ö-8 rapor · ertesi hafta kimse calismadiysa rapor bosalir', 0, antrenmanDokumu(lR, 'ben', k).rapor.length, ''); }
  const yasliO = lYasli.takimlar[0].kadro[0];
  const yasliSonra = Number.isFinite(Number(yasliO.reytingHam))
    ? Number(yasliO.reytingHam) : Number(yasliO.reyting);
  bak('birikim · 40 yaşında 14 hafta çalışan oyuncu GELİŞİR', true, yasliSonra > 67,
    '67 → ' + yasliSonra + ' (düzeltmeden önce tam 0 kazanıyordu)');
  /* BAYAT BEKLENTI (17 Kas 2026, kosucu kurulunca gorundu).
     Eskiden `>= 0` bekleniyordu. Ama ayni dosyada sonradan konulan
     kurala gore NEGATIF BIRIKIM DE SAKLANIR: `Math.max(0, ...)`
     kelepcesi gerilemeyi sessizce etkisiz biraktigi icin kaldirilmis
     ve yerine `birikimDibi = -2.5` dibi konmustu. Yani sinama kendi
     dosyasindaki kararla celisiyordu; kod dogru, beklenti bayatti.
     Dogru beklenti: kesir SAKLANIR (sayi olarak durur) ve dibin
     altina inmez. */
  const kesirY = Number(lYasli.antrenmanDefteri.birikim.y1);
  bak('birikim · defterde kesir SAKLANIYOR (negatif de olabilir, dip -2,5)', true,
    Number.isFinite(kesirY) && kesirY >= -2.5 && kesirY <= 1,
    'kalan kesir: ' + kesirY);

  // 10) SEZON GECISI — seans gider, ogrenme KALIR
  const lSezon = ligKur();
  seansYaz(lSezon, 'ben', 'p1', 'mevki', k, 'STP');
  haftayiIsle(lSezon, k);                       // mevki ilerlemesi olusur
  seansYaz(lSezon, 'ben', 'p2', 'gelisim', k);  // OYNANMAMIS seans kalir
  const sz = sezonuSifirla(lSezon);
  bak('sezon · oynanmamış seans SİLİNİR', 1, sz.silinenSeans);
  bak('sezon · kullanılan seans sıfırlandı', 0, kullanilanSeans(lSezon, 'ben'));
  bak('sezon · mevki öğrenmesi KALIR', 0.12, mevkiIlerlemesi(lSezon, 'p1', 'STP'),
    'öğrenilen mevki bir beceridir, unutulmaz');

  // 11) KAPALIYKEN hicbir sey olmaz
  /* OYNAMA ROZETI: uc haftada hic cikmayan oyuncu */
  { const L = ligKur(); L.takimlar[0].kadro.push({ id: 'p4', ad: 'Yaşlı', reyting: 70, potansiyel: 70, yas: 34, mevki: 'OS' });
    L.sonuclar = [1, 2, 3].map(h => ({ hafta: h, ev: 'ben', dep: 'x', evOnbirId: ['p3'], depOnbirId: ['z'] }));
    const r = id => oynamaRozeti(L, { id }, { antrenman: { acik: true, haftalikSeans: 3 } });
    bak('rozet · kulüpsüz oyuncuda çıkmaz', 'null', String(r('havuzdan')));
    bak('rozet · hep oynayanda çıkmaz', 'null', String(r('p3')));
    bak('rozet · seansı olmayan genç: gelişimi yavaş, gerileme YAZILMAZ', '3 haftada 0 maç · gelişimi yavaş', (r('p1') || {}).yazi);
    bak('rozet · yaşı geçmiş ve seanssız: yalnız sayı', '3 haftada 0 maç', (r('p4') || {}).yazi);
    L.antrenmanDefteri = { hafta: 3, seanslar: { ben: [{ oyuncuId: 'p1', tur: 'gelisim' }, { oyuncuId: 'p4', tur: 'kondisyon' }] }, mevki: {}, birikim: {} };
    bak('rozet · gelişim seansı olan: antrenmanda geriliyor', '3 haftada 0 maç · antrenmanda geriliyor/true', (r('p1') || {}).yazi + '/' + (r('p1') || {}).agir);
    bak('rozet · kondisyon seansı gerileme sayılmaz', '3 haftada 0 maç', (r('p4') || {}).yazi); }
  const l9 = ligKur();
  const kapali = { antrenman: { acik: false } };
  const red = seansYaz(l9, 'ben', 'p1', 'gelisim', kapali);
  bak('kapalıyken seans REDDEDİLİR', false, red.tamam, red.sebep);
  bak('kapalıyken defter YARATILMAZ', 'yok',
    l9.antrenmanDefteri === undefined ? 'yok' : 'var');


  /* ═══ DIS REFERANSLI SINAMALAR ═══════════════════════════════════
     SINAMA-LISTESI md.15: "Sinama, tasariminn DOGRU oldugunu sormaz,
     tasarima UYULDUGUNU sorar. Bu beklenti nereden geliyor? Cevap
     'koddan' ise o sinama hatayi KORUYOR olabilir."
     md.8: "Dis referans sart."

     Yukaridaki sinamalarin cogu SABITI tekrar ediyor (84 = 90−6 gibi) —
     sabit degisirse duserler ama bir SART'i korumuyorlar.
     Asagidakilerin kaynagi KOD DEGIL, KULLANICININ KARARLARI.
     Biri bir sabiti yanlis degistirirse bunlar yakalar.                */

  // ŞART 1 — kullanicinin sozu: "Ceza tamamen kalkmasin" (12 Kas 2026)
  // Sinirsiz calisma bile cezayi SIFIRLAMAMALI.
  const lSart1 = {
    sezon: '2026-27', oynananHafta: 0,
    takimlar: [{ id: 'ben', kadro: [
      { id: 's1', ad: 'Test', reyting: 70, potansiyel: 71, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { s1: { kondisyon: 100 } } },
  };
  for (let h = 0; h < 60; h++) {           // 60 hafta: her sinirin cok ustu
    seansYaz(lSart1, 'ben', 's1', 'mevki', k, 'STP');
    haftayiIsle(lSart1, k);
    lSart1.oynananHafta++;
  }
  const sonIlerleme = mevkiIlerlemesi(lSart1, 's1', 'STP');
  bak('ŞART · sınırsız çalışmada bile ilerleme TAVANI AŞMAZ', true, sonIlerleme <= 1,
    '60 hafta sonra: ' + sonIlerleme);
  bak('ŞART · ceza tamamen kalkmasın — tavan birin ALTINDA', true, sonIlerleme < 1,
    'kullanıcının kararı: doğal mevki hep bir anlam taşısın. Tavan: ' + sonIlerleme);

  // ŞART 2 — kullanicinin sozu: gelisim hizi "dogru, boyle kalsin"
  // Kendisine +1,4/sezon gosterildi ve onayladi. Bir sezon calisan genc
  // oyuncu MAKUL kazanmali: ne sifir, ne de abartili.
  const lSart2 = {
    sezon: '2026-27', oynananHafta: 0,
    takimlar: [{ id: 'ben', kadro: [
      { id: 'g1', ad: 'Genç', reyting: 62, potansiyel: 67, yas: 20, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { g1: { kondisyon: 100 } } },
  };
  for (let h = 0; h < 14; h++) {
    seansYaz(lSart2, 'ben', 'g1', 'gelisim', k);
    haftayiIsle(lSart2, k);
    lSart2.oynananHafta++;
  }
  const sezonKazanci = Math.round((lSart2.takimlar[0].kadro[0].reyting - 62) * 100) / 100;
  bak('ŞART · bir sezon çalışan genç oyuncu GELİŞİR', true, sezonKazanci > 0,
    'sezon kazancı: +' + sezonKazanci);
  bak('ŞART · gelişim ABARTILI değil (sezonda < 5 reyting)', true, sezonKazanci < 5,
    'kullanıcı +1,4 görüp onayladı; 5 üstü dengeyi bozar. Ölçülen: +' + sezonKazanci);

  // ŞART 3 — kusur 20'nin sarti: HICBIR CALISMA BOSA GITMEZ.
  // Potansiyeli acik HER oyuncu, yeterince calisirsa gelismeli —
  // yas ne olursa olsun.
  const yaslar = [20, 28, 34, 40];
  const bosaGidenler = [];
  for (const yas of yaslar) {
    const l = {
      sezon: '2026-27', oynananHafta: 0,
      takimlar: [{ id: 'ben', kadro: [
        { id: 'y', ad: 'Y' + yas, reyting: 67, potansiyel: 69, yas, mevki: 'OS' }] }],
      kondisyonDefteri: { oyuncu: { y: { kondisyon: 100 } } },
    };
    for (let h = 0; h < 14; h++) {
      seansYaz(l, 'ben', 'y', 'gelisim', k); haftayiIsle(l, k); l.oynananHafta++;
    }
    const oY = l.takimlar[0].kadro[0];
    const ulasilan = Number.isFinite(Number(oY.reytingHam))
      ? Number(oY.reytingHam) : Number(oY.reyting);
    if (ulasilan <= 67) bosaGidenler.push(yas);
  }
  bak('ŞART · hiçbir yaşta çalışma BOŞA GİTMEZ', 0, bosaGidenler.length,
    'kusur 20: 40 yaşında 14 hafta çalışıp 0 kazanıyordu. Boşa giden yaşlar: '
    + (bosaGidenler.join(', ') || 'yok'));

  // ŞART 4 — tohumluluk cok kisili oyunun SARTI (kullanici: "iki adamin
  // takimi"). Ayni girdi iki cihazda ayni sonucu vermeli.
  const kos = () => {
    const l = {
      sezon: '2026-27', oynananHafta: 5,
      takimlar: [{ id: 'ben', kadro: [
        { id: 't1', ad: 'T', reyting: 70, potansiyel: 80, yas: 22, mevki: 'OS' }] }],
      kondisyonDefteri: { oyuncu: { t1: { kondisyon: 88 } } },
    };
    seansYaz(l, 'ben', 't1', 'gelisim', k);
    haftayiIsle(l, k);
    return l.takimlar[0].kadro[0].reyting;
  };
  bak('ŞART · tohumlu — çok kişili oyun için', kos(), kos(),
    'aynı girdi, iki ayrı koşum');


  /* ═══ CHATGPT'NIN KOD OKUYARAK BULDUGU IKI KUSUR ═══════════════════
     13 Kas 2026. ChatGPT `antrenman.js`i okuyup iki risk bildirdi;
     ikisini de olctum, IKISI DE GERCEKTI. Bu sinamalar geri donmelerini
     engelliyor. (Bana kendi kodumu baskasinin okumasinin degerini
     gosterdi: ikisini de ben yazmistim ve ikisini de kacirmistim.) */

  // KUSUR 21 — defter VAR ama EKSIKSE, okuma yolu YAZMAMALI
  const eskiKayit = {
    sezon: '2026-27', oynananHafta: 2,
    takimlar: [{ id: 'ben', kadro: [
      { id: 'e1', ad: 'E', reyting: 70, potansiyel: 80, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { e1: { kondisyon: 90 } } },
    antrenmanDefteri: { seanslar: {} },      // mevki/birikim/hafta YOK
  };
  const eskiOnce = JSON.stringify(eskiKayit);
  defteriHazirla(eskiKayit);
  kullanilanSeans(eskiKayit, 'ben');
  antrenmanDokumu(eskiKayit, 'ben', k);
  bak('kusur21 · EKSİK defterde bile okuma yolu YAZMAZ',
    eskiOnce.length, JSON.stringify(eskiKayit).length,
    'eski kayıtta salt okuma çağrıları defteri büyütüyordu');

  // KUSUR 22 — seansSil kondisyonu IADE ETMELI
  const lIade = {
    sezon: '2026-27', oynananHafta: 2,
    takimlar: [{ id: 'ben', kadro: [
      { id: 'i1', ad: 'I', reyting: 70, potansiyel: 80, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { i1: { kondisyon: 100 } } },
  };
  for (let i = 0; i < 10; i++) {
    seansYaz(lIade, 'ben', 'i1', 'gelisim', k);
    seansSil(lIade, 'ben', 'i1', k);
  }
  bak('kusur22 · 10 kez yaz-sil kondisyonu TÜKETMEZ', 100,
    lIade.kondisyonDefteri.oyuncu.i1.kondisyon,
    'düzeltmeden önce 100 → 40 düşüyordu');

  // KUSUR 22b — iade GERCEKTEN DUSULEN kadar, sabit degil
  const lTaban = {
    sezon: '2026-27', oynananHafta: 2,
    takimlar: [{ id: 'ben', kadro: [
      { id: 't1', ad: 'T', reyting: 70, potansiyel: 80, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { t1: { kondisyon: 3 } } },   // tabana yakin
  };
  seansYaz(lTaban, 'ben', 't1', 'gelisim', k);
  seansSil(lTaban, 'ben', 't1', k);
  bak('kusur22b · tabandaki oyuncuda iade TAM, fazla DEĞİL', 3,
    lTaban.kondisyonDefteri.oyuncu.t1.kondisyon,
    '3 → 0 düştü, 3 iade edilmeli; sabit +6 olsaydı 6 olurdu');

  /* ═══ ANTRENMAN SAHAYA CIKIYOR MU ═══════════════════════════════
     17 Kas 2026. Bu kusur TAM OLARAK sinamasiz oldugu icin aylarca
     yasadi: antrenman `oyuncu.reyting`i buyutuyordu, motorun gol
     hesabi ise `hucum`/`orta`/`defans`a bakiyor. Olculdu, +4 antrenman:
       ESKI yol -> 200 macta atilan gol farki TAM 0,00
       YENI yol -> atilan 1,33 -> 1,57 · yenilen 1,19 -> 1,10
     Ustelik `giydir()` her acilista kazanci defterden geri aliyordu
     (Achraf Hakimi: 90 -> 94 -> sayfa yenilenince TEKRAR 90).
     Asagidaki uc sinama ikisini de bekler. */
  const lSaha = {
    sezon: '2026-27', oynananHafta: 1,
    takimlar: [{ id: 'ben', ad: 'Saha', kadro: [
      { id: 'sh1', ad: 'Saha Oyuncusu', mevki: 'OS', yas: 22,
        reyting: 70, hucum: 60, orta: 65, defans: 55, kaleci: 9, hiz: 70,
        potansiyel: 85, deger: 5 },
    ] }],
  };
  const oSaha = lSaha.takimlar[0].kadro[0];
  const kSaha = { gelisim: { acik: true } };
  const rSaha = antrenmanKazanciniIsle(lSaha, oSaha, 74, kSaha);
  bak('antrenman sahaya cikiyor · hucum da buyur', [true, 64],
      [rSaha.islendi, oSaha.hucum],
      'reyting 70->74 ise hucum 60->64 olmali; motor hucumu okuyor, reytingi DEGIL');
  bak('antrenman sahaya cikiyor · defans da buyur', 59, oSaha.defans,
      '55 + 4 = 59');
  bak('antrenman sahaya cikiyor · saha oyuncusunun kaleciligi SABIT', 9,
      oSaha.kaleci, 'kaleci yalniz KL mevkisinde hareket eder');

  /* G2-1: kazanc sezon satirinda da birikir (iki seans toplanir), sifir kazanc kayit birakmaz */
  const kSaha2 = lSaha.gelisimDefteri.oyuncular.sh1, ilkAnt = kSaha2.antrenmanSezon; antrenmanKazanciniIsle(lSaha, oSaha, 75.25, kSaha); const ikiAnt = kSaha2.antrenmanSezon; antrenmanKazanciniIsle(lSaha, oSaha, 74, kSaha);
  bak('G2-1 antrenman kazanci defterde birikir', [4, 5.25, 4], [ilkAnt, ikiAnt, kSaha2.antrenmanSezon], 'geri alinan da dusulur; taban + satirlar + antrenman = reytingHam');
  /* Kazanc sayfa yenilemesinde YASIYOR mu: `giydir()` defterden
     giydirir; kazanc defterde olmazsa geri alinirdi. */
  const yenile = giydir(lSaha.takimlar[0].kadro, lSaha, kSaha);
  bak('antrenman kazanci sayfa yenilemesinde YASIYOR', [74, 64, 59],
      [oSaha.reyting, oSaha.hucum, oSaha.defans],
      'giydir() sonrasi ayni kalmali; eskiden 70/60/55e donuyordu · '
      + 'giydirilen ' + yenile.giydirilen);

  return {
    satirlar,
    gecen: satirlar.filter(x => x.gecti).length,
    toplam: satirlar.length,
  };
}

/**
 * SEZON GECISI — `kondisyon.js/sezonuSifirla` ile ayni mantik.
 *
 * NE KALIR, NE GIDER:
 *   · `seanslar` SILINIR — oynanmamis seans yeni sezona tasinmamali.
 *     YOKSA: kullanici sezon bittikten sonra 3 seans yazip yeni sezona
 *     baslarsa, yeni sezonun 1. haftasina haftalik hakki ZATEN TUKENMIS
 *     olarak girer. (Olculdu: `btnYeniSezon` defteri hic temizlemiyordu.)
 *   · `mevki` KALIR — ogrenilen mevki bir BECERIDIR, sezon bitince
 *     unutulmaz.
 *   · `birikim` KALIR — yarim kalmis gelisim kesri bir sonraki sezona
 *     tasinir, yoksa her sezon sonunda bosa giderdi (kusur 20'nin esi).
 *
 * @returns {{silinenSeans:number, kalanMevki:number, kalanBirikim:number}}
 */
export function sezonuSifirla(lig) {
  if (!lig || !lig.antrenmanDefteri) {
    return { silinenSeans: 0, kalanMevki: 0, kalanBirikim: 0 };
  }
  const d = lig.antrenmanDefteri;
  let silinen = 0;
  for (const t in (d.seanslar || {})) {
    silinen += (d.seanslar[t] || []).length;
  }
  d.seanslar = {};
  d.hafta = 0;
  d.sonRapor = null;   // GELISIM-4: yeni sezonda eski haftanin raporu gorunmez
  return {
    silinenSeans: silinen,
    kalanMevki: Object.keys(d.mevki || {}).length,
    kalanBirikim: Object.keys(d.birikim || {}).length,
  };
}
