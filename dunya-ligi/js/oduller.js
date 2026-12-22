// ODULLER — maçın oyuncusu, Altın Ayakkabı, Yılın Oyuncusu
//
// KULLANICININ ISTEGI (13 Kasim 2026):
//   "ballon d'or filan verelim, benzer oduller filan da,
//    macin oyuncusu, para filan"
//   "altin ayakkabi arastir, bu tarz eglenceli seyleri de ekleyelim"
//
// TASARIM KARARI — NEDEN ODUL PARA VE MORAL VERIR:
// Odul yalniz bir yazi olursa oyuna hicbir sey katmaz. Burada iki sey
// yapar: kulube PARA, oyuncuya MORAL. Moral zaten maca etki ediyor
// (moral.js, 13 Kas'ta baglandi), yani odul gercekten bir sonuc uretir.
//
// ODUL TUTARLARI BIZIM KENDI SAYILARIMIZDAN TURETILDI (uydurma yok):
//   macin oyuncusu  = galibiyetGeliri x 0,05  = 3,00 x 0,05 = 0,15
//   Altin Ayakkabi  = siralamaGeliri  x 0,08  = 12,0 x 0,08 = 0,96
//   Yilin Oyuncusu  = siralamaGeliri  x 0,125 = 12,0 x 0,125 = 1,50
// Olcek karsilastirmasi: bir sezonda 14 mac oynanir, kullanici en cok
// 14 kez macin oyuncusunu cikarabilir -> 2,10, yani sezon sonu birinci
// odulunun (12,0) altida biri. Odul oyunu bozmaz, suslemez de gecer.
//
// MACIN OYUNCUSU PUANI — agirliklar motorun kendi olceginden:
//   gol +3 · asist +2 · sari -0,5 · kirmizi -3 · kazanan takimda +1
// Neden gol 3 asist 2: mac geliri de galibiyet 3 / beraberlik 1, yani
// oyunun kendi "3'e 1" merdiveni. Kirmizi kart golun tamamini siler.
// BERABERLIK KURALI tohumsuz ve KESINDIR: esitlikte once daha az kart,
// sonra oyuncu kimligi alfabetik. Rastgelelik YOK — ayni mac her zaman
// ayni oyuncuyu secer (projenin tohumlu olma kurali).

import { gucCarpani, defteriYenile, moralAcikMi } from './moral.js?v=1797931339';
import { kralliklar } from './lig.js?v=1797931339';

export const VARSAYILAN_ODUL = {
  acik: true,
  // puanlama
  golPuani: 3,
  asistPuani: 2,
  sariCezasi: 0.5,
  kirmiziCezasi: 3,
  kazananBonusu: 1,
  // para carpanlari (yukarida turetildi)
  macinOyuncusuCarpani: 0.05,    // x galibiyetGeliri
  altinAyakkabiCarpani: 0.08,    // x siralamaGeliri
  yilinOyuncusuCarpani: 0.125,   // x siralamaGeliri
  // moral
  macinOyuncusuMoral: 4,
  sezonOduluMoral: 10,
  enCokMoral: 95,
};

export function odulAyari(kurallar) {
  return Object.assign({}, VARSAYILAN_ODUL, (kurallar && kurallar.odul) || {});
}

/* ==========================================================================
   MAÇIN OYUNCUSU
   ========================================================================== */

/**
 * Bir macin oyuncusunu secer. SAF islev: hicbir seyi degistirmez.
 *
 * @param {object} mac lig.sonuclar elemani
 * @param {object} kurallar
 * @returns {{oyuncuId, ad, takim, puan, gol, asist, sari, kirmizi}|null}
 */
