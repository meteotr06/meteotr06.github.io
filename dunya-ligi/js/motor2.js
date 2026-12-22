/* ══════════════════════════════════════════════════════════════════════════
   MOTOR-2 — OYUNCU OYUNCU MAC (25 Kas 2026)
   Kullanici: "maçın daha derin ayrıntıları çok önemli, bu çok basit olmuş";
   "her oyuncunun hareketleri çalışılmalı, analizler, sakatlıklar, kartlar,
   kazanma zamanları"; "gerçek bir dünya yapıyoruz".

   NASIL CALISIR (iki kural)
   1) SONUC KALIBRESI KORUNUR. Takim beklentisi (lambda) eskisi gibi guclerden
      gelir (simulasyon.js). Her saniye takimin hesabina lambda payi BIRIKIR;
      top o takima gecince bu pay sut olasiligina cevrilir ve hesaptan duser.
      Boylece kac hucum olursa olsun beklenen toplam lambda kalir.
   2) HER SAYI OLAYDAN SAYILIR. Pas, sut, kart, degisiklik, sakatlik hepsi
      adi, dakikasi, yeri belli olaydir; oyuncu ve takim istatistigi olay
      listesinden toplanir (mac2Sinamasi bunu dogrular). Uydurma alan yok.

   SAYILAR: SAYI2 hedefleri ARASTIRMA-SIM-S01..S15 dosyalarindan (kaynakli).
   "kaynak yok" yazan satir olculmus hedef DEGIL, yerlesim varsayimidir.

   Bu modul DOM'a dokunmaz, kayda yazmaz. Ayni tohum ayni maci verir.
   EKRAN METNINDE KESME ISARETI YOK.
   ══════════════════════════════════════════════════════════════════════════ */

import { gecKati, GEC_DK } from './oyun-stili.js?v=1797972897';
import { planTemizle, siradakiKural } from './mac-plani.js?v=1797972897';
import { uretec, tohumla } from './simulasyon.js?v=1797972897';
import { egilimCarpani, kafaCarpani } from './oyuncu-egilim.js?v=1797972897';

export const BOY = 105, EN = 68;

export const SAYI2 = {
  hucumPas: 2.95,          // hucum basina basarili pas (takim basina ~456 pas, %82; S03/S04)
  sutTakim: 13.2,         // takim basina sut (S02: iki takim 24,0-27,6)
  xgOrt: 0.0998,           // sut basina beklenen gol (S02: gol/sut %10,3-11,9)
  golKat: 1.0,            // motor-1 ile esitleme carpani (olculerek)
  kaleciEtkisi: 160,
  penaltiMac: 0.32, penaltiXg: 0.82,           // S11 0,22-0,28; S10 %79-82; G-274/277: 0,305/0,79 penalti golu payini 0,065-0,069 veriyordu (PL 4 sezon 0,081)
  kendiKalesine: 0.028,   // gollerin payi (S02 eski dosya %2-4)
  asistli: 0.74,          // acik oyun gollerinde asist payi (DEV/BOSLUK-ASIST)
  kafaKutu: 0.20,         // ceza sahasi ici sutlarda kafa payi (S02: 4,0 kafa sutu / mac)
  faulTakim: 11.6,        // S11/S04 20,9-27,0 iki takim
  nuksAyni: 0.85,
  sakatRiskKat: 0.9,      // lig riskleri verilince: 0,40 (kural, 90 dk) x 0,9 = 0,36; uzatma suresiyle macta ~0,40
  sakatTakim: 0.36,       // mac ici, takim basina (S08 23,8/1000 sa x 16,5 sa)
  degisim: [65, 77, 85], degisimSs: [7, 7, 5], degisimSayi: 4.26,   // S09
  kartOrani: 4.35, kartZamanEgimi: 1.3, kirmiziOrani: 0.0704, ikinciSariOrani: 0.24,   /* G-273: oyunda bu iki sayi motor2-kopru.js katlarindan gelir (kurallar x .88 / x 1,6); burasi yalniz kopru disi cagri icin, kopruyle AYNI tutulur */
  golZamanEgimi: 0.36, kirmiziGolKati: 0.65, kirmiziRakipGolKati: 1.5,
  gucYayK: 1, gucYayH: 1,            /* G-292: takim gucu farkinin ussu (1 = kapali); motor favori %48,7 kazaniyor, gercek PL ~%58-60 */
  uzatmaTaban1: 0.95, uzatmaTaban2: 1.6,   /* G-300 (28 Kas 2026): 0,2/1,5 -> 0,95/1,6. Hedef 5 lig modern 2023/24-2025/26 (ESPN tahmini, mac agirlikli) IY 3,15 / IkY 6,08 dk.
     Olculdu (Gercekci lig, 2.240 mac, tohum uzC): IY 3,08 / IkY 6,07 / toplam 9,16 (eski 2,41 / 5,95 / 8,36); 90+ gol payi 0,073 (hedef 0,076), 76+ 0,239, ilk yari 0,434.
     G-288: yari tabanlari (eskiden kodun icine gomuluydu). Not: uzat = tam dakika (yuvarlanir, IY 1-12, IkY 2-12). */
  gercekEgilim: 0, kafaBoy: 0,   // kafaBoy: kafa şutunda boy (oyuncu-egilim.js kafaCarpani), 0 = kapalı      /* 22 Ara: gerçek kariyer eğilimi üssü (oyuncu-egilim.js); 0 = KAPALI. Oyunda kurallar.simulasyon.gercekEgilim kopruden gelir */
  tempoK: 0,             // MAC TEMPOSU (G-271): 0 = KAPALI. >0 iken iki takimin gol hizina ortak carpan Gamma(k)/k (ort 1, varyans 1/k); olculerek secilir
  geriKat: 1.00, ondeKat: 0.98,   // skor durumu: geride / onde takimin gol hizi. G-281 (27 Kas): geriKat 1,05 -> 1,00, durumKalite ile cift sayimdi; on kayitli sinamada karne 489 -> 492, onde1/onde2 yukseldi
  planHucumKendi: 1.34, planHucumRakip: 1.40, planSavKendi: 0.68, planSavRakip: 0.745,   // MAC PLANI mentalitesi [KARAR, olculerek 25 Kas]: iki yanli. Ilk deneme 1,12/1,15/0,84/0,88 etkisizdi (+0,012 +- 0,012 puan/mac); bkz SIRA
  durumKalite: 0.06,      // geride olan daha COK ama daha KOTU sut atar: 1 golde sut payi 53,4 / 46,6 (G-025, StatsBomb 2013/14); gol payi degismez
  deplasmanKart: 1.06,    // S07 deplasman sari payi %53
  kartSkor: 0.05, kirmiziSkor: 0.08, kirmiziDeplasman: 0.06,   // G-112: geride kalan ve deplasman takimi daha cok kirmizi gorur; bu motorda fauller zaten egri, klasikteki katsayi x0,8 / x0,5
  /* G dalgasi (25 Kas, KARAR-G): zincirin ilerleyisi (G-5), kaleci dagitimi (G-6), korner (G-3), kenardan orta acan (G-8), dis blok (G-9) */
  ilerleUs: 1.7, hxPas: 3, geriPas: .35, klUzun: .54, klUzunIyi: .32, kornerKisa: .06, kornerDis: .5, bekKenar: 75, sntKenar: .3, disBlok: .375, havaUzun: .06, ortaAc: .22,
  kontraPay: .5, kafaStp: 2.2, sutUs: 3, yaraticiAra: .95, asistSay: .9, asistStp: .35, kontraKat: 1.4, acikKat: .965,   // G-052: kontra sutu duzenli atagin 1,3-1,8 kati gol olur
  top: 1.85, topSs: .75,  // topu tutma suresi (sn; G-011 gamma ort 2,49) + pas ucusu
};

/* Sut yerleri: [ad, pay, xg, x araligi, |y-34| araligi]. Pay toplami 1; agirlikli xg ~0,105. Disaridan pay 0,33 (S02 %31,7). */
const YERLER = [
  ['altiPas', 0.07, 0.337, 99.6, 104.2, 0, 8],
  ['merkez', 0.345, 0.1455, 89, 99.5, 0, 12],
  ['yan', 0.24, 0.069, 88.8, 101, 12.5, 19.5],
  ['yay', 0.205, 0.053, 79, 88.3, 0, 14],
  ['uzak', 0.14, 0.036, 70, 80, 0, 20],
];

/* Mevkiye gore pay: sut, faul, kart, top kapma, cikma (degisiklik), topa girme. Sut paylari yerlesim varsayimi (S02 BULUNAMADI); hucum ozelligiyle carpilir. */
const MEVKI = {
  KL:  { sut: 0,    faul: .05, kart: .2,  kap: 0,    cik: 0,   dok: .55 },
  STP: { sut: .42,  faul: .9,  kart: 1.6, kap: .95,  cik: .35, dok: 2.5 },
  SLB: { sut: .18,  faul: 1.05,  kart: 1.6, kap: 1.5, cik: .7,  dok: 2.5 },
  SGB: { sut: .18,  faul: 1.05,  kart: 1.6, kap: 1.5, cik: .7,  dok: 2.5 },
  DOS: { sut: .75,  faul: 1.35, kart: 1.4, kap: 1.3, cik: 1.0, dok: .95 },
  OS:  { sut: .95,  faul: 1.0, kart: 1.4, kap: 1.0, cik: 1.2, dok: .74 },
  OOS: { sut: .9, faul: .8,  kart: 1.0, kap: .55,   cik: 1.4, dok: .62 },
  SLK: { sut: .92, faul: .85,  kart: 1.0, kap: .6,   cik: 1.5, dok: .62 },
  SGK: { sut: .92, faul: .85,  kart: 1.0, kap: .6,   cik: 1.5, dok: .62 },
  SNT: { sut: 1.16, faul: .45, kart: 1.0, kap: .22,   cik: 1.4, dok: .26 },
};
/* G5-1: son pasi verecek oyuncu (sutten onceki durak) bu agirlikla secilir; siradan paslarda dok kullanilir. */
const YARATICI = { KL: .01, STP: .03, SLB: .75, SGB: .75, DOS: .6, OS: 1, OOS: 2, SLK: 2.4, SGK: 2.4, SNT: 1.6 };
const GRUP = { KL: 'KL', STP: 'DEF', SLB: 'DEF', SGB: 'DEF', DOS: 'OS', OS: 'OS', OOS: 'FOR', SLK: 'FOR', SGK: 'FOR', SNT: 'FOR' };
/* Taninmayan mevki kodu (dis veri) orta saha sayilir: oyunun kendi kurali (veri.js mevkiGrubu). Yoksa macta cokuyordu. */
const KAPANIS = [['kotuPas', 52], ['kesme', 10], ['kapma', 10.4], ['uzaklastirma', 18], ['havaKaybi', 10], ['tacRakip', 10], ['tacBizim', 10],
  ['autVurusu', 3.4], ['faulKazan', 11.6], ['faulYap', 1.2], ['ofsayt', 1.8], ['korner', 3.2], ['kaleciAlir', 6]];
