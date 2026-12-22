/* OYUN STILI (15 Ara 2026, Kaynasma satir 4): dort kol (savunma hatti, pres, genislik, pas) + top rakipteyken alinan dizilis.
   TEK KAPI: mac motoru (motor2-kopru.js) ve taktik ekrani AYNI sayilari buradan okur. takim.oyunStili yoksa hicbir yol degismez (zar cekmez).
   Butun katsayilar KARARDIR (gercek olcum degil); denge tasarim-7/olcum/stil.py ile olculur: esit kadroda hicbir stil %55'ten cok kazanmaz.
   Dil: a = kendi gol hizi, b = rakibin gol hizi; ikisi de logaritmik (0,05 ~ %5). */
export const KOLLAR = [
  { kod: 'hat', ad: 'Savunma hattı', uc: ['Derin', 'Önde'], ara: ['Çok derin', 'Derin', 'Orta', 'Önde', 'Çok önde'] },
  { kod: 'pres', ad: 'Pres', uc: ['Bekle', 'Bas'], ara: ['Kendi sahanda bekle', 'Az pres', 'Orta', 'Çok pres', 'Her yerde bas'] },
  { kod: 'genislik', ad: 'Hücum genişliği', uc: ['Dar', 'Geniş'], ara: ['Çok dar', 'Dar', 'Orta', 'Geniş', 'Çok geniş'] },
  { kod: 'tempo', ad: 'Pas', uc: ['Sabırlı', 'Doğrudan'], ara: ['Çok sabırlı', 'Sabırlı', 'Karışık', 'Doğrudan', 'Çok doğrudan'] },
];
export const STILLER = {
  topa: { ad: 'Topa sahip ol', kisa: 'Pas yap, oyunu yönet', kol: { hat: 1, pres: 1, genislik: 1, tempo: -2 } },
  pres: { ad: 'Yüksek pres', kisa: 'Rakip sahada top kap', kol: { hat: 2, pres: 2, genislik: 0, tempo: 1 } },
  hizli: { ad: 'Hızlı hücum', kisa: 'Bekle, kap, hızlı çık', kol: { hat: -1, pres: -1, genislik: 0, tempo: 2 } },
  kanat: { ad: 'Kanat oyunu', kisa: 'Genişle, orta yap', kol: { hat: 0, pres: 0, genislik: 2, tempo: 1 } },
  savun: { ad: 'Sağlam savunma', kisa: 'Kapan, boşluk verme', kol: { hat: -2, pres: -2, genislik: -1, tempo: 0 } },
};
export const BOS_KOL = { hat: 0, pres: 0, genislik: 0, tempo: 0 };
const kirp = (v, a, b) => Math.max(a, Math.min(b, v)), art = v => Math.max(0, v), eks = v => Math.max(0, -v);
export const kolTemizle = k => Object.fromEntries(KOLLAR.map(x => [x.kod, kirp(Math.round(Number(k && k[x.kod]) || 0), -2, 2)]));
/** Kollar hangi karta esit? Degilse null (ince ayar yapilmis). */
export const stilKodu = k => Object.keys(STILLER).find(s => KOLLAR.every(x => STILLER[s].kol[x.kod] === (k ? k[x.kod] : 0))) || null;

