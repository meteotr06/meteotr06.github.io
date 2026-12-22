/* KIM OYNADI — TEK KAPI (DENETIM 16, 25 Kas 2026). Motor-2'de sonradan giren oyuncu ilk on birde yok; 'ilk on bir = oynayan' sayan on modul yedegin
   golunu, asistini, kartini, yorgunlugunu gormuyordu. evDakika / depDakika (kimlik -> dakika) kayitta varsa ondan, yoksa ilk on birden (90 dk). */
export function oynayanlar(m, taraf) {
  const d = m && m[taraf + 'Dakika']; if (d && typeof d === 'object') return Object.keys(d);
  const l = m && (m[taraf + 'OnbirId'] || m[taraf + 'OnbirIdler']); return Array.isArray(l) ? l.map(o => (o && o.id) || o) : null;
}
export function oynananDk(m, taraf, id) {
  const d = m && m[taraf + 'Dakika']; if (d && typeof d === 'object') return Number(d[id]) || 0;
  return (oynayanlar(m, taraf) || []).some(x => String(x) === String(id)) ? 90 : 0;
}

/* YUK GOSTERGESI (26 Kas 2026, DERINLIK 13a; G-261 O4): oyuncunun TAKIMININ son n macinda oynadigi dakika (eskiden yeniye) ve son macindan
   bu yana gecen hafta. Dakika bu dosyanin TEK kapisindan (oynananDk). Kesin yuzde, risk esigi YOK: tek basina yuk orani (ACWR) sakatligi
   ongormez (meta-analiz I2 %95,8; plan madde 13 riski) — gosterge yalniz olani yazar. Takimin maci yoksa (bay) o hafta yok sayilir. */
export function yukGostergesi(lig, oyuncuId, takimId, n = 4) {
  const ms = ((lig && lig.sonuclar) || []).filter(m => m && (m.ev === takimId || m.dep === takimId) && Number.isFinite(m.hafta)).sort((a, b) => a.hafta - b.hafta);
  if (!ms.length || !oyuncuId) return null;
  const l = ms.map(m => ({ hafta: m.hafta, dk: oynananDk(m, m.ev === takimId ? 'ev' : 'dep', oyuncuId) }));
  const son = l.slice(-n), sonOynadigi = l.slice().reverse().find(x => x.dk > 0), simdi = l[l.length - 1].hafta;
  return { dk: son.map(x => x.dk), haftalar: son.map(x => x.hafta), sonMacOnce: sonOynadigi ? simdi - sonOynadigi.hafta : null };
}
/** Kart satiri: "90 · 90 · 72 · 0 dk · son maçı 1 hafta önce". Bos gosterge bos satir (yazilmaz). */
export function yukCumlesi(y) {
  if (!y || !Array.isArray(y.dk) || !y.dk.length) return '';
  return y.dk.join(' · ') + ' dk' + (y.sonMacOnce === null ? ' · bu sezon oynamadı' : y.sonMacOnce === 0 ? ' · son maçta oynadı' : ' · son maçı ' + y.sonMacOnce + ' hafta önce');
}
export function yukSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const M = (h, ev, dep, evDk, depOn) => ({ hafta: h, ev, dep, evGol: 0, depGol: 0, evDakika: evDk, depOnbirId: depOn });
  const L = { oynananHafta: 6, sonuclar: [M(1, 'A', 'B', { x: 90 }, ['y']), M(2, 'A', 'C', { x: 90, z: 30 }, ['y']), M(3, 'B', 'C', null, ['y']), M(4, 'A', 'B', { x: 72 }, []), M(5, 'A', 'C', {}, ['q']), M(6, 'C', 'A', { k: 90 }, ['x'])] };
  // A: 1,2,4,5,6 (3. hafta bay). x: 90,90,72,0,90 (6. hafta deplasman, depOnbirId -> 90)
  const y = yukGostergesi(L, 'x', 'A');
  ok('son 4 mac, bay haftasi sayilmaz, deplasmanda ilk on bir = 90', y && y.dk.join() === '90,72,0,90' && y.haftalar.join() === '2,4,5,6' && y.sonMacOnce === 0, JSON.stringify(y));
  const z = yukGostergesi(L, 'z', 'A');
  ok('yedekten girip 30 dk oynayan: son maci 4 hafta once', z && z.dk.join() === '30,0,0,0' && z.sonMacOnce === 4 && yukCumlesi(z) === '30 · 0 · 0 · 0 dk · son maçı 4 hafta önce', yukCumlesi(z));
  const w = yukGostergesi(L, 'w', 'A');
  ok('hic oynamayan: bu sezon oynamadi; maci olmayan takim ya da bos kayit: gosterge yok', yukCumlesi(w) === '0 · 0 · 0 · 0 dk · bu sezon oynamadı' && yukGostergesi(L, 'x', 'D') === null && yukGostergesi(null, 'x', 'A') === null && yukCumlesi(null) === '');
  ok('son macta oynayan; duz kesme yok', yukCumlesi(y) === '90 · 72 · 0 · 90 dk · son maçta oynadı' && yukCumlesi(y).indexOf("'") < 0);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