/* G-7 (G-016): tac 15,6-17,9 · korner 33,6-36,9 · aut 28,3-30,3 sn; degisiklik 73,6 (mac basina 5:56); serbest geri kalan paydan (toplam duraklama 42,8-45,6 dk) */
const DUR = { tac: 16.5, korner: 35, serbest: 21, autVurusu: 29, santra: 45, kart: 20, sakatlik: 70, degisiklik: 60, penalti: 75, ofsayt: 20 };

const kis = (x, a, b) => (x < a ? a : x > b ? b : x);
const yuv = (x, n = 0) => { const k = 10 ** n; return Math.round(x * k) / k; };

/** Bos istatistik satiri. Her alan bir olay turunden sayilir. */
export const bosIst = () => ({ dk: 0, gol: 0, asist: 0, sut: 0, isabet: 0, xg: 0, xa: 0, anahtarPas: 0, pas: 0, isabetliPas: 0, ileriPas: 0, uzunPas: 0,
  orta: 0, isabetliOrta: 0, calim: 0, basariliCalim: 0, dokunus: 0, kapma: 0, kesme: 0, uzaklastirma: 0, blok: 0, hava: 0, havaKazan: 0, topKaybi: 0,
  faul: 0, faulUgradi: 0, ofsayt: 0, sari: 0, kirmizi: 0, kurtaris: 0, yenilen: 0, kendiKalesine: 0, penaltiGol: 0, penaltiKacan: 0 });

/**
 * Tek mac.
 * @param {object} g { ev, dep: {id, ad, onbir[], yedek[], yuvalar[]?}, lamda: {ev, dep}, tohum, sayi?, risk? {id: kat}, zorunlu? {goller, kartlar} }
 *   oyuncu: {id, ad, mevki, hucum, orta, defans, kaleci, hiz, reyting, yas, kondisyon?}
 */
/** Gamma(k)/k: ortalama 1, varyans 1/k (Marsaglia-Tsang, k >= 1). Kendi tohumu; mac zarini kullanmaz. */
export function tempoCek(tohum, k) {
  const R = uretec(tohumla(String(tohum))), K = Math.max(1, Number(k) || 1), d = K - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (let i = 0; i < 200; i++) {
    const x = Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185307 * R()), v = Math.pow(1 + c * x, 3);
    if (v <= 0) continue;
    const u = 1 - R(); if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v / K;
  }
  return 1;
}

