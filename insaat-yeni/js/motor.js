import { sinir, yumusak, yaklas } from './hesap.js';
import { MAKINE as M, MOTOR as A } from '../veri/makine.js';
const istek = m => m.ist, bosKaldi = m => m.bos > A.bosSn, zorda = m => m.zor > A.zorEsik[1], rahat = m => m.zor < A.zorEsik[0];
export const GECIS = { calisir: [['zor', zorda], ['rolanti', bosKaldi]], zor: [['calisir', rahat]], rolanti: [['calisir', istek]] };
export class Motor {
  constructor() { this.hal = 'calisir'; this.devir = 1; this.zor = 0; this.bos = 0; this.duman = 0; this.is = 0; this.ist = false; this.guc = 0; }
  adim(o, dt, tut) {
    this.ist = tut || (o.hareket || 0) > .06; this.bos = this.ist ? 0 : this.bos + dt; this.zor = yaklas(this.zor, sinir((o.F || 0) / M.kuvvet.kol, 0, 1), dt * 6); this.guc = yaklas(this.guc, o.hid?.guc || 0, dt * 4);
    for (const [ad, k] of GECIS[this.hal]) if (k(this)) { this.hal = ad; if (ad === 'zor' && this.is <= 0) this.is = A.duman.ara; break; }
    const hed = this.hal === 'rolanti' ? A.rolanti : 1 - A.dusus * yumusak(.45, 1, Math.max(this.zor, this.guc)); this.devir += (hed - this.devir) * (1 - Math.exp(-dt / (this.hal === 'rolanti' ? A.inis : A.cikis)));
    this.is = Math.max(0, this.is - dt); const yas = A.duman.ara - this.is; this.duman = this.is > 0 && yas < A.duman.sure ? Math.sin(Math.PI * yas / A.duman.sure) : 0; return this.devir;
  }
}
