// EKONOMİ — lig parası, fiyat, maaş, vergi
//
// Ham piyasa değeri oyun parası olarak KULLANILMAZ. Sebebi ölçüldü:
// ham eğride reyting 60 olan oyuncu 0,08 M eder, yani kadronun yarısı
// bedava dolar ve bütçe bir tercih olmaktan çıkar.
//
// Bunun yerine sıkıştırılmış cetvel: fiyat(rey) = 2^((rey-60)/6)
// Yani her 6 reytingde fiyat ikiye katlanır.
//   60 → 1,0   70 → 3,2   78 → 8,0   84 → 16,0   90 → 32,0   94 → 50,8
// Matematiksel olarak bu, piyasa değerinin yaklaşık karekökü demektir.
// Sonuç: dengeli 15 kişilik kadro ile yıldızlı kadro bütçeye yakın çıkar,
// "bir yıldız mı, dengeli kadro mu" GERÇEK bir soru olur.

export const VARSAYILAN_EKONOMI = {
  acik: true,
  birim: '₺M',              // ekranda gösterilen para birimi
  // Bütçe ölçülerek seçildi, araştırmanın önerdiği 180 değil:
  // 180'de en iyi strateji 145,7 harcayıp durmak oluyordu, yani bütçe
  // bağlayıcı değildi ve herkes aynı kadroyu kuruyordu. 100'de bütçe
  // gerçekten kısıtlıyor: tek tip kadro ~78, bir yere yatırım yaparsan
  // başka yerden kısmak zorundasın.
  /* 100 -> 120, 21 Kas 2026. Kadro 15ten 18e cikti (%20); butce
     ayni kalinca 18 kisilik kadro 105,5 tutup 100u asiyor ve LIG HIC
     KURULAMIYORDU (olculdu, ekranda: Butce asildi 105,5 / 100,0).
     Orantili yukseltildi: 100 x 18/15 = 120. Boylece oyuncu basina
     dusen para AYNI kaliyor, yani kitlik dengesi korunuyor.
     Projenin kendi olcumu: 100 butceyi baglıyordu, 180 baglamiyordu;
     120 o araliktadir, baglamaya devam eder. Gol/mac ve puan
     dagilimi bu degisiklikten sonra YENIDEN OLCULECEK. */
  butce: 120,
  fiyatTabanRey: 60,        // bu reytingde fiyat 1 birim
  fiyatKatPuan: 6,          // kaç reytingde fiyat ikiye katlanır
  // ÖLÇÜLDÜ (8 takım, 14 hafta, 112 takım-hafta): ortalama gelir 1,411 ·
  // gider 1,002 · net +0,408 → her hafta para basılıyordu (enflasyon).
  // Denk oran %1,41 çıktı; 1,45 seçildi ki ortalama takım hafif ekside
  // kalsın ve kazanmak maddi olarak da anlamlı olsun.
  maasOrani: 0.0145,
  maasYasliCarpan: 1.25,    // 33+ için
  maasGencCarpan: 0.75,     // 21 ve altı için
  // Sezon başı kasası: her maçı kaybeden takım bile sezonu bitirebilsin.
  // 14 haftalık sezonda en kötü senaryo yaklaşık −14 birim; 15 bunu karşılar.
  baslangicKasa: 15,
  // K-G2-3: sezon sonunda kurulus kasasinin ustundeki paranin tesis ve altyapiya giden payi (0 = kapali)
  kulupGideriOrani: 0.25,
  galibiyetGeliri: 3,
  beraberlikGeliri: 1,
  maglubiyetGeliri: 0,
  siralamaGeliri: 12,       // sezon sonu: 1. bu kadar, sonuncu 0
  transferVergisi: 0.10,    // nakit transferinin kesintisi
  transferTavaniOrani: 10,  // nakit, haftalık maaş toplamının bu katını geçemez
  serbestAlisCarpan: 1.15,
  serbestSatisCarpan: 0.70, // gidiş-dönüş makası %45 → kelepir avı kapanır
  bosYuvaRezervi: 1,        // dolmayan her kadro yeri için ayrılacak para
  // YAYIN GELİRİ — 'oto' ise lig kurulurken ligin KENDİ kadro değerine
  // göre hesaplanır. Sebep ölçüldü: maaş kadro değerine oranlı, ama
  // gelir düz 3 birimdi. Draftta bütçe kapalı olduğu için kadro değeri
  // 442'ye çıktı, maaş 6,4/hafta oldu ve SEKİZ TAKIMIN HEPSİ 5 haftada
  // eksiye düştü. Oto gelir, kural ne olursa olsun dengeyi kurar.
  yayinGeliri: 'oto',
  /* K-DL18 B (kullanici, 28 Kas 2026: "gercek dagilim"): haftalik yayin HAVUZU (ortalama yayin x takim sayisi) Super Lig modeliyle dagilir:
     %37 esit, %46 guncel siraya gore (dogrusal), %11 gecmis lig sampiyonluklarina gore (yoksa esit), %6 ilk ucte bire (Super Lig ilk alti / 18).
     Kaynak: ARASTIRMA-DUNYA8-EKONOMI/TURKIYE-28KAS.md (Ekonomim, Birgun). Toplam para DEGISMEZ, yalniz paylasim. */
  yayinEsitPay: 0.37, yayinBasariPay: 0.46, yayinGecmisPay: 0.11, yayinZirvePay: 0.06,
  haftalikNetHedef: 0,        // ortalama takım haftada ne kadar kâr etsin
  beraberlikVarsayimi: 0.25,  // gelir beklentisi hesabı için
  eksiKasaSiniri: -20,        // UYGULANMIYOR (24 Kas 2026): hicbir yer okumuyor; borc kademeleri gecerli (borc.js)
  /* 22 Ara 2026 FORMA SATIŞI + TARAFTAR (kullanıcı: forma ve arma "oyunda işe yaramıyor"; seçimi: forma satışı geliri + taraftar sayısı).
     PARA NÖTR: haftalık yayın havuzunun formaPay kadarı forma satışına ayrılır, taraftar ilgisine ve kadrodaki yıldıza göre paylaşılır;
     yayın payları (1 - formaPay) ile çarpılır, Σ(yayın + forma) eskisiyle aynı. formaPay 0 = eski davranış. Taraftar 5-100 arası ENDEKS. */
  formaPay: 0.15, formaUs: 1.3, formaYildizEsik: 78, formaYildizKat: 0.04,
  taraftarYeni: 25, taraftarUst: 95, taraftarAlt: 55, taraftarG: 1.6, taraftarB: 0.4, taraftarM: -1, taraftarSira: 0.4, taraftarDonus: 0.03,
};

