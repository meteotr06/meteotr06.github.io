// WAIVER ve SERBEST OYUNCU HAVUZU
//
// Tek sahiplik kuralinin sezon ici hali. Rakip taramasindan alindi:
//  1. Bir takim oyuncuyu BIRAKIR  -> oyuncu dogrudan serbest olmaz, WAIVER'a duser.
//  2. Waiver penceresinde herkes TALEP yazar (kimi aliyorum, kimi birakiyorum).
//  3. Isleme aninda talepler ONCELIK SIRASINA gore degerlendirilir.
//     Talebi gecen takim kuyrugun SONUNA iner (rolling; ayni islemede de) ya da sira
//     her hafta puan durumunun tersine sifirlanir (haftalikSifirla). 'yok': sira
//     bakilmaz, her oyuncu icin talep yazanlar arasinda kura cekilir.
//  4. Isleme bittikten sonra kalanlar SERBEST olur: ilk gelen alir, aninda.
//
// Boylece en iyi serbest oyuncuyu "en hizli tiklayan" degil, "sirasi gelen" alir.

import { ulkeSiniri, kulupSiniri, eskiOyuncuEngeli } from './ulke.js?v=1797972897';
import { mevkiGrubu } from './veri.js?v=1797972897';
import { harcanabilirKasa } from './sezonprimi.js?v=1797972897';
import { borcDurumu } from './borc.js?v=1797972897';
import { tohumla, uretec } from './simulasyon.js?v=1797972897';
import { serbestAlisFiyati, serbestSatisFiyati } from './ekonomi.js?v=1797972897';

/* TURKCE SAYI (24 Kas): '46.4' Turkcede binlik ayraci gibi okunur; ondalik VIRGUL. */
const virgul = x => String(Math.round((Number(x) || 0) * 1000) / 1000).replace('.', ',');   // ret sebebi TAM yazilir: yuvarlaninca iki sayi esit gorunuyordu

/** Ligdeki butun kadrolardaki oyuncu kimlikleri. */
/* T1 (24 Kas 2026 gece, denetim + 8097 kirmizi 23/24): tek dunya kapisi yalniz
   KENDI ligine bakiyordu; dunyadaki oteki liglerin oyunculari serbest listesinde
   "Serbest — dogrudan alinabilir" gorunuyor ve alinabiliyordu (oyuncu iki ligde).
   disSahip: oteki liglerin oyuncu -> takim haritasi (Map) ya da kimlik kumesi. */
/* Kulup degisince kisisel sartlar (maas zammi, rol sozu) duser — transfer.js katil ile ayni ilke (24 Kas 2026). */
const kisiselSartsiz = k => { delete k.maasZammi; delete k.soz; delete k.sozlesme;   /* 22 Ara (denetim S1): sözleşme kulübe aittir */
  // KATILIS ANI (24 Kas 2026): 'benim buldugum oyuncu' karti icin o anki reyting (deger ekonomiye bagli, transfer.js'te).
  k.katilisReyting = Number(k.reyting) || null; k.katilisYasi = Number(k.yas) || null; return k; };

export function sahipliOyuncular(lig, disSahip) {
  const k = new Map();
  for (const t of lig.takimlar) {
    for (const o of t.kadro) k.set(o.id, t.id);
  }
  if (disSahip) {
    for (const g of disSahip) {
      const [id, sahip] = Array.isArray(g) ? g : [g, 'dis'];
      if (!k.has(id)) k.set(id, sahip);
    }
  }
  return k;
}

/** Havuzda olup hicbir takimda olmayan ve waiver'da da olmayan oyuncular. */
export function serbestOyuncular(lig, havuz, disSahip) {
  const sahip = sahipliOyuncular(lig, disSahip);
  const waiver = new Set((lig.waiverListesi || []).map(x => x.oyuncuId)), yd = new Set(lig.yurtdisi7 || []);   /* 21 Ara: artirmayi yurt disi kazandiysa oyuncu ligden ayrildi */
  return havuz.oyuncular.filter(o => !sahip.has(o.id) && !waiver.has(o.id) && !yd.has(o.id) && !o.pasif);   /* 7 Ara: emekli / kapsam disi serbest oyuncu degildir */
}

/** Su an waiver'da bekleyen oyuncular (talep yazilabilir, dogrudan alinamaz). */
export function waiverdakiler(lig, havuz) {
  const liste = lig.waiverListesi || [];
  return liste.map(x => ({
    kayit: x,
    oyuncu: havuz.oyuncular.find(o => o.id === x.oyuncuId),
  })).filter(x => x.oyuncu);
}

/** Lig kurulunca waiver onceligi: draft sirasinin TERSI. */
export function waiverSirasiKur(lig, draftSirasi) {
  const sira = (draftSirasi && draftSirasi.length)
    ? draftSirasi.slice().reverse()
    : lig.takimlar.map(t => t.id).slice().reverse();
  lig.waiverSirasi = sira;
  lig.waiverListesi = lig.waiverListesi || [];
  lig.waiverTalepleri = lig.waiverTalepleri || [];
  return sira;
}

/** Takimin su anki waiver onceligi (1 = ilk hak). */
export function oncelik(lig, takimId) {
  const i = (lig.waiverSirasi || []).indexOf(takimId);
  return i < 0 ? (lig.waiverSirasi || []).length + 1 : i + 1;
}

/**
 * Oyuncuyu kadrodan birakir. Oyuncu SERBEST OLMAZ, waiver'a duser.
 * @returns {{tamam:boolean, sebep?:string}}
 */
export function oyuncuBirak(lig, takimId, oyuncuId, kurallar) {
  const t = lig.takimlar.find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const o = t.kadro.find(x => x.id === oyuncuId);
  if (!o) return { tamam: false, sebep: 'Bu oyuncu kadronda değil.' };

  const k = kurallar.kadro;
  const kalan = t.kadro.length - 1;
  if (kalan < k.ilkOnbir) {
    return { tamam: false,
      sebep: `Kadron ${kalan} kişiye düşer, ilk 11 çıkmaz (en az ${k.ilkOnbir}).` };
  }
  if (o.mevki === 'KL'
      && t.kadro.filter(x => x.mevki === 'KL').length - 1 < k.enAzKaleci) {
    return { tamam: false, sebep: 'Son kalecini bırakamazsın.' };
  }

  t.kadro = t.kadro.filter(x => x.id !== oyuncuId);
  lig.waiverListesi = lig.waiverListesi || [];
  // E4: waiver kapaliyken birakilan oyuncu dogrudan serbest olur.
  if (kurallar && kurallar.waiver && kurallar.waiver.acik === false) return { tamam: true };
  lig.waiverListesi.push({
    oyuncuId, oyuncuAd: o.ad, eskiTakim: takimId,
    dusenHafta: lig.oynananHafta,
    oyuncuMevki: o.mevki, oyuncuReyting: o.reyting,   // C (24 Kas aksam): gecmis hafta ozetleri icin
  });
  return { tamam: true };
}

