

import { teklifiDenetle, pencereDurumu, pencereMetni, VARSAYILAN_DEGERLENDIRME } from './transfer.js?v=216523512479917';
import { pazarlikAc, karsiTalep } from './pazarlik.js?v=216523512479917';
import { ilgi, rizaGirdisi } from './riza.js?v=216523512479917';
import { ilkOnbir, uretec, tohumla } from './simulasyon.js?v=216523512479917';
import { harcanabilirKasa } from './sezonprimi.js?v=216523512479917';

export const AYAR = { enCokListe: 3, enCokTeklif: 2, enAzFark: 2, kasaPayi: 0.6, kucuk: 0.05, acilisAlt: 0.78, acilisUst: 0.94, enAzOran: 0.55, enCokIz: 60 };
const BEN = 'ben', hafta = lig => Number(lig && lig.oynananHafta) || 0, bul = (lig, id) => lig.takimlar.find(t => t.id === id), yuv = v => Math.floor(v * 20 + 1e-9) / 20, r3 = v => Math.round(v * 1000) / 1000;
const an = lig => (lig.sezon || '') + '|' + hafta(lig);

function defter(lig) {
  const s = lig.sezon || null; if (!lig.satilik7 || lig.satilik7.sezon !== s) lig.satilik7 = { sezon: s, no: 0, L: [], an: '', cevap: {}, iz: [] };
  return lig.satilik7;
}
export const listede = (lig, id) => !!(lig.satilik7 && lig.satilik7.sezon === (lig.sezon || null) && lig.satilik7.L.some(x => x.id === id));
export const liste = lig => (lig.satilik7 && lig.satilik7.sezon === (lig.sezon || null) ? lig.satilik7.L.map(x => x.id) : []);
export const cevap = (lig, id) => (lig.satilik7 && lig.satilik7.cevap && lig.satilik7.an === an(lig) ? lig.satilik7.cevap[id] || null : null);

 
export function satisaKoy(lig, kurallar, id) {
  const ben = bul(lig, BEN), o = ben && ben.kadro.find(x => x && x.id === id), D = defter(lig);
  if (!o) return { tamam: false, sebep: 'Bu oyuncu kadronda değil.' };
  if (o.altyapi) return { tamam: false, sebep: 'Altyapıdan çağrılan oyuncu satılamaz; maçtan sonra altyapıya döner.' };
  if (listede(lig, id)) return { tamam: false, sebep: 'Bu oyuncu zaten satışta.' };
  if (D.L.length >= AYAR.enCokListe) return { tamam: false, sebep: `Aynı anda en çok ${AYAR.enCokListe} oyuncu satışa konur. Önce birini listeden çıkar.` };
  D.L.push({ id, h: hafta(lig) }); sor(lig, kurallar, id); return { tamam: true, cevap: cevap(lig, id) };
}
 
export function satistanCek(lig, id) {
  const D = defter(lig), i = D.L.findIndex(x => x.id === id); if (i < 0) return false; D.L.splice(i, 1); delete D.cevap[id];
  for (const k of ((lig.gelenTeklif || {}).l) || []) if (k.satilik && k.y === id && k.durum === 'acik') { k.durum = 'gecti'; k.sebep = 'Oyuncuyu satış listesinden çıkardın.'; }
  esitle(lig); return true;
}
 
export function satilikIsle(lig, kurallar) {
  if (!lig.satilik7) return false; if (lig.satilik7.sezon !== (lig.sezon || null)) { defter(lig); return true; }
  const D = lig.satilik7; let degisti = esitle(lig); const ben = bul(lig, BEN), v = new Set(((ben && ben.kadro) || []).map(o => o && o.id)), n = D.L.length;
  D.L = D.L.filter(x => v.has(x.id)); if (D.L.length !== n) degisti = true;
  if (D.an === an(lig)) return degisti;
  D.an = an(lig); D.cevap = {}; for (const x of D.L) sor(lig, kurallar, x.id); return true;
}
 
