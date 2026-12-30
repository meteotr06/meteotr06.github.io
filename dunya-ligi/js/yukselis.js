

import { alinanPuan, beklentiDurumu } from './beklenti.js?v=167955233660272';
import { macBeklentisi } from './gelenkutusu.js?v=167955233660272';

export const GUVEN = {
  temel: 60, puanKat: 3, puanSinir: 30, siraKat: 1.5, siraSinir: 12, siraHafta: 5, formKat: 8, formSinir: 8, eksiKasa: -8,
  uyariEsik: 45, kesintiEsik: 30, devirArti: 5, devirEksi: -5,
  butce: 1.5,           
};
const kirp = (v, a, b) => Math.max(a, Math.min(b, v)), t1 = v => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), y3 = x => Math.round(x * 1000) / 1000;
const isaretli = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

 
export function hedefBul(beklenenSira, n) {
  const s = Number(beklenenSira); if (!(s >= 1)) return null;
  return s === 1 ? { ad: 'şampiyonluk', sira: 1 } : s <= 4 ? { ad: 'ilk dört', sira: 4 } : s <= 9 ? { ad: 'ilk dokuz', sira: 9 } : { ad: `ilk ${Math.max(10, n - 3)}`, sira: Math.max(10, n - 3) };
}
 
const EK_ = { b: { in: ['', 'in', 'nin', 'ün', 'ün', 'in', 'nın', 'nin', 'in', 'un'], e: ['', 'e', 'ye', 'e', 'e', 'e', 'ya', 'ye', 'e', 'a'] }, o: { in: ['', 'un', 'nin', 'un', 'ın', 'nin', 'ın', 'in', 'in', 'ın'], e: ['', 'a', 'ye', 'a', 'a', 'ye', 'a', 'e', 'e', 'a'] } };
const ekli = (n, tur) => { const v = Math.abs(Math.round(n)), b = v % 10, o = Math.floor(v / 10) % 10; return `${n}’${b ? EK_.b[tur][b] : o ? EK_.o[tur][o] : v ? (tur === 'in' ? 'ün' : 'e') : tur === 'in' ? 'ın' : 'a'}`; };
export const sayiIn = n => ekli(n, 'in'), sayiE = n => ekli(n, 'e');
 
export const hedefYazi = h => (h.sira === 1 ? 'Hedef şampiyonluk' : `Hedef ${h.sira}. sıra ya da üstü`);
export const hedefIster = h => ({ 1: 'şampiyonluk', 4: 'ilk dörde girmemizi', 9: 'ilk dokuza girmemizi' })[h.sira] || `ilk ${sayiE(h.sira)} girmemizi`;
export function beklenenSira(lig, id) {
  const b = lig && lig.beklenti; if (!b || b.sezon !== (lig.sezon || null) || !Number.isFinite(Number(b.puan && b.puan[id]))) return null;
  return lig.takimlar.map(t => t.id).sort((x, y) => b.puan[y] - b.puan[x]).indexOf(id) + 1;
}

 
export function guvenHesapla(lig, id, kurallar, tablo) {
  const bs = beklenenSira(lig, id), n = (lig.takimlar || []).length, hedef = hedefBul(bs, n); if (!hedef) return null;
  const mac = (lig.fikstur || []).length, oy = Math.min(mac, Number(lig.oynananHafta) || 0), r = tablo.find(x => x.id === id) || { P: 0 }, sira = tablo.indexOf(r) + 1, P = Number(r.P) || 0, G = GUVEN;
  const beklenen = Number(lig.beklenti.puan[id]), pay = Math.round(beklenen * oy / mac * 10) / 10, gv = guvenKaydi(lig), temel = gv && Number.isFinite(Number(gv.temel[id])) ? Number(gv.temel[id]) : G.temel, L = [];
  L.push({ kod: 'temel', ad: 'Sezon başı', puan: temel, yazi: temel > G.temel ? 'Geçen sezonun hedefi tuttu' : temel < G.temel ? 'Geçen sezonun hedefi kaçtı' : 'Yönetimin başlangıç güveni' });
  if (oy) {
    const f = Math.round((P - pay) * 10) / 10; L.push({ kod: 'puan', ad: 'Puan', puan: Math.round(kirp(f * G.puanKat, -G.puanSinir, G.puanSinir)), yazi: `${oy} maçta beklenen ${t1(pay)} puan, aldığın ${P}` });
    if (oy >= G.siraHafta && sira) L.push({ kod: 'sira', ad: 'Sıra', puan: Math.round(kirp((hedef.sira - sira) * G.siraKat, -G.siraSinir, G.siraSinir)), yazi: `${hedefYazi(hedef)}, yerin ${sira}.` });
    const d = beklentiDurumu(lig, id, kurallar); if (d) L.push({ kod: 'form', ad: `Son ${d.n} maç`, puan: Math.round(kirp(d.fark * G.formKat, -G.formSinir, G.formSinir)), yazi: `Beklenen ${t1(d.beklenen)} puan, aldığın ${d.alinan}` });
  }
  const t = lig.takimlar.find(x => x.id === id); if ((Number(t && t.kasa) || 0) < 0) L.push({ kod: 'kasa', ad: 'Kasa', puan: G.eksiKasa, yazi: 'Kasa ekside' });
  const ham = L.reduce((a, x) => a + x.puan, 0), deger = kirp(ham, 0, 100); if (deger !== ham) L.push({ kod: 'sinir', ad: 'Sınır', puan: deger - ham, yazi: 'Güven 0 ile 100 arasındadır' });
  return { deger, nedenler: L.map(x => ({ ...x, isaret: x.kod === 'temel' ? String(x.puan) : isaretli(x.puan) })), hedef, beklenenSira: bs, beklenen, pay, alinan: P, sira: oy ? sira : null, hafta: oy, kalan: mac - oy };
}
 
