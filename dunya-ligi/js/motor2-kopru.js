/* MOTOR-2 KOPRUSU (25 Kas 2026): eski motorun KALIBRELI beklentisini (macOynat) alir, maci motor2 ile oyuncu oyuncu oynatir ve
   lig.js'in bekledigi sekilde dondurur. Kural: kurallar.simulasyon.motor === 2 iken kullanilir; varsayilan motor 1 (degismedi).
   Tek kapi: guc, uyum, moral, kondisyon, surpriz hesabi macOynat'ta kalir; burada yeniden yazilmaz. */
import { macOynat, onbirSec, takimGucu, hamReytingOrtalama, gucBeklenenHesapla } from './simulasyon.js?v=1797966499';
import { uyumuUygula } from './uyum.js?v=1797966499';
import { kondisyonCarpani, VARSAYILAN_KONDISYON } from './kondisyon.js?v=1797966499';
import { dizilisBul } from './dizilis.js?v=1797966499';
import { yapayPlan } from './mac-plani.js?v=1797966499';
import { mac2 } from './motor2.js?v=1797966499';
import { stilKati } from './oyun-stili.js?v=1797966499';

/** Motor-1 beklentisi -> motor-2 lambda. 3,2 pozisyon x 0,32 cevrim = 1,024; uzatma 3 dk yerine gercege yakin ~8,4 dk oldugu icin
    olculerek 0,925 katina indi (20 sezon, 1.120 mac: 1,024 ile 3,093, x0,907 ile 2,747 gol; hedef motor-1'in 2,804'u). */
/* G-277 (26 Kas): motor-2 gol/mac bandin ust ucundaydi (16 kosu ort ~2,93; hedef 2,87 = PL 7 sezon ort, G-278). x0,98 on kayitli sinamada (buyuk9-12, tempo 0/40) karne 478 -> 490, dusen kosu 0, gol/mac 2,855-2,94.
   G-281 (27 Kas): geriKat 1,05 -> 1,00 toplam golu ~%1,5 dusurdugu icin x1,015 geri verildi (buyuk21-24: karne 489 -> 492, sut/gol/geri donus 8/8 bantta). */
const DONUS = 3.2 * 0.32 * 0.902 * 0.98 * 1.015;

export const motor2Mi = kurallar => Number(((kurallar || {}).simulasyon || {}).motor) === 2;

/** Olay dakikasi motor-1 sayimiyla: 1..90, uzatma 91+ (ilk yari uzatmasi 45 yazilir; kacinci uzatma dakikasi oldugu ilkYariEk'te). */
export const olayDakikasi = e => (e.yari === 2 ? 45 + Math.floor(e.sn / 60) + 1 : Math.min(45, Math.floor(e.sn / 60) + 1));
/* 22 Ara (avci B4): ilk yari uzatmasindaki olay kayda yine 45 yazilir (dakika sirasi ve 1..90+uzatma kurali bozulmasin); kacinci uzatma dakikasi oldugu
   ozet satirinda ayrica ilkYariEk (45+n). Sinir canli akisla ayni: ilan edilen ilk yari uzatmasi (m.uzatma[0], motor-asil canliYap b1). 0 = uzatma degil */
export const ilkYariEk = (e, m) => (e.yari === 2 ? 0 : Math.max(0, Math.min(Math.floor(e.sn / 60) + 1 - 45, Number(m.uzatma && m.uzatma[0]) || 0)));

