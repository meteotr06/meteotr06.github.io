// TRANSFER - teklif kur, degerlendir, uygula.
// Simdilik tek cihazda calisir; Faz 3'te SADECE tasima katmani degisecek,
// buradaki kurallar ve degerlendirme ayni kalacak.
//
// Bir teklif: ben X + Y oyuncusunu veriyorum, karsiligida Z'yi ve/veya nakit
// istiyorum. Karsi taraf (simdilik yapay) kabul veya ret veriyor.

import { ulkeAnahtari, ulkeAdi, ulkeSayisi, kulupSayimi } from './ulke.js?v=1797972897';
import { uretec, tohumla, ilkOnbir, takimGucu } from './simulasyon.js?v=1797972897';
import { harcanabilirKasa } from './sezonprimi.js?v=1797972897';
import { sakatlikKalanHafta } from './kondisyon.js?v=1797972897';
import { borcDurumu } from './borc.js?v=1797972897';
import { mevkiGrubu } from './veri.js?v=1797972897';
import { nakitDenetle, haftalikMaas, fiyat, VARSAYILAN_EKONOMI } from './ekonomi.js?v=1797972897';

/* TURKCE SAYI (24 Kas): ondalik VIRGUL ('46.4' binlik ayraci gibi okunur). */
const virgul = x => String(Math.round((Number(x) || 0) * 1000) / 1000).replace('.', ',');   // ret sebebi TAM yazilir: yuvarlaninca iki sayi esit gorunuyordu

/* TRANSFER PENCERESI (kullanici karari 16 Ara 2026: "gercek gibi pencere" — uzun yaz, kisa ara donem;
   kapaliyken kulupler arasi teklif/imza YOK, serbest oyuncu (lig disi havuz, artirma) her zaman alinir).
   Takvim sikisik (34 hafta Agustos -> Mart, devre arasi yok), bu yuzden TARIHLE degil SEZON ORANIYLA:
   lig boyu degisince de dogru kalir. h = oynanan hafta (0 = sezon oncesi).
   34 haftada: yaz h 0..4 (5 tur), ara h 17..19 (3 tur). Sezon bitince (h >= n) yaz donemidir.
   TEK KAPI: kulupler arasi her yol teklifiDenetle'den gecer; gelen-teklif ve yapay-transfer de bunu okur. */
export function pencereDurumu(lig, kurallar) {
  const t = (kurallar && kurallar.transfer) || {}, p = t.pencere, n = ((lig && lig.fikstur) || []).length, h = Number(lig && lig.oynananHafta) || 0;
  if (!p || p.acik === false || n < 4) return { acik: true, tur: null, h };   // anahtar YOK (elle kurulan/eski kural), kural kapali ya da fikstur yok: hep acik (eski davranis); VARSAYILAN_KURALLAR'da var
  const oran = (v, d) => { const x = Number(v); return Number.isFinite(x) && x >= 0 && x <= 0.5 ? x : d; };
  const yazSon = Math.round(n * oran(p.yaz, 0.12)), araVar = t.sezonIciPencere !== false, araBas = Math.floor(n / 2), araSon = araBas + Math.round(n * oran(p.ara, 0.06));
  if (h >= n || h <= yazSon) return { acik: true, tur: 'yaz', h, son: h >= n ? null : yazSon };
  if (araVar && h >= araBas && h <= araSon) return { acik: true, tur: 'ara', h, son: araSon };
  const ara = araVar && h < araBas;
  return { acik: false, tur: null, h, sonraki: ara ? araBas : n, sonrakiTur: ara ? 'ara' : 'yaz' };
}
/** Kapali pencere icin tek cumle (ekran ve ret sebebi AYNI metni kullanir). */
export function pencereMetni(d) {
  if (!d || d.acik) return '';
  const k = d.sonraki - d.h;
  return d.sonrakiTur === 'ara' ? `Transfer dönemi kapalı: ara transfer dönemi ${k === 1 ? 'gelecek hafta' : k + ' hafta sonra'} açılır.` : 'Transfer dönemi kapalı: yaz transfer dönemi sezon bitince açılır.';
}

/** Teklifin iki taraf icin kurallara uygunlugunu denetler. */
export function teklifiDenetle(teklif, lig, kurallar) {
  const k = kurallar.kadro;
  const t = kurallar.transfer;
  const hatalar = [];

  if (!t.acik) hatalar.push('Transfer dönemi kapalı.');
  else { const pd = pencereDurumu(lig, kurallar); if (!pd.acik) hatalar.push(pencereMetni(pd)); }

  const veren = lig.takimlar.find(x => x.id === teklif.kimden);
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!veren || !alan) { hatalar.push('Takım bulunamadı.'); return hatalar; }

  if (!teklif.verilen.length && !teklif.istenen.length) {
    hatalar.push('Teklif boş: en az bir oyuncu seç.');
  }
  /* B4 (24 Kas gece): donuk takim (yoneticisi ayrilmis; katilim.js t.donuk = true
     yaziyor, okuyan yoktu) transfere katilamaz. */
  for (const tk of [veren, alan]) {
    if (tk.donuk) hatalar.push(tk.ad + ' donuk (yöneticisi ayrıldı): transfer yapılamaz.');
  }
  /* E1 (24 Kas 2026 gece, denetim + kirmizi): borc seridi "Transfer kilidi ·
     Transfer ve draft kapandi" yaziyordu, motor takasi geciriyordu. Kademe 2+
     takimla (iki taraf) takas yok; kademe 1'de nakit odeyemez. */
  for (const tk of [veren, alan]) {
    const bd = borcDurumu(tk, kurallar);
    if (bd.kademe >= 2) hatalar.push('Transfer kilidi: ' + tk.ad + ' borç yüzünden transfer yapamaz.');
  }
  {
    const nk = Number(teklif.nakit) || 0;
    const odeyen = nk > 0 ? veren : (nk < 0 ? alan : null);
    if (odeyen && borcDurumu(odeyen, kurallar).kademe === 1) {
      hatalar.push('Kasa açığı: ' + odeyen.ad + ' nakitle ödeme yapamaz.');
    }
  }

  // Nakit sınırı: birinin kadrosunu boşaltıp arkadaşını şampiyon yapması
  // engellensin. Sınır, veren takımın haftalık maaşının katı.
  // T2 (24 Kas gece): tavan PARAYI ODEYEN takimin maasindan (nakit eksiyse alan oder).
  const odeyenKadro = (Number(teklif.nakit) || 0) < 0 ? alan.kadro : veren.kadro;
  const nakitSonuc = nakitDenetle(teklif.nakit, odeyenKadro, kurallar);
  if (!nakitSonuc.tamam) hatalar.push(nakitSonuc.sebep);
  const e = kurallar.ekonomi;