/**
 * SAYISAL KURAL OKUMA — kullanicinin yazdigi 0 degerini KORUR.
 *
 * NE YANLISTI (olculdu 12 Kas 2026): bu dosya `Number(x) || varsayilan`
 * kalibini kullaniyordu. 0 yanlis (falsy) oldugu icin kullanici 0 yazinca
 * SESSIZCE varsayilana doniyordu. Somut: kurallar ekranindan
 * `maasOrani = 0` ("maas olmasin") yazan kullaniciya motor 0,01 uyguluyor
 * ve her hafta kasasindan para kesiliyordu. Ekran "0" diyor, oyun 0,01
 * uyguluyor — sessiz yanlis sayinin ta kendisi (K-22).
 * Ayni tuzak serbestAlisCarpan / serbestSatisCarpan / transferTavaniOrani
 * icin de vardi: 0 yazmak sirasiyla "bedava", "satis para getirmesin",
 * "nakit transferi kapali" demek, ama motor 1 / 1 / 10 uyguluyordu.
 * (kondisyon.js:192 ayni dersi daha once yazmis; burada tekrar ediyoruz.)
 *
 * @param {*} x ham kural degeri
 * @param {number} varsayilan sayiya cevrilemezse donecek deger
 * @returns {number}
 */
function sayi(x, varsayilan) {
  const v = Number(x);
  return Number.isFinite(v) ? v : varsayilan;
}

