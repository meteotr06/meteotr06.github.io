// ================= ARAYÜZ =================
// Ekranla ilgili her şey burada. Hesap yok: hesabı cekirdek.js yapar, burası sadece gösterir.

const durum = {
    ayar: ayarOku(),
    veri: null,          // { tarihler, seriler, dxy, sepet }
    madenler: {},        // { XAU: 4381.2, XAG: 65.2, BTC: 62821 }
    onsGecmis: {},       // gerçek ons geçmişi bulunabilirse
    makro: null,
    secili: "USD",
    detayKod: null,
    detayGun: 30,
    anaGun: 30,
    cevrimdisi: false,
    asama: "ilk",        // ilk | yukleniyor | taze | hata
    yavas: false,
    kurAlindi: null,     // döviz kurunun internetten alındığı an
    madenZaman: {},      // her maden/kripto fiyatının AYRI alınma anı
    sonDeneme: 0,
    cevir: { taraf: "A", metin: "1" }
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

// ---------- Yardımcılar ----------

// seviyeOlasiligi() tahmin yoksa ya da oynaklik sifirsa NULL doner.
// Uc cagri yeri bunu denetlemeden ".ustunde" okuyordu ve sayfa cokuyordu.
// Ne zaman oluyor: gecmis verisi HENUZ GELMEMISKEN (yavas baglanti) ya da
// gecmisi hic olmayan bir varlikta -- yani Dogecoin olayiyla ayni kok.
// Olcum: girdilere veri gelmeden dokununca 4 kez "Cannot read properties
// of null (reading 'ustunde')" cikiyordu.
// Artik null yerine bos deger doner; sayi() onu "—" diye yazar.
function olasilikGuvenli(tahmin, hedef) {
    const o = seviyeOlasiligi(tahmin, hedef);
    return o || { ustunde: null, altinda: null, yontem: null, ornek: 0 };
}
/* 80 örnekten kesinlik çıkmaz: uçlarda sayı yerine sınır yazılır. */
function olasilikYaz(o) { return o === null ? "—" : o > 95 ? "%95’ten fazla" : o < 5 ? "%5’ten az" : "%" + sayi(o, 0); }
function birim(kod) { return kod === "ONSALTIN" ? "$" : "₺"; }
function fiyatYaz(kod, deger, basamak) { return sayi(deger, basamak) + " " + birim(kod); }
function renkSinif(x) { return x > 0.005 ? "yukari" : x < -0.005 ? "asagi" : "notr-renk"; }
/* Kullanıcının yazdığı ad ekrana HTML olarak değil yazı olarak girer. */
function metinKacis(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function simge(ad) { return `<svg><use href="#i-${ad}"/></svg>`; }
/* Oran kutusuna yazarken nokta değil VİRGÜL: "34.88" ekranda yabancı biçimdir. */
function oranYaz(x) { return String(x).replace(".", ","); }

/* Ekranda kısa ad. Birimi 100 olanlarda "(100)" silinmez: fiyat 100 birimin fiyatıdır. */
const KISA_AD = { USD: "Dolar", GBP: "Sterlin", BILEZIK: "22 Ayar (gram)", ONSALTIN: "Ons Altın" };
function kisaAd(kod) { const v = varlikBul(kod); return KISA_AD[kod] || (v ? v.ad : kod); }
function tekAd(kod) { return kisaAd(kod).replace(/ \(100\)$/, ""); }

/* Çekirdekten gelen yorum cümleleri ekrana düzgün noktalamayla çıksın:
   uzun tire yok, kapanan tırnaktan sonra boşluk var. SAYILARA dokunmaz. */
function duzYazi(html) {
    return String(html)
        .replace(/ — (?=(faiz değişimi|reel getiri|dolar ve euro|bu,))/g, ": ")
        .replace(/<\/b>\s+— /g, "</b>, ").replace(/ — /g, ", ")
        .replace(/"([^"<>=]+)"(?=[A-Za-zÇĞİÖŞÜçğıöşü])/g, '"$1" ');
}

// Bir varlığın TL cinsinden geçmiş serisi
function seriAl(kod) {
    if (!durum.veri) return null;
    if (durum.veri.seriler[kod]) return durum.veri.seriler[kod];
    const m = MADENLER.find(x => x.kod === kod);
    if (!m) return null;
    const usdSerisi = durum.veri.seriler.USD;
    const gercekOns = durum.onsGecmis[m.kaynak];
    if (gercekOns) {
        // Gerçek ons geçmişi varsa onu kullan (en doğrusu)
        const cikti = [];
        let sonBilinen = null;
        for (let i = 0; i < durum.veri.tarihler.length; i++) {
            const ons = gercekOns[i];
            const deger = ons ? madenFiyatiHesapla(m, ons, usdSerisi[i]) : null;
            if (deger) sonBilinen = deger;
            cikti.push(deger || sonBilinen);   // boşluk varsa son bilinen fiyatı taşı
        }
        return cikti;
    }
    // Kripto icin kur turevi seri KULLANMIYORUZ.
    // Altinda makul: ons fiyati gorece durgun, TL fiyatinin hareketi cogunlukla kurdan gelir.
    // Kriptoda degil: Dogecoin'in yillik degisimi kurun degisimi DEGILDIR.
    // Gercek gecmis gelmediyse yuzde gostermek yerine "bilinmiyor" demek dogrusu.
    if (m.coingecko) return null;
    return madenGecmisiUret(m, durum.madenler[m.kaynak], usdSerisi);
}
// Bu varligin gercek gecmisi elimizde mi?
function gecmisVarMi(kod) {
    const m = MADENLER.find(x => x.kod === kod);
    if (!m) return true;                       // dovizlerin gecmisi ECB'den geliyor
    return !!durum.onsGecmis[m.kaynak];
}
function guncelFiyat(kod) {
    // Maden/kripto için anlık fiyat, kurdan daha tazedir.
    // ÖNEMLİ: bunu seriden ÖNCE deniyoruz — geçmişi henüz gelmemiş bir kriptonun
    // da fiyatı bilinir; sırf geçmişi yok diye kartı gizlemek yanlış olur.
    const m = MADENLER.find(x => x.kod === kod);
    if (m && durum.madenler[m.kaynak] && durum.veri) {
        const usdSon = durum.veri.seriler.USD[durum.veri.seriler.USD.length - 1];
        const f = madenFiyatiHesapla(m, durum.madenler[m.kaynak], usdSon);
        if (f) return f;
    }
    const s = seriAl(kod);
    if (!s || !s.length) return null;
    return s[s.length - 1];
}
function yabanciFaizAl(kod) {
    const v = varlikBul(kod);
    if (durum.ayar.yabanciFaiz && durum.ayar.yabanciFaiz[kod] !== undefined) return durum.ayar.yabanciFaiz[kod];
    if (!v) return 0;
    // faiz: null → dolar varlığı (altın, gümüş, bitcoin). Dolar faizini kullan.
    if (v.faiz === null) {
        const usd = durum.ayar.yabanciFaiz && durum.ayar.yabanciFaiz.USD !== undefined
            ? durum.ayar.yabanciFaiz.USD : varlikBul("USD").faiz;
        return usd;
    }
    return v.faiz;
}
// Tahmin ayarları. Vade verilirse o vadenin kalibrasyonu da eklenir
// (band, modelin o vadedeki gerçek hatalarından üretilsin diye).
function tahminAyari(kod, gun) {
    const ayar = {
        tlFaiz: durum.ayar.tlFaiz,
        yabanciFaiz: yabanciFaizAl(kod),
        pariteAgirlik: durum.ayar.pariteAgirlik
    };
    if (gun) {
        const s = seriAl(kod);
        if (s) {
            const anahtar = [kod, gun, ayar.tlFaiz, ayar.yabanciFaiz, ayar.pariteAgirlik,
                durum.onsGecmis[kod] ? 1 : 0].join("|");
            const kural = { tlFaiz: ayar.tlFaiz, yabanciFaiz: ayar.yabanciFaiz, pariteAgirlik: ayar.pariteAgirlik };
            const kal = (g) => kalibrasyonAl(anahtar.replace("|" + gun + "|", "|" + g + "|"), s, g, kural);
            // Kısa vadeden uzuna: uzak günün bandı yakın günden dar kalamaz
            ayar.kalibrasyon = [1, 7, 30, 90].filter(g => g < gun).concat([gun])
                .reduce((onceki, g) => kalibrasyonGenislet(kal(g), onceki), null);
        }
    }
    return ayar;
}

// ---------- KUR HANGİ ANA AİT? ----------
/* En tehlikeli hata eski sayının yeni gibi durmasıdır. İki ayrı saat var:
     - döviz: Avrupa Merkez Bankası'nın GÜNLÜK kuru (kurun kendi günü),
     - altın, gümüş, kripto: anlık fiyat (bizim aldığımız an).
   İkisi ayrı yazılır; biri gelmezse eskisi kendi saatiyle durur. */
function gunFarki(iso) { return Math.round((new Date(isoTarih(new Date())) - new Date(iso)) / 86400000); }
function gunAdi(iso) {
    const f = gunFarki(iso);
    return f <= 0 ? "bugünün kuru" : f === 1 ? "dünün kuru" : f + " gün önceki kur";
}
function tarihKisa(iso) {
    const t = tarihYaz(iso);
    return iso && iso.slice(0, 4) === String(new Date().getFullYear()) ? t.replace(/ \d{4}$/, "") : t;
}
function anYaz(zaman) {
    if (!zaman) return null;
    const d = new Date(zaman);
    if (isNaN(d)) return null;
    const saat = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    const g = isoTarih(d), f = gunFarki(g);
    return f <= 0 ? saat : f === 1 ? "dün " + saat : tarihKisa(g) + " " + saat;
}
function kurGunu() { return durum.veri ? durum.veri.sonTarih || durum.veri.tarihler[durum.veri.tarihler.length - 1] : null; }
function madenAni(kod) {
    const m = MADENLER.find(x => x.kod === kod);
    return m ? durum.madenZaman[m.kaynak] || null : null;
}
/* Fiyat eski mi? Döviz 4 günden eskiyse (hafta sonu + pazartesi sabahı olağan),
   anlık fiyat bugün alınmadıysa ya da son deneme başarısızsa. */
function eskiMi(kod) {
    if (!durum.veri) return false;
    if (durum.asama === "hata" || gunFarki(kurGunu()) > 4) return true;
    const m = MADENLER.find(x => x.kod === kod);
    if (!m || !guncelFiyat(kod)) return false;
    const an = durum.madenZaman[m.kaynak];
    return !an || Date.now() - new Date(an) > 12 * 3600000;
}

function tazelikYaz() {
    const el = $$(".tazelik");
    let metin, eski = false;
    if (!durum.veri) {
        metin = durum.asama === "hata" ? (navigator.onLine === false ? "İnternet yok" : "Kurlar alınamadı")
            : durum.yavas ? "Bağlantı yavaş, kurlar bekleniyor" : "Kurlar geliyor";
        eski = durum.asama === "hata";
    } else {
        const g = kurGunu(), altin = anYaz(durum.madenZaman.XAU);
        metin = `Döviz: ${gunAdi(g)}, ${tarihKisa(g)} · Altın: ${altin || "gelmedi"}`;
        eski = eskiMi("USD") || ((durum.asama !== "yukleniyor" || durum.yavas) && eskiMi("GRAMALTIN"));
        if (durum.asama === "hata") metin = (navigator.onLine === false ? "İnternet yok, " : "Yeni kur alınamadı, ") + "kayıtlı kurlar. " + metin;
        else if (durum.asama === "yukleniyor") metin = (durum.yavas ? "Bağlantı yavaş, kayıtlı kurlar. " : "Yenileniyor. ") + metin;
        else if (durum.kurAlindi) el.forEach(e => e.title = "Döviz " + anYaz(durum.kurAlindi) + " saatinde alındı");
    }
    el.forEach(e => { if (e.textContent !== metin) e.textContent = metin; e.classList.toggle("eski", eski); });
    $("#yenileBtn").classList.toggle("mesgul", durum.asama === "yukleniyor");
}

/* Çeviricinin altındaki tek satır: hangi günün kuru ve ne DEĞİL (alış/satış). */
function kisaDayanak(kod) {
    const g = tarihKisa(kurGunu()), m = MADENLER.find(x => x.kod === kod);
    return !m ? `${g} kuru. Banka alış satışı farklıdır.`
        : m.coingecko ? `${g} dolar kuruyla. Borsa alış satışı farklıdır.` : `${g} dolar kuruyla. Kuyumcu fiyatı farklıdır.`;
}
/* Bu sayının dayanağı: her fiyatın yanında kendi günü/saati. */
function dayanak(kod) {
    const g = tarihKisa(kurGunu()), m = MADENLER.find(x => x.kod === kod);
    if (!m) return `${g} referans kuru, ${gunAdi(kurGunu())}. Bankanın alış ve satış kuru farklıdır.`;
    const an = anYaz(durum.madenZaman[m.kaynak]) || "saati bilinmiyor";
    if (kod === "ONSALTIN") return `Dolar fiyatı: ${an}. Liraya çeviride ${g} dolar kuru kullanılır.`;
    return m.coingecko
        ? `Dolar fiyatı: ${an}, dolar kuru: ${g}. Borsaların alış ve satışı farklıdır.`
        : `Ons fiyatı: ${an}, dolar kuru: ${g}. Kuyumcunun alış ve satışı farklıdır.`;
}
/* Gerçek dolar geçmişi olmayan madende yüzdeler YALNIZ dolar kurunun hareketidir. */
function yalnizKur(kod) { const m = MADENLER.find(x => x.kod === kod); return !!(m && !m.coingecko && !gecmisVarMi(kod)); }

// ---------- SAYI YAZMA ALANI ----------
/* Yazarken binlik noktası kendiliğinden konur, imleç rakamların arasında yerini korur.
   ELLE YAZILAN NOKTA iki anlama gelir ("100.000" ya da "12.5"); hüküm sayiOku'nundur:
   sonuç belli olana kadar yazıya dokunulmaz, alandan çıkınca okunan sayı yazılır. */
function sayiMetni(v) { return v.toLocaleString("tr-TR", { maximumFractionDigits: 8 }); }
function grupla(ham) {
    let t = ham.replace(/[^\d,]/g, "");
    const v = t.indexOf(",");
    let tam = v < 0 ? t : t.slice(0, v), kesir = v < 0 ? null : t.slice(v + 1).replace(/,/g, "").slice(0, 8);
    tam = tam.replace(/^0+(?=\d)/, "").slice(0, 15);
    if (tam === "" && kesir !== null) tam = "0";
    return tam.replace(/\B(?=(\d{3})+$)/g, ".") + (kesir === null ? "" : "," + kesir);
}
function paraAlani(inp, sonra) {
    let once = inp.value, nokta = false;
    const yaz = (metin, imlec) => {
        if (inp.value !== metin) inp.value = metin;
        if (imlec !== undefined && document.activeElement === inp) inp.setSelectionRange(imlec, imlec);
        once = metin;
    };
    inp.addEventListener("focus", () => { once = inp.value; });
    inp.addEventListener("input", (e) => {
        let h = inp.value, im = inp.selectionStart === null ? h.length : inp.selectionStart;
        const tur = e.inputType || "";
        if (tur === "insertFromPaste" || tur === "insertFromDrop" || tur === "") {
            const v = sayiOku(h);
            if (v !== null && v >= 0) yaz(sayiMetni(v), sayiMetni(v).length); else once = h;
            nokta = false;
            if (sonra) sonra();
            return;
        }
        const soldaki = (s, n) => s.slice(0, n).replace(/[^\d,]/g, "").length;
        // Yalnız bizim koyduğumuz nokta silindiyse kullanıcı yanındaki rakamı silmek istiyordur
        if (tur.startsWith("delete") && !nokta && once.length === h.length + 1 && once.replace(/\./g, "") === h.replace(/\./g, "")) {
            if (tur === "deleteContentForward") h = h.slice(0, im) + h.slice(im + 1);
            else if (im > 0) { h = h.slice(0, im - 1) + h.slice(im); im--; }
        }
        if (e.data === "." && tur.startsWith("insert")) {
            const diger = h.slice(0, im - 1) + h.slice(im);
            if (diger.includes(",")) { h = diger; im--; }                                  // virgül var: fazladan nokta
            else if (diger.includes(".")) { h = h.slice(0, im - 1) + "," + h.slice(im); }    // binlikler hazır: ondalık demek
            else if (diger.replace(/\D/g, "") === "") { h = "0,"; im = 2; }
            else { nokta = true; }
        }
        if (nokta) {
            const p = h.replace(/[^\d.,]/g, "");
            if (p.includes(".") && !/^\d{1,3}(\.\d{3})+$/.test(p)) {
                yaz(p, Math.min(im, p.length));
                if (sonra) sonra();
                return;
            }
            nokta = false;
        }
        let sol = soldaki(h, im);
        const bas = (h.replace(/[^\d,]/g, "").match(/^0+(?=\d)/) || [""])[0].length;
        sol = Math.max(0, sol - bas);
        const y = grupla(h);
        if (y.startsWith("0,") && h.replace(/[^\d,]/g, "").startsWith(",")) sol++;
        let k = 0, s = 0;
        while (k < y.length && s < sol) { if (y[k] !== ".") s++; k++; }
        yaz(y, k);
        if (sonra) sonra();
    });
    inp.addEventListener("blur", () => {
        if (!inp.value.trim()) return;
        const v = sayiOku(inp.value);
        if (v !== null && v >= 0) {
            const y = sayiMetni(v);
            // "12," gibi yarım kalanı ve elle yazılan noktayı düzelt; "12,50" olduğu gibi kalır
            if (nokta || /[.,]$/.test(inp.value)) { yaz(y); if (sonra) sonra(); }
        }
        nokta = false;
    });
}

// ---------- GRAFİK ----------
/* Durağan SVG: veri değişince bir kez çizilir, boşta hiçbir şey çalışmaz.
   Parmak gezdirince tarih ve sayı grafiğin ÜSTÜNDEKİ satırda yazar
   (parmağın altında kalmasın); parmak kalkınca son okunan sayı durur. */
function grafikCiz(hedef, tarihler, seri, tahminler, secenek) {
    const el = $(hedef), o = secenek || {};
    if (!el) return;
    const oku = $(o.oku), bekleyen = o.bas || "";
    if (oku) oku.innerHTML = bekleyen;
    const G = Math.max(260, el.clientWidth || 328), Y = el.clientHeight || 170;
    const ust = 20, alt = 24, sag = 6, sol = 2;
    const nokta = [];
    for (let i = 0; i < seri.length; i++) if (seri[i] && isFinite(seri[i])) nokta.push({ t: tarihler[i], v: seri[i] });
    if (nokta.length < 2) { el.innerHTML = '<p class="bos">Bu varlığın geçmişi henüz gelmedi.</p>'; el.onpointerdown = el.onpointermove = el.onkeydown = null; return; }

    const gelecek = tahminler && tahminler.length ? tahminler.slice().sort((a, b) => a.gun - b.gun) : [];
    const toplam = nokta.length + (gelecek.length ? isGunu(gelecek[gelecek.length - 1].gun) : 0);
    let enAz = Math.min(...nokta.map(d => d.v)), enCok = Math.max(...nokta.map(d => d.v));
    const gercekAz = enAz, gercekCok = enCok;
    gelecek.forEach(t => { enAz = Math.min(enAz, t.alt95); enCok = Math.max(enCok, t.ust95); });
    const pay = (enCok - enAz) * 0.06 || 1;
    enAz -= pay; enCok += pay;
    const x = (i) => sol + i / (toplam - 1) * (G - sol - sag);
    const y = (v) => ust + (1 - (v - enAz) / (enCok - enAz)) * (Y - ust - alt);
    const s1 = (n) => n.toFixed(1), son = nokta.length - 1;
    const yaz = (v) => o.kod ? sayi(v, v > 1000 ? 0 : undefined) : sayi(v, 1);

    // En yüksek ve en düşük sayı, çizginin o noktaya UZAK olan ucuna yazılır: çizgiyle çakışmaz
    const etiket = (v) => {
        const solda = x(nokta.findIndex(d => d.v === v)) > x(son) / 2;
        return `<text class="hale" x="${solda ? 0 : s1(x(son))}" y="${s1(y(v) - 5)}"${solda ? "" : ' text-anchor="end"'}>${yaz(v)}</text>`;
    };
    // Bir yıldan kısa aralıkta yıl yazılmaz
    const uzun = nokta[0].t.slice(0, 4) !== nokta[son].t.slice(0, 4) || nokta.length > 200;
    const etk = (t) => !o.kod ? t.slice(0, 4) : tarihYaz(t).replace(/^(\d+ \S{3})\S* (\d{4})$/, uzun ? "$1 $2" : "$1");

    let svg = `<svg class="cizim" viewBox="0 0 ${G} ${Y}" width="${G}" height="${Y}" aria-hidden="true">`;
    [gercekCok, gercekAz].forEach(v => {
        svg += `<line class="iz" x1="0" x2="${G}" y1="${s1(y(v))}" y2="${s1(y(v))}"/>`;
    });
    if (gelecek.length) {
        const koni = (a, u, sinif) => {
            const ileri = gelecek.map(t => `${s1(x(son + isGunu(t.gun)))},${s1(y(t[u]))}`).join(" ");
            const geri = gelecek.slice().reverse().map(t => `${s1(x(son + isGunu(t.gun)))},${s1(y(t[a]))}`).join(" ");
            const bas = `${s1(x(son))},${s1(y(nokta[son].v))}`;
            svg += `<polygon class="${sinif}" points="${bas} ${ileri} ${geri}"/>`;
        };
        koni("alt95", "ust95", "k95"); koni("alt68", "ust68", "k68");
        svg += `<path class="orta" d="M${s1(x(son))} ${s1(y(nokta[son].v))}${gelecek.map(t => `L${s1(x(son + isGunu(t.gun)))} ${s1(y(t.merkez))}`).join("")}"/>`;
    }
    const yol = nokta.map((d, i) => (i ? "L" : "M") + s1(x(i)) + " " + s1(y(d.v))).join("");
    svg += `<path class="alan" d="${yol}L${s1(x(son))} ${Y - alt}L${s1(x(0))} ${Y - alt}Z"/><path class="cizgi" d="${yol}"/>`;
    svg += `<circle class="uc" cx="${s1(x(son))}" cy="${s1(y(nokta[son].v))}" r="4"/>`;
    svg += `${etiket(gercekCok)}${etiket(gercekAz)}`;
    svg += `<text x="0" y="${Y - 5}">${etk(nokta[0].t)}</text>`;
    svg += gelecek.length ? `<text x="${s1(x(son))}" y="${Y - 5}" text-anchor="end">${etk(nokta[son].t)}</text><text x="${G}" y="${Y - 5}" text-anchor="end">1 ay sonra</text>`
        : `<text x="${G}" y="${Y - 5}" text-anchor="end">${etk(nokta[son].t)}</text>`;
    svg += `<g class="imlec" visibility="hidden"><line y1="${ust - 6}" y2="${Y - alt}"/><circle r="5"/></g></svg>`;
    el.innerHTML = svg;

    const im = el.querySelector(".imlec");
    let konum = son;
    const goster = (i) => {
        let px, py, metin;
        if (i <= son) {
            konum = i = Math.max(0, i); px = x(i); py = y(nokta[i].v);
            metin = o.kod ? `<span>${tarihYaz(nokta[i].t)}</span> ${fiyatYaz(o.kod, nokta[i].v)}` : `<span>${nokta[i].t.slice(0, 4)}</span> %${sayi(nokta[i].v, 2)}`;
        } else {
            const t = gelecek.reduce((a, b) => Math.abs(isGunu(b.gun) - (i - son)) < Math.abs(isGunu(a.gun) - (i - son)) ? b : a);
            konum = son + isGunu(t.gun); px = x(konum); py = y(t.merkez);
            metin = `<span>Tahmin, ${{ 1: "yarın", 7: "1 hafta", 30: "1 ay" }[t.gun]}</span> ${sayi(t.alt68)} – ${sayi(t.ust68)}`;
        }
        im.setAttribute("visibility", "visible");
        im.setAttribute("transform", `translate(${s1(px)} 0)`);
        im.lastElementChild.setAttribute("cy", s1(py));
        if (oku) oku.innerHTML = metin;
    };
    const parmak = (e) => {
        if (e.type === "pointermove" && e.pointerType === "mouse" ? false : e.type === "pointermove" && !e.pressure) return;
        const r = el.getBoundingClientRect();
        goster(Math.max(0, Math.min(toplam - 1, Math.round(((e.clientX - r.left) * G / r.width - sol) / (G - sol - sag) * (toplam - 1)))));
    };
    el.onpointerdown = parmak; el.onpointermove = parmak;
    el.onpointerleave = (e) => { if (e.pointerType === "mouse") { im.setAttribute("visibility", "hidden"); if (oku) oku.innerHTML = bekleyen; } };
    el.tabIndex = 0;
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", `Grafik: ${o.kod ? kisaAd(o.kod) : "yıllık enflasyon"}, en düşük ${yaz(gercekAz)}, en yüksek ${yaz(gercekCok)}. Sol ve sağ okla gezilir.`);
    el.onkeydown = (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        goster(Math.min(toplam - 1, konum + (e.key === "ArrowLeft" ? -1 : 1)));
        if (oku) el.setAttribute("aria-label", oku.textContent);
    };
}

const ARALIKLAR = [[30, "1 ay", "ay"], [90, "3 ay", "ucAy"], [180, "6 ay", "altiAy"], [365, "1 yıl", "yil"], [0, "Tümü", null]];
function aralikKur(id, alan, ciz) {
    $(id).innerHTML = ARALIKLAR.map(a => `<button data-gun="${a[0]}">${a[1]}</button>`).join("");
    $$(id + " button").forEach(b => b.onclick = () => { durum[alan] = parseInt(b.dataset.gun, 10); ciz(); });
}
function aralikIsaretle(id, gun) { $$(id + " button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.gun === String(gun)))); }

// ---------- KUR TAHTASI ----------

function anaKod() { return varlikBul(durum.ayar.anaPara) ? durum.ayar.anaPara : "USD"; }

function farkYaz(kod, s) {
    if (!s || s.length < 2) return "";
    const f = degisimYuzde(s[s.length - 2], s[s.length - 1]);
    return `<span class="${renkSinif(f)}">${yuzde(f)}</span>`;
}

function satirlarCiz() {
    const ana = anaKod(), kodlar = ["USD", "EUR", "GRAMALTIN"];
    if (!kodlar.includes(ana)) kodlar.push(ana);
    if (!durum.veri && durum.asama === "hata") {
        $("#satirlar").innerHTML = `<div class="kur-yok"><p>Bu cihazda kayıtlı kur da yok. İnternet gelince kurlar burada görünür.</p><button class="dugme" id="yenidenBtn">Yeniden dene</button></div>`;
        $("#yenidenBtn").onclick = () => veriYukle(false);
        return;
    }
    $("#satirlar").innerHTML = kodlar.map(kod => {
        const f = durum.veri ? guncelFiyat(kod) : null;
        return `<button class="satir" data-kod="${kod}" aria-pressed="${kod === ana}"><span class="ad">${kisaAd(kod)}</span><b>${f ? fiyatYaz(kod, f) : durum.veri ? "gelmedi" : "…"}</b><i>${f && !yalnizKur(kod) ? farkYaz(kod, seriAl(kod)) : ""}</i></button>`;
    }).join("") + '<span class="ibre" aria-hidden="true"></span>';
    $$("#satirlar .satir").forEach(b => b.onclick = () => varlikSec(b.dataset.kod));
    ibreKoy();
}
function ibreKoy() {
    const s = $('#satirlar [aria-pressed="true"]'), i = $("#satirlar .ibre");
    if (s && i) i.style.transform = `translateY(${s.offsetTop + s.offsetHeight / 2}px)`;
}

/* Tek seçim: tahtadaki satır, listedeki satır ve çevirici aynı varlığı gösterir. */
function varlikSec(kod) {
    durum.ayar.anaPara = kod;
    durum.secili = kod;
    ayarYaz(durum.ayar);
    const varOlan = $(`#satirlar [data-kod="${kod}"]`);
    if (varOlan) { $$("#satirlar .satir").forEach(b => b.setAttribute("aria-pressed", String(b === varOlan))); ibreKoy(); }
    else satirlarCiz();
    $$("#kartlar .satir").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.kod === kod)));
    $("#tahminVarlik").value = kod;
    anaCiz();
    if (sayfaAcik("sTahmin")) { $("#hedefFiyat").value = ""; tahminCiz(); }
    const m = MADENLER.find(x => x.kod === kod);
    if (m && m.coingecko && !durum.onsGecmis[m.kaynak]) kalanGecmisleriYukle(m.kaynak);
}