export function mac2(g) {
  const S = Object.assign({}, SAYI2, g.sayi || {});
  const R = uretec(tohumla(String(g.tohum) + '|m2'));
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185307 * R());
  const sec = (liste, w) => { let t = 0; const a = liste.map(x => { const v = Math.max(0, w(x)); t += v; return v; }); if (!(t > 0)) return liste[0] || null;
    let z = R() * t; for (let i = 0; i < liste.length; i++) { z -= a[i]; if (z <= 0) return liste[i]; } return liste[liste.length - 1]; };
  const olay = [], olaylar = e => { olay.push(e); return e; };

  /* ── takimlar ── */
  const kur = (t, yon) => {
    const yuva = t.yuvalar || varsayilanYuva(t.onbir);
    const oy = (o, y, basladi) => ({ o, id: o.id, ad: o.ad, m: MEVKI[o.mevki] ? o.mevki : 'OS', yon, yuva: y, basladi, girdi: basladi ? 0 : null, cikti: null, sari: false, atildi: false, sakat: null,
      ax: kis((100 - y.y) / 100 * BOY * 0.92 + 5, 5, 92), ay: kis(y.x / 100 * EN, 3, 65), ist: bosIst(), isi: new Array(24).fill(0), tx: 0, ty: 0, tn: 0, puan: 0 });
    const vy = t.yuvalar && t.yuvalar.some(y => !y) ? varsayilanYuva(t.onbir) : null;   // yuvasi olmayan yalniz kendi mevki yerine duser
    const saha = t.onbir.map((o, i) => oy(o, yuva[i] || (vy && vy[i]) || { x: 50, y: 50, ad: o.mevki }, true));
    return { id: t.id, ad: t.ad, yon, saha, hepsi: saha.slice(), yedek: (t.yedek || []).map(o => oy(o, { x: 50, y: 50, ad: o.mevki }, false)), gol: 0, hak: 5, pencere: 3,
      birik: 0, toplamPay: 0, zTop: 0, zKart: 0, sakatBirik: 0, kirmizi: 0, ist: bosIst(), sure: 0, korner: 0, tac: 0, autVurusu: 0, serbest: 0, hucum: 0 };
  };
  const T = [kur(g.ev, 0), kur(g.dep, 1)];
  const lam = [g.lamda && g.lamda.ev, g.lamda && g.lamda.dep].map(x => Math.max(0, Number(x) || 0));   // bozuk beklenti (NaN, eksi) kayda ve egriye sizmaz
  /* G-292: guc farki genisletme (varsayilan 1 = degisiklik yok). Toplam korunur, oran q -> q^k: favori daha guclu, zayif daha zayif. */
  if (Number(S.gucYayK) > 0 && Number(S.gucYayK) !== 1 && lam[0] > 0 && lam[1] > 0) { const top = lam[0] + lam[1], H = Number(S.gucYayH) > 0 ? Number(S.gucYayH) : 1, q = H * Math.pow(lam[0] / lam[1] / H, Number(S.gucYayK));   /* G-293: H = ev carpani, gerilmez */ lam[0] = top * q / (1 + q); lam[1] = top / (1 + q); }
  if (Number(S.tempoK) > 0) { const tau = tempoCek(String(g.tohum) + '|tempo', Number(S.tempoK)); lam[0] *= tau; lam[1] *= tau; }   // G-271: AYRI tohum, mac zari kaymaz; kapaliyken bu satir hicbir sey yapmaz
  const ortG = t => { const l = t.saha.filter(p => p.m !== 'KL'); return l.reduce((s, p) => s + (Number(p.o.orta) || 50), 0) / Math.max(1, l.length); };
  let sonTop = [BOY / 2, EN / 2];
  const mutlak = (yon, x, y) => (yon === 0 ? [yuv(x, 1), yuv(y, 1)] : [yuv(BOY - x, 1), yuv(EN - y, 1)]);

  let yari = 1, saat = 0, kartBirik = 0, son = [0, 0];
  const dkHam = () => (yari - 1) * 45 + saat / 60;
  const dk = () => Math.min(yari * 45, (yari - 1) * 45 + Math.floor(saat / 60) + 1);
  const ek = () => Math.max(0, Math.floor(saat / 60) + 1 - 45);
  const durak = [0, 0, 0];      // yari basina eklenen duraklama (sn)
  const say = { gol: [0, 0, 0], kart: [0, 0, 0], sakat: [0, 0, 0], deg: [0, 0, 0], var: [0, 0, 0] };
  /* sonTop: topun SON yeri her konumlu olaydan (pas, topKaybi, uzaklastirma, kesme, kapma, hava, calim); gecis suresi bundan hesaplanir (top isinlanmaz) */
  const yaz = (tur, p, ek2) => (ek2 && ek2.x != null && tur !== 'pas' && (sonTop = [ek2.x, ek2.y]), olaylar)(Object.assign({ yari, sn: yuv(saat, 1), dk: dk(), ek: ek() || undefined, tur, takim: p ? T[p.yon].id : undefined, id: p ? p.id : undefined, ad: p ? p.ad : undefined }, ek2 || {}));
  /* 15 Ara 2026: korner yalniz sayiliyordu, olay listesinde yoktu; dakika dakika sayi veren ekran kornerlerin %12'sini kaciriyordu. Zar cekmez, skor degismez. */
  const kornerOldu = A => { A.korner++; yaz('korner', null, { takim: A.id }); };
  /* sahadakilerin risk toplami; oyun saatiyle dakikada bir tazelenir (her adimda toplamak maci 2,4 kat yavaslatiyordu) */
  const riskTop = q => { const z = yari * 1e4 + Math.floor(saat / 60); if (q.riskZ !== z) { q.riskZ = z; let s = 0; for (const p of q.saha) s += g.risk[p.id] || 0; q.riskT = s; } return q.riskT; };
  const ilerle = sn => {        // saat akar: iki takimin gol payi ve kart/sakatlik hesabi birikir
    const d = Math.min(90, dkHam() + sn / 120);
    const zk = 1 - S.golZamanEgimi / 2 + S.golZamanEgimi * kis(d - 1, 0, 89) / 89;
    for (let t = 0; t < 2; t++) {
      const net = T[t].kirmizi - T[1 - t].kirmizi;
      const kk = net > 0 ? Math.pow(S.kirmiziGolKati, net) : net < 0 ? Math.pow(S.kirmiziRakipGolKati, -net) : 1;
      const fk = T[t].gol - T[1 - t].gol, sk = fk < 0 ? S.geriKat : fk > 0 ? S.ondeKat : 1; const pp = lam[t] / 5400 * zk * kk * sk * menKat(t) * degKat[t] * (gecK[t] ? gecK[t][d >= GEC_DK ? 1 : 0] : 1) * sn; T[t].birik += pp; T[t].toplamPay += pp; T[t].zTop += zk * sn; T[t].zKart += zk * kk * sn;
      T[t].sakatBirik += (g.risk ? riskTop(T[t]) * S.sakatRiskKat : S.sakatTakim) / 5400 * (0.82 + 0.36 * d / 90) * sn;
    }
    kartBirik += S.kartOrani / 5400 * (1 - S.kartZamanEgimi / 2 + S.kartZamanEgimi * kis(d - 1, 0, 89) / 89) * sn;
    saat += sn;
  };
  let durSn = 0; const dur = sn => { const z = sn * (0.75 + R() * 0.5); durSn += z; ilerle(z); };

  /* ── sahada kim ── */
  const yakin = (t, x, y, haric, w, savun) => {
    const k = savun ? 0.80 : 1, kay = savun ? (x - 40) * 0.30 : (x - 52) * 0.36;
    return sec(T[t].saha.filter(p => p !== haric), p => {
      const px = p.m === 'KL' ? (savun ? 6 : kis(8 + (x - 52) * .15, 5, 22)) : kis(p.ax * k + kay, 3, 103), py = p.ay + (y - 34) * 0.25;
      const d2 = (px - x) ** 2 / 190 + (py - y) ** 2 / 150;
      return Math.exp(-d2 / 2) * (w ? w(p) : 1) + 1e-5;
    });
  };
  const dokun = (p, x, y) => { p.ist.dokunus++; T[p.yon].ist.dokunus++; p.tx += x; p.ty += y; p.tn++; p.isi[kis(Math.floor(x / 105 * 6), 0, 5) * 4 + kis(Math.floor(y / 68 * 4), 0, 3)]++; };
  const art = (p, alan, n = 1) => { p.ist[alan] += n; T[p.yon].ist[alan] += n; };
  const KL = t => T[t].saha.find(p => p.m === 'KL') || sec(T[t].saha, p => Number(p.o.kaleci) || 1);

  /* ── duraklamalar: sakatlik, degisiklik ── */
  const plan = [0, 1].map(() => { const n = kis(Math.round(S.degisimSayi + gauss() * 0.95), 1, 5); const w = [0, 1, 2].map(i => kis(S.degisim[i] + gauss() * S.degisimSs[i], 46, 92)).sort((a, b) => a - b);
    const ad = [0, 0, 0]; for (let i = 0; i < n; i++) ad[i < 3 ? i : Math.floor(R() * 3)]++; return w.map((d, i) => ({ d, n: ad[i], yapildi: false })); });
  const cikar = (t, p, q, neden) => {
    const tk = T[t]; p.cikti = dkHam(); tk.saha = tk.saha.filter(x => x !== p);
    if (q) { q.girdi = dkHam(); q.yuva = p.yuva; q.ax = p.ax; q.ay = p.ay; tk.saha.push(q); tk.hepsi.push(q); tk.yedek = tk.yedek.filter(x => x !== q); tk.hak--; }
    if (g.etki && q && neden !== 'emir') g.etki(t, p.id, q.id, 0);   // etki hesabi sahadaki guncel on biri bilsin; sonuc kullanilmaz
    yaz('degisiklik', q || p, { giren: q ? q.ad : null, girenId: q ? q.id : null, cikan: p.ad, cikanId: p.id, neden, takim: tk.id }); say.deg[yari]++;
  };
  /* ── MAC PLANI (mac-plani.js): zar cekmez; plan yoksa hicbir yol degismez (20 macin ozeti birebir ayni olculdu) ── */
  const mp = [g.plan && g.plan.ev, g.plan && g.plan.dep].map(planTemizle), mpD = mp.map(() => ({ calisti: [], sonDk: -99 })), mental = ['dengeli', 'dengeli'], mpR = [[], []];
  const stl = [g.stil && g.stil[0], g.stil && g.stil[1]], pasK = stl.map(x => (x ? x.pas : 1)), ortaK = stl.map(x => (x ? x.orta : 1)), uzunK = stl.map(x => (x ? x.uzun : 1)), enK = stl.map(x => (x ? x.en : 1)), gecK = stl.map(x => (x && x.gecYed ? gecKati(x.gecYed) : null));   // OYUN STILI: yoksa hepsi 1, zar cekmez
  const menKat = t => (mental[t] === 'hucum' ? S.planHucumKendi : mental[t] === 'savunma' ? S.planSavKendi : 1) * (mental[1 - t] === 'hucum' ? S.planHucumRakip : mental[1 - t] === 'savunma' ? S.planSavRakip : 1);
  const enZayif = l => l.slice().sort((a, b) => (Number(a.o.reyting) || 0) - (Number(b.o.reyting) || 0) || (String(a.id) < String(b.id) ? -1 : 1))[0] || null;
  const planCikan = (t, k) => { const l = T[t].saha.filter(p => p.m !== 'KL' && !p.atildi); if (k.cikanId) return T[t].saha.find(p => p.id === k.cikanId) || null; const gq = k.girenId && T[t].yedek.find(q => q.id === k.girenId), gr = k.cikanGrup || (gq && GRUP[gq.m]); return enZayif((gr ? l.filter(p => GRUP[p.m] === gr) : l).filter(p => p.girdi === 0)); };
  const planGiren = (t, k, p) => { const l = T[t].yedek.filter(q => (q.m === 'KL') === (p.m === 'KL')); if (k.girenId) return l.find(q => q.id === k.girenId) || null; if (k.girenGrup) return l.filter(q => GRUP[q.m] === k.girenGrup).sort((a, b) => (Number(b.o.reyting) || 0) - (Number(a.o.reyting) || 0) || (String(a.id) < String(b.id) ? -1 : 1))[0] || null; return yedekBul(t, p); };
  const planBak = () => {
    for (let t = 0; t < 2; t++) {
      if (!mp[t].length) continue;
      const d = { dk: dkHam(), benGol: T[t].gol, rakipGol: T[1 - t].gol, benKirmizi: T[t].kirmizi, rakipKirmizi: T[1 - t].kirmizi }, i = siradakiKural(mp[t], mpD[t], d); if (i < 0) continue;
      const k = mp[t][i], r = { i, dk: dk(), oldu: true }; mpD[t].calisti[i] = d.dk; mpD[t].sonDk = d.dk;
      if (k.eylem !== 'degisiklik') { if (mental[t] === k.eylem) { r.oldu = false; r.neden = 'zaten böyle oynuyordu'; } mental[t] = k.eylem; yaz('plan', null, { takim: T[t].id, cins: k.eylem, neden: k.kosul, dakika: i, iyi: r.oldu }); }
      else {
        const p = planCikan(t, k), q = p && planGiren(t, k, p); r.neden = T[t].hak <= 0 || T[t].pencere <= 0 ? 'değişiklik hakkı bitti' : !p ? 'çıkacak oyuncu sahada değil' : !q ? 'uygun yedek yok' : undefined;
        yaz('plan', null, { takim: T[t].id, cins: k.eylem, neden: k.kosul, dakika: i, iyi: !r.neden });
        if (r.neden) r.oldu = false; else { T[t].pencere--; cikar(t, p, q, 'plan'); r.cikanId = p.id; r.girenId = q.id; dur(DUR.degisiklik); }
      }
      mpR[t].push(r);
    }
  };
  /* ── CANLI EMIR (15 Ara 2026): kullanici mac SIRASINDA karar verir. g.emir = { ev: [{yari, sn, eylem, cikanId, girenId, ac}], dep }; sirali gelir.
     Zar cekmez: emir yoksa hicbir mac degismez; emir varsa o saniyeye kadarki olaylar birebir ayni kalir (tasarim-7 ayni tohumla yeniden oynatir).
     g.etki(t, cikanId, girenId, dk) -> [kendi gol kati, rakip gol kati]: degisikligin gucu yapan formulden gelir (motor2-kopru). */
  const em = [g.emir && g.emir.ev, g.emir && g.emir.dep].map(l => (Array.isArray(l) ? l.slice() : [])), emR = [[], []], degKat = [1, 1], oto = [true, true], emAn = ['', ''];
  const emirBak = () => {
    for (let t = 0; t < 2; t++) while (em[t].length && (em[t][0].yari < yari || (em[t][0].yari === yari && em[t][0].sn <= saat))) {
      const k = em[t].shift(), r = { no: k.no, dk: dk(), oldu: true };
      if (k.eylem === 'otomatik') oto[t] = k.ac !== false;
      else if (k.eylem === 'hucum' || k.eylem === 'savunma' || k.eylem === 'dengeli') { mental[t] = k.eylem; yaz('plan', null, { takim: T[t].id, cins: k.eylem, neden: 'emir', iyi: true }); }
      else if (k.eylem === 'degisiklik') {
        const an = k.yari + '|' + k.sn, bedava = emAn[t] === an || (k.yari === 2 && k.sn === 0);   // devre arasi ve ayni duraklama pencere harcamaz (IFAB 3)
        const p = T[t].saha.find(x => x.id === k.cikanId && !x.atildi), q = p && T[t].yedek.find(x => x.id === k.girenId && (x.m === 'KL') === (p.m === 'KL'));
        const neden = T[t].hak <= 0 || (T[t].pencere <= 0 && !bedava) ? 'değişiklik hakkı bitti' : !p ? 'çıkacak oyuncu sahada değil' : !q ? 'giren oyuncu uygun değil' : '';
        if (neden) { r.oldu = false; r.neden = neden; } else {
          if (!bedava) T[t].pencere--; emAn[t] = an; if (g.etki) { const e = g.etki(t, p.id, q.id, dkHam() - (p.girdi || 0)); degKat[t] *= e[0]; degKat[1 - t] *= e[1]; r.etki = e; }
          cikar(t, p, q, 'emir'); dur(DUR.degisiklik);
        }
      } else { r.oldu = false; r.neden = 'bilinmeyen emir'; }
      emR[t].push(r);
    }
  };
  const yedekBul = (t, p) => { const l = T[t].yedek.filter(q => (q.m === 'KL') === (p.m === 'KL')); if (!l.length) return null;
    return l.slice().sort((a, b) => skor(b) - skor(a))[0]; function skor(q) { return (Number(q.o.reyting) || 50) + (q.m === p.m ? 14 : GRUP[q.m] === GRUP[p.m] ? 9 : 0); } };
  const degisiklikler = () => {
    for (let t = 0; t < 2; t++) if (oto[t]) for (const w of plan[t]) {
      if (w.yapildi || !w.n || dkHam() < w.d || T[t].pencere <= 0) continue;
      w.yapildi = true; T[t].pencere--;
      let oldu = 0;
      for (let i = 0; i < w.n && T[t].hak > 0; i++) {
        const p = sec(T[t].saha.filter(x => x.girdi === 0 && !x.atildi), x => MEVKI[x.m].cik * (T[t].yedek.some(q => GRUP[q.m] === GRUP[x.m]) ? 1 : .42) * (x.sari ? 1.35 : 1) * (1.6 - kis((Number(x.o.reyting) || 60) / 100, .3, 1)));
        if (!p || !MEVKI[p.m].cik) break; const q = yedekBul(t, p); if (!q) break;
        const fark = T[t].gol - T[1 - t].gol;
        cikar(t, p, q, p.sari && R() < .25 ? 'kartli' : fark < 0 && GRUP[q.m] === 'FOR' ? 'hucum' : fark > 0 && GRUP[q.m] !== 'FOR' ? 'skoru koru' : 'taze guc'); oldu++;
      }
      if (oldu) dur(DUR.degisiklik);
    }
  };
  const sakatlikBak = (t, p, temas) => {
    const sp = T[t].sakatBirik; T[t].sakatBirik = 0; if (R() >= sp) return;
    /* DENETIM 17: lig risk verdiyse (kondisyon.macSakatlikRiskleri) yas ve kondisyon zaten onun icindedir; iki kez sayilmaz. */
    const s = temas && R() < .21 && (!g.risk || g.risk[p.id] > 0) ? p : sec(T[t].saha, x => (g.risk ? (g.risk[x.id] || 0) : (1 + Math.max(0, (Number(x.o.yas) || 26) - 27) * .03) * (2 - kis((Number(x.o.kondisyon) || 85) / 100, .4, 1))) * (x.m === 'KL' ? .35 : 1));
    if (!s || s.sakat) return;
    const temasli = temas && s === p; const z = R();
    const eski = !temasli && g.nuks && g.nuks[s.id], nuks = !!(eski && R() < S.nuksAyni);   // G-053: ayni bolgede tekrar (hamstring nuksu %18)
    const tur = nuks ? eski : temasli ? (z < .25 ? ['ayak bileği', 'bağ'] : z < .62 ? ['diz', 'darbe'] : ['alt bacak', 'darbe'])
      : (z < .26 ? ['uyluk arkası', 'kas'] : z < .35 ? ['uyluk önü', 'kas'] : z < .47 ? ['kasık', 'kas'] : z < .59 ? ['baldır', 'kas'] : z < .66 ? ['diz', 'bağ'] : z < .74 ? ['ayak bileği', 'bağ'] : z < .87 ? ['ayak', 'eklem'] : ['aşil', 'tendon']);
    const y = R(); let gun = y < .15 ? 1 + Math.floor(R() * 3) : y < .37 ? 4 + Math.floor(R() * 4) : y < .81 ? 8 + Math.floor(R() * 21) : 29 + Math.floor(-Math.log(1 - R()) * 34);   // S08 pay: 15/22/43/20
    if (nuks) gun = Math.round(gun * 1.2);   // nuks daha uzun (D06: 24'e karsi 18 gun)
    s.sakat = { bolge: tur[0], tur: tur[1], gun, temas: temasli }; say.sakat[yari]++;
    const cik = gun > 3; yaz('sakatlik', s, { bolge: tur[0], cins: tur[1], gun, temas: temasli, nuks: nuks || undefined, devam: !cik });
    dur(DUR.sakatlik);
    if (cik) { const q = T[t].hak > 0 ? yedekBul(t, s) : null; cikar(t, s, q, 'sakat'); }
  };

  /* ── faul ve kart ── */
  const faul = (yapan, ugrayan, x, y) => {            // x,y: yapan takimin KENDI cercevesi
    art(yapan, 'faul'); art(ugrayan, 'faulUgradi');
    const [mx, my] = mutlak(yapan.yon, x, y);
    yaz('faul', yapan, { digerId: ugrayan.id, diger: ugrayan.ad, x: mx, y: my });
    const gFark = Math.max(-3, Math.min(3, T[yapan.yon].gol - T[1 - yapan.yon].gol)), kHiz = Math.exp(-S.kirmiziSkor * gFark) * (yapan.yon === 1 ? Math.exp(S.kirmiziDeplasman) : 1), pk = kis(kartBirik * (yapan.yon === 1 ? S.deplasmanKart : 2 - S.deplasmanKart) * Math.exp(-S.kartSkor * gFark), 0, .95), kartBirik0 = kartBirik; kartBirik = 0;   // yansiz: birikmis pay ya kart olur ya harcanir
    /* 22 Ara: faulü yapanın gerçek kart eğilimi r = c / ort; sert takım centilmen takımdan çok kart görür. Veri yoksa her şey 1.
       ort = sahadaki İKİ takımın SAHA oyuncularının (kaleci hariç: verisi yok, 1 sayılırdı) faul ağırlığıyla (MEVKI.faul, faulcü seçimiyle aynı)
       ortalaması. pk·r 1'i aşarsa taşan olasılık kaybolmasın diye kartBirik'e geri yazılır (sonraki faulde harcanır).
       Denetim (22 Ara iş akışı, 20.000 eşli maç): eski hali (düz ortalama, kaleci dahil, taşma kayıp) kartı %2,6 azaltıyordu; bu halle üs 1'de -%0,3/-%0,5 (gürültü).
       SINIR (ikinci denetim, 8.000 eşli maç): üs 2'de kart yine -%2,2, kırmızı +%9 — kartlar az oyuncuda toplanır, sarısı olan faulcüye ikinci sarı zarı
       tutmayınca kart yazılmaz (satır aşağıda, temel davranış) ve .95 kesmesi taşanı yeniden siler. Bu yüzden kural tavanı 1 (kurallar.js enCok). */
    const egK = S.egilimKart ?? S.gercekEgilim; let egR = 1;
    if (egK > 0) { let sw = 0, sc = 0; for (const q of T[0].saha.concat(T[1].saha)) { if (q.m === 'KL') continue; const w = MEVKI[q.m].faul || 0; sw += w; sc += w * egilimCarpani(q.o, 'kart', egK); }
      egR = egilimCarpani(yapan.o, 'kart', egK) / (sw > 0 && sc > 0 ? sc / sw : 1); const pe = pk * egR, carp = kartBirik0 > 0 ? pk / kartBirik0 : 0;
      if (pe > 1 && carp > 0) kartBirik += (pe - 1) / carp; }
    if (R() < pk * egR) {
      const ag = p => (S.kartMevki ? Number(S.kartMevki[p.m === 'OOS' ? 'OS' : GRUP[p.m]]) || 0 : MEVKI[p.m].kart) * (p.sari ? .5 : 1);
      const k = R() < .55 ? yapan : sec(T[yapan.yon].saha, p => ag(p) * egilimCarpani(p.o, 'kart', S.egilimKart ?? S.gercekEgilim));
      let kirmizi = R() < S.kirmiziOrani / Math.max(.2, S.kartOrani) * kHiz, iki = false;
      if (k.sari && !kirmizi) { if (R() >= S.ikinciSariOrani * kHiz) return; kirmizi = true; iki = true; }
      if (kirmizi) { k.atildi = true; k.cikti = dkHam(); T[k.yon].saha = T[k.yon].saha.filter(p => p !== k); T[k.yon].kirmizi++; art(k, 'kirmizi'); }
      else { k.sari = true; art(k, 'sari'); }
      say.kart[yari]++; yaz(kirmizi ? 'kirmizi' : 'sari', k, { ikinciSari: iki || undefined }); dur(DUR.kart);
      if (kirmizi && k.m === 'KL' && T[k.yon].hak > 0) { const q = T[k.yon].yedek.find(z => z.m === 'KL'), c = sec(T[k.yon].saha, z => MEVKI[z.m].cik); if (q && c) cikar(k.yon, c, q, 'kaleci atildi'); }
    }
    sakatlikBak(ugrayan.yon, ugrayan, true);
  };

  /* ── pas ── */
  const pasYaz = (p, q, x0, y0, x1, y1, iyi, tur) => {
    const uz = Math.hypot(x1 - x0, y1 - y0), orta = x0 > 80 && Math.abs(y0 - 34) > 19 && x1 > 88 && Math.abs(y1 - 34) < 16;
    art(p, 'pas'); if (iyi) art(p, 'isabetliPas'); if (x1 - x0 > 8) art(p, 'ileriPas'); if (uz > 30) art(p, 'uzunPas'); if (orta) { art(p, 'orta'); if (iyi) art(p, 'isabetliOrta'); }
    if (!iyi) art(p, 'topKaybi');
    const [a, b] = mutlak(p.yon, x0, y0), [c, d] = mutlak(p.yon, x1, y1);
    sonTop = [c, d];
    return yaz('pas', p, { digerId: q ? q.id : null, diger: q ? q.ad : null, x: a, y: b, x2: c, y2: d, iyi: iyi ? 1 : 0, cins: orta ? 'orta' : uz > 30 ? 'uzun' : tur === 'orta' || tur === 'uzun' ? 'kisa' : tur });   // G-2: etiket yalniz geometriden (gunlukten sayan 2,4 kat orta goruyordu)
  };
  const sure = (uz = 0) => kis(S.top + gauss() * S.topSs, .8, 6) + uz / (uz > 30 ? 15 : 11.8);   // tutma + topun yolu (pas hizi 11-12 m/s, G-011)

  /* ── sut ── */
  const sutCek = (t, p, asist, x, y, xg, cins, kafa) => {
    const kl = KL(1 - t); const ozl = Number(p.o.hucum) || 55, kal = Number(kl && kl.o.kaleci) || 40;
    const f = kis(1 + (ozl - kal) / S.kaleciEtkisi, .44, 1.62);
    const px = cins === 'penalti' ? kis(S.penaltiXg + (ozl - kal) / 900, .6, .92) : kis(xg * f * S.golKat, .004, .95);
    const gol = R() < px; let son = 'gol', blokcu = null;
    if (!gol) { const z = R(); if (cins === 'penalti') son = z < .78 ? 'kurtaris' : z < .9 ? 'auta' : 'direk'; else { const bl = x < 88.5 ? S.disBlok : .30; son = z < bl ? 'blok' : z < .74 - (x < 88.5 ? .02 : .025) ? 'auta' : z < .74 ? 'direk' : 'kurtaris'; } }
    art(p, 'sut'); p.ist.xg += px0(); T[t].ist.xg += px0(); function px0() { return cins === 'penalti' ? S.penaltiXg : xg; }
    if (son === 'gol' || son === 'kurtaris') art(p, 'isabet');
    if (asist && cins !== 'penalti') { art(asist, 'anahtarPas'); asist.ist.xa += xg; T[t].ist.xa += xg; }
    const [a, b] = mutlak(t, x, y); let e; sonTop = [a, b];
    const kendi = son === 'gol' && cins !== 'penalti' && R() < S.kendiKalesine;
    if (son === 'blok') { blokcu = yakin(1 - t, BOY - x + 3, EN - y, null, q => MEVKI[q.m].kap + .2, true); art(blokcu, 'blok'); }
    if (son === 'kurtaris' && kl) art(kl, 'kurtaris');
    dokun(p, x, y);
    e = yaz('sut', p, { x: a, y: b, xg: yuv(px0(), 3), sonuc: son, cins, vucut: kafa ? 'kafa' : 'ayak', asistId: asist ? asist.id : null, digerId: son === 'blok' ? blokcu.id : son === 'kurtaris' && kl ? kl.id : null });
    if (son !== 'gol') return son;
    T[t].gol++; say.gol[yari]++; if (kl) art(kl, 'yenilen');
    if (kendi) { const d = yakin(1 - t, 8, EN - y, null, q => (GRUP[q.m] === 'DEF' ? 2 : .3), true); art(d, 'kendiKalesine'); p.ist.isabet--; T[t].ist.isabet--; e.sonuc = 'kendiKalesine'; e.kendiId = d.id;
      yaz('gol', d, { takim: T[t].id, kendiKalesine: true, skor: T[0].gol + '-' + T[1].gol, cins, xg: e.xg }); }
    else { art(p, 'gol'); if (cins === 'penalti') art(p, 'penaltiGol'); let as = null; if (asist && cins !== 'penalti') { as = asist; art(as, 'asist'); }
      yaz('gol', p, { skor: T[0].gol + '-' + T[1].gol, asistId: as ? as.id : null, asist: as ? as.ad : null, cins, vucut: kafa ? 'kafa' : 'ayak', xg: e.xg, x: a, y: b }); }
    return 'gol';
  };

  /* ── bir hucum ── */
  const hucum = (t, bas) => {
    const A = T[t], B = T[1 - t]; A.hucum++;
    let x = kis(bas.x, 1, 104), y = kis(bas.y, 1, 67);
    { const m0 = mutlak(t, x, y), uz = Math.hypot(m0[0] - sonTop[0], m0[1] - sonTop[1]); if (bas.tur === 'kazanma' || bas.tur === 'kaleci') { ilerle(uz / 15 + .25); if (bitti()) return null; } sonTop = m0; }
    let p = bas.kisi && A.saha.includes(bas.kisi) ? bas.kisi : bas.tur === 'autVurusu' || bas.tur === 'kaleci' ? KL(t) : bas.tur === 'korner' || bas.tur === 'serbest' ? sec(A.saha.filter(q => q.m !== 'KL'), q => Math.pow(Number(q.o.orta) || 40, 3)) : yakin(t, x, y, null, q => MEVKI[q.m].dok);
    if (!p) return { t: 1 - t, tur: 'kazanma', x: BOY - x, y: EN - y };
    dokun(p, x, y);
    const w = bas.tur === 'korner' ? 4.2 : bas.tur === 'serbest' ? (x > 72 ? 2.2 : .9) : bas.tur === 'tac' ? (x > 80 ? 1.3 : .8) : x > 70 ? 1.9 : x > 45 ? 1.15 : .8;
    const fd = A.gol - B.gol, xgk = Math.pow(lam[t] / 1.35, .25) * (1 + S.durumKalite * kis(fd, -1.5, 1.5));
    /* YANSIZ HARCAMA: bu hucum birikmis payin w kadarini harcar (en cok 1,9 kati; eksi pay sonraki hucumlarda dusulur).
       Beklenen gol = harcanan pay; sut cikmasa da harcanmis sayilir, boylece toplam lambda korunur. */
    const pay = Math.max(0, A.birik) * w; A.birik -= pay;
    const penPay = S.penaltiMac / 2 * S.penaltiXg / 1.35;
    const sans = kis(pay * (1 - penPay) / (S.xgOrt * xgk), 0, .9);
    const penP = kis(pay * penPay / S.penaltiXg * (x > 30 ? 1.25 : 0), 0, .3);
    if (x > 30 && R() < penP) {
      const x2 = 94, y2 = kis(34 + gauss() * 8, 15, 53); ilerle(6 + R() * 8);
      const q = yakin(t, x2, y2, null, z => MEVKI[z.m].sut + .1), d = yakin(1 - t, BOY - x2, EN - y2, null, z => MEVKI[z.m].faul, true);
      if (q !== p) pasYaz(p, q, x, y, x2, y2, true, 'ara'); dokun(q, x2, y2); faul(d, q, BOY - x2, EN - y2); yaz('penalti', q, { digerId: d.id }); dur(DUR.penalti);
      const at = sec(A.saha.filter(z => z.m !== 'KL'), z => Math.pow(Number(z.o.hucum) || 30, 6)); if (!at) return { t: 1 - t, tur: 'kazanma', x: 20, y: 34 };
      const s = sutCek(t, at, null, 94, 34, S.penaltiXg, 'penalti', false); if (s !== 'gol') at.ist.penaltiKacan++, A.ist.penaltiKacan++;
      if (s === 'gol') { dur(DUR.santra); return { t: 1 - t, tur: 'santra', x: 52.5, y: 34 }; }
      return s === 'kurtaris' ? (R() < .4 ? (kornerOldu(A), { t, tur: 'korner', x: 104, y: R() < .5 ? 1 : 67 }) : { t: 1 - t, tur: 'kaleci', x: 8, y: 34 }) : { t: 1 - t, tur: 'autVurusu', x: 6, y: 34 };
    }
    const sutVar = R() < sans;
    /* G-6 KALECI DAGITIMI: kaleciden baslayan atakta ilk pas uzun ya da kisa cekilir; uzun pasin cogu hava ikilisine gider. */
    if (p.m === 'KL' && (bas.tur === 'autVurusu' || bas.tur === 'kaleci') && A.saha.length > 1) {
      const uzunMu = R() < S.klUzun * uzunK[t], kx = uzunMu ? kis(52 + gauss() * 9, 38, 80) : kis(14 + R() * 16, 8, 32), ky = uzunMu ? kis(34 + gauss() * 15, 4, 64) : kis(34 + (R() < .5 ? -1 : 1) * (8 + R() * 20), 4, 64);
      const iyi = sutVar || !uzunMu || R() < S.klUzunIyi, q = yakin(t, kx, ky, p, z => MEVKI[z.m].dok * (uzunMu && z.m === 'SNT' ? 3 : 1));
      ilerle(sure(Math.hypot(kx - x, ky - y))); if (bitti()) return null;
      if (!iyi) {
        pasYaz(p, null, x, y, kx, ky, false, 'uzun'); const d0 = yakin(1 - t, BOY - kx, EN - ky, null, z => MEVKI[z.m].kap + .15, true); const mm = mutlak(t, kx, ky);
        if (R() < .55) { art(d0, 'hava'); art(d0, 'havaKazan'); if (q) art(q, 'hava'); yaz('hava', d0, { digerId: q && q.id, x: mm[0], y: mm[1] }); dokun(d0, BOY - kx, EN - ky); return { t: 1 - t, tur: 'kazanma', x: BOY - kx, y: EN - ky, kisi: d0 }; }
        art(d0, 'kesme'); yaz('kesme', d0, { x: mm[0], y: mm[1] }); dokun(d0, BOY - kx, EN - ky); return { t: 1 - t, tur: 'kazanma', x: BOY - kx, y: EN - ky, kisi: d0 };
      }
      if (q) { pasYaz(p, q, x, y, kx, ky, true, 'kisa'); dokun(q, kx, ky);
        if (uzunMu && R() < .45) { const rk = yakin(1 - t, BOY - kx, EN - ky, null, z => (GRUP[z.m] === 'DEF' ? 2 : .6), true); art(q, 'hava'); art(q, 'havaKazan'); art(rk, 'hava'); const mm = mutlak(t, kx, ky); yaz('hava', q, { digerId: rk.id, x: mm[0], y: mm[1] }); }
        p = q; x = kx; y = ky; }
    }
    const oran = kis(Math.pow(ortG(A) / Math.max(20, ortG(B)), 1.1), .55, 1.8);
    let n = Math.floor(-Math.log(1 - R()) * (S.hucumPas * oran * pasK[t] + .18)); if (bas.tur === 'korner') n = Math.min(n, 1); n = Math.min(n, 18);
    let hx, hy, yer = null, kafa = false, atan = null, kapan = null;
    if (sutVar) {
      yer = sec(YERLER, z => z[1] * (bas.tur === 'korner' && z[3] < 88 ? S.kornerDis : 1)); hx = yer[3] + R() * (yer[4] - yer[3]); const s2 = R() < .5 ? -1 : 1; hy = 34 + s2 * (yer[5] + R() * (yer[6] - yer[5]));
      kafa = hx > 92 && R() < S.kafaKutu * (bas.tur === 'korner' ? 3 : bas.tur === 'serbest' ? 2 : 1);
      n = Math.max(n, bas.tur === 'kazanma' && x > 60 ? 0 : 1);
      atan = sec(A.saha.filter(q => q.m !== 'KL'), q => egilimCarpani(q.o, 'gol', S.egilimGol ?? S.gercekEgilim) * (kafa ? kafaCarpani(q.o, S.kafaBoy) : 1) * MEVKI[q.m].sut * (kafa && q.m === 'STP' ? S.kafaStp : 1) * Math.pow(Math.max(1, Number(q.o.hucum) || 1) / 60, S.sutUs) * (yer[0] === 'uzak' && GRUP[q.m] === 'OS' ? 1.8 : 1));
      /* G5-1: stoper ya da kaleci topu kazanip DOGRUDAN son pasi vermesin (asistlerin %28i stoperdendi): araya yaratici oyuncu girer */
      if (n === 1 && (p.m === 'STP' || p.m === 'KL') && bas.tur !== 'korner' && bas.tur !== 'serbest' && R() < S.yaraticiAra) n = 2;
      if (!atan) return { t: 1 - t, tur: 'kazanma', x: 30, y: 34 };
    } else {
      kapan = sec(KAPANIS, z => z[1] * (bas.tur === 'korner' ? ({ uzaklastirma: 5, havaKaybi: 2, kaleciAlir: 3, kotuPas: .3, tacBizim: .5, faulKazan: .08, faulYap: 4, ofsayt: .3 }[z[0]] || 1) : 1) * (z[0] === 'korner' || z[0] === 'ofsayt' || z[0] === 'kaleciAlir' ? (x > 35 ? 1.4 : .7) : 1))[0];
      const ileri = kapan === 'korner' || kapan === 'kaleciAlir' ? 92 + gauss() * 6 : kapan === 'ofsayt' ? 80 + gauss() * 9 : kapan === 'autVurusu' ? 100 : x + (12 + n * S.hxPas) + gauss() * 16;
      hx = kis(ileri, 4, 103); hy = kapan === 'tacRakip' || kapan === 'tacBizim' ? (y < 34 ? .6 : 67.4) : kis(y + gauss() * 15 + (34 - y) * .25, 2, 66);
      /* G-3: korner ceza sahasina ortalanir; ~%15 kisa kullanilir (kisa korner sonrasi normal zincir) */
      if (bas.tur === 'korner' && kapan !== 'tacRakip' && kapan !== 'tacBizim') { n = 0; hx = kis(98 + gauss() * 3, 89.5, 103); hy = kis(34 + (y < 34 ? -3 : 3) + gauss() * 7, 15, 53); }
    }
    if (bas.tur === 'korner' && R() < S.kornerKisa) {
      const kx = kis(97 + gauss() * 3, 90, 102), ky = y < 34 ? 5 + R() * 7 : 63 - R() * 7, q = yakin(t, kx, ky, p, z => MEVKI[z.m].dok);
      if (q) { ilerle(sure(Math.hypot(kx - x, ky - y))); if (bitti()) return null; pasYaz(p, q, x, y, kx, ky, true, 'kisa'); dokun(q, kx, ky); p = q; x = kx; y = ky; }
    }
    const x0 = x, y0 = y;
    /* zincir: baslangictan hedefe, her duragin sahibi yere gore secilir */
    let onceki = null;
    for (let i = 1; i <= n; i++) {
      const k = i / (n + (sutVar ? 0 : 1)), sonPas = sutVar && i === n;
      /* G-5: ilerleyis cizelgesi (arka bolgede dolasim, sonda hizlanir); uzun zincirde geri pas */
      const geri = !sonPas && n >= 3 && i < n && k < .75 && R() < S.geriPas ? 6 + R() * 16 : 0;
      const ac = !sonPas && x > 80 && Math.abs(y - 34) > 19 && R() < S.ortaAc * ortaK[t];   // kenardan orta acilir
      const nx = sonPas ? hx : ac ? kis(95 + gauss() * 3, 88.6, 103) : kis(x0 + (hx - x0) * Math.pow(k, S.ilerleUs) - geri + gauss() * 6, 2, 103), ny = sonPas ? hy : ac ? kis(34 + gauss() * 6, 19, 49) : kis(y0 + (hy - y0) * k + gauss() * 11 * enK[t], 2, 66);
      const kenar = nx > 74 && Math.abs(ny - 34) > 17;   // G-8: son ucte bir kenarinda bek ve kanat
      const q = sonPas ? atan : yakin(t, nx, ny, p, z => (sutVar && i === n - 1 && z !== atan ? YARATICI[z.m] * Math.pow((Number(z.o.orta) || 50) / 60, 2) * egilimCarpani(z.o, 'asist', S.egilimAsist ?? S.gercekEgilim) : MEVKI[z.m].dok) * (.4 + (Number(z.o.orta) || 50) / 90) * (kenar ? (z.m === 'SLB' || z.m === 'SGB' ? S.bekKenar : z.m === 'SNT' ? S.sntKenar : 1) : 1));
      ilerle(q && q !== p ? sure(Math.hypot(nx - x, ny - y)) : Math.max(sure(4), Math.hypot(nx - x, ny - y) / 6.5)); if (bitti()) return null;   // ayni oyuncu topu surer (6,5 m/sn)
      if (q === p || !q) { x = nx; y = ny; continue; }
      const ortaMi = x > 80 && Math.abs(y - 34) > 19 && nx > 88 && Math.abs(ny - 34) < 16;
      if (ortaMi && !sutVar && R() > .10) {            // orta savunmada kaldi
        const df = yakin(1 - t, BOY - nx, EN - ny, null, z => MEVKI[z.m].kap + .15, true); pasYaz(p, null, x, y, nx, ny, false, 'orta');
        if (R() < .05) { kornerOldu(A); dur(DUR.korner); return { t, tur: 'korner', x: 104, y: ny < 34 ? 1 : 67 }; }
        art(df, 'uzaklastirma'); const mm = mutlak(t, nx, ny); yaz('uzaklastirma', df, { x: mm[0], y: mm[1] }); return R() < .4 ? { t, tur: 'kazanma', x: kis(nx - 20 - R() * 14, 20, 85), y: kis(ny + gauss() * 14, 3, 65) } : { t: 1 - t, tur: 'kazanma', x: BOY - kis(nx - 16, 8, 90), y: EN - ny };
      }
      pasYaz(p, q, x, y, nx, ny, true, 'kisa'); dokun(q, nx, ny);
      if (Math.hypot(nx - x, ny - y) > 28 && R() < S.havaUzun) { const rk = yakin(1 - t, BOY - nx, EN - ny, null, z => (GRUP[z.m] === 'DEF' ? 2 : .6), true); art(q, 'hava'); art(q, 'havaKazan'); art(rk, 'hava'); const mm = mutlak(t, nx, ny); yaz('hava', q, { digerId: rk.id, x: mm[0], y: mm[1] }); }
      onceki = p; p = q; x = nx; y = ny;
      if (!sutVar && !sonPas && R() < .046) { const d = yakin(1 - t, BOY - x, EN - y, null, z => MEVKI[z.m].kap + .05, true), iyi = R() < kis(.555 + (Number(p.o.hucum) || 50) / 500 - (Number(d.o.defans) || 50) / 420, .25, .8);
        art(p, 'calim'); const [a, b] = mutlak(t, x, y); yaz('calim', p, { digerId: d.id, x: a, y: b, iyi: iyi ? 1 : 0 });
        if (iyi) { art(p, 'basariliCalim'); x = kis(x + 4 + R() * 6, 2, 103); ilerle(1.4); dokun(p, x, y); } else { ilerle(1); art(p, 'topKaybi'); art(d, 'kapma'); yaz('kapma', d, { digerId: p.id, x: mutlak(t, x, y)[0], y: mutlak(t, x, y)[1] }); if (sutVar) A.birik += S.xgOrt * xgk; return { t: 1 - t, tur: 'kazanma', x: BOY - x, y: EN - y, kisi: d }; } }
    }
    ilerle(sutVar ? Math.max(sure(0) * .8, Math.hypot(hx - x, hy - y) / 6.5) : sure(Math.min(26, Math.hypot(hx - x, hy - y))) * .8); if (bitti()) return null;
    if (sutVar) {
      if (p !== atan) { if (n === 0) { p = atan; } }
      const duranTop = bas.tur === 'korner' || (bas.tur === 'serbest' && n <= 2);
      const cins = bas.tur === 'korner' ? 'korner' : duranTop ? 'serbest' : bas.tur === 'kazanma' && n <= 2 && bas.x < 40 && hx - bas.x > 53 && R() < S.kontraPay ? 'kontra' : 'acik';
      const asist = onceki && onceki !== atan && R() < (onceki.m === 'STP' || onceki.m === 'KL' ? S.asistStp : S.asistSay) ? onceki : null;   // stoper son pasinin cogu top surmeyle bitirilir
      const s = sutCek(t, atan, asist, hx, hy, kis(yerXg(yer) * (cins === 'kontra' ? S.kontraKat : cins === 'acik' ? S.acikKat : 1) * xgk * Math.exp(gauss() * .45 - .10125), .006, .8), cins, kafa);
      if (s === 'gol') { dur(DUR.santra); return { t: 1 - t, tur: 'santra', x: 52.5, y: 34 }; }
      ilerle(2 + R() * 3);
      if (s === 'blok') { const z = R(); if (z < .28) { kornerOldu(A); dur(DUR.korner); return { t, tur: 'korner', x: 104, y: hy < 34 ? 1 : 67 }; } return z < .5 ? { t, tur: 'kazanma', x: kis(hx - 8 - R() * 10, 60, 98), y: kis(hy + gauss() * 10, 3, 65) } : { t: 1 - t, tur: 'kazanma', x: 14 + R() * 12, y: EN - hy }; }
      if (s === 'kurtaris') { if (R() < .3) { kornerOldu(A); dur(DUR.korner); return { t, tur: 'korner', x: 104, y: hy < 34 ? 1 : 67 }; } return { t: 1 - t, tur: 'kaleci', x: 8, y: 34 }; }
      B.autVurusu++; dur(DUR.autVurusu); return { t: 1 - t, tur: 'autVurusu', x: 6, y: 34 };
    }
    /* sutsuz bitis */
    { const uz = Math.hypot(hx - x, hy - y); if (uz > 46) { hx = x + (hx - x) * 46 / uz; hy = y + (hy - y) * 46 / uz; } }
    const d = () => yakin(1 - t, BOY - hx, EN - hy, null, z => MEVKI[z.m].kap + .15, true);
    const donus = (tur, kisi, ox = hx, oy = hy) => ({ t: 1 - t, tur, x: BOY - ox, y: EN - oy, kisi });
    const kotu = cins => pasYaz(p, null, x, y, hx, hy, false, cins);
    const yer2 = () => { const m = mutlak(t, hx, hy); return { x: m[0], y: m[1] }; };
    switch (kapan) {
      case 'kesme': { kotu('kisa'); const q = d(); art(q, 'kesme'); dokun(q, BOY - hx, EN - hy); yaz('kesme', q, yer2()); return donus('kazanma', q); }
      case 'kapma': { const q = d(); art(p, 'topKaybi'); art(q, 'kapma'); yaz('kapma', q, Object.assign({ digerId: p.id }, yer2())); sakatlikBak(t, p, true); return donus('kazanma', q); }
      case 'uzaklastirma': { if (bas.tur === 'korner' || R() < .55) kotu('orta'); else { art(p, 'topKaybi'); yaz('topKaybi', p, yer2()); } const q = d(); art(q, 'uzaklastirma'); yaz('uzaklastirma', q, yer2()); return R() < .38 ? { t, tur: 'kazanma', x: kis(hx - 22 - R() * 15, 20, 85), y: kis(hy + gauss() * 14, 3, 65) } : donus('kazanma', null, kis(hx - 18, 8, 90)); }
      case 'havaKaybi': { kotu('uzun'); const q = d(), r = yakin(t, hx, hy, p, z => (z.m === 'SNT' ? 2.5 : 1)); art(q, 'hava'); art(q, 'havaKazan'); if (r) art(r, 'hava'); yaz('hava', q, Object.assign({ digerId: r && r.id }, yer2())); return donus('kazanma', q); }
      case 'tacRakip': kotu('kisa'); B.tac++; dur(DUR.tac); return donus('tac');
      case 'tacBizim': A.tac++; art(p, 'topKaybi', 0); dur(DUR.tac); return { t, tur: 'tac', x: hx, y: hy };
      case 'autVurusu': kotu('uzun'); B.autVurusu++; dur(DUR.autVurusu); return { t: 1 - t, tur: 'autVurusu', x: 6, y: 34 };
      case 'faulKazan': { const q = yakin(1 - t, BOY - x, EN - y, null, z => MEVKI[z.m].faul, true); faul(q, p, BOY - x, EN - y); if (bitti()) return null; A.serbest++; dur(DUR.serbest); return { t, tur: 'serbest', x, y }; }
      case 'faulYap': { const q = yakin(1 - t, BOY - x, EN - y, null, null, true); faul(p, q, x, y); B.serbest++; dur(DUR.serbest); return donus('serbest', null, x, y); }
      case 'ofsayt': { const q = yakin(t, hx, hy, p, z => MEVKI[z.m].sut + .05) || p; pasYaz(p, q, x, y, hx, hy, false, 'ara'); art(q, 'ofsayt'); yaz('ofsayt', q, yer2()); dur(DUR.ofsayt); return donus('serbest'); }
      case 'korner': { kotu('orta'); kornerOldu(A); dur(DUR.korner); return { t, tur: 'korner', x: 104, y: hy < 34 ? 1 : 67 }; }
      case 'kaleciAlir': kotu('orta'); return { t: 1 - t, tur: 'kaleci', x: 8, y: 34 };
      default: { if (R() < .68) kotu('kisa'); else { art(p, 'topKaybi'); yaz('topKaybi', p, yer2()); } const q = d(); if (q) dokun(q, BOY - hx, EN - hy); return donus('kazanma', q); }
    }
  };
  const yerXg = z => z[2];
  let uzat = [0, 0, 0];
  const bitti = () => saat >= 45 * 60 + uzat[yari] * 60 && yarimHazir();
  const yarimHazir = () => { if (saat < 45 * 60) return false; if (!uzatildi[yari]) uzatmaYaz(); return saat >= 45 * 60 + uzat[yari] * 60; };
  const uzatildi = [false, false, false];
  const uzatmaYaz = () => { uzatildi[yari] = true; const h = yari; if (S.uzatma === false) { uzat[h] = 0; return; } uzat[h] = kis(Math.round((h === 1 ? S.uzatmaTaban1 : S.uzatmaTaban2) + say.gol[h] * .6 + say.kart[h] * .3 + say.sakat[h] * 1.1 + say.deg[h] * .22 + R() * 1.4), h === 1 ? 1 : 2, 12); yaz('uzatma', null, { dakika: uzat[h] }); };

  for (yari = 1; yari <= 2; yari++) {
    saat = 0; let bas = { t: yari - 1, tur: 'santra', x: 52.5, y: 34 }; yaz(yari === 1 ? 'basla' : 'ikinciYari', null);
    emirBak();
    if (yari === 2) { for (let t = 0; t < 2; t++) if (oto[t] && R() < .22 && T[t].hak > 0) { const p = sec(T[t].saha, x => MEVKI[x.m].cik); const q = p && yedekBul(t, p); if (q) cikar(t, p, q, 'devre arasi'); } }
    let g2 = 0;
    while (g2++ < 2000) {
      if (saat >= 45 * 60 && !uzatildi[yari]) uzatmaYaz();
      if (saat >= 45 * 60 + uzat[yari] * 60) break;
      if (mp[0].length || mp[1].length) planBak();
      if (em[0].length || em[1].length) emirBak();
      if (yari === 2) degisiklikler();
      const s0 = saat, t = bas.t; const s = hucum(t, bas); T[t].sure += Math.max(0, Math.min(saat, s0 + 60) - s0);
      if (!s) break; bas = s;
    }
    yaz(yari === 1 ? 'devre' : 'bitis', null, { skor: T[0].gol + '-' + T[1].gol });
  }

  /* ── toplam ── */
  const bitDk = 90 + uzat[2]; const sonDk = p => (p.cikti == null ? 90 : Math.min(90, p.cikti));
  const oyuncular = [];
  for (const t of T) for (const p of t.hepsi) {
    p.ist.dk = Math.max(1, Math.round(sonDk(p) - Math.min(90, p.girdi || 0)));   // sahaya cikan en az 1 dakika oynamistir (DENETIM 20)
    p.ist.xg = yuv(p.ist.xg, 2); p.ist.xa = yuv(p.ist.xa, 2);
    oyuncular.push({ id: p.id, ad: p.ad, mevki: p.m, yuva: p.yuva.ad, capa: [yuv(p.ax, 1), yuv(p.ay, 1)], takim: t.id, basladi: p.basladi, girdi: p.girdi == null ? null : yuv(p.girdi), cikti: p.cikti == null ? null : yuv(p.cikti), atildi: p.atildi || undefined,
      sakat: p.sakat || undefined, ist: p.ist, isi: p.isi, konum: p.tn ? mutlak(p.yon, p.tx / p.tn, p.ty / p.tn) : null, puan: 0 });
  }
  const [a, b] = T; const topSure = a.sure + b.sure || 1;
  const xgTop = t => yuv(olay.reduce((x, e) => x + (e.tur === 'sut' && e.takim === t.id ? e.xg : 0), 0), 2);   // takim xG = sut satirlarinin toplami (tek kaynak)
  const tk = t => Object.assign({}, t.ist, { xg: xgTop(t), xa: yuv(t.ist.xa, 2), topla: yuv(t.sure / topSure * 100), korner: t.korner, tac: t.tac, autVurusu: t.autVurusu, serbest: t.serbest, hucum: t.hucum, degisiklik: 5 - t.hak });
  const mac = { surum: 2, ev: a.id, dep: b.id, evGol: a.gol, depGol: b.gol, uzatma: [uzat[1], uzat[2]], toplamDk: bitDk, oyuncular, takim: { ev: tk(a), dep: tk(b) }, olaylar: olay, oyundaDk: yuv((90 * 60 + (uzat[1] + uzat[2]) * 60 - durSn) / 60, 1), lamda: lam.slice(), lamdaGuc: g.lamdaGuc ? [g.lamdaGuc.ev, g.lamdaGuc.dep].map(x => Math.max(0, Number(x) || 0)) : undefined, pay: { ev: yuv(a.toplamPay, 3), dep: yuv(b.toplamPay, 3) }, kartKat: { ev: yuv(a.zKart / (a.zTop || 1), 4), dep: yuv(b.zKart / (b.zTop || 1), 4) } };
  if (mp[0].length || mp[1].length) mac.plan = { ev: { kurallar: mp[0], rapor: mpR[0] }, dep: { kurallar: mp[1], rapor: mpR[1] } };
  if (g.emir) mac.emir = { ev: { rapor: emR[0], hak: T[0].hak, pencere: T[0].pencere }, dep: { rapor: emR[1], hak: T[1].hak, pencere: T[1].pencere } };
  puanlar(mac); mac.baski = baskiEgrisi(mac); mac.kazanma = kazanmaEgrisi(mac, S);
  return mac;
}

