

import { kulupUlkesi } from './kulup-ulke.js?v=167955233660272';
const IKLIM = {
  'İstanbul': [[5.9,6.1,8.0,11.5,16.3,21.1,23.7,24.2,20.5,16.2,11.7,7.9], [96.1,87.7,69.8,45.1,37.1,44.7,36.3,43.5,81.3,98.3,100.5,124.8]],
  'Ankara': [[0.9,2.7,6.7,11.5,16.5,20.6,24.2,24.3,19.6,13.9,7.3,2.8], [38.6,36.6,46.9,44.5,51.0,40.2,14.8,14.6,17.9,33.4,31.9,43.2]],
  'İzmir': [[9.0,9.9,12.4,16.2,21.1,26.0,28.6,28.5,24.2,19.5,14.4,10.5], [127.5,107.2,77.8,50.1,32.9,14.4,3.0,6.7,23.5,56.5,99.6,131.3]],
  'Londra': [[5.6,5.8,7.9,10.5,13.7,16.8,19.0,18.7,15.9,12.3,8.4,5.9], [58.8,45.0,38.8,42.3,45.9,47.3,45.8,52.8,49.6,65.1,66.6,57.1]],
  'Madrid': [[6.5,8.0,11.3,13.6,17.5,22.8,26.2,25.7,21.0,15.4,10.0,7.0], [32,34,35,46,48,20,9,10,24,64,52,42]],
  'Roma': [[7.9,8.6,11.2,14.2,18.7,23.1,26.0,26.1,21.9,17.4,12.4,8.7], [65.6,62.8,58.6,68.6,56.9,30.1,19.8,30.2,64.9,88.1,108.2,98.3]],
  'Paris': [[5.4,6.0,9.2,12.2,15.6,18.8,20.9,20.8,17.2,13.2,8.7,5.9], [51.0,41.2,47.6,51.8,63.2,49.6,62.3,52.7,47.6,61.5,51.1,57.8]],
  'Berlin': [[0.7,1.6,4.6,9.7,14.2,17.6,19.6,19.2,14.7,9.6,4.9,1.8], [41.5,30.0,35.9,27.7,52.8,60.2,70.0,52.4,43.6,40.3,38.8,39.1]],
  'Amsterdam': [[3.4,3.5,6.1,9.1,12.9,15.4,17.6,17.5,14.7,11.0,7.1,4.0], [66.6,50.6,60.6,40.9,55.6,66.0,76.5,85.9,82.4,89.6,87.2,76.3]],
  'Brüksel': [[3.3,3.7,6.8,9.8,13.6,16.2,18.4,18.0,14.9,11.1,6.8,3.9], [75.2,61.6,69.5,51.0,65.1,72.1,73.6,76.8,69.6,75.0,77.0,81.4]],
  'Lizbon': [[11.6,12.7,14.9,15.9,18.0,21.2,23.1,23.5,22.1,18.8,15.0,12.4], [99.9,84.9,53.2,68.1,53.6,15.9,4.2,6.2,32.9,100.8,127.6,126.7]],
  'Atina': [[10.2,10.9,13.2,16.9,21.8,26.6,29.3,29.3,25.0,20.1,15.5,11.5], [55.6,44.4,45.6,27.6,20.7,11.6,10.7,5.4,25.8,38.6,70.8,76.3]],
  'Viyana': [[0.3,1.5,5.7,10.7,15.7,18.7,20.8,20.2,15.4,10.2,5.1,1.1], [42.1,38.1,51.6,41.8,78.9,70.0,77.7,69.1,64.1,46.9,46.0,46.8]],
  'Zürih': [[0.3,1.3,5.3,8.8,13.3,16.4,18.6,18.0,14.1,9.9,4.4,1.4], [63,64,78,83,122,128,124,124,99,86,79,83]],
  'Varşova': [[-1.8,-0.6,2.8,8.7,14.2,17.0,19.2,18.3,13.5,8.5,3.3,-0.7], [27,26,31,34,56,69,73,64,46,32,37,34]],
  'Prag': [[-1.4,-0.4,3.6,8.4,13.4,16.1,18.2,17.8,13.5,8.5,3.1,-0.3], [34,30,40,34,63,70,82,75,47,34,40,38]],
  'Bükreş': [[-1.3,0.4,5.4,11.2,16.8,20.6,22.5,22.0,16.9,11.0,4.7,0.2], [37,37,44,50,56,83,70,56,64,53,46,48]],
  'Belgrad': [[1.4,3.1,7.6,12.9,18.1,21.0,23.0,22.7,18.0,12.9,7.1,2.7], [46.9,40.0,49.3,56.1,58.0,101.2,63.0,58.3,55.3,50.2,55.1,57.4]],
  'Zagreb': [[0.3,2.3,6.4,10.7,15.8,18.8,20.6,20.1,15.9,10.5,5.0,1.4], [43.2,38.9,52.6,59.3,72.6,95.3,77.4,92.3,85.8,82.9,80.1,59.6]],
  'Kiev': [[-3.5,-3.0,1.8,9.3,15.5,18.5,20.5,19.7,14.2,8.4,1.9,-2.3], [35.7,38.6,36.4,46.2,58.1,82.7,71.8,60.4,58.2,39.7,48.8,44.1]],
  'Moskova': [[-6.2,-5.9,-0.7,6.9,13.6,17.3,19.7,17.6,11.9,5.8,-0.5,-4.4], [53,44,39,37,61,78,84,78,66,70,52,51]],
  'Stockholm': [[-2.8,-3.0,0.1,4.6,10.7,15.6,17.2,16.2,11.9,7.5,2.6,-1.0], [37.0,29.4,27.3,29.2,34.0,61.7,61.5,66.2,53.3,51.4,47.6,47.8]],
  'Oslo': [[-4.3,-4.0,-0.2,4.5,10.8,15.2,16.4,15.2,10.8,6.3,0.7,-3.1], [54.9,41.0,50.4,46.9,54.1,70.5,84.7,97.8,80.6,90.4,79.1,52.4]],
  'Kopenhag': [[1.4,1.4,3.5,7.7,12.5,15.6,18.1,17.7,13.9,9.8,5.5,2.5], [53.0,36.9,42.3,35.8,47.2,63.9,60.9,67.5,61.0,63.3,56.4,57.4]],
  'Edinburgh': [[4.2,4.5,6.2,8.1,10.8,13.5,15.3,15.2,13.0,9.8,6.7,4.2], [67.5,47.0,51.7,40.5,48.9,61.3,65.0,60.2,63.7,75.6,62.1,60.8]],
  'Seul': [[-2.4,0.4,5.7,12.5,17.8,22.2,24.9,25.7,21.2,14.8,7.2,0.4], [16.8,28.2,36.9,72.9,103.6,129.5,414.4,348.2,141.5,52.2,51.1,22.6]],
  'Kahire': [[13.6,14.9,16.9,21.2,24.5,27.3,27.6,27.4,26,23.3,18.9,15], [4.8,4.1,5.7,1.1,0.4,0.1,0,0,0,0.4,3.7,4.5]],
  'Tahran': [[4.7,7.0,11.8,17.6,23.2,28.8,31.4,30.5,26.3,19.6,11.6,6.5], [33.3,33.5,38.4,30.9,14.4,2.7,2.5,1.8,1.0,12.5,27.5,33.1]],
};
export const SEHIR = { 'Türkiye': 'İstanbul', 'İngiltere': 'Londra', 'İspanya': 'Madrid', 'İtalya': 'Roma', Fransa: 'Paris', Almanya: 'Berlin', Hollanda: 'Amsterdam', 'Belçika': 'Brüksel', Portekiz: 'Lizbon', Yunanistan: 'Atina', Avusturya: 'Viyana', 'İsviçre': 'Zürih', Polonya: 'Varşova', 'Çekya': 'Prag', Romanya: 'Bükreş', 'Sırbistan': 'Belgrad', 'Hırvatistan': 'Zagreb', Ukrayna: 'Kiev', Rusya: 'Moskova', 'İsveç': 'Stockholm', 'Norveç': 'Oslo', Danimarka: 'Kopenhag', 'İskoçya': 'Edinburgh', 'Güney Kore': 'Seul', 'Mısır': 'Kahire', 'İran': 'Tahran' };
export const TURLER = { acik: 'Açık', bulut: 'Bulutlu', yagmur: 'Yağmurlu', kar: 'Karlı', sis: 'Sisli', ruzgar: 'Rüzgârlı' };
const kar32 = (m) => { let h = 2166136261; for (const c of String(m)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const sehirBul = (yer) => (IKLIM[yer] ? yer : SEHIR[yer] || null);
 
export const haftaninAyi = (h, toplam) => (7 + Math.min(9, Math.floor(10 * Math.max(0, h) / Math.max(1, toplam)))) % 12;
export function havaSec({ sehir, ay, tohum, secim = null }) {
  const s = sehirBul(sehir), I = s && IKLIM[s], R = kar32('hava|' + tohum + '|' + s + '|' + ay); if (!I && !secim) return { tur: null, sehir: s || sehir || null, derece: null, yazi: '' };
  const g = Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185307 * R()), ort = I ? I[0][ay] : { kar: -1, sis: 6, acik: 22 }[secim] ?? 14; let derece = Math.round(ort + g * 3.5);  
  const yagPay = I ? Math.min(.75, I[1][ay] / 30 / 7) : .3, z = R(), z2 = R(), z3 = R();  
  let tur = z < yagPay ? (derece <= 1 ? 'kar' : 'yagmur') : derece > -4 && derece < 9 && z2 < .10 ? 'sis' : z2 > .90 ? 'ruzgar' : z3 < .35 + yagPay * .6 ? 'bulut' : 'acik';
  if (secim && TURLER[secim]) { tur = secim; if (tur === 'kar') derece = Math.min(derece, 1); if (tur === 'yagmur') derece = Math.max(derece, 2); if (tur === 'sis') derece = Math.max(-3, Math.min(derece, 9)); }
  const ruzgar = Math.round(tur === 'ruzgar' ? 32 + R() * 22 : tur === 'sis' ? 2 + R() * 5 : 6 + R() * 16), zemin = tur === 'yagmur' ? 'ıslak' : tur === 'kar' ? 'karlı' : 'kuru';
  return { tur, sehir: s || sehir || null, derece, ruzgar, zemin, yazi: `${TURLER[tur]} · ${String(derece).replace('-', '−')}°` };
}
 
export function haftaAyi(sezon, hafta) { const d = new Date(parseInt(String(sezon).slice(0, 4), 10) || 2026, 7, 1); while (d.getDay() !== 6) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + (Math.max(1, Number(hafta) || 1) - 1) * 7); return d.getMonth(); }
 