function esitle(lig) {
  const D = lig.satilik7; if (!D) return false; let n = 0; const G = ((lig.gelenTeklif || {}).l) || [];
  const ben = bul(lig, BEN), var_ = new Set(((ben && ben.kadro) || []).map(o => o && o.id));
  for (const q of D.iz) { if (q.son) continue; const t = (lig.transferler || []).find(x => x.kimdenId === BEN && x.kimeId === q.kime && (x.sezon || null) === D.sezon && Number(x.hafta) >= q.h && (x.gidenId || []).includes(q.y)); if (t) { q.son = { h: hafta(lig), durum: 'satildi', sebep: '' }; n++; continue; } if (!var_.has(q.y)) { q.son = { h: hafta(lig), durum: (lig.transferler || []).some(x => x.tur !== 'serbest' && (x.sezon || null) === D.sezon && Number(x.hafta) >= q.h && ((x.kimdenId === BEN && (x.gidenId || []).includes(q.y)) || (x.kimeId === BEN && (x.gelenId || []).includes(q.y)))) ? 'baska' : 'ayrildi', sebep: '' }; n++; continue; }    
    const k = G.find(x => x.no === q.no); if (k && (k.durum === 'acik' || k.durum === 'kabul') && k.hafta === hafta(lig)) continue; q.son = { h: hafta(lig), durum: 'olmadi', sebep: k ? SON[k.durum] || '' : '' }; n++; }
  return !!n;
}
const SON = { red: 'Teklifi geri çevirdin.', koptu: 'Görüşme koptu.', gecti: 'Süresi doldu.', cekildi: 'Kulüp vazgeçti.', kabul: 'İmza atılmadı.' };

 
 
