/* Dünya Ligi · tasarim-7 · 2B SAHA — üstten canlı saha (kullanıcı 16 Ara 2026: "üstten 2B canlı saha, FM gibi"; "tamamen gerçek hayat simülasyonu").
   Oyuncu ve top yerleri js/hareket2.js'ten gelir: motorun olay günlüğünden (pas kimden kime, şut nereden, hangi saniyede) türetilir; koşu insan sınırında
   (en çok 8,9 m/s). Ekrandaki her dakika, o dakikanın en önemli anı çevresindeki pencereyi oynatır: 5 dakikalık maçta bir dakika ≈ 3 sn ekrana düşer,
   60 sn'nin hepsi gösterilse oyuncular ~18 kat hızlı koşardı. Pozisyonlar (gol, büyük şut) saat dururken gerçeğe yakın hızda oynar.
   İkinci yarıda takımlar taraf değiştirir (IFAB Kural 8). Saha 105 x 68 m (motor sabiti; IFAB aralığı 100-110 x 64-75).
   Yalnız görünüş: sonucu, olayları ve dakikayı motor verir; bu dosya hiçbir şeyi değiştirmez, kayda yazmaz. */
import * as M from './motor.js';
import { OYUNCU, S } from './motor.js';
import { macKiti, numara } from './gorsel.js';
import { az, soyad } from './ekran.js';

