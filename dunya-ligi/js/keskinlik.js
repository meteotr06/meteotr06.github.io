

import { oynayanlar, oynananDk } from './mac-oynayan.js?v=143066390915068';

export const VARSAYILAN_KESKINLIK = {
  acik: true,
  baslangic: 100,      
  artis: 15,           
  dusus: 9,            
  sakatDusus: 12,      
  taban: 30,
  etki: 0.05,          
};
const sayi = (x, v) => (Number.isFinite(Number(x)) ? Number(x) : v);
export function keskinlikAyar(kurallar) { return Object.assign({}, VARSAYILAN_KESKINLIK, (kurallar && kurallar.keskinlik) || {}); }
 
export function keskinlikAcikMi(kurallar) { const k = (kurallar && kurallar.kondisyon) || {}; return k.acik !== false && !!keskinlikAyar(kurallar).acik; }
function defter(lig) { lig.keskinlikDefteri = lig.keskinlikDefteri || {}; const d = lig.keskinlikDefteri; d.oyuncu = d.oyuncu || {}; d.islenen = d.islenen || {}; return d; }
 
export function keskinlikAl(lig, oyuncu, kurallar) {
  const a = keskinlikAyar(kurallar), id = typeof oyuncu === 'string' ? oyuncu : oyuncu && oyuncu.id;
  const v = lig && lig.keskinlikDefteri && lig.keskinlikDefteri.oyuncu ? lig.keskinlikDefteri.oyuncu[id] : undefined;
  return Math.max(a.taban, Math.min(100, sayi(v, a.baslangic)));
}
 
export function keskinlikCarpani(lig, oyuncu, kurallar) {
  if (!keskinlikAcikMi(kurallar)) return 1;
  const a = keskinlikAyar(kurallar), v = keskinlikAl(lig, oyuncu, kurallar);
  return Math.round((1 - Math.max(0, Math.min(0.5, sayi(a.etki, 0))) * (1 - v / 100)) * 10000) / 10000;
}


export function keskinlikHaftasiniIsle(lig, kurallar, haftaSonuclari) {
  if (!lig || !keskinlikAcikMi(kurallar)) return null;
  const a = keskinlikAyar(kurallar), d = defter(lig), an = String(lig.sezon || '') + '|' + ((haftaSonuclari && haftaSonuclari[0] && Number(haftaSonuclari[0].hafta)) || Number(lig.oynananHafta) || 0);    
  if (d.islenen[an]) return null;
  const dk = {};
  for (const s of haftaSonuclari || []) for (const trf of ['ev', 'dep']) {
    const liste = s && s[trf + 'OnbirId']; if (!Array.isArray(liste) || !liste.length) continue;
    const dkVar = !!s[trf + 'Dakika'];
    for (const id of dkVar ? oynayanlar(s, trf) : liste) if (id) dk[String(id)] = Math.max(dk[String(id)] || 0, dkVar ? Math.max(0, Math.min(90, oynananDk(s, trf, id))) : 90);
  }
  if (!Object.keys(dk).length) return null;    
  const ko = (lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {}, sonuc = { yukselen: 0, dusen: 0 };
  for (const t of lig.takimlar || []) for (const o of t.kadro || []) {
    if (!o) continue; const id = String(o.id), once = keskinlikAl(lig, o, kurallar); let v;
    if (dk[id] > 0) v = once + a.artis * dk[id] / 90;
    else v = once - (ko[id] && ko[id].kalanHafta > 0 ? a.sakatDusus : a.dusus);
    v = Math.round(Math.max(a.taban, Math.min(100, v)) * 10) / 10; d.oyuncu[id] = v; if (v > once) sonuc.yukselen++; else if (v < once) sonuc.dusen++;
  }
  d.islenen = { [an]: 1 };    
  return sonuc;
}
 
export function keskinlikSezonuSifirla(lig, kurallar) {
  if (!lig || !lig.keskinlikDefteri) return; const a = keskinlikAyar(kurallar), d = defter(lig);
  for (const id of Object.keys(d.oyuncu)) d.oyuncu[id] = a.baslangic;
}
 
export function keskinlikYazi(v) { return v >= 95 ? 'Maça tam hazır' : v >= 80 ? 'Maç temposunda' : v >= 60 ? 'Biraz paslı' : 'Maç eksiği var'; }

 
export function keskinlikSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) });
  const K = { kondisyon: { acik: true } };
  const lig = () => ({ sezon: '2030-31', oynananHafta: 1, takimlar: [{ id: 'a', kadro: [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }, { id: 'p4' }] }], kondisyonDefteri: { oyuncu: { p3: { kalanHafta: 2 } } } });
  const hafta = (n, ids) => [{ hafta: n, ev: 'a', dep: 'b', evOnbirId: ids, depOnbirId: [] }];
  const L = lig();
  t('kaydı olmayan oyuncu başlangıçta (100), çarpan 1', keskinlikAl(L, 'p1', K) === 100 && keskinlikCarpani(L, 'p1', K) === 1);
  L.keskinlikDefteri = { oyuncu: { p1: 70, p2: 70, p3: 70, p4: 31 }, islenen: {} };
  const r = keskinlikHaftasiniIsle(L, K, hafta(1, ['p1']));
  const o = L.keskinlikDefteri.oyuncu;
  t('90 dk oynayan +15 (70 → 85)', o.p1 === 85, o.p1);
  t('sağlıklı oynamayan −9 (70 → 61)', o.p2 === 61, o.p2);
  t('sakat oynamayan −12 (70 → 58)', o.p3 === 58, o.p3);
  t('taban 30 (31 → 30)', o.p4 === 30, o.p4);
  t('sayım: 1 yükselen 3 düşen', r && r.yukselen === 1 && r.dusen === 3, JSON.stringify(r));
  t('aynı hafta ikinci kez işlenmez', keskinlikHaftasiniIsle(L, K, hafta(1, ['p1'])) === null && o.p1 === 85);
  t('çarpan en düşükte 0,965 (30)', keskinlikCarpani(L, 'p4', K) === 0.965, keskinlikCarpani(L, 'p4', K));
  keskinlikHaftasiniIsle(L, K, hafta(2, ['p1'])); keskinlikHaftasiniIsle(L, K, hafta(3, ['p1']));
  t('her hafta oynayan 100 seviyesinde durur (85 → 100 → 100)', o.p1 === 100, o.p1);
  t('kadro kaydı olmayan hafta dokunmaz', keskinlikHaftasiniIsle(L, K, [{ hafta: 9, ev: 'a', dep: 'b' }]) === null && o.p2 === 43, o.p2);
  const KP = { kondisyon: { acik: false } };
  t('kondisyon kapalıysa keskinlik de kapalı (çarpan 1, işlenmez)', keskinlikCarpani(L, 'p4', KP) === 1 && keskinlikHaftasiniIsle(lig(), KP, hafta(1, ['p1'])) === null);
  keskinlikSezonuSifirla(L, K);
  t('yeni sezon herkes 100', ['p1', 'p2', 'p3', 'p4'].every(id => o[id] === 100));
  t('yazı bantları', keskinlikYazi(100) === 'Maça tam hazır' && keskinlikYazi(85) === 'Maç temposunda' && keskinlikYazi(61) === 'Biraz paslı' && keskinlikYazi(30) === 'Maç eksiği var');
  return s;
}