// ---------- ÇEVİRİCİ ----------
/* 1 BİRİM kaç lira? Fiyatı 100 birim için verilenler (yen, rupiah, İzlanda kronu)
   100'e bölünür; ons altın dolar fiyatıdır, önce liraya çevrilir. */
function birimLira(kod) {
    if (!durum.veri) return null;
    const f = guncelFiyat(kod), v = varlikBul(kod);
    if (!f || !v) return null;
    const tl = kod === "ONSALTIN" ? f * durum.veri.seriler.USD[durum.veri.seriler.USD.length - 1] : f;
    return tl / (v.carpan || 1);
}
function cevirMetni(kod, deger) {
    const m = Math.abs(deger);
    if (m === 0) return "0";
    if (kod === null || !MADENLER.some(x => x.kod === kod)) return sayi(deger, m >= 1 ? 2 : 4);
    return sayi(deger, kriptoMu(kod) ? (m >= 1 ? 4 : 8) : (m >= 1 ? 3 : 4));
}
function cevirYaz() {
    const kod = anaKod(), b = birimLira(kod), c = durum.cevir;
    const kaynak = $(c.taraf === "A" ? "#cevirA" : "#cevirB"), sonuc = $(c.taraf === "A" ? "#cevirB" : "#cevirA");
    $("#cevirAd").textContent = tekAd(kod);
    if (kaynak !== document.activeElement && kaynak.value !== c.metin) kaynak.value = c.metin;
    const v = sayiOku(c.metin), not = $("#cevirNot");
    sonuc.value = v === null || !b ? "" : c.taraf === "A" ? cevirMetni(null, v * b) : cevirMetni(kod, v / b);
    [kaynak, sonuc].forEach(e => e.dataset.boy = e.value.length > 16 ? "3" : e.value.length > 11 ? "2" : "1");
    const okunmadi = c.metin.trim() !== "" && v === null;
    not.textContent = okunmadi ? "Bu sayı okunamadı. Örnek: 1.234,56"
        : !durum.veri ? "" : !b ? `${tekAd(kod)} fiyatı şu an gelmedi.`
        : (!eskiMi(kod) ? "" : gunFarki(kurGunu()) > 4 ? "Eski kurla hesaplandı: " : "Kayıtlı kurla hesaplandı: ") + kisaDayanak(kod);
    not.classList.toggle("eski", okunmadi || (!!durum.veri && eskiMi(kod)));
}
function ceviriciKur() {
    [["A", "#cevirA"], ["B", "#cevirB"]].forEach(([taraf, id]) => {
        const inp = $(id);
        paraAlani(inp, () => { durum.cevir = { taraf: taraf, metin: inp.value }; cevirYaz(); });
        // Dokununca hepsi seçilir: yazmaya başlayınca eski sayı kendiliğinden gider
        inp.addEventListener("focus", () => setTimeout(() => { if (document.activeElement === inp) inp.select(); }, 0));
        inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
    });
}

// ---------- KUR EKRANI ----------

function degisimHtml(ozet) {
    const h = (ad, d) => `<div><dt>${ad}</dt><dd class="${renkSinif(d)}">${yuzde(d)}</dd></div>`;
    const reel = reelGetiri(ozet.yil || 0, durum.ayar.enflasyon);
    return `<h3>Değişim</h3><dl class="veri">${h("Önceki güne göre", ozet.gun)}${h("1 hafta", ozet.hafta)}${h("1 ay", ozet.ay)}${h("3 ay", ozet.ucAy)}${h("6 ay", ozet.altiAy)}${h("1 yıl", ozet.yil)}${h("Yılbaşından", ozet.yilBasi)}${h("Enflasyona karşı (yıl)", reel)}</dl>`;
}
function bandHtml(kod, ozet) {
    return `<h3>Son 52 hafta</h3><div class="bant"><i style="left:${Math.max(0, Math.min(100, ozet.bandKonumu)).toFixed(1)}%"></i></div>
        <div class="bant-etiket"><span>En düşük<b>${fiyatYaz(kod, ozet.enDusuk52)}</b></span><span>En yüksek<b>${fiyatYaz(kod, ozet.enYuksek52)}</b></span></div>
        <p class="not">Şu an aralığın <b>%${sayi(ozet.bandKonumu, 0)}</b> seviyesinde.</p>`;
}
function yalnizKurNotu(kod) {
    return yalnizKur(kod) ? `<p class="not eski">${tekAd(kod)} için dolar fiyatının geçmişi yok; yüzdeler <b>yalnızca kur hareketini</b> yansıtır.</p>` : "";
}

function anaCiz() {
    cevirYaz();
    if (!durum.veri) { $("#anaGrafik").innerHTML = ""; $("#anaOku").textContent = ""; $("#detayBtn").hidden = true; return; }
    const kod = anaKod(), s = seriAl(kod);
    $("#detayBtn").hidden = !s;
    if (!sayfaAcik("sPiyasa")) return;
    const gun = cihazTuru() === "pc" ? durum.anaGun : 30;
    aralikIsaretle("#anaAralik", gun);
    if (!s) { grafikCiz("#anaGrafik", [], [], null, { oku: "#anaOku", bas: "" }); $("#anaOzet").innerHTML = ""; return; }
    const ozet = varlikOzeti(kod, durum.veri.tarihler, s), a = ARALIKLAR.find(z => z[0] === gun);
    const adim = gun ? Math.min(s.length, isGunu(gun) + 1) : s.length;
    grafikCiz("#anaGrafik", durum.veri.tarihler.slice(-adim), s.slice(-adim), null, {
        kod: kod, oku: "#anaOku",
        bas: (gun ? "Son " + a[1] : "Bütün geçmiş") + (a[2] && ozet[a[2]] !== null ? ` <i class="${renkSinif(ozet[a[2]])}">${yuzde(ozet[a[2]])}</i>` : "")
    });
    $("#anaOzet").innerHTML = cihazTuru() === "pc" ? degisimHtml(ozet) + yalnizKurNotu(kod) + bandHtml(kod, ozet) : "";
}

// ---------- TÜM LİSTE ----------

let listeTuru = "doviz";
function turu(kod) { return kriptoMu(kod) ? "kripto" : MADENLER.some(m => m.kod === kod) ? "altin" : "doviz"; }