export const guvenAdi = d => (d >= 70 ? 'Güven tam' : d > 55 ? 'Güven yerinde' : d >= 40 ? 'Güven sallantıda' : d >= GUVEN.kesintiEsik ? 'Güven sarsıldı' : 'Güven tükeniyor');

 
export function guvenKaydi(lig) {
  const Y = lig && lig.yukselis; if (!Y) return null; const sz = lig.sezon || null;
  if (!Y.guven || Y.guven.sezon !== sz) { const eski = (Y.guven && Y.guven.karar) || {}, temel = {}; for (const id in eski) temel[id] = GUVEN.temel + (eski[id].devir || 0); Y.guven = { sezon: sz, temel, uyari: {}, karar: null }; }
  return Y.guven;
}
 
export function guvenHaftasi(lig, kurallar, tablo) {
  const g = guvenKaydi(lig), oy = Number(lig.oynananHafta) || 0; if (!g || !oy || oy >= (lig.fikstur || []).length) return [];
  const yeni = []; for (const t of lig.takimlar) { if (g.uyari[t.id]) continue; const h = guvenHesapla(lig, t.id, kurallar, tablo); if (h && h.deger < GUVEN.uyariEsik) { g.uyari[t.id] = oy; yeni.push({ id: t.id, h }); } }
  return yeni;
}
 
export function sezonKarari(lig, kurallar, tablo) {
  const g = guvenKaydi(lig); if (!g) return null; if (g.karar) return g.karar; const K = {};
  for (const t of lig.takimlar) {
    const h = guvenHesapla(lig, t.id, kurallar, tablo); if (!h) continue; const tuttu = h.sira <= h.hedef.sira, uy = g.uyari[t.id] || 0, kes = !tuttu && h.deger < GUVEN.kesintiEsik && !!uy;
    K[t.id] = { tuttu, tutar: tuttu ? GUVEN.butce : kes ? -GUVEN.butce : 0, guven: h.deger, uyari: uy, sira: h.sira, hedef: h.hedef.sira, ad: h.hedef.ad, devir: tuttu ? GUVEN.devirArti : kes ? GUVEN.devirEksi : 0 };
  }
  return (g.karar = K);
}
 
export function kararOde(lig, karar) {
  const o = {}; for (const t of lig.takimlar) { const k = karar && karar[t.id]; if (!k || !k.tutar) continue; const kasa = Number(t.kasa) || 0, v = k.tutar > 0 ? k.tutar : -Math.min(-k.tutar, Math.max(0, kasa)); if (!v) continue; t.kasa = y3(kasa + v); o[t.id] = y3(v); }
  return o;
}
 