/** Oyuncunun oyun içi fiyatı (ham piyasa değeri değil). */
export function fiyat(oyuncu, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  const r = Number(oyuncu && oyuncu.reyting) || 60;
  const taban = Number(e.fiyatTabanRey) || 60;
  const kat = Number(e.fiyatKatPuan) || 6;
  return Math.round(Math.pow(2, (r - taban) / kat) * 100) / 100;
}

/** Haftalık maaş: alış fiyatına değil REYTİNGE bağlı. */
/** Piyasa maasi: oyuncunun degerinden gelen maas (kisisel zam HARIC). */
export function piyasaMaasi(oyuncu, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  let m = fiyat(oyuncu, e) * sayi(e.maasOrani, 0.01);
  const y = Number(oyuncu && oyuncu.yas) || 25;
  if (y >= 33) m *= sayi(e.maasYasliCarpan, 1);
  else if (y <= 21) m *= sayi(e.maasGencCarpan, 1);
  return Math.round(m * 1000) / 1000;
}

/* KISISEL SART — MAAS ZAMMI (24 Kas 2026, T-3; kullanici karari 'rol + maas').
   Ikna gorusmesinde verilen zam oyuncunun O KATILISINA aittir: kulup degistirince
   (transfer, waiver, serbest — hepsi katildigiHafta/katildigiSezon yazar) zam duser,
   yeni kulup piyasa maasi oder. Zammi yalniz kullanici verir; yapay takim vermez. */
export function maasZamCarpani(oyuncu) {
  /* 22 Ara SÖZLEŞME UZATMA (sozlesme.js): uzatılmış sözleşmenin maaş çarpanı imza zammının yerine geçer (tek kapı: maas()) */
  const sz = oyuncu && oyuncu.sozlesme, zc = imzaZammi(oyuncu);
  /* 22 Ara İMZA SÜRESİ (sozlesme.imzaSecenekleri): imzada seçilen sürenin çarpanı × bu katılışın imza zammı. 'imza' alanı yoksa her şey eskisi gibi */
  if (sz && sz.imza && Number(sz.carpan) > 0) return Math.min(3, Math.max(0.5, Number(sz.carpan) * zc));
  if (sz && sz.yenilendi && Number(sz.carpan) > 0 && Number(sz.carpan) !== 1) return Math.min(3, Math.max(0.5, Number(sz.carpan)));
  return zc;
}
/** İkna adımında verilen maaş zammı (yalnız bu katılışa ait; kulüp değişince düşer). Yoksa 1. */
function imzaZammi(oyuncu) {
  const z = oyuncu && oyuncu.maasZammi;
  if (!z || !(Number(z.carpan) > 1)) return 1;
  if (Number(z.hafta) !== Number(oyuncu.katildigiHafta)) return 1;
  if ((z.sezon || null) !== (oyuncu.katildigiSezon || null)) return 1;
  return Math.min(3, Number(z.carpan));
}

/** Oyuncunun GERCEK haftalik maasi (zam dahil). Butun para akislari bunu okur. */
export function maas(oyuncu, ek) {
  const p = piyasaMaasi(oyuncu, ek);
  const c = maasZamCarpani(oyuncu);
  return c === 1 ? p : Math.round(p * c * 1000) / 1000;
}

/** Kadronun piyasa maasi (zam haric) — nakit tavani bunu okur: zam vermek tavani SISIRMEZ. */
export function haftalikPiyasaMaasi(kadro, ek) {
  return Math.round((kadro || []).reduce((t, o) => t + piyasaMaasi(o, ek), 0) * 1000) / 1000;
}

export function kadroDegeri(kadro, ek) {
  return Math.round((kadro || []).reduce((t, o) => t + fiyat(o, ek), 0) * 100) / 100;
}

export function haftalikMaas(kadro, ek) {
  return Math.round((kadro || []).reduce((t, o) => t + maas(o, ek), 0) * 1000) / 1000;
}

