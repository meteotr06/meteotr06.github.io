/* 94 TELEFONU EGEREK UCMA (kullanici secti, 30.12: "Ikisi de olsun"). Ayardan acilir, basta kapali; izin yalniz oyuncu acinca istenir. Parmakla ayni kapidan gecer: G.px, G.py; parmak dokununca parmak kazanir.
   Yer cekiminin ekrandaki yonunden hesaplanir (yatay telefonda beta ve gamma tek basina karisir). SAGA YATIR: ucak saga yatar; UST KENARI KENDINE CEK: burun kalkar. Tuttugun aci sifir noktasidir.
   Tam yatis 28, tam cekis 20 derecede. Bu iki sayi, 2 derecelik bosluk ve 0,08 sn suzgec AYAR, OYUN KARARI; gercek telefonda denenmedi */
const R = Math.PI / 180, kis = (a, b, c) => a < b ? b : a > c ? c : a;
/* beta, gamma (derece) ve ekran acisi -> [saga yatis, geriye yatiklik] derece */
export function egimAci(beta, gama, ekran) {
  const b = beta * R, g = gama * R, s = ekran * R, x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), z = Math.cos(b) * Math.cos(g), sx = x * Math.cos(s) - y * Math.sin(s), sy = x * Math.sin(s) + y * Math.cos(s);
  return [Math.asin(kis(-sx, -1, 1)) / R, Math.atan2(z, sy) / R];
}
const fark = (a) => ((a + 540) % 360 + 360) % 360 - 180, bosluk = (a) => Math.sign(a) * Math.max(0, Math.abs(a) - 2);
export function egimKur({ ad, yaz, ekranAci }) {
  const E = { ac: false, var: false, x: 0, y: 0, orta: null, son: null, zaman: 0, tam: [28, 20] }; let bagli = false, bek = 0;
  const olay = (e) => { if (e.beta === null || e.gamma === null || !isFinite(e.beta) || !isFinite(e.gamma)) return; E.son = egimAci(e.beta, e.gamma, ekranAci()); E.var = true; E.zaman = performance.now(); };
  const bagla = (v) => { if (v === bagli) return; bagli = v; (v ? addEventListener : removeEventListener)("deviceorientation", olay); };
  E.ortala = () => { E.orta = E.son ? E.son.slice() : null; E.x = E.y = 0; };
  E.kapat = (soz) => { E.ac = false; bagla(false); E.var = false; E.son = E.orta = null; E.x = E.y = 0; clearTimeout(bek); try { localStorage.setItem(ad, "0"); } catch (e) {} yaz(E, soz || ""); };
  /* yalniz oyuncunun dokunusundan cagrilir: iPhone izin sorusunu baska turlu acmaz */
  E.acil = async () => {
    const O = window.DeviceOrientationEvent; if (!O) { E.kapat("Bu cihazda eğme algılayıcısı yok."); return false; }
    if (O.requestPermission) { let c = "denied"; try { c = await O.requestPermission(); } catch (e) {} if (c !== "granted") { E.kapat("Eğerek uçmak için hareket izni gerekir."); return false; } }
    E.ac = true; bagla(true); try { localStorage.setItem(ad, "1"); } catch (e) {} yaz(E, ""); clearTimeout(bek); bek = setTimeout(() => { if (E.ac && !E.var) E.kapat("Eğme algılanmadı. Parmakla uçabilirsin."); }, 2500); return true;
  };
  E.istek = () => { try { return localStorage.getItem(ad) === "1"; } catch (e) { return false; } };
  /* sabit adimla: [saga, yukari] -1..1; veri kesilirse (0,5 sn) kumanda ortaya doner */
  E.adim = (dt) => {
    if (!E.ac || !E.son) return null; if (!E.orta) E.ortala(); const taze = performance.now() - E.zaman < 500 || E.sinama, hx = taze ? kis(bosluk(fark(E.son[0] - E.orta[0])) / (E.tam[0] - 2), -1, 1) : 0, hy = taze ? kis(-bosluk(fark(E.son[1] - E.orta[1])) / (E.tam[1] - 2), -1, 1) : 0, k = 1 - Math.exp(-dt / 0.08);
    E.x += (hx - E.x) * k; E.y += (hy - E.y) * k; return [Math.abs(E.x) < 1e-3 ? 0 : E.x, Math.abs(E.y) < 1e-3 ? 0 : E.y];
  };
  return E;
}
