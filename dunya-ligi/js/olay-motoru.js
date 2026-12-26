

import { kondisyonAcikMi } from './kondisyon.js?v=143066390915068';
import { uretec, tohumla } from './simulasyon.js?v=143066390915068';

export const VARSAYILAN_OLAY = {
  acik: true,           
  butce: 'normal',
  butceler: { kapali: [0, 0], az: [2, 3], normal: [4, 6], cok: [7, 10] },
  ilkHafta: 3,           
  enAzBosluk: 1,         
  kurakHafta: 4,         
  kurakKat: 2,
  zorunluSira: 6,       

};

export function olayAyari(kurallar) {
  const u = kurallar && kurallar.olay;
  const a = Object.assign({}, VARSAYILAN_OLAY, (u && typeof u === 'object') ? u : {});
  a.acik = a.acik !== false;    
  if (!a.butceler || !a.butceler[a.butce]) a.butce = VARSAYILAN_OLAY.butce;
  for (const k of ['ilkHafta', 'enAzBosluk', 'kurakHafta', 'kurakKat', 'zorunluSira']) { const v = Number(a[k]); a[k] = Number.isFinite(v) && v >= 0 ? v : VARSAYILAN_OLAY[k]; }
  return a;
}

 
export function olayPlani(haftaSayisi, ayar, tohum) {
  const a = ayar || olayAyari(null), H = Math.max(0, Math.floor(Number(haftaSayisi) || 0)), [en, cok] = (a.butceler[a.butce] || [0, 0]);
  if (!H || cok <= 0) return [];
  const r = uretec(tohumla('olay-plan|' + String(tohum || '')));
  const hedef = en + Math.floor(r() * (cok - en + 1)), adim = a.enAzBosluk + 1;
  const sigar = Math.floor((H - a.ilkHafta) / adim) + 1;    
  const n = Math.max(0, Math.min(hedef, sigar));
  if (!n) return [];
   
  const serbest = (H - a.ilkHafta) - (n - 1) * adim, kesik = [];
  for (let i = 0; i < n; i++) kesik.push(Math.floor(r() * (serbest + 1)));
  kesik.sort((x, y) => x - y);
  return kesik.map((k, i) => a.ilkHafta + k + i * adim);
}



export function olaySec(katalog, gecmis, ayar, r, baglam) {
  const a = ayar || olayAyari(null), g = gecmis || [], cikan = new Set(g.map(x => x.kod)), son = g[g.length - 1];
  let aday = (katalog || []).filter(o => o && o.kod && !cikan.has(o.kod) && (Number(o.agirlik) || 0) > 0 && (typeof o.uygun !== 'function' || o.uygun(baglam)));
  if (son && son.agir && son.olumsuz) aday = aday.filter(o => !o.olumsuz);    
  if (!aday.length) return null;
  const kategoriler = [...new Set((katalog || []).map(o => o && o.kategori).filter(Boolean))];
  const kurak = k => { let n = 0; for (let i = g.length - 1; i >= 0 && g[i].kategori !== k; i--) n++; return n; };    
  const zorunlu = kategoriler.filter(k => kurak(k) >= a.zorunluSira && g.length >= a.zorunluSira && aday.some(o => o.kategori === k));
  if (zorunlu.length) { zorunlu.sort((x, y) => kurak(y) - kurak(x) || String(x).localeCompare(String(y))); aday = aday.filter(o => o.kategori === zorunlu[0]); }
  const w = aday.map(o => (Number(o.agirlik) || 0) * (kurak(o.kategori) >= a.kurakHafta ? a.kurakKat : 1)), top = w.reduce((s, x) => s + x, 0);
  let x = r() * top;
  for (let i = 0; i < aday.length; i++) { x -= w[i]; if (x < 0) return aday[i]; }
  return aday[aday.length - 1];
}



export const KATALOG = [
   
  

  

  { kod: 'otel', kategori: 'dis', agirlik: 2, olumsuz: true, kondisyon: 6, baslik: 'Otelde uykusuz gece',
    metin: 'Takım otelinde gece boyunca alarm çaldı, oyuncular uyuyamadı. Kadronun kondisyonu {etki} puan düştü.' },
  { kod: 'seyahat', kategori: 'dis', agirlik: 2, olumsuz: true, kondisyon: 4, baslik: 'Uçuş rötarı',
    metin: 'Takım saatlerce havalimanında bekledi. Kadronun kondisyonu {etki} puan düştü.' },
];



