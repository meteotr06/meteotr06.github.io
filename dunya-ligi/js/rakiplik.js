/* ==========================================================================
   RAKIPLIK — gecmisten DOGAN rekabet

   Kullanici: "rakipler filan da olusur."

   TEMEL KURAL: rakiplik UYDURULMAZ, KAZANILIR. Hicbir takima
   dogustan "ezeli rakip" atanmaz. Butun puan `lig.sonuclar`
   icindeki GERCEKLESMIS maclardan gelir: skor, dakika, kart.
   Oyun yeni kurulduysa rakiplik YOKTUR ve bu dogru cevaptir.

   TOHUM YOK, RASTGELE YOK: ayni gecmis her zaman ayni rakipligi
   verir. Math.random / Date.now kullanilmaz.

   AGIRLIKLAR TASARIM SECIMIDIR (olculmus degil) — hangi macin
   rekabet hissi urettigine dair karar. Her biri yaniyla birlikte
   yazildi ki degistirilebilsin.
   ========================================================================== */
import { VARSAYILAN_KURALLAR } from './kurallar.js?v=1797972897';   /* 22 Ara: kazanmaOlasiligi icin olasilik kati */

export const AGIRLIK = {
  karsilasma: 1.0,   // her karsilasma taban puan — tanisiklik
  tekFark:    2.0,   // 1 gol farki: nefes kesen mac
  beraberlik: 1.5,   // kimse ustunlugu alamadi, hesap kapanmadi
  kirmizi:    3.0,   // kirmizi kart: husumet
  surpriz:    2.5,   // zayif takim kazandi: hesaplasma dogdu
  golSagnagi: 1.5,   // 5+ gol: unutulmaz mac
  sonDakika:  2.0,   // 85+ dakikada gelen GALIBIYET golu
};

/** Derbi esigi: bu puanin ustundeki ciftler "derbi" sayilir. */
export const DERBI_ESIGI = 8;   // DENETIM 12: 12 ile oyuncunun GORDUGU anda (mac oncesi) derbi payi %1-4 idi; 8 + arsiv 0,4 ile maci izleyen sezonlarda %25i asmadan oturuyor

function bos() { return { puan: 0, karsilasma: 0, sebepler: {} }; }
function ekle(k, ad, p) { k.puan += p; k.sebepler[ad] = (k.sebepler[ad] || 0) + 1; }

/** Iki kimlikten SIRADAN BAGIMSIZ anahtar. */
export function ciftAnahtari(a, b) {
  return String(a) < String(b) ? String(a) + '|' + String(b) : String(b) + '|' + String(a);
}

/**
 * Butun ciftler icin rakiplik tablosu.
 * @param {object} lig
 * @returns {object} { 'a|b': {puan, karsilasma, sebepler} }
 */
/** Arsivlenmis sezonun ciftlerinin agirligi: her gecen sezon x0,4 [TASARIM; 0,5 ile 3. sezon derbi payi %31,5 cikti, hedef %10-25]. */
export const ARSIV_AGIRLIGI = 0.4;

/** Biten sezonun cift ozeti (arsiv icin): { 'a|b': [puan, karsilasma, {sebep: n}] }. */
export function ciftOzeti(lig) {
  const t = sezonRakipligi(lig), o = {};
  for (const a in t) o[a] = [t[a].puan, t[a].karsilasma, t[a].sebepler, [0, 0, 0, 0, 0]];
  /* KAYIT TOHUMU (26 Kas 2026, DERINLIK-PLANI): [g, b, m, ilkGol, ikinciGol] anahtarin ILK kimligi gozunden; sonradan uretilemez (sonuclar sezon sonunda silinir). */
  for (const m of (lig && lig.sonuclar) || []) { const a = m && ciftAnahtari(m.ev, m.dep), k = a && o[a] && o[a][3]; if (!k) continue; const x = Number(m.evGol), y = Number(m.depGol); if (!Number.isFinite(x) || !Number.isFinite(y)) continue; const ilkEv = a.split('|')[0] === m.ev, p = ilkEv ? x : y, q = ilkEv ? y : x; k[p > q ? 0 : p === q ? 1 : 2]++; k[3] += p; k[4] += q; }
  return o;
}

/* DUNYA-5 (25 Kas 2026): rakiplik SEZONLAR ARASI yasar. KIRMIZI (olculdu): yalniz lig.sonuclar okunuyordu, yeni sezonda butun rekabet
   sifirlaniyordu (2. sezon 1. haftada derbi 0). Arsivdeki cift ozetleri azalan agirlikla eklenir; sayilar (karsilasma, sebep) gercek adettir.
   Yalniz anlatim: mac sonucuna etkisi yok. */