/** Draftta/kadro kurarken harcanabilecek üst sınır.
 *  Dolmayan her kadro yeri için rezerv ayrılır; böylece bütün parayı
 *  iki yıldıza yatırıp kadroyu boş bırakmak kendiliğinden engellenir. */
export function harcanabilir(kadro, kurallar) {
  const e = kurallar.ekonomi || VARSAYILAN_EKONOMI;
  const kasa = Number(e.butce) || 0;
  const harcanan = kadroDegeri(kadro, e);
  const bosYuva = Math.max(0, (kurallar.kadro.toplam || 15) - (kadro || []).length);
  const rezerv = Math.max(0, bosYuva - 1) * (Number(e.bosYuvaRezervi) || 0);
  return Math.round((kasa - harcanan - rezerv) * 100) / 100;
}

/** Oyuncu bu bütçeyle alınabilir mi? Alınamazsa sebebi döner. */
export function paraYeterMi(oyuncu, kadro, kurallar) {
  const e = kurallar.ekonomi || VARSAYILAN_EKONOMI;
  if (!e.acik) return null;
  const f = fiyat(oyuncu, e);
  const kalan = harcanabilir(kadro, kurallar);
  if (f > kalan) {
    const bosYuva = Math.max(0, (kurallar.kadro.toplam || 15) - (kadro || []).length);
    const rezerv = Math.max(0, bosYuva - 1) * (Number(e.bosYuvaRezervi) || 0);
    /* TURKCE SAYI BICIMI (17 Kas 2026): `toFixed()` nokta birakir,
       Turkcede nokta BINLIK ayracidir — "fiyat 12.5" on iki bin bes
       yuz gibi okunur. Bicim `paraYaz()` tek kapisindan gecer. */
    return 'Para yetmiyor: fiyat ' + paraYaz(f, e)
      + ', harcanabilir ' + paraYaz(kalan, e)
      + (rezerv > 0 ? ' (boş kadro yerleri için ' + paraYaz(rezerv, e)
                      + ' ayrıldı)' : '') + '.';
  }
  return null;
}

/**
 * Ligin ortalama takımı haftada `haftalikNetHedef` kadar kâr etsin diye
 * gereken düz yayın gelirini hesaplar.
 * Beklenen maç geliri = (1-d)*(G+M)/2 + d*B   (d = beraberlik oranı)
 */
export function dengeliYayinGeliri(kadrolar, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  if (!e.acik) return 0;
  const liste = (kadrolar || []).filter(k => k && k.length);
  if (!liste.length) return 0;
  const ortMaas = liste.reduce((s, k) => s + haftalikMaas(k, e), 0) / liste.length;
  const d = Math.max(0, Math.min(1, Number(e.beraberlikVarsayimi) || 0));
  const G = Number(e.galibiyetGeliri) || 0;
  const M = Number(e.maglubiyetGeliri) || 0;
  const B = Number(e.beraberlikGeliri) || 0;
  const macBeklentisi = (1 - d) * (G + M) / 2 + d * B;
  const hedef = Number(e.haftalikNetHedef) || 0;
  /* KUSUR 26 — KIRPMA KALDIRILDI (13 Kas 2026, olculdu).
     NE YANLISTI: burada `Math.max(0, ...)` vardi. Bu islevin ISI,
     ortalama takimin haftalik netini `haftalikNetHedef`e (varsayilan 0)
     oturtmak. Ligin ortalama maasi mac geliri beklentisinin (1,375)
     ALTINDAYSA dengeleme terimi NEGATIF olmak zorunda; kirpma bunu
     engelliyordu ve lig her hafta takim basina `macBeklentisi - ortMaas`
     kadar PARA BASIYORDU. Hicbir yerde uyari yoktu.
     OLCULDU, 3 yapay lig / 24 takim, hepsi 15 kasayla basladi:
       ort maas 0,54 -> ham yayin -0,835 -> kirpilip 0 oldu
       -> beklenen net +0,835/hafta -> 14 haftada +11,69
       -> gercekte olculen +11,81  (fark 0,12 = yuvarlama)
     Sezon sonunda 32 takimin HICBIRI ekside degildi.
     `kasayiIsle` negatif yayini zaten sorunsuz isliyor (lig.js:329):
     dogrudan gelire ekleniyor, asagida ikinci bir kirpma yok.
     ANLAMI: negatif yayin geliri "lig payi"dir -- kadrosu ucuz olan
     ligde kazanc lige geri doner. Ekranda boyle adlandirilmali. */
  return Math.round((ortMaas - macBeklentisi + hedef) * 100) / 100;
}