export function olayUygula(lig, kurallar, o, r, kondisyon) {
  const ben = (lig.takimlar || []).find(t => t && t.id === 'ben'), def = lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu;
  if (!ben || !def || !o) return null;
  if (o.kisi) {
    const aday = (ben.kadro || []).filter(x => x && def[x.id] && !(Number(def[x.id].kalanHafta) > 0)).sort((x, y) => String(x.id).localeCompare(String(y.id)));
    const kisiler = [];
    for (let i = 0; i < o.kisi && aday.length; i++) kisiler.push(aday.splice(Math.floor(r() * aday.length), 1)[0]);
    if (!kisiler.length) return null;
    for (const x of kisiler) {
      const k = def[x.id]; k.kalanHafta = 1; k.toplamHafta = 1; k.bant = 'hastalık'; k.hasta = { tur: 'sindirim', siddet: 'kisa', ad: o.kod === 'zehir' ? 'yemek zehirlenmesi' : String(o.sebep || 'hastalık'), hafta: Number(lig.oynananHafta) || 0, olay: o.kod };    
      if (kondisyon && Array.isArray(kondisyon.yeniSakatlar)) kondisyon.yeniSakatlar.push({ id: x.id, ad: x.ad, mevki: x.mevki, takim: 'ben', hafta: 1, bant: 'hastalık', sebep: o.sebep, olay: o.kod });
    }
    return { kisiler: kisiler.map(x => x.id), etki: 1, ileti: null };    
  }
  if (o.kondisyon) {
    const etki = Math.max(0, Math.round(Number(o.kondisyon) || 0)), taban = Number(((kurallar || {}).kondisyon || {}).taban);
    const alt = Number.isFinite(taban) ? taban : 0, kisiler = [];
    for (const x of ben.kadro || []) { const k = x && def[x.id]; if (!k) continue; const once = Number.isFinite(Number(k.kondisyon)) ? Number(k.kondisyon) : 100; k.kondisyon = Math.max(alt, once - etki); kisiler.push(x.id); }
    if (!kisiler.length || !etki) return null;
    return { kisiler, etki, ileti: { baslik: o.baslik, metin: String(o.metin || '').replace('{etki}', String(etki)) } };
  }
  return null;
}