function piyasaCiz() {
    $$("#turSec button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tur === listeTuru)));
    if (!durum.veri) { $("#kartlar").innerHTML = '<p class="bos">Kurlar henüz gelmedi.</p>'; return; }
    const arama = ($("#arama").value || "").trim().toLocaleLowerCase("tr"), sirala = $("#siralama").value;
    let liste = tumVarliklar().map(v => {
        const s = seriAl(v.kod), fiyat = guncelFiyat(v.kod);
        if (!s || s.length < 3) {
            // Geçmişi henüz gelmemiş kripto: fiyatı var, yüzdesi yok. Yanlış yüzde yazmak yerine boş.
            return fiyat ? { v: v, s: null, ozet: { gun: null, ay: null, yil: null }, fiyat: fiyat } : null;
        }
        return { v: v, s: s, ozet: varlikOzeti(v.kod, durum.veri.tarihler, s), fiyat: fiyat };
    }).filter(Boolean);

    if (arama) liste = liste.filter(x => [x.v.ad, x.v.kod, kisaAd(x.v.kod), turu(x.v.kod) === "kripto" ? "kripto" : ""].some(t => t.toLocaleLowerCase("tr").includes(arama)));
    else liste = liste.filter(x => turu(x.v.kod) === listeTuru);
    const say = (x, ad, yon) => x.ozet[ad] === null ? -Infinity : x.ozet[ad] * yon;
    if (sirala === "gunArtan") liste.sort((a, b) => say(b, "gun", 1) - say(a, "gun", 1) || 0);
    else if (sirala === "gunAzalan") liste.sort((a, b) => say(b, "gun", -1) - say(a, "gun", -1) || 0);
    else if (sirala === "yilArtan") liste.sort((a, b) => say(b, "yil", 1) - say(a, "yil", 1) || 0);
    else if (sirala === "ad") liste.sort((a, b) => kisaAd(a.v.kod).localeCompare(kisaAd(b.v.kod), "tr"));

    let html = liste.map(x => `<button class="satir" data-kod="${x.v.kod}" aria-pressed="${x.v.kod === anaKod()}"><span class="ad">${kisaAd(x.v.kod)}<small>${
        !x.s ? (kalanGecmisCalisiyor ? "geçmişi geliyor" : "geçmişi yok") : yalnizKur(x.v.kod) ? "yüzde yalnız kurdan" : `ay ${yuzde(x.ozet.ay)} · yıl ${yuzde(x.ozet.yil)}`}</small></span><b>${fiyatYaz(x.v.kod, x.fiyat)}</b><i class="${x.s ? renkSinif(x.ozet.gun) : ""}">${x.s ? yuzde(x.ozet.gun) : ""}</i></button>`).join("");
    // Sepet kur: TCMB'nin izlediği yarı dolar + yarı euro ortalaması
    if (!arama && listeTuru === "doviz" && durum.veri.sepet) {
        const sp = durum.veri.sepet.filter(x => x), f = degisimYuzde(sp[sp.length - 2], sp[sp.length - 1]);
        html += `<div class="satir"><span class="ad">Sepet Kur<small>yarı dolar + yarı euro</small></span><b>${sayi(sp[sp.length - 1], 3)} ₺</b><i class="${renkSinif(f)}">${yuzde(f)}</i></div>`;
    }
    $("#kartlar").innerHTML = html || '<p class="bos">Bu adla bir şey bulunamadı.</p>';
    $$("#kartlar button.satir").forEach(b => b.onclick = () => {
        varlikSec(b.dataset.kod);
        if ($("#tumPanel").open) yaprakKapat($("#tumPanel"));
    });
}
function listeAcik() { return cihazTuru() === "pc" || $("#tumPanel").open; }

// ---------- UYARILAR ----------
// Faiz güncelleme hatırlatması ve tetiklenen kur alarmları burada görünür.

// TCMB Para Politikası Kurulu toplantıları (2027 takvimi, 18.12.2026'da açıklandı).
// Toplantı özeti ve enflasyon raporu günleri burada YOK. 2028 takvimi açıklanınca eklenir.
const PPK_TARIHLERI = ["2026-10-22", "2026-12-10", "2027-01-21", "2027-03-18", "2027-04-22", "2027-06-10",
    "2027-07-22", "2027-09-16", "2027-10-21", "2027-12-16"];
/* SIRADAKI toplanti yalniz GELECEKTEKI dogrulanmis tarihtir. Analizde
   "Siradaki TCMB toplantisi: 10 Eylul 2026" sabit yaziliydi; tarih gecince
   yanlis bilgi oldu. Dogrulanmis yeni tarih yoksa satir hic yazilmaz. */
function siradakiPPK() {
    const bugun = isoTarih(new Date());
    const t = PPK_TARIHLERI.filter(x => x > bugun).sort()[0];
    return t ? tarihYaz(t) : null;
}
function faizHatirlatmasi() {
    const bugun = isoTarih(new Date());
    // Hiç düzenlenmemişse oranlar bizim listemizdendir; onun tarihi geçerlidir.
    const sonGuncelleme = durum.ayar.faizGuncelleme || FAIZ_TARIHI;

    // 1) Toplantı olmuş ama faiz hâlâ güncellenmemiş
    const gecmisPPK = PPK_TARIHLERI.filter(t => t <= bugun).sort();
    const sonPPK = gecmisPPK[gecmisPPK.length - 1];
    if (sonPPK && (!sonGuncelleme || sonGuncelleme < sonPPK)) {
        return {
            tur: "uyari",
            metin: `Tahminlerdeki TCMB politika faizi: <b>%${sayi(durum.ayar.tlFaiz, 2)}</b>, <b>güncelliği doğrulanmadı</b>.
                    ${tarihYaz(sonPPK)} ve sonrasındaki kararları TCMB’den kontrol edin.`,
            dugme: "Oranı düzenle"
        };
    }

    // 2) Yaklaşan toplantı
    const yaklasan = PPK_TARIHLERI.filter(t => t > bugun).sort()[0];
    if (yaklasan) {
        const kalan = Math.round((new Date(yaklasan) - new Date(bugun)) / 86400000);
        if (kalan <= 10) {
            return {
                tur: "bilgi",
                metin: `TCMB faiz kararı <b>${kalan} gün sonra</b> (${tarihYaz(yaklasan)}).
                        Karar sonrası faizi güncellemeyi unutmayın; tahminler buna göre değişir.`
            };
        }
    }

    // 3) Uzun süredir güncellenmemiş
    if (sonGuncelleme) {
        const gun = Math.round((new Date(bugun) - new Date(sonGuncelleme)) / 86400000);
        if (gun > 60) {
            return { tur: "bilgi", metin: `Politika faizini <b>${gun} gündür</b> güncellemediniz. Değiştiyse tahminler sapar.` };
        }
    }
    return null;
}

function uyarilariCiz() {
    const parcalar = [], bilgi = [];     // parcalar: kullanıcının kurduğu alarmlar (üstte) · bilgi: kendiliğinden üretilenler (altta)
    (durum.otomatikUyarilar || []).forEach((u, i) => bilgi.push(`<div class="haber"><span>${duzYazi(u.metin)}</span><button data-oto-kapat="${i}">Tamam</button></div>`));
    (durum.ayar.alarmlar || []).filter(a => a.tetiklendi && !a.okundu).forEach(a => {
        parcalar.push(`<div class="haber alarm">${simge("alarm")}<span><b>${kisaAd(a.kod)}</b> ${a.yon === "ust" ? "seviyenizin üstüne çıktı" : "seviyenizin altına indi"}:
            <b>${fiyatYaz(a.kod, a.gerceklesen || a.seviye)}</b>, ${tarihYaz(a.tetiklendi)}</span><button data-alarm-oku="${a.id}">Tamam</button></div>`);
    });
    const fh = faizHatirlatmasi();
    $("#faizNotu").innerHTML = fh ? `<div class="haber"><span>${fh.metin}</span>${fh.dugme ? `<button id="faizGitBtn">${fh.dugme}</button>` : ""}</div>` : "";
    const eskiFon = (durum.ayar.fonlar || []).filter(f => !f.guncelleme || (new Date(isoTarih(new Date())) - new Date(f.guncelleme)) / 86400000 > 14);
    if (eskiFon.length) bilgi.push(`<div class="haber"><span><b>${eskiFon.length} fonun</b> fiyatı 2 haftadan eski.</span><button data-fona-git>Güncelle</button></div>`);

    $("#uyarilar").innerHTML = parcalar.join("");
    $("#bilgiler").innerHTML = bilgi.length ? "<h3>Dikkat çekenler</h3>" + bilgi.join("") : "";
    $$("[data-oto-kapat]").forEach(b => b.onclick = () => { durum.otomatikUyarilar.splice(parseInt(b.dataset.otoKapat, 10), 1); uyarilariCiz(); });
    $$("[data-fona-git]").forEach(b => b.onclick = () => sekmeAc("sPortfoy"));
    $$("[data-alarm-oku]").forEach(b => b.onclick = () => {
        const a = (durum.ayar.alarmlar || []).find(x => x.id === b.dataset.alarmOku);
        if (a) { a.okundu = true; ayarYaz(durum.ayar); uyarilariCiz(); alarmListeCiz(); }
    });
    const fgb = $("#faizGitBtn");
    if (fgb) fgb.onclick = () => sekmeAc("sEkonomi");
}

// ---------- UYGULAMA OLARAK YÜKLEME ----------

/* KURULU MU -- `display-mode` TEK BASINA YETMEZ.
   O olcut yalnizca uygulamanin KENDI PENCERESINDE dogrudur. Kullanici
   uygulamayi kurduktan sonra ayni siteyi tarayicida acarsa `false`
   doner ve davet "kur" demeye devam eder. Bugun Goz Molasi'nda canlida
   yasanan hatanin aynisi.

   `getInstalledRelatedApps()` TARAYICIYA sorar; cevabi asenkron geldigi
   icin sonucu burada saklayip kutuyu yeniden ciziyoruz. Tarayici
   desteklemiyorsa eski olcut gecerli kalir -- daha kotusu degil. */
let _tarayiciKuruluDedi = false;
function uygulamaKurulu() {
    return _tarayiciKuruluDedi ||
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;
}
function kuruluMuSor() {
    if (!navigator.getInstalledRelatedApps) return;
    navigator.getInstalledRelatedApps().then(function (liste) {
        if (liste && liste.length) { _tarayiciKuruluDedi = true; kurulumKutusuCiz(); }
    }).catch(function () { /* desteklemiyorsa eski olcut kalir */ });
}
function cihazBilgisi() {
    const ua = navigator.userAgent || "";
    const iosCihaz = /iPad|iPhone|iPod/.test(ua) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const safari = /Safari/.test(ua) && !/Chrome|CriOS|FxiOS|Edg/.test(ua);
    const android = /Android/.test(ua);
    const firefox = /Firefox|FxiOS/.test(ua);
    const masaustu = !iosCihaz && !android;
    return { ios: iosCihaz, safari: safari, android: android, firefox: firefox, masaustu: masaustu };
}

/* DOKUNMADAN AÇILMAZ (K-136). Araçlar ekranında sakin bir düğme: tarayıcı
   destekliyorsa kurulum penceresi, desteklemiyorsa tarif açılır. Kuruluysa düğme yok. */
let kurulumTarifAcik = false;
function kurulumKutusuCiz() {
    const kutu = $("#kurulumKutu");
    if (uygulamaKurulu()) { kutu.innerHTML = ""; return; }
    const c = cihazBilgisi();
    const adim = c.ios ? ["<b>Safari</b> ile açın, alttaki <b>Paylaş</b> düğmesine dokunun", '<b>"Ana Ekrana Ekle"</b> seçeneğine dokunun', "<b>Ekle</b> deyin"]
        : c.android ? ["Tarayıcının sağ üstündeki üç noktalı menüyü açın", '<b>"Uygulamayı yükle"</b> ya da <b>"Ana ekrana ekle"</b> seçeneğine dokunun']
        : ["Chrome ya da Edge ile açın", 'Adres çubuğunun sağındaki yükleme simgesine ya da menüdeki <b>"Uygulamayı yükle"</b> satırına tıklayın'];
    kutu.innerHTML = `<button class="dugme" id="kurulumAcBtn" aria-expanded="${kurulumTarifAcik}">Uygulamayı yükle</button>` +
        (kurulumTarifAcik ? `<ol class="adimlar">${adim.map(a => `<li>${a}</li>`).join("")}</ol>` : "");
    $("#kurulumAcBtn").onclick = async () => {
        const olay = durum.kurulumOlayi;
        if (olay) {
            durum.kurulumOlayi = null;
            olay.prompt();
            try { await olay.userChoice; } catch (e) { }
        } else kurulumTarifAcik = !kurulumTarifAcik;
        kurulumKutusuCiz();
        if ($("#kurulumAcBtn")) $("#kurulumAcBtn").focus({ preventScroll: true });
    };
}

// Bağlantıyı paylaş: telefonda paylaşma menüsü, bilgisayarda panoya kopyala
async function baglantiyiPaylas(dugme) {
    const adres = location.origin + location.pathname;
    const veri = { title: "Kur Pusulası", text: "Döviz, altın ve kur tahmini", url: adres };
    if (navigator.share) {
        try { await navigator.share(veri); return; } catch (e) { /* vazgeçti */ return; }
    }
    try {
        await navigator.clipboard.writeText(adres);
        if (dugme) { const eski = dugme.textContent; dugme.textContent = "Kopyalandı"; setTimeout(() => dugme.textContent = eski, 1800); }
    } catch (e) {
        window.prompt("Bağlantıyı kopyalayın:", adres);
    }
}

// ---------- KENDİLİĞİNDEN UYARILAR ----------

function bildirimGonder(baslik, govde, etiket) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try { new Notification(baslik, { body: govde, icon: "ikon-192.png", tag: etiket }); }
    catch (e) { /* bildirim engellenmişse sessizce geç */ }
}
async function bildirimIzniIste() {
    if (!("Notification" in window)) return "yok";
    if (Notification.permission === "granted") return "verildi";
    if (Notification.permission === "denied") return "reddedildi";
    try { return (await Notification.requestPermission()) === "granted" ? "verildi" : "reddedildi"; }
    catch (e) { return "reddedildi"; }
}
function otomatikUyarilariKontrolEt() {
    const a = durum.ayar.otomatik;
    if (!a || !a.acik) return [];

    durum.ayar.gorulenUyarilar = durum.ayar.gorulenUyarilar || [];
    const gorulen = new Set(durum.ayar.gorulenUyarilar);
    const yeni = [];

    (a.izlenen || ["USD"]).forEach(kod => {
        const seri = seriAl(kod);
        if (!seri) return;
        const ozet = varlikOzeti(kod, durum.veri.tarihler, seri);
        otomatikUyariUret(kod, ozet, seri, a).forEach(u => {
            if (gorulen.has(u.anahtar)) return;
            gorulen.add(u.anahtar);
            yeni.push(u);
        });
    });

    if (yeni.length) {
        // Liste şişmesin: son 200 kayıt yeter
        durum.ayar.gorulenUyarilar = Array.from(gorulen).slice(-200);
        ayarYaz(durum.ayar);
        yeni.forEach(u => bildirimGonder("Kur Pusulası", u.metin.replace(/<[^>]+>/g, ""), u.anahtar));
    }
    durum.otomatikUyarilar = (durum.otomatikUyarilar || []).concat(yeni).slice(-3)   // ekran kalabalik olmasin;
    return yeni;
}
function alarmlariKontrolEt() {
    const yeni = [];
    (durum.ayar.alarmlar || []).forEach(a => {
        if (a.tetiklendi) return;
        const fiyat = guncelFiyat(a.kod);
        if (!fiyat) return;
        const carpti = (a.yon === "ust" && fiyat >= a.seviye) || (a.yon === "alt" && fiyat <= a.seviye);
        if (carpti) { a.tetiklendi = isoTarih(new Date()); a.gerceklesen = fiyat; yeni.push(a); }
    });
    if (!yeni.length) return;
    ayarYaz(durum.ayar);

    // Telefon/masaüstü bildirimi (izin verildiyse)
    if ("Notification"in window && Notification.permission === "granted") {
        yeni.forEach(a => {
            const v = varlikBul(a.kod);
            try {
                new Notification("Kur Pusulası", {
                    body: `${v ? v.ad : a.kod} ${a.yon === "ust" ? "yükseldi" : "düştü"}: `
                        + `${sayi(a.gerceklesen)} (hedef ${sayi(a.seviye)})`,
                    icon: "ikon-192.png", tag: a.id
                });
            } catch (e) { /* bildirim engellenmişse sessizce geç */ }
        });
    }
}

function otomatikAyarCiz() {
    const a = durum.ayar.otomatik || (durum.ayar.otomatik = {});
    const izlenebilir = ["USD", "EUR", "GBP", "GRAMALTIN", "BILEZIK", "GRAMGUMUS", "BITCOIN"];
    $("#otomatikAyar").innerHTML = `
        <label class="ln onay"><span>Uyarılar açık</span><input type="checkbox" id="otoAcik" ${a.acik ? "checked" : ""} /></label>
        <h4>İzlenenler</h4>
        <div class="etiketler">${izlenebilir.map(k => `<button data-izle="${k}" aria-pressed="${(a.izlenen || []).includes(k)}">${kisaAd(k)}</button>`).join("")}</div>
        <h4>Ne olunca?</h4>
        ${UYARI_KURALLARI.map(k => `<label class="ln onay"><span>${k.ad}<small>${k.aciklama}</small></span><input type="checkbox" data-kural="${k.kod}" ${a[k.kod] ? "checked" : ""} /></label>
            ${k.esikli ? `<label class="ln"><span>Eşik (%)</span><input type="text" inputmode="decimal" autocomplete="off" id="otoSertEsik" value="${oranYaz(a.sertEsik !== undefined ? a.sertEsik : k.varsayilanEsik)}" /></label>` : ""}`).join("")}
        <p id="bildirimDurum" class="not"></p>
        <button class="dugme" id="bildirimIzinBtn">Bildirimlere izin ver</button>`;
    const kaydet = () => { ayarYaz(durum.ayar); otomatikAyarCiz(); };
    $("#otoAcik").onchange = (e) => { a.acik = e.target.checked; ayarYaz(durum.ayar); };
    $$("[data-izle]").forEach(b => b.onclick = () => {
        const k = b.dataset.izle, liste = a.izlenen || [];
        a.izlenen = liste.includes(k) ? liste.filter(x => x !== k) : liste.concat([k]);
        b.setAttribute("aria-pressed", String(a.izlenen.includes(k)));
        ayarYaz(durum.ayar);
    });
    $$("[data-kural]").forEach(c => c.onchange = () => { a[c.dataset.kural] = c.checked; ayarYaz(durum.ayar); });
    const esik = $("#otoSertEsik");
    esik.onchange = () => {
        // sayiOku okuyamazsa null döner; o zaman eski değer korunur, sessizce 1'e düşmez.
        const e = sayiOku(esik.value, "oran");
        if (e !== null) a.sertEsik = Math.max(0.1, e);
        kaydet();
    };
    const d = $("#bildirimDurum"), btn = $("#bildirimIzinBtn");
    btn.hidden = true;
    if (!("Notification" in window)) d.textContent = "Bu tarayıcı bildirimleri desteklemiyor. Uyarılar yine de ekranda görünür.";
    else if (Notification.permission === "granted") d.textContent = "Bildirim izni verildi: uyarılar bildirim olarak da gelir.";
    else if (Notification.permission === "denied") d.textContent = "Bildirim izni reddedilmiş. Tarayıcı ayarlarından açabilirsiniz. Uyarılar yine de ekranda görünür.";
    else {
        d.textContent = "Uyarılar şimdilik sadece ekranda görünüyor.";
        btn.hidden = false;
        btn.onclick = async () => { await bildirimIzniIste(); otomatikAyarCiz(); };
    }
}

