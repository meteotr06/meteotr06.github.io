// MAC PRIMI
//
// KULLANICININ ISTEGI (13 Kasim 2026):
//   "mac basina primler vs vererek performans filan arttirabilir
//    boyle kucuk seyler de eklenebilir"
//
// ZINCIR: prim sozu -> moral yukselir -> guc carpani -> mac sonucu
// Orta iki halka ZATEN VARDI (js/moral.js), bugun baglandi (KUSUR 30).
// Bu modul ilk halkayi ekliyor.
//
// NEDEN PRIMIN KENDI KATSAYISI VAR (olculdu 13 Kas 2026):
// moral.js'in guc formulu `1 + (form-50)/100 x 0,12 + (moral-60)/100 x 0,06`.
// Olculen moral araligi 51,7-72,7. En yuksek moralde bile moral terimi
//   (72,7-60)/100 x 0,06 = +%0,76
// yani primle morali tavana cikarsan BILE etki yuzde birin altinda kalir;
// kullanici hicbir sey hissetmez. Bu yuzden prim morali yukseltir AMA
// kendi `primGucEtkisi` katsayisiyla da calisir. Tek uygulama yolu
// korunur: her sey `moralDefteri.durumlar[id].gucCarpani` uzerinden
// gider, yani `onbiriUygula` disinda ikinci bir carpan yolu ACILMAZ.
// (Projenin uc ayri olcekleme damgasi sorunu buyumesin diye.)
//
// PRIM NE ZAMAN ODENIR: SOZ mactan once verilir, PARA yalniz GALIBIYETTE
// odenir. Gercek futboldaki galibiyet primi boyledir ve karar anlamli
// olur: "buyuk prim soyle, kazanirsan pahaliya mal olsun".
// Beraberlikte ucte biri odenir — bu oran UYDURMA DEGIL, UEFA'nin kendi
// prim merdiveninden: UCL 2,1m/700k · UEL 450k/150k · UECL 400k/133k,
// ucunde de tam 3:1. Bizim galibiyet/beraberlik geliri de 3,00/1,00.

import { haftalikMaas, paraTam } from './ekonomi.js?v=1797966499';
import { gucCarpani, moralAcikMi } from './moral.js?v=1797966499';
const MORAL_KAPALI = 'Moral kapalı: prim takımın gücünü moral üzerinden değiştirir, şu an etkisi olmaz. Söz verilemez.';
import { harcanabilirKasa } from './sezonprimi.js?v=1797966499';