export function ihtiyac(lig, kurallar, al, Y) {
  const xi = new Set(ilkOnbir(al.kadro, Math.min(11, al.kadro.length)).map(o => o.id)), ayni = al.kadro.filter(o => o.mevki === Y.mevki).sort((a, b) => a.reyting - b.reyting || (a.id < b.id ? -1 : 1)), as = ayni.filter(o => xi.has(o.id)), X = as[0] || null;
  const kasa = r3(Math.max(0, harcanabilirKasa(lig, al))), taban = { kime: al.id, ad: al.ad, kasa, X: X ? { id: X.id, ad: X.ad, guc: X.reyting } : null, adet: ayni.length };
  if (X && Y.reyting >= X.reyting + AYAR.enAzFark) return { ...taban, tur: 'ilk11', fark: Y.reyting - X.reyting };
  if (!ayni.length) return { ...taban, tur: 'bos', fark: 0 };
  if (ayni.length === 1 && Y.reyting >= ayni[0].reyting - 3) return { ...taban, tur: 'tek', fark: 0, X: { id: ayni[0].id, ad: ayni[0].ad, guc: ayni[0].reyting } };
  return { ...taban, tur: 'yok', fark: X ? Y.reyting - X.reyting : 0 };
}
function hesap(lig, kurallar, t) {    
  const ac = pazarlikAc({ ...t, nakit: 0 }, lig, kurallar, {}); if (!ac.tamam) return null; const pz = ac.durum, deger = karsiTalep({ talep: 0 }, t, lig, kurallar).tutar;
  if (!t.istenen.length) pz.taban = r3(deger * (1 - 1 / 1.05)); return { pz, deger, enCok: deger - pz.taban };
}
function sor(lig, kurallar, id) {
  const D = defter(lig), ben = bul(lig, BEN), Y = ben.kadro.find(o => o && o.id === id), h = hafta(lig), A = AYAR; D.an = an(lig); if (!Y) return;
  const pd = pencereDurumu(lig, kurallar); if (!pd.acik) { D.cevap[id] = { sonuc: 'kapali', metin: pencereMetni(pd).replace('Transfer dönemi kapalı: ', ''), kulup: [] }; return; }
  const G = lig.gelenTeklif = lig.gelenTeklif || {}; G.l = G.l || [];
  const r = uretec(tohumla(['satilik', lig.kurulus || '', an(lig), id].join('|'))), B = [];
  for (const al of lig.takimlar) {
    if (al.id === BEN || al.kullanici || al.donuk) continue; const i = ihtiyac(lig, kurallar, al, Y), pay = 0.5 + r();
    if (i.tur === 'yok') { B.push({ ...i, durum: 'ihtiyac', p: -100 + i.fark }); continue; }
    const il = ilgi(rizaGirdisi(lig, Y, ben, al, kurallar)); if (il.kademe === 'reddediyor') { B.push({ ...i, durum: 'oyuncu', p: -20 + i.fark }); continue; }
    const X = i.X && al.kadro.find(o => o.id === i.X.id), dolu = al.kadro.length >= kurallar.kadro.toplam; let en = null, neden = dolu ? 'kadro' : 'kasa';
     
    const gelir = o => !['reddediyor', 'isteksiz'].includes(ilgi(rizaGirdisi(lig, o, al, ben, kurallar)).kademe), sira = !dolu ? [] : [...(X && i.tur !== 'tek' ? [X] : []), ...al.kadro.filter(o => o && o.mevki !== 'KL' && (!X || o.id !== X.id)).sort((a, b) => a.reyting - b.reyting || (a.id < b.id ? -1 : 1)).slice(0, 5)], razi = sira.filter(gelir);
    for (const istenen of dolu ? razi.map(o => [o]) : [[]]) {
      const t = { id: 'gelen', kimden: BEN, kime: al.id, verilen: [Y], istenen, nakit: 0 }, m = hesap(lig, kurallar, t); if (!m || m.enCok < A.kucuk) continue;
      let nakit = yuv(Math.min(m.enCok * (A.acilisAlt + (A.acilisUst - A.acilisAlt) * r()), i.kasa * A.kasaPayi)); while (nakit > A.kucuk && teklifiDenetle({ ...t, nakit: -nakit }, lig, kurallar).length) nakit = yuv(nakit * 0.9);
      const hata = teklifiDenetle({ ...t, nakit: -Math.max(nakit, A.kucuk) }, lig, kurallar); if (hata.length) { neden = /kadrosu|kaleci|ülkesinden|kulübünden/.test(hata[0]) ? 'kadro' : 'kasa'; continue; }
      if (nakit < A.kucuk || nakit < m.enCok * A.enAzOran) { neden = 'kasa'; continue; }
      const pz = { ...m.pz, talep: r3(m.deger - nakit) }; pz.acilis = pz.talep; en = { nakit, pz, x: istenen.length ? istenen[0].id : null }; break;
    }
    B.push({ ...i, durum: en ? 'teklif' : neden, p: en ? (i.fark + 2) * pay : -10 + i.fark, en, ilgi: il.kademe });
  }
  B.sort((a, b) => b.p - a.p || (a.kime < b.kime ? -1 : 1)); const T = B.filter(x => x.en).slice(0, A.enCokTeklif);
  for (const x of T) {
    G.no = (Number(G.no) || 0) + 1; x.no = G.no; const g = gerekce(x, Y);
    G.l.push({ no: G.no, kime: x.kime, y: Y.id, x: x.en.x, nakit: x.en.nakit, hafta: h, son: h + 1, durum: 'acik', pz: x.en.pz, satilik: true, gerekce: g });
    D.iz.push({ no: G.no, h, y: Y.id, ad: Y.ad, kime: x.kime, kulup: x.ad, gerekce: g, tur: x.tur });
  }
  if (G.l.length > 24) { const s = G.l.filter(k => k.durum !== 'acik').length, at = Math.min(s, G.l.length - 24); let n = 0; G.l = G.l.filter(k => k.durum === 'acik' || n++ >= at); }
  D.iz = D.iz.slice(-A.enCokIz);
  const say = {}; for (const x of B) if (!x.en) say[x.durum] = (say[x.durum] || 0) + 1;
  const yakin = T.length ? null : B.filter(x => !x.en)[0] || null;
  D.cevap[id] = { sonuc: T.length ? 'teklif' : 'yok', kulup: T.map(x => ({ no: x.no, kime: x.kime, gerekce: gerekce(x, Y) })), neden: say, yakin: yakin ? { kime: yakin.kime, durum: yakin.durum, metin: hayir(yakin, Y) } : null };
}
const MEVKI = { KL: 'kaleci', STP: 'stoper', SLB: 'sol bek', SGB: 'sağ bek', DOS: 'defansif orta saha', OS: 'orta saha', OOS: 'ofansif orta saha', SLK: 'sol kanat', SGK: 'sağ kanat', SNT: 'santrfor' }, soyad = s => { const p = String(s || '').trim().split(/\s+/); return p.length > 1 && /^(Jr\.?|II|III)$/.test(p[p.length - 1]) ? p.slice(-2).join(' ') : p[p.length - 1]; };
 