/** Ligin yürürlükteki yayın geliri: kural sayı verdiyse o, 'oto' ise ligde yazılı. */
/**
 * Yayin dengesinin durumunu RAPORLAR. Ekran bu sayilari gosterebilsin
 * diye ayri bir islev: `dengeliYayinGeliri` tek sayi donuyor, oysa
 * kullanicinin "batiyor muyum" sorusu icin ARA sayilar da gerekli.
 * Saf islev, hicbir seyi degistirmez.
 *
 * @returns {{ortMaas:number, macBeklentisi:number, yayin:number,
 *            beklenenNet:number, ligPayiMi:boolean}}
 */
export function yayinDengeRaporu(kadrolar, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const liste = (kadrolar || []).filter(k => k && k.length);
  if (!e.acik || !liste.length) {
    return { ortMaas: 0, macBeklentisi: 0, yayin: 0, beklenenNet: 0, ligPayiMi: false };
  }
  const ortMaas = liste.reduce((s, k) => s + haftalikMaas(k, e), 0) / liste.length;
  const d = Math.max(0, Math.min(1, Number(e.beraberlikVarsayimi) || 0));
  const G = Number(e.galibiyetGeliri) || 0;
  const M = Number(e.maglubiyetGeliri) || 0;
  const B = Number(e.beraberlikGeliri) || 0;
  const macBeklentisi = (1 - d) * (G + M) / 2 + d * B;
  const yayin = dengeliYayinGeliri(kadrolar, kurallar);
  const yuvarla = x => Math.round(x * 1000) / 1000;
  return {
    ortMaas: yuvarla(ortMaas),
    macBeklentisi: yuvarla(macBeklentisi),
    yayin: yuvarla(yayin),
    beklenenNet: yuvarla(macBeklentisi + yayin - ortMaas),
    ligPayiMi: yayin < 0,
  };
}

export function yayinGeliriniAl(lig, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  if (!e.acik) return 0;
  const y = e.yayinGeliri;
  if (y !== 'oto' && y !== undefined && y !== null && y !== '') return Number(y) || 0;
  return Number((lig || {}).yayinGeliri) || 0;
}

/** K-DL18 B: haftalik yayin havuzunun takimlara dagilimi. haftalik = takim basina ORTALAMA yayin; havuz = haftalik x n, toplam korunur.
 *  siraOf(id) guncel sira (1 = lider), unvanOf(id) gecmis lig sampiyonlugu sayisi. Paylar toplanip bire bolunur; hepsi 0 ise esit. */
export function yayinPaylari(haftalik, ids, siraOf, unvanOf, ek) {
  const e = ek || VARSAYILAN_EKONOMI, n = (ids || []).length, r = {};
  if (!n) return r;
  const havuz = (Number(haftalik) || 0) * n;
  const s = k => Math.max(0, Number(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k]) || 0);
  let pe = s('yayinEsitPay'), pb = s('yayinBasariPay'), pg = s('yayinGecmisPay'), pz = s('yayinZirvePay');
  const top = pe + pb + pg + pz;
  if (!(top > 0)) { pe = 1; pb = 0; pg = 0; pz = 0; } else { pe /= top; pb /= top; pg /= top; pz /= top; }
  const unvan = ids.map(id => Math.max(0, Number(unvanOf ? unvanOf(id) : 0) || 0)), uT = unvan.reduce((x, y) => x + y, 0);
  const kac = Math.max(1, Math.round(n / 3)), rT = n * (n + 1) / 2;
  ids.forEach((id, i) => {
    const sira = Math.min(n, Math.max(1, Math.round(Number(siraOf ? siraOf(id) : n)) || n));
    const w = pe / n + pb * (n - sira + 1) / rT + pg * (uT > 0 ? unvan[i] / uT : 1 / n) + pz * (sira <= kac ? 1 / kac : 0);
    r[id] = Math.round(havuz * w * 1000) / 1000;
  });
  return r;
}