/* ---- TOP RAKIPTEYKEN DIZILIS ---- */
const sira = (n, y, xler) => xler.map(x => ({ x, y }));
export const SAVUNMA = {
  '4-5-1': { hat: [4, 5, 1], yer: [...sira(4, 79, [17, 38, 62, 83]), ...sira(5, 63, [12, 31, 50, 69, 88]), ...sira(1, 42, [50])] },
  '4-4-2': { hat: [4, 4, 2], yer: [...sira(4, 78, [17, 38, 62, 83]), ...sira(4, 61, [14, 38, 62, 86]), ...sira(2, 42, [39, 61])] },
  '4-3-3': { hat: [4, 3, 3], yer: [...sira(4, 76, [17, 38, 62, 83]), ...sira(3, 59, [28, 50, 72]), ...sira(3, 40, [22, 50, 78])] },
  '5-4-1': { hat: [5, 4, 1], yer: [...sira(5, 80, [10, 30, 50, 70, 90]), ...sira(4, 64, [17, 39, 61, 83]), ...sira(1, 43, [50])] },
  '5-3-2': { hat: [5, 3, 2], yer: [...sira(5, 79, [10, 30, 50, 70, 90]), ...sira(3, 62, [28, 50, 72]), ...sira(2, 42, [39, 61])] },
  '3-4-3': { hat: [3, 4, 3], yer: [...sira(3, 77, [28, 50, 72]), ...sira(4, 60, [12, 38, 62, 88]), ...sira(3, 40, [22, 50, 78])] },
};
export const TIPLER = { kapali: { ad: 'Kapalı', a: -.05, b: -.07 }, dengeli: { ad: 'Dengeli', a: 0, b: 0 }, onde: { ad: 'Önde bas', a: .05, b: .05 } };
const DORTLU = { kapali: '4-5-1', dengeli: '4-4-2', onde: '4-3-3' }, BESLI = { kapali: '5-4-1', dengeli: '5-3-2', onde: '3-4-3' };
/** Hucum dizilisine uc oneri: arkadaki savunmaci sayisi korunur. */
export const savunmaOnerileri = diz => (/^4/.test(String(diz)) ? DORTLU : BESLI);
/** Saha oyunculari savunma dizilisine iner: en geridekiler savunma cizgisi, sonra orta; her cizgi soldan saga. bekler once iner (uclu savunmada kanat bekleri cizgiye katilir). xi: [{x, y, kaleci, ad?}] -> ayni sirada [{x, y, sira}] */
export function savunmayaDiz(xi, kod) {
  const d = SAVUNMA[kod] || SAVUNMA['4-4-2'], o = xi.map((s, i) => ({ i, x: s.x, y: s.y + (/^S[LG]B$/.test(s.ad || '') ? 10 : 0) })).filter(s => !xi[s.i].kaleci).sort((a, b) => b.y - a.y || a.x - b.x), out = xi.map(s => ({ x: s.x, y: s.y, sira: 0 }));
  let n = 0; d.hat.forEach((adet, h) => { o.slice(n, n + adet).sort((a, b) => a.x - b.x).forEach((s, j) => { const y = d.yer[n + j]; out[s.i] = { x: y.x, y: y.y, sira: h + 1 }; }); n += adet; }); return out;
}