export function haftaOlayiniIsle(lig, kurallar, hafta, kondisyon) {
  const a = olayAyari(kurallar);
  if (!a.acik || !lig || !kondisyonAcikMi(kurallar)) return null;
  const ben = (lig.takimlar || []).find(t => t && t.id === 'ben'), def = lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu;
  if (!ben || !def) return null;
  if (!lig.olayDefteri || lig.olayDefteri.sezon !== (lig.sezon || null)) lig.olayDefteri = { sezon: lig.sezon || null, gecmis: [] };
  const d = lig.olayDefteri;
  if (d.gecmis.some(x => x.hafta === hafta)) return null;    
  const plan = olayPlani((lig.fikstur || []).length, a, String(lig.sezon || '') + '|' + String((lig.kondisyonDefteri || {}).tohum || ''));
  if (!plan.includes(hafta)) return null;
  const r = uretec(tohumla('olay|' + String(lig.sezon || '') + '|' + hafta));
  const o = olaySec(KATALOG, d.gecmis, a, r, { lig, takim: ben });
  if (!o) return null;
  const u = olayUygula(lig, kurallar, o, r, kondisyon);
  if (!u) return null;
  d.gecmis.push({ hafta, kod: o.kod, kategori: o.kategori, agir: !!o.agir, olumsuz: !!o.olumsuz, kisiler: u.kisiler, etki: u.etki });
  return { olay: o.kod, kisiler: u.kisiler, etki: u.etki, ileti: u.ileti };
}

 
export function sezonOlaylari(katalog, haftaSayisi, ayar, tohum, baglam) {
  const a = ayar || olayAyari(null), plan = olayPlani(haftaSayisi, a, tohum), r = uretec(tohumla('olay-sec|' + String(tohum || ''))), gecmis = [], out = [];
  for (const h of plan) { const o = olaySec(katalog, gecmis, a, r, Object.assign({ hafta: h }, baglam || {})); if (!o) continue; gecmis.push({ kod: o.kod, kategori: o.kategori, agir: !!o.agir, olumsuz: !!o.olumsuz }); out.push({ hafta: h, olay: o }); }
  return out;
}

 
export function olayMotoruSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const KAT = [
    { kod: 'grip', kategori: 'saglik', agirlik: 3, olumsuz: true }, { kod: 'zehir', kategori: 'saglik', agirlik: 2, olumsuz: true, agir: true },
    { kod: 'otel', kategori: 'dis', agirlik: 2, olumsuz: true }, { kod: 'seyahat', kategori: 'dis', agirlik: 2, olumsuz: true },
    { kod: 'maas', kategori: 'para', agirlik: 1.5, olumsuz: true, agir: true }, { kod: 'sponsor', kategori: 'para', agirlik: 1 },
    { kod: 'taraftar', kategori: 'taraftar', agirlik: 1.2 }, { kod: 'protesto', kategori: 'taraftar', agirlik: 0.8, olumsuz: true },
    { kod: 'izin', kategori: 'kisilik', agirlik: 1.1 }, { kod: 'kaptan', kategori: 'kisilik', agirlik: 0.6 }, { kod: 'belgesel', kategori: 'medya', agirlik: 0.4 },
  ];
  const a = olayAyari(null);
  ok('K-DL21: varsayilan ACIK, butce normal; acikca false yazilinca kapali; bozuk butce normale doner', a.acik === true && a.butce === 'normal' && olayAyari({ olay: { acik: false } }).acik === false && olayAyari({ olay: { butce: 'yok' } }).butce === 'normal');
  ok('ayni tohum ayni plan, farkli tohum farkli', JSON.stringify(olayPlani(34, a, 's1')) === JSON.stringify(olayPlani(34, a, 's1')) && JSON.stringify(olayPlani(34, a, 's1')) !== JSON.stringify(olayPlani(34, a, 's2')));
  ok('kapali butce ve 0 hafta: olay yok', olayPlani(34, olayAyari({ olay: { butce: 'kapali' } }), 'x').length === 0 && olayPlani(0, a, 'x').length === 0);
  ok('kisa sezonda kurala sigmayan olay sayisi kisalir (5 hafta, ilk 3, bosluk 1 -> en cok 2)', olayPlani(5, olayAyari({ olay: { butce: 'cok' } }), 'k').length <= 2);
   
  const ihlal = { sayi: 0, ilk: 0, bosluk: 0, tekrar: 0, dinlenme: 0, kurak: 0 }, dag = {};
  for (const butce of ['az', 'normal', 'cok']) for (const H of [14, 34]) for (let i = 0; i < 40; i++) {
    const ay = olayAyari({ olay: { butce } }), [en, cok] = ay.butceler[butce], so = sezonOlaylari(KAT, H, ay, butce + H + '|' + i);
    if (so.length < Math.min(en, Math.floor((H - ay.ilkHafta) / (ay.enAzBosluk + 1)) + 1) || so.length > cok) ihlal.sayi++;
    if (so.length && so[0].hafta < ay.ilkHafta) ihlal.ilk++;
    for (let j = 1; j < so.length; j++) { if (so[j].hafta - so[j - 1].hafta < ay.enAzBosluk + 1) ihlal.bosluk++; if (so[j - 1].olay.agir && so[j - 1].olay.olumsuz && so[j].olay.olumsuz) ihlal.dinlenme++; }
    if (new Set(so.map(x => x.olay.kod)).size !== so.length) ihlal.tekrar++;
    for (const x of so) dag[x.olay.kategori] = (dag[x.olay.kategori] || 0) + 1;
  }
  ok('KABUL 240 sezon: sayi butcede, ilk hafta, bosluk, tekrar, dinlenme ihlali 0', Object.values(ihlal).every(v => v === 0), JSON.stringify(ihlal));
  ok('(bilgi) kategori dagilimi 240 sezonda', true, JSON.stringify(dag));
  {  
    const kd = Array.from({ length: 6 }, (_, i) => ({ id: 'p' + i, ad: 'P' + i, mevki: 'OS' }));
    const L = (sz = 's9') => ({ sezon: sz, fikstur: Array.from({ length: 14 }, () => ({})), takimlar: [{ id: 'ben', kadro: kd.map(x => Object.assign({}, x)) }], kondisyonDefteri: { tohum: 7, oyuncu: Object.fromEntries(kd.map(x => [x.id, { kalanHafta: 0 }])) } });
    const kur = { olay: { acik: true, butce: 'cok' }, kondisyon: { acik: true } };
     
    ok('2.2: katalogda yalnız bizim kulübe çıkan sağlık olayı YOK (herkese aynı kural)', !KATALOG.some(k => k.kategori === 'saglik' || k.kisi));
    const L1 = L('s9'), plan = olayPlani(14, olayAyari(kur), 's9|7'), h = { yeniSakatlar: [] }, s1 = olayUygula(L1, kur, { kod: 'elle', kategori: 'saglik', kisi: 2, sebep: 'elle' }, uretec(tohumla('k')), h);
    const hasta = Object.entries(L1.kondisyonDefteri.oyuncu).filter(([, k]) => k.kalanHafta === 1);
    ok('2.2 (mekanizma, elle): kişi olayı seçilen 2 oyuncuyu 1 hafta hasta yapar, kutu satırı bant hastalık',
      s1 && s1.kisiler.length === 2 && hasta.length === 2 && h.yeniSakatlar.length === 2 && h.yeniSakatlar.every(x => x.bant === 'hastalık' && x.hafta === 1 && x.takim === 'ben'), JSON.stringify(s1));
    const plansiz = Array.from({ length: 14 }, (_, i) => i + 1).find(w => !plan.includes(w));
    const kapali = haftaOlayiniIsle(L(), { olay: { acik: false }, kondisyon: { acik: true } }, plan[0], { yeniSakatlar: [] }), kondKapali = haftaOlayiniIsle(L(), { olay: { acik: true, butce: 'cok' }, kondisyon: { acik: false } }, plan[0], { yeniSakatlar: [] });
    {  
      const Lo = L(); Lo.kondisyonDefteri.oyuncu.p0.kondisyon = 70; Lo.kondisyonDefteri.oyuncu.p1.kondisyon = 3;
      const uo = olayUygula(Lo, kur, KATALOG.find(o => o.kod === 'otel'), uretec(tohumla('o')), { yeniSakatlar: [] });
      ok('2.3: otel kadronun kondisyonunu 6 dusurur (70->64, 3->0 tabana kirpilir, kaydi olmayan 100->94); ileti etkiyi yazar; sakatlik kanalina satir yok',
        uo && uo.etki === 6 && Lo.kondisyonDefteri.oyuncu.p0.kondisyon === 64 && Lo.kondisyonDefteri.oyuncu.p1.kondisyon === 0 && Lo.kondisyonDefteri.oyuncu.p2.kondisyon === 94
        && uo.kisiler.length === 6 && /6 puan düştü/.test(uo.ileti.metin) && uo.ileti.baslik === 'Otelde uykusuz gece', JSON.stringify(uo)); }
    ok('2.2: kural kapali, kondisyon kapali ya da plansiz hafta -> olay yok, defter degismez', kapali === null && kondKapali === null && haftaOlayiniIsle(L(), kur, plansiz, { yeniSakatlar: [] }) === null); }
  {  
    const g3 = [{ kod: 'grip', kategori: 'saglik' }, { kod: 'otel', kategori: 'dis' }, { kod: 'sponsor', kategori: 'para' }], r0 = uretec(tohumla('z'));
    const a3 = olayAyari({ olay: { zorunluSira: 3 } }), sec = olaySec(KAT, g3, a3, r0, {}), secYok = olaySec(KAT.map(o => o.kategori === 'medya' ? Object.assign({}, o, { uygun: () => false }) : o), g3, a3, uretec(tohumla('z')), {});
    ok('O-3: 3 olaydir cikmayan kategori zorunlu secilir; uygun olayi yoksa zorlanmaz', sec && sec.kategori !== 'saglik' && sec.kategori !== 'dis' && sec.kategori !== 'para' && secYok && secYok.kategori !== 'medya', (sec && sec.kod) + ' / ' + (secYok && secYok.kod));
    const ag = olaySec(KAT, [{ kod: 'zehir', kategori: 'saglik', agir: true, olumsuz: true }], a, uretec(tohumla('d')), {});
    ok('O-5: agir olumsuzdan sonra olumsuz secilmez', ag && !ag.olumsuz, ag && ag.kod); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
