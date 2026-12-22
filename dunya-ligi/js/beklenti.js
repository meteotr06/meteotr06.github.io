/* ══════════════════════════════════════════════════════════════════
   BEKLENTI CIZGISI — 26 Kasim 2026 (DERINLIK-PLANI Sira 2; G-257)

   NEDEN: Ayni yenilgi kucuk kulupte dogal, buyuk kulupte gerilimdir;
   oyunda bunu soyleyen hicbir sey yoktu. Kurul yok, kovma yok: kullanici
   baskandir. Yalniz gosterge.
   KURAL:
     Haftalik: son 6 macin (en az 4) ortalamasi (alinan puan - kayittaki
     guc beklentisinden beklenen puan). Beklenti gelenkutusu.macBeklentisi
     (TEK KAPI). Kademeler DERINLIK-PLANI Bolum 2 madde 2 olculen esikleri.
     Sezon hedefi: sezon basinda BIR KEZ (fikstur x macOnizleme, zar yok)
     lig.beklenti = {sezon, puan: {takimId: x}}; sezon sonunda "beklenen 19,
     aldin 23". Ikisi karistirilmaz (sezon basi tahmini guclu kulubu az
     bekliyor; olculdu).
   Beklenti "sahaya cikan guc"tur (moral, prim ve tavir dahil); cumle bunu soyler.
   Motor etkisi 0: zar cekmez, lige yalniz lig.beklenti yazar.
   ══════════════════════════════════════════════════════════════════ */
import { macBeklentisi } from './gelenkutusu.js?v=1797966499';
import { macaHazirla } from './lig.js?v=1797966499';
import { macOnizleme } from './simulasyon.js?v=1797966499';

export const BEKLENTI_AYAR = { pencere: 6, enAz: 4, esik: [-0.9, -0.4, 0.4, 0.9],
  ad: ['Zor günler', 'Beklentinin altında', 'Beklendiği gibi', 'Beklentinin üstünde', 'Sezonun sürprizi'] };

function puanKurali(kurallar) {
  const p = kurallar && kurallar.puan, G = p && Number(p.galibiyet), B = p && Number(p.beraberlik), M = p && Number(p.maglubiyet);
  return [G, B, M].every(Number.isFinite) ? { G, B, M } : null;
}
const tamMi = m => m && Number.isInteger(m.evGol) && Number.isInteger(m.depGol);

/** Bu macta takimin aldigi puan. */
export function alinanPuan(m, id, p) {
  if (!tamMi(m) || !p || (m.ev !== id && m.dep !== id)) return null;
  const a = m.ev === id ? m.evGol : m.depGol, b = m.ev === id ? m.depGol : m.evGol;
  return a > b ? p.G : a === b ? p.B : p.M;
}
/** Kayittaki guc beklentisinden beklenen puan (macBeklentisi, tek kapi). Kayitta beklenti yoksa null. */
export function beklenenPuan(m, id, p) {
  const b = p && macBeklentisi(m, id);
  return b ? p.G * b.kazan + p.B * b.berabere + p.M * b.kaybet : null;
}
/** Ortalama farktan kademe sirasi 0..4 (sinirlar: <= -0,9 · < -0,4 · <= 0,4 · < 0,9 · ustu). */
export function kademe(f) {
  const e = BEKLENTI_AYAR.esik;
  return f <= e[0] ? 0 : f < e[1] ? 1 : f <= e[2] ? 2 : f < e[3] ? 3 : 4;
}

/** Son 6 mac (bu sezon, hafta sirasiyla). Beklenti kaydi olmayan mac SAYILMAZ; en az 4 yoksa null (uydurulmaz). */
export function beklentiDurumu(lig, id, kurallar, hafta) {
  const p = puanKurali(kurallar); if (!p || !lig) return null;
  const son = Number.isInteger(hafta) ? hafta : Number(lig.oynananHafta) || 0;
  const l = (lig.sonuclar || []).filter(m => tamMi(m) && (m.ev === id || m.dep === id) && Number(m.hafta) <= son)
    .sort((a, b) => Number(a.hafta) - Number(b.hafta)).map(m => [alinanPuan(m, id, p), beklenenPuan(m, id, p)]).filter(x => x[1] !== null).slice(-BEKLENTI_AYAR.pencere);
  if (l.length < BEKLENTI_AYAR.enAz) return null;
  const alinan = l.reduce((t, x) => t + x[0], 0), beklenen = l.reduce((t, x) => t + x[1], 0), fark = (alinan - beklenen) / l.length, k = kademe(fark);
  return { n: l.length, alinan, beklenen, fark, kademe: k, ad: BEKLENTI_AYAR.ad[k] };
}