/** Waiver talebi yaz. Ayni oyuncuya birden cok takim talep yazabilir. */
export function talepYaz(lig, takimId, oyuncuId, birakilacakId, kurallar) {
  const t = lig.takimlar.find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  if (kurallar && kurallar.transfer && kurallar.transfer.acik === false) return { tamam: false, sebep: 'Transfer dönemi kapalı.' };   // TRANSFER-2: kural bunu vaat ediyordu
  if (kurallar && kurallar.waiver && kurallar.waiver.acik === false) {   // E4
    return { tamam: false, sebep: 'Waiver kapalı: oyuncular doğrudan serbest alınır.' };
  }
  // E1: borc kademesi 2+ iken transfer kapali (serit bunu vaat ediyor).
  if (borcDurumu(t, kurallar).kademe >= 2) {
    return { tamam: false, sebep: 'Transfer kilidi: borç yüzünden waiver talebi yazamazsın.' };
  }

  const doluMu = t.kadro.length >= kurallar.kadro.toplam;
  if (doluMu && !birakilacakId) {
    return { tamam: false,
      sebep: `Kadron dolu (${t.kadro.length}/${kurallar.kadro.toplam}). `
           + 'Talebe bir de bırakacağın oyuncuyu eklemelisin.' };
  }
  if (birakilacakId && !t.kadro.some(x => x.id === birakilacakId)) {
    return { tamam: false, sebep: 'Bırakmak istediğin oyuncu kadronda değil.' };
  }
  // 23 Kas: talep yalniz waiver listesindeki oyuncuya yazilir (cevrimicide
  // istemci baska takimdaki oyuncuya talep gonderebilirdi).
  const wKayit = (lig.waiverListesi || []).find(x => x.oyuncuId === oyuncuId);
  if (!wKayit) {
    return { tamam: false, sebep: 'Bu oyuncu waiver listesinde değil.' };
  }
  /* K1 (24 Kas gece, denetim + 8097 kirmizi): kendi biraktigin oyuncuyu ayni
     pencerede geri almak, serbest alimin satis parasiyla birlikte her hafta
     para basiyordu (15 -> 36,25, yildiz kadroda). */
  if (wKayit.eskiTakim && wKayit.eskiTakim === takimId) {
    return { tamam: false, sebep: 'Kendi bıraktığın oyuncuya aynı waiver döneminde talep yazamazsın.' };
  }

  lig.waiverTalepleri = lig.waiverTalepleri || [];
  // ayni takim ayni oyuncuya iki kez talep yazmasin
  lig.waiverTalepleri = lig.waiverTalepleri.filter(
    x => !(x.takim === takimId && x.oyuncuId === oyuncuId));
  lig.waiverTalepleri.push({ takim: takimId, oyuncuId, birakilacakId });
  return { tamam: true };
}

export function talepSil(lig, takimId, oyuncuId) {
  lig.waiverTalepleri = (lig.waiverTalepleri || []).filter(
    x => !(x.takim === takimId && x.oyuncuId === oyuncuId));
}

/**
 * Waiver'i isler. Talepler ONCELIK sirasina gore degerlendirilir.
 * @returns {{gecen:Array, gecmeyen:Array, serbestKalan:number}}
 */