export function rakiplikleriHesapla(lig) {
  const tablo = sezonRakipligi(lig), arsiv = ((lig && lig.sezonArsivi) || []).filter(s => s && s.ciftler);
  for (const a in tablo) tablo[a].sezon = 1;
  for (let i = arsiv.length - 1, yas = 1; i >= 0; i--, yas++) {
    const w = Math.pow(ARSIV_AGIRLIGI, yas), c = arsiv[i].ciftler;
    for (const a in c) {
      const k = tablo[a] || (tablo[a] = Object.assign(bos(), { sezon: 0 }));
      k.puan += c[a][0] * w; k.karsilasma += c[a][1]; k.sezon++;
      for (const s in c[a][2] || {}) k.sebepler[s] = (k.sebepler[s] || 0) + c[a][2][s];
    }
  }
  for (const a in tablo) tablo[a].puan = Math.round(tablo[a].puan * 100) / 100;
  return tablo;
}

/* 22 Ara: mac onu yuzdesiyle AYNI olasilik (lambda x kurallar.simulasyon.beklentiKati; muze ve gelen kutusu da boyle). Kural yoksa 1. */
function kazanmaOlasiligi(m, id) {
  const kk = (k => Number.isFinite(k) && k > 0 ? k : 1)(Number(((VARSAYILAN_KURALLAR || {}).simulasyon || {}).beklentiKati));
  const i = m.istatistik || {}, a = Number(i.evGucBeklenen) * kk, b = Number(i.depGucBeklenen) * kk; if (!(a > 0) || !(b > 0)) return null;
  const P = l => { const o = [Math.exp(-l)]; for (let k = 1; k < 11; k++) o.push(o[k - 1] * l / k); return o; }, x = P(a), y = P(b); let w = 0, t = 0;
  for (let g = 0; g < 11; g++) for (let h = 0; h < 11; h++) { t += x[g] * y[h]; if (id === m.ev ? g > h : h > g) w += x[g] * y[h]; }
  return w / t;
}

function sezonRakipligi(lig) {
  const tablo = {};
  const sonuclar = (lig && lig.sonuclar) || [];
  const guc = {};
  for (const t of (lig && lig.takimlar) || []) {
    const k = (t.kadro || []).slice(0, 11);
    guc[t.id] = k.length ? k.reduce((s, o) => s + (o.reyting || 0), 0) / k.length : 0;
  }
  for (const m of sonuclar) {
    if (!m || m.ev == null || m.dep == null) continue;
    if (!Number.isFinite(m.evGol) || !Number.isFinite(m.depGol)) continue;
    const a = ciftAnahtari(m.ev, m.dep);
    if (!tablo[a]) tablo[a] = bos();
    const k = tablo[a];
    k.karsilasma++;
    ekle(k, 'Karşılaşma', AGIRLIK.karsilasma);

    const fark = Math.abs(m.evGol - m.depGol);
    const toplam = m.evGol + m.depGol;
    if (fark === 0) ekle(k, 'Beraberlik', AGIRLIK.beraberlik);
    else if (fark === 1) ekle(k, 'Tek gollük maç', AGIRLIK.tekFark);
    if (toplam >= 5) ekle(k, 'Gol sağanağı', AGIRLIK.golSagnagi);

    /* Kirmizi kart ve son dakika golu GERCEK olay kaydindan okunur;
       olay kaydi yoksa bu puanlar HIC verilmez, tahmin edilmez. */
    const olaylar = Array.isArray(m.olaylar) ? m.olaylar : [];
    for (const o of olaylar) {
      if (o && o.tur === 'kirmizi') ekle(k, 'Kırmızı kart', AGIRLIK.kirmizi);
    }
    if (fark >= 1) {
      const kazanan = m.evGol > m.depGol ? m.ev : m.dep;
      const sonGol = olaylar.filter(o => o && o.tur === 'gol' && o.takim === kazanan)
        .map(o => Number(o.dakika) || 0).sort((x, y) => y - x)[0];
      if (sonGol >= 85 && fark === 1) ekle(k, 'Son dakika golü', AGIRLIK.sonDakika);
      /* DENETIM 10 (25 Kas): surpriz BUGUNKU kadro sirasindan hesaplaniyordu (96 surprizin 62sinde kazanan favoriydi). Simdi macin KENDI kaydindan
         (evGucBeklenen / depGucBeklenen); kayitta yoksa puan yok (tahmin edilmez). */
      const pk = kazanmaOlasiligi(m, kazanan);
      if (pk != null && pk < 0.28) ekle(k, 'Sürpriz', AGIRLIK.surpriz);
    }
  }
  for (const a in tablo) tablo[a].puan = Math.round(tablo[a].puan * 100) / 100;
  return tablo;
}

