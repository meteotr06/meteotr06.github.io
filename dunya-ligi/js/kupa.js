/* KUPA — tek maçlı eleme katmanı, saf motor (16 Ara 2026). Tarama maddesi #11/#12 (TARAMA-16ARA.md), kodda kupa YOKTU (ölçüldü: eleme/penaltı/uzatma hiçbir modülde yok).
   Kurallar kaynaklı: ARASTIRMA-G-258.md (sayfalar açılarak okundu; kabul ölçütleri 1-6 oradan):
   - Tek maç, tek eleme; tekrar maçı ve deplasman golü YOK (UEFA 2021'de kaldırdı, FA Cup 2024-25'ten beri tekrar maçı yok).
   - 90 dk berabere biterse 2x15 uzatma (90 dakikalık gol beklentisinin 30/90'ı), o da eşitse penaltı serisi: 5'er atış, sırayla, sonra ani ölüm (IFAB ABAB sırası).
   - İlk vuran yazı-turayla: ilk vuranın üstünlüğü örneklem büyüyünce kayboluyor (UEFA 268 seri %53,4 p=0,299; 540 seri %53,3 anlamsız).
   - Atış başarısı %75 (22 Ara; hakem: ARASTIRMA-22ARA/antrenman-sakatlik-hakem.md). Kulüp kupası için TEK kaynak: Vollmer 2024 PLOS ONE 1.759 seri
     %74,92. İkinci kaynak (The Analyst) yalnız milli turnuva ölçer: Dünya Kupası serileri %69,4; iki kaynakta tutan, milli serinin daha düşük olması.
     Bizim kupa KULÜP kupası. Eski değer 0,694 idi. (22 Ara K-028: bu not önce "iki kaynak" diyordu; araştırmada kulüp serisi için ikinci bağımsız veri yok.)
   - Penaltıda güç etkisi çok küçük: UEFA 2000-25 268 seride Elo'su güçlü olan %47 kazandı (bulgu 10). Ölçüt 4: en uç güç farkında bile güçlü taraf ≤ %56.
     penaltiGuc = 0,03 BİZİM SEÇİMİMİZ: atış başına en çok ±1,5 puan; ölçüldü (200 bin seri): en uç farkta güçlü ~%55, eşitte %50.
   - Kulüp sayısı 2'nin kuvveti değilse bay: P = üstteki 2'nin kuvveti, bay = P − N (6'da 2, 12'de 4; ölçüt 1).
   - 8 ve üstünde seri başı (ölçüt 5): sıralamanın üst yarısı (P/2) A torbası, kalanlar B; bay en üst seri başlarına; A torbası ilk turda kendi içinde eşleşmez. 4-7 kulüpte düz kura.
   - Ev sahibi kura sırasıyla, küçük kulübe ev hakkı YOK (ölçüt 6 varsayılanı).
   Saf modül: rastgelelik tohumdan, aynı girdi aynı sonucu verir. Takvim, ödül, kasa, moral burada YAPILMAZ. */
import { tohumla, uretec } from './simulasyon.js?v=1797966499';

export const KUPA = Object.freeze({ penaltiBasari: 0.75, penaltiGuc: 0.03, gucOlcek: 20, uzatmaPay: 30 / 90, seriAtis: 5, seriBasiEnAz: 8 });

const rastgele = (...p) => uretec(tohumla(['kupa', ...p].join('|')));
const karistir = (L, r) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const poisson = (l, r) => { const L = Math.exp(-Math.max(0, Number(l) || 0)); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; };
export const ustKuvvet = n => { let p = 1; while (p < n) p *= 2; return p; };

/** Kura. takimlar: [{id, sira}] (sira 1 = en iyi; yoksa verilen düzen). Dönen {P, tur, bay, eslesme:[[ev, dep]]}; dep === null bay geçer. */
export function kuraCek(takimlar, tohum) {
  const N = (takimlar || []).length; if (N < 2) throw new Error('kupa en az 2 kulüp ister');
  const P = ustKuvvet(N), bay = P - N, r = rastgele('kura', tohum, N);
  const sirali = takimlar.map((t, i) => ({ id: t.id, s: Number.isFinite(t.sira) ? t.sira : i + 1, i })).sort((a, b) => a.s - b.s || a.i - b.i).map(t => t.id);
  let c;
  if (N >= KUPA.seriBasiEnAz) { const A = sirali.slice(0, P / 2), B = karistir(sirali.slice(P / 2), r); c = A.map((id, i) => i < bay ? [id, null] : [id, B[i - bay]]); }
  else { const L = karistir(sirali, r); c = []; for (let i = 0; i < bay; i++) c.push([L[i], null]); for (let i = bay; i < N; i += 2) c.push([L[i], L[i + 1]]); }
  return { P, tur: Math.round(Math.log2(P)), bay, eslesme: karistir(c, r).map(([a, b]) => b === null || r() < 0.5 ? [a, b] : [b, a]) };
}

