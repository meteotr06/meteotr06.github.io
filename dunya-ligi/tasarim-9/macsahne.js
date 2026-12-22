/* Dünya Ligi · tasarim-7 · MAÇ SAHNESİ — yayın kamerası. Sonucu ve olayları motor verir; burada yalnız görüntüsü oynar:
   top pasla dolaşır, oyuncular gerçek koşu hızında hareket eder, pozisyonlar (şut, kurtarış, direk, gol) sahnede yaşanır.
   Oyuncu yerleri temsilîdir (motor konum üretmez); hangi takımın topla oynadığı, bölge, olay ve oyuncu motordan gelir. */
import { K, kirp, rng } from './motor.js';
import { macKiti } from './gorsel.js';
import { yayinHava, yayinZemin } from './ortam.js';
import { KARE, PANO, golPanosu, statAn, statZemin } from './stat.js';

const EN = 105, BOY = 68, RW = 2600, RH = 1050;
const resim = new Image(); resim.src = KARE.src; /* yayın karesi, homografisi, kamera payları: stat.js KARE (geri dönüş orada tek satır) */
/* homografi, yüzde biriminde: saha (x%, y%) → kare (u%, v%) */
const iz = (x, y) => { const m = KARE.H, q = m[2][0] * x + m[2][1] * y + m[2][2]; return [(m[0][0] * x + m[0][1] * y + m[0][2]) / q, (m[1][0] * x + m[1][1] * y + m[1][2]) / q]; };
/* metre → resim pikseli; üçüncü değer o noktadaki piksel/metre */
const pr = (x, y) => { const [a, b] = iz(x / 1.05, y / .68), [c] = iz((x + 1) / 1.05, y / .68); return [a / 100 * RW, b / 100 * RH, (c - a) / 100 * RW]; };
const TEN = ['#f0c9a4', '#e3b48c', '#c98f65', '#9a6644', '#6f4630'], SAC = ['#1c1512', '#2a1d16', '#4a3222', '#8a6a3f', '#15110f'];
/* vuruş çeşitleri: z = kaleye varış yüksekliği, c = yana kavis (metre), yuk = kavis yüksekliği, sek = yolun neresinde yere çarpar, sn = süre katı */
export const VURUS = {
  yerden: [{ ad: 'sert', z: .2, sn: .88 }, { ad: 'plase', z: .25, sn: 1.2, c: .7 }, { ad: 'seken', z: .6, sn: 1, sek: .62 }, { ad: 'çapraz', z: .3, sn: .95, c: -.5 }],
  falso: [{ ad: 'içe kıvrılan', z: 1.5, sn: 1.12, c: 2.6 }, { ad: 'dışa kıvrılan', z: 1.1, sn: 1.05, c: -2 }, { ad: 'düşen', z: 1.3, sn: 1.2, yuk: 2.4, c: .7 }, { ad: 'doksana', z: 2, sn: 1.1, c: 1.6 }],
  vole: [{ ad: 'düz', z: 1.1, sn: .85 }, { ad: 'yere vurulan', z: .9, sn: .95, sek: .45 }, { ad: 'üstten inen', z: 1.5, sn: 1.1, yuk: 1.8 }],
  kafa: [{ ad: 'yere', z: .6, sn: 1.25, sek: .5 }, { ad: 'aşırtma', z: 1.5, sn: 1.7, yuk: 1.7 }, { ad: 'düz', z: 1.5, sn: 1.2 }, { ad: 'uzak köşe', z: 1, sn: 1.35, c: 1.1 }],
};
let SONV = ''; /* arka arkaya iki vuruş aynı çeşit olmaz, maç değişse de */
const vurus = (tip, R) => { const L = VURUS[tip].filter(v => tip + v.ad !== SONV), v = L[R() * L.length | 0]; SONV = tip + v.ad; return v; };
const lerp = (a, b, t) => a + (b - a) * t, uz = (a, b, c, d) => Math.hypot(a - c, b - d);