/** Bir takimin rakipleri, puana gore buyukten kucuge. */
export function rakipleri(lig, takimId, tablo) {
  const t = tablo || rakiplikleriHesapla(lig);
  const cikti = [];
  for (const a in t) {
    const [x, y] = a.split('|');
    if (x !== String(takimId) && y !== String(takimId)) continue;
    cikti.push({ rakip: x === String(takimId) ? y : x, ...t[a] });
  }
  return cikti.sort((p, q) => q.puan - p.puan);
}

/** Bu es derbi mi? */
export function derbiMi(lig, aId, bId, tablo) {
  const t = tablo || rakiplikleriHesapla(lig);
  const k = t[ciftAnahtari(aId, bId)];
  return !!(k && k.puan >= DERBI_ESIGI);
}

/** Ekranda gosterilecek kisa aciklama. Sebep YOKSA bos doner. */
export function rakiplikAciklamasi(kayit) {
  if (!kayit || !kayit.sebepler) return '';
  const sira = Object.entries(kayit.sebepler)
    .filter(([ad]) => ad !== 'Karşılaşma')
    .sort((a, b) => b[1] - a[1]);
  const sz = kayit.sezon > 1 ? kayit.sezon + ' sezon, ' : '';
  if (!sira.length) return sz + kayit.karsilasma + ' kez karşılaştılar.';
  const parca = sira.slice(0, 3).map(([ad, n]) => n + ' ' + ad.toLocaleLowerCase('tr'));
  return sz + kayit.karsilasma + ' karşılaşma: ' + parca.join(' · ') + '.';
}

/* ---------------------------------------------------------------- SINAMA */
/* ── DERBI DOSYASI (26 Kas 2026, DERINLIK-PLANI Sira 3; G-263) ──
   Mactan once form kitabi: a nin gozunden b ile kayitli butun maclar. Arsivdeki ciftler[a|b][3] = [g, b, m, ilkGol, ikinciGol]
   ANAHTARIN ILK kimligi gozunden (kayit tohumu); taraf cevirme burada yapilir. Skoru olmayan eski arsiv sezonu varsa
   toplam UYDURULMAZ: yalniz bu sezon soylenir ve eksik oldugu yazilir. */
export function ciftFormu(lig, a, b) {
  const key = ciftAnahtari(a, b), ilk = key.split('|')[0] === String(a), tamS = x => Number.isInteger(x) && x >= 0;
  const o = { sezon: 0, mac: 0, g: 0, b: 0, m: 0, attigi: 0, yedigi: 0, eksik: false, buSezon: { mac: 0, g: 0, b: 0, m: 0, attigi: 0, yedigi: 0 } };
  for (const s of (lig && lig.sezonArsivi) || []) {
    const k = s && s.ciftler && s.ciftler[key]; if (!k) continue;
    const t = k[3];
    if (!Array.isArray(t) || t.length < 5 || !t.slice(0, 5).every(tamS)) { if (Number(k[1]) > 0) o.eksik = true; continue; }
    const n = t[0] + t[1] + t[2]; if (!n) continue;
    o.sezon++; o.mac += n; o.b += t[1];
    if (ilk) { o.g += t[0]; o.m += t[2]; o.attigi += t[3]; o.yedigi += t[4]; } else { o.g += t[2]; o.m += t[0]; o.attigi += t[4]; o.yedigi += t[3]; }
  }
  const bu = o.buSezon;
  for (const m of (lig && lig.sonuclar) || []) {
    if (!m || !((m.ev === a && m.dep === b) || (m.ev === b && m.dep === a)) || !tamS(m.evGol) || !tamS(m.depGol)) continue;
    const p = m.ev === a ? m.evGol : m.depGol, q = m.ev === a ? m.depGol : m.evGol;
    bu.mac++; if (p > q) bu.g++; else if (p === q) bu.b++; else bu.m++; bu.attigi += p; bu.yedigi += q;
  }
  if (bu.mac) { o.sezon++; for (const x of ['mac', 'g', 'b', 'm', 'attigi', 'yedigi']) o[x] += bu[x]; }
  return o;
}
/** Tek satir. Hic mac yoksa bos; eski arsivde skor yoksa yalniz bu sezon. */
export function ciftFormuCumlesi(f) {
  if (!f) return '';
  const t = x => [x.g ? x.g + ' galibiyet' : '', x.b ? x.b + ' beraberlik' : '', x.m ? x.m + ' yenilgi' : ''].filter(Boolean).join(', ') + ' · attığın ' + x.attigi + ', yediğin ' + x.yedigi + '.';   // sifir yazilmaz (oyunda '0 galibiyet, 1 beraberlik, 0 yenilgi' okunmuyordu)
  if (f.eksik) return f.buSezon.mac ? 'Bu sezon ' + f.buSezon.mac + ' maç: ' + t(f.buSezon) + ' Önceki sezonların skorları kayıtta yok.' : '';
  if (!f.mac) return '';
  return (f.sezon === 1 && f.buSezon.mac === f.mac ? 'Bu sezon ' + f.mac + ' maç: ' : f.sezon + ' sezon, ' + f.mac + ' maç: ') + t(f);
}