/** Bir turun kazananlarından (ağaç sırasıyla) sonraki tur: komşu iki eşleşmenin galipleri karşılaşır, ev sahibi kurayla. */
export function sonrakiTur(kazananlar, tohum, turNo) {
  const r = rastgele('tur', tohum, turNo), E = [];
  for (let i = 0; i + 1 < kazananlar.length; i += 2) E.push(r() < 0.5 ? [kazananlar[i], kazananlar[i + 1]] : [kazananlar[i + 1], kazananlar[i]]);
  return E;
}

/** Penaltı serisi. gucEv/gucDep: takım gücü (ör. ilk 11 reyting ortalaması). Dönen {ev, dep, atislar:[['ev'|'dep', gol]], ilk, kazanan}. */
export function penaltiSerisi(gucEv, gucDep, tohum) {
  const r = rastgele('pen', tohum), f = Math.max(-1, Math.min(1, ((Number(gucEv) || 0) - (Number(gucDep) || 0)) / KUPA.gucOlcek));
  const p = [KUPA.penaltiBasari + KUPA.penaltiGuc * f / 2, KUPA.penaltiBasari - KUPA.penaltiGuc * f / 2], g = [0, 0], atislar = [], S = KUPA.seriAtis;
  const sira = r() < 0.5 ? [0, 1] : [1, 0], ad = ['ev', 'dep'], vur = t => { const x = r() < p[t]; g[t] += x; atislar.push([ad[t], x]); };
  const [a, b] = sira;
  for (let i = 0; i < S; i++) {
    vur(a); if (g[a] > g[b] + (S - i) || g[b] > g[a] + (S - i - 1)) break;
    vur(b); if (Math.abs(g[a] - g[b]) > S - i - 1) break;
  }
  while (g[0] === g[1]) { vur(a); vur(b); }
  return { ev: g[0], dep: g[1], atislar, ilk: ad[a], kazanan: g[0] > g[1] ? 'ev' : 'dep' };
}

/** Kupa maçını bitirir. doksan {evGol, depGol}: lig motorunun 90 dakikası (macOynat). beklenen {ev, dep}: 90 dk gol beklentisi. guc {ev, dep}: penaltı için.
    Dönen {evGol, depGol, uzatma:{ev,dep}|null, penalti|null, kazanan:'ev'|'dep'}. Uzatma golleri ayrı alanda; skor tablosu 90 dk + uzatma toplamını yazar. */
export function kupaMaciBitir(doksan, beklenen, guc, tohum) {
  const s = { evGol: doksan.evGol, depGol: doksan.depGol, uzatma: null, penalti: null };
  if (s.evGol === s.depGol) {
    const r = rastgele('uzatma', tohum); s.uzatma = { ev: poisson((beklenen && beklenen.ev) * KUPA.uzatmaPay, r), dep: poisson((beklenen && beklenen.dep) * KUPA.uzatmaPay, r) };
    if (s.uzatma.ev === s.uzatma.dep) s.penalti = penaltiSerisi(guc && guc.ev, guc && guc.dep, tohum);
  }
  const ev = s.evGol + (s.uzatma ? s.uzatma.ev : 0), dep = s.depGol + (s.uzatma ? s.uzatma.dep : 0);
  s.kazanan = ev !== dep ? (ev > dep ? 'ev' : 'dep') : s.penalti.kazanan;
  return s;
}

/** Yalnız sınama ve hızlı yapay kupa için 90 dakika (Poisson). Gerçek kupa maçı lig motorundan (macOynat) gelir. */
export function doksanCek(beklenen, tohum) { const r = rastgele('90', tohum); return { evGol: poisson(beklenen.ev, r), depGol: poisson(beklenen.dep, r) }; }

/** Bütün kupayı oynatır (sınama / yapay). takimlar [{id, sira, guc}]; beklenenFn(ev, dep) -> {ev, dep}. Dönen {turlar:[[{ev,dep,sonuc|null}]], sampiyon}. */
export function kupaOyna(takimlar, beklenenFn, tohum) {
  const g = Object.fromEntries(takimlar.map(t => [t.id, t.guc])), k = kuraCek(takimlar, tohum), turlar = [];
  let E = k.eslesme, n = 0;
  while (E.length) {
    const T = E.map(([ev, dep], i) => {
      if (dep === null) return { ev, dep, sonuc: null, gecen: ev };
      const b = beklenenFn(ev, dep), id = [tohum, n, i].join(':'), s = kupaMaciBitir(doksanCek(b, id), b, { ev: g[ev], dep: g[dep] }, id);
      return { ev, dep, sonuc: s, gecen: s.kazanan === 'ev' ? ev : dep };
    });
    turlar.push(T); n++;
    E = T.length > 1 ? sonrakiTur(T.map(x => x.gecen), tohum, n) : [];
  }
  return { turlar, sampiyon: turlar.length ? turlar[turlar.length - 1][0].gecen : null, P: k.P, bay: k.bay };
}

