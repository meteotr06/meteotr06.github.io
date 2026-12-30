

const ISCI = typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope, PARCA = 250;
const HATA = { yok: 'Oyuncu havuzu bulunamadı: veri/oyuncular.json', eksik: n => 'Oyuncu havuzu eksik: ' + n };

 
async function kur(taban, damga, yasTahmini, yamala, adim) {
  const al = ad => fetch(`${taban}${ad}?v=${damga}`), [y, m] = await Promise.all([al('oyuncular.json'), al('havuz-yama.json')]); if (!y.ok) throw new Error(HATA.yok);
  const h = await y.json(); adim?.(1); h.oyuncular.forEach((o, i) => { if (!o.id) o.id = 'o' + i; }); if (h.oyuncular.length < 20000) throw new Error(HATA.eksik(h.oyuncular.length));
  if (m.ok) yamala(h, await m.json()); adim?.(2); if (!yasTahmini) h.oyuncular = h.oyuncular.filter(o => !o.yasTahmini); return h;
}

 
export function bol(b, ad, adet) {
  const ara = new TextEncoder().encode('"' + ad + '"'), bosluk = c => c === 32 || c === 10 || c === 13 || c === 9; let i = 0, der = 0, dizi = -1, bas = -1, son = -1, n = 0, ilk = -1, bit = -1; const sinir = [];
  for (; i < b.length; i++) { const c = b[i];
    if (c === 34) { const q = i; for (i++; b[i] !== 34; i++) if (b[i] === 92) i++; if (der === 1 && dizi < 0 && i - q + 1 === ara.length && ara.every((x, k) => b[q + k] === x)) { let k = i + 1; while (bosluk(b[k])) k++; if (b[k] === 58) { k++; while (bosluk(b[k])) k++; if (b[k] === 91) { dizi = k; i = k; der = 2; bas = k + 1; } } } }
    else if (c === 123 || c === 91) { if (der === 2 && dizi >= 0 && son < 0) { if (c !== 123) return null; if (n % adet === 0) ilk = i; } der++; }
    else if (c === 125 || c === 93) { der--; if (dizi >= 0 && son < 0) { if (der === 2) { bit = i + 1; if (++n % adet === 0) sinir.push([ilk, bit]); } else if (der === 1) { if (n % adet) sinir.push([ilk, bit]); son = i; } } } }
  if (dizi < 0 || son < 0 || der !== 0) return null; const coz = new TextDecoder(); return { bas: coz.decode(b.subarray(0, bas)) + coz.decode(b.subarray(son)), sinir, n };
}
 
const birak = b => { try { b?.buffer.transfer?.(0); } catch {   } return null; };
if (ISCI) { let sira = null, izin = 0, bekle = null; const DILIM = 250;
  const gonder = async (L, kod) => { for (let i = 0; i < L.length; i += PARCA) { const b = kod.encode(JSON.stringify(L.slice(i, i + PARCA))).buffer; self.postMessage({ p: b }, [b]); izin--; } if (izin < 0) await new Promise(r => { bekle = r; }); };
  self.onmessage = async e => { if (e.data.al) { izin++; if (izin >= 0 && bekle) { const r = bekle; bekle = null; r(); } return; } if (sira) return; sira = e.data; izin = 2;  
    const { taban, damga, yasTahmini, veri } = e.data; self.postMessage({ basladi: 1 });
    try {
      const al = ad => fetch(`${taban}${ad}?v=${damga}`), [V, y, m] = await Promise.all([import(veri), al('oyuncular.json'), al('havuz-yama.json')]); if (!y.ok) throw new Error(HATA.yok);
      let [bo, by] = await Promise.all([y.arrayBuffer(), m.ok ? m.arrayBuffer() : null]).then(x => x.map(a => a && new Uint8Array(a))), coz = new TextDecoder(), kod = new TextEncoder(), dilim = (b, [a, z]) => JSON.parse('[' + coz.decode(b.subarray(a, z)) + ']');
      const O = bol(bo, 'oyuncular', DILIM), E = by && bol(by, 'ekle', DILIM); if (!O || (by && !E)) throw new Error('dosya bölünemedi'); if (O.n < 20000) throw new Error(HATA.eksik(O.n));
      const bas = JSON.parse(O.bas), yama = E && JSON.parse(E.bas); if (bas.ozetMi) throw new Error('özet havuz bölünmez'); if (yama) V.yamayiUygula(bas, yama); self.postMessage({ bas: JSON.stringify({ ...bas, oyuncular: null }), n: O.n + (E ? E.n : 0) });
       
      const ES = new Map(); if (yama && yama.eskiSezon && typeof yama.eskiSezon === 'object') { for (const [s, L] of Object.entries(yama.eskiSezon)) if (Array.isArray(L)) for (const id of L) ES.set(id, s); yama.eskiSezon = null; }
      const payi = (L, ekle) => { const es = {}; for (const o of L) { const s = ES.get(o.id); if (s !== undefined) (es[s] ||= []).push(o.id); } return { ...yama, ekle, eskiSezon: es }; };
      const isle = L => { const h = { oyuncular: L }; if (yama) V.yamayiUygula(h, payi(L, [])); return yasTahmini ? h.oyuncular : h.oyuncular.filter(o => !o.yasTahmini); }, no = new Set(); let k = 0;
      for (const s of O.sinir) { const L = dilim(bo, s); for (const o of L) { if (!o.id) o.id = 'o' + k; k++; no.add(o.id); } await gonder(isle(L), kod); }
      bo = birak(bo);
      if (E) for (const s of E.sinir) { const L = dilim(by, s).filter(x => x && x.id && !no.has(x.id) && no.add(x.id)), h = { oyuncular: [] }; V.yamayiUygula(h, payi(L, L)); await gonder(yasTahmini ? h.oyuncular : h.oyuncular.filter(o => !o.yasTahmini), kod); }
      by = birak(by); self.postMessage({ bitti: 1 }); self.close();
    } catch (x) { self.postMessage({ hata: String(x && x.message || x) }); self.close(); }
  };
}

