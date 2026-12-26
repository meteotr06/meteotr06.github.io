

import { gelisimKurallari } from './gelisim.js?v=143066390915068';
const veri = () => globalThis.DL_LIGDUZ || null;
const gecerli = j => !!(j && j.kulup && typeof j.kulup === 'object' && j.ozEgim && typeof j.ozEgim === 'object' && j.imza);


export function duzeltmeVerisi() { const v = veri(); return v ? JSON.parse(JSON.stringify({ imza: v.imza, kulup: v.kulup, ozEgim: v.ozEgim })) : null; }
export function kayitVerisi(lig) { const o = lig && lig.ligDuzeltmeVeri; if (gecerli(o)) return o; const v = veri(); return lig && lig.ligDuzeltme && v && v.imza === lig.ligDuzeltme ? v : null; }
const OZ = ['hucum', 'orta', 'defans', 'kaleci', 'hiz'];
export function duzeltmeYukle(j) { globalThis.DL_LIGDUZ = gecerli(j) ? j : null; }
export const duzeltmeAcikMi = kurallar => ((kurallar || {}).simulasyon || {}).ligDuzeltme === true;


const ozet = id => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };


export const oyuncuKaydirmasi = (id, s) => { const a = Math.floor(s); return a + (ozet(id) < s - a ? 1 : 0); };
 