export function waiverIsle(lig, havuz, kurallar, disSahip) {
  const mod = (kurallar.waiver && kurallar.waiver.mod) || 'rolling';
  const talepler = (lig.waiverTalepleri || []).slice();
  const gecen = [], gecmeyen = [];

  /* SIRA (Ö-6a, 24 Kas 2026 aksam): 'yok' modunda oyuncu basina tohumlu kura (sezon|hafta|oyuncu|takim; talep ve takim sirasindan
     bagimsiz, yeniden acinca degismez). tohumla tek basina adil DEGIL (olculdu: 11 takim, 2200 kura, ki-kare 3886; 'ben' 200 yerine 1001
     kazaniyordu); uretec ile karistirilir (ki-kare 11,1). Diger modlarda oncelik sirasi; rolling'de her gecen talepten sonra kalanlar YENIDEN siralanir. */
  const kuraNo = tl => uretec(tohumla('waiver|' + (lig.sezon || '') + '|' + (Number(lig.oynananHafta) || 0) + '|' + tl.oyuncuId + '|' + tl.takim))();
  const siraNo = mod === 'yok' ? new Map(talepler.map(tl => [tl, kuraNo(tl)])) : null;
  const oncekiSira = new Map(talepler.map((tl, i) => [tl, i]));
  const sirala = l => l.sort((a, b) => (siraNo ? siraNo.get(a) - siraNo.get(b) : oncelik(lig, a.takim) - oncelik(lig, b.takim))
    || (siraNo ? (String(a.takim) < String(b.takim) ? -1 : 1) : oncekiSira.get(a) - oncekiSira.get(b)));
  let bekleyenTalep = sirala(talepler);

  const alinan = new Set();
  /* E5 (24 Kas gece): bu islemede BIRAKILANLAR ayri tutulur; islemenin sonunda
     eski liste serbest kalir, yeni dusenler SONRAKI pencere icin waiver'a girer.
     Eskiden ayni listeye eklenip hemen sifirlaniyordu: aninda serbest. */
  const yeniDusen = [];
  while (bekleyenTalep.length) {
    const tl = bekleyenTalep.shift();
    const t = lig.takimlar.find(x => x.id === tl.takim);
    const kayit = (lig.waiverListesi || []).find(x => x.oyuncuId === tl.oyuncuId);
    const oyuncu = havuz.oyuncular.find(o => o.id === tl.oyuncuId);

    if (!t || !oyuncu) {
      gecmeyen.push({ ...tl, sebep: 'Oyuncu bulunamadı.' });
      continue;
    }
    if (tl.yapay && gecen.some(g => g.takim === tl.takim)) continue;   // Ö-12: yapay takim bu islemede bir oyuncu aldi; yedek talepleri sessizce duser
    if (!kayit || alinan.has(tl.oyuncuId)) {
      gecmeyen.push({ ...tl, oyuncuAd: oyuncu.ad,
        sebep: mod === 'yok' ? 'Kurada başka bir takım kazandı.' : 'Daha yüksek öncelikli bir takım bu oyuncuyu aldı.' });
      continue;
    }
    /* TEK DUNYA — 23 Kas 2026 gece, waiverSinamasi'nda kirmizi: bayat bir
       "birakilacak" waiver listesine dusup ayni islemede baska takima
       gecebiliyordu (X hem B hem C kadrosunda). Oyuncu SU AN bir takimdaysa
       talep gecmez. */
    if (sahipliOyuncular(lig, disSahip).has(tl.oyuncuId)) {
      gecmeyen.push({ ...tl, oyuncuAd: oyuncu.ad, sebep: 'Bu oyuncu artık bir takımda.' });
      continue;
    }
    /* BAYAT BIRAKMA: talep yazildiktan sonra "birakacagim" oyuncu kadrodan
       gitmis olabilir (takas, baska bir talep). O zaman birakma YOK sayilir;
       kadroda olmayan oyuncu birakilmis gibi waiver'a ve gecmise yazilmaz. */
    /* BAYAT BIRAKMA (E5): talepten sonra "birakacagim" oyuncu kadrodan gitmisse
       talep DUSER (kullanicinin acik niyeti "Y'yi al, X'i birak"tir; X yoksa
       kadroyu onun istemedigi bicimde degistirmeyiz). */
    if (tl.birakilacakId && !t.kadro.some(x => x.id === tl.birakilacakId)) {
      gecmeyen.push({ ...tl, oyuncuAd: oyuncu.ad, sebep: 'Bırakacağın oyuncu artık kadronda değil.' });
      continue;
    }
    const birakId = tl.birakilacakId || null;
    // E1: talep yazildiktan sonra borc kademesi 2'ye cikmis olabilir.
    if (borcDurumu(t, kurallar).kademe >= 2) {
      gecmeyen.push({ ...tl, oyuncuAd: oyuncu.ad, sebep: 'Transfer kilidi: borç yüzünden talep işlenmedi.' });
      continue;
    }
    // K1: kayitli eski talepler talepYaz'i atlar; kapi burada da durur.
    if (kayit.eskiTakim && kayit.eskiTakim === t.id) {
      gecmeyen.push({ ...tl, oyuncuAd: oyuncu.ad,
        sebep: 'Kendi bıraktığın oyuncuya aynı waiver döneminde talep yazamazsın.' });
      continue;
    }

    // birakilacak once cikar, sonra kadro denetimi
    const gecici = birakId
      ? t.kadro.filter(x => x.id !== birakId)
      : t.kadro.slice();
    const engel = kadroyaSigarMi(oyuncu, gecici, kurallar);
    if (engel) {
      gecmeyen.push({ ...tl, oyuncuAd: oyuncu.ad, sebep: engel });
      continue;
    }
    /* PARA KAPISI (K1, 24 Kas gece): waiver talebi serbest alimla AYNI kurali
       uygular — alis fiyati duser, birakilan icin satis parasi girer. Eskiden
       waiver bedavaydi: hem dongu para basiyordu hem de serbest alimi (1,15 x
       fiyat) atlatan bedava bir kapiydi. Ekran talep bedelini gosterir. */
    const e = kurallar.ekonomi;
    const birakilanOnceP = birakId ? t.kadro.find(x => x.id === birakId) : null;
    const alisW = (e && e.acik) ? serbestAlisFiyati(oyuncu, e) : 0;
    const satisW = (e && e.acik && birakilanOnceP) ? serbestSatisFiyati(birakilanOnceP, e) : 0;
    if (e && e.acik && alisW > harcanabilirKasa(lig, t) + satisW) {
      gecmeyen.push({ ...tl, oyuncuAd: oyuncu.ad,
        sebep: 'Kasan yetmiyor: ' + oyuncu.ad + ' ' + virgul(alisW) + ' tutuyor.' });
      continue;
    }

    // uygula
    /* KUSUR, 23 Kas 2026: birakilan oyuncu kadro DEGISTIKTEN SONRA araniyordu;
       artik kadroda olmadigi icin bulunamiyor, listede AD yerine KIMLIK yaziliyordu.
       Ad, kadro degismeden once alinir. */
    const birakilanOnce = birakId ? t.kadro.find(x => x.id === birakId) : null;
    // Katilim haftasi + KOPYA (23 Kas): moral penceresi buradan baslar;
    // havuzdaki ortak nesne degistirilmez.
    t.kadro = gecici.concat([kisiselSartsiz(Object.assign({}, oyuncu, { katildigiHafta: (Number(lig.oynananHafta) || 0) + 1, katildigiSezon: lig.sezon || null }))]);
    if (alisW || satisW) t.kasa = Math.round(((Number(t.kasa) || 0) - alisW + satisW) * 1000) / 1000;
    alinan.add(tl.oyuncuId);
    lig.waiverListesi = lig.waiverListesi.filter(x => x.oyuncuId !== tl.oyuncuId);
    if (birakId) {
      const b = birakilanOnce;
      yeniDusen.push({
        oyuncuId: birakId,
        oyuncuAd: (b && b.ad) || birakId,
        eskiTakim: t.id, dusenHafta: lig.oynananHafta,
        oyuncuMevki: b ? b.mevki : null, oyuncuReyting: b ? b.reyting : null,   // 25 Kas: gecmis hafta ozeti bu iki yoldan birakilani bulamiyordu
      });
    }
    gecen.push({ takim: t.id, takimAd: t.ad, oyuncuAd: oyuncu.ad, oyuncuId: tl.oyuncuId,
      birakilan: birakId, birakilanAd: birakilanOnce ? birakilanOnce.ad : null,
      alis: alisW, satis: satisW });

    // rolling: talebi gecen kuyrugun sonuna; kalan talepler YENI siraya gore islenir (Ö-6a)
    if (mod === 'rolling') {
      lig.waiverSirasi = (lig.waiverSirasi || []).filter(x => x !== t.id).concat([t.id]);
      bekleyenTalep = sirala(bekleyenTalep);
    }
  }

  lig.waiverTalepleri = [];

  // haftalik sifirlama: sira puan durumunun TERSI olur
  if (mod === 'haftalikSifirla' && typeof lig.puanSiralamasi === 'function') {
    // puanSiralamasi disaridan verilir; verilmezse sira korunur
  }

  // islemeden sonra waiver'da kalanlar SERBEST olur
  const serbestKalan = (lig.waiverListesi || []).length;
  lig.waiverListesi = yeniDusen;

  // Waiver, hafta OYNATILMADAN once islenir; bu yuzden kayit bir SONRAKI
  // haftanin adiyla tutulur, yoksa "0. hafta" gibi gorunur.
  /* Ö-12: yapay takimin yedek talepleri gecmisi ve kaydi sisirmesin: takim basina en cok bir 'gecmedi' satiri, aldiysa hic. */
  const gecmeyenKayit = gecmeyen.filter((x, i, l) => !x.yapay || (!gecen.some(g => g.takim === x.takim) && l.findIndex(y => y.yapay && y.takim === x.takim) === i));
  lig.waiverGecmisi = (lig.waiverGecmisi || []).concat([{
    hafta: (lig.oynananHafta || 0) + 1, gecen, gecmeyen: gecmeyenKayit, serbestKalan,
  }]);
  return { gecen, gecmeyen: gecmeyenKayit, serbestKalan };
}

