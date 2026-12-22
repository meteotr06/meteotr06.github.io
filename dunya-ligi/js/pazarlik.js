// PAZARLIK — kulup asamasi, donen pazarlik (transfer Faz C motoru).
// 24 Kas 2026 gece. Kullanici: "pazarliklar donmeli", "oyuncu istemeyecek,
// baskan ikna etmeye calisacak" (rıza asamasi Faz D, ayri modul).
//
// SAF MODUL: ekran, depo, zaman YOK. Durum nesnesi girer, yeni durum cikar.
// Yapayin TABANI tek deger islevinden gelir (transfer.js yapayHesap) —
// ekran, tek atislik degerlendirme ve pazarlik AYNI sayidan baslar.
//
// Model (ARASTIRMA-TRANSFER.md md.6, Faratin-Sierra-Jennings 1998):
//   talep(t) = taban + (acilis - taban) * (1 - (t/T)^(1/beta))
//   + karsiliklilik: sen teklifini iyilestirirsen o da ek taviz verir.
//   talep turdan tura ASLA artmaz, tabanin altina ASLA inmez.
//   Her ret turu sabir yer; uzak teklif cok, hakaret 2 birim. Sabir biterse
//   ya da tur siniri asilirsa gorusme KOPAR ve ayni hafta yeniden acilmaz.
// Butun esikler TAHMIN (OLCULMEDI); kurallar.transfer.pazarlik ile ezilir.

import { yapayHesap, kademeBul, KADEME_METNI, yapayKadroEngeli } from './transfer.js?v=1797972897';
import { VARSAYILAN_EKONOMI, fiyat } from './ekonomi.js?v=1797972897';
import { uretec, tohumla } from './simulasyon.js?v=1797972897';

export const VARSAYILAN_PAZARLIK = {
  enCokTur: 4,         // OLCULMEDI (arastirma onerisi 3-4)
  acilisMarji: 0.20,   // yapayin ilk talebi tabaninin %20 ustu
  beta: 0.8,           // <1: taviz sona dogru (sert pazarlikci)
  karsilik: 0.5,       // senin iyilestirmenin yarisi kadar ek taviz
  sabir: 3,            // baslangic sabri
  yakinBedeli: 0.5,    // talebin %85'ine yakin teklif yarim birim yer
  uzakBedeli: 1,
  hakaretEsigi: 0.60,  // talebin %60'inin altindaki teklif "hakaret"
  hakaretBedeli: 2,
};

function ayar(kurallar) {
  return Object.assign({}, VARSAYILAN_PAZARLIK,
    (kurallar && kurallar.transfer && kurallar.transfer.pazarlik) || {});
}

const r3 = x => Math.round(x * 1000) / 1000;

/** Pazarligin konusu: oyuncu kumeleri ve taraflar (nakit HARIC — nakit pazarlik edilen sey). */
export function pazarlikAnahtari(teklif) {
  const idler = l => (l || []).map(o => String(o && o.id)).sort().join(',');
  return ['pz-v1', teklif.kimden, teklif.kime, idler(teklif.verilen), idler(teklif.istenen)].join('|');
}

/** Kopan gorusmenin konusu: istenen oyuncular (yalniz satis ise verilenler), taraflarla. */
function kopusKonulari(kimden, kime, istenen, verilen) {
  const l = (istenen || []).filter(Boolean).length ? istenen : verilen;
  return (l || []).filter(Boolean).map(id => 'kop|' + kimden + '|' + kime + '|' + id);
}

/** Sabir kademesi (ekran sayi degil kademe gosterir). */
export function sabirKademesi(sabir, d) {
  const bas = (d && d.sabir) || VARSAYILAN_PAZARLIK.sabir;
  if (sabir <= 0) return 'tukendi';
  const o = sabir / bas;
  return o > 0.66 ? 'yuksek' : (o > 0.33 ? 'orta' : 'dusuk');
}

/**
 * Gorusmeyi ac. Ayni hafta kopmus bir gorusme yeniden ACILMAZ.
 * @param {object} hafiza lig.pazarlikHafizasi gibi kalici nesne ({anahtar: {koptuHafta}})
 * @returns {{tamam:boolean, sebep?:string, durum?:object}}
 */