/** Ozet satirlari ve KAYNAK olaylari ayni sirada: [[satir, kaynak]]. Yayin ekrani olayin gercek saniyesini buradan bilir. */
export function ozetCiftleri(m) {
  const out = [];
  for (const e of m.olaylar) {
    const ek = ilkYariEk(e, m);
    const koy = x => out.push([ek ? Object.assign(x, { ilkYariEk: ek }) : x, e]);
    const dakika = Math.min(olayDakikasi(e), 90 + m.uzatma[1]);
    if (e.tur === 'gol') koy({ dakika, tur: 'gol', takim: e.takim, oyuncu: e.kendiKalesine ? e.ad + ' (kendi kalesine)' : e.ad, oyuncuId: e.kendiKalesine ? null : e.id,
      asist: e.asist || null, asistId: e.asistId || null, skor: e.skor, cins: e.cins, vucut: e.vucut, kendiId: e.kendiKalesine ? e.id : undefined });
    else if (e.tur === 'sari' || e.tur === 'kirmizi') koy({ dakika, tur: e.tur, takim: e.takim, oyuncu: e.ad, oyuncuId: e.id, ikinciSari: e.ikinciSari || undefined });
    else if (e.tur === 'sakatlik' && !e.devam) koy({ dakika, tur: 'sakatlik', takim: e.takim, oyuncu: e.ad, oyuncuId: e.id, gun: e.gun, bolge: e.bolge });   // devam eden hafif darbe yazilmaz
    /* K-DL17 (28 Kas 2026, kullanici: 'butun olaylar'): motor-2'nin urettigi ama kayda girmeyen uc tur. oyuncu = GIREN (degisiklik),
       penaltiyi KAZANDIRAN (penalti), ofsayta dusen (ofsayt). Penaltinin sonucu ayrica 'gol' ya da 'firsat' olarak yazilir. */
    else if (e.tur === 'degisiklik') koy({ dakika, tur: 'degisiklik', takim: e.takim, oyuncu: e.giren || null, oyuncuId: e.girenId || null, cikan: e.cikan, cikanId: e.cikanId, neden: e.neden || null });
    else if (e.tur === 'penalti') koy({ dakika, tur: 'penalti', takim: e.takim, oyuncu: e.ad, oyuncuId: e.id, faulId: e.digerId || null });
    else if (e.tur === 'ofsayt') koy({ dakika, tur: 'ofsayt', takim: e.takim, oyuncu: e.ad, oyuncuId: e.id });
    else if (e.tur === 'sut' && e.sonuc !== 'gol' && e.sonuc !== 'kendiKalesine' && e.sonuc !== 'blok' && e.xg >= .22) koy({ dakika, tur: 'firsat', takim: e.takim, oyuncu: e.ad, oyuncuId: e.id, cins: e.cins, sonuc: e.sonuc, xg: e.xg, kaleci: (kl => kl && kl.ad)(m.oyuncular.find(o => o.takim !== e.takim && o.mevki === 'KL' && (o.basladi || o.girdi != null))) || null });
  }
  return out;
}

/** sakatRisk (DENETIM 17): {kimlik: bu mac sakatlanma olasiligi} lig defterinden; null = sakatlik kapali; verilmezse motorun kendi orani. */
export const ozetOlaylar = m => ozetCiftleri(m).map(x => x[0]);

/** CANLI DEGISIKLIGIN GUCU (15 Ara 2026): yeni formul YOK. Maci kuran zincir (secilen 11 -> uyum -> takimGucu -> gurultusuz gol beklentisi) oyuncu
    degistikten sonra yeniden kosulur; cikan oyuncu o ana kadarki mac yorgunlugunu tasir (kondisyon.js: 90 dakikada macDususu). Doner: [kendi kati, rakip kati] */
export function degisiklikEtkisi(evTakim, depTakim, kurallar) {
  const tk = [evTakim, depTakim], on = tk.map(t => (onbirSec(t, kurallar) || []).slice()), gerekli = (kurallar.kadro || {}).ilkOnbir || 11, a = Object.assign({}, VARSAYILAN_KONDISYON, kurallar.kondisyon || {});
  const guc = i => { const g = takimGucu(uyumuUygula(on[i], kurallar, undefined, tk[i]._ogrenme), kurallar.simulasyon, gerekli); g.hamOrt = hamReytingOrtalama(on[i]); return g; };
  const bek = () => { const b = gucBeklenenHesapla(guc(0), guc(1), kurallar, true); return [b.ev, b.dep]; };
  const yorgun = (o, dk) => { const tavan = Number(a.tavan) || 100, k = kondisyonCarpani(tavan - (Number(a.macDususu) || 0) * Math.max(0, Math.min(90, dk)) / 90, kurallar) / kondisyonCarpani(tavan, kurallar), y = Object.assign({}, o); for (const x of ['hucum', 'orta', 'defans']) if (Number.isFinite(Number(o[x]))) y[x] = Number(o[x]) * k; return y; };
  return (t, cikanId, girenId, dk) => {
    const i = on[t].findIndex(o => o && o.id === cikanId), q = (tk[t].kadro || []).find(o => o && o.id === girenId); if (i < 0 || !q) return [1, 1];
    const p = on[t][i]; on[t][i] = yorgun(p, dk); const e = bek();
    on[t][i] = Object.assign({}, q, { _dizilisKod: p._dizilisKod, _yuvaIndeksi: p._yuvaIndeksi, _yuva: p._yuva }); const y = bek(); return [y[t] / e[t], y[1 - t] / e[1 - t]];
  };
}

