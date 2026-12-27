

export const TARZLAR = {
  avci: { ad: 'Ceza Sahası Avcısı', mevki: ['SNT'], kisa: 'Şutunu kaleye yakından çeker; doksan dakikada attığı gol mevkisinin üst çeyreğinde.' },
  hedef: { ad: 'Hedef Forvet', mevki: ['SNT'], kisa: 'Uzun boylu (190 cm ve üstü); havadan gelen topun adresi.' },
  geri: { ad: 'Geri Gelen Forvet', mevki: ['SNT', 'OOS'], kisa: 'Geri gelip topla buluşur; asisti mevkisinin üst çeyreğinde.' },
  bosluk: { ad: 'Boşluk Açan', mevki: ['SNT', 'OOS', 'SLK', 'SGK'], kisa: 'Koşularıyla alan açar.', veriYok: true },
  kesici: { ad: 'Kanat Kesici', mevki: ['SLK', 'SGK'], kisa: 'Çalım dener, uzaktan şut çeker; golü mevkisinin üst çeyreğinde.' },
  cizgi: { ad: 'Çizgi Kanadı', mevki: ['SLK', 'SGK'], kisa: 'Kenardan orta açar; asisti mevkisinin üst çeyreğinde.' },
  onnumara: { ad: 'Klasik On Numara', mevki: ['OOS'], kisa: 'Topla çok buluşur; golden çok pas verir.' },
  yaratici: { ad: 'Yaratıcı Oyun Kurucu', mevki: ['OOS', 'OS', 'SLK', 'SGK'], kisa: 'Topla çok buluşur, çalım dener; asisti mevkisinin üst çeyreğinde.' },
  alan: { ad: 'Alan Koşucusu', mevki: ['OOS', 'OS'], kisa: 'Ceza alanına girip yakından şut çeker; orta saha olarak golü üst çeyrekte.' },
  heryer: { ad: 'Her Yerde Oynayan', mevki: ['OS', 'DOS'], kisa: 'Çok top kapar, oyundan az alınır; yüz maçtan çok, maç başına 80 dakikadan fazla oynadı.' },
  derin: { ad: 'Derin Oyun Kurucu', mevki: ['OS', 'DOS'], kisa: 'Geriden uzun topla oyunu açar; asisti mevkisinde yüksek.' },
  capa: { ad: 'Çapa', mevki: ['DOS'], kisa: 'Savunmanın önünde yerini korur.', veriYok: true },
  yikici: { ad: 'Yıkıcı', mevki: ['DOS', 'OS', 'STP'], kisa: 'Çok top kapar, çok faul yapar; kart sayısı mevkisinin en üst onda birinde.' },
  cikis: { ad: 'Çıkış Yapan Stoper', mevki: ['STP'], kisa: 'Topla daha çok buluşur, geriden uzun topla oyunu açar.' },
  ilericikan: { ad: 'İleri Çıkan Stoper', mevki: ['STP'], kisa: 'Duran toplarda gol tehdidi; golü stoperlerin en üst onda birinde.' },
  hucumbek: { ad: 'Hücum Beki', mevki: ['SGB', 'SLB'], kisa: 'Hücuma katılır, orta açar; asisti ya da golü bekler arasında yüksek.' },
  savunmabek: { ad: 'Savunma Beki', mevki: ['SGB', 'SLB'], kisa: 'Önce savunur, az faul yapar; kartı bekler arasında en azlardan.' },
  supurucu: { ad: 'Süpürücü Kaleci', mevki: ['KL'], kisa: 'Kalesinden çıkıp arkaya atılan topu keser.', veriYok: true },
  cizgikaleci: { ad: 'Çizgi Kalecisi', mevki: ['KL'], kisa: 'Çizgisinde kalır, refleksle kurtarır.', veriYok: true },
};
 
const veri = () => globalThis.DL_TARZ || null;
export function tarzYukle(j) { globalThis.DL_TARZ = j && Array.isArray(j.tarzlar) && j.oyuncu ? j : null; }
 
export function tarzKodu(oyuncu) {
  const v = veri(), i = v && oyuncu ? v.oyuncu[oyuncu.id] : undefined;
  const k = Number.isInteger(i) ? v.tarzlar[i] : null;
  return k && TARZLAR[k] ? k : null;
}
 
export function tarzAl(oyuncu, slot) {
  const k = tarzKodu(oyuncu); if (!k) return null; const t = TARZLAR[k], yer = slot || (oyuncu && oyuncu.mevki);
  return { kod: k, ad: t.ad, kisa: t.kisa, mevki: t.mevki.slice(), etkin: t.mevki.includes(yer) };
}