/* SEZON PRIMI BLOKAJI ARTIK GERCEKTEN UYGULANIYOR (17 Kas 2026).
   OLCULDU: `harcanabilirKasa` ve `blokeTutar` PROJEDE yalnizca kendi
   dosyalarinda (sezonprimi.js) geciyordu; hicbir para kapisi onlari
   okumuyordu. Ekran ise "Bu para kasanda duruyor ama HARCAYAMAZSIN ...
   transferde kullanamazsin" diye yaziyordu. Yani ekran bir kural vaat
   ediyor, motor o kurali hic uygulamiyordu — bu projedeki en pahali
   hata sinifi (ekranin vaat edip motorun yapmamasi).
   Kullanicinin su anki kaydinda bloke tutar 0, yani bu duzeltme
   bugunku oyununu etkilemiyor; sozu verilmis bir sezon priminden
   sonra etkiler. */
  /* ODEYEN TARAF + EKONOMI KAPALI — 23 Kas 2026 gece, 8097'de kirmizi
     gosterildi (transferSinamasi 8-10):
     - Kasa denetimi yalniz `nakit > 0` iken VEREN'e bakiyordu. Nakit
       eksiyken parayi ALAN oder; kasasi 1 olan takima "bana 2 ver"
       teklifi geciyor ve onu eksiye dusuruyordu.
     - Ekonomi kapaliyken nakitDenetle erken donuyor, bu blok da `e.acik`
       kosullu; ama teklifiUygula kasalari kosulsuz oynatiyordu.
     Artik: kapaliyken nakit reddedilir (sebebi soylenir); aciksa parayi
     odeyen taraf (nakit artiysa veren, eksiyse alan) denetlenir. */
  const nakitHam = Number(teklif.nakit) || 0;
  if ((!e || !e.acik) && nakitHam !== 0) {
    hatalar.push('Ekonomi kapalı: nakit 0 olmalı (yazılan ' + nakitHam + ').');
  }
  if (e && e.acik && nakitHam !== 0) {
    const oder = nakitHam > 0 ? veren : alan;
    const tutar = Math.abs(nakitHam);
    const serbest = harcanabilirKasa(lig, oder);
    if (serbest < tutar) {
      const ham = Number(oder.kasa) || 0;
      const bloke = Math.round((ham - serbest) * 1000) / 1000;
      hatalar.push((oder === veren ? 'Kasanda' : oder.ad + ' kasasında')
        + ' yeterli para yok: harcanabilir ' + virgul(serbest)
        + ', gereken ' + virgul(tutar)
        + (bloke > 0 ? ' (sezon primi için bloke: ' + virgul(bloke) + ')' : '') + '.');
    }
  }

  // transferden sonraki kadrolar
  const yeniVeren = sonrakiKadro(veren, teklif.verilen, teklif.istenen);
  const yeniAlan = sonrakiKadro(alan, teklif.istenen, teklif.verilen);

  for (const [takim, kadro] of [[veren, yeniVeren], [alan, yeniAlan]]) {
    if (kadro.length > k.toplam) {
      hatalar.push(`${takim.ad} kadrosu ${kadro.length} olur, sınır ${k.toplam}.`);
    }
    if (kadro.length < k.ilkOnbir) {
      hatalar.push(`${takim.ad} kadrosu ${kadro.length} kişiye düşer, ilk 11 çıkmaz.`);
    }
    const kaleci = kadro.filter(o => o.mevki === 'KL').length;
    if (kaleci < k.enAzKaleci) {
      hatalar.push(`${takim.ad} kalecisiz kalır (${kaleci}).`);
    }
    if (kaleci > k.enCokKaleci) {
      hatalar.push(`${takim.ad} ${kaleci} kaleciye çıkar, sınır ${k.enCokKaleci}.`);
    }
    if (Number(k.enCokAyniUlkeden) > 0) {   // DENETIM 11: sinirdan coksa ve takasla ARTIYORSA ret (eskiden asmis kadro takas yapabilsin)
      const gorulen = new Set();
      for (const o of kadro) { const u = ulkeAnahtari(o.ulke); if (!u || gorulen.has(u)) continue; gorulen.add(u); const n = ulkeSayisi(kadro, u); if (n > k.enCokAyniUlkeden && n > ulkeSayisi(takim.kadro, u)) hatalar.push(`${takim.ad}: ${ulkeAdi(u)} ülkesinden ${n} oyuncu olur, sınır ${k.enCokAyniUlkeden}.`); }
    }
    if (k.enCokAyniKulupten > 0) {
      const say = kulupSayimi(kadro);   /* TEK KAPI (ulke.js, 7 Ara): kulubu bos kurgu genc sayilmaz */
      for (const kulup of Object.keys(say)) {
        if (say[kulup] > k.enCokAyniKulupten) {
          hatalar.push(`${takim.ad}: ${kulup} kulübünden ${say[kulup]} oyuncu olur, `
                     + `sınır ${k.enCokAyniKulupten}.`);
        }
      }
    }
  }
  return hatalar;
}

function sonrakiKadro(takim, cikanlar, girenler) {
  const cikan = new Set(cikanlar.map(o => o.id));
  const kalan = takim.kadro.filter(o => !cikan.has(o.id));
  return kalan.concat(girenler);
}

/* ───────────────────────────────────────────────────────────────────
   TEK DEGER ISLEVI — 24 Kas 2026 (gece), 8097'de kirmizi gosterildi.
   NE YANLISTI: ekran teklifi FIYAT egrisiyle (fiyat = 2^((r-60)/6)),
   yapay taraf ise (reyting-55)^1,6 puanla olcuyordu; nakdin her birimi
   1,4 puan. 10.000 rastgele teklifte ekranin "Dengeli gorunuyor" dedigi
   2.941 tekliften 2.388'ini (%81) yapay reddetti, 2.031'ine "cok dusuk,
   yakinindan bile gecmiyor" dedi. 80+ oyuncuya fiyatinin 1,3 kati nakit:
   300 denemede 0 kabul. Ret metni de karsi tarafin alt sinirini
   ("yaklasik N puan daha") veriyordu; zar teklif.id'den (secim sirasi ve
   ham nakit metni) atildigi icin ayni paket yeniden denenince yeni zar.
   SIMDI: ekran ve yapay AYNI olcegi kullanir (ekonomi.js fiyat()).
   Yapayin GIZLI payi sinirli (yas, ihtiyac, prim, oynaklik); boylece
   ekranin "dengeli" dedigi teklif hicbir kosulda "cok uzak" olamaz
   (sinir hesabi: 0,92 x 0,92 / 1,261 = 0,67 > 0,60 — sinamada da olculur).
   Degerler TAHMIN (OLCULMEDI): kurallar.transfer.degerlendirme ile ezilir.
   ─────────────────────────────────────────────────────────────────── */
export const VARSAYILAN_DEGERLENDIRME = {
  prim: 1.05,             // yapay piyasa degerinin biraz ustunu ister
  oynaklik: 0.08,         // esik +-%4 oynar (tohum ICERIKTEN, nakitten bagimsiz)
  gencYas: 23, gencCarpan: 1.05,
  yasliYas: 32, yasliCarpan: 0.92,
  ihtiyacTavan: 0.10,     // zayif bolgeye gelen oyuncu en cok %10 fazla
  fazlaOyuncuOrani: 0.6,  // fazladan alinan oyuncular %60 sayilir (ACIK kural)
  // K6: yapay takim bir grubu bu sayinin ALTINA dusuren takasi kabul etmez.
  // Olculdu: 8 yapay kadronun 8'i 2 KL / 9 DEF / 4 OS / 3 FOR (kanatlar FOR grubunda).
  // OS 4 olsaydi yapay hic orta saha satamazdi; her gruptan BIR satisa izin, tuketmeye yok.
  grupEnAz: { DEF: 4, OS: 3, FOR: 2 },
  dengeAlt: 0.92,         // ekran: verdigim/aldigim 0,92-1,15 arasi "dengeli"
  dengeUst: 1.15,
  kademe: { cokYakin: 0.95, yakin: 0.85, uzak: 0.60 },
};

function degerlendirmeAyari(kurallar) {
  const u = (kurallar && kurallar.transfer && kurallar.transfer.degerlendirme) || {};
  const d = Object.assign({}, VARSAYILAN_DEGERLENDIRME, u);
  d.kademe = Object.assign({}, VARSAYILAN_DEGERLENDIRME.kademe, u.kademe || {});
  d.grupEnAz = Object.assign({}, VARSAYILAN_DEGERLENDIRME.grupEnAz, u.grupEnAz || {});
  return d;
}

