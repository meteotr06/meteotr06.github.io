/* SPİKER — maçın canlı anlatımı. Her cümle maç kaydından çıkar; o dakikadan sonrasına hiç bakmaz (skoru önceden söylemez). Aynı maç hep aynı anlatım.
   Kurallar: son beş cümlede aynı kalıp yok · sayıların hepsi kayıttan sayılır · ada ek yapıştırılmaz (yabancı adlarda ek yanlış olur). */
import * as M from './motor.js';
import { K, OYUNCU, istatAn, kisaAd } from './motor.js';

const B = M.ANLATIM || {};

const X = {
  basla: ['İlk düdük çaldı: {ev} – {dep}.', 'Maç başladı, ev sahibi {ev}.', 'Oyun başladı. {ev} kendi sahasında, rakip {dep}.'],
  kurtaris: ['{oyuncu} vurdu, {kaleci} kurtardı.', '{kaleci} gole izin vermedi, vuran {oyuncu}.', 'Şut {oyuncu}, kurtarış {kaleci}.', '{oyuncu} kaleyi buldu ama {kaleci} yerindeydi.', '{takim} kaleyi yokladı: {oyuncu}. Kurtaran {kaleci}.'],
  kurKafa: ['{oyuncu} kafayı vurdu, {kaleci} kurtardı.', 'Hava topunda {oyuncu} vardı, {kaleci} gole izin vermedi.', 'Kafa vuruşu {oyuncu}, kurtarış {kaleci}.'],
  kurUzak: ['{oyuncu} ceza sahası dışından denedi, {kaleci} kurtardı.', 'Uzaktan şut: {oyuncu}. Top {kaleci} tarafından çıkarıldı.', '{oyuncu} uzaktan kaleyi buldu, {kaleci} geçit vermedi.'],
  kurBuyuk: ['Büyük kurtarış: {kaleci}, {oyuncu} karşısında golü önledi.', 'Net fırsat, net kurtarış: {oyuncu} vurdu, {kaleci} çıkardı.', '{kaleci} takımını ayakta tuttu, {oyuncu} net fırsatı değerlendiremedi.'],
  kurPas: ['{pas} topu verdi, {oyuncu} vurdu, {kaleci} kurtardı.', '{pas} ve {oyuncu} iş birliği, son söz {kaleci}: kurtarış.'],
  disari: ['{oyuncu} vurdu, top dışarıda.', '{oyuncu} kaleyi bulamadı.', 'Şut {oyuncu}, top auta çıktı.', '{takim} tamamlayamadı: {oyuncu} dışarı vurdu.', '{oyuncu} şansını denedi, isabet yok.'],
  disKafa: ['{oyuncu} kafayı vurdu, top dışarıda.', 'Kafa vuruşu {oyuncu}, isabet yok.', '{oyuncu} yükseldi, kafası auta gitti.'],
  disUzak: ['{oyuncu} uzaktan denedi, top dışarıda.', 'Ceza sahası dışından {oyuncu}: isabet yok.', '{oyuncu} uzak mesafeden vurdu, kaleyi bulamadı.'],
  disBuyuk: ['Net fırsat kaçtı: {oyuncu} topu dışarı gönderdi.', '{takim} için büyük fırsattı, {oyuncu} kaleyi bulamadı.', 'Bu top gol olabilirdi: {oyuncu} dışarı vurdu.'],
  disPas: ['{pas} oynadı, {oyuncu} vurdu ama top dışarıda.', '{pas} hazırladı, {oyuncu} tamamlayamadı.'],
  direk: ['{oyuncu} direğe takıldı!', 'Top direkten döndü, vuran {oyuncu}.', 'Direk! {takim} gole çok yaklaştı, şut {oyuncu}.', '{oyuncu} vurdu, direk gole izin vermedi.'],
  penkacti: ['{oyuncu} penaltıyı kaçırdı, skor {skor} kaldı.', 'Penaltı gol olmadı! Topun başında {oyuncu} vardı.', '{takim} penaltıdan yararlanamadı: {oyuncu}.'],
  korner: ['{takim} korner kullanıyor.', 'Köşe vuruşu {takim} için.', '{takim} korner kazandı.', '{takim} bu maçta {kn}. kornerini kullanıyor.', 'Top köşede, vuruş {takim} tarafından.', '{takim} {kn}. korneri için hazır.', '{rakip} topu kornere bıraktı.', 'Korner sırası {takim} tarafında.'],
  sakat: ['{oyuncu} sakatlandı, oyuna devam edemiyor.', '{takim} için kötü haber: {oyuncu} sakatlandı.', 'Sakatlık {takim} tarafında: {oyuncu}.'],
  devre: ['İlk yarı bitti: {skor}. Şutlar {sa}–{sb}.', 'Devre arası, tabela {skor}. İlk yarıda şutlar {sa}–{sb}.'],
  bitis: ['Maç bitti: {skor}.', 'Son düdük çaldı, skor {skor}.'],
  kk: ['{oyuncu} topu kendi ağlarına gönderdi, skor {skor}.', 'Kendi kalesine gol: {oyuncu}. Gol {takim} hanesine yazıldı, skor {skor}.'],
  penGol: ['{oyuncu} penaltıdan attı, skor {skor}.', 'Penaltı gol! Topun başındaki {oyuncu} hata yapmadı: {skor}.'],
  iki: ['{oyuncu} bugün ikinci kez attı, skor {skor}.', 'Bir gol daha {oyuncu} imzalı: bu maçtaki ikincisi, skor {skor}.'],
  uc: ['{oyuncu} bu maçta {gn}. golünü attı, skor {skor}.', '{oyuncu} durdurulamıyor: {gn}. gol, skor {skor}.'],
  golKafa: ['{oyuncu} kafayla attı, {takim} golü buldu: {skor}.', 'Kafa golü! {oyuncu} topu ağlara gönderdi, skor {skor}.'],
  golUzak: ['{oyuncu} ceza sahası dışından attı, skor {skor}.', 'Uzaktan gol! {oyuncu} vurdu, tabela {skor}.'],
  israr: ['{oyuncu} bu maçta {sn}. kez şut attı, gol yine yok.', '{sn}. deneme, gol yok: {oyuncu}.'],
  /* olay olmayan dakikalar: son on dakikanın sayımı */
  baski: ['{takim} bastırıyor: son 10 dakikada {n} şut.', 'Son 10 dakikada {n} şut {takim} tarafından geldi.', '{takim} kaleyi ablukaya aldı, son 10 dakikada {n} kez vurdu.'],
  pas: ['Son 10 dakikada her 10 pasın {n} tanesi {takim} oyuncularından.', 'Topu {takim} yönetiyor: son 10 dakikada her 10 pastan {n} tanesi onların.'],
  kose: ['{takim} üst üste korner kazanıyor: son 10 dakikada {n}.', 'Son 10 dakikada {n} korner, hepsi {takim} için.'],
  durgun: ['Son 10 dakikada iki takım da şut atamadı.', 'Oyun kilitlendi: 10 dakikadır şut yok.'],
  kalan: ['{geri} gol arıyor, normal sürenin bitmesine {n} dakika var.', 'Skor {skor}, {geri} için {n} dakika kaldı.', '{n} dakika kaldı, {onde} bir farkla önde.'],
  esit: ['Skor {skor}, bitime {n} dakika. Bir gol maçı çözebilir.', 'İki takım da galibiyeti arıyor, {n} dakika kaldı.'],
  haksiz: ['Skor {skor} ama gol beklentisinde {takim} önde: {xa}–{xb}.', 'Gol beklentisi {xa}–{xb}. Pozisyonlar {takim} lehine, tabela {skor}.'],
  susuz: ['{takim} henüz kaleyi bulan şut atamadı.', 'İsabetli şut bekleniyor: {takim} bu maçta kaleyi bulamadı.'],
};
const NEDEN = { 'kaleci atildi': 'degisiklikKaleci', sakat: 'degisiklikSakat', 'skoru koru': 'degisiklikSkor', hucum: 'degisiklikHucum', kartli: 'degisiklikKart', 'devre arasi': 'degisiklikDevre' };
/* hangi olay öne geçer: yüksek olan düşüğü ekrandan indirir */
export const ONCE = { gol: 9, bitis: 9, kirmizi: 8, penkacti: 8, devre: 8, direk: 7, sakat: 6, basla: 6, kurtaris: 5, disari: 4, sari: 4, degisiklik: 3, durum: 2, korner: 1 };
const karma = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const uzak = o => o.x != null && (Math.abs(o.s === 0 ? 105 - o.x : o.x) > 16.5 || Math.abs(o.y - 34) > 20.16), vir = v => v.toFixed(2).replace('.', ',');
const onbellek = new WeakMap();