export const VARSAYILAN_PRIM = {
  acik: true,
  /* Kademeler: haftalik maas carpani. Sezon maliyeti kontrolu:
     7G/4B/3M'lik bir takim "orta" (0,30) kademede sezonda
       7 x 0,30 + 4 x 0,10 = 2,50 haftalik maas odar.
     Sezon maasi 14 haftalik maas oldugundan prim/maas = %17,9.
     Borussia Dortmund'un resmi yillik raporunda olculen prim/taban maas
     orani %20,8 (2024/25) ve %26,6 (2023/24). "Yuksek" kademe (0,50)
     bizde %29,8 veriyor, yani band 18-30 gercek bandla ortusuyor. */
  /* KADEMELER YUKSELTILDI — 13 Kas 2026, DENGE KUSURU OLCULEREK DUZELTILDI.

     NE YANLISTI: ilk kademeler 0 / 0,15 / 0,30 / 0,50 idi ve olcum
     "yuksek prim veren takim hem daha cok puan aldi HEM kasasi daha
     dolu bitirdi" dedi (9,39 > 8,81). Yani prim bir KARAR degil,
     otomatik tercihti.
     SEBEBI TESADUF DEGIL, ARITMETIK:
       prim yalniz GALIBIYETTE odeniyor, galibiyet 3,00 getiriyor,
       en yuksek kademe 0,50 x 1,42 = 0,710 tutuyor
       -> prim, satin aldigi galibiyetin yalnizca %23,7'si.
       Basabas oran = 3,00 / 1,42 = 2,11.
       Eski tavan 0,50, yani basabasin DORTTE BIRI.
     Kazanma olasiligini bir nebze artiran her kademe, matematiksel
     olarak BEDAVA PARA oluyordu.

     IKI DUZELTME BIRLIKTE:
     (1) Tavan basabasa yaklastirildi: 0 / 0,30 / 0,70 / 1,20.
         1,20 x 1,42 = 1,70 ~ tam bir lig sirasi (12/7 = 1,714).
     (2) MAGLUBIYETTE DE odeniyor (hazirlik primi, ucte bir).
         Artik yuksek kademe yenilgide de 0,568 yakar; prim gercek bir
         risk tasir. "Her mac yuksek prim" artik bedava degil. */
  kademeler: [
    { kod: 'yok',    ad: 'Prim yok',    oran: 0.00 },
    { kod: 'dusuk',  ad: 'Düşük prim',  oran: 0.30 },
    { kod: 'orta',   ad: 'Orta prim',   oran: 0.70 },
    { kod: 'yuksek', ad: 'Yüksek prim', oran: 1.20 },
  ],
  beraberlikPayi: 1 / 3,     // UEFA merdiveni: galibiyet/beraberlik = 3:1
  /* HAZIRLIK PRIMI: maglubiyette de ucte biri odenir. Soz verilen para
     oynamanin karsiligidir; sonuca bagli olan yalniz ne KADARIDIR. */
  maglubiyetPayi: 1 / 3,
  /* Primin guce etkisi: EN YUKSEK kademede +%5 (0,05).
     Bu yorum 16 Kas 2026'da duzeltildi; eskiden "en yuksek kademe
     (0,50) -> +%2,5" ve "ev avantaji 0,105" yaziyordu. Iki sayi da
     bayatlamisti: en yuksek kademe 1,20, ev avantaji 0,26 oldu.
     Olcek karsilastirmasi (guncel): tam prim +%5, ev sahipligi +%26.
     Yani tam prim, ev sahipliginin yaklasik beste biri kadar.
     OLCULDU 24 Kas 2026 (js/prim-olcum.js primOlcumu — bu yorum eskiden VAR OLMAYAN bir isleve
     atif yapiyordu; etki hic olculmemisti). Eslesmis kopya, 35 sezon / 1.960 lig maci, prim veren
     takimin 490 maci, prim 'yok' iken fark tam 0 (duzenek temiz).
     YENIDEN OLCULDU 24 Kas aksam (K-28: gol orani 1,04 -> 1,19 kalibrasyonundan sonra eski hukum duser):
       dusuk : galibiyet %40,6 -> %43,1 · sezonda +0,89 puan (SH 0,27) · kasa -3,45/sezon
       orta  : galibiyet %40,6 -> %44,9 · sezonda +1,54 puan (SH 0,50) · kasa -8,77/sezon
       yuksek: galibiyet %40,6 -> %46,9 · sezonda +2,34 puan (SH 0,62) · kasa -15,75/sezon
     (1,04 iken: +0,6 / +1,5 / +2,5 puan, kasa -3,96 / -9,35 / -16,51 — sonuc ayni yonde, buyukluk yakin.)
     Yani 'tam prim ev sahipliginin beste biri' GUC olceginde dogru, SONUC olceginde degil: galibiyet
     sansinda ev avantajinin (~10 puan) yaklasik UCTE IKISI. Moral (+8) da guc carpanina bindigi icin
     toplam etki +%5'ten buyuk. Prim bedava degil: yuksek kademe sezonda ~15,7 oder, ~2,3 puan getirir. */
  primGucEtkisi: 0.05,
  /* Primin morale etkisi: tam primde +8 moral puani. Moral zaten
     51,7-72,7 araliginda oynuyor, +8 bu araligin yaklasik ucte biri. */
  primMoralEtkisi: 8,
  enCokMoral: 95,
};

export function primAyari(kurallar) {
  const k = (kurallar && kurallar.prim) || {};
  const a = Object.assign({}, VARSAYILAN_PRIM, k);
  if (kurallar && kurallar.ekonomi && kurallar.ekonomi.acik === false) a.acik = false;   // Ö-7q: ekonomi kapaliysa prim de kapali (tek kapi)
  return a;
}

/** Kademe kodundan oran. Bilinmeyen kod 0 doner (sessizce prim vermez). */
export function kademeOrani(kod, kurallar) {
  const a = primAyari(kurallar);
  const k = a.kademeler.find(x => x.kod === kod);
  return k ? Number(k.oran) || 0 : 0;
}

