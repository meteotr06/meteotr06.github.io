

import { guclu } from './gol-an.js?v=27256664412702';
import { telSec } from './tel-kural.js?v=27256664412702';
const SAHNE = new URL('../../tasarim-12-mac/', import.meta.url).href, SAYFA = new URL('./tam-mac/', import.meta.url).href;
const TERCIH = 'dl9-tam-mac', V = new URL(import.meta.url).search;  
 
const YAVAS = 'dl9-tam-mac-yavas', oku = (a) => { try { return localStorage.getItem(a); } catch { return null; } };
export const telefonMu = () => matchMedia('(pointer: coarse)').matches;
export const yeniSecili = () => telSec({ tercih: oku(TERCIH), guclu: guclu(), telefon: telefonMu(), webgl2: cizebilir(), saveData: !!navigator.connection?.saveData, azHareket: matchMedia('(prefers-reduced-motion: reduce)').matches, yavas: oku(YAVAS) === '1' });
export const elleAcik = () => oku(TERCIH) === '1';
export const yavasNot = () => { try { localStorage.setItem(YAVAS, '1'); } catch {   } };
export const yeniSec = (ac) => { try { localStorage.setItem(TERCIH, ac ? '1' : '0'); } catch {   } };
let gl = null; export function cizebilir() { if (gl !== null) return gl; try { const x = document.createElement('canvas').getContext('webgl2'); gl = !!x; const k = x && x.getExtension('WEBGL_lose_context'); if (k) k.loseContext(); } catch { gl = false; } return gl; }

 
 
export const dakikaT = (c, yari, sn) => (yari === 1 ? Math.min(c.b1 - 1, Math.max(0, Math.floor(sn / 60))) : Math.min(c.dak.length - 1, c.b1 + Math.max(0, Math.floor((sn - 2700) / 60))));
 
export function hedefDakika(c, d) { if (!d || d.tur === 'on') return -1; if (d.bekle) return c.t;   if (d.tur === 'devre') return c.b1 - 1; if (d.tur === 'son') return c.dak.length - 1; const t = dakikaT(c, d.yari, d.sn); return d.olaySn == null ? t : Math.max(t, dakikaT(c, d.yari, d.olaySn)); }
 
export function gorduKur(c, d) {
  if (!d) return (o) => o.t <= c.t;   const G = c.ol.filter((o) => o.tip === 'gol'), n = d.gol;
  return (o) => { if (o.tip === 'basla') return true; if (o.tip === 'gol') return o.t <= c.t && G.indexOf(o) < n; if (o.tip === 'devre') return d.yari === 2 || d.tur === 'devre' || d.tur === 'son'; if (o.tip === 'bitis') return d.tur === 'son'; if (d.tur === 'son') return true; if (d.tur === 'devre') return o.yr === 1; if (d.tur === 'on' || o.sn == null) return false;
    const s = (o.yr === 2 ? 2700 : 0) + o.sn; if (o.yr !== d.yari) return o.yr < d.yari; if (d.olaySn != null && Math.abs(s - d.olaySn) < 1e-6) return !!d.oldu; return s <= d.sn; };
}
 
export const kesit = (c) => (c.t < 0 ? { yari: 1, sn: 0 } : c.t < c.b1 - 1 ? { yari: 1, sn: (c.t + 1) * 60 } : { yari: 2, sn: (c.t - c.b1 + 1) * 60 });
 
export function konum(c, d) {
  const k = kesit(c); if (!d || d.tur === 'on') return { ...k, devre: false }; if (d.tur === 'devre') return { yari: 2, sn: 0, devre: false };
  const s = Math.max(d.sn, d.olaySn != null && d.oldu ? d.olaySn : 0) - (d.yari === 2 ? 2700 : 0) + .01; return d.yari < k.yari || (d.yari === k.yari && s < k.sn) ? { yari: d.yari, sn: s, devre: false } : { ...k, devre: k.yari === 2 && k.sn === 0 && d.yari === 1 };
}
 
