/* DEGER TAKVIMI (15 Ara 2026, kaynasma satir 7) — oyuncunun piyasa degeri (milyon avro) sezonda dort kez guncellenir.
   Baslangic degeri havuzdan (Transfermarkt acik verisi) gelir; sonrasi OYUNUN TAHMINIDIR: mac puani ortalamasi, oynadigi mac, yas.
   Bugunku bedel (oyun parasi, ekonomi.js fiyat) AYRI sayidir ve buradan ETKILENMEZ; hicbir para hesabi bu degeri okumaz.
   SAF: ekran ve depo yok. Kayit: lig.degerDefteri = { an, k: {id: carpan}, b: {id: ham deger}, g: {id: [[sezon, hafta, deger, neden, sayi], ...]} }.
   Puan, oyuncunun KENDI SEVIYESINDEN beklenenle karsilastirilir (hat icinde guc-puan dogrusu): deger zaten gucu icerir, yalniz beklenenin ustu/alti oynatir.
   Olculdu 15.12.2026: hat ortalamasiyla karsilastirinca iyi oyuncular hep artiyor, lig toplami her guncellemede %4-5 sisiyordu.
   Esikler TAHMIN (olculdu: tasarim-7/olcum/deger.py, sezon basina lig toplaminin kaymasi). */

export const AYAR = { puanEtkisi: 0.35, enCokArtis: 0.25, enCokDusus: -0.2, oynamayan: -0.04, azOynayan: -0.02, azOran: 0.25, genc: 21, gencEtki: 0.02, yasli: 31, yasliEtki: -0.03, cokYasli: 34, cokYasliEtki: -0.05, carpanAlt: 0.4, carpanUst: 2.5, sezonDevri: 0.5, enCokKayit: 16, enAzMac: 3 };
const GRUP = { KL: 'KL', STP: 'DEF', SLB: 'DEF', SGB: 'DEF', DOS: 'OS', OS: 'OS', OOS: 'OS', SLK: 'HUC', SGK: 'HUC', SNT: 'HUC' };
const kirp = (x, a, b) => Math.max(a, Math.min(b, x)), hafta = lig => Number(lig && lig.oynananHafta) || 0;

/** Guncelleme haftalari: sezonun dort ceyregi. */
export const pencereler = n => [...new Set([0.25, 0.5, 0.75, 1].map(x => Math.round(n * x)))].filter(x => x > 0);
/** Degerin yazilisi: buyuk deger kaba, kucuk deger ince adimla yuvarlanir; sifira inmez. */
export function yuvarlaDeger(d) { const a = d >= 20 ? 1 : d >= 10 ? 0.5 : d >= 2 ? 0.1 : d >= 0.5 ? 0.05 : 0.01; return Math.max(0.01, Math.round(Math.round(d / a) * a * 100) / 100); }
const defter = lig => { const d = lig.degerDefteri = lig.degerDefteri || {}; d.k = d.k || {}; d.b = d.b || {}; d.g = d.g || {}; return d; };
function kaydet(d, lig, p, yeni, h, neden, sayi) {
  const g = d.g[p.id] = d.g[p.id] || [[lig.sezon, 0, p.deger, 'bas', 0]]; g.push([lig.sezon, h, yeni, neden, sayi]); if (g.length > AYAR.enCokKayit) d.g[p.id] = g.slice(-AYAR.enCokKayit); p.deger = yeni;
}

/**
 * Hafta bitince cagrilir; guncelleme haftasi degilse bir sey yapmaz. Ayni hafta iki kez islemez.
 * @param {(id:string)=>Array<{h:number,v:number}>} puanlar oyuncunun bu sezonki mac puanlari
 * @returns {null|{hafta:number, satir:Array<{id, ad, takim, eski, yeni, neden, sayi}>}}
 */