function alarmListeCiz() {
    const alarmlar = durum.ayar.alarmlar || [];
    $("#alarmSayaci").textContent = alarmlar.length || "";
    $("#portfoySayaci").textContent = ((durum.ayar.portfoy || []).length + (durum.ayar.fonlar || []).length) || "";
    $("#alarmListe").innerHTML = alarmlar.map(a => {
        const fiyat = durum.veri ? guncelFiyat(a.kod) : null, uzaklik = fiyat ? (a.seviye / fiyat - 1) * 100 : null;
        return `<div class="kayit"><span><b>${kisaAd(a.kod)}</b><small>${fiyatYaz(a.kod, a.seviye)} ${a.yon === "ust" ? "üstüne çıkarsa" : "altına inerse"}${
            a.tetiklendi ? `, <b>gerçekleşti ${tarihYaz(a.tetiklendi)}</b>` : uzaklik !== null ? `, şu an ${yuzde(uzaklik)} uzakta` : ""}</small></span>
            <button class="ikon sil" data-alarm-sil="${a.id}" aria-label="${kisaAd(a.kod)} alarmını sil">${simge("kapat")}</button></div>`;
    }).join("");
    $$("[data-alarm-sil]").forEach(b => b.onclick = () => {
        const sira = durum.ayar.alarmlar.findIndex(x => x.id === b.dataset.alarmSil), silinen = durum.ayar.alarmlar[sira];
        durum.ayar.alarmlar.splice(sira, 1);
        const ciz = () => { ayarYaz(durum.ayar); alarmListeCiz(); uyarilariCiz(); };
        ciz();
        geriAl("Alarm silindi", () => { durum.ayar.alarmlar.splice(sira, 0, silinen); ciz(); });
    });
}

/* Silinen kayıt için 6 saniyelik geri alma. */
let geriAlZaman;
function geriAl(metin, islem) {
    let s = $("#serit");
    if (!s) { s = document.createElement("div"); s.id = "serit"; s.setAttribute("role", "status"); document.body.appendChild(s); }
    s.innerHTML = `<span>${metin}</span>${islem ? "<button>Geri al</button>" : ""}`;
    s.hidden = false;
    clearTimeout(geriAlZaman);
    geriAlZaman = setTimeout(() => { s.hidden = true; }, 6000);
    if (islem) s.querySelector("button").onclick = () => { s.hidden = true; islem(); };
}

// ---------- BÜTÜN VERİLER ----------

/* Modelin ölçümü (son 80 tahminin hatası) yavaş telefonda yarım saniye tutuyor. Dokunuşun
   cevabını bekletmesin diye önce ekran değişir, sonra ölçüm vade vade, arada nefes vererek
   yapılır; hesabın kendisi aynıdır. Aynı yere yeni istek gelirse eskisi bırakılır. */
const hazirlikNo = {};
function hazirla(yer, kod, bitince) {
    const no = hazirlikNo[yer] = (hazirlikNo[yer] || 0) + 1, vadeler = [1, 7, 30];
    const adim = () => {
        if (no !== hazirlikNo[yer]) return;
        if (!vadeler.length) { if (bitince) bitince(); return; }
        tahminAyari(kod, vadeler.shift());
        setTimeout(adim, 0);
    };
    setTimeout(adim, 40);
}
function vadeTahminleri(kod, s) { return [1, 7, 30].map(g => tahminYap(s, g, tahminAyari(kod, g))).filter(Boolean); }

let detayCizilen = "";
function detayAc(kod) {
    durum.detayKod = kod;
    durum.detayGun = 30;
    $("#detayPanel .yaprak-ic").scrollTop = 0;
    detayCiz();
    yaprakAc($("#detayPanel"));
}

function detayGrafik(kod, s, tahminler) {
    const gun = durum.detayGun, adim = gun ? Math.min(s.length, isGunu(gun)) : s.length;
    aralikIsaretle("#detayAralik", gun);
    grafikCiz("#detayGrafik", durum.veri.tarihler.slice(-adim), s.slice(-adim), tahminler,
        { kod: kod, oku: "#detayOku", bas: (gun ? "Son " + ARALIKLAR.find(z => z[0] === gun)[1] : "Bütün geçmiş") + " ve tahmin aralığı" });
}

function detayCiz() {
    const kod = durum.detayKod, s = seriAl(kod);
    if (!s) return;
    const ozet = varlikOzeti(kod, durum.veri.tarihler, s);
    $("#detayAd").textContent = varlikBul(kod).ad;
    $("#detayFiyat").textContent = fiyatYaz(kod, guncelFiyat(kod));
    $("#detayDegisim").innerHTML = `<span class="${renkSinif(ozet.gun)}">${yuzde(ozet.gun)}</span> önceki güne göre`;
    $("#detayZaman").textContent = dayanak(kod);
    $("#detayZaman").classList.toggle("eski", eskiMi(kod));
    // Başka varlığın sayıları yeni adın altında bir an bile durmasın
    if (detayCizilen !== kod) ["#detayGrafik", "#detayOku", "#detayVeriler"].forEach(i => { $(i).innerHTML = ""; });
    hazirla("detay", kod, () => { if (durum.detayKod === kod) detayGovde(kod); });
}
function detayGovde(kod) {
    const s = seriAl(kod);
    if (!s) return;
    detayCizilen = kod;
    const ozet = varlikOzeti(kod, durum.veri.tarihler, s), fiyat = guncelFiyat(kod), tahminler = vadeTahminleri(kod, s);
    detayGrafik(kod, s, tahminler);

    const h = (ad, deger, sinif) => `<div><dt>${ad}</dt><dd class="${sinif || ""}">${deger}</dd></div>`;
    const ort = (ad, o) => h(ad, o ? fiyatYaz(kod, o) : "yok", o && ozet.son > o ? "yukari" : "asagi");
    const surucular = surucuAnalizi(kod, ozet, durum.ayar, durum.veri, durum.makro);
    $("#detayVeriler").innerHTML = degisimHtml(ozet) + yalnizKurNotu(kod) + bandHtml(kod, ozet) +
        `<h3>Ortalamalar</h3><dl class="veri">${ort("7 günlük", ozet.ort7)}${ort("30 günlük", ozet.ort30)}${ort("90 günlük", ozet.ort90)}${ort("200 günlük", ozet.ort200)}</dl>
        <p class="not">Fiyat ortalamanın üstündeyse yeşil: o vadede yükseliş eğilimi var demektir.</p>
        <h3>Risk ve hareket</h3><dl class="veri">${h("Yıllık oynaklık", "%" + sayi(ozet.yillikOynaklik, 1))}${h("Günlük tipik", "±%" + sayi(ozet.yillikOynaklik / Math.sqrt(IS_GUNU_YIL), 2))}${h("En sert gün (1 yıl)", yuzde(ozet.enSertGun), renkSinif(ozet.enSertGun))}${h("Art arda", `${Math.abs(ozet.ardArda)} gün ${ozet.ardArda > 0 ? "yükseliş" : ozet.ardArda < 0 ? "düşüş" : "değişmedi"}`, renkSinif(ozet.ardArda))}</dl>
        <h3>Tahmin</h3><div class="tahminler">${tahminler.map(t => tahminBlok(kod, t)).join("")}</div>
        <p class="not">Tahminler <b>istatistiksel hesaplardır</b>; kesin bilgi ya da yatırım tavsiyesi değildir.</p>
        <h3>Kuru ne hareket ettiriyor?</h3>${surucuHtml(surucular)}
        <div class="dugmeler"><button class="dugme" id="alarmKurBtn">Bu kura alarm kur</button><button class="dugme" id="detayAnalizBtn">Ekonomist gibi yorumla</button><button class="dugme" id="tahminGitBtn">Tahmin ekranında aç</button></div>
        <div id="detayAnaliz"></div>`;

    $("#detayAnalizBtn").onclick = () => {
        const karne = karneCikar(s, 30, tahminAyari(kod));
        $("#detayAnaliz").innerHTML = analizHtml(ekonomistAnalizi(kod, ozet, tahminler, karne, durum.ayar, { sonrakiPPK: siradakiPPK() }));
        $("#detayAnaliz").scrollIntoView({ block: "start" });
    };
    $("#alarmKurBtn").onclick = () => {
        yaprakKapat($("#detayPanel"));
        sekmeAc("sAlarm");
        $("#aVarlik").value = kod;
        // Bir sonraki yuvarlak seviyeyi öner (kolaylık olsun diye)
        const adim = fiyat > 1000 ? 100 : fiyat > 100 ? 5 : fiyat > 10 ? 1 : 0.5;
        $("#aSeviye").value = sayi(Math.ceil(fiyat / adim) * adim, 2);
    };
    $("#tahminGitBtn").onclick = () => {
        yaprakKapat($("#detayPanel"));
        durum.secili = kod;
        $("#tahminVarlik").value = kod;
        $("#hedefFiyat").value = "";
        sekmeAc("sTahmin");
    };
}

function surucuHtml(l) {
    return l.map(x => `<div class="surucu"><div><span>${duzYazi(x.ad)}</span><b class="${x.yon === "yukari" ? "yukari" : x.yon === "asagi" ? "asagi" : ""}">${x.deger}</b></div><p>${duzYazi(x.aciklama)}</p></div>`).join("");
}
function analizHtml(bolumler) {
    return bolumler.map(b => `<div class="analiz ${b.onem}"><h4>${b.baslik}</h4>${b.satirlar.map(s => `<p>${duzYazi(s)}</p>`).join("")}</div>`).join("");
}

// ---------- TAHMİN ----------

function secimleriDoldur() {
    const grup = (ad, l) => `<optgroup label="${ad}">${l.map(v => `<option value="${v.kod}">${v.ad}</option>`).join("")}</optgroup>`;
    const html = grup("Döviz", PARALAR) + grup("Altın ve gümüş", MADENLER.filter(m => !m.coingecko)) + grup("Kripto", MADENLER.filter(m => m.coingecko));
    ["#tahminVarlik", "#bbVarlik", "#pVarlik", "#aVarlik"].forEach(id => { $(id).innerHTML = html; });
    $("#tahminVarlik").value = durum.secili;
}

/* Aralık çubuğu: açık renk %95, koyu renk %68, çentik merkezi tahmin.
   Tek sayı değil ARALIK öne çıksın diye çizilir; sayılar modelin sayılarıdır. */
function tahminBlok(kod, t) {
    const g = t.ust95 - t.alt95 || 1, yer = (v) => ((v - t.alt95) / g * 100).toFixed(1);
    return `<div class="tahmin"><div class="t-ust"><span>${{ 1: "Yarın", 7: "1 hafta sonra", 30: "1 ay sonra" }[t.gun]}</span><b>${fiyatYaz(kod, t.merkez)}</b><i class="${renkSinif(t.degisimYuzde)}">${yuzde(t.degisimYuzde)}</i></div>
        <div class="t-bant"><i style="left:${yer(t.alt68)}%;width:${(yer(t.ust68) - yer(t.alt68)).toFixed(1)}%"></i><u style="left:${yer(t.merkez)}%"></u></div>
        <dl><div><dt>%68 olasılıkla</dt><dd>${sayi(t.alt68)} – ${sayi(t.ust68)}</dd></div><div><dt>%95 olasılıkla</dt><dd>${sayi(t.alt95)} – ${sayi(t.ust95)}</dd></div><div><dt>Yükselme olasılığı</dt><dd>${olasilikYaz(olasilikGuvenli(t, t.spot).ustunde)}</dd></div></dl></div>`;
}

let tahminCizilen = "";
function tahminCiz() {
    const kod = durum.secili, s = seriAl(kod);
    $("#analizSonuc").innerHTML = "";
    if (!s) {
        $("#tahminKartlar").innerHTML = `<p class="bos">${durum.veri ? tekAd(kod) + " için geçmiş veri henüz gelmedi; geçmiş olmadan tahmin yapılmaz." : "Kurlar gelince tahmin burada görünür."}</p>`;
        ["#tahminNot", "#yontemTablo", "#karne", "#senaryoSonuc", "#olasilikSonuc", "#tahminGrafik", "#tahminOku"].forEach(i => $(i).innerHTML = "");
        $("#analizBtn").hidden = true;
        tahminCizilen = ""; hazirlikNo.tahmin = (hazirlikNo.tahmin || 0) + 1;
        $("#sTahmin").classList.remove("bekliyor");
        return;
    }
    $("#analizBtn").hidden = false;
    // Başka varlığın tahmini yeni adın altında bir an bile durmasın
    $("#sTahmin").classList.toggle("bekliyor", tahminCizilen !== kod);
    hazirla("tahmin", kod, () => { if (durum.secili === kod) tahminGovde(kod); });
}
function tahminGovde(kod) {
    const s = seriAl(kod);
    if (!s) return;
    tahminCizilen = kod;
    $("#sTahmin").classList.remove("bekliyor");
    const ozet = varlikOzeti(kod, durum.veri.tarihler, s), ayar = tahminAyari(kod), vadeAd = ["Yarın", "1 hafta", "1 ay"];
    const tahminler = vadeTahminleri(kod, s);
    if (!tahminler.length) { $("#tahminKartlar").innerHTML = '<p class="bos">Tahmin için yeterli geçmiş veri yok.</p>'; return; }

    $("#tahminKartlar").innerHTML = tahminler.map(t => tahminBlok(kod, t)).join("");
    $("#tahminNot").innerHTML = `Son fiyat <b>${fiyatYaz(kod, tahminler[0].spot)}</b>. Bu aralıklar, modelin <b>son ${tahminler[0].kalibreAdet || 80} tahmininde
        ne kadar yanıldığına</b> bakılarak çizildi. Piyasa uzun süredir sakin olduğu için bantlar dar.
        Beklenmedik bir haber (faiz kararı, seçim, kriz) gelirse kur bu aralığın <b>dışına çıkabilir</b>.` +
        (yalnizKur(kod) ? ` <span class="eski">${tekAd(kod)} için dolar geçmişi yok; bu tahmin yalnızca kur hareketine dayanır.</span>` : "");

    const adim = Math.min(s.length, 90);
    grafikCiz("#tahminGrafik", durum.veri.tarihler.slice(-adim), s.slice(-adim), tahminler, { kod: kod, oku: "#tahminOku", bas: "Geçmiş ve tahmin aralığı" });
    if (gorunumAyari().mod !== "tam") return;      // sade kipte ayrıntılı hesaplar hiç çalışmaz

    // Yöntem kırılımı
    const naiveVar = tahminler.some(t => t.naiveModu);
    const atlanan = Math.max(...tahminler.map(x => x.atlananNokta || 0)), kullanilan = tahminler[0].kullanilanNokta || null;
    $("#yontemTablo").innerHTML = `<div class="tablo-sar"><table><thead><tr><th>Vade</th><th>Faiz paritesi</th><th>Geçmiş trend</th><th>Sapma düzeltmesi</th><th>Sonuç</th></tr></thead><tbody>` +
        tahminler.map((t, i) => `<tr><td>${vadeAd[i]}</td><td>${fiyatYaz(kod, t.parite)}</td><td>${fiyatYaz(kod, t.trend)}</td><td class="${renkSinif(t.sapmaDuzeltme)}">${t.sapmaDuzeltme !== undefined ? yuzde(t.sapmaDuzeltme) : "yok"}</td><td><b>${fiyatYaz(kod, t.merkez)}</b></td></tr>`).join("") +
        `</tbody></table></div><p class="not"><b>Faiz paritesi:</b> TL faizi %${sayi(durum.ayar.tlFaiz, 2)}, ${varlikBul(kod).ad} tarafı %${sayi(yabanciFaizAl(kod), 2)}.
        <b>Sapma düzeltmesi:</b> model geçmişte hep aynı yöne kaçıyorsa merkez o kadar geri çekilir;
        ölçtük, bu düzeltme dolarda hatayı neredeyse yarıya indirdi.</p>` +
        /* SÜZGEÇ SUSMAZ: veri kötüleştikçe model daha az noktayla çalışır ve bant
           DARALABİLİR; tam güvenilmeyecek anda daha emin görünür. Bir gün bile düşse yazılır. */
        (atlanan ? `<p class="not eski"><b>Eksik veri:</b> geçmiş seride <b>${atlanan}</b> gün okunamadı ve hesaba katılmadı${kullanilan ? ` (kalan ${kullanilan} gün kullanıldı)` : ""}.
            Az veriyle üretilen aralık olduğundan dar görünebilir.</p>` : "") +
        (naiveVar
            ? `<p class="not eski"><b>Dikkat:</b> Bu varlıkta model, geçmişte
               <i>"fiyat değişmez"</i> varsayımını geçemedi (beceri %${sayi(tahminler.find(t => t.naiveModu).beceri, 0)}).
               Bu yüzden merkez tahmin olarak <b>bugünkü fiyat</b> alındı; sadece olası aralık gösteriliyor.
               Uydurma tahmin vermektense dürüst olmayı tercih ediyoruz.</p>`
            : `<p class="not yukari">Bu varlıkta model, geçmişte basit varsayımı
               <b>%${sayi(tahminler[tahminler.length - 1].beceri, 0)}</b> geçti: tahmin kullanılıyor.</p>`);

    // Model karnesi
    $("#karne").innerHTML = '<p class="bos">Geçmiş veriyle test ediliyor</p>';
    setTimeout(() => {
        if (durum.secili !== kod) return;          // bu arada başka varlık seçildiyse onun karnesi yazılır
        const satirlar = [1, 7, 30].map(g => karneCikar(s, g, ayar)).filter(Boolean);
        if (!satirlar.length) { $("#karne").innerHTML = '<p class="not">Test için yeterli geçmiş veri yok.</p>'; return; }
        $("#karne").innerHTML = `<div class="tablo-sar"><table><thead><tr><th>Vade</th><th>Ort. sapma</th><th>Basit tahmin</th><th>Kazanç</th><th>%68 bant tuttu</th><th>Yön isabeti</th></tr></thead><tbody>` +
            satirlar.map(k => `<tr><td>${k.gun === 1 ? "Yarın" : k.gun === 7 ? "1 hafta" : "1 ay"}</td><td><b>%${sayi(k.ortalamaHata, 2)}</b></td><td>%${sayi(k.naiveHata, 2)}</td><td class="${k.iyilesme > 0 ? "yukari" : "asagi"}">${yuzde(k.iyilesme, 0)}</td><td>${k.band68 === null ? "yok" : "%" + sayi(k.band68, 0)}</td><td>%${sayi(k.yonBasarisi, 0)}</td></tr>`).join("") +
            `</tbody></table></div><p class="not"><b>Nasıl okunur:</b> "Ort. sapma" modelin ortalama hatası. "Basit tahmin",
            <i>"fiyat aynı kalır"</i> demenin hatası. "Kazanç" pozitifse model basit varsayımdan iyi.
            "%68 bant tuttu" ideal olarak <b>%68 civarında</b> olmalı; düşükse bant dar, yüksekse gereksiz geniş demektir.</p><p class="not">Test ${satirlar[0].deneme} geçmiş gün üzerinde yapıldı.
            Her gün için bant, <b>yalnızca o güne kadar sonucu belli olmuş</b> tahminlerle kuruldu;
            sonucu henüz bilinmeyen tahminler eğitime alınmadı: model kendi sınavının cevabını görmedi.</p>`;
    }, 30);

    senaryoCiz();
    if (!$("#hedefFiyat").value) $("#hedefFiyat").value = sayi(Math.round(ozet.son * 1.05 * 100) / 100, 2);
    olasilikHesapla();
}

