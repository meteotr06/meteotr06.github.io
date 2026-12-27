

export const KAYIT_LIG = 'dl7-lig-v1', KAYIT_DURUM = 'dl7-durum-v1';
const cevir = x => { try { return JSON.parse(x); } catch { return null; } };
export const ligGecerli = (l, ben = 'ben') => !!(l && typeof l === 'object' && Array.isArray(l.takimlar) && l.takimlar[0]?.id === ben && l.fikstur?.length);

 
export const sifirlanabilir = (host, varMi) => !!varMi && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(host || ''));

 
export function idbSakla(idb, anahtar, deger, sure = 6000) {
  return new Promise(son => {
    let bitti = false; const ver = r => { if (!bitti) { bitti = true; clearTimeout(z); son(r); } }, z = setTimeout(() => ver(false), sure);
    try {
      const a = idb.open('dl7', 1); a.onupgradeneeded = () => a.result.createObjectStore('kariyer'); a.onerror = () => ver(false);
      a.onsuccess = () => { try { const db = a.result, t = db.transaction('kariyer', 'readwrite'); t.objectStore('kariyer').put(deger, anahtar); t.onerror = t.onabort = () => { db.close(); ver(false); };
        t.oncomplete = () => { try { const o = db.transaction('kariyer', 'readonly').objectStore('kariyer').get(anahtar); o.onsuccess = () => { db.close(); ver(o.result?.lig === deger.lig); }; o.onerror = () => { db.close(); ver(false); }; } catch { ver(false); } }; } catch { ver(false); } };
    } catch { ver(false); }
  });
}

const kayitNo = d => (d && Number.isFinite(d.n9) ? d.n9 : null);
 
function durumSec(l, ek, d) {
  const olur = x => !!(x && typeof x === 'object' && x.no === l.kurulus), g = ek && olur(ek.d) ? ek.d : null; if (!g) return olur(d) ? d : null; if (!olur(d)) return g;
  const a = kayitNo(d); return a === null ? ((Number(g.z) || 0) > (Number(d.z) || 0) ? g : d) : a >= ek.n ? d : g;
}
const temiz = d => { if (d) { delete d.n9; delete d.l9; } return d; };



