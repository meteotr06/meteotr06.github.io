// RIZA — futbolcunun karari ve baskanin ikna gorusmesi (transfer Faz D motoru).
// 24 Kas 2026 gece. Kullanici: "oyuncu istemeyecek, baskan ikna etmeye calisacak".
//
// SAF MODUL. Kulupler ANLASTIKTAN SONRA sorulur; ilk surumde yalniz
// kulupten kulube transferde (S-4 onerisi (a); kullanici karari bekleniyor).
//
// D1 KARAKTER: her oyuncu icin kimlikten TOHUMLA uretilen gizli ozellikler
//   (1-20): hirs, sadakat, profesyonellik, mizac. Ayni kimlik her cihazda ayni
//   karakteri verir; veri dosyasina dokunulmaz. Bu bir OYUN ICI karakterdir.
//   8 Ara 2026: karakter() ve etiketler kisilik.js'te (TEK KAPI); olumsuzlar dahil hepsi gorunur.
// D2 ILGI: 5 kademe + 2-3 sebep satiri (SAYI YOK). Kademe 'kararsiz' ve
//   ustu transferi KABUL eder; 'isteksiz' ve 'reddediyor' ikna ister.
// D4 IKNA: yalniz ilgi dusukken, pencere (hafta) basina BIR kez, en cok 2 kart:
//   Proje (hirs), Rol (profesyonellik), Duygu (mizac), Para (dusuk sadakat +
//   dusuk profesyonellik; imza primi kasadan GERCEKTEN duser — uygulayan katman).
//   T-1 (24 Kas): kart etkisi surekli + isaretli, gorusme zari; en uygun kartla ~%70 (olculdu).
// Esiklerin hepsi TAHMIN (OLCULMEDI); kurallar.transfer.riza ile ezilir.

import { uretec, tohumla, ilkOnbir, takimGucu } from './simulasyon.js?v=1797972897';
import { fiyat, VARSAYILAN_EKONOMI } from './ekonomi.js?v=1797972897';
import { sozAyari } from './soz.js?v=1797972897';
import { karakter } from './kisilik.js?v=1797972897';

export const VARSAYILAN_RIZA = {
  hirsAgirligi: 1.0,     // guc farki x hirs
  // I-1 (24 Kas aksam, kullanici karari K-DL2: zayif takim guclüden alirken %42 -> ~%55, guclu yine avantajli):
  // guc farki EKSIYKEN (yeni takim daha zayif) hirs cezasi bu carpanla hafifler; artiyken (daha guclu) degismez.
  zayifHirsCarpani: 0.7,   // OLCULDU 24 Kas aksam (3.000 deneme): ~9 puan zayif %42,9 -> %54,4 · esit %64,2 -> %64,8 · isteksiz orani guclu %6 / zayif %62
  sadakatAgirligi: 1.0,  // mevcut kulubu birakmaya direnc
  oynamaAgirligi: 1.5, kayitliTabanEk: 0.26,   // D2-10 (25 Kas): 2 havuz x 8 lig, ikna orani 78,6 -> 78,9 ve 83,5 -> 82,7 (0 iken 71,2 ve 76,3). oynamaAgirligi: mevcut kulupte ilk 11'de degilse gitmek ister
  yasliYas: 31, yasliEtki: -0.5,
  reddedildimEtki: -1.0, // hafiza: bu kulubun daha once reddettigi oyuncu kirgin
  hakaretEtki: -0.5,     // hafiza: bu kulup ona hakaret derecesinde teklif yaptiysa
  imzaPrimiOrani: 0.10,  // Para karti: fiyatin %10'u (TAHMIN)
  // T-1 (24 Kas, kullanici: 'zorlastir, ~%70'): kart etkisi SUREKLI ve isaretli.
  // etki = (uyum - kartNotr) / 5 x kartGucu; uyumu 10'un altindaki kart oyuncuyu SOGUTUR.
  // Ikinci kartin olumlu etkisi ikinciKartOrani ile kisilir (olumsuzu kisilmaz).
  // Gorusmenin seyri: oyuncu-kulup-hafta tohumlu ucgen zar, +-iknaOynaklik.
  // T-2 (24 Kas): ROL SOZU ('ilk on birde oynayacaksin'). Kart sayilmaz; bedeli yukumluluk (soz.js).
  // Forma arayan (su an ilk on birde olmayan) oyuncuya daha cok isler. TAHMIN, olculdu: bkz. rizaSinamasi T-2.
  // T-3 (24 Kas): MAAS ZAMMI. Etki = maasZamEtkisi x (zam / 0,25) x (0,5 + para uyumu / 20):
  // paraya duskun (dusuk sadakat + dusuk profesyonellik) oyuncu zamma daha cok kanar. TAHMIN, olculdu: rizaSinamasi T-3.
  maasZamSecenekleri: [0.25, 0.5], maasZamEtkisi: 0.1,   // OLCULDU 24 Kas: kart %68 -> +%25 %71 -> +%50 %74 · hepsi (kart+%50+soz) %78,5 · yalniz %50 zam %28,5
  rolSozuEtkisi: 0.2, rolSozuFormaArayanEk: 0.9,   // OLCULDU 24 Kas: kart %65 -> kart+soz %74 · yalniz soz %31 (forma arayan %79, diger %27)
  kartNotr: 10, kartGucu: 1.3, ikinciKartOrani: 0.5, iknaOynaklik: 1.0,   // OLCULDU 24 Kas: en uygun kartla genel %64,7 / canli zincir %74,8 (ortalama ~%70) · rastgele %29 · en kotu %3
};
const KADEMELER = ['reddediyor', 'isteksiz', 'kararsiz', 'istekli', 'cokIstekli'];
export const KADEME_AD = { reddediyor: 'Reddediyor', isteksiz: 'İsteksiz', kararsiz: 'Kararsız',
  istekli: 'İstekli', cokIstekli: 'Çok istekli' };

function ayar(kurallar) {
  return Object.assign({}, VARSAYILAN_RIZA, (kurallar && kurallar.transfer && kurallar.transfer.riza) || {});
}

/* D1 karakter() ve gorunur etiketler 8 Ara 2026'da kisilik.js'e TASINDI (tek kapi; tohum ve formul ayni).
   Etiket kurali da degisti: oyun sahibinin karariyla olumsuzlar dahil HEPSI gorunur (kisilik.js basligi). */