/** Serbest oyuncuyu aninda al (waiver'da olmayan). */
/* fiyat (16 Ara, AÇIK ARTIRMA): verilirse bedel serbest alış fiyatı yerine bu tutardır (artırmada oluşan fiyat); bütün öbür kapılar aynen işler. */
export function serbestAl(lig, takimId, oyuncu, birakilacakId, kurallar, disSahip, fiyat) {
  const ozelFiyat = Number.isFinite(fiyat) && fiyat >= 0 ? Math.round(fiyat * 1000) / 1000 : null;
  const t = lig.takimlar.find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  if (kurallar && kurallar.transfer && kurallar.transfer.acik === false) return { tamam: false, sebep: 'Transfer dönemi kapalı.' };   // TRANSFER-2: kural bunu vaat ediyordu
  // E1: borc kademesi 2+ iken serbest alim kapali. Kademe 1'de kasa kapisi
  // zaten yalniz satisla karsilanan (net para getiren) islemi gecirir.
  if (borcDurumu(t, kurallar).kademe >= 2) {
    return { tamam: false, sebep: 'Transfer kilidi: borç yüzünden serbest oyuncu alamazsın.' };
  }
  if ((lig.waiverListesi || []).some(x => x.oyuncuId === oyuncu.id)) {
    return { tamam: false,
      sebep: 'Bu oyuncu waiver’da. Doğrudan alınamaz, talep yazman gerekir.' };
  }
  if (sahipliOyuncular(lig, disSahip).has(oyuncu.id)) {
    return { tamam: false, sebep: 'Bu oyuncu başka bir takımda.' };
  }
  const gecici = birakilacakId
    ? t.kadro.filter(x => x.id !== birakilacakId)
    : t.kadro.slice();
  const birakilanNesne = birakilacakId ? t.kadro.find(x => x.id === birakilacakId) || null : null;   // T6 kaydi icin, kadro degismeden once
  if (birakilacakId && gecici.length === t.kadro.length) {
    return { tamam: false, sebep: 'Bırakmak istediğin oyuncu kadronda değil.' };
  }
  const engel = kadroyaSigarMi(oyuncu, gecici, kurallar);
  if (engel) return { tamam: false, sebep: engel };

  // Serbest havuzdan alış pahalı, satış ucuz: gidiş-dönüş makası
  // aynı oyuncuyu al-sat yaparak zenginleşmeyi kapatır.
  const e = kurallar.ekonomi;
  if (e && e.acik) {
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
    const alis = ozelFiyat !== null ? ozelFiyat : serbestAlisFiyati(oyuncu, e);
    let kasa = harcanabilirKasa(lig, t);
    if (birakilacakId) {
      const b = t.kadro.find(x => x.id === birakilacakId);
      if (b) kasa += serbestSatisFiyati(b, e);
    }
    if (alis > kasa) {
      return { tamam: false,
        sebep: 'Kasan yetmiyor: ' + oyuncu.ad + ' ' + virgul(alis)
             + ' tutuyor, kasanda ' + virgul(kasa) + ' var.' };
    }
    /* Kasadan DUSERKEN ham kasa kullanilir: bloke tutar kasanin
       icinde duruyor, harcanabilir kisim onun ustu. */
    t.kasa = Math.round(((Number(t.kasa) || 0) - alis) * 1000) / 1000;
    /* KUSUR, olculdu 23 Kas 2026 (transfer arastirmasi buldu, 8097'de kirmizi):
       yukaridaki yeterlilik denetimi birakilan oyuncunun SATIS parasini kasaya
       sayiyordu ve onay kutusu "kasana girecek: X" + "Islemden sonra: kasa +
       satis - alis" yaziyordu; ama motor satis parasini HIC eklemiyordu.
       Ornek: ekran 36,28 vaat etti, kasa 35,40 oldu (0,88 kayip). Kasa eksiye
       de dusebiliyordu. Satis parasi artik kasaya girer (dis akis). */
    if (birakilacakId) {
      const bs = t.kadro.find(x => x.id === birakilacakId);
      if (bs) t.kasa = Math.round(((Number(t.kasa) || 0) + serbestSatisFiyati(bs, e)) * 1000) / 1000;
    }
  }

  // E4: waiver kapaliyken birakilan oyuncu dogrudan SERBEST olur (listeye girmez).
  if (birakilacakId && kurallar.waiver && kurallar.waiver.acik === false) {
    // hicbir sey yazilmaz: oyuncu kadrodan cikinca serbestOyuncular'a duser
  } else if (birakilacakId) {
    const b = t.kadro.find(x => x.id === birakilacakId);
    lig.waiverListesi = (lig.waiverListesi || []).concat([{
      oyuncuId: birakilacakId, oyuncuAd: (b && b.ad) || birakilacakId,
      eskiTakim: t.id, dusenHafta: lig.oynananHafta,
      oyuncuMevki: b ? b.mevki : null, oyuncuReyting: b ? b.reyting : null,
    }]);
  }
  t.kadro = gecici.concat([kisiselSartsiz(Object.assign({}, oyuncu, { katildigiHafta: (Number(lig.oynananHafta) || 0) + 1, katildigiSezon: lig.sezon || null }))]);
  /* T6 (24 Kas gece, denetim): serbest alim hicbir kayda yazilmiyordu; kasa
     aciklamasiz degisiyordu. Transfer gecmisine 'serbest' turunde yazilir. */
  {
    const e2 = kurallar.ekonomi;
    lig.transferler = lig.transferler || [];
    lig.transferler.push({ tur: 'serbest', sezon: lig.sezon || null, hafta: lig.oynananHafta,
      etkiHafta: (Number(lig.oynananHafta) || 0) + 1, kime: t.ad, kimeId: t.id,
      gelen: [oyuncu.ad], gelenId: [oyuncu.id], giden: birakilanNesne ? [birakilanNesne.ad] : [],
      gidenId: birakilanNesne ? [birakilanNesne.id] : [],
      alis: (e2 && e2.acik) ? (ozelFiyat !== null ? ozelFiyat : serbestAlisFiyati(oyuncu, e2)) : 0, ...(ozelFiyat !== null ? { artirma: true } : {}),
      satis: (e2 && e2.acik && birakilanNesne) ? serbestSatisFiyati(birakilanNesne, e2) : 0 });
  }
  return { tamam: true };
}

/** Oyuncu bu kadroya sigar mi? (draft.js'tekinin lig surumu) */
export function kadroyaSigarMi(oyuncu, kadro, kurallar) {
  const k = kurallar.kadro;
  const eo = eskiOyuncuEngeli(oyuncu); if (eo) return eo;   /* 7 Ara: emekli / kapsam disi oyuncu serbestten alinmaz */
  if (kadro.length >= k.toplam) {
    return `Kadro dolu (${kadro.length}/${k.toplam}); bırakacağın oyuncuyu da seç.`;
  }
  if (oyuncu.mevki === 'KL'
      && kadro.filter(o => o.mevki === 'KL').length >= k.enCokKaleci) {
    return `En çok ${k.enCokKaleci} kaleci tutabilirsin.`;
  }
  const ks = kulupSiniri(oyuncu, kadro, kurallar); if (ks) return ks;   /* TEK KAPI (ulke.js, 7 Ara): kulubu bos kurgu genc sayilmaz */
  const us = ulkeSiniri(oyuncu, kadro, kurallar); if (us) return us;   // DENETIM 11
  const kalanYuva = k.toplam - kadro.length;
  const eksikKaleci = Math.max(0,
    k.enAzKaleci - kadro.filter(o => o.mevki === 'KL').length);
  if (oyuncu.mevki !== 'KL' && kalanYuva <= eksikKaleci) {
    return 'Kaleci almak zorundasın.';
  }
  /* SON KALECI — 23 Kas 2026 gece, transfer zinciri sinamasi yakaladi: yukaridaki
     denetim yalniz "sonra kaleci alacak YER kaldi mi" diye bakiyordu; son kaleciyi
     birakip saha oyuncusu almak geciyor, takim KALECISIZ kaliyordu. Takas
     (teklifiDenetle) ve oyuncuBirak bunu zaten yasakliyor; kural her yolda ayni. */
  const kaleciSonra = kadro.filter(o => o.mevki === 'KL').length + (oyuncu.mevki === 'KL' ? 1 : 0);
  if (kaleciSonra < k.enAzKaleci) {
    return 'Son kalecini bırakamazsın: kadroda en az ' + k.enAzKaleci + ' kaleci kalmalı.';
  }
  return null;
}