export function havuzuDuzelt(havuz, kurallar, veriOzel) {
  const v = veriOzel !== undefined ? (gecerli(veriOzel) ? veriOzel : null) : veri();
  

  const g = gelisimKurallari(kurallar), TV = Number(g.reytingTavan) || 94, TB = Number(g.reytingTaban) || 45;
  if (!duzeltmeAcikMi(kurallar)) return { uygulandi: false, oyuncu: 0, kulup: 0, sebep: 'kural kapalı' };
  if (!v) return { uygulandi: false, oyuncu: 0, kulup: 0, sebep: 'veri yok' };
  if (!havuz || !Array.isArray(havuz.oyuncular)) return { uygulandi: false, oyuncu: 0, kulup: 0, sebep: 'havuz yok' };
  if (havuz._ligDuzeltme === v.imza) return { uygulandi: false, oyuncu: 0, kulup: 0, sebep: 'zaten uygulandı' };
  if (havuz._ligDuzeltme) return { uygulandi: false, oyuncu: 0, kulup: 0, sebep: 'başka sürümle düzeltilmiş havuz' };
  let n = 0; const ku = new Set();
  for (const o of havuz.oyuncular) {
    const s = o && Number(v.kulup[o.kulup]); if (!s || !Number.isFinite(s)) continue;
    const ham = Number(o.reyting) || 0, d = oyuncuKaydirmasi(o.id, s), e = v.ozEgim[o.mevki] || null; o.reyting = Math.round(d > 0 ? Math.min(ham + d, Math.max(ham, TV)) : Math.max(ham + d, Math.min(ham, TB)));
    const da = o.reyting - ham;    
    if (e && da) for (const a of OZ) if (Number.isFinite(Number(o[a])) && Number.isFinite(Number(e[a]))) o[a] = Math.max(1, Math.min(99, Math.round(Number(o[a]) + Number(e[a]) * da)));
    o.ligDuzeltme = da; n++; ku.add(o.kulup);
  }
  havuz._ligDuzeltme = v.imza;
  return { uygulandi: true, oyuncu: n, kulup: ku.size };
}

 
export function ligDuzeltmeSinamasi() {
  const s = [], t = (ad, g, ayrinti) => s.push({ ad, gecti: !!g, ayrinti: String(ayrinti == null ? '' : ayrinti) }), once = globalThis.DL_LIGDUZ;
  const ac = { simulasyon: { ligDuzeltme: true } }, kapali = { simulasyon: { ligDuzeltme: false } };
  const H = () => ({ oyuncular: [{ id: 'a', kulup: 'X', mevki: 'SNT', reyting: 80, hucum: 82, orta: 60, defans: 40, kaleci: 10, hiz: 70 }, { id: 'b', kulup: 'Y', mevki: 'KL', reyting: 70, kaleci: 72, hucum: 10 }, { id: 'c', kulup: 'Z', mevki: 'STP', reyting: 98, defans: 99 }] });
  try {
    duzeltmeYukle({ imza: 't1', kulup: { X: -2, Z: 3 }, ozEgim: { SNT: { hucum: 1, orta: .5, defans: .5, kaleci: .1, hiz: 1 }, STP: { defans: 1 } } });
    { const h = H(), r = havuzuDuzelt(h, kapali); t('kural kapalıyken havuz AYNEN', !r.uygulandi && h.oyuncular[0].reyting === 80 && !h._ligDuzeltme, r.sebep); }
    { const h = H(), r = havuzuDuzelt(h, {}); t('kural hiç yokken (eski kayıt) havuz AYNEN', !r.uygulandi && h.oyuncular[0].reyting === 80, r.sebep); }
    { const h = H(), r = havuzuDuzelt(h, ac), a = h.oyuncular[0];
      t('tam kaydırma reytinge ve özelliklere mevki eğimiyle biner (80-2=78, hücum 80, orta 59, kaleci 9.8→10)', r.uygulandi && a.reyting === 78 && a.hucum === 80 && a.orta === 59 && a.defans === 39 && a.kaleci === 10 && a.hiz === 68 && a.ligDuzeltme === -2, JSON.stringify(a));
      t('tabloda olmayan kulüp dokunulmaz', h.oyuncular[1].reyting === 70 && h.oyuncular[1].ligDuzeltme === undefined);
      t('tavan: ham 98 (tavan 94 üstü) +3 → 98 kalır (itilmez, indirilmez); özellik 99 tavanı', h.oyuncular[2].reyting === 98 && h.oyuncular[2].defans === 99, JSON.stringify(h.oyuncular[2]));
      t('sayım: 2 oyuncu, 2 kulüp', r.oyuncu === 2 && r.kulup === 2, JSON.stringify(r));
      const r2 = havuzuDuzelt(h, ac); t('ikinci çağrı bir şey yapmaz (imza)', !r2.uygulandi && h.oyuncular[0].reyting === 78, r2.sebep);
      duzeltmeYukle({ imza: 't2', kulup: { X: 1 }, ozEgim: {} }); const r3 = havuzuDuzelt(h, ac);
      t('başka sürümle düzeltilmiş havuz yeniden düzeltilmez', !r3.uygulandi && h.oyuncular[0].reyting === 78, r3.sebep); }
    { duzeltmeYukle({ imza: 't3', kulup: { W: 0.37, V: -1.6 }, ozEgim: { OS: { orta: 1 } } });
      const h = { oyuncular: Array.from({ length: 4000 }, (_, i) => ({ id: 'q' + i, kulup: i % 2 ? 'W' : 'V', mevki: 'OS', reyting: 70, orta: 70 })) }; havuzuDuzelt(h, ac);
      const W = h.oyuncular.filter(o => o.kulup === 'W'), V = h.oyuncular.filter(o => o.kulup === 'V'), ort = L => L.reduce((a, o) => a + o.reyting, 0) / L.length;
      t('ondalık kaydırma: herkes TAMSAYI kalır (reyting ve özellik)', h.oyuncular.every(o => Number.isInteger(o.reyting) && Number.isInteger(o.orta)));
      t('ondalık kaydırma: yalnız floor/ceil (0,37 → 0 ya da +1; -1,6 → -2 ya da -1)', W.every(o => o.ligDuzeltme === 0 || o.ligDuzeltme === 1) && V.every(o => o.ligDuzeltme === -2 || o.ligDuzeltme === -1));
      t('ondalık kaydırma: kulüp ortalaması korunur (±0,03; 2000 oyuncu)', Math.abs(ort(W) - 70.37) < 0.03 && Math.abs(ort(V) - 68.4) < 0.03, ort(W).toFixed(3) + ' / ' + ort(V).toFixed(3));
      t('aynı kimlik her zaman aynı kaydırma', oyuncuKaydirmasi('q17', 0.37) === oyuncuKaydirmasi('q17', 0.37) && W.find(o => o.id === 'q1').ligDuzeltme === oyuncuKaydirmasi('q1', 0.37)); }
    { duzeltmeYukle({ imza: 't4', kulup: { X: 2, Y: -3 }, ozEgim: {} }); const h = { oyuncular: [{ id: 'a', kulup: 'X', mevki: 'SNT', reyting: 93 }, { id: 'b', kulup: 'X', mevki: 'SNT', reyting: 94 }, { id: 'c', kulup: 'Y', mevki: 'SNT', reyting: 46 }] }; havuzuDuzelt(h, ac);
      t('gelişim tavanı: 93+2 → 94, 94+2 → 94 (gelişim 94 üstünü sezon sonunda keserdi); taban: 46-3 → 45', h.oyuncular[0].reyting === 94 && h.oyuncular[1].reyting === 94 && h.oyuncular[2].reyting === 45, JSON.stringify(h.oyuncular.map(o => o.reyting))); }
    { duzeltmeYukle({ imza: 'yeni', kulup: { X: 3 }, ozEgim: {} }); const tablo = { imza: 'eski', kulup: { X: -2 }, ozEgim: {} }, h = H();
      const r = havuzuDuzelt(h, ac, kayitVerisi({ ligDuzeltme: 'eski', ligDuzeltmeVeri: tablo }));
      t('kayıt KENDİ tablosuyla açılır (yüklü veri başka imzalı olsa da): 80-2=78', r.uygulandi && h.oyuncular[0].reyting === 78 && h._ligDuzeltme === 'eski', JSON.stringify(r));
      const h2 = H(), r2 = havuzuDuzelt(h2, ac, kayitVerisi({ ligDuzeltme: 'eski' }));
      t('tablosuz eski damgalı kayıt + farklı imzalı veri → UYGULANMAZ (karışık ölçek yok)', !r2.uygulandi && h2.oyuncular[0].reyting === 80, r2.sebep);
      const h3 = H(), r3 = havuzuDuzelt(h3, ac, kayitVerisi({ ligDuzeltme: 'yeni' }));
      t('tablosuz damgalı kayıt + AYNI imzalı veri → uygulanır', r3.uygulandi && h3.oyuncular[0].reyting === 83, JSON.stringify(r3));
      const dv = duzeltmeVerisi(); dv.kulup.X = 99; t('duzeltmeVerisi kopya verir (kayda yazılan tablo yüklü veriyi değiştiremez)', globalThis.DL_LIGDUZ.kulup.X === 3); }
    duzeltmeYukle(null); { const h = H(), r = havuzuDuzelt(h, ac); t('veri yokken havuz AYNEN', !r.uygulandi && h.oyuncular[0].reyting === 80, r.sebep); }
    duzeltmeYukle({ kulup: { X: 1 }, ozEgim: {} }); t('imzasız veri reddedilir', globalThis.DL_LIGDUZ === null);
  } finally { globalThis.DL_LIGDUZ = once; }
  t('sınama yüklü veriyi bozmadı', globalThis.DL_LIGDUZ === once);
  return s;
}
