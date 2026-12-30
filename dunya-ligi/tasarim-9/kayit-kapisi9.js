

import { bekciKur, haberVer, kopyaSor, sayfayaBagla, zsiz } from './c/kayit-bekcisi.js?v=135816678838984';  
import { YAYIN } from './yayin.js?v=135816678838984';
const KAYIT = 'dl7-lig-v1', DURUM = 'dl7-durum-v1', NO = 'dl9-kayit-no', ANA = [KAYIT, DURUM];
const METIN = {
  ilerledi: ['Bu kariyer başka bir pencerede ilerledi.', 'Kaldığın yerden devam etmek için yenile.'],
  degisti: ['Bu kariyer başka bir pencerede değişti.', 'Güncel kariyeri açmak için yenile.'],
  eski: ['Bu kariyer başka bir pencerede değişti.', 'Öbür pencere oyunun eski sürümüyle açık kalmış olabilir. Onu kapat ya da yenile, sonra burada da yenile.']
};
const NOT = 'Bu penceredeki son adım kayda yazılmadı; öbür penceredeki ilerlemen duruyor.';
const CSS = `html.kapi9-acik{overflow:hidden}
#kapi9{position:fixed;inset:0;z-index:2147483647;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;
padding:max(20px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));
background:rgba(4,6,13,.95);color:var(--s1-yazi,#f2f4f9);font:400 17px/1.5 var(--s1-govde,system-ui,"Segoe UI",sans-serif);place-items:center;overflow:auto}
#kapi9[open]{display:grid}
#kapi9::backdrop{background:rgba(4,6,13,.7)}
#kapi9 .kapi9-kart{box-sizing:border-box;width:100%;max-width:440px;padding:24px;border-radius:16px;background:var(--s1-sayfa,#070c1d);border:1px solid rgba(190,205,235,.24);box-shadow:0 18px 60px rgba(0,0,0,.6);text-align:left}
#kapi9 h2{margin:0 0 10px;font:700 21px/1.3 var(--s1-govde,system-ui,"Segoe UI",sans-serif);color:#fff;letter-spacing:0;text-transform:none}
#kapi9 p{margin:0 0 12px;color:var(--s1-yazi2,#b6bfd3);font-size:17px}
#kapi9 p.kapi9-not{color:var(--s1-sari2,#f6cd6a);font-size:15px}
#kapi9 p[hidden]{display:none}
#kapi9 button{display:block;box-sizing:border-box;width:100%;min-height:52px;margin:8px 0 0;padding:12px 20px;border:0;border-radius:12px;background:var(--s1-sari,#F2C14E);color:var(--s1-sari-yazi,#0a0f1c);
font:700 18px/1.2 var(--s1-govde,system-ui,"Segoe UI",sans-serif);text-align:center;cursor:pointer;touch-action:manipulation}
#kapi9 button:focus-visible{outline:3px solid #fff;outline-offset:3px}`;

const BOS = { kurulu: false, kilitli: false, sebep: '', reddedilen: 0, artis: 0, bilinen: 0, no: 0, kilitZamani: 0, sonArtis: 0, bayat: () => false };