/** Kart uyumu (1-20): hangi kart bu karaktere ne kadar islenir. */
export function kartUyumlari(k) {
  return {
    proje: k.hirs,
    rol: k.profesyonellik,
    duygu: k.mizac,
    para: Math.round(((21 - k.sadakat) + (21 - k.profesyonellik)) / 2),
  };
}

/** Ilgi puanindan kademe (0-4). ilgi() ve iknaEt() AYNI esikleri kullanir (tek kapi). */
export function seviyeBul(s) { return s >= 2 ? 4 : s >= 0.5 ? 3 : s >= -0.5 ? 2 : s >= -2 ? 1 : 0; }

const gucu = (kadro, kurallar) => {
  try { const g = takimGucu(ilkOnbir(kadro || [], 11), kurallar && kurallar.simulasyon); return Number(g.genel) || 0; }
  catch (e) { return 0; }
};

/** Son maclarda ilk on bire girme payi (kayittan); sakat/cezali oldugu ve kulube katilmadan onceki maclar sayilmaz. 3 mactan az kayit -> null (bilinmiyor). */
export function ilkOnbirPayi(lig, takimId, o, pencere) {
  let bak = 0, ilk = 0;
  const kat = o && o.katildigiHafta !== undefined && (!o.katildigiSezon || !lig.sezon || o.katildigiSezon === lig.sezon) ? Number(o.katildigiHafta) : -1;
  for (const m of ((lig && lig.sonuclar) || []).filter(x => x && (x.ev === takimId || x.dep === takimId) && Number(x.hafta) > kat).slice(-(pencere || 6))) {
    const e = m.ev === takimId, on = e ? m.evOnbirId : m.depOnbirId;
    if (!Array.isArray(on) || !on.length || ((e ? m.evEksikId : m.depEksikId) || []).includes(o.id)) continue;
    bak++; if (on.includes(o.id)) ilk++;
  }
  return bak >= 3 ? ilk / bak : null;
}

/**
 * D2: oyuncunun yeni kulube ILGISI. Yan etkisiz; ayni girdi ayni sonuc.
 * @param {object} p {oyuncu, mevcutTakim, yeniTakim, kurallar, hafiza}
 * @returns {{kademe:string, kabul:boolean, sebepler:string[], ikna:boolean}}
 */
export function ilgi(p) {
  const d = ayar(p.kurallar);
  const o = p.oyuncu; const k = karakter(o);
  const gucMevcut = gucu(p.mevcutTakim && p.mevcutTakim.kadro, p.kurallar);
  const gucYeni = gucu(p.yeniTakim && p.yeniTakim.kadro, p.kurallar);
  const farkGuc = (gucYeni - gucMevcut) / 5;
  /* D2-10 (25 Kas 2026, OLCULDU: 7.624 oyuncu-hafta, ayrisma %33): 'ilk on birde mi' kadronun en iyi 11inden TAHMIN ediliyordu; maclarin
     yarisindan cogunda sahada olan 2.400 oyuncuya 'su an ilk on birde degil' deniyordu. Kayit varsa son 6 macin gercek on birinden. */
  const pay = p.lig && p.mevcutTakim ? ilkOnbirPayi(p.lig, p.mevcutTakim.id, o) : null;
  const oynuyor = pay === null ? !!(p.mevcutTakim && ilkOnbir(p.mevcutTakim.kadro || [], 11).some(x => x.id === o.id)) : pay >= 0.5;
  /* D5-2 (25 Kas 2026, OLCULDU 1.008 oyuncu-hedef): kabul eden 824 kisinin 214 tanesinde (%26) yalniz OLUMSUZ cumle yaziyordu, reddedenlerin 17sinde gercek neden
     hic yoktu. Her cumle artik kendi katkisiyla tutulur; karar yonundeki cumleler one gelir, esik altindaysa en buyuk katkili neden soylenir. */
  let s = 0; const ned = [], ekle = (katki, metin, gorunur, bellek) => { s += katki; ned.push({ katki, metin, gorunur: !!gorunur, bellek: !!bellek }); };
  { const c = farkGuc * (k.hirs / 10) * d.hirsAgirligi * (farkGuc < 0 ? (Number.isFinite(Number(d.zayifHirsCarpani)) ? Number(d.zayifHirsCarpani) : 1) : 1);
    ekle(c, farkGuc >= 0 ? 'Daha güçlü bir takımda oynamak istiyor.' : 'Daha zayıf bir takıma gitmek hırsına uymuyor.', Math.abs(farkGuc) > 0.4 && k.hirs >= 12); }
  { const c = -((k.sadakat - 10) / 5) * d.sadakatAgirligi; ekle(c, c < 0 ? 'Kulübüne bağlı; ayrılmak ona zor geliyor.' : 'Kulüp değiştirmekten çekinmiyor.', k.sadakat >= 15 || k.sadakat <= 5); }   // 8 Ara: olumsuz kisilik cumlesi de gorunur (simetrik); yalniz gosterim, s degismez
  if (pay !== null) s += Number(d.kayitliTabanEk) || 0;   // D2-10: gercek kayit okununca genel ikna orani korunur (olculdu)
  /* K-G2-4 (kullanici karari 25 Kas 2026): moral iknada hic okunmuyordu (moral 99 ve 1 ayni). Mutlu VE ilk on birdeki oyuncu gitmeye daha isteksiz. Kucuk: en cok -0,4. */
  const mr = p.lig && p.lig.moralDefteri && p.lig.moralDefteri.durumlar && p.lig.moralDefteri.durumlar[o.id] ? Number(p.lig.moralDefteri.durumlar[o.id].moral) : NaN;
  if (oynuyor && Number.isFinite(mr) && mr > 60) ekle(-Math.min(1, (mr - 60) / 30) * (Number.isFinite(Number(d.mutluEtki)) ? Number(d.mutluEtki) : 0.4), 'Burada mutlu ve oynuyor; değişiklik için acelesi yok.', mr >= 75);
  if (!oynuyor) ekle(d.oynamaAgirligi * (k.profesyonellik / 10), 'Şu an ilk on birde değil; forma şansı arıyor.', true);
  if ((Number(o.yas) || 26) >= d.yasliYas) ekle(d.yasliEtki, 'Kariyerinin sonunda düzenini bozmak istemiyor.', true);
  const h = (p.hafiza || {})[String(o.id) + '|' + (p.yeniTakim && p.yeniTakim.id)];
  // Hafiza sebepleri ONE alinir: liste 3 satira kirpilinca dusmesinler (olculdu: 500'de 4 kayboluyordu).
  if (h && h.reddedildim) ekle(d.reddedildimEtki, 'Bu kulübün daha önce onu geri çevirdiğini unutmadı.', true, true);
  // D3 (24 Kas gece): hakaret derecesinde ("cok uzak") teklif hatirlanir.
  if (h && h.hakaret) ekle(d.hakaretEtki, 'Kulübünün ona yaptığı çok düşük teklifi unutmadı.', true, true);
  const i = seviyeBul(s);
  const kademe = KADEMELER[i];
  const yon = i >= 2 ? 1 : -1, gor = ned.filter(x => x.gorunur && !x.bellek && x.katki !== 0).sort((x, y) => Math.abs(y.katki) - Math.abs(x.katki));
  const bellek = ned.filter(x => x.bellek), ayniYon = gor.filter(x => x.katki * yon > 0), ters = gor.filter(x => x.katki * yon < 0);
  /* G2-5 (25 Kas, OLCULDU): 1.602 kabulun 515inde ilk soz nedensizdi. Kararsizda en buyuk arti ve en buyuk eksi birlikte; hicbiri esigi (0,15) gecmiyorsa acikca soylenir. */
  if (i === 2) {
    const g2 = ned.filter(x => !x.bellek && Math.abs(x.katki) > 0.15).sort((x, y) => Math.abs(y.katki) - Math.abs(x.katki)), art = g2.find(x => x.katki > 0), eks = g2.find(x => x.katki < 0);
    ayniYon.length = 0; ters.length = 0; ayniYon.push(...[art, eks].filter(Boolean));
    if (!ayniYon.length) ayniYon.push({ katki: 0, metin: 'Ne kalmak ne gitmek için güçlü bir nedeni var.' });
  } else if (!ayniYon.length && !(yon < 0 && bellek.length)) {
    const enB = ned.filter(x => !x.bellek && x.katki * yon > 0.15).sort((x, y) => Math.abs(y.katki) - Math.abs(x.katki))[0];
    ayniYon.push(enB || { katki: yon, metin: yon > 0 ? 'Teklifi dinlemeye açık.' : 'Şu anki durumundan memnun.' });
  }
  const nedenler = bellek.concat(ayniYon, ters).slice(0, 3), sebepler = nedenler.map(x => x.metin);
  return { kademe, kabul: i >= 2, sebepler, _nedenler: nedenler, ikna: i < 2, _seviye: i, _puan: s, _formaArar: !oynuyor };
}