export function degerleriGuncelle(lig, puanlar) {
  const n = (lig.fikstur || []).length, h = hafta(lig), W = pencereler(n), i = W.indexOf(h); if (i < 0) return null;
  const d = defter(lig), an = lig.sezon + '|' + h; if (d.an === an) return null; d.an = an;
  const bas = i ? W[i - 1] : 0, mac = h - bas, A = AYAR, satir = [], N = {};
  const ol = new Map(); for (const t of lig.takimlar) for (const p of t.kadro) { const L = (puanlar(p.id) || []).filter(x => x.h > bas && x.h <= h), a = L.length ? L.reduce((s, x) => s + x.v, 0) / L.length : null, g = GRUP[p.mevki] || 'OS'; ol.set(p.id, { n: L.length, a, g }); if (L.length >= A.enAzMac) (N[g] = N[g] || []).push([Number(p.reyting) || 70, a]); }
  const bek = {}; for (const g in N) { const L = N[g], x0 = L.reduce((s, q) => s + q[0], 0) / L.length, y0 = L.reduce((s, q) => s + q[1], 0) / L.length, xx = L.reduce((s, q) => s + (q[0] - x0) ** 2, 0), e = L.length >= 8 && xx > 1 ? Math.max(0, L.reduce((s, q) => s + (q[0] - x0) * (q[1] - y0), 0) / xx) : 0; bek[g] = r => y0 + e * (r - x0); }
  for (const t of lig.takimlar) for (const p of t.kadro) {
    const o = ol.get(p.id), y = Number(p.yas) || 26, eski = Number(p.deger) || 0; if (!eski) continue;
    const pay = [['puan', o.n >= A.enAzMac ? kirp((o.a - bek[o.g](Number(p.reyting) || 70)) * A.puanEtkisi, A.enCokDusus, A.enCokArtis) * Math.min(1, o.n / mac) : 0], ['sure', !o.n ? A.oynamayan : o.n < mac * A.azOran ? A.azOynayan : 0], ['yas', y >= A.cokYasli ? A.cokYasliEtki : y >= A.yasli ? A.yasliEtki : y <= A.genc ? A.gencEtki : 0]];
    if (d.b[p.id] === undefined) d.b[p.id] = eski; d.k[p.id] = kirp((d.k[p.id] || 1) * (1 + pay.reduce((s, x) => s + x[1], 0)), A.carpanAlt, A.carpanUst);
    const yeni = Math.abs(d.k[p.id] - 1) < 1e-9 ? d.b[p.id] : yuvarlaDeger(d.b[p.id] * d.k[p.id]), yon = Math.sign(yeni - eski), en = pay.filter(x => Math.sign(x[1]) === yon).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
    const neden = !yon ? 'ayni' : en ? en[0] : 'yuvarlama', sayi = neden === 'puan' ? Math.round(o.a * 100) / 100 : neden === 'yas' ? y : o.n;
    kaydet(d, lig, p, yeni, h, neden, sayi); satir.push({ id: p.id, ad: p.ad, takim: t.id, eski, yeni, neden, sayi });
  }
  return { hafta: h, satir };
}

/**
 * Sezon kapanisindan sonra: gelisim.js degeri reyting ve yasa gore yeniden yazmis olur; sezon ici etkinin yarisi ustune tasinir.
 * @param {boolean} devir true = sezon sonu (deftere satir yazilir), false = ayni sayiyi yeniden yaz (giydirme tekrarlandiginda)
 */
export function degerleriTasi(lig, devir) {
  const d = defter(lig), var_ = new Set(), sonu = p => { const g = d.g[p.id]; return g && g[g.length - 1][2]; };
  /* gelisim.js herkesin ham degerini birlikte yazar: biri degistiyse hepsi hamdir (ham deger ekrandakiyle tesadufen ayni olabilir) */
  const ham = devir && lig.takimlar.some(t => t.kadro.some(p => d.k[p.id] !== undefined && p.deger !== sonu(p)));
  for (const t of lig.takimlar) for (const p of t.kadro) { var_.add(p.id); if (d.k[p.id] === undefined) continue; const son = sonu(p);
    if (ham || p.deger !== son) d.b[p.id] = Number(p.deger) || d.b[p.id]; /* gelisim.js yeni ham deger yazdi */
    if (devir) d.k[p.id] = 1 + (d.k[p.id] - 1) * AYAR.sezonDevri; const yeni = Math.abs(d.k[p.id] - 1) < 1e-9 ? d.b[p.id] : yuvarlaDeger(d.b[p.id] * d.k[p.id]);
    if (devir) { p.deger = son === undefined ? p.deger : son; kaydet(d, lig, p, yeni, (lig.fikstur || []).length, yeni === son ? 'ayni' : 'sezon', Number(p.reyting) || 0); } else p.deger = son === undefined ? yeni : son; }
  for (const a of ['k', 'b', 'g']) for (const id of Object.keys(d[a])) if (!var_.has(id)) delete d[a][id]; /* ligden ayrilan */
}
export const degerGecmisi = (lig, id) => (((lig.degerDefteri || {}).g || {})[id] || []).map(([sezon, h, deger, neden, sayi]) => ({ sezon, h, deger, neden, sayi }));