/** Maç geliri: galibiyet/beraberlik + sezon sonu sıralama payı. */
export function macGeliri(sonuc, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  if (sonuc === 'G') return Number(e.galibiyetGeliri) || 0;
  if (sonuc === 'B') return Number(e.beraberlikGeliri) || 0;
  return Number(e.maglubiyetGeliri) || 0;
}

export function siralamaGeliri(sira, takimSayisi, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  const tavan = Number(e.siralamaGeliri) || 0;
  if (!takimSayisi || takimSayisi < 2) return tavan;
  const pay = (takimSayisi - sira) / (takimSayisi - 1);
  return Math.round(tavan * pay * 100) / 100;
}

/** Serbest havuz alış/satış fiyatı. Aradaki makas kelepir avını kapatır. */
export function serbestAlisFiyati(oyuncu, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  return Math.round(fiyat(oyuncu, e) * sayi(e.serbestAlisCarpan, 1) * 100) / 100;
}

export function serbestSatisFiyati(oyuncu, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  return Math.round(fiyat(oyuncu, e) * sayi(e.serbestSatisCarpan, 1) * 100) / 100;
}

/** Kullanıcılar arası nakit transferinin denetimi ve vergisi. */
export function nakitDenetle(nakit, verenKadro, kurallar) {
  const e = kurallar.ekonomi || VARSAYILAN_EKONOMI;
  if (!e.acik || !nakit) return { tamam: true, vergi: 0, net: 0 };
  // 0 = nakit transferi tamamen KAPALI. Eskiden `|| 10` yuzunden 0 yazmak
  // tavani on KATINA cikariyordu — kullanicinin istediginin tam tersi.
  // T-3: tavan PIYASA maasindan — kisisel zam vererek nakit tavanini buyutme yolu kapali.
  const tavan = haftalikPiyasaMaasi(verenKadro, e) * sayi(e.transferTavaniOrani, 10);
  if (Math.abs(nakit) > tavan) {
    return { tamam: false,
      /* Ayni sebep: nokta yerine `paraYaz()`. */
      /* T2 (24 Kas): yonden bagimsiz metin; tavan PARAYI ODEYEN takimin maasi. */
      sebep: 'Nakit sınırı aşıldı: bu takasta en çok ' + paraYaz(tavan, e)
        + ' nakit el değiştirebilir (parayı ödeyen takımın zamsız piyasa maaşı toplamının ' + e.transferTavaniOrani + ' katı).' };
  }
  const vergi = Math.round(Math.abs(nakit) * (Number(e.transferVergisi) || 0) * 100) / 100;
  return { tamam: true, vergi, net: Math.abs(nakit) - vergi };
}

/** Para yazısı: 32 → "32,0 ₺M" */
/** RET SEBEBI icin tam yazim (en cok 3 ondalik): yuvarlanmis iki sayi esit gorunup reddedilmesin (25 Kas 2026: harcanabilir 3,3, gereken 3,3). */
export function paraTam(x, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  return String(Math.round((Number(x) || 0) * 1000) / 1000).replace('.', ',') + ' ' + (e.birim || 'M');
}