function analizYaz() {
    const kod = durum.secili, s = seriAl(kod);
    if (!s) return;
    const ozet = varlikOzeti(kod, durum.veri.tarihler, s);
    const tahminler = vadeTahminleri(kod, s);
    const karne = karneCikar(s, 30, tahminAyari(kod));
    $("#analizSonuc").innerHTML = analizHtml(ekonomistAnalizi(kod, ozet, tahminler, karne, durum.ayar, { sonrakiPPK: siradakiPPK() })) +
        "<h3>Kuru ne hareket ettiriyor?</h3>" + surucuHtml(surucuAnalizi(kod, ozet, durum.ayar, durum.veri, durum.makro));
    $("#analizSonuc").scrollIntoView({ block: "start" });
}

function senaryoCiz() {
    const kod = durum.secili;
    const s = seriAl(kod);
    if (!s) return;
    const gun = sayiOku($("#senaryoVade").value);
    const t = tahminYap(s, gun, tahminAyari(kod, gun));
    if (!t) { $("#senaryoSonuc").innerHTML = '<p class="kucuk">Yeterli veri yok.</p>'; return; }

    const d = olasilikDilimleri(t);
    // Telefonda tablo dar kalıyor; her senaryo kendi satırında kart olarak gösterilir.
    const senaryoKart = (ad, deger, aciklama, vurgulu) => `<div class="senaryo ${vurgulu ? "secili" : ""}"><div><span>${ad}</span><b>${fiyatYaz(kod, deger)}</b><i class="${renkSinif(deger / d.spot - 1)}">${yuzde((deger / d.spot - 1) * 100)}</i></div><p>${duzYazi(aciklama)}</p></div>`;

    let html = `<h4>Olasılık dilimleri</h4> ${senaryoKart("Çok iyimser", d.yuzde5, "Kurun bundan daha düşük kalma ihtimali sadece %5.")}
        ${senaryoKart("İyimser", d.yuzde25, "Bu seviyenin altında kalma ihtimali %25.")}
        ${senaryoKart("Beklenen", d.orta, "Ortanca senaryo, yarı yarıya ihtimal.", true)}
        ${senaryoKart("Kötümser", d.yuzde75, "Bu seviyeyi aşma ihtimali %25.")}
        ${senaryoKart("Çok kötümser", d.yuzde95, "Bunu aşma ihtimali sadece %5.")}
        <p class="kucuk">Not: "iyimser" TL açısından yazıldı (düşük kur). Dövizi olan için tersi geçerlidir.</p>`;

    const olaylar = olaySenaryolari(s, kod, durum.ayar, gun, t.merkez);
    if (olaylar.length) {
        html += "<h4>Olay senaryoları</h4>" + olaylar.map(o => `<div class="senaryo ${o.ad.includes("Beklenen") ? "secili" : ""}"><div><span>${duzYazi(o.ad)}</span><b>${fiyatYaz(kod, o.deger)}</b><i class="${renkSinif(o.degisim)}">${yuzde(o.degisim)}</i></div><p>${duzYazi(o.aciklama)}</p></div>`).join("");
    }
    $("#senaryoSonuc").innerHTML = html;
}
function olasilikHesapla() {
    const kod = durum.secili;
    const s = seriAl(kod);
    if (!s) return;
    const gun = sayiOku($("#hedefVade").value);
    const hedef = sayiOku($("#hedefFiyat").value);
    const t = tahminYap(s, gun, tahminAyari(kod, gun));
    if (!t || !hedef) { $("#olasilikSonuc").innerHTML = '<p class="kucuk">Bir hedef seviye yazın.</p>'; return; }
    const ol = olasilikGuvenli(t, hedef);
    const vadeAd = { 1: "yarın", 7: "1 hafta içinde", 30: "1 ay içinde", 90: "3 ay içinde", 365: "1 yıl içinde" }[gun];
    $("#olasilikSonuc").innerHTML = `
        <div class="sonuc-satir"><span>${fiyatYaz(kod, hedef)} <b>üstünde</b> olma olasılığı (${vadeAd})</span><b class="yukari">%${sayi(ol.ustunde, 1)}</b></div> <div class="sonuc-satir"><span>${fiyatYaz(kod, hedef)} <b>altında</b> olma olasılığı</span><b class="asagi">%${sayi(ol.altinda, 1)}</b></div> <div class="sonuc-satir"><span>Merkezi tahmin</span><b>${fiyatYaz(kod, t.merkez)}</b></div> <p class="kucuk">Log-normal dağılım varsayımıyla, %${sayi(t.yillikOynaklik, 1)} yıllık oynaklık üzerinden hesaplandı.</p>`;
}

// ---------- FAİZ ----------

/* ISTEGE BAGLI POZITIF SAYI -- "bos" ile "0 yazdim" ayri seylerdir.

   OLCULDU (03.09.2026): mevduat vadesine 0 yazildi. Ekranda su cikti:
       Net faiz (1 gun) 83,63 TL   Vade sonu toplam 100.083,63 TL
   Kullanici 0 yazdi, uygulama 1 varsaydi ve HESAP YAPTI. Uyari yok.
   Kucuk "(1 gun)" etiketi tek iz; buyuk toplami okuyan gormez.
   Negatif vade yakalaniyordu, SIFIR kaciyordu -- cunku kod
   `sayiOku(...) || 1` yaziyordu ve JavaScript'te 0 yanlis sayilir.

   Bu, dosyanin ustunde zaten yazili olan `|| 0` tuzaginin ayni sinifi:
   orada bos anapara sessizce 0 oluyordu, burada yazilmis 0 sessizce 1
   oluyor. Kalip ayni: `||` ile varsayilan vermek, KULLANICININ YAZDIGI
   gecerli-gorunmeyen degeri de yutar.

   UC YERDE VARDI: mVade (|| 1), mDonem (|| 1), bbGun (|| 30).
   Ucu de bu kapidan geciyor -- yoksa dorduncusu eklenir.

   NEDEN `null` DONDURUP BORUYA VERMIYORUZ: `mevduatHesapla` vadeyi
   koruyor ama `donemSayisi` korumuyor (null olursa dongu hic donmez,
   toplamGun 0 cikar) ve `basabasKuru` da korumuyor (gun null olunca
   basabas kuru sessizce SPOT'a esitlenir). Yani null'i asagi
   akitmak yeni bir sessiz yanlis uretirdi. Cagiran taraf kendi
   kontrolunu yapar.

   UST DUZEYDE DURUYOR -- ilk yazdigimda baslatma islevinin ICINE
   koymustum ve `faizHesapla` onu goremedi: `istegeBagliPozitif is
   not defined`. Ekran bombos kaldi. Ayni dosyada `alisFiyatiOku`
   ic kapsamda kalabiliyor cunku yalniz orada kullaniliyor; bu ise
   iki ayri ust duzey islevden cagriliyor. */
function istegeBagliPozitif(alan, varsayilan) {
    const ham = String(alan.value || "").trim();
    if (ham === "") return varsayilan;              // bos: varsayilan mesru
    const v = sayiOku(ham);
    if (v === null || !isFinite(v) || v <= 0) return null;   // yazdi ama gecersiz
    return v;
}
function faizHesapla() {
    // Mevduat
    const bilesik = $("#mBilesik").checked;
    $("#mDonem").disabled = !bilesik;
    // ZORUNLU alanlar null ise HESAP YAPILMIYOR.
    // Eskiden `|| 0` vardi: bos ya da okunamayan ana para sessizce 0
    // oluyor, ekranda "Vade sonu toplam 0,00 ₺" yaziyordu. Daha kotusu
    // faiz alaninda `|| 0` %0 FAIZ demekti - sonuc dogru gorunen bir
    // yanlistir. Istege bagli alanlar (vade, stopaj, donem) makul
    // varsayilanlarini koruyor.
    const mAna = sayiOku($("#mAna").value);
    const mFaiz = sayiOku($("#mFaiz").value, "oran");
    if (mAna === null || mFaiz === null || mAna <= 0) {
        $("#mevduatSonuc").innerHTML =
            '<p class="kucuk">Ana para ve faiz oranını yazın. ' +
            'Örnek: 100.000 ve 37,5</p>';
    } else {
    const mVade = istegeBagliPozitif($("#mVade"), 1);
    const mStopaj = sayiOku($("#mStopaj").value, "oran") ?? 0;

    /* STOPAJ VADEYE GORE DEGISIR -- kullaniciya SOYLE, ezme.
       Alanin varsayilani duz %15 idi; en yaygin durum olan 6 aya kadar
       vadede gercek oran %17,5, yani net getiri OLDUGUNDAN YUKSEK
       gorunuyordu.

       Neden ezmiyoruz: kullanici kendi hesabinin oranini bilebilir ve
       karardan ONCE acilmis hesaplarda acilis tarihindeki oran gecerli.
       Ucuncu yol secildi: hesap ONUN orani ile yapilir, fark soylenir.
       Sessizce ezmek de sessizce yanlis hesaplamak da dogru degil. */
    const stopajKademe = mevduatStopajOrani(mVade);
    const stopajNotu = (stopajKademe !== null && Math.abs(mStopaj - stopajKademe) > 0.01)
        ? `<div class="stopaj-not" role="status"><p>${mVade} günlük vadede geçerli stopaj <b>%${sayi(stopajKademe, 2)}</b>;
           sonuç <b>yazdığınız %${sayi(mStopaj, 2)}</b> ile hesaplandı.</p>
           <button type="button" data-stopaj="${oranYaz(stopajKademe)}">%${oranYaz(stopajKademe)} yap</button>
           <details><summary>Oranlar nereden?</summary><p class="kucuk">Vadeye göre: 183 güne kadar %17,5 · 366 güne kadar
           %15 · daha uzun %10. Dayanak: 09.07.2025 tarihli Cumhurbaşkanı
           Kararı (sayı 10041). Karardan önce açılmış ve vadesi süren
           hesaplarda açılış tarihindeki oran geçerlidir.</p></details></div>`
        : "";

    const m = mevduatHesapla(mAna, mFaiz, mVade, mStopaj, bilesik,
        istegeBagliPozitif($("#mDonem"), 1));

    /* Gecersiz girdide SAYI GOSTERME. Once sifir donuyordu ve ekranda
       "Vade sonu toplam 0,00 TL" yaziyordu -- dogru gorunen bir yanlis.
       Simdi ne oldugu ve neden oldugu yaziliyor. */
    if (m.gecersiz) {
        $("#mevduatSonuc").innerHTML =
            '<p class="kucuk">Bu girdilerle hesap yapılamıyor. ' +
            'Vade en az 1 gün, ana para sıfırdan büyük ve ' +
            'stopaj oranı %0 ile %100 arasında olmalı.</p>';
    } else {
    $("#mevduatSonuc").innerHTML = `
        <div class="sonuc-satir"><span>Brüt faiz</span><b>${paraYaz(m.brutFaiz)}</b></div> <div class="sonuc-satir"><span>Stopaj kesintisi</span><b class="asagi">−${paraYaz(m.stopaj)}</b></div> <div class="sonuc-satir"><span>Net faiz (${m.toplamGun} gün)</span><b class="yukari">${paraYaz(m.netFaiz)}</b></div> <div class="sonuc-satir buyuk"><span>Vade sonu toplam</span><b>${paraYaz(m.vadeSonu)}</b></div> <div class="sonuc-satir"><span>Yıllık net getiri oranı</span><b>${yuzdeOn(m.netYillik)}</b></div> <div class="sonuc-satir"><span>Enflasyon %${sayi(durum.ayar.enflasyon, 2)} ise reel getiri</span> <b class="${reelGetiri(m.netYillik, durum.ayar.enflasyon) > 0 ? "yukari" : "asagi"}">${yuzdeOn(reelGetiri(m.netYillik, durum.ayar.enflasyon))}</b></div>` + stopajNotu;
    const sb = $("[data-stopaj]");
    if (sb) sb.onclick = () => { $("#mStopaj").value = sb.dataset.stopaj; faizHesapla(); };
    }
    }

    // Başabaş
    const kod = $("#bbVarlik").value;
    const s = seriAl(kod);
    if (s) {
        const spot = guncelFiyat(kod);
        const gun = istegeBagliPozitif($("#bbGun"), 30);
        const bbTl = sayiOku($("#bbTlFaiz").value, "oran");
        const bbDv = sayiOku($("#bbDvFaiz").value, "oran");
        // return KULLANILMIYOR: bu blok faizHesapla() icinde ve
        // return altindaki "reel getiri" ile "kredi" bolumlerini de
        // atlardi. Once yazip sonra fark ettim.
        if (bbTl === null || bbDv === null || gun === null) {
            /* `gun === null` = kullanici gun alanina 0/negatif/okunamaz
               bir sey yazdi. Eskiden `|| 30` ile sessizce 30 gune
               donuyordu; daha kotusu, null asagi aksaydi `gun/365` sifir
               olur ve basabas kuru SPOT'a esitlenirdi -- yani "kur hic
               artmasa da basabas" gibi tamamen yanlis bir sonuc. */
            $("#basabasSonuc").innerHTML = (gun === null)
                ? '<p class="kucuk">Vade gün sayısı sıfırdan büyük olmalı.</p>'
                : '<p class="kucuk">TL ve döviz faiz oranlarını yazın.</p>';
        } else {
        const bb = basabasKuru(spot, bbTl, bbDv,
            gun, sayiOku($("#bbStopaj").value, "oran") ?? 0);
        const t = tahminYap(s, gun, tahminAyari(kod, gun));
        let yorum = "";
        if (t) {
            const ol = olasilikGuvenli(t, bb.kur);
            yorum = `<div class="sonuc-satir"><span>Modelin ${gun} günlük merkezi tahmini</span><b>${fiyatYaz(kod, t.merkez)}</b></div> <div class="sonuc-satir"><span>Kurun başabaşı geçme olasılığı</span><b>%${sayi(ol.ustunde, 0)}</b></div> <p class="kucuk">${ol.ustunde > 55
                    ? "Model, kurun başabaşı geçmesini daha olası buluyor; yani bu senaryoda döviz önde biter."
                    : ol.ustunde < 45
                        ? "Model, kurun başabaşın altında kalmasını daha olası buluyor; yani bu senaryoda TL mevduat önde biter."
                        : "İki seçenek neredeyse başa baş görünüyor."}
 <b>Bu bir tahmindir, tavsiye değildir.</b></p>`;
        }
        $("#basabasSonuc").innerHTML = `
            <div class="sonuc-satir"><span>Son kur</span><b>${fiyatYaz(kod, spot)}</b></div> <div class="sonuc-satir"><span>TL mevduatın ${gun} günlük net getirisi</span><b>${yuzdeOn(bb.tlGetiri)}</b></div> <div class="sonuc-satir buyuk"><span>Başabaş kur</span><b>${fiyatYaz(kod, bb.kur)}</b></div> <div class="sonuc-satir"><span>Bunun için gereken artış</span><b>${yuzde(bb.gerekliArtis)}</b></div> ${yorum}`;
    }
    }

    // Reel getiri
    const rNom = sayiOku($("#rNominal").value, "oran");
    const rEnf = sayiOku($("#rEnf").value, "oran");
    if (rNom === null || rEnf === null) {
        $("#reelSonuc").innerHTML =
            '<p class="kucuk">Nominal getiri ve enflasyon oranını yazın.</p>';
    } else {
    const r = reelGetiri(rNom, rEnf);
    const anapara = 100000;
    $("#reelSonuc").innerHTML = `
        <div class="sonuc-satir buyuk"><span>Reel (gerçek) getiri</span><b class="${r > 0 ? "yukari" : "asagi"}">${yuzdeOn(r)}</b></div> <div class="sonuc-satir"><span>100.000 ₺'nin 1 yıl sonraki alım gücü</span><b>${paraYaz(anapara * (1 + r / 100))}</b></div> <p class="kucuk">${r > 0 ? "Paranız enflasyonun üstünde kazandırıyor; alım gücünüz artıyor."
            : "Nominal olarak kazanıyorsunuz ama alım gücünüz azalıyor."}</p>`;
    }

    // Kredi
    const kTutar = sayiOku($("#kTutar").value);
    const kFaiz = sayiOku($("#kFaiz").value, "oran");
    const kTaksit = sayiOku($("#kTaksit").value);
    if (kTutar === null || kFaiz === null || kTaksit === null || kTutar <= 0) {
        $("#krediSonuc").innerHTML =
            '<p class="kucuk">Kredi tutarı, faiz oranı ve taksit sayısını yazın.</p>';
        return;
    }
    const k = krediHesapla(kTutar, kFaiz, kTaksit, $("#kVergi").checked);
    $("#krediSonuc").innerHTML = `
        <div class="sonuc-satir buyuk"><span>Aylık taksit</span><b>${paraYaz(k.taksit)}</b></div> <div class="sonuc-satir"><span>Toplam ödeme</span><b>${paraYaz(k.toplamOdeme)}</b></div> <div class="sonuc-satir"><span>Toplam faiz</span><b class="asagi">${paraYaz(k.toplamFaiz)}</b></div> <div class="sonuc-satir"><span>Vergili aylık maliyet</span><b>${yuzdeOn(k.efektifAylik)}</b></div> <div class="sonuc-satir"><span>Yıllık bileşik maliyet</span><b>${yuzdeOn(k.yillikMaliyet)}</b></div>`;
}

// ---------- EKONOMİ ----------

