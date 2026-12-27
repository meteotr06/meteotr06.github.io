import { sinir, sar, zar } from './hesap.js';
import { ISCILER, GECENLER, DOLU, KALDIRIM as KD } from '../veri/kisiler.js';
import { KAMYON as KM } from '../veri/makine.js';
const OMUZ = .28, ONGORU = .8;
export const dolu = (x, z, p = OMUZ) => DOLU.kutu.some(([a, b, c, d]) => x > a - p && x < b + p && z > c - p && z < d + p) || DOLU.yuvar.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + p);
export function kamyonaUzak(k, x, z) { const p = k.ciz(), dx = x - p.x, dz = z - p.z, c = Math.cos(p.y), s = Math.sin(p.y), u = dx * c + dz * s, w = -dx * s + dz * c, a = -KM.kasa.boy / 2, b = KM.toplamBoy + a; return Math.hypot(Math.max(a - u, 0, u - b), Math.max(Math.abs(w) - KM.en / 2, 0)); }
const yuru = k => k.durum === 'geri' || k.durum === 'gidiyor' || k.durum === 'sokakta';
class Kisi {
  constructor(v, r) { this.v = v; this.r = r; this.x = this.z = this.y = 0; this.hiz = 0; this.faz = r() * 6.28; this.durum = 'is'; this.bas = 0; this.t = r() * 5; this.el = r() * 6.28; this.fark = 0; }
  git(X, Z, hiz, dt) { const dx = X - this.x, dz = Z - this.z, u = Math.hypot(dx, dz), hed = u < .04 ? 0 : Math.min(hiz, Math.sqrt(2 * 1.4 * u) + .05); if (u >= .04) this.don(Math.atan2(dz, dx), 4.5, dt); const uy = u < .04 ? 1 : Math.max(0, Math.cos(sar(Math.atan2(dz, dx) - this.y))); this.hiz += sinir(hed * uy - this.hiz, -3 * dt, 2.2 * dt); const s = Math.min(u, this.hiz * dt); if (u > 1e-6) { this.x += dx / u * s; this.z += dz / u * s; } this.faz += s / (this.v.boy * .41) * Math.PI; return u < .06; }
  don(a, w, dt) { this.y = sar(this.y + sinir(sar(a - this.y), -w * dt, w * dt)); }
  bakis(X, Z, dt) { const a = sar(Math.atan2(Z - this.z, X - this.x) - this.y); if (Math.abs(a) > 1.2 && this.hiz < .05) this.don(this.y + a, 1.6, dt); this.bas += (sinir(a, -1.2, 1.2) - this.bas) * (1 - Math.exp(-dt * 6)); }
}
export class Kisiler {
  constructor(tohum = 41) {
    this.r = zar(tohum); this.t = 0; this.uc = null;
    this.isci = ISCILER.map(v => { const k = new Kisi(v, zar(tohum + v.yas * 7)); [k.x, k.z] = v.yer; k.y = v.bak ? Math.atan2(v.bak[1] - k.z, v.bak[0] - k.x) : 0; k.sira = 0; return k; });
    this.gecen = GECENLER.map((v, i) => { const k = new Kisi(v, zar(tohum + v.yas * 11)), yakin = i % 2 === 0, S = yakin ? KD.yakin : KD.uzak; k.yakin = yakin; k.x = S[i >> 1 & 1]; k.yon = i % 3 ? -1 : 1; k.z = k.r.arasi(KD.z0, KD.z1); k.y = k.yon * Math.PI / 2; k.durdu = 0; k.kal = 0; return k; });
  }
  adim(dt, o) {
    this.t += dt; const uc = o.dunya(o.f ? o.f.T[0] : o.kes().uc[0], 0), once = this.uc; this.uc = uc; const vx = once ? (uc[0] - once[0]) / dt : 0, vz = once ? (uc[1] - once[1]) / dt : 0, m = [o.mx ?? o.x, o.mz ?? o.z], K = o.kamyon;
    const yakin = (x, z, pay) => { let u = 1e9; for (const s of [0, .5, 1]) u = Math.min(u, Math.hypot(uc[0] + vx * ONGORU * s - x, uc[1] + vz * ONGORU * s - z)); let t = pay - u; t = Math.max(t, 3.9 - Math.hypot(m[0] - x, m[1] - z)); if (yuru(K)) t = Math.max(t, 1.5 - kamyonaUzak(K, x, z)); return t; };
    for (const k of this.isci) this.isle(k, dt, uc, yakin); for (const k of this.gecen) this.gec(k, dt, uc, K);
  }
  isle(k, dt, uc, yakin) {
    const v = k.v, t = yakin(k.x, k.z, v.pay), kac = k.durum === 'kac'; k.t += dt;
    if (t > 0) { k.fark += dt; if (!kac && k.fark > v.tepki) { k.durum = 'kac'; k.sakin = 0; } } else k.fark = Math.max(0, k.fark - dt * .5);
    if (k.durum === 'kac') { const ace = 1 + .55 * sinir(t / 1.2, 0, 1), var_ = k.git(...v.kac, v.hiz * ace, dt); if (var_) { k.bakis(...uc, dt); } else k.bas *= 1 - Math.min(1, dt * 4); k.sakin = yakin(...v.yer, v.pay + .6) > 0 ? 0 : (k.sakin || 0) + dt; if (var_ && k.sakin > 1.2 + v.yas * .03) k.durum = 'don'; return; }
    if (k.durum === 'don') { if (k.git(...v.yer, v.hiz * .85, dt)) { k.durum = 'is'; k.sira = 0; } return; }
    if (v.is === 'tasi') { const h = v.git[k.sira]; if (k.bekle > 0) { k.bekle -= dt; k.hiz = 0; k.el += dt * 2.4; return; } if (k.git(...h, v.hiz * (k.sira ? .92 : .72), dt)) { k.sira ^= 1; k.bekle = k.r.arasi(3, 7); } return; }
    k.hiz = Math.max(0, k.hiz - 3 * dt);
    if (v.is === 'kurek') { k.don(Math.atan2(v.bak[1] - k.z, v.bak[0] - k.x), 2, dt); if (k.din > 0) { k.din -= dt; k.bakis(...uc, dt); } else { k.bas *= 1 - Math.min(1, dt * 5); k.el += dt * 6.283 / 2.9; if (k.el > 6.283 * (k.don_ ||= 7 + Math.floor(k.r() * 5))) { k.el = 0; k.don_ = 0; k.din = k.r.arasi(3, 8); } } }
    else if (v.is === 'cay') { k.el += dt; const c = k.el % 11; k.yudum = c > 8.6 ? Math.sin((c - 8.6) / 2.4 * Math.PI) : 0; k.bakis(...(k.yudum > .3 ? v.bak : Math.floor(k.t / 14) % 2 ? uc : v.bak), dt); }
    else if (v.is === 'izle') { const plan = Math.floor(k.t / 9) % 4 === 3; k.plan = (k.plan || 0) + ((plan ? 1 : 0) - (k.plan || 0)) * Math.min(1, dt * 3); if (plan) k.bas *= 1 - Math.min(1, dt * 4); else k.bakis(...uc, dt); }
    else k.bakis(...uc, dt);
  }
  gec(k, dt, uc, K) {
    const v = k.v, S = k.yakin ? KD.yakin : KD.uzak, [a, b] = KD.kapi, on = k.yon > 0 ? a - .6 : b + .6, kala = (on - k.z) * k.yon;
    const dur = k.yakin && yuru(K) && K.s < 26 && kala >= -.05 && kala < 1.2, icte = k.yakin && k.z > a - .5 && k.z < b + .5; if (dur) { k.durum = 'bekle'; k.hiz = Math.max(0, k.hiz - 3 * dt); k.bakis(K.ciz().x, K.ciz().z, dt); if (kala < .05) k.hiz = 0; else { const s = Math.min(kala, k.hiz * dt); k.z += k.yon * s; k.faz += s / (v.boy * .41) * Math.PI; } return; }
    if (v.durur && !k.durdu && (k.z - b - 1.4) * k.yon > 0 && (k.z - b - 1.4) * k.yon < .5) { k.durdu = 1; k.kal = v.durur * k.r.arasi(.8, 1.3); } if (k.kal > 0) { k.kal -= dt; k.durum = 'seyret'; k.hiz = Math.max(0, k.hiz - 2.5 * dt); k.bakis(...uc, dt); return; }
    k.durum = 'yuru'; k.don(k.yon * Math.PI / 2, 3, dt); k.bas *= 1 - Math.min(1, dt * 3); k.hiz += sinir(v.hiz * (icte && yuru(K) ? 1.6 : 1) - k.hiz, -2 * dt, 1.2 * dt); const s = k.hiz * dt; k.z += k.yon * s; k.faz += s / (v.boy * .41) * Math.PI;
    if (k.yon > 0 ? k.z > KD.z1 : k.z < KD.z0) { k.yon *= -1; k.x = S[k.r() < .5 ? 0 : 1]; k.durdu = 0; k.y = k.yon * Math.PI / 2; }
  }
}
