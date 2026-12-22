// DIZILIS ve ILK 11
// Saha koordinatlari: x 0-100 (sol-sag), y 0-100 (kendi kalen 100, rakip kale 0).
// Her yuva (slot) hangi mevkileri tercih ettigini soyler; otomatik doldurma
// buna gore en iyi oyuncuyu yerlestirir.

export const DIZILISLER = [
  {
    kod: '442', ad: '4-4-2',
    yuvalar: [
      { ad: 'KL',  x: 50, y: 92, ister: ['KL'] },
      { ad: 'SLB', x: 15, y: 73, ister: ['SLB', 'STP'] },
      { ad: 'STP', x: 38, y: 77, ister: ['STP'] },
      { ad: 'STP', x: 62, y: 77, ister: ['STP'] },
      { ad: 'SGB', x: 85, y: 73, ister: ['SGB', 'STP'] },
      { ad: 'SLK', x: 15, y: 50, ister: ['SLK', 'OS'] },
      { ad: 'OS',  x: 38, y: 53, ister: ['OS', 'DOS'] },
      { ad: 'OS',  x: 62, y: 53, ister: ['OS', 'DOS'] },
      { ad: 'SGK', x: 85, y: 50, ister: ['SGK', 'OS'] },
      { ad: 'SNT', x: 38, y: 24, ister: ['SNT', 'OOS'] },
      { ad: 'SNT', x: 62, y: 24, ister: ['SNT', 'OOS'] },
    ],
  },
  {
    kod: '433', ad: '4-3-3',
    yuvalar: [
      { ad: 'KL',  x: 50, y: 92, ister: ['KL'] },
      { ad: 'SLB', x: 15, y: 73, ister: ['SLB', 'STP'] },
      { ad: 'STP', x: 38, y: 77, ister: ['STP'] },
      { ad: 'STP', x: 62, y: 77, ister: ['STP'] },
      { ad: 'SGB', x: 85, y: 73, ister: ['SGB', 'STP'] },
      { ad: 'OS',  x: 28, y: 53, ister: ['OS', 'DOS'] },
      { ad: 'DOS', x: 50, y: 58, ister: ['DOS', 'OS'] },
      { ad: 'OS',  x: 72, y: 53, ister: ['OS', 'OOS'] },
      { ad: 'SLK', x: 17, y: 26, ister: ['SLK', 'OOS'] },
      { ad: 'SNT', x: 50, y: 19, ister: ['SNT'] },
      { ad: 'SGK', x: 83, y: 26, ister: ['SGK', 'OOS'] },
    ],
  },
  {
    kod: '4231', ad: '4-2-3-1',
    yuvalar: [
      { ad: 'KL',  x: 50, y: 92, ister: ['KL'] },
      { ad: 'SLB', x: 15, y: 73, ister: ['SLB', 'STP'] },
      { ad: 'STP', x: 38, y: 77, ister: ['STP'] },
      { ad: 'STP', x: 62, y: 77, ister: ['STP'] },
      { ad: 'SGB', x: 85, y: 73, ister: ['SGB', 'STP'] },
      { ad: 'DOS', x: 37, y: 61, ister: ['DOS', 'OS'] },
      { ad: 'DOS', x: 63, y: 61, ister: ['DOS', 'OS'] },
      { ad: 'SLK', x: 18, y: 39, ister: ['SLK', 'OOS'] },
      { ad: 'OOS', x: 50, y: 37, ister: ['OOS', 'OS'] },
      { ad: 'SGK', x: 82, y: 39, ister: ['SGK', 'OOS'] },
      { ad: 'SNT', x: 50, y: 18, ister: ['SNT'] },
    ],
  },
  {
    kod: '352', ad: '3-5-2',
    yuvalar: [
      { ad: 'KL',  x: 50, y: 92, ister: ['KL'] },
      { ad: 'STP', x: 30, y: 77, ister: ['STP', 'SLB'] },
      { ad: 'STP', x: 50, y: 79, ister: ['STP'] },
      { ad: 'STP', x: 70, y: 77, ister: ['STP', 'SGB'] },
      { ad: 'SLB', x: 11, y: 55, ister: ['SLB', 'SLK'] },
      { ad: 'OS',  x: 33, y: 54, ister: ['OS', 'DOS'] },
      { ad: 'DOS', x: 50, y: 59, ister: ['DOS', 'OS'] },
      { ad: 'OOS', x: 67, y: 54, ister: ['OOS', 'OS'] },
      { ad: 'SGB', x: 89, y: 55, ister: ['SGB', 'SGK'] },
      { ad: 'SNT', x: 38, y: 24, ister: ['SNT', 'OOS'] },
      { ad: 'SNT', x: 62, y: 24, ister: ['SNT', 'OOS'] },
    ],
  },
  {
    kod: '532', ad: '5-3-2',
    yuvalar: [
      { ad: 'KL',  x: 50, y: 92, ister: ['KL'] },
      { ad: 'SLB', x: 10, y: 69, ister: ['SLB'] },
      { ad: 'STP', x: 30, y: 78, ister: ['STP'] },
      { ad: 'STP', x: 50, y: 80, ister: ['STP'] },
      { ad: 'STP', x: 70, y: 78, ister: ['STP'] },
      { ad: 'SGB', x: 90, y: 69, ister: ['SGB'] },
      { ad: 'OS',  x: 30, y: 54, ister: ['OS', 'DOS'] },
      { ad: 'DOS', x: 50, y: 57, ister: ['DOS', 'OS'] },
      { ad: 'OOS', x: 70, y: 54, ister: ['OOS', 'OS'] },
      { ad: 'SNT', x: 38, y: 25, ister: ['SNT'] },
      { ad: 'SNT', x: 62, y: 25, ister: ['SNT', 'OOS'] },
    ],
  },
  {
    kod: '343', ad: '3-4-3',
    yuvalar: [
      { ad: 'KL',  x: 50, y: 92, ister: ['KL'] },
      { ad: 'STP', x: 30, y: 77, ister: ['STP', 'SLB'] },
      { ad: 'STP', x: 50, y: 79, ister: ['STP'] },
      { ad: 'STP', x: 70, y: 77, ister: ['STP', 'SGB'] },
      { ad: 'SLB', x: 13, y: 54, ister: ['SLB', 'SLK'] },
      { ad: 'OS',  x: 38, y: 56, ister: ['OS', 'DOS'] },
      { ad: 'OS',  x: 62, y: 56, ister: ['OS', 'OOS'] },
      { ad: 'SGB', x: 87, y: 54, ister: ['SGB', 'SGK'] },
      { ad: 'SLK', x: 20, y: 26, ister: ['SLK', 'OOS'] },
      { ad: 'SNT', x: 50, y: 19, ister: ['SNT'] },
      { ad: 'SGK', x: 80, y: 26, ister: ['SGK', 'OOS'] },
    ],
  },
];