export function pazarlikAc(teklif, lig, kurallar, hafiza) {
  const d = ayar(kurallar);
  const anahtar = pazarlikAnahtari(teklif);
  const h = hafiza && hafiza[anahtar];
  const hafta = Number(lig && lig.oynananHafta) || 0;
  /* D2-1 (24 Kas 2026): pakete degersiz oyuncu eklemek yeni anahtar = taze sabir demekti. Kopus OYUNCU KONUSUYLA hatirlanir. */
  const kopuk = kopusKonulari(teklif.kimden, teklif.kime, (teklif.istenen || []).map(o => o && o.id), (teklif.verilen || []).map(o => o && o.id)).some(x => hafiza && hafiza[x] && hafiza[x].koptuHafta === hafta);
  if (kopuk || (h && h.koptuHafta === hafta)) {
    return { tamam: false, sebep: 'Bu görüşme bu hafta koptu; karşı taraf aynı hafta masaya dönmez.' };
  }
  const engel = yapayKadroEngeli(teklif, lig, kurallar);   // K6 ayni kural, ayni kapi
  if (engel) return { tamam: false, sebep: engel };
  const y = yapayHesap(Object.assign({}, teklif, { nakit: 0 }), lig, kurallar);
  const taban = y.istek;   // yapayin KABUL tabani (nakitsiz paketle olculur)
  return { tamam: true, durum: {
    anahtar, hafta, taban: r3(taban), acilis: r3(taban * (1 + d.acilisMarji)),
    talep: r3(taban * (1 + d.acilisMarji)), tur: 0, sabir: d.sabir,
    sonGelen: null, durum: 'acik', gecmis: [],
  } };
}

/**
 * Bir tur: kullanici teklifini yapar, yapay cevaplar.
 * Teklifin oyuncu kumeleri pazarlik anahtariyla AYNI olmali (yalniz nakit degisir).
 * @returns {{cevap:'kabul'|'karsiTeklif'|'koptu'|'gecersiz', durum:object, kademe?:string,
 *            sebep:string, talep?:number, sabirKademe?:string}}
 */