export function numaraKur(kadrolar, numara) { const R = {}; for (const L of kadrolar) { const dolu = new Set(); for (const p of L) { const n = numara(p); if (n > 0 && n < 100 && !dolu.has(n)) { R[p.id] = n; dolu.add(n); } } const bos = (n) => { while (dolu.has(n)) n++; dolu.add(n); return n; }; for (const kl of [1, 0]) for (const p of L) if (R[p.id] == null && (p.mevki === 'KL') === !!kl) R[p.id] = bos(kl ? 1 : 2); } return R; }

 
let isci = null, isNo = 0; const bekler = new Map();
function isciKur() {
  if (isci) return; { isci = new Worker(SAHNE + 'js/akis-isci.js' + V, { type: 'module' }); isci.onmessage = (e) => { const b = bekler.get(e.data.no); bekler.delete(e.data.no); if (b) (e.data.hata ? b[1](new Error(e.data.hata)) : b[0](e.data)); }; isci.onerror = (e) => { const L = [...bekler.values()]; bekler.clear(); isci = null; L.forEach((b) => b[1](new Error('maç hesabı açılmadı ' + (e.message || '')))); }; }
}
function iste(g) {
  isciKur();
  return new Promise((coz, red) => { const no = ++isNo; bekler.set(no, [coz, red]); isci.postMessage({ no, ...g }); });
}
 
