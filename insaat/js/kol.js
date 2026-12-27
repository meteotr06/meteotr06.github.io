import { KOL as A } from '../veri/kol.js';
import { MAKINE as M } from '../veri/makine.js';
import { sinir } from './hesap.js';
export function cubuk(x, y, olu) { const m = Math.hypot(x, y); if (!(m > olu)) return [0, 0]; const k = Math.min(1, (m - olu) / (1 - olu)) / Math.max(Math.abs(x), Math.abs(y)); return [x * k, y * k]; }
export const tetik = v => v > A.olu.tetik ? Math.min(1, (v - A.olu.tetik) / (1 - A.olu.tetik)) : 0;
export const YUR = { v: .95, w: .42 };
export function palet(sol, sag) { const w = sinir((sol - sag) * YUR.v / M.palet.iz / YUR.w, -1, 1); return [sinir((sol + sag) / 2 / (1 - .5 * Math.abs(w)), -1, 1), w]; }
export class Kol {
  constructor(getir) { this.getir = getir; this.elde = false; this.var = false; this.taninmadi = false; this.sol = [0, 0]; this.sag = [0, 0]; this.yuru = [0, 0]; this.cevir = 0; this.once = {}; this.yeni = {}; this.aygit = null; }
  oku() {
    let g = null, baska = false; for (const q of this.getir() || []) if (q && q.connected !== false) { if (q.mapping === 'standard') { g = q; break; } baska = true; } this.taninmadi = !g && baska; this.var = !!g; this.aygit = g; this.yeni = {};
    if (!g) { this.sol = [0, 0]; this.sag = [0, 0]; this.yuru = [0, 0]; this.cevir = 0; this.once = {}; return false; }
    const b = i => g.buttons[i]?.value ?? 0, a = i => Number.isFinite(g.axes[i]) ? g.axes[i] : 0, D = A.dugme; const s = cubuk(a(0), a(1), A.olu.sol), r = cubuk(a(2), a(3), A.olu.sag);
    this.sol = [s[0], -s[1]]; this.sag = [r[0], -r[1]];   const L = tetik(b(D.LT)) * (b(D.LB) > .5 ? -1 : 1), R = tetik(b(D.RT)) * (b(D.RB) > .5 ? -1 : 1); this.yuru = L || R ? palet(L, R) : [0, 0]; this.cevir = (b(D.sag) > .5 ? 1 : 0) - (b(D.sol) > .5 ? 1 : 0);
    for (const n of ['A', 'X']) { const v = b(D[n]) > .5; this.yeni[n] = v && !this.once[n]; this.once[n] = v; }
    return this.oynuyor || this.yeni.A || this.yeni.X;
  }
  get oynuyor() { return !!(this.sol[0] || this.sol[1] || this.sag[0] || this.sag[1] || this.yuru[0] || this.yuru[1]); }
  al(o, d) { if (this.elde) return; if (d.tut || d.k !== 'bos') d.birak(true); d.sira = d.is = d.yer = null; d.tut = false; d.k = 'bos'; const K = o.komut; K.kip = 'usta'; K.bosalt = false; K.sabit = false; K.donusHiz = 0; o.basladi = true; this.elde = true; }
  ver(o, d) { if (!this.elde) return; const K = o.komut; K.sol = [0, 0]; K.sag = [0, 0]; K.yuru = [0, 0]; K.kip = 'kolay'; o.tasi = o.V > .1; o.yerles2(); d.gec(o.V > .02 ? 'hazir' : 'bos'); this.elde = false; }
  adim(o, acik) { const K = o.komut, u = acik ? 1 : 0; K.sol = u ? this.sol : [0, 0]; K.sag = u ? this.sag : [0, 0]; K.yuru = u ? this.yuru : [0, 0]; }
  korna(o) { const k = o.kamyon; if (k.durum !== 'yukleniyor' || k.ton() < A.gonder) return false; o.basladi = true; o.gonder = true; return true; }
  hal(o) { return o.gomulu > .02 ? 'cek' : o.V > .25 ? o.ustunde ? 'dok' : 'tasi' : 'bos'; }
  soz(v) { if (v.hal === 'dur' || v.hal === 'kurek' || v.duyuru && v.acik) return v.soz(this.oynuyor && v.t < 2.5);   if (v.acik && v.tikali > 1.5) return A.soz.tikali; if (v.acik && v.o.gonder && v.o.ustunde) return A.soz.ustunde; const e = v.acik && this.oynuyor ? A.engel[v.o.yurEngel] : ''; if (e) return e; if (v.hal === 'usta') return v.sonuc.soz; if (this.oynuyor && v.hal !== 'yolla' && v.hal !== 'bekle') return ''; return A.soz[v.hal] || ''; }
  titre(L) { const g = this.aygit?.vibrationActuator; if (!this.elde || !g?.playEffect) return; let en = null; for (const e of L) { const t = A.titre[e.ad]; if (t && (!en || t[0] > en[0])) en = t; } if (en) try { g.playEffect('dual-rumble', { duration: en[1], strongMagnitude: en[0], weakMagnitude: en[0] * .6 })?.catch?.(() => {}); } catch {   } }
}
