/* OYUN YÜKLE + GÜNCELLE: bütün oyunların ortak parçası (25.12.2026, kullanıcı: "oyunları yükleme seçeneğini kullanıcıya, son güncellemeleri de aynı şekilde").
   KAYNAK: HESAP MAKİNESİ/ortak/oyun-yukle.js. Önce burası değişir, sonra oyunlara kopyalanır.
   Sayfanın <head> bölümünde, ertelemesiz yüklenir: tarayıcının kurulum olayı erken gelir, geç yüklenen betik onu kaçırır.
   Kullanım:
     OyunYukle.basla({ id:"dunya-ligi", ad:"Dünya Ligi", surum:"9.1", renk:"#d6457a", mesgul:()=>macSuruyor });
     OyunYukle.dugme(element)      Yükle düğmesi; kuruluysa kendini gizler
     OyunYukle.izle(kayit)         servis işçisi kaydı; yeni sürüm inince "Güncelle" çubuğu
     OyunYukle.denetle()           ayarlardaki "Güncellemeyi denetle" için; durum yazısı döndürür
   Adreste ?guncelle=1 varsa güncelleme hemen denetlenir. ?yukle=1 varsa (oyunlar sayfasından gelindiyse) yükleme penceresi kendiliğinden açılır.
   Kendiliğinden sayfa yenilemez; maç ya da uçuş kesilmez. Kayda dokunmaz. */