function varsayilanYuva(onbir) {
  const X = { KL: [50, 92], STP: [50, 77], SLB: [15, 73], SGB: [85, 73], DOS: [50, 60], OS: [50, 52], OOS: [50, 38], SLK: [15, 30], SGK: [85, 30], SNT: [50, 20] };
  const n = {}; onbir.forEach(o => { n[o.mevki] = (n[o.mevki] || 0) + 1; }); const s = {};
  return onbir.map(o => { const b = X[o.mevki] || [50, 50], k = n[o.mevki], i = (s[o.mevki] = (s[o.mevki] || 0) + 1) - 1; return { ad: o.mevki, x: k > 1 ? b[0] + (i - (k - 1) / 2) * (k > 3 ? 18 : 24) : b[0], y: b[1] }; });
}

/* ── OYUNCU PUANI (0-10, seffaf): 6,0 + olay agirliklari. Agirliklar S12 notlarina gore; dagilim mac2Olc ile olculur. ── */
export const PUAN = { gol: .9, asist: .55, sut: .03, isabet: .12, anahtarPas: .12, isabetliPas: .006, topKaybi: -.018, basariliCalim: .08, kapma: .09, kesme: .1, uzaklastirma: .04, blok: .09, havaKazan: .05, faul: -.05, faulUgradi: .03,
  sari: -.3, kirmizi: -1.4, kurtaris: .22, yenilen: -.28, kendiKalesine: -.9, penaltiKacan: -.7, ofsayt: -.04 };