export function teklifYap(durum, teklif, lig, kurallar, hafiza) {
  const d = ayar(kurallar);
  const z = Object.assign({}, durum, { gecmis: (durum.gecmis || []).slice() });
  if (z.durum !== 'acik') return { cevap: 'gecersiz', durum: z, sebep: 'Görüşme kapalı.' };
  if (pazarlikAnahtari(teklif) !== z.anahtar) {
    return { cevap: 'gecersiz', durum: z, sebep: 'Oyuncular değişti: bu yeni bir görüşme.' };
  }
  const engel = yapayKadroEngeli(teklif, lig, kurallar);   // TRANSFER-3: gorusme surerken rakip kadrosu degismis olabilir
  if (engel) return { cevap: 'gecersiz', durum: z, sebep: engel };
  const y = yapayHesap(teklif, lig, kurallar);
  const gelen = y.gelen;                      // yapayin bu tekliften aldigi deger (net nakit dahil)
  // Giden tarafta yapay nakit oduyorsa (eksi nakit) talebe eklenir: taban nakitsiz paketle olculdu.
  const nakitEk = Math.max(0, -(Number(teklif.nakit) || 0));
  z.tur += 1;
  const T = Math.max(1, d.enCokTur);
  const t = Math.min(1, z.tur / T);
  const zamanla = z.taban + (z.acilis - z.taban) * (1 - Math.pow(t, 1 / Math.max(0.05, d.beta)));
  let karsilikli = z.talep;
  if (z.sonGelen !== null && gelen > z.sonGelen) karsilikli = z.talep - d.karsilik * (gelen - z.sonGelen);
  const eski = z.talep;
  z.talep = r3(Math.max(z.taban, Math.min(z.talep, zamanla, karsilikli)));
  /* GORUSME ODASI (26 Kas 2026, DERINLIK-PLANI 11): istegin NEDEN degistigi, formulde hangi sinirin bagladigindan (uydurma yok).
     teklif: senin artisin bagladi · zaman: tur ilerledi · ayni: teklifin gecen turdan iyi degil · taban: alt sinirdalar (+taban: bu tur alt sinira indi). */
  let neden = z.talep < eski ? (karsilikli < Math.min(eski, zamanla) - 1e-9 ? 'teklif' : 'zaman') : (eski <= z.taban + 1e-9 ? 'taban' : 'ayni');
  if (z.talep < eski && z.talep <= z.taban + 1e-9) neden += '+taban';
  z.sonGelen = gelen;
  const istenen = z.talep + nakitEk;
  const oran = istenen > 0 ? gelen / istenen : Infinity;
  if (oran >= 1) {
    z.durum = 'anlasma';
    z.gecmis.push({ tur: z.tur, gelen: r3(gelen), talep: z.talep, cevap: 'kabul' });
    return { cevap: 'kabul', durum: z, sebep: 'Anlaştınız.', talep: z.talep };
  }
  const kademe = kademeBul(oran);
  /* (b) "cok yakin" gosterilen teklif KOPMAYA yol acmaz: sabir yemez, son
     turda da kabul edilir (fark kucuk, masadan kalkmak iki taraf icin kayip). */
  if (kademe === 'cokYakin' && z.tur >= T) {
    z.durum = 'anlasma';
    z.gecmis.push({ tur: z.tur, gelen: r3(gelen), talep: z.talep, cevap: 'kabul' });
    return { cevap: 'kabul', durum: z, sebep: 'Son turda farkı kapattınız; anlaştınız.', talep: z.talep };
  }
  const bedel = kademe === 'cokYakin' ? 0 : (oran >= 0.85 ? d.yakinBedeli
    : (oran >= d.hakaretEsigi ? d.uzakBedeli : d.hakaretBedeli));
  z.sabir = r3(z.sabir - bedel);
  if (z.sabir <= 0 || z.tur >= T) {
    z.durum = 'koptu';
    if (hafiza) {
      hafiza[z.anahtar] = { koptuHafta: z.hafta };
      const pr = String(z.anahtar).split('|');   // pz-v1|kimden|kime|verilen|istenen
      for (const x of kopusKonulari(pr[1], pr[2], (pr[4] || '').split(','), (pr[3] || '').split(','))) hafiza[x] = { koptuHafta: z.hafta };
    }
    z.gecmis.push({ tur: z.tur, gelen: r3(gelen), talep: z.talep, cevap: 'koptu' });
    return { cevap: 'koptu', durum: z, kademe, talep: z.talep, sabirKademe: 'tukendi',
      sebep: z.sabir <= 0 ? 'Karşı tarafın sabrı tükendi; görüşme koptu.' : 'Tur sınırı doldu; görüşme koptu.' };
  }
  z.gecmis.push({ tur: z.tur, gelen: r3(gelen), talep: z.talep, cevap: 'karsiTeklif' });
  return { cevap: 'karsiTeklif', durum: z, kademe, talep: z.talep, sabirKademe: sabirKademesi(z.sabir, d),
    sebep: KADEME_METNI[kademe], degisim: z.tur >= 2 ? { neden } : null };   // 1. turda onceki istek kullaniciya gosterilmedi: degisim yok
}

/**
 * Bu turun talebini oyuncuya ANLASILIR bicimde verir: mevcut oyuncu paketiyle
 * birlikte kabul icin gereken NAKIT (vergi sonrasi net gecisi hesaba katilir).
 * Alt siniri (taban) DEGIL, o turun talebini soyler.
 */
export function gerekenNakit(durum, teklif, lig, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const v = Number(e.transferVergisi) || 0;
  const oyunculuk = yapayHesap(Object.assign({}, teklif, { nakit: 0 }), lig, kurallar).gelen;
  const eksik = Math.max(0, durum.talep - oyunculuk);
  return Math.ceil((eksik / Math.max(0.01, 1 - v)) * 100) / 100;
}

/**
 * Karsi teklifin YONU ve TUTARI (ekran icin): yapayin bu turki talebi oyuncu
 * paketinin degerini asiyorsa SEN nakit odersin (vergi sonrasi net gecis
 * hesaba katilir); asmiyorsa yapay EN COK su kadar oder.
 * @returns {{yon:'senOde'|'oOder', tutar:number}}
 */
export function karsiTalep(durum, teklif, lig, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const v = Number(e.transferVergisi) || 0;
  const oyunculuk = yapayHesap(Object.assign({}, teklif, { nakit: 0 }), lig, kurallar).gelen;
  if (durum.talep > oyunculuk) {
    return { yon: 'senOde', tutar: Math.ceil(((durum.talep - oyunculuk) / Math.max(0.01, 1 - v)) * 100) / 100 };
  }
  return { yon: 'oOder', tutar: Math.floor((oyunculuk - durum.talep) * 100) / 100 };
}