(function (g) {
  "use strict";
  var A = { id: "", ad: "Oyun", surum: "", renk: "#eceae4", mesgul: null, gec: null }, olay = null, kayit = null, dugmeler = [], cubuk = null, pencere = null, bekleyen = false, basladi = false, yuklendi = false;
  var ua = navigator.userAgent, elma = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  function kip(k) { return !!(g.matchMedia && g.matchMedia("(display-mode: " + k + ")").matches); }
  /* tam ekrana geçen sekme de "fullscreen" der; yalnız tarayıcı tam ekranı değilse kurulu sayılır */
  function kurulu() { return yuklendi || kip("standalone") || kip("minimal-ui") || (kip("fullscreen") && !document.fullscreenElement) || navigator.standalone === true; }
  g.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); olay = e; ciz(); });
  g.addEventListener("appinstalled", function () { olay = null; yuklendi = true; kapat(); ciz(); haber("Yüklendi. Artık ana ekranından açabilirsin."); });

  function stil() {
    if (document.getElementById("oyS")) return;
    var s = document.createElement("style"); s.id = "oyS";
    s.textContent = "#oyC,#oyP,#oyP *,#oyC *{box-sizing:border-box}" +
      "#oyC{position:fixed;z-index:2147483000;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 16px;background:#17191d;color:#f3f1ec;border:1px solid #3a3d44;border-radius:10px;font:16px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;box-shadow:0 10px 34px rgba(0,0,0,.5)}" +
      "#oyC span{flex:1;min-width:0}" +
      "#oyC button,#oyP button{font:600 16px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;min-height:48px;padding:0 18px;border:0;border-radius:8px;cursor:pointer;background:transparent;color:#d5d2ca}" +
      "#oyC .an,#oyP .an{background:var(--oyR);color:var(--oyY)}" +
      "#oyP{position:fixed;z-index:2147483001;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.66);font:17px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
      "#oyP>div{width:100%;max-width:420px;max-height:100%;overflow:auto;background:#17191d;color:#f3f1ec;border:1px solid #3a3d44;border-radius:12px;padding:22px}" +
      "#oyP h2{margin:0 0 8px;font-size:23px;line-height:1.2;font-weight:650;color:#fff}#oyP p{margin:0 0 12px;color:#cfccc4}#oyP ol{margin:0 0 14px;padding-left:22px}#oyP li{margin:4px 0}" +
      "#oyP .al{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}#oyP .al button{flex:1 1 130px}" +
      "#oyC button:focus-visible,#oyP button:focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}";
    document.head.appendChild(s);
    var r = A.renk.replace("#", ""), n = parseInt(r, 16), p = ((n >> 16) & 255) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114;
    document.documentElement.style.setProperty("--oyR", A.renk); document.documentElement.style.setProperty("--oyY", p > 140 ? "#111" : "#fff");
  }
  function el(t, y, c) { var e = document.createElement(t); if (y) e.textContent = y; if (c) e.className = c; return e; }
  function haber(m) { cubukAc(m, null); setTimeout(function () { if (cubuk && cubuk.dataset.h) cubukKapat(); }, 5000); }
  function cubukKapat() { if (cubuk) { cubuk.remove(); cubuk = null; } }
  function cubukAc(m, d) {
    if (!document.body) return; stil(); cubukKapat(); cubuk = el("div"); cubuk.id = "oyC"; cubuk.setAttribute("role", "status"); if (!d) cubuk.dataset.h = 1;
    cubuk.appendChild(el("span", m));
    if (d) { var s = el("button", "Sonra"), a = el("button", d.y, "an"); s.onclick = cubukKapat; a.onclick = d.f; cubuk.appendChild(s); cubuk.appendChild(a); }
    document.body.appendChild(cubuk);
  }
  function tarif() {
    if (elma) return /crios|fxios|edgios/i.test(ua)
      ? ["Adres çubuğundaki Paylaş düğmesine dokun.", "Listeden “Ana Ekrana Ekle”yi seç.", "Sağ üstteki “Ekle”ye dokun."]
      : ["Paylaş düğmesine dokun (yukarı oklu kutu).", "Listeyi kaydırıp “Ana Ekrana Ekle”yi seç.", "Sağ üstteki “Ekle”ye dokun."];
    if (/android/i.test(ua)) return ["Tarayıcının menüsünü aç (üç nokta ya da üç çizgi).", "“Uygulamayı yükle” ya da “Ana ekrana ekle”yi seç."];
    return ["Adres çubuğunun sağındaki yükle simgesine tıkla.", "Simge yoksa tarayıcının menüsünden “Yükle” seçeneğini bul."];
  }
  function kapat() { if (pencere) { pencere.remove(); pencere = null; } }
  function ac() {
    if (!document.body) return; stil(); kapat();
    var ic = el("div"), al = el("div", "", "al"), k = kurulu(); pencere = el("div"); pencere.id = "oyP"; pencere.setAttribute("role", "dialog"); pencere.setAttribute("aria-modal", "true"); pencere.setAttribute("aria-label", A.ad + " oyununu yükle");
    ic.appendChild(el("h2", k ? A.ad + " yüklü" : A.ad + " oyununu yükle"));
    ic.appendChild(el("p", k ? "Oyunu ana ekranından açabilirsin." : "Ana ekranına eklenir, kendi penceresinde açılır. Ücretsizdir, üyelik istemez."));
    var ana = null;
    if (!k && olay) { ana = el("button", "Yükle", "an"); ana.onclick = sor; }
    else if (!k) { var ol = el("ol"); tarif().forEach(function (t) { ol.appendChild(el("li", t)); }); ic.appendChild(ol); }
    var o = el("button", ana ? "Şimdi değil" : "Tamam", ana ? "" : "an"); o.onclick = kapat; al.appendChild(o); if (ana) al.appendChild(ana);
    ic.appendChild(al); pencere.appendChild(ic); pencere.addEventListener("click", function (e) { if (e.target === pencere) kapat(); });
    pencere.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") kapat(); });
    document.body.appendChild(pencere); (ana || o).focus();
  }
  function sor() { var e = olay; if (!e) return ac(); olay = null; kapat(); e.prompt(); Promise.resolve(e.userChoice).then(function () { ciz(); }, function () { ciz(); }); }
  function ciz() { var k = kurulu(); dugmeler.forEach(function (d) { d.hidden = k; }); if (pencere && olay && !k) ac(); }

  function guncelSun() {
    if (!bekleyen) return;
    if (A.mesgul && A.mesgul()) { setTimeout(guncelSun, 3000); return; }
    if (!cubuk || cubuk.dataset.h) cubukAc("Yeni sürüm hazır. Kaydın silinmez.", { y: "Güncelle", f: gec });
  }
  function gec() { bekleyen = false; cubukKapat(); if (A.gec) return A.gec(kayit); var w = kayit && kayit.waiting; if (w) { var o = false; navigator.serviceWorker.addEventListener("controllerchange", function () { if (!o) { o = true; location.reload(); } }); w.postMessage({ gec: 1 }); setTimeout(function () { if (!o) { o = true; location.reload(); } }, 4000); } else location.reload(); }
  function geldi(w) { if (!w) return; function b() { if (w.state === "installed" || w.state === "activated") { bekleyen = true; guncelSun(); return true; } } if (!b()) w.addEventListener("statechange", b); }
  function izle(r) {
    kayit = r; if (!r || !navigator.serviceWorker) return;
    var c = navigator.serviceWorker.controller, bizim = c && r.active && c.scriptURL === r.active.scriptURL;   /* ilk kurulum güncelleme değildir */
    if (r.waiting && bizim) geldi(r.waiting);
    r.addEventListener("updatefound", function () { var k = navigator.serviceWorker.controller; if (k && r.installing && k.scriptURL === r.installing.scriptURL) geldi(r.installing); });
    var son = Date.now(); function bak() { if (document.hidden || navigator.onLine === false || Date.now() - son < 9e5) return; son = Date.now(); r.update().catch(function () { }); }
    document.addEventListener("visibilitychange", bak); g.addEventListener("online", bak); setInterval(bak, 9e5);
  }
  function denetle() {
    if (bekleyen) { guncelSun(); return Promise.resolve("Yeni sürüm hazır."); }
    if (navigator.onLine === false) return Promise.resolve("İnternet yok. Bağlanınca yeniden dene.");
    if (!kayit) return Promise.resolve("Güncelleme şu an denetlenemedi. Biraz sonra yeniden dene.");
    return kayit.update().then(function () { return kayit.installing || kayit.waiting || bekleyen ? "Yeni sürüm iniyor. Hazır olunca haber verilir." : "En yeni sürümü kullanıyorsun" + (A.surum ? " (" + A.surum + ")." : "."); }, function () { return "Güncelleme şu an denetlenemedi. Biraz sonra yeniden dene."; });
  }
  function basla(a) {
    for (var k in a) A[k] = a[k]; if (basladi) return; basladi = true;
    try { if (A.id && A.surum) localStorage.setItem("oyunSurum:" + A.id, A.surum); } catch (e) { }
    function hazir() {
      ciz(); var m = /[?&](yukle|guncelle)=1(&|$)/.exec(location.search); if (!m) return;
      try { var u = new URL(location.href); u.searchParams.delete(m[1]); history.replaceState(history.state, "", u); } catch (e) { }
      if (m[1] === "yukle") return void setTimeout(ac, 400);
      setTimeout(function () { denetle().then(function (y) { if (!bekleyen) haber(y); }); }, 2500);
    }
    if (document.body) hazir(); else document.addEventListener("DOMContentLoaded", hazir);
  }
  g.OyunYukle = { basla: basla, dugme: function (d) { dugmeler.push(d); d.addEventListener("click", function () { olay ? sor() : ac(); }); ciz(); }, izle: izle, denetle: denetle, ac: ac, kurulu: kurulu };
})(window);