function ekonomiCiz() {
    // Faiz kartları
    const onemli = ["USD", "EUR", "GBP", "CHF", "JPY"];
    const kutu = (ad, deger, d) => `<label class="ln"><span>${ad} (%)</span><input type="text" inputmode="decimal" autocomplete="off" value="${oranYaz(deger)}" data-faiz="${d}" /></label>`;
    const html = kutu("TCMB politika faizi", durum.ayar.tlFaiz, "TL") + kutu("TL mevduat faizi", durum.ayar.mevduatFaiz, "MEVDUAT") +
        kutu("Yıllık enflasyon", durum.ayar.enflasyon, "ENFLASYON") + onemli.map(kod => kutu(kisaAd(kod).replace(" (100)", "") + " faizi", yabanciFaizAl(kod), kod)).join("");
    $("#faizKartlari").innerHTML = html;
    $$("#faizKartlari input").forEach(inp => {
        inp.onchange = () => {
            const d = inp.dataset.faiz, ham = sayiOku(inp.value, "oran");
            // Okunamayan girdi %0 faiz demek DEGILDIR. parseFloat(...)||0
            // yuzunden "12,5" yazan kullanicinin faizi sessizce sifirlaniyordu.
            if (ham === null) {
                // Kutuya eski degeri geri yaz ki kullanici ne oldugunu gorsun.
                inp.value = oranYaz(d === "TL" ? durum.ayar.tlFaiz
                          : d === "MEVDUAT" ? durum.ayar.mevduatFaiz
                          : d === "ENFLASYON" ? durum.ayar.enflasyon : yabanciFaizAl(d));
                return;
            }
            const deger = ham;
            if (d === "TL") durum.ayar.tlFaiz = deger;
            else if (d === "MEVDUAT") durum.ayar.mevduatFaiz = deger;
            else if (d === "ENFLASYON") durum.ayar.enflasyon = deger;
            else { durum.ayar.yabanciFaiz = durum.ayar.yabanciFaiz || {}; durum.ayar.yabanciFaiz[d] = deger; }
            durum.ayar.faizGuncelleme = isoTarih(new Date());   // hatırlatıcı bunu kullanır
            ayarYaz(durum.ayar);
            uyarilariCiz();
            faizAlanlari();
            ekonomiCiz();
        };
    });

    // Makro tablo
    if (durum.makro && durum.makro.enflasyon) {
        const satir = (ad, dizi, ek) => {
            if (!dizi || !dizi.length) return "";
            const son = dizi[dizi.length - 1];
            return `<tr><td>${ad}</td><td><b>${ek === "%" ? "%" : ""}${sayi(son.deger, 2)}${ek === "%" ? "" : ek}</b></td><td>${son.yil}</td></tr>`;
        };
        $("#makroTablo").innerHTML = `<div class="tablo-sar"><table><thead><tr> <th>Gösterge</th><th>Değer</th><th>Yıl</th></tr></thead><tbody> ${satir("Enflasyon (TÜFE, yıllık ort.)", durum.makro.enflasyon, "%")}
            ${satir("Büyüme (GSYH)", durum.makro.buyume, "%")}
            ${satir("İşsizlik", durum.makro.issizlik, "%")}
            ${satir("Kişi başı gelir", durum.makro.kisiBasiGsyh, " $")}
 </tbody></table></div> <p class="kucuk">Kaynak: Dünya Bankası (yıllık, resmî). Aylık TÜİK verisinden farklı olabilir.</p>`;
        const e = durum.makro.enflasyon;
        grafikCiz("#makroGrafik", e.map(x => x.yil + "-01-01"), e.map(x => x.deger), null, { oku: "#makroOku", bas: "Yıllık enflasyon (%)" });
    } else {
        $("#makroTablo").innerHTML = '<p class="kucuk">Makro veri alınamadı (internet yok olabilir).</p>';
    }

    // TL performansı
    const perf = PARALAR.map(p => {
        const s = seriAl(p.kod);
        if (!s) return null;
        const o = varlikOzeti(p.kod, durum.veri.tarihler, s);
        return { p: p, yil: o.yil, tlKaybi: o.yil !== null ? (1 - 1 / (1 + o.yil / 100)) * 100 : null };
    }).filter(x => x && x.yil !== null).sort((a, b) => b.yil - a.yil);

    /* LISTE KESILIYOR AMA DOLAR TAM LISTEDE ARANIYOR (06.09.2026).
       Onceden `.slice(0, 12)` ZINCIRIN ICINDEYDI ve asagidaki ozet
       cumlesi dolari KESILMIS listede ariyordu:
           perf.find(x => x.p.kod === "USD") ? ... : 0
       PARALAR 29 para iceriyor ve liste TL karsisindaki yillik getiriye
       gore siralaniyor. Dolardan daha cok deger kazanan 12 para olmasi
       gayet olagan -- o zaman `find` bos donuyor ve cumle su hale
       geliyordu:
           "TL'nin dolar karsisindaki 1 yillik alim gucu kaybi: %0,0"
       Yani ekran, liranin dolar karsisinda HIC deger kaybetmedigini
       soyluyordu. Bu bir doviz uygulamasinin Ekonomi sekmesindeki TEK
       ozet cumlesi.

       IKI AYRI KUSUR VARDI:
       1) Arama, gosterim icin kisaltilmis listede yapiliyordu. Gosterim
          kisitini veri kisiti sanmak.
       2) Yedek deger 0 idi. Bilinmeyen bir buyuklugu 0 diye yazmak,
          "kayip yok" demektir -- bu takimin defalarca kapattigi
          sessiz sifir sinifi.

       Artik dolar TAM listede araniyor; gercekten yoksa 0 degil "-"
       yaziliyor ve neden bilinmedigi soyleniyor. */
    const perfTumu = perf;
    const perfGoster = perf.slice(0, 12);
    const enBuyuk = Math.max(...perfGoster.map(x => Math.abs(x.yil)));
    const usdKaydi = perfTumu.find(x => x.p.kod === "USD");
    $("#tlPerformans").innerHTML = perfGoster.map(x => `
        <div class="sonuc-satir perf"><span>${kisaAd(x.p.kod)}</span><u style="width:${(Math.abs(x.yil) / enBuyuk * 70).toFixed(0)}px" class="${x.yil > 0 ? "asagi" : "yukari"}"></u><b class="${x.yil > 0 ? "asagi" : "yukari"}">${yuzde(x.yil)}</b></div>`).join("") +
        `<p class="kucuk">Pozitif = o para TL karşısında değer kazandı, yani TL değer kaybetti.
        TL'nin dolar karşısındaki 1 yıllık alım gücü kaybı: <b>${
            usdKaydi ? "%" + sayi(usdKaydi.tlKaybi, 1) : "bilinmiyor"
        }</b>${usdKaydi ? "" : " <span class=\"kucuk\">(dolar için 1 yıllık geçmiş yok)</span>"}.</p>`;

    // Madenler
    const madenSatir = MADENLER.map(m => {
        const s = seriAl(m.kod);
        if (!s) return "";
        const o = varlikOzeti(m.kod, durum.veri.tarihler, s);
        return `<tr><td>${kisaAd(m.kod)}</td><td><b>${fiyatYaz(m.kod, guncelFiyat(m.kod))}</b></td> <td class="${renkSinif(o.gun)}">${yuzde(o.gun)}</td><td class="${renkSinif(o.yil)}">${yuzde(o.yil)}</td></tr>`;
    }).join("");
    const oran = durum.madenler.XAU && durum.madenler.XAG ? durum.madenler.XAU / durum.madenler.XAG : null;
    $("#madenTablo").innerHTML = `<div class="tablo-sar"><table><thead><tr> <th>Varlık</th><th>Fiyat</th><th>Gün</th><th>Yıl</th></tr></thead><tbody>${madenSatir}</tbody></table></div> ${durum.onsGecmis.XAU ? "" : `<p class="kucuk"style="color:var(--uyari)">Altının dolar geçmişi henüz
            yüklenmedi. O yüzden aşağıdaki değişim yüzdeleri <b>yalnızca kur hareketini</b> yansıtıyor
            (altının kendi dolar fiyatı sabit varsayıldı). Birkaç saniye içinde tazelenir.</p>`}
        ${oran ? `<p class="kucuk">Altın/Gümüş oranı: <b>${sayi(oran, 1)}</b>. 1 ons altın kaç ons gümüş eder?
        Tarihsel ortalama 60-70 civarındadır; yüksek değerler gümüşün altına göre ucuz olduğuna işaret sayılır.</p>` : ""}`;

    /* VERI KAYNAKLARI — Turkiye ve yabanci AYRI basliklar altinda.
       Kullanicinin istegi: "her verinin ciktigi kaynagi ayri ayri
       yazmaliyiz, Turkiye'ye gore ayri yabanci kaynaklari ayri."

       Sira bilerek boyle: once uygulamanin GERCEKTEN cektigi veri,
       sonra Turkiye kaynaklari. Turkiye basligini one alsaydik,
       uygulama oradan veri cekiyormus izlenimi verirdi. */
    {
        const satir = (x) => duzYazi(`<div class="analiz"><h4>${x.veri}</h4><p>${x.kaynak}</p><p class="kucuk">${x.tazelik}</p>
            ${x.uyari ? `<p class="kucuk">${x.uyari}</p>` : ""}${x.adres ? `<p><a href="${x.adres}" target="_blank" rel="noopener">Kaynağı aç</a></p>` : ""}</div>`);

        const bakilacak = (yerliMi) => IZLENECEKLER.filter(x => x.yerli === yerliMi)
            .map(x => duzYazi(`<div class="analiz"><h4>${x.ad}</h4><p>${x.neden}</p><p><a href="${x.adres}" target="_blank" rel="noopener">${x.nereden}</a></p></div>`)).join("");

        const yabanci = VERI_KAYNAKLARI.filter(x => x.yerli === false);
        const kendi = VERI_KAYNAKLARI.filter(x => x.yerli === null);

        $("#veriKaynaklari").innerHTML =
            `<h3>Yabancı kaynaklar: uygulamanın otomatik çektiği veri</h3>` +
            `<p class="kucuk">Ekrandaki sayıların hepsi buradan geliyor.
             Bir sayı iki kaynağın çarpımıysa ikisi de yazılı.</p>` +
            yabanci.map(satir).join("") +
            `<h3>Sizin girdiğiniz veri</h3>` +
            kendi.map(satir).join("") +
            `<h3>Türkiye kaynakları: kendiniz bakmanız gerekenler</h3>` +
            `<p class="kucuk">${duzYazi(TURKIYE_KAYNAKLARI_NOTU)}</p>` +
            bakilacak(true) +
            `<h3>Yabancı kaynaklar: kendiniz bakmanız gerekenler</h3>` +
            `<p class="kucuk">Bunlar da otomatik çekilmiyor ama kuru doğrudan
             etkiliyor.</p>` +
            bakilacak(false);

        /* PAYDA DENETIMI: hicbir madde gruplarin disinda kalmamali.
           Ilk halde regex ile ayrilmisti ve 8 maddenin 2'si hicbir
           basligin altina girmemisti -- ekranda eksik olan sey cokme
           uretmez, sadece YOKTUR. O yuzden sayilar karsilastiriliyor. */
        const gruplanan = IZLENECEKLER.filter(x => x.yerli === true || x.yerli === false).length;
        if (gruplanan !== IZLENECEKLER.length) {
            $("#veriKaynaklari").insertAdjacentHTML("beforeend",
                `<p class="kucuk" style="color:var(--uyari)">Not: ${IZLENECEKLER.length - gruplanan}
                 gösterge etiketsiz kaldığı için listelenemedi.</p>`);
        }
    }

    // Faizin en son ne zaman güncellendiği
    $("#faizGuncelBilgi").innerHTML = durum.ayar.faizGuncelleme
        ? `Son güncelleme: <b>${tarihYaz(durum.ayar.faizGuncelleme)}</b>.`
        : `Oranlar <b>${tarihYaz(FAIZ_TARIHI)}</b> tarihinde kaynaklardan alındı. Enflasyon Kasım 2026, mevduat 18 Aralık haftasının ortalaması.`;
}

// ---------- PORTFÖY ----------
// İki tür varlık var: (1) kuru otomatik gelen paralar/madenler,
// (2) fiyatı kullanıcının elle girdiği fonlar (TEFAS canlı veri açık değil).

function portfoyKalemleri() {
    const kalemler = [];
    const usdSon = durum.veri.seriler.USD[durum.veri.seriler.USD.length - 1];

    (durum.ayar.portfoy || []).forEach((x, i) => {
        const v = varlikBul(x.kod);
        if (!v) return;
        const fiyat = guncelFiyat(x.kod);
        // Ons altın dolar cinsindendir; TL'ye çevrilir
        const tlFiyat = x.kod === "ONSALTIN" ? fiyat * usdSon : fiyat;
        kalemler.push({
            tur: "varlik", dizin: i, kod: x.kod, ad: v.ad, simge: v.bayrak,
            miktar: x.miktar, carpan: v.carpan, fiyat: tlFiyat, alis: x.alis, deger: tlFiyat * x.miktar
        });
    });

    (durum.ayar.fonlar || []).forEach(f => {
        kalemler.push({
            tur: "fon", id: f.id, ad: f.ad, simge: "FON",
            miktar: f.miktar, fiyat: f.fiyat, alis: f.alis,
            deger: f.fiyat * f.miktar, guncelleme: f.guncelleme
        });
    });

    return kalemler;
}
function portfoyCiz() {
    const kalemler = portfoyKalemleri();
    if (!kalemler.length) {
        $("#portfoyListe").innerHTML = "";
        $("#portfoyOzet").innerHTML = '<p class="bos">Elinizdeki dolar, altın ya da fonu ekleyin; toplam değerini ve kârınızı burada görün. Yalnızca bu cihazda saklanır.</p>';
        return;
    }

    const renkler = ["#4dd4c0", "#7aa2ff", "#ffb347", "#ff6b6b", "#a78bfa", "#35d07f", "#f472b6", "#60a5fa"];
    /* KÂR/ZARARIN PAYI İLE PAYDASI AYNI KALEMLERDEN GELMELİ.

       KUSUR (06.09.2026'da ölçülerek bulundu): `toplam` BÜTÜN
       kalemleri sayıyordu, `toplamMaliyet` ise yalnız alış fiyatı
       GİRİLMİŞ olanları. Sonra kâr `toplam - toplamMaliyet` diye
       hesaplanıyordu — iki farklı kümenin farkı.

       Alış fiyatını boş bırakmak DESTEKLENEN bir seçenek: alanın
       kendi ipucu "boş bırakılabilir" diyor. Yani kullanıcı kuralına
       uyarak kullanıyor ve karşılığında şişmiş bir kâr görüyor.

       ÖLÇÜLDÜ: 1000 dolar (alış 40) + 10 gram altın (alış boş),
       güncel 41 TL ve 4.500 TL iken ekranda
           "Kâr / zarar  46.000,00 ₺ (+115,00%)"
       yazıyordu. Doğrusu 1.000,00 ₺ (+%2,50). KIRK ALTI KAT.

       İşaret bile dönebiliyordu: gerçekte zararda olan bir portföy
       kârda görünebiliyordu.

       Hiç kimse alış girmezse satır zaten gizleniyordu; yani hata
       YALNIZCA karışık portföyde çıkıyor ve hiçbir uyarı vermiyor.
       Satır bazlı yüzdeler doğru çalıştığı için ekranda tutarsızlık
       da görünmüyordu — özet kirli, satırlar temiz.

       DÜZELTME: kâr yalnız MALİYETİ BİLİNEN kalemlerden hesaplanıyor,
       ve maliyeti bilinmeyen bir kısım varsa kullanıcıya SÖYLENİYOR.
       Sessizce eksik hesaplamak, yanlış hesaplamanın kibar hâlidir. */
    let toplam = 0, toplamMaliyet = 0, maliyetliDeger = 0, maliyetsizDeger = 0;
    kalemler.forEach((k, i) => {
        k.renk = renkler[i % renkler.length];
        toplam += k.deger;
        if (k.alis) {
            toplamMaliyet += k.alis * k.miktar;
            maliyetliDeger += k.deger;
        } else {
            maliyetsizDeger += k.deger;
        }
    });

    // 1 ay sonrası aralık: her varlığın kendi bandı toplanır.
    // Fonların tahmini yok (fiyat geçmişi yok) — oldukları gibi sayılır, bu ayrıca belirtilir.
    let alt = 0, ust = 0, merkez = 0, tahminsiz = 0;
    kalemler.forEach(k => {
        if (k.tur === "fon") { alt += k.deger; ust += k.deger; merkez += k.deger; tahminsiz += k.deger; return; }
        const seri = seriAl(k.kod);
        const t = seri ? tahminYap(seri, 30, tahminAyari(k.kod, 30)) : null;
        if (t) {
            const carpan = k.deger / t.spot;
            alt += t.alt68 * carpan; ust += t.ust68 * carpan; merkez += t.merkez * carpan;
        } else { alt += k.deger; ust += k.deger; merkez += k.deger; tahminsiz += k.deger; }
    });

    const usdKur = durum.veri.seriler.USD[durum.veri.seriler.USD.length - 1];
    /* Pay da payda da AYNI kalemlerden: maliyeti bilinenler. */
    const kar = toplamMaliyet ? maliyetliDeger - toplamMaliyet : null;

    $("#portfoyOzet").innerHTML = `<p class="etiket">Toplam değer</p><p class="dev">${paraYaz(toplam)}</p>
        ${kar !== null ? `<p class="kar ${kar >= 0 ? "yukari" : "asagi"}">${kar >= 0 ? "Kâr" : "Zarar"} ${paraYaz(Math.abs(kar))} (${yuzde(kar / toplamMaliyet * 100)})</p>` : ""}
        <div class="dagilim">${kalemler.map(k => `<i style="width:${k.deger / toplam * 100}%;background:${k.renk}"></i>`).join("")}</div>
        <div class="sonuc-satir"><span>Dolar karşılığı</span><b>${sayi(toplam / usdKur, 2)} $</b></div>
        <div class="sonuc-satir"><span>1 ay sonra merkezi tahmin</span><b>${paraYaz(merkez)}</b></div>
        <div class="sonuc-satir"><span>1 ay sonra %68 aralık</span><b>${paraYaz(alt)} – ${paraYaz(ust)}</b></div>
        <p class="kucuk">Tahminler istatistiksel hesaplardır; yatırım tavsiyesi değildir.</p>
        ${maliyetsizDeger > 0 && kar !== null ? `<p class="kucuk">Kâr / zarar, portföyün
            <b>${paraYaz(maliyetliDeger)}</b> kadarlık kısmı için hesaplandı. Geri kalan
            ${paraYaz(maliyetsizDeger)} için alış fiyatı girilmedi, o kısım hesaba
            KATILMADI. Alış fiyatlarını girerseniz gerçek kârınızı görürsünüz.</p>` : ""}
        ${tahminsiz > 0 ? `<p class="kucuk">Portföyün ${paraYaz(tahminsiz)} kadarlık kısmı
            fiyat geçmişi olmadığı için tahmine katılmadı, olduğu gibi sayıldı.</p>` : ""}`;

    $("#portfoyListe").innerHTML = kalemler.map(k => {
        const kazanc = k.alis ? (k.fiyat / k.alis - 1) * 100 : null, fon = k.tur === "fon";
        const eski = fon && (!k.guncelleme || (new Date(isoTarih(new Date())) - new Date(k.guncelleme)) / 86400000 > 14);
        return `<div class="kayit"><i class="renk" style="background:${k.renk}"></i><span><b>${fon ? metinKacis(k.ad) : kisaAd(k.kod)}</b><small>${k.carpan ? `${sayiMetni(k.miktar * k.carpan)} adet, ${k.carpan} tanesi ${paraYaz(k.fiyat)}` : `${sayiMetni(k.miktar)} × ${paraYaz(k.fiyat)}`}, %${sayi(k.deger / toplam * 100, 1)} pay${
            fon ? `<br><span class="${eski ? "eski" : ""}">fiyat ${k.guncelleme ? tarihYaz(k.guncelleme) : "girilmedi"}</span>` : ""}</small></span>
            <span class="tutar"><b>${paraYaz(k.deger)}</b>${kazanc !== null ? `<small class="${kazanc >= 0 ? "yukari" : "asagi"}">${yuzde(kazanc)}</small>` : ""}</span>
            <button class="ikon sil" data-sil-tur="${k.tur}" data-sil="${fon ? k.id : k.dizin}" aria-label="${fon ? metinKacis(k.ad) : kisaAd(k.kod)} kaydını sil">${simge("kapat")}</button></div>${
            fon ? `<div class="fon-guncelle"><label class="ln"><span>Yeni birim fiyat</span><input type="text" inputmode="decimal" autocomplete="off" placeholder="${sayi(k.fiyat, 4)}" data-fon-fiyat="${k.id}" /></label><button class="dugme" data-fon-kaydet="${k.id}">Güncelle</button></div>` : ""}`;
    }).join("");
    $$("[data-fon-fiyat]").forEach(i => paraAlani(i));

    $$("#portfoyListe .sil").forEach(b => b.onclick = () => {
        // Yanlışlıkla silinen kayıt geri alınabilsin: listenin silmeden önceki hâli tutulur
        const once = { fonlar: (durum.ayar.fonlar || []).slice(), portfoy: (durum.ayar.portfoy || []).slice() };
        const ciz = () => { ayarYaz(durum.ayar); portfoyCiz(); uyarilariCiz(); };
        if (b.dataset.silTur === "fon") durum.ayar.fonlar = once.fonlar.filter(f => f.id !== b.dataset.sil);
        else durum.ayar.portfoy.splice(parseInt(b.dataset.sil, 10), 1);
        ciz();
        geriAl("Kayıt silindi", () => { durum.ayar.fonlar = once.fonlar; durum.ayar.portfoy = once.portfoy; ciz(); });
    });

    $$("[data-fon-kaydet]").forEach(b => b.onclick = () => {
        const id = b.dataset.fonKaydet;
        const kutu = document.querySelector(`[data-fon-fiyat="${id}"]`);
        // PARA alani: "1.234,56" gibi Turkce yazim parseFloat'ta 1,234 olur.
        const yeni = sayiOku(kutu.value);
        if (yeni === null || yeni <= 0) { kutu.focus(); kutu.select(); return; }
        const f = (durum.ayar.fonlar || []).find(x => x.id === id);
        if (f) { f.fiyat = yeni; f.guncelleme = isoTarih(new Date()); ayarYaz(durum.ayar); portfoyCiz(); uyarilariCiz(); }
    });
}