export function paraYaz(x, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  const v = Number(x) || 0;
  /* ESIK BUYUKLUGE BAKAR, ISARETE DEGIL. 12 Kas 2026'da olculdu:
     "Odenecek 58,4 ₺M" tek haneli cikarken ayni ekrandaki
     "Islemden sonra -48,34 ₺M" iki haneli cikiyordu — cunku -48,34
     sayi olarak 10'dan KUCUK. Ayni ekranda iki ayri bicim, ayni
     buyuklukteki iki sayi icin. */
  return v.toFixed(Math.abs(v) >= 10 ? 1 : 2).replace('.', ',')
    + ' ' + (e.birim || 'M');
}

/** HAFTALIK MAAŞ (22 Ara 2026, ölçüldü: sözleşme uzatma seçenekleri 0,024 / 0,025 / 0,026 ₺M hepsi '0,02 ₺M' görünüyordu; pazardaki maaş
    düğmeleri de aynı kapıdan). 1 ₺M altı bin lira olarak yazılır: 0,024 → '24 bin ₺'. Birim ₺M değilse paraYaz. */
export function maasYaz(x, ek) {
  const e = ek || VARSAYILAN_EKONOMI, v = Number(x) || 0;
  if ((e.birim || 'M') !== '₺M' || Math.abs(v) >= 1) return paraYaz(v, e);
  const b = Math.round(v * 1000);
  return (b === 0 && v !== 0 ? '1' : String(b)) + ' bin ₺';
}

/** ONCE -> SONRA cifti (8 Ara 2026): iki sayi ayni gorunuyorsa ama farkliysa, fark gorunene kadar hane acar (2, en cok 3). */
export function paraAraligi(once, sonra, ek) {
  const a = paraYaz(once, ek), b = paraYaz(sonra, ek), x = Number(once) || 0, y = Number(sonra) || 0;
  if (a !== b || x === y) return a + ' → ' + b;
  const birim = ' ' + ((ek || VARSAYILAN_EKONOMI).birim || 'M');
  const h = x.toFixed(2) !== y.toFixed(2) ? 2 : 3;
  return x.toFixed(h).replace('.', ',') + birim + ' → ' + y.toFixed(h).replace('.', ',') + birim;
}

/* ONCE -> SONRA PARA CIFTI (8 Ara 2026, 8097'de gercek takas onayinda olculdu): 0,01 odenirken onay 'Kasan 15,0 → 15,0' yaziyordu;
   iki sayi ayri ayri dogru yuvarlaniyor ama cift DEGISIKLIK YOK diyordu. Sinama once kirmizi kosuldu (paraAraligi yokken). */
export async function paraAraligiSinamasi() {
  const s = [], ok = (ad, x, not) => s.push({ ad, gecti: !!x, not: String(not == null ? '' : not) });
  const f = typeof paraAraligi === 'function' ? paraAraligi : null;
  const ek = { birim: '₺M' };
  ok('kucuk degisiklik gorunur: 15,00 → 14,99 (ayni gorunmez)', f && f(15, 14.99, ek) === '15,00 ₺M → 14,99 ₺M', f ? f(15, 14.99, ek) : 'yok');
  ok('degisiklik zaten gorunuyorsa bicim ayni kalir', f && f(15, 12.5, ek) === paraYaz(15, ek) + ' → ' + paraYaz(12.5, ek), f ? f(15, 12.5, ek) : 'yok');
  ok('hic degismiyorsa ayni yazar', f && f(15, 15, ek) === paraYaz(15, ek) + ' → ' + paraYaz(15, ek));
  ok('0,005 farkta da gorunur (3 hane)', f && (() => { const r = f(15, 14.995, ek).split(' → '); return r[0] !== r[1]; })(), f ? f(15, 14.995, ek) : 'yok');
  try {
    const m = await fetch('js/uygulama.js?t=' + Date.now()).then(y => y.text());
    const eski = (m.match(/paraYaz\(ke\.veren\.once, e\)\s*\+\s*' → '\s*\+\s*paraYaz\(ke\.veren\.sonra, e\)/g) || []).length;
    ok('takas ozeti ve onayi kasa ciftini paraAraligi ile yazar (eski cift 0)', eski === 0 && (m.match(/paraAraligi\(ke\.veren\.once, ke\.veren\.sonra, e\)/g) || []).length === 2, 'eski ' + eski);
  } catch (e) { ok('kaynak taramasi', false, String(e)); }
  return s;
}

