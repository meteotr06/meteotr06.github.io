

import { formaHazirla, kumasRenk } from '../gorsel.js?v=163160239982226';
const ZAYIF = matchMedia('(pointer: coarse)').matches && (navigator.deviceMemory || 8) <= 4;
import { zeminGl } from './saha-zemin.js?v=163160239982226';

const SW = 68, SL = 105, CX = SW / 2, PAY = 2.4, TAU = Math.PI * 2, DS = 20;
const YUK = 110;
const GECE = 'rgb(84,126,142)', ZEMIN = '#05080B';
const ISIK = [[-14, -14], [SW + 14, -14], [-14, SL + 14], [SW + 14, SL + 14]];
const kis = (x, a, b) => Math.max(a, Math.min(b, x));
const resim = (u) => new Promise((coz) => { const im = new Image(); im.onload = () => coz(im); im.onerror = () => coz(null); im.src = u; });
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const koyu = (h, f) => `rgb(${kumasRenk(h || '#888888').map((v) => Math.round(v * f)).join(',')})`;
 
const kucult = (im, w, h, k = [0, 0, 1, 1]) => {
  if (!im) return null; const sx = im.width * k[0], sy = im.height * k[1], sw = im.width * k[2], sh = im.height * k[3];
  const a = tuval(w * 2, h * 2), b = tuval(w, h);
  for (const [c, src, r] of [[a, im, [sx, sy, sw, sh]], [b, a, [0, 0, w * 2, h * 2]]]) { const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, ...r, 0, 0, c.width, c.height); }
  return b;
};
const GOVDE = [.291, .295, .418, .453];  
const CIZGI = (() => {
  const L = [], yay = (ox, oy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [ox + r * Math.cos(a), oy + r * Math.sin(a)]; }), a0 = Math.asin(5.5 / 9.15);
  L.push([[0, 0], [SW, 0], [SW, SL], [0, SL], [0, 0]], [[0, SL / 2], [SW, SL / 2]], yay(CX, SL / 2, 9.15, 0, TAU, 56));
  for (const [y, s] of [[0, 1], [SL, -1]]) {
    L.push([[CX - 20.16, y], [CX - 20.16, y + 16.5 * s], [CX + 20.16, y + 16.5 * s], [CX + 20.16, y]], [[CX - 9.16, y], [CX - 9.16, y + 5.5 * s], [CX + 9.16, y + 5.5 * s], [CX + 9.16, y]]);
    L.push(s > 0 ? yay(CX, y + 11, 9.15, a0, Math.PI - a0, 18) : yay(CX, y - 11, 9.15, Math.PI + a0, TAU - a0, 18));
  }
  for (const [x, y, a] of [[0, 0, 0], [SW, 0, Math.PI / 2], [SW, SL, Math.PI], [0, SL, 1.5 * Math.PI]]) L.push(yay(x, y, 1, a, a + Math.PI / 2, 6));
  return L;
})();
const NOKTA = [[CX, 11], [CX, SL - 11], [CX, SL / 2]];

 
export function cizerAc(cv, o) {
  const g = cv.getContext('2d'), cevir = o.biz === o.c.dep;
  let W = 0, H = 0, dpr = 1, gor = o.gorunum === 'yayin' ? 'yayin' : 'ustten', sahne = false, cokYakin = false, odakId = null, zemin = null, doku = null, gece = null, tribun = null, bitti = false, son = 0, bekleyenAd = null, adZ = 0, gorulenAd = null, sonA = null, sonL = [];
  const U = { k: 4, ox: 0, oy: 0 }, kam = { x: CX, y: SL / 2, gen: 46, hazir: false }, iz = [], kisi = new Map(), arka = new Map(), sirt = new Map();
  const T = [0, 1].map((s) => { const kt = o.kit[s], kl = o.kit.kl[s]; return { ki: s ? o.c.dep : o.c.ev, kt, kl, renk: o.renk[s], ham: {}, jet: {}, gov: {}, sort: koyu(kt.b || kt.a, .72), corap: koyu(kt.a, .62), klSort: koyu(kl.a, .4), klCorap: koyu(kl.a, .55), kol: (kt.p && kt.p.kol) || (kt.ds === 9 ? kt.b : kt.a) || kt.a, klKol: kl.a }; });
  const yayinda = () => sahne || gor === 'yayin';
   
  let yatay = false, AW = SW, DW = SL, TH = 0, SN = 0, CS = 0, BUYUT = 1.62, dokuY = null;
  const yon = (y) => { yatay = y; AW = y ? SL : SW; DW = y ? SW : SL; TH = (y ? 37 : 55) * Math.PI / 180; SN = Math.sin(TH); CS = Math.cos(TH); BUYUT = y ? 1.4 : 1.62; zemin = gece = null; kam.hazir = false; kisi.clear(); }; yon(false);
  const bak = (x, y) => (yatay ? [y, SW - x] : [x, y]);
  const taban = () => { if (!yatay) return doku; if (!dokuY) { dokuY = tuval(doku.height, doku.width); const q = dokuY.getContext('2d'); q.setTransform(0, 1, -1, 0, doku.height, 0); q.drawImage(doku, 0, 0); } return dokuY; };
  const satirV = (d) => (yatay ? (SW - d + 3) * DS : (1090.6 - 10.005 * d) * (DS / 10)), solA = () => (yatay ? -2.94 : -3);

   
  resim('c/stad/saha-ustten.webp').then((im) => { doku = im; dokuY = zemin = gece = null; });
   
  let yan = null;
  resim('c/stad/tribun-yayin.webp').then((im) => { tribun = im; if (!im) return; zemin = null; yan = [0, 1].map((sag) => { const z = tuval(im.height, im.width), q = z.getContext('2d'); q.setTransform(0, 1, sag ? -1 : 1, 0, sag ? im.height : 0, 0); q.drawImage(im, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0); const f = q.createLinearGradient(0, 0, im.height, 0); f.addColorStop(sag ? 0 : 1, 'rgba(6,10,14,.42)'); f.addColorStop(sag ? 1 : 0, 'rgba(6,10,14,.86)'); q.fillStyle = f; q.fillRect(0, 0, im.height, im.width); return z; }); });
  T.forEach((t, s) => { for (const [ad, ek] of [['on', { kt: t.kt }], ['kl', { kt: t.kl, kl: 1 }], ['arka', { kt: t.kt, arka: true }], ['klArka', { kt: t.kl, arka: true, kl: 1 }]]) formaHazirla(t.ki, { ...ek, w: 200 }).then(resim).then((im) => { t.ham[ad] = im; t.jet = {}; t.gov = {}; }); });
   
  const sirtlar = (o.sirt || []).slice(), sirtYap = () => { const p = sirtlar.shift(); if (!p || bitti) return; const t = T[cevir ? 1 : 0]; formaHazirla(t.ki, { kt: p.kl ? t.kl : t.kt, kl: p.kl, arka: true, no: p.no, w: 200 }).then(resim).then((im) => { if (im) { arka.set(p.id, kucult(im, 64, 80, GOVDE)); sirt.set(p.id, { im, h: 0 }); } (window.requestIdleCallback || setTimeout)(sirtYap); }); };
  (window.requestIdleCallback || setTimeout)(sirtYap);

   
  const olc = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(ZAYIF ? 1.5 : 3, window.devicePixelRatio || 1, Math.max(1, Math.sqrt((ZAYIF ? 350000 : 1600000) / (r.width * r.height || 1))));   if (!r.width || !r.height) return false;  
    if (r.width === W && r.height === H && d === dpr) return true;
    W = r.width; H = r.height; dpr = d; if ((W > H * 1.15) !== yatay) yon(!yatay); cv.width = Math.round(W * d); cv.height = Math.round(H * d); zemin = null; T.forEach((t) => { t.jet = {}; });
    const B = 8, ust = o.bant ? o.bant() : 0, kul = Math.max(60, H - ust - B), k = Math.min((W - 12) / (AW + 2 * PAY), kul / (DW + 2 * PAY));
    U.k = k; U.ox = (W - AW * k) / 2; U.oy = ust + (kul - (DW + 2 * PAY) * k) / 2 + PAY * k; return true;
  };
  const izdU = (x, y, z) => { const [a, d] = bak(x, y); return { x: U.ox + a * U.k, y: U.oy + (DW - d) * U.k - (z || 0) * U.k * .55, k: U.k }; };
  const izdY = (x, y, z) => { const [a, d] = bak(x, y); return izG(a, d, z); };
  const izG = (x, y, z) => { const F = (W / kam.gen) * (YUK / SN), ry = y - (kam.y - YUK / Math.tan(TH)), rz = (z || 0) - YUK, Zc = ry * CS - rz * SN; if (Zc <= 1) return null; return { x: W / 2 + F * (x - kam.x) / Zc, y: H * .5 - F * (ry * SN + rz * CS) / Zc, k: F / Zc }; };
  const izd = (x, y, z) => (yayinda() ? izdY(x, y, z) : izdU(x, y, z));
  const dunya = (xy) => (cevir ? [SW - xy[1], SL - xy[0]] : [xy[1], xy[0]]);

   
  const isikli = (q, w, h, yer) => {  
    q.save(); q.globalCompositeOperation = 'multiply'; q.fillStyle = GECE; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'screen';
    for (const [x, y, m] of [[8, 10, 46], [SW - 8, 10, 46], [8, SL - 10, 46], [SW - 8, SL - 10, 46], [CX, SL / 2, 42]]) { const [a, b, k] = yer(x, y), r = m * k, f = q.createRadialGradient(a, b, 0, a, b, r); f.addColorStop(0, 'rgba(255,246,226,.17)'); f.addColorStop(.55, 'rgba(255,246,226,.06)'); f.addColorStop(1, 'rgba(255,246,226,0)'); q.fillStyle = f; q.fillRect(a - r, b - r, 2 * r, 2 * r); }
    q.restore();
  };
  const cizgiler = (q, P, kal, renk) => {
    q.save(); q.strokeStyle = renk; q.lineJoin = q.lineCap = 'round';
    for (const p of CIZGI) { const m = P(...p[p.length >> 1]); q.lineWidth = kal(m ? m.k : 5); q.beginPath(); let ilk = true; for (const [x, y] of p) { const n = P(x, y); if (!n) { ilk = true; continue; } if (ilk) q.moveTo(n.x, n.y); else q.lineTo(n.x, n.y); ilk = false; } q.stroke(); }
    q.fillStyle = renk; for (const [x, y] of NOKTA) { const n = P(x, y); if (n) { q.beginPath(); q.ellipse(n.x, n.y, Math.max(1, .2 * n.k), Math.max(.8, (yayinda() ? .13 : .2) * n.k), 0, 0, 7); q.fill(); } } q.restore();
  };
  const zeminUst = () => {  
    const z = tuval(W * dpr, H * dpr), q = z.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); q.fillStyle = ZEMIN; q.fillRect(0, 0, W, H); const k = U.k, gx = U.ox - PAY * k, gy = U.oy - PAY * k, gw = (AW + 2 * PAY) * k, gh = (DW + 2 * PAY) * k;
    const s = tuval(gw * dpr, gh * dpr), r = s.getContext('2d'); r.imageSmoothingQuality = 'high'; const v0 = satirV(DW + PAY);
    r.drawImage(taban(), (-PAY - solA()) * DS, v0, (AW + 2 * PAY) * DS, satirV(-PAY) - v0, 0, 0, s.width, s.height); isikli(r, s.width, s.height, (x, y) => { const [a, d] = bak(x, y); return [(a + PAY) * k * dpr, (DW + PAY - d) * k * dpr, k * dpr]; });
     
    q.drawImage(s, 0, 0, W, H);
    for (const [tx, ty, sx, sy] of [[0, 2 * gy, 1, -1], [0, 2 * (gy + gh), 1, -1], [2 * gx, 0, -1, 1], [2 * (gx + gw), 0, -1, 1]]) { q.save(); q.translate(tx, ty); q.scale(sx, sy); q.drawImage(s, gx, gy, gw, gh); q.restore(); }
    q.drawImage(s, gx, gy, gw, gh); cevre(q, k);
    const vg = q.createRadialGradient(W / 2, gy + gh * .5, Math.min(gw, gh) * .42, W / 2, gy + gh * .5, Math.max(gw, gh) * .62); vg.addColorStop(0, 'rgba(4,7,10,0)'); vg.addColorStop(1, 'rgba(4,7,10,.42)'); q.fillStyle = vg; q.fillRect(gx, gy, gw, gh);
    cizgiler(q, izdU, () => 1.5, 'rgba(240,245,250,.82)'); kaleU(q, 0); kaleU(q, SL); zemin = z;
  };
  const cevre = (q, k) => {
    const m = 4.2 * k, x0 = U.ox - m, x1 = U.ox + AW * k + m, y0 = U.oy - m, y1 = U.oy + DW * k + m, kal = Math.max(3, .4 * k), renk = T[0].renk, p = PAY * k;
     
    q.fillStyle = 'rgba(4,8,11,.5)'; for (const [x, y, w, h] of [[0, 0, W, U.oy - p], [0, U.oy + DW * k + p, W, H], [0, U.oy - p, U.ox - p, DW * k + 2 * p], [U.ox + AW * k + p, U.oy - p, W, DW * k + 2 * p]]) q.fillRect(x, y, w, h);
    q.fillStyle = 'rgba(5,9,12,.94)'; q.fillRect(0, 0, W, y0); q.fillRect(0, y1, W, H); q.fillRect(0, 0, x0, H); q.fillRect(x1, 0, W, H);
    if (tribun && y0 > 26) { const boy = Math.min(y0, W * tribun.height / tribun.width), gen = boy * tribun.width / tribun.height; q.save(); q.beginPath(); q.rect(0, 0, W, y0); q.clip(); for (let x = (W - gen) / 2 - Math.ceil((W - gen) / 2 / gen) * gen; x < W; x += gen) q.drawImage(tribun, x, y0 - boy, gen + 1, boy);
      const f = q.createLinearGradient(0, y0 - boy, 0, y0); f.addColorStop(0, 'rgba(5,8,11,.96)'); f.addColorStop(.6, 'rgba(5,8,11,.56)'); f.addColorStop(1, 'rgba(5,8,11,.42)'); q.fillStyle = f; q.fillRect(0, 0, W, y0); q.restore(); }
    const dilim = (ax, ay, bx, by) => { const u = Math.hypot(bx - ax, by - ay), n = Math.max(3, Math.round(u / (6.2 * k))), dx = (bx - ax) / n, dy = (by - ay) / n; for (let i = 0; i < n; i++) { const X = ax + dx * i, Y = ay + dy * i; q.fillStyle = '#18222A'; q.fillRect(X - (dx ? 0 : kal / 2), Y - (dy ? 0 : kal / 2), dx ? dx - 1 : kal, dy ? dy - 1 : kal); if (i % 3 === 0) { q.globalAlpha = .62; q.fillStyle = renk; q.fillRect(X - (dx ? 0 : kal / 2), Y - (dy ? 0 : kal / 2), dx ? dx - 1 : kal, dy ? dy - 1 : kal); q.globalAlpha = 1; } } };
    dilim(x0, y0, x1, y0); dilim(x0, y1, x1, y1); dilim(x0, y0, x0, y1); dilim(x1, y0, x1, y1);
  };
  const geceDoku = () => { const b = taban(), z = tuval(b.width, b.height), q = z.getContext('2d'); q.drawImage(b, 0, 0); isikli(q, z.width, z.height, (x, y) => { const [a, d] = bak(x, y); return [(a - solA()) * DS, satirV(d), DS]; }); gece = z; };
  const zeminYay = () => {  
    g.fillStyle = ZEMIN; g.fillRect(0, 0, W, H); if (!gece) return; const F = (W / kam.gen) * (YUK / SN), cyc = kam.y - YUK / Math.tan(TH), sa = solA(), dw = gece.width, dh = gece.height, ad = 1.5; let ilk = -1, once = null;
    const e0 = satirV(0), e1 = satirV(1) - e0, tek = window.__sahaEski ? null : zeminGl({ W, H, dpr, F, kx: kam.x, cyc, yuk: YUK, DW, SN, CS, sa, en: dw / DS, v0: e0 / dh, v1: e1 / dh, son: (dh - 2) / dh, cim: gece, yan, zemin: [5 / 255, 8 / 255, 11 / 255] });
    if (tek) { g.drawImage(tek, 0, 0, W, H); const u = izG(kam.x, -e0 / e1, 0); ilk = u && u.y > 0 ? Math.min(H, u.y) : -1; } else
    for (let sy = 0; sy < H; sy += ad) { const t = (H * .5 - (sy + ad / 2)) / F, den = SN - t * CS; if (den <= .02) continue; const s = YUK / den, y = cyc + s * (t * SN + CS), k = F / s, v = satirV(y), dy = once === null ? ad / k : Math.abs(once - y); once = y; if (v < 0) { ilk = sy + ad; continue; } const sol = W / 2 + k * (sa - kam.x), sag = sol + dw / DS * k, sh = kis(dy * DS, 1, 40);
      if (yan) { const u = kis((DW + 8 - y) / (DW + 18), 0, .999) * yan[0].height, sh2 = kis(dy * 10, 1, 20); if (sol > 3 * k) g.drawImage(yan[0], 0, u, yan[0].width, sh2, sol - 23 * k, sy, 19 * k, ad + .6); if (sag < W - 3 * k) g.drawImage(yan[1], 0, u, yan[1].width, sh2, sag + 4 * k, sy, 19 * k, ad + .6); }
      if (v <= dh - 2) g.drawImage(gece, 0, Math.min(dh - sh, v), dw, sh, sol, sy, dw / DS * k, ad + .6); }
    if (tribun && ilk > 0) {  
      const n = izG(AW / 2, DW + 2.8, 0), gen = n.k * 126, boy = gen * tribun.height / tribun.width * 1.5, alt = ilk + 1, x = n.x - gen / 2; for (const i of [-1, 0, 1]) if (x + i * gen < W && x + (i + 1) * gen > 0) g.drawImage(tribun, x + i * gen, alt - boy, gen + 1, boy);
      const f = g.createLinearGradient(0, alt - boy, 0, alt); f.addColorStop(0, 'rgba(5,8,11,.94)'); f.addColorStop(.5, 'rgba(5,8,11,.5)'); f.addColorStop(1, 'rgba(5,8,11,.34)'); g.fillStyle = f; g.fillRect(0, alt - boy - 1, W, boy + 1); g.fillStyle = 'rgba(5,8,11,.94)'; g.fillRect(0, 0, W, Math.max(0, alt - boy)); g.fillStyle = 'rgba(14,20,26,.96)'; g.fillRect(0, alt - Math.max(3, n.k * .9), W, Math.max(3, n.k * .9)); }
  };
   
  const pano = () => {
    const renk = T[0].renk, dilim = (a, b, i) => { const p = [[a, 0], [a, 1], [b, 1], [b, 0]].map(([n, z]) => izG(n[0], n[1], z)); if (p.some((n) => !n)) return; g.beginPath(); p.forEach((n, j) => (j ? g.lineTo(n.x, n.y) : g.moveTo(n.x, n.y))); g.closePath(); g.fillStyle = '#10171D'; g.fill(); if (i % 3 === 0) { g.globalAlpha = .5; g.fillStyle = renk; g.fill(); g.globalAlpha = 1; } g.strokeStyle = 'rgba(230,238,245,.2)'; g.lineWidth = .7; g.stroke(); };
    const ny = Math.round((DW + 6.6) / 6.2), nu = Math.round((AW + 6.8) / 6.23), by = (DW + 6.6) / ny, bu = (AW + 6.8) / nu;
    for (const x of [-3.4, AW + 3.4]) for (let i = 0; i < ny; i++) dilim([x, -3 + i * by], [x, -3 + (i + 1) * by], i); for (let i = 0; i < nu; i++) dilim([-3.4 + i * bu, DW + 3.6], [-3.4 + (i + 1) * bu, DW + 3.6], i);
  };
   
  function kaleU(q, y) {
    const s = y === 0 ? -1 : 1, d = 2.2, x0 = CX - 3.66, x1 = CX + 3.66, a = izdU(x0, y), b = izdU(x1, y), c = izdU(x1, y + s * d), e = izdU(x0, y + s * d); q.save(); q.fillStyle = 'rgba(225,232,240,.18)'; q.beginPath(); q.moveTo(a.x, a.y); for (const n of [b, c, e]) q.lineTo(n.x, n.y); q.closePath(); q.fill(); q.strokeStyle = 'rgba(235,240,246,.32)'; q.lineWidth = .7;
    for (let i = 1; i < 8; i++) { const m = izdU(x0 + (x1 - x0) * i / 8, y), n = izdU(x0 + (x1 - x0) * i / 8, y + s * d); q.beginPath(); q.moveTo(m.x, m.y); q.lineTo(n.x, n.y); q.stroke(); } q.strokeStyle = '#F4F7FA'; q.lineWidth = 2.2; q.lineCap = 'round'; q.beginPath(); q.moveTo(e.x, e.y); for (const n of [a, b, c]) q.lineTo(n.x, n.y); q.stroke(); q.restore();
  }
  const kaleY = (y) => {
    const s = y === 0 ? -1 : 1, d = 2.2, x0 = CX - 3.66, x1 = CX + 3.66, on = [[x0, 0], [x0, 2.44], [x1, 2.44], [x1, 0]].map(([x, z]) => izdY(x, y, z)), ar = [[x0, d, 0], [x0, d * .55, 2.2], [x1, d * .55, 2.2], [x1, d, 0]].map(([x, u, z]) => izdY(x, y + s * u, z)); if (on.some((n) => !n) || ar.some((n) => !n)) return;
    g.save(); g.fillStyle = 'rgba(220,230,240,.08)'; g.strokeStyle = 'rgba(225,233,242,.26)'; g.lineWidth = .7; const yuz = (L) => { g.beginPath(); L.forEach((n, i) => (i ? g.lineTo(n.x, n.y) : g.moveTo(n.x, n.y))); g.closePath(); g.fill(); g.stroke(); }; yuz(ar); yuz([on[1], ar[1], ar[2], on[2]]); yuz([on[0], ar[0], ar[1], on[1]]); yuz([on[3], ar[3], ar[2], on[2]]);
    g.strokeStyle = 'rgba(255,255,255,.17)'; for (let i = 1; i < 12; i++) { const x = x0 + (x1 - x0) * i / 12, a = izdY(x, y + s * d * .55, 2.2), b = izdY(x, y + s * d, 0), c = izdY(x, y, 2.44); g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } for (let i = 1; i < 5; i++) { const z = 2.2 * i / 5, u = d * (1 - .45 * i / 5), a = izdY(x0, y + s * u, z), b = izdY(x1, y + s * u, z); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    g.strokeStyle = '#F6F9FB'; g.lineWidth = Math.max(1.6, .2 * on[1].k); g.lineCap = g.lineJoin = 'round'; g.beginPath(); on.forEach((n, i) => (i ? g.lineTo(n.x, n.y) : g.moveTo(n.x, n.y))); g.stroke(); g.restore();
  };

   
  const jetBoy = () => Math.round(kis(6.2 * U.k, 22, 46));
  const jeton = (t, kl) => { const ad = kl ? 'kl' : 'on', im = t.ham[ad]; if (!im) return null; const h = jetBoy(); return t.jet[ad] || (t.jet[ad] = kucult(im, h * im.width / im.height * dpr, h * dpr)); };
   
  const sirtJeton = (p) => { const s = sirt.get(p.id); if (!s) return null; const h = jetBoy(); if (s.h !== h * dpr) { s.z = kucult(s.im, h * s.im.width / s.im.height * dpr, h * dpr); s.h = h * dpr; } return s.z; };
  const govde = (t, p) => { const ark = p.arka, ad = p.kl ? (ark ? 'klArka' : 'kl') : ark ? 'arka' : 'on'; if (ark && arka.has(p.id)) return arka.get(p.id); const im = t.ham[ad]; return im ? t.gov[ad] || (t.gov[ad] = kucult(im, 64, 80, GOVDE)) : null; };
   
  const roz = new Map(), rozet = (no) => { const h = jetBoy(), an = no + '|' + h + '|' + dpr; let z = roz.get(an); if (!z) { if (roz.size > 80) roz.clear(); const r = Math.max(8, h * .21); z = tuval(r * 2 * dpr + 2, r * 2 * dpr + 2); const q = z.getContext('2d'), c = z.width / 2; q.fillStyle = 'rgba(8,12,16,.86)'; q.beginPath(); q.arc(c, c, r * dpr, 0, 7); q.fill(); q.fillStyle = '#FFFFFF'; q.font = `800 ${Math.round(r * 1.3 * dpr)}px "Plus Jakarta Sans",system-ui,sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(no), c, c + r * .07 * dpr); roz.set(an, z); } return z; };
  

  const KUC = .75;
  const ayir = (L, dt) => {
    const h = jetBoy() / U.k, n = L.length, D = L.map(() => [0, 0]), f = Math.min(1, dt / 170), fo = Math.min(1, dt / 260);
    L.forEach((p, i) => { let y = 0; for (let j = 0; j < n; j++) if (j !== i) y += kis(1.9 - Math.hypot(L[j].x - p.x, L[j].y - p.y) / h, 0, 1); const k = kisi.get(p.id), he = kis(1.36 - .12 * y, KUC, 1); if (k.o === undefined) k.o = 1; k.o += (he - k.o) * fo; p.o = k.o; });
    for (let tur = 0; tur < 24; tur++) { let var_ = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = L[i], q = L[j], en = h * .84 * (p.o + q.o) / 2; let dx = q.x + D[j][0] - p.x - D[i][0], dy = q.y + D[j][1] - p.y - D[i][1], m = Math.hypot(dx, dy); if (m >= en - .02) continue; if (m < .05) { dx = .04 + i * .002; dy = .03 - j * .002; m = Math.hypot(dx, dy); } var_ = true; const it = (en - m) / m * .9, a = p.top ? 0 : q.top ? 1 : .5; D[i][0] -= dx * it * a; D[i][1] -= dy * it * a; D[j][0] += dx * it * (1 - a); D[j][1] += dy * it * (1 - a); } if (!var_) break; }
    L.forEach((p, i) => { const k = kisi.get(p.id), m = Math.hypot(...D[i]), s = h * .9, o = m > s ? s / m : 1; if (k.sx === undefined) k.sx = k.sy = 0; k.sx += (D[i][0] * o - k.sx) * f; k.sy += (D[i][1] * o - k.sy) * f; p.x += k.sx; p.y += k.sy; [p.a, p.d] = bak(p.x, p.y); k.cx = p.a; k.cy = p.d; });
  };
   
  const ayirY = (L, dt) => {
    const n = L.length, D = L.map(() => [0, 0]), f = Math.min(1, dt / 200), EA = 1.42 * BUYUT / 1.62, ED = 1.9;
    for (let tur = 0; tur < 16; tur++) { let var_ = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = L[i], q = L[j], da = q.a + D[j][0] - p.a - D[i][0], dd = q.d + D[j][1] - p.d - D[i][1], m = Math.hypot(da / EA, dd / ED); if (m >= .99) continue; var_ = true; const yo = Math.abs(da) > .05 ? Math.sign(da) : (i + j) % 2 ? 1 : -1, it = (EA * Math.sqrt(Math.max(0, 1 - (dd / ED) ** 2)) - Math.abs(da)) * .9 * yo, a = p.top ? 0 : q.top ? 1 : .5; D[i][0] -= it * a; D[j][0] += it * (1 - a); } if (!var_) break; }
    L.forEach((p, i) => { const k = kisi.get(p.id), h = kis(D[i][0], -1.3, 1.3); k.ya = (k.ya || 0) + (h - (k.ya || 0)) * f; p.a += k.ya; if (yatay) p.y += k.ya; else p.x += k.ya; });
  };
  const figurU = (p) => {
    const t = T[p.s], n = izdU(p.x, p.y), h = jetBoy() * (p.o || 1), im = sirtJeton(p) || jeton(t, p.kl), w = im ? h * im.width / im.height : h * .86;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(n.x, n.y + h * .46, h * .3, h * .085, 0, 0, 7); g.fill();  
    if (p.top) { g.beginPath(); g.arc(n.x, n.y, h * .68, 0, 7); g.strokeStyle = 'rgba(4,8,12,.55)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2; g.stroke(); }
    if (im) g.drawImage(im, n.x - w / 2, n.y - h * .55, w, h); else { g.fillStyle = t.kt.a; g.beginPath(); g.arc(n.x, n.y, h * .4, 0, 7); g.fill(); }
    const no = !sirt.has(p.id) && o.no ? o.no(p.id) : 0; if (no && p.o > .78) { const z = rozet(no), b = z.width / dpr; g.globalAlpha = kis((p.o - .78) / .06, 0, 1); g.drawImage(z, n.x - b / 2, n.y + h * .12 - b / 2, b, b); g.globalAlpha = 1; }
  };
  const golgeY = (L) => {
    const I = ISIK.map(([x, y]) => izdY(x, y, 0)); for (const p of L) { const n = izdY(p.x, p.y, 0); if (!n || n.y < -30 || n.y > H + 40) continue; const b = 1.05 * n.k * BUYUT; g.fillStyle = 'rgba(0,0,0,.14)';
      for (const l of I) { if (!l) continue; let dx = n.x - l.x, dy = n.y - l.y; const u = Math.hypot(dx, dy) || 1; dx /= u; dy /= u; g.beginPath(); g.ellipse(n.x + dx * b * .5, n.y + dy * b * .5, b * .5, .15 * n.k * BUYUT, Math.atan2(dy, dx), 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(n.x, n.y, .34 * n.k * BUYUT, .13 * n.k * BUYUT, 0, 0, 7); g.fill(); }
  };
  const figurY = (p) => {
    const n = izdY(p.x, p.y, 0); if (!n || n.y < -20 || n.y > H + 60 || n.x < -30 || n.x > W + 30) return; const t = T[p.s], h = 1.85 * n.k * BUYUT, x = n.x, y = n.y, hz = p.hiz, sn = Math.sin(p.faz), sx = p.ux * .17 * h * hz * sn, sy = -p.uy * .075 * h * hz * sn, eg = p.ux * .05 * h * hz, zip = Math.abs(Math.cos(p.faz)) * .025 * h * hz;
    if (p.top) { g.beginPath(); g.ellipse(x, y, .33 * h, .125 * h, 0, 0, 7); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 1.8; g.stroke(); }
    const kalca = y - .47 * h - zip, ay = .062 * h; g.lineCap = 'round'; g.lineWidth = Math.max(1.3, .095 * h); g.strokeStyle = p.kl ? t.klCorap : t.corap;
    const bacak = (yan, m) => { const fx = x + yan * ay * .9 + sx * m, fy = y - .015 * h + sy * m - Math.max(0, m * sn) * .05 * h * hz; g.beginPath(); g.moveTo(x + yan * ay, kalca); g.lineTo(fx, fy); g.stroke(); g.fillStyle = '#0E1216'; g.beginPath(); g.ellipse(fx + p.ux * .025 * h, fy + .008 * h, .062 * h, .036 * h, 0, 0, 7); g.fill(); }; bacak(-1, 1); bacak(1, -1);
    g.fillStyle = p.kl ? t.klSort : t.sort; g.beginPath(); g.moveTo(x - .145 * h + eg * .4, y - .58 * h - zip); g.lineTo(x + .145 * h + eg * .4, y - .58 * h - zip); g.lineTo(x + .165 * h, y - .4 * h - zip); g.lineTo(x + .01 * h, y - .42 * h - zip); g.lineTo(x - .01 * h, y - .42 * h - zip); g.lineTo(x - .165 * h, y - .4 * h - zip); g.closePath(); g.fill();
    const w = .4 * h, b = .335 * h, gx = x - w / 2 + eg, gy = y - .885 * h - zip, im = govde(t, p), kol = p.kl ? t.klKol : t.kol, ks = sn * .1 * h * hz;
    g.strokeStyle = koyu(kol, .86); g.lineWidth = Math.max(1.3, .1 * h); g.beginPath(); g.moveTo(gx + .025 * h, gy + .06 * h); g.lineTo(gx - .045 * h - Math.abs(ks) * .25, gy + .235 * h - ks * .55); g.moveTo(gx + w - .025 * h, gy + .06 * h); g.lineTo(gx + w + .045 * h + Math.abs(ks) * .25, gy + .235 * h + ks * .55); g.stroke();
    if (im) g.drawImage(im, gx, gy, w, b); else { g.fillStyle = p.kl ? t.kl.a : t.kt.a; g.fillRect(gx, gy, w, b); }
    const by = y - .955 * h - zip; g.fillStyle = '#241E1A'; g.beginPath(); g.arc(x + eg * 1.35, by, Math.max(1.5, .088 * h), 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(x + eg * 1.35 - .02 * h, by - .022 * h, Math.max(.6, .04 * h), 0, 7); g.fill();
  };
  const topCiz = (tx, ty, tz, al, kx = 0, ky = 0) => { const a = izd(tx, ty, 0), b = izd(tx, ty, tz + .11); if (!a || !b) return; a.x += kx; b.x += kx; a.y += ky; b.y += ky; const Y = yayinda(), r = Y ? Math.max(2.2, .25 * b.k) : Math.max(4.6, .8 * U.k) * (1 + tz * .04); g.globalAlpha = al; g.fillStyle = `rgba(0,0,0,${.5 - Math.min(.32, tz * .05)})`; g.beginPath(); g.ellipse(a.x + (Y ? 0 : tz * 1.2), a.y + (Y ? 0 : tz * .9), r * 1.15, r * (Y ? .5 : .9), 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = .9; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; };
  const izCiz = (t) => { if (iz.length < 3) return; g.lineCap = 'round'; for (let i = 1; i < iz.length; i++) { const a = izd(...iz[i - 1]), b = izd(...iz[i]); if (!a || !b) continue; const f = 1 - (t - iz[i][3]) / 420; g.strokeStyle = `rgba(255,255,255,${(.34 * f).toFixed(3)})`; g.lineWidth = Math.max(1, (yayinda() ? .2 * b.k : .55 * U.k) * f); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } };

   
  const etiketYaz = (L, t) => {
    const e = o.etiket; if (!e) return; const p = L && L.find((q) => q.top), id = p ? p.id : null; if (id !== bekleyenAd) { bekleyenAd = id; adZ = t; }
    if (id !== gorulenAd && t - adZ > (id ? 140 : 420)) { gorulenAd = id; if (p) { e.innerHTML = ''; const i = document.createElement('i'); i.style.background = T[p.s].renk; e.append(i, o.ad(p.id)); e.dataset.w = ''; } }
    const q = L && L.find((k) => k.id === gorulenAd), n = q && izd(q.x, q.y, 0); if (!n || n.y < 0 || n.y > H + 20) { e.style.opacity = '0'; return; }
    const w = +e.dataset.w || (e.dataset.w = e.offsetWidth || 80, +e.dataset.w), ust = (o.bant ? o.bant() : 0) + 26, x = kis(n.x, w / 2 + 6, W - w / 2 - 6), y = Math.max(ust, n.y - (yayinda() ? 1.95 * n.k * BUYUT + 4 : jetBoy() * .6 + 5)); e.style.opacity = '1'; e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
  };

   
  const isaretL = [];
  const isaretCiz = (t) => {
    for (let i = isaretL.length - 1; i >= 0; i--) {
      const m = isaretL[i], u = t - m.t0; if (u > 2800) { isaretL.splice(i, 1); continue; } const k = kisi.get(m.id); if (!k) continue; const n = yayinda() ? izG(k.x, k.y, 0) : { x: U.ox + (k.cx ?? k.x) * U.k, y: U.oy + (DW - (k.cy ?? k.y)) * U.k, k: U.k }; if (!n) continue;
      const b = Math.min(1, u / 220), o = 1 - (1 - b) ** 3, h = 20 * (o + Math.sin(b * Math.PI) * .25), x = n.x, y = n.y - (yayinda() ? 1.95 * n.k * BUYUT : jetBoy() * .62) - h * .7 - (gorulenAd === m.id ? 24 : 2);
      g.save(); g.globalAlpha = Math.min(1, (2800 - u) / 400); g.translate(x, y); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
      if (m.tur === 'sari' || m.tur === 'kirmizi') { const w = h * .7; g.rotate(-.1); g.fillStyle = m.tur === 'sari' ? '#F7C81E' : '#E8352C'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 2.5); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.4; g.stroke(); }
      else if (m.tur === 'sakat') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, h * .52, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#E8352C'; const a = h * .6, c = h * .2; g.fillRect(-a / 2, -c / 2, a, c); g.fillRect(-c / 2, -a / 2, c, a); }
      else { g.fillStyle = '#17A35C'; g.beginPath(); g.arc(0, 0, h * .52, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-h * .22, h * .04); g.lineTo(0, -h * .2); g.lineTo(h * .22, h * .04); g.moveTo(0, -h * .18); g.lineTo(0, h * .26); g.stroke(); }
      g.restore();
    }
  };

  const kare = (A, ek = {}) => {
    if (bitti || !olc()) return; const t = performance.now(), dt = Math.min(100, t - (son || t - 16)); son = t; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (doku && !zemin) zeminUst(); if (doku && !gece && (yayinda() || !zemin)) geceDoku();
    let L = null, tx = CX, ty = SL / 2, td = DW / 2;
    if (A) {
      sonA = A; [tx, ty] = dunya(A.top); td = bak(tx, ty)[1];
      L = A.oyn.map((p) => { const [x, y] = dunya(p.xy), [a, d] = bak(x, y), k = kisi.get(p.id) || { x: a, y: d, faz: Math.random() * 6, hiz: 0, ux: 0, uy: 1, arka: false }; const dx = a - k.x, dy = d - k.y, m = Math.hypot(dx, dy), v = m / Math.max(.001, dt / 1000); if (m < 2.5) { k.faz += m * 2.3; k.hiz += (Math.min(1, v / 5.5) - k.hiz) * Math.min(1, dt / 130); if (v > .6) { const f = Math.min(1, dt / 140); k.ux += (dx / m - k.ux) * f; k.uy += (dy / m - k.uy) * f; } if (k.uy > .25) k.arka = true; else if (k.uy < -.05) k.arka = false; } k.x = a; k.y = d; kisi.set(p.id, k); return { id: p.id, s: p.ev ? 0 : 1, kl: p.kl, x, y, a, d, top: p.id === (odakId && A.oyn.some((q) => q.id === odakId) ? odakId : A.sahipId), faz: k.faz, hiz: k.hiz, ux: k.ux, uy: k.uy, arka: k.arka }; });
      if (A.topSil == null) iz.push([tx, ty, ek.z || 0, t]); else iz.length = 0; while (iz.length && t - iz[0][3] > 420) iz.shift();
    }
    if (yayinda()) {
       
      const gen = yatay ? kis(W / 20, 46, 64) * (sahne ? (cokYakin ? .56 : .74) : 1) : sahne ? (cokYakin ? 27 : 35) : 45, od = odakId && kisi.get(odakId), ta = od ? od.x : bak(tx, ty)[0], oy_ = od ? od.y : td, ucu = (sy) => { const F = (W / kam.gen) * (YUK / SN), u = (H * .5 - sy) / F, s = YUK / Math.max(.05, SN - u * CS); return s * (u * SN + CS) - YUK / Math.tan(TH); }, a0 = -4 - ucu(H), a1 = DW + (yatay ? 17 : 12) - ucu(0), hx = kis(ta, gen / 2 - 5, AW - gen / 2 + 5), hy = a0 > a1 ? (a0 + a1) / 2 : kis(oy_ + (sahne ? 0 : 2), a0, a1), f = kam.hazir ? 1 - Math.exp(-dt / (sahne ? 300 : 420)) : 1; kam.x += (hx - kam.x) * f; kam.y += (hy - kam.y) * f; kam.gen += (gen - kam.gen) * (kam.hazir ? 1 - Math.exp(-dt / 700) : 1); if (A) kam.hazir = true;
      zeminYay(); pano(); cizgiler(g, izdY, (k) => Math.max(1, .13 * k), 'rgba(238,243,249,.62)'); if (L) { ayirY(L, dt); sonL = L; const S = L.slice().sort((a, b) => b.d - a.d); kaleY(SL); if (yatay) kaleY(0); golgeY(S); izCiz(t); let c = false; for (const p of S) { if (!c && p.d < td) { topCiz(tx, ty, ek.z || 0, 1 - (A.topSil || 0)); c = true; } figurY(p); } if (!c) topCiz(tx, ty, ek.z || 0, 1 - (A.topSil || 0)); if (!yatay) kaleY(0); }
      const v = g.createRadialGradient(W / 2, H * .52, Math.min(W, H) * .36, W / 2, H * .52, Math.max(W, H) * .74); v.addColorStop(0, 'rgba(4,7,10,0)'); v.addColorStop(1, 'rgba(4,7,10,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    } else {
      if (zemin) g.drawImage(zemin, 0, 0, W, H); else { g.fillStyle = ZEMIN; g.fillRect(0, 0, W, H); }
      if (L) { ayir(L, dt); sonL = L; izCiz(t); for (const p of L.slice().sort((a, b) => b.d - a.d || a.a - b.a)) figurU(p); const s = L.find((p) => p.top), u = s ? Math.hypot(s.a - bak(tx, ty)[0], s.d - td) : 9, f = Math.max(0, 1 - u / 2.6), h = jetBoy(); topCiz(tx, ty, ek.z || 0, 1 - (A.topSil || 0), f * h * .3, f * h * .5); }  
    }
    if (!A) { g.fillStyle = 'rgba(233,237,241,.82)'; g.font = '600 15px "Plus Jakarta Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(ek.hazir ? '' : 'Takımlar yerlerini alıyor', W / 2, H / 2); }
    if (A && isaretL.length) isaretCiz(t); etiketYaz(L, t);
  };
  const kes = () => { const e = o.kesme; if (!e) return; e.classList.remove('ac'); void e.offsetWidth; e.classList.add('ac'); };
  return {
    kare,
    gorunum(y) { if (y !== undefined && y !== gor) { const once = yayinda(); gor = y === 'yayin' ? 'yayin' : 'ustten'; kam.hazir = false; if (once !== yayinda()) kes(); } return gor; },
     
    sahne(ac, yakin) { const y = !!(ac && yakin); if (sahne === !!ac && cokYakin === y) return; const once = yayinda(), ayni = cokYakin === y; sahne = !!ac; cokYakin = y; if (once !== yayinda() || !ayni) { kam.hazir = false; kes(); } },
     
    kesim() { if (!yayinda()) return false; kam.hazir = false; iz.length = 0; return true; },
     
    odak(id) { odakId = id || null; },
    isaret(id, tur) { if (id) isaretL.push({ id, tur, t0: performance.now() }); },
    ekran: () => { if (!sonA) return null; const P = (xy) => { const n = izd(...dunya(xy), 0) || { x: -999, y: -999 }; return [n.x * dpr, n.y * dpr]; }; return { top: P(sonA.top), oyn: sonA.oyn.map((p) => [p.id, ...P(p.xy)]), ciz: sonL.map((p) => { if (yayinda()) { const n = izdY(p.x, p.y, 0); if (!n || n.y > H || n.y < 0) return null; const h = 1.85 * n.k * BUYUT; return [p.id, n.x - .2 * h, n.y - .885 * h, n.x + .2 * h, n.y - .55 * h, h, n.y]; } const n = izdU(p.x, p.y), h = jetBoy() * (p.o || 1), w = h * .866 * .86; return [p.id, n.x - w / 2, n.y - h * .5, n.x + w / 2, n.y + h * .38, h, n.y]; }).filter(Boolean) }; },
    durum: () => ({ gorunum: gor, sahne, yayinda: yayinda(), olcek: U.k, yatay, saha: [U.ox, U.oy, AW * U.k, DW * U.k], tuval: [W, H, dpr], jeton: jetBoy(), hazir: !!doku && T.every((t) => t.ham.on && t.ham.kl), sirt: arka.size, top: Math.max(4.6, .8 * U.k), kam: { ...kam }, yazan: gorulenAd }),
    bit() { bitti = true; },
  };
}