/**
 * D4: ikna gorusmesi. Pencere (hafta) basina BIR kez, en cok 2 kart.
 * @param {object} p ilgi() girdisi + {kartlar:string[], hafta:number, gorusmeHafizasi:object}
 * @returns {{tamam:boolean, sebep?:string, kademe?:string, kabul?:boolean, imzaPrimi?:number, etkiler?:object}}
 */
export function iknaEt(p) {
  const d = ayar(p.kurallar);
  const anahtar = String(p.oyuncu.id) + '|' + (p.yeniTakim && p.yeniTakim.id);
  const gh = p.gorusmeHafizasi || {};
  if (gh[anahtar] && gh[anahtar].hafta === p.hafta) {
    return { tamam: false, sebep: 'Bu hafta bu oyuncuyla zaten görüştün; bir şey değişmeden ikinci görüşme olmaz.' };
  }
  const once = ilgi(p);
  if (!once.ikna) return { tamam: false, sebep: 'Oyuncu zaten istekli; ikna görüşmesi gerekmiyor.' };
  const kartlar = Array.from(new Set((p.kartlar || []).filter(x => ['proje', 'rol', 'duygu', 'para'].includes(x)))).slice(0, 2);
  /* EKONOMI KAPALI (24 Kas 2026, olculdu: Para karti 0,4 imza primi kesiyordu, maas zammi aciliyordu):
     para kullanan secenek yok — nakit de 0'a zorlaniyor (E3). Haftalik gorusme hakki YAKILMAZ. */
  const ekKapali = !!(p.kurallar && p.kurallar.ekonomi && p.kurallar.ekonomi.acik === false);
  if (ekKapali && kartlar.includes('para')) return { tamam: false, sebep: 'Ekonomi kapalı: Para kartı kullanılamaz.' };
  if (ekKapali && Number(p.maasZammi) > 0) return { tamam: false, sebep: 'Ekonomi kapalı: maaş teklifi yapılamaz.' };
  if (!kartlar.length && !p.rolSozu && !(Number(p.maasZammi) > 0)) return { tamam: false, sebep: 'En az bir kart seç, söz ver ya da maaş teklif et.' };
  const u = kartUyumlari(karakter(p.oyuncu));
  const sirali = kartlar.slice().sort((x, y) => u[y] - u[x] || (x < y ? -1 : 1));
  let artis = 0; const etkiler = {};
  sirali.forEach((c, j) => {
    let e = (u[c] - d.kartNotr) / 5 * d.kartGucu;
    if (j > 0 && e > 0) e *= d.ikinciKartOrani;
    e = Math.round(e * 100) / 100;
    etkiler[c] = e; artis += e;
  });
  // T-2 rol sozu: kart degildir, iki kart sinirina girmez; yukumlulugu soz.js olcer.
  if (p.rolSozu && sozAyari(p.kurallar).acik) {
    const formaArar = once.sebepler.some(x => /ilk on birde değil/.test(x)) || !!once._formaArar;
    const e = d.rolSozuEtkisi + (formaArar ? d.rolSozuFormaArayanEk : 0);
    etkiler.rolSozu = Math.round(e * 100) / 100; artis += e;
  }
  // T-3 maas zammi: kart degildir; bedeli her hafta kasadan (ekonomi.js maas).
  const zam = Number(p.maasZammi) || 0;
  if (zam > 0) {
    if (!d.maasZamSecenekleri.some(x => Math.abs(x - zam) < 1e-9)) return { tamam: false, sebep: 'Geçersiz maaş teklifi.' };
    const e = d.maasZamEtkisi * (zam / 0.25) * (0.5 + u.para / 20);
    etkiler.maas = Math.round(e * 100) / 100; artis += e;
  }
  const r = uretec(tohumla('ikna-v1|' + anahtar + '|' + String(p.hafta)));
  const zar = (r() + r() - 1) * d.iknaOynaklik;
  const yeni = seviyeBul(once._puan + artis + zar);
  gh[anahtar] = { hafta: p.hafta };
  const imzaPrimi = kartlar.includes('para') ? imzaPrimiHesapla(p.oyuncu, p.kurallar) : 0;
  return { tamam: true, kademe: KADEMELER[yeni], kabul: yeni >= 2, imzaPrimi, etkiler };
}

