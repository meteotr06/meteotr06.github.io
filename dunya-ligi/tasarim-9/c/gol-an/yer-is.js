 
import { coz, hazirla, kurOku } from './yer.js?v=167955233660272';
const HB = await (await fetch('hareket.bin' + location.search)).arrayBuffer(), HN = new DataView(HB).getUint32(0, true), HJ = JSON.parse(new TextDecoder().decode(new Uint8Array(HB, 4, HN)));
const veri = (ad) => { const [b, n] = HJ[ad], a = new Int16Array(HB, 4 + HN + b, n * 154), P = [], G = []; for (let i = 0; i < n; i++) { const p = [], g = []; for (let j = 0; j < 22; j++) { const q = (i * 22 + j) * 3, r = n * 66 + (i * 22 + j) * 4; p.push([a[q] / 1000, a[q + 1] / 1000, a[q + 2] / 1000]); g.push([a[r] / 32767, a[r + 1] / 32767, a[r + 2] / 32767, a[r + 3] / 32767]); } P.push(p); G.push(g); } return { P, G, T: HJ.T, tem: HJ.tem }; };
let KT = null; try { KT = kurOku(await (await fetch('kurtaris.bin' + location.search)).arrayBuffer()); } catch {   } const H = hazirla(veri, KT);
onmessage = (e) => { const { ad, o } = e.data; try { postMessage({ ad, C: coz(H, o) }); } catch (h) { postMessage({ ad, C: null, hata: String(h) }); } };
postMessage({ hazir: 1 });
