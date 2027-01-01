// Konuşmayı yazıya çeviren işçi. Dosyalar yalnız istenince iner, bu cihazda saklanır; ses cihazdan çıkmaz.
import * as ort from './ort.mjs';
import { kur } from './dinle.js';
const KASA = 'video-yazi-1', BOY = { kod: 5034954, coz: 728746, birlesim: 110055, dil: 12433555, ikili: 686713, parcalar: 2591, calistir: 3799557 }, TOPLAM = Object.values(BOY).reduce((a, b) => a + b, 0);
const yol = (a) => new URL(a + '.gz', import.meta.url).href, ac = (b) => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
async function kasa() { try { return await caches.open(KASA); } catch { return null; } }
async function getir(indir) { const k = await kasa(), D = {}; let inen = 0;
  for (const a of Object.keys(BOY)) { const r = await k?.match(yol(a)), b = r && await r.blob(); if (b?.size === BOY[a]) { D[a] = b; inen += b.size; } }
  const eksik = Object.keys(BOY).filter((a) => !D[a]); if (!indir) return { eksik: eksik.reduce((t, a) => t + BOY[a], 0) };
  for (const a of eksik) { const r = await fetch(yol(a), { cache: 'no-store' }); if (!r.ok || !r.body) throw new Error('inmedi'); const o = r.body.getReader(), P = []; let n = 0; for (;;) { const { done, value } = await o.read(); if (done) break; P.push(value); n += value.length; postMessage({ ad: 'in', oran: Math.min(1, (inen + n) / TOPLAM) }); }
    if (n !== BOY[a]) throw new Error('inmedi'); inen += n; D[a] = new Blob(P, { type: 'application/gzip' }); try { await k?.put(yol(a), new Response(D[a])); } catch (h) { console.warn(h); } }
  return D; }
onmessage = async ({ data }) => { try { if (data.ad === 'bak') return postMessage({ ad: 'bak', ...await getir(false) });
  const D = await getir(true), d = {}; postMessage({ ad: 'hazir' }); for (const a of Object.keys(BOY)) { d[a] = await ac(D[a]); delete D[a]; }
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = d.calistir; const dinle = await kur(ort, { ...d, parcalar: new TextDecoder().decode(d.parcalar) }); for (const a in d) delete d[a];
  postMessage({ ad: 'bitti', W: await dinle(data.ses, { ilerle: (o) => postMessage({ ad: 'dinle', oran: o }) }) }); } catch (h) { postMessage({ ad: 'hata', neden: h.message === 'inmedi' || h instanceof TypeError && !navigator.onLine ? 'inmedi' : 'acilmadi', yazi: String(h) }); } };