export function gerekce(i, Y) {
  const mv = MEVKI[Y.mevki] || 'oyuncu';
  if (i.tur === 'ilk11') return `İlk 11’de oynattıkları ${mv} ${soyad(i.X.ad)}, gücü ${i.X.guc}; ${soyad(Y.ad)} ${i.fark} puan daha güçlü.`;
  if (i.tur === 'bos') return `Kadrolarında hiç ${mv} yok.`;
  return `Kadrolarında tek ${mv} var: ${soyad(i.X.ad)}, gücü ${i.X.guc}. İkinci bir isim arıyorlar.`;
}
 
function hayir(i, Y) {
  const mv = MEVKI[Y.mevki] || 'oyuncu';
  if (i.durum === 'oyuncu') return `${i.ad} istedi ama ${soyad(Y.ad)} oraya gitmek istemiyor.`;
  if (i.durum === 'kasa') return `${i.ad} istedi ama kasası bu bedele yetmiyor.`;
  if (i.durum === 'kadro') return `${i.ad} istedi ama kadro sınırına takıldı.`;
  return i.X ? `En yakın kulüp ${i.ad}: ilk 11’indeki ${mv} ${soyad(i.X.ad)}, gücü ${i.X.guc}; ${soyad(Y.ad)} ${Y.reyting}.` : `En yakın kulüp ${i.ad}: o mevkide ${i.adet} oyuncusu var.`;
}

 
 
