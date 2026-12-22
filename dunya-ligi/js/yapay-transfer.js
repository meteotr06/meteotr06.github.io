/* YAPAY KULUPLER ARASI TRANSFER (K-P2, kullanici karari 25 Kas 2026). Az: kulup basi pencerede EN COK BIR is (alan ya da satan), sezonda iki pencere
   (sezon basi ve yari). Iki taraf da kazanir: alan en zayif ilk on bir yuvasini guclendirir, satan ilk on birine girmeyen oyuncuyu verip para + oyuncu alir.
   Kadro boyu degismez (bire bir), kural denetimi (teklifiDenetle) aynen gecer, kullanicinin kulubune ve insan menajere DOKUNULMAZ. Zar yok, belirlenimci. */
import { teklifiDenetle, teklifiUygula, pencereDurumu } from './transfer.js?v=1797931339';
import { ilkOnbir } from './simulasyon.js?v=1797931339';
import { fiyat } from './ekonomi.js?v=1797931339';
import { harcanabilirKasa } from './sezonprimi.js?v=1797931339';

export const EN_AZ_FARK = 3, KASA_PAYI = 0.4, PRIM = 1.05;
export const yapayTransferAcik = kurallar => ((kurallar || {}).transfer || {}).acik !== false && ((kurallar || {}).transfer || {}).yapayTransfer !== false;
/** Su an pencere mi: 0 = sezon basi, 1 = yari; degilse null. */
export function pencere(lig) { const h = Number(lig && lig.oynananHafta) || 0, n = ((lig && lig.fikstur) || []).length; return h === 0 ? 0 : n > 3 && h === Math.floor(n / 2) ? 1 : null; }

/** Pencere acikken bir kez kosar. @returns {Array<{alan, satan, gelen, giden, nakit}>} */
export function yapayTransferleriIsle(lig, kurallar) {
  const p = pencere(lig); if (p === null || !yapayTransferAcik(kurallar) || !pencereDurumu(lig, kurallar).acik) return [];
  const e = (kurallar || {}).ekonomi || {}, anahtar = (lig.sezon || '') + '|' + p; lig.yapayTransferDefteri = (lig.yapayTransferDefteri || []).slice(-12);
  if (lig.yapayTransferDefteri.includes(anahtar)) return []; lig.yapayTransferDefteri.push(anahtar);
  const yapay = lig.takimlar.filter(t => t.id !== 'ben' && !t.kullanici && !t.donuk), mesgul = new Set(), out = [];
  const on = t => new Set(ilkOnbir(t.kadro, Math.min(11, t.kadro.length)).map(o => o.id)), guc = t => ilkOnbir(t.kadro, Math.min(11, t.kadro.length)).reduce((a, o) => a + (Number(o.reyting) || 0), 0);
  for (const al of yapay.slice().sort((x, y) => guc(x) - guc(y) || (String(x.id) < String(y.id) ? -1 : 1))) {     // once zayif kulup
    if (mesgul.has(al.id)) continue;
    const ilk = on(al), kasa = e.acik === false ? Infinity : Math.max(0, harcanabilirKasa(lig, al)) * KASA_PAYI; let en = null;
    for (const X of al.kadro.filter(o => ilk.has(o.id)).sort((a, b) => a.reyting - b.reyting).slice(0, 4)) for (const st of yapay) {
      if (st.id === al.id || mesgul.has(st.id)) continue; const so = on(st);
      for (const Y of st.kadro) {
        if (so.has(Y.id) || Y.mevki !== X.mevki || Y.reyting < X.reyting + EN_AZ_FARK || Y.pasif) continue;
        const nakit = e.acik === false ? 0 : Math.round(Math.max(0, fiyat(Y, e) - fiyat(X, e)) * PRIM * 100) / 100; if (nakit > kasa) continue;
        const fark = Y.reyting - X.reyting; if (en && (fark < en.fark || (fark === en.fark && String(Y.id) > String(en.Y.id)))) continue;
        const teklif = { kimden: al.id, kime: st.id, verilen: [X], istenen: [Y], nakit }; if (teklifiDenetle(teklif, lig, kurallar).length) continue;
        en = { fark, X, Y, st, teklif };
      }
    }
    if (!en) continue;
    const r = teklifiUygula(en.teklif, lig, kurallar); if (r && r.tamam === false) continue;
    const son = lig.transferler && lig.transferler[lig.transferler.length - 1]; if (son) son.yapay = true;
    mesgul.add(al.id); mesgul.add(en.st.id); out.push({ alan: al.id, satan: en.st.id, gelen: en.Y.ad, giden: en.X.ad, nakit: en.teklif.nakit });
  }
  return out;
}