/* ───────────────────────────────────────────────────────────────────
   SINAMA — 10.000 simule pazarlik (ARASTIRMA-TRANSFER.md md.6 olcutleri)
   ─────────────────────────────────────────────────────────────────── */
export function pazarlikSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const e = Object.assign({}, VARSAYILAN_EKONOMI, { acik: true, transferTavaniOrani: 100000 });
  const kur = { kadro: { toplam: 30, ilkOnbir: 1, enAzKaleci: 0, enCokKaleci: 9, enCokAyniKulupten: 0 },
    transfer: { acik: true }, ekonomi: e };
  const rast = uretec(tohumla('pazarlik-sinama-v1'));
  const YAPI = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OOS', 'DOS', 'SLK', 'SNT', 'SNT'];
  let no = 0;
  const oy = m => ({ id: 'z' + (no++), ad: 'Z', reyting: 62 + Math.floor(rast() * 26), yas: 20 + Math.floor(rast() * 12), mevki: m, kulup: 'K' + no });
  const kadro = () => YAPI.map(oy);
  const ligKur = (A, B) => ({ oynananHafta: 3, ligHavuzu: 0, takimlar: [
    { id: 'a', ad: 'A', kasa: 1e7, kadro: A }, { id: 'b', ad: 'B', kasa: 1e7, kadro: B }] });

  let nedenTutmaz = 0, nedenSay = { teklif: 0, zaman: 0, ayni: 0, taban: 0 }, ilkTurDegisim = 0;
  let artti = 0, cokYakinRet = 0, kopuktanAcildi = 0, tabanAlti = 0, toplamPaz = 0, anlasma = 0, turToplam = 0;
  const strateji = { enDusuk: [], hakaret: [], tekTur: [], adil: [] };
  for (let i = 0; i < 10000; i++) {
    const A = kadro(), B = kadro();
    const lig = ligKur(A, B);
    const hedef = B[2 + Math.floor(rast() * 14)];
    const piyasa = fiyat(hedef, e);
    const tur = ['enDusuk', 'hakaret', 'tekTur', 'adil'][i % 4];
    const hafiza = {};
    const ac = pazarlikAc({ kimden: 'a', kime: 'b', verilen: [], istenen: [hedef] }, lig, kur, hafiza);
    if (!ac.tamam) continue;
    toplamPaz++;
    let z = ac.durum, son = null, oncekiTalep = z.talep, oncekiKademe = null, oncekiNakit = 0, odenen = null;
    let nakit = piyasa * ({ enDusuk: 0.5, hakaret: 0.3, tekTur: 0.9, adil: 0.95 }[tur]);
    for (let k = 0; k < 10; k++) {
      const teklif = { kimden: 'a', kime: 'b', verilen: [], istenen: [hedef], nakit: Math.round(nakit * 100) / 100 };
      const gelenOnce = z.sonGelen;
      son = teklifYap(z, teklif, lig, kur, hafiza);
      if (son.durum.talep > oncekiTalep + 1e-9) artti++;
      /* GORUSME ODASI: neden, gecmisten BAGIMSIZ denetlenir (azaldi/ayni, teklif artti mi) */
      if (son.cevap === 'karsiTeklif') { const dg = son.degisim; if (son.durum.tur === 1) { if (dg) ilkTurDegisim++; } else if (!dg) nedenTutmaz++; else {
        const k = dg.neden.replace('+taban', ''), azaldi = son.durum.talep < oncekiTalep - 1e-9, gArtti = gelenOnce !== null && son.durum.sonGelen > gelenOnce + 1e-9; nedenSay[k] = (nedenSay[k] || 0) + 1;
        if ((k === 'teklif' && !(azaldi && gArtti)) || (k === 'zaman' && !azaldi) || ((k === 'ayni' || k === 'taban') && azaldi) || (k === 'ayni' && gArtti) || (/\+taban$/.test(dg.neden) && Math.abs(son.durum.talep - son.durum.taban) > 1e-9)) nedenTutmaz++; } }
      if (son.durum.talep < z.taban - 1e-9) tabanAlti++;
      if (oncekiKademe === 'cokYakin' && teklif.nakit >= oncekiNakit && son.cevap !== 'kabul' && son.cevap !== 'karsiTeklif') cokYakinRet++;
      oncekiTalep = son.durum.talep; z = son.durum;
      if (son.cevap === 'kabul') { anlasma++; odenen = teklif.nakit; turToplam += z.tur; break; }
      if (son.cevap !== 'karsiTeklif') break;
      oncekiKademe = son.kademe; oncekiNakit = teklif.nakit;
      if (tur === 'tekTur') break;
      // strateji: enDusuk %5 artirir, hakaret %3, adil talebe dogru yarisini kapatir
      const gerek = gerekenNakit(z, teklif, lig, kur);
      nakit = tur === 'adil' ? nakit + (gerek - nakit) * 0.5 : nakit * (tur === 'enDusuk' ? 1.05 : 1.03);
    }
    if (odenen !== null) strateji[tur].push(odenen / piyasa);
    if (son && son.cevap === 'koptu') {
      const tekrar = pazarlikAc({ kimden: 'a', kime: 'b', verilen: [], istenen: [hedef] }, lig, kur, hafiza);
      if (tekrar.tamam) kopuktanAcildi++;
    }
  }
  const ort = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
  ok('(a) yapayin talebi turdan tura ASLA artmaz', artti === 0, artti + ' artis / ' + toplamPaz + ' pazarlik');
  ok('talep ASLA tabanin altina inmez', tabanAlti === 0, String(tabanAlti));
  ok('gorusme odasi: her karsi teklifte neden var ve gecmisle tutarli (azaldi/ayni, teklif artisi, taban); 1. turda neden yok; dort nedenin hepsi goruldu', nedenTutmaz === 0 && ilkTurDegisim === 0 && nedenSay.teklif > 0 && nedenSay.zaman > 0, JSON.stringify(nedenSay) + ' tutmaz ' + nedenTutmaz + ' ilkTur ' + ilkTurDegisim);
  { /* 'ayni' ve 'taban': simulasyondaki stratejiler her tur teklifi artirdigi icin hic olusmuyor; ayni teklif tekrarlanarak elle kurulur */
    const A = kadro(), Bk = kadro(), lg = ligKur(A, Bk), h = Bk[5], tk = { kimden: 'a', kime: 'b', verilen: [], istenen: [h], nakit: Math.round(fiyat(h, e) * 0.4 * 100) / 100 };
    const ac = pazarlikAc(tk, lg, kur, {}); const t1 = teklifYap(ac.durum, tk, lg, kur, {});
    const zt = Object.assign({}, t1.durum, { talep: t1.durum.taban }), tk2 = Object.assign({}, tk, { nakit: Math.floor(gerekenNakit(zt, tk, lg, kur) * 0.97 * 100) / 100 });   // cok yakin: sabir yemez, karsi teklif gelir
    const rt = teklifYap(zt, tk2, lg, kur, {}), r0 = teklifYap(t1.durum, tk2, lg, kur, {});
    const za = Object.assign({}, r0.durum, { talep: Math.round((r0.durum.taban + 0.02 * (r0.durum.acilis - r0.durum.taban)) * 1000) / 1000 }), ra = teklifYap(za, tk2, lg, kur, {});
    ok('gorusme odasi: talep tabandayken "taban"; tabanin hemen ustunde ve teklif ayniyken "ayni" (talep degismez)', rt.cevap === 'karsiTeklif' && rt.degisim && rt.degisim.neden === 'taban' && rt.durum.talep === zt.talep && ra.cevap === 'karsiTeklif' && ra.degisim && ra.degisim.neden === 'ayni' && ra.durum.talep === za.talep,
      JSON.stringify([rt.cevap, rt.degisim, r0.cevap, ra.cevap, ra.degisim, za.talep, ra.durum.talep])); }
  ok('(b) "cok yakin" gosterildikten sonra ayni ya da daha iyi teklif koparilmaz', cokYakinRet === 0, String(cokYakinRet));
  ok('(c) kopan gorusme ayni hafta yeniden acilmaz', kopuktanAcildi === 0, String(kopuktanAcildi));
  for (const [ad, l] of Object.entries(strateji)) {
    const o = ort(l);
    ok('strateji "' + ad + '": anlasilan fiyat ortalamada piyasanin %80 ustunde', o === null || o >= 0.80,
       (o === null ? 'anlasma yok' : (o * 100).toFixed(1) + '%') + ' · ' + l.length + ' anlasma');
  }
  ok('bilgi: anlasma orani ve ortalama tur', true,
     anlasma + ' / ' + toplamPaz + ' · ort tur ' + (anlasma ? (turToplam / anlasma).toFixed(2) : '-'));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
