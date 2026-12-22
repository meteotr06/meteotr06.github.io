/* MAC PLANI (25 Kas 2026, G-243…247; kullanici: "maç çok basit", "gerçek bir dünya"). Menajer mactan ONCE kosullu talimat verir; motor-2 maci oynatirken uygular.
   Her talimat bir kez calisir, sira listedeki siradir, mac icinde degismez (otomatik oynatma ve cevrimici ligde herkese adil). Zar CEKMEZ: plansiz mac birebir ayni kalir.
   Mentalite iki yanlidir: hucum kendi gol hizini da rakibinkini de artirir, savunma ikisini de dusurur; yani gerideyken ve ondeyken ise yarar, tek basina ustun strateji degildir (olculdu). */
export const PLAN_SINIR = { kural: 5, enErken: 30, soguma: 10, enGec: 90 };
export const KOSULLAR = { dakika: 'dakika', gerideyken: 'gerideyken', ondeyken: 'öndeyken', berabereyken: 'berabereyken', bizimKirmizi: 'kırmızı kart görürsek', rakipKirmizi: 'rakip kırmızı görürse' };
export const EYLEMLER = { hucum: 'hücuma geç', savunma: 'savunmaya çekil', dengeli: 'dengeli oyna', degisiklik: 'oyuncu değiştir' };
const GRUPLAR = { DEF: 'savunmacı', OS: 'orta saha', FOR: 'hücumcu' };

/** Bozuk ve fazla kural atilir; sayilar sinira cekilir. @returns {Array<{kosul, dk, fark, eylem, cikanGrup?, girenGrup?, cikanId?, girenId?}>} */
export function planTemizle(l) {
  if (!Array.isArray(l)) return [];
  const id = x => (typeof x === 'string' && x.length > 0 && x.length < 40 ? x : undefined), grup = x => (GRUPLAR[x] ? x : undefined);
  return l.filter(k => k && typeof k === 'object' && Object.prototype.hasOwnProperty.call(KOSULLAR, k.kosul) && Object.prototype.hasOwnProperty.call(EYLEMLER, k.eylem)).slice(0, PLAN_SINIR.kural).map(k => {
    const d = Math.round(Number(k.dk)), o = { kosul: k.kosul, dk: Math.max(PLAN_SINIR.enErken, Math.min(PLAN_SINIR.enGec, Number.isFinite(d) ? d : 60)), eylem: k.eylem };
    if (k.kosul === 'gerideyken' || k.kosul === 'ondeyken') o.fark = Math.max(1, Math.min(3, Math.round(Number(k.fark)) || 1));
    if (k.eylem === 'degisiklik') { if (id(k.cikanId)) o.cikanId = k.cikanId; if (id(k.girenId)) o.girenId = k.girenId; if (grup(k.cikanGrup)) o.cikanGrup = k.cikanGrup; if (grup(k.girenGrup)) o.girenGrup = k.girenGrup; }
    return o;
  });
}

/** Kosul saglandi mi. d: {dk, benGol, rakipGol, benKirmizi, rakipKirmizi} */
export function kosulTutar(k, d) {
  if (d.dk < k.dk && k.kosul !== 'bizimKirmizi' && k.kosul !== 'rakipKirmizi') return false;
  const f = d.benGol - d.rakipGol;
  if (k.kosul === 'dakika') return true;
  if (k.kosul === 'gerideyken') return f <= -(k.fark || 1);
  if (k.kosul === 'ondeyken') return f >= (k.fark || 1);
  if (k.kosul === 'berabereyken') return f === 0;
  return k.kosul === 'bizimKirmizi' ? d.benKirmizi > 0 : d.rakipKirmizi > 0;
}
/** Siradaki calisacak kuralin indeksi ya da -1. durum: {calisti:Array, sonDk} (degistirilmez). */
export function siradakiKural(plan, durum, d) {
  if (d.dk - durum.sonDk < PLAN_SINIR.soguma) return -1;
  for (let i = 0; i < plan.length; i++) if (durum.calisti[i] === undefined && kosulTutar(plan[i], d)) return i;
  return -1;
}