// ---------- GÖRÜNÜM ----------

const RENKLER = [
    { kod: "varsayilan", ad: "Lacivert" }, { kod: "okyanus", ad: "Petrol" }, { kod: "orman", ad: "Yeşil" },
    { kod: "gunbatimi", ad: "Kiremit" }, { kod: "lavanta", ad: "Mor" }, { kod: "gri", ad: "Antrasit" }
];

// Hangi cihazdayız? Eşik 900px: bunun altı telefon/tablet, üstü bilgisayar sayılır.
// (genişlik her soruda yeniden ölçülmez: ölçmek sayfayı baştan düzenletiyor)
let genislik = window.innerWidth;
window.addEventListener("resize", () => { genislik = window.innerWidth; });
function cihazTuru() { return genislik >= 900 ? "pc" : "mobil"; }

// O cihazın kendi ayarını verir
function gorunumAyari() {
    if (!durum.ayar.gorunum) durum.ayar.gorunum = { pc: { mod: "tam", renk: "varsayilan" }, mobil: { mod: "sade", renk: "varsayilan" } };
    const t = cihazTuru();
    if (!durum.ayar.gorunum[t]) durum.ayar.gorunum[t] = { mod: t === "pc" ? "tam" : "sade", renk: "varsayilan" };
    return durum.ayar.gorunum[t];
}

