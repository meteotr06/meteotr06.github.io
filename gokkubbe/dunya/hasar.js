/* PARCA PARCA HASAR (DOM'suz, sinanabilir). Her parca 0 saglam .. 1 bitik. Etkileri ucus.js okur: motor iter, kanat tasir, kuyruk cevirir, depo sizar, govde yipranir.
   Butun oranlar OYUN KARARI. Iki tarafin ucagi ayni kurala tabidir. */
(function (kok) {
  "use strict";
  var F = kok.UCUS, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, AD = { motor: "Motor", sol: "Sol kanat", sag: "Sağ kanat", kuyruk: "Kuyruk", depo: "Yakıt deposu", govde: "Gövde", cam: "Kanopi" };
  /* ESIKLER (hepsi OYUN KARARI; kaynakli sayi gelince yalniz burasi degisir) */
  var T = { yipG: 7.5, yipHiz: 0.004, kanatG: 8.6, kanatDus: 4.2, yipDus: 1.2, kanatHiz: 0.12, sizEsik: 0.25, siz: 3.5, yanSon: 0.16, yanBuyu: 0.022, yanMotor: 0.025, motorYan: 0.6, savur: 2.6, sok: 1.1 };
  /* dusuren isabetin turu: yakit topu, motor alevi ya da havada dagilma */
  /* GOR: her bicimin kac dususten beri gorulmedigi (en cok 5). Hasar birbirine yakinsa uzun suredir gorulmeyen bicim one gecer; oyun karari */
  var KK = [0.7, 0.5], GOR = { yakit: 0, motor: 0, parca: 0 };
  function dusme(u, fuze) {
    if (u.dusme) return u.dusme; var h = kur(u), kn = Math.max(h.sol, h.sag), y = h.depo * 1.25, m = Math.max(h.motor * 1.15, h.kuyruk * (fuze ? KK[0] : 0.8)), p = Math.max(kn * (fuze ? (h.depo >= 0.6 ? 0.7 : 1.2) : 0.62), fuze ? h.kuyruk * 1.1 : 0); y *= 1 + KK[1] * GOR.yakit; m *= 1 + KK[1] * GOR.motor; p *= 1 + KK[1] * GOR.parca; var en = "", g; for (g in GOR) if (GOR[g] >= 4 && (!en || GOR[g] > GOR[en])) en = g; /* dort dususte hic gorulmeyen bicim siradaki dususte kesin gelir: art arda 30 dususte her biri en az 5 kez */ if (en) return en; return y >= m && y >= p ? "yakit" : p >= m ? "parca" : "motor"; }
  /* UC DUSUS (oyun karari): sac = dususun saldigi kucuk sac sayisi (ekranda ucanin tamami: patlama ayrica sac sacmaz), kuyruk/kanat = buyuk parca. yakit: alev topu, burnu asagi dik dalis · motor: uzun duman iziyle genis sarmal · parca: havada dagilir, takla atarak iner */
  var DUSUS = { yakit: { sac: 7, kuyruk: false }, motor: { sac: 2, kuyruk: false }, parca: { sac: 12, kuyruk: true } };
  /* bicim bir kez secilir; kanat tam kopuk yalniz dagilan ucakta kalir */
  function dususBasla(u, fuze) { var h = kur(u); if (h.dT !== undefined) return u.dusme; var d = u.dusme = dusme(u, fuze), gk; for (gk in GOR) GOR[gk] = gk === d ? 0 : Math.min(5, GOR[gk] + 1); h.dT = 0; h.dY = u.kopuk || ((h.sag - h.sol || u.p) >= 0 ? 1 : -1); if (d === "motor" && u.kopuk && !u.kopC) u.kopuk = 0; else if (d === "yakit" && u.kopuk) u.kopO = 0.5; else if (d === "parca" && !u.kopuk) { u.kopuk = h.dY; u.kopO = 1; } return d; }
  function dususYolu(u, dt) {
    var d = dususBasla(u, !!u.kopuk && !(u.kopO < 1)), h = kur(u), t = h.dT += dt, V = Math.hypot(u.v[0], u.v[1], u.v[2]) || 1, yn = h.dY, g = kis(t / 1.2, 0, 1), c = function (x, y, k) { return x + (y - x) * (1 - Math.exp(-k * g * dt)); }, on = F.dondur(u.q, [0, 0, -1]), yk = F.dondur(u.q, [0, 1, 0]), bur = Math.asin(kis(on[1], -1, 1)), i, s; u.kT = 0;
    if (d === "motor") {   /* genis sarmal, arada agir bir takla; kanat hala tasir */
      var sg = F.dondur(u.q, [1, 0, 0]), yat = Math.atan2(-sg[1], yk[1]), hed = yn * (0.95 + 0.14 * Math.sin(t * 0.7)), tk = t % 11 > 7.2 && t > 7, dr = -0.36 - 0.07 * Math.sin(t * 0.33) - kis((120 - V) / 60, 0, 1) * 0.30;
      u.p = c(u.p, tk ? yn * 1.65 : kis((hed - yat) * 1.7, -1.2, 1.2) + 0.09 * Math.sin(t * 2.3), tk ? 4 : 9); u.qq = c(u.qq, tk ? 0.04 : kis((dr - bur) * 1.3 + 0.16, -0.35, 0.6), 14); u.rr = c(u.rr, yn * 0.05 + 0.03 * Math.sin(t * 2.9), 10);
      s = kis((V - 175) / 60, 0, 1) * 9 - kis((118 - V) / 30, 0, 1) * 1.6; for (i = 0; i < 3; i++) u.v[i] -= u.v[i] / V * s * g * dt; u.v[1] += kis((-u.v[1] - 74) / 20, 0, 1) * 4.5 * g * dt - kis((62 + u.v[1]) / 30, 0, 1) * 3.2 * g * dt;
    } else if (d === "yakit") {   /* yanan ucak burnunu dusurur, agir agir donerek dik iner */
      s = (-1.25 - bur) * (yk[1] >= 0 ? 1 : -1); u.p = c(u.p, yn * (0.5 + 0.8 * kis(t / 6, 0, 1)), 14); u.qq = c(u.qq, kis(s * 1.2, -0.75, 0.75) * Math.min(1, Math.abs(yk[1]) * 2 + 0.15), 14); u.rr = c(u.rr, yn * 0.05 * Math.sin(t * 1.7), 10); u.v[1] -= 4.5 * g * kis(t / 3, 0, 1) * dt;
      s = Math.exp(-dt * 0.16 * g); u.v[0] *= s; u.v[2] *= s;
    } else {   /* dagilma: govde uc eksende takla atar, one gidisini cabuk yitirir */
      u.p = c(u.p, yn * (2.6 + 1.3 * Math.sin(t * 1.3)), 6); u.qq = c(u.qq, 1.5 * Math.sin(t * 1.9 + 0.4) + 0.8, 6); u.rr = c(u.rr, yn * 0.9 * Math.sin(t * 1.1), 6); s = Math.exp(-dt * 0.22 * g); u.v[0] *= s; u.v[2] *= s; u.v[1] += (-108 - u.v[1]) * kis(dt * 0.35 * g, 0, 1);
    }
  }
  function kur(u) { return u.hp || (u.hp = { motor: 0, sol: 0, sag: 0, kuyruk: 0, depo: 0, govde: 0, cam: 0, camY: [], yip: 0, yangin: 0, son: 0, haber: [], n: 0 }); }
  function boz(u, p, m) { var h = kur(u), a = h[p], b = kis(a + m, 0, 1); h[p] = b; [0.25, 0.6, 1].forEach(function (e, i) { if (a < e && b >= e) h.haber.push({ p: p, kat: i + 1 }); }); if (p === "motor" && b >= T.motorYan && !h.yangin) { h.yangin = 0.05; h.haber.push({ p: "yangin", kat: 1 }); } }
  /* isabet: nereye geldigi ucagin kendi eksenlerinde bulunur; m 0..1 */
  function vur(u, m, poz) {
    var h = kur(u), d = [poz[0] - u.poz[0], poz[1] - u.poz[1], poz[2] - u.poz[2]], e = function (x) { var k = F.dondur(u.q, x); return k[0] * d[0] + k[1] * d[1] + k[2] * d[2]; }, x = e([1, 0, 0]), z = e([0, 0, 1]), l = Math.hypot(x, z), r; h.n++; r = Math.abs(Math.sin(h.n * 12.9898 + u.poz[0] * 0.013 + u.poz[2] * 0.017) * 43758.5453) % 1;
    boz(u, "govde", m * 0.35);
    /* KANOPI: onden ya da ustten gelen isabet, yakinda patlayan fuze parcasi cama da degebilir (oran oyun karari). Catlak gozun gordugu yone gore saklanir: yan, yukari, boy (radyan) */
    var kc = Math.abs(Math.sin(h.n * 78.233 + r * 37.7) * 24634.6345) % 1, kd = Math.abs(Math.sin(h.n * 39.425 + kc * 51.1) * 12543.123) % 1; if (kc < (m > 0.3 ? 0.45 : l > 0.3 && z < 0 && Math.abs(x) < Math.abs(z) ? 0.5 : 0.16)) { h.camY.push([(x > 0 ? 1 : -1) * (0.24 + 0.58 * kd), 0.10 + 0.42 * (Math.abs(Math.sin(kd * 91.7)) % 1), 0.22 + 0.16 * kd + (m > 0.3 ? 0.14 : 0)]); if (h.camY.length > 4) h.camY.shift(); boz(u, "cam", m > 0.3 ? 0.62 : 0.31); }
    /* YARA: isabetin govdedeki yeri (ucagin kendi eksenleri, metre): is ve delik olarak cizilir. ITME: vurus ucagi o yana savurur, kumanda kisa sure tutuk kalir */
    var px = l > 0.3 && Math.abs(x) > Math.abs(z) * 0.8 ? kis(x, -1, 1) * (1.6 + 2.2 * r) : (r - 0.5) * 1.1, pz = l > 0.3 && Math.abs(x) <= Math.abs(z) * 0.8 ? (z > 0 ? 1.5 + 3.8 * r : -3.2 + 3 * r) : 0.2 + r * 1.6, ya = h.yara || (h.yara = []); ya.push([px, 0.1, pz, 0.28 + m * 0.9]); if (ya.length > 6) ya.shift();
    var sg = px >= 0 ? 1 : -1; u.p += sg * m * T.savur; u.rr += -sg * m * 0.7; u.qq += (pz > 0 ? -1 : 1) * m * 0.5; u.sok = Math.min(0.9, (u.sok || 0) + m * T.sok);
    if (l > 0.3 && Math.abs(x) > Math.abs(z) * 0.8 || l <= 0.3 && r < 0.4) { boz(u, (l > 0.3 ? x : r - 0.2) > 0 ? "sag" : "sol", m); if (r > 0.6) boz(u, "depo", m * 0.6); }
    else if (l > 0.3 ? z > 0 : r < 0.75) { boz(u, r < 0.55 ? "motor" : "kuyruk", m); if (r < 0.2) boz(u, "kuyruk", m * 0.5); }
    else { boz(u, r < 0.6 ? "depo" : "govde", m); }
  }
  function adim(u, dt) {
    var h = u.hp; if (u.kaza) return; if (u.kontrolYok && !u.yerde && !u.kirik) dususYolu(u, dt); if (!h) { if (Math.abs(u.nz) < 7.6 || u.yerde) return; h = kur(u); }
    /* YIPRANMA: sert g gövdeyi yorar; hasarli kanat ayni yuke daha az dayanir */
    if (!u.yerde) { var gx = Math.abs(u.nz) - T.yipG; if (gx > 0) h.yip = kis(h.yip + gx * gx * T.yipHiz * dt, 0, 1); if (h.yip >= 0.5 && !h.yH) { h.yH = 1; h.haber.push({ p: "yip", kat: 1 }); }
      ["sol", "sag"].forEach(function (k) { var sn = T.kanatG - T.kanatDus * h[k] - T.yipDus * h.yip; if (h[k] >= 0.25 && Math.abs(u.nz) > sn) { boz(u, k, (Math.abs(u.nz) - sn) * T.kanatHiz * dt); if (h[k] >= 1 && !u.kopuk) { u.kopuk = k === "sol" ? -1 : 1; u.kopO = 0.5; h.haber.push({ p: "koptu", kat: 3 }); } } }); }
    if (h.depo >= T.sizEsik && u.yakit > 0) u.yakit = Math.max(0, u.yakit - (h.depo - 0.15) * T.siz * dt);
    /* YANGIN: gaz kesilince soner, gaz aciksa buyur ve motoru bitirir */
    if (h.yangin > 0) { if ((u.gaz || 0) < 0.12) h.yangin -= T.yanSon * dt; else h.yangin += T.yanBuyu * dt * (1 + h.depo); if (h.yangin <= 0) { h.yangin = 0; h.haber.push({ p: "sondu", kat: 0 }); h.sonme = 1; } else { h.yangin = Math.min(1, h.yangin); boz(u, "motor", h.yangin * T.yanMotor * dt); if (h.yangin > 0.6) boz(u, "kuyruk", 0.012 * dt); } }
  }
  /* yere sert degmenin parcalara etkisi */
  function yere(u, s, yan) { boz(u, "govde", kis(s * 0.5, 0.15, 1)); if (yan) boz(u, yan < 0 ? "sol" : "sag", kis(s * 0.7, 0.3, 0.98)); if (s > 0.9) { boz(u, "depo", 0.6); var h = kur(u); h.yer = u.zaman; } }
  function yazi(o) { var K = { motor: ["Motor hasarlı: itki düştü", "Motor çok hasarlı", "Motor durdu: süzül, düz bir yer bul"], sol: ["Sol kanat hasarlı: yumuşak dön", "Sol kanat çok zayıf: sert çekme, kopar", "Sol kanat bitti"], sag: ["Sağ kanat hasarlı: yumuşak dön", "Sağ kanat çok zayıf: sert çekme, kopar", "Sağ kanat bitti"], kuyruk: ["Kuyruk hasarlı: burun ağır döner", "Kuyruk çok hasarlı", "Kuyruk bitti"], depo: ["Yakıt sızıyor", "Yakıt hızla sızıyor: piste dön", "Depo delindi"], yangin: ["Motor yanıyor: gazı kes"], sondu: ["Yangın söndü: gazı yavaş aç"], yip: ["Gövde yoruldu: sert dönüşleri azalt"], cam: ["Kanopi çatladı", "Kanopi delindi: rüzgâr içeri doluyor", "Kanopi parçalandı"], koptu: ["Kanadın yarısı koptu: hızlı kal, yumuşak dön"], kopaz: ["Kanat yetmiyor: hızlan, kolu bırak"] }[o.p]; return K ? K[Math.max(0, Math.min(K.length, o.kat) - 1)] : ""; }
  kok.HASAR = { kur: kur, boz: boz, vur: vur, adim: adim, yere: yere, yazi: yazi, dusme: dusme, DUSUS: DUSUS, dususBasla: dususBasla, T: T, AD: AD };
})(typeof window !== "undefined" ? window : this);
