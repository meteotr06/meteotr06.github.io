/* ILK DERS (DOM'suz, sinanabilir): ilk Bogaz savunmasinda bes ipucu. Her biri tam gerektigi anda cikar, yapilinca kalkar; Enter hepsini kapatir; ikinci ucusta hic cikmaz.
   akin.js'e dokunmaz: olanlari D.AKN, D.sv, D.G0, D.KL ve ucagin kendisinden okur. Metni verir, kutuyu arayuz cizer: ILKDERS.ipucu(). Sureler OYUN KARARI. Sinama: bir-sifir/olcum/1/ipucu1.mjs */
(function (kok) {
  "use strict";
  var A = { don: 12, ates: 1500, atesAci: 0.35, hizBas: 9, hizUzak: 1800, topYakin: 600, hizDur: 5, fuzeSn: 6, gosterSn: 12, dinlenSn: 14, enCok: 2, ara: 0.5 };
  /* oncelik sirasi: tehlike once. pc: fareyle nisan; klasik: gercek ucus ve imlec; dok: telefon */
  var IP = [
    { ad: "kac", pc: "Q: füzeden sert kaç", klasik: "Yana yat ve çek: kaç", dok: "Yana çek: füzeden kaç", egm: "Yana yatır: füzeden kaç" },
    { ad: "fuze", pc: "Sağ tık: füze at", klv: "F: füze at", klasik: "F: füze at", dok: "Füze düğmesine bas" },
    { ad: "top", pc: "Sol tık: ateş et", klv: "Boşluk: ateş et", klasik: "Boşluk: ateş et", dok: "Ateş düğmesine bas" },
    { ad: "yon", pc: "Fare: hedefe dön", klv: "Ok tuşları: hedefe dön", klasik: "Fare: uçağı yatır", dok: "Parmağını yana çek: uçak döner", egm: "Telefonu yana yatır: uçak döner" },
    { ad: "hiz", pc: "W / S: hızlan, yavaşla", klasik: "Shift: hızlan, X: yavaşla", dok: "Sağdaki çubuk: hız" }];
  var boy = function (a) { return Math.hypot(a[0], a[1], a[2]); }, aci = function (a, b) { return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / ((boy(a) || 1) * (boy(b) || 1))))); };
  function yeni() { return { t: 0, yazi: "", no: -1, nT: 0, ara: 0.4, bos: 0, kapali: false, bildi: {}, say: {}, din: {}, cikan: [], o: null, v0: null, kac0: 0 }; }
  function atla(s) { s = s || S; if (!s || s.kapali || !surer(s)) return false; s.kapali = true; s.yazi = ""; s.no = -1; return true; }
  function surer(s) { return !!s && !s.kapali && IP.some(function (p) { return !s.bildi[p.ad]; }); }
  /* yapildi mi: her kare bakilir, gosterilmeden once yapan da ogrenmis sayilir. Hiz haric: gazi oyun da kendisi acip kisar, tamken de degismez; bu yuzden gaza degil oyuncunun eline bakilir (asagida gazEli) */
  function yapti(s, D) {
    var u = D.u, sv = D.sv, G = D.G0 || {}, o = s.o, b = s.bildi; if (!o) { s.o = o = { mermi: sv.mermi.oy, fuze: sv.fuze }; s.kac0 = G.kacis || 0; }
    if (D.dg) b.hiz = 1;   /* 93: telefonda kolay kipte gaz kendiliginden: gaz cubugu ogretilmez */ if (sv.mermi.oy < o.mermi) b.top = 1; if (sv.fuze < o.fuze) b.fuze = 1; o.mermi = sv.mermi.oy; o.fuze = sv.fuze;
    /* donmek, hedefe YAKLASAN donustur: ters yone kivrilan ogrenmis sayilmaz (86). Hedef degisince olcu yeniden baslar */
    var hd = sv.hd, hp = hd && hd.poz || (sv.ra && sv.can.ra > 0 ? sv.ra.poz : null), ha = hp ? aci([hp[0] - u.poz[0], hp[1] - u.poz[1], hp[2] - u.poz[2]], u.v) : -1;
    if (!s.v0 || s.h0 !== hd) { s.v0 = u.v.slice(); s.h0 = hd; s.a0 = ha; } else if (ha >= 0 && aci(s.v0, u.v) > 0.08 && (s.a0 <= 0.06 || ha < s.a0 - Math.min(A.don / 57.29578, s.a0 * 0.6))) b.yon = 1;   /* hedefe burnu donuk baslayan icin donmus olmak yeter: daha fazla yaklasamaz */
    /* kacis: Q (KL.q); Q'su olmayan kumandada sert donus; fuzeden kurtulmak da sayilir */
    if (D.KL && D.KL.q && sv.gelen || (s.no >= 0 && IP[s.no].ad === "kac" && s.yazi !== IP[0].pc && sv.gelen && u.nz > 4.5) || (G.kacis || 0) > s.kac0) b.kac = 1;
  }
  function gerek(s, D, ad) {
    var u = D.u, sv = D.sv, h = sv.hd, can = h && (h.hafif ? h.can > 0 : sv.can.ra > 0), m = can ? sv.mesafe : 1e9;
    if (ad === "kac") return !!sv.gelen && sv.gelen.sn < A.fuzeSn; if (ad === "fuze") return can && sv.kilit >= 1 && sv.fuze > 0;
    if (ad === "top") return can && (s.bildi.fuze || !(sv.fuze > 0) || m < A.topYakin) && m < A.ates && sv.mermi.oy > 0 && aci([h.poz[0] - u.poz[0], h.poz[1] - u.poz[1], h.poz[2] - u.poz[2]], u.v) < A.atesAci;
    if (ad === "yon") return s.t > 0.5 && !!can; return (!D.AKN || D.AKN.i > 0) && m > A.hizUzak && s.t > A.hizBas && s.bos > 2 && !(D.KD && D.KD.gcas);
  }
  /* bir kare: durumdan tek ipucu secer. Ayni anda tek ipucu; yapilinca hemen kalkar */
  function adim(s, D, dt) {
    if (!surer(s)) { s.yazi = ""; s.no = -1; return s; } s.t += dt; yapti(s, D); var i, p, bitik = D.u.kaza || D.sv.can.oy <= 0 || (D.G0 && D.G0.bitti); if (bitik) { s.yazi = ""; s.no = -1; return s; }
    if (s.no >= 0) { p = IP[s.no]; s.nT += dt; var onc = -1; for (i = 0; i < s.no; i++) if (!s.bildi[IP[i].ad] && gerek(s, D, IP[i].ad)) { onc = i; break; }
      if (s.bildi[p.ad] || onc >= 0 || (s.nT > 0.6 && !gerek(s, D, p.ad) && p.ad !== "hiz") || s.nT > (p.ad === "hiz" ? A.hizDur : A.gosterSn)) { s.din[p.ad] = s.t + (s.bildi[p.ad] ? 0 : p.ad === "yon" ? 2 /* donmeyi bilmeyen oyuncu yalniz kalmaz */ : A.dinlenSn / (onc >= 0 || s.nT < 3 ? 7 : 1)); s.no = -1; s.yazi = ""; s.ara = onc >= 0 ? 0 : A.ara; } }
    else { s.ara -= dt; s.bos += dt; }
    if (s.no < 0 && s.ara <= 0) for (i = 0; i < IP.length; i++) { p = IP[i]; if (s.bildi[p.ad] || (s.say[p.ad] || 0) >= A.enCok * (p.ad === "kac" ? 3 : p.ad === "yon" ? 4 : 1) || s.t < (s.din[p.ad] || 0) || !gerek(s, D, p.ad)) continue; s.no = i; s.nT = 0; s.bos = 0; s.say[p.ad] = (s.say[p.ad] || 0) + 1; s.yazi = metin(p, D); s.cikan.push(p.ad); break; }
    return s;
  }
  function metin(p, D) { if (dokMu()) return D.egim && D.egim.ac && p.egm || p.dok; return D.KD && D.KD.kip === "gercek" || (D.KL && D.KL.kum === "imlec") ? p.klasik : D.KL && D.KL.kum === "klavye" && p.klv || p.pc; }
  function dokMu() { try { return !!kok.document && kok.document.body.classList.contains("dokunmatik"); } catch (e) { return false; } }

  /* PARMAK IZI (telefon): donmeyi ogrenmemis oyuncuya, sol yarida hedefe dogru kayan parmak. Yazi okumadan anlasilir; ilk donuste ya da ekrana dokununca kalkar. Yon: burnun hedefe gore farki, parmak hedefe dogru gider */
  function parmakYonu(s, D) {
    if (!surer(s) || s.bildi.yon || s.t < 1 || !dokMu() || (D.egim && D.egim.ac) || D.u.kaza || D.mola || D.sv.can.oy <= 0 || D.sv.gelen || !gerek(s, D, "yon")) return null;
    var u = D.u, h = D.sv.hd, d = [h.poz[0] - u.poz[0], h.poz[1] - u.poz[1], h.poz[2] - u.poz[2]], y = Math.atan2(d[0], -d[2]) - Math.atan2(u.v[0], -u.v[2]), g = Math.asin(d[1] / (boy(d) || 1)) - Math.asin(u.v[1] / (boy(u.v) || 1)), m;
    y = Math.atan2(Math.sin(y), Math.cos(y)); m = Math.hypot(y, g); return m < 0.05 ? null : [y / m, -g / m];
  }
  var pE = null, pA = "", pG = false;
  /* hedef karesi ya da uzaklik yazisi halkaya degiyorsa halka cekilir: sayi okunur kalir. Cikarken pay daha genis: sinirda yanip sonmez */
  function halkada(h, w, H) { if (!h || h.style.display !== "block" || !/kutu/.test(h.className) || h._x === undefined) return pG = false; var X = w * .26, Y = H * .62, dx = Math.max(0, Math.abs(h._x - X) - 44), dy = Math.max(0, h._y - 26 - Y, Y - h._y - 50); return pG = Math.hypot(dx, dy) < 62 + (pG ? 22 : 4); }
  function parmak(y) {
    try { var kol = kok.document && kok.document.getElementById("kol"); if (y && kol && kol.style.display === "block") y = null; if (y && halkada(kok.document.getElementById("hedef"), kok.innerWidth, kok.innerHeight)) y = null; if (!y && !pE) return;
      if (!pE) { pE = kok.document.createElement("div"); pE.id = "parmakIz"; pE.setAttribute("aria-hidden", "true"); pE.innerHTML = "<i></i>"; kok.document.body.appendChild(pE); }
      var a = y ? Math.round(y[0] * 12) * 4 + "px," + Math.round(y[1] * 12) * 4 + "px" : ""; if (a === pA) return; pA = a; pE.style.display = y ? "block" : "none"; if (y) { a = a.split(","); pE.style.setProperty("--dx", a[0]); pE.style.setProperty("--dy", a[1]); } } catch (x) { /* olsun */ }
  }

  /* oyundaki ornek: SEFER.kare cagirir. Ders bir kez, ilk savunmada; gorulunce hemen yazilir */
  var S = null, U0 = null;
  function kare(D, dt) {
    if (D.u !== U0) { U0 = D.u; S = null; if (D.AKN && kok.SEFER && !kok.SEFER.dersGoruldu()) S = yeni(); }
    if (!S) { parmak(null); return; } adim(S, D, dt); parmak(parmakYonu(S, D)); if (S.cikan.length === 1 && !S.yazildi) { S.yazildi = true; kok.SEFER.dersGoruldu(true); }
  }
  /* atlama tek tustur: Enter. Ucarken baska isi yoktur; ipucu yokken dokunulmaz */
  try { if (kok.addEventListener) kok.addEventListener("keydown", function (e) { if ((e.code === "Enter" || e.code === "NumpadEnter") && !e.repeat && kok.DUNYA && kok.DUNYA.u === U0 && !kok.DUNYA.mola && atla(S)) { e.preventDefault(); e.stopPropagation(); } }, true); } catch (e) { /* olsun */ }
  /* HIZ IPUCU: yazi ekrandayken yazdigi tusa basmak (basili tutmak da), gaz cubuguna dokunmak ya da tekerlek "yapildi" demektir. Gercek ucusta W ve S burnu oynatir, orada sayilmaz */
  function gazEli(s, D, e) {
    if (!s || s.kapali || s.no < 0 || IP[s.no].ad !== "hiz" || !D || D.mola) return false; var p = IP[s.no], k = e.code || "", el = e.target && e.target.closest;
    if (e.type === "keydown") { if (!(/^(ShiftLeft|ShiftRight|KeyX)$/.test(k) || (s.yazi !== p.klasik && /^Key[WS]$/.test(k)))) return false; }
    else if (e.type === "wheel") { if (typeof D.kamTur === "function" && D.kamTur() === 2) return false; }
    else if (!(el && e.target.closest("#gazTut")) || (e.type === "pointermove" && !e.buttons)) return false;
    s.bildi.hiz = 1; return true;
  }
  try { if (kok.addEventListener) ["keydown", "wheel", "pointerdown", "pointermove"].forEach(function (t) { kok.addEventListener(t, function (e) { var D = kok.DUNYA; if (S && D && D.u === U0) gazEli(S, D, e); }, { capture: true, passive: true }); }); } catch (e) { /* olsun */ }
  /* ders surerken olagan emir susar: bir anda tek is (arayuz.js emirBul). Ilk dalga, ilk uc is bitene kadar, en cok 45 sn */
  function tekIs() { var D = kok.DUNYA; return !!S && surer(S) && !!D && D.u === U0 && !!D.AKN && D.AKN.i < 1 && S.t < 45 && !(S.bildi.yon && S.bildi.fuze && S.bildi.top); }
  /* ilk ucusun ilk dalgasi: ders bitse de olagan emir ancak uzun surerse yazilir, isaretler ve parlayan dugme yeter */
  function sakin() { var D = kok.DUNYA; return !!S && !S.kapali && !!D && D.u === U0 && !!D.AKN && D.AKN.i < 1; }
  kok.ILKDERS = { sakin: sakin, tekIs: tekIs, parmakYonu: parmakYonu, halkada: halkada, A: A, IP: IP, yeni: yeni, adim: adim, atla: atla, kare: kare, surer: function () { return surer(S); }, ipucu: function () { return S ? S.yazi : ""; }, atlaYazi: function () { return surer(S) && S.cikan.length ? (dokMu() ? "İpuçlarını kapat" : "Enter: ipuçlarını kapat") : ""; } };
})(typeof window !== "undefined" ? window : this);