export function puanAyrinti(o, takimGol, rakipGol) {
  const i = o.ist, par = []; let s = 6.3; for (const k in PUAN) { const v = (i[k] || 0) * PUAN[k]; if (v) par.push([k, yuv(v, 2)]); s += v; }
  const pay = Math.min(1, i.dk / 90); const temiz = rakipGol === 0 && i.dk >= 60 && GRUP[o.mevki] !== 'FOR' ? (GRUP[o.mevki] === 'OS' ? .2 : .5) : 0; if (temiz) { par.push(['kaleyiKapatti', temiz]); s += temiz; }
  if (GRUP[o.mevki] === 'DEF' && rakipGol) { const c = -.12 * rakipGol * pay; par.push(['yenilenGolPayi', yuv(c, 2)]); s += c; }
  const sonuc = takimGol > rakipGol ? .2 * pay : takimGol < rakipGol ? -.15 * pay : 0; if (sonuc) { par.push(['sonuc', yuv(sonuc, 2)]); s += sonuc; }
  return { puan: yuv(kis(s, 3, 10), 1), par };
}
function puanlar(m) { for (const o of m.oyuncular) { const ev = o.takim === m.ev; o.puan = o.ist.dk >= 10 ? puanAyrinti(o, ev ? m.evGol : m.depGol, ev ? m.depGol : m.evGol).puan : null; }
  const l = m.oyuncular.filter(o => o.puan != null).sort((x, y) => y.puan - x.puan || y.ist.gol - x.ist.gol); m.macinAdami = l.length ? l[0].id : null; }

