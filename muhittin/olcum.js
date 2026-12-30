// Telefon denemesi: ağırlık okuma hızını ölçer (int8 çarpım, WebAssembly SIMD). Dosya indirmez, bir şey göndermez.
const W = 'AGFzbQEAAAABCAFgA39/fwF/AwIBAAUEAQDMCAcJAgFiAgABbgAACmwBagIBewJ7A0AgAP0ABAAhBCAB/QAEACEFIAMgBCAF/ZwB/X79rgEhAyADIAQgBf2dAf1+/a4BIQMgAEEQaiEAIAFBEGohASACQRBrIgJBAEoNAAsgA/0bACAD/RsBIAP9GwIgA/0bA2pqags=';
const ISCI = `onmessage = async (e) => { try { const { exports: x } = await WebAssembly.instantiate(e.data.m, {}); const B = 32 << 20, d = new Int8Array(x.b.buffer); for (let i = 0; i < 2 * B; i += 1) d[i] = (i * 31) & 63; postMessage({ hazir: 1 }); onmessage = (v) => { const son = v.data.sure, t0 = performance.now(); let n = 0, k = 0, t; do { k ^= x.n(0, B, B); n += 2 * B; t = performance.now() - t0; } while (t < son); postMessage({ hiz: n / t / 1e6, k }); }; } catch (h) { postMessage({ hata: String(h) }); } };`;
export async function olc(cekirdek, sure) {
  const m = await WebAssembly.compile(Uint8Array.from(atob(W), (c) => c.charCodeAt(0))), adres = URL.createObjectURL(new Blob([ISCI], { type: 'text/javascript' })), L = [];
  const bekle = (w) => new Promise((ok, red) => { w.onmessage = (e) => (e.data.hata ? red(new Error(e.data.hata)) : ok(e.data)); w.onerror = (e) => red(new Error(e.message)); });
  try { for (let i = 0; i < cekirdek; i++) { const w = new Worker(adres); L.push(w); w.postMessage({ m }); } await Promise.all(L.map(bekle)); const s = L.map(bekle); L.forEach((w) => w.postMessage({ sure })); return (await Promise.all(s)).reduce((a, x) => a + x.hiz, 0); }
  finally { L.forEach((w) => w.terminate()); URL.revokeObjectURL(adres); }
}
const $ = (x) => document.getElementById(x), sayi = (x) => x.toFixed(1).replace('.', ',');
if (typeof document !== 'undefined' && $('basla')) $('basla').onclick = async () => {
  const cub = $('cubuk'), dolu = (x) => { cub.firstElementChild.style.transform = `scaleX(${x})`; }; $('basla').disabled = true; $('basla').textContent = 'Ölçüyor…'; $('sonuc').hidden = true; cub.hidden = false; dolu(.08);
  try {
    const n = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) >> 1)), bir = await olc(1, 1800); dolu(.4); const cok = n > 1 ? await olc(n, 1800) : bir; dolu(.7); const son = n > 1 ? await olc(n, 1800) : bir; dolu(1);
    const gb = Math.min(cok, son), jeton = gb * .5 / .4, hafiza = navigator.deviceMemory || 0;   // kaba kestirim: 400 MB'lık model, ölçülen hızın yarısı
    $('hukum').textContent = hafiza && hafiza < 3 ? 'Belleği az, zor kaldırır' : jeton >= 8 ? 'Kaldırır' : jeton >= 4 ? 'Kaldırır ama yavaş konuşur' : 'Kaldırmaz, çok bekletir';
    $('acik').textContent = `Kaba tahmin: saniyede ${jeton < 2 ? 'bir kelimeden az' : `yaklaşık ${Math.round(jeton / 2)} kelime`}. Kesin sayı gerçek denemede çıkar.`;
    $('kod').textContent = `Deneme ${sayi(bir)} / ${sayi(cok)} / ${sayi(son)} · ${n} çekirdek · bellek ${hafiza || '?'}`; $('sonuc').hidden = false;
  } catch (h) { $('hukum').textContent = 'Bu tarayıcı deneyi çalıştıramadı'; $('acik').textContent = 'Chrome’u güncelleyip bir daha dene.'; $('kod').textContent = 'Deneme olmadı: ' + String(h.message || h).slice(0, 60); $('sonuc').hidden = false; }
  $('basla').disabled = false; $('basla').textContent = 'Bir daha dene'; cub.hidden = true; dolu(0);
};
if (typeof document !== 'undefined' && $('kopya')) $('kopya').onclick = async () => { try { await navigator.clipboard.writeText($('kod').textContent); $('kopya').textContent = 'Kopyalandı'; } catch { $('kopya').textContent = 'Kopyalanamadı, ekrandan yaz'; } };
