import * as T from '../../lib/three.module.min.js';
import { TEKNIK } from './yuzey.js';
export const KADEME = [
  { ad: 'Güzel', oran: 1, uz: 16, ornek: 4, ao: 1, golge: 0, ara: 1, odak: 1, ayna: 1, parlama: 5 },
  { ad: 'Orta', oran: .78, uz: 8, ornek: 2, ao: 1, golge: 2048, ara: 1, odak: 0, ayna: 1, parlama: 4 },
  { ad: 'Hafif', oran: .60, uz: 4, sade: 1, ornek: 0, ao: 0, golge: 1024, ara: 2, odak: 0, ayna: 0, parlama: 3 },
  { ad: 'En hafif', oran: .46, uz: 4, sade: 1, ornek: 0, ao: 0, golge: 1024, ara: 3, odak: 0, ayna: 0, parlama: 2 },
];
export const HEDEF = 1000 / 45, YAVAS = 1000 / 40;
const ZAYIF = /mali-(t|4|g3|g5[127]|g52)|adreno.{0,6}\b([345]\d\d|60\d|61\d)\b|powervr|sgx/i;
export function ilkKademe({ telefon, bellek, kart = '' }) { if (!telefon) return 0; return bellek && bellek <= 4 || ZAYIF.test(kart) ? 2 : 1; }
export const kartAdi = gl => { try { const e = gl.getExtension('WEBGL_debug_renderer_info'); return String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch { return ''; } };
export class Olcer {
  constructor(bekle = 5) { this.L = []; this.t = 0; this.bekle = bekle; this.yavas = 0; }
  kare(ms) {
    if (!(ms > 0) || ms > 1000) { this.L.length = 0; this.t = 0; return false; }
    if (this.bekle > 0) { this.bekle -= ms / 1000; return false; }
    this.L.push(ms); this.t += ms; if (this.t < 2000) return false; const o = this.L.sort((a, b) => a - b)[this.L.length >> 1]; this.son = o; this.L.length = 0; this.t = 0;
    this.yavas = o > YAVAS ? this.yavas + 1 : 0; if (this.yavas < 2) return false; this.yavas = 0; this.bekle = 3; return true;
  }
}
export class Kalite {
  constructor(s, { ilk = 0, sec = null, boy, inince } = {}) { this.s = s; this.ilk = ilk; this.boy = boy; this.inince = inince; this.golge0 = s.gun.shadow.mapSize.x; this.no = -1; this.elle = sec !== null; this.olc = new Olcer(); this.n = 0; this.kur(this.elle ? sec : ilk); }
  get K() { return KADEME[this.no]; }
  kur(no) {
    no = Math.min(KADEME.length - 1, Math.max(0, no)); if (no === this.no) return; this.no = no; const K = this.K, { s } = this, F = s.film, g = s.gun.shadow, m = K.golge ? Math.min(K.golge, this.golge0) : this.golge0;
    F.ayar(K); s.hafiflet?.(K.sade, K.uz); TEKNIK.ayna.value = K.ayna; if (g.mapSize.x !== m) { g.mapSize.set(m, m); g.map?.dispose(); g.map = null; } s.r.shadowMap.autoUpdate = K.ara === 1; s.r.shadowMap.needsUpdate = true; this.boy(K.oran);
  }
  secim(no) { this.elle = no !== null; this.olc = new Olcer(2); this.kur(this.elle ? no : this.ilk); }
  kare(ms) { if (this.K.ara > 1 && this.n++ % this.K.ara === 0) this.s.r.shadowMap.needsUpdate = true; if (!this.elle && this.no < KADEME.length - 1 && this.olc.kare(ms)) { this.kur(this.no + 1); this.inince?.(this.no); return true; } return false; }
}
