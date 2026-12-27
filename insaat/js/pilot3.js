import { sinir, sar } from './hesap.js';
import { YUKLEYICI as Y } from '../veri/yukleyici.js';
const Pi = Math.PI;
export class Pilot3 {
  constructor(o) { this.o = o; this.k = 'sec'; this.t = 0; this.takildi = ''; this.n = 0; }
  gec(k) { this.k = k; this.t = 0; }
  cizgi(P, hs, gaz) { const o = this.o, e = -(o.x - P[0]) * Math.sin(hs) + (o.z - P[1]) * Math.cos(hs), y = gaz < 0 ? -1 : 1, hd = hs - y * Math.atan(.75 * e), f = sar(hd - o.h); this.kirAci(sinir(y * 1.9 * f, -.66, .66)); o.komut.gaz = gaz; return [e, f]; }
  kirAci(g) { this.o.komut.kir = sinir((g - this.o.g) * 5, -1, 1); }
  kolAlt(y) { const o = this.o, k = o.kes(), alt = Math.min(k.uc[1], k.topuk[1]), f = y - alt; o.komut.kol = Math.abs(f) < .02 ? 0 : sinir(f * 3, -1, 1); return Math.abs(f); }
  kovaAci(d) { const f = d - this.o.d; this.o.komut.kova = Math.abs(f) < .01 ? 0 : sinir(f * 6, -1, 1); return Math.abs(f); }
  serit() { const Z = this.o.zemin; let en = 0, z = 0, bas = 9; for (let c = 1.5; c <= 2.5; c += .2) { let v = 0, x0 = 9; for (let w = -Y.kovaEn / 2; w <= Y.kovaEn / 2; w += .24) for (let x = 1.6; x < 8; x += .24) { const h = Z.yuk(x, c + w); if (h > .06) { v += Math.min(h, 1.3) / (1 + .12 * Math.max(0, x - 3)); if (h > .15) x0 = Math.min(x0, x); } } if (v > en) { en = v; z = c; bas = x0; } } this.zs = z; this.bas = bas; return en; }
  adim() {
    const o = this.o, K = o.komut, KT = o.kamyon; this.t += 1 / 60; if (this.t > 60 && KT.durum === 'yukleniyor') { this.takildi = this.k; return true; } K.gaz = K.kir = K.kol = K.kova = 0;
    if (KT.gidenler.length >= o.is.kamyon) return true;
    if (this.k === 'sec') { this.serit(); this.gec('yanas'); }
    if (this.k === 'yanas') { const [e] = this.cizgi([0, this.zs], 0, .85), a = this.kolAlt(0), d = this.kovaAci(0); if ((a > .05 || d > .05) && o.kes().uc[0] + o.x > this.bas - .5) K.gaz = 0; if (o.F > 1.2e4 && Math.abs(o.h) < .3) this.gec('dal'); if (o.x > 8.4) { this.gec('cikis'); if (o.V < .6) o.yolla(); } if (this.t > 14 && Math.abs(o.v) < .05) { if (o.V > .3) this.gec('geri'); else if (o.yolla()) this.t = 0; } }
    else if (this.k === 'dal') { this.cizgi([0, this.zs], 0, 1); this.kirAci(sinir(-1.2 * o.h, -.2, .2)); this.basi ||= 0; if (o.v < .30 || o.V > .55 * Y.kovaHacim) this.kivir = true; if (this.kivir) { K.kova = o.d < .75 ? (Math.floor(this.t * 2.2) % 3 ? 1 : 0) : 0; K.kol = .45; } if (o.d > .74 || this.t > 14) { this.kivir = false; this.gec('cikis'); } }
    else if (this.k === 'cikis') { K.gaz = -.9; this.kirAci(sinir(-1.1 * (0 - o.h) - 0, -.3, .3)); this.kovaAci(.76); if (this.t > .4) this.kolAlt(.45); if (o.x < 2.3) this.gec(o.V > .9 ? 'geri' : 'yanas'); }
    else if (this.k === 'geri') { K.gaz = -.8; this.kirAci(o.h < -.55 ? 0 : .66); this.kovaAci(.76); this.kolAlt(.45); if (o.h < -.55 && (o.z > 1.7 || o.x < -5.5) || this.t > 2 && Math.abs(o.v) < .02) { this.n++; this.gec('don'); } }
    else if (this.k === 'don') { const X = KT.dunya(0, 0), hx = X[0] + (this.n % 2 ? .3 : -.3), yuk = o.kes().uc[1], son = X[1] + 2.14, kal = o.z - son; this.cizgi([hx, 0], -Pi / 2, sinir(kal * .55 + .12, .12, .75)); this.kovaAci(.60); K.kol = 1; const hz = KT.durum === 'yukleniyor'; if (kal < 3.1 && (o.kes().topuk[1] < 2.75 || !hz)) K.gaz = 0; if (o.b > .84) K.kol = 0; if (kal < 1.3 && Math.abs(o.h + Pi / 2) > .16 || kal < 1.6 && Math.abs(this.o.x - hx) > .75) { this.hx = hx; this.gec('duzelt'); } else if (kal < .10 || o.komut.kip === 'kolay' && o.ustunde && o.b > .84 && Math.abs(o.v) < .03) { K.gaz = 0; if (Math.abs(o.v) < .1) this.gec('dok'); } if (!hz) this.t = 0; }
    else if (this.k === 'duzelt') { K.gaz = -.7; this.kirAci(sinir(1.1 * (o.h + Pi / 2), -.5, .5)); this.kovaAci(.6); if (this.t > 1.5 && (o.z > 2.6 && Math.abs(o.h + Pi / 2) < .12 || o.z > 4 || Math.abs(o.v) < .02)) this.gec('don'); }
    else if (this.k === 'dok') { this.kovaAci(-.785); if (o.V < .03 && this.t > 1.6 || this.t > 6) this.gec('ayril'); }
    else if (this.k === 'ayril') { const X = KT.dunya(0, 0); this.kovaAci(0); K.gaz = -.8; this.kirAci(sinir(1.5 * (o.h + Pi / 2), -.2, .2)); if (o.z > X[1] + 3.7) { K.kol = -1; this.kirAci(-.66); if (o.h > -.22 || this.t > 9 && Math.abs(o.v) < .02) this.gec('aralik'); } }
    else if (this.k === 'aralik') { K.gaz = -.8; this.kirAci(sinir(1.1 * o.h, -.4, .4)); this.kolAlt(.12); this.kovaAci(0); if (o.x < -2.4 && Math.abs(o.g) < .2 || o.x < -4 || this.t > 2 && Math.abs(o.v) < .02) this.gec('sec'); }
    return false;
  }
}