let YUZ = null, YUZ_YOK = false; export const yuzsuz = () => { YUZ_YOK = true; }; const yuzAl = () => (YUZ ||= YUZ_YOK ? Promise.resolve({}) : fetch(SAHNE + 'veri/yuz-renk.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));   let BOYV = null; const boyAl = () => (BOYV ||= YUZ_YOK ? Promise.resolve({}) : fetch('gercek/oyuncu-ek.json').then((r) => (r.ok ? r.json() : {})).then((x) => x.o || {}).catch(() => ({})));

 
let isindi = false; export function isit() { if (isindi) return; isindi = true; try { isciKur(); } catch {   } import(SAHNE + 'js/oyun-bag.js' + V).catch(() => {}); yuzAl(); boyAl(); for (const d of ['three.module.min.js', 'hareket12.bin', 'cim.webp', 'cim-n.webp', 'seyirci.webp', 'seyirci-m.webp']) fetch(SAHNE + 'varlik/' + d + (d.endsWith('.js') ? V : '')).then((r) => r.arrayBuffer()).catch(() => {}); }

 
let on_ = null;
export function onBirak() { if (!on_) return; const x = on_; on_ = null; x.red(new Error('ön hazırlık bırakıldı')); x.kap.remove(); if (window.__MAC12 === x.KP) window.__MAC12 = null; }
export function onHazirla({ anahtar, kit, kisa, W, H, ek = '' }) {
  if (on_ && on_.anahtar === anahtar) return true; onBirak(); if (typeof Element.prototype.moveBefore !== 'function') return false;
  const x = { anahtar, hazir: false }, soz = new Promise((c, r) => { x.coz = c; x.red = r; }); soz.catch(() => {}); const hata = () => { if (on_ === x) onBirak(); };
  x.KP = window.__MAC12 = { on: () => import(SAHNE + 'js/kadro-bag.js' + V).then((B) => ({ kit: B.kitYap(...kit, { ad: kisa }).kit })), paket: () => soz, hata, sahneHazir() { x.hazir = true; } };
  x.kap = document.createElement('div'); x.kap.id = 'mac-on'; x.kap.inert = true; x.kap.setAttribute('aria-hidden', 'true'); x.kap.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:-1;opacity:0;pointer-events:none;overflow:hidden`; x.f = cerceveKur(ek); x.kap.appendChild(x.f); document.body.appendChild(x.kap); on_ = x; return true;
}
export const onDurum = () => (on_ ? { hazir: on_.hazir } : null);
const cerceveKur = (ek) => { const f = document.createElement('iframe'); f.title = 'Maç görüntüsü'; f.className = 'mac-yeni'; f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .35s;background:#05080B;z-index:2'; f.src = SAYFA + 'index.html?oyun=1' + (ek || ''); return f; };

 
export function yeniMacAc(o) {
  const c = o.c; const TAM = o.sure >= 90, PENCERE = 100;   let uc = null; const MACNO = Date.now(); let acik = true, hazir = false, kurulan = -1, bag = null, d = null, zaman = 0, sessiz = false;
  const kur = async (surdur = null) => { surdur = surdur?.sn != null ? surdur : null;
    for (let k = 0; k < 4; k++) {
      const n = c.emirler.length, z0 = performance.now(), k0 = konum(c, d), m = await o.kayit(), z1 = performance.now(); if (!m) throw new Error('maç kaydı yok'); const sade = JSON.parse(JSON.stringify({ ev: m.ev, dep: m.dep, oyuncular: m.oyuncular, olaylar: m.olaylar, hava: o.hava?.tur || null }));
      const [A, B, Y, BY] = await Promise.all([iste({ m: sade, sure: o.sure, hareket: o.hareket, hz: 4, bas: surdur || (c.t < 0 ? null : { yari: k0.yari, sn: k0.sn }), ...(TAM ? { enSn: surdur ? PENCERE : PENCERE / 2, anahtar: MACNO + '|' + n } : {}) }), (bag ||= import(SAHNE + 'js/oyun-bag.js' + V)), yuzAl(), boyAl()]); window.__MAC12SURE = { kayit: Math.round(z1 - z0), akis: Math.round(performance.now() - z1), iz: A.ms }; if (n !== c.emirler.length) continue;  
      const M = B.macKur({ m: sade, akis: A, adlar: o.adlar, kisa: o.kisa, no: o.no, kitler: o.kit, yuz: Y, boy: Object.fromEntries(sade.oyuncular.map((x) => [x.id, BY[x.id]?.[0] || 0])), foto: o.foto, bosOlur: c.t >= 0 || !!surdur }); uc = TAM ? A.uc || null : null; M.tam = TAM; M.kalan = c.t < 0 || surdur ? M.parca : B.kalanParca(M.parca, k0.yari, k0.sn, k0.devre);
      if (!hazir && !M.parca.some((p) => p.J)) { sessiz = true; throw new Error('maçın kalanında gösterilecek an yok'); }   kurulan = n; return M;
    } throw new Error('maç kaydı durulmadı');
  };
  const bozuldu = (h) => { if (!acik) return; if (o.bittiMi?.()) sessiz = true;   if (!sessiz) console.error('yeni maç sahnesi:', h); o.hata(h, sessiz); };
  let hz = on_ && on_.anahtar === o.anahtar ? on_ : null; if (!hz) onBirak(); on_ = null;
  const KP = {
    hava: o.hava || null,   arma: o.arma,   paket: () => kur(), yeni: () => kur(), devamVar: () => !!uc, devam: () => { const u = uc; uc = null; return kur(u); }, bayat: () => c.emirler.length !== kurulan, hiz: () => c.hiz || 1,   gecti: (yari, sn) => { const k = kesit(c); return yari > k.yari || (yari === k.yari && (yari === 2 ? sn - 2700 : sn) >= k.sn); }, dur: () => !acik || o.dur(), hata: bozuldu, yavas: () => { if (acik) o.yavas?.(); }, tel: (fps) => { if (acik) o.tel?.(fps); }, bitti: () => { if (acik) o.bitti(); },
    kare(x) { if (!acik) return; d = x; if (!hazir) { hazir = true; clearTimeout(zaman); f.style.opacity = '1'; o.hazir?.(); } o.kare(x); },
  };
  let f = null;
  if (hz) try { o.kap.moveBefore(hz.f, null); f = hz.f; hz.kap.remove(); } catch (h) { console.warn('hazır sahne taşınamadı, yeniden kuruluyor', h); hz.red(h); hz.kap.remove(); hz = null; }
  const K0 = hz ? Object.assign(hz.KP, KP, { paket: hz.KP.paket }) : KP; window.__MAC12 = K0;  
  if (hz) kur().then(hz.coz, hz.red); else { f = cerceveKur(o.ek); o.kap.appendChild(f); }
  const sureKur = (ms) => { zaman = setTimeout(() => (document.hidden ? sureKur(30000) : bozuldu(new Error('sahne iki dakikada açılmadı'))), ms); }; sureKur(120000);  
  return { durum: () => d, hazir: () => hazir, cerceve: f, bit() { acik = false; clearTimeout(zaman); f.remove(); if (window.__MAC12 === K0) window.__MAC12 = null; } };
}