export async function kayitOku(depo, idb, simdi = Date.now(), ben = 'ben', B = globalThis.DL_BEKCI) {
  const al = k => { try { return depo.getItem(k); } catch { return null; } }, hamL = al(KAYIT_LIG), hamD = al(KAYIT_DURUM), { govde, ek } = hamL ? ekAyir(hamL) : { govde: '', ek: null }, l = hamL ? ligAc(govde) : null, d = hamD ? cevir(hamD) : null;
  const K = B && idb ? await B.basliklar() : [], cik = (o, z) => ({ uyari: '', kilit: false, kaynak: 'asil', ...o, durum: temiz(o.durum), ...z });
  if (ligGecerli(l, ben)) {
    const s = durumSec(l, ek, d), n = s ? Math.max(kayitNo(s) ?? -1, ek ? ek.n : -1) : ek ? ek.n : -1, y = K.find(x => x.kurulus === l.kurulus);
    if (y && (n >= 0 ? y.n > n : s && y.z > (Number(s.z) || 0))) { const c = await B.kopyaAc(y, ben); if (c) { B.basla(c.n, 'ikinci'); B.yerineKoy(c); return cik({ lig: c.lig, durum: c.durum, kaynak: 'ikinci' }); } }  
    B?.basla(Math.max(n, K[0]?.n ?? 0, 0), 'asil', ligKimligi(govde), s && !K.some(x => x.kurulus === l.kurulus && x.n >= n) ? JSON.stringify(temiz({ ...s })) : '');
    if (!s) { const c = y && y.oynanan === (Number(l.oynananHafta) || 0) ? await B.kopyaAc(y, ben) : null; if (c) return cik({ lig: l, durum: c.durum }); }
    if (!s && hamD) try { depo.setItem('dl7-durum-bozuk', hamD); } catch {   }
    return cik({ lig: l, durum: s, uyari: s ? '' : 'durum' });
  }
  const A = !hamL && B && K.length && B.bilerekSilindi(K[0].n) ? [] : K;  
  let saklandi = null; const bozukSakla = async () => { if (saklandi !== null || !hamL) return saklandi; saklandi = idb ? await idbSakla(idb, 'bozuk-' + simdi, { lig: hamL, durum: hamD, z: simdi }) : false; if (!saklandi) try { depo.setItem('dl7-lig-bozuk', hamL); saklandi = depo.getItem('dl7-lig-bozuk') === hamL; } catch { saklandi = false; } return saklandi; };
  if (A.length) {
    const saglam = []; for (const x of A) { const c = await B.kopyaAc(x, ben); if (c) saglam.push(c); }
     
    if (saglam.length) { const c = saglam[0], no = kayitNo(d), id = ligKimligi(c.govde); if (id && no !== null && no > c.n && d.l9 === id && d.no === c.lig.kurulus && d.takimKuruldu) saglam[0] = { ...c, n: no, z: Number(d.z) || c.z, durum: d, durumMetni: duzDurumMetni(hamD) }; }
    if (saglam.length) { const sec = B.sor ? await B.sor(saglam, hamL ? 'bozuk' : 'yok') : saglam[0]; if (sec) { await bozukSakla(); B.basla(Math.max(A[0].n, sec.n), 'kopya'); B.yerineKoy(sec); return cik({ lig: sec.lig, durum: sec.durum, kaynak: 'kopya', uyari: B.sor ? '' : 'kopya' }); } await Promise.race([Promise.resolve(B.birak()).catch(() => 0), new Promise(r => setTimeout(r, 4000))]); }  
  }
  B?.basla(K[0]?.n ?? 0, 'yeni');
  if (!hamL) return cik({ lig: null, durum: null, kaynak: 'yok' });
  await bozukSakla(); return cik({ lig: null, durum: null, uyari: saklandi ? 'lig' : 'kilit', kilit: !saklandi, kaynak: 'yok' });
}

 
export const takimLigden = lig => { const b = lig.takimlar[0]; return { ad: b.ad, kisa: b.kisa, renk: [b.renk1, b.renk2] }; };
export const UYARI_METNI = {
  durum: ['Kariyerin açıldı', 'Son ayarların okunamadı; ligin, kadron ve puanların duruyor. Dizilişini bir kez gözden geçir.'],
  kopya: ['Kariyerin kopyasından açıldı', 'Son kayıt okunamadı. Kariyerin bu cihazdaki en yeni sağlam kopyadan sürüyor; son birkaç adımın eksik olabilir.'],
  lig: ['Eski kariyerin okunamadı', 'Kayıt bozulmuş. Bir kopyası bu cihazda saklandı, yeni bir lig kuruldu. Kariyer dosyan varsa oradan yükleyebilirsin.'],
  kilit: ['Eski kariyerin okunamadı', 'Kopyası da saklanamadı. Eski kaydın silinmesin diye bu oyun kaydedilmiyor. Cihazda yer açıp oyunu yeniden başlat.'],
};



const EK_BAS = ',"_d9":', TAM = 1500;  
const kac = s => s.replace(/[^\x00-\xff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));  
 
export function ozet(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }

 
let T = null;
const yeniTablo = kimlik => ({ kimlik, soz: [], sozNo: new Map(), kal: [], kalNo: new Map(), hazir: new Map(), harf: 0, taban: 0 });
const sozlukte = s => { let i = T.sozNo.get(s); if (i === undefined) { i = T.soz.length; const j = JSON.stringify(s); T.soz.push(j); T.harf += j.length + 1; T.sozNo.set(s, i); } return i; };
function kodla(v) {
  if (typeof v === 'string') return '"' + sozlukte(v).toString(36) + '"';
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  if (Array.isArray(v)) { let s = '[0'; for (const x of v) s += ',' + kodla(x === undefined ? null : x); return s + ']'; }
  const k = []; for (const a in v) if (Object.prototype.hasOwnProperty.call(v, a) && v[a] !== undefined && typeof v[a] !== 'function') k.push(a);
  const an = k.join('\u0001'); let i = T.kalNo.get(an); if (i === undefined) { const j = '"' + k.map(a => sozlukte(a).toString(36)).join(' ') + '"'; T.kal.push(k.length ? j : '0'); T.harf += j.length + 1; i = T.kal.length; T.kalNo.set(an, i); }  
  let s = '[' + i; for (const a of k) s += ',' + kodla(v[a]); return s + ']';
}
const bolum = v => { const m = JSON.stringify(v); let h = T.hazir.get(m); if (h === undefined) h = kodla(v); T.yeni.set(m, h); return h; };
 
