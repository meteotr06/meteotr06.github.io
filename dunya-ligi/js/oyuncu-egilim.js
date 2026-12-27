

const veri = () => globalThis.DL_EGILIM || null;
const SIRA = { gol: 0, asist: 1, kart: 2 };
export function egilimYukle(j) { globalThis.DL_EGILIM = j && j.o && typeof j.o === 'object' && Array.isArray(j.alan) && j.alan.join() === 'gol,asist,kart' ? j : null; }
 
export function egilimCarpani(o, tur, us) {
  const v = veri(), i = SIRA[tur], u = Number(us);
  if (!v || !o || !o.id || i === undefined || !(u > 0)) return 1;
  const s = v.o[o.id], c = s ? Number(s[i]) : NaN;
  return Number.isFinite(c) && c > 0 ? Math.pow(c, u) : 1;
}
 
export function egilimEtkisi(o, us = 1) {
  const S = { gol: ['Mevkisindeki benzer oyunculardan daha çok şut çeker', 'Mevkisindeki benzer oyunculardan daha az şut çeker'], asist: ['Son pası daha sık o verir', 'Son pası daha seyrek o verir'], kart: ['Kart görmeye daha yakın', 'Az kart görür'] };
  return Object.keys(S).map(a => ({ alan: a, kat: Math.round(egilimCarpani(o, a, us) * 100) / 100 })).filter(x => x.kat >= 1.25 || x.kat <= .8).map(x => Object.assign(x, { yazi: S[x.alan][x.kat > 1 ? 0 : 1] }));
}
export const egilimVarMi = o => { const v = veri(); return !!(v && o && o.id && v.o[o.id]); };


export function boyCm(o) { const v = veri(), b = v && v.boy && o && o.id ? Number(v.boy[o.id]) : NaN; return Number.isFinite(b) && b >= 150 && b <= 215 ? b : 0; }
export function kafaCarpani(o, k) {
  const kk = Number(k), b = boyCm(o); if (!(kk > 0) || !b) return 1;
  const ort = Number((veri() || {}).boyOrt) || 182; return Math.max(.4, Math.min(1.6, (0.5 + kk * (b - ort)) / 0.5));
}

 
export function oyuncuEgilimiSinamasi() {
  const s = [], t = (ad, g, ayrinti) => s.push({ ad, gecti: !!g, ayrinti: String(ayrinti == null ? '' : ayrinti) }), once = globalThis.DL_EGILIM;
  try {
    egilimYukle(null);
    t('veri yokken herkes 1 (motor aynen eski)', egilimCarpani({ id: 'a' }, 'gol', 1) === 1 && egilimCarpani({ id: 'a' }, 'kart', 2) === 1);
    egilimYukle({ alan: ['gol', 'asist', 'kart'], o: { a: [2, .5, 1.5], b: ['x', 0, -1] } });
    t('gol / asist / kart sırası', egilimCarpani({ id: 'a' }, 'gol', 1) === 2 && egilimCarpani({ id: 'a' }, 'asist', 1) === .5 && egilimCarpani({ id: 'a' }, 'kart', 1) === 1.5);
    t('üs uygulanır (2^0,5)', Math.abs(egilimCarpani({ id: 'a' }, 'gol', .5) - Math.SQRT2) < 1e-12);
    t('üs 0 / eksik / bozuk = kapalı (1)', egilimCarpani({ id: 'a' }, 'gol', 0) === 1 && egilimCarpani({ id: 'a' }, 'gol') === 1 && egilimCarpani({ id: 'a' }, 'gol', 'x') === 1);
    t('kaydı olmayan oyuncu, bilinmeyen tür, bozuk değer = 1', egilimCarpani({ id: 'z' }, 'gol', 1) === 1 && egilimCarpani({ id: 'a' }, 'faul', 1) === 1 && egilimCarpani({ id: 'b' }, 'gol', 1) === 1 && egilimCarpani({ id: 'b' }, 'asist', 1) === 1 && egilimCarpani({ id: 'b' }, 'kart', 1) === 1);
    t('kimliksiz oyuncu = 1', egilimCarpani({}, 'gol', 1) === 1 && egilimCarpani(null, 'gol', 1) === 1);
    t('ekran sözü: 2 kat şut, yarım asist, 1,5 kat kart söylenir; kaydı olmayanda söz yok', egilimEtkisi({ id: 'a' }).map(x => x.alan + x.kat).join() === 'gol2,asist0.5,kart1.5' && egilimEtkisi({ id: 'z' }).length === 0);
    egilimYukle({ alan: ['gol', 'asist', 'kart'], o: {}, boy: { u: 196, k: 168, z: 17 }, boyOrt: 182 });
    t('kafa: 196 cm, k 0,007 → (0,5+0,098)/0,5 = 1,196; 168 cm → 0,804', Math.abs(kafaCarpani({ id: 'u' }, .007) - 1.196) < 1e-9 && Math.abs(kafaCarpani({ id: 'k' }, .007) - .804) < 1e-9);
    t('kafa: k 0 / boy yok / bozuk boy (17 cm) = 1', kafaCarpani({ id: 'u' }, 0) === 1 && kafaCarpani({ id: 'yok' }, .007) === 1 && kafaCarpani({ id: 'z' }, .007) === 1 && boyCm({ id: 'z' }) === 0);
    t('kafa: sınır 0,4-1,6', kafaCarpani({ id: 'u' }, .1) === 1.6 && kafaCarpani({ id: 'k' }, .1) === .4);
    egilimYukle({ alan: ['kart', 'gol', 'asist'], o: { a: [1, 1, 1] } });
    t('alan sırası farklı dosya reddedilir', globalThis.DL_EGILIM === null);
  } finally { globalThis.DL_EGILIM = once; }
  t('sınama yüklü veriyi bozmadı', globalThis.DL_EGILIM === once);
  return s;
}