export function macinOyuncusu(mac, kurallar) {
  const a = odulAyari(kurallar);
  if (!a.acik || !mac || !Array.isArray(mac.olaylar)) return null;

  const kazanan = mac.evGol > mac.depGol ? mac.ev
    : (mac.depGol > mac.evGol ? mac.dep : null);

  const tablo = {};
  const al = (id, ad, takim) => {
    if (!id) return null;
    if (!tablo[id]) tablo[id] = { oyuncuId: id, ad: ad || id, takim,
      gol: 0, asist: 0, sari: 0, kirmizi: 0 };
    return tablo[id];
  };
  for (const o of mac.olaylar) {
    if (o.tur === 'gol') {
      const g = al(o.oyuncuId, o.oyuncu, o.takim); if (g) g.gol++;
      const s = al(o.asistId, o.asist, o.takim); if (s) s.asist++;
    } else if (o.tur === 'sari') {
      const k = al(o.oyuncuId, o.oyuncu, o.takim); if (k) k.sari++;
    } else if (o.tur === 'kirmizi') {
      const k = al(o.oyuncuId, o.oyuncu, o.takim); if (k) k.kirmizi++;
    }
  }
  /* G-1 (25 Kas 2026) TEK KAPI: motor-2 macinin adami macin KENDI puanindan (kayitta). Eskiden odul gol-asist formulunden, kayit puandan
     geliyordu: 779 macin 320 tanesinde (%41) iki ayri oyuncu. Motor-1 ve eski kayitta asagidaki formul. */
  const m2 = mac.istatistik && mac.istatistik.motor === 2 ? mac.istatistik.macAdami : null;
  if (m2 && m2.oyuncuId) return Object.assign({ gol: 0, asist: 0, sari: 0, kirmizi: 0 }, tablo[m2.oyuncuId], { oyuncuId: m2.oyuncuId, ad: m2.ad, takim: m2.takim, puan: m2.puan, macPuani: m2.puan });
  const liste = Object.values(tablo);
  if (!liste.length) return null;        // golsuz kartsiz mac: odul YOK

  for (const x of liste) {
    x.puan = x.gol * a.golPuani + x.asist * a.asistPuani
      - x.sari * a.sariCezasi - x.kirmizi * a.kirmiziCezasi
      + (kazanan && x.takim === kazanan ? a.kazananBonusu : 0);
  }
  /* KESIN SIRALAMA — rastgelelik yok:
     1) puan buyuk  2) kart az  3) kimlik alfabetik */
  liste.sort((x, y) => (y.puan - x.puan)
    || ((x.sari + x.kirmizi) - (y.sari + y.kirmizi))
    || String(x.oyuncuId).localeCompare(String(y.oyuncuId)));

  const en = liste[0];
  /* Puani SIFIR ya da ALTINDA olan oyuncuya "macin oyuncusu" denmez.
     Kirmizi kart gorup odul almak sacma olurdu. */
  return en.puan > 0 ? en : null;
}

/* ==========================================================================
   SEZON ODULLERI
   ========================================================================== */

/**
 * K-G1 (kullanici karari 25 Kas 2026): Yilin Kalecisi ve Yilin Savunmacisi — UNVAN, para yok. Gol-asist formulu bu mevkileri hic secmiyordu (105 sezonda 0).
 * Motor-2 puani olan sezonda ortalama mac puani; klasik motorda gol yenmeyen mac sayisi (savunmacida + gol ve asist yari puan). En az maclarin yarisinda oynamis olmali.
 * SAF islev; mevkisi bugunku kadrolardan okunur (kadroda olmayan oyuncu secilmez).
 */
export function mevkiOdulleri(lig) {
  const bilgi = {}; for (const t of (lig && lig.takimlar) || []) for (const o of t.kadro || []) if (o && o.id) bilgi[o.id] = { ad: o.ad, takim: t.id, mevki: o.mevki };
  const s = {}, al = id => (s[id] = s[id] || { mac: 0, temiz: 0, yenilen: 0, katki: 0, puanTop: 0, puanN: 0 }); let mac = 0;
  for (const m of (lig && lig.sonuclar) || []) {
    mac++;
    for (const [trf, yenilen] of [['ev', m.depGol], ['dep', m.evGol]]) {
      const dk = m[trf + 'Dakika'], l = dk ? Object.keys(dk).filter(id => Number(dk[id]) >= 60) : (m[trf + 'OnbirId'] || []);
      for (const id of l) { const x = al(id); x.mac++; x.yenilen += Number(yenilen) || 0; if (!Number(yenilen)) x.temiz++; }
    }
    for (const o of m.olaylar || []) if (o && o.tur === 'gol') { if (o.oyuncuId) al(o.oyuncuId).katki += 1; if (o.asistId) al(o.asistId).katki += 0.5; }
    if (m.m2 && Array.isArray(m.m2.o)) for (const p of m.m2.o) { const pn = m.m2.k ? p[3] : p[5]; if (pn > 0) { const x = al(p[0]); x.puanTop += pn / 10; x.puanN++; } }
  }
  const tk = Math.max(1, ((lig && lig.takimlar) || []).length), enAz = Math.max(1, Math.floor(mac * 2 / tk / 2));
  const sec = grup => {
    const l = Object.keys(s).filter(id => bilgi[id] && grup.includes(bilgi[id].mevki) && s[id].mac >= enAz).map(id => {
      const x = s[id], m2 = x.puanN >= enAz; return Object.assign({ oyuncuId: id, mac: x.mac, temiz: x.temiz, yenilen: x.yenilen, ortPuan: m2 ? Math.round(x.puanTop / x.puanN * 100) / 100 : null, deger: m2 ? x.puanTop / x.puanN : x.temiz + (grup[0] === 'KL' ? 0 : x.katki * 0.5) - x.yenilen / 100 }, bilgi[id]); });
    const puanli = l.filter(x => x.ortPuan !== null), kume = puanli.length ? puanli : l;
    return kume.sort((a, b) => b.deger - a.deger || a.yenilen - b.yenilen || (String(a.oyuncuId) < String(b.oyuncuId) ? -1 : 1))[0] || null;
  };
  return { yilinKalecisi: sec(['KL']), yilinSavunmacisi: sec(['STP', 'SLB', 'SGB']) };
}