/* ---------- oyuncu figürü: ~25 pikselde okunur gövde, koşu döngüsü, dört projektör gölgesi ---------- */
function figur(g, x, y, h, p, t) {
  const u = h / 100, hz = Math.min(1, p.hiz / 7), sx = p.sx, sy = p.sy, f = p.faz, kt = p.kt;
  g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(4,14,6,.2)'; for (const [a, b] of [[-1, -.28], [1, -.28], [-.8, .34], [.8, .34]]) { g.beginPath(); g.ellipse(a * 24 * u, b * 24 * u, 27 * u, 5.5 * u, Math.atan2(b * .8, a), 0, 7); g.fill(); }
  if (p.zip) g.translate(0, -p.zip * 45 * u);
  if (p.yat) { g.translate(0, -p.zy * u * 100); g.rotate(p.yat * 1.35 * (p.dy || 1)); }
  const git = 25 * hz * (.45 + .55 * Math.abs(sx)), L = [0, Math.PI].map(o => { const s = Math.sin(f + o), c = Math.cos(f + o); return [s * git * (sx < 0 ? -1 : 1), -Math.max(0, c) * 15 * hz - (hz < .08 ? 0 : 1)]; });
  if (p.vt != null && p.vt > -.2) { const w = p.vt, d = sx < 0 ? -1 : 1, b = w < 0 ? 1 + w / .2 : 1; if (p.kafa) { L[0] = [-7 * d, -9 * (p.zip || 0) * 2]; L[1] = [9 * d, -16 * (p.zip || 0) * 2]; } else { const o = w < 0 ? 0 : Math.min(1, w / .07), so = w > .2 ? Math.max(0, 1 - (w - .2) / .14) : 1; L[1] = [d * lerp(-22 * b, 30, o) * so, -lerp(13 * b, p.vole ? 30 : 13, o) * so]; } } /* vuran bacak: geri çekilir, topa gider */
  const ac = Math.atan2(sy * .45, sx), uc = 3.8 + 3.2 * Math.abs(sx); /* ayak ucu bakılan yöne döner */
  const bacak = ([fx, fy], i) => { const kx = fx * .5 + (sx < 0 ? -1 : 1) * 6 * hz * Math.abs(sx), hx = (i ? 3.6 : -3.6) * (1 - .55 * Math.abs(sx)), ky = -27 + fy * .5; g.strokeStyle = p.ten; g.lineWidth = 8.5 * u; g.beginPath(); g.moveTo(hx * u, -47 * u); g.lineTo((hx + kx) * u, ky * u); g.stroke(); g.strokeStyle = kt.corap; g.lineWidth = 7.5 * u; g.beginPath(); g.moveTo((hx + kx) * u, (ky + 4) * u); g.lineTo((hx + fx) * u, (fy - 4) * u); g.stroke(); g.fillStyle = '#16181a'; g.beginPath(); g.ellipse((hx + fx + sx * 3.4) * u, (fy - 1.5 + sy * 1.5) * u, uc * u, 3 * u, ac, 0, 7); g.fill(); };
  bacak(L[0], 0); bacak(L[1], 1);
  g.fillStyle = kt.sort; g.beginPath(); g.moveTo(-11 * u, -58 * u); g.lineTo(11 * u, -58 * u); g.lineTo(12 * u, -38 * u); g.lineTo(1 * u, -40 * u); g.lineTo(-1 * u, -40 * u); g.lineTo(-12 * u, -38 * u); g.closePath(); g.fill();
  const om = 15.5 * (.72 + .28 * Math.abs(sy)), eg = sx * 5 * hz, kol = i => { const s = Math.sin(f + (i ? 0 : Math.PI)), ox = (i ? om : -om) * .92; let dx = s * 15 * hz * (sx < 0 ? -1 : 1) + (i ? 5 : -5), dy = -56 - Math.abs(s) * 8 * hz; if (p.kol) { dx = (i ? 18 : -18); dy = -112 - Math.sin(t * 9 + i) * 4; } const mx = ox + dx * .5 + (i ? 3 : -3), my = p.kol ? -96 : -70; g.strokeStyle = kt.kol; g.lineWidth = 8 * u; g.beginPath(); g.moveTo((ox + eg) * u, -83 * u); g.lineTo((mx + eg) * u, my * u); g.stroke(); g.strokeStyle = p.kl ? '#e9eef0' : p.ten; g.lineWidth = 5.5 * u; g.beginPath(); g.moveTo((mx + eg) * u, my * u); g.lineTo((ox + dx + eg * .6) * u, dy * u); g.stroke(); };
  kol(sx > 0 ? 0 : 1);
  const gov = () => { g.beginPath(); g.moveTo((-om + eg) * u, -87 * u); g.quadraticCurveTo(eg * u, -92 * u, (om + eg) * u, -87 * u); g.lineTo(11.5 * u, -54 * u); g.lineTo(-11.5 * u, -54 * u); g.closePath(); };
  gov(); g.fillStyle = kt.a; g.fill();
  if (kt.ds === 1 || kt.ds === 2 || kt.ds === 10) { g.strokeStyle = kt.b; g.lineWidth = (kt.ds === 2 ? 1.6 : 5) * u; for (const q of kt.ds === 10 ? [0] : [-.62, 0, .62]) { g.beginPath(); g.moveTo((q * om + eg) * u, -87 * u); g.lineTo(q * 11 * u, -55 * u); g.stroke(); } }
  else if (kt.ds === 3 || kt.ds === 7) { g.fillStyle = kt.b; g.beginPath(); const k = sy >= 0 ? 1 : -1; g.moveTo(eg * u, -89 * u); g.lineTo((k * om + eg) * u, -87 * u); g.lineTo(k * 11.5 * u, -54 * u); g.lineTo(0, -54 * u); g.closePath(); g.fill(); }
  else if (kt.ds === 5 || kt.ds === 6 || kt.ds === 8) { g.strokeStyle = kt.b; g.lineWidth = 6 * u; for (const q of kt.ds === 6 ? [-81, -70, -59] : [-75]) { g.beginPath(); g.moveTo((-om * .86 + eg) * u, q * u); g.lineTo((om * .86 + eg) * u, q * u); g.stroke(); } }
  else if (kt.ds === 4) { g.strokeStyle = kt.b; g.lineWidth = 6 * u; g.beginPath(); g.moveTo((-om * .8 + eg) * u, -84 * u); g.lineTo(10 * u, -56 * u); g.stroke(); }
  else if (kt.ds === 11) { g.strokeStyle = kt.b; g.lineWidth = 7 * u; g.beginPath(); g.moveTo((-om + 2 + eg) * u, -85 * u); g.lineTo((om - 2 + eg) * u, -85 * u); g.stroke(); }
  gov(); const gl = g.createLinearGradient(-om * u, 0, om * u, 0); gl.addColorStop(0, 'rgba(0,0,0,.34)'); gl.addColorStop(.42, 'rgba(255,255,255,.1)'); gl.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = gl; g.fill();
  kol(sx > 0 ? 1 : 0);
  g.fillStyle = p.ten; g.fillRect((-3 + eg) * u, -92 * u, 6 * u, 6 * u); const bx = eg * 1.25 + sx * 2, by = -98; g.beginPath(); g.ellipse(bx * u, by * u, 7.4 * u, 8.8 * u, 0, 0, 7); g.fill();
  g.fillStyle = p.sac; g.beginPath(); if (sy < -.35) g.ellipse(bx * u, (by - 1.5) * u, 7.7 * u, 8.4 * u, 0, 0, 7); else g.ellipse((bx - sx * 2.2) * u, (by - 3.6) * u, 7.6 * u, 6 * u, -sx * .35, Math.PI * .96, Math.PI * 2.06); g.fill();
  g.restore();
}