/**
 * Gelecek hafta icin prim sozu verir.
 * Soz LIGE yazilir, takima degil: hangi haftaya ait oldugu belli olsun
 * ve eski bir soz yeni haftada sessizce tekrar uygulanmasin.
 *
 * @param {object} lig
 * @param {string} takimId
 * @param {string} kademeKod
 * @returns {{tamam:boolean, sebep?:string, oran?:number, tahminiTutar?:number}}
 */
export function primSozVer(lig, takimId, kademeKod, kurallar) {
  const a = primAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Prim kapalı.' };
  if (!moralAcikMi(kurallar)) return { tamam: false, sebep: MORAL_KAPALI };   // 0c: etkisiz soz verilmez
  if (!lig || !Array.isArray(lig.takimlar)) return { tamam: false, sebep: 'Lig yok.' };
  const t = lig.takimlar.find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const oran = kademeOrani(kademeKod, kurallar);
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const tutar = Math.round(maas * oran * 1000) / 1000;

  /* SOZ VERILEBILIR MI: kasada o para YOKSA soz verilmez.
     Yoksa kullanici odeyemeyecegi primi vaat eder, kazanir ve kasa
     eksiye duser — "sessizce bati" durumu. */
  const kasa = harcanabilirKasa(lig, t);   // Ö-23: sezon primi blokaji dusulur
  if (oran > 0 && tutar > kasa) {
    return { tamam: false, oran, tahminiTutar: tutar,
      /* TURKCE PARA BICIMI (24 Kas 2026, 8097'de goruldu: 'Kasanda 1.64 var'): paraYaz ile. */
      sebep: 'Harcanabilir paran ' + paraTam(kasa, (kurallar || {}).ekonomi) + ', bu prim kazanırsan '
        + paraTam(tutar, (kurallar || {}).ekonomi) + ' tutar. Söz veremezsin.' };
  }

  lig.primDefteri = lig.primDefteri || { sozler: {}, gecmis: [] };
  const hafta = (Number(lig.oynananHafta) || 0) + 1;   // GELECEK hafta
  lig.primDefteri.sozler[takimId] = { hafta, kademe: kademeKod, oran };
  return { tamam: true, oran, tahminiTutar: tutar, hafta };
}

/** Bir takimin su anki sozu (yalniz GELECEK hafta icin gecerli). */
export function primSozu(lig, takimId) {
  const d = (lig || {}).primDefteri;
  if (!d || !d.sozler) return null;
  const s = d.sozler[takimId];
  if (!s) return null;
  const hafta = (Number(lig.oynananHafta) || 0) + 1;
  return s.hafta === hafta ? s : null;       // eski soz GECERSIZ
}

/**
 * Prim sozunu MORAL DEFTERINE isler. `haftaOynat` icinde,
 * `defteriYenile`den SONRA ve maclardan ONCE cagrilir.
 *
 * Tek uygulama yolu: durumun `moral` ve `gucCarpani` alanlari guncellenir.
 * Ikinci bir carpan yolu acilmaz.
 *
 * @returns {{islenen:number, takim:number, ayrinti:Array}}
 */