/**
 * Sezon odullerini hesaplar. SAF islev.
 *
 * YILIN OYUNCUSU PUANI: gol + asist + macin oyuncusu sayisi, takimin
 * sezon sonu sirasi ile agirliklandirilir. Gercek Ballon d'Or da takim
 * basarisini sayar; burada acik bir formul var, "jüri" yok.
 *   puan = gol x 3 + asist x 2 + macinOyuncusu x 2 + takimPayi
 *   takimPayi = (takimSayisi - sira + 1) / takimSayisi x 5
 *
 * @returns {{altinAyakkabi, yilinOyuncusu, asistKrali, macinOyuncusuTablosu}}
 */
export function sezonOdulleri(lig, kurallar, siraliTablo) {
  const a = odulAyari(kurallar);
  if (!a.acik || !lig) return null;
  const k = kralliklar(lig);

  // Macin oyuncusu sayaci
  const moSayac = {};
  for (const m of (lig.sonuclar || [])) {
    const mo = macinOyuncusu(m, kurallar);
    if (!mo) continue;
    moSayac[mo.oyuncuId] = moSayac[mo.oyuncuId]
      || { oyuncuId: mo.oyuncuId, ad: mo.ad, takim: mo.takim, n: 0 };
    moSayac[mo.oyuncuId].n++;
  }

  const sira = {};
  const tablo = siraliTablo || [];
  tablo.forEach((t, i) => { sira[t.id] = i + 1; });
  const takimSayisi = Math.max(1, tablo.length || (lig.takimlar || []).length);

  // Yilin oyuncusu
  const puanlar = {};
  const ekle = (id, ad, takim, alan, n) => {
    if (!id) return;
    puanlar[id] = puanlar[id] || { oyuncuId: id, ad, takim, gol: 0, asist: 0, mo: 0 };
    puanlar[id][alan] += n;
  };
  for (const g of k.tum.gol) ekle(g.oyuncuId || g.ad, g.ad, g.takim, 'gol', g.n);        // Ö-39: kesilmemis liste
  for (const s of k.tum.asist) ekle(s.oyuncuId || s.ad, s.ad, s.takim, 'asist', s.n);
  for (const m of Object.values(moSayac)) ekle(m.oyuncuId, m.ad, m.takim, 'mo', m.n);

  const liste = Object.values(puanlar);
  for (const x of liste) {
    const s = sira[x.takim] || takimSayisi;
    x.takimPayi = Math.round(((takimSayisi - s + 1) / takimSayisi) * 5 * 100) / 100;
    x.puan = Math.round((x.gol * a.golPuani + x.asist * a.asistPuani
      + x.mo * 2 + x.takimPayi) * 100) / 100;
  }
  liste.sort((x, y) => (y.puan - x.puan)
    || String(x.oyuncuId).localeCompare(String(y.oyuncuId)));

  const e = (kurallar && kurallar.ekonomi) || {};
  const gal = Number(e.galibiyetGeliri) || 0;
  const sir = Number(e.siralamaGeliri) || 0;

  const mv = mevkiOdulleri(lig);
  return {
    yilinKalecisi: mv.yilinKalecisi, yilinSavunmacisi: mv.yilinSavunmacisi,
    altinAyakkabi: k.gol[0] ? Object.assign({}, k.gol[0],
      { odul: Math.round(sir * a.altinAyakkabiCarpani * 100) / 100 }) : null,
    asistKrali: k.asist[0] || null,
    yilinOyuncusu: liste[0] ? Object.assign({}, liste[0],
      { odul: Math.round(sir * a.yilinOyuncusuCarpani * 100) / 100 }) : null,
    macinOyuncusuTablosu: Object.values(moSayac).sort((x, y) => y.n - x.n).slice(0, 10),
    macinOyuncusuOdulu: Math.round(gal * a.macinOyuncusuCarpani * 100) / 100,
    siralama: liste.slice(0, 10),
  };
}

/* ==========================================================================
   UYGULAMA — para ve moral
   ========================================================================== */

/**
 * Bir haftanin maclarinda macin oyuncusunu secer, kulube PARA ve
 * oyuncuya MORAL verir. `haftaOynat` icinde cagrilir.
 *
 * AYNI HAFTA IKI KEZ ISLENMEZ: defterde islenenHaftalar tutulur.
 */