export function kupaSinamasi() {
  const s = [], bak = (ad, a, b, not = '') => s.push({ ad, gecti: JSON.stringify(a) === JSON.stringify(b), bekleme: b, gercek: a, not });
  const lig = n => Array.from({ length: n }, (_, i) => ({ id: 't' + i, sira: i + 1, guc: 80 - i }));
  const bek = () => ({ ev: 1.35, dep: 1.35 });
  for (const n of [4, 6, 8, 12, 16]) {
    const k = kupaOyna(lig(n), bek, 'k' + n), tur = { 4: 2, 6: 3, 8: 3, 12: 4, 16: 4 }[n], bay = { 4: 0, 6: 2, 8: 0, 12: 4, 16: 0 }[n];
    const oynayan = new Set(k.turlar.flat().flatMap(x => [x.ev, x.dep]).filter(Boolean));
    bak(`${n} kulüp: tek şampiyon, ${tur} tur, ${bay} bay, herkes oynar`, [!!k.sampiyon, k.turlar.length, k.turlar[0].filter(x => x.dep === null).length, oynayan.size], [true, tur, bay, n]);
  }
  let carp = 0, ev = 0, top = 0;
  for (let i = 0; i < 1000; i++) {
    const k = kuraCek(lig(16), 'd' + i); carp += k.eslesme.filter(([a, b]) => b && +a.slice(1) < 8 && +b.slice(1) < 8).length;
    for (const [a, b] of kuraCek(lig(6), 'h' + i).eslesme) if (b) { top++; ev += +a.slice(1) < +b.slice(1); }
  }
  bak('16 kulüp, 1000 kura: iki seri başı ilk turda karşılaşma 0', carp, 0);
  bak('12 kulüpte bay en üst 4 seri başına', kuraCek(lig(12), 'b').eslesme.filter(([, b]) => b === null).map(([a]) => a).sort(), ['t0', 't1', 't2', 't3']);
  bak('ev sahibi kurayla: güçlünün ev sahibi payı %50 ± 2', Math.abs(ev / top - 0.5) <= 0.02, true, (ev / top).toFixed(3));
  let at = 0, gol = 0, ilk = 0, esit = 0, uc = 0; const N = 20000;
  for (let i = 0; i < N; i++) {
    const p = penaltiSerisi(75, 75, 'e' + i); p.atislar.forEach(([, x]) => { at++; gol += x; }); ilk += p.kazanan === p.ilk; esit += p.kazanan === 'ev';
    uc += penaltiSerisi(95, 55, 'u' + i).kazanan === 'ev';
  }
  /* 22 Ara (K-027): aralık ±0,015 -> ±0,005. 20.000 seri = 216.187 atış, SH 0,0009 (30 ayrı tohum ailesinde ölçülen 0,00088). ±0,015 = 16 SH idi:
     penaltiBasari 0,74 / 0,76 / 0,765 bozmaları 18/18 geçiyordu. ±0,005 = 5,4 SH: üçü kırmızı, 0,75 yeşil (_olcum-22ara/orta-k2-kupa/k027_tolerans.py). */
  bak('atış başarısı %75 ± 0,5', Math.abs(gol / at - 0.75) <= 0.005, true, (gol / at).toFixed(3));
  bak('ilk vuran %50 ± 2', Math.abs(ilk / N - 0.5) <= 0.02, true, (ilk / N).toFixed(3));
  bak('eşit güçte ev %50 ± 2', Math.abs(esit / N - 0.5) <= 0.02, true, (esit / N).toFixed(3));
  bak('en uç güç farkında güçlü %50-56', uc / N >= 0.5 && uc / N <= 0.56, true, (uc / N).toFixed(3));
  const p = penaltiSerisi(70, 70, 'x'); bak('seri: kazanan fazla gol atmış', p[p.kazanan] > p[p.kazanan === 'ev' ? 'dep' : 'ev'], true);
  bak('seri: en az 3 atış her taraf', Math.min(p.atislar.filter(x => x[0] === 'ev').length, p.atislar.filter(x => x[0] === 'dep').length) >= 3, true);
  bak('beraberlik değilse uzatma yok', kupaMaciBitir({ evGol: 2, depGol: 1 }, bek(), { ev: 70, dep: 70 }, 'z').uzatma, null);
  let uz = 0, pen = 0; for (let i = 0; i < 4000; i++) { const m = kupaMaciBitir({ evGol: 1, depGol: 1 }, bek(), { ev: 70, dep: 70 }, 'm' + i); uz += !!m.uzatma; pen += !!m.penalti; }
  /* 30 dk, λ = 1,35/3 = 0,45 her takım: eşit kalma olasılığı Σ P(k)² = 0,4931 (Poisson, python ile hesaplandı) */
  bak('berabere 90 dk -> hep uzatma; uzatmada eşitlik ~%49 ± 3', [uz, Math.abs(pen / 4000 - 0.493) <= 0.03], [4000, true], (pen / 4000).toFixed(3));
  bak('aynı tohum aynı kupa', JSON.stringify(kupaOyna(lig(12), bek, 'ayni')), JSON.stringify(kupaOyna(lig(12), bek, 'ayni')));
  bak('başka tohum başka kura', JSON.stringify(kuraCek(lig(16), 'a1')) !== JSON.stringify(kuraCek(lig(16), 'a2')), true);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