/* ---- KADRO UYUMU: oyuncu KENDI SEVIYESINE gore ozellik profiliyle olculur; guclu takim her stile uymasin, zayif takim hicbirine uymamasin ---- */
const GRUP = { STP: 'STP', SLB: 'BEK', SGB: 'BEK', DOS: 'OS', OS: 'OS', OOS: 'OOS', SLK: 'KAN', SGK: 'KAN', SNT: 'SNT' };
export const ALAN_AD = { hucum: 'hücum', orta: 'pas', defans: 'savunma', hiz: 'hız' };
const ISTER = { /* kolun yonu + mevki grubu -> aranan ozellik */
  'pres+': { STP: 'hiz', BEK: 'hiz', OS: 'defans', OOS: 'hiz', KAN: 'hiz', SNT: 'hiz' }, 'pres-': { STP: 'defans', BEK: 'defans', OS: 'defans', OOS: 'orta', KAN: 'defans', SNT: 'hucum' },
  'hat+': { STP: 'hiz', BEK: 'hiz', OS: 'orta' }, 'hat-': { STP: 'defans', BEK: 'defans', OS: 'defans' },
  'tempo+': { OS: 'hucum', OOS: 'hiz', KAN: 'hiz', SNT: 'hiz' }, 'tempo-': { STP: 'orta', BEK: 'orta', OS: 'orta', OOS: 'orta', KAN: 'orta', SNT: 'orta' },
  'genislik+': { BEK: 'hiz', OS: 'orta', KAN: 'orta', SNT: 'hucum' }, 'genislik-': { OS: 'orta', OOS: 'hucum', KAN: 'hucum', SNT: 'hucum' },
};
const ham = (o, al) => (Number(o[al]) || 0) - (Number(o.reyting) || 0);
/** Ligin olcusu: her mevki grubunda (ozellik - reyting) ortalamasi ve sapmasi. oyuncular: butun takimlarin ilk on birleri */
export function stilOlcusu(oyuncular) {
  const T = {}; for (const o of oyuncular || []) { const g = GRUP[o && o.mevki]; if (g) (T[g] = T[g] || []).push(o); }
  return Object.fromEntries(Object.entries(T).map(([g, L]) => [g, Object.fromEntries(Object.keys(ALAN_AD).map(al => { const v = L.map(o => ham(o, al)), ort = v.reduce((a, b) => a + b, 0) / v.length; return [al, { ort, sap: Math.max(1, Math.sqrt(v.reduce((a, b) => a + (b - ort) ** 2, 0) / v.length)) }]; }))]));
}
/** Bir oyuncunun stile uyumu: {puan, al} (al: en cok aranan ozellik). puan >= 0 uyuyor. Kol ortadaysa null. */
export function oyuncuUyumu(o, kol, olcu) {
  const g = GRUP[o && o.mevki], q = g && olcu && olcu[g]; if (!q) return null; let t = 0, w = 0; const pay = {};
  for (const x of KOLLAR) { const v = kol[x.kod], al = v && ISTER[x.kod + (v > 0 ? '+' : '-')][g]; if (!al) continue; const k = Math.abs(v); t += k * (ham(o, al) - q[al].ort) / q[al].sap; w += k; pay[al] = (pay[al] || 0) + k; }
  return w ? { puan: t / w, al: Object.keys(pay).sort((a, b) => pay[b] - pay[a])[0] } : null;
}
/** Takimin uyumu: {n, toplam, pay}: n = uyan oyuncu, pay -1..1 (motorun kullandigi). liste: ilk on bir */
export function takimUyumu(liste, kol, olcu) {
  const L = (liste || []).filter(o => o && o.mevki !== 'KL').map(o => ({ o, u: oyuncuUyumu(o, kol, olcu) })), v = L.filter(x => x.u), n = L.filter(x => !x.u || x.u.puan >= 0).length; /* ozel bir sey istenmeyen oyuncu uyar */
  if (!v.length) return { n: L.length, toplam: L.length, pay: 0, oyuncular: L }; return { n, toplam: L.length, pay: kirp((n - L.length / 2) / (L.length / 2), -1, 1), oyuncular: L };
}
/** Yapay kulubun stili: kadrosuna en cok uyan kart; esitlikte tohum secer. */
export function yapayStil(liste, olcu, tohum) {
  let h = 2166136261; for (const c of String(tohum)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const K = Object.keys(STILLER), i0 = (h >>> 0) % K.length;
  let en = null; for (let i = 0; i < K.length; i++) { const k = K[(i0 + i) % K.length], u = takimUyumu(liste, STILLER[k].kol, olcu), p = u.oyuncular.reduce((a, x) => a + (x.u ? x.u.puan : 0), 0); if (!en || u.n > en.u.n || (u.n === en.u.n && p > en.p + 1e-9)) en = { k, u, p }; }
  return Object.assign({}, STILLER[en.k].kol, { tip: 'dengeli', kod: en.k, uyum: en.u.pay, n: en.u.n });
}

/* ---- ETKI ---- */
const GEC_PAY = .38; /* 65. dakikadan sonrasina dusen gol beklentisi payi (motor-2 zaman egimiyle) */
const E = { hat: .032, pres: .022, tempo: .014, genislik: .012, presKapma: .02, gec: .07, ters: .05, uyumA: .05, uyumB: .03 };
/** Takimin kendi seciminden gelen terimler: [{kod, a, b, gec?}] */
export function kendiTerimleri(s) {
  const L = [], koy = (kod, a, b, ek) => { if (Math.abs(a) > 1e-9 || Math.abs(b) > 1e-9) L.push(Object.assign({ kod, a, b }, ek)); };
  koy(s.hat > 0 ? 'hatOn' : 'hatGeri', E.hat * s.hat, E.hat * s.hat); koy(s.pres > 0 ? 'presCok' : 'presAz', E.pres * s.pres, E.pres * s.pres); koy(s.tempo > 0 ? 'dogrudan' : 'sabirli', E.tempo * s.tempo, E.tempo * s.tempo); koy(s.genislik > 0 ? 'genis' : 'dar', E.genislik * s.genislik, E.genislik * s.genislik);
  koy('kapma', E.presKapma * art(s.pres), 0); koy('yorulma', 0, E.gec * art(s.pres) * GEC_PAY, { gec: E.gec * art(s.pres) });
  if (s.hat * s.pres < 0) { const c = E.ters * Math.abs(s.hat * s.pres); koy(s.pres > 0 ? 'tersOrta' : 'tersArka', -.4 * c, c, { ters: true }); }
  const t = TIPLER[s.tip] || TIPLER.dengeli; koy(s.tip === 'onde' ? 'savOnde' : 'savKapali', t.a, t.b);
  const g = Math.min(1, KOLLAR.reduce((x, k) => x + Math.abs(s[k.kod] || 0), 0) / 4), u = (Number(s.uyum) || 0) * g; koy(u > 0 ? 'uyumIyi' : 'uyumKotu', E.uyumA * u, -E.uyumB * u); return L;
}
/** x'in hucumu y'nin oyununa carpinca x'in gol hizi: [{kod, a}] */
export function eslesme(x, y) {
  const L = [], koy = (kod, a) => { if (Math.abs(a) > 1e-9) L.push({ kod, a }); };
  koy('arkayaKosu', .02 * art(x.tempo) * art(y.hat)); koy('boslukYok', -.02 * art(x.tempo) * eks(y.hat)); koy('ortaDerine', .02 * art(x.genislik) * eks(y.hat)); koy('presSabirliya', .015 * art(x.pres) * eks(y.tempo)); koy('kanatArkasi', .015 * art(x.tempo) * art(y.genislik)); koy('topYok', -.02 * art(x.tempo) * eks(y.tempo)); return L;
}
const BOS = Object.assign({}, BOS_KOL, { tip: 'dengeli', uyum: 0 });
/** Iki takimin stili -> motorun carpanlari. Taraf: {gol, pas, orta, uzun, yor, gec}. gol butun macin ortalamasidir; gec 65. dakikadan sonra RAKIBIN gol hizina biner (gol icinde payi duser). */
export function stilKati(ev, dep) {
  const T = [ev || BOS, dep || BOS].map(s => Object.assign({}, BOS, s, kolTemizle(s))), K = T.map(kendiTerimleri), top = (l, al) => l.reduce((a, t) => a + t[al], 0);
  return [0, 1].map(i => { const x = T[i], y = T[1 - i], o = K[1 - i], gec = o.reduce((a, t) => a + (t.gec || 0), 0);
    return { gol: Math.exp(top(K[i], 'a') + top(o, 'b') + top(eslesme(x, y), 'a')), gecYed: gec, pas: Math.exp(-.17 * x.tempo - .05 * y.pres), orta: 1 + .45 * x.genislik, en: 1 + .2 * x.genislik, uzun: kirp(1 + .2 * x.tempo, .5, 1.5), yor: 1 + .08 * x.pres }; });
}
/** 65. dakika sonrasi carpani ve oncesi: ortalamasi 1 kalir (beklenen gol ekranda ne yaziyorsa motorda da o). */
export const gecKati = gec => { const g = Math.exp(Number(gec) || 0), o = 1 / (1 - GEC_PAY + GEC_PAY * g); return [o, g * o]; };
export const GEC_DK = 65;
/** Motorun cezalandirdigi iki yanlis bilesim, baska uyari yok. */
export const uyari = s => (s.hat * s.pres < 0 ? (s.pres > 0 ? { kod: 'tersOrta', yazi: 'Hücumcular basıyor ama savunma geride: orta saha boş kalır.' } : { kod: 'tersArka', yazi: 'Savunma önde ama kimse basmıyor: rakip arkaya rahat top atar.' }) : null);

const YAZI = { /* terim -> [bize iyi yani, bize kotu yani]; sayi etkinin kendisinden yazilir */
  hatOn: ['Rakip kaleye yakın oynarız', 'Savunmanın arkasında boşluk kalır'], hatGeri: ['Kalemizin önü kalabalık', 'Rakip kaleye uzak kalırız'],
  presCok: ['Oyunu rakip sahada tutarız', 'Pres aşılırsa açık kalırız'], presAz: ['Yerimizi bozmadan savunuruz', 'Topu geç kazanırız'],
  dogrudan: ['Boşluğa çabuk gideriz', 'Topu daha sık kaybederiz'], sabirli: ['Top bizdeyken rakip gol atamaz', 'Hücumlarımız yavaş kurulur'],
  genis: ['Sahayı açar, alan buluruz', 'Ortada boşluk bırakırız'], dar: ['Ortayı kapatırız', 'Kanatlardan az geliriz'],
  kapma: ['Önde top kaparız', ''], yorulma: ['', '65. dakikadan sonra yoruluruz'], tersOrta: ['', 'Pres ile savunma hattı birbirinden kopuk'], tersArka: ['', 'Önde duran savunmanın önünde pres yok'],
  savKapali: ['Savunmada bir kişi fazlayız', 'Önde tek kişi kalır'], savOnde: ['Önde üç kişi kalır', 'Arkada bir kişi eksiğiz'], uyumIyi: ['Kadro bu oyuna uygun', ''], uyumKotu: ['', 'Kadro bu oyuna uygun değil'],
  arkayaKosu: ['Önde duran savunmalarının arkasına koşarız', 'Arkamızdaki boşluğa doğrudan top atarlar'], boslukYok: ['Derin savunmamız hızlı hücumlarına yer bırakmaz', 'Derin savunmaları hızlı hücumumuza yer bırakmaz'],
  ortaDerine: ['Derin savunmalarına kanattan orta yaparız', 'Derin savunmamıza kanattan orta yaparlar'], presSabirliya: ['Paslaşırken onları sıkıştırırız', 'Paslaşırken bizi sıkıştırırlar'], kanatArkasi: ['Açılan kanatlarının arkasına çıkarız', 'Açılan kanatlarımızın arkasına çıkarlar'], topYok: ['Topu onlara az veririz', 'Topu bize az verirler'],
};
/** Taktik ozeti: motorun carpanlarindan en cok uc guclu, uc zayif cumle. Olmayan yazilmaz. [{yazi, oran, hedef: 'at'|'ye'}] oran yuzde. */
export function stilOzeti(ben, rakip) {
  const x = Object.assign({}, BOS, ben), y = Object.assign({}, BOS, rakip), iyi = [], kotu = [], yz = v => Math.round((Math.exp(v) - 1) * 1000) / 10, koy = (kod, v, hedef) => { if (Math.abs(v) < .0045) return; const g = hedef === 'at' ? v > 0 : v < 0, yazi = YAZI[kod][g ? 0 : 1]; if (yazi) (g ? iyi : kotu).push({ kod, yazi, oran: yz(v), hedef, b: Math.abs(v) }); };
  for (const t of kendiTerimleri(x)) { koy(t.kod, t.a, 'at'); koy(t.kod, t.b, 'ye'); } for (const t of eslesme(x, y)) koy(t.kod, t.a, 'at'); for (const t of eslesme(y, x)) koy(t.kod, t.a, 'ye');
  const sec = L => { const g = new Set(); return L.sort((a, b) => b.b - a.b).filter(t => !g.has(t.kod) && g.add(t.kod)).slice(0, 3); }; return { iyi: sec(iyi), kotu: sec(kotu) };
}

export function oyunStiliSinamasi() {
  const s = [], ok = (ad, k, n) => s.push({ ad, gecti: !!k, not: String(n == null ? '' : n) }), yk = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  ok('stil yoksa bütün çarpanlar tam 1', stilKati(null, null).every(x => x.gol === 1 && x.pas === 1 && x.orta === 1 && x.uzun === 1 && x.yor === 1 && x.gecYed === 0), JSON.stringify(stilKati()));
  { let n = 0, kotu = []; for (let h = -2; h <= 2; h++) for (let p = -2; p <= 2; p++) for (let g = -2; g <= 2; g++) for (let t = -2; t <= 2; t++) { const k = { hat: h, pres: p, genislik: g, tempo: t }, u = uyari(k), bek = (p > 0 && h < 0) || (p < 0 && h > 0), ceza = kendiTerimleri(k).some(x => x.ters); n++; if (!!u !== bek || ceza !== bek) kotu.push([h, p, g, t]); } ok('uyarı yalnız iki ters bileşimde çıkar ve motor yalnız onları cezalandırır (625 ayar)', n === 625 && !kotu.length, JSON.stringify(kotu.slice(0, 4))); }
  ok('beş kartın hiçbiri uyarı vermez; kart kolları kendi koduna döner', Object.entries(STILLER).every(([k, v]) => !uyari(v.kol) && stilKodu(v.kol) === k) && stilKodu({ hat: 1, pres: 0, genislik: 0, tempo: 0 }) === null && stilKodu(BOS_KOL) === null);
  ok('bozuk kol temizlenir: sayı değilse 0, sınır -2..2', JSON.stringify(kolTemizle({ hat: 9, pres: 'x', tempo: -7.2 })) === JSON.stringify({ hat: 2, pres: 0, genislik: 0, tempo: -2 }), JSON.stringify(kolTemizle({ hat: 9, pres: 'x', tempo: -7.2 })));
  { const A = { hat: 2, pres: 1, genislik: -1, tempo: 2, tip: 'onde', uyum: .6 }, B = { hat: -1, pres: 2, genislik: 2, tempo: -2, tip: 'kapali', uyum: -.4 }, p = stilKati(A, B), q = stilKati(B, A); ok('taraf değişince çarpanlar yer değiştirir', yk(p[0].gol, q[1].gol) && yk(p[1].gol, q[0].gol) && yk(p[0].pas, q[1].pas), p.map(x => x.gol.toFixed(4)).join()); }
  { const g = gecKati(.14), o = g[0] * (1 - GEC_PAY) + g[1] * GEC_PAY; ok('geç dakika yorgunluğu toplamı değiştirmez, yalnız sona kaydırır', yk(o, 1) && g[1] > g[0] && gecKati(0)[0] === 1 && gecKati(0)[1] === 1, g.join()); }
  for (const d of ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '5-3-2', '3-4-3']) { const o = savunmaOnerileri(d); if (Object.values(o).some(k => !SAVUNMA[k] || SAVUNMA[k].hat.reduce((a, b) => a + b, 0) !== 10 || SAVUNMA[k].yer.length !== 10) || new Set(Object.values(o)).size !== 3) ok('savunma önerisi bozuk ' + d, false); }
  { const xi = [[50, 92, 1], [15, 73], [38, 77], [62, 77], [85, 73], [37, 61], [63, 61], [18, 39], [50, 37], [82, 39], [50, 18]].map(([x, y, k]) => ({ x, y, kaleci: !!k })), r = savunmayaDiz(xi, '4-4-2'), z = savunmayaDiz(xi, '4-5-1'); ok('4-2-3-1 savunmada 4-4-2 olur: on kişi on ayrı yere iner, kaleci ve bekler yerinde, kanatlar ortaya', new Set(r.slice(1).map(p => p.x + ',' + p.y)).size === 10 && r[0].sira === 0 && r[1].x === 17 && r[4].x === 83 && r[7].sira === 2 && r[7].x === 14 && r[9].x === 86 && r[10].sira === 3 && r.filter(p => p.sira === 3).length === 2 && z.filter(p => p.sira === 3).length === 1, JSON.stringify(r)); }
  { const u = [['KL', 50, 92], ['STP', 30, 77], ['STP', 50, 79], ['STP', 70, 77], ['SLB', 11, 55], ['OS', 33, 54], ['DOS', 50, 59], ['OOS', 67, 54], ['SGB', 89, 55], ['SNT', 38, 24], ['SNT', 62, 24]].map(([ad, x, y]) => ({ ad, x, y, kaleci: ad === 'KL' })), r = savunmayaDiz(u, '5-4-1'); ok('3-5-2 savunmada 5-4-1 olur: kanat bekleri iki uçta beşli çizgiye iner', r[4].sira === 1 && r[4].x === 10 && r[8].sira === 1 && r[8].x === 90 && r[6].sira === 2, JSON.stringify(r)); }
  { const K = stilKati({ ...BOS_KOL, tip: 'kapali' }, null), O = stilKati({ ...BOS_KOL, tip: 'onde' }, null); ok('savunma dizilişi iki yanlı: kapalı az yer az atar, önde çok atar çok yer', K[0].gol < 1 && K[1].gol < 1 && O[0].gol > 1 && O[1].gol > 1); }
  const oy = (mevki, o) => Object.assign({ mevki, reyting: 70, hucum: 70, orta: 70, defans: 70, hiz: 70 }, o), M = ['KL', 'SLB', 'STP', 'STP', 'SGB', 'DOS', 'OS', 'SLK', 'OOS', 'SGK', 'SNT'], lig = [].concat(...[-6, -2, 2, 6].map(f => M.map(m => oy(m, { hiz: 70 + f, orta: 70 - f, defans: 70 + f / 2, hucum: 70 + f / 3 })))), ol = stilOlcusu(lig);
  { const hizli = M.map(m => oy(m, { hiz: 80, orta: 62 })), pasci = M.map(m => oy(m, { hiz: 62, orta: 80, defans: 64, hucum: 64 })), a = takimUyumu(hizli, STILLER.pres.kol, ol), b = takimUyumu(pasci, STILLER.pres.kol, ol), c = takimUyumu(pasci, STILLER.topa.kol, ol); ok('uyum: hızlı kadro prese, pasçı kadro topa uyar; kaleci sayılmaz', a.toplam === 10 && a.n > 7 && b.n < 5 && c.n >= 7 && a.pay > 0 && b.pay < 0, [a.n, b.n, c.n].join()); ok('yapay kulüp kadrosuna uyan kartı seçer ve aynı tohumda değişmez', ['pres', 'hizli'].includes(yapayStil(hizli, ol, 'k1').kod) && yapayStil(pasci, ol, 'k1').kod === 'topa' && yapayStil(hizli, ol, 'z').kod === yapayStil(hizli, ol, 'z').kod, yapayStil(hizli, ol, 'k1').kod + ' ' + yapayStil(pasci, ol, 'k1').kod); }
  { const u = takimUyumu(M.map(m => oy(m, { reyting: 90, hucum: 90, orta: 90, defans: 90, hiz: 90 })), STILLER.pres.kol, ol), z = takimUyumu(M.map(m => oy(m, { reyting: 55, hucum: 55, orta: 55, defans: 55, hiz: 55 })), STILLER.pres.kol, ol); ok('uyum seviyeye değil profile bakar: düz 90 ile düz 55 aynı sayıda', u.n === z.n, u.n + ' ' + z.n); ok('kollar ortadayken herkes uyar ve etkisi yok', takimUyumu(lig.slice(0, 11), BOS_KOL, ol).pay === 0 && takimUyumu(lig.slice(0, 11), BOS_KOL, ol).n === 10); }
  { let bos = []; for (const [k, v] of Object.entries(STILLER)) for (const [k2, v2] of Object.entries(STILLER)) { const z = stilOzeti({ ...v.kol, uyum: .2 }, v2.kol); if (z.iyi.length < 3 || z.kotu.length < 2 || [...z.iyi, ...z.kotu].some(t => !t.yazi || !Number.isFinite(t.oran) || t.yazi.includes("'"))) bos.push(k + '-' + k2 + ':' + z.iyi.length + '/' + z.kotu.length); } ok('özet: her eşleşmede 3 güçlü, en az 2 zayıf cümle; sayısı var', !bos.length, bos.join(' ')); }
  { const x = { ...STILLER.pres.kol, uyum: .4, tip: 'onde' }, y = { ...STILLER.hizli.kol, uyum: -.2, tip: 'dengeli' }, k = stilKati(x, y), t = kendiTerimleri(x).reduce((a, q) => a + q.a, 0) + kendiTerimleri(y).reduce((a, q) => a + q.b, 0) + eslesme(x, y).reduce((a, q) => a + q.a, 0); ok('ekran terimlerinin toplamı motorun çarpanı', yk(Math.log(k[0].gol), t), Math.log(k[0].gol) + ' ' + t); }
  return s;
}