const nefes = () => new Promise(r => { const k = new MessageChannel(); k.port1.onmessage = () => { k.port1.close(); r(); }; k.port2.postMessage(0); });
 
export const soluk = (ms = 12) => { let t = performance.now(); return async () => { if (performance.now() - t < ms) return; await nefes(); t = performance.now(); }; };
 
const haber = (oran, ad) => { try { dispatchEvent(new CustomEvent('dl-havuz', { detail: { oran, ad } })); } catch {   } };

let isciYok = false; const CEVAP = 3000;  
function iscidenAl(taban, damga, yasTahmini, veri) {
  return new Promise((ok, no) => {
    const w = new Worker(new URL('./havuz-isci.js?v=233207707890016', import.meta.url), { type: 'module' }), dur = f => x => { clearTimeout(z); w.terminate(); f(x); }, z = setTimeout(() => dur(no)(new Error('işçi yanıt vermedi')), CEVAP);
    w.onerror = e => { e.preventDefault?.(); dur(no)(new Error('işçi açılamadı')); }; w.onmessageerror = dur(no);
    let h = null, n = 1, L = [], k = 0, kuyruk = [], calis = false, son = 0; const coz = new TextDecoder();
    const isle = async () => { if (calis) return; calis = true; try { son = performance.now();
      while (kuyruk.length) { const g = kuyruk.shift();
        if (g.p) { for (const o of JSON.parse(coz.decode(g.p))) L.push(o); k += PARCA; w.postMessage({ al: 1 }); if (performance.now() - son > 12) { haber(.1 + .85 * Math.min(1, k / n), 'Oyuncular okunuyor'); await nefes(); son = performance.now(); } }
        else if (g.bas) { h = JSON.parse(g.bas); n = g.n; } else if (g.hata) throw new Error(g.hata);
        else if (g.bitti) { w.terminate(); if (L.length < 20000) throw new Error(HATA.eksik(L.length)); h.oyuncular = L; haber(1, 'Lig kuruluyor'); await nefes(); ok(h); return; } } } catch (x) { dur(no)(x); } finally { calis = false; } };
    w.onmessage = e => { clearTimeout(z); if (e.data.basladi) return; kuyruk.push(e.data); isle(); };
    w.postMessage({ taban, damga, yasTahmini, veri });
  });
}
 
export async function havuzAl(damga, VE, kurallar) {
  const taban = new URL('../../veri/', import.meta.url).href, yt = !!(kurallar.havuz && kurallar.havuz.yasiTahminiOyuncular === true), veri = new URL('../../js/veri.js?v=233207707890016', import.meta.url).href.split('?')[0] + '?v=' + damga;
  haber(.05, 'Oyuncular okunuyor');
  if (!isciYok && typeof Worker === 'function' && typeof MessageChannel === 'function') try { return await iscidenAl(taban, damga, yt, veri); } catch (e) { isciYok = true; console.warn('oyuncu havuzu işçisi:', e.message); }
  return kur(taban, damga, yt, VE.yamayiUygula);
}