export function haftaOdulleriniIsle(lig, kurallar, haftaSonuclari) {
  const a = odulAyari(kurallar);
  if (!a.acik || !lig) return { secilen: [], atlandi: 'kapalı' };
  const hafta = Number(lig.oynananHafta) || 0;
  /* SEZON (24 Kas 2026, N-6a): anahtar 'sezon|hafta'. Eskiden yalniz hafta numarasi vardi ve defter yeni sezonda
     sifirlanmiyordu -> 2. sezondan itibaren her hafta "zaten islendi" (para + moral hic verilmedi). */
  const sezon = String(lig.sezon || '');
  const anahtar = sezon + '|' + hafta;
  lig.odulDefteri = lig.odulDefteri || { islenenHaftalar: [], gecmis: [] };
  const dft = lig.odulDefteri;
  if (!Array.isArray(dft.islenenHaftalar)) dft.islenenHaftalar = [];
  /* ESKI KAYIT GOCU: sayi olarak duran hafta, bu sezon henuz oynanmamis bir haftaysa (>= simdiki) ancak gecen
     sezondan kalmistir -> atilir; daha kucukse bu sezonun gecmis haftasidir -> sezona yazilir. */
  if (dft.islenenHaftalar.some(x => typeof x === 'number')) {
    dft.islenenHaftalar = dft.islenenHaftalar
      .filter(x => typeof x !== 'number' || x < hafta)
      .map(x => typeof x === 'number' ? sezon + '|' + x : x);
  }
  if (dft.islenenHaftalar.indexOf(anahtar) >= 0) {
    return { secilen: [], atlandi: 'bu hafta zaten işlendi' };
  }

  const e = (kurallar && kurallar.ekonomi) || {};
  /* Ö-7q: ekonomi kapaliyken para islemez; moral odulu kalir. */
  const tutar = e.acik === false ? 0 : Math.round((Number(e.galibiyetGeliri) || 0)
    * a.macinOyuncusuCarpani * 1000) / 1000;
  const durumlar = (lig.moralDefteri || {}).durumlar || null;

  const secilen = [];
  for (const m of (haftaSonuclari || [])) {
    const mo = macinOyuncusu(m, kurallar);
    if (!mo) continue;
    const t = (lig.takimlar || []).find(x => x.id === mo.takim);
    if (t) t.kasa = Math.round(((Number(t.kasa) || 0) + tutar) * 1000) / 1000;
    if (durumlar && durumlar[mo.oyuncuId]) {
      const d = durumlar[mo.oyuncuId];
      d.moral = Math.min(a.enCokMoral, (Number(d.moral) || 60) + a.macinOyuncusuMoral);
    }
    secilen.push(Object.assign({}, mo, { hafta, odul: tutar }));
  }

  dft.islenenHaftalar.push(anahtar);
  dft.islenenHaftalar = dft.islenenHaftalar.slice(-120);
  if (secilen.length) {
    dft.gecmis = (dft.gecmis || [])
      .concat([{ sezon: lig.sezon || null, hafta, secilen }]).slice(-30);
  }
  return { secilen, odul: tutar };
}

/* ==========================================================================
   SINAMA
   ========================================================================== */

/* MACIN OYUNCUSU MORALI MACA ULASIR (24 Kas 2026, denetim GERCEK: +4 moral maclardan SONRA o haftanin defterine
   yaziliyordu; bir sonraki hafta haftaOynat defteri BASTAN kurunca artis siliniyordu — ekran "morali yukseldi" diyor,
   hicbir maca etkisi yoktu). Artik kayittan (odulDefteri.gecmis) okunur ve defter tazelendikten SONRA, son oynanan
   haftanin oduluyle BIR SONRAKI maca islenir (soz.js ile ayni yol). Iki kez islenmez (d.odulIslendi). */
export function odulMoraliniIsle(lig, kurallar) {
  const a = odulAyari(kurallar);
  if (!a.acik || !lig || !lig.odulDefteri || !lig.moralDefteri || !lig.moralDefteri.durumlar) return 0;
  const durumlar = lig.moralDefteri.durumlar;
  /* SEZON (N-6a): yalniz BU sezonun kaydi; sezonsuz eski kayit hangi sezondan oldugu bilinmedigi icin islenmez
     (bir kez, bir oyuncunun +4 morali kaybolabilir; yanlis sezonun odulunu islemekten iyidir). Sondan aranir. */
  const hf = Number(lig.oynananHafta) || 0, sz = lig.sezon || null;
  const son = (lig.odulDefteri.gecmis || []).slice().reverse()
    .find(g => g && g.hafta === hf && g.sezon !== undefined && (g.sezon || null) === sz);
  let n = 0;
  for (const x of (son && son.secilen) || []) {
    const d = durumlar[x.oyuncuId];
    if (!d || d.odulIslendi) continue;
    d.moral = Math.min(a.enCokMoral, Math.round(((Number(d.moral) || 60) + a.macinOyuncusuMoral) * 10) / 10);
    const taban = gucCarpani(d, kurallar);
    d.gucCarpani = Math.round(taban * (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1) * 10000) / 10000;
    d.odulIslendi = true; n++;
  }
  return n;
}