/** Para karti imza primi. Ekran (rizaPaneli) ve motor AYNI islevi kullanir (tek kapi). */
export function imzaPrimiHesapla(oyuncu, kurallar) {
  const d = ayar(kurallar);
  const e0 = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  return Math.round(fiyat(oyuncu, e0) * d.imzaPrimiOrani * 100) / 100;
}

/** Denetim 32: pencere (ilgi) ve gorusme (iknaEt) AYNI girdiyi buradan alir; lig unutulamaz. */
export function rizaGirdisi(lig, oyuncu, mevcutTakim, yeniTakim, kurallar) {
  return { lig, oyuncu, mevcutTakim, yeniTakim, kurallar, hafiza: (lig && lig.rizaHafizasi) || {} };
}
/** Olcum icin kayitli lig: takimin gercek ilk onbiri 4 mactir oynuyor, moral 40-80 arasi (oyuncuya gore sabit). */
export function ornekKayitliLig(o, mevcut) {
  const onbir = ilkOnbir(mevcut.kadro || [], 11).map(x => x.id), m = 40 + (parseInt(String(o.id).replace(/\D/g, ''), 10) || 0) * 7 % 41;
  return { sonuclar: [1, 2, 3, 4].map(h => ({ hafta: h, ev: mevcut.id, dep: 'z', evOnbirId: onbir, depOnbirId: ['q'] })), moralDefteri: { durumlar: { [o.id]: { moral: m } } } };
}

/**
 * T-1 (24 Kas): IKNA ZORLUGU OLCUMU. Gercekci kadrolar (17 kisilik YAPI, reyting 62-85)
 * arasinda ilgisi dusuk oyunculara en uygun / rastgele / en kotu iki kartla ikna denenir.
 * Kullanici karari: en uygun kartlarla yaklasik %70, yanlis kart cezali.
 */
/* I-1 (24 Kas aksam): kaydir = yeni takimin kadro reytingi kaydirmasi (-9 ~ 9 guc puani daha zayif: 68,3 / 77,1). */
export function iknaZorlukOlc(kur, n, kaydir, tohum, ligUret) {
  const N = n || 3000;
  const rast = uretec(tohumla(tohum || 'ikna-zorluk-v1'));   // tohum: bagimsiz dogrulama icin (ayar 'ikna-zorluk-v1' ile secildi)
  const YAPI = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OOS', 'DOS', 'SLK', 'SNT', 'SNT', 'SNT'];
  let no = 0;
  const kadroUret = d => YAPI.map(m => ({ id: 'iz' + (no++), ad: 'Iz', mevki: m, reyting: 62 + (Number(d) || 0) + Math.floor(rast() * 24),
    yas: 20 + Math.floor(rast() * 13), kulup: 'K' }));
  const c = { deneme: 0, enIyi: 0, rastgele: 0, enKotu: 0, kotulesti: 0, isteksiz: [0, 0], reddediyor: [0, 0], ayniDegil: 0 };
  const KARTLAR = ['proje', 'rol', 'duygu', 'para'];
  for (let i = 0; i < N; i++) {
    const mevcut = { id: 'm', kadro: kadroUret(0) }, yeni = { id: 'y', kadro: kadroUret(kaydir) };
    const o = mevcut.kadro[2 + Math.floor(rast() * 15)];
    const ek = ligUret ? { lig: ligUret(o, mevcut, yeni, i) } : {};   // denetim 28: oyun HEP lig ile sorar
    const g = ilgi(Object.assign({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur }, ek));
    if (!g.ikna) continue;
    c.deneme++;
    const u = kartUyumlari(karakter(o));
    const sirali = KARTLAR.slice().sort((p, q) => u[q] - u[p] || (p < q ? -1 : 1));
    const x = Math.floor(rast() * 4); let y = Math.floor(rast() * 3); if (y >= x) y++;
    const dene = kartlar => iknaEt(Object.assign({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur, kartlar, hafta: 1 + (i % 30), gorusmeHafizasi: {} }, ek));
    const rb = dene(sirali.slice(0, 2)), rb2 = dene(sirali.slice(0, 2));
    if (JSON.stringify(rb) !== JSON.stringify(rb2)) c.ayniDegil++;
    const rr = dene([KARTLAR[x], KARTLAR[y]]), rk = dene(sirali.slice(2));
    if (rb.kabul) c.enIyi++;
    if (rr.kabul) c.rastgele++;
    if (rk.kabul) c.enKotu++;
    if (KADEMELER.indexOf(rk.kademe) < g._seviye) c.kotulesti++;
    const grup = c[g.kademe]; if (grup) { grup[0]++; if (rb.kabul) grup[1]++; }
  }
  const oran = v => c.deneme ? Math.round(v / c.deneme * 1000) / 10 : 0;
  return { deneme: c.deneme, isteksizOrani: Math.round(c.deneme / N * 1000) / 10,
    alma: Math.round((N - c.deneme + c.enIyi) / N * 1000) / 10,   // oyuncuyu ALMA olasiligi: zaten istekli + en uygun kartla ikna
    enIyi: oran(c.enIyi), rastgele: oran(c.rastgele), enKotu: oran(c.enKotu), kotulesti: c.kotulesti,
    isteksiz: c.isteksiz[0] ? Math.round(c.isteksiz[1] / c.isteksiz[0] * 1000) / 10 : 0, isteksizSayi: c.isteksiz[0],
    reddediyor: c.reddediyor[0] ? Math.round(c.reddediyor[1] / c.reddediyor[0] * 1000) / 10 : 0, reddediyorSayi: c.reddediyor[0],
    ayniDegil: c.ayniDegil };
}

