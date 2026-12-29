/* ARAYUZ: ana ekran, panolar, emir yeri, ucus hali, ayarlar, sonuc. dunya.js'ten once yuklenir; oyuna yalniz window.DUNYA uzerinden bakar, olmayan parcanin satiri gorunmez.
   Emir yeri: oyun cumlesini #uyari'ya yazmayi surdurur, ekranda SOZ.emir'in kisa hali durur. Sira: tehlike > SEFER.ipucu > dalga basligi > olagan emir.
   Ucus halleri (oyun karari): catisma = 5 km icinde dusman, kilit ya da ates; tehlike = fuze ya da tehlike emri; catismadan sakine 6 saniye boyunca 6 km disinda.
   Ayar kaydi: canoyun_dunya_arayuz (yeni anahtar); oyunun obur kayitlarina yalniz okumak icin bakilir. Sinama: bir-sifir/olcum/6/ */
(function () {
  "use strict";
  var S = window.SOZ, $ = function (q) { return document.querySelector(q); }, $$ = function (q, k) { return Array.prototype.slice.call((k || document).querySelectorAll(q)); }, B = document.body.classList, D = function () { return window.DUNYA || null; };
  var dene = function (f, y) { try { var r = f(); return r === undefined ? y : r; } catch (e) { if (!dene.oldu) { dene.oldu = 1; console.warn("arayuz:", e && e.message); } return y; } };
  var el = function (t, y, c) { var e = document.createElement(t); if (y !== undefined && y !== null) e.textContent = y; if (c) e.className = c; return e; }, ac = function (e, a) { e.classList.toggle("ac", !!a); };
  var dok = function () { return B.contains("dokunmatik"); }, ucusta = function () { return B.contains("ucus"); }, oku = function (a) { try { return localStorage.getItem(a); } catch (e) { return null; } }, js = function (a) { try { return JSON.parse(oku(a)) || {}; } catch (e) { return {}; } };

  /* ---------- kendi ayarlarimiz ---------- */
  var AD = "canoyun_dunya_arayuz", A = Object.assign({ boy: "orta", sessiz: false, ses: {} }, js(AD)); if (!A.ses || typeof A.ses !== "object") A.ses = {};
  var sakla = function () { try { localStorage.setItem(AD, JSON.stringify(A)); } catch (e) { /* kayit kapali */ } };

  /* ---------- nisan kipi acik mi: tus yazilari buna bakar ---------- */
  function nisan() { var d = D(); if (!d || dok() || !d.NS || !d.KL || d.KL.kum === "imlec") return false; return !!(d.sahteKilit || d.KL.kum === "klavye" || document.pointerLockElement || (d.KL.yok && ucusta())); }
  function durum() { return { dok: dok(), nisan: nisan() }; }

  /* ---------- panolar ---------- */
  var acikP = null, donus = null;
  function panoAc(p, d) { if (acikP) panoKapat(true); acikP = p; donus = d || document.activeElement; p.classList.add("ac"); $("#giris").inert = $("#mola").inert = true; var o = p.querySelector(".sekmeler [aria-selected=true]") || p.querySelector(".govde button:not([hidden]):not(:disabled)") || p.querySelector(".uc") || p.querySelector(".kapat"); if (o) o.focus({ preventScroll: true }); }
  function panoKapat(sessizce) { if (!acikP) return; acikP.classList.remove("ac"); acikP = null; $("#giris").inert = $("#mola").inert = false; if (!sessizce && donus && donus.isConnected) donus.focus({ preventScroll: true }); donus = null; }
  $$(".pano").forEach(function (p) { p.querySelector(".kapat").addEventListener("click", function () { panoKapat(); }); });
  $("#gorevTus").addEventListener("click", function () { kartYaz(); ["yaris", "donus"].forEach(function (a) { $("#" + a + "Ac").hidden = !(window.SEFER && SEFER.GOREV && SEFER.GOREV[a] && !(SEFER.A && SEFER.A.kapali && SEFER.A.kapali.indexOf(a) >= 0)); }); panoAc($("#gorevPano"), this); });
  $("#yarisAc").addEventListener("click", function () { basla("yaris"); }); $("#donusAc").addEventListener("click", function () { basla("donus"); });
  $("#defterTus").addEventListener("click", function () { defter(); panoAc($("#defterPano"), this); });
  $("#ucakTus").addEventListener("click", function () { ucaklar(); panoAc($("#ucakPano"), this); });
  $("#ayarTus").addEventListener("click", function () { ayarTazele(); panoAc($("#ayarPano"), this); });
  /* ilk ders suruyorsa kapatilabilir: klavyede Enter, burada dugme */
  $("#molaIpucu").addEventListener("click", function () { dene(function () { ILKDERS.atla(); }); this.hidden = true; });
  $("#molaAyar").addEventListener("click", function () { ayarTazele(); panoAc($("#ayarPano"), this); });
  $$("[data-sekme]").forEach(function (b) { b.addEventListener("click", function () { $$("[data-sekme]").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); $$("[data-bolum]").forEach(function (x) { ac(x, x.dataset.bolum === b.dataset.sekme); }); $("#ayarPano .govde").scrollTop = 0; }); });
  /* pano ustunde teker gaza gitmesin */
  $$(".pano,#mola,#sonuc").forEach(function (p) { p.addEventListener("wheel", function (e) { e.stopPropagation(); }, { passive: true }); });

  /* ---------- ana ekran: tek is ---------- */
  function basla(ne) { var d = D(); if (!d || !d.basla) return; dene(function () { d.ses && d.ses.ac && d.ses.ac(); }); dene(function () { d.TEL && d.TEL.tamEkran(); }); d.basla(ne); }
  function siradaki() {
    var d = D(), s = window.SEFER && dene(function () { return SEFER.sonraki(); }, null), M = d && d.MEY;
    if (M && !M.bitti) return { ad: S.E.meydanAd, neden: S.bin(M.puan) + " puanı geç.", git: function () { $("#akinAc").click(); } };
    if (s && s.ad) return { ad: s.ad, neden: s.neden || "", gorev: s.gorev || "", git: function () { if (typeof s.bas === "function") { dene(function () { d.ses.ac(); }); dene(function () { d.TEL.tamEkran(); }); s.bas(); } else basla(s.bas); } };
    return { ad: S.E.ilkAd, neden: S.E.hazirNeden, git: function () { $("#akinAc").click(); }, yedek: true };
  }
  function anaYaz() { var s = siradaki(); $("#ucAd").textContent = "Uç"; $("#ucNeden").textContent = s.ad; $("#uc").title = s.neden || ""; $("#ucakAd").textContent = dene(function () { var u = UCAKLAR.kart(); return u.ad === "f16_gosteri" ? "Gösteri" : u.baslik || u.ad; }, "Uçak").replace(/^(Eurofighter|JAS 39) | Phantom$/, "").replace(/F-(?=\d)/g, "F-\u2060"); $("#oncekiU").hidden = $("#sonrakiU").hidden = $("#ucakTus").hidden = !(window.UCAKLAR && dene(function () { return UCAKLAR.liste().length; }, 0)); }
  $("#uc").addEventListener("click", function () { siradaki().git(); });
  /* arkadas cagrisi (#m=): bozuk baglantinin sebebi tek cumleyle yazar */
  function hazirOl() { var b = window.SEFER && SEFER.baglanti ? dene(function () { return SEFER.baglanti(); }, null) : null; $("#ucNot").textContent = b && !b.ok && b.neden ? b.neden : ""; anaYaz(); $("#uc").disabled = $("#gorevTus").disabled = false; $("#nisanNot").textContent = dok() ? "" : S.NISAN_GERCEK; if (dok()) $("#duyAd").textContent = "Parmak hızı"; sesUygula(); sarsUygula(); }
  (function bekle() { var d = D(); if (d && d.hazir && document.documentElement.dataset.hazir) hazirOl(); else setTimeout(bekle, 120); })();

  /* oyun baska sekmede de acikken orada kazanilan burada da gorunsun */
  addEventListener("storage", function (e) { if (e.key && !/^canoyun_dunya_(sefer|ucak)/.test(e.key)) return; if (D() && D().hazir && !ucusta()) { anaYaz(); if (acikP === $("#gorevPano")) kartYaz(); if (acikP === $("#defterPano")) defter(); } });

  /* ---------- kart resimleri: hepsi oyunun kendi goruntusu (veri/kart). Pano acilinca iner, gelmezse yeri kapanir ---------- */
  function resim(ad) { var i = el("img", null, "rsm"); i.alt = ""; i.decoding = "async"; i.width = 640; i.height = 360; i.onerror = function () { this.remove(); }; i.src = (window.DAMGA || String)("veri/kart/" + ad + ".jpg"); return i; }
  function yildizlar(n) { var y = el("i", null, "yl"); y.setAttribute("role", "img"); y.setAttribute("aria-label", n + " yıldız"); for (var i = 1; i <= 3; i++) y.append(el("i", null, i <= n ? "dolu" : "")); return y; }
  /* gorev kartlari: resim, yildiz, en iyi sonuc. Siradaki gorev en ustte ve buyuk */
  var KART = { akinAc: ["savunma", "alarm"], takimAc: [], havada: ["hava"], yarisAc: ["yaris"], donusAc: ["donus"], bogazAc: ["bogaz"], acikAc: [], gosteriAc: ["gosteri"], atisAc: ["atis"], basla: [] };
  function enIyi(v, L) { var o = { y: 0, yazi: "" }; L.forEach(function (a) { var x = v && v.enIyi && v.enIyi[a]; if (!x) return; o.y = Math.max(o.y, x.yildiz || 0); if (!o.yazi && x.yazi) o.yazi = [["kolay", "kolay"], ["gercek", "gerçek"]].filter(function (k) { return x.yazi[k[0]]; }).map(function (k) { return x.yazi[k[0]] + " (" + k[1] + ")"; }).join(" · "); }); return o; }
  function kartYaz() {
    var v = window.SEFER && dene(function () { return SEFER.defter(); }, null), s = siradaki(), on = s.gorev && Object.keys(KART).filter(function (a) { var b = $("#" + a); return KART[a].indexOf(s.gorev) >= 0 && b && !b.hidden && b.style.display !== "none"; })[0] || "akinAc";
    Object.keys(KART).forEach(function (a) {
      var b = $("#" + a), k = b && b.querySelector(".alt"); if (!b) return; if (!b.querySelector(".rsm") && !b.dataset.r) { b.dataset.r = 1; b.prepend(resim(a)); }
      b.classList.toggle("buyuk", a === on); if (!k) { k = el("small", null, "alt"); b.append(k); } k.textContent = ""; if (a === on) k.append(el("em", S.E.siradaki)); if (!KART[a].length || !v) return; var n = enIyi(v, KART[a]); k.append(yildizlar(n.y)); if (n.yazi) k.append(el("span", "En iyi: " + n.yazi));
    });
  }

  /* ---------- ucak secimi ---------- */
  var UCAD = { boy: "Boy", aciklik: "Kanat açıklığı", art: "Motor itkisi", g: "En sert dönüş", don: "Tam dönüş", yuv: "Yuvarlanma" };
  /* secilen ucagin sayilari kartlarin altinda, tek yerde */
  function ucakSayi(u) {
    var k = $("#ucakD"), sy = u.sayilar, dl = el("dl"); $("#f16Sec").hidden = u.ad !== "f16"; k.textContent = ""; if (!sy) return; $("#uB").textContent = (u.baslik || u.ad).replace(/F-(?=\d)/g, "F-\u2060"); Object.keys(sy).filter(function (a) { return !Array.isArray(sy[a]) || UCAD[a]; }).map(function (a) { var v = sy[a]; return Array.isArray(v) ? [UCAD[a], S.say(v[0]) + " " + v[1], a, v[0]] : [a, v]; }).filter(function (x) { return [UCAD.don, UCAD.yuv, UCAD.art].indexOf(x[0]) >= 0; }).forEach(function (x) { var s = el("div"), t = el("dt", x[0]), b = el("dd", S.say(x[1])), az = x[2] !== "art", T = dene(function () { return UCAKLAR.liste(); }, []).filter(function (y) { return y.uculur !== false && y.sayilar && Array.isArray(y.sayilar[x[2]]); }).map(function (y) { return y.sayilar[x[2]][0]; }); t.append(el("small", az ? "az olan iyi" : "çok olan iyi")); if (T.length > 1 && x[3] === Math[az ? "min" : "max"].apply(null, T)) { b.className = "enIyi"; b.title = "En iyisi"; } s.append(t, b); dl.append(s); }); k.append(dl);
    k.append(el("p", "Çizili: en iyi" + (u.veri === "yaklaşık" ? " · yaklaşık" : "")));
  }
  function ucaklar() {
    var k = $("#ucakL"); k.textContent = ""; var L = dene(function () { return UCAKLAR.liste(); }, []), se = dene(function () { return UCAKLAR.secili(); }, ""); if (se && se.ad) se = se.ad;
    L.forEach(function (u) {
      var b = el("button", null, "ucakK"); b.setAttribute("aria-pressed", u.ad === se); if (u.uculur === false) return; b.append(resim("ucak-" + u.ad), el("b", u.ad === "f16_gosteri" ? "Gösteri" : (u.baslik || u.ad).replace(/^(Eurofighter|JAS 39) | Phantom$/, "").replace(/F-(?=\d)/g, "F-\u2060"))); b.title = u.soz || ""; if (u.ad === se) ucakSayi(u);
      b.addEventListener("click", function () { dene(function () { UCAKLAR.sec(u.ad); }); ucakSayi(u); $$(".ucakK", k).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); anaYaz(); }); k.append(b);
    });
  }

  $("#ucakUc").addEventListener("click", function () { panoKapat(true); $("#uc").click(); });
  /* ana ekranda ucak degistirme: iki ok ya da yana kaydirma */
  function ucakGec(y) { var L = dene(function () { return UCAKLAR.liste().filter(function (u) { return u.uculur !== false; }); }, []), i = L.map(function (u) { return u.ad; }).indexOf(dene(function () { return UCAKLAR.kart().ad; }, "")); if (L.length < 2) return; dene(function () { UCAKLAR.sec(L[(i + y + L.length) % L.length].ad); }); anaYaz(); }
  $("#oncekiU").addEventListener("click", function () { ucakGec(-1); }); $("#sonrakiU").addEventListener("click", function () { ucakGec(1); });
  var kayX = null, kayY = 0; $("#giris").addEventListener("pointerdown", function (e) { if (!e.isPrimary) { kayX = null; return; } kayX = e.target.id === "giris" && !$("#oncekiU").hidden ? e.clientX : null; kayY = e.clientY; }); addEventListener("pointerup", function (e) { if (kayX === null || !e.isPrimary) return; var x = e.clientX - kayX, y = e.clientY - kayY; kayX = null; if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) ucakGec(x < 0 ? 1 : -1); }); addEventListener("pointercancel", function () { kayX = null; });

  /* ---------- defter: SEFER yoksa cihazdaki gercek rekorlar ---------- */
  var sure = function (t) { var m = Math.floor(t / 60); return (m ? m + " dakika " : "") + Math.round(t % 60) + " saniye"; };
  function hedefKart(k) { var s = siradaki(), a = s.gorev && Object.keys(KART).filter(function (x) { return KART[x].indexOf(s.gorev) >= 0; })[0] || "akinAc", b = el("button", null, "kart buyuk"), t = el("small", null, "alt"); t.append(el("em", S.E.hedef)); b.append(resim(a), el("b", s.ad), el("span", s.neden), t); b.addEventListener("click", function () { siradaki().git(); }); k.append(el("p", S.E.ucusYok), b); }
  function defter() {
    var k = $("#defterL"), v = window.SEFER && dene(function () { return SEFER.defter(); }, null), L = []; k.textContent = "";
    if (typeof v === "string") { v.split("\n").forEach(function (x) { k.append(el("p", x)); }); return; }
    if (v && !Array.isArray(v) && !v.ucus && !v.yildiz && Object.keys(v.enIyi || {}).every(function (a) { return !v.enIyi[a].ok && !v.enIyi[a].kolay && !v.enIyi[a].gercek; })) return hedefKart(k);   /* bos kayit: sifir tablosu yerine siradaki hedef */
    if (v && !Array.isArray(v)) v = v.satirlar || v.liste || Object.keys(v).filter(function (a) { return typeof v[a] !== "object"; }).map(function (a) { return [a, v[a]]; });
    if (v) L = v.map(function (x) { return typeof x === "string" ? [x, ""] : Array.isArray(x) ? x : [x.ad || x.baslik || "", x.deger !== undefined ? x.deger : x.yazi || x.alt || ""]; });
    else {
      var a = js("canoyun_dunya_akin"), z = +oku("canoyun_dunya_zafer") || 0, b = js("canoyun_dunya_bogaz"), g = js("canoyun_dunya_gosteri"), e = (oku("canoyun_dunya_egitim") || "").split(",").filter(Boolean).length;
      if (a.puan) L.push(["Boğaz savunması, en iyi puan", S.bin(a.puan)]); if (z) L.push(["Kazanılan hava savaşı", z]); [["kolay", "kolay"], ["gercek", "gerçek"]].forEach(function (x) { if (b[x[0]] > 0) L.push(["Boğaz geçişi, " + x[1], sure(b[x[0]])]); if (g[x[0]] > 0) L.push(["Gösteri uçuşu, " + x[1], g[x[0]] + " puan"]); }); if (e) L.push(["Biten eğitim", e + " / 4"]);
    }
    if (!L.length) { k.append(el("p", S.E.ucusYok)); return; }
    var dl = el("dl"); L.forEach(function (x) { dl.append(el("dt", x[0]), el("dd", typeof x[1] === "number" ? S.bin(x[1]) : x[1])); }); k.append(dl);
  }

  /* ---------- ayarlar ---------- */
  var molada = function () { return !!(D() && D().mola); };
  /* molada degisen goruntu gorunsun diye bir kare cizdirilir */
  var kareIste = function (ms) { if (molada()) setTimeout(function () { if (molada()) dene(function () { D().kare(.0005); D().ses.sus(); }); }, ms); };
  function boyUygula() { document.body.dataset.boy = A.boy; $$("[data-boy]").forEach(function (b) { if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", b.dataset.boy === A.boy); }); }
  $$("button[data-boy]").forEach(function (b) { b.addEventListener("click", function () { A.boy = b.dataset.boy; boyUygula(); sakla(); }); }); boyUygula();
  /* oyunun kendi dugmeleri "Bas hareketi: acik" yazar: satirda yalniz degeri gosterilir */
  $$("[data-vekil]").forEach(function (b) { var o = $("#" + b.dataset.vekil), y = function () { var m = /: *(.+)$/.exec(o.textContent); b.textContent = m ? m[1].charAt(0).toLocaleUpperCase("tr") + m[1].slice(1) : "Açık"; b.setAttribute("aria-pressed", !/kapalı/i.test(b.textContent)); b.setAttribute("aria-label", o.textContent); }; new MutationObserver(y).observe(o, { childList: true, characterData: true, subtree: true }); y(); b.addEventListener("click", function () { o.click(); y(); }); });
  var sesli = function () { return !/kapalı/.test($("#sesTus").textContent); };
  function sesCevir() { $("#sesTus").dispatchEvent(new PointerEvent("pointerdown", { pointerId: 1 })); if (molada()) dene(function () { D().ses.sus(); }); }
  function sesYaz() { $("#sesAK").setAttribute("aria-pressed", sesli()); }
  $("#sesAK").addEventListener("click", function () { sesCevir(); sesYaz(); A.sessiz = !sesli(); sakla(); }); new MutationObserver(function () { sesYaz(); if (A.sessiz === sesli() && sesUygula.ilk) { A.sessiz = !sesli(); sakla(); } }).observe($("#sesTus"), { childList: true, characterData: true, subtree: true });
  var SESLER = [["hepsi", "Genel düzey"], ["motor", "Motor"], ["etki", "Ateş ve patlama"], ["uyari", "Uyarılar"]], surgu = function (v, ad, f) { var i = el("input"), o = el("output"); i.type = "range"; i.min = 0; i.max = 100; i.step = 10; i.value = v; i.setAttribute("aria-label", ad); var y = function () { o.textContent = "%" + i.value; }; y(); i.addEventListener("input", function () { y(); f(+i.value); }); return [i, o]; };
  /* ses parcasi kendi duzeyini saklar ve soyler; soylemiyorsa bizim kayit gecerli */
  var duzOku = function (t) { return dene(function () { return D().ses.duzey(t); }, null); }, duzDeger = function (t) { var v = duzOku(t); return typeof v === "number" ? Math.round(v * 10) * 10 : A.ses[t] === undefined ? 100 : A.ses[t]; };
  function sesUygula() { var d = D(), s = d && d.ses; if (!s) return; if (typeof s.duzey === "function") SESLER.forEach(function (x) { var v = A.ses[x[0]]; if (v !== undefined && typeof duzOku(x[0]) !== "number") dene(function () { s.duzey(x[0], v / 100); }); }); if (A.sessiz && sesli()) sesCevir(); sesUygula.ilk = true; sesYaz(); }
  var sarsVar = function () { return !!(window.HIS && typeof HIS.sarsinti === "function"); }, sarsOku = function () { var v = sarsVar() ? dene(function () { return HIS.sarsinti(); }, null) : null; return typeof v === "number" ? Math.round(v * 10) * 10 : A.sarsinti === undefined ? 100 : A.sarsinti; };
  function sarsUygula(zorla) { if (sarsVar() && A.sarsinti !== undefined && (zorla || typeof dene(function () { return HIS.sarsinti(); }, null) !== "number")) dene(function () { HIS.sarsinti(A.sarsinti / 100); }); }
  $("#sarsD").addEventListener("input", function () { A.sarsinti = +this.value; this.nextElementSibling.textContent = "%" + this.value; sarsUygula(true); sakla(); });
  $("#agirAK").addEventListener("click", function () { var a = this.getAttribute("aria-pressed") !== "true"; dene(function () { HIS.agirlasma(a); }); this.setAttribute("aria-pressed", a); });
  $$("[data-saat]").forEach(function (b) { b.addEventListener("click", function () { kareIste(140); }); }); $$("[data-kip]").forEach(function (b) { b.addEventListener("click", function () { setTimeout(tusYaz, 0); }); });
  $("#duyS").addEventListener("click", sakla);
  function ayarTazele() {
    var d = D() || {}, s = d.ses, k = $("#sesDuz"), E = d.E; sesYaz(); $("#titS").hidden = $("#molaTit").style.display === "none";
    k.hidden = !(s && typeof s.duzey === "function"); if (!k.hidden && !k.firstChild) SESLER.forEach(function (x) { var r = el("div", null, "satir"), g = surgu(duzDeger(x[0]), x[1], function (v) { A.ses[x[0]] = v; dene(function () { D().ses.duzey(x[0], v / 100); }); sakla(); }), c = el("div", null, "kip"); c.append(g[0], g[1]); r.append(el("span", x[1], "ad"), c); k.append(r); });
    $("#sarsS").hidden = !sarsVar(); $("#sarsD").value = sarsOku(); $("#sarsD").nextElementSibling.textContent = "%" + sarsOku(); $("#agirS").hidden = !(window.HIS && typeof HIS.agirlasma === "function"); if (!$("#agirS").hidden) $("#agirAK").setAttribute("aria-pressed", !!dene(function () { return HIS.agirlasma(); }, true));
    var K = window.KALITE, L = K ? dene(function () { return K.liste(); }, []) : []; $("#kaliteS").hidden = !L.length; if (L.length) { var kl = $("#kaliteL"), yaz = function () { var se = dene(function () { return K.secili(); }, ""); if (se && se.ad) se = se.ad; $$("button", kl).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.ad === String(se)); }); }; kl.textContent = ""; L.forEach(function (x) { var ad = typeof x === "string" ? x : x.ad, b = el("button", typeof x === "string" ? x : x.baslik || x.yazi || x.ad); b.dataset.ad = ad; b.addEventListener("click", function () { dene(function () { K.sec(ad); }); yaz(); kareIste(60); }); kl.append(b); }); yaz(); }
    $("#kayitSekme").hidden = !window.KAYIT; $$("[data-kip]").forEach(function (b) { b.disabled = !!(E && E.no >= 3); }); tusYaz();
  }

  /* ---------- tus listesi ---------- */
  function liste(l) { var s = el("section"), t = el("div", null, "tl"); if (l.baslik) s.append(el("h3", l.baslik)); l.L.forEach(function (x) { t.append(el("b", x[0]), el("span", x[1])); }); s.append(t); return s; }
  function kipNisan() { var d = D(); if (!d || dok() || !d.NS || !d.KL) return false; return d.KL.kum !== "imlec"; }
  function tusYaz() { var k = $("#tusL"), n = kipNisan(); k.textContent = ""; if (dok()) { k.append(liste(S.tuslar("ucus", { dok: true }))); return; } k.append(liste(S.tuslar("kalkis", { nisan: false })), liste(S.tuslar("ucus", { nisan: n })), liste(S.tuslar("inis", { nisan: false })), liste({ baslik: "Diğer", L: S.DIGER })); if (D() && D().kolYazi) k.append(liste({ baslik: "Xbox kolu", L: D().kolYazi })); }
  function kisaTus() { var d = D(), u = d && d.u, G0 = d && d.G0, h = u && u.yerde ? "kalkis" : G0 && G0.asama === "inis" ? "inis" : "ucus"; $("#tuslar").replaceChildren(liste(S.tuslar(h, durum()))); }

  /* ---------- kaydi dosyaya al, geri yukle ---------- */
  var kNot = function (y) { $("#kayitNot").textContent = y; };
  $("#kayitAl").addEventListener("click", function () { var m = dene(function () { return KAYIT.disaAl(); }, ""); if (!m) return kNot(S.E.kayitOlmadi); var a = el("a"); a.href = URL.createObjectURL(new Blob([m], { type: "application/json" })); a.download = "gokkubbe-kaydim.json"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); kNot(S.E.kayitAlindi); });
  $("#kayitKoy").addEventListener("click", function () { $("#kayitDosya").value = ""; $("#kayitDosya").click(); });
  $("#kayitDosya").addEventListener("change", function () { var f = this.files[0]; if (!f) return; f.text().then(function (m) { kNot("Dosyadaki kayıt, bu cihazdaki kaydın yerine geçer. "); var b = el("button", "Evet, geri yükle"); b.addEventListener("click", function () { var r = dene(function () { return KAYIT.iceAl(m); }, null) || { ok: false }; if (!r.ok) return kNot(r.neden || S.E.kayitOlmadi); kNot(S.E.kayitYuklendi); setTimeout(function () { location.reload(); }, 900); }); $("#kayitNot").append(b); }, function () { kNot(S.E.kayitOlmadi); }); });

  /* ---------- UCUS: emir ---------- */
  var U = $("#ustYazi"), kE = $("#emir kbd"), bE = $("#emir b"), nE = $("#emir em"), son = "", parla = null, dalgaY = "", dalgaT = 0, dalgaU = null;
  function emirBul() { var d = durum(), e = S.emir($("#uyari").textContent, d), s, z = performance.now(); if (e && e.tur === "tehlike") return e; s = window.SEFER && SEFER.ipucu ? dene(function () { return SEFER.ipucu(); }, "") : ""; if (s) return S.emir(s, d); if (dalgaY && z < dalgaT && D() && D().u === dalgaU) return S.emir(dalgaY, d); if (window.ILKDERS && ILKDERS.tekIs && dene(function () { return ILKDERS.tekIs(); }, false)) return null; var sk = !!(window.ILKDERS && ILKDERS.sakin) && dene(function () { return ILKDERS.sakin(); }, false); return e && e.tur === "is" && (sk || e.dugme !== "atesTus") ? otur(e, z, sk) : e; }
  /* olagan emir ancak yarim saniye ayni kalirsa yazilir: goz kirpar gibi degisen yazi okunmuyordu. Tehlike, ders ve "Ates et" beklemez */
  var otY = "", otT = 0, otS = 0, otE = null; function otur(e, z, sk) { if (z - otS > 350) { otE = null; otY = ""; } otS = z; if (e.y !== otY) { otY = e.y; otT = z; } if (sk) return z - otT >= 1500 ? otE = e : null; if (!otE || z - otT >= 500) otE = e; return otE; }
  function emirCiz() {
    var e = ucusta() ? emirBul() : null, a = e ? e.tur + "|" + e.t + "|" + e.y + "|" + e.n : ""; if (a === son) return; son = a; U.classList.toggle("bos", !e); if (e) { U.dataset.tur = e.tur; if (bE.textContent !== e.y) bE.textContent = e.y; kE.textContent = e.t; kE.hidden = !e.t; nE.textContent = e.n; nE.hidden = !e.n; }
    var p = e && e.dugme ? $("#" + e.dugme) : null; if (p !== parla) { if (parla) parla.classList.remove("parla"); if (p) p.classList.add("parla"); parla = p; }
  }
  U.classList.add("bos"); new MutationObserver(emirCiz).observe($("#uyari"), { childList: true, characterData: true, subtree: true });
  new MutationObserver(function () { var m = /^\d+\. dalga · (.+)$/.exec($("#akinY").textContent); dalgaY = m ? m[1] : $("#akinY").textContent; dalgaT = performance.now() + 2900; dalgaU = D() && D().u; emirCiz(); }).observe($("#akinY"), { childList: true, characterData: true, subtree: true });
  /* "+150" yazisi 1,25 saniye */
  var kT = 0; new MutationObserver(function () { clearTimeout(kT); kT = setTimeout(function () { $("#akinK").classList.remove("ac"); }, 1300); }).observe($("#akinK"), { childList: true, characterData: true, subtree: true });
  /* binlik nokta: oyun duz sayi yazar */
  ["#hiz b", "#irt b"].forEach(function (q) { var e = $(q), f = function () { var y = S.bin(e.textContent); if (y !== e.textContent) e.textContent = y; }; new MutationObserver(f).observe(e, { childList: true, characterData: true, subtree: true }); });
  /* kosedeki kutu yalniz durumu soyler; yapilacak is her zaman ortadaki emirdedir */
  ["#egit", "#akinP"].forEach(function (q) { var e = $(q + " span"); new MutationObserver(function () { var y = S.alt(e.textContent); if (y !== e.textContent) e.textContent = y; }).observe($(q), { childList: true, characterData: true, subtree: true }); });

  /* ---------- UCUS: uc hal ---------- */
  var hal = "", yakinT = -99, halU = null, HL = ["sakin", "catisma", "tehlike"];
  function halBul(z) {
    var d = D(), sv = d && d.sv, u = d && d.u, K = d && d.AKN, m = 1e9; if (!sv || !u) return "sakin"; if (u !== halU) { halU = u; yakinT = -99; hal = ""; } if (sv.can && sv.can.ra > 0 && sv.mesafe) m = sv.mesafe;
    if (K && K.H) K.H.forEach(function (h) { if (h.poz) m = Math.min(m, Math.hypot(h.poz[0] - u.poz[0], h.poz[1] - u.poz[1], h.poz[2] - u.poz[2])); });
    if (m < 5000 || sv.kilit > .02 || (d.G && d.G.ates) || (m < 6000 && hal !== "sakin")) yakinT = z; return sv.gelen || /^tehlike/.test(son) ? "tehlike" : z - yakinT < 6 ? "catisma" : "sakin";
  }
  function halYaz() { var d = D(), h = halBul(performance.now() / 1000); if (h !== hal) { HL.forEach(function (x) { B.toggle("h-" + x, x === h); }); hal = h; } B.toggle("fuzeVar", !!(d && d.sv && d.sv.gelen)); B.toggle("kilitF", !!document.pointerLockElement); if (dok() && d && d.sv && d.sv.can) { var c = Math.max(0, Math.ceil(d.sv.can.oy)); B.toggle("yarali", c < 100); B.toggle("agir", c < 35); if ($("#canY").textContent !== "Uçak %" + c) $("#canY").textContent = "Uçak %" + c; } }

  /* ---------- ustalik yazisi (HIS.stil) ---------- */
  var stilS = "", stilT = 0;
  function stilYaz(z) { var s = window.HIS && HIS.stil ? dene(function () { return HIS.stil(); }, null) : null, y = s && s.ad ? s.ad + (s.puan ? "  +" + S.bin(s.puan) : "") : ""; if (y && y !== stilS) { $("#stilY").textContent = y; stilT = z + 1500; } stilS = y; var b = dok() && z < stilT && $("#akinK").classList.contains("ac"); if (b) stilT += 100; /* telefonda ikisi ayni yerde: once puan, sonra ustalik */ ac($("#stilY"), !b && z < stilT); }

  /* ---------- sonuc: ne oldu, neden, siradaki is ---------- */
  var so = $("#sonuc"), sAc = false, sT = 0, sU = null;
  function gor(e) { return !e.hidden && e.style.display !== "none"; }
  function sonucKur() {
    var d = D() || {}, dv = $("#devamD"), y = $("#yeniden"), si = $("#sirTus"), s = siradaki(), kendi = /geç$|^Sıradaki/.test(y.textContent), dustu = gor(dv) || !!(d.u && d.u.kaza) || (d.AKN && d.AKN.bitti && !d.AKN.kazandi) || /^(Yeniden dene)$/.test(y.textContent);
    si.hidden = kendi || (s.yedek && !!d.AKN); si.textContent = S.E.siradaki + ": " + s.ad; if (y.textContent === "Yeniden uç") y.textContent = S.E.birDaha;
    var q = window.SEFER && SEFER.sonuc ? dene(function () { return SEFER.sonuc(); }, null) : null, yl = $("#sonYildiz"); yl.textContent = ""; if (q && d.E) q = null;
    if (q && q.yildiz > 0) { for (var i = 1; i <= 3; i++) yl.append(el("i", null, i <= q.yildiz ? "dolu" : "")); yl.setAttribute("aria-label", q.yildiz + " yıldız"); } if (q && q.rutbe) yl.append(el("span", q.rutbe)); $("#sonNeden").textContent = q && q.neden && d.AKN && !(d.u && d.u.kaza) ? q.neden : "";
    $("#cagirTus").hidden = !(d.BZ && d.BZ.tur === "yaris" && d.BZ.bitti && !d.BZ.sureDoldu && window.SEFER && SEFER.paylas); $("#cagirTus").textContent = S.E.cagir;
    if (q && q.gorev && q.gorev === s.gorev) si.hidden = true;   /* siradaki is zaten bu gorev: "Bir daha" yeter */
    var ana = gor(dv) ? dv : dustu || kendi || si.hidden ? y : si; [dv, si, y].forEach(function (b) { b.classList.toggle("ana", b === ana); }); sT = performance.now(); if (!dok()) ana.focus({ preventScroll: true });
  }
  $("#cagirTus").addEventListener("click", function () {
    var b = this, d = D(), p = dene(function () { return SEFER.paylas(!!d.BZ.kolayDi); }, null), son2 = function (y) { b.textContent = y; setTimeout(function () { b.textContent = S.E.cagir; }, 2500); }; if (!p) return; if (p.uyari) $("#sonNeden").textContent = p.uyari;
    (dok() && navigator.share ? navigator.share({ text: p.yazi, url: p.adres }) : navigator.clipboard.writeText(p.yazi + " " + p.adres).then(function () { son2(S.E.kopyalandi); })).catch(function (e) { if (!e || e.name !== "AbortError") son2(S.E.kopyalanmadi); });
  });
  $("#sirTus").addEventListener("click", function () { siradaki().git(); });
  new MutationObserver(function () { var a = so.style.display === "flex"; var v = D() && D().u; if (a !== sAc || (a && v !== sU)) { sAc = a; sU = v; if (a) sonucKur(); } }).observe(so, { attributes: true, attributeFilter: ["style"] });
  /* dusunce tek tus: ayni dalgadan. Meydan okumada ve dalgasiz gorevde bastan */
  function cabuk() { var d = D(), G0 = d && d.G0; if (!d || !d.u) return; if (d.AKN ? !d.AKN.meydan : G0 && G0.dalga >= 1 && !d.E && !d.BZ && /^(savas|ara)$/.test(G0.asama)) d.devamEt(); else d.basla(); }
  function dusMu(t) { var d = D(), u = d && d.u, G0 = d && d.G0; return !!(u && ucusta() && !B.contains("atladi") && !(G0.zafer) && !(d.AKN && d.AKN.kazandi) && (u.kaza ? (u.kazaZ || 0) > t : (G0.vurZ || 0) > 2)); }

  /* ---------- klavye ---------- */
  var SECI = "button:not(:disabled),input:not([type=file]),a[href]", odakli = function (k) { return $$(SECI, k).filter(function (e) { return e.offsetWidth && getComputedStyle(e).visibility !== "hidden"; }); };
  function gez(k, y) { var L = odakli(k), i = L.indexOf(document.activeElement); if (!L.length) return; L[(i < 0 ? (y > 0 ? 0 : L.length - 1) : i + y + L.length) % L.length].focus(); }
  addEventListener("keydown", function (e) {
    var k = acikP || (B.contains("mola") ? $("#mola") : sAc && ucusta() ? so : !ucusta() ? $("#giris") : null), et = document.activeElement, icte = k && et && k.contains(et), en = e.code === "Enter" || e.code === "NumpadEnter" || e.code === "Space";
    if (!k) { if (en && !e.repeat && e.code !== "Space" && dusMu(.3)) { e.preventDefault(); e.stopImmediatePropagation(); cabuk(); } return; }
    if (acikP && e.code === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); panoKapat(); return; }
    var ok = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code]; if (ok && !(et && et.type === "range" && /Left|Right/.test(e.code))) { e.preventDefault(); e.stopImmediatePropagation(); gez(k, ok); return; }
    if (e.code === "Tab") { e.preventDefault(); e.stopImmediatePropagation(); gez(k, e.shiftKey ? -1 : 1); return; }
    if (en) { if (e.repeat || (k === so && e.code === "Space" && performance.now() - sT < 500)) { e.preventDefault(); e.stopImmediatePropagation(); return; } if (icte && et.matches(SECI)) { e.stopImmediatePropagation(); return; } if (k === $("#giris") && !$("#uc").disabled) { e.preventDefault(); e.stopImmediatePropagation(); $("#uc").click(); return; } if (k === so) { e.preventDefault(); e.stopImmediatePropagation(); var a = so.querySelector(".ana"); if (a) a.click(); return; } }
    if (acikP) e.stopImmediatePropagation();
  }, true);
  /* Bosluk dugmede basili kalip birakilinca tarayici tiklar; oyuna gecmesin diye odak ucus baslarken birakilir */
  document.addEventListener("pointerdown", function (e) { if (e.target.tagName === "CANVAS" && dusMu(.6)) { e.preventDefault(); e.stopImmediatePropagation(); cabuk(); } }, true);
  $("#emir").addEventListener("pointerdown", function (e) { $("#uyari").dispatchEvent(new PointerEvent("pointerdown", { pointerId: e.pointerId, bubbles: false })); }); new MutationObserver(function () { U.style.pointerEvents = $("#uyari").style.pointerEvents === "auto" ? "auto" : ""; }).observe($("#uyari"), { attributes: true, attributeFilter: ["style"] });

  /* ---------- dongu: saniyede on kez, yalniz degisen yazilir ---------- */
  var oncekiU = false, oncekiM = false, tusA = false;
  function adim() {
    var u = ucusta(), m = B.contains("mola"), z = performance.now(); if (u !== oncekiU) { oncekiU = u; if (u) { panoKapat(true); if (document.activeElement) document.activeElement.blur(); yakinT = -99; } else { anaYaz(); son = "?"; } if (!u) dalgaY = ""; } if (oncekiM && !m && acikP) panoKapat(true); if (m && !oncekiM) $("#molaIpucu").hidden = !(window.ILKDERS && dene(function () { return ILKDERS.surer(); }, false)); oncekiM = m;
    if (!u) return; emirCiz(); if (m) return; halYaz(); stilYaz(z); var t = $("#tuslar").classList.contains("ac"); if (t && t !== tusA) kisaTus(); tusA = t;
  }
  setInterval(adim, 100); new MutationObserver(function () { if (ucusta() !== oncekiU || B.contains("mola") !== oncekiM) adim(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.ARAYUZ = { ayar: A, panoAc: panoAc, panoKapat: panoKapat, anaYaz: anaYaz, hal: function () { return hal; }, durum: durum, cabuk: cabuk, siradaki: siradaki };
})();