export function macOynat2(evTakim, depTakim, kurallar, tohum, sakatRisk, nuks) {
  const m1 = macOynat(evTakim, depTakim, kurallar, tohum), i0 = m1.istatistik, s = kurallar.simulasyon || {};
  /* OYUN STILI (15 Ara 2026, oyun-stili.js): iki takimda da yoksa i1 = i0, mac birebir aynidir. Beklenti kayda stilin carpaniyla yazilir. */
  const st = evTakim.oyunStili || depTakim.oyunStili ? stilKati(evTakim.oyunStili, depTakim.oyunStili) : null, y2 = x => Math.round(x * 100) / 100;
  const i1 = st ? Object.assign({}, i0, { evBeklenen: y2(i0.evBeklenen * st[0].gol), depBeklenen: y2(i0.depBeklenen * st[1].gol), evGucBeklenen: y2(i0.evGucBeklenen * st[0].gol), depGucBeklenen: y2(i0.depGucBeklenen * st[1].gol), stil: { ev: { yor: st[0].yor, kod: (evTakim.oyunStili || {}).kod || null }, dep: { yor: st[1].yor, kod: (depTakim.oyunStili || {}).kod || null } } }) : i0;
  const girdi = (t, on) => { const ids = new Set(on.map(o => o.id)); const kod = (on.find(o => o._dizilisKod) || {})._dizilisKod, dz = kod ? dizilisBul(kod) : null; const yuvaOf = o => o._yuva || (dz && Number.isInteger(o._yuvaIndeksi) ? dz.yuvalar[o._yuvaIndeksi] : null);
    const yv = on.some(yuvaOf) ? on.map(yuvaOf) : undefined;
    return { id: t.id, ad: t.ad, onbir: on, yedek: (t.kadro || []).filter(o => o && !ids.has(o.id)), yuvalar: yv }; };
  const sayi = {}; for (const [a, b, kat] of [['kaleciEtkisi', 'kaleciEtkisi', 1], ['kirmiziGolKati', 'kirmiziGolKati', 1], ['kirmiziRakipGolKati', 'kirmiziRakipGolKati', 1], ['golZamanEgimi', 'golZamanEgimi', .36 / .26], ['kartSkor', 'kartSkor', 1], ['kirmiziSkor', 'kirmiziSkor', .8], ['kirmiziDeplasman', 'kirmiziDeplasman', .5], ['kartZamanEgimi', 'kartZamanEgimi', 1],
    /* Kirmizilarin yarisi ikinci saridan (S07 %48,5; G-273 DFB Bundesliga 5 sezon 112/232 = %48,3): kural sayisi ayni kalir, motor-2 paylari kat ile dengeler.
       G-273 (26 Kas): eski katlar .775 / 1,8 (0,08 -> 0,062 · 0,15 -> 0,27) ikinci sari payini 4 tohumda ort %54,7 veriyordu; yeni .88 / 1,6 (0,08 -> 0,0704 · 0,15 -> 0,24). Kirmizi/mac ayni kalir. */
    ['gercekEgilim', 'gercekEgilim', 1], ['egilimGol', 'egilimGol', 1], ['egilimAsist', 'egilimAsist', 1], ['egilimKart', 'egilimKart', 1], ['kafaBoy', 'kafaBoy', 1], ['kartOrani', 'kartOrani', 4.35 / 4.6], ['kirmiziOrani', 'kirmiziOrani', .88], ['ikinciSariOrani', 'ikinciSariOrani', 1.6]]) if (Number.isFinite(Number(s[b]))) sayi[a] = Number(s[b]) * kat;
  /* DENETIM 18: kart mevki agirligi ve uzatma kurali motor-2'ye de ulasir. macDakika 90 disinda desteklenmez (kayda 90 yazilir). */
  if (s.kartMevkiAgirligi && typeof s.kartMevkiAgirligi === 'object') sayi.kartMevki = s.kartMevkiAgirligi;
  if (s.uzatma === false) sayi.uzatma = false;
  if (sakatRisk === null) sayi.sakatTakim = 0;
  Object.assign(sayi, s.m2 || {});   // olcum/ayar: kurallar.simulasyon.m2 ile tek tek sayi degistirilebilir
  /* MAC PLANI: kullanicinin plani takim kaydindan; yapay kulupler yalniz kural acikken (simulasyon.yapayPlan). Kural kapaliysa (macPlani: false) hic gecmez. */
  const insan = t => t.id === 'ben' || t.kullanici === true, fark = (Number(i1.evGucBeklenen) - Number(i1.depGucBeklenen)) * 5 || 0;
  const planOf = (t, f) => (s.macPlani === false ? undefined : insan(t) ? t.macPlani : s.yapayPlan ? yapayPlan([tohum, t.id].join('|'), f) : undefined), plan = { ev: planOf(evTakim, fark), dep: planOf(depTakim, -fark) };
  const emir = [evTakim, depTakim].some(t => Array.isArray(t.canliEmir) && t.canliEmir.length) ? { ev: evTakim.canliEmir, dep: depTakim.canliEmir } : undefined;
  const m = mac2({ plan, emir, stil: st || undefined, etki: emir && degisiklikEtkisi(evTakim, depTakim, kurallar), ev: girdi(evTakim, m1.evOnbir), dep: girdi(depTakim, m1.depOnbir), lamda: { ev: i1.evBeklenen * DONUS, dep: i1.depBeklenen * DONUS }, lamdaGuc: { ev: i1.evGucBeklenen * DONUS, dep: i1.depGucBeklenen * DONUS }, tohum, sayi, risk: sakatRisk || undefined, nuks: nuks || undefined });
  const kr = m.olaylar.some(e => e.tur === 'kirmizi'); const ist = Object.assign({}, i1, { evSut: m.takim.ev.sut, depSut: m.takim.dep.sut, uzatmaDk: m.uzatma[1], macDakika: 90, motor: 2,
    evKorner: m.takim.ev.korner, depKorner: m.takim.dep.korner, evFaul: m.takim.ev.faul, depFaul: m.takim.dep.faul });   /* OLAY-KATALOGU 1.3 (29 Kas): olculdu 160 mac korner 10,22/mac (PL 2026-27 9,58, footystats), faul 21,9/mac */
  const ma = m.oyuncular.find(o => o.id === m.macinAdami); if (ma) ist.macAdami = { oyuncuId: ma.id, ad: ma.ad, takim: ma.takim, puan: ma.puan };   // G-1 tek kapi: odul de bunu okur
  delete ist.kirmiziKat; delete ist.evBeklenenKart; delete ist.depBeklenenKart;
  if (kr) Object.assign(ist, { kirmiziKat: [sayi.kirmiziGolKati, sayi.kirmiziRakipGolKati], evBeklenenKart: Math.round(i1.evBeklenen * m.kartKat.ev * 100) / 100, depBeklenenKart: Math.round(i1.depBeklenen * m.kartKat.dep * 100) / 100 });
  return { evGol: m.evGol, depGol: m.depGol, olaylar: ozetOlaylar(m), evOnbir: m1.evOnbir, depOnbir: m1.depOnbir, istatistik: ist, m2: m,
    sakatlar: m.olaylar.filter(e => e.tur === 'sakatlik').map(e => ({ id: e.id, takim: e.takim, gun: e.gun, dk: Math.min(olayDakikasi(e), 90 + m.uzatma[1]), bolge: e.bolge, cins: e.cins, temas: e.temas || undefined, nuks: e.nuks || undefined, devam: e.devam || undefined })),
    evDakika: Object.fromEntries(m.oyuncular.filter(o => o.takim === m.ev).map(o => [o.id, o.ist.dk])), depDakika: Object.fromEntries(m.oyuncular.filter(o => o.takim === m.dep).map(o => [o.id, o.ist.dk])) };
}