export function planCumlesi(k, adOf) {
  const ad = x => (adOf && adOf(x)) || 'oyuncu', kosul = k.kosul === 'dakika' ? k.dk + '. dakikada' : k.kosul === 'gerideyken' ? k.dk + '. dakikadan sonra ' + (k.fark > 1 ? k.fark + ' gol ' : '') + 'gerideysek' : k.kosul === 'ondeyken' ? k.dk + '. dakikadan sonra ' + (k.fark > 1 ? k.fark + ' gol ' : '') + 'öndeysek' : k.kosul === 'berabereyken' ? k.dk + '. dakikadan sonra berabereyse' : k.kosul === 'bizimKirmizi' ? 'Kırmızı kart görürsek' : 'Rakip kırmızı kart görürse';
  const eylem = k.eylem !== 'degisiklik' ? EYLEMLER[k.eylem] : (k.girenId || k.cikanId) ? (k.girenId ? ad(k.girenId) + ' girsin' : '') + (k.girenId && k.cikanId ? ', ' : '') + (k.cikanId ? ad(k.cikanId) + ' çıksın' : '') : 'bir ' + (GRUPLAR[k.cikanGrup] || 'oyuncu') + ' çıksın' + (k.girenGrup ? ', ' + GRUPLAR[k.girenGrup] + ' girsin' : '');
  return kosul + ' ' + eylem + '.';
}