export function macHavasi(lig, hafta, evId, depId) {
  const t = (lig.takimlar || []).find((x) => x.id === evId); if (!t) return null; const u = kulupUlkesi(t.kulup) || (t.kullanici || t.id === 'ben' ? 'Türkiye' : null), ad = String(t.ad || ''), sehir = u === 'Türkiye' ? (/ankara/i.test(ad) ? 'Ankara' : /izmir|göztepe/i.test(ad) ? 'İzmir' : u) : u;
  const h = havaSec({ sehir, ay: haftaAyi(lig.sezon, hafta), tohum: [lig.sezon, hafta, evId, depId].join('|') + (lig.macTuzu ? '|' + lig.macTuzu : ''), secim: lig.havaSecim || null }); return h.tur ? h : null;
}
 
const ETKI = {
  yagmur: { klUzunIyi: .95, havaUzun: 1.08 }, kar: { hucumPas: .92, klUzunIyi: .85, havaUzun: 1.15 }, sis: { klUzunIyi: .93, hucumPas: .98 }, ruzgar: { klUzunIyi: .84, havaUzun: .82, hucumPas: .98 }, acik: {}, bulut: {} };
export const sicakMi = (h) => Number.isFinite(h?.derece) && h.derece >= 28;
export function havaliKural(kurallar, h, SAYI2) {
  if (!h?.tur) return kurallar; const e = { ...ETKI[h.tur] }; if (sicakMi(h)) e.hucumPas = (e.hucumPas || 1) * .97;  
  const s = kurallar.simulasyon || {}, m2 = { ...(s.m2 || {}) }; let d = 0; for (const k of ['hucumPas', 'klUzunIyi', 'havaUzun']) if (e[k]) { m2[k] = (m2[k] ?? SAYI2[k]) * e[k]; d++; } return d ? { ...kurallar, simulasyon: { ...s, m2 } } : kurallar;
}
 