/** Liste degerleri: karsi yondan gelen sayidan FAZLA oyuncu, en ucuzdan baslayip oranla sayilir. */
function listeDegeri(liste, karsiSayi, e, oran, birimDeger) {
  const v = (liste || []).map(o => birimDeger ? birimDeger(o) : fiyat(o, e)).sort((a, b) => b - a);
  // Yalniz TAKASTA: karsi yondan hic oyuncu gelmiyorsa (saf nakit) indirim yok,
  // yoksa ikisini ayri satmak birlikte satmaktan karli olurdu.
  const tam = karsiSayi > 0 ? karsiSayi : Infinity;
  let toplam = 0, indirim = 0;
  v.forEach((x, i) => {
    if (i < tam) toplam += x;
    else { toplam += x * oran; indirim += x * (1 - oran); }
  });
  return { toplam, indirim };
}

const y2 = x => Math.round(x * 100) / 100;

/**
 * SAGLIK KATSAYISI — K4 (24 Kas 2026 gece, denetim + 8097 kirmizi 40/40):
 * sakat ya da cezali oyuncu saglam fiyatina satiliyordu; sakatlik ve ceza
 * defterleri oyuncu kimligine bagli, yani yeni takima GIDIYOR.
 * kat = 1 - min(1, (sakat hafta + ceza maci) / kalan hafta). Herkese acik
 * bilgi: ekran da ayni katsayiyla gosterir. lig yoksa 1.
 */
export function saglikKatsayisi(o, lig) {
  if (!lig || !o) return 1;
  const sakat = sakatlikKalanHafta(lig, o.id);
  const cd = ((lig.cezaDefteri) || {})[o.id];
  const ceza = cd && Number(cd.kalanMac) > 0 ? Number(cd.kalanMac) : 0;
  if (!sakat && !ceza) return 1;
  const toplamHafta = Array.isArray(lig.fikstur) && lig.fikstur.length ? lig.fikstur.length : 14;
  const kalan = Math.max(1, toplamHafta - (Number(lig.oynananHafta) || 0));
  return Math.max(0, 1 - Math.min(1, (sakat + ceza) / kalan));
}

/**
 * KAMU (piyasa) dengesi — teklif EDENIN gozuyle. Ekran bunu gosterir,
 * yapay da ayni sayilardan baslar. Gizli bilgi icermez.
 * @returns {{verdigim:number, aldigim:number, fark:number, oran:number|null,
 *   durum:'dengeli'|'lehte'|'aleyhte', indirimVerilen:number, indirimIstenen:number}}
 */
export function piyasaDengesi(teklif, kurallar, lig) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const d = degerlendirmeAyari(kurallar);
  const birim = o => fiyat(o, e) * saglikKatsayisi(o, lig);   // K4: sakat/cezali eksik sayilir
  const ver = listeDegeri(teklif.verilen, (teklif.istenen || []).length, e, d.fazlaOyuncuOrani, birim);
  const al = listeDegeri(teklif.istenen, (teklif.verilen || []).length, e, d.fazlaOyuncuOrani, birim);
  const nakit = Number(teklif.nakit) || 0;
  /* Yapayin tabaninin AYNASI (yapayHesap): karsi tarafa odedigim nakit ona
     vergi SONRASI net gecer; onun odedigi nakit ondan tam cikar. */
  const vOran = Number(e && e.transferVergisi) || 0;
  const verdigim = ver.toplam + Math.max(0, nakit) * (1 - vOran);
  const aldigim = al.toplam + Math.max(0, -nakit);
  const oran = aldigim > 0 ? verdigim / aldigim : null;
  let durum;
  if (oran === null) durum = verdigim > 0 ? 'aleyhte' : 'dengeli';
  else if (oran < d.dengeAlt) durum = 'lehte';
  else if (oran > d.dengeUst) durum = 'aleyhte';
  else durum = 'dengeli';
  return { verdigim: y2(verdigim), aldigim: y2(aldigim), fark: y2(aldigim - verdigim),
    oran: oran === null ? null : Math.round(oran * 1000) / 1000, durum,
    indirimVerilen: y2(ver.indirim), indirimIstenen: y2(al.indirim), fazlaOran: d.fazlaOyuncuOrani,
    // K4: sakat/cezali oyuncunun ham fiyatindan dusulen kisim (ekran ayri satirda gosterir)
    saglikVerilen: y2((teklif.verilen || []).reduce((t, o) => t + fiyat(o, e) * (1 - saglikKatsayisi(o, lig)), 0)),
    saglikIstenen: y2((teklif.istenen || []).reduce((t, o) => t + fiyat(o, e) * (1 - saglikKatsayisi(o, lig)), 0)) };
}

/** Teklifin ICERIK anahtari: secim sirasi, nakit yazimi ve teklif.id zari degistirmez. */
export function teklifIcerikAnahtari(teklif, lig) {
  const idler = l => (l || []).map(o => String(o && o.id)).sort().join(',');
  return ['deg-v1', teklif.kimden, teklif.kime, idler(teklif.verilen), idler(teklif.istenen),
    Number(lig && lig.oynananHafta) || 0].join('|');
}

const KADEME_METNI = {
  cokYakin: 'Çok yaklaştın; küçük bir iyileştirme yeter.',
  yakin: 'Yakın ama yetmiyor.',
  uzak: 'Teklif yetersiz, karşı taraf epey uzak görüyor.',
  cokUzak: 'Bu teklif çok düşük, yakınından bile geçmiyor.',
};

/**
 * Karsi tarafin (yapay) cevabi. Piyasa degerinden baslar; GIZLI payi
 * yas, bolge ihtiyaci, prim ve icerikten tohumlu oynakliktir.
 * Ret metni SAYI vermez, 4 kademeden birini soyler.
 */
export function teklifiDegerlendir(teklif, lig, kurallar) {
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!alan) return { kabul: false, sebep: 'Takım yok.' };

  const hatalar = teklifiDenetle(teklif, lig, kurallar);
  if (hatalar.length) {
    return { kabul: false, sebep: hatalar[0], kuralHatasi: true };
  }
  /* K6 (24 Kas gece): yapay takim bir mevki grubunu asgarinin ALTINA dusuren
     takasi kabul etmez (zaten altindaysa daha da dusurmez). Kademeli takasla
     rakibi forvetsiz birakma yolu kapanir. Metin sayi vermez. */
  const engel = yapayKadroEngeli(teklif, lig, kurallar);
  if (engel) return { kabul: false, kademe: 'kadro', sebep: engel };
  const h = yapayHesap(teklif, lig, kurallar);
  const { oran, skor } = h;
  if (oran >= 1) return { kabul: true, sebep: 'Teklif kabul edildi.', skor, kademe: 'kabul' };
  const kademe = kademeBul(oran, degerlendirmeAyari(kurallar));
  return { kabul: false, skor, kademe, sebep: KADEME_METNI[kademe] };
}

/** K6 kurali TEK yerde: yapay takim bir mevki grubunu asgarinin altina dusuren
    takasi kabul etmez. Tek atislik degerlendirme ve pazarlik ikisi de cagirir.
    @returns {string|null} ret sebebi ya da null */
export function yapayKadroEngeli(teklif, lig, kurallar) {
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!alan) return null;
  const dK = degerlendirmeAyari(kurallar);
  const yeniAlan = sonrakiKadro(alan, teklif.istenen || [], teklif.verilen || []);
  const grupSay = (kadro, g) => kadro.filter(o => mevkiGrubu(o.mevki) === g).length;
  for (const g of Object.keys(dK.grupEnAz || {})) {
    const once = grupSay(alan.kadro, g), sonra = grupSay(yeniAlan, g);
    if (sonra < once && sonra < (Number(dK.grupEnAz[g]) || 0)) {
      const hat = { DEF: 'savunma hattımı', OS: 'orta sahamı', FOR: 'forvet hattımı' }[g] || 'kadromu';
      return 'Bu takas ' + hat + ' boşaltır; kabul edemem.';
    }
  }
  return null;
}