/* ───────────────────────── SINAMA ───────────────────────── */
export function degerTakvimiSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const lig = () => ({ sezon: 'S1', oynananHafta: 9, fikstur: Array(34).fill({}), takimlar: [{ id: 'a', kadro: [{ id: 'iyi', ad: 'İyi', mevki: 'OS', yas: 25, deger: 10 }, { id: 'orta', ad: 'Orta', mevki: 'OS', yas: 25, deger: 10 }, { id: 'kotu', ad: 'Kötü', mevki: 'OS', yas: 25, deger: 10 }, { id: 'yok', ad: 'Yok', mevki: 'OS', yas: 25, deger: 0.03 }] }] });
  const P = { iyi: 7.5, orta: 7, kotu: 6.5 }, pu = id => (P[id] ? Array.from({ length: 9 }, (_, i) => ({ h: i + 1, v: P[id] })) : []), D = l => Object.fromEntries(l.takimlar[0].kadro.map(p => [p.id, p.deger]));
  ok('pencereler: 34 haftada dört güncelleme', pencereler(34).join() === '9,17,26,34', pencereler(34).join());
  const l = lig(), r = degerleriGuncelle(l, pu), v = D(l); ok('ortalamanın üstü artar, altı düşer, ortadaki aynı', v.iyi > 10 && v.kotu < 10 && v.orta === 10, JSON.stringify(v));
  ok('oynamayan düşer ama sıfıra inmez', v.yok <= 0.03 && v.yok >= 0.01, String(v.yok)); ok('her satırda neden var', r.satir.every(x => x.neden) && r.satir.find(x => x.id === 'iyi').neden === 'puan');
  ok('aynı hafta iki kez işlenmez', degerleriGuncelle(l, pu) === null && D(l).iyi === v.iyi); const l2 = lig(); l2.oynananHafta = 10; ok('ara haftada değişmez', degerleriGuncelle(l2, pu) === null && D(l2).iyi === 10);
  ok('geçmiş: başlangıç + güncelleme, son kayıt ekrandaki değer', degerGecmisi(l, 'iyi').length === 2 && degerGecmisi(l, 'iyi')[0].deger === 10 && degerGecmisi(l, 'iyi')[1].deger === v.iyi);
  l.takimlar[0].kadro[0].deger = 15; degerleriTasi(l, true); const t = D(l).iyi; ok('sezon sonunda gelişimin yazdığı değer esas, etkinin yarısı taşınır', t > 15 && t < 15 * v.iyi / 10, String(t)); l.takimlar[0].kadro[0].deger = 15; degerleriTasi(l, false); ok('giydirme tekrarlanınca değer kaymaz', D(l).iyi === t, String(D(l).iyi));
  { const l3 = lig(); degerleriGuncelle(l3, pu); const a = l3.takimlar[0].kadro, son = a[0].deger; a[2].deger = 7; degerleriTasi(l3, true); ok('ham değer ekrandakiyle tesadüfen aynıysa da ham sayılır', a[0].deger > son, son + ' → ' + a[0].deger); const l4 = lig(); degerleriGuncelle(l4, pu); degerleriTasi(l4, true); ok('gelişim değer yazmadıysa eski ham değer korunur', l4.degerDefteri.b.iyi === 10); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
