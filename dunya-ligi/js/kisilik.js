 
 
 
 
 
 
 
 
 
 
 

import { uretec, tohumla } from './simulasyon.js?v=143066390915068';

 
export function karakter(oyuncu) {
  const r = uretec(tohumla('kar-v1|' + String(oyuncu && oyuncu.id)));
  const z = () => Math.max(1, Math.min(20, Math.round((r() + r()) * 10)));
  const k = { hirs: z(), sadakat: z(), profesyonellik: z(), mizac: z() };
  const G = gercek(), g = G && oyuncu && G[oyuncu.id];
  if (g) for (const a of ALANLAR) if (Number.isFinite(g[a])) k[a] = g[a];
  return k;
}



const ALANLAR = ['hirs', 'sadakat', 'profesyonellik', 'mizac'];
 
const gercek = () => globalThis.DL_KISILIK_GERCEK || null;
export function gercekKisilikYukle(t) { globalThis.DL_KISILIK_GERCEK = t && typeof t === 'object' ? t : null; }
 
export function kisilikKaynagi(oyuncu) {
  const G = gercek(), g = G && oyuncu && G[oyuncu.id]; if (!g) return null;
  const o = {}; for (const a of ALANLAR) if (Number.isFinite(g[a])) o[a] = a === 'mizac' ? { kart: g.kart || null } : a === 'sadakat' ? { kariyer: g.kariyer || null } : {};
  return Object.keys(o).length ? o : null;
}

export const ETIKET_YUKSEK = 16, ETIKET_DUSUK = 4;


export const KISILIK_ETIKETLERI = [
  { nitelik: 'hirs',           yuksek: { ad: 'Hırslı', olumsuz: false },         dusuk: { ad: 'Hırsı düşük', olumsuz: true } },
  { nitelik: 'sadakat',        yuksek: { ad: 'Kulübüne bağlı', olumsuz: false }, dusuk: { ad: 'Sadakati düşük', olumsuz: true } },
  { nitelik: 'profesyonellik', yuksek: { ad: 'Profesyonel', olumsuz: false },    dusuk: { ad: 'Profesyonel değil', olumsuz: true } },
  { nitelik: 'mizac',          yuksek: { ad: 'Duygusal', olumsuz: true },        dusuk: { ad: 'Soğukkanlı', olumsuz: false } },
];

 
export function kisilikEtiketleri(k) {
  const l = [];
  if (!k) return l;
  KISILIK_ETIKETLERI.forEach((t, sira) => {
    const v = Number(k[t.nitelik]);
    if (!Number.isFinite(v)) return;
    const e = v >= ETIKET_YUKSEK ? t.yuksek : v <= ETIKET_DUSUK ? t.dusuk : null;
    if (e) l.push({ ad: e.ad, olumsuz: e.olumsuz, nitelik: t.nitelik, deger: v, _uc: Math.abs(v - 10), _sira: sira });
  });
  return l.sort((a, b) => b._uc - a._uc || a._sira - b._sira).map(({ _uc, _sira, ...x }) => x);
}

 
export function gorunurEtiketler(k) { return kisilikEtiketleri(k).map(x => x.ad); }

 
export function kisilikSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
   
  const ONCE = { tm123: [12, 16, 5, 6], tm3333: [4, 13, 18, 10], tm8198: [11, 15, 15, 16], g1: [15, 10, 7, 8] };
  const fark = Object.entries(ONCE).filter(([id, v]) => { const k = karakter({ id }); return [k.hirs, k.sadakat, k.profesyonellik, k.mizac].join() !== v.join(); });
  ok('karakter tohumu ve formulu degismedi (riza.js tasimadan onceki degerlerle birebir)', fark.length === 0, fark.map(x => x[0]).join(','));
  const N = 20000, say = {};
  let enCok = 0, sirasiz = 0, kesme = 0;
  for (let i = 0; i < N; i++) {
    const k = karakter({ id: 'o' + i }), e = kisilikEtiketleri(k);
    enCok = Math.max(enCok, e.length);
    for (let j = 1; j < e.length; j++) if (Math.abs(e[j].deger - 10) > Math.abs(e[j - 1].deger - 10)) sirasiz++;
    e.forEach(x => { say[x.ad] = (say[x.ad] || 0) + 1; if (/['’\d]/.test(x.ad)) kesme++; });
    for (const t of KISILIK_ETIKETLERI) {
      const v = k[t.nitelik], var_ = e.find(x => x.nitelik === t.nitelik);
      if ((v >= 16 || v <= 4) !== !!var_) sirasiz += 1000;
    }
  }
  const oran = ad => Math.round((say[ad] || 0) / N * 1000) / 10;
  const hepsi = KISILIK_ETIKETLERI.flatMap(t => [t.yuksek.ad, t.dusuk.ad]);
  ok('sekiz etiketin hepsi gorunur, olumsuzlar dahil; her biri %8-12 (simetrik esik 16 / 4)', hepsi.every(a => oran(a) >= 8 && oran(a) <= 12), hepsi.map(a => a + ' %' + oran(a)).join(' · '));
  ok('her uc niteligin etiketi var, ortadakilerin yok; en belirgin once', sirasiz === 0 && enCok <= 4, 'en cok ' + enCok);
  ok('etiket metninde kesme ve rakam yok (ekran metni kurali)', kesme === 0);
  ok('gercek oyuncu (tm kimligi) da olumsuz etiket alir: hepsi gorunur', gorunurEtiketler(karakter({ id: 'tm3333' })).join(',') === 'Profesyonel,Hırsı düşük' && kisilikEtiketleri(karakter({ id: 'tm3333' }))[1].olumsuz === true, gorunurEtiketler(karakter({ id: 'tm3333' })).join(','));
  ok('bos ya da eksik girdi bozmaz', gorunurEtiketler(null).length === 0 && gorunurEtiketler({ hirs: 'x' }).length === 0);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