/** Orandan (gelen / istenen) ret kademesi. Pazarlik da ayni esikleri kullanir. */
export function kademeBul(oran, d) {
  const k = (d && d.kademe) || VARSAYILAN_DEGERLENDIRME.kademe;
  return oran >= k.cokYakin ? 'cokYakin' : (oran >= k.yakin ? 'yakin' : (oran >= k.uzak ? 'uzak' : 'cokUzak'));
}
export { KADEME_METNI };

/**
 * Yapay tarafin TEK hesabi (degerlendirme ve pazarlik ayni yerden okur).
 * gelen = aldigi oyuncularin oznel degeri + aldigi nakit;
 * giden = verdigi oyuncularin oznel degeri + odedigi nakit;
 * istek = giden x prim x oynaklik (yapayin KABUL TABANI).
 * @returns {{gelen:number, giden:number, istek:number, oran:number, skor:number}}
 */
export function yapayHesap(teklif, lig, kurallar) {
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const d = degerlendirmeAyari(kurallar);
  const ihtiyac = alan ? bolgeIhtiyaci(alan, kurallar) : {};
  const oznel = o => {
    const yas = Number(o.yas) || 26;
    const yc = yas <= d.gencYas ? d.gencCarpan : (yas >= d.yasliYas ? d.yasliCarpan : 1);
    const ih = Math.max(0, Math.min(0.6, ihtiyac[mevkiGrubu(o.mevki)] || 0)) / 0.6;
    return fiyat(o, e) * yc * (1 + d.ihtiyacTavan * ih) * saglikKatsayisi(o, lig);
  };
  // alanin aldigi = teklif.verilen, verdigi = teklif.istenen
  const aldigi = listeDegeri(teklif.verilen, (teklif.istenen || []).length, e, d.fazlaOyuncuOrani, oznel).toplam;
  const verdigi = listeDegeri(teklif.istenen, (teklif.verilen || []).length, e, d.fazlaOyuncuOrani, oznel).toplam;
  const nakit = Number(teklif.nakit) || 0;
  /* K2 (24 Kas gece): yapay ALDIGI nakdi vergi SONRASI net sayar (vergiyi
     parayi alan oder); odedigi nakit tam cikar. Eski olcekte 1 birim nakit
     1,4 puandi, oyuncunun her birimi 22-24 puan: yapay kasasi eksi nakitle
     birkac tikta bosaltiliyordu. */
  const vOran = Number(e && e.transferVergisi) || 0;
  const gelen = aldigi + Math.max(0, nakit) * (1 - vOran);
  const giden = verdigi + Math.max(0, -nakit);
  const rast = uretec(tohumla(teklifIcerikAnahtari(teklif, lig)));
  const istek = giden * d.prim * (1 + (rast() - 0.5) * d.oynaklik);
  const oran = istek > 0 ? gelen / istek : (gelen > 0 ? Infinity : 0);
  const skor = Number.isFinite(oran) ? Math.round(oran * 100) : 999;
  return { gelen, giden, istek, oran, skor };
}

/** Takimin hangi bolgede zayif oldugunu 0-0.6 arasi agirlikla dondurur. */
function bolgeIhtiyaci(takim, kurallar) {
  const onbir = ilkOnbir(takim.kadro, kurallar.kadro.ilkOnbir);
  const g = takimGucu(onbir, kurallar.simulasyon);
  const ort = (g.hucum + g.orta + g.defans) / 3;
  const agirlik = x => Math.max(0, Math.min(0.6, (ort - x) / 100));
  return {
    FOR: agirlik(g.hucum),
    OS: agirlik(g.orta),
    DEF: agirlik(g.defans),
    KL: agirlik(g.kaleci),
  };
}

/**
 * Kabul edilen teklifi uygular: kadrolar ve nakit yer degistirir.
 *
 * NE YANLISTI (olculdu 12 Kas 2026): `kurallar` BIR PARAMETRE DEGILDI ve
 * bu dosyada hic tanimli degildi, ama asagida nakitDenetle(..., kurallar)
 * diye kullaniliyordu -> her kabulde ReferenceError. Ustelik hata, iki
 * kadro ZATEN degistirildikten SONRA atiliyordu: oyuncular el degistiriyor,
 * para HIC islemiyor, vergi kesilmiyor, lig havuzu artmiyor ve transfer
 * gecmisine satir yazilmiyor. Yani oyuncu BEDAVAYA gidiyordu.
 * teklifsureci.js:1053 uc argumanla cagiriyordu (dogrusu buydu),
 * uygulama.js:1233 iki argumanla. Imza duzeltildi, cagiran da duzeltildi.
 * @param {object} teklif
 * @param {object} lig
 * @param {object} kurallar
 * @returns {boolean}
 */
