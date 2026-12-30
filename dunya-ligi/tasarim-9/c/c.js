

(function () {
  "use strict";
  const C = (window.C = {});

   
  C.veri = () => Promise.resolve().then(() => { if (!C.motorVeri) throw new Error("motor bağlı değil"); const v = C.motorVeri(); C._nolar = new Map(v.kadro.liste.map((p) => [p.id, p.numara])); return v; });  
   
  C.git = (url) => { if (C.yonlendir) C.yonlendir(url); else location.href = url; };

   
  C.fmt = (n, d = 1) => {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "veri yok";
    const s = Math.abs(Number(n)).toFixed(d).replace(".", ",");
    return (Number(n) < 0 ? "\u2212" : "") + s;
  };
  C.para = (n) => (C.paraSayi ? C.paraSayi(n) : C.fmt(n, 2) + " \u20BAM");
  C.buyuk = (s) => String(s).toLocaleUpperCase("tr-TR");
  C.kucuk = (s) => String(s).toLocaleLowerCase("tr-TR");
  C.eksi = (s) => String(s).replace(/(^|[\s(])-(?=\d)/g, "$1\u2212");  
   
  C.kasaKisa = (t) => { const m = /[Gg]elir ([^·]+?) · [Gg]ider ([^·]+?)(?: · |$)/.exec(t || ""); return m ? `geçen hafta gelir ${m[1]}, gider ${m[2]}` : C.eksi(t || ""); };
  C.kacis = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  C.arma = (id) => (C.armaUrl ? C.armaUrl(id) : "");
  C.forma = (id, tur) => (C.formaUrl ? C.formaUrl(id, tur) : "");
  C.soyad = (ad) => {
    const p = String(ad).split(" ");
    if (p.length < 2) return ad;
    const kucuk = ["van", "der", "de", "da", "dos", "del", "von"];
    let i = p.length - 1;
    while (i > 0 && kucuk.includes(p[i - 1].toLowerCase())) i--;
    return p.slice(i).join(" ");
  };
  C.Soyad = (ad) => { const x = C.soyad(ad); return x.charAt(0).toLocaleUpperCase("tr-TR") + x.slice(1); };
  C.basHarf = (ad) => String(ad).split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toLocaleUpperCase("tr-TR");
  C.MEVKI = { KL: "Kaleci", SLB: "Sol bek", STP: "Stoper", SGB: "Sağ bek", DOS: "Defansif orta saha", OS: "Orta saha", OOS: "Ofansif orta saha", SLK: "Sol kanat", SGK: "Sağ kanat", SNT: "Santrfor" };
  C.HAT = { KL: "Kaleci", SLB: "Defans", STP: "Defans", SGB: "Defans", DOS: "Orta saha", OS: "Orta saha", OOS: "Hücum", SLK: "Hücum", SGK: "Hücum", SNT: "Hücum" };

   
  const hexRgb = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const dogrusal = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = ([r, g, b]) => 0.2126 * dogrusal(r) + 0.7152 * dogrusal(g) + 0.0722 * dogrusal(b);
  C.kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const rgbHsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
    }
    return [h, s, l];
  };
  const hslRgb = ([h, s, l]) => {
    if (s === 0) return [l, l, l].map((v) => Math.round(v * 255));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const t = (x) => { x = (x + 1) % 1; return x < 1 / 6 ? p + (q - p) * 6 * x : x < 0.5 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p; };
    return [t(h + 1 / 3), t(h), t(h - 1 / 3)].map((v) => Math.round(v * 255));
  };
  const ZEMIN = [10, 15, 20];
   
  C.okunurRenk = (hex, hedef = 6.5) => {
    let [h, s, l] = rgbHsl(hexRgb(hex)); s = Math.min(s, 0.62);
    let rgb = hslRgb([h, s, l]);
    for (let i = 0; i < 60 && C.kontrast(rgb, ZEMIN) < hedef; i++) { l = Math.min(0.92, l + 0.012); rgb = hslRgb([h, s, l]); }
    return rgb;
  };
   
  C.ikiRenk = (r1, r2) => {
    const o = (h) => C.okunurRenk(h, 4.5), uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), A = o(r1[0]), B = [r2[0], r2[1], "#D5DEE6", "#F2B84B"].filter(Boolean).map(o);
    return [A, B.find((x) => uz(A, x) >= 110) || B[0]];
  };
  C.renkCss = (rgb, a) => (a === undefined ? `rgb(${rgb.join(",")})` : `rgba(${rgb.join(",")},${a})`);
  C.vurguKur = (hex) => {
    const rgb = C.okunurRenk(hex);
    document.documentElement.style.setProperty("--vurgu", C.renkCss(rgb));
    document.documentElement.style.setProperty("--vurgu-zemin", C.renkCss(rgb, 0.14));
    return rgb;
  };

   
  const formaRenkOnbellek = {};
  C.formaRengi = (url) => formaRenkOnbellek[url] || (formaRenkOnbellek[url] = new Promise((coz) => {
    const im = new Image();
    im.onload = () => {
      try {
        const cv = document.createElement("canvas"); cv.width = 40; cv.height = 46;
        const x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, 40, 46);
        const govde = x.getImageData(12, 22, 16, 16).data, kol = x.getImageData(1, 12, 4, 6).data;
        const ort = (d) => { let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } return n ? [r / n, g / n, b / n].map(Math.round) : null; };
         
        const pk = []; for (let i = 0; i < govde.length; i += 4) if (govde[i + 3] > 200) pk.push([govde[i], govde[i + 1], govde[i + 2]]);
        pk.sort((a, b) => lum(a) - lum(b));
        coz({ govde: ort(govde) || [40, 40, 40], kol: ort(kol) || ort(govde) || [40, 40, 40],
          acik: pk.length ? pk[Math.floor(pk.length * 0.95)] : null, koyu: pk.length ? pk[Math.floor(pk.length * 0.05)] : null });
      } catch (e) { coz({ govde: [40, 40, 40], kol: [40, 40, 40] }); }
    };
    im.onerror = () => coz({ govde: [40, 40, 40], kol: [40, 40, 40] });
    im.src = url;
  }));

  

  const labOf = (rgb) => {
    const [r, g, b] = rgb.map(dogrusal);
    const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const X = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), Y = h(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  };
  const uzak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const paletOnbellek = {};
  C.formaPalet = (url) => paletOnbellek[url] || (paletOnbellek[url] = new Promise((coz) => {
    const im = new Image();
    im.onload = () => {
      try {
        const cv = document.createElement("canvas"); cv.width = 40; cv.height = 46;
        const x = cv.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, 40, 46);
        const d = x.getImageData(11, 20, 18, 20).data, L = [];
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) L.push(labOf([d[i], d[i + 1], d[i + 2]]));
        if (!L.length) { coz(null); return; }
        L.sort((a, b) => a[0] - b[0]);
        let mer = [L[0], L[L.length - 1]], gr = [];
        for (let t = 0; t < 8; t++) {
          gr = mer.map(() => []);
          for (const q of L) gr[uzak(q, mer[0]) <= uzak(q, mer[1]) ? 0 : 1].push(q);
          mer = mer.map((m, i) => (gr[i].length ? [0, 1, 2].map((k) => gr[i].reduce((s, q) => s + q[k], 0) / gr[i].length) : m));
        }
        coz(mer.map((m, i) => ({ m, w: gr[i].length / L.length })).filter((k) => k.w > 0));
      } catch (e) { coz(null); }
    };
    im.onerror = () => coz(null);
    im.src = url;
  }));
  const ortusme = (A, B) => (A && B ? A.reduce((s, a) => s + (Math.min(...B.map((b) => uzak(a.m, b.m))) < 28 ? a.w : 0), 0) : 0);
  C.formaSec = async (evId, depId) => {
    const [evEv, depDep, depEv] = await Promise.all([C.formaPalet(C.forma(evId, "ev")), C.formaPalet(C.forma(depId, "dep")), C.formaPalet(C.forma(depId, "ev"))]);
    const cd = ortusme(depDep, evEv), ce = ortusme(depEv, evEv);
    return { ev: "ev", dep: cd >= 0.5 && ce < cd ? "ev" : "dep", cakisma: Math.round(cd * 100) / 100 };
  };

  C.kimlikHtml = (metin, formaUrl, harf, sinif) =>
    `<span class="kimlik${harf ? " harf" : ""}${sinif ? " " + sinif : ""}" data-forma="${formaUrl}" style="--forma:url(${formaUrl})"><b>${C.kacis(metin)}</b></span>`;
  C.kimlikleriBoya = (kok = document) => {
    kok.querySelectorAll(".kimlik[data-forma]").forEach((el) => {
      C.formaRengi(el.dataset.forma).then(({ govde, acik, koyu: kk }) => {
        const beyaz = C.kontrast([255, 255, 255], acik || govde), koyu = C.kontrast(ZEMIN, kk || govde);
        const b = el.querySelector("b"); if (!b) return;
        if (Math.max(beyaz, koyu) < 4.5) { el.classList.add("plaka"); el.style.setProperty("--kimlik-metin", "#FFFFFF"); b.style.textShadow = "none"; return; }
        el.style.setProperty("--kimlik-metin", beyaz >= koyu ? "#FFFFFF" : "#0A0F14");
        b.style.textShadow = beyaz >= koyu
          ? "0 0 2px rgba(0,0,0,.9), 0 1px 3px rgba(0,0,0,.7)"
          : "0 0 2px rgba(255,255,255,.85), 0 1px 3px rgba(255,255,255,.55)";
      });
    });
  };

   
  const S = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  C.simge = {
    ileri: S('<path d="M9 5l7 7-7 7"/>', 2.4),
    geri: S('<path d="M15 5l-7 7 7 7"/>', 2.4),
    asagi: S('<path d="M6 9l6 6 6-6"/>', 2.2),
    tik: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6),
    kapat: S('<path d="M6 6l12 12M18 6L6 18"/>', 2.4),
    top: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.6l3.6 2.6-1.4 4.2H9.8l-1.4-4.2z"/>', 1.6),
    kart: S('<rect x="7" y="4" width="10" height="16" rx="1.8" fill="currentColor" stroke="none"/>'),
    degis: S('<path d="M7 7h11l-3-3M17 17H6l3 3"/>', 2.2),
    baski: S('<path d="M4 18h16M7 14l5-8 5 8"/>', 2.2),
    tempo: S('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', 2),
    bagir: S('<path d="M4 10v4h3l6 4V6L7 10zM17 9a4 4 0 010 6"/>', 2),
    saglik: S('<path d="M12 5v14M5 12h14"/>', 2.6),
    kasa: S('<rect x="3.5" y="6.5" width="17" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/>', 1.8),
    gazete: S('<path d="M5 5h11v14H6a1 1 0 01-1-1zM16 9h3v9a1 1 0 01-1 1h-2M8 9h5M8 12h5M8 15h3"/>', 1.7),
    mesaj: S('<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>', 1.7),
    duduk: S('<circle cx="9" cy="14" r="5"/><path d="M12 10l8-4v4l-6 2"/>', 1.8),
    yildiz: S('<path d="M12 4l2.5 5.2 5.6.7-4.1 3.9 1.1 5.6L12 16.6l-5.1 2.8L8 13.8 3.9 9.9l5.6-.7z"/>', 1.9),
    saat: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 3h6"/>', 1.9),
    kamera: S('<rect x="3" y="7" width="12.5" height="10" rx="2"/><path d="M15.5 11l5.5-3v8l-5.5-3"/>', 1.8),
    ses: S('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M15.5 9.5a3.6 3.6 0 010 5M18 7a7.2 7.2 0 010 10"/>', 1.8),
    sessiz: S('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9.8l4.6 4.6M20.6 9.8L16 14.4"/>', 1.8),
    atla: S('<path d="M5 6l6.5 6L5 18zM12 6l6.5 6L12 18z"/><path d="M20.5 6v12"/>', 1.8),
    dikkat: S('<path d="M12 4.5L21 19.5H3z"/><path d="M12 10v4.4M12 17v.1"/>', 2),
  };

   
  let bildirimZaman = 0;
  const bildirYer = (el) => {
    

    const ustune = (sec) => { const c = document.querySelector(sec); return c ? { top: "auto", bottom: `${Math.max(8, Math.round(window.innerHeight - c.getBoundingClientRect().top + 8))}px` } : null; };
    const mac = document.querySelector("iframe.mac-yeni"), macAlt = mac && { top: "auto", bottom: `${Math.round(window.innerHeight - mac.getBoundingClientRect().bottom + 68)}px` };  
    const yerler = [macAlt, ustune(".saha-kunye"), { top: "", bottom: "" }, ustune(".ana-alan")].filter(Boolean);
    const hedefler = Array.from(document.querySelectorAll("button, a[href], input, select, textarea, .esles-arma img")).filter((e) => {
      if (e.closest(".bildirim")) return false;
      const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= window.innerHeight) return false;
      const cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none";
    }).map((e) => e.getBoundingClientRect());
    const ortusme = (r) => hedefler.reduce((t, q) => { const ix = Math.min(r.right, q.right) - Math.max(r.left, q.left), iy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); return t + (ix > 0 && iy > 0 ? ix * iy : 0); }, 0);
    let en = yerler[0], enO = Infinity;
    for (const y of yerler) { el.style.top = y.top; el.style.bottom = y.bottom; const o = ortusme(el.getBoundingClientRect()); if (o < enO) { enO = o; en = y; } if (o === 0) break; }
     
    if (enO > 0) { const boy = el.offsetHeight, ana = document.querySelector(".ana-alan"), son = (ana ? ana.getBoundingClientRect().top : window.innerHeight) - boy - 8, x = el.getBoundingClientRect(); for (let t = 64; t <= son; t += 6) if (ortusme({ left: x.left, right: x.right, top: t, bottom: t + boy }) === 0) { en = { top: `${t}px`, bottom: "auto" }; break; } }
    el.style.top = en.top; el.style.bottom = en.bottom;
  };
  C.bildir = (baslik, metin, sure = 2600) => {
    let el = document.querySelector(".bildirim");
    if (!el) { el = document.createElement("div"); el.className = "bildirim"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = `<span class="etiket">${C.kacis(C.yazi ? C.yazi(baslik) : baslik)}</span><span>${C.kacis(C.yazi ? C.yazi(metin) : metin)}</span>`;
    bildirYer(el);
    el.classList.remove("acik"); void el.offsetWidth;
    requestAnimationFrame(() => el.classList.add("acik"));
    clearTimeout(bildirimZaman);
    bildirimZaman = setTimeout(() => el.classList.remove("acik"), sure);
  };

   
  C.ustKur = (aktif, v) => {
    const ust = document.querySelector(".ust");
    const odalar = [["merkez", "Merkez", "merkez.html"], ["kadro", "Kadro", "kadro.html"], ["transfer", "Transfer", "transfer.html"], ["lig", "Lig", "lig.html"]];
    ust.innerHTML = `<img class="arma-k" src="${C.arma(v.biz.id)}" alt="${C.kacis(v.biz.ad)} arması">
      <nav class="sekmeler" aria-label="Odalar">${odalar.map(([k, ad, url]) =>
        url ? `<a class="sekme" href="${url}" ${k === aktif ? 'aria-current="page"' : ""}${k === "transfer" && v.pazar && v.pazar.karar ? ` data-karar="${v.pazar.karar}" aria-label="Transfer, ${v.pazar.karar} karar bekliyor"` : ""}>${ad}</a>`
            : `<button class="sekme" type="button" data-yok="${ad}">${ad}</button>`).join("")}</nav>${C.yuzSor ? '<button class="yuz-ac" type="button" data-logosec>Oyuncu yüzlerini aç</button>' : ""}`;
    if (C._ustBak) removeEventListener("scroll", C._ustBak);
    C._ustBak = null;
    if (ust.classList.contains("ust-saydam")) {
      C._ustBak = () => ust.classList.toggle("dolu", scrollY > 40);
      addEventListener("scroll", C._ustBak, { passive: true }); C._ustBak();
    }
    ust.querySelectorAll("[data-yok]").forEach((b) => b.addEventListener("click", () => {
      b.classList.remove("yandi"); void b.offsetWidth; b.classList.add("yandi");
      C.bildir(b.dataset.yok, "Bu ekran henüz hazır değil.");
    }));
    ust.querySelectorAll('[aria-current="page"]').forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" });
    }));
  };

   
  C.ligBasladi = (v) => v.tablo.liste.some((t) => t.O > 0);

  

  C.haftaAdimi = (v) => {
    const s = v.siradaki;
    if (v.asama === "canli") return { kod: "canli", ad: "Canlı maça dön", alt: v.canli ? v.canli.yazi : "maç sürüyor", url: "mac.html?hal=canli" };
    if (v.asama === "bitti") return { kod: "son", ad: "Maç sonu", alt: "Sonuç, istatistik, sonraki hafta", url: "mac.html?hal=son" };
     
    if (v.asama === "sezonsonu") return { kod: "sezon", ad: "Yeni sezona başla", alt: v.sezonSonu ? `${v.sezonSonu.yeni} · 1. hafta` : "", url: "merkez.html" };
    if (!s) return { kod: "yok", ad: "Sıradaki maç yok", alt: v.asama === "sezonsonu" ? "Sezon bitti" : "veri yok", url: "lig.html" };
    const basin = !!(v.kararlar.acik && v.kararlar.acik.cevap == null), ant = !!(v.antrenman.acik && v.antrenman.sec == null);
    const son = (v.pazar && v.pazar.son) || null;  
    const kalan = (basin ? 1 : 0) + (ant ? 1 : 0) + (son ? 1 : 0);
    if (basin) return { kod: "basin", basinMi: v.kararlar.acik.basinMi, ad: v.kararlar.acik.basinMi ? "Basın toplantısına gir" : "Kararını ver", alt: v.kararlar.acik.baslik || `${kalan} karar bekliyor`, url: "merkez.html#adim-basin" };
    if (ant) return { kod: "antrenman", ad: "Antrenmanı seç", alt: `${kalan} karar kaldı`, url: "merkez.html#adim-antrenman" };
    if (son) return { kod: "transfer", ad: son.ad, alt: son.alt, url: "transfer.html#karar" };
    return { kod: "mac", ad: "Maç önüne geç", alt: `${s.rakip} · ${s.gun}`, url: "mac.html?hal=onu" };
  };

  C.anaKur = (ad, alt, tik) => {
    let alan = document.querySelector(".ana-alan");
    if (!alan) { alan = document.createElement("div"); alan.className = "ana-alan"; document.body.appendChild(alan); }
    alan.innerHTML = `<button class="ana" type="button" data-ana><span class="ana-yazi"><span class="ana-ad">${C.kacis(ad)}</span>${alt ? `<span class="ana-alt">${C.kacis(alt)}</span>` : ""}</span><span class="ana-ok">${C.simge.ileri}</span></button>`;
    const b = alan.querySelector(".ana");
    b.addEventListener("click", (e) => tik(e, b));
     
    const olc = () => { const r = b.getBoundingClientRect(), h = document.documentElement.style; if (b.isConnected && r.width > innerWidth * .8) h.setProperty("--ana-ust", `${Math.ceil(innerHeight - r.top + 2)}px`); else if (b.isConnected) h.removeProperty("--ana-ust"); };
    olc(); if (C.anaGoz) C.anaGoz.disconnect(); if (window.ResizeObserver) { C.anaGoz = new ResizeObserver(olc); C.anaGoz.observe(b); C.anaGoz.observe(document.documentElement); }
    return b;
  };

   
  C.dilim = (kap) => {
    const ilk = kap && !kap.childElementCount; let t = performance.now();
    return async () => { if (!ilk) return true; if (performance.now() - t > 6) { await new Promise((r) => setTimeout(r)); t = performance.now(); } return kap.isConnected; };
  };

  C.hazir = () => {
    const bitti = () => { const bl = document.querySelector(".bildirim.acik"); if (bl) bildirYer(bl); window.__hazir = true; document.documentElement.dataset.hazir = "1"; };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(bitti, 60));
  };
  C.hata = (e) => {
    console.warn(e);
    const m = document.querySelector("main");
    if (m) m.insertAdjacentHTML("afterbegin", `<p class="bolum ince">Veri okunamadı (veri yok).</p>`);
    C.hazir();
  };

  

   
  C.onem = (v) => {
    if (v.siradaki && v.siradaki.kupa && v.asama === "hazirlik") return v.siradaki.kupa === "Final" ? "Final: kazanan kupayı alır." : "Tek maç: kazanan üst tura çıkar, kaybeden elenir.";
    const s = v.siradaki, L = v.tablo.liste, b = L.find((t) => t.id === v.biz.id), r = s && L.find((t) => t.id === s.rakipId); if (!b || !r || b.O < 3 || v.asama !== "hazirlik") return "";
    const iyi = s.enIyi || 99, fark = r.P - b.P;
    if (b.sira === 1) return fark === 0 ? "Lidersin, rakibin de aynı puanda." : `Lidersin, rakibin ${-fark} puan geride.`;
    const bas = fark === 0 ? `İkiniz de ${b.P} puandasınız.` : fark > 0 && fark <= 3 ? `Rakibin senden ${fark} puan önde.` : "";
    return [bas, iyi < b.sira ? `Kazanırsan ${iyi}. sıraya kadar çıkabilirsin.` : ""].filter(Boolean).join(" ");
  };
  C.macAni = () => ({ hedef: null, basladi: false });

   
   
  const moralNeden = (v) => {
    const m = v.moral, h = m.huzursuz, f = v.biz.form, son = C.sonMaclar(f);
    const kisi = h.length ? `${C.kacis(C.soyad(h[0].ad))} ${C.kacis(h[0].hal)}${h.length > 1 && !m.mutsuz ? ` ve ${h.length - 1} oyuncu daha` : ""}` : "";
    return [m.mutsuz ? (m.mutsuz === m.kisi ? "bütün takım mutsuz" : `${m.mutsuz} oyuncu mutsuz`) : kisi ? "" : "mutsuz oyuncu yok", kisi, son].filter(Boolean).join(" · ");
  };
  C.merkez = async (hedefAdim, yalnizGit) => {
    const v = await C.veri();
    const biz = v.biz, s = v.siradaki;
    C.vurguKur(biz.renkler[0]);
    const dlm = C.dilim(document.getElementById("kulup"));
    C.ustKur("merkez", v);

     
    const cn = v.canli;
    document.getElementById("sahne-ic").innerHTML = s && cn ? `
      <div class="esles-arma" aria-hidden="true"><img src="${C.arma(cn.evId)}" alt=""><span class="esles-cizgi"></span><img src="${C.arma(cn.depId)}" alt=""></div>
      <div class="sahne-alt-blok">
        <p class="etiket acik sahne-ust"><span class="canli-nokta" aria-hidden="true"></span>Canlı · ${C.kacis(s.hAd)}</p>
        <h1 class="sahne-baslik"><span class="sahne-yazi gs-skor">${C.kacis(cn.skorAd)}</span><span class="sahne-ince gs-durum">${C.kacis(cn.durum)}</span></h1>
        <div class="geri-sayim" role="note"><span class="gs-simge" aria-hidden="true">${C.simge.saat}</span><b class="gs-deger gs-yazi">${C.kacis(cn.dakika)}</b><span class="gs-not">maç sürüyor</span></div>
      </div>` : s ? `
      <div class="esles-arma" aria-hidden="true"><img src="${C.arma(biz.id)}" alt=""><span class="esles-cizgi"></span><img src="${C.arma(s.rakipId)}" alt=""></div>
      <div class="sahne-alt-blok">
        <p class="etiket acik sahne-ust"><span class="canli-nokta" aria-hidden="true"></span><span class="hafta-gun">${C.kacis(s.hAd)} · ${C.kacis(s.tarihGun)}</span>${s.hava ? `<span class="hap-n" aria-hidden="true">·</span><span class="hava">${C.kacis(s.hava)}</span>` : ''}</p>
        <h1 class="sahne-baslik"><span class="sahne-yazi">${C.kacis(C.buyuk(s.gun))}</span><span class="sahne-ince">${C.kacis(s.rakip)} ${s.icSaha ? "sahana geliyor" : "seni bekliyor"}</span></h1>${C.onem(v) ? `<p class="sahne-onem">${C.onem(v)}</p>` : ""}
        <div class="geri-sayim" role="note">
          <span class="gs-simge" aria-hidden="true">${C.simge.saat}</span><span class="etiket gs-etiket">Maç</span><b class="gs-deger gs-yazi">sen başlatınca</b>
        </div>
      </div>` : v.sezonSonu ? `
      <div class="esles-arma tek" aria-hidden="true"><img src="${C.arma(biz.id)}" alt=""></div>
      <div class="sahne-alt-blok">
        <p class="etiket acik sahne-ust">${C.kacis(v._uretim.sezon)} sezonu bitti</p>
        <h1 class="sahne-baslik"><span class="sahne-yazi">${biz.sira === 1 ? "ŞAMPİYONSUN" : `${biz.sira}. BİTİRDİN`}</span><span class="sahne-ince">${biz.puan} puan, ${biz.G} galibiyet</span></h1>
        <p class="sahne-onem">Yönetimin hedefi: ${C.kacis(v.hedefler.ad || "veri yok")}</p>
      </div>` : `<div class="sahne-alt-blok"><h1 class="sahne-baslik"><span class="sahne-yazi">MAÇ YOK</span></h1></div>`;

    if (!(await dlm())) return;
     
    yolKur(v);
    document.documentElement.style.setProperty("--yol-h", document.getElementById("yol").offsetHeight + "px");

     
    const haftaSay = v.haftaSay, oynanan = biz.O, basladi = C.ligBasladi(v);
    document.getElementById("hedef").innerHTML = `
      <div class="bolum-bas hedef-bas"><span class="etiket">Sezon hedefi · yönetim</span><b class="hedef-ad">${v.hedefler.ad ? C.kacis(C.buyuk(v.hedefler.ad.charAt(0)) + v.hedefler.ad.slice(1)) : "veri yok"}</b></div>
      <div class="serit" role="img" aria-label="Sezon yolu: ${haftaSay} haftanın ${oynanan} haftası oynandı">${biz.sezonYolu.map((r, i) => `<span class="serit-h${r ? " " + r : ""}${s && i === s.h - 1 ? " sira" : ""}"></span>`).join("")}</div>
      <p class="e13 ince hedef-alt">${basladi ? `${oynanan} maçta <b class="beyaz">${biz.puan} puan</b> · ${biz.sira}. sıra · ${haftaSay - oynanan > 0 ? `${haftaSay - oynanan} maç kaldı` : "lig bitti"}` : `<b class="beyaz">Lig başlıyor</b> · ${haftaSay} maç var`}</p>
      <p class="e13 ince hedef-alt">Sezon başında kadro gücüne göre beklenen sıra: ${v.hedefler.beklenenSira != null ? v.hedefler.beklenenSira + "." : "veri yok"}</p>
      ${s ? `<div class="esles hedef-esles">
        <div class="esles-satir"><img src="${C.arma(biz.id)}" alt=""><b>${C.kacis(biz.ad)}</b><span class="e13">${basladi ? `${biz.sira}. sıra · ` : ""}güç ${biz.ilk11GucYazi}</span></div>
        ${biz.gucKisa ? `<p class="e13 ince guc-neden">${C.kacis(biz.gucKisa)}</p>` : ""}
        <div class="esles-satir"><img src="${C.arma(s.rakipId)}" alt=""><b>${C.kacis(s.rakip)}</b><span class="e13">${basladi ? `${s.rakipSira}. sıra · ` : ""}güç ${C.fmt(s.rakipIlk11Guc)}</span></div>
      </div>` : ""}`;

     
    if (!(await dlm())) return;
    const gk = v.haberler.gelenKutusu, kasaMsj = gk.find((m) => m.tur === "kasa");
    const oynamaz = v.kadro.liste.filter((p) => p.sakat > 0).sort((a, b) => a.sakat - b.sakat);
    const sm = v.sonMac;
    document.getElementById("kulup").innerHTML = `
      <div class="bolum-bas"><span class="etiket">Kulüp · gelen kutusu</span><span class="etiket">${gk.length} mesaj</span></div>
      <div class="cizgili">
        ${sm ? `<a class="satir dokunur" href="mac.html?hal=son"><span class="satir-simge">${C.simge.duduk}</span><span class="satir-orta"><span class="satir-ad">Son maç · ${C.kacis(sm.ev)} ${sm.evGol}–${sm.depGol} ${C.kacis(sm.dep)}</span><span class="satir-alt e13">${sm.etiket ? C.kacis(sm.etiket) : `${sm.hafta}. hafta`} · ${sm.bizEvMi ? "iç saha" : "dış saha"} · maç raporu</span></span><span class="ok-k">${C.simge.ileri}</span></a>` : ""}
        ${v.pazar.karar ? `<a class="satir dokunur" href="transfer.html#karar"><span class="satir-simge uyari-yazi">${C.simge.degis}</span><span class="satir-orta"><span class="satir-ad">${v.pazar.karar === 1 ? "Transfer kararı bekliyor" : `${v.pazar.karar} transfer kararı bekliyor`}</span><span class="satir-alt e13">${C.kacis(v.pazar.ilk)}</span></span><span class="ok-k">${C.simge.ileri}</span></a>` : ""}
        <a class="satir dokunur" href="transfer.html"><span class="satir-simge">${C.simge.kasa}</span><span class="satir-orta"><span class="satir-ad">Kasa ${C.kacis(biz.kasaYazi)}</span><span class="satir-alt e13">${kasaMsj ? C.kacis(C.kasaKisa(kasaMsj.metin)) : "kasa raporu yok"}</span></span><span class="ok-k">${C.simge.ileri}</span></a>
        <a class="satir dokunur" href="kadro.html${oynamaz.length ? "#oynayamaz" : ""}"><span class="satir-simge${oynamaz.length ? " uyari-yazi" : ""}">${C.simge.saglik}</span><span class="satir-orta"><span class="satir-ad">${oynamaz.length ? `${oynamaz.length} oyuncu oynayamaz` : "Herkes oynayabilir"} · ${C.kacis(C.takimHal(v.moral.ad))}</span>${oynamaz.length ? `<span class="satir-alt e13">${oynamaz.slice(-2).reverse().map((p) => `${C.kacis(C.soyad(p.ad))} ${p.ceza > 0 ? `${p.ceza} maç cezalı` : `${p.sakat} hafta ${p.hasta ? "hasta" : "sakat"}`}`).join(" · ")}${oynamaz.length > 2 ? ` · ${oynamaz.length - 2} oyuncu daha` : ""}</span>` : ""}<span class="satir-alt e13">${moralNeden(v)}</span></span><span class="ok-k">${C.simge.ileri}</span></a>
        ${v.asama === "hazirlik" && !v.sezonSonu ? `<button class="satir dokunur" type="button" data-kulup="risk"><span class="satir-simge">${C.simge.saglik}</span><span class="satir-orta"><span class="satir-ad">Sakatlık riski</span><span class="satir-alt e13">Bu maçta kim risk altında, kim dinlensin</span></span><span class="ok-k">${C.simge.ileri}</span></button>` : ""}
        ${C.formaOdasi ? `<a class="satir dokunur" href="forma.html"><img class="satir-forma" src="${C.formaUrl(biz.id)}" alt=""><span class="satir-orta"><span class="satir-ad">Forma Odası</span><span class="satir-alt e13">Formalara bak, beğendiğini takımına giydir</span></span><span class="ok-k">${C.simge.ileri}</span></a>` : ""}
        <button class="satir dokunur" type="button" data-kulup="soyunma"><span class="satir-simge">${C.simge.yildiz}</span><span class="satir-orta"><span class="satir-ad">Soyunma odası</span><span class="satir-alt e13">Kaptan, liderler, huzursuz oyuncular</span></span><span class="ok-k">${C.simge.ileri}</span></button>
        <button class="satir dokunur gk-ac" type="button" aria-expanded="false"><span class="satir-simge">${C.simge.mesaj}</span><span class="satir-orta"><span class="satir-ad">Gelen kutusu</span><span class="satir-alt e13">${gk.length} mesaj · haftanın olayları</span></span><span class="ok-k">${C.simge.asagi}</span></button>
        <div class="gk-liste gizli">${gk.map((m) => `<div class="gk-satir"><span class="etiket">${C.kacis(m.kim || m.tur)}</span><span>${C.kacis(C.eksi(m.baslik))}</span>${m.metin ? `<span class="e13 ince">${C.kacis(C.eksi(m.metin))}</span>` : ""}</div>`).join("")}</div>
      </div>`;
    const gkAc = document.querySelector(".gk-ac"), gkL = document.querySelector(".gk-liste");
    gkAc.addEventListener("click", () => {
      const ac = gkL.classList.toggle("gizli") === false;
      gkAc.setAttribute("aria-expanded", String(ac));
      gkAc.querySelector(".ok-k").style.transform = ac ? "rotate(180deg)" : "";
    });

    if (!(await dlm())) return;
    if (C.merkezPanel) { C.merkezPanel(v); C.panelYerles(); }
    if (!(await dlm())) return;
    anaGuncelle(v);
    C.hazir();
    if (hedefAdim) setTimeout(() => { const id = String(hedefAdim).replace("adim-", ""); if (!yalnizGit && (id === "basin" || id === "antrenman")) adimAc(v, id); else adimaGit("adim-" + id); }, 350);
  };

   
  let acikAdim = null;
  function adimlarKur(v) {
    if (v.asama === "canli") return [{ id: "canli", no: 1, tur: "Canlı", baslik: "Maç sürüyor", bilgi: true, cevap: v.canli ? v.canli.yazi : "" }];
    if (v.asama === "bitti") return [{ id: "son", no: 1, tur: "Maç sonu", baslik: "Sonucu gör, sonraki haftaya geç", bilgi: true }];
    if (v.sezonSonu) { const z = v.sezonSonu, T = (id, tur, baslik) => ({ id, no: 1, tur, baslik, bilgi: true, bitti: true });
      return [T("sz-lig", "Lig şampiyonu", `${z.sampiyon} · ${z.sampiyonPuan} puan`), z.kupa ? T("sz-kupa", "Sezon sonu kupası", z.kupa) : null, z.golcu ? T("sz-gol", "Takımının golcüsü", `${z.golcu.ad} · ${z.golcu.gol} gol`) : null].filter(Boolean); }
    const acik = v.kararlar.acik, ant = v.antrenman;
    const ilk11 = v.biz.ilk11.map((y) => v.kadro.liste.find((p) => p.id === y.oyuncuId)).filter(Boolean);
     
    const yorgun = ilk11.filter((p) => p.kondHam < 70).sort((a, b) => a.kondHam - b.kondHam).slice(0, 2);
    const dizilis = String(v.biz.taktik).split(" · ")[0];
    const L = [];
    L.push(acik ? { id: "basin", no: 1, tur: acik.tur, basinMi: acik.basinMi, baslik: acik.baslik, metin: acik.metin, sec: acik.sec, bitti: acik.cevap != null, cevap: acik.cevap }
      : { id: "basin", no: 1, tur: "Basın", baslik: "Bu hafta soru yok", bilgi: true });
    L.push(ant.acik ? { id: "antrenman", no: 2, tur: "Antrenman", baslik: "Bu haftanın antrenmanı", metin: "Haftada tek karar.", onizleme: true,
        sec: ant.secenekler.map((x) => x.ad), dilim: true, bitti: ant.sec != null, cevap: ant.secAd,
        not: yorgun.length ? `İlk 11’de yorgun: ${yorgun.map((p) => `${C.soyad(p.ad)} (kondisyon ${p.kondisyon})`).join(" ve ")}.` : "" }
      : { id: "antrenman", no: 2, tur: "Antrenman", baslik: "Antrenman bu hafta kapalı", bilgi: true });
    L.push({ id: "onu", no: 3, tur: "Maç önü", baslik: `${dizilis} hazır`, bilgi: true });
    return L;
  }
  function yolKur(v) {
    const adimlar = adimlarKur(v);
    const sira = adimlar.find((a) => !a.bilgi && !a.bitti && !a.kacti);
    const el = document.getElementById("yol");
    el.innerHTML = `<div class="bolum-bas"><span class="etiket">${v.sezonSonu ? "Sezonun özeti" : "Maça giden yol"}</span></div>
      <ol class="adimlar">${adimlar.map((a) => {
        if (a.kacti && a.id === acikAdim) acikAdim = null;
        const durumS = a.bitti ? "bitti" : a.kacti ? "kacti" : a === sira ? "simdi" : a.bilgi ? "bilgi" : "bekliyor";
        const ac = a.id === acikAdim && !a.bilgi && !a.kacti;
        let govde = "";
        if (ac) {
           
          const on = a.onizleme && C.antrenmanOnizleme ? C.antrenmanOnizleme() : null;
          const metin = on ? `${a.metin} İlk 11 kondisyonu %${Math.round(on.k0)}.` : a.metin, notlar = on ? on.notlar : a.notlar;
          govde = `<div class="adim-govde" id="adim-govde-${a.id}"><p class="ince adim-metin">${C.kacis(metin)}</p>` + (a.dilim
            ? `<div class="dilim" role="group" aria-label="${C.kacis(a.baslik)}">${a.sec.map((x, i) => `<button type="button" data-sec="${i}" aria-pressed="${a.cevap === x}">${C.kacis(x)}</button>`).join("")}</div>`
            : `<div class="secenekler" role="group" aria-label="${C.kacis(a.baslik)}">${a.sec.map((x, i) => `<button class="secenek" type="button" data-sec="${i}" aria-pressed="${a.cevap === x}"><span class="nokta"></span>${C.kacis(x)}</button>`).join("")}</div>`)
            + (notlar ? notlar.map((n, i) => `<p class="e13 ince adim-secnot"><b class="beyaz">${C.kacis(a.sec[i])}:</b> ${C.kacis(n)}</p>`).join("") : "")
            + (a.not ? `<p class="yardimci e13 adim-not"><span class="etiket">Yardımcı</span><span>${C.kacis(a.not)}</span></p>` : "") + `</div>`;
        }
        const sag = a.kacti ? `<span class="adim-cevap e13 uyari-yazi">süre doldu</span>`
          : a.bilgi ? (a.cevap ? `<span class="adim-cevap e13">${C.kacis(a.cevap)}</span>` : "")
          : a.bitti && !ac ? `<span class="adim-cevap e13">${C.kacis(a.cevap)}</span>` : `<span class="ok-k${ac ? " acik" : ""}">${C.simge.asagi}</span>`;
        const tag = a.bilgi || a.kacti ? "div" : "button";
        return `<li class="adim ${durumS}${ac ? " acik" : ""}" id="adim-${a.id}">
          <${tag} class="adim-bas" ${tag === "button" ? `type="button" data-adim="${a.id}" aria-expanded="${ac}" aria-controls="adim-govde-${a.id}"` : ""}>
            <span class="adim-no" aria-hidden="true">${a.bitti ? C.simge.tik : a.no}</span>
            <span class="adim-yazi"><span class="etiket">${C.kacis(a.tur)}</span><span class="adim-baslik">${C.kacis(a.baslik)}</span></span>${sag}
          </${tag}>${govde}</li>`;
      }).join("")}</ol>`;
    el.querySelectorAll("[data-sec]").forEach((b) => b.addEventListener("click", () => {
      const li = b.closest(".adim"), id = li.id.replace("adim-", ""), i = Number(b.dataset.sec);
      const a = adimlar.find((x) => x.id === id); if (!a || a.bitti) return;
      if (id === "antrenman" && v.antrenman.secenekler[i] && v.antrenman.secenekler[i].kod === "gelisim") { C.kulupIci.gelisim(); return; }
      li.querySelectorAll("[data-sec]").forEach((x) => { x.setAttribute("aria-pressed", String(x === b)); x.disabled = true; });
      if (id === "basin") {
        const r = C.eylem.basin(i);
        if (!r) C.bildir("Karar verilemedi", "Bu soru artık açık değil.");
        else { const d = r.moral1 - r.moral0; C.bildir(a.basinMi ? "Basına cevap verildi" : "Karar verildi", `${r.cevap}.${r.ozet.length ? " " + r.ozet.join(" · ") + "." : ""}${Math.abs(d) >= 0.05 ? ` Takım morali ${d > 0 ? "+" : "−"}${C.fmt(Math.abs(d))}.` : ""}`, 4200); }
      } else if (id === "antrenman") {
        const kod = v.antrenman.secenekler[i] && v.antrenman.secenekler[i].kod, r = kod ? C.eylem.antrenman(kod) : null;
        C.bildir(r === null ? "Antrenman seçilemedi" : "Antrenman seçildi", r === null ? "Antrenman bu hafta kapalı." : kod === "dinlenme" ? "Takım bu hafta dinlenecek." : "Takım hafta boyunca maça hazırlanacak.");
      }
       
      setTimeout(() => { acikAdim = null; const sonraki = id === "basin" ? "antrenman" : "onu"; C.merkez(sonraki, true).catch(C.hata); }, 420);
    }));
    el.querySelectorAll("[data-adim]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.adim;
      if (acikAdim === id) { acikAdim = null; yolKur(v); anaGuncelle(v); return; }
      adimAc(v, id);
    }));
  }
  function adimAc(v, id) {
     
    if (id === "basin" && v.kararlar.acik && v.kararlar.acik.basinMi && C.basin && (!navigator.userActivation || navigator.userActivation.hasBeenActive) && C.basin.ac()) return;
    acikAdim = id; yolKur(v); anaGuncelle(v);
    const li = document.getElementById("adim-" + id);
    if (!li) return;
    li.classList.remove("parla"); void li.offsetWidth; li.classList.add("parla");
    requestAnimationFrame(() => {
      const r = li.getBoundingClientRect(), alt = innerHeight - 112;
      if (r.bottom > alt || r.top < 64) window.scrollTo({ top: Math.max(0, scrollY + r.top - Math.max(72, alt - r.height)), behavior: "smooth" });
    });
  }
  function adimaGit(hedefId) {
    const li = document.getElementById(hedefId) || document.querySelector(".adim.simdi");
    if (!li) return;
    const r = li.getBoundingClientRect();
    if (r.top < 64 || r.bottom > innerHeight - 120) window.scrollTo({ top: scrollY + r.top - 160, behavior: "smooth" });
    li.classList.remove("parla"); void li.offsetWidth; li.classList.add("parla");
  }

  function anaGuncelle(v) {
    const a = C.haftaAdimi(v);
    const merkezde = document.body.dataset.sayfa === "merkez";
    const acikta = merkezde && acikAdim === a.kod;
    const anaB = C.anaKur(a.kod === "sezon" && !merkezde ? "Sezon özeti" : a.ad, acikta ? "Yukarıdaki seçeneklerden birine dokun" : a.kod === "sezon" && !merkezde ? "Sonuçlar ve yeni sezon" : a.alt, (e, b) => {
      if (a.kod === "sezon" && merkezde) { b.disabled = true; b.classList.add("gidiyor"); b.querySelector(".ana-ad").textContent = "Yeni sezon hazırlanıyor"; b.querySelector(".ana-alt").textContent = "Kadrolar ve fikstür yenileniyor"; setTimeout(() => C.eylem.yeniSezon(), 60); return; }
      if (a.kod === "mac" || a.kod === "canli" || a.kod === "son" || a.kod === "yok" || a.kod === "transfer") { b.classList.add("gidiyor"); setTimeout(() => C.git(a.url), 160); return; }
      if (!merkezde) { C.git(a.url); return; }
      if (acikAdim !== a.kod) { adimAc(v, a.kod); return; }
      adimAc(v, a.kod);
      b.classList.remove("titre"); void b.offsetWidth; b.classList.add("titre");
      C.bildir("Önce bu karar", a.kod === "basin" ? `${a.basinMi ? "Basın soruyor: cevaplardan" : "Karar bekliyor: seçeneklerden"} birine dokun. Karar hızlı basışla geçilmez.` : "Antrenman: seçeneklerden birine dokun.");
    });
    if (a.kod === "canli") anaB.dataset.canli = "1";  
  }
  C.anaGuncelle = anaGuncelle;

   
  C.lig = async () => {
    const v = await C.veri();
    C.vurguKur(v.biz.renkler[0]);
    const dlm = C.dilim(document.getElementById("tablo"));
    C.ustKur("lig", v);
    if (!(await dlm())) return;
    const tablo = v.tablo.liste, biz = v.biz, oyn = tablo[0].O, haftaSay = (tablo.length - 1) * 2;
     
    const basla = C.ligBasladi(v), bi = tablo.findIndex((t) => t.id === biz.id), yk = tablo[bi - 1] || tablo[bi + 1], pf = Math.abs(yk.P - tablo[bi].P), kalan = haftaSay - tablo[bi].O;
    document.getElementById("lig-bas").innerHTML = `<div class="lg-ozet"><button type="button" id="lg-ben" aria-label="${basla ? `${tablo[bi].sira}. sıradasın. ` : ""}Tabloda kendi satırına git"><b>${basla ? `${tablo[bi].sira}.` : "–"}</b><span>sıran</span></button>${basla ? `<button type="button" class="lg-yakin" data-takim="${yk.id}"><b>${pf ? `${pf} puan ${bi ? "geridesin" : "öndesin"}` : "Puanlar eşit"}</b><span>${yk.sira}. ${C.kacis(yk.ad)}</span></button>` : `<div class="lg-yakin"><b>Lig başlıyor</b><span>${tablo.length} takım</span></div>`}<div><b>${kalan > 0 ? `${kalan} maç` : "Bitti"}</b><span>${kalan > 0 ? "kaldı" : C.kacis(v._uretim.sezon)}</span></div></div>
      <div class="lg-sec" role="group" aria-label="Lig görünümü">
        <button type="button" data-gor="puan" aria-pressed="true">Puan</button>
        <button type="button" data-gor="mac" aria-pressed="false">Maçlar</button>
        <button type="button" data-gor="iyi" aria-pressed="false">En iyiler</button></div>`;
     
    let hafta = 0;
    const haftaBar = (ad, en, son) => `<div class="hafta-bar"><button type="button" data-hf="-1" aria-label="Önceki hafta"${hafta <= en ? " disabled" : ""}>‹</button><b>${ad}</b><button type="button" data-hf="1" aria-label="Sonraki hafta"${hafta >= son ? " disabled" : ""}>›</button></div>`;
    const maclarHtml = () => { const s0 = C.haftaMaclari(1); if (!hafta) hafta = Math.min(s0.toplam, v.siradaki && v.siradaki.h >= 1 ? v.siradaki.h : Math.max(1, s0.son)); hafta = Math.max(1, Math.min(s0.toplam, hafta)); const s = C.haftaMaclari(hafta);
      return `${haftaBar(`${hafta}. hafta`, 1, s.toplam)}<ol class="t-liste hafta-mac">${s.maclar.map((m) => `<li class="hm${m.ben ? " ben" : ""}"><span class="hm-ev">${C.kacis(m.evAd)}<img src="${C.arma(m.ev)}" alt=""></span><b class="hm-skor${m.skor ? "" : " yok"}">${m.skor ? `${m.skor[0]}–${m.skor[1]}` : "–"}</b><span class="hm-dep"><img src="${C.arma(m.dep)}" alt="">${C.kacis(m.depAd)}</span></li>`).join("")}</ol>${s.maclar.some((m) => m.skor) ? "" : `<p class="e13 ince hm-not">Bu hafta daha oynanmadı.</p>`}`; };
    const iyilerHtml = () => { const son = C.haftaMaclari(1).son; if (!son) return `<p class="ince hm-not">İlk hafta oynanınca haftanın en iyileri burada görünür.</p>`; hafta = Math.max(1, Math.min(son, hafta || son)); const G = C.haftaEnIyi(hafta), S = C.sezonEnIyi(10);
      const ek = (x) => [x.gol ? `${x.gol} gol` : "", x.asist ? `${x.asist} asist` : ""].filter(Boolean).join(" · ");
      return `<div class="iy-11">${haftaBar(`${hafta}. haftanın 11’i`, 1, son)}<div class="h11">${G.map((L) => `<div class="h11-hat">${L.map((x) => `<button type="button" data-oy="${x.id}" class="h11-k${x.ben ? " ben" : ""}"><span class="h11-f">${C.yuz(x.p) || `<img src="${C.formaUrl(x.ki, x.mevki === "KL" ? "kl" : undefined)}" alt="">`}<b>${x.puan}</b></span><span class="h11-ad">${C.kacis(C.soyad(x.ad))}</span><span class="e13 ince">${ek(x) || C.kacis(x.takim)}</span></button>`).join("")}</div>`).join("")}</div></div>
        <div class="iy-sz"><div class="bolum-bas h11-bas"><span class="etiket">Sezonun en iyileri</span><span class="etiket">maç puanı ortalaması</span></div>
        <ol class="t-liste en-iyi">${S.map((x, i) => `<li class="t-satir yuzlu${x.ben ? " ben" : ""}"><span class="sira sayi">${i + 1}</span>${C.yuz(x.p) || `<img class="t-arma" src="${C.formaUrl(x.ki, x.mevki === "KL" ? "kl" : undefined)}" alt="">`}<button type="button" class="t-ad" data-oy="${x.id}">${C.kacis(x.ad)}<span class="e13 ince iyi-alt">${C.kacis(x.takim)}${ek(x) ? " · " + ek(x) : ""}</span></button><img class="iyi-arma" src="${C.arma(x.ki)}" alt=""><span class="sut kalin">${x.puan}</span></li>`).join("")}</ol></div>`; };
     
    const acKur = (kok) => { kok.querySelectorAll("[data-takim]").forEach((b) => b.addEventListener("click", () => C.takimAc && C.takimAc(+b.dataset.takim))); kok.querySelectorAll("[data-oy]").forEach((b) => b.addEventListener("click", () => C.oyuncuAc && C.oyuncuAc(b.dataset.oy))); };
    const ad3 = { G: "galibiyet", B: "beraberlik", M: "mağlubiyet" }, nok = (L) => L.map((r) => `<i class="nok ${r}" title="${ad3[r]}"></i>`).join("");
    const ciz = (gor) => {
      document.getElementById("c-ana").dataset.lg = gor;
      if (gor === "mac" || gor === "iyi") { const k = document.getElementById("tablo"); k.innerHTML = gor === "mac" ? maclarHtml() : iyilerHtml(); acKur(k); k.querySelectorAll("[data-hf]").forEach((b) => b.addEventListener("click", () => { const y = b.dataset.hf; hafta += Number(y); ciz(gor); const q = k.querySelector(`[data-hf="${y}"]`); if (q && !q.disabled) q.focus({ preventScroll: true }); })); return; }
      const genis = true;  
      const son0 = C.haftaMaclari(1), sirH = son0.son + 1, SR = new Map(); if (sirH <= son0.toplam) C.haftaMaclari(sirH).maclar.forEach((m) => { SR.set(m.ev, [m.dep, m.depAd, "iç saha"]); SR.set(m.dep, [m.ev, m.evAd, "dış saha"]); });
      const bas = `<span class="sut pc">O</span><span class="sut pc">G</span><span class="sut pc">B</span><span class="sut pc">M</span><span class="sut pc">A</span><span class="sut pc">Y</span><span class="sut g-av">AV</span><span class="sut g-p">P</span><span class="sut g-form">Son maçlar</span><span class="sut pc g-rakip">${SR.size ? "Sıradaki" : ""}</span>`;
      document.getElementById("tablo").innerHTML = `<div class="t-bas e13${genis ? " genis" : ""}" aria-hidden="true"><span class="sira">#</span><span class="t-ad">Takım</span>${bas}</div>
        <ol class="t-liste">${tablo.map((t, ti) => {
          const ben = t.id === biz.id;
          const sag = `<span class="sut pc">${t.O}</span><span class="sut pc">${t.G}</span><span class="sut pc">${t.B}</span><span class="sut pc">${t.M}</span><span class="sut pc">${t.AG}</span><span class="sut pc">${t.YG}</span><span class="sut g-av">${t.AV > 0 ? "+" : ""}${C.fmt(t.AV, 0)}</span><span class="sut kalin g-p">${t.P}</span><span class="sut g-form">${nok(t.form)}</span><span class="sut pc g-rakip">${SR.has(t.id) ? `<img src="${C.arma(SR.get(t.id)[0])}" alt="${C.kacis(SR.get(t.id)[1])}" title="${C.kacis(SR.get(t.id)[1])} · ${SR.get(t.id)[2]}">` : ""}</span>`;
          return `<li class="t-satir${genis ? " genis" : ""}${ben ? " ben" : Math.abs(ti - bi) <= 2 ? " cevre" : ""}${v.siradaki && t.id === v.siradaki.rakipId ? " rakip" : ""}">
            <span class="sira sayi">${C.ligBasladi(v) ? t.sira : "–"}</span><img class="t-arma" src="${C.arma(t.id)}" alt=""><button type="button" class="t-ad" data-takim="${t.id}" aria-label="${C.kacis(t.ad)}, ${C.ligBasladi(v) ? `${t.sira}. sırada, ` : ""}${t.P} puan${t.form.length ? `, son maçları ${t.form.map((r) => ad3[r]).join(", ")}` : ""}. Takım sayfasını aç">${C.kacis(t.ad)}${ben ? ` <span class="e13 vurgu-yazi">sen</span>` : ""}</button>${sag}</li>`;
        }).join("")}</ol><p class="e13 ince t-aciklama"><span class="pc">O oynadığı maç · G galibiyet · B beraberlik · M mağlubiyet · A attığı gol · Y yediği gol · </span>AV averaj (attığı eksi yediği) · P puan<span class="lg-nok-ac"><i class="nok G"></i> kazandı <i class="nok B"></i> berabere <i class="nok M"></i> kaybetti<span class="lg-yeni">En yeni maç sağdaki büyük işaret.</span></span></p>`;
      acKur(document.getElementById("tablo"));
    };
    if (!(await dlm())) return;
    ciz("puan");
    if (!(await dlm())) return;
    document.querySelectorAll("[data-gor]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("[data-gor]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const t = document.getElementById("tablo"); t.classList.remove("degis"); void t.offsetWidth; t.classList.add("degis");
      ciz(b.dataset.gor);
    }));
    acKur(document.getElementById("lig-bas"));
     
    document.getElementById("lg-ben").addEventListener("click", () => { const p = document.querySelector('[data-gor="puan"]'); if (p.getAttribute("aria-pressed") !== "true") p.click(); const y = document.querySelector("#tablo .t-satir.ben"); if (!y) return; y.style.position = "static";   y.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); y.style.position = ""; y.querySelector("button").focus({ preventScroll: true }); });
     
    document.getElementById("fikstur").innerHTML = `<div class="lg-on"><div class="bolum-bas"><span class="etiket">${!v.fikstur.liste.length ? "Lig bitti" : v.fikstur.liste.length === 1 ? "Son maçın" : `Önündeki ${v.fikstur.liste.length} maç`}</span></div>${v.fikstur.liste.length ? "" : `<p class="yardimci">Bu sezon ligde maçın kalmadı.</p>`}
      <div class="cizgili">${v.fikstur.liste.map((f, i) => `<button type="button" class="satir dokunur fik${i === 0 ? " ilk" : ""}" data-takim="${f.rakipId}">
        <img class="t-arma" src="${C.arma(f.rakipId)}" alt="">
        <span class="satir-orta"><span class="satir-ad">${C.kacis(f.rakip)}</span><span class="satir-alt e13"><span class="pc-h">${f.hafta}. hafta · </span>${C.kacis(f.gun).replace(/ ([^ ]+)$/, "<span class=gun-ad> $1</span>")} · ${f.icSaha ? "iç saha" : "dış saha"}</span></span>
        <span class="fik-sag"><b class="sayi-k">${C.ligBasladi(v) ? `${f.rakipSira}. sırada` : ""}</b><span class="e13 ince">güç ${C.fmt(f.rakipGuc)}</span></span></button>`).join("")}</div>
      ${(() => { const n = v.fikstur.liste.length, guclu = v.fikstur.liste.filter((f) => f.rakipGuc > biz.ilk11Guc).length;
        return !n ? "" : `<p class="yardimci e13 fik-not"><span class="etiket">Yardımcı</span><span>Senin ilk 11 gücün ${biz.ilk11GucYazi}. ${n === 1 ? `Sıradaki rakibin ${guclu ? "senden güçlü" : "senden güçlü değil"}` : !guclu ? `Önündeki ${n} rakibin hiçbiri senden güçlü değil` : `Önündeki ${n} rakibin ${guclu === n ? "hepsi" : `${guclu} tanesi`} senden güçlü`}.</span></p>`; })()}</div>`;
    if (!(await dlm())) return;
     
    document.getElementById("c-ana").classList.remove("yildizli"); if (C.sezonEnIyi && C.haftaMaclari(1).son) { const Y = C.sezonEnIyi(3); if (Y.length === 3) document.getElementById("c-ana").classList.add("yildizli"), document.getElementById("fikstur").insertAdjacentHTML("beforeend", `<div class="lg-yildiz"><div class="bolum-bas vit-bas"><span class="etiket">Sezonun yıldızları</span><span class="etiket">maç puanı</span></div>${C.vitrin(Y.map((x) => ({ p: x.p, ki: x.ki, ust: { yazi: x.puan, dugme: true }, alt: C.kacis(x.takim) })))}</div>`); }
    acKur(document.getElementById("fikstur"));
    if (!(await dlm())) return;
    C.anaGuncelle(v);
    C.hazir();
  };
})();
