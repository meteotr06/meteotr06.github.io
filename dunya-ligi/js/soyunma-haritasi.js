/* ══════════════════════════════════════════════════════════════════
   SOYUNMA ODASI HARITASI — 26 Kasim 2026 (DERINLIK-PLANI Sira 9; G-260 O3, O5)

   NEDEN: Kulup bir insan toplulugu; eski dost giderse boslugu gorunmeli.
   Uc GERCEK eksen (uyruk DEGIL: kadrolarin %63,5inde oyuncu kulubunde
   uyrugunun tek temsilcisi, olculdu):
     kidem       : kulupte kacinci sezon (kayit tohumu oyuncu.ks + katildigiSezon);
                   tohumdan once gelen ve bilinmeyen oyuncu icin UYDURULMAZ.
     yas kusagi  : 22 ve alti · 23-29 · 30 ve ustu [KARAR].
     ortaklik    : bu sezon birlikte ilk 11e cikma sayisi (mac kayitlarindan).
   Kaptan yok, kisilik etiketi yok. Motor etkisi 0, lige hicbir sey YAZMAZ.
   ══════════════════════════════════════════════════════════════════ */
import { kadrodaKacSezon } from './kulup-tarihi.js?v=1797931339';

export const HARITA_AYAR = { kusakSiniri: [22, 29], kusakAdi: ['genç', 'orta', 'deneyimli'] };

/** 0 genc, 1 orta, 2 deneyimli; yas bilinmiyorsa null. */
export function kusak(yas) {
  const y = Number(yas); if (!Number.isFinite(y) || y <= 0) return null;
  const s = HARITA_AYAR.kusakSiniri; return y <= s[0] ? 0 : y <= s[1] ? 1 : 2;
}
/** Kulupte kacinci sezonu (1 = ilk). Bilinmiyorsa null. */
export function kidem(lig, oyuncu, takimId) {
  if (!oyuncu) return null;
  if (oyuncu.katildigiSezon && oyuncu.katildigiSezon === ((lig && lig.sezon) || null)) return 1;   // bu sezon geldi
  const n = kadrodaKacSezon(oyuncu, takimId); if (n !== null) return n + 1;                        // tamamlanan sezon + bu sezon
  if (!((lig && lig.sezonArsivi) || []).length) return 1;                                          // lig ilk sezonunda: herkes ilk sezonunda
  return null;
}

/** Haritanin verisi; takim yoksa null. */
export function soyunmaHaritasi(lig, takimId) {
  const t = ((lig && lig.takimlar) || []).find(x => x && x.id === takimId); if (!t) return null;
  const kadro = (t.kadro || []).filter(o => o && o.id), ids = new Set(kadro.map(o => o.id)), ad = new Map(kadro.map(o => [o.id, o.ad || o.id]));
  const kusaklar = [0, 0, 0]; let yasYok = 0;
  for (const o of kadro) { const k = kusak(o.yas); if (k === null) yasYok++; else kusaklar[k]++; }
  const kidemler = kadro.map(o => ({ id: o.id, ad: o.ad || o.id, sezon: kidem(lig, o, takimId) }));
  /* Ortaklik: bu sezon ayni macta ilk 11 (yalniz bugun kadroda olanlar). */
  const ilk = new Map(), cift = new Map();
  for (const m of (lig.sonuclar || [])) {
    if (!m || (m.ev !== takimId && m.dep !== takimId)) continue;
    const on = [...new Set((m.ev === takimId ? m.evOnbirId : m.depOnbirId) || [])].filter(id => ids.has(id)).sort();
    for (const a of on) ilk.set(a, (ilk.get(a) || 0) + 1);
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const k = on[i] + '|' + on[j]; cift.set(k, (cift.get(k) || 0) + 1); }
  }
  let ortak = null;
  for (const [k, n] of cift) if (!ortak || n > ortak.n || (n === ortak.n && k < ortak.k)) ortak = { k, n };
  const ortaklik = ortak ? { a: ad.get(ortak.k.split('|')[0]), b: ad.get(ortak.k.split('|')[1]), n: ortak.n } : null;
  const onculer = kidemler.filter(x => x.sezon !== null && x.sezon >= 2).map(x => Object.assign(x, { mac: ilk.get(x.id) || 0 }))
    .sort((x, y) => y.sezon - x.sezon || y.mac - x.mac || (x.id < y.id ? -1 : 1)).slice(0, 3);
  return { kadro: kadro.length, kusaklar, yasYok, bilinmeyenKidem: kidemler.filter(x => x.sezon === null).length, ortaklik, onculer };
}

