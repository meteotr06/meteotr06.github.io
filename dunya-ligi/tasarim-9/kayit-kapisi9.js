/* KAYIT KAPISI 9 (22 Ara 2026) — iki pencere aynı kariyerin kaydını EZMESİN.
   ÖLÇÜLDÜ (8114, aynı kökende iki sekme, iki koşu, aynı sayılar): B 3 hafta oynadı; bayat A’da "En iyi 11" durum.hafta’yı
   4’ten 1’e geri sardı; A’da hafta oynanınca lig.oynananHafta 3’ten 1’e, 27 sonuç 9’a düştü. Uyarı yoktu. Eski kabuğun kapısı
   (js/kayit-kapisi.js) yalnız "dunyaligi.*" anahtarlarını korur ve tasarim-9 onu yüklemez.
   İLKE (js/kayit-kapisi.js ile aynı): kariyerin iki anahtarı (KAYIT, DURUM) her GERÇEKTEN değişişinde ortak sayaç (dl9-kayit-no)
   bir artar. Pencere yazmadan önce sayaca bakar; kendi bildiğinden farklıysa başka pencere ilerlemiştir: YAZMAZ, kilitlenir,
   ekran "yenile" der. Kaybedilen, bayat pencerenin son adımıdır; ilerlemiş oyun değil. Aynı içerik yeniden yazılırsa (DURUM’da
   yalnız kayıt saati z değişmişse de) sayaç artmaz: zararsız yazışlar öbür pencereyi kilitlemez.
   Öbür pencere bu iki anahtarı gerçekten değiştirince ("storage" olayı) bu pencere HEMEN kilit ekranı gösterir.
   NASIL: motor-asil.js’e dokunmadan Storage.prototype.setItem / removeItem sarılır; yalnız localStorage’ın bu iki anahtarı
   denetlenir, öbür anahtarlar ve sessionStorage aynen geçer. app.js’te EN ÖNCE yüklenir (motor açılışta kayda yazabilir).
   Sayaç "dl7-" ile başlamaz: kariyer dosyasına ve disk yedeğine girmez (giris.js kariyerPaketi yalnız dl7- anahtarlarını alır).
   Tek pencerede kilit OLMAZ: sayacı yalnız bu sarmalayıcı yazar ve her yazışta kendi bildiğini de günceller; "storage" olayı
   yazan pencerenin kendisine gelmez. Yer kalmazsa (gizli kip) asıl hata aynen fırlar, sayaç artmaz, motor kendi uyarısını gösterir.
   SINIR: bu kapıyı tanımayan sayfa (eski sürüm; tasarim-7 aynı anahtarları yazar) sayacı artırmaz, onu yalnız "storage" olayı
   yakalar. İki tarayıcı / iki cihaz ayrı depodur, bu kapı onları görmez. IndexedDB’deki "Önceki" yuvası ve öbür dl7- anahtarları
   (süzgeç, takip listesi, ipucu) korunmaz. Aynı milisaniyede iki pencereden yazılırsa ikisi de kilitlenir. */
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
  if (window.DL_KAPI) return window.DL_KAPI; /* sayfada TEK kapı: modül iki kez yüklenirse iki kapı birbirini kilitlemesin */
  let LS = null; try { LS = window.localStorage; } catch { LS = null; }
  if (!LS || typeof Storage !== 'function') return (window.DL_KAPI = { ...BOS });   /* depo hiç açılmıyor: kapı yok, motor kendi uyarır */
  const P = Storage.prototype, ilk = { yaz: P.setItem, sil: P.removeItem, al: P.getItem };
  const al = k => { try { return ilk.al.call(LS, k); } catch { return null; } };
  const oku = () => Number(al(NO)) || 0;
  let bilinen = oku(), kilitli = false, sebep = '', reddedilen = 0, artis = 0, kilitZamani = 0, sonArtis = 0;

  /* DURUM her kayıtta z (kayıt saati) taşır: yalnız z değiştiyse içerik aynı sayılır */
  const zsiz = s => { try { const o = JSON.parse(s); if (o && typeof o === 'object' && !Array.isArray(o)) { delete o.z; return JSON.stringify(o); } } catch { /* bozuk: olduğu gibi karşılaştırılır */ } return s; };
  const ayni = (k, a, b) => a === b || (k === DURUM && typeof a === 'string' && typeof b === 'string' && zsiz(a) === zsiz(b));

  /* ---------- kilit ekranı: kısa metin + Yenile; telefonda da okunur, düğme 52 px ---------- */
  const yenile = () => { try { const u = new URL(location.href); u.searchParams.delete('sifirla'); u.hash = ''; location.replace(u.href); } catch { location.reload(); } };   /* ?sifirla ile açılmış pencere yenilenince kariyeri silmesin */
  const ac = k => { if (!k.open) { try { k.showModal(); } catch { k.setAttribute('open', ''); } } try { k.querySelector('button').focus({ preventScroll: true }); } catch { /* odak verilemedi */ } };
  const ekran = () => {
    const yap = () => {
      let k = document.getElementById('kapi9');
      if (!k) {
        if (!document.getElementById('kapi9-stil')) { const s = document.createElement('style'); s.id = 'kapi9-stil'; s.textContent = CSS; (document.head || document.documentElement).append(s); }
        k = document.createElement('dialog'); k.id = 'kapi9'; k.setAttribute('role', 'alertdialog'); k.setAttribute('aria-labelledby', 'kapi9-b'); k.setAttribute('aria-describedby', 'kapi9-m');
        k.innerHTML = '<div class="kapi9-kart"><h2 id="kapi9-b"></h2><p id="kapi9-m"></p><p class="kapi9-not" hidden></p><button type="button" id="kapi9-yenile">Yenile</button></div>';
        k.addEventListener('cancel', e => e.preventDefault());   /* Esc kapatmaz */
        k.addEventListener('close', () => { if (kilitli) ac(k); });   /* tarayıcı yine de kapatırsa geri açılır */
        k.querySelector('button').addEventListener('click', yenile);
        document.body.append(k);
      }
      const [b, m] = METIN[sebep] || METIN.ilerledi, n = k.querySelector('.kapi9-not');
      k.querySelector('h2').textContent = b; k.querySelector('#kapi9-m').textContent = m; n.textContent = NOT; n.hidden = !reddedilen;
      for (const el of [...document.body.children]) if (el !== k && !el.inert) el.inert = true;   /* eski tarayıcıda (showModal yok) da arkadaki oyuna dokunulmasın */
      document.documentElement.classList.add('kapi9-acik');
      ac(k);
    };
    if (document.body) yap(); else document.addEventListener('DOMContentLoaded', yap, { once: true });
  };
  const goster = () => { try { ekran(); } catch (e) { console.error('kayıt kapısı: kilit ekranı kurulamadı', e); } };   /* ekran kurulamasa da yazma YİNE reddedilir; hata yazana (motor) sızmaz */
  const kilitle = neden => { if (kilitli) return; kilitli = true; sebep = neden; kilitZamani = Date.now(); try { console.warn('kayıt kapısı: bu pencere kilitlendi (' + neden + '), kayda yazmaz'); } catch { /* */ } goster(); };
  const reddet = () => { reddedilen++; goster(); };
  const guncel = () => { if (kilitli) return false; if (oku() !== bilinen) { kilitle('ilerledi'); return false; } return true; };
  const artir = () => { const n = bilinen + 1; try { ilk.yaz.call(LS, NO, String(n)); bilinen = n; artis++; sonArtis = Date.now(); } catch { /* sayaç yazılamadı (yer yok): öbür pencereler storage olayıyla yine kilitlenir */ } };

  /* ---------- öbür pencere: storage olayı (yazan pencerenin kendisine gelmez) ---------- */
  addEventListener('storage', e => {
    if (kilitli) return;
    let alan = null; try { alan = e.storageArea; } catch { /* */ }
    if (alan && alan !== LS) return;
    if (e.key === null) { kilitle('degisti'); return; }   /* depo temizlendi: boş depoya bayat oyun geri yazılmaz */
    if (e.key === NO) { if ((Number(e.newValue) || 0) !== bilinen) kilitle('ilerledi'); return; }
    if (!ANA.includes(e.key) || ayni(e.key, e.oldValue, e.newValue)) return;
    kilitle(e.newValue === null ? 'degisti' : 'ilerledi');
    /* kapılı pencere yazınca sayacı hemen ardından artırır; sayaç kımıldamadıysa yazan, bu kapıyı tanımayan sayfadır
       (güncellemeden sonra yenilenmemiş pencere ya da tasarim-7): ona dokunulamaz, kullanıcıya ne yapacağı söylenir */
    /* 22 Ara Opus: bu pencere de son 1,5 sn içinde yazdıysa (aynı anda iki kapılı yazış: iki sayaç aynı değere çıkar) eski sürüm sanılmaz; ölçüm D2b 12/12 yanlış ipucuydu */
    const olay = Date.now();
    setTimeout(() => { if (sebep !== 'eski' && oku() === bilinen && olay - sonArtis > 1500) { sebep = 'eski'; goster(); } }, 600);
  });
  /* olay kaçtıysa (uyuyan / geri gelen sayfa): pencere öne gelince sayaca bakılır */
  const bak = () => { if (!kilitli && oku() !== bilinen) kilitle('ilerledi'); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') bak(); });
  addEventListener('pageshow', e => { if (e.persisted) bak(); });
  addEventListener('focus', bak);

  const api = {
    kurulu: true,
    get kilitli() { return kilitli; }, get sebep() { return sebep; }, get reddedilen() { return reddedilen; }, get artis() { return artis; },
    get bilinen() { return bilinen; }, get no() { return oku(); }, get kilitZamani() { return kilitZamani; }, get sonArtis() { return sonArtis; },
    bayat() { bak(); return kilitli; }   /* disk-yedek.js: bayat pencere yedek yollamaz */
  };
  window.DL_KAPI = api;

  /* ---------- sarmalayıcılar EN SON kurulur: yukarıdaki her şey hazır ---------- */
  P.setItem = function setItem(k, v) {
    if (this !== LS || arguments.length < 2) return ilk.yaz.apply(this, arguments);
    const a = String(k); if (!ANA.includes(a)) return ilk.yaz.apply(this, arguments);
    if (!guncel()) { reddet(); return; }   /* başka pencere ilerlemiş: YAZILMAZ (hata atılmaz: motor "yer kalmadı" demesin) */
    const s = String(v), once = al(a);
    ilk.yaz.call(LS, a, s);   /* yer yoksa hata burada fırlar: sayaç artmaz */
    if (!ayni(a, once, s)) artir();
  };
  P.removeItem = function removeItem(k) {
    if (this !== LS || arguments.length < 1) return ilk.sil.apply(this, arguments);
    const a = String(k); if (!ANA.includes(a)) return ilk.sil.apply(this, arguments);
    if (!guncel()) { reddet(); return; }
    if (al(a) === null) return;   /* zaten yok: hiçbir şey değişmez, sayaç artmaz */
    ilk.sil.call(LS, a); artir();
  };
  return api;
}

let api = BOS;
try { api = kur(); } catch (e) { console.error('kayıt kapısı kurulamadı:', e); }
export const kapi = api;
export const kapiBayat = () => { try { return !!api.bayat(); } catch { return false; } };
