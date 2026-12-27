

(function (g) {
  'use strict';
  var EN_COK = 60, PAY = 8, kayitli = new WeakMap(), yerler = new Map(), ODAK = 'a[href],button:not([disabled]),input,select,[tabindex]:not([tabindex="-1"])';
  function kaydirici(e) { for (var p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) { var o = getComputedStyle(p).overflowY; if (o === 'auto' || o === 'scroll' || o === 'overlay') return p; } return null; }

  function Liste(kap, satirlar, ciz, S) {
    var T = this; T.kap = kap; T.L = satirlar; T.ciz = ciz; T.S = S; T.dugum = new Map(); T.bos = []; T.kay = kaydirici(kap); T.kare = 0; T.en = 0;
    T.boyTahmin = S.boy || 56; T.ortalama = false; T.H = new Float64Array(satirlar.length); T.B = null; T.kalip = document.createElement('template');
    var tag = kap.tagName; T.bosEtiket = tag === 'TBODY' ? 'tr' : tag === 'UL' || tag === 'OL' ? 'li' : 'div';
    kap.textContent = ''; T.olay = function () { if (!T.kare) T.kare = requestAnimationFrame(function () { T.kare = 0; T.ciziver(); }); };
    T.tus = function (e) { T.klavye(e); }; (T.kay || g).addEventListener('scroll', T.olay, { passive: true }); g.addEventListener('resize', T.olay, { passive: true }); kap.addEventListener('keydown', T.tus); kap.addEventListener('focusin', T.olay);
    if (g.ResizeObserver) { T.goz = new ResizeObserver(function () { var en = kap.clientWidth; if (en && T.en && Math.abs(en - T.en) > 1) { T.H.fill(0); T.B = null; T.ortalama = false; T.sil(); } T.en = en; T.olay(); }); T.goz.observe(kap); }
  }
  Liste.prototype = {
     
    yer: function () { if (this.B) return this.B; var n = this.L.length, B = new Float64Array(n + 1), H = this.H, t = this.boyTahmin; for (var i = 0; i < n; i++) B[i + 1] = B[i] + (H[i] || t); return (this.B = B); },
    hangi: function (y) { var B = this.yer(), a = 0, b = this.L.length - 1; while (a < b) { var m = (a + b + 1) >> 1; if (B[m] <= y) a = m; else b = m - 1; } return Math.max(0, a); },
     
    pencere: function () { var k = this.kap.getBoundingClientRect(), ust = 0, boy = g.innerHeight; if (this.kay) { var r = this.kay.getBoundingClientRect(); ust = Math.max(0, r.top); boy = Math.min(g.innerHeight, r.bottom) - ust; } return { y: ust - k.top, boy: Math.max(0, boy) }; },
    kaydirY: function (d) { if (Math.abs(d) < .5) return; if (this.kay) this.kay.scrollTop += d; else g.scrollBy({ top: d, behavior: 'instant' }); },
    sil: function () { this.dugum.forEach(function (e) { e.remove(); }); this.dugum.clear(); },
    kur: function (i) { this.kalip.innerHTML = this.ciz(this.L[i], i); var e = this.kalip.content.firstElementChild; if (!e) { e = document.createElement(this.bosEtiket); } e.dataset.sira = i; if (e.tagName === 'LI' || /^(listitem|option)$/.test(e.getAttribute('role') || '')) { e.setAttribute('aria-setsize', this.L.length); e.setAttribute('aria-posinset', i + 1); } return e; },
    odakta: function () { var a = document.activeElement; if (!a || !this.kap.contains(a)) return -1; while (a && a.parentElement !== this.kap) a = a.parentElement; return a && a.dataset.sira ? +a.dataset.sira : -1; },
    ciziver: function () {
      if (!this.kap.isConnected) { this.birak(); return; } var n = this.L.length; if (!n) { this.sil(); this.bosluk([]); return; }
      var p = this.pencere(), a = this.hangi(p.y), b = this.hangi(p.y + p.boy), gorunen = b - a + 1, pay = Math.max(1, Math.min(PAY, Math.floor((EN_COK - 2 - gorunen) / 2))); if (p.y > this.yer()[n] || p.y + p.boy < 0) pay = 1;
      var i0 = Math.max(0, a - pay), i1 = Math.min(n - 1, b + pay), od = this.odakta(), ist = []; if (od >= 0 && od < i0) ist.push(od); for (var i = i0; i <= i1; i++) ist.push(i); if (od > i1) ist.push(od);
      var kal = new Set(ist), T = this, degisti = false, taze = []; T.dugum.forEach(function (e, k) { if (!kal.has(k)) { e.remove(); T.dugum.delete(k); degisti = true; } });
      var sonra = null; for (var j = ist.length - 1; j >= 0; j--) { var e = T.dugum.get(ist[j]); if (!e) { e = T.kur(ist[j]); taze.push(ist[j]); T.dugum.set(ist[j], e); T.kap.insertBefore(e, sonra); degisti = true; } sonra = e; }
      if (degisti || !T.B) { T.bosluk(ist); T.olc(ist, a, taze); }
      T.ar = [i0, i1]; if (T.S.ad) yerler.set(T.S.ad, { n: n, i: a, d: p.y - T.yer()[a], H: T.H, t: T.boyTahmin, en: T.en || T.kap.clientWidth, y: p.y });
    },
     
    bosluk: function (ist) { var B = this.yer(), n = this.L.length, k = 0, T = this, once = 0; function koy(boy, onune) { var e = T.bos[k]; if (!e) { e = document.createElement(T.bosEtiket); e.setAttribute('aria-hidden', 'true'); e.className = 'uzun-bosluk'; e.style.cssText = 'padding:0;margin:0;border:0;list-style:none;overflow-anchor:none'; T.bos[k] = e; } k++; if (e.nextSibling !== onune || e.parentNode !== T.kap) T.kap.insertBefore(e, onune); var y = boy.toFixed(2) + 'px'; if (e.style.height !== y) e.style.height = y; }
      for (var i = 0; i < ist.length; i++) { if (ist[i] > once) koy(B[ist[i]] - B[once], this.dugum.get(ist[i])); once = ist[i] + 1; } if (once < n) koy(B[n] - B[once], null); while (this.bos.length > k) { var f = this.bos.pop(); f.remove(); } },
     
    olc: function (ist, ilk, taze) {  
      var T = this, yeni = [], top = 0, i, B0 = this.yer()[ilk]; for (i = 0; i < taze.length; i++) { var e = T.dugum.get(taze[i]), r = e.getBoundingClientRect(), k = getComputedStyle(e), h = r.height + (parseFloat(k.marginTop) || 0) + (parseFloat(k.marginBottom) || 0); if (h > 0) { top += h; if (Math.abs((T.H[taze[i]] || 0) - h) > .5) yeni.push([taze[i], h]); } }
      if (!yeni.length) return; yeni.forEach(function (x) { T.H[x[0]] = x[1]; }); if (!T.ortalama && taze.length) { T.boyTahmin = top / taze.length; T.ortalama = true; } T.B = null; T.bosluk(ist); var f = T.yer()[ilk] - B0; if (f && T.basladi) T.kaydirY(f);
    },
    git: function (i, odakla) {
      i = Math.max(0, Math.min(this.L.length - 1, i | 0)); if (!this.L.length) return null;
      for (var t = 0; t < 4; t++) { var p = this.pencere(), B = this.yer(), y0 = B[i], y1 = B[i + 1], bas = this.S.bas || 0, d = y0 < p.y + bas ? y0 - p.y - bas : y1 > p.y + p.boy ? y1 - p.y - p.boy : 0; if (Math.abs(d) < 1 && this.dugum.has(i)) break; this.kaydirY(d); this.ciziver(); }
      var e = this.dugum.get(i); if (e && odakla) { var o = e.matches(ODAK) ? e : e.querySelector(ODAK); if (!o) { e.tabIndex = -1; o = e; } o.focus({ preventScroll: true }); } return e || null;
    },
    klavye: function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; var i = this.odakta(); if (i < 0) return;
      var s = this.ar ? Math.max(1, this.ar[1] - this.ar[0] - 2 * PAY) : 10, h = { ArrowDown: i + 1, ArrowUp: i - 1, PageDown: i + s, PageUp: i - s, Home: 0, End: this.L.length - 1 }[e.key]; if (h === undefined) return; e.preventDefault(); this.git(h, true);
    },
    yenile: function (L) { var ayni = L.length === this.L.length; this.L = L; this.H = ayni ? this.H : new Float64Array(L.length); this.B = null; var od = ayni ? this.odakta() : -1; this.sil(); if (!ayni) { var p = this.pencere(); if (p.y > 0) this.kaydirY(-p.y); } this.ciziver(); if (od >= 0) this.git(od, true); return this; },
    aralik: function () { return this.ar ? this.ar.slice() : [0, -1]; },
    birak: function () { (this.kay || g).removeEventListener('scroll', this.olay); g.removeEventListener('resize', this.olay); this.kap.removeEventListener('keydown', this.tus); this.kap.removeEventListener('focusin', this.olay); if (this.goz) this.goz.disconnect(); if (this.kare) cancelAnimationFrame(this.kare); this.kare = 0; kayitli.delete(this.kap); },
  };
  function uzunListe(kap, satirlar, ciz, secenek) {
    if (!kap) return null; var S = secenek || {}, eski = kayitli.get(kap);
    if (!kap.ownerDocument || !kap.isConnected) { kap.innerHTML = satirlar.map(ciz).join(''); return { yenile: function (L) { kap.innerHTML = L.map(ciz).join(''); }, git: function () { return null; }, aralik: function () { return [0, satirlar.length - 1]; }, birak: function () {} }; }  
    if (eski && eski.dugum.size && eski.dugum.values().next().value.parentNode === kap) { eski.ciz = ciz; eski.S = S; return eski.yenile(satirlar); } if (eski) eski.birak();
    var T = new Liste(kap, satirlar, ciz, S), y = S.ad && yerler.get(S.ad); kayitli.set(kap, T);
    if (y && y.n === satirlar.length && Math.abs(y.en - kap.clientWidth) < 2) { T.H = y.H; T.boyTahmin = y.t; T.ortalama = true; }
    T.ciziver(); T.basladi = true;
    if (S.sira != null) T.git(S.sira); else if (y && y.n === satirlar.length && y.y > 0) { T.kaydirY(T.yer()[y.i] + y.d - T.pencere().y); T.ciziver(); }
    return T;
  }
  g.UzunListe = uzunListe; if (g.C) g.C.uzunListe = uzunListe;
})(window);