/* ── BASKI EGRISI: dakika basina tehdit farki (-100..100, + ev). Tehdit = sut xg + rakip ceza sahasina pas + korner; ustel yumusatma. ── */
export function baskiEgrisi(m) {
  const n = 90 + m.uzatma[1] + 1, h = new Array(n + 1).fill(0);
  const ev = e => e.takim === m.ev ? 1 : -1, dkOf = e => (e.yari === 1 ? Math.min(45, e.sn / 60) : 45 + e.sn / 60);
  for (const e of m.olaylar) { const i = kis(Math.floor(dkOf(e)) + (e.yari === 2 && Math.floor(dkOf(e)) === 45 ? 1 : 0), 0, n), bol = e.yari === 1 && i === 45 ? 1 + m.uzatma[0] : 1; if (e.tur === 'sut') h[i] += ev(e) * (.15 + e.xg * 2.2) / bol; else if (e.tur === 'pas' && e.iyi) { const ix = e.takim === m.ev ? e.x2 : BOY - e.x2; if (ix > 80) h[i] += ev(e) * .05 / bol; } }
  const o = []; let s = 0; for (let i = 0; i <= n; i++) { s = s * .72 + h[i]; o.push(yuv(kis(s * 62, -100, 100))); } return o;
}

/* ── KAZANMA OLASILIGI: kalan lambda ile bagimsiz Poisson (zar cekilmez). Dakika dakika [ev, berabere, dep] yuzde. ── */
export function kazanmaEgrisi(m, S = SAYI2) {
  const out = []; const gol = m.olaylar.filter(e => e.tur === 'gol').map(e => ({ d: e.yari === 1 ? Math.min(45, e.sn / 60) : 45 + e.sn / 60, t: e.takim === m.ev ? 0 : 1 })), kr = m.olaylar.filter(e => e.tur === 'kirmizi').map(e => ({ d: e.yari === 1 ? Math.min(45, e.sn / 60) : 45 + e.sn / 60, t: e.takim === m.ev ? 0 : 1 }));
  for (const x of gol) x.d = Math.min(x.d, 90 + m.uzatma[1]); for (const x of kr) x.d = Math.min(x.d, 90 + m.uzatma[1]);   // uzatma bitiminden sonra kullanilan penalti (DENETIM 13/22)
  const poi = (l, k) => { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; }; const son = 90 + m.uzatma[1];
  for (let d = 0; d <= son; d++) {
    const s = [0, 1].map(t => gol.filter(x => x.t === t && x.d <= d).length), k = [0, 1].map(t => kr.filter(x => x.t === t && x.d <= d).length), kalan = Math.max(0, (son - d) / 90);
    const c = t => { const net = k[t] - k[1 - t]; return net > 0 ? Math.pow(S.kirmiziGolKati, net) : net < 0 ? Math.pow(S.kirmiziRakipGolKati, -net) : 1; };
    const LM = m.lamdaGuc || m.lamda, L = [0, 1].map(t => LM[t] * kalan * (1 + .18 * (d / 90)) * c(t)); let w = 0, b = 0, y = 0;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const p = poi(L[0], i) * poi(L[1], j), f = s[0] + i - s[1] - j; if (f > 0) w += p; else if (f < 0) y += p; else b += p; }
    const t = w + b + y, W = yuv(w / t * 100), Y = yuv(y / t * 100); out.push([W, 100 - W - Y, Y]);   // toplam hep 100
  } return out;
}