/**
 * YAPAY KULUPLER WAIVER YARISINA GIRER — 24 Kas 2026 gece (transfer md.14 ilk adim).
 * Kullanici: "ligdekiler yarisa girecek en iyileri almak icin". Bugune kadar
 * talepYaz'i YALNIZ kullanici cagiriyordu; en iyi waiver oyuncusunu hep o aliyordu.
 * Her yapay takim (id 'ben' degil, kullanici bayragi yok), waiver listesindeki
 * oyunculardan AYNI mevki grubundaki en zayif oyuncusundan en az `fark` reyting
 * iyi olan EN IYI tek oyuncuya, o zayifi birakarak talep yazar. Kurallar:
 * kendi biraktigina yazmaz (K1), kadroya sigmali (kadroyaSigarMi), kasasi
 * alis - satisi karsilamali, borc kilidi yok. Belirlenimci; Math.random YOK.
 * @returns {number} yazilan talep sayisi
 */
export function yapayTalepleriYaz(lig, havuz, kurallar, fark) {
  if (kurallar && kurallar.transfer && kurallar.transfer.acik === false) return 0;   // TRANSFER-2
  const esik = Number.isFinite(Number(fark)) ? Number(fark) : 3;
  const liste = lig.waiverListesi || [];
  if (!liste.length) return 0;
  const e = kurallar.ekonomi;
  let yazilan = 0;
  for (const t of lig.takimlar) {
    if (t.id === 'ben' || t.kullanici || t.donuk) continue;        // Ö-45h: yoneticisi ayrilmis (donuk) kulup yarisa girmez
    if ((lig.waiverTalepleri || []).some(x => x.takim === t.id)) continue;
    if (borcDurumu(t, kurallar).kademe >= 2) continue;
    const adaylar = [];
    for (const w of liste) {
      if (w.eskiTakim === t.id) continue;
      const o = (havuz.oyuncular || []).find(x => x.id === w.oyuncuId);
      if (!o || o.pasif) continue;
      const grup = mevkiGrubu(o.mevki);
      const ayni = t.kadro.filter(x => mevkiGrubu(x.mevki) === grup).sort((x, y) => x.reyting - y.reyting);
      const zayif = ayni[0];
      if (!zayif || o.reyting < zayif.reyting + esik) continue;
      const gecici = t.kadro.filter(x => x.id !== zayif.id);
      if (kadroyaSigarMi(o, gecici, kurallar)) continue;
      if (e && e.acik && serbestAlisFiyati(o, e) > harcanabilirKasa(lig, t) + serbestSatisFiyati(zayif, e)) continue;
      const kazanc = o.reyting - zayif.reyting;
      adaylar.push({ o, zayif, kazanc });
    }
    if (!adaylar.length) continue;
    /* Ö-12: ilk tercihini kaybeden yapay takim siradakine de talip (en cok 3). Haftada EN COK BIR oyuncu alir: talepler ayni takimin
       ayni islemedeki ilk kazancindan sonra duser (tl.yapay). */
    adaylar.sort((x, y) => y.kazanc - x.kazanc || (String(x.o.id) < String(y.o.id) ? -1 : 1));
    lig.waiverTalepleri = lig.waiverTalepleri || [];
    for (const a of adaylar.slice(0, 3)) lig.waiverTalepleri.push({ takim: t.id, oyuncuId: a.o.id, birakilacakId: a.zayif.id, yapay: true });
    yazilan++;
  }
  return yazilan;
}

/** Haftalik sifirlama modunda sirayi puan durumunun tersine ayarlar. */
export function siraySifirla(lig, puanSirali) {
  lig.waiverSirasi = puanSirali.map(x => x.id).slice().reverse();
}

export { mevkiGrubu };


/* SINAMA — 23 Kas 2026: serbest alimda birakilan oyuncunun satis parasi kasaya
   girer; ekranin "Islemden sonra" satiri (kasa + satis - alis) ile gercek kasa ayni. */
