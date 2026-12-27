import { sinir } from '../hesap.js';
import { AGIRLIK } from '../../veri/makine.js';
const EGZOZ = [-.52, 2.62, .86];
export class Tepki {
  constructor(par, goz, ses, motor) { this.par = par; this.goz = goz; this.ses = ses; this.m = motor; this.birik = 0; }
  otur(o, guc) { for (const w of [-1.3, -.9, -.4, .4, .9, 1.3]) { const [x, z] = o.dunya(AGIRLIK.dayanak + .15, w); this.par.bulut(x, .08, z, .45 + .35 * guc, .10 + .16 * guc, 1.1 + .5 * guc, .22); } }
  olaylar(o) {
    for (const e of o.olaylar) {
      if (e.ad === 'oturdu') { const g = sinir(e.hiz / .5, .2, 1); this.goz.sars = Math.max(this.goz.sars, .35 + .65 * g); this.otur(o, g); this.ses.vur('otur', g); }
      else if (e.ad === 'tas') { this.goz.sars = Math.max(this.goz.sars, .7); this.ses.vur('tas'); }
      else if (e.ad === 'boru') { this.goz.sars = 1; this.ses.vur('boru'); }
      else if (e.ad === 'kamyonGitti') this.ses.vur('korna');
    }
  }
  adim(o, dt) { this.birik += dt * 34 * this.m.duman; while (this.birik > 1) { this.birik--; const [x, z] = o.dunya(EGZOZ[0], EGZOZ[2]); this.par.bulut(x, EGZOZ[1], z, .16 + .14 * this.m.duman, .30 * this.m.duman, 1.0, 1.9, .3); } }
}