const BOY = 105, EN = 68, PAY = 4.2;
const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = x => x * x * (3 - 2 * x);
const lum = h => { const n = parseInt(String(h).replace('#', '').padEnd(6, '0').slice(0, 6), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .04 ? v / 12.9 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const rgb = h => { const n = parseInt(String(h).replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, uzak = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
/* forma rengi çimde kaybolmasın: ana renk çime yakınsa ikinci renk dolgu olur */
const CIM = ['#2a7a3b', '#2f8441', '#1d5a2c'], cimde = kt => { const a = kt.a, b = kt.b || '#ffffff', ya = Math.min(...CIM.map(c => uzak(a, c))), yb = Math.min(...CIM.map(c => uzak(b, c))); return ya >= 95 || ya >= yb ? { a, b } : { a: b, b: a }; };
const okunur = (zemin, yazi) => { const a = lum(zemin), b = lum(yazi), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); return k >= 2.6 ? yazi : a > .35 ? '#10161a' : '#ffffff'; };
/* olayın önemi: pencere en önemli anı ortalar */
const ONEM = e => (e.tur === 'gol' ? 100 : e.tur === 'sut' ? 20 + 60 * (e.xg || 0) : e.tur === 'kirmizi' ? 50 : e.tur === 'penalti' ? 70 : e.tur === 'korner' ? 6 : e.tur === 'sari' ? 8 : e.tur === 'faul' ? 4 : 0);

let AKTIF = null;
export function saha2bDur() { if (AKTIF) { AKTIF.bit(); AKTIF = null; } }

/** @param {HTMLCanvasElement} cv @param {object} c S.canli @param {{dur?:Function}} o */
export function saha2bAc(cv, c, o = {}) {
  saha2bDur();
  const g = cv.getContext('2d'), MK = macKiti(c.ev, c.dep), rk = s => MK[s], kl = s => MK.kl?.[s] || MK[s];
  let bitti = false, raf = 0, iz = null, Ev = null, no = new Map(), seg = null, sus = -9, son = performance.now(), cizim = null, W = 0, H = 0, k = 1, mx = 0, my = 0, zemin = null, iste = 0, dik = false;
  const topIz = [], oynatlar = [];
  /* iz hazırlanır (ilk açılışta ~0,4-1,2 sn); hazır olana kadar saha ve "hazırlanıyor" yazısı */
  const izAl = () => { const z = ++iste; const yavas = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4; return M.sahaIz?.(yavas ? 2 : 4).then(r => { if (bitti || z !== iste || !r) return; iz = r; Ev = { 1: r.m2.olaylar.filter(e => e.yari === 1), 2: r.m2.olaylar.filter(e => e.yari === 2) }; numaralar(); if (!seg) api.dakika(c.t); }).catch(() => 0); };
  const numaralar = () => { no = new Map(); for (const ev of [true, false]) { let n = 2; const L = iz.h.oyuncu.filter(x => x.ev === ev); for (const x of L) { const p = OYUNCU.get(x.id), b = p && p.ki === S.biz ? numara(p) : 0; no.set(x.id, b || (x.mevki === 'KL' ? 1 : n++)); } } };
  /* dakika -> maç saniyesi aralığı (motor-asil tN'nin tersi: son dakika uzatmayı da içerir) */
  const yarSon = yr => { const L = Ev?.[yr] || []; return L.length ? L[L.length - 1].sn : 45 * 60; };
  const aralik = t => { if (t < 0) return { yr: 1, a: 0, b: 0 }; if (t < c.b1) return { yr: 1, a: t * 60, b: t === c.b1 - 1 ? Math.max(t * 60 + 60, yarSon(1)) : t * 60 + 60 }; const u = t - c.b1; return { yr: 2, a: u * 60, b: t === c.dak.length - 1 ? Math.max(u * 60 + 60, yarSon(2)) : u * 60 + 60 }; };
  const dakSn = () => (M.dakikaMs ? M.dakikaMs(c) : 420 / (c.hiz || 1)) / 1000;
  /* boyut: tuval kutunun içinde, saha oranı korunur */
  /* saha, kutuda en büyük göründüğü yönde çizilir (uzun dar kutuda dikey: ev takımı ilk yarıda yukarı hücum eder); üstteki şerit ve alttaki skor bandı için yer bırakılır */
  const olc = () => { const r = cv.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1); if (!r.width || !r.height) return false; const w = Math.round(r.width * d), h = Math.round(r.height * d); if (w === W && h === H) return true; W = cv.width = w; H = cv.height = h;
    const u = (o.ust || 0) * d, a = (o.alt || 0) * d, h2 = Math.max(H * .5, H - u - a), kD = Math.min(W / (EN + PAY * 2), h2 / (BOY + PAY * 2)), kY = Math.min(W / (BOY + PAY * 2), h2 / (EN + PAY * 2)); dik = kD > kY * 1.08; k = dik ? kD : kY; /* saha hangi yönde daha büyük görünüyorsa */ mx = (W - (dik ? EN : BOY) * k) / 2; my = u + (h2 - (dik ? BOY : EN) * k) / 2; zemin = null; return true; };
  const P = (x, y) => (dik ? [mx + y * k, my + (BOY - x) * k] : [mx + x * k, my + y * k]);
  const zeminCiz = () => {
    const z = document.createElement('canvas'); z.width = W; z.height = H; const q = z.getContext('2d');
    q.fillStyle = '#16401f'; q.fillRect(0, 0, W, H); const dun = () => (dik ? q.setTransform(0, -k, k, 0, mx, my + BOY * k) : q.setTransform(k, 0, 0, k, mx, my));
    dun(); q.fillStyle = '#1d5a2c'; q.fillRect(-PAY, -PAY, BOY + PAY * 2, EN + PAY * 2);
    const n = 14; for (let i = 0; i < n; i++) { q.fillStyle = i % 2 ? '#2a7a3b' : '#2f8441'; q.fillRect(i * BOY / n, -PAY, BOY / n + .02, EN + PAY * 2); }
    q.setTransform(1, 0, 0, 1, 0, 0); const gr = q.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .2, W / 2, H / 2, Math.max(W, H) * .75); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.32)'); q.fillStyle = gr; q.fillRect(0, 0, W, H); dun();
    q.strokeStyle = 'rgba(245,248,245,.86)'; q.lineWidth = Math.max(1 / k, .14); q.lineJoin = 'round';
    const dik_ = (x, y, w, h) => q.strokeRect(x, y, w, h), yay = (x, y, r, a0, a1) => { q.beginPath(); q.arc(x, y, r, a0, a1); q.stroke(); }, nokta = (x, y) => { q.beginPath(); q.arc(x, y, Math.max(1.2 / k, .25), 0, 7); q.fillStyle = 'rgba(245,248,245,.9)'; q.fill(); };
    dik_(0, 0, BOY, EN); q.beginPath(); q.moveTo(BOY / 2, 0); q.lineTo(BOY / 2, EN); q.stroke(); yay(BOY / 2, EN / 2, 9.15, 0, 7); nokta(BOY / 2, EN / 2);
    for (const [x0, yon] of [[0, 1], [BOY, -1]]) {
      const ux = yon > 0 ? x0 : x0 - 16.5, gx = yon > 0 ? x0 : x0 - 5.5; dik_(ux, EN / 2 - 20.16, 16.5, 40.32); dik_(gx, EN / 2 - 9.16, 5.5, 18.32); nokta(x0 + yon * 11, EN / 2);
      const a = Math.acos(5.5 / 9.15); yay(x0 + yon * 11, EN / 2, 9.15, yon > 0 ? -a : Math.PI - a, yon > 0 ? a : Math.PI + a);
      q.fillStyle = 'rgba(240,244,240,.16)'; q.fillRect(yon > 0 ? x0 - 2 : x0, EN / 2 - 3.66, 2, 7.32); dik_(yon > 0 ? x0 - 2 : x0, EN / 2 - 3.66, 2, 7.32);
    }
    for (const [x, y, a0] of [[0, 0, 0], [BOY, 0, Math.PI / 2], [BOY, EN, Math.PI], [0, EN, -Math.PI / 2]]) yay(x, y, 1, a0, a0 + Math.PI / 2);
    q.setTransform(1, 0, 0, 1, 0, 0); zemin = z;
  };
  /* bir an: hareket2 mutlak çerçevesi (ev hep sağa hücum eder); ikinci yarıda saha çevrilir, ev sola hücum eder */
  const an = (yr, sn) => { const a = iz.h.an(yr, kis(sn, 0, 1e5)), cev = yr === 2; const d = (x, y) => (cev ? [BOY - x, EN - y] : [x, y]); return { top: d(a.top[0], a.top[1]), oyn: a.oyn.map(p => ({ id: p.id, ev: p.ev, kl: p.mevki === 'KL', xy: d(p.x, p.y) })), sahipId: a.sahipId }; };
  const karis = (A, B, f) => { if (!A || f >= 1) return B; const m = new Map(A.oyn.map(p => [p.id, p.xy])); return { top: [A.top[0] + (B.top[0] - A.top[0]) * f, A.top[1] + (B.top[1] - A.top[1]) * f], topSil: 1 - Math.min(1, Math.abs(f - .5) * 2), oyn: B.oyn.map(p => { const a = m.get(p.id); return a ? { ...p, xy: [a[0] + (p.xy[0] - a[0]) * f, a[1] + (p.xy[1] - a[1]) * f] } : p; }), sahipId: f < .5 ? A.sahipId : B.sahipId }; };
  const simdi = () => { if (!iz || !seg) return null; const f = kis((performance.now() - seg.t0) / seg.dur, 0, 1), sn = seg.a + (seg.b - seg.a) * (seg.yum ? yum(f) : f), B = an(seg.yr, sn); seg.sn = sn; if (!seg.blend) return B; const bf = kis((performance.now() - seg.t0) / seg.blend, 0, 1); return bf >= 1 ? B : karis(seg.once, B, yum(bf)); };
  const ciz = () => {
    if (!olc()) return; if (!zemin) zeminCiz(); g.drawImage(zemin, 0, 0); const A = simdi();
    if (!A) { g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `600 ${Math.round(13 * Math.min(3, devicePixelRatio || 1))}px system-ui,sans-serif`; g.textAlign = 'center'; g.fillText(iz ? '' : 'Saha hazırlanıyor…', W / 2, H / 2); return; }
    cizim = A; const d = Math.min(3, window.devicePixelRatio || 1), r = Math.max(7 * d, 2.15 * k), tr = Math.max(3 * d, .72 * k), yaz = Math.round(Math.max(9 * d, r * 1.02));
    /* top izi (son ~0,45 sn) */
    topIz.push([...A.top, performance.now()]); while (topIz.length && performance.now() - topIz[0][2] > 450) topIz.shift();
    if (topIz.length > 2 && A.topSil == null) { g.beginPath(); topIz.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y)))); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = tr * .9; g.lineCap = 'round'; g.stroke(); }
    /* şut çizgileri: pencerede görülen şutlar 1,4 sn iz bırakır */
    const t = performance.now(); for (let i = oynatlar.length - 1; i >= 0; i--) { const s = oynatlar[i], f = (t - s.z) / 1400; if (f > 1) { oynatlar.splice(i, 1); continue; } g.beginPath(); g.moveTo(...P(s.x0, s.y0)); g.lineTo(...P(s.x1, s.y1)); g.strokeStyle = s.gol ? `rgba(255,214,90,${.9 * (1 - f)})` : `rgba(255,255,255,${.55 * (1 - f)})`; g.lineWidth = Math.max(1.5, .35 * k); g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]); if (s.gol) { g.beginPath(); g.arc(...P(s.x1, s.y1), (2 + f * 9) * k, 0, 7); g.strokeStyle = `rgba(255,214,90,${.8 * (1 - f)})`; g.lineWidth = Math.max(2, .4 * k); g.stroke(); } }
    /* oyuncular: gölge, forma rengi, sırt numarası; topu süren halkalı, adı altında */
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${yaz}px system-ui,sans-serif`;
    for (const p of A.oyn) { const [sx, sy] = P(...p.xy); g.beginPath(); g.ellipse(sx + r * .22, sy + r * .34, r, r * .8, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(); }
    for (const p of A.oyn) {
      const s = p.ev ? 0 : 1, kt = cimde(p.kl ? kl(s) : rk(s)), [sx, sy] = P(...p.xy);
      g.beginPath(); g.arc(sx, sy, r + Math.max(1, r * .1), 0, 7); g.fillStyle = 'rgba(6,12,10,.7)'; g.fill(); g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fillStyle = kt.a; g.fill(); g.lineWidth = Math.max(1.4, r * .17); g.strokeStyle = kt.b; g.stroke();
      g.fillStyle = okunur(kt.a, kt.b); g.fillText(String(no.get(p.id) || ''), sx, sy + .5);
      if (p.id === A.sahipId) { g.beginPath(); g.arc(sx, sy, r + Math.max(2.5, .55 * k), 0, 7); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = Math.max(1.5, .22 * k); g.stroke(); const pp = OYUNCU.get(p.id); if (pp) { const ad = soyad(pp.ad || ''), fy = Math.round(Math.max(10 * d, r * .82)); g.font = `700 ${fy}px system-ui,sans-serif`; const w = g.measureText(ad).width + fy * .8; g.fillStyle = 'rgba(8,14,16,.72)'; g.beginPath(); g.roundRect?.(sx - w / 2, sy + r + 3, w, fy * 1.45, fy * .4); g.fill(); g.fillStyle = '#fff'; g.fillText(ad, sx, sy + r + 3 + fy * .74); g.font = `800 ${yaz}px system-ui,sans-serif`; } }
    }
    /* top: gölge + beyaz top */
    const [bx, by] = P(...A.top), al = A.topSil == null ? 1 : 1 - A.topSil; g.globalAlpha = al; g.beginPath(); g.ellipse(bx + tr * .5, by + tr * .7, tr, tr * .7, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); g.beginPath(); g.arc(bx, by, tr, 0, 7); g.fillStyle = '#fbfbf8'; g.fill(); g.lineWidth = Math.max(1, tr * .28); g.strokeStyle = '#1b1f22'; g.stroke(); g.globalAlpha = 1;
  };
  /* pencerede geçen şutları iz olarak işaretle (saha çevrilmiş çerçevede) */
  const sutIsle = (yr, a, b) => { if (!Ev) return; for (const e of Ev[yr]) { if (e.sn <= a || e.sn > b || (e.tur !== 'sut' && e.tur !== 'gol')) continue; if (oynatlar.some(s => s.e === e)) continue; const ev = e.takim === iz.m2.ev, cev = yr === 2, x0 = e.x ?? (ev ? 88 : 17), y0 = e.y ?? 34, hx = ev ? BOY : 0, d = (x, y) => (cev ? [BOY - x, EN - y] : [x, y]), [p0, q0] = d(x0, y0), [p1, q1] = d(hx, EN / 2); oynatlar.push({ e, z: performance.now() + Math.max(0, (e.sn - (seg?.sn ?? a)) / Math.max(.2, (seg ? (seg.b - seg.a) / (seg.dur / 1000) : 1)) * 1000), x0: p0, y0: q0, x1: p1, y1: q1, gol: e.tur === 'gol' || e.sonuc === 'gol' }); } };
  let dk = performance.now();
  const kare = t => {
    if (bitti) return; if (!cv.isConnected) { api.bit(); if (AKTIF === api) AKTIF = null; return; }
    const dt = t - son; son = t; if ((o.dur?.() || document.hidden) && seg) seg.t0 += dt; /* duraklama: pencere bekler */
    if (seg && iz) sutIsle(seg.yr, seg.sonIsl ?? seg.a, seg.sn ?? seg.a), seg && (seg.sonIsl = seg.sn ?? seg.a);
    ciz(); raf = az() ? 0 : requestAnimationFrame(kare);
  };
  const api = {
    /* her oyun dakikası: o dakikanın en önemli anı çevresindeki pencere oynar */
    dakika(t) {
      if (!iz) { izAl(); ciz(); return; } if (M.sahaIzBayat?.()) izAl(); /* maç içi karar: iz yeniden kurulur, eskisi o sırada oynar */
      const R = aralik(t), T = dakSn(); dk = performance.now();
      if (t < 0) { seg = { yr: 1, a: 0, b: 0, t0: dk, dur: 1, once: null }; ciz(); return; }
      if (sus === t) { sus = -9; const a = seg?.sn ?? R.a; seg = { yr: R.yr, a, b: Math.min(R.b, a + Math.max(2, T * 1.6)), t0: dk, dur: T * 900, once: null }; return; }
      const Wn = kis(T * 2.2, Math.min(4, R.b - R.a), Math.max(4, R.b - R.a)), L = (Ev?.[R.yr] || []).filter(e => e.sn >= R.a && e.sn < R.b); let a, b;
      const e = L.reduce((m, x) => (ONEM(x) > (m ? ONEM(m) : 0) ? x : m), null);
      if (e) { a = kis(e.sn - Wn * .7, R.a, Math.max(R.a, R.b - Wn)); b = Math.min(R.b, a + Wn); } else { b = R.b; a = Math.max(R.a, b - Wn); }
      const once = cizim; seg = { yr: R.yr, a, b, t0: dk, dur: Math.max(200, T * 960), once, blend: once ? Math.min(380, T * 260) : 0 };
      if (az()) { seg.t0 = dk - seg.dur; ciz(); }
    },
    /* pozisyon: saat durur, olay saniyesinin 6 sn öncesinden 2,5 sn sonrasına gerçeğe yakın hızda */
    oynat(ol) {
      if (bitti || document.hidden || az() || !iz || ol?.sn == null) return Promise.resolve();
      const yr = ol.yr || (ol.t < c.b1 ? 1 : 2), hiz = c.hiz || 1, oran = hiz >= 4 ? 3 : hiz >= 2 ? 2 : 1.25, a = Math.max(0, ol.sn - 6), b = ol.sn + 2.5, dur = (b - a) / oran * 1000;
      const once = cizim; seg = { yr, a, b, t0: performance.now(), dur, once, blend: once ? 420 : 0 }; sus = ol.t;
      return new Promise(res => { const bit = performance.now() + dur + 120; const bak = () => { if (bitti) return res(); if (o.dur?.() && !document.documentElement.classList.contains('gol-an')) { setTimeout(bak, 120); return; } if (performance.now() >= bit + (seg.t0 - (bit - dur - 120))) return res(); setTimeout(bak, 60); }; setTimeout(bak, 60); });
    },
    gir() { }, at() { }, santra() { }, /* değişiklik, kırmızı kart ve golden sonra santra hareket2 izinde zaten var (oyuncu sahadan çıkar, takımlar ortaya döner) */
    durum: () => ({ hazir: !!iz, karisim: !!(seg?.blend && performance.now() - seg.t0 < seg.blend), yr: seg?.yr ?? null, sn: seg?.sn ?? null, pencere: seg ? [seg.a, seg.b] : null, oyuncu: cizim?.oyn?.length ?? 0, top: cizim?.top ?? null, sahip: cizim?.sahipId ?? null, olcek: k, tuval: [W, H], dik, ekran: cizim ? { top: P(...cizim.top), oyn: cizim.oyn.map(p => [p.id, ...P(...p.xy)]) } : null, saha: [mx, my, (dik ? EN : BOY) * k, (dik ? BOY : EN) * k] }),
    bit() { bitti = true; cancelAnimationFrame(raf); },
  };
  AKTIF = api; izAl(); api.dakika(c.t); raf = requestAnimationFrame(kare); return api;
}