const virgul = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Tablo alti tek cumle. Durum yoksa bos. */
export function beklentiCumlesi(d) {
  if (!d) return '';
  return 'Son ' + d.n + ' maçta sahaya çıkan güce göre beklenen ' + virgul(d.beklenen) + ' puan, alınan ' + d.alinan + ' puan: ' + d.ad.toLocaleLowerCase('tr') + '.';
}

/** Sezon basi hedefi: fikstur x macOnizleme (zar yok); her mac iki takima beklenen puan yazar. */
export function sezonBeklentisi(lig, kurallar) {
  const p = puanKurali(kurallar); if (!p || !lig || !Array.isArray(lig.fikstur)) return null;
  const T = new Map((lig.takimlar || []).filter(Boolean).map(t => [t.id, t])), hz = new Map(), puan = {};
  const hazir = id => { if (!hz.has(id)) hz.set(id, T.has(id) ? macaHazirla(lig, T.get(id), kurallar) : null); return hz.get(id); };
  for (const h of lig.fikstur) for (const m of (Array.isArray(h) ? h : (h && h.maclar)) || []) {
    if (!m) continue; const a = hazir(m.ev), b = hazir(m.dep); if (!a || !b) continue;
    const o = macOnizleme(a, b, kurallar), sanal = { ev: m.ev, dep: m.dep, istatistik: { evGucBeklenen: o.evGucBeklenen, depGucBeklenen: o.depGucBeklenen } };
    for (const id of [m.ev, m.dep]) { const x = beklenenPuan(sanal, id, p); if (x !== null) puan[id] = (puan[id] || 0) + x; }
  }
  for (const id in puan) puan[id] = Math.round(puan[id] * 10) / 10;
  return { sezon: lig.sezon || null, puan };
}
/** Yalniz sezon basinda (hic hafta oynanmamisken) ve bu sezon icin yazilmamissa yazar. Yazdiysa ya da zaten varsa nesneyi dondurur. */
export function sezonBeklentisiniKur(lig, kurallar) {
  if (!lig || !Array.isArray(lig.fikstur) || !lig.fikstur.length) return null;
  if (lig.beklenti && lig.beklenti.sezon === (lig.sezon || null)) return lig.beklenti;
  if ((Number(lig.oynananHafta) || 0) !== 0) return null;   // sezon ortasinda hedef uydurulmaz
  const b = sezonBeklentisi(lig, kurallar); if (b) lig.beklenti = b;
  return b;
}
/** Sezon sonu cumlesi: "Sezon basinda guce gore beklenen 19,4 puan; 23 puan aldin." Kayit yoksa ya da sezon bitmediyse bos. */
export function sezonHedefCumlesi(lig, id, kurallar) {
  const p = puanKurali(kurallar), b = lig && lig.beklenti;
  if (!p || !b || b.sezon !== (lig.sezon || null) || !Number.isFinite(Number(b.puan && b.puan[id]))) return '';
  const fik = lig.fikstur || [], oyn = Number(lig.oynananHafta) || 0; if (!fik.length || oyn < fik.length) return '';
  const al = (lig.sonuclar || []).reduce((t, m) => { const x = alinanPuan(m, id, p); return x === null ? t : t + x; }, 0);
  return 'Sezon başında güce göre beklenen ' + virgul(Number(b.puan[id])) + ' puan; ' + al + ' puan aldın.';
}