/** Pas agi: {ev:[[idA,idB,n]], dep:[...]} — yalniz isabetli paslar, ilk n kisi. */
export function pasAgi(m) { const o = { ev: {}, dep: {} }; for (const e of m.olaylar) if (e.tur === 'pas' && e.iyi && e.digerId) { const k = e.takim === m.ev ? 'ev' : 'dep', a = e.id + '>' + e.digerId; o[k][a] = (o[k][a] || 0) + 1; }
  const l = k => Object.entries(o[k]).map(([a, n]) => a.split('>').concat(n)).sort((x, y) => y[2] - x[2]); return { ev: l('ev'), dep: l('dep') }; }

/** Olaydan yeniden sayim: oyuncu ve takim istatistigi olay listesiyle ayni mi? Fark listesi doner (bos = tutuyor). */
export function mac2Denetle(m) {
  const k = [], say = {}; const al = id => (say[id] = say[id] || { pas: 0, isabetliPas: 0, sut: 0, gol: 0, asist: 0, sari: 0, kirmizi: 0, faul: 0, ofsayt: 0, kurtaris: 0, kesme: 0, uzaklastirma: 0, calim: 0, orta: 0, isabetliOrta: 0 });
  const uzn = {};
  const cik = {}; let skor = [0, 0], on = -1;
  for (const e of m.olaylar) {
    const z = e.yari * 1e5 + e.sn; if (z < on - 1e-6) k.push('zaman geri gitti: ' + e.tur + ' ' + z); on = Math.max(on, z);
    for (const a of ['x', 'x2']) if (e[a] != null && (e[a] < 0 || e[a] > BOY)) k.push('saha disi ' + a); for (const a of ['y', 'y2']) if (e[a] != null && (e[a] < 0 || e[a] > EN)) k.push('saha disi ' + a);
    if (e.id && cik[e.id] != null && cik[e.id] < z - 1e-6 && !['kirmizi', 'sari', 'degisiklik', 'sakatlik'].includes(e.tur)) k.push('cikan oyuncuya olay: ' + e.ad + ' ' + e.tur);
    if (e.tur === 'degisiklik') cik[e.cikanId] = z; if (e.tur === 'kirmizi') cik[e.id] = z;
    if (!e.id) continue; const s = al(e.id);
    if (e.tur === 'pas') { s.pas++; if (e.iyi) s.isabetliPas++; if (e.cins === 'orta') { s.orta++; if (e.iyi) s.isabetliOrta++; } if (e.cins === 'uzun') uzn[e.id] = (uzn[e.id] || 0) + 1; } else if (e.tur === 'sut') { s.sut++; if (e.sonuc === 'kurtaris' && e.digerId) al(e.digerId).kurtaris++; } else if (e.tur === 'gol') { if (e.takim === m.ev) skor[0]++; else skor[1]++; if (!e.kendiKalesine) { s.gol++; if (e.asistId) al(e.asistId).asist++; } }
    else if (['sari', 'kirmizi', 'faul', 'ofsayt', 'kesme', 'uzaklastirma', 'calim'].includes(e.tur)) s[e.tur]++;
  }
  if (skor[0] !== m.evGol || skor[1] !== m.depGol) k.push('skor olaylarla tutmuyor ' + skor + ' / ' + m.evGol + '-' + m.depGol);
  for (const o of m.oyuncular) { const s = say[o.id] || al(o.id); for (const a in s) if (s[a] !== o.ist[a]) k.push(o.ad + ' ' + a + ': olay ' + s[a] + ' ist ' + o.ist[a]); if (o.ist.isabetliPas > o.ist.pas || o.ist.isabet > o.ist.sut || o.ist.dk > 90 || o.ist.dk < 0) k.push(o.ad + ' imkansiz sayi'); if ((uzn[o.id] || 0) > o.ist.uzunPas || (uzn[o.id] || 0) + o.ist.orta < o.ist.uzunPas) k.push(o.ad + ' uzun pas etiketi tutmuyor'); }
  for (const t of ['ev', 'dep']) for (const a of ['pas', 'sut', 'gol', 'faul', 'kapma', 'kurtaris', 'dokunus']) { const n = m.oyuncular.filter(o => o.takim === m[t]).reduce((x, o) => x + o.ist[a], 0); if (n !== m.takim[t][a]) k.push(t + ' ' + a + ': oyuncu ' + n + ' takim ' + m.takim[t][a]); }
  return k;
}