export function dizilisBul(kod) {
  return DIZILISLER.find(d => d.kod === kod) || DIZILISLER[0];
}

/** YUVA DAMGALI ON BIR — TEK KAPI (24 Kas aksam): Devam (uygulama.js benimOnbirim), Dizilis onizlemesi (otoHesapla) ve
 *  cevrimici mac gunu (mac-gunu.js) AYNI islevi kullanir. yerlesim: yuva sirasinda oyuncu kimlikleri (bos yer null).
 *  Damga yuvayi ve dizilis kodunu tasir (uyum.js sahayaDiz kodu kullanir, tahmin etmez). Kadroda olmayan kimlik atlanir. */
export function damgaliOnbir(kadro, kod, yerlesim) {
  const d = dizilisBul(kod);
  const out = [];
  (yerlesim || []).forEach((id, i) => {
    if (!id || !d.yuvalar[i]) return;
    const o = (kadro || []).find(x => x && x.id === id);
    if (o) out.push(Object.assign({}, o, { _yuva: d.yuvalar[i], _dizilisKod: d.kod }));
  });
  return out;
}

/**
 * Bir oyuncunun bir yuvaya ne kadar uydugu. Kendi mevkisi ise tam puan,
 * yuvanin kabul ettigi ikinci mevki ise az kayip, hic alakasizsa buyuk kayip.
 */
export function uyumPuani(oyuncu, yuva) {
  if (!oyuncu) return -1;
  const i = yuva.ister.indexOf(oyuncu.mevki);
  let ceza = 0;
  if (i === 0) ceza = 0;
  else if (i > 0) ceza = 4;
  else ceza = yabanciMevkiCezasi(oyuncu.mevki, yuva.ister[0]);
  return oyuncu.reyting - ceza;
}

const GRUP = { KL: 0, STP: 1, SLB: 1, SGB: 1, DOS: 2, OS: 2, OOS: 2, SLK: 3, SGK: 3, SNT: 3 };

function yabanciMevkiCezasi(oyuncuMevki, yuvaMevki) {
  const a = GRUP[oyuncuMevki], b = GRUP[yuvaMevki];
  if (a === undefined || b === undefined) return 20;
  if (a === 0 || b === 0) return 35;          // kaleci yer degistiremez
  return 6 + Math.abs(a - b) * 7;             // komsu bolge 13, uzak bolge 20
}

/**
 * Kadrodan dizilise gore en iyi ilk 11'i kurar.
 * Once en "zor" yuvalari (az aday olan) doldurur ki kaleci acikta kalmasin.
 * @returns {Array<{yuva, oyuncu}>}
 */