const K = (kosul, dk, eylem, ek) => Object.assign({ kosul, dk, eylem }, ek);
export const PLAN_SABLON = {
  yok: { ad: 'Plansız', kurallar: [] },
  kovala: { ad: 'Gerideysek kovala', kurallar: [K('gerideyken', 60, 'hucum', { fark: 1 }), K('gerideyken', 72, 'degisiklik', { fark: 1, cikanGrup: 'DEF', girenGrup: 'FOR' })] },
  koru: { ad: 'Öndeysek koru', kurallar: [K('ondeyken', 70, 'savunma', { fark: 1 }), K('ondeyken', 82, 'degisiklik', { fark: 1, cikanGrup: 'FOR', girenGrup: 'DEF' })] },
  dengeli: { ad: 'Kovala ve koru', kurallar: [K('gerideyken', 60, 'hucum', { fark: 1 }), K('ondeyken', 72, 'savunma', { fark: 1 }), K('bizimKirmizi', 30, 'savunma')] },
  bastir: { ad: 'Baştan bastır', kurallar: [K('dakika', 30, 'hucum'), K('ondeyken', 65, 'dengeli', { fark: 1 }), K('ondeyken', 78, 'savunma', { fark: 1 })] },
  sonaSakla: { ad: 'Sonuna sakla', kurallar: [K('dakika', 30, 'savunma'), K('berabereyken', 70, 'hucum'), K('gerideyken', 60, 'hucum', { fark: 1 })] },
};
/** Yapay kulubun plani: guc farkina gore, tohumdan sabit (zar motordan degil). Esige 0-6 dk oynama: oyuncu ezberleyemez. */
export function yapayPlan(tohum, gucFarki) {
  let h = 2166136261; for (const c of String(tohum)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h >>>= 0;
  const secenek = gucFarki > 4 ? ['dengeli', 'bastir', 'koru'] : gucFarki < -4 ? ['sonaSakla', 'kovala', 'dengeli'] : ['dengeli', 'kovala', 'koru', 'yok'];
  return PLAN_SABLON[secenek[h % secenek.length]].kurallar.map((k, i) => (k.kosul === 'bizimKirmizi' ? k : Object.assign({}, k, { dk: Math.min(88, k.dk + ((h >>> (3 + i * 3)) % 7)) })));
}
/** Mac sonu: her kural ne oldu. rapor: [{i, dk}|...] motor kaydi. */
export function planRaporu(plan, rapor, adOf) {
  const m = new Map((rapor || []).map(r => [r.i, r]));
  return plan.map((k, i) => { const r = m.get(i); return { cumle: planCumlesi(k, adOf), calisti: !!(r && r.oldu), dk: r ? r.dk : null, not: !r ? 'Koşul oluşmadı.' : r.oldu ? r.dk + '. dakikada uygulandı.' : r.dk + '. dakikada koşul oluştu ama uygulanamadı: ' + (r.neden || 'bilinmiyor') + '.' }; });
}

export function macPlaniSinamasi() {
  const s = [], ok = (ad, k, n) => s.push({ ad, gecti: !!k, not: String(n == null ? '' : n) }), D = (dk, a, b, c = 0, e = 0) => ({ dk, benGol: a, rakipGol: b, benKirmizi: c, rakipKirmizi: e });
  const t = planTemizle([{ kosul: 'gerideyken', dk: 5, eylem: 'hucum', fark: 9 }, { kosul: 'uydurma', dk: 60, eylem: 'hucum' }, { kosul: 'dakika', dk: 'x', eylem: 'degisiklik', cikanId: 'a', cikanGrup: 'YOK', girenGrup: 'FOR' }, null, { kosul: '__proto__', eylem: 'hucum' }, { kosul: 'ondeyken', dk: 300, eylem: 'savunma' }]);
  ok('temizlik: bozuk kural atılır, dakika 30-90, fark 1-3, bilinmeyen grup düşer', t.length === 3 && t[0].dk === 30 && t[0].fark === 3 && t[1].dk === 60 && t[1].cikanId === 'a' && t[1].cikanGrup === undefined && t[1].girenGrup === 'FOR' && t[2].dk === 90 && t[2].fark === 1, JSON.stringify(t));
  ok('temizlik: en çok 5 kural, liste değilse boş', planTemizle(Array(9).fill({ kosul: 'dakika', dk: 50, eylem: 'hucum' })).length === 5 && planTemizle('x').length === 0 && planTemizle(null).length === 0);
  const g = { kosul: 'gerideyken', dk: 60, eylem: 'hucum', fark: 1 };
  ok('koşul: gerideyken dakika VE skor ister; fark 2 ise bir gol yetmez', !kosulTutar(g, D(59, 0, 1)) && kosulTutar(g, D(60, 0, 1)) && !kosulTutar(g, D(60, 1, 1)) && !kosulTutar(Object.assign({}, g, { fark: 2 }), D(60, 0, 1)) && kosulTutar(Object.assign({}, g, { fark: 2 }), D(60, 0, 2)));
  ok('koşul: önde, berabere, kırmızı (dakika beklemez)', kosulTutar({ kosul: 'ondeyken', dk: 70, fark: 1 }, D(70, 2, 1)) && kosulTutar({ kosul: 'berabereyken', dk: 70 }, D(80, 1, 1)) && kosulTutar({ kosul: 'bizimKirmizi', dk: 60 }, D(31, 0, 0, 1)) && !kosulTutar({ kosul: 'rakipKirmizi', dk: 60 }, D(80, 0, 0, 1)));
  const pl = [g, { kosul: 'dakika', dk: 50, eylem: 'dengeli' }];
  ok('sıra: ilk tutan çalışır, soğuma 10 dk, çalışan bir daha çalışmaz', siradakiKural(pl, { calisti: [], sonDk: -99 }, D(65, 0, 1)) === 0 && siradakiKural(pl, { calisti: [], sonDk: 60 }, D(65, 0, 1)) === -1 && siradakiKural(pl, { calisti: [60], sonDk: 50 }, D(65, 0, 1)) === 1 && siradakiKural(pl, { calisti: [60, 61], sonDk: 50 }, D(80, 0, 1)) === -1);
  ok('cümleler: zaman, durum, olay ayrı söylenir', planCumlesi(g) === '60. dakikadan sonra gerideysek hücuma geç.' && planCumlesi({ kosul: 'dakika', dk: 70, eylem: 'degisiklik', girenId: 'x', cikanId: 'y' }, i => i.toUpperCase()) === '70. dakikada X girsin, Y çıksın.' && planCumlesi({ kosul: 'bizimKirmizi', dk: 30, eylem: 'savunma' }) === 'Kırmızı kart görürsek savunmaya çekil.' && planCumlesi({ kosul: 'ondeyken', dk: 82, fark: 2, eylem: 'degisiklik', cikanGrup: 'FOR', girenGrup: 'DEF' }) === '82. dakikadan sonra 2 gol öndeysek bir hücumcu çıksın, savunmacı girsin.');
  const duz = k => JSON.stringify(Object.keys(k).sort().map(a => [a, k[a]]));
  ok('şablonlar geçerli: temizlik hiçbir kuralı değiştirmez (mutasyon: eski iddia kendisiyle kıyaslıyordu)', Object.values(PLAN_SABLON).every(x => { const t2 = planTemizle(x.kurallar); return t2.length === x.kurallar.length && x.kurallar.every((k, i) => duz(k) === duz(t2[i])); }));
  ok('şablon dakikaları (ölçülen denge bunlarla yapıldı)', Object.entries(PLAN_SABLON).map(([a, x]) => a + ':' + x.kurallar.map(k => k.dk).join('-')).join(' ') === 'yok: kovala:60-72 koru:70-82 dengeli:60-72-30 bastir:30-65-78 sonaSakla:30-70-60', Object.entries(PLAN_SABLON).map(([a, x]) => a + ':' + x.kurallar.map(k => k.dk).join('-')).join(' '));
  ok('sınırlar: kimlik 39 harf geçer 40 geçmez, boş geçmez; tam 10 dk soğumada çalışır; dk eşitken çalışır', planTemizle([{ kosul: 'dakika', dk: 50, eylem: 'degisiklik', cikanId: 'a'.repeat(39) }])[0].cikanId && !planTemizle([{ kosul: 'dakika', dk: 50, eylem: 'degisiklik', cikanId: 'a'.repeat(40), girenId: '' }])[0].cikanId && siradakiKural(pl, { calisti: [], sonDk: 55 }, D(65, 0, 1)) === 0);
  ok('koşul: fark yazılmamışsa 1 sayılır; kırmızı sayısı 0 ise tutmaz, rakip kırmızısı bizimkiyle karışmaz', kosulTutar({ kosul: 'ondeyken', dk: 60 }, D(60, 1, 0)) && !kosulTutar({ kosul: 'ondeyken', dk: 60 }, D(60, 1, 1)) && kosulTutar({ kosul: 'gerideyken', dk: 60 }, D(60, 0, 1)) && kosulTutar({ kosul: 'rakipKirmizi', dk: 60 }, D(5, 0, 0, 0, 1)) && !kosulTutar({ kosul: 'rakipKirmizi', dk: 60 }, D(5, 0, 0, 1, 0)) && !kosulTutar({ kosul: 'bizimKirmizi', dk: 60 }, D(5, 0, 0, 0, 1)));
  ok('cümle: yalnız giren, yalnız çıkan, hiçbiri', planCumlesi({ kosul: 'dakika', dk: 60, eylem: 'degisiklik', girenId: 'x' }, i => i) === '60. dakikada x girsin.' && planCumlesi({ kosul: 'dakika', dk: 60, eylem: 'degisiklik', cikanId: 'y' }, i => i) === '60. dakikada y çıksın.' && planCumlesi({ kosul: 'dakika', dk: 60, eylem: 'degisiklik' }) === '60. dakikada bir oyuncu çıksın.' && planCumlesi({ kosul: 'gerideyken', dk: 60, fark: 2, eylem: 'hucum' }) === '60. dakikadan sonra 2 gol gerideysek hücuma geç.' && planCumlesi({ kosul: 'berabereyken', dk: 70, eylem: 'dengeli' }) === '70. dakikadan sonra berabereyse dengeli oyna.' && planCumlesi({ kosul: 'rakipKirmizi', dk: 30, eylem: 'hucum' }) === 'Rakip kırmızı kart görürse hücuma geç.' && planCumlesi({ kosul: 'dakika', dk: 60, eylem: 'degisiklik', girenId: 'yok' }) === '60. dakikada oyuncu girsin.');
  { const tur = f => { const o = new Set(); for (let i = 0; i < 300; i++) o.add(yapayPlan('g' + i, f).map(k => k.eylem + (k.kosul[0])).join()); return o.size; }, dkler = []; for (let i = 0; i < 400; i++) for (const k of yapayPlan('q' + i, 9)) dkler.push([k.kosul, k.dk]);
    const a = yapayPlan('sabit', 5).map(k => k.dk).join(), oy = dkler.filter(x => x[0] !== 'bizimKirmizi').map(x => x[1]);
    ok('yapay plan: güç farkı 4 ve -4 orta gruptadır (dört seçenek), 5 ve -5 uç grup (üç); dakikalar 30-88, oynama 0-6 dk; kırmızı kuralı oynamaz', tur(4) === 4 && tur(-4) === 4 && tur(5) === 3 && tur(-5) === 3 && Math.min(...oy) >= 30 && Math.max(...oy) <= 88 && dkler.filter(x => x[0] === 'bizimKirmizi').every(x => x[1] === 30) && Math.max(...oy) === 88 && new Set(oy).size > 30, [tur(4), tur(-4), tur(5), tur(-5), Math.min(...oy), Math.max(...oy), new Set(oy).size, a].join(' ')); }
  const y1 = yapayPlan('s|3|r1', 8), y2 = yapayPlan('s|3|r1', 8); const say = {}; for (let i = 0; i < 600; i++) { const k = yapayPlan('t' + i, 0).map(z => z.kosul + z.eylem).join() || 'yok'; say[k] = (say[k] || 0) + 1; }
  ok('yapay plan: aynı tohum aynı plan; hiçbir şablon yarıyı geçmez; kurallar geçerli', JSON.stringify(y1) === JSON.stringify(y2) && Object.keys(say).length === 4 && Math.max(...Object.values(say)) < 300 && planTemizle(y1).length === y1.length, JSON.stringify(Object.values(say)));
  const rp = planRaporu(pl, [{ i: 0, dk: 66, oldu: true }, { i: 1, dk: 70, oldu: false, neden: 'değişiklik hakkı bitti' }]); ok('rapor: çalışan, çalışamayan ve oluşmayan ayrı yazılır', rp[0].not === '66. dakikada uygulandı.' && /uygulanamadı: değişiklik hakkı bitti/.test(rp[1].not) && planRaporu(pl, [])[0].not === 'Koşul oluşmadı.');
  ok('ekran metninde kesme yok', Object.values(PLAN_SABLON).every(x => x.kurallar.every(k => planCumlesi(k).indexOf("'") < 0)));
  return s;
}