export function teklifiUygula(teklif, lig, kurallar) {
  const veren = lig.takimlar.find(x => x.id === teklif.kimden);
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!veren || !alan) return false;

  // Nakitin bir kısmı vergi olarak kesilir: al-sat döngüsünden para
  // kazanmak kapansın. Vergi yok edilmez, lig havuzuna gider.
  /* KUSUR, olculdu 23 Kas 2026 (transfer arastirmasi buldu, 8097'de kirmizi
     gosterildi): vergi kadrolar DEGISTIKTEN SONRA, verenin YENI kadrosuyla
     hesaplaniyordu. nakitDenetle tavani kadronun haftalik maasina bagli;
     pahali oyuncusunu veren takimin tavani duser, tavan asilinca donuste
     `vergi` hic yoktu ve `|| 0` sessizce 0 yaziyordu. Ornek: denetim eski
     kadroyla gecti (tavan 7,04 >= 4,95), uygulama yeni kadroyla (2,86) ->
     0,5 olmasi gereken vergi 0 kesildi. Artik vergi DENETIMLE AYNI kadroyla
     ve kadrolar degismeden ONCE hesaplanir.
     IKINCI KUSUR: vergi hep `alan`dan dusuyordu; nakit eksiyken (alan para
     oduyorken) parayi ODEYEN ayrica vergi de oduyordu. Vergiyi her zaman
     parayi ALAN taraf oder (para korunumu ikisinde de 0, yalniz yuk dogru yerde). */
  // Ekonomi kapaliyken para TASINMAZ (denetimi atlayan yollar icin de).
  const ekonomiAcik = !!(kurallar && kurallar.ekonomi && kurallar.ekonomi.acik);
  const nakit = ekonomiAcik ? (Number(teklif.nakit) || 0) : 0;
  const hesap = nakitDenetle(nakit, nakit < 0 ? alan.kadro : veren.kadro, kurallar);
  const vergi = hesap.tamam ? (hesap.vergi || 0)
    : Math.round(Math.abs(nakit) * (Number(kurallar.ekonomi && kurallar.ekonomi.transferVergisi) || 0) * 100) / 100;

  /* KATILIM HAFTASI (23 Kas gece, 8097'de kirmizi): moral penceresi oyuncunun
     kulube katildigi haftadan baslar. Yazilmazsa yeni gelen, yeni takiminin
     HIC OYNAMADIGI eski maclariyla olculuyordu (64,5 -> geldigi an 57,5).
     Oyuncu KOPYALANIR: teklif nesnesindeki eski nesne degismez. */
  const katilim = (Number(lig.oynananHafta) || 0) + 1;
  /* KISISEL SARTLAR KULUBE AITTIR (24 Kas 2026, denetim: ayni hafta yeniden satilan oyuncunun katilis haftasi
     degismiyordu, maas zammi ALICI kulube geciyordu). Kulup degisince zam ve soz dusurulur; yeni kulup kendi
     sartini (ikna panelinde) yeniden yazar. */
  const katil = liste => (liste || []).map(o => { const k = Object.assign({}, o, { katildigiHafta: katilim, katildigiSezon: lig.sezon || null });
    delete k.maasZammi; delete k.soz; delete k.sozlesme;   /* 22 Ara (denetim S1): sözleşme de kulübe aittir; yeni kulüpte yeni sözleşme (sozlesmeHazirla) */
    /* KATILIS ANI (24 Kas 2026, 'benim buldugum oyuncu' karti): o anki reyting ve deger saklanir; sonraki gelisim bununla karsilastirilir. */
    k.katilisReyting = Number(o.reyting) || null; k.katilisYasi = Number(o.yas) || null; k.katilisDegeri = Math.round(fiyat(o, (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI) * 100) / 100;
    return k; });
  veren.kadro = sonrakiKadro(veren, teklif.verilen, katil(teklif.istenen));
  alan.kadro = sonrakiKadro(alan, teklif.istenen, katil(teklif.verilen));

  const parayiAlan = nakit >= 0 ? alan : veren;
  veren.kasa = Math.round(((Number(veren.kasa) || 0) - nakit) * 1000) / 1000;
  alan.kasa = Math.round(((Number(alan.kasa) || 0) + nakit) * 1000) / 1000;
  parayiAlan.kasa = Math.round(((Number(parayiAlan.kasa) || 0) - vergi) * 1000) / 1000;
  lig.ligHavuzu = Math.round(((Number(lig.ligHavuzu) || 0) + vergi) * 1000) / 1000;

  lig.transferler = lig.transferler || [];
  lig.transferler.push({
    /* `hafta` = OYNANAN hafta sayisi, yani transferin yapildigi anda
       GERIDE kalan hafta. Ekran bunu "N. hafta" diye yaziyordu ve
       iki yerde yaniltiyordu:
         - sezon basinda yapilan transfer "0. hafta" cikiyordu; boyle
           bir hafta yok.
         - 5 hafta oynanmisken yapilan transfer "5. hafta" cikiyordu,
           oysa oyuncu 6. haftada oynayacak.
       Alan adi ve anlami degistirilmedi (eski kayitlar bozulmasin);
       yanina transferin GECERLI OLACAGI hafta yaziliyor. */
    hafta: lig.oynananHafta,
    sezon: lig.sezon || null,   // T6 (24 Kas): yeni sezonda eski kayitlar "4. hafta" gibi gorunmesin
    etkiHafta: (Number(lig.oynananHafta) || 0) + 1,
    toplamHafta: Array.isArray(lig.fikstur) ? lig.fikstur.length : null,
    kimden: veren.ad, kime: alan.ad,
    giden: teklif.verilen.map(o => o.ad),
    gelen: teklif.istenen.map(o => o.ad),
    // Kimlikler (23 Kas): ad tek basina ayirt etmez (ayni adli iki oyuncu/takim).
    kimdenId: veren.id, kimeId: alan.id,
    gidenId: teklif.verilen.map(o => o.id),
    gelenId: teklif.istenen.map(o => o.id),
    nakit, vergi,
    /* Ö-40: takas ANINDAKI piyasa degeri (inceleme kuyrugu bununla olcer; sonradan degisen reyting karistirmaz). */
    degerVerilen: Math.round(teklif.verilen.reduce((a, o) => a + fiyat(o, (kurallar || {}).ekonomi || VARSAYILAN_EKONOMI), 0) * 1000) / 1000,
    degerIstenen: Math.round(teklif.istenen.reduce((a, o) => a + fiyat(o, (kurallar || {}).ekonomi || VARSAYILAN_EKONOMI), 0) * 1000) / 1000,
  });
  return true;
}


/**
 * KASA ETKISI — ekran (ozet, onay) ile teklifiUygula AYNI hesabi kullanir.
 * S2 (24 Kas gece, denetim): eksi nakitte vergiyi parayi alan (teklifi
 * yapan) oder; ekran bunu hic gostermiyordu — "10 alacaksin" deyip kasaya 9
 * giriyordu. Bu islev teklifiUygula'nin vergi ve yon kurallarini birebir
 * izler; degistirilirse ikisi birlikte degisir (sinama denetler).
 * @returns {{nakit:number, vergi:number, vergiyiOdeyen:'veren'|'alan'|null,
 *   veren:{once:number, sonra:number}, alan:{once:number, sonra:number}}}
 */
export function transferKasaEtkisi(teklif, lig, kurallar) {
  const veren = lig.takimlar.find(x => x.id === teklif.kimden);
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  const ekonomiAcik = !!(kurallar && kurallar.ekonomi && kurallar.ekonomi.acik);
  const nakit = ekonomiAcik ? (Number(teklif.nakit) || 0) : 0;
  const hesap = nakitDenetle(nakit, nakit < 0 ? (alan && alan.kadro) : (veren && veren.kadro), kurallar);
  const vergi = !nakit ? 0 : (hesap.tamam ? (hesap.vergi || 0)
    : Math.round(Math.abs(nakit) * (Number(kurallar.ekonomi && kurallar.ekonomi.transferVergisi) || 0) * 100) / 100);
  const r3 = x => Math.round(x * 1000) / 1000;
  const vk = Number(veren && veren.kasa) || 0, ak = Number(alan && alan.kasa) || 0;
  const vergiyiOdeyen = !nakit ? null : (nakit > 0 ? 'alan' : 'veren');
  return {
    nakit, vergi, vergiyiOdeyen,
    veren: { once: r3(vk), sonra: r3(vk - nakit - (vergiyiOdeyen === 'veren' ? vergi : 0)) },
    alan: { once: r3(ak), sonra: r3(ak + nakit - (vergiyiOdeyen === 'alan' ? vergi : 0)) },
  };
}

/* ───────────────────────────────────────────────────────────────────
   SINAMA — 23 Kas 2026. Vergi kadro degismeden ONCE, denetimle ayni
   kadroyla hesaplanir; vergiyi parayi ALAN oder; para korunur.
   Kirmizi gorulen senaryo: pahali oyuncusunu veren takimin yeni kadro
   tavani nakdin altina dusuyordu -> vergi sessizce 0 kesiliyordu.
   ─────────────────────────────────────────────────────────────────── */