function gorunumUygula() {
    const g = gorunumAyari(), renk = g.renk || "varsayilan", pc = cihazTuru() === "pc", kok = document.documentElement;
    document.body.classList.toggle("sade", g.mod !== "tam");
    kok.dataset.renk = renk;
    // Liste bilgisayarda sol sütunda hep durur, telefonda yaprakta açılır: tek liste, iki yer
    const yer = $(pc ? "#listeSol" : "#listePanel");
    if ($("#listeGovde").parentElement !== yer) { yer.appendChild($("#listeGovde")); if (pc && $("#tumPanel").open) $("#tumPanel").close(); }
    if (pc) piyasaCiz();
    const zemin = getComputedStyle(kok).getPropertyValue("--bant").trim();
    if (zemin) $('meta[name="theme-color"]').content = zemin;
    $$("#temaSec button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tema === durum.ayar.tema)));
    $$("#modSec button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mod === g.mod)));
    $$("#renkSecenekleri button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.renk === renk)));
    $("#ayarCihaz").textContent = `Renk ve tahmin ekranı seçimi yalnızca ${pc ? "bilgisayar" : "telefon"} görünümünü değiştirir.`;
}

const koyuSorgu = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
function temayiUygula() {
    const t = durum.ayar.tema !== "otomatik" ? durum.ayar.tema : koyuSorgu && koyuSorgu.matches ? "koyu" : "acik";
    document.documentElement.dataset.tema = t;
}

function gorunumKur() {
    /* BİR KEZLİK GÖÇ: eski sürümlerde varsayılan "acik" diye kaydedilmişti ama
       kullanıcı açık SEÇMEMİŞTİ; telefonu karanlık kipte olan beyaz sayfa görüyordu. */
    if (durum.ayar.tema === "acik" && !durum.ayar.temaSecildi) { durum.ayar.tema = "otomatik"; ayarYaz(durum.ayar); }
    temayiUygula();
    // Sayfa açıkken cihaz kip değiştirirse takip et; yalnız kullanıcının kendi seçimi yokken
    if (koyuSorgu) {
        const dinle = () => { if (durum.ayar.tema === "otomatik") { temayiUygula(); gorunumUygula(); } };
        if (koyuSorgu.addEventListener) koyuSorgu.addEventListener("change", dinle);
        else if (koyuSorgu.addListener) koyuSorgu.addListener(dinle);
    }
    $("#renkSecenekleri").innerHTML = RENKLER.map(r => `<button data-renk="${r.kod}" aria-label="${r.ad}" title="${r.ad}"><i></i></button>`).join("");
    $$("#temaSec button").forEach(b => b.onclick = () => {
        durum.ayar.tema = b.dataset.tema;
        durum.ayar.temaSecildi = b.dataset.tema !== "otomatik";
        ayarYaz(durum.ayar); temayiUygula(); gorunumUygula();
    });
    $$("#modSec button").forEach(b => b.onclick = () => { gorunumAyari().mod = b.dataset.mod; ayarYaz(durum.ayar); gorunumUygula(); });
    $$("#renkSecenekleri button").forEach(b => b.onclick = () => { gorunumAyari().renk = b.dataset.renk; ayarYaz(durum.ayar); gorunumUygula(); });
    // Bilgisayarda yer bol: bu bölümler açık başlar
    if (cihazTuru() === "pc") $$("#otomatikKutu, [data-acik]").forEach(d => { d.open = true; });
    $("#ayrintiAcBtn").onclick = () => { gorunumAyari().mod = "tam"; ayarYaz(durum.ayar); gorunumUygula(); tahminCiz(); };
}

// ---------- YAPRAKLAR (alttan açılan paneller) ----------
/* Yerleşik <dialog>: odağı içeride tutar, Esc ve telefonun geri tuşu kapatır. */
function yaprakAc(d) {
    if (d.open) return;
    d.classList.remove("kapaniyor");
    d.showModal();
}
function yaprakKapat(d) {
    if (!d.open || d.classList.contains("kapaniyor")) return;
    d.classList.add("kapaniyor");
    const bitir = () => { d.classList.remove("kapaniyor"); if (d.open) d.close(); };
    setTimeout(bitir, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150);
}
function yapraklariKur() {
    $$("dialog").forEach(d => {
        d.addEventListener("click", e => { if (e.target === d) yaprakKapat(d); });      // dışına dokununca
        d.querySelector("[data-kapat]").onclick = () => yaprakKapat(d);
    });
}

// ---------- SAYFALAR ----------

// Sayfa adları ↔ adres çıpası ("…/#tahmin" doğrudan tahmin ekranını açar)
const CIPALAR = { sPiyasa: "piyasa", sTahmin: "tahmin", sFaiz: "faiz", sEkonomi: "ekonomi", sPortfoy: "portfoy", sAlarm: "alarm", sAraclar: "araclar" };

function sayfaAcik(id) { return document.body.dataset.sayfa === id; }

function sayfaGoster(hedef) {
    const yeni = document.body.dataset.sayfa !== hedef;
    document.body.dataset.sayfa = hedef;
    $$(".sayfa").forEach(s => s.classList.toggle("aktif", s.id === hedef));
    const alt = cihazTuru() !== "pc" && !["sPiyasa", "sTahmin", "sAraclar"].includes(hedef) ? "sAraclar" : hedef;
    $$(".sekme").forEach(b => b.dataset.hedef === alt ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    if (yeni) window.scrollTo(0, 0);
    if (hedef === "sPiyasa") { ibreKoy(); anaCiz(); }
    if (hedef === "sTahmin") tahminCiz();
    if (hedef === "sFaiz") faizHesapla();
    if (hedef === "sAlarm") { alarmListeCiz(); otomatikAyarCiz(); }
    if (hedef === "sAraclar") { alarmListeCiz(); kurulumKutusuCiz(); }
    if (hedef === "sEkonomi" && durum.veri) ekonomiCiz();
    if (hedef === "sPortfoy" && durum.veri) portfoyCiz();
}

/* Telefonun geri tuşu: Kur ekranından gidilen her yerden Kur ekranına döner. */
function sekmeAc(hedef) {
    if (sayfaAcik(hedef)) { window.scrollTo(0, 0); return; }
    const adres = "#" + CIPALAR[hedef], st = history.state || {};
    try {
        if (hedef === "sPiyasa" && st.kurdan) { history.back(); return; }
        if (sayfaAcik("sPiyasa")) history.pushState({ kurdan: 1 }, "", adres);
        else history.replaceState(st, "", hedef === "sPiyasa" ? location.pathname + location.search : adres);
    } catch (e) { }
    sayfaGoster(hedef);
}
function cipaSayfasi() {
    const c = (location.hash || "").slice(1);
    return Object.keys(CIPALAR).find(k => CIPALAR[k] === c) || "sPiyasa";
}

// ---------- VERİ YÜKLEME ----------

// Altın ve bitcoinin DOLAR cinsinden geçmişi.
// Neden CoinGecko? Ücretsiz, anahtarsız ve tarayıcıdan çağrılmasına izin veriyor (CORS açık).
// Altın için PAX Gold (PAXG) kullanılır: 1 token = 1 ons altın karşılığıdır, fiyatı altını takip eder.
// Son nokta, anlık ons fiyatına oranlanarak hizalanır ki grafikte kopukluk olmasın.
const GECMIS_ONBELLEK = "kurGecmisOnbellek";
// CoinGecko ucretsiz katmaninda dakikada birkac istek hakki var. 8 varligin
// gecmisini her acilista cekince sinira takiliyor ve yarisi gelmiyordu.
// Cozum: ham dolar serisini gunluk onbellege almak.
function gecmisOnbellekOku(ad) {
    try {
        const t = JSON.parse(localStorage.getItem(GECMIS_ONBELLEK) || "{}");
        const k = t[ad];
        if (!k) return null;
        /* Gun anahtari YEREL: `toISOString()` gece 00:00-03:00 arasi
           bir gun geriye duserdi, yani gunluk tazelik siniri saat
           03:00'e kayardi. `isoTarih` artik yerel gunu veriyor. */
        const bugun = isoTarih(new Date());
        return k.tarih === bugun ? k.veri : null;      // gunde bir tazelenir
    } catch (e) { return null; }
}
function gecmisOnbellekYaz(ad, veri) {
    try {
        const t = JSON.parse(localStorage.getItem(GECMIS_ONBELLEK) || "{}");
        t[ad] = { tarih: isoTarih(new Date()), veri: veri };   /* yerel gun */
        localStorage.setItem(GECMIS_ONBELLEK, JSON.stringify(t));
    } catch (e) { /* depo doluysa sessizce gec */ }
}
async function dolarGecmisiCek(coingeckoAdi, tarihler, anlikFiyat) {
    try {
        const onbellekli = gecmisOnbellekOku(coingeckoAdi);
        const ham = onbellekli || await (async () => {
            const y = await fetch(`https://api.coingecko.com/api/v3/coins/${coingeckoAdi}/market_chart?vs_currency=usd&days=365&interval=daily`);
            if (!y.ok) return null;
            const v = await y.json();
            if (v.prices && v.prices.length >= 100) { gecmisOnbellekYaz(coingeckoAdi, v.prices); return v.prices; }
            return null;
        })();
        if (!ham) return null;
        return dolarSerisiHizala(ham, tarihler, anlikFiyat);
    } catch (e) { return null; }
}
// Ham CoinGecko serisini ([[zaman, fiyat], ...]) bizim tarih eksenimize oturtur.
// Fetch'ten ayrildi ki onbellekten gelen veri de ayni yoldan gecsin.
function dolarSerisiHizala(hamFiyatlar, tarihler, anlikFiyat) {
    const harita = {};
    /* BURASI BILEREK UTC -- `isoTarih` ile YEREL gune cevirmeyin.
       Iki taraf da API kaynakli: CoinGecko epoch damgasi ve asagida
       eslesecek `tarihler` ekseni (Frankfurter/ECB'nin kendi tarih
       dizeleri). Ikisi de UTC tabanli oldugu icin anahtarlar UTC
       uretilmeli. Yerele cevirmek kripto fiyatlarini FX eksenine gore
       bir gun kaydirir -- yani buradaki "duzeltme" kusur URETIR.
       (1 Eylul 2026: projedeki oteki `toISOString` cagrilari yerele
       cevrildi, bu bilerek disarida birakildi.) */
    hamFiyatlar.forEach(p => { harita[new Date(p[0]).toISOString().slice(0, 10)] = p[1]; });

    // Bizim iş günü eksenimize oturt (o gün yoksa bir öncekini taşı)
    let sonBilinen = null;
    const dizi = tarihler.map(t => { if (harita[t]) sonBilinen = harita[t]; return sonBilinen; });

    // Anlık fiyata hizala (kaynaklar arası küçük farkı gider)
    const sonDeger = dizi.filter(x => x).pop();
    if (anlikFiyat && sonDeger) {
        const oran = anlikFiyat / sonDeger;
        return dizi.map(x => x ? x * oran : null);
    }
    return dizi;
}

function kaydet() {
    onbellekYaz({ kur: durum.veri, madenler: durum.madenler, makro: durum.makro, kurAlindi: durum.kurAlindi, madenZaman: durum.madenZaman });
}

/* Modelin ölçümü saklanır. Dolar geçmişi SONRADAN gelirse eldeki ölçüm yalnız kur
   hareketinden yapılmıştır ve altının aralığını yanlış gösterir: atılıp yeniden yapılır. */
function gecmisKoy(kaynak, seri) { durum.onsGecmis[kaynak] = seri; kalibrasyonTemizle(); }

/* Bugün indirilmiş dolar geçmişleri varsa hemen bağla. Yoksa altının yüzdesi yalnız
   dolar kurunun hareketi olurdu (internetsiz açılışta +0,14 yerine +0,09 yazıyordu). */
function kayitliGecmis() {
    [{ coingecko: "pax-gold", kaynak: "XAU" }].concat(MADENLER.filter(m => m.coingecko)).forEach(m => {
        const ham = durum.onsGecmis[m.kaynak] ? null : gecmisOnbellekOku(m.coingecko);
        if (ham) gecmisKoy(m.kaynak, dolarSerisiHizala(ham, durum.veri.tarihler, durum.madenler[m.kaynak]));
    });
}

const EN_COK_BEKLE = 25000;     // cevap hiç gelmezse "yenileniyor" yazısı sonsuza kadar durmasın
async function veriYukle() {
    if (durum.asama === "yukleniyor") return;
    durum.asama = "yukleniyor";
    durum.sonDeneme = Date.now();
    durum.yavas = false;
    const yavasSayaci = setTimeout(() => { durum.yavas = true; tazelikYaz(); }, 8000);

    // Önce kayıtlı kurları göster (uygulama anında açılsın); hangi güne ait oldukları üstünde yazar
    const onbellek = durum.veri ? null : onbellekOku();
    if (onbellek && onbellek.veri && onbellek.veri.kur) {
        const v = onbellek.veri;
        durum.veri = v.kur;
        durum.madenler = v.madenler || {};
        durum.makro = v.makro || null;
        durum.kurAlindi = v.kurAlindi || onbellek.zaman;
        durum.madenZaman = v.madenZaman || {};
        // Eski sürümün kaydında ayrı saat yok: hepsi kaydın kendi saatindendir
        if (!v.madenZaman) Object.keys(durum.madenler).forEach(k => { durum.madenZaman[k] = onbellek.zaman; });
        kayitliGecmis();
        ekraniTazele();
    } else tazelikYaz(), satirlarCiz(), cevirYaz();

    try {
        const bas = gunEkle(isoTarih(new Date()), -1100);   // ~3 yıl: geriye dönük sınama için yeterli
        const [kur, madenler] = await Promise.race([Promise.all([kurGecmisiCek(bas), madenFiyatCek()]),
            new Promise((_, red) => setTimeout(() => red(new Error("Cevap gelmedi")), EN_COK_BEKLE))]);
        if (!kur.tarihler.length) throw new Error("Kur verisi boş geldi");
        const simdi = new Date().toISOString();
        durum.veri = kur;
        kalibrasyonTemizle();          // yeni gün geldiyse ölçüm de yeni seriyle yapılır
        durum.kurAlindi = simdi;
        /* Gelmeyen fiyat SİLİNMEZ ama yeni de sayılmaz: eski değer kendi saatiyle durur.
           Önceden bütün altın istekleri düştüğünde eski altın fiyatı "canlı" görünüyordu. */
        durum.madenler = Object.assign({}, durum.madenler, madenler);
        Object.keys(madenler).forEach(k => { durum.madenZaman[k] = simdi; });

        // Makro veriyi arka planda al (gecikirse uygulama beklemesin)
        makroCek().then(m => {
            if (!m || !Object.keys(m).length) return;
            durum.makro = m;
            // Dünya Bankası yıllık ortalaması varsayılanı EZMEZ: listemizdeki son 12 aylık TÜFE daha yenidir.
            if (sayfaAcik("sEkonomi")) ekonomiCiz();
            kaydet();
        });

        // Altın ve bitcoinin gerçek dolar geçmişi. CoinGecko ücretsiz katmanında istek sınırı
        // var: art arda değil SIRAYLA ve aralıklı çekilir. Öteki kriptolar istenince gelir.
        (async () => {
            const isler = [{ cg: "pax-gold", kaynak: "XAU" }, { cg: "bitcoin", kaynak: "BTC" }];
            for (const is of isler) {
                const kayitli = !!gecmisOnbellekOku(is.cg);
                const seri = await dolarGecmisiCek(is.cg, kur.tarihler, durum.madenler[is.kaynak]);
                if (seri && seri.filter(Boolean).length > 150) { gecmisKoy(is.kaynak, seri); ekraniTazele(); }
                if (!kayitli && is.cg === "pax-gold") await new Promise(r => setTimeout(r, 6000));
            }
        })();

        durum.cevrimdisi = false;
        durum.asama = "taze";
        kaydet();
    } catch (e) {
        durum.cevrimdisi = true;
        durum.asama = "hata";
    }
    clearTimeout(yavasSayaci);
    if (durum.veri) ekraniTazele(); else { tazelikYaz(); satirlarCiz(); anaCiz(); }
    detayCipasi();
}

// "#detay=USD" kısayolu: ilk veri gelince o varlığın bütün verilerini açar (bir kez)
let detayCipasiBitti = false;
function detayCipasi() {
    const c = (location.hash || "").slice(1);
    if (detayCipasiBitti || !durum.veri || !c.startsWith("detay=")) return;
    detayCipasiBitti = true;
    const kod = c.slice(6).toUpperCase();
    if (varlikBul(kod)) { varlikSec(kod); if (seriAl(kod)) detayAc(kod); }
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { }
}

/* Geçmişi henüz olmayan kriptoları çek: seçilen önce. Kayıtlı olan anında gelir;
   olmayan için CoinGecko sınırına saygı duyup beklenir. */
let kalanGecmisCalisiyor = false, kalanOncelik = null;
async function kalanGecmisleriYukle(oncelik) {
    if (oncelik) kalanOncelik = oncelik;
    if (kalanGecmisCalisiyor || !durum.veri) return;
    kalanGecmisCalisiyor = true;
    const denendi = new Set();
    for (;;) {
        const eksik = MADENLER.filter(m => m.coingecko && !durum.onsGecmis[m.kaynak] && !denendi.has(m.kaynak));
        const m = eksik.find(x => x.kaynak === kalanOncelik) || (listeTuru === "kripto" && listeAcik() ? eksik[0] : null);
        if (!m) break;
        denendi.add(m.kaynak);
        const kayitli = !!gecmisOnbellekOku(m.coingecko);
        const seri = await dolarGecmisiCek(m.coingecko, durum.veri.tarihler, durum.madenler[m.kaynak]);
        if (seri && seri.filter(Boolean).length > 150) {
            gecmisKoy(m.kaynak, seri);
            if (listeAcik()) piyasaCiz();
            if (anaKod() === m.kod) { satirlarCiz(); anaCiz(); if (sayfaAcik("sTahmin")) tahminCiz(); }
        }
        if (!kayitli) await new Promise(r => setTimeout(r, 6000));
    }
    kalanGecmisCalisiyor = false;
    if (listeAcik()) piyasaCiz();
}

function ekraniTazele() {
    if (!durum.veri) return;
    tazelikYaz();
    satirlarCiz();
    // Alarm yalnız YENİ alınan kurla çalar: kayıtlı eski kurla "bugün geçti" denmez
    if (durum.asama === "taze") { alarmlariKontrolEt(); otomatikUyarilariKontrolEt(); }
    uyarilariCiz();
    anaCiz();
    if (listeAcik()) piyasaCiz();
    if (sayfaAcik("sTahmin")) tahminCiz();
    if (sayfaAcik("sFaiz")) faizHesapla();
    if (sayfaAcik("sEkonomi") && !(document.activeElement && document.activeElement.dataset.faiz)) ekonomiCiz();
    if (sayfaAcik("sPortfoy") && !(document.activeElement && document.activeElement.dataset.fonFiyat)) portfoyCiz();
    if (sayfaAcik("sAlarm")) alarmListeCiz();
    if (durum.detayKod && $("#detayPanel").open) detayCiz();
}

// ---------- BAŞLANGIÇ ----------

/* ISTEGE BAGLI ALIS FIYATI -- TEK KAPI.
   OLCULDU (03.09.2026, uygulamayi kullanarak): portfoye "5 adet, alis
   -42" girildi ve KABUL EDILDI. Ekranda su cikti:
       5,0000 x 48,29 TL = 241,47 TL   -214,99%
   Kullanici KAZANIYOR ama ekran %215 ZARAR yaziyor. Cokme yok, uyari
   yok -- yalnizca isareti ters sayi. Takimin en tehlikeli saydigi
   sinif tam olarak bu.

   KOK SEBEP: bu formlarda ZORUNLU alanlar korunuyordu
   (`if (!miktar || miktar <= 0)`), ama ISTEGE BAGLI alis fiyati
   yalnizca `isFinite(alis)` ile suzuluyordu. `isFinite(-42)` dogrudur;
   yani suzgec calisiyordu, YANLIS SORUYU soruyordu.

   ZINCIR TEK SATIRDA KALMIYOR: `alis` iki yerde kullaniliyor --
     satir ~1305  kazanc = (fiyat / alis - 1) * 100   -> isaret doner
     satir ~1280  toplamMaliyet += alis * miktar      -> TOPLAM maliyet
                  duser, butun portfoyun karliligi sisar
   Yani tek hatali satir ozet rakami da bozuyor.

   NEDEN AYRI ISLEV: ayni kusur `pEkleBtn` ve `fEkleBtn` icinde
   AYNEN iki kez vardi. Iki yeri ayri ayri yamamak, ucuncu form
   eklendiginde kusuru geri getirir. Kapi tek olsun.

   SIFIR DA KABUL EDILMEZ: 0 alis, `k.alis ? ...` kontrolunde yanlis
   sayildigi icin yuzdeyi gizler ama maliyeti de 0 yapar; kullanici
   "bedava aldim" demek istemiyorsa bu da sessiz bir yanlistir.
   Bos birakmak ZATEN "bilmiyorum" demektir ve desteklenir. */
function alisFiyatiOku(alan) {
    /* UC DURUM AYRI: bos / okunamadi / gecersiz.

       ILK YAZDIGIMDA BUNU KARISTIRDIM ve calisan bir yolu kirdim.
       `if (!isFinite(v))` yazmistim; `sayiOku("")` null doner ve
       JAVASCRIPT'TE `isFinite(null)` TRUE'DUR -- cunku `Number(null)`
       sifirdir. Yani bos alan `!isFinite` suzgecine takilmadan gecip
       alttaki `v <= 0` kuralina dusuyordu ve "alis fiyatini
       bilmiyorum" diyen kullanici artik HICBIR SEY EKLEYEMIYORDU.
       Kusuru duzeltirken saglam bir yolu kirmisim; akisi bastan sona
       kullanarak olcunce cikti.

       Eski kod (`isFinite(alis) ? alis : null`) ayni tuzagin icinden
       KAZARA dogru cikiyordu: `isFinite(null)` true oldugu icin `alis`
       yani null saklaniyordu. Dogru sonuc, yanlis gerekce.

       Simdi ayrim acik:
         bos          -> "bilmiyorum", kabul, null saklanir
         okunamadi    -> "12abc" gibi; SESSIZCE null saklamak yerine
                         reddedilir. Eski hali bunu da "bilmiyorum"
                         sayiyordu: kullanici bir sey yazmisti, uygulama
                         yazmamis gibi davraniyordu.
         0 / negatif  -> reddedilir (asagidaki gerekce) */
    const ham = String(alan.value || "").trim();
    if (ham === "") return { deger: null, gecerli: true };      // bos: bilmiyorum
    const v = sayiOku(ham);
    if (v === null || !isFinite(v)) return { deger: null, gecerli: false };  // okunamadi
    if (v <= 0) return { deger: null, gecerli: false };         // 0/negatif
    return { deger: v, gecerli: true };
}

function formlariKur() {
    $$("[data-para]").forEach(i => paraAlani(i));

    $("#aEkleBtn").onclick = async () => {
        const kod = $("#aVarlik").value, seviye = sayiOku($("#aSeviye").value);
        if (!seviye || seviye <= 0) { $("#aSeviye").focus(); return; }
        durum.ayar.alarmlar = durum.ayar.alarmlar || [];
        durum.ayar.alarmlar.push({ id: "a" + Date.now(), kod: kod, seviye: seviye, yon: $("#aYon").value, kurulum: isoTarih(new Date()) });
        ayarYaz(durum.ayar);
        $("#aSeviye").value = "";
        alarmListeCiz(); alarmlariKontrolEt(); uyarilariCiz(); alarmListeCiz();
        geriAl("Alarm kuruldu");
        // Bildirim izni: kullanıcı düğmeye bastığı için tam zamanı
        if ("Notification" in window && Notification.permission === "default") {
            try { await Notification.requestPermission(); } catch (e) { }
        }
    };

    $("#pAcBtn").onclick = () => { ekleTuru("ekVarlik"); yaprakAc($("#eklePanel")); };
    const ekleTuru = (t) => {
        ["ekVarlik", "ekFon"].forEach(k => { $("#" + k).hidden = k !== t; });
        $$("#ekleTur button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.e === t)));
    };
    $$("#ekleTur button").forEach(b => b.onclick = () => ekleTuru(b.dataset.e));
    /* Fiyatı 100 birim için verilen paralarda (yen, rupiah, İzlanda kronu) kayıt 100'lük
       birimle tutulur; kullanıcı ise elindeki parayı yazar. Çevirme kaydederken yapılır,
       yoksa "1000 yen" yazan 100 kat büyük değer görürdü (29.12.2026). */
    const birimNotu = () => {
        const v = varlikBul($("#pVarlik").value);
        $("#pBirimNot").textContent = v && v.carpan ? `Elinizdeki miktarı olduğu gibi yazın. Alış fiyatı ${v.carpan} birim içindir.` : "";
    };
    $("#pVarlik").onchange = birimNotu; birimNotu();

    $("#pEkleBtn").onclick = () => {
        const miktar = sayiOku($("#pMiktar").value), alisOku = alisFiyatiOku($("#pAlis"));
        if (!miktar || miktar <= 0) { $("#pMiktar").focus(); return; }
        if (!alisOku.gecerli) { $("#pAlis").focus(); $("#pAlis").select(); return; }
        durum.ayar.portfoy = durum.ayar.portfoy || [];
        durum.ayar.portfoy.push({ kod: $("#pVarlik").value, miktar: miktar / ((varlikBul($("#pVarlik").value) || {}).carpan || 1), alis: alisOku.deger });
        ayarYaz(durum.ayar);
        $("#pMiktar").value = ""; $("#pAlis").value = "";
        yaprakKapat($("#eklePanel"));
        if (durum.veri) portfoyCiz();
    };
    $("#fEkleBtn").onclick = () => {
        const ad = ($("#fAd").value || "").trim(), miktar = sayiOku($("#fMiktar").value), fiyat = sayiOku($("#fFiyat").value);
        const alisOku = alisFiyatiOku($("#fAlis"));
        if (!ad) { $("#fAd").focus(); return; }
        if (!miktar || miktar <= 0) { $("#fMiktar").focus(); return; }
        if (!fiyat || fiyat <= 0) { $("#fFiyat").focus(); return; }
        if (!alisOku.gecerli) { $("#fAlis").focus(); $("#fAlis").select(); return; }
        durum.ayar.fonlar = durum.ayar.fonlar || [];
        durum.ayar.fonlar.push({ id: "f" + Date.now(), ad: ad, miktar: miktar, fiyat: fiyat, alis: alisOku.deger, guncelleme: isoTarih(new Date()) });
        ayarYaz(durum.ayar);
        ["#fAd", "#fMiktar", "#fFiyat", "#fAlis"].forEach(i => { $(i).value = ""; });
        yaprakKapat($("#eklePanel"));
        if (durum.veri) portfoyCiz();
        uyarilariCiz();
    };

    // Tahmin
    $("#tahminVarlik").onchange = () => {
        durum.secili = $("#tahminVarlik").value;
        $("#hedefFiyat").value = "";
        tahminCiz();
        const m = MADENLER.find(x => x.kod === durum.secili);
        if (m && m.coingecko && !durum.onsGecmis[m.kaynak]) kalanGecmisleriYukle(m.kaynak).then(() => { if (sayfaAcik("sTahmin")) tahminCiz(); });
    };
    let agirlikBekle;
    $("#agirlik").value = durum.ayar.pariteAgirlik;
    $("#agirlikDeger").textContent = "%" + durum.ayar.pariteAgirlik;
    $("#agirlik").oninput = () => {
        durum.ayar.pariteAgirlik = sayiOku($("#agirlik").value);
        $("#agirlikDeger").textContent = "%" + durum.ayar.pariteAgirlik;
        clearTimeout(agirlikBekle);          // kaydırırken her adımda bütün modeli yeniden kurma
        agirlikBekle = setTimeout(() => { ayarYaz(durum.ayar); tahminCiz(); }, 120);
    };
    $("#hedefFiyat").oninput = olasilikHesapla;
    $("#hedefVade").onchange = olasilikHesapla;
    $("#senaryoVade").onchange = senaryoCiz;
    $("#analizBtn").onclick = analizYaz;

    // Faiz: her değişiklikte anında hesapla
    $$("#sFaiz input, #sFaiz select").forEach(el => { el.oninput = faizHesapla; el.onchange = faizHesapla; });
    faizAlanlari();
    const hesapAc = (id) => {
        $$(".hesap").forEach(h => h.classList.toggle("acik", h.id === id));
        $$("#faizSec button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === id)));
    };
    $$("#faizSec button").forEach(b => b.onclick = () => hesapAc(b.dataset.f));
    hesapAc("hMevduat");
}
function faizAlanlari() {
    $("#mFaiz").value = $("#bbTlFaiz").value = $("#rNominal").value = oranYaz(durum.ayar.mevduatFaiz);
    $("#rEnf").value = oranYaz(durum.ayar.enflasyon);
}

function baslat() {
    durum.secili = anaKod();
    gorunumKur();
    secimleriDoldur();
    ceviriciKur();
    yapraklariKur();
    formlariKur();
    aralikKur("#anaAralik", "anaGun", anaCiz);
    aralikKur("#detayAralik", "detayGun", () => {
        const s = seriAl(durum.detayKod);
        if (s) detayGrafik(durum.detayKod, s, vadeTahminleri(durum.detayKod, s));
    });
    gorunumUygula();
    sayfaGoster(cipaSayfasi());

    $$(".sekme").forEach(b => b.onclick = () => sekmeAc(b.dataset.hedef));
    $$("[data-git]").forEach(b => b.onclick = () => sekmeAc(b.dataset.git));
    $$("[data-geri]").forEach(b => b.onclick = () => sekmeAc("sAraclar"));
    window.addEventListener("popstate", () => sayfaGoster(cipaSayfasi()));

    $("#yenileBtn").onclick = () => veriYukle();
    $("#detayBtn").onclick = () => detayAc(anaKod());
    $("#tumBtn").onclick = () => {
        listeTuru = turu(anaKod());
        $("#arama").value = "";
        $("#kartlar").innerHTML = "";
        yaprakAc($("#tumPanel"));
        setTimeout(piyasaCiz, 40);         // önce yaprak görünsün
        if (listeTuru === "kripto") kalanGecmisleriYukle();
    };
    $("#arama").oninput = piyasaCiz;
    $("#siralama").onchange = piyasaCiz;
    $$("#turSec button").forEach(b => b.onclick = () => {
        listeTuru = b.dataset.tur;
        $("#arama").value = "";
        piyasaCiz();
        if (listeTuru === "kripto") kalanGecmisleriYukle();
    });
    $("#paylasBtn").onclick = () => baglantiyiPaylas($("#paylasBtn"));

    // Kapalıyken genişliği 0 olan grafik, kutu açılınca çizilir
    $$("details[data-cizim]").forEach(d => d.addEventListener("toggle", () => { if (d.open && durum.makro) ekonomiCiz(); }));

    /* YALNIZ GENİŞLİK DEĞİŞİNCE. Telefonda adres çubuğu gizlenip açılırken de `resize`
       gelir; bütün ekranı yeniden çizmek kaydırmayı takıltıyordu. */
    let zamanlayici, sonGenislik = window.innerWidth;
    window.addEventListener("resize", () => {
        if (window.innerWidth === sonGenislik) return;
        sonGenislik = window.innerWidth;
        clearTimeout(zamanlayici);
        zamanlayici = setTimeout(() => { gorunumUygula(); sayfaGoster(document.body.dataset.sayfa); ekraniTazele(); }, 200);
    });

    /* Uygulama arka plandan dönünce kur 10 dakikadan eskiyse kendisi tazelenir;
       gün döndüyse "bugünün kuru" yazısı da yeniden hesaplanır. */
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;
        tazelikYaz(); cevirYaz();
        if (Date.now() - durum.sonDeneme > 600000) veriYukle();
    });
    // Bağlantı haberi, internet gerçekten çalışmadan önce gelebilir: kısa bir nefes payı bırak
    window.addEventListener("online", () => setTimeout(() => { if (durum.asama === "hata") veriYukle(); }, 2000));

    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        durum.kurulumOlayi = e;      /* pencere ancak düğmeye dokununca açılır */
    });
    kuruluMuSor();
    window.addEventListener("appinstalled", () => {
        durum.kurulumOlayi = null;
        _tarayiciKuruluDedi = true;
        kurulumKutusuCiz();
    });

    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
    veriYukle();
}

document.addEventListener("DOMContentLoaded", baslat);