export function rakiplikSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });

  ok('cift anahtari siradan bagimsiz',
     ciftAnahtari('a', 'b') === ciftAnahtari('b', 'a'));

  const bosLig = { takimlar: [{ id: 'a', kadro: [] }, { id: 'b', kadro: [] }], sonuclar: [] };
  ok('gecmis yoksa rakiplik YOK',
     Object.keys(rakiplikleriHesapla(bosLig)).length === 0);

  const lig = {
    takimlar: [{ id: 'a', kadro: [{ reyting: 80 }] }, { id: 'b', kadro: [{ reyting: 70 }] }],
    sonuclar: [
      { hafta: 1, ev: 'a', dep: 'b', evGol: 1, depGol: 1, olaylar: [] },
      { hafta: 2, ev: 'b', dep: 'a', evGol: 2, depGol: 1, istatistik: { evGucBeklenen: 0.8, depGucBeklenen: 2.1 },
        olaylar: [{ tur: 'gol', takim: 'b', dakika: 90 },
                  { tur: 'kirmizi', takim: 'a', dakika: 70 }] },
    ],
  };
  const t = rakiplikleriHesapla(lig);
  const k = t[ciftAnahtari('a', 'b')];
  ok('iki karsilasma sayildi', k && k.karsilasma === 2, k && k.karsilasma);
  ok('beraberlik puanlandi', k && k.sebepler['Beraberlik'] === 1);
  ok('tek golluk mac puanlandi', k && k.sebepler['Tek gollük maç'] === 1);
  ok('kirmizi kart puanlandi', k && k.sebepler['Kırmızı kart'] === 1);
  ok('son dakika golu puanlandi', k && k.sebepler['Son dakika golü'] === 1);
  ok('surpriz puanlandi (zayif b kazandi)', k && k.sebepler['Sürpriz'] === 1);
  const beklenen = AGIRLIK.karsilasma * 2 + AGIRLIK.beraberlik + AGIRLIK.tekFark
    + AGIRLIK.kirmizi + AGIRLIK.sonDakika + AGIRLIK.surpriz;
  ok('puan toplami elle hesapla tutuyor', k && Math.abs(k.puan - beklenen) < 0.001,
     (k && k.puan) + ' / ' + beklenen);

  ok('ayni gecmis ayni puani verir',
     JSON.stringify(rakiplikleriHesapla(lig)) === JSON.stringify(t));
  ok('aciklama uretiliyor', rakiplikAciklamasi(k).length > 10, rakiplikAciklamasi(k));
  ok('DENETIM 10 kadro dizisi karisinca rakiplik ayni; beklenti kaydi yoksa surpriz yok', (() => { const x = JSON.parse(JSON.stringify(lig)); x.takimlar[0].kadro = [{ reyting: 10 }]; const y = JSON.parse(JSON.stringify(lig)); delete y.sonuclar[1].istatistik; return JSON.stringify(rakiplikleriHesapla(x)) === JSON.stringify(t) && !rakiplikleriHesapla(y)[ciftAnahtari('a', 'b')].sebepler['Sürpriz']; })());
  ok('bilinmeyen cift derbi degil', derbiMi(lig, 'a', 'z') === false);
  const yeni = { takimlar: lig.takimlar, sonuclar: [], sezonArsivi: [{ sezon: '1', ciftler: ciftOzeti(lig) }] }, y = rakiplikleriHesapla(yeni)[ciftAnahtari('a', 'b')];
  ok('DUNYA-5 yeni sezonun basinda rekabet silinmez: puan agirlikli, karsilasma gercek adet', y && Math.abs(y.puan - k.puan * ARSIV_AGIRLIGI) < .011 && y.karsilasma === 2 && y.sezon === 1, y && y.puan + ' / ' + k.puan);
  const iki = { takimlar: lig.takimlar, sonuclar: lig.sonuclar, sezonArsivi: yeni.sezonArsivi }, z = rakiplikleriHesapla(iki)[ciftAnahtari('a', 'b')];
  ok('DUNYA-5 iki sezon: puan bu sezon + agirlikli gecmis, aciklama sezon sayisini soyler', Math.abs(z.puan - k.puan * (1 + ARSIV_AGIRLIGI)) < .011 && /^2 sezon, 4 karşılaşma/.test(rakiplikAciklamasi(z)), rakiplikAciklamasi(z));
  { /* DERBI DOSYASI */
    /* ASIMETRIK veri (mutasyon: esit veride taraf cevirme hatasi gorunmuyordu) + bu sezon bir beraberlik */
    const ar = { sezonArsivi: [{ ciftler: { 'a|b': [5, 2, {}, [2, 0, 0, 5, 1]] } }, { ciftler: { 'a|b': [3, 1, {}, [0, 0, 1, 0, 3]] } }], sonuclar: [{ hafta: 1, ev: 'b', dep: 'a', evGol: 2, depGol: 0 }, { hafta: 2, ev: 'x', dep: 'a', evGol: 1, depGol: 1 }, { hafta: 8, ev: 'a', dep: 'b', evGol: 1, depGol: 1 }] };
    const fa = ciftFormu(ar, 'a', 'b'), fb = ciftFormu(ar, 'b', 'a');
    ok('derbi dosyasi: arsiv (anahtarin ilk kimligi gozunden) + bu sezon; iki yonden ayna (elle: a 2G 1B 2M 6-7, b 2G 1B 2M 7-6)', fa.sezon === 3 && fa.mac === 5 && fa.g === 2 && fa.b === 1 && fa.m === 2 && fa.attigi === 6 && fa.yedigi === 7 && fb.g === 2 && fb.b === 1 && fb.m === 2 && fb.attigi === 7 && fb.yedigi === 6 && fb.mac === 5 && ciftFormu(ar, 'b', 'a').buSezon.g === 1,
      JSON.stringify([fa, fb]));
    ok('derbi dosyasi cumlesi', ciftFormuCumlesi(fa) === '3 sezon, 5 maç: 2 galibiyet, 1 beraberlik, 2 yenilgi · attığın 6, yediğin 7.' && ciftFormuCumlesi(ciftFormu({ sonuclar: ar.sonuclar }, 'a', 'b')) === 'Bu sezon 2 maç: 1 beraberlik, 1 yenilgi · attığın 1, yediğin 3.', ciftFormuCumlesi(fa) + ' | ' + ciftFormuCumlesi(ciftFormu({ sonuclar: ar.sonuclar }, 'a', 'b')));
    const eski = { sezonArsivi: [{ ciftler: { 'a|b': [5, 2, {}] } }], sonuclar: ar.sonuclar };
    ok('skoru olmayan eski arsiv: toplam uydurulmaz, yalniz bu sezon ve eksik notu; hic mac yoksa satir yok', /^Bu sezon 2 maç: .* Önceki sezonların skorları kayıtta yok\.$/.test(ciftFormuCumlesi(ciftFormu(eski, 'a', 'b'))) && ciftFormuCumlesi(ciftFormu({ sezonArsivi: eski.sezonArsivi, sonuclar: [] }, 'a', 'b')) === '' && ciftFormuCumlesi(ciftFormu({}, 'a', 'q')) === '');
    ok('bozuk arsiv skoru ve bozuk mac sayilmaz', ciftFormu({ sezonArsivi: [{ ciftler: { 'a|b': [1, 1, {}, [1, 'x', 0, 1, 0]] } }], sonuclar: [{ ev: 'a', dep: 'b', evGol: '2', depGol: 0 }] }, 'a', 'b').mac === 0); }
  ok('DUNYA-5 ciftleri olmayan eski arsiv zarar vermez', JSON.stringify(rakiplikleriHesapla({ takimlar: lig.takimlar, sonuclar: lig.sonuclar, sezonArsivi: [{ sezon: 'eski' }] })[ciftAnahtari('a', 'b')].puan) === JSON.stringify(k.puan));
  return s;
}