export const TARZ_ETKI = {
  avci:       { yer: [1.9, 1.35, .75, .45, .3], calim: .75, dok: .85, kap: .7 },
  hedef:      { yer: [1.5, 1.25, .8, .7, .5], kafa: 1.4, hava: 2.2, calim: .45, faul: 1.35 },
  geri:       { yer: [.6, .8, 1.1, 1.6, 1.5], dok: 1.45, calim: 1.2, hava: .6 },
  kesici:     { yer: [.6, .85, 1.1, 1.8, 1.7], calim: 1.6, orta: .45, kap: .8 },
  cizgi:      { yer: [.9, .8, 1.7, .7, .5], calim: 1.25, orta: 1.8, kenar: 1.5 },
  onnumara:   { yer: [.6, .9, .9, 1.4, 1.4], dok: 1.4, calim: 1.2, kap: .6, faul: .7 },
  yaratici:   { yer: [.7, .9, 1, 1.3, 1.3], dok: 1.25, calim: 1.3, orta: 1.25 },
  alan:       { yer: [1.6, 1.5, .9, .6, .4], calim: .8, dok: .9, kap: 1.15 },
  heryer:     { yer: [.9, 1, 1, 1.05, 1.1], kap: 1.3, dok: 1.15, cik: .4 },
  derin:      { yer: [.5, .7, .8, 1.4, 1.8], dok: 1.3, uzun: .14, calim: .55, kap: .9 },
  yikici:     { yer: [.8, .9, .9, 1.1, 1.3], kap: 1.5, faul: 1.6, calim: .55, dok: .85 },
  cikis:      { yer: [1, 1, 1, 1, 1], dok: 1.3, uzun: .14, kap: .85 },
  ilericikan: { yer: [1.6, 1.4, .7, .4, .3], duran: 1.7, kafa: 1.25, hava: 1.3 },
  hucumbek:   { yer: [.8, .9, 1.4, 1, .9], kenar: 1.6, orta: 1.35, calim: 1.5, kap: .75, dok: 1.1 },
  savunmabek: { yer: [1, 1, 1, 1, 1], kenar: .55, orta: .75, calim: .5, kap: 1.35, faul: .6 },
};
const BIR = Object.freeze({ kod: null, yer: null, kafa: 1, duran: 1, hava: 1, calim: 1, orta: 1, kenar: 1, dok: 1, uzun: 0, kap: 1, faul: 1, cik: 1 });
const katB = new Map();    
 
export function tarzKati(oyuncu, slot) {
  const k = tarzKodu(oyuncu); if (!k || !TARZ_ETKI[k]) return BIR; const yer = slot && YERLERI.has(slot) ? slot : oyuncu.mevki; if (!TARZLAR[k].mevki.includes(yer)) return BIR;
  let c = katB.get(k); if (!c) katB.set(k, c = Object.freeze(Object.assign({}, BIR, TARZ_ETKI[k], { kod: k }))); return c;
}
const YERLERI = new Set(['KL', 'SGB', 'STP', 'SLB', 'DOS', 'OS', 'OOS', 'SGK', 'SLK', 'SNT']);

 
const SOZ = [['calim', 'Sık çalım dener', 'Az çalım dener'], ['orta', 'Kenardan daha çok orta açar', 'Kenardan az orta açar'], ['kenar', 'Hücumda kenarda daha çok top alır', 'Hücumda kenarda az top alır'], ['kap', 'Daha çok top kapar', 'Az top kapar'],
  ['faul', 'Daha çok faul yapar', 'Az faul yapar'], ['dok', 'Topla daha çok buluşur', 'Topla daha az buluşur'], ['hava', 'Uzun topların adresi olur', 'Uzun toplarda az aranır'], ['kafa', 'Kafa vuruşuna daha çok çıkar', 'Kafa vuruşuna az çıkar'], ['duran', 'Duran toplarda daha çok şut çeker', 'Duran toplarda az şut çeker'], ['cik', 'Oyundan daha sık alınır', 'Oyundan daha az alınır']];
const etkiB = new Map();
function etkiler(k) {
  if (etkiB.has(k)) return etkiB.get(k); const e = Object.assign({}, BIR, TARZ_ETKI[k]), l = [];
  { const [a, m, y, d, u] = e.yer, dis = (d + u) / 2 / ((a + m + y) / 3); if (y >= 1.5 && y >= Math.max(a, m, d, u)) l.push({ alan: 'yer', kat: y, yazi: 'Şutunu daha çok dar açıdan çeker' }); else if (dis >= 1.25) l.push({ alan: 'yer', kat: Math.round(dis * 100) / 100, yazi: 'Şutunu daha çok ceza sahası dışından çeker' }); else if (dis <= .75) l.push({ alan: 'yer', kat: Math.round(dis * 100) / 100, yazi: 'Şutunu daha çok kaleye yakından çeker' }); }
  if (e.uzun > 0) l.push({ alan: 'uzun', kat: e.uzun, yazi: 'Uzun topla oyunun yönünü değiştirir' });
  for (const [a, ust, alt] of SOZ) if (e[a] >= 1.2) l.push({ alan: a, kat: e[a], yazi: ust }); else if (e[a] <= .8) l.push({ alan: a, kat: e[a], yazi: alt });
  const uz = x => (x.alan === 'uzun' ? 3 : (x.kat > 1 || x.alan === 'yer' ? 1 : 0) + Math.abs(Math.log(x.kat)) / 3); l.sort((x, y) => uz(y) - uz(x));     etkiB.set(k, l); return l;
}


