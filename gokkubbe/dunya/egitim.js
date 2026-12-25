/* EGITIM (DOM'suz, sinanabilir): ilk 3 gorev. Sira ve olculer ARASTIRMA-PILOT-EGITIMI-23ARA.md'den (sureler ve esikler oyun onerisi).
   Istege bagli; savas ve silahlar egitime bagli DEGIL. Yazi adim bitene kadar ekranda kalir; olmazsa yalniz o adim yeniden baslar.
   Kullanim: e = EGITIM.yeni(no, adim); her karede EGITIM.adim(e, u, d, dt, c) -> e.yaz, e.alt, e.oran (0..1), e.bitti. c: {yer(x,z), kolay, TS(pc, telefon), pars, gcas} */
(function (kok) {
  "use strict";
  var R = Math.PI / 180, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, aci = function (x) { return Math.atan2(Math.sin(x), Math.cos(x)); }, yon = function (u) { return Math.atan2(u.v[0], -u.v[2]); };
  /* donusler: yon (sag +), yatis, kac derece donulecek. 60 derece ve ustu: yarim donus 45 derecede 90 sn suruyordu (oyuncu denetimi) */
  var DON = [{ sg: 1, yat: 60, aci: 90 }, { sg: -1, yat: 60, aci: 120 }, { sg: 1, yat: 70, aci: 180 }];
  var A = { duzSn: 20, duzYuk: 100, duzYat: 10, donPay: 16, donKayip: 150, topSn: 1.5, topYat: 10, topGama: 6, topEnUzun: 45, topYer: 300 };
  var GOREV = [
    { ad: "Düz uçuş ve gaz", ne: "Hızlan, yavaşla, 20 saniye düz uç", bas: { poz: [-19000, 1500, 12500], hiz: 190, yon: 60, gaz: .62 }, adim: 3 },
    { ad: "Dönüş", ne: "Sağa, sola ve bir sert dönüş", bas: { poz: [-9000, 1500, 7000], hiz: 190, yon: 60, gaz: .65 }, adim: 3 },
    { ad: "Toparlanma", ne: "Uçak ters dönünce kurtar", bas: { poz: [-19000, 3600, 12500], hiz: 215, yon: 60, gaz: .75 }, adim: 4 }];
  /* egitmenin bozdugu durumlar: yatis (derece), tirmanma acisi (derece) */
  var BOZUK = [{ yat: 175, gama: 0, ad: "Ters döndün" }, { yat: -80, gama: -30, ad: "Burun aşağıda, sola yattın" }, { yat: 100, gama: -10, ad: "Sağa devrildin" }, { yat: -140, gama: -20, ad: "Yarı terssin, dalıyorsun" }];
  function yeni(no, adim) { return { no: no, i: adim || 0, t: 0, s: 0, yaz: "", alt: "", oran: 0, bitti: false, not: "", notT: 0, yuk0: null, yonOnce: null, donus: 0, evre: 0, tekrar: 0, usta: 0, oldu: 0 }; }
  var tekrarla = function (e, neden) { e.kmt = undefined; e.t = e.s = e.donus = 0; e.yuk0 = e.yonOnce = null; e.evre = 0; e.oran = 0; e.not = neden; e.notT = 3.5; e.tekrar++; };
  var gec = function (e, n) { e.i++; e.t = e.s = e.donus = 0; e.yuk0 = e.yonOnce = null; e.evre = 0; e.oran = 0; e.oldu++; e.not = "Oldu"; e.notT = 1.6; e.iyi = true; if (e.i >= n) e.bitti = true; };
  /* d: KUMANDA.durum(u) */
  function adim(e, u, d, dt, c) {
    if (e.bitti) return e; var TS = c.TS, n = GOREV[e.no - 1].adim, yat = d.yat / R, gama = d.gama / R, km = u.ias * 3.6, k5 = function (x) { return Math.round(x / 5) * 5; }; e.t += dt; if (e.notT > 0) { e.notT -= dt; if (e.notT <= 0) { e.not = ""; e.iyi = false; } } e.kol = null; e.dugme = false; e.yum = null; var boy = u.poz[1] - c.yer(u.poz[0], u.poz[2]);
    if (e.no === 1) {
      if (e.i === 0) { e.yaz = TS("Shift'e basılı tut: hızlan", "Sağdaki çubuğu yukarı it: hızlan"); e.alt = "Hız " + k5(km) + " · hedef 850 km/sa"; e.ilk = e.ilk || km; e.oran = kis((km - e.ilk) / Math.max(20, 850 - e.ilk), 0, 1); if (km >= 850) gec(e, n); }
      else if (e.i === 1) { if (e.s === 0) { e.s = 1; e.ilk = km; } e.yaz = TS("X'e basılı tut: yavaşla", "Çubuğu aşağı çek: yavaşla"); e.alt = "Hız " + k5(km) + " · hedef 600 km/sa"; e.oran = kis((e.ilk - km) / Math.max(20, e.ilk - 600), 0, 1); if (km <= 600) { gec(e, n); e.not = TS("Oldu · X'i bırakınca uçak bu hızda kalır", "Oldu · çubuğu biraz it: uçak bu hızda kalsın"); e.notT = 4; } }
      else {
        if (e.yuk0 === null) { e.yuk0 = u.poz[1]; e.s = 0; } var f = u.poz[1] - e.yuk0, by = Math.abs(yat) > A.duzYat, bh = Math.abs(f) > A.duzYuk;
        e.yaz = "20 saniye düz uç"; if (km < 480) e.yaz = TS("Çok yavaşladın: Shift ile biraz gaz ver", "Çok yavaşladın: çubuğu biraz it");
        if (by || bh) { if (bh) { e.not = f > 0 ? "Yükseldin: düz tut" : "Alçaldın: düz tut"; e.notT = 2.5; } if (by) e.alt = "Süre durdu · kanatları düzelt · yatış " + Math.abs(Math.round(yat)) + "°"; else { e.yuk0 = u.poz[1]; } }
        else { e.s += dt; e.alt = Math.ceil(A.duzSn - e.s) + " sn · yükseklik farkı " + Math.round(Math.abs(f) / 5) * 5 + " m"; }
        e.oran = kis(e.s / A.duzSn, 0, 1); if (e.s >= A.duzSn) gec(e, n);
      }
    } else if (e.no === 2 && (e.yuksel = e.evre === 0 && (boy < 700 || (e.yuksel && boy < 1300)))) { e.yaz = "Eğitmen uçağı yükseltiyor"; e.alt = "Elini çek, bekle"; e.kol = { yat: 0, gama: 22 * R, gaz: 1 };
    } else if (e.no === 2 && e.evre === 0 && Math.abs(gama) > 7) { e.yaz = "Önce burnu ufka getir"; e.alt = TS("T'ye basarsan uçak kendi düzelir", "Toparla'ya basarsan uçak kendi düzelir"); if (c.pars) e.alt = "Toparlanıyor"; e.dugme = !c.pars;
    } else if (e.no === 2) {
      var W = DON[e.i], sg = W.sg, yn = sg > 0 ? "sağa" : "sola", bnt = yat * sg; if (e.evre === 0) { e.yaz = (sg > 0 ? "Sağa" : "Sola") + " " + W.yat + "° yat ve dön: " + TS(sg > 0 ? "D ya da fare" : "A ya da fare", "solda parmağını " + yn + " çek"); e.alt = "Yatış " + Math.abs(Math.round(yat)) + "°" + (bnt < -8 ? (sg > 0 ? " sola: öbür yana yat" : " sağa: öbür yana yat") : " · hedef " + W.yat + "°"); if (bnt > W.yat - A.donPay) { e.evre = 1; e.yuk0 = u.poz[1]; e.yonOnce = yon(u); } }
      else {
        /* yatis bandi disinda donus sayilmaz ama silinmez: kaldigi yerden surer */
        var h = yon(u), kayip = e.yuk0 - u.poz[1]; if (Math.abs(bnt - W.yat) <= A.donPay) e.donus += Math.max(0, aci(h - e.yonOnce) * sg / R); e.yonOnce = h;
        e.yaz = bnt < W.yat - A.donPay ? "Biraz daha yat" : bnt > W.yat + A.donPay ? "Çok yattın: biraz düzelt" : kayip > 60 ? "Alçalıyorsun: burnu hafif kaldır" : "Güzel: böyle devam et"; e.alt = Math.round(Math.max(0, W.aci - e.donus)) + "° kaldı · yatış " + Math.abs(Math.round(yat)) + "°" + (bnt < -8 ? (sg > 0 ? " sola" : " sağa") : ""); e.oran = kis(e.donus / W.aci, 0, 1);
        if (kayip > A.donKayip) { e.evre = 0; e.not = "Çok alçaldın: önce düzelt, kaldığın yerden sürer"; e.notT = 3; } else if (e.donus >= W.aci) gec(e, n);
      }
      if (DON[e.i]) e.kolaySinir = (DON[e.i].yat + 10) * R;
    } else {
      var B = BOZUK[e.i];
      if (e.evre === 0) { /* egitmen: once kanatlari duz tutup yukselir, sonra ucagi bozar */
        if (!e.s && boy < 2900) { e.yaz = "Eğitmen uçağı yükseltiyor"; e.alt = "Bekle"; e.kol = { yat: 0, gama: 25 * R, gaz: 1 }; return e; } e.s = e.s || 1;
        if (e.s === 1) { e.yaz = "Eğitmen uçağı bozuyor"; e.alt = "Elini çek, bekle"; e.kol = { yat: Math.PI, n: Math.abs(yat) > 150 ? 3 : .3, gaz: .6 }; if (gama <= B.gama + 1 || !B.gama) e.s = 2; }   /* ters donup ceker: gercek pilotlar da burnu boyle indirir */
        else { e.yaz = "Eğitmen uçağı bozuyor"; e.alt = "Elini çek, bekle"; e.kol = { yat: B.yat * R, n: .3, gaz: .6 }; if (Math.abs(aci((yat - B.yat) * R)) < 12 * R) { e.evre = 1; e.t = 0; e.s = 0; } }
        return e;
      }
      /* TEK KOMUT + TUSU: once yatis, sonra burun, sonra birak. Komut titremesin diye her adim biraz gec birakilir */
      var dz = Math.abs(yat) < A.topYat && Math.abs(gama) < A.topGama; if (e.i < 2) { e.yaz = dz ? "Güzel: uçak düz gidiyor" : c.pars ? "Uçak toparlanıyor: bekle" : B.ad + ": " + TS("T'ye bas", "Toparla'ya bas"); e.alt = dz ? "Çok az kaldı" : "Uçak kanatlarını ve burnunu düzeltir"; }
      else {
        /* egitmen kolu yumusatir: tam kolda ucak saniyede 324 derece doner, tusa basan acemi obur yana devriliyordu. Duze yaklastikca yavaslar; 4. durumda daha serttir */
        var ay = Math.abs(yat), ys = e.i === 2 ? .3 : .42; e.yum = [ys * kis(ay / 70, .08, 1), .45]; if (e.kmt === undefined || e.t < .05) e.kmt = 0; if (e.kmt === 0 && ay < 8) e.kmt = 1; else if (e.kmt === 1 && ay > 25 || e.kmt === 2 && ay > A.topYat + 1) e.kmt = 0; if (e.kmt === 1 && gama > -3.5 && gama < 4) e.kmt = 2; else if (e.kmt === 2 && Math.abs(gama) > A.topGama + .5) e.kmt = 1;   /* "Birak" yalniz basari sinirinin icindeyken durur */
        if (e.kmt === 0) { if (e.t < .05 || !e.yn || ay < 165) e.yn = yat > 0 ? "sol" : "sag"; e.yaz = e.yn === "sol" ? TS("A'ya basılı tut: kanatları düzelt", "Parmağını sola çek: kanatları düzelt") : TS("D'ye basılı tut: kanatları düzelt", "Parmağını sağa çek: kanatları düzelt"); e.alt = "Yatış " + Math.round(ay) + "° · hedef 0°"; }
        else if (e.kmt === 1) { e.yaz = gama > 0 ? TS("W'ye bas: burnu indir", "Parmağını yukarı çek: burnu indir") : TS("S'ye basılı tut: burnu kaldır", "Parmağını aşağı çek: burnu kaldır"); e.alt = gama > 0 ? "Burun " + Math.round(gama) + "° yukarıda" : "Burun " + Math.round(-gama) + "° aşağıda · hedef 0°"; }
        else { e.yaz = "Bırak: uçak düz gidiyor"; e.alt = ay > A.topYat ? "Yatış " + Math.round(ay) + "°" : "Çok az kaldı"; }
      }
      e.dugme = !c.pars && e.i < 2 && !dz;
      var iyi = Math.abs(yat) < A.topYat && Math.abs(gama) < A.topGama; e.s = iyi ? e.s + dt : 0; e.oran = iyi ? kis(e.s / A.topSn, 0, 1) : 0;
      if (e.s >= A.topSn) { e.dugme = false; gec(e, n); } else if (boy < A.topYer || c.gcas) { e.dugme = false; tekrarla(e, "Yere çok yaklaştın: bu durum yeniden"); } else if (e.t > A.topEnUzun) { e.dugme = false; tekrarla(e, "Geç kaldın: bu durum yeniden"); }
    }
    return e;
  }
  kok.EGITIM = { A: A, DON: DON, GOREV: GOREV, BOZUK: BOZUK, yeni: yeni, adim: adim };
})(typeof window !== "undefined" ? window : this);