/** Tek satir: kusaklar, en uzun birliktelik, kulupteki en eskiler (bilinmeyen yazilmaz). */
export function haritaCumlesi(h) {
  if (!h || !h.kadro) return '';
  const a = HARITA_AYAR.kusakAdi, p = [];
  p.push('Kuşaklar: ' + h.kusaklar.map((n, i) => n + ' ' + a[i]).join(' · ') + (h.yasYok ? ' · ' + h.yasYok + ' yaşı bilinmiyor' : '') + '.');
  if (h.ortaklik && h.ortaklik.n >= 2) p.push('En çok birlikte başlayan: ' + h.ortaklik.a + ' ve ' + h.ortaklik.b + ', ' + h.ortaklik.n + ' maç.');
  if (h.onculer.length) p.push('Kulüpte en eskiler: ' + h.onculer.map(x => x.ad + ' (' + x.sezon + '. sezon)').join(', ') + '.');
  return p.join(' ');
}

/* ─────────────────────────── SINAMA ─────────────────────────── */
export function soyunmaHaritasiSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  ok('kusak sinirlari: 22 genc, 23 ve 29 orta, 30 deneyimli; bilinmeyen null', [22, 23, 29, 30].map(kusak).join() === '0,1,1,2' && kusak(undefined) === null && kusak('x') === null && kusak(0) === null);
  const o = (id, yas, ek) => Object.assign({ id, ad: id.toUpperCase(), yas }, ek || {});
  const L = { sezon: 's3', sezonArsivi: [{}, {}], takimlar: [{ id: 'ben', kadro: [o('a', 20, { ks: 'ben:2' }), o('b', 25, { ks: 'ben:1' }), o('c', 31, { katildigiSezon: 's3' }), o('d', 33), o('e', undefined, { ks: 'x:4' })] }],
    sonuclar: [{ ev: 'ben', dep: 'r', evOnbirId: ['a', 'b', 'c'] }, { ev: 'r', dep: 'ben', depOnbirId: ['a', 'b', 'd'] }, { ev: 'ben', dep: 'r', evOnbirId: ['a', 'b', 'zz'] }] };
  const h = soyunmaHaritasi(L, 'ben');
  ok('kidem: ks 2 -> 3. sezon, ks 1 -> 2., bu sezon gelen 1., bilinmeyen ve baska kulubun ks i UYDURULMAZ', kidem(L, L.takimlar[0].kadro[0], 'ben') === 3 && kidem(L, L.takimlar[0].kadro[1], 'ben') === 2 && kidem(L, L.takimlar[0].kadro[2], 'ben') === 1 && kidem(L, L.takimlar[0].kadro[3], 'ben') === null && kidem(L, L.takimlar[0].kadro[4], 'ben') === null && h.bilinmeyenKidem === 2);
  ok('ilk sezondaki ligde herkes ilk sezonunda', kidem({ sezon: 's1', sezonArsivi: [] }, o('q', 20), 'ben') === 1);
  ok('ortaklik: A ve B uc macta birlikte; kadroda olmayan sayilmaz', h.ortaklik && h.ortaklik.a === 'A' && h.ortaklik.b === 'B' && h.ortaklik.n === 3, JSON.stringify(h.ortaklik));
  ok('cumle (elle): kusaklar 1/1/2 + 1 bilinmiyor, ortaklik, en eskiler A ve B', haritaCumlesi(h) === 'Kuşaklar: 1 genç · 1 orta · 2 deneyimli · 1 yaşı bilinmiyor. En çok birlikte başlayan: A ve B, 3 maç. Kulüpte en eskiler: A (3. sezon), B (2. sezon).', haritaCumlesi(h));
  { const L2 = JSON.parse(JSON.stringify(L)); L2.sonuclar = L2.sonuclar.concat([1, 2, 3, 4].map(() => ({ ev: 'ben', dep: 'r', evOnbirId: ['a', 'zz'] })));
    const h2 = soyunmaHaritasi(L2, 'ben');
    ok('mutasyon: kadrodan ayrilan (zz) ile 4 mac ortaklik sayilmaz; A-B 3 mac kalir', h2.ortaklik && h2.ortaklik.a === 'A' && h2.ortaklik.b === 'B' && h2.ortaklik.n === 3, JSON.stringify(h2.ortaklik)); }
  ok('lige yazmaz; takim yoksa null; bos kadroda cumle yok', JSON.stringify(L).indexOf('harita') < 0 && soyunmaHaritasi(L, 'yok') === null && haritaCumlesi(soyunmaHaritasi({ takimlar: [{ id: 'ben', kadro: [] }] }, 'ben')) === '');
  ok('kesme ve uyruk sozcugu yok', !/'|uyruk|yabancı|kaptan/i.test(haritaCumlesi(h)));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