export function tarzEtkisi(oyuncu, secenek) {
  const { slot, acik = true } = secenek || {}, k = tarzKodu(oyuncu); if (!k || !TARZ_ETKI[k]) return null;
  const yerinde = tarzKati(oyuncu, slot).kod === k, l = yerinde && acik ? etkiler(k).map(x => Object.assign({}, x)) : [];
  const neden = !acik ? 'Tarzı maça yeni sezonda yansır.' : !yerinde ? 'Bu yerde tarzı maça yansımaz.' : '';
  const ilk = l.slice(0, 3).map((x, i) => (i ? x.yazi.charAt(0).toLocaleLowerCase('tr-TR') + x.yazi.slice(1) : x.yazi));
  return { kod: k, ad: TARZLAR[k].ad, etkin: yerinde && acik, neden, etkiler: l, metin: ilk.length ? ilk.join(', ') + '.' : neden };
}

 
export function oyuncuTarziSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) });
  const once = globalThis.DL_TARZ, MEVKI = ['KL', 'SGB', 'STP', 'SLB', 'DOS', 'OS', 'OOS', 'SGK', 'SLK', 'SNT'], K = Object.keys(TARZLAR);
  try {
    t('19 tarz, 4\u00fc verisiz', K.length === 19 && K.filter(k => TARZLAR[k].veriYok).length === 4);
    t('her tarzın mevkileri geçerli', K.every(k => TARZLAR[k].mevki.length && TARZLAR[k].mevki.every(m => MEVKI.includes(m))));
    tarzYukle(null);
    t('veri yokken kimsenin tarzı yok', tarzKodu({ id: 'x' }) === null && tarzAl({ id: 'x' }) === null);
    tarzYukle({ tarzlar: ['avci', 'derin', 'uydurma'], oyuncu: { a: 0, b: 1, c: 2 } });
    t('kayıtlı tarz okunur', tarzKodu({ id: 'a' }) === 'avci' && tarzAl({ id: 'b', mevki: 'DOS' }).ad === 'Derin Oyun Kurucu');
    t('listede olmayan kod yok sayılır', tarzKodu({ id: 'c' }) === null && tarzKodu({ id: 'z' }) === null);
    t('kendi yerinde etkin, başka yerde sönük', tarzAl({ id: 'a', mevki: 'SNT' }).etkin === true && tarzAl({ id: 'a', mevki: 'SNT' }, 'SGB').etkin === false && tarzAl({ id: 'b', mevki: 'OS' }, 'DOS').etkin === true);
     
    t('atanan her tarzın motorda karşılığı var; verisiz dördünün yok', K.every(k => !!TARZ_ETKI[k] === !TARZLAR[k].veriYok));
    t('tarzı olmayan ve yeri uymayan oyuncuda bütün çarpanlar tam 1', [tarzKati({ id: 'z', mevki: 'SNT' }), tarzKati({ id: 'a', mevki: 'SNT' }, 'SGB')].every(w => w.yer === null && w.uzun === 0 && ['kafa', 'duran', 'hava', 'calim', 'orta', 'kenar', 'dok', 'kap', 'faul', 'cik'].every(x => w[x] === 1)));
    t('ekran sözü motorun tablosundan: her söz 1 olmayan bir çarpana dayanır, metin dolu', Object.keys(TARZ_ETKI).every(k => { const l = etkiler(k); return l.length && l.every(x => x.yazi && (x.alan === 'yer' ? true : x.alan === 'uzun' ? TARZ_ETKI[k].uzun > 0 : TARZ_ETKI[k][x.alan] === x.kat)); }));
    t('tarzEtkisi: veri yoksa null; eski kuralla oynanan ligde etkisi var demez', tarzEtkisi({ id: 'z', mevki: 'SNT' }) === null && tarzEtkisi({ id: 'a', mevki: 'SNT' }).etkin === true && tarzEtkisi({ id: 'a', mevki: 'SNT' }, { acik: false }).etkiler.length === 0 && /yeni sezonda/.test(tarzEtkisi({ id: 'a', mevki: 'SNT' }, { acik: false }).metin), tarzEtkisi({ id: 'a', mevki: 'SNT' }).metin);
    t('bozuk dosya reddedilir', (tarzYukle({ tarzlar: 'x' }), globalThis.DL_TARZ === null));
  } finally { globalThis.DL_TARZ = once; }
  t('sınama yüklü veriyi bozmadı', globalThis.DL_TARZ === once);
  return s;
}