/** Olcum: n macin ortalamalari (takim basina ya da mac basina). */
export function mac2Olc(uretGirdi, n, sayi) {
  const t = {}, ek = (a, v) => { t[a] = (t[a] || 0) + v; }; let hata = 0, ornek = null; const mev = {}; const dil = new Array(6).fill(0); let gol90 = 0, gols = 0, pu = [], s0 = typeof performance !== 'undefined' ? performance.now() : 0;
  for (let i = 0; i < n; i++) { const g = uretGirdi(i); if (sayi) g.sayi = sayi; const m = mac2(g); const d = mac2Denetle(m); if (d.length) { hata++; ornek = ornek || d.slice(0, 3); }
    for (const k of ['ev', 'dep']) for (const a in m.takim[k]) ek(a, m.takim[k][a]); ek('golMac', m.evGol + m.depGol); ek('lamMac', m.lamda[0] + m.lamda[1]); ek('evK', m.evGol > m.depGol); ek('ber', m.evGol === m.depGol); ek('golsuz', m.evGol + m.depGol === 0); ek('olay', m.olaylar.length); ek('uz1', m.uzatma[0]); ek('uz2', m.uzatma[1]); ek('sakat', m.olaylar.filter(e => e.tur === 'sakatlik').length);
    for (const e of m.olaylar) { if (e.tur === 'gol') { gols++; dil[Math.min(5, Math.floor((e.dk - 1) / 15))]++; if (e.yari === 2 && e.ek) gol90++; ek('golCins_' + (e.kendiKalesine ? 'kendi' : e.cins), 1); if (e.vucut === 'kafa') ek('kafaGol', 1); if (e.asistId) ek('asistliGol', 1); } if (e.tur === 'penalti') ek('penalti', 1); if (e.tur === 'sut') { ek('sut_' + e.sonuc, 1); if (e.x != null) { const ix = e.takim === m.ev ? e.x : BOY - e.x; if (ix < 88.5) ek('disaridan', 1); } } }
    for (const o of m.oyuncular) { if (o.puan != null) pu.push(o.puan); const q = mev[o.mevki] = mev[o.mevki] || { dk: 0, pas: 0, sut: 0, kapma: 0, faul: 0, gol: 0, kesme: 0, uzaklastirma: 0, dokunus: 0, calim: 0 }; for (const a in q) q[a] += o.ist[a]; } }
  const o = {}; for (const a in t) o[a] = yuv(t[a] / n, 3); o.hataliMac = hata; o.hataOrnek = ornek; o.dilim = dil.map(x => yuv(x / Math.max(1, gols) * 100, 1)); o.gol90pay = yuv(gol90 / Math.max(1, gols) * 100, 1); o.ms = yuv(((typeof performance !== 'undefined' ? performance.now() : 0) - s0) / n, 2);
  const po = pu.reduce((x, y) => x + y, 0) / Math.max(1, pu.length); o.mevki90 = {}; for (const a in mev) { o.mevki90[a] = {}; for (const b in mev[a]) if (b !== 'dk') o.mevki90[a][b] = yuv(mev[a][b] / mev[a].dk * 90, 2); } o.puanOrt = yuv(po, 2); o.puanSs = yuv(Math.sqrt(pu.reduce((x, y) => x + (y - po) ** 2, 0) / Math.max(1, pu.length)), 2); return o;
}