export function odulSinamasi(kurallar) {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });
  const ku = kurallar || { ekonomi: { galibiyetGeliri: 3, siralamaGeliri: 12 } };

  const mac = {
    hafta: 1, ev: 'A', dep: 'B', evGol: 2, depGol: 1,
    olaylar: [
      { tur: 'gol', oyuncuId: 'p1', oyuncu: 'Ali', takim: 'A', asistId: 'p2', asist: 'Veli' },
      { tur: 'gol', oyuncuId: 'p1', oyuncu: 'Ali', takim: 'A' },
      { tur: 'gol', oyuncuId: 'p3', oyuncu: 'Can', takim: 'B' },
      { tur: 'sari', oyuncuId: 'p2', oyuncu: 'Veli', takim: 'A' },
    ],
  };

  const mo = macinOyuncusu(mac, ku);
  ok('maçın oyuncusu seçildi', !!mo, mo ? mo.ad + ' ' + mo.puan : 'yok');
  ok('iki gol atan kazandı', mo && mo.oyuncuId === 'p1', mo ? mo.oyuncuId : '');
  // p1: 2 gol x3 + kazanan 1 = 7
  ok('puan doğru hesaplandı', mo && mo.puan === 7, mo ? mo.puan + '' : '');

  // Ayni mac AYNI sonucu verir (tohumsuz, kesin)
  ok('aynı maç hep aynı oyuncuyu seçer',
    JSON.stringify(macinOyuncusu(mac, ku)) === JSON.stringify(macinOyuncusu(mac, ku)));

  /* Ö-7q: ekonomi KAPALIYKEN odul parasi da islemez (moral isler). */
  { const lk = { oynananHafta: 1, sezon: 'q', takimlar: [{ id: 'A', kasa: 5 }, { id: 'B', kasa: 5 }], moralDefteri: { durumlar: { p1: { moral: 60 } } } };
    const r = haftaOdulleriniIsle(lk, { ekonomi: { acik: false, galibiyetGeliri: 3 } }, [mac]);
    ok('Ö-7q: ekonomi kapaliyken macin oyuncusu PARA getirmez, moral isler', lk.takimlar[0].kasa === 5 && r.secilen.length === 1 && r.secilen[0].odul === 0 && lk.moralDefteri.durumlar.p1.moral > 60,
       JSON.stringify({ kasa: lk.takimlar[0].kasa, odul: r.secilen[0] && r.secilen[0].odul })); }
  // Kirmizi kart golu siler
  const kirmizi = JSON.parse(JSON.stringify(mac));
  kirmizi.olaylar.push({ tur: 'kirmizi', oyuncuId: 'p1', oyuncu: 'Ali', takim: 'A' });
  const mo2 = macinOyuncusu(kirmizi, ku);
  ok('kırmızı kart puanı düşürür', mo2 && mo2.puan < 7, mo2 ? mo2.puan + '' : '');

  // Olaysiz macta odul yok
  ok('olaysız maçta ödül yok',
    macinOyuncusu({ ev: 'A', dep: 'B', evGol: 0, depGol: 0, olaylar: [] }, ku) === null);

  // Negatif puanli tek aday varsa odul yok
  const sadeceKart = { ev: 'A', dep: 'B', evGol: 0, depGol: 0,
    olaylar: [{ tur: 'kirmizi', oyuncuId: 'p9', oyuncu: 'X', takim: 'A' }] };
  { const km = Object.assign({}, mac, { istatistik: { motor: 2, macAdami: { oyuncuId: 'kl1', ad: 'Kaleci Bir', takim: mac.ev, puan: 8.4 } } }), q = macinOyuncusu(km, ku);
    ok('G-1 motor-2 maçında ödül kayıttaki maç adamına (kaleci dahil)', q && q.oyuncuId === 'kl1' && q.macPuani === 8.4 && q.gol === 0 && JSON.stringify(macinOyuncusu(Object.assign({}, mac, { istatistik: { motor: 1 } }), ku)) === JSON.stringify(macinOyuncusu(mac, ku)), JSON.stringify(q)); }
  { const lg = { takimlar: [{ id: 'A', kadro: [{ id: 'k1', ad: 'Kaleci', mevki: 'KL' }, { id: 's1', ad: 'Stoper', mevki: 'STP' }] }, { id: 'B', kadro: [{ id: 'k2', ad: 'Kaleci 2', mevki: 'KL' }, { id: 's2', ad: 'Bek', mevki: 'SLB' }] }], sonuclar: [1, 2, 3, 4].map(i => ({ ev: 'A', dep: 'B', evGol: 1, depGol: i === 4 ? 2 : 0, evOnbirId: ['k1', 's1'], depOnbirId: ['k2', 's2'], olaylar: [] })) };
    const q = mevkiOdulleri(lg), m2 = JSON.parse(JSON.stringify(lg)); m2.sonuclar.forEach(m => { m.m2 = { k: 1, o: [['k1', 0, 90, 62, 0, 0, 0], ['k2', 1, 90, 81, 0, 0, 0], ['s1', 0, 90, 70, 0, 0, 0], ['s2', 1, 90, 66, 0, 0, 0]] }; }); const q2 = mevkiOdulleri(m2);
    ok('K-G1 klasik motorda temiz kale, yeni motorda ortalama puan secer; para yok', q.yilinKalecisi.oyuncuId === 'k1' && q.yilinKalecisi.temiz === 3 && q.yilinSavunmacisi.oyuncuId === 's1' && q2.yilinKalecisi.oyuncuId === 'k2' && q2.yilinKalecisi.ortPuan === 8.1 && q2.yilinKalecisi.odul === undefined && mevkiOdulleri({ takimlar: [], sonuclar: [] }).yilinKalecisi === null, JSON.stringify([q.yilinKalecisi, q2.yilinKalecisi])); }
  ok('sadece kart görende ödül yok', macinOyuncusu(sadeceKart, ku) === null);

  // Haftalik isleme: para ve moral
  const lig = {
    oynananHafta: 1,
    takimlar: [{ id: 'A', ad: 'A', kasa: 10, kadro: [] }, { id: 'B', ad: 'B', kasa: 10, kadro: [] }],
    sonuclar: [mac],
    moralDefteri: { durumlar: { p1: { id: 'p1', moral: 60, form: 50 } } },
  };
  const r = haftaOdulleriniIsle(lig, ku, [mac]);
  ok('ödül işlendi', r.secilen.length === 1, JSON.stringify(r.secilen[0] || {}));
  ok('kulübe para yazıldı', lig.takimlar[0].kasa === 10.15, lig.takimlar[0].kasa + '');
  ok('oyuncunun morali yükseldi', lig.moralDefteri.durumlar.p1.moral === 64,
    lig.moralDefteri.durumlar.p1.moral + '');

  // Ayni hafta iki kez islenmez
  const r2 = haftaOdulleriniIsle(lig, ku, [mac]);
  ok('aynı hafta iki kez işlenmez', r2.secilen.length === 0 && !!r2.atlandi, r2.atlandi);
  ok('kasa ikinci kez artmadı', lig.takimlar[0].kasa === 10.15, lig.takimlar[0].kasa + '');

  // Sezon odulleri
  const tabloSirali = [{ id: 'A' }, { id: 'B' }];
  const sez = sezonOdulleri(lig, ku, tabloSirali);
  ok('Altın Ayakkabı seçildi', sez && sez.altinAyakkabi && sez.altinAyakkabi.n === 2,
    sez && sez.altinAyakkabi ? sez.altinAyakkabi.ad + ' ' + sez.altinAyakkabi.n : 'yok');
  ok('Altın Ayakkabı ödülü 0,96', sez && sez.altinAyakkabi.odul === 0.96,
    sez && sez.altinAyakkabi ? sez.altinAyakkabi.odul + '' : '');
  ok('Yılın Oyuncusu seçildi', sez && !!sez.yilinOyuncusu,
    sez && sez.yilinOyuncusu ? sez.yilinOyuncusu.ad + ' ' + sez.yilinOyuncusu.puan : 'yok');
  ok('Yılın Oyuncusu ödülü 1,50', sez && sez.yilinOyuncusu.odul === 1.5,
    sez && sez.yilinOyuncusu ? sez.yilinOyuncusu.odul + '' : '');
  ok('maçın oyuncusu tablosu dolu',
    sez && sez.macinOyuncusuTablosu.length === 1);

  /* MACA ULASMA (24 Kas 2026): haftaOynat defteri bastan kurar; odul morali odulMoraliniIsle ile BIR SONRAKI maca
     islenmeli. Kirmizi (denetim): eskiden defter yeniden kurulunca +4 kayboluyordu. */
  {
    const MEV = ['KL', 'STP', 'STP', 'STP', 'STP', 'OS', 'OS', 'OS', 'OS', 'SNT', 'SNT', 'KL', 'STP', 'OS', 'SNT'];
    const kd = on => MEV.map((m, j) => ({ id: on + j, ad: on + j, mevki: m, reyting: 70, yas: 26 }));
    const A = { id: 'A', kadro: kd('a') }, B = { id: 'B', kadro: kd('b') };
    const on11 = t => t.kadro.slice(0, 11).map(x => x.id);
    const sonuclar = [1, 2, 3].map(h => ({ hafta: h, ev: 'A', dep: 'B', evGol: 1, depGol: 1, evOnbirId: on11(A), depOnbirId: on11(B) }));
    const L = { takimlar: [A, B], sonuclar, oynananHafta: 3, sezon: 'S',
      odulDefteri: { sezon: 'S', islenenHaftalar: ['S|3'], gecmis: [{ sezon: 'S', hafta: 3, secilen: [{ oyuncuId: 'a5', takim: 'A' }] }] } };
    const kk = Object.assign({}, kurallar || {}, { odul: Object.assign({}, (kurallar || {}).odul || {}, { acik: true }) });   /* 8 Ara: anahtar 'oduller' yaziyordu, odulAyari 'odul' okur (yalniz sinama) */
    defteriYenile(L, kk);
    const once = Object.assign({}, L.moralDefteri.durumlar.a5), kontrol = L.moralDefteri.durumlar.a6.moral;
    const n1 = odulMoraliniIsle(L, kk), sonra = L.moralDefteri.durumlar.a5;
    const n2 = odulMoraliniIsle(L, kk);
    ok('MACA ULASMA: gecen haftanin macin oyuncusu bu haftanin defterinde +moral ve daha yuksek guc carpani (bir kez)',
      n1 === 1 && n2 === 0 && sonra.moral > once.moral && sonra.gucCarpani > once.gucCarpani && L.moralDefteri.durumlar.a6.moral === kontrol,   /* N-6f: '>=' kusurun aynisiyla da geciyordu */
      once.moral + ' -> ' + sonra.moral + ' · guc ' + once.gucCarpani + ' -> ' + sonra.gucCarpani);
  }

  /* SEZON (24 Kas 2026, ogle denetimi N-6a, 4 mercek): defter sezonsuzdu; yeni sezonda oynananHafta 0 dan baslayinca
     2. sezonun 1. haftasi "zaten islendi" sayiliyor, macin oyuncusu PARASI ve morali hic verilmiyordu; odulMoraliniIsle de
     GECEN sezonun ayni numarali haftasinin odulunu isliyordu. Artik anahtar sezon|hafta, gecmis kaydinda sezon var. */
  {
    const yeniLig = () => ({ sezon: 'S1', oynananHafta: 1,
      takimlar: [{ id: 'A', ad: 'A', kasa: 10, kadro: [] }, { id: 'B', ad: 'B', kasa: 10, kadro: [] }],
      moralDefteri: { durumlar: { p1: { id: 'p1', moral: 60, form: 50 } } } });
    const L1 = yeniLig();
    haftaOdulleriniIsle(L1, ku, [mac]);
    L1.sezon = 'S2'; L1.oynananHafta = 1;   // btnYeniSezon: yeni sezon, hafta sayaci sifirdan
    const r3 = haftaOdulleriniIsle(L1, ku, [mac]);
    ok('SEZON: 2. sezonun 1. haftasinda macin oyuncusu PARASI odenir (eskiden "zaten islendi")',
      r3.secilen.length === 1 && L1.takimlar[0].kasa === 10.3, (r3.atlandi || '') + ' kasa ' + L1.takimlar[0].kasa);
    const r4 = haftaOdulleriniIsle(L1, ku, [mac]);
    ok('SEZON: ayni sezonun ayni haftasi yine iki kez islenmez', r4.secilen.length === 0 && L1.takimlar[0].kasa === 10.3, L1.takimlar[0].kasa + '');

    const moralLig = gecmis => ({ sezon: 'S2', oynananHafta: 1, takimlar: [],
      moralDefteri: { durumlar: { p1: { id: 'p1', moral: 60, form: 50 } } }, odulDefteri: { islenenHaftalar: [], gecmis } });
    const sec = [{ oyuncuId: 'p1', takim: 'A' }];
    const nEski = odulMoraliniIsle(moralLig([{ sezon: 'S1', hafta: 1, secilen: sec }]), ku);
    const nEtiketsiz = odulMoraliniIsle(moralLig([{ hafta: 1, secilen: sec }]), ku);
    const nBu = odulMoraliniIsle(moralLig([{ sezon: 'S1', hafta: 1, secilen: [] }, { sezon: 'S2', hafta: 1, secilen: sec }]), ku);
    ok('SEZON: gecen sezonun ayni numarali haftasinin odulu bu sezonun macina ISLENMEZ (sezonsuz eski kayit da)',
      nEski === 0 && nEtiketsiz === 0, 'eski ' + nEski + ' etiketsiz ' + nEtiketsiz);
    ok('SEZON: bu sezonun odulu islenir', nBu === 1, 'bu ' + nBu);

    /* ESKI KAYIT GOCU: sezonsuz defterde sayi olarak duran haftalar. Bu sezon henuz oynanmamis haftalar (>= simdiki)
       ancak GECEN sezondan kalmis olabilir -> atilir; gecmis haftalar sezona yazilir. */
    const L2 = yeniLig(); L2.sezon = 'S2'; L2.oynananHafta = 2;
    L2.odulDefteri = { islenenHaftalar: [1, 2, 3, 4], gecmis: [] };
    const r5 = haftaOdulleriniIsle(L2, ku, [mac]);
    ok('GOC: eski sayisal kayitta (gecen sezonun 1-4) bu sezonun 2. haftasi yine odenir, 1. hafta bu sezona yazilir',
      r5.secilen.length === 1 && L2.odulDefteri.islenenHaftalar.indexOf('S2|1') >= 0 && L2.odulDefteri.islenenHaftalar.indexOf('S2|2') >= 0
        && !L2.odulDefteri.islenenHaftalar.some(x => typeof x === 'number'), JSON.stringify(L2.odulDefteri.islenenHaftalar));
  }

  return { toplam: sonuc.length, gecen: sonuc.filter(x => x.gecti).length, sonuc };
}