export function waiverSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const e = { acik: true };
  const kur = { kadro: { toplam: 18, ilkOnbir: 11, enAzKaleci: 1, enCokKaleci: 2, enCokAyniKulupten: 0 }, ekonomi: e };
  const oy = (id, r, deger, mevki) => ({ id, ad: 'Oyuncu' + id, reyting: r, deger, mevki: mevki || 'OS', kulup: 'K' + id, yas: 26 });
  const kadro = Array.from({ length: 18 }, (_, j) => oy(100 + j, 62, 3, j < 2 ? 'KL' : 'OS'));
  const lig = { oynananHafta: 2, takimlar: [{ id: 'ben', ad: 'Ben', kasa: 40, kadro }], waiverListesi: [] };
  const yeni = oy(7777, 72, 8, 'OS'), birak = kadro[5];
  const alis = serbestAlisFiyati(yeni, e), satis = serbestSatisFiyati(birak, e);
  const vaat = Math.round((40 + satis - alis) * 1000) / 1000;
  const r = serbestAl(lig, 'ben', yeni, birak.id, kur);
  ok('serbest alim gecti', r.tamam, r.sebep || 'tamam');
  ok('satis parasi sifir degil (sinama anlamli)', satis > 0, String(satis));
  ok('gercek kasa = ekranin vaadi (kasa + satis - alis)', Math.abs(lig.takimlar[0].kasa - vaat) < 0.001,
     lig.takimlar[0].kasa + ' / vaat ' + vaat);
  const w = (lig.waiverListesi || []).find(x => x.oyuncuId === birak.id);
  ok('birakilan waiver listesine ADIYLA girer', !!w && w.oyuncuAd === birak.ad, w ? String(w.oyuncuAd) : 'yok');
  /* waiverIsle: birakilanin adi kadro degismeden once alinir */
  const kadro2 = Array.from({ length: 18 }, (_, j) => oy(300 + j, 62, 3, j < 2 ? 'KL' : 'OS'));
  const hedef = oy(8888, 70, 5, 'OS');
  const lig2 = { oynananHafta: 2, takimlar: [{ id: 't1', ad: 'T1', kasa: 10, kadro: kadro2 }],
    waiverListesi: [{ oyuncuId: hedef.id, oyuncuAd: hedef.ad }], waiverTalepleri: [{ takim: 't1', oyuncuId: hedef.id, birakilacakId: kadro2[7].id }] };
  const isle = waiverIsle(lig2, { oyuncular: [hedef] }, kur);
  ok('waiver talebi islendi', isle.gecen.length === 1, isle.gecen.length + ' gecen');

  /* KATILIM HAFTASI + KIMLIK — 23 Kas 2026 gece. Moral penceresi oyuncunun
     kulube KATILDIGI haftadan baslar (moral.js); waiver/serbest bunu yazmiyordu,
     yeni gelen hic oynamadigi eski maclarla olculuyordu. Gecmis de yalniz ad
     sakliyordu (ayni adli iki oyuncu ayrilamaz). */
  const gelen1 = lig.takimlar[0].kadro.find(x => x.id === yeni.id);
  ok('serbest alinan oyuncuya katildigiHafta = oynanan + 1', !!gelen1 && gelen1.katildigiHafta === 3,
     gelen1 ? String(gelen1.katildigiHafta) : 'yok');
  ok('serbest alim havuzdaki nesneyi DEGISTIRMEZ (kopya)', yeni.katildigiHafta === undefined, String(yeni.katildigiHafta));
  const gelen2 = lig2.takimlar[0].kadro.find(x => x.id === hedef.id);
  ok('waiver ile gelen oyuncuya katildigiHafta = oynanan + 1', !!gelen2 && gelen2.katildigiHafta === 3,
     gelen2 ? String(gelen2.katildigiHafta) : 'yok');
  /* SON KALECI — 23 Kas 2026 gece, transfer zinciri sinamasi yakaladi (3 tohumun
     3unde): serbest alim / waiver son kaleciyi birakip saha oyuncusu almaya izin
     veriyordu; takas (teklifiDenetle) ve oyuncuBirak bunu yasakliyor. */
  const kadro3 = Array.from({ length: 16 }, (_, j) => oy(500 + j, 62, 3, j < 1 ? 'KL' : 'OS'));
  const lig3 = { oynananHafta: 2, takimlar: [{ id: 'k', ad: 'K', kasa: 500, kadro: kadro3 }], waiverListesi: [] };
  const r3 = serbestAl(lig3, 'k', oy(9500, 70, 2, 'OS'), kadro3[0].id, kur);
  ok('serbest alim SON KALECIYI birakip saha oyuncusu alamaz', !r3.tamam
     && lig3.takimlar[0].kadro.filter(x => x.mevki === 'KL').length === 1, r3.tamam ? 'gecti (kalecisiz kaldi)' : r3.sebep);
  /* BAYAT BIRAKMA + SAHIPLI OYUNCUYA TALEP — 23 Kas 2026 gece. Takim X'i birakmak
     uzere talep yazar; X islemeden once takasla baska takima gider. Isleme X'i
     yine "birakildi" diye waiver listesine atiyor ve gecmise yaziyordu. Ayni
     islemede X'e talep yazmis ucuncu bir takim (talepYaz oyuncunun waiver'da
     olup olmadigina bakmiyor) X'i ALIYOR, X iki takimda oluyordu. */
  const oyB = (id, m) => oy(id, 65, 2, m);
  const A4 = Array.from({ length: 16 }, (_, j) => oyB(600 + j, j < 2 ? 'KL' : 'OS'));
  const B4 = Array.from({ length: 16 }, (_, j) => oyB(700 + j, j < 2 ? 'KL' : 'OS'));
  const C4 = Array.from({ length: 16 }, (_, j) => oyB(800 + j, j < 2 ? 'KL' : 'OS'));
  const h4 = oyB(9600, 'OS'), X4 = A4[7];
  const lig4 = { oynananHafta: 3, takimlar: [{ id: 'a', ad: 'A', kasa: 99, kadro: A4 }, { id: 'b', ad: 'B', kasa: 99, kadro: B4 },
    { id: 'c', ad: 'C', kasa: 99, kadro: C4 }], waiverListesi: [{ oyuncuId: h4.id, oyuncuAd: h4.ad }], waiverTalepleri: [] };
  waiverSirasiKur(lig4, ['c', 'b', 'a']);            // oncelik: a, b, c
  talepYaz(lig4, 'a', h4.id, X4.id, kur);            // A: h4'u al, X'i birak
  const tYok = talepYaz(lig4, 'c', X4.id, null, kur);   // C: X'e talep (waiver'da degil!) -> reddedilmeli
  ok('talepYaz waiver listesinde olmayan oyuncuya talebi REDDEDER', !tYok.tamam, tYok.tamam ? 'yazildi' : tYok.sebep);
  lig4.waiverTalepleri.push({ takim: 'c', oyuncuId: X4.id, birakilacakId: null });  // ham istemci: kapiyi atlar
  lig4.takimlar[0].kadro = A4.filter(o => o.id !== X4.id);   // X takasla B'ye gitti
  lig4.takimlar[1].kadro = B4.concat([X4]);
  const isle4 = waiverIsle(lig4, { oyuncular: [h4, X4] }, kur);
  const xSahip = lig4.takimlar.filter(t => t.kadro.some(o => o.id === X4.id)).map(t => t.id);
  ok('bayat birakma: X gecmiste A tarafindan birakilmis GORUNMEZ', isle4.gecen.every(g => g.birakilan !== X4.id),
     JSON.stringify(isle4.gecen.map(g => g.takim + ':' + g.oyuncuAd + '/' + g.birakilan)));
  ok('baska takimdaki oyuncuya waiver talebi GECMEZ (X yalniz B de)', xSahip.length === 1 && xSahip[0] === 'b', xSahip.join(','));
  /* K1 GIDIS-DONUS — 24 Kas 2026 gece, denetim buldu, 8097'de kirmizi: yildizi
     serbest alimda birak (+0,70 x fiyat), ayni haftanin waiver'inda BEDAVA geri al.
     15 -> 36,25 ve yildiz kadroda: her hafta para basiliyordu. Degismez: bu
     dongu sonunda kasa + kadronun oyun degeri ARTMAZ. */
  const oyK = (id, r, m) => ({ id, ad: 'K1-' + id, reyting: r, deger: 1, mevki: m || 'OS', kulup: 'Q' + id, yas: 26 });
  const kadroK = Array.from({ length: 18 }, (_, j) => oyK('p' + j, j === 5 ? 90 : 60, j < 2 ? 'KL' : 'OS'));
  const FK = oyK('f1', 60);
  const ligK = { oynananHafta: 2, takimlar: [{ id: 'ben', ad: 'Ben', kasa: 15, kadro: kadroK }], waiverListesi: [], waiverSirasi: ['ben'] };
  const degerK = () => ligK.takimlar[0].kasa + ligK.takimlar[0].kadro.reduce((t, o) => t + Math.pow(2, (o.reyting - 60) / 6), 0);
  const onceK = degerK();
  serbestAl(ligK, 'ben', FK, 'p5', kur);
  const tK = talepYaz(ligK, 'ben', 'p5', 'p10', kur);
  waiverIsle(ligK, { oyuncular: kadroK.concat([FK]) }, kur);
  ok('bırak + kendi bıraktığına talep + işle döngüsü PARA BASMAZ (kasa + kadro değeri artmaz)', degerK() <= onceK + 0.001,
     'once ' + onceK.toFixed(2) + ' sonra ' + degerK().toFixed(2) + ' · talep ' + (tK.tamam ? 'yazildi' : tK.sebep));
  ok('kendi bıraktığın oyuncuya aynı pencerede talep YAZILAMAZ', !tK.tamam, tK.tamam ? 'yazildi' : tK.sebep);
  // waiver talebi de serbest alim gibi PARA tutar (yoksa waiver bedava kapi olur)
  const kadroP = Array.from({ length: 16 }, (_, j) => oyK('w' + j, 62, j < 2 ? 'KL' : 'OS'));
  const hP = oyK('wh', 74);
  const ligP = { oynananHafta: 2, takimlar: [{ id: 't', ad: 'T', kasa: 20, kadro: kadroP }],
    waiverListesi: [{ oyuncuId: hP.id, oyuncuAd: hP.ad, eskiTakim: 'baska' }], waiverSirasi: ['t'], waiverTalepleri: [] };
  talepYaz(ligP, 't', hP.id, null, kur);
  waiverIsle(ligP, { oyuncular: [hP] }, kur);
  const beklenenP = Math.round((20 - serbestAlisFiyati(hP, e)) * 1000) / 1000;
  ok('waiver talebi gecince kasadan ALIS FIYATI duser (serbest alimla ayni kural)', Math.abs(ligP.takimlar[0].kasa - beklenenP) < 0.001,
     ligP.takimlar[0].kasa + ' / beklenen ' + beklenenP);
  /* E1: borc kademesi 2+ iken serbest alim ve waiver talebi kapali. */
  const kadroE = Array.from({ length: 16 }, (_, j) => oyK('e' + j, 62, j < 2 ? 'KL' : 'OS'));
  const ligE = { oynananHafta: 2, takimlar: [{ id: 'e', ad: 'E', kasa: -500, kadro: kadroE }],
    waiverListesi: [{ oyuncuId: 'ew', oyuncuAd: 'EW', eskiTakim: 'baska' }], waiverSirasi: ['e'], waiverTalepleri: [] };
  const rE = serbestAl(ligE, 'e', oyK('es', 60), kadroE[9].id, kur);
  const tE = talepYaz(ligE, 'e', 'ew', null, kur);
  ok('E1: borc kademesi 2+ iken serbest alim ve waiver talebi REDDEDILIR', !rE.tamam && /kilidi/.test(rE.sebep) && !tE.tamam && /kilidi/.test(tE.sebep),
     (rE.tamam ? 'serbest gecti' : rE.sebep) + ' | ' + (tE.tamam ? 'talep yazildi' : tE.sebep));
  /* E5 (24 Kas gece, denetim): talepte birakilan oyuncu waiverIsle'nin SONUNDA
     liste sifirlandigi icin aninda serbest kaliyordu; ekran "birakilan oyuncu
     dogrudan serbest olmaz, once waiver'a duser" diyor. */
  const kadro5 = Array.from({ length: 18 }, (_, j) => oyK('q' + j, 62, j < 2 ? 'KL' : 'OS'));
  const h5 = oyK('q99', 70);
  const lig5 = { oynananHafta: 2, takimlar: [{ id: 't', ad: 'T', kasa: 500, kadro: kadro5 }],
    waiverListesi: [{ oyuncuId: h5.id, oyuncuAd: h5.ad, eskiTakim: 'baska' }], waiverSirasi: ['t'], waiverTalepleri: [] };
  talepYaz(lig5, 't', h5.id, kadro5[9].id, kur);
  const i5 = waiverIsle(lig5, { oyuncular: [h5] }, kur);
  ok('E5: talepte birakilan oyuncu SONRAKI pencere icin waiver listesinde (aninda serbest degil)',
     i5.gecen.length === 1 && (lig5.waiverListesi || []).some(x => x.oyuncuId === kadro5[9].id),
     'gecen ' + i5.gecen.length + ' · liste ' + JSON.stringify((lig5.waiverListesi || []).map(x => x.oyuncuId)));
  /* T1: baska ligdeki oyuncu (disSahip) serbest DEGIL: liste, serbest alim, waiver. */
  const kadroT1 = Array.from({ length: 16 }, (_, j) => oyK('t1-' + j, 62, j < 2 ? 'KL' : 'OS'));
  const disOy = oyK('dis1', 70), bos = oyK('bos1', 70);
  const ligT1 = { oynananHafta: 2, takimlar: [{ id: 't', ad: 'T', kasa: 500, kadro: kadroT1 }],
    waiverListesi: [{ oyuncuId: disOy.id, oyuncuAd: disOy.ad, eskiTakim: 'x' }], waiverSirasi: ['t'], waiverTalepleri: [] };
  const disSahip = new Map([[disOy.id, 'Baska Lig FK']]);
  const listeT1 = serbestOyuncular(ligT1, { oyuncular: [disOy, bos] }, disSahip).map(o => o.id);
  const rT1 = serbestAl(ligT1, 't', disOy, null, kur, disSahip);
  ligT1.waiverTalepleri.push({ takim: 't', oyuncuId: disOy.id, birakilacakId: null });
  const iT1 = waiverIsle(ligT1, { oyuncular: [disOy] }, kur, disSahip);
  ok('T1: baska ligdeki oyuncu serbest listede YOK, serbest alim ve waiver ile ALINAMAZ',
     !listeT1.includes(disOy.id) && listeT1.includes(bos.id) && !rT1.tamam && iT1.gecen.length === 0,
     JSON.stringify({ liste: listeT1, serbest: rT1.tamam, waiverGecen: iT1.gecen.length }));
  /* md.14: yapay kulup kadrosunu iyilestiren waiver oyuncusuna talep yazar; kendi
     biraktigina yazmaz; zayif oyuncu yoksa yazmaz. */
  const kadroY = Array.from({ length: 16 }, (_, j) => oyK('y' + j, 64, j < 2 ? 'KL' : 'OS'));
  const iyi = oyK('yiyi', 78, 'OS'), kotu = oyK('ykotu', 60, 'OS'), kendi = oyK('ykendi', 80, 'OS');
  const ligY = { oynananHafta: 2, takimlar: [{ id: 'ben', ad: 'Ben', kasa: 50, kadro: kadroK.slice(0, 16) }, { id: 'r1', ad: 'R1', kasa: 50, kadro: kadroY }],
    waiverListesi: [{ oyuncuId: iyi.id, oyuncuAd: iyi.ad, eskiTakim: 'x' }, { oyuncuId: kotu.id, oyuncuAd: kotu.ad, eskiTakim: 'x' },
      { oyuncuId: kendi.id, oyuncuAd: kendi.ad, eskiTakim: 'r1' }], waiverSirasi: ['ben', 'r1'], waiverTalepleri: [] };
  const nY = yapayTalepleriYaz(ligY, { oyuncular: [iyi, kotu, kendi] }, kur);
  const tY = (ligY.waiverTalepleri || []).find(x => x.takim === 'r1');
  ok('md.14: yapay kulup kadrosunu iyilestiren EN IYI waiver oyuncusuna talep yazar (kendi biraktigina degil)',
     nY === 1 && tY && tY.oyuncuId === iyi.id && !!tY.birakilacakId, JSON.stringify(ligY.waiverTalepleri));
  /* Ö-12 (arastirma YAPAY-RAKIP + 8097 olcumu): her yapay takim TEK talep yaziyor ve hepsi ayni en iyi oyuncuyu hedefliyordu (7 takimin
     ort. 5,5 i ayni oyuncu, taleplerin yuzde 70 i bosa). Kalan iyi oyuncular serbest kaliyor, serbesti yapay takimlar almadigi icin
     yalniz kullaniciya aciliyordu. */
  { const ky = p => Array.from({ length: 16 }, (_, j) => oyK(p + '-' + j, 64, j < 2 ? 'KL' : 'OS'));
    const uc = ['ya', 'yb', 'yc'].map((i, n) => oyK(i, 80 - n * 2, 'OS'));
    const lg = { sezon: 's', oynananHafta: 2, takimlar: [{ id: 'ben', ad: 'Ben', kasa: 500, kadro: ky('b') }, { id: 'r1', ad: 'R1', kasa: 500, kadro: ky('r1') }, { id: 'r2', ad: 'R2', kasa: 500, kadro: ky('r2') }, { id: 'r3', ad: 'R3', kasa: 500, kadro: ky('r3') }],
      waiverListesi: uc.map(o => ({ oyuncuId: o.id, oyuncuAd: o.ad, eskiTakim: 'x' })), waiverSirasi: ['r1', 'r2', 'r3', 'ben'], waiverTalepleri: [] };
    yapayTalepleriYaz(lg, { oyuncular: uc }, kur);
    const gun = waiverIsle(lg, { oyuncular: uc }, kur), kim = gun.gecen.map(g => g.takim + ':' + g.oyuncuId).sort().join(' ');
    ok('Ö-12: uc yapay takim uc farkli waiver oyuncusunu paylasir (r1 ya, r2 yb, r3 yc), hicbir takim iki oyuncu almaz', kim === 'r1:ya r2:yb r3:yc', kim);
    ok('Ö-12: yapay takimin yedek talepleri gecmisi sisirmez (kazanan takimdan 0, kaybedenden en cok 1 satir)', gun.gecmeyen.length === 0 && lg.waiverGecmisi[0].gecmeyen.length === 0, JSON.stringify(gun.gecmeyen.map(x => x.takim)));
    const tekL = JSON.parse(JSON.stringify(lg)); tekL.waiverListesi = [{ oyuncuId: 'ya', oyuncuAd: 'ya', eskiTakim: 'x' }]; tekL.waiverTalepleri = []; tekL.takimlar.forEach(t => { t.kadro = ky(t.id); });
    ok('Ö-12: tek oyuncu varsa her yapay takim ona tek talep yazar (eski davranis)', yapayTalepleriYaz(tekL, { oyuncular: uc }, kur) === 3 && tekL.waiverTalepleri.length === 3, String(tekL.waiverTalepleri.length)); }
  /* Ö-6a (24 Kas aksam, olu kural avi 4 + 8097'de kirmizi): (1) 'Alan sona gider': talebi gecen takim AYNI islemede de sona gider;
     onceden siralama basta bir kez yapiliyordu, ilk siradaki takim butun taleplerini once aliyordu. (2) 'Öncelik yok': yine oncelik
     sirasi kazaniyordu ve sira hic donmedigi icin hep ayni takim ondeydi; artik oyuncu basina tohumlu kura. */
  const ligW = (idler, talepler, hafta) => ({ sezon: 'S', oynananHafta: hafta || 2, waiverSirasi: idler.slice(),
    takimlar: idler.map(t => ({ id: t, ad: t, kasa: 5000, kadro: Array.from({ length: 14 }, (_, j) => oyK(t + '-' + j, 62, j < 2 ? 'KL' : 'OS')) })),
    waiverListesi: [...new Set(talepler.map(x => x[1]))].map(i => ({ oyuncuId: i, oyuncuAd: i, eskiTakim: 'q' })),
    waiverTalepleri: talepler.map(x => ({ takim: x[0], oyuncuId: x[1], birakilacakId: null })) });
  const isleW = (L, m) => waiverIsle(L, { oyuncular: L.waiverListesi.map(x => oyK(x.oyuncuId, 70)) }, Object.assign({}, kur, { waiver: { acik: true, mod: m } }))
    .gecen.map(g => g.takim + ':' + g.oyuncuId).join(' ');
  const r1 = ligW(['a', 'b', 'c'], [['a', 'x'], ['a', 'y'], ['b', 'y'], ['a', 'z'], ['c', 'z']]), g1 = isleW(r1, 'rolling');
  ok('Ö-6a: rolling — talebi gecen takim AYNI islemede sona gider (a:x sonra b:y sonra c:z), sira a,b,c kalir', g1 === 'a:x b:y c:z' && r1.waiverSirasi.join('') === 'abc', g1 + ' / ' + r1.waiverSirasi.join(''));
  const r1b = ligW(['a', 'b'], [['a', 'x'], ['a', 'y']]), g1b = isleW(r1b, 'rolling');
  ok('Ö-6a: rolling — rakibi olmayan ikinci talep yine gecer', g1b === 'a:x a:y', g1b);
  const r1c = ligW(['a', 'b'], [['a', 'x'], ['a', 'y'], ['b', 'y']]), g1c = isleW(r1c, 'haftalikSifirla');
  ok('Ö-6a: haftalik sifirlama — sira islem icinde DONMEZ (eski davranis korunur)', g1c === 'a:x a:y' && r1c.waiverSirasi.join('') === 'ab', g1c);
  const kimler = ['ben', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9'], say = {}; let duzTers = true;
  for (let n = 0; n < 2200; n++) {
    const p = 'k' + n, d = isleW(ligW(kimler, kimler.map(t => [t, p])), 'yok');
    if (n < 50) duzTers = duzTers && d === isleW(ligW(kimler.slice().reverse(), kimler.slice().reverse().map(t => [t, p])), 'yok');
    const k = d.split(':')[0]; say[k] = (say[k] || 0) + 1;
  }
  const beklenen = 2200 / kimler.length, ki = kimler.reduce((t, k) => t + Math.pow((say[k] || 0) - beklenen, 2) / beklenen, 0);
  ok('Ö-6a: Öncelik yok — kura adil (11 takim, 2200 oyuncu, ki-kare < 25,2 = p 0,005) ve talep / liste sirasindan bagimsiz', ki < 25.2 && duzTers,
     'ki-kare ' + ki.toFixed(1) + ' · ayni sonuc ' + duzTers + ' · ' + JSON.stringify(say));
  const hL = h => isleW(ligW(kimler, kimler.map(t => [t, 'tek']), h), 'yok').split(':')[0];
  ok('Ö-6a: Öncelik yok — ayni oyuncu icin kura her hafta yeniden cekilir (20 haftada en az 5 farkli kazanan), ayni hafta ayni sonuc',
     new Set(Array.from({ length: 20 }, (_, i) => hL(i + 1))).size >= 5 && hL(3) === hL(3), String(new Set(Array.from({ length: 20 }, (_, i) => hL(i + 1))).size));
  const rk = ligW(['a', 'b'], [['a', 'x'], ['b', 'x']]);
  const gk = waiverIsle(rk, { oyuncular: [oyK('x', 70)] }, Object.assign({}, kur, { waiver: { acik: true, mod: 'yok' } })).gecmeyen;
  ok('Ö-6a: Öncelik yok — kaybedene kurada kaybettigi soylenir (oncelik denmez)', gk.length === 1 && /kura/i.test(gk[0].sebep) && !/öncelik/i.test(gk[0].sebep), JSON.stringify(gk.map(x => x.sebep)));
  ok('waiver gecmisi oyuncu ve birakilan KIMLIGI saklar', isle.gecen[0] && isle.gecen[0].oyuncuId === hedef.id
     && isle.gecen[0].birakilanAd === kadro2[7].ad, JSON.stringify(isle.gecen[0] || {}));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