/* ───────────────────────────────────────────────────────────────────
   SINAMA (ARASTIRMA-TRANSFER-DENETIM.md Faz D olcutleri)
   ─────────────────────────────────────────────────────────────────── */
export function rizaSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { kadro: { ilkOnbir: 11 } };
  // D1 belirlenimcilik + dagilim
  const a1 = karakter({ id: 'tm123' }), a2 = karakter({ id: 'tm123' });
  ok('D1: ayni kimlik ayni karakter (iki cihaz)', JSON.stringify(a1) === JSON.stringify(a2), JSON.stringify(a1));
  const N = 20000, top = { hirs: 0, sadakat: 0, profesyonellik: 0, mizac: 0 }, uc = { min: 20, max: 1 };
  const enIyi = { proje: 0, rol: 0, duygu: 0, para: 0 };
  for (let i = 0; i < N; i++) {
    const k = karakter({ id: 'o' + i });
    for (const x of Object.keys(top)) { top[x] += k[x]; uc.min = Math.min(uc.min, k[x]); uc.max = Math.max(uc.max, k[x]); }
    const u = kartUyumlari(k);
    const best = Object.keys(u).sort((p, q) => u[q] - u[p] || (p < q ? -1 : 1))[0];
    enIyi[best]++;
  }
  const ortlar = Object.fromEntries(Object.entries(top).map(([x, v]) => [x, Math.round(v / N * 10) / 10]));
  ok('D1: ozellik ortalamalari 9,5-11,5, aralik 1-20 kullaniliyor', Object.values(ortlar).every(v => v >= 9.5 && v <= 11.5) && uc.min <= 2 && uc.max >= 19,
     JSON.stringify(ortlar) + ' aralik ' + uc.min + '-' + uc.max);
  const oranlar = Object.fromEntries(Object.entries(enIyi).map(([c, v]) => [c, Math.round(v / N * 1000) / 10]));
  ok('D4: kart dengesi — hicbir kart %50 ustunde, her kart en az %15 en iyi secim', Object.values(oranlar).every(v => v >= 15 && v <= 50),
     JSON.stringify(oranlar));
  // D2: belirlenimcilik, sebeplerde sayi yok, kabul kurali tutarli
  const oy = (id, r, m) => ({ id, ad: 'R' + id, reyting: r, mevki: m || 'OS', yas: 26, kulup: 'K' });
  const kadro = (onek, r) => Array.from({ length: 16 }, (_, j) => oy(onek + j, r, j < 2 ? 'KL' : (j < 7 ? 'STP' : (j < 12 ? 'OS' : 'SNT'))));
  let sayili = 0, tutarsiz = 0, ayniDegil = 0; const dag = {};
  for (let i = 0; i < 3000; i++) {
    const mevcut = { id: 'm', kadro: kadro('m' + i + '-', 60 + (i % 25)) }, yeni = { id: 'y', kadro: kadro('y' + i + '-', 60 + ((i * 7) % 25)) };
    const o = mevcut.kadro[3 + (i % 12)];
    const g1 = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur });
    const g2 = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur });
    if (JSON.stringify(g1) !== JSON.stringify(g2)) ayniDegil++;
    if (g1.sebepler.some(x => /\d/.test(x))) sayili++;
    if (g1.kabul !== (KADEMELER.indexOf(g1.kademe) >= 2)) tutarsiz++;
    dag[g1.kademe] = (dag[g1.kademe] || 0) + 1;
  }
  ok('D2: ilgi yan etkisiz ve belirlenimci (ayni girdi ayni kademe)', ayniDegil === 0, String(ayniDegil));
  ok('D2: sebep satirlarinda SAYI yok (gizli karakter sizmaz)', sayili === 0, String(sayili));
  { /* D5-2: soylenen ilk neden (bellek disinda) kararin yonunde; her cumlenin katkisi kendi yonunde; gercek puan = katkilarin toplami yonu */
    let ters = 0, isaret = 0, bos = 0; const olumlu = /güçlü bir takımda|forma şansı|çekinmiyor|dinlemeye açık/, olumsuz = /zayıf bir takıma|Burada mutlu|Kulübüne bağlı|düzenini bozmak|unutmadı|memnun/;
    for (let i = 0; i < 3000; i++) { const mevcut = { id: 'm', kadro: kadro('n' + i + '-', 60 + (i % 25)) }, yeni = { id: 'y', kadro: kadro('z' + i + '-', 60 + ((i * 7) % 25)) }, o = Object.assign({}, mevcut.kadro[3 + (i % 12)], { yas: 20 + i % 16 });
      const g = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur, hafiza: i % 9 === 0 ? { [o.id + '|y']: { hakaret: true } } : {} }); if (!g.sebepler.length) bos++;
      const ilk = g._nedenler[0]; if (ilk && !ilk.bellek && g._seviye !== 2 && (g.kabul ? ilk.katki <= 0 : ilk.katki >= 0)) ters++;
      if (g._seviye === 2 && g._nedenler.some(x => x.katki === 0) && g._nedenler.length > 1 && !g._nedenler.some(x => x.bellek)) ters++;
      for (const x of g._nedenler) if ((olumlu.test(x.metin) && x.katki <= 0) || (olumsuz.test(x.metin) && x.katki >= 0)) isaret++; }
    ok('D5-2: ilk neden kararin yonunde, cumlenin yonu = katkinin yonu, neden hic bos degil (3.000)', ters + isaret + bos === 0, [ters, isaret, bos].join(' / ')); }
  ok('D2: "istekli/cok istekli/kararsiz" gosterilip REDDEDILEN 0', tutarsiz === 0, String(tutarsiz));
  ok('bilgi: ilgi kademe dagilimi (3.000 oyuncu)', true, JSON.stringify(dag));
  // D3: hafiza ilgiyi ASLA artirmaz ve sebebini soyler.
  let artti = 0, sebepYok = 0;
  for (let i = 0; i < 500; i++) {
    const mevcut = { id: 'm', kadro: kadro('h' + i + '-', 70) }, yeni = { id: 'y', kadro: kadro('j' + i + '-', 75) };
    const o = mevcut.kadro[3 + (i % 12)];
    const g0 = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur });
    const hf = { [o.id + '|y']: { hakaret: true, reddedildim: true } };
    const g1 = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur, hafiza: hf });
    if (KADEMELER.indexOf(g1.kademe) > KADEMELER.indexOf(g0.kademe)) artti++;
    if (!g1.sebepler.some(x => /unutmad/.test(x))) sebepYok++;
  }
  ok('D3: hafiza (hakaret + geri cevrilme) ilgiyi asla artirmaz ve sebebi yazar', artti === 0 && sebepYok === 0, artti + ' / ' + sebepYok);
  // D4: pencere basina bir kez + para karti primi
  let ikinciAcildi = 0, iknaDenendi = 0, iknaBasarili = 0;
  for (let i = 0; i < 2000; i++) {
    const mevcut = { id: 'm', kadro: kadro('q' + i + '-', 80) }, yeni = { id: 'y', kadro: kadro('w' + i + '-', 62) };
    const o = mevcut.kadro[3 + (i % 12)];
    const gh = {};
    const g = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur });
    if (!g.ikna) continue;
    iknaDenendi++;
    const u = kartUyumlari(karakter(o));
    const iki = Object.keys(u).sort((p, q) => u[q] - u[p]).slice(0, 2);
    const r1 = iknaEt({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur, kartlar: iki, hafta: 5, gorusmeHafizasi: gh });
    if (r1.tamam && r1.kabul) iknaBasarili++;
    const r2 = iknaEt({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur, kartlar: iki, hafta: 5, gorusmeHafizasi: gh });
    if (r2.tamam) ikinciAcildi++;
  }
  ok('D4: ayni hafta ikinci ikna gorusmesi ACILMAZ', ikinciAcildi === 0, ikinciAcildi + ' / ' + iknaDenendi);
  ok('bilgi: en uygun iki kartla ikna basarisi', true, iknaBasarili + ' / ' + iknaDenendi);
  const pr = iknaEt({ oyuncu: oy('p1', 80, 'OS'), mevcutTakim: { id: 'm', kadro: kadro('pp', 85) }, yeniTakim: { id: 'y', kadro: kadro('yy', 60) },
    kurallar: kur, kartlar: ['para'], hafta: 1, gorusmeHafizasi: {} });
  ok('D4: Para karti imza primini fiyattan hesaplar (kasadan dusecek tutar)', !pr.tamam || Math.abs(pr.imzaPrimi - Math.round(fiyat({ reyting: 80 }, VARSAYILAN_EKONOMI) * 0.10 * 100) / 100) < 0.001,
     JSON.stringify(pr));
  // T-2 rol sozu: en uygun kartlara soz eklemek basariyi ARTIRIR ama kesinlestirmez; tek basina soz de bir yol.
  let sozDeneme = 0, kartla = 0, kartSozle = 0, yalnizSoz = 0, formaArayanSoz = [0, 0], digerSoz = [0, 0];
  const YP = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OOS', 'DOS', 'SLK', 'SNT', 'SNT', 'SNT'];
  const rs = uretec(tohumla('rol-sozu-v1')); let nn = 0;
  const ku = () => YP.map(m => ({ id: 'rs' + (nn++), ad: 'Rs', mevki: m, reyting: 62 + Math.floor(rs() * 24), yas: 20 + Math.floor(rs() * 13), kulup: 'K' }));
  for (let i = 0; i < 3000; i++) {
    const mevcut = { id: 'm', kadro: ku() }, yeni = { id: 'y', kadro: ku() };
    const o = mevcut.kadro[2 + Math.floor(rs() * 15)];
    const g = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur });
    if (!g.ikna) continue;
    sozDeneme++;
    const u = kartUyumlari(karakter(o));
    const iki = Object.keys(u).sort((p, q) => u[q] - u[p] || (p < q ? -1 : 1)).slice(0, 2);
    const ort = { oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur, hafta: 1 + (i % 30) };
    const a1 = iknaEt(Object.assign({ kartlar: iki, gorusmeHafizasi: {} }, ort));
    const a2 = iknaEt(Object.assign({ kartlar: iki, rolSozu: true, gorusmeHafizasi: {} }, ort));
    const a3 = iknaEt(Object.assign({ kartlar: [], rolSozu: true, gorusmeHafizasi: {} }, ort));
    if (a1.kabul) kartla++; if (a2.kabul) kartSozle++; if (a3.kabul) yalnizSoz++;
    // DENETIM: grup karsilastirmasi MUTLAK basariyla degil, ayni oyuncuda (kart+soz) - kart ARTISIYLA (taban ilgi farki elenir).
    const grp = g._formaArar ? formaArayanSoz : digerSoz; grp[0]++; grp[1] += (a2.kabul ? 1 : 0) - (a1.kabul ? 1 : 0);
  }
  const yz = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
  const sozNot = JSON.stringify({ deneme: sozDeneme, kartla: yz(kartla, sozDeneme), kartSozle: yz(kartSozle, sozDeneme), yalnizSoz: yz(yalnizSoz, sozDeneme),
    formaArayanArtis: yz(formaArayanSoz[1], formaArayanSoz[0]) + '/' + formaArayanSoz[0], digerArtis: yz(digerSoz[1], digerSoz[0]) + '/' + digerSoz[0] });
  ok('T-2: en uygun kartlara rol sozu eklemek basariyi 3-15 puan artirir, %80i gecmez (soz bedava kestirme olmasin)',
     yz(kartSozle, sozDeneme) - yz(kartla, sozDeneme) >= 3 && yz(kartSozle, sozDeneme) - yz(kartla, sozDeneme) <= 15 && yz(kartSozle, sozDeneme) <= 80, sozNot);
  ok('T-2: rol sozu forma arayanda basariyi DAHA COK artirir (ayni oyuncuda kart+soz eksi kart)', formaArayanSoz[0] >= 30 && digerSoz[0] >= 30 && yz(formaArayanSoz[1], formaArayanSoz[0]) > yz(digerSoz[1], digerSoz[0]) + 5, sozNot);
  { // DENETIM: eski satir 'zaten istekli' oyuncuyla geciyordu (bekci hic calismiyordu). Ikna GEREKEN oyuncu bulunur, sebep denetlenir.
    let ks = null;
    for (let i = 0; i < 200 && !ks; i++) { const oo = oy('zk' + i, 70); const mm = { id: 'm', kadro: kadro('zkm' + i, 85) }, yy = { id: 'y', kadro: kadro('zky' + i, 60) };
      if (ilgi({ oyuncu: oo, mevcutTakim: mm, yeniTakim: yy, kurallar: kur }).ikna) ks = { oo, mm, yy }; }
    const r0 = ks && iknaEt({ oyuncu: ks.oo, mevcutTakim: ks.mm, yeniTakim: ks.yy, kurallar: kur, kartlar: [], hafta: 1, gorusmeHafizasi: {} });
    ok('T-2: kartsiz ve sozsuz gorusme acilmaz (ikna gereken oyuncuda, dogru sebeple)', !!ks && !r0.tamam && /En az bir kart/.test(r0.sebep || ''), r0 && r0.sebep);
  }
  // T-3 maas zammi: kartlara zam eklemek basariyi artirir (sinirli); paraya duskun oyuncu daha cok kanar; gecersiz zam reddedilir.
  let mzD = 0, mzK = 0, mzK50 = 0, mzYalniz50 = 0, mzHepsi = 0; const mzPara = [0, 0], mzDiger = [0, 0];
  const rm = uretec(tohumla('maas-zam-v1')); let mn = 0;
  const km = () => YP.map(m => ({ id: 'mz' + (mn++), ad: 'Mz', mevki: m, reyting: 62 + Math.floor(rm() * 24), yas: 20 + Math.floor(rm() * 13), kulup: 'K' }));
  for (let i = 0; i < 3000; i++) {
    const mevcut = { id: 'm', kadro: km() }, yeni = { id: 'y', kadro: km() };
    const o = mevcut.kadro[2 + Math.floor(rm() * 15)];
    const g = ilgi({ oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur });
    if (!g.ikna) continue;
    mzD++;
    const u = kartUyumlari(karakter(o));
    const iki = Object.keys(u).sort((p, q) => u[q] - u[p] || (p < q ? -1 : 1)).slice(0, 2);
    const ort = { oyuncu: o, mevcutTakim: mevcut, yeniTakim: yeni, kurallar: kur, hafta: 1 + (i % 30) };
    const kz0 = iknaEt(Object.assign({ kartlar: iki, gorusmeHafizasi: {} }, ort)).kabul; if (kz0) mzK++;
    const kz50 = iknaEt(Object.assign({ kartlar: iki, maasZammi: 0.5, gorusmeHafizasi: {} }, ort)).kabul; if (kz50) mzK50++;
    if (iknaEt(Object.assign({ kartlar: iki, maasZammi: 0.5, rolSozu: true, gorusmeHafizasi: {} }, ort)).kabul) mzHepsi++;
    const y5 = iknaEt(Object.assign({ kartlar: [], maasZammi: 0.5, gorusmeHafizasi: {} }, ort));
    if (y5.kabul) mzYalniz50++;
    // DENETIM: dusuk sadakat taban ilgiyi de yukseltiyordu (zam etkisi 0 iken bile satir geciyordu) -> ayni oyuncuda (kart+zam) - kart.
    const grp = u.para >= 13 ? mzPara : (u.para <= 8 ? mzDiger : null); if (grp) { grp[0]++; grp[1] += (kz50 ? 1 : 0) - (kz0 ? 1 : 0); }
  }
  const mzNot = JSON.stringify({ deneme: mzD, kart: yz(mzK, mzD), kartZam50: yz(mzK50, mzD), yalnizZam50: yz(mzYalniz50, mzD),
    paraDuskunArtis: yz(mzPara[1], mzPara[0]) + '/' + mzPara[0], paraUzakArtis: yz(mzDiger[1], mzDiger[0]) + '/' + mzDiger[0] });
  ok('T-3: en uygun kartlara %50 zam eklemek basariyi 3-15 puan artirir, %80i gecmez', yz(mzK50, mzD) - yz(mzK, mzD) >= 3 && yz(mzK50, mzD) - yz(mzK, mzD) <= 15 && yz(mzK50, mzD) <= 80, mzNot);
  ok('T-3: her sey birden (en uygun kartlar + %50 zam + rol sozu) bile ikna GARANTI etmez (en cok %82)', yz(mzHepsi, mzD) <= 82 && yz(mzHepsi, mzD) > yz(mzK50, mzD), mzNot + ' hepsi ' + yz(mzHepsi, mzD));
  ok('T-3: zam paraya duskunde basariyi DAHA COK artirir (ayni oyuncuda kart+zam eksi kart)', mzPara[0] >= 30 && mzDiger[0] >= 30 && yz(mzPara[1], mzPara[0]) > yz(mzDiger[1], mzDiger[0]), mzNot);
  ok('T-3: listede olmayan zam (%40) reddedilir', !iknaEt({ oyuncu: oy('z2', 70), mevcutTakim: { id: 'm', kadro: kadro('zq', 85) }, yeniTakim: { id: 'y', kadro: kadro('zw', 60) }, kurallar: kur, kartlar: ['rol'], maasZammi: 0.4, hafta: 1, gorusmeHafizasi: {} }).tamam);
  // EKONOMI KAPALIYKEN para kullanan secenekler (Para karti imza primi, maas zammi) ACILMAZ: para akmaz (E3 ile ayni ilke).
  const kapaliKur = { kadro: { ilkOnbir: 11 }, ekonomi: { acik: false } };
  const ekOrt = { oyuncu: oy('ek1', 72), mevcutTakim: { id: 'm', kadro: kadro('ek', 85) }, yeniTakim: { id: 'y', kadro: kadro('ey', 60) }, kurallar: kapaliKur, hafta: 1 };
  const ekPara = iknaEt(Object.assign({ kartlar: ['para'], gorusmeHafizasi: {} }, ekOrt));
  const ekMaas = iknaEt(Object.assign({ kartlar: ['rol'], maasZammi: 0.5, gorusmeHafizasi: {} }, ekOrt));
  const ekRol = iknaEt(Object.assign({ kartlar: ['rol'], gorusmeHafizasi: {} }, ekOrt));
  ok('ekonomi kapaliyken Para karti ve maas zammi reddedilir (para akmaz), oteki kartlar calisir',
     !ekPara.tamam && !ekMaas.tamam && ekRol.tamam && !(ekRol.imzaPrimi > 0), JSON.stringify([ekPara.sebep || ekPara.imzaPrimi, ekMaas.sebep || 'acildi', ekRol.tamam]));
  /* TEK KAPI (25 Kas aksam, 8097'de kirmizi): pencere ilgi'yi lig kaydiyla, gorusme iknaEt'i lig'siz cagiriyordu; pencere 'isteksiz' derken motor 'zaten istekli' deyip
     transferi cikmaza sokuyordu. Ayni lig verilince ikisi ayni karari verir; kaydin gercekten fark yarattigi bir ornek secilir. */
  {
    let ornek = null;
    for (let i = 0; i < 400 && !ornek; i++) {
      const m = { id: 'tkm', kadro: kadro('tkm' + i, 70 + i % 12) }, y = { id: 'tky', kadro: kadro('tky' + i, 66 + i % 10) }, o = oy('tko' + i, 60 + i % 25); m.kadro.push(o);
      const lg = { sonuclar: [1, 2, 3, 4].map(h => ({ hafta: h, ev: 'tkm', dep: 'z', evOnbirId: [o.id], depOnbirId: ['q'] })), moralDefteri: { durumlar: { [o.id]: { moral: 95 } } } };
      const g = { oyuncu: o, mevcutTakim: m, yeniTakim: y, kurallar: kur };
      if (!ilgi(Object.assign({ lig: lg }, g)).kabul && ilgi(g).kabul) ornek = { g, lg };
    }
    const gir = ornek && rizaGirdisi(ornek.lg, ornek.g.oyuncu, ornek.g.mevcutTakim, ornek.g.yeniTakim, kur), v = ornek && iknaEt(Object.assign({ kartlar: ['proje'], hafta: 1, gorusmeHafizasi: {} }, gir));
    ok('tek kapi: pencere ve gorusme ayni girdiyi alir (rizaGirdisi lig tasir); pencere isteksiz derse motor da gorusur', !!ornek && gir.lig === ornek.lg && !ilgi(gir).kabul && v.tamam === true, ornek ? String(v.sebep) : 'ornek bulunamadi');
  }
  // T-1 (24 Kas, kullanici karari 'zorlastir, ~%70'): olculen zorluk
  const z = iknaZorlukOlc(kur, 3000);
  const zn = JSON.stringify(z);
  ok('T-1: en uygun iki kartla ikna %62-78 (kullanici: yaklasik %70)', z.enIyi >= 62 && z.enIyi <= 78 && z.deneme >= 300, zn);
  { const zl = iknaZorlukOlc(kur, 3000, 0, undefined, ornekKayitliLig); ok('T-1 kayitli lig ile (oyunun gercek yolu, denetim 28): en uygun kartlarla yine %62-78, rastgele en az 15 dusuk', zl.enIyi >= 62 && zl.enIyi <= 78 && zl.deneme >= 300 && zl.rastgele <= zl.enIyi - 15, JSON.stringify(zl));
    const kotu = iknaZorlukOlc(Object.assign({}, kur, { transfer: Object.assign({}, kur.transfer, { riza: Object.assign({}, (kur.transfer || {}).riza, { kayitliTabanEk: -5 }) }) }), 1500, 0, undefined, ornekKayitliLig); ok('T-1 kayitli olcum gercekten kaydi okur: kayitliTabanEk -5 olunca ikna orani coker', kotu.enIyi < zl.enIyi - 25, kotu.enIyi + ' / ' + zl.enIyi); }
  ok('T-1: rastgele kartlar en uygundan en az 15 puan dusuk (kart secimi onemli)', z.rastgele <= z.enIyi - 15, zn);
  // DENETIM: kartGucu=0 iken de (yalniz zar) 33 dusme oluyordu -> sogutma, zarin TEK BASINA yaptigindan belirgin fazla olmali.
  const zZar = iknaZorlukOlc(Object.assign({}, kur, { transfer: { riza: { kartGucu: 0 } } }), 3000);
  ok('T-1: en kotu kartlar en cok %25 ve yanlis kart oyuncuyu SOGUTUR (zarin tek basina yaptigindan en az 3 kat fazla dusus)',
     z.enKotu <= 25 && z.kotulesti >= 3 * Math.max(1, zZar.kotulesti), zn + ' · yalniz zar dusus ' + zZar.kotulesti);
  ok('T-1: ikna belirlenimci (ayni hafta ayni girdi ayni sonuc)', z.ayniDegil === 0, zn);
  /* I-1 (24 Kas aksam, kullanici karari K-DL2): zayif takim guclüden alirken en uygun kartla %42 -> ~%55; guclu yine avantajli. */
  const zZayif = iknaZorlukOlc(kur, 3000, -9), zGuclu = iknaZorlukOlc(kur, 3000, 6);
  const zi = JSON.stringify({ zayif: [zZayif.enIyi, zZayif.alma], esit: [z.enIyi, z.alma], guclu: [zGuclu.enIyi, zGuclu.alma] });
  ok('I-1: zayif takim (~9 guc puani geride) guclüden alirken en uygun kartla %50-60 (kullanici: ~%55)', zZayif.enIyi >= 50 && zZayif.enIyi <= 60, zi);
  ok('I-1: guclu takim yine avantajli (oyuncuyu alma olasiligi guclu > esit > zayif)', zGuclu.alma > z.alma && z.alma > zZayif.alma, zi);
  /* I-1 sonrasi esit gucte reddeden ornegi 26'ya dustu (30 siniri); iddia ayni: iki ornekte de reddedeni ikna etmek isteksizden ZOR. */
  ok('T-1: reddeden oyuncuyu ikna etmek isteksizden ZOR (esit + zayif takim ornekleri, toplam en az 30 reddeden)',
     (z.reddediyorSayi + zZayif.reddediyorSayi) >= 30 && z.reddediyor < z.isteksiz && zZayif.reddediyor < zZayif.isteksiz,
     JSON.stringify({ esit: [z.reddediyor, z.isteksiz, z.reddediyorSayi], zayif: [zZayif.reddediyor, zZayif.isteksiz, zZayif.reddediyorSayi] }));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