export function otomatikOnbir(kadro, dizilis) {
  const kalan = kadro.slice();
  const sonuc = dizilis.yuvalar.map(y => ({ yuva: y, oyuncu: null }));

  const sira = sonuc
    .map((s, i) => ({ i, adayAdedi: kalan.filter(o => s.yuva.ister.includes(o.mevki)).length }))
    .sort((a, b) => a.adayAdedi - b.adayAdedi)
    .map(x => x.i);

  for (const i of sira) {
    const y = sonuc[i].yuva;
    let eniyi = null, enPuan = -Infinity;
    for (const o of kalan) {
      const p = uyumPuani(o, y);
      if (p > enPuan) { enPuan = p; eniyi = o; }
    }
    if (eniyi) {
      sonuc[i].oyuncu = eniyi;
      kalan.splice(kalan.indexOf(eniyi), 1);
    }
  }
  return sonuc;
}

/**
 * DIZILIS DEGISINCE ILK 11 TASINIR (24 Kas 2026). Eskiden yerlesim SIFIRLANIYORDU: 11 siliniyor, saha bosaliyor ve bos sahada
 * motor secilen dizilisi HIC okumadigi icin (uyum.js damga yoksa kendi dizilisini secer) secim bosa gidiyordu.
 * En az toplam ceza (Macar yontemi, n <= m); esitlikte oyuncu sahadaki ESKI yerine en yakin yuvaya gider (sol bek solda kalir).
 * Kaleci olmayan kimse kaleye, kaleci disariya ancak baska care yoksa konur; n < m iken kale bos birakilir.
 * @returns {Array<string|null>} yeni dizilisin yuva sirasinda oyuncu kimlikleri
 */
export function dizilisiTasi(kadro, yerlesim, eskiKod, yeniKod) {
  const eski = dizilisBul(eskiKod), yeni = dizilisBul(yeniKod);
  const kisi = [];
  (yerlesim || []).forEach((id, i) => {
    const o = id ? (kadro || []).find(x => x && x.id === id) : null;
    if (o && !kisi.some(k => k.o.id === o.id) && kisi.length < yeni.yuvalar.length) kisi.push({ o, y: eski.yuvalar[i] || null });
  });
  const n = kisi.length, m = yeni.yuvalar.length, sonuc = yeni.yuvalar.map(() => null);
  if (!n) return sonuc;
  const maliyet = (k, yv) => {
    const ceza = k.o.reyting - uyumPuani(k.o, yv), uz = k.y ? Math.hypot(k.y.x - yv.x, k.y.y - yv.y) : 0;
    const kale = (k.o.mevki === 'KL') !== (yv.ister[0] === 'KL') ? 1000 : 0;
    return ceza + kale + uz / 1000;
  };
  // Macar (potansiyelli, 1 tabanli): u/v potansiyel, p[j] = j yuvasindaki kisi
  const u = new Array(n + 1).fill(0), v = new Array(m + 1).fill(0), p = new Array(m + 1).fill(0), yol = new Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const enAz = new Array(m + 1).fill(Infinity), dolu = new Array(m + 1).fill(false);
    do {
      dolu[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0;
      for (let j = 1; j <= m; j++) if (!dolu[j]) {
        const c = maliyet(kisi[i0 - 1], yeni.yuvalar[j - 1]) - u[i0] - v[j];
        if (c < enAz[j]) { enAz[j] = c; yol[j] = j0; }
        if (enAz[j] < delta) { delta = enAz[j]; j1 = j; }
      }
      for (let j = 0; j <= m; j++) if (dolu[j]) { u[p[j]] += delta; v[j] -= delta; } else enAz[j] -= delta;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = yol[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  for (let j = 1; j <= m; j++) if (p[j]) sonuc[j - 1] = kisi[p[j] - 1].o.id;
  return sonuc;
}

/** Secilen onbirin kurala uyup uymadigi. */
export function onbiriDenetle(yerlesim) {
  const hatalar = [];
  const dolu = yerlesim.filter(y => y.oyuncu);
  if (dolu.length < yerlesim.length) {
    hatalar.push(`${yerlesim.length - dolu.length} yuva boş.`);
  }
  const kaleci = dolu.filter(y => y.oyuncu.mevki === 'KL').length;
  if (kaleci === 0) hatalar.push('Kalede kimse yok.');
  if (kaleci > 1) hatalar.push('Sahada birden çok kaleci var.');
  const kimlik = dolu.map(y => y.oyuncu.id);
  if (new Set(kimlik).size !== kimlik.length) {
    hatalar.push('Aynı oyuncu iki yerde.');
  }
  const yanlisYer = dolu.filter(y => !y.yuva.ister.includes(y.oyuncu.mevki));
  if (yanlisYer.length) {
    hatalar.push(`${yanlisYer.length} oyuncu kendi mevkisinde değil `
      + `(${yanlisYer.map(y => y.oyuncu.ad.split(' ').pop()).join(', ')}) — `
      + 'performansları düşer.');
  }
  return hatalar;
}
