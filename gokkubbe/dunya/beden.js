/* PILOTUN BEDENI (DOM'suz, sinanabilir): g'nin goze, soluga, nabza ve basa etkisi; patlamanin gecikmeli sarsintisi; onundeki ucagin calkantisi.
   Bilinen olgular: g artinca once renk, sonra kenar, en son orta gorus gider; g elbisesi ve sikilma dayanimi artirir; sikilirken soluk uc saniyede bir kisa verilir alinir; gozun birkac saniyelik oksijen yedegi vardir. Yayinlanmis degerler (ARASTIRMA-PILOT-BEDENI-25ARA.md): rahatken 3-3,5 g'de renk, 3,5-4,5'te kenar gider; elbise +1-2 g, sikilma yaklasik +4 g; yedek 3-5 sn; elbise 1,5-2 g'de siser; nabiz kalkista ~120, savunmada ~160. Gerisi AYAR'dir.
   Kural: hicbir etki kumandaya dokunmaz; ekranin ortasi hep gorunur. */
(function (g) {
  "use strict";
  var kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, ge = function (a, b, x) { var t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var A = { gevsek: 3.9, elbise: 1.4, sikma: 3.0, yedek: 4.0, donus: 1.3 };
  function yeni() { return { t: 0, kan: 1, sikma: 0, yorgun: 0, nabiz: 78, enNabiz: 78, enG: 1, enEksi: 0, faz: 0, sol: "ver", solK: 1.5, solS: 1.5, solG: 0.2, elbise: 0, sis: 0, bos: 0, renk: 0, tunel: 0, kizil: 0, boguk: 0, cin: 0, kafa: [0, 0, 0], kh: [0, 0, 0], yat: 0, yh: 0, nz0: 1, kalpT: 0, gicT: 0, olay: [], sok: [], iz: [], izT: 0, cal: 0, dalK: 0, topla: 0, dizi: 0, uyar: false, gecm: 1e9, gecT: 0 }; }
  /* s: { nz, ax, ay (govde ekseninde hissedilen yan ve ileri ivme, g), p (yatis hizi rad/sn), tehdit 0-1, can 0-100, yer, kolay } */
  function adim(b, s, dt) {
    if (!(dt > 0)) return b; dt = Math.min(dt, 0.25); b.t += dt; b.olay.length = 0; var nz = isFinite(s.nz) ? s.nz : 1, k = s.kolay ? 0.6 : 1;
    if (!s.yer) { b.enG = Math.max(b.enG, nz); b.enEksi = Math.min(b.enEksi, nz); }
    /* g elbisesi: valf 1,8 g ustunde acilir; sisme hizi sesin siddeti */
    var eh = s.yer ? 0 : kis((nz - 1.8) / 6.5, 0, 1), e0 = b.elbise; b.elbise += (eh - b.elbise) * (1 - Math.exp(-dt / (eh > b.elbise ? 0.45 : 0.7))); b.sis = kis((b.elbise - e0) / dt * 1.1, 0, 1); b.bos = kis((e0 - b.elbise) / dt * 1.1, 0, 1);
    /* sikilma ve yorgunluk */
    var zor = !s.yer && nz > 3.8; b.sikma += ((zor ? 1 - 0.45 * b.yorgun : 0) - b.sikma) * (1 - Math.exp(-dt / (zor ? 0.8 : 0.5))); b.yorgun = kis(b.yorgun + (nz > 5 ? (nz - 5) / 3 / 30 : -1 / 45) * dt, 0, 1);
    /* gozun kani: dayanimin ustunde yedek harcanir, altinda dolar */
    var day = A.gevsek + A.elbise * b.elbise + A.sikma * b.sikma, fz = (nz - day) / 1.6; b.kan = kis(b.kan + (fz > 0 ? -kis(fz, 0.1, 1) / A.yedek : 1 / A.donus) * dt, 0, 1);
    var ac = 1 - b.kan; b.renk = ge(0.25, 0.75, ac) * (s.kolay ? 0.75 : 1); b.tunel = ge(0.45, 1, ac) * k * 0.95; b.boguk = ge(0.45, 1, ac) * 0.8;
    b.kizil += (ge(1.4, 3, -nz) * 0.45 * k - b.kizil) * (1 - Math.exp(-dt / 1.1));
    /* nabiz: g, tehdit, yara ve yorgunlukla yukselir; yavas iner */
    var nh = Math.min(180, 74 + 9 * Math.max(0, nz - 1.5) + 52 * (s.tehdit || 0) + 22 * b.yorgun + ((s.can === undefined ? 100 : s.can) < 40 ? 22 : 0)); b.nabiz += (nh - b.nabiz) * (1 - Math.exp(-dt / (nh > b.nabiz ? 5 : 16))); b.enNabiz = Math.max(b.enNabiz, b.nabiz);
    b.kalpT -= dt; if (b.kalpT <= 0) { b.kalpT = 60 / b.nabiz; b.olay.push({ tip: "kalp", guc: kis((b.nabiz - 128) / 50, 0, 1) }); }
    /* soluk: rahatken yavas al-ver; zorlanirken tut, uc saniyede bir kisa ver-al; g birakilinca derin soluklar */
    b.solK -= dt; if (zor && b.sol !== "tut" && b.sol !== "kver" && b.sol !== "kal") b.solK = 0;
    if (b.solK <= 0) { var ef = kis((b.nabiz - 80) / 90, 0, 1), dv = 60 / (13 + 15 * ef), sn, t, gc;
      if (zor) { if (b.sol === "tut") { t = "kver"; sn = 0.28; gc = 0.95; } else if (b.sol === "kver") { t = "kal"; sn = 0.42; gc = 1; } else { t = "tut"; sn = 2.1 + 0.6 * Math.random(); gc = 0; } }
      else { t = b.sol === "al" || b.sol === "kal" || b.sol === "tut" ? "ver" : "al"; sn = dv * (t === "al" ? 0.42 : 0.58); gc = 0.08 + 0.75 * ef * ef; }
      /* DUYULMA: yalniz gercek zorlanmada (3,8 g ustu: kaynaktaki 3,5-4,5 g gorus kaybi bandinin icinde, tam sayi AYAR) ve birakinca 6 sn toparlanirken; uzun donuste dorduncu soluktan sonra kisilir */
      if (zor) { b.topla = 6; if (t === "kver") b.dizi++; } else if (b.topla <= 0) b.dizi = 0; if (!zor && b.topla <= 0) gc = 0; else if (b.dizi > 3) gc *= Math.max(0.35, 1 - 0.2 * (b.dizi - 3));
      b.sol = t; b.solK = b.solS = sn; b.solG = gc; b.olay.push({ tip: t, sn: sn, guc: gc }); } if (!zor) b.topla = Math.max(0, b.topla - dt);
    b.uyar = !s.yer && nz > 4 && ac > 0.3;   /* kenar kararmadan (0,45) once yazili uyari */
    /* govde gicirtisi: agir g'ye hizli giriste */
    b.gicT -= dt; var dn = (nz - b.nz0) / dt; b.nz0 = nz; if (!s.yer && nz > 5.2 && dn > 2 && b.gicT <= 0) { b.gicT = 1.1; b.olay.push({ tip: "gicir", guc: kis((nz - 5) / 4, 0.2, 1) }); }
    /* bas ve kask yayla bagli: g'de coker, hizlanirken geri, yana kayarken ters yana gider; yatisa baslarken bir an geride kalir */
    var H = [-kis(s.ax || 0, -1.5, 1.5) * 0.014, -kis(nz - 1, -3, 8) * 0.0034, kis(s.ay || 0, -1.6, 1.6) * 0.02], n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; for (var i = 0; i < n; i++) for (var j = 0; j < 3; j++) { b.kh[j] += ((H[j] - b.kafa[j]) * 130 - b.kh[j] * 15) * h; b.kafa[j] += b.kh[j] * h; if (j === 2) { b.yh += ((-kis(s.p || 0, -4, 4) * 0.012 - b.yat) * 90 - b.yh * 12) * h; b.yat += b.yh * h; } }
    b.faz = b.sol === "al" || b.sol === "kal" ? 1 - b.solK / b.solS : b.sol === "tut" ? 1 : b.solK / b.solS;
    /* patlamanin basinc dalgasi: isik hemen, sarsinti ses hiziyla */
    b.dalga = 0; for (i = b.sok.length - 1; i >= 0; i--) if ((b.sok[i].t -= dt) <= 0) { b.dalga = Math.max(b.dalga, b.sok[i].guc); if (b.sok[i].guc > 0.75) b.cin = 1; b.sok.splice(i, 1); } b.cin = Math.max(0, b.cin - dt / 3.5);
    return b;
  }
  function patla(b, m) { m = Math.max(0, m); if (m > 900 || b.sok.length > 7) return; b.sok.push({ t: m / 340, guc: kis(1.15 - m / 520, 0.08, 1) }); }
  /* onundeki ucagin izi: 0,1 sn'de bir nokta, 3,5 sn yasar; izin 12 m yakinindan gecen ucak calkalanir. Yanindan gecis: 200 m'den yakin ve hizli */
  function izBak(b, p, r, dt) {
    b.izT -= dt; for (var i = b.iz.length - 1; i >= 0; i--) if ((b.iz[i][3] += dt) > 3.5) b.iz.splice(i, 1); if (r && b.izT <= 0) { b.izT = 0.1; b.iz.push([r[0], r[1], r[2], 0]); }
    var y = 0; for (i = 0; i + 1 < b.iz.length; i++) { var a = b.iz[i], c = b.iz[i + 1], d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; if (a[3] < 0.25 || L > 9e4) continue; var t = L ? kis(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L, 0, 1) : 0, x = Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t, p[2] - a[2] - d[2] * t); if (x < 14) y = Math.max(y, (1 - x / 14) * (1 - a[3] / 4)); }
    b.cal += (y - b.cal) * (1 - Math.exp(-dt / (y > b.cal ? 0.06 : 0.35))); b.gecis = 0; if (r) { var m = Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]); b.gecT -= dt; if (m > b.gecm && b.gecm < 200 && b.gecT <= 0 && (m - b.gecm) / dt > 60) { b.gecis = 1 - b.gecm / 260; b.gecT = 2; } b.gecm = m; } else b.gecm = 1e9; return b;
  }
  g.BEDEN = { yeni: yeni, adim: adim, patla: patla, izBak: izBak, A: A };
})(typeof window !== "undefined" ? window : globalThis);
