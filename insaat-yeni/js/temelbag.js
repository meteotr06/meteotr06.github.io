import { isYaz, isOku, isSil, isVar, okuJ, yazJ, mm, m } from './kayit.js';
import { Oyun } from './oyun.js';
import { Temel, ADIMLAR } from './temel.js';
import { OLAY } from '../veri/olay.js';
const AD = 'temel-is-', SUR = 1;
class OyunT extends Oyun { kayittan(e) { this.ekV = e; } }
export function temelBirak(o) { o.kayitAdi = AD; o.kayitEk = () => ({ v: SUR, t: null, c: !!o.camur }); return isYaz(o); }
export function temelAc(KY) { const o = isOku(OyunT, AD); if (!o || !o.ekV || o.ekV.v !== SUR || KY.tohum !== o.tohum + 1) return null; if (o.ekV.c) o.islat(OLAY.camur);   let t = null; try { t = o.ekV.t && Temel.oku(o, o.ekV.t, m); } catch {   } return new TemelIs(o, t || new Temel(o)); }
export class TemelIs {
  constructor(o, t) { this.o = o; this.T = t; this.no = 0; this.t = 0; this.bittiMi = false; o.kayitAdi = AD; o.kayitEk = () => ({ v: SUR, t: this.T.yaz(mm), c: !!o.camur }); }
  park() { const o = this.o, K = o.komut; K.kip = 'kolay'; K.yuru = [0, 0]; K.donusHedef = o.kamyonAci() + .35; for (let i = 0; i < 60 * 14 && (i < 60 || o.cukurda() || Math.abs(o.wa) > .01); i++) { K.P = [5.95, 2.6]; o.adim(); o.olaylar.length = 0; } o.isci = o.dikkat = true; }
  get hal() { return this.bittiMi ? 'son' : this.T.sonuc ? 'temelson' : 'temel' + this.T.no; }
  get acik() { return !this.T.sonuc && !this.bittiMi; }
  get tut() { return !!this.T.tut; }
  bas(x, z) { const C = this.T.C, p = .7; if (!this.acik) return 'kapali'; if (x < C.x0 - p || x > C.x1 + p || z < C.z0 - p || z > C.z1 + p) return 'disari'; return this.T.bas(x, z) ? 'temel' : 'kapali'; }
  kay(x, z) { this.T.kay(x, z); }
  birak() { this.T.birak(); }
  tamam() { return this.acik ? this.T.bitti() : ''; }
  adim() { this.t += 1 / 60; this.T.adim(); this.T.olaylar.length = 0; }
  soz() { return this.T.soz(); }
  sayi() { if (!this.acik) return ''; const s = this.T.sayi(); return ADIMLAR[this.T.ad].ad + (s ? ' · ' + s : ''); }
  ozet() { const s = this.T.sonuc, en = okuJ('temel')?.en ?? null, yeni = en === null || s.toplam > en; if (yeni) yazJ('temel', { en: s.toplam }); return { ...s, en: yeni ? s.toplam : en }; }
  get yazilir() { return isVar(AD); }
  kapat() { this.bittiMi = true; isSil(AD); }
}