function kur() {
  if (window.DL_KAPI) return window.DL_KAPI;  
  let LS = null; try { LS = window.localStorage; } catch { LS = null; }
  if (!LS || typeof Storage !== 'function') return (window.DL_KAPI = { ...BOS });    
  const P = Storage.prototype, ilk = { yaz: P.setItem, sil: P.removeItem, al: P.getItem };
  const al = k => { try { return ilk.al.call(LS, k); } catch { return null; } };
  const oku = () => Number(al(NO)) || 0;
  let bilinen = oku(), kilitli = false, sebep = '', reddedilen = 0, artis = 0, kilitZamani = 0, sonArtis = 0;

   
  const ayni = (k, a, b) => a === b || (k === DURUM && typeof a === 'string' && typeof b === 'string' && zsiz(a) === zsiz(b));

   
  const yenile = () => { try { const u = new URL(location.href); u.searchParams.delete('sifirla'); u.hash = ''; location.replace(u.href); } catch { location.reload(); } };    
  const ac = k => { if (!k.open) { try { k.showModal(); } catch { k.setAttribute('open', ''); } } try { k.querySelector('button').focus({ preventScroll: true }); } catch {   } };
  const ekran = () => {
    const yap = () => {
      let k = document.getElementById('kapi9');
      if (!k) {
        if (!document.getElementById('kapi9-stil')) { const s = document.createElement('style'); s.id = 'kapi9-stil'; s.textContent = CSS; (document.head || document.documentElement).append(s); }
        k = document.createElement('dialog'); k.id = 'kapi9'; k.setAttribute('role', 'alertdialog'); k.setAttribute('aria-labelledby', 'kapi9-b'); k.setAttribute('aria-describedby', 'kapi9-m');
        k.innerHTML = '<div class="kapi9-kart"><h2 id="kapi9-b"></h2><p id="kapi9-m"></p><p class="kapi9-not" hidden></p><button type="button" id="kapi9-yenile">Yenile</button></div>';
        k.addEventListener('cancel', e => e.preventDefault());    
        k.addEventListener('close', () => { if (kilitli) ac(k); });    
        k.querySelector('button').addEventListener('click', yenile);
        document.body.append(k);
      }
      const [b, m] = METIN[sebep] || METIN.ilerledi, n = k.querySelector('.kapi9-not');
      k.querySelector('h2').textContent = b; k.querySelector('#kapi9-m').textContent = m; n.textContent = NOT; n.hidden = !reddedilen;
      for (const el of [...document.body.children]) if (el !== k && !el.inert) el.inert = true;    
      document.documentElement.classList.add('kapi9-acik');
      ac(k);
    };
    if (document.body) yap(); else document.addEventListener('DOMContentLoaded', yap, { once: true });
  };
  const goster = () => { try { ekran(); } catch (e) { console.error('kayıt kapısı: kilit ekranı kurulamadı', e); } };    
  const kilitle = neden => { if (kilitli) return; kilitli = true; sebep = neden; kilitZamani = Date.now(); try { console.warn('kayıt kapısı: bu pencere kilitlendi (' + neden + '), kayda yazmaz'); } catch {   } goster(); };
  const reddet = () => { reddedilen++; goster(); };
  const guncel = () => { if (kilitli) return false; if (oku() !== bilinen) { kilitle('ilerledi'); return false; } return true; };
  const artir = () => { const n = bilinen + 1; try { ilk.yaz.call(LS, NO, String(n)); bilinen = n; artis++; sonArtis = Date.now(); } catch {   } };

   
  addEventListener('storage', e => {
    if (kilitli) return;
    let alan = null; try { alan = e.storageArea; } catch {   }
    if (alan && alan !== LS) return;
    if (e.key === null) { kilitle('degisti'); return; }    
    if (e.key === NO) { if ((Number(e.newValue) || 0) !== bilinen) kilitle('ilerledi'); return; }
    if (!ANA.includes(e.key) || ayni(e.key, e.oldValue, e.newValue)) return;
    kilitle(e.newValue === null ? 'degisti' : 'ilerledi');
    

     
    const olay = Date.now();
    setTimeout(() => { if (sebep !== 'eski' && oku() === bilinen && olay - sonArtis > 1500) { sebep = 'eski'; goster(); } }, 600);
  });
   
  const bak = () => { if (!kilitli && oku() !== bilinen) kilitle('ilerledi'); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') bak(); });
  addEventListener('pageshow', e => { if (e.persisted) bak(); });
  addEventListener('focus', bak);

  const api = {
    kurulu: true,
    get kilitli() { return kilitli; }, get sebep() { return sebep; }, get reddedilen() { return reddedilen; }, get artis() { return artis; },
    get bilinen() { return bilinen; }, get no() { return oku(); }, get kilitZamani() { return kilitZamani; }, get sonArtis() { return sonArtis; },
    bayat() { bak(); return kilitli; }    
  };
  window.DL_KAPI = api;
  let idb = null; try { idb = window.indexedDB || null; } catch { idb = null; }
  const B = bekciKur({ yaz: (k, v) => ilk.yaz.call(LS, k, v), sil: k => ilk.sil.call(LS, k), al, idb, bayat: () => { bak(); return kilitli; }, degisti: artir, haber: haberVer, sor: kopyaSor });
  sayfayaBagla(B, { yayin: YAYIN });

   
  P.setItem = function setItem(k, v) {
    if (this !== LS || arguments.length < 2) return ilk.yaz.apply(this, arguments);
    const a = String(k); if (!ANA.includes(a)) return ilk.yaz.apply(this, arguments);
    if (!guncel()) { reddet(); return; }    
    if (B.yaz(a, String(v))) artir();    
  };
  P.removeItem = function removeItem(k) {
    if (this !== LS || arguments.length < 1) return ilk.sil.apply(this, arguments);
    const a = String(k); if (!ANA.includes(a)) return ilk.sil.apply(this, arguments);
    if (!guncel()) { reddet(); return; }
    if (al(a) === null) return;    
    B.sil(a); artir();
  };
  return api;
}

let api = BOS;
try { api = kur(); } catch (e) { console.error('kayıt kapısı kurulamadı:', e); }
export const kapi = api;
export const kapiBayat = () => { try { return !!api.bayat(); } catch { return false; } };
