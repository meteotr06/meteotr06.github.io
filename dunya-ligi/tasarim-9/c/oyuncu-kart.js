

(() => {
  "use strict";
  const C = window.C, k = C.kacis, M = () => window.CB.M;
  const tr = (n, d = 0) => Number(n).toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const say = (n, d = 0) => (n < 0 ? "−" : "") + tr(Math.abs(n), d);
  const sinir = (n) => Math.max(0, Math.min(100, n));
  C.trSayi = tr;
  C.numaraAl = (p) => (C._nolar && C._nolar.get(p.id)) || 0;

   
  const ULKE_TR = Object.fromEntries("Afghanistan=Afganistan|Antigua and Barbuda=Antigua ve Barbuda|Bahrain=Bahreyn|Bangladesh=Bangladeş|Bhutan=Butan|Bolivia=Bolivya|Botswana=Botsvana|Brunei Darussalam=Brunei|Cambodia=Kamboçya|Central African Republic=Orta Afrika Cumhuriyeti|Chad=Çad|Chinese Taipei=Çin Taypesi|Comoros=Komorlar|Costa Rica=Kosta Rika|Cuba=Küba|Czech Republic=Çekya|Dominican Republic=Dominik Cumhuriyeti|Eritrea=Eritre|Ethiopia=Etiyopya|Faroe Islands=Faroe Adaları|French Guiana=Fransız Guyanası|Gibraltar=Cebelitarık|Hongkong=Hong Kong|India=Hindistan|Indonesia=Endonezya|Korea, North=Kuzey Kore|Kyrgyzstan=Kırgızistan|Liechtenstein=Lihtenştayn|Macao=Makao|Madagascar=Madagaskar|Malawi=Malavi|Malaysia=Malezya|Maldives=Maldivler|Martinique=Martinik|Mauritania=Moritanya|Monaco=Monako|Mongolia=Moğolistan|New Caledonia=Yeni Kaledonya|New Zealand=Yeni Zelanda|Nicaragua=Nikaragua|Niger=Nijer|Oman=Umman|Palestine=Filistin|Papua New Guinea=Papua Yeni Gine|Philippines=Filipinler|Puerto Rico=Porto Riko|Rwanda=Ruanda|Sao Tome and Principe=Sao Tome ve Principe|Seychelles=Seyşeller|Singapore=Singapur|Somalia=Somali|Southern Sudan=Güney Sudan|St. Kitts & Nevis=Saint Kitts ve Nevis|St. Lucia=Saint Lucia|St. Vincent & Grenadinen=Saint Vincent ve Grenadinler|Tajikistan=Tacikistan|Tanzania=Tanzanya|Thailand=Tayland|Timor-Leste=Doğu Timor|Trinidad and Tobago=Trinidad ve Tobago|Turkmenistan=Türkmenistan|United Arab Emirates=Birleşik Arap Emirlikleri|Kuwait=Kuveyt|Namibia=Namibya|Djibouti=Cibuti|Cook Islands=Cook Adaları|Solomon Islands=Solomon Adaları|Cayman Islands=Cayman Adaları|Bahamas=Bahamalar|Dominica=Dominika|Northern Mariana Islands=Kuzey Mariana Adaları|British Virgin Islands=Britanya Virjin Adaları|Turks and Caicos Islands=Turks ve Caicos Adaları|American Samoa=Amerikan Samoası|Åland=Åland Adaları|Neukaledonien=Yeni Kaledonya".split("|").map((x) => x.split("=")));
  C.ulkeAd = (ad) => ULKE_TR[ad] || ad;
   
  const ULKE3 = { Avusturya: "AVS", Avustralya: "AVL", Slovakya: "SLK", Slovenya: "SLN", İskoçya: "İSK", İspanya: "İSP", İsveç: "İSÇ", İsviçre: "İSV", İsrail: "İSR", "Güney Afrika": "GAF", "Güney Kore": "GKO", "Güney Sudan": "GSU", "Kuzey İrlanda": "KİR", "Kuzey Makedonya": "KMA", "Kuzey Kore": "KKO", "Kongo DC": "DKO", "Demokratik Kongo": "DKO", "Yeni Zelanda": "YZE", "Yeni Kaledonya": "YKA", "Türkmenistan": "TKM", "Liberya": "LBR", "Belarus": "BLR", "Belize": "BLZ", "Fransız Guyanası": "FGU", "Porto Riko": "PRİ", "Nijer": "NJR", "Çin Taypesi": "TAY", "Guatemala": "GTM", "Kosta Rika": "KRİ", "Fildişi Sahili": "FİL", "Filipinler": "FLP", "Filistin": "FLS", "Ekvator Ginesi": "EGİ", "Kamboçya": "KMB", "Suriye": "SRY", "Gine-Bissau": "GBİ", "Malta": "MLT", "Malezya": "MLZ", "Malavi": "MLV", "Maldivler": "MLD", "Hong Kong": "HKO", "Burundi": "BRD", "Saint-Martin": "SMR", "Saint Lucia": "SLU", "Saint Kitts ve Nevis": "SKN", "Saint Vincent ve Grenadinler": "SVG", "Sint Maarten": "SMA", "Monako": "MNK", "Dominika": "DMK", "Tayland": "TYL", "Samoa": "SAM", "Amerikan Samoası": "ASA" };
  C.ulkeKisa = (ad0) => { const ad = C.ulkeAd(ad0); return ULKE3[ad] || String(ad || "").replace(/[^\p{L}]/gu, "").slice(0, 3).toLocaleUpperCase("tr-TR"); };

  

  let yukB = { an: "" };
  const yukDefteri = () => {
    const l = M()._ic && M()._ic.lig && M()._ic.lig(); if (!l || !Array.isArray(l.sonuclar)) return null;
    const an = [l.kurulus, l.sezon, l.oynananHafta].join("|"); if (yukB.an === an) return yukB;
    const son = Number(l.oynananHafta) || 0, m = new Map();
    l.sonuclar.forEach((s) => { if (s.hafta <= son - 3 || s.hafta > son) return; for (const dk of [s.evDakika, s.depDakika]) for (const id in dk || {}) m.set(id, (m.get(id) || 0) + (Number(dk[id]) || 0)); });
    return (yukB = { an, m, n: Math.min(3, son) });
  };
  const yukOku = (id) => { const y = yukDefteri(); if (!y || !y.n) return null; const dk = y.m.get(id) || 0, o = dk / (y.n * 90); return { dk, n: y.n, ad: o >= .75 ? "Ağır" : o >= 1 / 3 ? "Orta" : "Hafif", b: o >= .75 ? 3 : o >= 1 / 3 ? 2 : 1 }; };

   
  C.oyuncuOku = (p, yuvalar) => {
    const m = M(), d = m.durum(p), L = m.macPuanlari(p.id), o = m.sezonPuani(p.id), biz = p.ki === m.S.biz, xi = biz ? yuvalar || m.bizXI() : [], y = xi.find((s) => s.p && s.p.id === p.id), son = L.slice(-5);
    return { p, d, biz, yuva: y ? y.slot : null, k: y ? y.k : 1, bugun: m.anlik(p), yerinde: y ? Math.round(m.anlikHam(p) * y.k) : m.anlik(p), taban: p.reyting,
      puanlar: L, son5: son.length ? Math.round(son.reduce((t, x) => t + x.v, 0) / son.length * 100) / 100 : null, sezon: o ? o.ort : null, puanMac: o ? o.n : 0, yuk: yukOku(p.id) };
  };

   
  const KALP = "M12 20.3 4.2 12.6a5 5 0 0 1 0-7.1 5 5 0 0 1 7.1 0l.7.7.7-.7a5 5 0 0 1 7.1 0 5 5 0 0 1 0 7.1z";
  const kondRenk = (n) => (n >= 85 ? "iyi" : n >= 70 ? "orta" : "az"), moralRenk = (n) => (n >= 70 ? "iyi" : n >= 52 ? "orta" : "az");
  const H = C.tabloHucre = {
    kalp: (n) => `<span class="oz-kalp ${kondRenk(n)}" style="--d:${sinir(n).toFixed(1)}%" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${KALP}"/></svg><svg viewBox="0 0 24 24"><path d="${KALP}"/></svg></span>`,
    ritim: (n) => `<span class="oz-cubuk ${kondRenk(n)}" aria-hidden="true"><i style="width:${sinir(n).toFixed(1)}%"></i></span>`,
    moral: (n) => `<span class="oz-ok ${moralRenk(n)}" aria-hidden="true"><svg viewBox="0 0 24 24" style="transform:rotate(${(90 - sinir(n) * 1.8).toFixed(0)}deg)"><path d="M5 12h12M12.5 6.8 17.8 12l-5.3 5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`,
     
    cizgi: (L) => { const S = L.slice(-10); if (!S.length) return ""; const y = (v) => (21 - (Math.max(4, Math.min(9, v)) - 4) / 5 * 18).toFixed(1), x = (i) => (S.length < 2 ? 37 : 3 + i * 70 / (S.length - 1)).toFixed(1), son = S.slice(-5), iyi = son.reduce((t, q) => t + q.v, 0) / son.length >= 7;
      return `<svg class="oz-cizgi${iyi ? " iyi" : ""}" viewBox="0 0 76 24" aria-hidden="true"><path class="orta" d="M3 ${y(6.5)}H73"/>${S.length > 1 ? `<path d="M${S.map((q, i) => `${x(i)} ${y(q.v)}`).join("L")}"/>` : ""}<circle cx="${x(S.length - 1)}" cy="${y(S[S.length - 1].v)}" r="2.4"/></svg>`; },
  };
  C.yokYazi = (d) => (d.ceza > 0 ? `${d.ceza} maç cezalı` : `${d.sakat} hafta ${d.hasta ? "hasta" : "sakat"}`);

   
  const KIS = [["hirs", "Hırs"], ["sadakat", "Sadakat"], ["profesyonellik", "Profesyonellik"], ["mizac", "Mizaç"]];
  const kisilik = (p) => { const m = M(), n = m.karakter ? m.karakter(p) : null; return n ? { n, et: m.kisilikEtiketleri(n), kay: m.kisilikKaynagi ? m.kisilikKaynagi(p) : null } : null; };
  C.kisilikYazi = (id) => { const p = M().OYUNCU.get(id), x = p && kisilik(p); return x ? (x.et.length ? x.et.map((e) => e.ad).join(", ") : "Belirgin bir huyu yok") : ""; };
  const etiketler = (x) => `<p class="ok-etiketler">${x.et.length ? x.et.map((e) => `<span class="${e.olumsuz ? "olumsuz" : "olumlu"}">${k(e.ad)}</span>`).join("") : "<span>Belirgin bir huyu yok</span>"}</p>`;
  const seviye = (n) => (n >= 16 ? "çok yüksek" : n >= 13 ? "yüksek" : n >= 8 ? "orta" : n >= 5 ? "düşük" : "çok düşük");
  const kisilikHtml = (p) => {
    const x = kisilik(p); if (!x) return '<p class="ince">Kişilik: veri yok</p>'; const g = x.kay || {}, kart = g.mizac && g.mizac.kart, kar = g.sadakat && g.sadakat.kariyer;
    const neden = { mizac: kart ? `${kart[0]} sarı, ${kart[1]} kırmızı kart · ${kart[2]} maç` : "kart kayıtlarından", sadakat: kar ? `en uzun kaldığı kulüpte ${String(kar[1]).replace(".", ",")} yıl · ${kar[0]} kulüp` : "kariyer kayıtlarından", hirs: "gerçek kayıtlardan", profesyonellik: "gerçek kayıtlardan" };
    const bar = ([a, ad]) => `<div class="k-olcek" data-kis="${a}"><span class="k-olcek-bas"><span>${ad}${g[a] && neden[a] ? `<small>${k(neden[a])}</small>` : ""}</span><span><span class="e13 ince">${seviye(x.n[a])}</span><b>${x.n[a]}</b></span></span><span class="k-cubuk" aria-hidden="true"><i style="width:${x.n[a] * 5}%"></i></span></div>`;
    const ger = KIS.filter(([a]) => g[a]), oyun = KIS.filter(([a]) => !g[a]);
    return `${etiketler(x)}${ger.length ? `<div class="ok-grup" data-kaynak="gercek"><p class="etiket">Gerçek kayıtlardan</p>${ger.map(bar).join("")}</div>` : ""}${oyun.length ? `<div class="ok-grup" data-kaynak="oyun"><p class="etiket">Oyunun verdiği</p>${oyun.map(bar).join("")}</div>` : ""}<p class="e13 ince">Yirmi üzerinden. ${oyun.length ? "Oyunun verdikleri bu dünyadaki karakteridir, gerçek hayattan ölçülmedi. " : ""}Mizaç yükseldikçe daha çabuk parlar.</p>`;
  };

   
  const NIT = [["hucum", "Hücum"], ["orta", "Orta saha"], ["defans", "Savunma"], ["hiz", "Hız"], ["kaleci", "Kalecilik"]];
  C.NITELIK = NIT;
   
  const tarzEtki = (p, yuva) => { const f = C.tarzEtkisi || M().tarzEtkisi; if (typeof f !== "function") return []; let r = null; try { r = f(p, yuva); } catch (e) { console.warn(e); } const yaz = (x) => (typeof x === "string" ? x : x && (x.yazi || x.metin || x.ad) || ""); return (Array.isArray(r) ? r.map(yaz) : r && Array.isArray(r.satirlar) ? r.satirlar.map(yaz) : [yaz(r)]).filter(Boolean); };
  const ozellikHtml = (o) => {
    const p = o.p, t = M().tarz ? M().tarz(p, o.yuva) : null, e = t ? tarzEtki(p, o.yuva) : [], var_ = NIT.filter(([a]) => Number.isFinite(Number(p[a])));
    return `${t ? `<div class="ok-grup" data-kaynak="gercek"><p class="etiket">Oyun tarzı · gerçek kayıtlardan</p><p class="ok-tarz"><b>${k(t.ad)}</b><span class="ince">${k(t.kisa)}</span>${t.etkin ? "" : `<span class="uyari-yazi e13">${k(C.MEVKI[o.yuva] || "Bu")} olarak oynarken tarzı öne çıkmaz.</span>`}</p>${e.map((x) => `<p class="ok-etki"><span class="etiket">Maçta</span><span>${k(x)}</span></p>`).join("")}</div>` : ""}
      ${var_.length ? `<div class="ok-grup" data-kaynak="oyun"><p class="etiket">Nitelikler · oyunun verdiği</p>${var_.map(([a, ad]) => `<div class="k-olcek" data-nit="${a}"><span class="k-olcek-bas"><span>${ad}</span><b>${Math.round(p[a])}</b></span><span class="k-cubuk" aria-hidden="true"><i style="width:${sinir(p[a])}%"></i></span></div>`).join("")}<p class="e13 ince">Yüz üzerinden. Oyun bunları mevkisinden ve gücünden hesaplar; sahada ölçülmüş değildir.</p></div>` : ""}`;
  };

   
  let kapaniyor = 0;
  C.sayfaKat = (sinif, ad, html, bagla) => {
    const don = document.activeElement, el = document.createElement("div"); el.className = `k-kart-kutu kat ${sinif}`;
    const ciz = (h) => { const e = el.querySelector(".k-kart"), y = e ? e.scrollTop : 0; el.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart" role="dialog" aria-modal="true" aria-label="${k(ad)}">${h}</div>`; const yk = el.querySelector(".k-kart"); if (e) { yk.style.transition = "none"; yk.scrollTop = y; } C.kimlikleriBoya(el); bagla && bagla(el, kat); };
    const kat = { el, ciz, kapat: () => { if (el.dataset.git) return; el.dataset.git = "1"; el.classList.remove("acik"); const az = matchMedia("(prefers-reduced-motion: reduce)").matches; kapaniyor++; setTimeout(() => { el.remove(); kapaniyor--; if (don && don.isConnected) don.focus({ preventScroll: true }); }, az ? 0 : 220); } };
    el.addEventListener("click", (e) => { if (e.target.closest("[data-kapat]")) kat.kapat(); });
    el.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); kat.kapat(); return; }
      if (e.key !== "Tab") return; const L = [...el.querySelectorAll("button:not([disabled]), a[href]")].filter((x) => x.offsetParent); if (!L.length) return; const i = L.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && i === L.length - 1) { e.preventDefault(); L[0].focus(); } });
    ciz(html); document.body.appendChild(el); el.getBoundingClientRect(); el.classList.add("acik"); const kp = el.querySelector(".k-kapat"); if (kp) kp.focus({ preventScroll: true });
    return kat;
  };
  const kapatD = `<button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button>`;
  C.kapatDugme = kapatD;

   
   
  const formRenk = (n) => (n >= 62 ? "iyi" : n >= 42 ? "orta" : "az");
  const olcek = (ad, n, renk, soz) => `<div class="k-olcek"><span class="k-olcek-bas"><span class="e13 ince">${ad}</span><span>${soz ? `<span class="e13 ince">${k(soz)}</span>` : ""}<b>${Math.round(n)}</b></span></span><span class="k-cubuk" aria-hidden="true"><i class="${renk(n)}" style="width:${sinir(n)}%"></i></span></div>`;
  const RITIM = (n) => (n >= 95 ? "maça hazır" : n >= 80 ? "iyi" : n >= 60 ? "biraz paslı" : "maç eksiği var");
  const sezonHtml = (o) => {
    const { p, d } = o, S = o.puanlar.slice(-5), yz = [`${d.mac} maç`, d.gol || p.mevki !== "KL" ? `${d.gol} gol` : "", d.asist || p.mevki !== "KL" ? `${d.asist} asist` : ""].filter(Boolean).join(" · "), K = M().K;
    return `<div class="k-sezon"><p class="etiket">Bu sezon</p><p class="k-sezon-ust"><span>${d.mac ? yz : "Henüz maça çıkmadı"}</span>${o.sezon != null ? `<span class="k-ort"><b>${tr(o.sezon, 2)}</b><span class="e13 ince">ortalama puan</span></span>` : ""}</p>
      ${S.length ? `<ol class="k-puan" aria-label="Son maçlarının puanı">${S.map((x) => `<li aria-label="${x.h}. hafta, ${k(K[x.rk].ad)}: ${tr(x.v, 1)}"><img src="${C.arma(x.rk)}" alt=""><b class="${x.v >= 7 ? "iyi-yazi" : x.v < 6 ? "uyari-yazi" : ""}">${tr(x.v, 1)}</b></li>`).join("")}</ol>${o.puanMac < d.mac ? `<p class="e13 ince">${d.mac - o.puanMac} maçta çok kısa oynadı, puan verilmedi.</p>` : ""}` : ""}</div>`;
  };
  const sozHtml = (ds, sec) => { const u = ds.uzat, s = ds.sozlesme; if (!s) return ""; const uy = s.kalan <= 0 ? "Bu son sezonu: uzatmazsan sezon sonunda ayrılır." : s.kalan === 1 ? "Gelecek sezon son sezonu." : "";
    return `${uy ? `<p class="e13 ${s.kalan <= 0 ? "uyari-yazi" : "ince"} k-soz">${uy}${u && !u.olur ? ` ${k(C.yazi(u.sebep))}` : ""}</p>` : ""}${u && u.olur && u.secenek.length > 1 ? `<div class="dilim k-uzat" role="group" aria-label="Kaç sezon uzatılsın?">${u.secenek.map((x) => `<button type="button" data-sure="${x.sure}" aria-pressed="${x.sure === sec}">${x.sure} sezon</button>`).join("")}</div>` : ""}`; };
   
  const genc = (p) => !!(M().altyapidan && M().altyapidan(p.id));
  const hatiraHtml = (p) => { const L = M().hatira ? M().hatira(p.id).slice(0, 3) : []; return (genc(p) ? '<p class="k-durum">Altyapıdan çağrıldı. Eksiğin kapanınca altyapıya döner.</p>' : "") + (L.length ? `<div class="tr-ayni"><p class="etiket">Hatırladıkları</p><ol>${L.map((x) => `<li><span>${k(x.metin)}</span></li>`).join("")}</ol></div>` : ""); };
  const SEK = [["durum", "Durumu"], ["ozellik", "Özellikleri"], ["kisilik", "Kişiliği"]];
  const kartHtml = (id, sek, sure) => {
    const m = M(), p = m.OYUNCU.get(id), o = C.oyuncuOku(p), d = o.d, ds = C.oyuncuDosya(id), kulup = m.K[p.ki], no = C.numaraAl(p), x = kisilik(p);
    const S = o.biz && ds.uzat && ds.uzat.olur ? ds.uzat.secenek : [], uz = S.find((q) => q.sure === sure) || S[0], kl = p.mevki === "KL";
    const dgs = o.biz && m.degisim ? m.degisim(p) : null, dis = o.yuva && o.yerinde !== o.bugun;
    const yuz = C.yuz(p, "yuz-vit") || `<span class="yuz yuz-vit vit-forma"><img src="${C.formaUrl(p.ki, kl ? "kl" : undefined)}" alt=""></span>`, sy = C.Soyad(p.ad), on = p.ad.endsWith(C.soyad(p.ad)) ? p.ad.slice(0, -C.soyad(p.ad).length).trim() : "";
    const durumS = `${o.biz ? `<div class="k-olcekler">${olcek("Kondisyon", d.kond, kondRenk)}${olcek("Maç ritmi", d.kes, kondRenk, RITIM(d.kes))}${olcek("Moral", d.moral, moralRenk, m.moralAd(d.moral))}${olcek("Form", d.form, formRenk, m.formAd(d.form))}</div>${o.yuk ? `<p class="e13 ince ok-yuk">Maç yükü ${o.yuk.ad.toLocaleLowerCase("tr-TR")}: son ${o.yuk.n === 1 ? "maçta" : `${o.yuk.n} maçta`} ${o.yuk.dk} dakika oynadı.</p>` : ""}` : ""}
      ${sezonHtml(o)}${o.biz ? hatiraHtml(p) : ""}
      <dl class="tr-ozet">${o.biz && ds.sozlesme && !genc(p) ? `<div><dt>Sözleşmesi</dt><dd>${k(C.yazi(ds.sozlesme.yazi))}</dd></div>` : ""}<div><dt>Bugünkü bedeli</dt><dd>${k(C.yazi(ds.bedel))}</dd></div></dl>${o.biz ? sozHtml(ds, uz && uz.sure) : ""}`;
    const ik = [o.biz && !(d.sakat > 0 && !o.yuva) ? `<button type="button" data-tasi>${o.yuva ? "Yerini değiştir" : "Sahaya al"}</button>` : "", `<button type="button" data-kars>Karşılaştır</button>`].filter(Boolean);
    return { uz, html: `<div class="ok-bas" style="--kulup:${kulup.renk[0]}"><span class="ok-yuz">${yuz}</span><img class="ok-arma" src="${C.arma(p.ki)}" alt="${k(kulup.ad)}"><span class="ok-ad"><small>${k(on)}</small><b>${k(sy)}</b><span class="e13">${o.biz && no ? `${no} numara · ` : ""}${k(C.MEVKI[p.mevki] || p.mevki)} · ${p.yas} yaş · ${k(C.ulkeAd(m.ulke(p.ulke)))}<span data-fizik></span>${o.biz ? "" : ` · ${k(kulup.ad)}`}</span>${m.kurguMu && m.kurguMu(p) ? `<span class="e13 ince">${k(m.KURGU_YAZI)}</span>` : ""}</span>${kapatD}</div>
      <div class="k-kart-guc"><span><b data-alan="bugun">${o.yerinde}</b><span class="e13 ince">${o.yuva ? `bugün · ${k(C.kucuk(C.MEVKI[o.yuva]))} olarak` : "bugün"}</span></span>${dis ? `<span><b class="ince">${o.bugun}</b><span class="e13 ince">kendi mevkisinde</span></span>` : ""}<span><b class="ince" data-alan="taban">${o.taban}</b><span class="e13 ince">normal gücü</span></span></div>
      ${dgs && dgs.fark ? `<p class="e13 ince ok-degisim">Geçen maçtan beri <b class="${dgs.fark > 0 ? "iyi-yazi" : "uyari-yazi"}">${dgs.once} → ${dgs.simdi}</b></p>` : ""}
      ${d.sakat > 0 ? `<p class="k-durum uyari-yazi">Oynayamaz: ${C.yokYazi(d)}</p>` : ""}${x ? etiketler(x) : ""}
      <div class="dilim ok-sek" role="group" aria-label="Kart bölümleri">${SEK.map(([a, ad]) => `<button type="button" data-sek="${a}" aria-pressed="${a === sek}">${ad}</button>`).join("")}</div>
      <div class="ok-govde" data-bolum="${sek}">${sek === "durum" ? durumS : sek === "ozellik" ? ozellikHtml(o) : kisilikHtml(p).replace(/<p class="ok-etiketler">.*?<\/p>/, "")}</div>
      <div class="ok-alt"><div class="ok-ikincil">${ik.join("")}</div>${uz && sek === "durum" ? `<button class="ana" type="button" data-uzat><span class="ana-yazi"><span class="ana-ad">Sözleşmeyi uzat</span><span class="ana-alt">${uz.yaz} yazına kadar · haftalık ${k(uz.maas)}</span></span><span class="ana-ok">${C.simge.ileri}</span></button>` : ""}</div>` };
  };
  let acikKart = null;
  C.oyuncuAc = (id, bas) => {
    const p = M().OYUNCU.get(id); if (!p || !C.oyuncuDosya(id)) return null; if (acikKart && acikKart.el.isConnected && !acikKart.el.dataset.git) acikKart.kapat();
    let sek = bas || "durum", sure = null, uz = null; const uret = () => { const r = kartHtml(id, sek, sure); uz = r.uz; return r.html; };
    const kat = C.sayfaKat("oyuncu-kat", `Oyuncu kartı: ${p.ad}`, uret(), (el, kt) => {
      const yenile = (sec) => { kt.ciz(uret()); const q = el.querySelector(sec); if (q) q.focus({ preventScroll: true }); };
      el.querySelectorAll("[data-sek]").forEach((b) => b.addEventListener("click", () => { sek = b.dataset.sek; yenile(`[data-sek="${sek}"]`); }));
      el.querySelectorAll("[data-sure]").forEach((b) => b.addEventListener("click", () => { sure = +b.dataset.sure; yenile(`[data-sure="${sure}"]`); }));
      const fz = el.querySelector("[data-fizik]"); if (fz && C.fizik) C.fizik(id).then((y) => { if (y && fz.isConnected) fz.textContent = ` · ${y}`; });
      const ts = el.querySelector("[data-tasi]"), ks = el.querySelector("[data-kars]"), uzD = el.querySelector("[data-uzat]");
      if (ts) ts.addEventListener("click", () => { kt.kapat(); if (document.body.dataset.sayfa === "kadro" && C.kadroTasi) C.kadroTasi(id); else { C._tasiBekle = id; C.git("kadro.html"); } });
      if (ks) ks.addEventListener("click", () => { kt.kapat(); C.karsilastir(id); });
      if (uzD) uzD.addEventListener("click", () => { const r = C.sozlesmeUzat(id, uz.sure); if (r.tamam) C.bildir("Sözleşme uzadı", `${C.Soyad(p.ad)}: ${r.bitisYazi}, haftalık ${r.maasYazi}.`); else C.bildir("Uzatılamadı", C.yazi(r.sebep)); sure = null; yenile(".k-kapat"); });
    });
    acikKart = kat; return kat;
  };

   
  const kucukYuz = (p) => C.yuzNo(p, C.kimlikHtml(C.numaraAl(p) || "", C.forma(p.ki, p.mevki === "KL" ? "kl" : "ev")), C.numaraAl(p));
  const secHtml = (bas, atla, once) => { const m = M(), L = m.K[m.S.biz].kadro.filter((p) => p.id !== atla).sort((a, b) => (C.HAT[b.mevki] === once) - (C.HAT[a.mevki] === once) || m.anlik(b) - m.anlik(a));
    return `<div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">${bas}</span><span class="e13 ince">Bir oyuncuya dokun</span></span>${kapatD}</div><div class="cizgili">${L.map((p) => `<button type="button" class="satir dokunur" data-sec-oy="${p.id}">${kucukYuz(p)}<span class="satir-orta"><span class="satir-ad">${k(p.ad)}</span><span class="satir-alt e13">${k(C.MEVKI[p.mevki])} · ${p.yas} yaş</span></span><span class="guc"><b>${m.anlik(p)}</b><small>${p.reyting}</small></span></button>`).join("")}</div>`; };
  const karsHtml = (a, b) => {
    const A = C.oyuncuOku(a), B = C.oyuncuOku(b), biz2 = A.biz && B.biz, kl = a.mevki === "KL" || b.mevki === "KL";
    const S = [["Bugünkü güç", A.bugun, B.bugun, 0, 100], ["Normal güç", A.taban, B.taban, 0, 100], ["Yaş", a.yas, b.yas, 0, 0], ...NIT.filter(([n]) => n !== "kaleci" || kl).map(([n, ad]) => [ad, a[n], b[n], 0, 100]),
      ...(biz2 ? [["Kondisyon", A.d.kond, B.d.kond, 0, 100], ["Maç ritmi", A.d.kes, B.d.kes, 0, 100], ["Moral", A.d.moral, B.d.moral, 0, 100]] : []), ["Maç", A.d.mac, B.d.mac, 0, 0], ["Gol", A.d.gol, B.d.gol, 0, 0], ["Asist", A.d.asist, B.d.asist, 0, 0], ["Maç puanı", A.sezon, B.sezon, 2, 10]];
    const yz = (v, d) => (v == null || !Number.isFinite(Number(v)) ? "–" : say(v, d)), yv = (v, d) => (v == null ? null : Math.round(v * 10 ** d));
    return `<div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Karşılaştırma</span></span>${kapatD}</div>
      <div class="kr-bas">${[a, b].map((p, i) => `<button type="button" class="kr-kisi" data-degis="${i}" aria-label="${k(p.ad)}, değiştirmek için dokun">${C.yuz(p, "yuz-vit") || `<span class="yuz yuz-vit vit-forma"><img src="${C.formaUrl(p.ki, p.mevki === "KL" ? "kl" : undefined)}" alt=""></span>`}<b>${k(C.Soyad(p.ad))}</b><span class="e13 ince">${k(C.MEVKI[p.mevki])}</span></button>`).join("")}</div>
      <dl class="kr-liste">${S.map(([ad, x, y, d, en]) => { const p = yv(x, d), q = yv(y, d), ust = en && p != null && q != null ? (p > q ? 0 : q > p ? 1 : -1) : -1;
        return `<div data-satir="${ad}"><dd class="${ust === 0 ? "kr-ust" : ""}">${yz(x, d)}</dd><dt>${ad}</dt><dd class="${ust === 1 ? "kr-ust" : ""}">${yz(y, d)}</dd>${en ? `<span class="kr-bar" aria-hidden="true"><i style="width:${x == null ? 0 : sinir(x / en * 100)}%"></i><i style="width:${y == null ? 0 : sinir(y / en * 100)}%"></i></span>` : ""}</div>`; }).join("")}</dl>`;
  };
  C.karsilastir = (id1, id2) => {
    const O = (id) => (id ? M().OYUNCU.get(id) : null); let a = O(id1), b = O(id2), hangi = a ? 1 : 0;
    const uret = () => (a && b && hangi < 0 ? karsHtml(a, b) : hangi === 0 ? secHtml("Birinci oyuncu", b && b.id, b && C.HAT[b.mevki]) : secHtml(a ? `${C.Soyad(a.ad)} ile karşılaştır` : "İkinci oyuncu", a && a.id, a && C.HAT[a.mevki]));
    if (a && b) hangi = -1;
    return C.sayfaKat("kars-kat", "Oyuncu karşılaştırma", uret(), (el, kt) => {
      const ciz = () => { kt.ciz(uret()); el.querySelector(".k-kart").scrollTop = 0; el.querySelector(".k-kapat").focus({ preventScroll: true }); };
      el.querySelectorAll("[data-sec-oy]").forEach((q) => q.addEventListener("click", () => { const p = O(q.dataset.secOy); if (hangi === 0) a = p; else b = p; hangi = !a ? 0 : !b ? 1 : -1; ciz(); }));
      el.querySelectorAll("[data-degis]").forEach((q) => q.addEventListener("click", () => { hangi = +q.dataset.degis; ciz(); }));
    });
  };
})();
