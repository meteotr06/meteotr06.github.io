import { sinir, yumusak } from '../hesap.js';
import { kesitNokta } from '../kinematik.js';
import { KAMYON } from '../../veri/makine.js';
import { SANTIYE } from '../../veri/mahalle.js';
import { turPlani } from './yasam.js';
const ESYA = [[-10.9, -2.2, .2], [9.5, -2.9, .2], [11.4, 1.6, .3], [11.35, 3.35, .95], [11.5, -7.35, .85]];
const sar = a => Math.atan2(Math.sin(a), Math.cos(a)), KOVA = [1.0, .3], KORKU = 3.3, RAHAT = 4.4, KABIN = [-4.6, -5.85], E = SANTIYE;
export function yerBos(o, x, z, h0) { const A = o.is?.arsa || { x0: -12, x1: 12.3, z0: -8.4, z1: 7.5 }, B = E.baraka; if (x < A.x0 + .45 || x > A.x1 - .45 || z > A.z1 - .6 || z < -3.2) return false; if (Math.abs(x - B.x) < B.w / 2 + .5 && Math.abs(z - B.z) < B.d / 2 + .5) return false; for (const [p, q, r] of [[...E.kum], [...E.kalip, 1.3], [...E.tuvalet, 1.0], ...E.tugla.map(t => [...t, 1.0])]) if (Math.hypot(x - p, z - q) < r + .3) return false; for (const [p, q] of o.is?.ayaklar || []) if (Math.abs(x - p) < 1.1 && Math.abs(z - q) < 1.1) return false; for (const [p, q, r] of ESYA) if (Math.hypot(x - p, z - q) < r + .3) return false; if (Math.hypot(x, z) < (x > 0 ? 9.75 : 3.2)) return false; return Math.abs(o.zemin.yuk(x, z) - h0) < .12; }
export class IsciTepki {
  constructor(yasam, o) { this.y = yasam; this.o = o; this.t = 0; this.kapici = yasam.isci.find(q => yasam.H.kisi[q.no].ad === 'kapici'); }
  kova() { const p = kesitNokta(this.o.f.B, this.o.f.t3, KOVA); const [x, z] = this.o.dunya(p[0], 0); return [x, z, p[1]]; }
  basla(q, tur, git, bak, sure) { const y = this.y, pl = q.plan, a = y.isciAn(q, y.t), d = pl.dur.findIndex(d => a.u >= d[0] + .3 && a.u <= d[1] - .4); if (d < 0) return false; const l = pl.legen(a.u, {}), i = pl.klip.findLastIndex(k => k.t <= a.u), K = pl.klip[i < 0 ? pl.klip.length - 1 : i], son = pl.durak[(d || pl.durak.length) - 1], yer = son.git;
    const p = turPlani(y.B[q.no], [{ git: git || yer, bak, klip: 'dinle', an: 2 + (q.no % 3) * 3, sure }, { git: yer, bak: son.bak, klip: K.k, an: K.an, sure: 2 }], { hiz: 1.05, zemin: y.o.zemin, kal: pl.kal[d] });
    q.gecici = { plan: p, u: 0, tur, sure, t: 0, bek: 0 }; y.dondur(q); return !!l; }
  bit(q) { const g = q.gecici, y = this.y; q.kay -= g.t; q.gecici = null; y.dondur(q); }
  adim(dt) {
    if (!(dt > 0)) return; const o = this.o, y = this.y, k = o.kamyon, [bx, bz] = this.kova(), hz = this.b0 ? Math.hypot(bx - this.b0[0], bz - this.b0[1]) / dt : 0; this.b0 = [bx, bz]; this.hiz = (this.hiz || 0) + (hz - (this.hiz || 0)) * Math.min(1, dt * 4);
    const yuklu = k.durum === 'yukleniyor' && k.ton() > KAMYON.yuk * .72, dolu = k.durum === 'yukleniyor' && k.bekle > .05 || k.durum === 'gidiyor' && k.s < 4;
    for (const q of y.isci) {
      if (q.ozel) continue; const a = y.isciAn(q, y.t), l = a.pl.legen(a.u, {}), d = Math.hypot(bx - l.x, bz - l.z), g = q.gecici;
      const gor = g?.tur === 'yol' ? [KABIN[0], KABIN[1]] : [bx, bz], ac = sar(Math.atan2(gor[0] - l.x, gor[1] - l.z) - l.y), is = g || d < 7.5 && this.hiz > .25 && Math.abs(ac) < 1.9 ? 1 : 0; q.ilgi = (q.ilgi || 0) + (is - (q.ilgi || 0)) * (1 - Math.exp(-dt * 2.2)); q.bas = (q.bas || 0) + (sinir(ac, -1.05, 1.05) - (q.bas || 0)) * (1 - Math.exp(-dt * 3.5));
      let el = 0;
      if (!g) {
        if (d < KORKU && this.hiz > .15) { const h0 = o.zemin.yuk(l.x, l.z), y0 = Math.atan2(l.x - bx, l.z - bz); let en = null; for (const s of [0, .45, -.45, .9, -.9, 1.35, -1.35]) for (const u of [2.2, 1.6, 1.1]) { const x = l.x + Math.sin(y0 + s) * u, z = l.z + Math.cos(y0 + s) * u, p = Math.hypot(x - bx, z - bz) - Math.abs(s) * .5; if ((!en || p > en.p) && yerBos(o, x, z, h0) && yerBos(o, (x + l.x) / 2, (z + l.z) / 2, h0) && !y.isci.some(w => w !== q && Math.hypot(w.x - x, w.z - z) < 1)) en = { x, z, p }; } if (en && en.p > d + .5) this.basla(q, 'cekil', [en.x, en.z], [bx, bz], 90); }
        else if (q === this.kapici && (yuklu || dolu)) this.basla(q, 'yol', null, KABIN, 240);
      } else {
        g.t += dt; g.u += dt; const D = g.plan.dur[1];
        if (g.tur === 'cekil') { el = g.t < 1.7 ? 1 : 0; if (g.u > D[0] + .8 && g.u < D[1] - .5) { g.bek = d > RAHAT || this.hiz < .05 ? g.bek + dt : 0; if (g.bek > 2.2) { g.u = D[1] - .4; y.dondur(q); } } }
        else if (g.u > D[0] - .1) { if (dolu) g.yol = (g.yol || 0) + dt; el = dolu ? 1 : 0; g.bek = g.yol && !dolu || !yuklu && !dolu ? g.bek + dt : 0; if (g.bek > .9 && g.u < D[1] - .5) { g.u = D[1] - .4; y.dondur(q); } }
        if (g.u >= g.plan.sure - .05) this.bit(q);
      }
      { const e = q.el || 0; q.el = e + sinir((el > .5 ? 1 : 0) - e, -dt / .85, dt / .75); }   q.elTur = g ? g.tur : q.elTur; q.elT = (q.elT || 0) + dt; q.x = l.x; q.z = l.z;
    }
  }
}