export function primiMoraleIsle(lig, kurallar) {
  const a = primAyari(kurallar);
  const bos = { islenen: 0, takim: 0, ayrinti: [] };
  if (!a.acik || !lig || !lig.moralDefteri || !lig.moralDefteri.durumlar) return bos;

  const durumlar = lig.moralDefteri.durumlar;
  let islenen = 0, takimSayisi = 0;
  const ayrinti = [];
  for (const t of lig.takimlar || []) {
    const s = primSozu(lig, t.id);
    if (!s || !(s.oran > 0)) continue;
    takimSayisi++;
    /* BOLEN ARTIK KADEME LISTESINDEN GELIYOR (16 Kas 2026).
       NE YANLISTI: bolen 0,50 diye SABIT yazilmisti; o zamanki en
       yuksek kademe 0,50 idi ve "tam primde tam etki" dogruydu.
       Kademeler sonradan 1,20'ye cikarildi, bolen unutuldu. Sonuc:
       prim belgelenenin 2,4 KATI guclu calisiyordu.
       OLCULDU 16 Kas 2026:
         kademe 0,30 -> guc +%3,0  (belgelenen +%1,3) · moral +4,8
         kademe 0,70 -> guc +%7,0  (belgelenen +%2,9) · moral +11,2
         kademe 1,20 -> guc +%12,0 (belgelenen +%5,0) · moral +19,2
       +%12 guc, ev sahibi avantajinin (0,26) neredeyse yarisi kadar
       — yani gizli ve cok buyuk bir kaldiractı.
       Ayar tek yerden yapilsin diye bolen artik en yuksek kademeden
       okunuyor; kademeler degisirse kendiliginde dogru kalir.
       Etkinin BUYUKLUGU hala tek bir sayidan ayarlanir:
       prim.primGucEtkisi (0,05 = tam primde +%5). */
    const enYuksekKademe = (a.kademeler || [])
      .reduce((en, k) => Math.max(en, Number(k && k.oran) || 0), 0) || 0.5;
    const moralEk = a.primMoralEtkisi * (s.oran / enYuksekKademe);
    const gucEk = 1 + a.primGucEtkisi * (s.oran / enYuksekKademe);
    let n = 0;
    for (const o of t.kadro || []) {
      const d = o && durumlar[o.id];
      if (!d) continue;
      d.moral = Math.min(a.enCokMoral, (Number(d.moral) || 60) + moralEk);
      /* IKI PRIM BIRBIRINI SILMIYOR ARTIK (16 Kas 2026).
         NE YANLISTI: hem mac primi (prim.js) hem sezon primi
         (sezonprimi.js) `d.gucCarpani` alanina, tabani moral.js
         formuluyle YENIDEN hesaplayip kendi katsayisini carparak
         yaziyordu. Yani hangisi SONRA kosarsa otekini siliyordu.
         OLCULDU 16 Kas 2026: taban 1,00 · mac primi x1,05 ·
         sezon primi x1,03 · ikisi birlikte 1,0815 OLMALI, ama
         ekrana 1,03 gidiyordu. Yonetici iki primi birden verince
         mac priminin guc etkisi TAMAMEN kayboluyordu — parayi
         odeyip karsiligini alamiyordu.
         COZUM: her prim kendi katsayisini AYRI alanda tutar;
         gucCarpani ikisinin carpimindan kurulur. Boylece kosma
         sirasi onemsizlesir ve yeni bir prim turu eklenirse ayni
         yerden katilir. */
      /* Taban moral.js formuluyle YENIDEN hesaplanir (yeni moral
         degeriyle); boylece moralin kendi etkisi iki kez sayilmaz. */
      d.primGucEk = gucEk;
      const taban = gucCarpani(d, kurallar);
      const toplamEk = (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1);
      d.gucCarpani = Math.round(taban * toplamEk * 10000) / 10000;
      d.primKademe = s.kademe;
      n++; islenen++;
    }
    ayrinti.push({ takim: t.id, kademe: s.kademe, oyuncu: n,
      moralEk: Math.round(moralEk * 10) / 10,
      gucEk: Math.round((gucEk - 1) * 10000) / 100 + '%' });
  }
  return { islenen, takim: takimSayisi, ayrinti };
}

/**
 * Mac sonucuna gore primi ODER. `kasayiIsle`den SONRA cagrilir ki
 * kasa defteri satiri zaten yazilmis olsun; prim ayri satir olarak
 * eklenir ve kullanici neyin ne oldugunu gorebilsin.
 *
 * @returns {Array<{takim, ad, kademe, sonuc, tutar, kasa}>}
 */
