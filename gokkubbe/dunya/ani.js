/* HATIRLAYAN RAKIP (DOM'suz, sinanabilir). window.ANI. Uc rakip pilotun oyuncuyla YASADIKLARI kayda gecer; bir dahaki karsilasmada sozu ve tercihi ona gore degisir.
   KURAL: yalniz oyunun bildirdigi olay yazilir (SAVAS.olay, AKIN.olay). Olmamis sey soylenmez; bilinmiyorsa susar. Guc, gorus ve tepki DEGISMEZ: yalniz davranis tercihi (KISI.agirlik, mesafe).
   Bir pilot dustuyse o gorevde bir daha gelmez: ayni huyda gelen baskasidir, adsizdir, bir sey hatirlamaz. Pilotlarin adlari ve sozleri TASARIM SECIMI. Kayit: canoyun_dunya_rakip_ani (kayit dosyasina kendiliginden girer). */
(function (kok) {
  "use strict";
  var AD = { temkinli: "Gölge", saldirgan: "Pençe", usta: "Demir" }, ANAHTAR = "canoyun_dunya_rakip_ani", BICIM = 1;
  /* durum: { ne zaman gecerli, sozler, tercih }. Ilk tutan konusur. a: pilotun anisi. {k} fuze, {g} yengi sayisi: kayittaki gercek sayi */
  var DURUM = [
    { ad: "ustUsteSen", kosul: function (a) { return a.seri >= 2; }, soz: ["Üst üste {g} kez yendin.", "{g} yenilgi yetti."], tercih: { mesafe: 1.15, kop: 1.25, kafa: 0.7 } },
    { ad: "ustUsteBen", kosul: function (a) { return a.seri <= -2; }, soz: ["Üst üste {g} kez ben yendim.", "{g} kez yendim. Dersini aldın mı?"], tercih: { mesafe: 0.9, topTakip: 1.25 } },
    { ad: "kanat", kosul: function (a) { return a.son === "fuze+" && a.kanat || a.son === "top+" && a.kanat; }, soz: ["Kanadımı koparmıştın.", "Kanadımın hesabını soracağım."], tercih: { kir: 1.3, mesafe: 1.1 } },
    { ad: "fuzeyleDustum", kosul: function (a) { return a.son === "fuze+"; }, soz: ["Geçen sefer füzen beni buldu.", "Füzene bu kez hazırım."], tercih: { kir: 1.35, ayril: 1.2 } },
    { ad: "toplaDustum", kosul: function (a) { return a.son === "top+"; }, soz: ["Topun beni düşürmüştü.", "Bu kez önünde durmam."], tercih: { mesafe: 1.2, makas: 0.7, yerKap: 1.2 } },
    { ad: "fuzeyleDusurdum", kosul: function (a) { return a.son === "fuze-"; }, soz: ["Geçen sefer füzem seni buldu.", "Yine mi sen?"], tercih: { mesafe: 0.95, geriTakip: 1.2 } },
    { ad: "toplaDusurdum", kosul: function (a) { return a.son === "top-"; }, soz: ["Seni topla düşürmüştüm.", "Topum seni durdurdu."], tercih: { topTakip: 1.3, mesafe: 0.9 } },
    { ad: "cakildin", kosul: function (a) { return a.son === "yer-"; }, soz: ["Geçen sefer yere çakıldın.", "Bu kez yere dikkat et."], tercih: { dalDon: 1.3 } },
    { ad: "cakildim", kosul: function (a) { return a.son === "yer+"; }, soz: ["Geçen sefer yere fazla yaklaştım.", "Bu kez alçalmam."], tercih: { dalDon: 0.7, tirmanDon: 1.3 } },
    { ad: "atladin", kosul: function (a) { return a.son === "atla-"; }, soz: ["Paraşütle atlamıştın.", "Yeni uçak bulmuşsun."], tercih: {} },
    { ad: "cokKacti", kosul: function (a) { return a.k >= 2; }, soz: ["{k} füzemden kaçtın.", "Füze yetmedi. Topla geleceğim."], tercih: { topTakip: 1.3, mesafe: 0.9 } },
    { ad: "cekildim", kosul: function (a) { return a.son === "kacti"; }, soz: ["Geçen sefer çekilmiştim.", "Bugün daha uzun kalacağım."], tercih: { ayril: 0.7, kop: 0.8 } },
    { ad: "yarim", kosul: function (a) { return a.son === "yarim"; }, soz: ["Dövüşümüz yarım kalmıştı.", "Bugün bitirelim."], tercih: {} }
  ];
  function bos() { return { b: BICIM, p: {} }; }
  var tam = function (x) { return typeof x === "number" && isFinite(x) && Math.floor(x) === x; }, SON = { "fuze+": 1, "top+": 1, "yer+": 1, "fuze-": 1, "top-": 1, "yer-": 1, "atla-": 1, kacti: 1, yarim: 1 };
  /* bozuk ya da yabanci kayit: o pilot hic karsilasilmamis sayilir, oyun durmaz */
  function oku(depo) {
    var o = bos(), h; try { h = JSON.parse(depo.getItem(ANAHTAR)); } catch (e) { return o; } if (!h || h.b !== BICIM || !h.p || typeof h.p !== "object") return o;
    for (var k in AD) { var a = Object.prototype.hasOwnProperty.call(h.p, k) && h.p[k]; if (a && SON[a.son] && tam(a.n) && a.n > 0 && tam(a.seri) && Math.abs(a.seri) <= a.n && tam(a.k) && a.k >= 0) o.p[k] = { n: a.n, son: a.son, seri: a.seri, k: a.k, kanat: a.kanat ? 1 : 0, dendi: Array.isArray(a.dendi) ? a.dendi.filter(function (x) { return typeof x === "string"; }).slice(-3) : [] }; }
    return o;
  }
  function durumBul(a) { if (!a) return null; for (var i = 0; i < DURUM.length; i++) if (DURUM[i].kosul(a)) return DURUM[i]; return null; }
  function sozSec(a, d) { for (var i = 0; i < d.soz.length; i++) if (a.dendi.indexOf(d.ad + i) < 0) { a.dendi.push(d.ad + i); a.dendi = a.dendi.slice(-3); return d.soz[i].replace("{k}", a.k).replace("{g}", Math.abs(a.seri)); } return ""; }   /* ikisi de soylendiyse susar */

  /* depo: localStorage gibi {getItem, setItem} ya da null */
  function yeni(depo) {
    var K = oku(depo || { getItem: function () { return null; } }), S = { kayit: K, su: null, dusen: {}, konustu: {} };
    function yaz() { if (depo) try { depo.setItem(ANAHTAR, JSON.stringify(K)); } catch (e) { /* yer yok: oyun surer */ } }
    S.gorev = function () { S.bitir("yarim"); S.dusen = {}; S.konustu = {}; };
    /* pilot sahneye girdi. Donen: telsiz sozu ya da "" */
    S.geldi = function (kisi) {
      if (S.su && S.su.kisi === kisi) return ""; S.bitir("yarim"); if (!AD[kisi] || S.dusen[kisi]) return "";
      S.su = { kisi: kisi, sn: 0, k: 0 }; var a = K.p[kisi], d = durumBul(a); if (!d || S.konustu[kisi]) return ""; S.konustu[kisi] = 1; var m = sozSec(a, d); if (!m) return ""; yaz(); return "Telsiz, " + AD[kisi] + ": " + m;
    };
    S.adim = function (dt) { if (S.su) S.su.sn += dt; };
    /* SAVAS.olay ve AKIN.olay'dan gelen gercek olaylar */
    S.olay = function (o) {
      if (!S.su) return; if (o.tur === "kacti" && (o.nasil === "manevra" || o.nasil === "tuzak" || o.nasil === "arazi")) S.su.k++;
      else if (o.tur === "dustu") { if (o.kim === "ra") { if (o.kendi) S.bitir("yer+"); else S.bitir(o.h > 30 ? "fuze+" : "top+"); } else S.bitir(o.h > 30 ? "fuze-" : "top-"); }
      else if (o.tur === "pilotKacti") S.bitir(o.es ? "yarim" : "kacti");
    };
    /* oyuncu yere carpti ya da atladi: yalniz bu pilot sahnedeyken */
    S.oyuncu = function (ne) { S.bitir(ne === "atla" ? "atla-" : "yer-"); };
    /* dusus bicimi HASAR.dusme ile sonradan belli olur: kanat gercekten koptuysa az once yazilan aniya islenir */
    S.kanat = function () { var a = S.sonK && K.p[S.sonK]; if (a && (a.son === "fuze+" || a.son === "top+") && !S.su) { a.kanat = 1; yaz(); } };
    S.bitir = function (son) {
      var s = S.su; if (!s) return; S.su = null; if (son === "yarim" && s.sn < 20 && !s.k) return;   /* 20 sn'den kisa, olaysiz gorusme anilmaya degmez (ayar) */
      var a = K.p[s.kisi] || (K.p[s.kisi] = { n: 0, son: "", seri: 0, k: 0, kanat: 0, dendi: [] }), y = son.slice(-1); a.n++; a.son = son; a.k = s.k; a.kanat = 0; S.sonK = s.kisi; if (y === "+") { a.seri = Math.max(0, a.seri) + 1; S.dusen[s.kisi] = 1; } else if (y === "-") a.seri = Math.min(0, a.seri) - 1; else a.seri = 0; yaz();
    };
    /* pilot-zeka.js'in kisiligi: anisi varsa tercihleri kayar, yoksa aynen doner */
    S.huy = function (H, kisi) { var a = S.su && S.su.kisi === kisi ? K.p[kisi] : null, d = durumBul(a); if (!d || !H) return H; var y = {}, k; for (k in H) y[k] = H[k]; y.agirlik = {}; for (k in H.agirlik) y.agirlik[k] = H.agirlik[k]; for (k in d.tercih) if (k === "mesafe") y.mesafe = H.mesafe * d.tercih[k]; else y.agirlik[k] = (y.agirlik[k] || 1) * d.tercih[k]; return y; };
    S.durum = function (kisi) { var d = durumBul(K.p[kisi]); return d && d.ad; };
    return S;
  }
  kok.ANI = { yeni: yeni, DURUM: DURUM, AD: AD, ANAHTAR: ANAHTAR };
})(window);