/* 22 Ara 2026 · TARAFTAR + FORMA SATIŞI (ayrıntı: TASARIM-FORMA-ISLEV-22ARA.md). Kayıtta taraftarı olmayan takıma ilk değer verir:
   kullanıcının yeni kulübü taraftarYeni (FUT gibi zayıf başlangıç), rakipler kadro değeri sırasına göre taraftarUst..taraftarAlt. */
export function taraftarHazirla(takimlar, ek) {
  const e = ek || VARSAYILAN_EKONOMI, d = k => sayi(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k], VARSAYILAN_EKONOMI[k]);
  const L = (takimlar || []).filter(t => t && !t.kullanici), sir = L.map(t => [t, kadroDegeri(t.kadro || [], e)]).sort((x, y) => y[1] - x[1]);
  sir.forEach(([t], i) => { if (!Number.isFinite(Number(t.taraftarTaban))) t.taraftarTaban = Math.round((d('taraftarUst') - (d('taraftarUst') - d('taraftarAlt')) * (sir.length > 1 ? i / (sir.length - 1) : 0)) * 100) / 100; });
  for (const t of takimlar || []) if (t && !Number.isFinite(Number(t.taraftar))) t.taraftar = t.kullanici ? d('taraftarYeni') : Number(t.taraftarTaban);
}

/** Bir haftalık taraftar değişimi: sonuç + sıra; rakip kendi tabanına döner. 5-100 arası. */
export function taraftarAdim(t, sonuc, sira, n, ek) {
  const e = ek || VARSAYILAN_EKONOMI, d = k => sayi(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k], VARSAYILAN_EKONOMI[k]);
  let v = Number(t && t.taraftar); if (!Number.isFinite(v)) v = 50;
  v += sonuc === 'G' ? d('taraftarG') : sonuc === 'B' ? d('taraftarB') : sonuc === 'M' ? d('taraftarM') : 0;
  const k = Math.max(1, Math.round(n / 3)), s = Number(sira);
  if (sonuc && n > 2 && Number.isFinite(s)) { if (s <= k) v += d('taraftarSira'); else if (s > n - k) v -= d('taraftarSira'); }
  if (t && !t.kullanici && Number.isFinite(Number(t.taraftarTaban))) v += (Number(t.taraftarTaban) - v) * d('taraftarDonus');
  return Math.round(Math.min(100, Math.max(5, v)) * 100) / 100;
}

/** Forma satışı havuzunun paylaşımı: ağırlık = taraftar^formaUs × (1 + formaYildizKat × max(0, en iyi reyting - formaYildizEsik)). Toplam = havuz. */
export function formaPaylari(havuz, takimlar, ek) {
  const e = ek || VARSAYILAN_EKONOMI, d = k => sayi(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k], VARSAYILAN_EKONOMI[k]), r = {};
  const L = (takimlar || []).filter(t => t && t.id !== undefined); if (!L.length || !(havuz > 0)) return r;
  const w = L.map(t => { const yil = Math.max(0, ...(t.kadro || []).map(o => Number(o && o.reyting) || 0)); return Math.pow(Math.max(5, Number(t.taraftar) || 5), d('formaUs')) * (1 + d('formaYildizKat') * Math.max(0, yil - d('formaYildizEsik'))); });
  const W = w.reduce((x, y) => x + y, 0);
  L.forEach((t, i) => { r[t.id] = Math.round(havuz * (W > 0 ? w[i] / W : 1 / L.length) * 1000) / 1000; });
  return r;
}
/** formaPay oranı, 0-0,5 arası. */
export function formaPayOrani(ek) { const e = ek || VARSAYILAN_EKONOMI; return Math.min(0.5, Math.max(0, sayi(e.formaPay === undefined ? VARSAYILAN_EKONOMI.formaPay : e.formaPay, 0))); }
