// Ses işlerinin tek listesi: ayrı iş parçacığı ve (o açılmazsa) sayfanın kendisi aynı yeri kullanır. K yerinde değişir.
import { duzelt, konusmaSesi, calgiSesi } from './ses.js';
import { tonBul } from './muzik.js';
import { guclu } from './kurgu.js';
import { uzat } from './hiz.js';
const IS = { hiz: (K) => { const a = K[K.length - 1]; return uzat(K.slice(0, -1), a[0], a[1]); }, duzelt: (K) => duzelt({ numberOfChannels: K.length, getChannelData: (c) => K[c] }), konusma: (K) => { konusmaSesi(K); return null; }, calgi: (K) => calgiSesi(K), ton: (K) => tonBul(K[0]), guclu: (K) => guclu({ d: K[0], hz: K[1][0] }) };
export const yap = (ad, K) => IS[ad](K);
let isci = null, yok = false, sira = 0; const BEKLE = new Map();
const kapat = () => { yok = true; isci?.terminate(); isci = null; for (const [n, b] of BEKLE) { BEKLE.delete(n); b.red(new Error('işçi yok')); } };
function gonder(ad, K) { if (!isci) { isci = new Worker(new URL('./ses-isci.js', import.meta.url), { type: 'module' }); isci.onerror = kapat; isci.onmessage = (e) => { const { no, K, sonuc, hata } = e.data, b = BEKLE.get(no); BEKLE.delete(no); if (b) hata ? b.red(new Error(hata)) : b.tam({ K, sonuc }); }; } const no = ++sira; return new Promise((tam, red) => { BEKLE.set(no, { tam, red }); isci.postMessage({ no, ad, K }, K.map((a) => a.buffer)); }); }
// K'nin kopyası işlenir; dönen { K, sonuc }. İşçi açılamazsa iş burada yapılır.
export async function isle(ad, K) { if (!yok) try { return await gonder(ad, K.map((a) => a.slice())); } catch { yok = true; } const C = K.map((a) => a.slice()); await new Promise((r) => setTimeout(r)); return { K: C, sonuc: yap(ad, C) }; }
