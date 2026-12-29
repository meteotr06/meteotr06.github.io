

import { KAYIT_LIG, KAYIT_DURUM, duzDurumMetni, duzLigMetni, ekAyir, ekle, ligAc, ligGecerli, ligKimligi, numaraliDurum, ozet, paketle } from '../../js/kayit-oku.js?v=102854611696500';
const VT = 'dl9-yedek', DEPO = 'kopya', DURAK = 'dl9-yedek-durak', EN_COK = 3, LIG_BEKLE = 800, DURUM_ARA = 20000;
const cevir = x => { try { return JSON.parse(x); } catch { return null; } };
const sayi = x => Number(x) || 0;

 
function depoAc(idb, sure = 2500) {
  return new Promise((ok, no) => {
    const z = setTimeout(() => no(new Error('ikinci depo yanıt vermedi')), sure), son = f => x => { clearTimeout(z); f(x); };
    try { const a = idb.open(VT, 1); a.onupgradeneeded = () => a.result.createObjectStore(DEPO); a.onsuccess = () => son(ok)(a.result); a.onerror = () => son(no)(a.error); a.onblocked = () => son(no)(new Error('ikinci depo meşgul')); } catch (e) { son(no)(e); }
  });
}
const is = (db, kip, f) => new Promise((ok, no) => { let t; try { t = db.transaction(DEPO, kip, { durability: 'strict' }); } catch { try { t = db.transaction(DEPO, kip); } catch (e) { no(e); return; } } let r; t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error || new Error('ikinci depo yazmadı')); try { r = f(t.objectStore(DEPO)); } catch (e) { no(e); try { t.abort(); } catch {   } } });

 
function kunye(govde, d) {
  let u; if (govde.startsWith('{"dl9p":')) { const i = govde.indexOf('"duz":{'), j = govde.indexOf('},"kod":{', i); u = cevir(govde.slice(i + 6, j + 1)); } else u = cevir(govde);
  return { kurulus: u?.kurulus ?? d.no, oynanan: sayi(u?.oynananHafta), sezon: String(u?.sezon || ''), hafta: sayi(d.hafta) || 1, ad: String(d.takim?.ad || 'Kariyer'), kisa: String(d.takim?.kisa || '') };
}

 
export function bekciKur(o) {
  const saat = o.saat || Date.now, zaman = o.zaman || ((f, ms) => setTimeout(f, ms)), haber = o.haber || (() => {}), bayat = o.bayat || (() => false), oturum = Math.random().toString(36).slice(2);
  let n = 0, bekleyen = null, sonGovde = null, sonDurum = null, kimlik = '', onceki = null, dolu = false, ikinciSaglam = null, sonHata = '', kopyaZ = 0, kirli = 0, tz = null, isler = Promise.resolve(), db = null, ozel = [], haberVerildi = '';
  const vt = async () => { if (db) return db; db = await depoAc(o.idb); db.onclose = () => { db = null; }; db.onversionchange = () => { db.close(); db = null; }; return db; };
  const bildir = k => { if (haberVerildi === k) return; haberVerildi = k; try { haber(k); } catch {   } };

   
  const ligYaz = d => { o.yaz(KAYIT_LIG, ekle(bekleyen, n, d)); sonGovde = bekleyen; kimlik = ligKimligi(sonGovde); bekleyen = onceki = null; if (dolu) { dolu = false; bildir('acildi'); } };
   
  const yerYok = e => { if (B.kati) { if (onceki) ({ bekleyen, sonDurum, n, dolu } = onceki); else bekleyen = null; onceki = null; throw e; } dolu = true; sonHata = String(e && e.name || e); planla(true); if (ikinciSaglam === false || !o.idb || !cevir(sonDurum)?.takimKuruldu) throw e; };
  function durumYaz(d) {
    d = duzDurumMetni(d); n++; sonDurum = d; let degisti = false;
    if (bekleyen !== null) { try { ligYaz(d); degisti = true; } catch (e) { yerYok(e); return false; } }    
    const once = o.al(KAYIT_DURUM); if (!degisti && !(once && zsiz(once) === zsiz(d))) degisti = true;
    try { o.yaz(KAYIT_DURUM, numaraliDurum(d, n, kimlik)); } catch (e) { if (sonGovde === null || !gomulu(n)) { yerYok(e); return false; } }    
    kirli = Math.max(kirli, degisti ? 1 : 0); if (degisti) planla(false); return degisti;
  }
  const gomulu = no => { const e = ekAyir(o.al(KAYIT_LIG) || '').ek; return !!e && e.n === no; };
  function bosalt() { if (bekleyen === null || bayat()) return; const d = sonDurum || duzDurumMetni(o.al(KAYIT_DURUM) || ''); if (!d) { try { o.yaz(KAYIT_LIG, bekleyen); sonGovde = bekleyen; kimlik = ligKimligi(sonGovde); bekleyen = null; } catch (e) { yerYok(e); } return; } if (durumYaz(d)) o.degisti?.(); }

   
  function planla(hemen) {
    if (!o.idb) return; const ligDegisti = sonGovde !== null && sonGovde !== B._kopyaGovde || bekleyen !== null, bekle = hemen ? 0 : ligDegisti ? LIG_BEKLE : Math.max(LIG_BEKLE, kopyaZ + DURUM_ARA - saat());
    if (tz) { if (tz.ms <= bekle) return; clearTimeout(tz.t); } tz = { ms: bekle, t: zaman(() => { tz = null; kopyaAl(); }, bekle) }; tz.t?.unref?.();
  }
  function kopyaAl() { kirli = 0; const s = isler.then(kopyaYaz).catch(e => { ikinciSaglam = false; sonHata = String(e && (e.message || e.name) || e); db = null; if (dolu) bildir('ikisi'); return false; }); isler = s; return s; }
  async function kopyaYaz() {
    if (!o.idb || bayat()) return false;
    let govde = bekleyen ?? sonGovde, dm = sonDurum; const no = n; if (govde === null) govde = ekAyir(o.al(KAYIT_LIG) || '').govde; if (!govde || !dm) return false;
    const d = cevir(dm); if (!d || !d.takimKuruldu) return false;    
    const k = { n: no, z: sayi(d.z) || saat(), s: oturum, ...kunye(govde, d), boy: govde.length, oz: ozet(govde) + '.' + ozet(dm) }, D = await vt();
    const bas0 = (await is(D, 'readonly', s => s.get('bas'))) || []; if (bas0.some(x => x.s !== oturum && x.n >= no)) return false;    
    await is(D, 'readwrite', s => s.put({ n: no, lig: govde, durum: dm }, 'k' + no));
    const g = await is(D, 'readonly', s => s.get('k' + no)); if (!g || ozet(g.lig) + '.' + ozet(g.durum) !== k.oz) throw new Error('kopya doğrulanamadı');
    if (bayat()) return false;
    const eski = bas0.filter(x => x.n !== no), ayni = [k, ...eski.filter(x => x.kurulus === k.kurulus)].slice(0, EN_COK), oburu = [], gor = new Set(); for (const x of eski) if (x.kurulus !== k.kurulus && !gor.has(x.kurulus) && gor.size < 2) { gor.add(x.kurulus); oburu.push(x); }
    const bas = [...ayni, ...oburu].sort((a, b) => b.n - a.n), kal = new Set(['bas', ...bas.map(x => 'k' + x.n)]);
    await is(D, 'readwrite', s => { const r = s.put(bas, 'bas'), a = s.getAllKeys(); a.onsuccess = () => a.result.forEach(x => { if (!kal.has(x)) s.delete(x); }); return r; });
    ozel = bas; ikinciSaglam = true; kopyaZ = saat(); B._kopyaGovde = govde; if (dolu) bildir('ikinci'); return true;
  }

  const B = {
    kati: false, paketIzni: true, _kopyaGovde: null, sor: o.sor || null, kaynak: '',
     
    yaz(k, v) {
      if (k === KAYIT_DURUM) return durumYaz(String(v));
      let g = ekAyir(String(v)).govde; if (B.paketIzni && !g.startsWith('{"dl9p":')) { const l = ligAc(g); if (l) g = paketle(l); }    
      if (B.kati) onceki = { bekleyen, sonDurum, n, dolu }; bekleyen = g; zaman(bosalt, 0)?.unref?.(); return false;
    },
    sil(k) { o.sil(k); if (k === KAYIT_LIG) { bekleyen = null; sonGovde = null; kimlik = ''; B.durak(); } else sonDurum = null; },
     
    durak() { try { o.yaz(DURAK, String(n)); } catch {   } },
     
    basla(no, kaynak, ligNo, kopyasiz) { n = Math.max(n, sayi(no), sayi(o.al(DURAK))); if (kaynak) B.kaynak = kaynak; if (ligNo) kimlik = ligNo;
      if (kopyasiz) { sonDurum = kopyasiz; kirli = 1; kopyaZ = saat(); planla(false); kopyaZ = 0; } },    
    bilerekSilindi: no => sayi(o.al(DURAK)) >= no,
    async basliklar() { if (!o.idb) return []; try { ozel = (await is(await vt(), 'readonly', s => s.get('bas'))) || []; ozel.sort((a, b) => b.n - a.n); return ozel.slice(); } catch (e) { sonHata = String(e && e.message || e); return []; } },
     
    async kopyaAc(x, ben = 'ben') { try { const g = await is(await vt(), 'readonly', s => s.get('k' + x.n)); if (!g || ozet(g.lig) + '.' + ozet(g.durum) !== x.oz) return null; const lig = ligAc(g.lig), durum = cevir(g.durum); return ligGecerli(lig, ben) && durum && durum.no === lig.kurulus ? { ...x, lig, durum, govde: g.lig, durumMetni: g.durum } : null; } catch { return null; } },
     
    yerineKoy(c) { bekleyen = B.paketIzni ? c.govde : duzLigMetni(c.govde); B._kopyaGovde = c.govde; ikinciSaglam = true; try { if (durumYaz(c.durumMetni)) o.degisti?.(); } catch {   } },
     
    async birak() { const x = ozel[0], c = x && await B.kopyaAc(x); if (!c || !o.idb) return; await new Promise(son => { try { const a = o.idb.open('dl7', 1); a.onupgradeneeded = () => a.result.createObjectStore('kariyer'); a.onerror = () => son(); a.onsuccess = () => { const D = a.result, t = D.transaction('kariyer', 'readwrite'), s = t.objectStore('kariyer'), r = s.get('onceki'); r.onsuccess = () => { if (r.result?.lig) s.put(r.result, 'onceki-' + (r.result.z || 0));   s.put({ lig: JSON.stringify(c.lig), durum: c.durumMetni, ad: x.ad, hafta: x.hafta, sezon: x.sezon, z: x.z }, 'onceki'); }; t.oncomplete = t.onerror = t.onabort = () => { D.close(); son(); }; }; } catch { son(); } }); },
    kopyaAl, bosalt, bekle: () => isler, planVar: () => !!tz || kirli > 0,
    durum: () => ({ no: n, sonKopya: kopyaZ || ozel[0]?.z || 0, kopyalar: ozel.map(({ n, z, ad, sezon, hafta }) => ({ n, z, ad, sezon, hafta })), depoDolu: dolu, ikinciSaglam, hata: sonHata, kaynak: B.kaynak }),
  };
  return B;
}
export const zsiz = s => { try { const x = JSON.parse(s); if (x && typeof x === 'object' && !Array.isArray(x)) { delete x.z; delete x.n9; delete x.l9; return JSON.stringify(x); } } catch {   } return s; };

 
const iki = x => String(x).padStart(2, '0');
export function zamanYaz(z, simdi = Date.now()) { const t = new Date(z), b = new Date(simdi), gun = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5), s = `${iki(t.getHours())}.${iki(t.getMinutes())}`; return gun === 0 ? `bugün ${s}` : gun === 1 ? `dün ${s}` : `${t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} ${s}`; }
const HAFTA = h => (h > 34 ? 'sezon sonu' : `${h}. hafta`);
const CSS = `#bekci{position:fixed;inset:0;z-index:2147483646;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:max(20px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));background:rgba(6,9,13,.9);color:#f2f4f9;font:400 17px/1.5 "Plus Jakarta Sans",system-ui,"Segoe UI",sans-serif;place-items:center;overflow:auto}
#bekci[open]{display:grid}#bekci .bk{box-sizing:border-box;width:100%;max-width:460px;padding:24px;border-radius:16px;background:#0f151c;border:1px solid rgba(190,205,235,.2)}
#bekci h2{margin:0 0 8px;font:700 22px/1.25 "Plus Jakarta Sans",system-ui,"Segoe UI",sans-serif;color:#fff}#bekci p{margin:0 0 16px;color:#b6bfd0}
#bekci button{display:block;box-sizing:border-box;width:100%;min-height:52px;margin:8px 0 0;padding:10px 18px;border:1px solid rgba(190,205,235,.22);border-radius:12px;background:transparent;color:#f2f4f9;font:600 16px/1.35 "Plus Jakarta Sans",system-ui,"Segoe UI",sans-serif;text-align:left;cursor:pointer;touch-action:manipulation}
#bekci button.ana{background:#d8a94c;border-color:#d8a94c;color:#14100a}#bekci button small{display:block;font-weight:500;font-size:14px;opacity:.85}#bekci button.sus{border-color:transparent;color:#b6bfd0;text-align:center;font-weight:500}
#bekci button:focus-visible{outline:3px solid #fff;outline-offset:3px}`;
 