/** MORAL METNI: Oduller ekranindaki macin oyuncusu cumlesi. Moral kapaliyken +moral islenmez (moral defteri yok) -> soylenmez. */
export function macinOyuncusuMetni(odulYazi, kurallar) {
  return 'Her maçın oyuncusu kulübüne ' + odulYazi + ' kazandırır' + (moralAcikMi(kurallar) ? ' ve o oyuncunun moralini yükseltir.' : '.');
}

/* MORAL METNI (8 Ara 2026 aksam, TV-MORAL ile ayni hata sinifi — moral kapaliyken moral uzerinden isleyen sey ekranda isliyormus gibi):
   (1) Oduller ekrani "macin oyuncusu ... moralini yukseltir" diyordu; moral kapaliyken moral defteri yok, +4 ISLENMEZ (odulleriIsle).
   (2) Rol sozu rozeti "Soz bozuldu · oyuncu ve takim morali dusuk" diyordu; ceza da moral defterinden (soz.js), moral kapaliyken ISLENMEZ.
   Metin tek kapidan: macinOyuncusuMetni (burada) ve sozBozukRozetMetni (soz.js); ikisi de moralAcikMi okur. */
export async function moralMetniSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kapali = { moral: { acik: false } }, acik = {};
  const SZ = await import('./soz.js?v=1797931339');
  const mo = typeof macinOyuncusuMetni === 'function' ? macinOyuncusuMetni : null, sz = typeof SZ.sozBozukRozetMetni === 'function' ? SZ.sozBozukRozetMetni : null;
  const mk = mo && mo('25 bin', kapali), ma = mo && mo('25 bin', acik);
  ok('MORAL METNI: macin oyuncusu — moral kapaliyken moral artisini SOYLEMEZ, odulu yine soyler; acikken ikisini de',
    !!mo && !/moral/i.test(mk) && /25 bin/.test(mk) && /moralini yükseltir/.test(ma) && /25 bin/.test(ma), JSON.stringify([mk, ma]));
  const st = { durum: 'bozuldu', cezaAktif: true, cezaKalan: 3 };
  const rk = sz && sz(st, kapali), ra = sz && sz(st, acik);
  ok('MORAL METNI: soz bozuldu rozeti — moral kapaliyken "morali dusuk" DEMEZ; acikken der ve kalan maci yazar',
    !!sz && /Söz bozuldu/.test(rk) && !/moral/i.test(rk) && /morali düşük/.test(ra) && /3 maç/.test(ra), JSON.stringify([rk, ra]));
  let k = ''; try { k = await (await fetch('./js/uygulama.js?k=' + Date.now())).text(); } catch (e) { k = ''; }
  ok('MORAL METNI ekran: uygulama.js iki metni de tek kapidan alir (elle yazilmis moral cumlesi kalmadi)',
    /macinOyuncusuMetni\(/.test(k) && /sozBozukRozetMetni\(/.test(k) && !/kazandırır ve o oyuncunun moralini yükseltir/.test(k) && !/Söz bozuldu · oyuncu ve takım morali düşük/.test(k),
    k ? 'uygulama.js ' + k.length + ' karakter' : 'okunamadi');
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