export function primiOde(lig, kurallar, haftaSonuclari) {
  const a = primAyari(kurallar);
  if (!a.acik || !lig || !moralAcikMi(kurallar)) return [];   // 0c: moral kapaliyken prim guce islenmedi -> odenmez
  const d = lig.primDefteri;
  if (!d || !d.sozler) return [];
  const ek = (kurallar && kurallar.ekonomi) || {};
  const hafta = Number(lig.oynananHafta) || 0;   // haftaOynat zaten artirdi
  const odenen = [];

  for (const t of lig.takimlar || []) {
    const s = d.sozler[t.id];
    if (!s || s.hafta !== hafta || !(s.oran > 0)) continue;
    let sonuc = null;
    for (const m of (haftaSonuclari || [])) {
      if (m.ev === t.id) sonuc = m.evGol > m.depGol ? 'G' : (m.evGol < m.depGol ? 'M' : 'B');
      else if (m.dep === t.id) sonuc = m.depGol > m.evGol ? 'G' : (m.depGol < m.evGol ? 'M' : 'B');
    }
    if (!sonuc) continue;
    const pay = sonuc === 'G' ? 1
      : (sonuc === 'B' ? (Number(a.beraberlikPayi) || 0)
        : (Number(a.maglubiyetPayi) || 0));
    if (pay <= 0) {
      odenen.push({ takim: t.id, ad: t.ad, kademe: s.kademe, sonuc, tutar: 0, kasa: t.kasa });
      continue;
    }
    const tutar = Math.round(haftalikMaas(t.kadro, ek) * s.oran * pay * 1000) / 1000;
    t.kasa = Math.round(((Number(t.kasa) || 0) - tutar) * 1000) / 1000;
    odenen.push({ takim: t.id, ad: t.ad, kademe: s.kademe, sonuc, tutar, kasa: t.kasa });
  }

  if (odenen.length) {
    d.gecmis = (d.gecmis || []).concat([{ hafta, odenen }]).slice(-30);
  }
  // Islenen sozler silinir: bir soz bir hafta icindir.
  for (const o of odenen) delete d.sozler[o.takim];
  return odenen;
}

/** Ekran icin: bir takimin prim dokumu. */
export function primDokumu(lig, takimId, kurallar) {
  const a = primAyari(kurallar);
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return null;
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const soz = primSozu(lig, takimId);
  /* BOLEN MOTORLA AYNI KAYNAKTAN (17 Kas 2026, olculdu).
     Asagida 0,50 SABIT yaziliydi; motor ise en yuksek kademeyi
     bolen aliyor (bu dosyada `enYuksekKademe`). Kademeler
     0 / 0,30 / 0,70 / 1,20 oldugundan yuksek primde motor +%5
     uygularken ekran +%12 yaziyordu — 2,4 KAT. Kullanici odedigi
     primin karsiligini iki kattan fazla saniyordu. */
  const enYuksek = (a.kademeler || [])
    .reduce((en, k) => Math.max(en, Number(k && k.oran) || 0), 0) || 0.5;
  const mAcik = moralAcikMi(kurallar);   // 0c: moral kapaliyken prim etkisiz -> ekran kapali + nedeni
  return {
    acik: a.acik && mAcik,
    moralKapali: !!a.acik && !mAcik,
    haftalikMaas: Math.round(maas * 1000) / 1000,
    kasa: Number(t.kasa) || 0,
    soz,
    kademeler: a.kademeler.map(k => ({
      kod: k.kod, ad: k.ad, oran: k.oran,
      galibiyette: Math.round(maas * k.oran * 1000) / 1000,
      beraberlikte: Math.round(maas * k.oran * a.beraberlikPayi * 1000) / 1000,
      maglubiyette: Math.round(maas * k.oran * (Number(a.maglubiyetPayi) || 0) * 1000) / 1000,
      gucEtkisi: Math.round(a.primGucEtkisi * (k.oran / enYuksek) * 10000) / 100,
      /* 25 Kas 2026: ham kasaya bakiyordu, soz kapisi ise BLOKE dusulmus kasaya; dugme acik gorunup soz reddediliyordu. Tek kapi. */
      kasayaSigar: !(k.oran > 0) || Math.round(maas * k.oran * 1000) / 1000 <= harcanabilirKasa(lig, t),
    })),
    beraberlikPayi: a.beraberlikPayi,
  };
}

/* ==========================================================================
   SINAMA
   ========================================================================== */

