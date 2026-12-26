/* PARCA PARCA HASAR (DOM'suz, sinanabilir). Her parca 0 saglam .. 1 bitik. Etkileri ucus.js okur: motor iter, kanat tasir, kuyruk cevirir, depo sizar, govde yipranir.
   Butun oranlar OYUN KARARI. Iki tarafin ucagi ayni kurala tabidir. */
(function (kok) {
  "use strict";
  var F = kok.UCUS, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, AD = { motor: "Motor", sol: "Sol kanat", sag: "Sağ kanat", kuyruk: "Kuyruk", depo: "Yakıt deposu", govde: "Gövde" };
  /* ESIKLER (hepsi OYUN KARARI; kaynakli sayi gelince yalniz burasi degisir) */
  var T = { yipG: 7.5, yipHiz: 0.004, kanatG: 8.6, kanatDus: 4.2, yipDus: 1.2, kanatHiz: 0.12, sizEsik: 0.25, siz: 3.5, yanSon: 0.16, yanBuyu: 0.022, yanMotor: 0.025, motorYan: 0.6, savur: 2.6, sok: 1.1 };
  /* dusuren isabetin turu: yakit topu, motor alevi ya da havada dagilma */
  function dusme(u, fuze) { var h = kur(u); return h.depo >= 0.6 && h.depo >= h.motor ? "yakit" : fuze || u.kopuk || Math.max(h.sol, h.sag) >= Math.max(h.motor, 0.6) ? "parca" : "motor"; }
  function kur(u) { return u.hp || (u.hp = { motor: 0, sol: 0, sag: 0, kuyruk: 0, depo: 0, govde: 0, yip: 0, yangin: 0, son: 0, haber: [], n: 0 }); }
  function boz(u, p, m) { var h = kur(u), a = h[p], b = kis(a + m, 0, 1); h[p] = b; [0.25, 0.6, 1].forEach(function (e, i) { if (a < e && b >= e) h.haber.push({ p: p, kat: i + 1 }); }); if (p === "motor" && b >= T.motorYan && !h.yangin) { h.yangin = 0.05; h.haber.push({ p: "yangin", kat: 1 }); } }
  /* isabet: nereye geldigi ucagin kendi eksenlerinde bulunur; m 0..1 */
  function vur(u, m, poz) {
    var h = kur(u), d = [poz[0] - u.poz[0], poz[1] - u.poz[1], poz[2] - u.poz[2]], e = function (x) { var k = F.dondur(u.q, x); return k[0] * d[0] + k[1] * d[1] + k[2] * d[2]; }, x = e([1, 0, 0]), z = e([0, 0, 1]), l = Math.hypot(x, z), r; h.n++; r = Math.abs(Math.sin(h.n * 12.9898 + u.poz[0] * 0.013 + u.poz[2] * 0.017) * 43758.5453) % 1;
    boz(u, "govde", m * 0.35);
    /* YARA: isabetin govdedeki yeri (ucagin kendi eksenleri, metre): is ve delik olarak cizilir. ITME: vurus ucagi o yana savurur, kumanda kisa sure tutuk kalir */
    var px = l > 0.3 && Math.abs(x) > Math.abs(z) * 0.8 ? kis(x, -1, 1) * (1.6 + 2.2 * r) : (r - 0.5) * 1.1, pz = l > 0.3 && Math.abs(x) <= Math.abs(z) * 0.8 ? (z > 0 ? 1.5 + 3.8 * r : -3.2 + 3 * r) : 0.2 + r * 1.6, ya = h.yara || (h.yara = []); ya.push([px, 0.1, pz, 0.28 + m * 0.9]); if (ya.length > 6) ya.shift();
    var sg = px >= 0 ? 1 : -1; u.p += sg * m * T.savur; u.rr += -sg * m * 0.7; u.qq += (pz > 0 ? -1 : 1) * m * 0.5; u.sok = Math.min(0.9, (u.sok || 0) + m * T.sok);
    if (l > 0.3 && Math.abs(x) > Math.abs(z) * 0.8 || l <= 0.3 && r < 0.4) { boz(u, (l > 0.3 ? x : r - 0.2) > 0 ? "sag" : "sol", m); if (r > 0.6) boz(u, "depo", m * 0.6); }
    else if (l > 0.3 ? z > 0 : r < 0.75) { boz(u, r < 0.55 ? "motor" : "kuyruk", m); if (r < 0.2) boz(u, "kuyruk", m * 0.5); }
    else { boz(u, r < 0.6 ? "depo" : "govde", m); }
  }
  function adim(u, dt) {
    var h = u.hp; if (u.kaza) return; if (!h) { if (Math.abs(u.nz) < 7.6 || u.yerde) return; h = kur(u); }
    /* YIPRANMA: sert g gövdeyi yorar; hasarli kanat ayni yuke daha az dayanir */
    if (!u.yerde) { var gx = Math.abs(u.nz) - T.yipG; if (gx > 0) h.yip = kis(h.yip + gx * gx * T.yipHiz * dt, 0, 1); if (h.yip >= 0.5 && !h.yH) { h.yH = 1; h.haber.push({ p: "yip", kat: 1 }); }
      ["sol", "sag"].forEach(function (k) { var sn = T.kanatG - T.kanatDus * h[k] - T.yipDus * h.yip; if (h[k] >= 0.25 && Math.abs(u.nz) > sn) { boz(u, k, (Math.abs(u.nz) - sn) * T.kanatHiz * dt); if (h[k] >= 1 && !u.kopuk) { u.kopuk = k === "sol" ? -1 : 1; u.kopO = 0.5; h.haber.push({ p: "koptu", kat: 3 }); } } }); }
    if (h.depo >= T.sizEsik && u.yakit > 0) u.yakit = Math.max(0, u.yakit - (h.depo - 0.15) * T.siz * dt);
    /* YANGIN: gaz kesilince soner, gaz aciksa buyur ve motoru bitirir */
    if (h.yangin > 0) { if ((u.gaz || 0) < 0.12) h.yangin -= T.yanSon * dt; else h.yangin += T.yanBuyu * dt * (1 + h.depo); if (h.yangin <= 0) { h.yangin = 0; h.haber.push({ p: "sondu", kat: 0 }); h.sonme = 1; } else { h.yangin = Math.min(1, h.yangin); boz(u, "motor", h.yangin * T.yanMotor * dt); if (h.yangin > 0.6) boz(u, "kuyruk", 0.012 * dt); } }
  }
  /* yere sert degmenin parcalara etkisi */
  function yere(u, s, yan) { boz(u, "govde", kis(s * 0.5, 0.15, 1)); if (yan) boz(u, yan < 0 ? "sol" : "sag", kis(s * 0.7, 0.3, 0.98)); if (s > 0.9) { boz(u, "depo", 0.6); var h = kur(u); h.yer = u.zaman; } }
  function yazi(o) { var K = { motor: ["Motor hasarlı: itki düştü", "Motor çok hasarlı", "Motor durdu: süzül, düz bir yer bul"], sol: ["Sol kanat hasarlı: yumuşak dön", "Sol kanat çok zayıf: sert çekme, kopar", "Sol kanat bitti"], sag: ["Sağ kanat hasarlı: yumuşak dön", "Sağ kanat çok zayıf: sert çekme, kopar", "Sağ kanat bitti"], kuyruk: ["Kuyruk hasarlı: burun ağır döner", "Kuyruk çok hasarlı", "Kuyruk bitti"], depo: ["Yakıt sızıyor", "Yakıt hızla sızıyor: piste dön", "Depo delindi"], yangin: ["Motor yanıyor: gazı kes"], sondu: ["Yangın söndü: gazı yavaş aç"], yip: ["Gövde yoruldu: sert dönüşleri azalt"], koptu: ["Kanadın yarısı koptu: hızlı kal, yumuşak dön"], kopaz: ["Kanat yetmiyor: hızlan, kolu bırak"] }[o.p]; return K ? K[Math.max(0, Math.min(K.length, o.kat) - 1)] : ""; }
  kok.HASAR = { kur: kur, boz: boz, vur: vur, adim: adim, yere: yere, yazi: yazi, dusme: dusme, T: T, AD: AD };
})(typeof window !== "undefined" ? window : this);
