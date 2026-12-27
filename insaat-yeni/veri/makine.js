export const MAKINE = {
  ad: '210',
  kutle: 21800,
  ayak: [0.05, 1.85],
  bom: 5.7, kol: 2.9,
  kova: 1.5,
  kovaEn: 1.2,
  kovaHacim: 1.19,
  bomAci: [-47, 60],
  kolAci: [38, 155],
  kovaAci: [-145, 30],
  sure: { bomKalk: 3.1, bomIn: 2.5, kolIc: 3.9, kolDis: 2.6, kovaKivir: 4.1, kovaBosalt: 2.5 },
  donus: 11.3,
  ivmeSure: { kol: 0.4, donus: 1.2 },
  strokKayip: 0.80,
  valf: { kol: 0.14, donus: 0.30, yuru: 0.22 },
  kuvvet: { kova: 150e3, kol: 106e3 },
  palet: { boy: 4.46, iz: 2.38, pabuc: 0.6, yukseklik: 0.92 },
  govde: { kuyruk: 2.83, en: 2.8, kabinUst: 2.98 },
};
export const AGIRLIK = {
  tork: 82e3,
  bom: 1710, kol: 990, kova: 960,
  karsi: 4200,
  ust: { kutle: 14800 - 4200 - 4390, boy: 4, kayik: .6, karsiR: 2.45 },
  guc: 128e3,
  cer: 205e3,
  dayanak: 1.83,
  burun: { azami: 5, hiz: .11, r2: 4.6 },
  tutunma: { kuru: .9, islak: .7 },
};
export const HIDROLIK = {
  pompa: 214.5,
  basinc: { ekipman: 35, donus: 27.5, yuru: 34.3 },
  silindir: { t1: [2, .120, .085, 1.260], ic: [1, .140, .095, 1.504], d: [1, .120, .080, 1.104] },
  guc: [[3.9, 194], [13.9, 192], [16.7, 163], [20.5, 123], [26.9, 99], [34.3, 72]],
  yuruBosta: 6, seyir: .3,
};
export const TOPRAK = {
  yogunluk: 1.8,
  kabarma: 1.25,
  yigilma: 36,
  katman: [ { ust: 0, k: 110e3, ad: 'dolgu' }, { ust: -0.42, k: 165e3, ad: 'kil' }, { ust: -0.88, k: 235e3, ad: 'taşlı kil' } ],
};
export const KAMYON = {
  yuk: 10,
  kasa: { boy: 4.2, en: 2.3, yan: 0.85, taban: 1.32 },
  toplamBoy: 6.9, en: 2.5, kabinUst: 2.95,
};
export const MOTOR = { bosSn: 5, rolanti: .63, inis: .45, cikis: .15, dusus: .10,   zorEsik: [.55, .82], duman: { sure: .7, ara: 6 } };