export function transferSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = {
    kadro: { toplam: 18, ilkOnbir: 11, enAzKaleci: 1, enCokKaleci: 2, enCokAyniKulupten: 3 },
    transfer: { acik: true },
    ekonomi: Object.assign({}, VARSAYILAN_EKONOMI, { acik: true }),
  };
  const oy = (id, r, deger, mevki) => ({ id, ad: 'O' + id, reyting: r, deger, mevki: mevki || 'OS', kulup: 'K' + id, yas: 26 });
  const temel = i => Array.from({ length: 16 }, (_, j) => oy(i * 100 + j, 60, 1, j === 0 ? 'KL' : 'OS'));
  const senaryo = isaret => {
    const yildiz = oy(9001, 90, 120, 'FOR'), ucuz = oy(9002, 70, 2, 'FOR');
    const lig = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
      { id: 'a', ad: 'Veren', kasa: 500, kadro: temel(1).concat([yildiz]) },
      { id: 'b', ad: 'Alan', kasa: 500, kadro: temel(2).concat([ucuz]) }] };
    const oran = Number(kur.ekonomi.transferTavaniOrani) || 10;
    const eski = haftalikMaas(lig.takimlar[0].kadro, kur.ekonomi) * oran;
    const yeni = haftalikMaas(lig.takimlar[0].kadro.filter(o => o.id !== 9001).concat([ucuz]), kur.ekonomi) * oran;
    const nakit = isaret * Math.round(((eski + yeni) / 2) * 100) / 100;
    const teklif = { id: 'sinama', kimden: 'a', kime: 'b', verilen: [yildiz], istenen: [ucuz], nakit };
    const once = lig.takimlar[0].kasa + lig.takimlar[1].kasa + lig.ligHavuzu;
    const hata = teklifiDenetle(teklif, lig, kur);
    teklifiUygula(teklif, lig, kur);
    const sonra = lig.takimlar[0].kasa + lig.takimlar[1].kasa + lig.ligHavuzu;
    const beklenen = Math.round(Math.abs(nakit) * (Number(kur.ekonomi.transferVergisi) || 0) * 100) / 100;
    return { eski, yeni, nakit, hata, vergi: lig.transferler[0].vergi, beklenen, lig, fark: Math.round((sonra - once) * 1000) / 1000 };
  };
  const p = senaryo(1);
  ok('senaryo gercekten tavan arasinda (yeni < nakit <= eski)', p.yeni < p.nakit && p.nakit <= p.eski,
     'yeni ' + p.yeni.toFixed(2) + ' < ' + p.nakit + ' <= eski ' + p.eski.toFixed(2));
  ok('denetim teklifi geciriyor', p.hata.length === 0, p.hata.join('; ') || 'gecti');
  ok('vergi 0 KESILMIYOR (eski kadroyla hesap)', p.vergi === p.beklenen && p.vergi > 0, p.vergi + ' / beklenen ' + p.beklenen);
  ok('para korunur (kasalar + havuz)', p.fark === 0, String(p.fark));
  ok('vergiyi parayi alan oder (nakit artiyken alan)', Math.abs(p.lig.takimlar[1].kasa - (500 + p.nakit - p.vergi)) < 0.001,
     String(p.lig.takimlar[1].kasa));
  const n = senaryo(-1);
  ok('nakit eksiyken vergiyi veren (parayi alan) oder', Math.abs(n.lig.takimlar[0].kasa - (500 - n.nakit - n.vergi)) < 0.001
     && Math.abs(n.lig.takimlar[1].kasa - (500 + n.nakit)) < 0.001,
     'veren ' + n.lig.takimlar[0].kasa + ' alan ' + n.lig.takimlar[1].kasa);
  ok('nakit eksiyken de para korunur', n.fark === 0, String(n.fark));

  /* (b) ODEYEN TARAFIN KASASI — nakit eksiyken parayi ALAN oder; denetim
     eskiden yalniz `nakit > 0` iken VEREN'e bakiyordu, alan kasasi 1 iken
     "bana 2 ver" teklifi geciyor ve alani eksiye dusuruyordu. */
  const yoksul = () => {
    const lig = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
      { id: 'a', ad: 'Veren', kasa: 500, kadro: temel(1) },
      { id: 'b', ad: 'Alan', kasa: 1, kadro: temel(2) }] };
    const teklif = { id: 'yoksul', kimden: 'a', kime: 'b', verilen: [lig.takimlar[0].kadro[5]], istenen: [], nakit: -2 };
    return { lig, teklif, hata: teklifiDenetle(teklif, lig, kur) };
  };
  const y = yoksul();
  ok('nakit eksi + alanin kasasi yetmez -> denetim REDDEDER', y.hata.some(h => /Alan kasas/.test(h)), y.hata.join('; ') || 'gecti');

  /* (d) EKONOMI KAPALIYKEN NAKIT — nakitDenetle kapaliyken erken donuyor,
     kasa denetimi de `e.acik` kosullu; ama teklifiUygula kasalari kosulsuz
     oynatiyordu: ekonomi kapaliyken 5 yazan teklif 5 tasiyordu. */
  const kapali = Object.assign({}, kur, { ekonomi: Object.assign({}, kur.ekonomi, { acik: false }) });
  const lk = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
    { id: 'a', ad: 'Veren', kasa: 50, kadro: temel(1) },
    { id: 'b', ad: 'Alan', kasa: 50, kadro: temel(2) }] };
  const tk = { id: 'kapali', kimden: 'a', kime: 'b', verilen: [lk.takimlar[0].kadro[5]], istenen: [], nakit: 5 };
  const hk = teklifiDenetle(tk, lk, kapali);
  ok('ekonomi kapaliyken nakitli teklif REDDEDILIR ve sebebi soylenir', hk.some(h => /Ekonomi kapal/.test(h)), hk.join('; ') || 'gecti');
  teklifiUygula(tk, lk, kapali);
  ok('ekonomi kapaliyken uygulama parayi TASIMAZ (denetimi atlayan yol)', lk.takimlar[0].kasa === 50 && lk.takimlar[1].kasa === 50
     && lk.transferler[0].nakit === 0, 'veren ' + lk.takimlar[0].kasa + ' alan ' + lk.takimlar[1].kasa);

  /* T2 (24 Kas gece, denetim): eksi nakitte parayi ALAN oder ama tavan VERENIN
     maasindan hesaplaniyordu. Zengin veren, yoksul alandan tavaninin cok
     ustunde nakit isteyebiliyordu. */
  const zenginK = Array.from({ length: 16 }, (_, j) => oy(5000 + j, 88, 60, j === 0 ? 'KL' : 'OS'));
  const yoksulK = Array.from({ length: 16 }, (_, j) => oy(6000 + j, 62, 1, j === 0 ? 'KL' : 'OS'));
  const ligT2 = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
    { id: 'z', ad: 'Zengin', kasa: 9999, kadro: zenginK }, { id: 'y', ad: 'Yoksul', kasa: 9999, kadro: yoksulK }] };
  const tavanY = haftalikMaas(yoksulK, kur.ekonomi) * (Number(kur.ekonomi.transferTavaniOrani) || 10);
  const tavanZ = haftalikMaas(zenginK, kur.ekonomi) * (Number(kur.ekonomi.transferTavaniOrani) || 10);
  const istekT2 = -Math.round(((tavanY + tavanZ) / 2) * 100) / 100;   // yoksulun tavanini asar, zenginin asmaz
  const hT2 = teklifiDenetle({ id: 't2', kimden: 'z', kime: 'y', verilen: [zenginK[3]], istenen: [], nakit: istekT2 }, ligT2, kur);
  ok('eksi nakitte tavan ODEYENIN maasindan (yoksuldan tavanini asan para istenemez)', tavanY < -istekT2 && -istekT2 < tavanZ
     && hT2.some(h => /Nakit sınırı/.test(h)), 'tavan yoksul ' + tavanY.toFixed(2) + ' zengin ' + tavanZ.toFixed(2)
     + ' istek ' + istekT2 + ' -> ' + (hT2.join('; ') || 'gecti'));

  /* S2: ekranin kasa etkisi = teklifiUygula'nin gercek etkisi (iki yonde). */
  for (const isaret of [1, -1]) {
    const ligS = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
      { id: 'a', ad: 'A', kasa: 500, kadro: temel(31) }, { id: 'b', ad: 'B', kasa: 500, kadro: temel(32) }] };
    const tS = { id: 's2', kimden: 'a', kime: 'b', verilen: [ligS.takimlar[0].kadro[4]], istenen: [ligS.takimlar[1].kadro[5]], nakit: isaret * 0.5 };
    const tahmin = transferKasaEtkisi(tS, ligS, kur);
    teklifiUygula(tS, ligS, kur);
    ok('ekranin kasa etkisi = motorun uyguladigi (nakit ' + (isaret > 0 ? 'arti' : 'eksi') + ')',
       Math.abs(tahmin.veren.sonra - ligS.takimlar[0].kasa) < 0.001 && Math.abs(tahmin.alan.sonra - ligS.takimlar[1].kasa) < 0.001
       && tahmin.vergi > 0, JSON.stringify(tahmin) + ' gercek ' + ligS.takimlar[0].kasa + '/' + ligS.takimlar[1].kasa);
  }

  /* E1 (24 Kas gece, denetim): borc seridi "Transfer kilidi · Transfer ve draft
     kapandi" yaziyor, ama nakitsiz takas KABUL ile geciyordu. Kademe 2 ve ustunde
     takas reddedilir (iki taraf icin de). */
  const ligE1 = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
    { id: 'a', ad: 'Borclu', kasa: -500, kadro: temel(41) }, { id: 'b', ad: 'Temiz', kasa: 50, kadro: temel(42) }] };
  const hE1 = teklifiDenetle({ id: 'e1', kimden: 'a', kime: 'b', verilen: [ligE1.takimlar[0].kadro[4]], istenen: [ligE1.takimlar[1].kadro[5]], nakit: 0 }, ligE1, kur);
  ok('E1: borc kademesi 2+ iken takas reddedilir (ekranin "transfer kilidi" vaadi)', hE1.some(h => /Transfer kilidi/.test(h)), hE1.join('; ') || 'gecti');

  /* (e)(f) KATILIM HAFTASI + KIMLIK — 23 Kas 2026 gece, 8097'de kirmizi:
     Formose Mendy rakipteyken moral 64,5; bana geldigi AN (benim icin tek mac
     oynamadan) 57,5 — benim 5 eski macimla olculuyordu (pencereMac 5).
     Transfer kaydi da yalniz ad sakliyordu. */
  const p2 = senaryo(1);
  const gelenV = p2.lig.takimlar[0].kadro.find(o => o.id === 9002);
  const gelenA = p2.lig.takimlar[1].kadro.find(o => o.id === 9001);
  ok('takasta iki yone de katildigiHafta = oynanan + 1', !!gelenV && !!gelenA && gelenV.katildigiHafta === 4 && gelenA.katildigiHafta === 4,
     (gelenV && gelenV.katildigiHafta) + ' / ' + (gelenA && gelenA.katildigiHafta));
  const kay = p2.lig.transferler[0];
  ok('transfer kaydi takim ve oyuncu KIMLIGI saklar', kay.kimdenId === 'a' && kay.kimeId === 'b'
     && JSON.stringify(kay.gidenId) === '[9001]' && JSON.stringify(kay.gelenId) === '[9002]', JSON.stringify(kay));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}