export function kopyaSor(L, neden) {
  return new Promise(coz => {
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const k = document.createElement('dialog'), y = document.createElement('div'); k.id = 'bekci'; k.setAttribute('role', 'alertdialog'); k.setAttribute('aria-labelledby', 'bk-b'); k.setAttribute('aria-describedby', 'bk-m'); y.className = 'bk'; k.append(y);
    const b = (t, s, m) => { const e = document.createElement(t); if (s) e.className = s; e.textContent = m; y.append(e); return e; };
    b('h2', '', neden === 'bozuk' ? 'Son kaydın okunamadı' : 'Kariyerin bu tarayıcıda silinmiş').id = 'bk-b'; b('p', '', 'Kaybolmadı: bu cihazda sağlam kopyası duruyor. Hangisinden devam edelim?').id = 'bk-m';
    const son = x => { k.close(); k.remove(); st.remove(); coz(x); };
    L.forEach((c, i) => { const e = b('button', i ? '' : 'ana', `${c.ad} · ${c.sezon} · ${HAFTA(c.hafta)}`), a = document.createElement('small'); a.textContent = `${i ? 'Daha eski kopya' : 'En yeni kopya'}, ${zamanYaz(c.z)}`; e.type = 'button'; e.append(a); e.onclick = () => son(c); });
    const v = b('button', 'sus', 'Yeni kariyer başlat'); v.type = 'button'; let emin = false; v.onclick = () => { if (emin) { son(null); return; } emin = true; v.textContent = 'Emin misin? Kopya “Önceki kariyer”de saklanır. Yeni kariyer başlat'; };
    k.addEventListener('cancel', e => e.preventDefault()); document.body.append(k); try { k.showModal(); } catch { k.setAttribute('open', ''); } y.querySelector('button').focus({ preventScroll: true });
  });
}
const HABER = {
  ikinci: ['Asıl kayıt yeri dolu', 'Kariyerin bu cihazdaki ikinci kayda yazılıyor, ilerlemen duruyor. Yer açmak için kullanmadığın sitelerin verilerini silebilirsin.'],
  ikisi: ['Kayıt yapılamıyor', 'Bu cihazda yer kalmamış. Kariyer sayfasından “Dosyaya kaydet” ile yedeğini al, sonra yer aç.'],
  acildi: ['Kayıt yeniden yerinde', 'Cihazda yer açıldı, kariyerin asıl kayda da yazıldı.'],
};
 