export const gerekenPuan = h => (h && h.kalan > 0 ? Math.max(0, h.beklenen - h.alinan) / h.kalan : null);

 


export function planSirala(isler, n = 3) {
  const enIyi = new Map(), katki = x => (x.agirlik ?? x.kazanc) * (x.mac || 1); for (const x of isler) if (x && x.kazanc > 0) { const e = enIyi.get(x.tur); if (!e || x.kazanc > e.kazanc) enIyi.set(x.tur, x); }
  return [...enIyi.values()].sort((a, b) => katki(b) - katki(a) || (a.tur < b.tur ? -1 : 1)).slice(0, n);
}
export const okYaz = (a, b) => `${t1(a)}\u00a0→\u00a0${t1(b)}`;  

 
const tamMi = m => m && Number.isInteger(m.evGol) && Number.isInteger(m.depGol);
 
export function enIyiMac(lig, id) {
  const L = (lig.sonuclar || []).filter(m => tamMi(m) && (m.ev === id || m.dep === id)).map(m => { const ic = m.ev === id, a = ic ? m.evGol : m.depGol, y = ic ? m.depGol : m.evGol, b = macBeklentisi(m, id); return { hafta: Number(m.hafta), rakip: ic ? m.dep : m.ev, ic, a, y, f: a - y, ih: b && Number.isFinite(b.kazan) ? b.kazan : null }; });
  const g = L.filter(x => x.f > 0), k = g.length ? g : L.filter(x => x.f === 0); if (!k.length) return null;
  return k.sort((p, q) => (p.ih ?? 2) - (q.ih ?? 2) || q.f - p.f || q.a - p.a || p.hafta - q.hafta)[0];
}
export function puanTopla(lig, id, kurallar) { const p = { G: +kurallar.puan.galibiyet, B: +kurallar.puan.beraberlik, M: +kurallar.puan.maglubiyet }; return (lig.sonuclar || []).reduce((t, m) => { const x = alinanPuan(m, id, p); return x === null ? t : t + x; }, 0); }

 
export function yukselisSinamasi() {
  const s = [], ok = (ad, g, not) => s.push({ ad, gecti: !!g, not: String(not == null ? '' : not) }), kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } }, ids = Array.from({ length: 18 }, (_, i) => (i ? 'r' + i : 'ben'));
  const mk = (oy, y) => ({ sezon: 's1', oynananHafta: oy, fikstur: Array(34).fill({}), sonuclar: [], takimlar: ids.map(id => ({ id, kasa: 15 })), beklenti: { sezon: 's1', puan: Object.fromEntries(ids.map((id, i) => [id, i ? 60 - i : 34])) }, yukselis: y === false ? undefined : { surum: 1, bas: 's1', genc: [] } });
  const tb = (P, sira) => { const T = ids.slice(1).map((id, i) => ({ id, P: 50 - i })); T.splice(sira - 1, 0, { id: 'ben', P }); return T; };
  ok('hedef: 1 şampiyonluk, 4 ilk dört, 9 ilk dokuz, 18 takımda 10-18 ilk 15', [1, 4, 9, 10, 18].map(x => hedefBul(x, 18).sira).join() === '1,4,9,15,15');
  const h0 = guvenHesapla(mk(0), 'ben', kur, tb(0, 18)); ok('maç oynanmadan güven 60, tek sebep', h0.deger === 60 && h0.nedenler.length === 1);
  const h = guvenHesapla(mk(17), 'ben', kur, tb(10, 18)); ok('17 maçta beklenen 17,0, alınan 10: puan −21, sıra (15−18)×1,5=−4,5 → −4; toplam 35', h.pay === 17 && h.nedenler[1].puan === -21 && h.nedenler[2].puan === -4 && h.deger === 35, JSON.stringify(h.nedenler));
  let tut = 0; for (let oy = 0; oy <= 34; oy++) for (const P of [0, 5, 20, 60, 100]) { const x = guvenHesapla(mk(oy), 'ben', kur, tb(P, 1 + (P % 18))); if (x.nedenler.reduce((a, q) => a + q.puan, 0) !== x.deger || x.deger < 0 || x.deger > 100) tut++; } ok('175 durumda sebeplerin toplamı = güven, hep 0-100', tut === 0, tut);
  const A = mk(17), y1 = guvenHaftasi(A, kur, tb(10, 18)); ok('uyarı bir kez yazılır, ikinci hafta yinelenmez', y1.some(x => x.id === 'ben') && A.yukselis.guven.uyari.ben === 17 && !guvenHaftasi(A, kur, tb(10, 18)).some(x => x.id === 'ben'));
  const B = mk(34); ok('son maçtan sonra uyarı yazılmaz; uyarısız kesinti yok', guvenHaftasi(B, kur, tb(5, 18)).length === 0 && sezonKarari(B, kur, tb(5, 18)).ben.tutar === 0);
  A.oynananHafta = 34; const k = sezonKarari(A, kur, tb(12, 18)).ben; ok('uyarıldı, güven 30 altında, hedef kaçtı: −1,5', k.tutar === -1.5 && k.guven < 30 && k.uyari === 17, JSON.stringify(k));
  const C = mk(34); ok('hedef tuttu: +1,5', sezonKarari(C, kur, tb(45, 9)).ben.tutar === 1.5);
  A.takimlar[0].kasa = 1; const od = kararOde(A, { ben: k, r1: { tutar: 1.5 } }); ok('kesinti kasada olandan fazla olmaz; aynı kural rakibe de', od.ben === -1 && A.takimlar[0].kasa === 0 && A.takimlar[1].kasa === 16.5, JSON.stringify(od));
  A.sezon = 's2'; A.beklenti.sezon = 's2'; A.oynananHafta = 0; ok('yeni sezonda temel güven −5 ile başlar, uyarı defteri boş', guvenHesapla(A, 'ben', kur, tb(0, 18)).deger === 55 && !Object.keys(A.yukselis.guven.uyari).length);
  const E = mk(17, false), o = JSON.stringify(E); guvenHaftasi(E, kur, tb(5, 18)); sezonKarari(E, kur, tb(5, 18)); guvenHesapla(E, 'ben', kur, tb(5, 18)); ok('eski kariyer (lig.yukselis yok): kayda hiçbir şey yazılmaz', JSON.stringify(E) === o);
  ok('plan: aynı türden biri, büyükten küçüğe, sıfır kazanç girmez', planSirala([{ tur: 'a', kazanc: 1 }, { tur: 'a', kazanc: 2 }, { tur: 'b', kazanc: 3 }, { tur: 'c', kazanc: 0 }]).map(x => x.tur + x.kazanc).join() === 'b3,a2');
  ok('plan: kalıcı 0,5 güç kalan 30 maçta, tek maçlık 1,8 güçten önce gelir', planSirala([{ tur: 'stil', kazanc: .18, agirlik: 1.8 }, { tur: 'transfer', kazanc: .5, mac: 30 }]).map(x => x.tur).join() === 'transfer,stil');
  ok('sayı ekleri: 30’un 45’in 40’ın 20’nin 6’nın 3’ün · 44’e 40’a 36’ya 42’ye 15’e 100’e 0’a 30’a', [30, 45, 40, 20, 6, 3].map(sayiIn).join(' ') === '30’un 45’in 40’ın 20’nin 6’nın 3’ün' && [44, 40, 36, 42, 15, 100, 0, 30].map(sayiE).join(' ') === '44’e 40’a 36’ya 42’ye 15’e 100’e 0’a 30’a');
  ok('güven sözü: 70 tam, 60 ve 56 yerinde, 55, 49 ve 40 sallantıda, 39 ve 30 sarsıldı, 29 tükeniyor', [70, 60, 56, 55, 49, 40, 39, 30, 29].map(x => guvenAdi(x).slice(6)).join() === 'tam,yerinde,yerinde,sallantıda,sallantıda,sallantıda,sarsıldı,sarsıldı,tükeniyor');
  ok('hedefin istek cümlesi her basamakta var', [1, 4, 9, 10].map(x => hedefIster(hedefBul(x, 18))).join('|') === 'şampiyonluk|ilk dörde girmemizi|ilk dokuza girmemizi|ilk 15’e girmemizi');
  return s;
}