/* ---------- sahne ---------- */
let AKTIF = null;
export function sahneDur() { if (AKTIF) { AKTIF.bit(); AKTIF = null; } }
export function sahneAc(cv, rd, c, xiOf, o = {}) {
  sahneDur(); const g = cv.getContext('2d'), gr = rd?.getContext('2d'), R = rng((S0(c) + 17) >>> 0), P = [[], []];
  const MK = macKiti(c.ev, c.dep), KT = [c.ev, c.dep].map((ki, s) => [MK[s], MK.kl[s]].map(k => ({ ...k, sort: s && MK[0].a === k.a ? '#f2f4f4' : k.ds ? k.b : k.a, corap: k.a, kol: k.ds === 9 ? k.b : k.a })));
  const taban = (slot, sx, sy, s, zx, zy, top, p) => { /* dizilişteki yer + topun bölgesi → metre. Oyun stili: top rakipteyken savunma dizilişi, hat ve genişlik */
    const st = o.stil?.[s], d = st && !top && p && st.sav[p.i]; if (d && d.sira) { sx = d.x; sy = d.y - st.hat * 2.6 - (d.sira > 1 ? st.pres * 2.2 * (d.sira - 1) : 0); }
    const b = s ? 1 - zx : zx, by = s ? 1 - zy : zy; let x, y = .5 + (sx / 100 - .5) * (d && d.sira ? .78 : .86 * (1 + (st ? st.gen * .045 : 0)));
    if (slot === 'KL') { x = .03 + b * .06; y = .5 + (by - .5) * .12; } else { const il = (92 - sy) / 79; x = .10 + il * .46 + (b - .5) * .44 + (top ? .055 : -.035); y += (by - .5) * (top ? .16 : .3); }
    x = kirp(x, d && d.sira ? d.sira * .065 : .02, .965); y = kirp(y, .05, .95); return s ? [(1 - x) * EN, (1 - y) * BOY] : [x * EN, y * BOY]; };
  [0, 1].forEach(s => xiOf(s ? c.dep : c.ev).forEach((q, i) => { const [x, y] = taban(q.slot, q.x, q.y, s, .5, .5, !s); P[s].push({ s, i, slot: q.slot, sx0: q.x, sy0: q.y, id: q.p?.id, ad: q.p?.ad || '', kl: q.slot === 'KL', x, y, vx: 0, vy: 0, hiz: 0, sx: s ? -1 : 1, sy: 0, faz: R() * 6, ten: TEN[R() * 5 | 0], sac: SAC[R() * 5 | 0], kt: KT[s][q.slot === 'KL' ? 1 : 0], salla: R() * 9, yat: 0, zy: 0 }); }));
  const T = { x: EN / 2, y: BOY / 2, z: 0, u: null, h: P[0].find(p => p.slot === 'SNT') || P[0][10] }; let bolge = [.5, .5], hdf = [.5, .5], yan = 0, tut = .4, olay = null, kam = [EN / 2, BOY / 2], yak = 0, kara = 0, bitti = false, son = performance.now(), sure = 0, flas = 0, golT = 0, isler = [], sus = 0;
  const bekle = (sn, f) => isler.push([sure + sn, f]); /* sahne saatiyle: yavaş cihazda da sıra bozulmaz */
  const canli = s => P[s].filter(p => !p.cik), yakin = (L, x, y, f = () => 1) => L.filter(f).sort((a, b) => uz(a.x, a.y, x, y) - uz(b.x, b.y, x, y))[0];
  const firlat = (x, y, z, sn, yuk, bitince, ek = {}) => { T.u = { x0: T.x, y0: T.y, z0: T.z, x, y, z, sn, yuk, t: 0, bitince, c: ek.c || 0, sek: ek.sek || 0 }; T.h = null; };
  function pas() {
    const h = T.h, L = canli(h.s).filter(p => p !== h && !p.kl), zx = bolge[0] * EN, zy = bolge[1] * BOY; let en = null, ep = -1e9;
    for (const p of L) { const d = uz(p.x, p.y, h.x, h.y); if (d < 5 || d > 36) continue; const bas = yakin(canli(1 - h.s), p.x, p.y), v = -uz(p.x, p.y, zx, zy) * .9 - Math.abs(d - 13) * .5 + Math.min(6, uz(bas.x, bas.y, p.x, p.y)) * 1.6 + R() * 13; if (v > ep) { ep = v; en = p; } }
    if (!en) { tut = .5; return; } const d = uz(en.x, en.y, h.x, h.y), sn = Math.max(.3, d / (d > 22 ? 19 : 16)), x = en.x + en.vx * sn * .6, y = en.y + en.vy * sn * .6; en.kos = [x, y]; firlat(x, y, 0, sn, d > 22 ? d * .13 : .12, () => { T.h = en; en.kos = null; tut = .45 + R() * .9; });
  }
  function kapDegis() { /* top öbür takıma geçer: en yakın rakip keser */
    const p = yakin(canli(yan), T.x, T.y, q => !q.kl); if (!p || T.h === p) return; const d = uz(p.x, p.y, T.x, T.y); firlat(p.x, p.y, 0, Math.max(.28, d / 15), .1, () => { T.h = p; tut = .5 + R() * .5; });
  }
  /* ---------- pozisyon: motorun olayı sahnede oynar; söz verilen sonuç kesin gelir ---------- */
  function oynat(e) {
    return new Promise(tamam => {
      const s = e.s, yk = s ? 0 : EN, yd = s ? -1 : 1, pen = e.pen || e.tip === 'penkacti', L = canli(s).filter(p => !p.kl); let a = L.find(p => p.ad === e.ad) || L.find(p => p.slot === 'SNT') || L[L.length - 1]; const ad0 = a?.ad; const kl = canli(1 - s).find(p => p.kl);
      if (!a || !kl) { tamam(); return; } if (a.ad !== e.ad) a.ad = e.ad; /* eşleşmeyen ad yalnız bu pozisyonda görünür */
      const bitir = () => { if (!olay) return; olay = null; a.ad = ad0; sus = 1; isler = []; kl.yat = 0; kl.zy = 0; P.flat().forEach(p => { p.git = null; p.vt = null; p.kafa = 0; p.vole = 0; p.zip = 0; }); tamam(); };
      /* şutun yeri, kafa mı ayak mı, kornerden mi: hepsi maç kaydından. Kayıtta yer yoksa (kendi kalesine) ceza alanı önü */
      const yy = R() < .5 ? -1 : 1, yerli = !pen && e.x != null, sutX = pen ? yk - yd * 11 : yerli ? yk - yd * kirp(Math.abs(yk - e.x), 1.2, 38) : yk - yd * (11 + R() * 8), sutY = pen ? BOY / 2 : yerli ? kirp(e.y, 3, BOY - 3) : BOY / 2 + (R() - .5) * 20, kU = uz(sutX, sutY, yk, BOY / 2);
      const korner = !pen && e.cins === 'korner', serbest = !pen && e.cins === 'serbest' && !e.orta && !e.kafa && kU > 15 && kU < 36, tip = e.kafa ? 'kafa' : korner || e.orta ? 'vole' : serbest ? 'falso' : pen ? (R() < .7 ? 'yerden' : 'falso') : R() < (kU > 19 ? .62 : .36) ? 'falso' : 'yerden', v = vurus(tip, R), hava = tip === 'kafa' || tip === 'vole', hz = tip === 'kafa' ? 2.55 : .8;
      olay = { tamam: bitir, tur: tip + ':' + v.ad, yer: [sutX, sutY], vuran: a }; P.flat().forEach(p => { p.kol = 0; }); yan = s; T.u = null; bolge = [s ? .12 : .88, sutY / BOY]; hdf = bolge.slice();
      const ayar = z => (v.z == null ? z : v.z + (R() - .5) * .3), auta = e.tip === 'disari' || (e.tip === 'penkacti' && R() < .4);
      const kale = e.tip === 'gol' ? [yk + yd * 1.1, BOY / 2 + yy * (1.6 + R() * 1.5), Math.max(.12, ayar(.3 + R() * 1.6))] : e.tip === 'direk' ? [yk, BOY / 2 + yy * 3.66, .9 + R() * .9] : auta ? [yk + yd * 2.2, BOY / 2 + yy * (5 + R() * 2.5), 1.2 + R() * 2] : [yk - yd * .7, BOY / 2 + yy * (1.2 + R() * 1.7), Math.max(.12, ayar(.4 + R() * 1.1))], kurt = e.tip === 'kurtaris' || (e.tip === 'penkacti' && !auta);
      const sut = () => {
        if (!olay) return; a.vt = Math.max(0, a.vt || 0); olay.vurdu = [T.x, T.y, T.z]; const d = uz(T.x, T.y, kale[0], kale[1]), sn = kirp(d / 27 * v.sn, .3, 1.15); kl.git = [yk - yd * .9, BOY / 2 + (kurt ? yy : R() < .65 ? yy * .8 : -yy) * 2.1]; kl.dal = { t: -sn * .35, sn: .36, yy: (kurt ? yy : Math.sign(kl.git[1] - BOY / 2)), z: kale[2] };
        firlat(kale[0], kale[1], kale[2], sn, v.yuk || .25, () => {
          olay && (olay.vardi = [T.x, T.y, T.z]);
          if (e.tip === 'gol') { flas = 1.6; if (!s) golT = sure + 5; firlat(yk + yd * 1.5, kale[1], 0, .45, 0, () => 0); a.kol = 1; a.vt = null; a.git = [yk - yd * 6, yy > 0 ? BOY - 3 : 3]; canli(s).filter(p => p !== a && !p.kl).slice(-5).forEach((p, i) => { p.git = [yk - yd * (8 + i * 1.6), (yy > 0 ? BOY - 5 : 5) - yy * (i % 3) * 1.4]; }); bekle(1.1, () => olay && bitir()); }
          else if (e.tip === 'direk') { firlat(yk - yd * (9 + R() * 5), BOY / 2 + yy * 10, 0, .7, .5, () => { const q = yakin(canli(1 - s), T.x, T.y, p => !p.kl); T.h = q; yan = 1 - s; tut = .6; }); bekle(1.15, () => olay && bitir()); }
          else if (kurt) { T.h = kl; yan = 1 - s; tut = 1.6; bekle(1, () => olay && bitir()); }
          else { firlat(yk + yd * 7, kale[1] + yy * 2, 0, .5, 0, () => 0); bekle(1, () => { if (!olay) return; bitir(); T.u = null; T.x = yk - yd * 5; T.y = BOY / 2; T.z = 0; T.h = kl; yan = 1 - s; tut = .8; }); }
        }, { c: (v.c || 0) * yy * kirp(d / 18, .45, 1.2), sek: v.sek });
      };
      const koy = (p, x, y) => { p.x = kirp(x, .5, EN - .5); p.y = kirp(y, .5, BOY - .5); p.vx = p.vy = 0; p.hiz = 0; p.git = [p.x, p.y]; p.kos = null; }, dizil = f => { kara = 1; P.flat().forEach(p => { p.git = null; p.kos = null; }); P.flat().filter(p => !p.cik && p !== a && p !== kl).forEach(f); koy(kl, yk - yd * .5, BOY / 2); kl.git = null; T.h = null; T.z = 0; };
      if (pen) { dizil(p => koy(p, p.kl ? (s ? EN - 14 : 14) : yk - yd * (18 + R() * 9), p.kl ? BOY / 2 : 12 + R() * 44)); koy(a, sutX - yd * 4, BOY / 2 - 1); T.x = sutX; T.y = BOY / 2; kam = [yk - yd * 14, BOY / 2]; a.vt = -1.35; bekle(.8, () => { if (olay) a.git = [sutX - yd * .5, BOY / 2]; }); bekle(1.35, sut); return; }
      if (serbest) { /* top yerinde, dört kişilik baraj 9,15 metrede */
        const n = [(yk - sutX) / kU, (BOY / 2 - sutY) / kU], baraj = canli(1 - s).filter(p => !p.kl).slice(-4); let no = 0;
        dizil(p => { const b = baraj.indexOf(p); if (b >= 0) koy(p, sutX + n[0] * 9.15 - n[1] * (b - 1.5) * .85, sutY + n[1] * 9.15 + n[0] * (b - 1.5) * .85); else if (p.kl) koy(p, s ? EN - 14 : 14, BOY / 2); else { no++; koy(p, yk - yd * (9 + R() * 10), BOY / 2 + (R() - .5) * 30); } });
        koy(a, sutX - n[0] * 4, sutY - n[1] * 4 + .6); T.x = sutX; T.y = sutY; kam = [sutX + yd * 5, lerp(sutY, BOY / 2, .4)]; a.vt = -1.45; bekle(.9, () => { if (olay) a.git = [sutX - n[0] * .5, sutY - n[1] * .5]; }); bekle(1.45, sut); return; }
      const pasci = e.pas && canli(s).find(p => p.ad === e.pas && p !== a && !p.kl);
      /* havadan gelen top: orta tam vuruş anında yetişir, en yakın savunmacı da sıçrar */
      const ortala = (o, sn) => { firlat(sutX + yd * .35, sutY, hz, sn, tip === 'kafa' ? 2.6 : 2.2, () => { T.h = null; sut(); }); a.kafa = tip === 'kafa' ? 1 : 0; a.vole = 1; a.vt = -sn; o.vt = 0; const q = yakin(canli(1 - s), sutX, sutY, p => !p.kl && !p.git); if (q) { const x = sutX + yd * .9, y = sutY + (q.y > sutY ? .9 : -.9); if (uz(q.x, q.y, x, y) < 7 * sn) { q.git = [x, y]; if (a.kafa) { q.kafa = 1; q.vt = -sn - .06; } } } };
      if (korner) { const o = pasci || yakin(L, sutX, sutY, p => p !== a && !/SNT|STP/.test(p.slot)) || L.find(p => p !== a), ky = sutY > BOY / 2 ? BOY - .4 : .4;
        const dolu = [[sutX, sutY], [yk, BOY / 2]], say = [0, 0], bos = (x0, x1, g) => { let en = null, ed = -1; for (let i = 0; i < 14; i++) { const q = [yk - yd * (x0 + R() * (x1 - x0)), BOY / 2 + (R() - .5) * g], m = Math.min(...dolu.map(u => uz(u[0], u[1], q[0], q[1]))); if (m > ed) { ed = m; en = q; } } dolu.push(en); return en; };
        dizil(p => { if (p === o) koy(p, yk - yd * .2, ky + (ky > 9 ? .3 : -.3)); else if (p.kl) koy(p, s ? EN - 14 : 14, BOY / 2); else koy(p, ...(++say[p.s] > (p.s === s ? 5 : 8) ? bos(22, 34, 36) : bos(3, 15, 24))); });
        koy(a, sutX - yd * 4.2, sutY + (BOY / 2 > sutY ? 1.6 : -1.6)); T.x = yk - yd * .5; T.y = ky; kam = [yk - yd * 13, lerp(ky, BOY / 2, .45)]; const sn = kirp(uz(T.x, T.y, sutX, sutY) / 23, .9, 1.5);
        o.vt = -.9; bekle(.9, () => olay && ortala(o, sn)); bekle(.9 + sn - .85, () => { if (olay) a.git = [sutX, sutY]; }); bekle(6, () => olay && olay.tamam === bitir && bitir()); return; }
      /* açık oyun: top önce pası veren oyuncuya (kayıttaki asist), sonra golcüye gelir. Golcü koşarak yetişir */
      const dT = uz(T.x, T.y, sutX, sutY), ara = pasci || (hava || dT > 27 ? yakin(canli(s), T.x + (sutX - T.x) * .5, T.y + (sutY - T.y) * .4, p => !p.kl && p !== a) : null), yP = ara && (hava ? [yk - yd * (6 + R() * 9), (Math.abs(ara.y - BOY / 2) < 3 ? R() < .5 : ara.y < BOY / 2) ? 6 + R() * 6 : BOY - 6 - R() * 6] : [ara.x, ara.y]);
      if (ara && !hava) { const d = uz(yP[0], yP[1], sutX, sutY), k = kirp(d, 6, 27) / (d || 1); yP[0] = kirp(sutX + (yP[0] - sutX) * k, 2, EN - 2); yP[1] = kirp(sutY + (yP[1] - sutY) * k, 2, BOY - 2); }
      const t1 = ara ? kirp(uz(T.x, T.y, yP[0], yP[1]) / 25, .4, 1.5) : 0, t2 = ara ? kirp(uz(yP[0], yP[1], sutX, sutY) / (hava ? 21 : 23), hava ? .8 : .45, 1.6) : kirp(dT / 23, .5, 1.5), yak_ = (p, x, y, sn) => { const d = uz(p.x, p.y, x, y), en = Math.max(1, 7.4 * sn - 2.2); if (d > en) { p.x = x + (p.x - x) * en / d; p.y = y + (p.y - y) * en / d; } };
      yak_(a, sutX, sutY, t1 + .2 + t2 * .9); a.git = [sutX, sutY]; if (ara) { yak_(ara, yP[0], yP[1], t1 * .9); ara.git = yP; }
      const aday = L.filter(p => p !== a && p !== ara).sort((p, q) => Math.abs(yk - p.x) - Math.abs(yk - q.x)).slice(0, hava ? 3 : 2); [[8, -1], [11, 1], [15, .2]].slice(0, aday.length).forEach(([m, w], i) => { const y = BOY / 2 + w * (6 + R() * 4), x = yk - yd * (m + R() * 3); if (uz(x, y, sutX, sutY) > 4.5) aday[i].git = [x, y]; });
      const sonPas = () => { if (hava) { ortala(ara, t2); return; } const d = uz(T.x, T.y, sutX, sutY); if (ara) { ara.vt = 0; ara.git = null; } firlat(sutX + yd * .4, sutY, 0, t2, d > 20 ? 2.2 : .2, () => { /* top yerinde yuvarlanır, vuran üstüne gelir */ a.git = [sutX + yd * .1, sutY]; a.vt = -.26; bekle(.26, sut); }); };
      if (ara) firlat(yP[0], yP[1], 0, t1, t1 > .9 ? 1.4 : .2, () => { T.h = ara; tut = 9; ara.vt = -.2; bekle(.2, () => olay && sonPas()); }); else sonPas();
      bekle(8, () => olay && olay.tamam === bitir && bitir()); /* emniyet */
    });
  }
  function adimla(dt) {
    const hk = o.hiz() === 4 ? 1.75 : o.hiz() === 2 ? 1.35 : 1; dt *= hk; sure += dt; for (const i of isler.filter(i => i[0] <= sure)) { isler.splice(isler.indexOf(i), 1); i[1](); } flas = Math.max(0, flas - dt); kara = Math.max(0, kara - dt * 3.2);
    if (!olay) { const k = 1 - Math.exp(-dt * .9); bolge = [lerp(bolge[0], hdf[0], k), lerp(bolge[1], hdf[1], k)]; }
    if (T.u) { const u = T.u; u.t += dt; const k = Math.min(1, u.t / u.sn), q = 1 - Math.pow(1 - k, 1.25); T.x = lerp(u.x0, u.x, q); T.y = lerp(u.y0, u.y, q); if (u.c) T.y += u.c * Math.sin(Math.PI * q); if (u.sek) { const m = k < u.sek ? k / u.sek : (k - u.sek) / (1 - u.sek); T.z = k < u.sek ? u.z0 * (1 - m * m) : u.z * m + .35 * 4 * m * (1 - m) * .5; } else T.z = lerp(u.z0, u.z, k) + u.yuk * 4 * k * (1 - k) * (u.yuk > 1 ? 1 : .3); if (k >= 1) { const f = u.bitince; T.u = null; f && f(); } }
    else if (T.h) { const h = T.h; T.x = lerp(T.x, h.x + h.sx * .55, .35); T.y = lerp(T.y, h.y + h.sy * .3 + .12, .35); T.z = h.yat ? .5 : Math.abs(Math.sin(h.faz)) * .05 * Math.min(1, h.hiz / 4); if (!olay) { tut -= dt; if (h.s !== yan) kapDegis(); else if (tut <= 0) pas(); } }
    const bas = !olay && T.h ? yakin(canli(1 - T.h.s), T.x, T.y, p => !p.kl) : null, ik = bas && yakin(canli(bas.s), T.x, T.y, p => !p.kl && p !== bas);
    for (const p of P.flat()) {
      if (p.cik) continue; let tx, ty, mx = 6.2; const ust = yan === p.s;
      if (p.git) { [tx, ty] = p.git; mx = p.kl ? 7 : 8.4; } else if (p.kos) { [tx, ty] = p.kos; mx = 7.6; } else {
        [tx, ty] = taban(p.slot, p.sx0, p.sy0, p.s, bolge[0], bolge[1], ust, p); tx += Math.sin(sure * .5 + p.salla) * 1.5; ty += Math.cos(sure * .43 + p.salla * 2) * 1.5;
        if (p === T.h) { const yd = p.s ? -1 : 1; tx = lerp(p.x + yd * 5, bolge[0] * EN, .35); ty = lerp(p.y, bolge[1] * BOY, .3); mx = 4.6; } else if (p === bas) { tx = T.x; ty = T.y; mx = 7.2; } else if (p === ik) { tx = lerp(tx, T.x, .45); ty = lerp(ty, T.y, .45); }
      }
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), v = d < .35 ? 0 : Math.min(mx, d * 1.5), k = 1 - Math.exp(-dt * 4.5); p.vx = lerp(p.vx, d ? dx / d * v : 0, k); p.vy = lerp(p.vy, d ? dy / d * v : 0, k); p.x += p.vx * dt; p.y += p.vy * dt; p.hiz = Math.hypot(p.vx, p.vy); p.faz += p.hiz * dt * 2.35;
      let bx = T.x - p.x, by = T.y - p.y; if (p.hiz > 1) { bx = p.vx; by = p.vy; } const n = Math.hypot(bx, by) || 1, kk = 1 - Math.exp(-dt * 7); p.sx = lerp(p.sx, bx / n, kk); p.sy = lerp(p.sy, by / n, kk);
      if (p.vt != null) { p.vt += dt; if (p.vt > .34) { p.vt = null; p.kafa = 0; } } p.zip = p.kafa && p.vt != null ? .5 * Math.max(0, 1 - (p.vt / .34) ** 2) : 0;
      if (p.dal) { p.dal.t += dt; const q = kirp(p.dal.t / p.dal.sn, 0, 1); p.yat = q; p.dy = p.dal.yy * (p.s ? 1 : 1) * (Math.sign(p.dal.yy) || 1) * (p.s ? -1 : 1); p.zy = Math.sin(q * Math.PI) * .35 * Math.min(1.4, p.dal.z); if (p.dal.t > 1.1) { p.dal = null; p.yat = 0; p.zy = 0; } }
    }
    const Q = P.flat().filter(p => !p.cik), it = Math.min(1, dt * 7); for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) { const a = Q[i], b = Q[j], dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > 1.25 || Math.abs(dy) > 1.25) continue; const d = Math.hypot(dx, dy) || .01, e = (1.25 - d) * .5 * it; if (e <= 0) continue; const sa = olay?.vuran === a || T.h === a || a.kl ? 0 : 1, sb = olay?.vuran === b || T.h === b || b.kl ? 0 : 1, k = sa && sb ? 1 : 2; a.x -= dx / d * e * k * sa; a.y -= dy / d * e * k * sa; b.x += dx / d * e * k * sb; b.y += dy / d * e * k * sb; } /* omuz payı: figürler iç içe geçmez */
    const ay = 1 - Math.exp(-dt * (olay ? 3.2 : 1.7)), yo = (yan ? -1 : 1) * (olay ? 5 : 3.5); kam = [lerp(kam[0], T.x + yo, ay), lerp(kam[1], T.y, ay * .7)]; yak = lerp(yak, olay ? 1 : 0, 1 - Math.exp(-dt * 2.2));
  }
  function ciz() {
    const d = Math.min(2.5, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !resim.complete) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const W = cv.width, H = cv.height, vh0 = Math.min(RH, RW * H / W), VH = vh0 * lerp(...(w > 700 ? KARE.kam.masa : KARE.kam.tel), yak), VW = VH * W / H, [cx, cy] = pr(kam[0], kam[1]), X0 = kirp(cx - VW / 2, 0, RW - VW), Yu = KARE.kam.pay ? Math.max(0, pr(kam[0], 0)[1] - VH * KARE.kam.pay) : 0, Y0 = kirp(cy - VH * .60, Math.min(Yu, RH - VH), RH - VH), q = W / VW; /* Yu: uzak taç çizgisinin üstü (tribün + pist) görüntünün en çok kam.pay kadarı */
    g.imageSmoothingQuality = 'high'; if (resim.naturalWidth) { g.drawImage(yayinZemin(statZemin(resim, c.ev), o.ortam, statAn(c.ev), KARE.gok), X0, Y0, VW, VH, 0, 0, W, H); if (golT > sure && (sure * 2.6 | 0) % 2 === 0) g.drawImage(golPanosu(c.ev), X0, 0, VW, PANO.h, 0, (PANO.y - Y0) * q, W, PANO.h * q); } else { g.fillStyle = '#2c6a2f'; g.fillRect(0, 0, W, H); } /* görsel inmese de maç oynanır */
    if (flas > 0) { const r = rng(sure * 24 | 0); g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const x = r() * RW, y = KARE.flas[0] + r() * KARE.flas[1]; g.globalAlpha = r() * .9 * Math.min(1, flas); g.beginPath(); g.arc((x - X0) * q, (y - Y0) * q, (1.5 + r() * 2.6) * q, 0, 7); g.fill(); } g.globalAlpha = 1; }
    const L = P.flat().filter(p => !p.cik), [bx, by, bm] = pr(T.x, T.y), S2 = (x, y) => [(x - X0) * q, (y - Y0) * q], topCiz = () => { const [a, b] = S2(bx, by), r = Math.max(2.3 * d, bm * q * .24); g.fillStyle = `rgba(4,14,6,${.42 / (1 + T.z * .4)})`; g.beginPath(); g.ellipse(a, b, r * (1.05 + T.z * .12), r * .42, 0, 0, 7); g.fill(); const yy = b - r * .8 - T.z * bm * q * .9, gl = g.createRadialGradient(a - r * .35, yy - r * .4, r * .1, a, yy, r); gl.addColorStop(0, '#fff'); gl.addColorStop(.6, '#eef1f0'); gl.addColorStop(1, '#a9b2b0'); g.fillStyle = gl; g.beginPath(); g.arc(a, yy, r, 0, 7); g.fill(); if (r > 3 * d) { g.fillStyle = 'rgba(20,26,30,.75)'; const f = T.x * 2.1 + T.y; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(a + Math.cos(f + i * 2.1) * r * .55, yy + Math.sin(f + i * 2.1) * r * .5, r * .24, 0, 7); g.fill(); } } };
    L.sort((a, b) => a.y - b.y); let tc = false;
    for (const p of L) { if (!tc && p.y > T.y) { topCiz(); tc = true; } const [x, y, m] = pr(p.x, p.y), [a, b] = S2(x, y), bo = m * q * 1.84 * (KARE.boy || 1.22); if (a < -bo || a > W + bo || b < -bo || b > H + bo * 1.2) continue; figur(g, a, b, bo, p, sure); }
    if (!tc) topCiz(); yayinHava(g, W, H, sure, o.ortam);
    const h1 = olay ? (T.h && !T.h.kl && !olay.vurdu ? T.h : olay.vuran) : T.h; if (h1 && h1.ad) { const [x, y] = pr(h1.x, h1.y), [a, b] = S2(x, y); g.font = `700 ${12 * d}px "Plus Jakarta Sans",sans-serif`; g.textAlign = 'center'; g.lineWidth = 3 * d; g.strokeStyle = 'rgba(0,0,0,.7)'; const s = h1.ad.split(/\s+/).slice(1).join(' ') || h1.ad, yy = Math.min(H - 6 * d, b + 17 * d); g.lineJoin = 'round'; g.strokeText(s, a, yy); g.fillStyle = '#fff'; g.fillText(s, a, yy); }
    if (kara > 0) { g.fillStyle = `rgba(3,6,8,${Math.min(1, kara)})`; g.fillRect(0, 0, W, H); }
    if (gr) { const w2 = rd.clientWidth, h2 = rd.clientHeight; if (rd.width !== Math.round(w2 * d)) { rd.width = Math.round(w2 * d); rd.height = Math.round(h2 * d); } const A = rd.width, B = rd.height, X = v => (.03 + v / EN * .94) * A, Y = v => (.05 + v / BOY * .9) * B; gr.clearRect(0, 0, A, B); gr.strokeStyle = 'rgba(255,255,255,.45)'; gr.lineWidth = d; gr.strokeRect(X(0), Y(0), X(EN) - X(0), Y(BOY) - Y(0)); gr.beginPath(); gr.moveTo(X(EN / 2), Y(0)); gr.lineTo(X(EN / 2), Y(BOY)); gr.stroke(); for (const p of L) { gr.fillStyle = o.renk[p.s]; gr.strokeStyle = 'rgba(0,0,0,.75)'; gr.lineWidth = .8 * d; gr.beginPath(); gr.arc(X(p.x), Y(p.y), Math.max(2.2 * d, A * .018), 0, 7); gr.fill(); gr.stroke(); } gr.fillStyle = '#fff'; gr.beginPath(); gr.arc(X(kirp(T.x, 0, EN)), Y(kirp(T.y, 0, BOY)), Math.max(2.1 * d, A * .017), 0, 7); gr.fill(); gr.strokeStyle = '#000'; gr.lineWidth = .7 * d; gr.stroke(); }
  }
  let raf = 0; const kare = t => { if (bitti) return; if (!cv.isConnected) { api.bit(); if (AKTIF === api) AKTIF = null; return; } let dt = Math.min(.4, (t - son) / 1000); son = t; if (!o.dur?.()) while (dt > .001) { const a = Math.min(.034, dt); adimla(a); dt -= a; } raf = requestAnimationFrame(kare); ciz(); };
  const api = {
    /* her oyun dakikası: motorun top izi → bölge ve topa sahip takım */
    dakika(t) { const [x, y, s] = c.topIz[Math.max(0, t)]; hdf = [x, y]; if (sus) { sus = 0; return; } /* pozisyon bu dakikada oynandı, top kimde kaldıysa onda */ if (s !== yan && !olay) { yan = s; if (T.h && T.h.s !== s) kapDegis(); } },
    oynat: e => (bitti || document.hidden ? Promise.resolve() : oynat(e)),
    santra(s) { P.flat().forEach(p => { p.git = null; p.kol = 0; p.kos = null; const [x, y] = taban(p.slot, p.sx0, p.sy0, p.s, .5, .5, p.s === s, p); p.x = p.s ? Math.max(EN / 2 + 1, x) : Math.min(EN / 2 - 1, x); p.y = y; p.vx = p.vy = 0; }); T.u = null; T.x = EN / 2; T.y = BOY / 2; T.z = 0; yan = s; T.h = canli(s).find(p => p.slot === 'SNT') || canli(s).at(-1); T.h.x = EN / 2; T.h.y = BOY / 2; tut = .5; bolge = [.5, .5]; hdf = [.5, .5]; kam = [EN / 2, BOY / 2]; kara = 1; },
    at(s, ad) { const p = canli(s).find(q => q.ad === ad) || canli(s).at(-1); if (p) { p.cik = 1; if (p.kl) { const y = canli(s).find(q => q.slot === 'SNT') || canli(s).at(-1); if (y) Object.assign(y, { kl: true, slot: 'KL', sx0: p.sx0, sy0: p.sy0, kt: p.kt, git: null, kos: null }); } /* kaleci atılınca bir saha oyuncusu kaleye geçer */ if (T.h === p) T.h = null, kapDegis(); } },
    gir(s, ad, cikan) { const p = canli(s).find(q => q.ad === cikan); if (p) p.ad = ad; },
    durum: () => ({ kisiler: P.flat(), isler: isler.length, top: [T.x, T.y, T.z], kisi: P.flat().filter(p => !p.cik).length, hiz: Math.max(...P.flat().map(p => p.hiz)), olay: !!olay, yan, o: olay && { tur: olay.tur, yer: olay.yer, vurdu: olay.vurdu, vardi: olay.vardi }, son: T.h?.ad || null }),
    /* ölçüm: gerçek zamandan bağımsız n adım */ sina(n, dt = .034) { for (let i = 0; i < n; i++) adimla(dt); ciz(); return api.durum(); },
    bit() { bitti = true; cancelAnimationFrame(raf); if (olay) olay.tamam(); },
  };
  /* 22 Ara (Opus, doğrulayıcı bulgusu): sahne maç başında açılınca oyuncular dizilişte duruyordu, ev sahibinin 3 hücumcusu ve rakibin forveti öbür yarıdaydı
     (santra_olc.py: 4/22). Maç başlamadan (t ≤ 0) açılan sahne santra dizilişiyle başlar: herkes kendi yarısında, top ortada, santrayı ev sahibi yapar */
  AKTIF = api; if (!(c.t > 0)) api.santra(0); api.dakika(c.t); raf = requestAnimationFrame(kare); return api;
}
const S0 = c => c.h * 101 + c.ev * 7 + c.dep * 31;
