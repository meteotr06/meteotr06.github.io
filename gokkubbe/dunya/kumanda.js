/* KUMANDA (DOM'suz, sinanabilir): oyuncunun kolu ile ucus modeli arasindaki katman. UCUS'a dayanir, ucus fizigini degistirmez.
   KOLAY: tus/imlec "nereye gideyim" der; ucak en cok 75 derece yatar (sert donus istenince 82: 75'te 380 m/sn'de saniyede 5,5 derece donuyor, dusmani yakalayamiyor; olcum pilot.js tohum 18), donuste yukseklik kendiliginden tutulur, birakinca kanat duzelir.
   GERCEK: kol dogrudan yatis hizi ve g ister, birakinca durus korunur.
   Iki kipte YERE CARPMA ONLEYICI (Auto-GCAS). GERCEK bilgi (ARASTIRMA-PILOT-EGITIMI-23ARA.md): 180 derece/sn kanat duzeltme, sonra 5 g cekis; inis takimi acikken kapali; pilot iptal edebilir; gazi yonetmez (KOLAY'da gazi da yonetir: oyun karari).
   TOPARLAMA (PARS): basinca kanat duzelir, burun ufka gelir (~5 g); kol oynayinca biter. */
(function (kok) {
  "use strict";
  var F = kok.UCUS, G = F.G, R = Math.PI / 180, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, aci = function (x) { return Math.atan2(Math.sin(x), Math.cos(x)); }, gec = function (x, a, b) { return kis((x - a) / (b - a), 0, 1); };
  var A = { kopNis: 0.4, kopQ: 12100, yatis: 75 * R, yatisSert: 82 * R, yatisAlt: 110 * R, duzelt: Math.PI, gEn: 8, gTus: 4.5, gUst: 55 * R, gAlt: -50 * R, kurtarG: 5, payKolay: 0.5, payGercek: 0.3, uyariSn: 3, inisK: 0.6, sikKolay: 40, sikGercek: 30 };
  function yeni(kip) { return { kip: kip || "kolay", gama: null, gcas: false, pars: false, iptal: false, iptalT: 0, uyari: 0, bekle: 0, say: 0, kolOnce: 0, kurtarT: 0 }; }
  /* durus: yatis (sag +), tirmanma acisi, hiz, tasima siniri (g) */
  function durum(u) {
    var V = Math.hypot(u.v[0], u.v[1], u.v[2]), va = F.havaV(u), q = 0.5 * F.hava(u.poz[1]).ro * (va[0] * va[0] + va[1] * va[1] + va[2] * va[2]), s = F.dondur(u.q, [1, 0, 0]), y = F.dondur(u.q, [0, 1, 0]);
    /* mu: kaldirmanin, GIDILEN YONE gore yatisi. Burun dimdik asagi bakarken govde yatisi (yat) anlamsizca doner; kurtarma buna gore yapilir */
    var h = V > 1 ? [u.v[0] / V, u.v[1] / V, u.v[2] / V] : [0, 0, -1], hn = Math.hypot(h[0], h[2]), mu = Math.atan2(-s[1], y[1]);
    if (hn > 0.03) { var g = [-h[2] / hn, 0, h[0] / hn], w = [g[1] * h[2] - g[2] * h[1], g[2] * h[0] - g[0] * h[2], g[0] * h[1] - g[1] * h[0]]; mu = Math.atan2(y[0] * g[0] + y[2] * g[2], y[0] * w[0] + y[1] * w[1] + y[2] * w[2]); }
    return { V: V, Q: q, mu: mu, yat: Math.atan2(-s[1], y[1]), gama: V > 1 ? Math.asin(kis(u.v[1] / V, -1, 1)) : 0, yuk: y[1], nEn: u.kopuk && u.kopO < 1 ? Math.min(F.nSinir(u) * 0.97, Math.max(1.05, q / A.kopQ)) : F.nSinir(u) * 0.97 };   /* yarim kanat: kanatcigin dengeleyebildigi yuk; kopQ kanat76.mjs hesabindan (kanatcik payinin %75'i) */
  }
  /* istenen yatis ve yuk -> kol */
  function kol(u, d, yatT, n) {
    var p = kis(aci(yatT - d.yat) * 2.8, -A.duzelt, A.duzelt), U = F.UCAK; n = kis(n, U.gAsgari, U.gAzami);
    return { roll: kis(p / F.pSinir(u), -1, 1), pitch: kis(n >= d.yuk ? (n - d.yuk) / (U.gAzami - d.yuk) : (n - d.yuk) / (d.yuk - U.gAsgari), -1, 1) };
  }
  /* yatik donuste yuksekligi tutan yuk: tirmanma hizi gd ile */
  function tut(d, yat, gd) { return kis((Math.cos(d.gama) + d.V * gd / G) / Math.max(0.135, Math.cos(yat)), -1.5, A.gEn); }
  /* kurtarma kolu: gidilen yone gore (mu) kanat duzeltir, 75 dereceden az yatikken 5 g ceker */
  function kurtar(u, d, g) { return kol(u, { yat: d.mu, yuk: d.yuk }, 0, Math.abs(d.mu) > 75 * R ? kis(Math.cos(d.mu) * Math.cos(d.gama), 0, 1) : Math.min(g || A.kurtarG, d.nEn)); }
  var HK = 1 / 20, bosluk = function () { return -1e6; };
  function kopya(u) { var v = {}, a; for (a in u) v[a] = u[a] && typeof u[a] === "object" ? (Array.isArray(u[a]) ? u[a].slice() : Object.assign({}, u[a])) : u[a]; return v; }
  /* KURTARMA TAHMINI: "pay" saniye daha simdiki kolu tutar, sonra kurtarirsam yere en az kac metre kalir? yer(x, z) -> arazi + bina.
     Ayri bir hesap degil: ucus modelinin kendisi 1/20 sn adimla ileri sarilir (olcum/gcas3.py: gercek kurtarmadan ortalama 7 m sapar; eski kestirim 60 m sapiyordu) */
  /* tahmin bolunebilir: isAc ucagin kopyasini alir, isSur en cok n fizik adimi ilerletir (s.bit: bitti). Dongu ve sayilar tek parcali hâliyle aynidir */
  function isAc(u, d, pay, yer, kl, gk) { return { u: u, v: kopya(u), V: d.V, pay: pay, yer: yer, kl: kl, gk: gk, en: u.poz[1] - yer(u.poz[0], u.poz[2]), son: -1, t: 0, n: 0, bit: false, g: { pitch: 0, roll: 0, yaw: 0, gaz: u.gaz } }; }
  function isSur(s, n) {
    var v = s.v, g = s.g, pay = s.pay, kl = s.kl;
    for (; !s.bit && n > 0; n--) {
      var t = s.t; if (!(t < 14)) { s.bit = true; break; }
      if (t < pay) { g.pitch = kl ? kl.pitch : 0; g.roll = kl && t < 0.7 ? kl.roll : 0; } else { var r = kurtar(v, durum(v), s.gk); g.pitch = r.pitch; g.roll = r.roll; }
      F.adim(v, g, HK, bosluk); s.en = Math.min(s.en, v.poz[1] - s.yer(v.poz[0], v.poz[2])); if (s.en < -50) s.bit = true;
      else if (t >= pay && v.v[1] > 0.05 * s.V) { if (s.son < 0) s.son = t; if (t - s.son > 2.5) s.bit = true; } else s.son = -1;
      s.t = t + HK; s.n++;
    }
    return s.en;
  }
  function tahmin(u, d, pay, yer, kl, gk) { return isSur(isAc(u, d, pay, yer, kl, gk), 1e9); }
  /* YAYMA: yalniz pay genisken (en az nokta - sinir >= 1,8 sn'lik yol: en seyrek bakma 0,3 sn) sonraki hesap vaktinden YAY sn once baslar, vaktinde biter; karar ani kaymaz. Sonuc artik genis degilse ayni anda bastan, tek parca hesaplanir */
  var YAY = 0.1;
  function yaymaAt(k) { k.is = k.uis = null; k.sayG = k.uyG = false; }
  /* hareket surerken hareketin KENDISI ileri sarilir. Genel kestirim "birak, kanatlari duzelt, 5 g cek" yolunu hesaplar; hareket daha sert cektigi icin bu yol cok daha alcaktan gecer ve
     500 m'de baslayan halkanin son ceyregini, izin verilen yukseklikteki ters dalisi bosuna keserdi (24 Ara, motor/har_koru.mjs) */
  function harTahmin(u, h, yer) {
    var v = kopya(u), b = {}, i, en = 1e9, o = { pitch: 0, roll: 0, yaw: 0, gaz: u.gaz };
    for (i in h) b[i] = Array.isArray(h[i]) ? h[i].slice() : h[i];
    for (var t = 0; t < 14; t += HK) { o.pitch = o.roll = o.yaw = 0; if (kok.HAREKET.adim(b, v, o, HK)) break; F.adim(v, o, HK, bosluk); en = Math.min(en, v.poz[1] - yer(v.poz[0], v.poz[2])); if (en < -50) break; }
    return en;
  }
  /* KURTARMA ve KOPRU: onumuzdeki 9 sn'de altindan gecilecek bir tabliye varsa en cok hangi aciyla (rad) yukselinebilir? yoksa null. Alt yuzden 12 m pay (ucak + sapma) */
  function kopruSinir(u, V, ust) { if (!ust) return null; var g = null; for (var t = 0; t <= 9; t += 0.08) { var y = ust(u.poz[0] + u.v[0] * t, u.poz[2] + u.v[2] * t); if (y < 1e5 && u.poz[1] < y - 4) { var a = Math.atan2(y - 12 - u.poz[1], Math.max(40, V * t)); if (g === null || a < g) g = a; } } return g; }
  /* o: ham girdi {pitch, roll, yaw, gaz, ...; nis: [saga, yukari] rad (KOLAY'da imlec/parmak), tusP, tusR: -1..1}; c: {yer(x,z), basT: toparlama, iptal} */
  function uygula(k, u, o, dt, c) {
    if (u.yerde || u.kirik || u.kaza || u.kontrolYok) { k.kalkT = k.yard = 0; k.kalkBit = false; k.gama = null; k.gcas = k.pars = false; k.har = null; c.har = null; k.uyari = 0; k.bekle = 0.6; yaymaAt(k); return o; }
    var d = durum(u), kolay = k.kip === "kolay", nx = o.nis ? o.nis[0] : 0, ny = o.nis ? o.nis[1] : 0, guc = Math.max(Math.abs(o.pitch), Math.abs(o.roll), kolay ? 2 * Math.hypot(nx, ny) : 0), r;
    /* egitmen kumandada (egitim gorevi 3) */
    if (c.kol) { k.har = null; c.har = null; var ek = c.kol; r = kol(u, d, ek.yat, ek.n !== undefined ? ek.n : kis(tut(d, d.yat, kis((ek.gama - d.gama) * 1.2, -0.3, 0.3)), -0.3, 5)); o.pitch = r.pitch; o.roll = r.roll; o.yaw = 0; o.gaz = ek.gaz; k.gcas = k.pars = false; k.uyari = 0; k.bekle = 1; k.gama = null; yaymaAt(k); return o; }
    k.iptalT = c.iptal ? 1.5 : Math.max(0, k.iptalT - dt);
    /* --- yere carpma onleyici --- */
    /* KALKIS YARDIMI yalniz tirmanan ucak icin: gaz kisilinca (geri inmek istiyor) o ucus icin biter. Yatis siniri 400 m'den yukarida, tekerlek toplandiysa 45 sn sonra da yoktur; tekerlegini hic toplamayanda yer korumasi acik kalir */
    if (!c.kalkis) { k.kalkT = 0; k.kalkBit = false; } else { k.kalkT = (k.kalkT || 0) + dt; if (o.gaz < 0.6 || c.iptal) k.kalkBit = true; }   /* V de o ucus icin kapatir: ekranda "V: kapat" yazar */ var kalkis = !!c.kalkis && !k.kalkBit;
    k.say -= dt; k.bekle -= dt; k.uySay = (k.uySay || 0) - dt; /* tekerlek acikken koruma susar (inis); kolay kipte pistin onunde, ustunde ve yakit bitince susar, pistin cevresinde donerken suya inmeyi yine onler */ /* GERCEK kipte kalkista (c.kalkis: teker kesilince baslar, tekerlek toplaninca biter) 25 m'den sonra koruma acik: gercek ucakta tekerlek acikken kapalidir, burada oyun karari; V kapatir */ var iz = (u.takim && !(kalkis && u.poz[1] - c.yer(u.poz[0], u.poz[2]) > (u.v[1] < -4 ? 10 : 25)) && !(kolay && (u.ias > 130 || (c.desen && c.pistYok && !(u.yakit <= 0))))) || k.iptalT > 0 || d.V < 40 || k.bekle > 0;
    k.harT = (k.harT || 0) - dt; var harEn = function () { if (!k.har) return -1e9; if (k.harT > 0 && k.harKim === k.har) return k.harEn; k.harT = 0.25; k.harKim = k.har; return (k.harEn = harTahmin(u, k.har, c.yer)); };
    /* bekleyen yarim isi ilerlet; eski sonuc (k.say, k.uy) is bitene kadar gecerli kalir */
    var pay = kolay ? A.payKolay : A.payGercek, uyPay = A.uyariSn * (((k.uyi || 0) + 1) % 3 + 1) / 3;
    if (iz || k.gcas || k.har) yaymaAt(k);
    else { var nAd = function (son) { return Math.ceil((son || 14 / HK) * dt / YAY); };   /* adim butcesi: bir onceki isin boyu YAY'a bolunur; uzun cikarsa kalani vaktinde biter */
      if (k.sayG && k.say < YAY) { if (!k.is || k.is.u !== u || k.is.pay !== pay) k.is = isAc(u, d, pay, c.yer, k.sonKol); isSur(k.is, nAd(k.isB)); }
      if (k.uyG && k.uySay < YAY) { if (!k.uis || k.uis.u !== u || k.uis.pay !== uyPay) k.uis = isAc(u, d, uyPay, c.yer, k.sonKol); isSur(k.uis, nAd(k.uyB && k.uyB[uyPay])); } }
    if (iz) { k.gcas = false; k.uyari = 0; k.uy = null; }
    else if (k.say <= 0 || (!k.gcas && k.uySay <= 0)) {
      /* ne siklikta bakilir: pay ne kadar genisse o kadar seyrek (ters donup cekince pay saniyede birkac yuz metre erir); en sik 1/10 sn, en seyrek 0,3 sn. Telefonda hesap yuku boyle dusuk kalir */
      var boy = u.poz[1] - c.yer(u.poz[0], u.poz[2]), sinir = kis(boy * 0.5, 8, kolay ? A.sikKolay : A.sikGercek), uzak = boy > 1700 + 5 * Math.max(0, -u.v[1]), ara = function (en) { return kis((en - sinir) / (6 * d.V), 0.1, 0.3); }, genis = function (en) { return en - sinir >= 1.8 * d.V; }, en;
      /* yayilmis isin sonucu yalniz hâlâ genisse kullanilir */
      var boyu = 0, sonuc = function (s, p) { if (s && s.u === u && s.pay === p) { var e = isSur(s, 1e9); if (genis(e)) { boyu = s.n; return e; } } s = isAc(u, d, p, c.yer, k.sonKol); isSur(s, 1e9); boyu = s.n; return s.en; };
      if (k.gcas) { k.say = 0.05; k.kurtarT += 0.05; var kS = kopruSinir(u, d.V, c.ust); if (d.gama > (kS === null ? 0.03 : Math.min(0.03, kS - 0.02)) && Math.abs(d.mu) < 0.35 && tahmin(u, d, kolay ? 1.6 : 1, c.yer) > sinir) { k.gcas = false; k.kurB = kolay; k.gama = kS === null ? (kolay ? 0.02 : Math.max(d.gama, 0.03)) : Math.min(Math.max(d.gama, 0), Math.max(0, kS));   /* KOLAY: kurtarmanin tirmanma acisi tutulmaz; alcak donuste ucak 400-500 m kendiliginden yukseliyordu */ } }
      else if (k.say <= 0) { en = uzak ? 1e4 : sonuc(k.is, pay); k.is = null; if (!uzak) k.isB = boyu; k.sayG = !uzak && genis(en); if (en < sinir && k.har) en = harEn(); k.say = ara(en); if (en < sinir) { k.gcas = true; k.kurG = tahmin(u, d, 0, c.yer, null) < 10 ? 8 : 0;   /* gec kalindiysa (hareket ortasinda kol birakildi) 5 g yetmez, sonuna kadar cekilir */ k.say = 0.05; k.pars = false; yaymaAt(k); k.kurtarT = 0; k.kez = (k.kez || 0) + 1; } }
      /* uyari: 1, 2 ve 3 sn sonraya sirayla bakar */
      if (k.gcas) { k.uyari = 1; k.uy = null; k.uySay = 0; }
      else if (k.uySay <= 0) { k.uy = k.uy || [1e4, 1e4, 1e4]; if (uzak) { k.uy = null; k.uySay = 0.5; k.uyari = 0; k.uis = null; k.uyG = false; } else { k.uyi = ((k.uyi || 0) + 1) % 3; var up = A.uyariSn * (k.uyi + 1) / 3; k.uy[k.uyi] = sonuc(k.uis, up); (k.uyB = k.uyB || {})[up] = boyu; k.uis = null; k.uyG = genis(Math.min(k.uy[0], k.uy[1], k.uy[2])); k.uySay = kis((Math.min(k.uy[0], k.uy[1], k.uy[2]) - sinir) / (6 * d.V), 0.1, 0.3); k.uyari = k.uy[0] < sinir ? 1 : k.uy[1] < sinir ? 2 / 3 : k.uy[2] < sinir ? 1 / 3 : 0; if (k.uyari && k.har && harEn() >= sinir) k.uyari = 0; } }
    }
    o.vek = undefined;   /* hucum siniri yalniz hareket surerken kalkar */
    if (k.gcas) { k.har = null; var pc = o.pitch; r = kurtar(u, d, k.kurG); o.pitch = !kolay && Math.abs(d.mu) < 60 * R ? Math.max(r.pitch, pc) : r.pitch;   /* pilot daha sert cekiyorsa onunki gecer */
      var kY = kopruSinir(u, d.V, c.ust); if (kY !== null && d.gama > kY - 0.06 && Math.abs(d.mu) < 75 * R && (u.poz[1] - c.yer(u.poz[0], u.poz[2]) > 14 || d.gama > 0)) o.pitch = Math.min(o.pitch, kol(u, { yat: d.mu, yuk: d.yuk }, 0, tut(d, d.mu, kis((kY - 0.01 - d.gama) * 1.5, -0.35, 0.35))).pitch);   /* ustte kopru: icine yukselme, altindan gec */
      o.roll = r.roll; o.yaw = 0; if (kolay) { o.gaz = d.V < 170 ? 1 : d.V > 290 ? 0.1 : o.gaz; } k.gama = d.gama; return o; }
    /* --- akrobasi: hareket.js kolu verir; kumandaya dokununca birakir --- */
    if (c.har) { var H = kok.HAREKET, ne = H.neden(c.har, u, u.poz[1] - c.yer(u.poz[0], u.poz[2])); k.harNeden = ne; if (!ne) { k.har = H.basla(c.har, u); k.har.zem = c.yer(u.poz[0], u.poz[2]); k.har.yer = c.yer; k.pars = false; } c.har = null; }
    if (k.har) { if (c.harBirak) k.har = null; else if (kok.HAREKET.adim(k.har, u, o, dt)) { k.harBitti = k.har.ad; k.harSay = (k.harSay || 0) + 1; k.har = null; k.gama = 0; } else { k.gama = d.gama; return o; } }
    /* --- toparlama --- */
    if (c.bas) { k.pars = true; k.kolOnce = guc; }
    if (k.pars) {
      k.kolOnce = Math.min(k.kolOnce, guc); if (guc > k.kolOnce + 0.25 || (Math.abs(d.yat) < 4 * R && Math.abs(d.gama) < 1.5 * R)) { k.pars = false; k.gama = Math.abs(d.gama) < 0.05 ? 0 : d.gama; }
      else { var gy = Math.abs(d.yat) > 60 * R; r = kol(u, d, 0, gy ? kis(d.yuk, 0, 1) : kis(Math.cos(d.gama) - d.V * d.gama * 1.1 / G, -0.8, Math.min(A.kurtarG, d.nEn))); o.pitch = r.pitch; o.roll = r.roll; o.yaw = 0; return o; }
    }
    if (!kolay && !o.nis3) {
      /* KALKIS YARDIMI (oyun karari): yere 300 m'den yakinken yatis 55 dereceye (teker yere degecek kadar alcakta 10, 25 m'de 50) yumusakca yaslanir: sinira yaklastikca donme hizi azalir, gecildiyse yavasca geri gelir. Yalniz kola dokunur, ucagin fizigine degil */
      k.yard = Math.max(0, (k.yard || 0) - dt); if (kalkis && !(k.iptalT > 0)) { var hb0 = u.poz[1] - c.yer(u.poz[0], u.poz[2]) - 2.4, hk = kis((400 - hb0) / 100, 0, 1) * (u.takim ? 1 : kis((45 - k.kalkT) / 5, 0, 1)), yn = d.yat < 0 ? -1 : 1, tv = kis((kis(10 + 1.8 * hb0, 10, 55) * R - Math.abs(d.yat)) * 0.9, -0.35, 1); if (hk > 0 && o.roll * yn > tv) { if (o.roll * yn > 0.2) k.yard = 0.7; o.roll += (yn * tv - o.roll) * hk; } if (hb0 < 25 && u.ias > 75 && u.v[1] < 0.5) o.pitch = Math.max(o.pitch, kis(0.1 - 0.15 * u.v[1], 0, 0.6)); }   /* teker kesildikten hemen sonra burun yere itilmez */
      return o; }
    /* --- TAKIP YARDIMI (yalniz KOLAY, yakin dovus): isaretin ustundeyken ucak nisan noktasini kendisi izler. c.takip: {yon: nisan noktasinin yonu, om: o yonun donus hizi, vh: dusman hizi, m: uzaklik} */
    if (c.takip && !o.tusR && !o.tusP) {
      var Tk = c.takip, car = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, noktaC = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, iu = F.dondur(u.q, [0, 0, -1]), e1 = car(iu, Tk.yon), Om = [Tk.om[0] + 2.6 * e1[0], Tk.om[1] + 2.6 * e1[1], Tk.om[2] + 2.6 * e1[2]], Lk = car(Om, u.v), vb = [u.v[0] / d.V, u.v[1] / d.V, u.v[2] / d.V]; Lk[1] += G;
      var sg = [-vb[2], 0, vb[0]], sn = Math.hypot(sg[0], sg[2]) || 1; sg[0] /= sn; sg[2] /= sn; var yu = car(sg, vb), Ls = noktaC(Lk, sg), Ly = noktaC(Lk, yu), yk = Math.atan2(Ls, Ly), al = u.poz[1] - c.yer(u.poz[0], u.poz[2]); if (al < 400) yk = kis(yk, -80 * R, 80 * R);
      r = kol(u, d, yk, Math.min(Math.hypot(Ls, Ly) / G, d.nEn, A.gEn)); o.pitch = r.pitch; o.roll = r.roll; o.yaw = 0; k.gama = d.gama; k.takipte = true; if (!c.gazBas) o.gaz = d.V < Tk.vh + kis((Tk.m - 380) * 0.09, -25, 60) ? 1 : 0.1; return o;   /* hizi dusmana uydurur: yanindan gecip one dusmez */
    } k.takipte = false;
    /* --- NISAN UCUSU: o.nis3 dunyada istenen yon --- */
    if (o.nis3 && o.nisYat && !o.sabit) { o.pitch = 0; o.roll = o.nisYat; o.yaw = 0; k.nI = null; k.gama = d.gama; k.sonNis = true; return o; }   /* A/D: yatisi tus verir, birakinca nisan surer */
    if (o.dgr && kok.NISAN) {   /* 93: parmak ve oyun kolu dogrudan aci ister (nisan.js: dogru). Yere dalarken ayni yumusak taban */
      var cd = { hed: c.hed, boy: u.poz[1] - c.yer(u.poz[0], u.poz[2]) }; if (kolay && !u.takim) { var bD = u.poz[1] - Math.max(c.yer(u.poz[0], u.poz[2]), c.yer(u.poz[0] + u.v[0] * 1.5, u.poz[2] + u.v[2] * 1.5)), dD = bD - 33, qD = d.V * d.V / 68, pD = d.V * 2.1; if (bD < 600) cd.enAz = dD > 0 ? -(Math.sqrt(pD * pD + 4 * qD * dD) - pD) / (2 * qD) : kis(-dD / (1.5 * d.V), 0, 0.1); }
      if (c.taban) cd.enAz = Math.max(cd.enAz === undefined ? -9 : cd.enAz, kis((c.taban - (u.poz[1] - c.yer(u.poz[0], u.poz[2]))) / (1.2 * d.V), -0.5, 0.12));
      r = kok.NISAN.dogru(k, u, d, o.dgr[0], o.dgr[1], dt, cd); k.dgS = true; o.pitch = r.pitch; o.roll = r.roll; o.yaw = 0; k.gama = d.gama; k.sonNis = true; k.hizAz = false; return o; }
    if (o.nis3 && kok.NISAN) { o.dt = dt; var n3 = o.nis3;
      /* YUMUSAK TABAN (Kolay, fare nisani): nisan suya ya da yere bakarken ucak dalabilecegi kadar dalar, 33 m'yi hedefler (yavasken 10 m kadar altina sarkar); nisan yerinde kalir. 2.1: koruma payindan biraz genis tepki suresi, 34: 3,5 g ile duzelme (oyun karari) */
      if (o.sabit && kolay && !u.takim) { var bA = u.poz[1] - Math.max(c.yer(u.poz[0], u.poz[2]), c.yer(u.poz[0] + u.v[0] * 1.5, u.poz[2] + u.v[2] * 1.5)), dA = bA - 33, qA = d.V * d.V / 68, pA = d.V * 2.1, aA = dA > 0 ? -(Math.sqrt(pA * pA + 4 * qA * dA) - pA) / (2 * qA) : kis(-dA / (1.5 * d.V), 0, 0.1), eA = Math.asin(kis(n3[1], -1, 1)), hA = Math.hypot(n3[0], n3[2]);
        if (bA < 600 && eA < aA) { var iA = hA > 0.05 ? n3 : F.dondur(u.q, [0, 0, -1]), lA = Math.hypot(iA[0], iA[2]) || 1; n3 = [iA[0] / lA * Math.cos(aA), Math.sin(aA), iA[2] / lA * Math.cos(aA)]; } }
      /* alcak gorev: nisan tabanin altini ya da kopru altinda tavanin ustunu gosterse de ucak oraya gitmez; yon aynen izlenir */
      if (c.taban) { var b3 = u.poz[1] - c.yer(u.poz[0], u.poz[2]), a3 = kis((c.taban - b3) / (1.2 * d.V), -0.5, 0.12), u3 = c.tavan ? kis((c.tavan - b3) / (1.5 * d.V), -0.12, 0.5) : 1.5, e3 = Math.asin(kis(n3[1], -1, 1)), h3 = Math.hypot(n3[0], n3[2]); if (e3 < a3 || e3 > u3) { var y3 = kis(e3, a3, Math.max(a3, u3)), i3 = h3 > 0.05 ? n3 : F.dondur(u.q, [0, 0, -1]), l3 = Math.hypot(i3[0], i3[2]) || 1; n3 = [i3[0] / l3 * Math.cos(y3), Math.sin(y3), i3[2] / l3 * Math.cos(y3)]; } }
      k.hizAz = false; var cs = { boy: u.poz[1] - c.yer(u.poz[0], u.poz[2]) }; r = o.sabit ? kok.NISAN.sur(k, u, d, n3, o, cs, o.sert) : kok.NISAN.uc(k, u, d, n3, o, cs, kol); o.pitch = r.pitch; o.roll = r.roll; o.yaw = 0; k.gama = d.gama; k.sonNis = true; return o; } k.nI = null;
    /* --- KOLAY ucus --- */
    var tr = o.tusR || 0, tp = o.tusP || 0, w = kis(1.7 * nx, -0.6, 0.6), sert = Math.max(gec(Math.abs(nx), 0.3, 0.5), Math.abs(tr) * Math.max(c.sertDon || 0, gec(tp, 0.3, 1))), ys = Math.min(k.enYat || 9, A.yatis + (A.yatisSert - A.yatis) * sert, ny < -0.002 ? 9 : Math.acos(1 / Math.max(1.1, 0.88 * Math.min(A.gEn, d.nEn)))),   /* yatis, irtifayi tutabilecegi kadar: g siniri yetmiyorsa daha az yatar */
       yatT = kis(tr * ys + Math.atan(d.V * w / G), -ys, ys), gd, tk = u.takimOran > 0.5;
    var ust = tk ? R * (-3.5 + 18.5 * gec(u.ias, 66, 76)) : R * (-6 + 61 * gec(u.ias, 82, 150)), alt = A.gAlt; if (tk && u.ias < 66 && u.poz[1] - c.yer(u.poz[0], u.poz[2]) < 15) ust = Math.max(ust, -0.6 * R);
    /* KOLAY INIS YARDIMI (oyun karari; gercek ucakta yok): tekerler acikken yere yaklastikca inis hizi ve yatis sinirlanir. 22 m'de saniyede 4,3 m (3 derece), degerken 0,8 m; yatis 30 m'de 32, degerken 5 derece. Pistten uzakta (c.pistYok) 18 m'nin altina inmez */
    if (tk) { var hb = Math.max(0, u.poz[1] - c.yer(u.poz[0], u.poz[2]) - 2.4); alt = Math.max(alt, c.pistYok ? kis((18 - hb) / (2.5 * d.V), -(0.8 + 0.16 * hb) / d.V, 0.08) : -(0.8 + 0.16 * hb) / d.V); ust = Math.max(ust, alt); ys = Math.min(ys, (5 + 0.9 * hb) * R); yatT = kis(yatT, -ys, ys); }
    if (Math.abs(ny) > 0.002) { gd = 1.5 * ny; k.gama = d.gama; } else {
      /* birakinca burun oldugu yerde durur, yarim saniye sonra saniyede 6 derece ufka doner (yaklasmada donmez) */
      if (Math.abs(tp) > 0.02) k.gama = null; else if (k.gama === null) { k.gama = d.gama; k.bos = 0; } else if (!tk && (k.bos = (k.bos || 0) + dt) > 0.5) k.gama -= kis(k.gama, -6 * R * dt, 6 * R * dt);
      if (Math.abs(tr) < 0.3 || tp <= 0) k.kurB = false;   /* sert donus tuslari hic birakilmadiysa kurtarmadan sonra yeniden duz ucus acisina doner */
      gd = k.gama === null ? k.kurB ? kis((0.02 - d.gama) * 1.4, -0.12, 0.12) : 0 : kis((k.gama - d.gama) * 1.4, -0.12, 0.12);
    }
    /* INISTE YUMUSAK KOL: imlec kamerayla birlikte kaydigi icin sert kazanc ucagi iner cikar sallar. Olculdu (sonolc.py, 12 yaklasma): dikey hiz oynamasi 2,43 -> 1,14, en hizli alcalma 16 -> 7 m/sn (inis.js sapSn 6 ile birlikte) */
    if (tk) gd *= A.inisK;
    gd = kis(gd, (alt - d.gama) * 1.5, (ust - d.gama) * 1.5); var n = tut(d, d.yat, gd), av = Math.cos(d.gama) + d.V * gd / G;
    /* ASAGI bakarken burun itilmez (ters donus ve eksi g olurdu): tasima kuvveti imlece cevrilir. Tam asagi: 0,15 g ile suzulerek iner; yan asagi: 110 dereceye kadar yatip ceker. Yere yakinken fazla yatmaz. */
    if (gd < 0 && ny < -0.002 && av < Math.cos(d.gama)) {
      var ah = kis(d.V * w / G, -Math.tan(Math.min(ys, A.yatisSert)), Math.tan(Math.min(ys, A.yatisSert))) + Math.tan(tr * Math.min(ys, A.yatis)), cok = tk || k.enYat ? ys : ys + (A.yatisAlt - ys) * gec(u.poz[1] - c.yer(u.poz[0], u.poz[2]), 300, 800);
      av = Math.max(av, 0.15 - 0.5 * Math.max(0, Math.abs(ah) - 0.5)); yatT = kis(Math.atan2(ah, av), -cok, cok); n = kis(ah * Math.sin(d.yat) + av * Math.cos(d.yat), 0.15, A.gEn);
    }
    if (yatT * d.yat < 0 && Math.abs(yatT - d.yat) > 170 * R) yatT = 0;   /* bir yandan obur yana ters donerek degil, duzden gecer */
    if (Math.abs(d.yat) > Math.max(85 * R, Math.abs(yatT) + 8 * R)) n = kis(d.yuk, 0, 1);   /* ters kalmissa once kanat duzelir */
    else if (tp && !(k.kurB && tp > 0 && d.gama > 0.03)) { var en = tp > 0 ? A.gTus : 2.2; n = kis(n + tp * en * (tp > 0 ? gec(ust - d.gama, -0.02, 0.2) : gec(d.gama - alt, 0, 0.25)), -1.2, A.gEn); }
    /* alcak gorevde (c.taban) suya inmesin: tabana yaklastikca inis acisi kapanir */
    if (c.taban) { var bt = u.poz[1] - c.yer(u.poz[0], u.poz[2]), gT = kis((c.taban - bt) / (1.2 * d.V), -0.5, 0.12); if (d.gama < gT) n = Math.max(n, tut(d, d.yat, (gT - d.gama) * 1.6));
      /* koprunun altinda: tabliyeye tirmanmasin (c.tavan) */ if (c.tavan) { var gU = kis((c.tavan - bt) / (1.5 * d.V), -0.12, 0.5); if (d.gama > gU) { var yS = Math.min(ys, A.yatisSert), aT = kis(kis(d.V * w / G, -Math.tan(yS), Math.tan(yS)) + Math.tan(tr * Math.min(ys, A.yatis)), -5, 5), vT = Math.max(-1.8, Math.cos(d.gama) + d.V * (gU - d.gama) * 1.6 / G); yatT = kis(Math.atan2(aT, Math.max(0.15, vT)), -ys, ys); n = Math.min(n, kis(aT * Math.sin(d.yat) + vT * Math.cos(d.yat), -1.5, A.gEn)); } } }   /* eski hali yatikken -1,5 g itiyordu: ucak 80 derece yatik durup donmuyor, kopru kulesine kayiyordu */
    if (d.gama > ust + 0.02) n = Math.min(n, tut(d, d.yat, (ust - d.gama) * 1.2)); r = kol(u, d, yatT, Math.min(n, d.nEn)); o.pitch = r.pitch; o.roll = r.roll; o.yaw = (o.yaw || 0) * 0.5; if (d.V > 280 && Math.abs(d.yat) > 55 * R) o.gaz = Math.min(o.gaz, 0.72);   /* sert donuste cok hizliysa gaz kendiliginden kisilir: dar doner */
    return o;
  }
  kok.KUMANDA = { A: A, yeni: yeni, uygula: function (k, u, o, dt, c) { if (u.kopuk && u.kopO < 1 && k.kip === "kolay" && o.nis) o = Object.assign(o, { nis: [o.nis[0] * A.kopNis, o.nis[1]] }); k.dgS = false; k.takS = !!k.takipte; o = uygula(k, u, o, dt, c); if (!k.dgS) k.dg = null;
    /* KOLAY kipte yarim kanat: kanatcik sinira dayaninca cekme payi kisilir ki ucak savrulmasin (F-16 g sinirlayicisi gibi). GERCEK kipte bunu pilot yapar. */
    if (u.kopuk && u.kopO < 1 && k.kip === "kolay" && !u.yerde && !u.kirik) { var az = Math.abs(u.ail) / F.UCAK.ailEn; k.kopG = kis((k.kopG === undefined ? 0.25 : k.kopG) + (az > 0.7 ? -(az - 0.7) * 6 : 0.12) * dt, 0, 1); o.pitch = kis(o.pitch, -0.15, k.kopG); o.roll = kis(o.roll, -0.45, 0.45); } else k.kopG = undefined;
    k.sonKol = { pitch: o.pitch, roll: o.roll }; return o; }, durum: durum, tahmin: tahmin };
})(typeof window !== "undefined" ? window : this);
