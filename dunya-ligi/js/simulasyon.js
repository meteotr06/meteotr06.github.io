// MAC SIMULASYONU
// Butun katsayilar kurallar.simulasyon'dan gelir; hicbiri burada sabit degildir.
// Rastgelelik TOHUMLUDUR: ayni mac yeniden oynatilinca ayni sonuc cikar.
// Boylece sayfa yenilenince puan durumu degismez.

import { mevkiGrubu } from './veri.js?v=1797972897';
import { uyumuUygula } from './uyum.js?v=1797972897';
import { karakter } from './kisilik.js?v=1797972897';   // döngülü içe aktarma güvenli: yalnız maç anında çağrılır (16 Ara, mizaç → kart)

/** Basit, hizli, tekrarlanabilir uretec (mulberry32). */
export function uretec(tohum) {
  let a = tohum >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tohumla(metin) {
  let h = 2166136261;
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Kadrodan ilk onbiri secer: en az 1 kaleci, dengeli dizilim, en yuksek reyting.
 *
 * NE YANLISTI (olculdu 12 Kas 2026, agir kusur): kaleci satiri KOSULSUZDU
 * ve `adet` degerine hic bakmiyordu. Kullanicinin sahada dizdigi 11'den biri
 * cezadan ya da sakatliktan dusunce cagiran, kalan BIR yuva icin
 * ilkOnbir(yedekler, 1) diyordu; islev once kaleciyi basiyor, sonra
 * slice(0,1) YALNIZ KALECIYI donduruyordu. Yani 78 reytingli yedek stoper
 * kulubede kalirken 60'lik YEDEK KALECI sahaya cikiyordu. Uyum acikken o
 * kaleci bir saha yuvasina oturuyor, nitelikleri x0,55 ile kirpilip o hattin
 * icinde sayiliyor ve hat gucu cokuyordu. Hicbir uyari basilmiyordu.
 * YALNIZ KULLANICININ takimini vuruyordu: yapay takimlarin `sabitOnbir`i
 * yok, onlar tam 11'lik yoldan geciyor.
 *
 * @param {Array} kadro
 * @param {number} [adet]
 * @param {boolean} [kaleciGerek] false verilirse kaleci ONCELIKLI DEGILDIR
 *   ve mevki asgarileri uygulanmaz — cunku o zaman bu bir TAMAMLAMADIR,
 *   sahadaki on kisinin kalecisi ve dizilisi zaten var. Kaleci yalniz
 *   baska kimse kalmadiysa, son care olarak girer.
 * @returns {Array}
 */
export function ilkOnbir(kadro, adet = 11, kaleciGerek = true) {
  const kaleciler = kadro.filter(o => o.mevki === 'KL')
    .sort((a, b) => b.reyting - a.reyting);
  const digerleri = kadro.filter(o => o.mevki !== 'KL')
    .sort((a, b) => b.reyting - a.reyting);
  const onbir = [];
  if (kaleciGerek) {
    if (kaleciler.length) onbir.push(kaleciler[0]);
    // once her gruptan asgari sayi, sonra en iyiler.
    // Bu asgariler BUTUN bir onbir kurmak icindir; tamamlamada uygulanmaz,
    // cunku sahadaki on kisinin dizilisi zaten var.
    /* NE YANLISTI (olculdu 12 Kas 2026): asgariler SIRAYLA doluyordu.
       DEF 3 + OS 3 + kaleci = 7 yuva; `Sahaya cikan` 7 yapilinca FOR
       dongusune hic sira gelmiyordu (onbir.length < adet artik yanlis).
       Sonuc SESSIZ YANLIS SAYI idi: kadroda 94 reytingli santrfor dururken
       forvet hatti BOS sayiliyor, takimGucu bos gruba bosGrupTabani (35)
       veriyordu — hucum ~78 yerine ~44. Kurallar ekrani 7 degerine ACIKCA
       izin veriyor (kurallar.js enAz: 7), yani ulasilabilir bir girdiydi.
       DUZELTME: asgariler SIRAYLA degil SIRAYLA-DONEREK doluyor, boylece
       dar bir onbirde de her hat en az birer kisi aliyor.
       GERI UYUMLULUK: adet 9 ve ustunde secilen KUME aynidir (DEF3+OS3+FOR2),
       sadece dizinin sirasi degisir; takimGucu sirayla ilgilenmez. Yani
       varsayilan 11 kisilik onbirle olculmus butun sayilar gecerli kalir.
       adet 8 degisir: eskiden DEF3+OS3+FOR1, artik DEF3+OS2+FOR2 — tek
       kisilik forvet hatti kasitli bir tercih degildi. */
    const asgari = { DEF: 3, OS: 3, FOR: 2 };
    const gruplar = ['DEF', 'OS', 'FOR'];
    const havuzlar = {};
    for (const grup of gruplar) {
      havuzlar[grup] = digerleri.filter(o => mevkiGrubu(o.mevki) === grup);
    }
    const enCokTur = Math.max(asgari.DEF, asgari.OS, asgari.FOR);
    for (let tur = 0; tur < enCokTur; tur++) {
      for (const grup of gruplar) {
        if (onbir.length >= adet) break;
        if (tur >= asgari[grup] || tur >= havuzlar[grup].length) continue;
        onbir.push(havuzlar[grup][tur]);
      }
    }
  }
  for (const o of digerleri) {
    if (onbir.length >= adet) break;
    if (!onbir.includes(o)) onbir.push(o);
  }
  // SON CARE: saha oyuncusu kalmadiysa kaleci girer. Bos yuva birakmaktansa
  // kaleci oynatmak yeglenir, cunku ekran "Ilk 11" diyor.
  for (const o of kaleciler) {
    if (onbir.length >= adet) break;
    if (!onbir.includes(o)) onbir.push(o);
  }
  return onbir.slice(0, adet);
}

/**
 * Onbirden hucum / orta / defans / kaleci gucunu cikarir (0-100).
 *
 * YILDIZ AGIRLIGI — olculerek eklendi. Duz ortalamada 93'luk bir forvet
 * uc tane 60'in yaninda ortalamayi 71 yapiyordu, yani yildiz erisip
 * kayboluyordu. 14 haftalik olcumde yildiz avcisi iki takim 15 ve 13 puanla
 * SONDA, kelepirci iki takim 26 ve 25 puanla ILK IKIDE bitti: yildiz
 * stratejisi baskin sekilde kotuydu, yani aslinda bir tercih degildi.
 * Gercek futbolda en iyi bitirici sanslari o kullanir. Bu yuzden hucum ve
 * defans artik ZIRVE AGIRLIKLI ortalama: en iyi oyuncu en cok sayar.
 *   agirlik_i = k^i  (k=1 duz ortalama, k kucuk = yildiz her sey)
 * @param {Array} onbir
 * @param {object} [s] kurallar.simulasyon
 */
export function takimGucu(onbir, s, gerekli) {
  const k = Math.max(0.2, Math.min(1, Number((s || {}).yildizAgirligi) || 0.62));

  /* EKSIK OYNAYAN TAKIM — 12 Kas 2026'da olculdu ve duzeltildi.
     NE YANLISTI: butun hat hesaplari SAHADAKI oyuncu sayisina bolunuyordu,
     yani kac kisi oynadigi hic bilinmiyordu. Olcum (ayni onbir):
       11 kisi            -> hucum 69,89 · orta 62,07 · defans 62,71 · genel 68,55
       EN ZAYIFI cikinca  -> hucum 70,08 · orta 62,69 · defans 63,79 · genel 69,60
     Yani kirmizi kart gormek ya da en kotu oyuncusunun sakatlanmasi takimi
     GUCLENDIRIYORDU (+1,05 genel). En iyi oyuncu gidince dogru davraniyordu
     (hucum -8,08), kusur yalnizca EKSIK OYNAMANIN bedelsiz olmasiydi.
     DUZELTME: sahadaki oyuncu orani kadar zayiflama. 10 kisi = 10/11 =
     x0,909, yani ~%9 dusus. Bu uydurma bir sabit DEGIL, sahadaki oyuncu
     oraninin kendisi. Sertligi `simulasyon.eksikOyuncuUssu` ile ayarlanir
     (0 = ceza yok, 1 = duz oran, 2 = sert).
     GERI UYUMLULUK: `gerekli` verilmezse eski davranis AYNEN korunur, yani
     yalniz macOynat() bu cezayi uygular; kondisyon ve transfer ekranlarinin
     sayilari degismez. */
  const sahada = (onbir || []).length;
  const gerek = Number(gerekli) > 0 ? Number(gerekli) : sahada;
  const us = Number.isFinite(Number((s || {}).eksikOyuncuUssu))
    ? Math.max(0, Number((s || {}).eksikOyuncuUssu)) : 1;
  const eksikKat = (gerek > sahada && sahada > 0)
    ? Math.pow(sahada / gerek, us) : 1;

  /* BOS MEVKI GRUBU — eskiden sabit 50 sayiliyordu ve bu SESSIZ YANLIS
     SAYI uretiyordu. OLCULDU (11 Kas 2026, hepsi 70 reytingli oyuncularla):
       kalecisi 40 olan takim -> kaleci gucu 40
       HIC kalecisi olmayan   -> kaleci gucu 50
     Yani BOS KALE, kotu kaleciden IYI gorunuyordu. Forvetsiz takim da
     58 hucum aliyordu.
     Dogru model: kale bos kalirsa gercekte bir saha oyuncusu kaleye gecer,
     onun `kaleci` ozelligi 5-15 bandindadir. Diger hatlarda bos grup bir
     CEZA olmali. Ikisi de kuraldan okunur. */
  const bosTaban = Number.isFinite(Number((s || {}).bosGrupTabani))
    ? Number((s || {}).bosGrupTabani) : 35;

  const ort = (liste, alan, bos) => liste.length
    ? liste.reduce((t, o) => t + (Number(o[alan]) || 0), 0) / liste.length
    : (Number.isFinite(Number(bos)) ? Number(bos) : bosTaban);
  /** Zirve agirlikli ortalama: once en iyi, her sonraki k kati sayar. */
  const zirve = (liste, alan, bos) => {
    if (!liste.length) {
      return Number.isFinite(Number(bos)) ? Number(bos) : bosTaban;
    }
    const d = liste.map(o => Number(o[alan]) || 0).sort((a, b) => b - a);
    let top = 0, pay = 0, w = 1;
    for (const v of d) { top += v * w; pay += w; w *= k; }
    return top / pay;
  };
  const kl = onbir.filter(o => o.mevki === 'KL');
  const def = onbir.filter(o => mevkiGrubu(o.mevki) === 'DEF');
  const os = onbir.filter(o => mevkiGrubu(o.mevki) === 'OS');
  const forv = onbir.filter(o => mevkiGrubu(o.mevki) === 'FOR');

  /* Kale bos kalirsa SAHA OYUNCUSU gecer: onbirdeki en iyi `kaleci`
     ozelligi kullanilir. Bu 5-15 bandinda cikar, yani bos kale artik
     kotu kaleciden DAHA KOTU — gercek futboldaki gibi. */
  const kaleciYedegi = onbir.length
    ? Math.max(...onbir.map(o => Number(o.kaleci) || 0))
    : bosTaban;

  return {
    hucum: (zirve(forv, 'hucum') * 0.6 + zirve(os, 'hucum') * 0.25
            + ort(onbir, 'hiz') * 0.15) * eksikKat,
    orta: (ort(os, 'orta') * 0.7 + ort(forv, 'orta') * 0.15
            + ort(def, 'orta') * 0.15) * eksikKat,
    defans: (zirve(def, 'defans') * 0.65 + ort(os, 'defans') * 0.2
            + ort(kl, 'kaleci', kaleciYedegi) * 0.15) * eksikKat,
    // Kaleci TEK kisilik bir yuva: eksik saha oyuncusu onun kurtarisini
    // zayiflatmaz, o yuzden ceza UYGULANMAZ.
    kaleci: ort(kl, 'kaleci', kaleciYedegi),
    genel:  ort(onbir, 'reyting') * eksikKat,
    sahada, gerekli: gerek, eksikKat,
  };
}

/**
 * Tek maci simule eder.
 * @returns {{evGol, depGol, olaylar:[], evOnbir, depOnbir, istatistik}}
 */
/** Ilk on bir secimi — macOynat ile rakip raporu AYNI islevi kullanir (tek kapi). Davranis 24 Kas oncesiyle ayni. */
/** MAC-2: kurala yazilan 0 gecerli bir degerdir; yedek yalniz alan YOKSA kullanilir. */
const sayiYa = (x, yedek) => (x !== '' && x !== null && x !== undefined && Number.isFinite(Number(x)) ? Number(x) : yedek);

export function onbirSec(t, kurallar) {
  const adet = kurallar.kadro.ilkOnbir;
  if (Array.isArray(t.sabitOnbir) && t.sabitOnbir.length === adet) {
    return t.sabitOnbir;
  }
  if (Array.isArray(t.sabitOnbir) && t.sabitOnbir.length) {
    const varOlan = new Set(t.sabitOnbir.map(o => o.id));
    const kaleciVar = t.sabitOnbir.some(o => o && o.mevki === 'KL');
    const yedek = ilkOnbir(t.kadro.filter(o => !varOlan.has(o.id)),
      adet - t.sabitOnbir.length, !kaleciVar);
    return t.sabitOnbir.concat(yedek).slice(0, adet);
  }
  return ilkOnbir(t.kadro, adet);
}

/* G4-1 GUC EGIMI (25 Kas 2026, OLCULDU; kural simulasyon.gucEgimi, 0 = kapali = bugunku davranis BIREBIR).
   Havuzdaki GERCEK kulupler kendi motorumuzda oynatildi (cift devre, 8 lig): kadro gucunden gelen puan payi sapmasi 0,020-0,045; gercek 2024-25
   tablolari (sans payi cikarilmis) 0,116-0,147. Yani kadro gucu sonuca gercegin 3-7 kat azi yansiyordu. Egim 0,04: 0,069-0,130.
   Yalniz HAM reyting (moral, kondisyon, tavir carpani YOK): o etkilerin kalibrasyonu degismez. */
export const hamReytingOrtalama = liste => { const r = (liste || []).map(o => Number(o && (Number.isFinite(Number(o.hamReyting)) ? o.hamReyting : o.reyting))).filter(Number.isFinite); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; };
export function gucEgimKati(evOrt, depOrt, kurallar) {
  const g = Math.min(0.15, Math.max(0, Number(((kurallar || {}).simulasyon || {}).gucEgimi) || 0));
  if (!g || !Number.isFinite(evOrt) || !Number.isFinite(depOrt)) return 1;
  return Math.exp(g * Math.max(-15, Math.min(15, evOrt - depOrt)));
}

/** Eğim uygulaması TEK KAPI (22 Ara 2026): ev x kat, deplasman / kat. simulasyon.egimToplamKoru (0..1, yoksa 0 = eski davranış AYNEN)
    eğimin şişirdiği TOPLAM beklenen golü o oranda geri alır; güç farkı sonucu kaydırır ama maç başına golü büyütmez.
    Neden: gerçek PL kadrolarıyla (gercek_pl_olc.py) eğim 0,10 puan yayılımını tutturuyor (SH 18,6 / gerçek 18,2) ama gol 3,09'a çıkıyor (bant 2,75-2,95). */
export function egimUygula(ev, dep, kat, kurallar) {
  const e = ev * kat, d = dep / kat;
  const p = Math.min(1, Math.max(0, Number(((kurallar || {}).simulasyon || {}).egimToplamKoru) || 0));
  if (!p || kat === 1 || !(e + d > 0)) return [e, d];
  const c = Math.pow((ev + dep) / (e + d), p);
  return [e * c, d * c];
}

/** Gurultusuz (yalniz gucten) beklenen gol — macOynat'in formuluyle AYNI (surpriz payi = 1). */
export function gucBeklenenHesapla(evG, depG, kurallar, ham) {   // ham: yuvarlamadan (canli degisikligin orani icin)
  const s = kurallar.simulasyon || {};
  const evAvantaj = 1 + (Number(kurallar.fikstur && kurallar.fikstur.evSahibiAvantaji) || 0);
  const bekle = (h, sv) => Math.max(0.15, sayiYa(s.golOrani, 1.35) * Math.pow(h / Math.max(25, sv), 1.35));
  const kat = gucEgimKati(evG.hamOrt, depG.hamOrt, kurallar);
  const yv = x => (ham ? x : Math.round(x * 100) / 100);
  const [ev, dep] = egimUygula(bekle(evG.hucum * evAvantaj + evG.orta * 0.25, depG.defans + depG.orta * 0.2), bekle(depG.hucum + depG.orta * 0.25, evG.defans + evG.orta * 0.2), kat, kurallar);
  return { ev: yv(ev), dep: yv(dep) };
}

/** Mac onizlemesi: zar CEKMEDEN macOynat'in secim + uyum + guc + gurultusuz beklenti adimlari (rakip raporu). */
export function macOnizleme(evTakim, depTakim, kurallar) {
  const s = kurallar.simulasyon;
  const evSecilen = onbirSec(evTakim, kurallar), depSecilen = onbirSec(depTakim, kurallar);
  const evOnbir = uyumuUygula(evSecilen, kurallar, undefined, evTakim._ogrenme);
  const depOnbir = uyumuUygula(depSecilen, kurallar, undefined, depTakim._ogrenme);
  const gerekli = (kurallar.kadro || {}).ilkOnbir || 11;
  const evG = takimGucu(evOnbir, s, gerekli), depG = takimGucu(depOnbir, s, gerekli);
  evG.hamOrt = hamReytingOrtalama(evSecilen); depG.hamOrt = hamReytingOrtalama(depSecilen);   // G4-1
  const b = gucBeklenenHesapla(evG, depG, kurallar);
  const yuvarla = g => ({ hucum: Math.round(g.hucum), orta: Math.round(g.orta), defans: Math.round(g.defans), kaleci: Math.round(g.kaleci) });
  return { evOnbirId: evSecilen.map(o => o.id), depOnbirId: depSecilen.map(o => o.id), ev: yuvarla(evG), dep: yuvarla(depG), evGucBeklenen: b.ev, depGucBeklenen: b.dep };
}

export function macOynat(evTakim, depTakim, kurallar, tohumMetni) {
  const s = kurallar.simulasyon;
  const rast = uretec(tohumla(tohumMetni));
  const rastAd = uretec(tohumla(String(tohumMetni) + '|golcu-v2'));   // G5-1: golcu ve asistci ADI ayri tohumdan; skorlar birebir ayni kalir

  // Kullanici sahada dizdiyse ONUN onbiri oynar; yoksa en iyi 11 otomatik secilir.
  // Cezali cikinca sabit onbir eksilir; o zaman kalan kadrodan tamamlanir.
  const sec = t => onbirSec(t, kurallar);   // 24 Kas: modul duzeyine tasindi (rakip raporu ayni secimi kullanir)
  /* MEVKI UYUMU — yanlis mevkide oynayanin sayisal bedeli.
     Kural kapaliysa uyumuUygula() diziyi AYNEN dondurur, yani bu satir
     uyum kapaliyken hicbir sey yapmaz.
     Olculdu (11 Kas 2026): dogru dizilmis 4-4-2'de fark 0,00; 11 stoperli
     takimda hucum 48,6 / orta 58,2 (dengeli kadro 74,0 / 75,9).
     DIKKAT: ciktisi OLCEKLI kopyalardir — kadroya, sabitOnbir'e ya da
     localStorage'a ASLA yazilmaz, yalnizca bu macin hesabinda kullanilir. */
  /* `_ogrenme` takimda varsa ANTRENMAN mevki ilerlemesini tasir
     (lig.js/haftaOynat bagliyor). Yoksa davranis DEGISMEZ. */
  /* HAM ONBIR UYUMDAN ONCE TUTULUYOR (17 Kas 2026).
     `uyumuUygula()` OLCEKLI kopya dondurur: reyting dizilis uyumuna
     gore carpilir. Ekranda "Genel reyting ortalamasi" ile "Uyum
     uygulanmis motor ozeti" AYRI iki satir; ilki HAM reytingi
     anlatiyor. Ortalamayi `evOnbir`den almak, uyum katsayisiyla
     carpilmis sayiyi ham diye yazmak olurdu. Olcum uyumdan ONCEKI
     listeden aliniyor. */
  const evSecilen = sec(evTakim), depSecilen = sec(depTakim);
  /* KUSUR, olculdu 23 Kas 2026 (simulasyon arastirmasi buldu, 8097'de KIRMIZI):
     moral.onbiriUygula ilk 11'in KOPYASINI dondurur; `reyting` moral carpaniyla
     olceklenir, gercek deger `hamReyting`te durur. Burasi `reyting`i okuyordu:
     gercekte 80 olan takim ekranda "Ham reyting ortalamasi 84" goruyordu. */
  const hamReytingOrt = liste => {
    const r = (liste || []).map(o => Number(o && (Number.isFinite(Number(o.hamReyting)) ? o.hamReyting : o.reyting)))
      .filter(Number.isFinite);
    return r.length ? Math.round(r.reduce((a, b) => a + b, 0) / r.length * 10) / 10 : null;
  };
  const evOnbir = uyumuUygula(evSecilen, kurallar, undefined, evTakim._ogrenme);
  const depOnbir = uyumuUygula(depSecilen, kurallar, undefined, depTakim._ogrenme);
  // Gerekli onbir sayisi VERILIYOR: eksik oynayan takim bedel oder.
  const gerekliOnbir = (kurallar.kadro || {}).ilkOnbir || 11;
  const evG = takimGucu(evOnbir, s, gerekliOnbir);
  const depG = takimGucu(depOnbir, s, gerekliOnbir);
  evG.hamOrt = hamReytingOrtalama(evSecilen); depG.hamOrt = hamReytingOrtalama(depSecilen);   // G4-1

  // surpriz payi: guclere gurultu ekler. 0 ise hep guclu kazanir.
  const gurultu = () => 1 + (rast() - 0.5) * 2 * (Number(s.surpriz) || 0);

  // EV SAHIBI AVANTAJI — ekranda yazan sayi ARTIK motorun kullandigi sayi.
  // NE YANLISTI (olculdu 12 Kas 2026): burada gizli bir `* 0,3` vardi.
  // Kurallar ekrani "Ev sahibi avantaji 0,35" diyordu, motor ise
  // 1 + 0,35 x 0,3 = 1,105 yani %10,5 uyguluyordu. Kullanici %35 sanip
  // sayiyi iki katina cikarinca %70 degil %21 aliyordu — ne yazan sayi
  // dogruydu ne de degistirmenin etkisi tahmin edilebilirdi (K-22).
  // Carpan kaldirildi, VARSAYILAN teslim edilen degere esitlendi (0,105),
  // yani oyunun davranisi AYNEN ayni kaldi; degisen tek sey ekrandaki
  // sayinin artik dogru olmasi. Kayitli eski kurallar gocle cevriliyor
  // (kurallar.js/kurallariOku).
  const evAvantaj = 1 + (Number(kurallar.fikstur.evSahibiAvantaji) || 0);
  const evHucum = evG.hucum * gurultu() * evAvantaj + evG.orta * 0.25;
  const depHucum = depG.hucum * gurultu() + depG.orta * 0.25;
  const evSavunma = evG.defans * gurultu() + evG.orta * 0.2;
  const depSavunma = depG.defans * gurultu() + depG.orta * 0.2;

  // beklenen gol: hucum/savunma oranindan, golOrani ile olceklenir
  const bekle = (h, sv) => Math.max(0.15,
    sayiYa(s.golOrani, 1.35) * Math.pow(h / Math.max(25, sv), 1.35));
  const egimKat = gucEgimKati(evG.hamOrt, depG.hamOrt, kurallar);
  const [evBeklenen, depBeklenen] = egimUygula(bekle(evHucum, depSavunma), bekle(depHucum, evSavunma), egimKat, kurallar);

  const dakika = Number(s.macDakika) || 90;
  /* Gol zamani egimi: 0 = eski duz dagilim. 0,44'te ilk dakika 0,78
     kat, son dakika 1,22 kat — gercek futbolun ~1,56 kat oranina denk. */
  const egim = Number.isFinite(Number(s.golZamanEgimi))
    ? Number(s.golZamanEgimi) : 0.26;
  /* Kart egimi gol egiminden AYRI: gercekte kartlar daha sert
     yogunlasir (ilk yari %38 vs gollerde %45). */
  const kartEgim = Number.isFinite(Number(s.kartZamanEgimi))
    ? Number(s.kartZamanEgimi) : 1.3;
  const olaylar = [];
  /* Kart defteri: kimin sarisi/kirmizisi var. Mac basina tutulur,
     kayda yazilmaz — olaylarin kendisi zaten kayitta. */
  const kartDefteri = { sari: new Set(), kirmizi: new Set() };

  /* ATILAN OYUNCU POZISYONA GIREMEZ (17 Kas 2026).
     KUSUR: `kartDefteri.kirmizi` YALNIZCA kart cekiliminde
     okunuyordu. Pozisyon dongusunde golcu, asistci ve rakip kaleci
     hep TAM on bir listesinden seciliyordu, yani sahadan atilmis
     oyuncu gol atmaya ve asist yapmaya devam ediyordu.
     OLCULDU (1.500 mac): 240 macta kirmizi kart var; bunlarin
     **21'inde (%8,8)** atilan oyuncu kart sonrasi bir olaya giriyor.
     Ornek: Pau Cubarsi 4'te atiliyor, 82'de gol atiyor.
     Ekranda daireyi sahadan kaldirinca bu CELISKI gorunur hale
     geldi: oyuncu sahada yok ama olay listesinde gol atiyor.
     `agirlikliSec` liste uzunlugundan BAGIMSIZ olarak tek `rast()`
     tuketir, bu yuzden suzmek tohum duzenini bozmaz.
     KART BLOGUNA DOKUNULMAZ: orada zaten `continue` ile eleniyor ve
     listeyi orada suzmek dongu adim sayisini degistirirdi. */
  const sahadakiler = liste => {
    if (!kartDefteri.kirmizi.size) return liste;
    const kalan = liste.filter(o => !(o && o.id && kartDefteri.kirmizi.has(o.id)));
    return kalan.length ? kalan : liste;   // hepsi atildiysa (imkansiz) bos liste verme
  };

  let evGol = 0, depGol = 0;
  let evSut = 0, depSut = 0;

  /* UZATMA (14 Kas 2026) — bu kural daha once ekranda durust bir
     sekilde "uygulanmiyor" diye isaretliydi; simdi uygulaniyor.
     OLCULDU: eski motorda 90. dakikadan sonra HIC olay yoktu, yani
     anlatimda "90+2 GOL" hic gorulmuyordu. Gercek futbolda gollerin
     %6-9'u uzatmada atilir (eski not: ~%3, yanlisti).
     Sure hakemin elindedir ve mactaki duraksamalarla buyur; burada
     uzatmaEnAz - uzatmaEnCok arasinda tohumla cekiliyor. Uzatma dakikalarinda
     katsayi macin SON dakikasindaki deger kadar kalir (daha da
     artirilmaz) — bilmedigimiz bir seyi abartmayiz. */
  const uzatmaVar = s.uzatma !== false;
  /* G-123 (25 Kas 2026, OLCULDU): uzatma 1-5 dk (ortalama 2,95) ve uzatma golu mac basina 0,10 idi; gercek 0,22 (PL 2022/23) - 0,39 (2023/24), gol payi %6-9 (S01).
     Artik 3-9 dk. Mac basina gol ve kart TOPLAMI degismesin diye dakika hizi, uzayan sure kadar kisilir (eski ortalama 3 dk ile ayni toplam). */
  const uzEnAz = Math.max(0, Math.round(sayiYa(s.uzatmaEnAz, 3))), uzEnCok = Math.max(uzEnAz, Math.round(sayiYa(s.uzatmaEnCok, 9)));
  const uzatmaDk = uzatmaVar ? uzEnAz + Math.floor(rast() * (uzEnCok - uzEnAz + 1)) : 0;
  const uzDuzey = e => uzatmaVar ? (dakika + 3 * (1 + e / 2)) / (dakika + (uzEnAz + uzEnCok) / 2 * (1 + e / 2)) : 1;
  const golDuzey = uzDuzey(egim), kartDuzey = uzDuzey(kartEgim);
  const sonDakika = dakika + uzatmaDk;

  /* G-1 KIRMIZI KART GOL ETKISI (24 Kas aksam; ARASTIRMA-KIRMIZI-KART.md, 17 bulgu, 15 dogrulandi). Eskiden kart yalniz atilan
     oyuncuyu olaylardan cikariyordu, gol olasiligi DEGISMIYORDU. Buyuk orneklemli lig verisi (Brezilya 3.039 mac x0,70 / x1,44;
     Premier Lig 2021-25 ~x0,60 / ~x1,65): kart goren takimin gol hizi duser, rakibinki artar (ayni dakikanin kartsiz hizina gore).
     Net kart farki basina carpilir (iki takim da bir kirmizi gorduyse etki yok). Yalniz ESIK carpilir: cekilis sayisi degismez,
     karttan onceki her sey birebir aynidir (eslesmis olcum: gerceklik-karnesi.js kirmiziEtkiOlcumu). */
  const kirmiziKat = Number.isFinite(Number(s.kirmiziGolKati)) ? Math.max(0, Number(s.kirmiziGolKati)) : 0.65;
  const kirmiziRakipKat = Number.isFinite(Number(s.kirmiziRakipGolKati)) ? Math.max(0, Number(s.kirmiziRakipGolKati)) : 1.5;
  const kirmiziSay = { ev: 0, dep: 0 };
  /* Ö-7g: kart etkisi dahil beklenti (zaman egimi x kart carpani, dakika dakika toplanir; zar cekilmez). Neden satiri sansi bununla olcer. */
  let zamanTop = 0; const kartAgir = { ev: 0, dep: 0 };

  for (let d = 1; d <= sonDakika; d++) {
    for (const taraf of ['ev', 'dep']) {
      const beklenen = taraf === 'ev' ? evBeklenen : depBeklenen;
      const onbir = sahadakiler(taraf === 'ev' ? evOnbir : depOnbir);
      const takim = taraf === 'ev' ? evTakim : depTakim;
      /* ZAMAN EGIMI (14 Kas 2026) — OLCULDU: eski motorda dakika
         basina sans SABITTI (beklenen/dakika*3.2), bu yuzden goller
         90 dakikaya DUZ dagiliyordu: onluk dilimler %11, %12, %11,
         %10, %10, %12, %10, %11, %12. Gercek futbolda goller mac
         ilerledikce ARTAR (ilk on dakika ~%8, son on dakika ~%12,5).
         Dogrusal bir katsayi kullaniyoruz: d=1'de 1-egim/2, son
         dakikada 1+egim/2. Dogrusalin ORTALAMASI tam 1'dir, yani
         bu degisiklik mac basina gol ortalamasini BOZMAZ — yalnizca
         gollerin ne zaman geldigini degistirir. Olculerek dogrulandi. */
      const zamanKat = 1 - egim / 2
        + egim * (Math.min(d, dakika) - 1) / Math.max(1, dakika - 1);
      // dakika basina pozisyon olasiligi
      const netKart = taraf === 'ev' ? kirmiziSay.ev - kirmiziSay.dep : kirmiziSay.dep - kirmiziSay.ev;
      const kartGolKat = netKart > 0 ? Math.pow(kirmiziKat, netKart) : netKart < 0 ? Math.pow(kirmiziRakipKat, -netKart) : 1;
      if (taraf === 'ev') zamanTop += zamanKat;
      kartAgir[taraf] += zamanKat * kartGolKat;
      if (rast() < beklenen / dakika * 3.2 * zamanKat * golDuzey * kartGolKat) {
        if (taraf === 'ev') evSut++; else depSut++;
        // Kaleci artık sonuca giriyor: eskiden çevrim sabit 0.32'ydi,
        // 90'lık kaleci ile 70'lik arasında maça yansıyan fark yoktu.
        const atan = agirlikliSec(golcuHavuzu(onbir), 'hucum', rast);   // yalniz bitiricilik (cevirim) icin; ad asagida
        const golcu = golcuSec(golcuHavuzu(onbir), rastAd) || atan;
        const rakipOnbir = sahadakiler(taraf === 'ev' ? depOnbir : evOnbir);
        const rakipKaleci = rakipOnbir.find(o => o.mevki === 'KL');
        /* Kalecisiz takimin kaleci gucu: eskiden burada 55, takimGucu()'nda
           50 yaziyordu — ayni olay icin IKI farkli sayi. Artik ikisi de
           onbirdeki en iyi `kaleci` ozelliginden geliyor.
           `|| 60` tuzagi da kaldirildi: kaleci ozelligi 0 olan bir oyuncu
           60 sayiliyordu. */
        const kalecisizGuc = rakipOnbir.length
          ? Math.max(...rakipOnbir.map(o => Number(o.kaleci) || 0))
          : (Number.isFinite(Number(s.bosGrupTabani)) ? Number(s.bosGrupTabani) : 35);
        const kaleciGucu = rakipKaleci
          && Number.isFinite(Number(rakipKaleci.kaleci))
          ? Number(rakipKaleci.kaleci)
          : kalecisizGuc;
        const bitiricilik = atan ? (Number(atan.hucum) || 60) : 60;
        const katsayi = Number(s.kaleciEtkisi) || 160;
        const cevirim = Math.max(0.14, Math.min(0.52,
          0.32 * (1 + (bitiricilik - kaleciGucu) / katsayi)));
        /* KACAN NET FIRSAT (14 Kas 2026) — kullanici: "sen simulasyona
           girsene". Olculmustu: olay defterinde YALNIZ gol, asist ve
           kart vardi (171 + 121 + 4), yani 56 macta ortalama 5 olay.
           Mac anlatimi bu yuzden cilizdi.
           Sut ZATEN hesaplaniyordu (evSut/depSut) ama olay olarak
           yazilmiyordu. Hepsini yazmak kaydi neredeyse ikiye
           katlardi (~1.300 olay), bu yuzden YALNIZ anlatilmaya deger
           olanlar yaziliyor: cevrim olasiligi yuksek oldugu halde
           gole DONMEYEN pozisyonlar.
           Esik `firsatEsigi` kuralindan okunur; UYDURULMUS bir olay
           degil, motorun kendi `cevirim` sayisindan tureuyor.
           Kaleci de yaziliyor cunku o pozisyonun karsi tarafi o. */
        const firsatEsigi = Number.isFinite(Number(s.firsatEsigi))
          ? Number(s.firsatEsigi) : 0.32;
        if (rast() < cevirim) {
          agirlikliSec(golcuHavuzu(onbir).filter(o => o !== atan), 'orta', rast);   // zar sirasi korunur (skorlar ayni kalsin)
          const asistsiz = rastAd() < Math.min(1, Math.max(0, sayiYa(s.asistsizPay, 0.32)));
          const asistci = asistsiz ? null : asistSec(golcuHavuzu(onbir).filter(o => o !== golcu), rastAd);
          if (taraf === 'ev') evGol++; else depGol++;
          olaylar.push({
            dakika: d, tur: 'gol', takim: takim.id,
            oyuncu: golcu ? golcu.ad : '-', oyuncuId: golcu ? golcu.id : null,
            asist: asistci ? asistci.ad : null,
            asistId: asistci ? asistci.id : null,
            skor: `${evGol}-${depGol}`,
          });
        } else if (cevirim >= firsatEsigi && atan) {
          olaylar.push({
            dakika: d, tur: 'firsat', takim: takim.id,
            oyuncu: golcu.ad, oyuncuId: golcu.id,
            kaleci: rakipKaleci ? rakipKaleci.ad : null,
            kaleciId: rakipKaleci ? rakipKaleci.id : null,
          });
        }
      }
    }
    /* KART ZAMANI (14 Kas 2026) — OLCULDU: kartlar da goller gibi
       DUZ dagiliyordu (onluk dilimler %11,0 %10,5 %10,2 %11,0 %11,1
       %11,6 %11,4 %12,1 %11,2; ilk yari %48,3). Gercek futbolda
       kartlar gollerden DAHA SERT yogunlasir: ilk yari ~%38, son on
       dakika ~%16. Ayni dogrusal katsayi, kendi egimiyle. Ortalamasi
       yine tam 1 oldugu icin mac basina kart sayisini DEGISTIRMEZ. */
    const kartKat = 1 - kartEgim / 2
      + kartEgim * (Math.min(d, dakika) - 1) / Math.max(1, dakika - 1);
    // kartlar
    if (rast() < sayiYa(s.kartOrani, 2.2) / dakika * kartKat * kartDuzey) {
      /* KARTI KIM GORUR (25 Kas 2026, G-112; OLCULDU): yari yariya zar atiliyordu; kirmizi goren takim %32,8 kazaniyordu, gercekte %23,6 (3.310 tek kartli mac,
         bes lig). Deplasman takimi (sari payi ~%53, tek kartli macta %58) ve geride kalan takim (Cerveny 2017: onde olmak kart hizini dusurur) daha cok kart gorur.
         Secilmemis 16.800 macta (2.518 tek kartli): G 22,2 B 22,0 M 55,8 (gercek 23,6 / 21,2 / 55,2), deplasman payi %58,6 (58,4), sarida %52,9 (53).
         Zar sayisi yalniz ikinci sari cekilisinde kayabilir (kirmizisiz 137 macin 134'unde goller birebir ayni). Dordu de 0 iken eski davranis. */
      const fark = Math.max(-3, Math.min(3, evGol - depGol));
      const evMi = rast() < 1 / (1 + Math.exp(sayiYa(s.kartDeplasman, 0) + sayiYa(s.kartSkor, 0) * fark));
      const kirmiziHiz = Math.exp(-sayiYa(s.kirmiziSkor, 0) * (evMi ? fark : -fark)) * (evMi ? 1 : Math.exp(sayiYa(s.kirmiziDeplasman, 0)));
      const onbir = evMi ? evOnbir : depOnbir;
      const takim = evMi ? evTakim : depTakim;
      // Kart artık yeteneğe göre değil MEVKİYE göre dağılıyor.
      // Eskiden 'defans' özelliğine ağırlıklıydı: en iyi stoperi alan
      // sistematik olarak en çok kartı yiyordu ve cezalı düşüyordu.
      const oyuncu = mevkiyeGoreSec(onbir, s.kartMevkiAgirligi, rast, sayiYa(s.kartMizacEtkisi, 0));
      let kirmizi = rast() < sayiYa(s.kirmiziOrani, 0.12)
        / Math.max(0.2, sayiYa(s.kartOrani, 2.2)) * kirmiziHiz;
      /* IKINCI SARI = KIRMIZI (16 Kas 2026).
         NE YANLISTI: kartlar birbirinden BAGIMSIZ cekiliyordu; kimin
         zaten sarisi oldugu tutulmuyordu. Futbolda imkansiz olan sey
         oluyordu: ayni oyuncu iki sari alip sahada kalıyordu.
         OLCULDU (1.120 mac): 119 oyuncu iki sari aldi, bunlardan
         YALNIZ 1'i kirmizi gordu. Maclarin %10,6'sinda bu goruluyordu.
         Kullanicinin kendi 56 macinda 8 ornek vardi.
         Artik sarisi olan oyuncu ikinci kez secilirse kart KIRMIZIYA
         cevrilir. Zaten kirmizi gormus oyuncu bir daha secilmez —
         sahada degildir. Kart TOPLAMI degismez, yalnizca turu. */
      const kimlik = oyuncu ? oyuncu.id : null;
      if (kimlik && kartDefteri.kirmizi.has(kimlik)) continue;
      let ikinciSariMi = false;   // MAC-1: dogrudan kirmizi 'ikinci sari' diye yazilmaz
      if (kimlik && kartDefteri.sari.has(kimlik) && !kirmizi) {      // Ö-45k: DOGRUDAN kirmizi 'hakem gecti' kapisina takilmaz (%58 yutuluyordu)
        /* HAKEM IKINCI SARIYI KOLAY VERMEZ (16 Kas 2026).
           Sarisi olan oyuncuyu her seferinde atarsak ikinci sari
           kaynakli kirmizi mac basina 0,12 cikiyor; gercek futbolda
           ~0,05. Fark bizim kart dagitiminin belli mevkilerde
           yogunlasmasindan geliyor. Gercekte hakem sarisi olan
           oyuncuya karti vermekten kacinir — bu olasilik tek sayidan
           ayarlanir. Verilmezse kart HIC yazilmaz (hakem gecti). */
        if (rast() >= (Number.isFinite(Number(s.ikinciSariOrani))
            ? Number(s.ikinciSariOrani) : 0.15) * kirmiziHiz) continue;
        kirmizi = true; ikinciSariMi = true;
      }
      if (kimlik) {
        if (kirmizi) kartDefteri.kirmizi.add(kimlik);
        else kartDefteri.sari.add(kimlik);
      }
      if (kirmizi) kirmiziSay[evMi ? 'ev' : 'dep']++;   // G-1: sonraki dakikalarin gol carpani
      olaylar.push({
        dakika: d, tur: kirmizi ? 'kirmizi' : 'sari', takim: takim.id,
        oyuncu: oyuncu ? oyuncu.ad : '-', oyuncuId: kimlik,
        ikinciSari: ikinciSariMi ? true : undefined,
      });
    }
  }

  olaylar.sort((a, b) => a.dakika - b.dakika);
  return {
    evGol, depGol, olaylar, evOnbir, depOnbir,
    istatistik: {
      evSut, depSut, uzatmaDk,
      evAvantaji: Math.round((evAvantaj - 1) * 10000) / 10000,   // MAC-3: neden satiri kayittan konusur
      /* G-1: kirmizi kart olduysa kullanilan carpanlar kayda (neden satiri kayittan konusur; eski macta alan yok -> eski cumle). */
      ...((kirmiziSay.ev + kirmiziSay.dep) ? { kirmiziKat: [kirmiziKat, kirmiziRakipKat],
        evBeklenenKart: Math.round(evBeklenen * kartAgir.ev / zamanTop * 100) / 100, depBeklenenKart: Math.round(depBeklenen * kartAgir.dep / zamanTop * 100) / 100 } : {}),
      /* TEMEL SURE KAYDA YAZILIYOR (17 Kas 2026).
         ACIK: `matchDuration()` temel sureyi kayitta ariyor
         (`istatistik.macDakika`), bulamayinca BUGUNKU kurala dusuyor
         ve bunu `baseInferred` ile bildiriyor. Yani kullanici
         `kurallar.simulasyon.macDakika` degerini degistirirse eski
         maclar BASKA bir sure ile oynatilir: 60 dakikalik bir mac
         90 dakika akar, son 30 dakikada hic olay olmaz. Hata vermez,
         sessizce yanlistir. Yeni maclar kendi suresini tasiyor.
         Eski kayitlarda bu alan yok; orada `baseInferred` true kalir
         ve davranis eskisi gibi surer. */
      macDakika: dakika,
      /* HAM REYTING ORTALAMASI KAYDA (17 Kas 2026, taramada bulundu).
         NE YANLISTI: mac ayrintisindaki "Genel reyting ortalamasi"
         kayitli on birin ID'lerini okuyup reytingi BUGUNKU havuzdan
         aliyordu. Oyuncu o macin ustunden gelistiyse haftalar once
         oynanmis macin kadro ortalamasi bugunku degerle gorunuyordu:
         bugunku veri, tarihsel veri gibi. Hata vermez, sessizce
         yanlistir. Artik macin KENDI anindaki ham ortalama kayda
         giriyor. Eski kayitlarda bu alan yok; orada ekran bugunku
         reytingle hesapladigini ACIKCA yazar. */
      evHamReyting: hamReytingOrt(evSecilen),
      depHamReyting: hamReytingOrt(depSecilen),
      /* MOTORUN GERCEKTEN KULLANDIGI SAYILAR — bulgu #17 (12 Kas 2026).
         NE YANLISTI: ekranda tek bir "Ilk 11 gucu" vardi ve o
         `takimGucu().genel`, yani DUZ REYTING ORTALAMASIYDI. Motor gol
         hesabinda bu sayiyi HIC kullanmiyor; hucum/orta/defans/kaleci
         kullaniyor. Dahasi `genel` kondisyonu da gostermiyor (reyting
         kondisyondan etkilenmiyor) ve ozet havuzla kurulan takimda
         hucum 0 iken genel yine 92 cikiyordu — ayni sayi, bambaska
         takim. Ekran, motorun kullanmadigi bir sayiyi "guc" diye
         gosteriyordu. Artik gercek alanlar da saklaniyor. */
      evGuc: Math.round(evG.genel), depGuc: Math.round(depG.genel),
      evHucumGuc: Math.round(evG.hucum), depHucumGuc: Math.round(depG.hucum),
      evDefansGuc: Math.round(evG.defans), depDefansGuc: Math.round(depG.defans),
      evKaleciGuc: Math.round(evG.kaleci), depKaleciGuc: Math.round(depG.kaleci),
      evOynayan: evOnbir.length, depOynayan: depOnbir.length,
      evBeklenen: Math.round(evBeklenen * 100) / 100,
      depBeklenen: Math.round(depBeklenen * 100) / 100,
      /* GURULTUSUZ BEKLENTI + ORTA SAHA (24 Kas 2026, mac sonu 'neden' satirlari). Ekran eskiden "bu sayilardan
         beklenti birebir yeniden hesaplanamaz (surpriz payi)" diyordu; artik yalniz GUCTEN gelen beklenti de
         kayitta, surprizin payi ayrica gosterilebilir. Zar CEKILMEZ: mac sonucu degismez. */
      evOrtaGuc: Math.round(evG.orta), depOrtaGuc: Math.round(depG.orta),
      evGucBeklenen: gucBeklenenHesapla(evG, depG, kurallar).ev,
      depGucBeklenen: gucBeklenenHesapla(evG, depG, kurallar).dep,
    },
  };
}

/** Mevki grubuna gore agirlikli secim — yetenek DEGIL konum belirleyici. */
function mevkiyeGoreSec(liste, agirliklar, rast, mizacEtki = 0) {
  if (!liste || !liste.length) return null;
  const a = agirliklar || { KL: 0.2, DEF: 1.6, OS: 1.4, FOR: 1.0 };
  const mz = o => { if (!mizacEtki || !o || o.id == null) return 1; const m = Number(karakter(o)?.mizac); return Number.isFinite(m) ? Math.max(0.05, 1 + mizacEtki * (m - 10.5) / 9.5) : 1; };   // rast() çağrı sayısı DEĞİŞMEZ
  const w = liste.map(o => (a[o.mevki === 'KL' ? 'KL' : mevkiGrubu(o.mevki)] || 1) * mz(o));
  const toplam = w.reduce((x, y) => x + y, 0);
  let x = rast() * toplam;
  for (let i = 0; i < liste.length; i++) {
    x -= w[i];
    if (x <= 0) return liste[i];
  }
  return liste[liste.length - 1];
}

/* KALECI GOL ATMAZ — kusur olculdu 21 Kas 2026.
   NE YANLISTI: golcu `agirlikliSec(onbir, 'hucum')` ile ILK 11in
   TAMAMINDAN seciliyordu; hicbir mevki suzgeci yoktu. Kaleci de
   kuraya giriyordu (hucum ~13, agirlik 13^2.2) ve kazanabiliyordu.
   OLCUM: 560 macta 10 kaleci golu = 56 MACTA BIR. Yani her sezon
   bir kaleci golu. Gercek futbolda acik oyundan kaleci golu
   kariyerde bir olur. Adlar gercek kaleciydi (Mariano Andujar),
   dakikalar oyun ici (16, 33, 62), kendi takimina atiyordu.
   Uygulama calisiyordu, sayi sacmaydi: sessiz yanlis sayi.

   NE YAPILMADI: kaleci golu "cok dusuk olasilikla" birakilmadi.
   Motor kornere cikan kaleciyi ya da penaltiyi MODELLEMIYOR;
   modellenmeyen durumun sonucunu uretmek bu projede yasak
   (bkz. "kacan firsata kurtaris demeyiz"). Kaleci havuzdan cikar.

   Guvenlik: suzgec herkesi elerse (kadroda yalniz kaleci varsa)
   eski liste kullanilir, boylece pozisyon sessizce kaybolmaz. */
function golcuHavuzu(onbir) {
  if (!Array.isArray(onbir) || !onbir.length) return onbir;
  const sahaOyuncusu = onbir.filter(o => o && o.mevki !== 'KL');
  return sahaOyuncusu.length ? sahaOyuncusu : onbir;
}

/* G5-1 GOLCU VE ASISTCI (25 Kas 2026, OLCULDU): eski agirlik hucum^2,2 idi; gollerin %31,5i savunmacilardan, asistlerin %16si stoperlerden geliyordu, asist payi 1,00 idi.
   Gercek: forvet %54,2 · orta saha %33,3 · savunma %10,2 (795 gol, DK 1998-2014); asistli gol payi %67-70 (49.483 gol, bes lig); bek asist payi ~%18 (PL 2018/19, 135 asist).
   Kisi basi taban mevkiden; ayni gruptaki daha hucumcu oyuncu ustel olarak one cikar. Ayri tohum: mac sonucu DEGISMEZ. Asist taban payi (stoper ve orta saha) TASARIM: mevki mevki asist kaynagi bulunamadi. */
const GOL_TABAN = { SNT: 25, SLK: 17.5, SGK: 17.5, OOS: 18.5, MOO: 18.5, OS: 12.5, MO: 12.5, DOS: 5.5, SLB: 2, SGB: 2, STP: 2.4 }, GOL_GRUP = { FOR: 20, OS: 12.5, DEF: 2.2 };
const ASIST_TABAN = { OOS: 1.7, MOO: 1.7, SLK: 1.7, SGK: 1.7, OS: 1, MO: 1, SNT: 1, SLB: 0.45, SGB: 0.45, DOS: 0.6, STP: 0.06 }, ASIST_GRUP = { FOR: 1.4, OS: 1, DEF: 0.25 };
export const GOL_US = 4, ASIST_US = 3;
function mevkiliSec(liste, taban, grupTaban, alan, us, rast) {
  if (!liste || !liste.length) return null;
  const top = {}, say = {}; for (const o of liste) { const g = mevkiGrubu(o.mevki); top[g] = (top[g] || 0) + Math.max(1, Number(o[alan]) || 1); say[g] = (say[g] || 0) + 1; }
  const w = liste.map(o => { const g = mevkiGrubu(o.mevki), t = taban[o.mevki] !== undefined ? taban[o.mevki] : grupTaban[g] !== undefined ? grupTaban[g] : 1; return t * Math.pow(Math.max(1, Number(o[alan]) || 1) / (top[g] / say[g]), us); });
  let x = rast() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < liste.length; i++) { x -= w[i]; if (x <= 0) return liste[i]; }
  return liste[liste.length - 1];
}
export const golcuSec = (liste, rast) => mevkiliSec(liste, GOL_TABAN, GOL_GRUP, 'hucum', GOL_US, rast);
export const asistSec = (liste, rast) => mevkiliSec(liste, ASIST_TABAN, ASIST_GRUP, 'orta', ASIST_US, rast);

/** Bir ozellige gore agirlikli rastgele oyuncu secer. */
function agirlikliSec(liste, alan, rast) {
  if (!liste || !liste.length) return null;
  const agirlik = liste.map(o => Math.pow(Math.max(1, Number(o[alan]) || 1), 2.2));
  const toplam = agirlik.reduce((a, b) => a + b, 0);
  let x = rast() * toplam;
  for (let i = 0; i < liste.length; i++) {
    x -= agirlik[i];
    if (x <= 0) return liste[i];
  }
  return liste[liste.length - 1];
}


/* ───────────────────────────────────────────────────────────────────
   SINAMA — 23 Kas 2026. (1) "Ham reyting ortalamasi" moral carpani
   KARISMAMIS gercek reytingi verir. (2) Kirmizi goren oyuncuya sonradan
   olay yazilmaz. (3) Kart sayisi gercek araligin icinde (sari 3,6-4,9,
   kirmizi 0,05-0,30; 300 mac, gurultu payli genis bant).
   ─────────────────────────────────────────────────────────────────── */
export async function simulasyonSinamasi(kurallar) {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  /* kurallar.js SABIT ice aktarilmaz: gelisim/kondisyon simulasyonu ice aktariyor,
     kurallar da onlari — sabit aktarim dongu (ve TDZ) kurardi. Yalniz sinamada,
     calisma aninda yuklenir. */
  let kur = kurallar || null;
  if (!kur) {
    try { kur = JSON.parse(JSON.stringify((await import('./kurallar.js?v=1797972897')).VARSAYILAN_KURALLAR)); }
    catch (e) { kur = null; }
  }
  if (!kur || !kur.simulasyon) {
    ok('kurallar verildi', false, 'sinama kurallar ister');
    return { satirlar: s, gecen: 0, toplam: s.length };
  }
  const oy = (id, r, m) => ({ id, ad: 'O' + id, reyting: r, hucum: r, orta: r, defans: r,
    kaleci: m === 'KL' ? r : 20, hiz: r, mevki: m, kulup: 'K' + (id % 7), yas: 26 });
  const mev = ['KL', 'DEF', 'DEF', 'DEF', 'DEF', 'OS', 'OS', 'OS', 'FOR', 'FOR', 'FOR'];
  const moralli = mev.map((m, i) => Object.assign(oy(i + 1, 80, m),
    { reyting: 84, formluKopya: true, formCarpani: 1.05, hamReyting: 80 }));
  const duz = mev.map((m, i) => oy(100 + i, 80, m));
  const ev = { id: 'e', ad: 'Ev', kadro: moralli, onbir: moralli.map(o => o.id) };
  const dep = { id: 'd', ad: 'Dep', kadro: duz, onbir: duz.map(o => o.id) };
  const m = macOynat(ev, dep, kur, 'sinama-ham-reyting');
  const ist = m.istatistik || {};
  ok('ham reyting ortalamasi moral carpanini KARISTIRMAZ', ist.evHamReyting === 80 && ist.depHamReyting === 80,
     'ev ' + ist.evHamReyting + ' · dep ' + ist.depHamReyting + ' (beklenen 80)');
  let mac = 0, sari = 0, kirm = 0, ihlal = 0;
  for (let i = 0; i < 300; i++) {
    const r = macOynat(ev, dep, kur, 'sinama-kart-' + i); mac++;
    const k = new Map();
    for (const o of r.olaylar || []) { if (o.tur === 'sari') sari++; if (o.tur === 'kirmizi') { kirm++; k.set(o.oyuncuId, o.dakika); } }
    for (const o of r.olaylar || []) if (o.oyuncuId && k.has(o.oyuncuId) && o.dakika > k.get(o.oyuncuId)) ihlal++;
  }
  ok('kirmizi goren oyuncuya sonradan olay yazilmaz', ihlal === 0, ihlal + ' ihlal / ' + mac + ' mac');
  ok('sari kart gercek aralikta (3,6-4,9 / mac)', sari / mac >= 3.6 && sari / mac <= 4.9, (sari / mac).toFixed(2));
  ok('kirmizi kart gercek aralikta (0,05-0,30 / mac)', kirm / mac >= 0.05 && kirm / mac <= 0.30, (kirm / mac).toFixed(3));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
