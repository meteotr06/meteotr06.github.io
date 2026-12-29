/* KAVURGA: EKRAN (29.12.2026, sifirdan)
   Hesap burada YAPILMAZ; her sayi `cekirdek.js`ten gelir. Bu dosya
   sorar ve gosterir. Dort bolum: Kavur (hazir > canli > sonuc),
   Defter, Depo, Hesap. Makine ve Bilgi, Ayarlar'dan acilir. */
(function () {
    'use strict';

    var $ = function (s) { return document.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

    /* KAYIT ANAHTARLARI. Ilk dordu eski surumle AYNI, bicimleri de ayni.
       `kahve-canli` yeni: suren kavurma. Kaydedilince ya da birakilinca silinir. */
    var DEFTER_ANAHTAR = 'kahve-defter', ENVANTER_ANAHTAR = 'kahve-envanter',
        TEMA_ANAHTAR = 'kahve-tema', RENK_ANAHTAR = 'kahve-renk',
        CANLI_ANAHTAR = 'kahve-canli';

    /* Gizli sekmede localStorage okumak ISTISNA firlatir; her erisim korumali. */
    var HAFIZA_VAR = (function () {
        try { localStorage.setItem('kahve-deneme', '1'); localStorage.removeItem('kahve-deneme'); return true; }
        catch (e) { return false; }
    })();
    function oku(anahtar, varsayilan) {
        try { var h = localStorage.getItem(anahtar); return h ? JSON.parse(h) : varsayilan; }
        catch (e) { return varsayilan; }
    }
    function yaz(anahtar, deger) {
        try { localStorage.setItem(anahtar, JSON.stringify(deger)); return true; } catch (e) { return false; }
    }
    function sil(anahtar) { try { localStorage.removeItem(anahtar); } catch (e) {} }
    /* Depodan gelen veri dizi OLMAK ZORUNDA (eski surum, elle duzenleme). */
    function diziOku(anahtar) { var d = oku(anahtar, []); return Array.isArray(d) ? d : []; }
    function defterOku() { return diziOku(DEFTER_ANAHTAR); }
    function hareketOku() { return diziOku(ENVANTER_ANAHTAR); }

    /* ---- BICIM: yerel ETKIN DILDEN gelir, tarayicidan degil ---- */
    function yerel() { return Dil.yerel(); }
    function T() { return Dil.T.apply(null, arguments); }
    function sayi(d, basamak) {
        if (d === null || d === undefined || !isFinite(d)) return '-';
        var b = basamak === undefined ? 2 : basamak;
        return d.toLocaleString(yerel(), { minimumFractionDigits: b, maximumFractionDigits: b });
    }
    function para(d) { return (d === null || d === undefined || !isFinite(d)) ? '-' : Dil.paraYaz(sayi(d)); }
    /* Kilo fiyati bilinmiyorsa "0,00" YAZMIYORUZ: sifir da bir yalandir. */
    function paraVarsa(d) { return d === null ? T('bilinmiyor') : para(d); }
    function kg(d) { var s = sayi(d, 3); return s === '-' ? s : s + ' kg'; }
    /* Alana geri yazilacak sayi: binlik ayracsiz, dilin ondaligiyla. */
    function duz(d) { return typeof d === 'number' ? d.toLocaleString(yerel(), { maximumFractionDigits: 3, useGrouping: false }) : ''; }
    /* Turkce %15,0 · Ingilizce 15.0% */
    function yuzde(d, basamak) { var s = sayi(d, basamak); return s === '-' ? s : Dil.oku() === 'en' ? s + '%' : '%' + s; }
    /* Motor Turkce konusur; Ingilizce ekranda karsiligi sozlukten gelir. */
    function hata(s) {
        var m = s.mesaj || '';
        if (Dil.oku() === 'en' && Dil.S['h_' + s.kod]) {
            var n = m.match(/^Satır (\d+): /);
            var x = m.match(/(?:Depoda |şu an %)(\d+(?:[.,]\d+)?)/);   /* cumledeki sayi kaybolmasin */
            return (n ? T('h_satir', n[1]) : '') + T('h_' + s.kod, x ? x[1].replace(',', '.') : '');
        }
        return m.replace(/ — /g, ': ');
    }
    function kacis(m) { var d = document.createElement('div'); d.textContent = m; return d.innerHTML; }
    function im(ad) { return '<svg class="im" aria-hidden="true"><use href="#i-' + ad + '"/></svg>'; }
    function goster(o, ac) { if (typeof o === 'string') o = $(o); if (o) o.hidden = !ac; }
    function yazi(s, m) { var o = $(s); if (o && o.textContent !== m) o.textContent = m; }
    function deger(s) { return $(s).value.trim(); }
    /* Gecis yalniz dokunustan sonra. Gizliyken gorunen oge animasyonu
       kendisi bastan oynatir; zorla yerlesim hesabi gerekmez. */
    function gelsin(o) { o.classList.add('gel'); }
    function duyur(metin) {
        var d = $('#duyuru'); d.textContent = '';
        setTimeout(function () { d.textContent = metin; }, 60);
    }
    function cift(ad, d) { return '<div class="cift"><dt>' + kacis(ad) + '</dt><dd>' + d + '</dd></div>'; }

    /* ================= BILDIRIM + GERI AL =================
       Onay penceresi yok: is hemen yapilir, yedi saniye geri alinabilir. */
    var bildirimSaat = null, bildirimIs = null;
    function bildir(metin, geri) {
        var b = $('#bildirim');
        clearTimeout(bildirimSaat);
        yazi('#bildirimYazi', metin);
        goster('#bildirimGeri', !!geri);
        bildirimIs = geri || null;
        b.hidden = false; gelsin(b); duyur(metin);
        bildirimSaat = setTimeout(bildirimKapat, geri ? 7000 : 2600);
    }
    function bildirimKapat() { clearTimeout(bildirimSaat); goster('#bildirim', false); bildirimIs = null; }

    /* ================= BOLUMLER ================= */
    function sekmeAc(hedef) {
        var ayni = !$('#' + hedef).hidden;
        bildirimKapat();
        $$('.sayfa').forEach(function (s) {
            var a = s.id === hedef;
            s.classList.toggle('aktif', a); s.hidden = !a;
        });
        $$('.sekme').forEach(function (b) {
            var a = b.dataset.hedef === hedef;
            b.setAttribute('aria-selected', a ? 'true' : 'false');
            b.tabIndex = a || !$('.sekme[aria-selected="true"]') ? 0 : -1;
        });
        /* Makineden cikinca cizim durur. */
        if (hedef !== 'sMakine' && window.Makine3D && Makine3D.hazirMi()) Makine3D.kapa();
        if (hedef === 'sDefter') defterCiz();
        if (hedef === 'sKavur') sonCiz();
        if (hedef === 'sHesap') ortTazele();
        if (hedef === 'sMakine') { makineyiCiz(); makine3dTazele(); }
        if (!ayni) { window.scrollTo(0, 0); gelsin($('#' + hedef)); }
        surerTazele();
    }
    function okGez(liste, sec) {       /* sekme dizisinde ok tuslari */
        liste.forEach(function (b, i) {
            b.addEventListener('keydown', function (e) {
                var y = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? i + 1
                      : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? i - 1 : null;
                if (y === null) return;
                e.preventDefault();
                var h = liste[(y + liste.length) % liste.length];
                h.focus(); sec(h);
            });
        });
    }

    /* ================= KAGITLAR (Ayarlar, Hareket) =================
       Telefonun geri tusu kagidi kapatsin diye gecmise bir adim konur. */
    var acikKagit = null, kagitOdak = null, bekleyenGeri = 0;
    function kagitAc(id) {
        if (acikKagit) return;
        bildirimKapat();
        acikKagit = $(id); kagitOdak = document.activeElement;
        goster('#perde', true); acikKagit.hidden = false;
        gelsin($('#perde')); gelsin(acikKagit); acikKagit.scrollTop = 0;
        acikKagit.querySelector('.kagit-kapat').focus({ preventScroll: true });
        try { history.pushState({ kagit: 1 }, ''); } catch (e) {}
        if (id === '#ayarKagit') $('#ayarBtn').setAttribute('aria-expanded', 'true');
    }
    function kagitGizle() {
        if (!acikKagit) return;
        acikKagit.hidden = true; goster('#perde', false); acikKagit = null;
        $('#ayarBtn').setAttribute('aria-expanded', 'false');
        if (kagitOdak && kagitOdak.focus) kagitOdak.focus({ preventScroll: true });
    }
    function kagitKapat() {
        if (!acikKagit) return;
        kagitGizle();
        if (history.state && history.state.kagit) { bekleyenGeri++; history.back(); }
    }
    function kagitlariKur() {
        window.addEventListener('popstate', function () {
            if (bekleyenGeri) { bekleyenGeri--; return; }
            kagitGizle();
        });
        yedekBagla();
        $('#perde').addEventListener('click', kagitKapat);
        $$('.kagit-kapat').forEach(function (b) { b.addEventListener('click', kagitKapat); });
        document.addEventListener('keydown', function (e) {
            if (!acikKagit) return;
            if (e.key === 'Escape') { kagitKapat(); return; }
            if (e.key !== 'Tab') return;               /* odak kagitta kalir */
            var o = Array.prototype.filter.call(acikKagit.querySelectorAll('button,input:not([type=hidden]),select'),
                function (x) { return x.offsetParent !== null; });
            var ilk = o[0], son = o[o.length - 1];
            if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
            else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
        });
        $$('[data-git]').forEach(function (b) {
            b.addEventListener('click', function () { kagitKapat(); sekmeAc(b.dataset.git); });
        });
        $$('.geri-dugme').forEach(function (b) { b.addEventListener('click', function () { sekmeAc('sKavur'); }); });
    }

    /* ================= SURE =================
       "10:30" = 10 dk 30 sn · "10,5" ve "10" DAKIKADIR, saniye degil. */
    function sureOku(ham) {
        if (typeof ham !== 'string') return null;
        var s = ham.trim();
        if (!s) return null;
        if (s.indexOf(':') >= 0) {
            var p = s.split(':');
            if (p.length !== 2) return null;
            var d = C.sayi_oku(p[0]), sn = C.sayi_oku(p[1]);
            if (d === null || sn === null || sn >= 60 || sn < 0 || d < 0) return null;
            return d * 60 + sn;
        }
        var dk = C.sayi_oku(s);
        return dk === null ? null : dk * 60;
    }
    function sureYaz(sn) {
        if (typeof sn !== 'number' || !isFinite(sn)) return '-';
        sn = Math.round(sn);           /* once yuvarla: "1:60" cikmasin */
        var k = sn % 60;
        return Math.floor(sn / 60) + ':' + (k < 10 ? '0' : '') + k;
    }

    /* ================= KAVUR =================
       canli: { basla, catlak, bitti, kg, sarj, mense, isi, isiElle, form }
       Anlar ZAMAN DAMGASI olarak durur: ekran kapansa da, sayfa yenilense
       de sure dogru kalir. */
    var canli = null, elleTarti = false, saat = null, ekranKilidi = null;
    var FORM = ['fGiris', 'fCikis', 'pMense', 'pIsleme', 'pTur', 'pVaryete', 'pDerece',
                'pToplam', 'pCatlak', 'pSarj', 'pCikisIsi', 'pNot'];

    function canliYaz() { if (canli) yaz(CANLI_ANAHTAR, canli); else sil(CANLI_ANAHTAR); }
    function canliOku() {
        var c = oku(CANLI_ANAHTAR, null);
        return c && typeof c.basla === 'number' && isFinite(c.basla) ? c : null;
    }
    function gecen() { return canli ? Math.max(0, Math.floor(((canli.bitti || Date.now()) - canli.basla) / 1000)) : 0; }
    function catlakSn() { return canli && canli.catlak ? Math.max(0, Math.floor((canli.catlak - canli.basla) / 1000)) : null; }

    /* CIFT DOKUNUS KALKANI: ekran degisince parmagin altina baska dugme
       gelir; yarim saniye icindeki ikinci dokunus sayilmaz. */
    var sonDokunus = 0;
    function tek(is) {
        return function (e) {
            var n = Date.now();
            if (n - sonDokunus < 450) return;
            sonDokunus = n;
            try { if (navigator.vibrate) navigator.vibrate(15); } catch (x) {}
            is(e);
        };
    }

    function surerTazele() {
        document.body.classList.toggle('surer', !!(canli && !canli.bitti) && !$('#sKavur').hidden);
    }
    function kavurGoster(gecisle) {
        var surer = !!(canli && !canli.bitti), sonuc = !surer && (!!canli || elleTarti);
        goster('#kCanli', surer); goster('#kSonuc', sonuc); goster('#kHazir', !surer && !sonuc);
        surerTazele();
        if (surer) { canliBasla(); } else { canliDur(); }
        if (sonuc) { goster('#sDevam', !!canli); yazi('#sBaslik', T(canli ? 'sBitti' : 'sTart')); ozetCiz(); fireHesapla(); }
        if (!surer && !sonuc) sonCiz();
        if (gecisle) { window.scrollTo(0, 0); gelsin($(surer ? '#kCanli' : sonuc ? '#kSonuc' : '#kHazir')); }
    }

    /* Telefon tezgahta dururken ekran kararmasin; bitince birakilir. */
    function ekraniTut() {
        if (!navigator.wakeLock || ekranKilidi) return;
        navigator.wakeLock.request('screen').then(function (k) {
            if (!canli || canli.bitti) { k.release(); return; }
            ekranKilidi = k;
            k.addEventListener('release', function () { ekranKilidi = null; });
        }).catch(function () {});
    }
    function canliBasla() {
        ekraniTut();
        var m = [];
        if (canli.mense) m.push(V.ad(V.MENSE, canli.mense));
        if (canli.kg) m.push(canli.kg + ' kg');
        yazi('#cKunye', m.join(' · '));
        $('#cIsi').value = canli.isi || ''; requestAnimationFrame(isiSigdir);
        var g = gecenPartiler()[0];
        canliKiyas = g ? { t: g.toplamSn, c: g.catlakSn } : null;
        goster('#cYol', !!canliKiyas);
        yazi('#cGecen', !canliKiyas ? '' : typeof g.catlakSn === 'number'
            ? T('cGecenHepsi', sureYaz(g.catlakSn), sureYaz(g.toplamSn)) : T('cGecenBitis', sureYaz(g.toplamSn)));
        goster('#cIm', !!canliKiyas && typeof g.catlakSn === 'number');
        if (canliKiyas && typeof g.catlakSn === 'number') $('#cIm').style.left = Math.min(100, g.catlakSn / g.toplamSn * 100) + '%';
        catlakCiz(); canliCiz();
    }
    function canliDur() {
        clearTimeout(saat); saat = null;
        if (ekranKilidi) { try { ekranKilidi.release(); } catch (e) {} ekranKilidi = null; }
    }
    var canliKiyas = null;
    /* Kiyas yalniz kullanicinin KENDI defterinden: once ayni cekirdek,
       yoksa suresi yazili en son parti. "Ideal sure" diye bir sey yok. */
    function gecenPartiler() {
        var l = defterOku().filter(function (p) { return p && typeof p.toplamSn === 'number' && p.toplamSn > 0; });
        var a = canli && canli.mense ? l.filter(function (p) { return V.kodla(V.MENSE, p.mense) === canli.mense; }) : [];
        return a.length ? a : l;
    }
    function canliCiz() {              /* saniyede bir, yalniz ekran acikken */
        clearTimeout(saat); saat = null;
        if (!canli || canli.bitti) return;
        var sn = gecen(), s = sureYaz(sn);
        yazi('#cSure', s);
        $('#cSure').classList.toggle('uzun', s.length > 5);
        if (canliKiyas) $('#cDolu').style.transform = 'scaleX(' + Math.min(1, sn / canliKiyas.t).toFixed(4) + ')';
        var c = catlakSn();
        if (c !== null) {
            var g = C.gelisim_orani(sn, c);
            yazi('#cGelisim', g.gecerli ? T('cGelisim', sureYaz(g.gelisimSn), yuzde(g.dtr, 1)) : '');
        }
        if (!document.hidden) saat = setTimeout(canliCiz, 1000 - (Date.now() - canli.basla) % 1000 + 15);
    }
    function catlakCiz() {
        var c = catlakSn();
        goster('#cCatlak', c === null); goster('#cBilgi', c !== null);
        /* Tek belirgin dugme: catlaktan once Catlak, sonra Bitir. */
        $('#cBitir').classList.toggle('ikinci', c === null);
        if (c !== null) yazi('#cCatlakAn', T('cCatlakOldu', sureYaz(c)));
    }

    function baslatKavurma() {
        canli = { basla: Date.now(), kg: deger('#kKg'), sarj: deger('#kSarj'), mense: $('#kMense').value, isi: deger('#kSarj') };
        canliYaz(); kavurGoster(true); duyur(T('kBaslat'));
    }
    function catlakAn() {
        canli.catlak = Date.now(); canliYaz(); catlakCiz(); canliCiz(); gelsin($('#cBilgi'));
        duyur(T('cCatlakOldu', sureYaz(catlakSn())));
    }
    function catlakGeri() { delete canli.catlak; canliYaz(); catlakCiz(); duyur(T('geriAl')); }
    function bitir() {
        canli.bitti = Date.now();
        var c = catlakSn();
        formuYaz({ fGiris: canli.kg, pMense: canli.mense, pSarj: canli.sarj,
                   /* Sicaklik ELLE degistirilmediyse cikis sicakligi YAZILMAZ:
                      sarj degerini cikis sanmak uydurma olur. */
                   pCikisIsi: canli.isiElle ? canli.isi : '',
                   pToplam: sureYaz(gecen()), pCatlak: c === null ? '' : sureYaz(c) });
        canli.form = formuOku(); canliYaz(); kavurGoster(true); duyur(T('sBitti'));
    }
    function devam() {                 /* yanlis basilan "bitir" geri alinir */
        canli.kg = deger('#fGiris') || canli.kg;
        delete canli.bitti; delete canli.form;
        canliYaz(); formuTemizle(); kavurGoster(true);
    }
    /* Birak: is geri alinabilir, bu yuzden soru sormaz. */
    function birak() {
        var eski = canli, elle = elleTarti, form = formuOku(), surer = !!(canli && !canli.bitti);
        canli = null; elleTarti = false;
        canliYaz(); formuTemizle(); kavurGoster(true);
        var dolu = surer || !!eski || FORM.some(function (k) { return form[k]; });
        if (dolu) bildir(T(surer ? 'cBirakildi' : 'sVazgecildi'), function () { geriYukle(eski, elle, form); });
    }
    function geriYukle(c, elle, form) {
        canli = c; elleTarti = elle; canliYaz(); formuYaz(form); sekmeAc('sKavur'); kavurGoster(true);
    }

    function isiAdim(yon) {
        var i = $('#cIsi'), d = C.sayi_oku(i.value);
        if (d === null) { i.focus(); return; }          /* bos: sayi uydurmayiz */
        i.value = duz(d + yon);
        isiKaydet();
    }
    /* Uzun yazi (195,5) kutuya sigmayip kirpilirsa BASKA sayi okunur; kucult. */
    function isiSigdir() {
        var i = $('#cIsi'), n = 0;
        i.style.fontSize = '';
        var b = parseFloat(getComputedStyle(i).fontSize);
        while (i.scrollWidth > i.clientWidth && n++ < 12) i.style.fontSize = (b *= .9) + 'px';
    }
    function isiKaydet() { isiSigdir(); if (canli) { canli.isi = deger('#cIsi'); canli.isiElle = !!canli.isi; canliYaz(); } }
    function basiliTut(s, yon) {       /* basili tutunca hizlanir */
        var b = $(s), z = null, surdu = false;
        function birakti() { clearTimeout(z); clearInterval(z); z = null; }
        b.addEventListener('pointerdown', function () {
            surdu = false; birakti();
            z = setTimeout(function () { surdu = true; z = setInterval(function () { isiAdim(yon); }, 90); }, 420);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (o) { b.addEventListener(o, birakti); });
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () { if (!surdu) isiAdim(yon); surdu = false; });
    }

    /* ---- sonuc formu ---- */
    function formuOku() { var o = {}; FORM.forEach(function (k) { o[k] = $('#' + k).value; }); return o; }
    function formuYaz(o) { FORM.forEach(function (k) { if (o && o[k] !== undefined) $('#' + k).value = o[k]; }); }
    function formuTemizle() {
        FORM.forEach(function (k) { $('#' + k).value = ''; });
        $('#partiFormKap').open = false; goster('#dtrKutu', false);
    }
    function ozetCiz() {
        var t = sureOku($('#pToplam').value), c = sureOku($('#pCatlak').value);
        goster('#sOzet', t !== null);
        yazi('#sSure', sureYaz(t)); yazi('#sCatlak', sureYaz(c));
        var g = t !== null && c !== null ? C.gelisim_orani(t, c) : null;
        yazi('#sGelisim', g && g.gecerli ? yuzde(g.dtr, 1) : '-');
        var k = $('#dtrKutu');
        goster(k, !!g);
        if (g) k.innerHTML = g.gecerli ? T('dtrKutu', sayi(g.dtr, 1), sureYaz(g.gelisimSn)) : kacis(hata(g));
    }
    function sonCiz() {                /* acilista: son partiler, tekrar edilecek sayilar */
        var l = defterOku().filter(function (p) { return p && typeof p.fire === 'number' && isFinite(p.fire); });
        goster('#kIpucu', !l.length); goster('#kSon', !!l.length);
        $('#kHazir').classList.toggle('tekli', !l.length);
        if (!l.length) return;
        $('#kSon').innerHTML = '<h3>' + T('kSonBaslik') + '</h3>' + l.slice(0, 6).map(function (p) {
            var a = [];
            if (typeof p.toplamSn === 'number') a.push(sureYaz(p.toplamSn));
            if (typeof p.catlakSn === 'number') a.push(T('cCatlakOldu', sureYaz(p.catlakSn)).toLocaleLowerCase(yerel()));
            if (!a.length) a.push(kg(p.giris) + ' → ' + kg(p.cikis));
            return '<div class="son-satir"><b>' + kacis(partiAd(p)) + '</b><span>' + kacis(a.join(' · ')) +
                   '</span><strong>' + yuzde(p.fire, 1) + '</strong></div>';
        }).join('');
    }

    /* ================= FIRE ================= */
    var sonFire = null;                /* formdaki gecerli olcum */
    var sonOlcum = null;               /* makine ekrani icin: en son olculen */
    function fireHesapla() {
        var kutu = $('#fireSonuc'), uyari = $('#fireUyari'), kaydet = $('#fireKaydet');
        var bos = !deger('#fGiris') || !deger('#fCikis');
        var s = bos ? null : C.fire_olc($('#fGiris').value, $('#fCikis').value);
        var iyi = !!(s && s.gecerli);
        goster(kutu, iyi); goster(kaydet, iyi); goster(uyari, !!s && !iyi);
        goster('#sIpucu', !deger('#fCikis'));
        sonFire = iyi ? s : null;
        if (!iyi) { if (s) uyari.textContent = hata(s); return; }
        sonOlcum = { giris: s.giris, cikis: s.cikis, fire: s.fire, isi: C.sayi_oku($('#pCikisIsi').value) };
        yazi('#fireBuyuk', yuzde(s.fire, 1));
        yazi('#fireAlt', T('girdiCikti', kg(s.giris), kg(s.cikis), kg(s.giris - s.cikis)));
        /* Cubuk: dolu kisim KAVRULMUS, kalan yesil KAYIP. */
        $('#fireCubuk').style.width = (s.cikis / s.giris * 100) + '%';
        yazi('#fireSol', T('etiketKavrulmus', kg(s.cikis)));
        yazi('#fireSag', T('etiketKayip', kg(s.giris - s.cikis)));
        cekirdekCiz(s.fire); fireGecmisCiz(s.fire);
        duyur(T('duyurFire', sayi(s.fire, 1), kg(s.cikis)));
    }
    /* Kullanilabilir fire degerleri TEK YERDE suzulur. */
    function defterFireleri(liste) {
        return liste.filter(function (p) { return p && typeof p.fire === 'number' && isFinite(p.fire); })
                    .map(function (p) { return p.fire; });
    }
    function ortalama(f) { return f.reduce(function (a, b) { return a + b; }, 0) / f.length; }
    /* Butun sayilar kullanicinin defterinden; defter bossa sayi YOK. */
    function fireGecmisCiz(buFire) {
        var k = $('#fireGecmis'), f = defterFireleri(defterOku());
        if (!f.length) { k.textContent = T('gecmisYok'); return; }
        var ort = ortalama(f), fark = buFire - ort;
        var not = Math.abs(fark) < C.EN_KUCUK_FARK_PUAN ? 'gecmisAyni' : (fark > 0 ? 'gecmisUstunde' : 'gecmisAltinda');
        k.innerHTML = T(not, sayi(Math.abs(fark), 1)) + ' ' +
            (f.length === 1 ? T('gecmisTek') : T('gecmisOrt', f.length)) + ' <b>' + yuzde(ort, 1) + '</b>' +
            (f.length > 1 ? ', ' + T('enDusuk') + ' <b>' + yuzde(Math.min.apply(null, f), 1) + '</b>, ' +
                T('enYuksek') + ' <b>' + yuzde(Math.max.apply(null, f), 1) + '</b>' : '') + '.';
    }
    /* Fireden kavrulma rengi: cekirdek simgesi ve makine AYNI yerden alir. */
    function kavrulmaRengi(fire) {
        var t = Math.max(0, Math.min(1, fire / 20));
        return 'rgb(' + Math.round(93 + 15 * t) + ',' + Math.round(120 - 60 * t) + ',' + Math.round(62 - 34 * t) + ')';
    }
    function cekirdekCiz(fire) {
        $('#fireCekirdek').innerHTML = '<svg class="cekirdek" viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="12" ry="17" fill="' +
            kavrulmaRengi(fire) + '" transform="rotate(24 20 20)"/><path d="M14 5Q24 20 26 35" stroke="rgba(0,0,0,.4)" stroke-width="2.2" fill="none"/></svg>';
    }

    /* ================= DEFTERE KAYIT ================= */
    function partiAyrintisi() {
        var d = {};
        [['mense', 'pMense'], ['isleme', 'pIsleme'], ['tur', 'pTur'], ['varyete', 'pVaryete'],
         ['derece', 'pDerece'], ['not', 'pNot']].forEach(function (p) {
            var v = deger('#' + p[1]); if (v) d[p[0]] = v;
        });
        var t = sureOku($('#pToplam').value), c = sureOku($('#pCatlak').value);
        if (t !== null) d.toplamSn = t;
        if (c !== null) d.catlakSn = c;
        if (t !== null && c !== null) { var s = C.gelisim_orani(t, c); if (s.gecerli) d.dtr = s.dtr; }
        var sarj = C.sayi_oku($('#pSarj').value), isi = C.sayi_oku($('#pCikisIsi').value);
        if (sarj !== null) d.sarj = sarj;
        if (isi !== null) d.cikisIsi = isi;
        return d;
    }
    function defterKaydet() {
        if (!sonFire) return;
        var liste = defterOku(), eski = canli, elle = elleTarti, form = formuOku();
        var kayit = { t: new Date().toISOString(), giris: sonFire.giris, cikis: sonFire.cikis, fire: sonFire.fire };
        var ek = partiAyrintisi();
        Object.keys(ek).forEach(function (k) { kayit[k] = ek[k]; });
        liste.unshift(kayit);
        if (!yaz(DEFTER_ANAHTAR, liste)) {
            $('#fireUyari').textContent = T('kaydedilemediKisa'); goster('#fireUyari', true); return;
        }
        canli = null; elleTarti = false; canliYaz(); formuTemizle();
        ['#kKg', '#kSarj', '#kMense'].forEach(function (s) { $(s).value = ''; });
        kavurGoster(false); sekmeAc('sDefter');
        bildir(T('partiKaydedildi'), function () {
            var l = defterOku().filter(function (p) { return !p || p.t !== kayit.t; });
            yaz(DEFTER_ANAHTAR, l); geriYukle(eski, elle, form);
        });
    }

    /* ================= YEDEK =================
       Yukleme SILMEZ, birlestirir: ayni kayit iki kez yazilmaz, buradaki kayitlar kalir.
       Dosya guvenilmezdir: olculer yeniden denetlenir, fire yeniden hesaplanir. */
    function yedekSonuc(m) { yazi('#yedekSonuc', m); }
    function yedekAl() {
        var d = defterOku().filter(Boolean), h = hareketOku().filter(Boolean);
        if (!d.length && !h.length) { yedekSonuc(T('yedekBos')); return; }
        var a = document.createElement('a'), adres = URL.createObjectURL(new Blob([JSON.stringify({ uygulama: 'kavurga', surum: 1, tarih: new Date().toISOString(), defter: d, envanter: h })], { type: 'application/json' }));
        a.href = adres; a.download = 'kavurga-yedek-' + bugunYerel() + '.json';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(adres); }, 4000);
        yedekSonuc(T('yedekAlindi', d.length, h.length));
    }
    function yedekParti(p) {
        if (!p || typeof p !== 'object' || typeof p.t !== 'string' || isNaN(new Date(p.t).getTime())) return null;
        if (typeof p.giris !== 'number' || typeof p.cikis !== 'number') return null;
        var f = C.fire_olc(p.giris, p.cikis); if (!f.gecerli) return null;
        var y = {}; Object.keys(p).forEach(function (k) { if (typeof p[k] === 'number' ? isFinite(p[k]) : typeof p[k] === 'string') y[k] = p[k]; });
        if (!(Math.abs(y.fire - f.fire) < .05)) y.fire = f.fire;
        return y;
    }
    function yedekBirlestir(j) {
        var once = defterOku(), onceH = hareketOku(), atla = 0, var_ = {}, yeni = [];
        once.forEach(function (p) { if (p) var_[p.t] = 1; });
        j.defter.forEach(function (p) { var k = yedekParti(p); if (!k) { atla++; return; } if (!var_[k.t]) { var_[k.t] = 1; yeni.push(k); } });
        /* Hareketlerin kimligi yok: ayni satirdan buradakinden fazla varsa farki kadar eklenir. */
        var say = {}, yeniH = [], sirali = function (h) { return JSON.stringify(Object.keys(h).sort().map(function (k) { return [k, h[k]]; })); };
        onceH.forEach(function (h) { if (h) { var s = sirali(h); say[s] = (say[s] || 0) + 1; } });
        j.envanter.forEach(function (h) { if (!h || typeof h !== 'object') { atla++; return; } var s = sirali(h); if (say[s] > 0) say[s]--; else yeniH.push(h); });
        var depo = '', sonH = onceH;
        if (yeniH.length) {
            var aday = [yeniH.concat(onceH), onceH.concat(yeniH)].filter(function (l) { return C.stok_hesap(l).gecerli; })[0];
            if (aday) sonH = aday; else { yeniH = []; depo = ' ' + T('yedekDepo'); }
        }
        var ek = depo + (atla ? ' ' + T('yedekAtla', atla) : '');
        if (!yeni.length && !yeniH.length) { yedekSonuc((depo ? '' : T('yedekAyni')) + ek); return; }
        var sonD = once.concat(yeni).sort(function (a, b) { return String((b && b.t) || '').localeCompare(String((a && a.t) || '')); });
        if (!yaz(DEFTER_ANAHTAR, sonD) || !yaz(ENVANTER_ANAHTAR, sonH)) { yaz(DEFTER_ANAHTAR, once); yaz(ENVANTER_ANAHTAR, onceH); yedekSonuc(T('kaydedilemedi')); return; }
        defterCiz(); envanterCiz(); yedekSonuc(T('yedekGeldi', yeni.length, yeniH.length) + ek);
        bildir(T('yedekGeldi', yeni.length, yeniH.length), function () { yaz(DEFTER_ANAHTAR, once); yaz(ENVANTER_ANAHTAR, onceH); defterCiz(); envanterCiz(); yedekSonuc(T('veriNot')); });
    }
    function yedekBagla() {
        var g = $('#yedekDosya');
        $('#yedekAl').addEventListener('click', yedekAl);
        $('#yedekYukle').addEventListener('click', function () { g.value = ''; g.click(); });
        g.addEventListener('change', function () {
            var f = g.files && g.files[0], o; if (!f) return;
            if (f.size > 5e6) { yedekSonuc(T('yedekOlmaz')); return; }
            o = new FileReader();
            o.onerror = function () { yedekSonuc(T('yedekOlmaz')); };
            o.onload = function () {
                var j = null; try { j = JSON.parse(String(o.result).replace(/^\uFEFF/, '')); } catch (e) {}
                if (!j || j.uygulama !== 'kavurga' || !Array.isArray(j.defter) || !Array.isArray(j.envanter)) { yedekSonuc(T('yedekOlmaz')); return; }
                yedekBirlestir(j);
            };
            o.readAsText(f);
        });
    }

    /* ================= DEFTER ================= */
    function partiTarih(p) {
        var t = new Date(p.t);
        if (isNaN(t.getTime())) return '';
        return t.toLocaleDateString(yerel(), { day: '2-digit', month: 'short' }) + ' ' +
               t.toLocaleTimeString(yerel(), { hour: '2-digit', minute: '2-digit' });
    }
    function menseAdi(p) { return p.mense ? V.ad(V.MENSE, V.kodla(V.MENSE, p.mense)) : ''; }
    function partiAd(p) { return [partiTarih(p), menseAdi(p)].filter(Boolean).join(' · '); }

    function gidisCiz(f) {             /* eskiden yeniye; kesik cizgi ortalama */
        if (f.length < 3) return '';
        var s = f.slice(0, 20).reverse(), a = Math.min.apply(null, s), b = Math.max.apply(null, s), g = Math.max(b - a, 0.2);
        var y = function (v) { return (54 - (v - a) / g * 48).toFixed(1); };
        var o = ortalama(f);
        return '<svg class="gidis" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">' +
            (o >= a && o <= b ? '<line x1="0" x2="300" y1="' + y(o) + '" y2="' + y(o) + '"/>' : '') +
            '<path d="M' + s.map(function (v, i) { return (i * 300 / (s.length - 1)).toFixed(1) + ' ' + y(v); }).join('L') + '"/></svg>';
    }
    /* Kiyas YALNIZ GECMISE bakar: liste yeniden eskiye, slice(i+1) once kaydedilenler. */
    function kiyasYaz(p, liste, i) {
        var k = C.parti_karsilastir(p, liste.slice(i + 1));
        if (k.yeterli) {
            var a = k.olagandisi ? (k.yon === 'yuksek' ? 'kiyasYuksek' : 'kiyasDusuk') : 'kiyasOlagan';
            var m = [T(a, k.sayi, yuzde(k.fireOrt, 1)), T('kiyasAralik', yuzde(k.fireEnDusuk, 1), yuzde(k.fireEnYuksek, 1))];
            if (k.dtrOrt !== null) m.push(k.dtrSayisi === 1 ? T('kiyasDtrTek', yuzde(k.dtrOrt, 1)) : T('kiyasDtr', yuzde(k.dtrOrt, 1), k.dtrSayisi));
            return { metin: m.join(' · '), dikkat: k.olagandisi };
        }
        if (i > 0) return null;        /* sebebi yalniz en yeni partide soylenir */
        if (k.sebep === 'kunye_eksik') return { metin: T('kiyasKunye') };
        if (k.sebep === 'az_kayit') return { metin: T('kiyasAz', k.bulunan) };
        return null;
    }
    var defterIzi = null;
    /* Partinin ayrintisi ILK ACILISTA kurulur; uzun defter hafif kalir. */
    function partiIci(d, p, i, ky) {
        var ayr = '';
        if (typeof p.toplamSn === 'number') ayr += cift(T('pToplamEt'), sureYaz(p.toplamSn));
        if (typeof p.catlakSn === 'number') ayr += cift(T('pCatlakEt'), sureYaz(p.catlakSn));
        if (p.dtr !== undefined) ayr += cift(T('sGelisim'), yuzde(p.dtr, 1));
        if (typeof p.sarj === 'number') ayr += cift(T('pSarjEt'), sayi(p.sarj, p.sarj % 1 ? 1 : 0) + ' °C');
        if (typeof p.cikisIsi === 'number') ayr += cift(T('pCikisIsiEt'), sayi(p.cikisIsi, p.cikisIsi % 1 ? 1 : 0) + ' °C');
        if (p.isleme) ayr += cift(T('pIslemeEt'), kacis(V.ad(V.ISLEME, V.kodla(V.ISLEME, p.isleme))));
        if (p.tur) ayr += cift(T('pTurEt'), kacis(V.ad(V.TUR, V.kodla(V.TUR, p.tur))));
        if (p.varyete) ayr += cift(T('pVaryeteEt'), kacis(V.ad(V.VARYETE, V.kodla(V.VARYETE, p.varyete))));
        if (p.not) ayr += cift(T('pNotEt'), kacis(String(p.not)));
        var o = document.createElement('div');
        o.className = 'parti-ic';
        o.innerHTML = (ky && !ky.dikkat ? '<p class="kiyas">' + kacis(ky.metin) + '</p>' : '') + '<dl>' + ayr + '</dl>' +
            '<div class="parti-dugme"><button type="button" class="ikincil ayni">' + T('kAyni') + '</button>' +
            '<button type="button" class="ikincil sil">' + im('sil') + '<span class="gizli-metin">' + T('partiSil') + '</span></button></div>';
        o.querySelector('.ayni').addEventListener('click', function () { ayniKavur(p); });
        o.querySelector('.sil').addEventListener('click', function () {
            var l = defterOku(), giden = l.splice(i, 1)[0];
            yaz(DEFTER_ANAHTAR, l); defterCiz();
            bildir(T('partiSilindi'), function () {
                var g = defterOku(); g.splice(i, 0, giden); yaz(DEFTER_ANAHTAR, g); defterCiz();
            });
        });
        d.appendChild(o);
    }
    function defterCiz() {
        /* Kayit ve dil degismediyse yeniden kurma: bolum aninda acilir. */
        var iz = (ham(DEFTER_ANAHTAR) || '') + '|' + Dil.oku();
        if (iz === defterIzi) return;
        defterIzi = iz;
        var liste = defterOku(), f = defterFireleri(liste), ozet = $('#defterOzet'), kap = $('#defterListe');
        ozet.innerHTML = ''; kap.innerHTML = '';
        if (!f.length) {
            kap.innerHTML = '<p class="bos-defter">' + T('partiYok') + '</p><button type="button" class="birincil">' + T('ilkKavurma') + '</button>';
            kap.lastChild.addEventListener('click', function () { sekmeAc('sKavur'); });
            return;
        }
        var ort = ortalama(f), enAz = Math.min.apply(null, f), enCok = Math.max.apply(null, f), dusen = liste.length - f.length;
        ozet.innerHTML = '<div class="buyuk">' + yuzde(ort, 1) + '</div><div class="alt-yazi">' + T('ortalamaFire', f.length) + '</div>' +
            gidisCiz(f) + '<div class="ozet-uclu"><span>' + T('enDusuk') + '<b>' + yuzde(enAz, 1) + '</b></span><span>' +
            T('enYuksek') + '<b>' + yuzde(enCok, 1) + '</b></span><span>' + T('oynama') + '<b>' + T('puan', sayi(enCok - enAz, 1)) + '</b></span></div>' +
            (dusen ? '<p class="dusen-not">' + (dusen === 1 ? T('kayitAtlandiTek') : T('kayitAtlandi', dusen)) + '</p>' : '');

        var ic = document.createDocumentFragment();
        liste.forEach(function (p, i) {
            if (!p) return;
            var d = document.createElement('details');
            d.className = 'parti';
            var kis = [kg(p.giris) + ' → ' + kg(p.cikis)];
            if (p.derece) kis.push(V.ad(V.DERECE, V.kodla(V.DERECE, p.derece)));
            var ky = kiyasYaz(p, liste, i);
            d.innerHTML = '<summary><span class="ad"></span><span class="detay"></span><span class="fire">' + yuzde(p.fire, 1) + '</span>' +
                (ky && ky.dikkat ? '<span class="kiyas dikkat">' + kacis(ky.metin) + '</span>' : '') + '</summary>';
            d.querySelector('.ad').textContent = partiAd(p);
            d.querySelector('.detay').textContent = kis.join(' · ');
            d.querySelector('summary').setAttribute('aria-label', T('partiDuyur', partiAd(p), sayi(p.fire, 1)));
            d.firstChild.addEventListener('click', function () { if (d.children.length < 2) partiIci(d, p, i, ky); });
            ic.appendChild(d);
        });
        kap.appendChild(ic);
    }
    function ayniKavur(p) {            /* ayni agirlik, cekirdek ve sarj ile hazirla */
        if (!canli && !elleTarti) {
            $('#kKg').value = duz(p.giris); $('#kSarj').value = duz(p.sarj);
            $('#kMense').value = p.mense ? V.kodla(V.MENSE, p.mense) : '';
        }
        sekmeAc('sKavur');
    }

    /* ================= DEPO ================= */
    /* YEREL gun: toISOString UTC'ye cevirir, gece girilen kayit bir gun geri duserdi. */
    function bugunYerel() {
        var d = new Date(), iki = function (n) { return (n < 10 ? '0' : '') + n; };
        return d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate());
    }
    function tarihGoster(t) {
        var p = String(t || '').split('-');
        if (p.length !== 3) return '';
        var g = new Date(+p[0], +p[1] - 1, +p[2]);
        return isNaN(g.getTime()) ? '' : g.toLocaleDateString(yerel(), { year: 'numeric', month: '2-digit', day: '2-digit' });
    }
    function turAdi(t) {
        return T({ alim: 'turAdiAlim', kavurma: 'turAdiKavurma', satis: 'turAdiSatis', zayi: 'turAdiZayi' }[t] || t);
    }
    function turAlanlari() {
        var t = $('#nTur').value;
        $$('#turSec [data-tur]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tur === t ? 'true' : 'false'); });
        goster('#nFiyatKap', t === 'alim');
        goster('#nFireKap', t === 'kavurma'); goster('#nCikisKap', t === 'kavurma');
        goster('#nNeredeKap', t === 'satis' || t === 'zayi');
        $('#nKgEtiket').innerHTML = t === 'kavurma'
            ? T('nKgKavurma') + ' <small>' + T('nKgKavurmaAlt') + '</small>' : T('nKgEt') + ' <small>kg</small>';
    }
    function hareketTopla() {
        var t = $('#nTur').value;
        var h = { tur: t, cesit: $('#nCesit').value, kg: $('#nKg').value, tarih: $('#nTarih').value || bugunYerel() };
        if (t === 'alim') h.kgFiyat = $('#nFiyat').value;
        if (t === 'kavurma') { h.fire = $('#nFire').value; h.cikisKg = $('#nCikis').value; }
        if (t === 'satis' || t === 'zayi') h.nerede = $('#nNerede').value;
        return h;
    }
    function hareketEkle() {
        var uyari = $('#hareketUyari'), liste = hareketOku().concat([hareketTopla()]);
        var s = C.stok_hesap(liste);           /* kural motorda; ekran yalniz sorar */
        if (!s.gecerli) {
            /* Hata yeni satirdaysa numara dusurulur; eski satirdaysa kalir. */
            uyari.textContent = hata(s).replace(new RegExp('^(Satır|Row) ' + liste.length + ': '), '');
            goster(uyari, true); duyur(T('hareketIslenmedi', uyari.textContent));
            return;
        }
        goster(uyari, false);
        if (!yaz(ENVANTER_ANAHTAR, liste)) { uyari.textContent = T('kaydedilemedi'); goster(uyari, true); return; }
        ['#nKg', '#nFiyat', '#nFire', '#nCikis'].forEach(function (x) { $(x).value = ''; });
        $('#nTarih').value = bugunYerel();
        kagitKapat(); envanterCiz();
        bildir(T('hareketIslendi'), function () { yaz(ENVANTER_ANAHTAR, liste.slice(0, -1)); envanterCiz(); });
    }
    function envanterCiz() {
        var liste = hareketOku(), s = C.stok_hesap(liste), depo = $('#envanterDepo');
        goster('#envanterUyari', !s.gecerli); goster('#envanterSonuc', s.gecerli && !s.bos);
        goster('#hareketKap', !!liste.length);
        depo.innerHTML = '';
        hareketListesiCiz(liste); cesitOneri();
        $('#hareketAc').parentNode.classList.toggle('bos', !!s.bos);
        if (!s.gecerli) { yazi('#envanterUyari', T('hesaplanamadi', hata(s))); return; }
        if (s.bos) { depo.innerHTML = '<p class="bos-defter">' + T('depoBos') + '</p>'; return; }

        var t = s.toplam, para0 = t.yesilDeger + t.kavrulmusDeger;
        yazi('#envanterBuyuk', T('kavrulmusEk', kg(t.kavrulmusKg)));
        yazi('#envanterAlt', T('depoOzet', kg(t.yesilKg), paraVarsa(para0 === 0 && t.yesilKg + t.kavrulmusKg === 0 ? null : para0)));
        s.sira.forEach(function (ad) {
            var d = s.cesitler[ad], top = d.yesilKg + d.kavrulmusKg, y = top > 0 ? d.yesilKg / top * 100 : 0;
            var not = d.fireSayisi === 1 ? T('fireNotTek', sayi(d.fireEnDusuk, 1))
                    : d.fireSayisi > 1 ? T('fireNotAralik', d.fireSayisi, sayi(d.fireEnDusuk, 1), sayi(d.fireEnYuksek, 1)) : '';
            var kutu = function (et, m, f) {
                return '<div class="kutu"><span class="etiket">' + et + '</span><span class="miktar">' + kg(m) +
                       '</span><span class="fiyat">' + T('kilosu', paraVarsa(f)) + '</span></div>';
            };
            var p = document.createElement('div');
            p.className = 'depo';
            /* Toplam sifirsa cubuk cizilmez: bos depoyu "yari yari" gostermek yalan olur. */
            p.innerHTML = '<div class="ad">' + kacis(ad) + '</div>' + (top > 0 ? '<div class="depo-oran" aria-hidden="true"><span class="y" style="width:' + y +
                '%"></span><span class="k" style="width:' + (100 - y) + '%"></span></div>' : '') +
                '<div class="ikili-depo">' + kutu(T('etiketYesil'), d.yesilKg, d.yesilKgFiyat) +
                kutu(T('etiketKavrulmusKisa'), d.kavrulmusKg, d.kavrulmusKgFiyat) + '</div>' + (not ? '<p class="fire-not">' + not + '</p>' : '');
            depo.appendChild(p);
        });
    }
    /* En yeni ustte. Numara MOTORUN sirasidir ("Satir 3" uyarisi onu sayar);
       silme OZGUN dizinle yapilir, gorunen sirayla degil. */
    function hareketListesiCiz(liste) {
        var k = $('#hareketListe'), sirali = C.tarihSiralaDizinli(liste);
        k.innerHTML = '';
        sirali.map(function (x, n) { return { h: x.h, i: x.i, n: n + 1 }; }).reverse().forEach(function (x) {
            var h = x.h, d = document.createElement('div');
            var detay = h.tur === 'alim' ? T('kilosu', Dil.paraYaz(h.kgFiyat))
                : h.tur === 'kavurma' ? (String(h.cikisKg || '').trim() ? T('cikanKg', h.cikisKg) : T('fireYuzde', h.fire))
                : T('depodan', h.nerede === 'yesil' ? T('etiketYesil') : T('etiketKavrulmusKisa'));
            d.className = 'hareket';
            d.innerHTML = '<div class="ne"></div><div class="miktar"></div><button class="sil ikonlu" type="button" aria-label="' +
                T('silDugme') + '">' + im('sil') + '</button><div class="detay"></div>';
            d.querySelector('.ne').textContent = turAdi(h.tur) + ' · ' + h.cesit;
            d.querySelector('.miktar').textContent = h.kg + ' kg';
            d.querySelector('.detay').textContent = [tarihGoster(h.tarih), detay, T('hareketKayitNo', x.n)].filter(Boolean).join(' · ');
            d.querySelector('.sil').addEventListener('click', function () {
                var l = hareketOku(), giden = l.splice(x.i, 1)[0];
                yaz(ENVANTER_ANAHTAR, l); envanterCiz();
                bildir(T('hareketSilindi'), function () {
                    var g = hareketOku(); g.splice(x.i, 0, giden); yaz(ENVANTER_ANAHTAR, g); envanterCiz();
                });
            });
            k.appendChild(d);
        });
    }
    function cesitOneri() {            /* once kendi yazdigi adlar, sonra menseler */
        var g = {}, a = [];
        hareketOku().forEach(function (h) { if (h && h.cesit) a.push(String(h.cesit).trim()); });
        V.menseSirali().forEach(function (m) { a.push(V.ad(V.MENSE, m.kod)); });
        $('#menseListe').innerHTML = a.filter(function (x) { return x && !g[x] && (g[x] = 1); })
            .map(function (x) { return '<option value="' + kacis(x).replace(/"/g, '&quot;') + '"></option>'; }).join('');
    }

    /* ================= HESAP ================= */
    function hesapAc(id) {
        $$('.hesap').forEach(function (h) { h.hidden = h.id !== id; });
        $$('#hesapSec [data-hesap]').forEach(function (b) {
            var a = b.dataset.hesap === id;
            b.setAttribute('aria-selected', a ? 'true' : 'false'); b.tabIndex = a ? 0 : -1;
        });
        gelsin($('#' + id));
    }
    /* Fire alaninin icinde kendi ortalamasi: tek dokunusla yazilir. */
    function ortTazele() {
        var f = defterFireleri(defterOku());
        $$('.ort').forEach(function (b) {
            var a = b.parentNode.querySelector('input');
            b.hidden = !f.length || !!a.value.trim();
            b.parentNode.classList.toggle('ortlu', !b.hidden);
            if (f.length) b.textContent = T('ortKullan', yuzde(ortalama(f), 1));
        });
    }
    function ortKur() {
        $$('.ort').forEach(function (b) {
            var a = b.parentNode.querySelector('input');
            a.addEventListener('input', ortTazele);
            b.addEventListener('click', function () {
                a.value = sayi(ortalama(defterFireleri(defterOku())), 1);
                a.dispatchEvent(new Event('input', { bubbles: true }));
            });
        });
    }
    /* Ortak kalip: bos > ipucu, hatali > uyari, dogru > sonuc. */
    function durum(ad, hal, metin) {
        goster('#' + ad + 'Ipucu', hal === 'bos'); goster('#' + ad + 'Sonuc', hal === 'iyi');
        goster('#' + ad + 'Uyari', hal === 'hata');
        if (hal === 'hata') yazi('#' + ad + 'Uyari', metin);
    }

    function cevirHesapla(kaynak) {
        var fire = $('#hFire').value, s, alt;
        var alan = kaynak === 'yesil' ? '#hYesil' : '#hHedef';
        if (!fire.trim() || !deger(alan)) { durum('cevir', 'bos'); return; }
        if (kaynak === 'yesil') { s = C.kavrulmus_agirlik($(alan).value, fire); alt = s.gecerli && T('cevirCikar', kg(s.kayip)); }
        else { s = C.yesil_gereken($(alan).value, fire); alt = T('cevirKoymali'); }
        if (!s.gecerli) { durum('cevir', 'hata', hata(s)); return; }
        durum('cevir', 'iyi');
        yazi('#cevirBuyuk', kg(s.sonuc)); yazi('#cevirAlt', alt); duyur(kg(s.sonuc) + ' ' + alt);
    }

    var EKSIK_EN = { 'enerji': 'energy', 'işçilik': 'labour', 'parti büyüklüğü': 'batch size', 'ambalaj': 'packaging' };
    function maliyetHesapla() {
        var g = { fire: $('#mFire').value, yesilFiyat: $('#mFiyat').value, partiKg: $('#mParti').value,
                  enerji: $('#mEnerji').value, iscilik: $('#mIscilik').value, paketGram: $('#mPaket').value,
                  ambalaj: $('#mAmbalaj').value, fincanGram: $('#mFincan').value };
        /* Maliyet yoksa kar da yok: eski kar ekranda kalmasin. */
        goster('#maliyetFark', false); goster('#satisSonuc', false); goster('#satisUyari', false);
        $('#maliyetUyari').classList.remove('hafif');
        if (!g.fire.trim() || !g.yesilFiyat.trim()) { durum('maliyet', 'bos'); return; }
        var s = C.maliyet(g);
        if (!s.gecerli) { durum('maliyet', 'hata', hata(s)); return; }
        durum('maliyet', 'iyi');
        yazi('#maliyetBuyuk', para(s.kgMaliyet));
        $('#maliyetDetay').innerHTML = cift(T('ciftYesilPayi'), para(s.yesilPayi)) +
            (s.giderPayi > 0 ? cift(T('ciftGiderPayi'), para(s.giderPayi)) : '') +
            (s.paketMaliyet !== undefined ? cift(T('ciftPaket'), para(s.paketMaliyet)) : '') +
            (s.fincanMaliyet !== undefined ? cift(T('ciftFincan'), para(s.fincanMaliyet)) : '');
        /* UYGULAMANIN VAR OLMA SEBEBI: farki goster. */
        $('#maliyetFark').innerHTML = T('maliyetFark', para(s.firesizSanilan), para(s.yesilPayi), para(s.fireFarki));
        goster('#maliyetFark', true);
        if (s.eksik.length) {
            var e = Dil.oku() === 'en' ? s.eksik.map(function (x) { return EKSIK_EN[x] || x; }) : s.eksik;
            yazi('#maliyetUyari', T('girilmedi', e.join(', ')));
            $('#maliyetUyari').classList.add('hafif'); goster('#maliyetUyari', true);
        }
        satisCiz(s.kgMaliyet);
        duyur(T('duyurMaliyet', para(s.kgMaliyet)));
    }
    /* Kar, ekranda yazan maliyetten hesaplanir; yeniden hesaplanmaz.
       MARJ ile kar orani ayri ayri yazilir: ayni sey degiller. */
    function satisCiz(kgMaliyet) {
        if (!deger('#mSatis')) return;
        var s = C.satis_analiz($('#mSatis').value, kgMaliyet);
        if (!s.gecerli) { yazi('#satisUyari', hata(s)); goster('#satisUyari', true); return; }
        goster('#satisSonuc', true);
        yazi('#satisBuyuk', para(s.kar));
        $('#satisBuyuk').style.color = s.zarar ? 'var(--kritik)' : 'var(--iyi)';
        yazi('#satisAlt', T(s.zarar ? 'satisZarar' : 'satisKar'));
        $('#satisDetay').innerHTML = cift(T('ciftMarj'), yuzde(s.marj, 1)) + cift(T('ciftMarkup'), yuzde(s.markup, 1)) +
            cift(T('ciftBasabas'), para(s.basabas));
        if (s.zarar) { yazi('#satisUyari', T('satisZararNot', para(s.basabas))); goster('#satisUyari', true); }
    }

    var bilesenSayi = 0;
    function bilesenEkle(ad, oran, fiyat) {
        var n = ++bilesenSayi, d = document.createElement('div');
        d.className = 'bilesen'; d.dataset.bilesen = n;
        d.innerHTML = '<div class="alan"><label for="bAd' + n + '">' + T('cekirdekEt') + '</label><select id="bAd' + n + '"><option value="">' + T('bosSecin') + '</option>' +
            V.menseSirali().map(function (m) { return '<option value="' + m.kod + '">' + V.ad(V.MENSE, m.kod) + '</option>'; }).join('') + '</select></div>' +
            '<div class="alan"><label for="bOran' + n + '">' + T('oranEt') + ' <small>%</small></label><input id="bOran' + n + '" inputmode="decimal" autocomplete="off"></div>' +
            '<div class="alan"><label for="bFiyat' + n + '">' + T('bFiyatEt') + ' <small><span class="para-birim"></span> ' + T('birimKg') + '</small></label><input id="bFiyat' + n + '" inputmode="decimal" autocomplete="off"></div>' +
            '<button type="button" class="ikonlu" aria-label="' + T('bSil') + '">' + im('sil') + '</button>';
        $('#bilesenler').appendChild(d);
        $('#bAd' + n).value = ad || ''; $('#bOran' + n).value = oran || ''; $('#bFiyat' + n).value = fiyat || '';
        d.addEventListener('input', harmanHesapla); d.addEventListener('change', harmanHesapla);
        d.querySelector('button').addEventListener('click', function () {
            var e = bilesenleriOku(), i = $$('#bilesenler [data-bilesen]').indexOf(d);
            d.remove(); harmanHesapla();
            if (e[i].oran || e[i].fiyat || e[i].kod) bildir(T('bSilindi'), function () { bilesenleriYaz(e); });
        });
        paraBirimleriniYaz();
    }
    function bilesenleriOku() {
        return $$('#bilesenler [data-bilesen]').map(function (o) {
            var n = o.dataset.bilesen;
            return { kod: $('#bAd' + n).value, oran: $('#bOran' + n).value, fiyat: $('#bFiyat' + n).value };
        });
    }
    function bilesenleriYaz(l) {
        $('#bilesenler').innerHTML = ''; bilesenSayi = 0;
        l.forEach(function (b) { bilesenEkle(b.kod, b.oran, b.fiyat); });
        harmanHesapla();
    }
    function harmanHesapla() {
        var liste = bilesenleriOku().map(function (b, i) {
            return { ad: b.kod ? V.ad(V.MENSE, b.kod) : T('cekirdekN', i + 1), oran: b.oran, fiyat: b.fiyat };
        }).filter(function (b) { return b.oran.trim() !== ''; });
        if (!liste.length || !deger('#bHedef') || !deger('#bFire')) { durum('harman', 'bos'); return; }
        var s = C.harman(liste, $('#bHedef').value, $('#bFire').value);
        if (!s.gecerli) { durum('harman', 'hata', hata(s)); return; }
        durum('harman', 'iyi');
        yazi('#harmanBuyuk', kg(s.toplamYesil));
        $('#harmanDetay').innerHTML = s.bilesenler.map(function (b) { return cift(b.ad + ' (' + yuzde(b.oran, 0) + ')', kg(b.yesilKg)); }).join('');
        /* TEK BIR FIYAT EKSIKSE MALIYET YAZILMAZ; hangisinin eksik oldugu soylenir. */
        var mk = $('#harmanMaliyet');
        mk.innerHTML = s.kgMaliyet !== null
            ? cift(T('harmanMaliyetBaslik'), '<b>' + para(s.kgMaliyet) + '</b>') + cift(T('harmanYesilOrt'), para(s.yesilOrtalama))
            : '<p class="eksik-not">' + kacis(T('harmanFiyatEksik', s.eksikFiyat.join(', '))) + '</p>';
        goster(mk, true);
        duyur(T('duyurHarman', kg(s.toplamYesil)));
    }

    function demlemeKur() {            /* dil degisince secili yontem korunur */
        var y = $('#dYontem'), onceki = y.value || '0';
        y.innerHTML = V.DEMLEME.map(function (m, i) { return '<option value="' + i + '">' + V.ad(V.DEMLEME, m.kod) + ' (1:' + m.oran + ')</option>'; }).join('');
        y.value = onceki;
        if (!$('#dOran').value) $('#dOran').value = V.DEMLEME[+onceki].oran;
    }
    function demlemeHesapla() {
        var su = C.sayi_oku($('#dSu').value), oran = C.sayi_oku($('#dOran').value);
        if (!deger('#dSu')) { durum('demleme', 'bos'); return; }
        if (su === null || oran === null) { durum('demleme', 'hata', T('okunamadi')); return; }
        if (su <= 0 || oran <= 0) { durum('demleme', 'hata', T('suOranPozitif')); return; }
        durum('demleme', 'iyi');
        yazi('#demlemeBuyuk', sayi(su / oran, 1) + ' g');
        yazi('#demlemeAlt', T('demlemeAlt2', sayi(su, 0), sayi(oran, oran % 1 ? 1 : 0)));
        duyur(T('duyurDemleme', sayi(su / oran, 1)));
    }

    function secenekDoldur(id, liste, bos) {   /* secili deger KORUNUR */
        var s = $(id), onceki = s.value;
        s.innerHTML = '<option value="">' + T(bos || 'bosSecim') + '</option>' + liste.map(function (x) {
            return '<option value="' + x.kod + '" title="' + V.not(liste, x.kod) + '">' + V.ad(liste, x.kod) + '</option>';
        }).join('');
        s.value = onceki;
    }
    function secenekleriKur() {
        secenekDoldur('#kMense', V.menseSirali(), 'bosSecin');
        secenekDoldur('#pMense', V.menseSirali()); secenekDoldur('#pIsleme', V.ISLEME); secenekDoldur('#pTur', V.TUR);
        secenekDoldur('#pVaryete', V.varyeteSirali()); secenekDoldur('#pDerece', V.DERECE);
    }

    /* ================= AYARLAR ================= */
    var RENKLER = [['varsayilan', 'renkKahve', '#9e4f00'], ['kiraz', 'renkKiraz', '#b3123c'], ['yesil', 'renkYesil', '#00752b'],
                   ['okyanus', 'renkOkyanus', '#036e8c'], ['mor', 'renkMor', '#7b3fe4']];
    function ham(a) { try { return localStorage.getItem(a); } catch (e) { return null; } }
    function hamYaz(a, d) { try { localStorage.setItem(a, d); } catch (e) {} }
    function bas(liste, alan, secili) {
        $$(liste + ' button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset[alan] === secili ? 'true' : 'false'); });
    }
    /* Yalniz SECIM diske yazilir; "telefona uy" secimi SILER. */
    function temaUygula(t) {
        if (t === 'oto') sil(TEMA_ANAHTAR); else if (t) hamYaz(TEMA_ANAHTAR, t);
        var s = ham(TEMA_ANAHTAR), g = s || (t && t !== 'oto' ? t : null) ||
            (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'acik' : 'koyu');
        document.documentElement.setAttribute('data-tema', g);
        var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', g === 'koyu' ? '#15100c' : '#f7f1e9');
        bas('#temaListe', 'temaSec', s || 'oto');
    }
    function renkUygula(r, kaydet) {
        if (r && r !== 'varsayilan') document.documentElement.setAttribute('data-renk', r);
        else { document.documentElement.removeAttribute('data-renk'); r = 'varsayilan'; }
        if (kaydet) hamYaz(RENK_ANAHTAR, r);
        bas('#renkListe', 'renk', r);
    }
    function ayarlariKur() {
        $('#ayarBtn').addEventListener('click', function () { kagitAc('#ayarKagit'); });
        $$('#temaListe button').forEach(function (b) { b.addEventListener('click', function () { temaUygula(b.dataset.temaSec); }); });
        RENKLER.forEach(function (r) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'renk-nokta'; b.dataset.renk = r[0];
            b.innerHTML = '<i style="background:' + r[2] + '"></i><span data-i18n="' + r[1] + '">' + T(r[1]) + '</span>';
            b.addEventListener('click', function () { renkUygula(r[0], true); });
            $('#renkListe').appendChild(b);
        });
        /* Dil adlari CEVRILMEZ: o dili arayan kendi dilinde bulur. */
        [['tr', 'Türkçe'], ['en', 'English']].forEach(function (x) {
            var b = document.createElement('button');
            b.type = 'button'; b.dataset.dil = x[0]; b.textContent = x[1]; b.lang = x[0];
            b.addEventListener('click', function () { Dil.ayarla(x[0]); });
            $('#dilListe').appendChild(b);
        });
        Object.keys(Dil.PARALAR).forEach(function (k) {
            var b = document.createElement('button');
            b.type = 'button'; b.dataset.para = k; b.textContent = Dil.PARALAR[k].simge + ' ' + k;
            b.addEventListener('click', function () { Dil.paraAyarla(k); ayarIsaretle(); paraBirimleriniYaz(); yenidenCiz(); });
            $('#paraListe').appendChild(b);
        });
        temaUygula(null); renkUygula(ham(RENK_ANAHTAR) || 'varsayilan', false); ayarIsaretle();
        /* "Yeni surum hazir" dugmesi Ayarlar'a konur; kapali dururken
           kacmasin diye ayar simgesinde nokta yanar. */
        var yer = $('[data-kurulum-yeri]');
        new MutationObserver(function () {
            var v = !!yer.querySelector('.guncelle-kapi');
            goster('#ayarNokta', v);
            $('#ayarBtn').setAttribute('data-i18n-baslik', v ? 'yeniSurumVar' : 'ayarlar');
            $('#ayarBtn').setAttribute('aria-label', T(v ? 'yeniSurumVar' : 'ayarlar'));
        }).observe(yer, { childList: true });
    }
    function ayarIsaretle() { bas('#dilListe', 'dil', Dil.oku()); bas('#paraListe', 'para', Dil.paraKodu()); }
    function paraBirimleriniYaz() { $$('.para-birim').forEach(function (o) { o.textContent = Dil.paraSimge(); }); }

    /* Dil ya da para degisince URETILEN her metin yeniden cizilir;
       yazilmis degerler (harman satirlari dahil) korunur. */
    function yenidenCiz() {
        [secenekleriKur, demlemeKur, turAlanlari, envanterCiz, defterCiz, sonCiz, ortTazele, ozetCiz, fireHesapla,
         maliyetHesapla, demlemeHesapla, function () { bilesenleriYaz(bilesenleriOku()); },
         function () { cevirHesapla(deger('#hHedef') ? 'hedef' : 'yesil'); },
         function () { if (canli && !canli.bitti) canliBasla(); else if (canli || elleTarti) yazi('#sBaslik', T(canli ? 'sBitti' : 'sTart')); },
         makineyiCiz, makine3dTazele, parcaListesiCiz
        ].forEach(function (f) { try { f(); } catch (e) { console.warn(e); } });
    }

    /* ================= MAKINE =================
       SUS DEGIL GOSTERGE: her kilo kullanicinin KENDI olcumu (formdaki,
       yoksa defterdeki son parti). Olcum yoksa makine calisir, kilo yazmaz. */
    function makVeri() {
        if (sonOlcum) return sonOlcum;
        var p = defterOku().filter(function (x) { return x && isFinite(x.fire) && isFinite(x.giris) && isFinite(x.cikis); })[0];
        return p ? { giris: p.giris, cikis: p.cikis, fire: p.fire, isi: typeof p.cikisIsi === 'number' ? p.cikisIsi : null } : null;
    }
    function makKg(x) { return sayi(x, 1) + ' kg'; }
    function makDurum() { yazi('#makine3dNot', T.apply(null, arguments)); }

    function makineyiCiz() {           /* huni = giren, tepsi = cikan, buhar = kayip */
        var s = makVeri();
        goster('#makineKap', !!s);
        if (!s) return;
        var en = Math.max(s.giris, s.cikis, 0.0001), h = 26 * s.giris / en, t = 17 * s.cikis / en;
        $('#huniDolgu').setAttribute('y', 38 - h); $('#huniDolgu').setAttribute('height', h);
        $('#tepsiDolgu').setAttribute('y', 167 - t); $('#tepsiDolgu').setAttribute('height', t);
        $('#tamburCekirdek').innerHTML = [[-11, -6], [0, -10], [11, -5], [-7, 3], [5, 2], [-1, 9], [13, 5], [-14, 4]].map(function (p) {
            return '<ellipse class="tambur-cekirdek" cx="' + (130 + p[0]) + '" cy="' + (86 + p[1]) + '" rx="4" ry="5.5" fill="' + kavrulmaRengi(s.fire) + '"/>';
        }).join('');
        $('#buhar').setAttribute('opacity', Math.max(0, Math.min(1, s.fire / 25)).toFixed(2));
        yazi('#panelIsi', s.isi === null || s.isi === undefined ? '-' : sayi(s.isi, 0) + '°');
        yazi('#makineOzet', T('makineOzet', kg(s.giris), kg(s.cikis), kg(s.giris - s.cikis)));
    }
    var ucKavrulma = null;
    function makine3dTazele() {
        var v = makVeri(), kok = document.documentElement;
        if (!v) { kok.style.removeProperty('--tambur-renk'); makDurum('makDurOlcumYok'); }
        else { kok.style.setProperty('--tambur-renk', kavrulmaRengi(v.fire)); makDurum('makDurHazir', yuzde(v.fire, 1)); }
        if (ucKavrulma) ucKavrulma();
    }
    function parcaListesiCiz() {
        $('#parcaListe').innerHTML = ['Huni', 'Tambur', 'Tepsi', 'Panel', 'Kavuz'].map(function (p) {
            return cift(T('parca' + p), T('parca' + p + 'Acik'));
        }).join('');
    }

    function makine3dKur() {
        var mak = $('#makine'), var_ = function (s) { return mak.classList.contains(s); };
        var hazir3 = function () { return !!(window.Makine3D && Makine3D.hazirMi()); };
        function eylem(ad) { if (hazir3()) Makine3D.eylem(ad); }
        function noktalar() {
            [['Hazne', 'sarjli'], ['Kasik', 'kasikta'], ['Bosalt', 'bosaldi'], ['Tepsi', 'bosaldi']].forEach(function (x) {
                ['#n', '#b3'].forEach(function (o) { $(o + x[0]).classList.toggle('acik', var_(x[1])); });
            });
        }
        function sarjEt() {
            if (var_('sarjli')) return;
            var v = makVeri();
            mak.classList.add('sarjli'); noktalar(); eylem('hazne');
            if (v) makDurum('makDurDokuluyor', makKg(v.giris)); else makDurum('makDurDokulOlcumsuz');
            setTimeout(function () { if (var_('sarjli') && !var_('kasikta') && !var_('bosaldi')) makDurum('makDurSarjTamam'); }, 1000);
        }
        function kasikCek() {
            if (!var_('sarjli')) { makDurum('makDurOnceSarj'); return; }
            var acik = mak.classList.toggle('kasikta'), v = makVeri();
            noktalar(); eylem('kasik');
            if (!acik) makDurum('makDurKasikGirdi');
            else if (!v) makDurum('makDurKasikOlcumsuz');
            else makDurum('makDurKasik', yuzde(v.fire, 1));
        }
        function tepsiBilgi() {
            var v = makVeri();
            if (!var_('bosaldi')) makDurum('makDurTepsiBos');
            else if (!v) makDurum('makDurBosaldiOlcumsuz');
            else makDurum('makDurBosaldi', makKg(v.cikis), makKg(v.giris - v.cikis));
        }
        function bosalt() {
            if (!var_('sarjli')) { makDurum('makDurOnceSarj'); return; }
            if (var_('bosaldi')) return;
            mak.classList.add('bosaldi'); mak.classList.remove('kasikta');
            noktalar(); eylem('bosalt'); makDurum('makDurBosaliyor');
            setTimeout(function () { if (var_('bosaldi')) tepsiBilgi(); }, 1100);
        }
        function bastan() {
            mak.classList.remove('sarjli', 'kasikta', 'bosaldi');
            eylem('bastan'); makine3dTazele(); noktalar();
        }

        /* 3B: 600 KB'lik kitaplik yalniz "Uc boyutlu goster"e dokununca
           iner. Damga sayfanin kendi betik etiketinden turer. */
        function betik(yol) {
            var m = ($('script[src*="cekirdek.js"]').getAttribute('src').match(/\?v=[^&]+/) || [''])[0];
            return new Promise(function (tamam, red) {
                var s = document.createElement('script');
                s.src = yol + m; s.async = true; s.onload = tamam; s.onerror = function () { red(new Error(yol)); };
                document.head.appendChild(s);
            });
        }
        function ucBoyutAc() {
            var kap = $('#mak3dKap');
            goster('#ucAc', false); makDurum('makine3dYukleniyor');
            betik('three.min.js').then(function () { return betik('gltf-okuyucu.js'); })
                .then(function () { return betik('makine3d.js'); })
                .then(function () {
                    if (!window.THREE || !window.Makine3D || !Makine3D.destekleniyorMu()) throw new Error('webgl yok');
                    if (!Makine3D.kur(kap, window.THREE, function (ad) {
                        ({ hazne: sarjEt, kasik: kasikCek, bosalt: bosalt, tepsi: tepsiBilgi }[ad] || function () {})();
                    })) throw new Error('kurulamadi');
                    kap.hidden = false; kap.parentNode.classList.add('uc-boyut'); goster('#makKumanda', true);
                    if ($('#sMakine').hidden) Makine3D.kapa(); else Makine3D.ac();
                    bastan();
                }).catch(function () { makDurum('makine3dOlmadi'); });
        }
        ucKavrulma = function () { var v = makVeri(); if (hazir3()) Makine3D.kavrulmaVer(v ? v.fire : null); };
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) goster('#ucAc', false);
        $('#ucAc').addEventListener('click', ucBoyutAc);
        $('#sifirlaBtn').addEventListener('click', bastan);

        /* Fotografta bosaltma kolu 40 px asagi CEKILEREK ya da dokunarak calisir. */
        function kolKur(kimlik, is, esik) {
            var g = $('#' + kimlik), b = null, son = 0;
            function kilitli() { var t = Date.now(); if (t - son < 350) return; son = t; is(); }
            g.addEventListener('pointerdown', function (e) { b = e.clientY; try { g.setPointerCapture(e.pointerId); } catch (x) {} });
            g.addEventListener('pointermove', function (e) { if (b !== null && esik && e.clientY - b >= esik) { b = null; kilitli(); } });
            ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (o) { g.addEventListener(o, function () { b = null; }); });
            g.addEventListener('click', kilitli);
        }
        [['Hazne', sarjEt], ['Kasik', kasikCek], ['Bosalt', bosalt, 40], ['Tepsi', tepsiBilgi]].forEach(function (x) {
            kolKur('n' + x[0], x[1], x[2] || 0); kolKur('b3' + x[0], x[1], 0);
        });
        document.addEventListener('visibilitychange', function () {
            if (!hazir3()) return;
            if (document.hidden) Makine3D.kapa(); else if (!$('#sMakine').hidden) Makine3D.ac();
        });
        makine3dTazele(); parcaListesiCiz();
    }

    /* ================= BASLAT ================= */
    function dinle(secim, is, olay) {
        secim.forEach(function (s) { $(s).addEventListener(olay || 'input', is); });
    }
    function baslat() {
        Dil.baslat();                  /* dil en basta: ilk cizim dogru yerelde */
        var sekmeler = $$('.sekme');
        sekmeler.forEach(function (b) { b.addEventListener('click', function () { sekmeAc(b.dataset.hedef); }); });
        okGez(sekmeler, function (b) { sekmeAc(b.dataset.hedef); });
        kagitlariKur(); ayarlariKur(); paraBirimleriniYaz(); secenekleriKur();
        $('#bildirimGeri').addEventListener('click', function () { var f = bildirimIs; bildirimKapat(); if (f) f(); });

        dinle(['#kBaslat'], tek(baslatKavurma), 'click');
        dinle(['#kTart'], tek(function () {
            elleTarti = true;
            formuYaz({ fGiris: deger('#kKg'), pMense: $('#kMense').value, pSarj: deger('#kSarj') });
            kavurGoster(true);
        }), 'click');
        dinle(['#cCatlak'], tek(catlakAn), 'click'); dinle(['#cGeri'], tek(catlakGeri), 'click');
        dinle(['#cBitir'], tek(bitir), 'click'); dinle(['#sDevam'], tek(devam), 'click');
        dinle(['#cBirak', '#sKapat'], tek(birak), 'click');
        dinle(['#cIsi'], isiKaydet); window.addEventListener('resize', isiSigdir); basiliTut('#cEksi', -1); basiliTut('#cArti', 1);
        dinle(['#fireKaydet'], tek(defterKaydet), 'click');
        dinle(['#fGiris', '#fCikis', '#pCikisIsi'], fireHesapla);
        dinle(['#pToplam', '#pCatlak'], ozetCiz);
        /* Yazilanlar suren kayitla birlikte durur: tartarken ekran kapansa da kaybolmaz. */
        ['input', 'change'].forEach(function (o) {
            $('#kSonuc').addEventListener(o, function () { if (canli) { canli.form = formuOku(); canliYaz(); } });
        });
        document.addEventListener('visibilitychange', function () {
            if (!document.hidden && canli && !canli.bitti) { ekraniTut(); canliCiz(); }
        });

        $('#turSec').addEventListener('click', function (e) {
            var b = e.target.closest('[data-tur]'); if (!b) return;
            $('#nTur').value = b.dataset.tur; goster('#hareketUyari', false); turAlanlari();
        });
        $('#hareketAc').addEventListener('click', function () { $('#nTarih').value = $('#nTarih').value || bugunYerel(); kagitAc('#hareketKagit'); });
        $('#nEkle').addEventListener('click', hareketEkle);

        var hs = $$('#hesapSec [data-hesap]');
        hs.forEach(function (b) { b.addEventListener('click', function () { hesapAc(b.dataset.hesap); }); });
        okGez(hs, function (b) { hesapAc(b.dataset.hesap); });
        ortKur();
        dinle(['#hFire'], function () { cevirHesapla(deger('#hHedef') ? 'hedef' : 'yesil'); });
        dinle(['#hYesil'], function () { $('#hHedef').value = ''; cevirHesapla('yesil'); });
        dinle(['#hHedef'], function () { $('#hYesil').value = ''; cevirHesapla('hedef'); });
        dinle(['#mFiyat', '#mFire', '#mParti', '#mEnerji', '#mIscilik', '#mPaket', '#mAmbalaj', '#mFincan', '#mSatis'], maliyetHesapla);
        bilesenEkle('', '60'); bilesenEkle('', '40');
        $('#bEkle').addEventListener('click', function () { bilesenEkle('', ''); $('#bAd' + bilesenSayi).focus(); });
        dinle(['#bHedef', '#bFire'], harmanHesapla);
        $('#dYontem').addEventListener('change', function () { $('#dOran').value = V.DEMLEME[+this.value].oran; demlemeHesapla(); });
        dinle(['#dSu', '#dOran'], demlemeHesapla);

        if (!HAFIZA_VAR) {
            var u = document.createElement('div');
            u.className = 'uyari-kutu'; u.id = 'depolamaUyari';
            u.setAttribute('data-i18n', 'depolamaKapali'); u.textContent = T('depolamaKapali');
            $('.sarmal').insertBefore(u, $('.sayfa'));
        }
        demlemeKur(); turAlanlari(); envanterCiz(); makine3dKur();

        canli = canliOku();            /* suren kavurma kaldigi yerden */
        if (canli && canli.bitti) formuYaz(canli.form);
        kavurGoster(false);
        setTimeout(defterCiz, 300);    /* acilis bittikten sonra hazirla */

        Dil.dinle(function () {
            ayarIsaretle(); paraBirimleriniYaz(); yenidenCiz();
            try {                      /* ortak kurulum dugmesi de cevrilir */
                document.dispatchEvent(new CustomEvent('kurulum-metin', { detail: {
                    kapiMetni: T('kurKapi'), baslik: T('kurBaslik'), metin: T('kurMetin'), kurBtn: T('kurBtn'),
                    sonraBtn: T('kurSonra'), nasilBtn: T('kurNasil'), iosMetin: T('kurIos'), digerMetin: T('kurDiger'), kapatBtn: T('kurKapat') } }));
            } catch (e) {}
            duyur(T('dilDegisti'));
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