export function primSinamasi(kurallar) {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });
  const ku = kurallar || {};

  // Sahte lig
  const oyuncu = (i) => ({ id: 'p' + i, ad: 'O' + i, mevki: 'OS', yas: 25,
    reyting: 70, hucum: 60, orta: 70, defans: 55, kaleci: 10, hiz: 64, deger: 5 });
  const lig = {
    oynananHafta: 3,
    takimlar: [
      { id: 'ben', ad: 'Benim', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(i)) },
      { id: 'r0', ad: 'Rakip', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(100 + i)) },
    ],
    moralDefteri: { durumlar: {} },
  };
  for (const t of lig.takimlar) {
    for (const o of t.kadro) {
      lig.moralDefteri.durumlar[o.id] = { id: o.id, form: 50, moral: 60, gucCarpani: 1 };
    }
  }

  // 1) Kademe oranlari
  ok('kademe oranları', kademeOrani('yuksek', ku) === 1.20 && kademeOrani('yok', ku) === 0,
    kademeOrani('yuksek', ku) + '');
  ok('bilinmeyen kademe 0 döner', kademeOrani('uydurma', ku) === 0);

  // 2) Soz verme
  const s1 = primSozVer(lig, 'ben', 'orta', ku);
  ok('söz verilebildi', s1.tamam, s1.sebep || '');
  ok('söz GELECEK haftaya yazıldı', s1.hafta === 4, s1.hafta + '');
  ok('eski haftanın sözü geçersiz',
    (() => { const eski = { hafta: 1, oran: 0.3 };
      lig.primDefteri.sozler.r0 = eski; return primSozu(lig, 'r0') === null; })());

  // 3) Kasaya sigmayan prim reddedilir
  const yoksul = { ...lig, takimlar: [{ id: 'z', ad: 'Yoksul', kasa: 0.01,
    kadro: lig.takimlar[0].kadro }] };
  const s2 = primSozVer(yoksul, 'z', 'yuksek', ku);
  ok('kasa yetmezse söz verilmez', !s2.tamam && /Söz veremezsin/.test(s2.sebep || ''),
    s2.sebep || '');

  // 4) Morale isleme
  const once = lig.moralDefteri.durumlar.p0.gucCarpani;
  const r = primiMoraleIsle(lig, ku);
  const sonraKat = lig.moralDefteri.durumlar.p0.gucCarpani;
  ok('prim morale işlendi', r.islenen === 15 && r.takim === 1,
    r.islenen + ' oyuncu / ' + r.takim + ' takım');
  ok('güç çarpanı yükseldi', sonraKat > once, once + ' → ' + sonraKat);
  ok('moral yükseldi', lig.moralDefteri.durumlar.p0.moral > 60,
    lig.moralDefteri.durumlar.p0.moral + '');
  ok('rakibin çarpanı DEĞİŞMEDİ',
    lig.moralDefteri.durumlar.p100.gucCarpani === 1,
    lig.moralDefteri.durumlar.p100.gucCarpani + '');

  // 5) Odeme — galibiyet
  lig.oynananHafta = 4;
  const gal = primiOde(lig, ku, [{ ev: 'ben', dep: 'r0', evGol: 2, depGol: 1 }]);
  ok('galibiyette prim ödendi', gal.length === 1 && gal[0].tutar > 0,
    JSON.stringify(gal[0] || {}));
  ok('kasa düştü', lig.takimlar[0].kasa < 20, lig.takimlar[0].kasa + '');
  ok('söz işlendikten sonra silindi', !lig.primDefteri.sozler.ben);

  /* Ö-7q (gece denetimi): ekonomi KAPALIYKEN prim isliyor, kasa yalniz azaliyordu (kural: 'para hic islemez'). */
  { const kuK = Object.assign({}, ku, { ekonomi: Object.assign({}, ku.ekonomi || {}, { acik: false }) });
    const lk = JSON.parse(JSON.stringify(lig)); lk.oynananHafta = 3; lk.takimlar[0].kasa = 20;
    const rk = primSozVer(lk, 'ben', 'yuksek', kuK);
    lk.primDefteri = { sozler: { ben: { hafta: 4, kademe: 'yuksek', oran: 1.2 } }, gecmis: [] }; lk.oynananHafta = 4;
    const ok2 = primiOde(lk, kuK, [{ ev: 'ben', dep: 'r0', evGol: 2, depGol: 1 }]);
    ok('Ö-7q: ekonomi kapaliyken prim sozu verilmez, bekleyen soz kasadan DUSMEZ', !rk.tamam && ok2.length === 0 && lk.takimlar[0].kasa === 20 && primAyari(kuK).acik === false, JSON.stringify({ rk: rk.tamam, odenen: ok2.length, kasa: lk.takimlar[0].kasa })); }
  // 6) Odeme — maglubiyet (prim odenmez)
  lig.oynananHafta = 4;
  lig.takimlar[0].kasa = 20;
  primSozVer(lig, 'ben', 'yuksek', ku);
  lig.primDefteri.sozler.ben.hafta = 4;
  const mag = primiOde(lig, ku, [{ ev: 'ben', dep: 'r0', evGol: 0, depGol: 2 }]);
  /* ARTIK MAGLUBIYETTE DE ODENIYOR (hazirlik primi, ucte bir) —
     bu bilincli bir denge duzeltmesi, bkz. kademe tablosundaki not. */
  const beklenenMag = Math.round(haftalikMaas(lig.takimlar[0].kadro, ku.ekonomi || {})
    * 1.20 * (1 / 3) * 1000) / 1000;
  ok('mağlubiyette üçte bir ödenir',
    mag.length === 1 && Math.abs(mag[0].tutar - beklenenMag) < 0.002,
    (mag[0] || {}).tutar + ' ≈ ' + beklenenMag);
  ok('kasa mağlubiyette de düştü', lig.takimlar[0].kasa < 20,
    lig.takimlar[0].kasa + '');

  // 7) Beraberlikte ucte bir
  lig.takimlar[0].kasa = 20;
  primSozVer(lig, 'ben', 'yuksek', ku);
  lig.primDefteri.sozler.ben.hafta = 4;
  const ber = primiOde(lig, ku, [{ ev: 'ben', dep: 'r0', evGol: 1, depGol: 1 }]);
  const beklenen = Math.round(haftalikMaas(lig.takimlar[0].kadro, ku.ekonomi || {})
    * 1.20 * (1 / 3) * 1000) / 1000;
  ok('beraberlikte tam üçte bir ödenir',
    Math.abs(ber[0].tutar - beklenen) < 0.002, ber[0].tutar + ' ≈ ' + beklenen);

  /* 0c (8 Ara gece, psikoloji sentezi Adim 0): MORAL KAPALIYKEN prim guce/morale HIC islenmiyor (primiMoraleIsle moralDefteri ister),
     ama ekran 'Takim gucu +%5' yaziyor, soz veriliyor, galibiyette para odeniyordu: kullanici karsiliksiz para veriyordu.
     Rol sozu (uygulama.js 'moral kapaliyken') gibi: moral kapaliyken soz yok, odeme yok, ekran nedenini soyler. */
  { const kk = Object.assign({}, ku, { moral: Object.assign({}, ku.moral || {}, { acik: false }) });
    const L0 = { oynananHafta: 3, takimlar: [{ id: 'ben', ad: 'Benim', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(200 + i)) }] };
    const sv = primSozVer(L0, 'ben', 'orta', kk);
    ok('0c: moral kapaliyken prim sozu verilmez (etkisi yok), nedeni soylenir', !sv.tamam && /[Mm]oral kapalı/.test(sv.sebep || ''), JSON.stringify(sv));
    L0.primDefteri = { sozler: { ben: { hafta: 4, kademe: 'orta', oran: kademeOrani('orta', ku) } }, gecmis: [] }; L0.oynananHafta = 4;
    const od = primiOde(L0, kk, [{ ev: 'ben', dep: 'x', evGol: 2, depGol: 0, hafta: 4 }]);
    ok('0c: moral kapaliyken eski soz icin prim ODENMEZ, kasa 20 kalir', od.length === 0 && L0.takimlar[0].kasa === 20, JSON.stringify({ od, kasa: L0.takimlar[0].kasa }));
    const dk = primDokumu(L0, 'ben', kk);
    ok('0c: moral kapaliyken dokum kapali ve moralKapali der (ekran "+%5" yazmaz)', !!dk && dk.acik === false && dk.moralKapali === true, JSON.stringify(dk && { acik: dk.acik, mk: dk.moralKapali }));
    const L1 = { oynananHafta: 3, takimlar: [{ id: 'ben', ad: 'Benim', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(300 + i)) }] };
    const sv1 = primSozVer(L1, 'ben', 'orta', ku), dk1 = primDokumu(L1, 'ben', ku);
    ok('0c (degismeyen): moral acikken soz verilir, dokum acik', sv1.tamam && dk1.acik !== false && !dk1.moralKapali, JSON.stringify({ sv1, acik: dk1.acik })); }

  return { toplam: sonuc.length, gecen: sonuc.filter(s => s.gecti).length, sonuc };
}