/** maçın bütün cümleleri, sırayla: [{t, tip, s, o, k(alıp), y(azı)}] */
export function anlat(c) {
  const h = onbellek.get(c.ol); if (h) return h;
  const kok = `${M.S.sezonNo}|${c.h}|${c.ev}|${c.dep}`, son = [], R = [], sayac = {}, gol = {}, sut = {}, sk = [0, 0], kr = [0, 0], SON = c.dak.length - 1, ad = i => K[i ? c.dep : c.ev].ad; let sonT = 0, sonDurum = 0, sonK = -9, sonTur = '';
  const sec = (gr, D) => { /* gr: kalıp kümeleri, öncelik sırasıyla; son beş cümlede geçen kalıp atlanır */
    for (const L of gr) { const n = sayac[L[0]] = (sayac[L[0]] || 0) + 1, b = karma(`${kok}|${L[0]}|${n >> 3}`) % L.length; for (let i = 0; i < L.length; i++) { const k = L[(b + n + i) % L.length]; if (son.includes(k) || (k.match(/\{(\w+)\}/g) || []).some(y => D[y.slice(1, -1)] == null || D[y.slice(1, -1)] === '')) continue; return k; } } return null;
  };
  const ekle = (t, tip, s, o, gr, D) => { const k = sec(gr.filter(Boolean), D); if (!k) return false; son.push(k); if (son.length > 5) son.shift(); R.push({ t, tip, s, o, k, y: k.replace(/\{(\w+)\}/g, (_, a) => D[a]) }); sonT = t; return true; };
  const pencere = (t, f) => { const r = [0, 0]; for (const o of c.ol) if (o.t <= t && o.t > t - 10 && o.s !== undefined && f(o)) r[o.s]++; return r; };
  let i = 0;
  for (let t = 0; t <= SON; t++) {
    for (; i < c.ol.length && c.ol[i].t === t; i++) {
      const o = c.ol[i], s = o.s, et = c.dak[t].replace("'", ''), dk = parseInt(et), uz = et.includes('+'), p = o.id != null && OYUNCU.get(o.id), D = { ev: ad(0), dep: ad(1), takim: s === undefined ? null : ad(s), rakip: s === undefined ? null : ad(1 - s), oyuncu: p ? kisaAd(p.ad) : o.ad ? kisaAd(o.ad.replace(' (kendi kalesine)', '')) : null, kaleci: o.kl ? kisaAd(o.kl) : null, asist: o.asist ? kisaAd(o.asist) : null, pas: o.pas ? kisaAd(o.pas) : null, cikan: o.cikan ? kisaAd(o.cikan) : null, dakika: uz ? null : dk };
      if (o.xg !== undefined && o.id != null) sut[o.id] = (sut[o.id] || 0) + 1;
      if (o.tip === 'gol') { sk[s]++; if (!o.kk) gol[o.id] = (gol[o.id] || 0) + 1; } D.skor = sk.join('–'); if (o.tip === 'korner') D.kn = ++kr[s] > 1 ? kr[s] : null; D.sn = sut[o.id]; D.gn = gol[o.id];
      const bos = o.id != null && !gol[o.id] && (sut[o.id] === 3 || sut[o.id] === 5 || sut[o.id] === 7), bl = (o.xg || 0) >= .3;
      if (o.tip === 'gol') { const a = sk[s], r = sk[1 - s], yari2 = t >= c.b1, g = uz && yari2 ? 'uzatma' : yari2 && dk >= 85 ? 'sonDakika' : a === 1 && !r ? 'acilis' : a === r ? 'beraberlik' : a === r + 1 ? 'oneGecme' : a < r ? 'azaltan' : 'artiran'; ekle(t, 'gol', s, o, [o.kk && X.kk, gol[o.id] >= 3 && X.uc, gol[o.id] === 2 && X.iki, o.pen && X.penGol, g === 'artiran' && o.asist && B.asist, o.kafa && g === 'artiran' && X.golKafa, !o.kafa && uzak(o) && X.golUzak, B[g], X.golKafa], D); }
      else if (o.tip === 'kurtaris') ekle(t, o.tip, s, o, [bos && X.israr, bl && X.kurBuyuk, o.kafa && X.kurKafa, !o.kafa && uzak(o) && X.kurUzak, D.pas && karma(kok + i) % 2 && X.kurPas, X.kurtaris, B.firsat], D);
      else if (o.tip === 'disari') ekle(t, o.tip, s, o, [bl && X.disBuyuk, bos && X.israr, o.kafa && X.disKafa, !o.kafa && uzak(o) && X.disUzak, D.pas && karma(kok + i) % 2 && X.disPas, X.disari], D);
      else if (o.tip === 'degisiklik') ekle(t, o.tip, s, o, [B[NEDEN[o.neden]], B.degisiklik], D);
      else if (o.tip === 'kirmizi') ekle(t, o.tip, s, o, [o.ikinci ? B.ikinciSari : B.kirmizi], D);
      else if (o.tip === 'sari') ekle(t, o.tip, s, o, [B.sari], D);
      else if (o.tip === 'devre' || o.tip === 'bitis') { const r = istatAn(c, t); D.sa = r.sut[0]; D.sb = r.sut[1]; ekle(t, o.tip, undefined, o, [X[o.tip]], D); }
      else if (o.tip === 'korner') { if (t - sonK >= 6 && !c.ol.some(q => q !== o && q.t === t && q.tip !== 'korner' && ONCE[q.tip] > 1) && ekle(t, o.tip, s, o, [X.korner], D)) sonK = t; }
      else if (X[o.tip]) ekle(t, o.tip, s, o, [X[o.tip]], D);
    }
    /* sakin dakika: en az üç dakikadır cümle yoksa son on dakikaya bak */
    const dk = parseInt(c.dak[t]), uz = c.dak[t].includes('+'); if (t - sonT < 3 || t - sonDurum < 4 || t === SON || uz || (t >= c.b1 && t < c.b1 + 4)) continue;
    const sut10 = pencere(t, o => o.xg !== undefined), kor10 = pencere(t, o => o.tip === 'korner'), ps = [0, 0]; for (let j = Math.max(0, t - 9); j <= t; j++) { ps[0] += c.topS[j][0]; ps[1] += c.topS[j][1]; } const r = istatAn(c, t), tp = ps[0] + ps[1], fark = sk[0] - sk[1], A = [], koy = (ad_, s, D) => A.push([ad_, s, D]);
    for (const s of [0, 1]) { const v = { takim: ad(s), skor: sk.join('–') }; if (t < c.b1 ? t >= 9 : t >= c.b1 + 9) { if (sut10[s] >= 3 && sut10[1 - s] <= 1) koy('baski', s, { ...v, n: sut10[s] }); if (kor10[s] >= 2 && !kor10[1 - s]) koy('kose', s, { ...v, n: kor10[s] }); if (tp >= 40 && ps[s] / tp >= .65) koy('pas', s, { ...v, n: Math.round(ps[s] / tp * 10) }); }
      if (dk >= 30 && r.xg[s] - r.xg[1 - s] >= .5 && sk[s] <= sk[1 - s]) koy('haksiz', s, { ...v, xa: vir(r.xg[0]), xb: vir(r.xg[1]) }); if (dk >= 30 && !r.isabet[s] && !sk[s]) koy('susuz', s, v); }
    if ((t < c.b1 ? t >= 9 : t >= c.b1 + 9) && !sut10[0] && !sut10[1]) koy('durgun', undefined, {});
    if (dk >= 75 && dk < 90) { const D = { skor: sk.join('–'), n: 90 - dk }; if (!fark) koy('esit', undefined, D); else if (Math.abs(fark) === 1) koy('kalan', fark > 0 ? 1 : 0, { ...D, geri: ad(fark > 0 ? 1 : 0), onde: ad(fark > 0 ? 0 : 1) }); }
    const uy = A.filter(x => x[0] !== sonTur), q = uy[karma(`${kok}|d|${t}`) % (uy.length || 1)]; if (q && ekle(t, 'durum', q[1], null, [X[q[0]]], q[2])) { sonDurum = t; sonTur = q[0]; R.at(-1).d = q[0]; R.at(-1).v = q[2]; }
  }
  onbellek.set(c.ol, R); return R;
}
/** t dakikasına kadar söylenen son cümle */
export const sonCumle = (c, t) => anlat(c).findLast(x => x.t <= t) || null;