/* ─────────────────────────── SINAMA ─────────────────────────── */
export function beklentiSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } }, p = { G: 3, B: 1, M: 0 };
  ok('kademe sinirlari: -0,9 zor, -0,4 ve +0,4 beklendigi gibi, +0,9 surpriz', [-0.9, -0.89, -0.41, -0.4, 0, 0.4, 0.41, 0.89, 0.9].map(kademe).join('') === '011222334');
  const m = (h, ev, dep, eg, dg, e, q) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, istatistik: e ? { evGucBeklenen: e, depGucBeklenen: q } : undefined });
  const es = m(1, 'ben', 'x', 1, 1, 1.3, 1.3), bk = macBeklentisi(es, 'ben');
  ok('beklenen puan = 3 x kazanma + 1 x beraberlik (macBeklentisi tek kapi); esit gucte iki taraf ayni', Math.abs(beklenenPuan(es, 'ben', p) - (3 * bk.kazan + bk.berabere)) < 1e-12 && Math.abs(beklenenPuan(es, 'ben', p) - beklenenPuan(es, 'x', p)) < 1e-9);
  ok('alinan puan: galibiyet, beraberlik, yenilgi, ilgisiz takim', alinanPuan(m(1, 'ben', 'x', 2, 0), 'ben', p) === 3 && alinanPuan(m(1, 'ben', 'x', 2, 0), 'x', p) === 0 && alinanPuan(es, 'x', p) === 1 && alinanPuan(es, 'y', p) === null);
  const L = { sezon: 's', oynananHafta: 7, sonuclar: [1, 2, 3, 4, 5, 6, 7].map(h => m(h, h % 2 ? 'ben' : 'x', h % 2 ? 'x' : 'ben', h % 2 ? 3 : 0, h % 2 ? 0 : 3, 1.2, 1.2)) };
  const d = beklentiDurumu(L, 'ben', kur);
  ok('son 6 mac: hepsini kazanan esit takim (beklenen ~1,4/mac) sezonun surprizi; pencere 6', d && d.n === 6 && d.alinan === 18 && d.kademe === 4 && /^Son 6 maçta sahaya çıkan güce göre beklenen \d+,\d puan, alınan 18 puan: sezonun sürprizi\.$/.test(beklentiCumlesi(d)), JSON.stringify(d) + ' ' + beklentiCumlesi(d));
  ok('ikinci yol: ham sonuclardan elle hesap ayni fark', d && Math.abs(d.fark - (18 - 6 * beklenenPuan(L.sonuclar[1], 'ben', p)) / 6) < 1e-9);
  const L3 = { oynananHafta: 3, sonuclar: L.sonuclar.slice(0, 3) }, Lk = { oynananHafta: 7, sonuclar: L.sonuclar.map(x => Object.assign({}, x, { istatistik: undefined })) };
  ok('en az 4 mac yoksa ya da beklenti kaydi yoksa cumle yok (uydurulmaz)', beklentiDurumu(L3, 'ben', kur) === null && beklentiDurumu(Lk, 'ben', kur) === null && beklentiCumlesi(null) === '' && beklentiDurumu(L, 'ben', {}) === null);
  { const L5 = { oynananHafta: 5, sonuclar: L.sonuclar.slice(0, 5) }, d5 = beklentiDurumu(L5, 'ben', kur), b1 = beklenenPuan(L.sonuclar[0], 'ben', p);
    ok('mutasyon: 5 macta ortalama 5e bolunur (pencereye degil)', d5 && d5.n === 5 && Math.abs(d5.fark - (15 - 5 * b1) / 5) < 1e-9, JSON.stringify(d5)); }
  ok('kovma ve kurul sozcugu yok', !/kov|kurul/i.test(BEKLENTI_AYAR.ad.join(' ') + beklentiCumlesi(d)));
  const Lh = { sezon: 's', oynananHafta: 2, fikstur: [[], []], sonuclar: [m(1, 'ben', 'x', 2, 0), m(2, 'x', 'ben', 1, 1)], beklenti: { sezon: 's', puan: { ben: 2.6 } } };
  ok('sezon sonu cumlesi: beklenen ve alinan; sezon bitmediyse, baska sezonun hedefiyse ya da hedef yoksa bos', sezonHedefCumlesi(Lh, 'ben', kur) === 'Sezon başında güce göre beklenen 2,6 puan; 4 puan aldın.'
    && sezonHedefCumlesi(Object.assign({}, Lh, { oynananHafta: 1 }), 'ben', kur) === '' && sezonHedefCumlesi(Object.assign({}, Lh, { beklenti: { sezon: 'eski', puan: { ben: 2 } } }), 'ben', kur) === '' && sezonHedefCumlesi(Object.assign({}, Lh, { beklenti: undefined }), 'ben', kur) === '');
  ok('hedef sezon ortasinda yazilmaz', sezonBeklentisiniKur({ sezon: 'y', oynananHafta: 3, fikstur: [[]] }, kur) === null);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