export function istekNedeni(lig, id) {
  const al = lig.takimlar.find(t => t.id !== BEN && (t.kadro || []).some(o => o && o.id === id)); if (!al) return null; const Y = al.kadro.find(o => o && o.id === id), xi = new Set(ilkOnbir(al.kadro, Math.min(11, al.kadro.length)).map(o => o.id)), yerine = al.kadro.filter(o => o && o.id !== id && o.mevki === Y.mevki).sort((a, b) => b.reyting - a.reyting)[0] || null, yas = Number(Y.yas) || 26;
  return { kulup: al.ad, as: xi.has(id), adet: al.kadro.filter(o => o && o.mevki === Y.mevki).length, guc: Y.reyting, yerine: yerine ? { ad: yerine.ad, guc: yerine.reyting, fark: Y.reyting - yerine.reyting } : null, genc: yas <= VARSAYILAN_DEGERLENDIRME.gencYas, yasli: yas >= VARSAYILAN_DEGERLENDIRME.yasliYas, yas };
}
export function istekCumlesi(lig, id) {
  const n = istekNedeni(lig, id); if (!n) return ''; const Y = lig.takimlar.flatMap(t => t.kadro).find(o => o && o.id === id), mv = MEVKI[Y.mevki] || 'oyuncu';
  const a = n.as ? (n.yerine ? (n.yerine.fark > 0 ? `İlk 11’lerinde oynuyor, yerine geçecek ${soyad(n.yerine.ad)} ${n.yerine.fark} puan daha zayıf` : `İlk 11’lerinde oynuyor ama yerine ${soyad(n.yerine.ad)} hazır`) : `Kadrolarındaki tek ${mv} o`) : n.adet > 1 ? `Onlarda yedek, aynı mevkide ${n.adet} oyuncuları var` : `İlk 11’lerinde değil`;
  return `${a}${n.genc ? `; ${n.yas} yaşında olduğu için bedeline ek istiyorlar` : n.yasli ? `; ${n.yas} yaşında olduğu için bedelinden biraz iniyorlar` : ''}.`;
}

 
export async function satilikSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' }), KU = await import('./kurallar.js?v=216523512479917'), GT = await import('./gelen-teklif.js?v=216523512479917'), TM = await import('./transfer-masasi.js?v=216523512479917'), kur = JSON.parse(JSON.stringify(KU.VARSAYILAN_KURALLAR));
  const M = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'SLB', 'DOS', 'DOS', 'OS', 'OS', 'OOS', 'SLK', 'SGK', 'SNT', 'SNT'], takim = (id, r, n = 18, kasa = 60) => ({ id, ad: id.toUpperCase(), kasa, kullanici: id === BEN, kadro: M.slice(0, n).map((m, i) => ({ id: id + i, ad: id + ' ' + i, mevki: m, reyting: r + (i % 5), yas: 24 + (i % 6), deger: 3, ulke: 'U' + i, kulup: 'K' + i })) });
  const lig = (h = 0, kasa = 60) => ({ kurulus: 'x', sezon: '2026-27', oynananHafta: h, fikstur: Array(34).fill({ maclar: [] }), sonuclar: [], takimlar: [takim(BEN, 80), takim('r', 72, 18, kasa), takim('q', 70, 17, kasa), takim('z', 90, 18, kasa)] });
  const l = lig(); ok('liste boşken hiçbir kulüp teklif vermez', satilikIsle(l, kur) === false && !l.gelenTeklif);
  const y = 'ben11', r = satisaKoy(l, kur, y), A = GT.acikGelenler(l, kur); ok('satışa koyunca ihtiyacı olan kulüp aynı hafta cevap verir', r.tamam && r.cevap.sonuc === 'teklif' && A.length > 0 && A.every(x => x.Y.id === y && x.al.id !== 'z'), JSON.stringify(r.cevap));
  ok('her teklifte gerekçe var ve gücü kadrodan', l.gelenTeklif.l.every(k => { const x = bul(l, k.kime), i = ihtiyac(l, kur, x, l.takimlar[0].kadro.find(o => o.id === y)); return k.gerekce && k.gerekce.includes(String(i.X.guc)); }));
  const boy = l.gelenTeklif.l.length; satilikIsle(l, kur); ok('aynı hafta ikinci çağrı yeni teklif üretmez', l.gelenTeklif.l.length === boy);
  ok('listede olmayan oyuncuya teklif yok', l.gelenTeklif.l.every(k => k.y === y));
  const para = l.takimlar.reduce((t, x) => t + x.kasa, 0) + (l.ligHavuzu || 0), no = A[0].no, k = GT.kabulEt(l, kur, no); let sonuc = k; if (k.tamam && !k.istenen) sonuc = TM.imzala(l, kur); ok('kabul eski kapıdan geçer', k.tamam && (k.istenen || sonuc.tamam), JSON.stringify(sonuc).slice(0, 160));
  if (!k.istenen && sonuc.tamam) { ok('para korunur (kasalar + lig havuzu)', Math.abs(l.takimlar.reduce((t, x) => t + x.kasa, 0) + (l.ligHavuzu || 0) - para) < 1e-6); satilikIsle(l, kur); ok('satılan oyuncu listeden düşer, izi "satıldı" yazar', !listede(l, y) && l.satilik7.iz.some(q => q.no === no && q.son && q.son.durum === 'satildi')); }
  const f = lig(0, 0.01); const rf = satisaKoy(f, kur, y); ok('kasası olmayan kulüp teklif vermez, nedenini söyler', rf.cevap.sonuc === 'yok' && /kasası/.test(rf.cevap.yakin.metin), JSON.stringify(rf.cevap));
  const c = lig(10), rc = satisaKoy(c, kur, y); ok('transfer dönemi kapalıyken teklif yok, ne zaman açılacağı yazar', rc.cevap.sonuc === 'kapali' && /açılır/.test(rc.cevap.metin) && !((c.gelenTeklif || {}).l || []).length);
  c.oynananHafta = 17; satilikIsle(c, kur); ok('dönem açılınca listede bekleyene kendiliğinden sorulur', cevap(c, y).sonuc === 'teklif');
  ok('listeden çıkarınca bekleyen teklif kapanır', satistanCek(c, y) && !c.gelenTeklif.l.some(q => q.durum === 'acik') && !listede(c, y));
  const e = lig(); for (const i of [2, 3, 4]) satisaKoy(e, kur, 'ben' + i); ok('en çok üç oyuncu', satisaKoy(e, kur, 'ben5').tamam === false && satisaKoy(e, kur, 'ben2').tamam === false && satisaKoy(e, kur, 'yok').tamam === false);
  ok('istek cümlesi kadrodan kurulur', /^(İlk|Onlarda|Kadro).+\.$/.test(istekCumlesi(e, 'r11')) && istekCumlesi(e, 'ben1') === '');
  return s;
}