export function sayfayaBagla(B, { yayin = false } = {}) {
  globalThis.DL_BEKCI = B; const C = window.C || null; let kalici = null;
  if (C) C.kayitDurumu = () => { const d = B.durum(), s = d.sonKopya; return { ...d, kalici, yazi: d.depoDolu ? 'Asıl kayıt yeri dolu; kariyerin ikinci kayda yazılıyor' : s ? `İkinci kopya ${zamanYaz(s)}` : 'İkinci kopya ilk maçtan sonra alınır' }; };
  const gizli = () => { B.bosalt(); if (B.planVar()) B.kopyaAl(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') gizli(); }); addEventListener('pagehide', gizli);
   
  const S = navigator.storage; if (S?.persisted) S.persisted().then(v => { kalici = v; if (v || !S.persist) return; const iste = () => { const d = cevir(localStorage.getItem(KAYIT_DURUM)); if (!d?.takimKuruldu) return; removeEventListener('pointerup', iste, true); S.persist().then(x => { kalici = x; }, () => {}); }; addEventListener('pointerup', iste, true); }).catch(() => {});
   
  if (yayin && navigator.serviceWorker) { B.paketIzni = false; const sor = w => { const m = new MessageChannel(); m.port1.onmessage = e => { if (e.data?.isci >= 2) B.paketIzni = true; }; w.postMessage({ surumSor: 1 }, [m.port2]); }; navigator.serviceWorker.getRegistration().then(r => { if (r?.active) sor(r.active); }).catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', () => { const w = navigator.serviceWorker.controller; if (w) sor(w); }); }
}
export const haberVer = kod => { const h = HABER[kod]; if (!h) return; const goster = () => { if (window.C?.bildir) window.C.bildir(h[0], h[1], 7000); else console.warn(h.join(': ')); }; setTimeout(goster, 50); };
