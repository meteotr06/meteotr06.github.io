/* RUZGAR (DOM'suz, sinanabilir): her ucaga oldugu yerdeki hava akimini verir (u.ruz). Ucak havayla birlikte suruklenir; yan ruzgarda piste burnu ruzgara donuk yaklasir, yerde kolla duzeltilir.
   GERCEK: Istanbul'un hakim ruzgari poyraz, kuzeydogudan eser; ruzgar yukseldikce artar (1/7 ustel yasa, 300 m'ye kadar). Dalgalanmanin bicimi Dryden modelinin alcak irtifa bagintisi: olcek yukseklikle buyur, siddeti ruzgarla orantili.
   OYUN AYARI: ruzgarin hizi ve yonu, 300 m'den yukarida dalgalanmanin azalmasi, kolay kipte ruzgarin cok az olmasi. Baginti ezberden yazildi, kaynak sayfasi acilmadi.
   Kullanim: R = RUZGAR.yeni({ kolay, tohum }); her adimda RUZGAR.adim(R, u, yerden, dt). Es zamanli birkac ucak: her birine ayri R */
(function (kok) {
  "use strict";
  var kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, FT = 3.28084;
  var A = { yon: 30, gercek: 5.5, kolay: 2, payKolay: 0.4 };   /* yon: ruzgarin estigi yer (pusula); hiz: 10 m yukseklikte m/sn (5,5 = 11 knot) */
  function rast(z) { z.t = (z.t + 0x6D2B79F5) | 0; var x = Math.imul(z.t ^ (z.t >>> 15), 1 | z.t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }
  function normal(z) { return Math.sqrt(-2 * Math.log(1 - rast(z))) * Math.cos(6.283185 * rast(z)); }
  function yeni(o) { o = o || {}; var y = (o.yon === undefined ? A.yon : o.yon) * Math.PI / 180, h = o.hiz === undefined ? (o.kolay ? A.kolay : A.gercek) : o.hiz; return { d: [-Math.sin(y), 0, Math.cos(y)], hiz: h, pay: o.pay === undefined ? (o.kolay ? A.payKolay : 1) : o.pay, g: [0, 0, 0], z: { t: o.tohum || 11 } }; }
  /* duz esinti: yerden h metrede (m/sn) */
  function duz(R, h) { return R.hiz * Math.pow(kis(h, 2, 300) / 10, 1 / 7); }
  /* dalgalanma: [boyuna/yana sapma, dikey sapma, boyuna olcek, dikey olcek] */
  function dalga(R, h) {
    var f = kis(h, 3, 300) * FT, k = 0.177 + 0.000823 * f, sw = 0.1 * R.hiz * Math.pow(0.6, 1 / 7) * R.pay, az = h <= 300 ? 1 : kis(1 - 0.7 * (h - 300) / 1200, 0.3, 1) * kis(1 - (h - 1500) / 2500, 0.15, 1);
    return [sw / Math.pow(k, 0.4) * az, sw * az, Math.max(30, f / Math.pow(k, 1.2) / FT), Math.max(15, f / FT)];
  }
  /* ucarken kolay/gercek degisirse ruzgar bir anda sicramaz: saniyede 0,4 m/sn */
  function kip(R, kolay, o) { R.hizH = o ? o.hiz : kolay ? A.kolay : A.gercek; R.payH = o ? o.pay : kolay ? A.payKolay : 1; }   /* o: havanin kendi ruzgari (havadurum.js) */
  /* havada baslayan ucak zaten hava akiminin icindedir */
  function kat(R, u, yerden) { var w = duz(R, yerden); u.v[0] += R.d[0] * w; u.v[2] += R.d[2] * w; u.ruz = [R.d[0] * w, 0, R.d[2] * w]; }
  function adim(R, u, yerden, dt) {
    if (R.hizH !== undefined) { R.hiz += kis(R.hizH - R.hiz, -0.4 * dt, 0.4 * dt); R.pay += kis(R.payH - R.pay, -0.1 * dt, 0.1 * dt); }
    var w = duz(R, yerden), s = dalga(R, yerden), v = u.v, r = u.ruz || (u.ruz = [0, 0, 0]), V = Math.max(15, Math.hypot(v[0] - r[0], v[1] - r[1], v[2] - r[2])), i;
    for (i = 0; i < 3; i++) { var L = i === 1 ? s[3] : s[2], S = i === 1 ? s[1] : s[0], a = Math.exp(-V * dt / L); R.g[i] = R.g[i] * a + S * Math.sqrt(1 - a * a) * normal(R.z); }
    /* yerde duran ucak dalgalanmayi yalniz hafif duyar; dikey esinti yere degerken sifira iner */
    r[0] = R.d[0] * w + R.g[0]; r[1] = R.g[1] * kis(yerden / 4 - 0.4, 0, 1); r[2] = R.d[2] * w + R.g[2]; return r;
  }
  kok.RUZGAR = { A: A, yeni: yeni, duz: duz, dalga: dalga, adim: adim, kip: kip, kat: kat };
})(typeof window !== "undefined" ? window : this);
