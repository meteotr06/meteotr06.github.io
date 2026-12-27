import { OLAY } from './olay.js';
const C = OLAY.camur;
export const HAVA = {
  gunes: { ad: 'güneşli', dugme: 'Güneşli', gunes: 1, gok: 1, poz: 1, bulut: 0, sis: 0, sisR: [.255, .285, .330], doy: 1, ruzgar: 1, toz: 1 },
  bulut: { ad: 'bulutlu', dugme: 'Bulutlu', gunes: .13, gok: .92, poz: 1.62, bulut: .92, sis: .0012, sisR: [.150, .158, .168], doy: .84, ruzgar: 1.15, toz: .8 },
  yagmur: { ad: 'yağmurlu', dugme: 'Yağmurlu', soz: 'Yağmur yağıyor, kazı kenarı kayar', gunes: .05, gok: .80, poz: 1.85, bulut: 1, sis: .0075, sisR: [.098, .106, .116], doy: .76, ruzgar: 1.4, toz: 0, yagis: 'yagmur', islak: 1,
    kural: { ...C, kayma: .16 } },
  camur: { ad: C.ad, dugme: 'Çamur', gunes: 1, gok: 1, poz: 1, bulut: .25, sis: 0, sisR: [.255, .285, .330], doy: 1, ruzgar: 1, toz: .5, islak: .45, kural: C },
  kar: { ad: 'karlı', dugme: 'Karlı', soz: 'Kar yağıyor, palet kayar', gunes: .05, gok: .95, poz: 1.42, bulut: 1, sis: .0095, sisR: [.200, .210, .222], doy: .80, ruzgar: .7, toz: .1, yagis: 'kar', kar: 1, kayma: .12 },
  sis: { ad: 'sisli', dugme: 'Sisli', soz: 'Sis var, çizgiyi yakından izle', gunes: .10, gok: .90, poz: 1.55, bulut: 1, sis: .034, sisR: [.168, .175, .182], doy: .74, ruzgar: .35, toz: .5, islak: .25 },
  ruzgar: { ad: 'rüzgârlı', dugme: 'Rüzgârlı', soz: 'Sert rüzgâr var, toz savrulur', gunes: .92, gok: 1, poz: 1.02, bulut: .45, sis: .0022, sisR: [.255, .262, .262], doy: .96, ruzgar: 2.3, toz: 1.5 },
};
export const HSIRA = ['gunes', 'bulut', 'ruzgar', 'sis', 'kar'];
export const HAFIF = .5;