/* ───────────────────────────────────────────────────────────────────
   DEGER SINAMASI — 24 Kas 2026 gece. Tek deger isleviyle ekran ve yapay
   ayni olcekte mi? (ARASTIRMA-TRANSFER.md madde 3-4 olcutleri.)
   ─────────────────────────────────────────────────────────────────── */
export function degerSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const e = Object.assign({}, VARSAYILAN_EKONOMI, { acik: true, transferTavaniOrani: 100000 });
  const kur = { kadro: { toplam: 30, ilkOnbir: 1, enAzKaleci: 0, enCokKaleci: 9, enCokAyniKulupten: 0 },
    transfer: { acik: true }, ekonomi: e };
  const rast = uretec(tohumla('deger-sinama-v1'));
  const MV = ['KL', 'STP', 'OS', 'SNT'];
  let no = 0;
  const oy = () => ({ id: 'v' + (no++), ad: 'V', reyting: 58 + Math.floor(rast() * 34), yas: 19 + Math.floor(rast() * 15),
    mevki: MV[Math.floor(rast() * 4)], kulup: 'K' + no, deger: 1 });
  /* Gercekci kadro yapisi (lig.js uretimi gibi).
     Rastgele mevkili kadro (4 kaleci, 2 forvet) K6 kuralini yapay olarak
     tetikliyordu; olcum kurulumu yaniltmasin. */
  // Gercek yapay kadroyla ayni oranlar (2 KL / 9 DEF / 4 OS / 3 FOR, 16'ya olceklendi: 2/7/4/3).
  const YAPI = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OOS', 'DOS', 'SLK', 'SNT', 'SNT'];
  const kadroUret = () => YAPI.map(m => Object.assign(oy(), { mevki: m }));
  const ligKur = (A, B) => ({ oynananHafta: 2, ligHavuzu: 0, takimlar: [
    { id: 'a', ad: 'A', kasa: 1e7, kadro: A }, { id: 'b', ad: 'B', kasa: 1e7, kadro: B }] });

  let dengeli = 0, dengeliKabul = 0, dengeliCokUzak = 0, sayiliRet = 0, sira = 0, siraFark = 0, monoton = 0, monotonBozuk = 0;
  for (let i = 0; i < 10000; i++) {
    const A = kadroUret(), B = kadroUret();
    const lig = ligKur(A, B);
    const ver = A.filter(() => rast() < 0.1).slice(0, 3), al = B.filter(() => rast() < 0.1).slice(0, 3);
    if (!ver.length && !al.length) continue;
    const pd0 = piyasaDengesi({ verilen: ver, istenen: al, nakit: 0 }, kur);
    const eksik = Math.max(0, pd0.aldigim - pd0.verdigim);
    const nakit = rast() < 0.4 ? 0 : Math.round(eksik * (0.7 + rast() * 0.6) * 10) / 10;
    const t = { id: 'x' + i, kimden: 'a', kime: 'b', verilen: ver, istenen: al, nakit };
    const pd = piyasaDengesi(t, kur);
    const c = teklifiDegerlendir(t, lig, kur);
    if (pd.durum === 'dengeli') { dengeli++; if (c.kabul) dengeliKabul++; if (c.kademe === 'cokUzak') dengeliCokUzak++; }
    // Kural hatasi ("N kaleciye cikar, sinir N") ACIK kuraldir, sayi icerebilir;
    // degerlendirme reddi ise gizli esigi sizdirmamali.
    if (!c.kabul && !c.kuralHatasi && /\d/.test(c.sebep)) sayiliRet++;
    if (i % 5 === 0) {   // sira ve teklif.id degisince ayni cevap
      sira++;
      const c2 = teklifiDegerlendir({ id: 'baska-' + i, kimden: 'a', kime: 'b', verilen: ver.slice().reverse(),
        istenen: al.slice().reverse(), nakit: Number(String(nakit) + '') }, lig, kur);
      if (c2.kabul !== c.kabul || c2.kademe !== c.kademe) siraFark++;
    }
    if (i % 5 === 1 && c.kabul) {   // nakit eklemek kabulu bozmaz
      monoton++;
      const c3 = teklifiDegerlendir(Object.assign({}, t, { nakit: nakit + 1 }), lig, kur);
      if (!c3.kabul) monotonBozuk++;
    }
  }
  ok('ekran "dengeli" dedi, yapay "cok uzak" dedi: 0 olmali', dengeliCokUzak === 0,
     dengeliCokUzak + ' / ' + dengeli + ' dengeli (kabul ' + dengeliKabul + ')');
  ok('"dengeli" tekliflerin anlamli kismi kabul ediliyor (en az %25)', dengeli > 0 && dengeliKabul / dengeli >= 0.25,
     Math.round(100 * dengeliKabul / Math.max(1, dengeli)) + '%');
  ok('degerlendirme reddinde SAYI yok (alt sinir sizmaz)', sayiliRet === 0, String(sayiliRet));
  ok('secim sirasi / teklif.id ayni icerikte cevabi degistirmez (yeniden zar yok)', siraFark === 0, siraFark + ' / ' + sira);
  ok('nakit EKLEMEK kabul edilen teklifi reddettirmez', monotonBozuk === 0, monotonBozuk + ' / ' + monoton);

  // Saf nakitle 80+ oyuncu: fiyatin 1,3 kati yeterli olmali; 0,85 kati bedava olmamali.
  let k13 = 0, k085 = 0, n = 0;
  for (let i = 0; i < 400; i++) {
    const B = kadroUret(), A = kadroUret();
    const hedef = B[2 + Math.floor(rast() * 14)];          // kaleci disi rastgele biri
    hedef.reyting = 80 + Math.floor(rast() * 8);
    const lig = ligKur(A, B);
    const f = fiyat(hedef, e);
    n++;
    if (teklifiDegerlendir({ id: 'n' + i, kimden: 'a', kime: 'b', verilen: [], istenen: [hedef], nakit: y2(f * 1.3) }, lig, kur).kabul) k13++;
    if (teklifiDegerlendir({ id: 'n' + i, kimden: 'a', kime: 'b', verilen: [], istenen: [hedef], nakit: y2(f * 0.85) }, lig, kur).kabul) k085++;
  }
  ok('saf nakitle 80+ oyuncu: fiyatin 1,3 kati ile alinabiliyor (>= %95)', k13 / n >= 0.95, k13 + ' / ' + n);
  ok('saf nakitle 80+ oyuncu: fiyatin 0,85 kati ile cogunlukla alinamiyor (<= %25)', k085 / n <= 0.25, k085 + ' / ' + n);
  /* K2: yapay takim kabul ettigi hicbir teklifte piyasa olceginde belirgin zarar
     etmez (eksi nakit dahil); kasasi bosaltilamaz. */
  let kabulSay = 0, zarar = 0, enKotu = 9;
  for (let i = 0; i < 4000; i++) {
    const A = kadroUret(), B = kadroUret();
    const lig = ligKur(A, B);
    const ver = A.filter(() => rast() < 0.12).slice(0, 2), al = B.filter(() => rast() < 0.08).slice(0, 1);
    if (!ver.length) continue;
    const nakit = -Math.round(rast() * 20 * 10) / 10;           // yapaydan para iste
    const t = { id: 'k2' + i, kimden: 'a', kime: 'b', verilen: ver, istenen: al, nakit };
    const c = teklifiDegerlendir(t, lig, kur);
    if (!c.kabul) continue;
    kabulSay++;
    const aldigi = ver.reduce((s0, o) => s0 + fiyat(o, e), 0);
    const verdigi = al.reduce((s0, o) => s0 + fiyat(o, e), 0) - nakit;
    const r = aldigi / verdigi; enKotu = Math.min(enKotu, r);
    if (r < 0.85) zarar++;
  }
  ok('K2: eksi nakitle yapay takima zararli takas kabul ettirilemez (piyasa olceginde %85 alti 0)', zarar === 0,
     zarar + ' / ' + kabulSay + ' kabul · en kotu oran ' + enKotu.toFixed(3));

  /* K6 (24 Kas gece, denetim): her forvet icin 2 reyting yuksek bir orta saha
     verilince yapay her teklifi ayri ayri kabul ediyor, dort takasta forvetsiz
     kaliyordu. Yapay takim bir mevki grubunu asgarinin ALTINA dusuren takasi
     kabul etmez (zaten altindaysa daha da dusurmez). */
  const kadroK6 = [].concat(
    Array.from({ length: 2 }, () => Object.assign(oy(), { mevki: 'KL' })),
    Array.from({ length: 5 }, () => Object.assign(oy(), { mevki: 'STP', reyting: 66 })),
    Array.from({ length: 5 }, () => Object.assign(oy(), { mevki: 'OS', reyting: 66 })),
    Array.from({ length: 2 }, () => Object.assign(oy(), { mevki: 'SNT', reyting: 70, yas: 27 })));
  const benimK6 = Array.from({ length: 16 }, () => Object.assign(oy(), { mevki: 'OS', reyting: 72, yas: 27 }));
  const ligK6 = ligKur(benimK6, kadroK6);
  const cK6 = teklifiDegerlendir({ id: 'k6', kimden: 'a', kime: 'b', verilen: [benimK6[0]], istenen: [kadroK6[12]], nakit: 0 }, ligK6, kur);
  ok('K6: yapay son forvetlerinden birini (2 -> 1) piyasa degeri yuksek orta sahaya bile VERMEZ', !cK6.kabul && cK6.kademe === 'kadro',
     JSON.stringify({ kabul: cK6.kabul, kademe: cK6.kademe, sebep: cK6.sebep }));

  /* K3 (denetim): uc 75'lik verip rakibin 90'lik yildizini + iki 60'lik yedegini
     isteyen teklif eski puan egrisiyle HER TOHUMDA kabul ediliyordu (16,98 verip
     34,00 almak). Tek deger isleviyle reddedilmeli; her tohumda. */
  let k3Kabul = 0;
  for (let i = 0; i < 50; i++) {
    const A = kadroUret(), B = kadroUret();
    [2, 3, 9].forEach(j => { A[j].reyting = 75; A[j].yas = 27; });
    B[14].reyting = 90; B[14].yas = 27; B[3].reyting = 60; B[10].reyting = 60;
    const lig = ligKur(A, B);
    const c = teklifiDegerlendir({ id: 'k3-' + i, kimden: 'a', kime: 'b', verilen: [A[2], A[3], A[9]],
      istenen: [B[14], B[3], B[10]], nakit: 0 }, lig, kur);
    if (c.kabul) k3Kabul++;
  }
  ok('K3: uc orta oyuncuya (3x75) yildiz + iki yedek (90+60+60) VERILMEZ (50 tohum)', k3Kabul === 0, k3Kabul + ' / 50 kabul');

  /* K4 (denetim): 6 hafta sakat 85'ligi verip saglam 84'luk istemek her tohumda
     KABUL ediliyordu; sakatlik oyuncuyla yeni takima gidiyor. Saglik katsayisi
     iki tarafa da uygulanir (ekran da ayni katsayiyi gosterir). */
  let k4Kabul = 0, k4Saglam = 0;
  for (let i = 0; i < 40; i++) {
    const A = kadroUret(), B = kadroUret();
    A[14].reyting = 85; A[14].yas = 27; B[14].reyting = 84; B[14].yas = 27;
    const lig = ligKur(A, B);
    lig.fikstur = Array.from({ length: 14 }, () => []); lig.oynananHafta = 4;
    const t = { id: 'k4-' + i, kimden: 'a', kime: 'b', verilen: [A[14]], istenen: [B[14]], nakit: 0 };
    if (teklifiDegerlendir(t, lig, kur).kabul) k4Saglam++;          // saglamken kabul edilebilir
    lig.kondisyonDefteri = { oyuncu: { [A[14].id]: { kalanHafta: 6 } } };
    if (teklifiDegerlendir(t, lig, kur).kabul) k4Kabul++;
  }
  ok('K4: 6 hafta sakat 85lik, saglam 84luge takas EDILEMEZ (40 tohum)', k4Kabul === 0,
     k4Kabul + ' / 40 kabul (saglamken ' + k4Saglam + ' / 40)');

  const o92 = { id: 'p92', reyting: 92, yas: 26, mevki: 'SNT' }, o81 = { id: 'p81', reyting: 81, yas: 26, mevki: 'SNT' };
  const pd = piyasaDengesi({ verilen: [o92], istenen: [o81], nakit: 0 }, kur);
  ok('92/81 deger orani ekranda ve fiyat egrisinde ayni', Math.abs(pd.oran - fiyat(o92, e) / fiyat(o81, e)) < 0.01,
     pd.oran + ' / ' + (fiyat(o92, e) / fiyat(o81, e)).toFixed(3));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
