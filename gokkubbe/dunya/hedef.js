/* SAVAS SONU: ucusta sayilanlardan tek cumlelik hedef + rekor (DOM'suz, motor/hedef76.mjs sinar). Esikler OYUN KARARI. */
(function (kok) {
  "use strict";
  function yeni() { return { ates: 0, mermi: 0, fuze: 0, fuzeV: 0, yedi: 0, yediF: 0, sure: [], t0: 0 }; }
  function olay(s, o) { if (o.tur === "ates" && o.kim === "oy") s.ates++; else if (o.tur === "fuze" && o.kim !== "ra") s.fuze++; else if (o.tur === "isabet" || o.tur === "dustu") { var f = o.h > 30; if (o.kim === "ra") { if (f) s.fuzeV++; else s.mermi++; } else if (f) s.yediF++; else s.yedi++; } }
  function dustu(s, t) { s.sure.push(t - s.t0); s.t0 = t; }
  function sn(t) { t = Math.round(t); var m = Math.floor(t / 60); return (m ? m + " dk " : "") + t % 60 + " sn"; }
  /* her yanin kotulugu 0..1; en kotusu soylenir */
  function hedef(s) {
    var L = [], b = 0, u = 0, i;
    if (s.fuze >= 2) L.push([1 - s.fuzeV / s.fuze, s.fuze + " füzenin " + (s.fuzeV ? s.fuzeV + " tanesi vurdu" : "hiçbiri vurmadı") + ". Sıradaki hedef: arkasına geç, yaklaş, sonra at."]);
    if (s.ates >= 40) L.push([Math.max(0, 1 - s.mermi / s.ates / 0.12), s.ates + " merminin " + (s.mermi ? s.mermi + " tanesi değdi" : "hiçbiri değmedi") + ". Sıradaki hedef: 600 metreden yakında ateş et."]);
    if (s.yedi + s.yediF) L.push([Math.min(1, s.yediF * 0.8 + s.yedi * 0.12), (s.yediF ? "Sana " + s.yediF + " füze değdi" : "Düşman seni " + s.yedi + " kez vurdu") + ". Sıradaki hedef: " + (s.yediF ? "füze gelince ısı tuzağı at ve sert dön." : "arkana geçince düz uçma, sert dön.")]);
    for (i = 0; i < s.sure.length; i++) { b += s.sure[i]; if (s.sure[i] > s.sure[u]) u = i; }
    if (s.sure.length > 1 && s.sure[u] > 1.6 * (b - s.sure[u]) / (s.sure.length - 1)) L.push([0.5, "En uzun " + (u + 1) + ". düşman sürdü: " + sn(s.sure[u]) + ". Sıradaki hedef: onu daha çabuk düşür."]);
    L.sort(function (a, c) { return c[0] - a[0]; }); return L.length && L[0][0] >= 0.25 ? L[0][1] : "Temiz savaş. Sıradaki hedef: bu süreyi geç.";
  }
  /* rekor: { kolay: sn, gercek: sn }. Tek ucusta kazanilmadiysa yazilmaz. Donen: { L, yazi, yeni } */
  function rekor(L, kip, t, tek) { L = L && typeof L === "object" ? L : {}; var e = +L[kip] || 0, ad = (/_takim$/.test(kip) ? "Takımla " : "") + (/^kolay/.test(kip) ? "kolay uçuştaki" : "gerçek uçuştaki"); ad = ad.charAt(0).toUpperCase() + ad.slice(1); var N = {}; for (var k in L) N[k] = L[k];
    if (!tek) return { L: N, yeni: false, yazi: (e ? ad + " en iyi süren: " + sn(e) + ". " : "") + "Devam ederek kazandın: rekor için hepsini tek uçuşta düşür." };
    if (!e || Math.round(t) < e) { N[kip] = Math.max(1, Math.round(t)); return { L: N, yeni: true, yazi: e ? "Yeni rekor! Önceki: " + sn(e) + "." : "İlk süren yazıldı. Şimdi onu geç." }; }
    return { L: N, yeni: false, yazi: ad + " en iyi süren: " + sn(e) + "." }; }
  kok.HEDEF = { yeni: yeni, olay: olay, dustu: dustu, hedef: hedef, rekor: rekor, sn: sn };
})(typeof window !== "undefined" ? window : this);