export function paketle(lig) {
  if (!T || T.kimlik !== lig.kurulus || T.harf > T.taban * 1.15 + 40000) T = yeniTablo(lig.kurulus);  
  T.yeni = new Map(); const sira = [], duz = [], kod = [];
  for (const k of Object.keys(lig)) { const v = lig[k]; if (v === undefined || k === '_d9') continue;
    if (k === 'sonuclar' && Array.isArray(v)) { sira.push(k); kod.push(JSON.stringify(k) + ':[' + v.map(bolum).join(',') + ']'); continue; }
    const m = JSON.stringify(v); if (m === undefined) continue; sira.push(k);
    if (m.length < TAM || v === null || typeof v !== 'object') { duz.push(JSON.stringify(k) + ':' + m); continue; }
    let h = T.hazir.get(m); if (h === undefined) h = kodla(v); T.yeni.set(m, h); kod.push(JSON.stringify(k) + ':' + h); }
  if (!T.taban) T.taban = T.harf; T.hazir = T.yeni; T.yeni = null;  
  const g = kac(`"sira":${JSON.stringify(sira)},"soz":[${T.soz.join(',')}],"kal":[${T.kal.join(',')}],"duz":{${duz.join(',')}},"kod":{${kod.join(',')}}`);
  return `{"dl9p":1,"oz":"${ozet(g)}",${g}}`;
}
 
export function ekAyir(metin) { const i = metin.lastIndexOf(EK_BAS); if (i < 0) return { govde: metin, ek: null }; let ek = null; try { ek = JSON.parse(metin.slice(i + EK_BAS.length, -1)); } catch { return { govde: metin, ek: null }; } return { govde: metin.slice(0, i) + '}', ek }; }
export const ekle = (govde, n, durumMetni) => `${govde.slice(0, -1)}${EK_BAS}{"n":${n},"d":${durumMetni}}}`;
 
export function ligAc(govde) { try { return acPaket(govde); } catch { return null; } }  
function acPaket(govde) {
  const p = cevir(govde); if (!p || typeof p !== 'object') return null; if (p.dl9p === undefined) { delete p._d9; return p; }
  if (p.dl9p !== 1 || !Array.isArray(p.sira) || !p.kod) return null;
  const b = govde.indexOf('"sira":'); if (ozet(govde.slice(b, -1)) !== p.oz) return null;  
  const kal = p.kal.map(k => (k === 0 ? [] : k.split(' ').map(a => p.soz[parseInt(a, 36)])));
  const ac = x => { if (typeof x === 'string') return p.soz[parseInt(x, 36)]; if (!Array.isArray(x)) return x; const n = x.length; if (x[0] === 0) { const d = new Array(n - 1); for (let i = 1; i < n; i++) d[i - 1] = ac(x[i]); return d; } const k = kal[x[0] - 1], o = {}; for (let i = 1; i < n; i++) o[k[i - 1]] = ac(x[i]); return o; };
  const l = {}; for (const k of p.sira) { if (Object.prototype.hasOwnProperty.call(p.duz, k)) l[k] = p.duz[k]; else if (k === 'sonuclar') l[k] = p.kod[k].map(ac); else l[k] = ac(p.kod[k]); }
  return l;
}
 
export function duzLigMetni(ham) { if (!ham) return ham; const { govde } = ekAyir(ham); if (!govde.startsWith('{"dl9p":')) return govde; const l = ligAc(govde); return l ? JSON.stringify(l) : null; }
 
export const ligMetni = lig => { const B = globalThis.DL_BEKCI; return B && !B.paketIzni ? JSON.stringify(lig) : paketle(lig); };
 
export const ligKimligi = govde => /^\{"dl9p":1,"oz":"([0-9a-z]+)"/.exec(govde || '')?.[1] || '';
const NO_BAS = /^\{"n9":\d+,(?:"l9":"[0-9a-z]+",)?/;  
export const numaraliDurum = (metin, n, lig = '') => `{"n9":${n},${lig ? `"l9":"${lig}",` : ''}${duzDurumMetni(metin).slice(1)}`;
 
export const duzDurumMetni = ham => (ham ? ham.replace(NO_BAS, '{') : ham);
