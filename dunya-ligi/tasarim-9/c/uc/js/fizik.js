


export const KUTLE = 0.43, R = 0.11, G = 9.81, RO = 1.2, NU = 1.5e-5, DT = 1 / 480;
export const KALE = { yari: 3.66, ust: 2.44, direk: 0.06, z: 0.06, derinUst: 1.5, derinAlt: 2.1 };
export const DEVIR = Math.PI * 2;                               
const ALAN = Math.PI * R * R, KOL = 1.5;                        
const CIM = { surtunme: 0.45, yuvarlanma: 0.95 };               
const DONUS_DIRENC = 0.4, DONUS_SONUM = 8;                      
const PANO = { z: -5.6, ust: 0.95 };

const kis = (x, a, b) => (x < a ? a : x > b ? b : x);

 
export function direnc(v, sp) { const t = kis((v - 6) / 6, 0, 1); return 0.5 - 0.3 * t * t * (3 - 2 * t) + DONUS_DIRENC * Math.min(sp, 0.5); }



export function falsoKat(v, sp) {
  const Re = kis(v * 2 * R / NU, 130000, 290000), s = Math.min(sp, 0.5);
  return Math.max(0, 0.35 * (1 - Math.exp(-0.0000239 * Re * s)) - 12150 * Math.exp(-0.0000822 * Re) * s * (1 - Math.exp(-0.000142 * Re * s)));
}

 
const TABLO = [[1.9, 1], [4, 23.1 / 26], [10.5, 18.5 / 26], [16.2, 11.2 / 26]];
export function falsoHizi(devir) {
  const d = Math.abs(devir); if (d <= TABLO[0][0]) return 1;
  for (let i = 1; i < TABLO.length; i++) if (d <= TABLO[i][0]) { const [a, b] = [TABLO[i - 1], TABLO[i]]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); }
  return TABLO[3][1];
}

export const yeniTop = (x, z, y = R) => ({ p: [x, y, z], v: [0, 0, 0], w: [0, 0, 0], q: [0, 0, 0, 1], t: 0, yerde: y <= R + 1e-6, agizda: false, icerde: false, gol: false, bitti: '' });

function ivme(v, w, a) {
  const V = Math.hypot(v[0], v[1], v[2]); a[0] = 0; a[1] = -G; a[2] = 0; if (V < 0.05) return a;
  const W = Math.hypot(w[0], w[1], w[2]), sp = R * W / V, kd = 0.5 * RO * ALAN * direnc(V, sp) * V / KUTLE;
  a[0] -= kd * v[0]; a[1] -= kd * v[1]; a[2] -= kd * v[2];
  if (W > 0.5) {
    const km = 0.5 * RO * ALAN * falsoKat(V, sp) * V / (W * KUTLE);
    a[0] += km * (w[1] * v[2] - w[2] * v[1]); a[1] += km * (w[2] * v[0] - w[0] * v[2]); a[2] += km * (w[0] * v[1] - w[1] * v[0]);
  }
  return a;
}
const A1 = [0, 0, 0], A2 = [0, 0, 0], VM = [0, 0, 0];

 
export function carp(top, n, esneklik, surtunme, u = null) {
  const v = top.v, w = top.w, rx = v[0] - (u ? u[0] : 0), ry = v[1] - (u ? u[1] : 0), rz = v[2] - (u ? u[2] : 0), vn = rx * n[0] + ry * n[1] + rz * n[2];
  if (vn >= 0) return 0;
  const jn = -(1 + esneklik) * vn;
   
  let kx = rx - vn * n[0] - R * (w[1] * n[2] - w[2] * n[1]), ky = ry - vn * n[1] - R * (w[2] * n[0] - w[0] * n[2]), kz = rz - vn * n[2] - R * (w[0] * n[1] - w[1] * n[0]);
  const k = Math.hypot(kx, ky, kz); let jx = 0, jy = 0, jz = 0;
  if (k > 1e-6) { const jt = Math.min(surtunme * jn, k / (1 + KOL)); jx = -kx / k * jt; jy = -ky / k * jt; jz = -kz / k * jt; }
  v[0] += jn * n[0] + jx; v[1] += jn * n[1] + jy; v[2] += jn * n[2] + jz;
  const c = KOL / R;                                            
  w[0] -= c * (n[1] * jz - n[2] * jy); w[1] -= c * (n[2] * jx - n[0] * jz); w[2] -= c * (n[0] * jy - n[1] * jx);
  return -vn;
}

 
const N = [0, 0, 0];
export function cubuk(top, a, b, r, esneklik, surtunme, u = null) {
  const p = top.p, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = dx * dx + dy * dy + dz * dz, t = L ? kis(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / L, 0, 1) : 0;
  const x = p[0] - a[0] - dx * t, y = p[1] - a[1] - dy * t, z = p[2] - a[2] - dz * t, d = Math.hypot(x, y, z), s = r + R; if (d >= s || d < 1e-9) return 0;
  N[0] = x / d; N[1] = y / d; N[2] = z / d; p[0] += N[0] * (s - d); p[1] += N[1] * (s - d); p[2] += N[2] * (s - d);
  return carp(top, N, esneklik, surtunme, u);
}
const DX = KALE.yari + KALE.direk, DY = KALE.ust + KALE.direk;
export const DIREKLER = [['direk', [-DX, 0, KALE.z], [-DX, DY, KALE.z]], ['direk', [DX, 0, KALE.z], [DX, DY, KALE.z]], ['üst direk', [-DX, DY, KALE.z], [DX, DY, KALE.z]]];

 
function ag(top, d, nx, ny, nz, dt) {
  const v = top.v, vn = v[0] * nx + v[1] * ny + v[2] * nz, gidis = vn < 0;
  const f = (gidis ? 95 * d - 4.2 * vn : 9 * d) / KUTLE;        
  v[0] += f * nx * dt; v[1] += f * ny * dt; v[2] += f * nz * dt;
  const s = Math.exp(-3.5 * dt); for (let i = 0; i < 3; i++) { const g = v[i]; v[i] = g * s; top.w[i] *= s; }
  return gidis ? -vn : 0;
}
export const arkaAg = (y) => -(KALE.derinAlt + (KALE.derinUst - KALE.derinAlt) * kis(y / KALE.ust, 0, 1));

 
export function adim(top, ortam = null, olay = null, dt = DT) {
  const p = top.p, v = top.v, w = top.w, z0 = p[2];
  if (top.yerde) {
    const V = Math.hypot(v[0], v[2]), kx = v[0] + R * w[2], kz = v[2] - R * w[0], k = Math.hypot(kx, kz);
    if (k > 0.02) { const jt = Math.min(CIM.surtunme * G * dt, k / (1 + KOL)), jx = -kx / k * jt, jz = -kz / k * jt; v[0] += jx; v[2] += jz; w[0] -= KOL / R * jz; w[2] += KOL / R * jx; }
    if (V > 0) { const f = Math.max(0, 1 - (CIM.yuvarlanma + 0.5 * RO * ALAN * direnc(V, 0) * V * V / KUTLE) * dt / V); v[0] *= f; v[2] *= f; w[0] *= f; w[2] *= f; }
    w[1] *= Math.exp(-1.2 * dt); v[1] = 0; p[0] += v[0] * dt; p[2] += v[2] * dt; p[1] = R;
  } else {
    ivme(v, w, A1); VM[0] = v[0] + A1[0] * dt / 2; VM[1] = v[1] + A1[1] * dt / 2; VM[2] = v[2] + A1[2] * dt / 2; ivme(VM, w, A2);
    for (let i = 0; i < 3; i++) { p[i] += VM[i] * dt; v[i] += A2[i] * dt; w[i] *= 1 - dt / DONUS_SONUM; }
    if (p[1] < R && v[1] < 0) {
      const vn = -v[1]; p[1] = R; N[0] = 0; N[1] = 1; N[2] = 0;
      if (vn > 0.45) { carp(top, N, kis(0.66 - 0.012 * vn, 0.4, 0.66), CIM.surtunme); if (olay) olay('sekme', vn); } else { v[1] = 0; top.yerde = true; }
    }
  }
  top.t += dt;
   
  if (z0 < 0.6 && z0 > -0.6 && !top.icerde) for (const [ad, a, b] of DIREKLER) { const h = cubuk(top, a, b, KALE.direk, 0.72, 0.2); if (h) { if (top.p[1] > R) top.yerde = false; if (olay) olay(ad, h); } }
   
  if (z0 >= KALE.z && p[2] < KALE.z) top.agizda = Math.abs(p[0]) < KALE.yari && p[1] < KALE.ust; else if (p[2] >= KALE.z) top.agizda = false;
  if (top.agizda && !top.gol && p[2] < -R) { top.gol = true; top.icerde = true; if (olay) olay('gol', Math.hypot(v[0], v[1], v[2])); }
   
  if (p[2] < 0 && p[2] > -3.5) {
    if (top.icerde) {
      const eg = (KALE.derinAlt - KALE.derinUst) / KALE.ust, b = Math.hypot(1, eg), d = (arkaAg(p[1]) - (p[2] - R)) / b; let h = 0;
      if (d > 0) h = ag(top, d, 0, -eg / b, 1 / b, dt);
      const yx = Math.abs(p[0]) + R - DX; if (yx > 0) h = Math.max(h, ag(top, yx, -Math.sign(p[0]), 0, 0, dt));
      const yy = p[1] + R - (DY - 0.02); if (yy > 0) h = Math.max(h, ag(top, yy, 0, -1, 0, dt));
      if (top.yerde && (v[1] > 0.3)) top.yerde = false;
      if (h > 1 && !top.agaDegdi) { top.agaDegdi = true; if (olay) olay('ağ', h); }
    } else if (!top.agizda) {
      const yan = DX - (Math.abs(p[0]) - R), alt = arkaAg(p[1]);   
      if (p[2] + R < alt) top.arkada = true;                   
      if (top.arkada && Math.abs(p[0]) < DX && p[1] < DY) { const eg = (KALE.derinAlt - KALE.derinUst) / KALE.ust, b = Math.hypot(1, eg), d = (p[2] + R - alt) / b; if (d > 0) { const h = ag(top, d, 0, eg / b, -1 / b, dt); if (top.yerde && v[1] > 0.3) top.yerde = false; if (h > 1 && !top.agaDegdi) { top.agaDegdi = true; if (olay) olay('yan ağ', h); } } }
      if (yan > 0 && p[1] < DY && p[2] > alt) {
        if (Math.abs(p[0]) > KALE.yari - 0.4) { const h = ag(top, yan, Math.sign(p[0]), 0, 0, dt); if (h > 1 && !top.agaDegdi) { top.agaDegdi = true; if (olay) olay('yan ağ', h); } }
      }
      const cati = DY + R - p[1]; if (cati > 0 && cati < 0.6 && Math.abs(p[0]) < DX && p[2] > -KALE.derinUst && p[1] > DY - 0.35) { const h = ag(top, cati, 0, 1, 0, dt); if (h > 1 && !top.agaDegdi) { top.agaDegdi = true; if (olay) olay('kalenin üstü', h); } }
    }
  }
   
  if (p[2] - R < PANO.z && z0 - R >= PANO.z && p[1] < PANO.ust + R) { p[2] = PANO.z + R; N[0] = 0; N[1] = 0; N[2] = 1; const h = carp(top, N, 0.45, 0.3); if (olay) olay('levha', h); }
   
  if (ortam && ortam.govdeler) for (const g of ortam.govdeler) { const h = cubuk(top, g.a, g.b, g.r, g.e, g.mu, g.u); if (h) { if (v[1] > 0.3 || p[1] > R + 0.02) top.yerde = false; if (olay) olay('gövde', h, g.kim, g); } }
  return top;
}

 
export function dondur(top, dt) {
  const w = top.w, W = Math.hypot(w[0], w[1], w[2]); if (W < 1e-4) return;
  const s = Math.sin(W * dt / 2) / W, c = Math.cos(W * dt / 2), x = w[0] * s, y = w[1] * s, z = w[2] * s, q = top.q, [a, b, d, e] = q;
  q[0] = c * a + x * e + y * d - z * b; q[1] = c * b - x * d + y * e + z * a; q[2] = c * d + x * b - y * a + z * e; q[3] = c * e - x * a - y * b - z * d;
  const n = 1 / Math.hypot(q[0], q[1], q[2], q[3]); for (let i = 0; i < 4; i++) q[i] *= n;
}



export function kalkis(hiz, yon, dik, yan = 0, geri = 0) {
  const c = Math.cos(dik), s = Math.sin(yon), k = Math.cos(yon);
  return { v: [hiz * c * s, hiz * Math.sin(dik), -hiz * c * k], w: [k * geri * DEVIR, -yan * DEVIR, s * geri * DEVIR] };
}

 
export function vur(top, k) { for (let i = 0; i < 3; i++) { top.v[i] = k.v[i]; top.w[i] = k.w[i]; } top.t = 0; top.yerde = Math.abs(k.v[1]) < 0.35 && top.p[1] <= R + 1e-6; if (top.yerde) top.v[1] = 0; top.agizda = false; top.icerde = false; top.gol = false; top.agaDegdi = false; top.arkada = false; return top; }

 
const U = yeniTop(0, 0);
export function gecis(bas, k, zd = 0, enCok = 4) {
  const p = U.p, v = U.v, w = U.w; for (let i = 0; i < 3; i++) { p[i] = bas[i]; v[i] = k.v[i]; w[i] = k.w[i]; }
  const dt = DT; let t = 0;
  while (t < enCok) {
    const x = p[0], y = p[1], z = p[2];
    ivme(v, w, A1); VM[0] = v[0] + A1[0] * dt / 2; VM[1] = v[1] + A1[1] * dt / 2; VM[2] = v[2] + A1[2] * dt / 2; ivme(VM, w, A2);
    for (let i = 0; i < 3; i++) { p[i] += VM[i] * dt; v[i] += A2[i] * dt; w[i] *= 1 - dt / DONUS_SONUM; }
    t += dt;
    if (p[2] <= zd) { const f = (z - zd) / (z - p[2]); return { x: x + (p[0] - x) * f, y: y + (p[1] - y) * f, t: t - dt * (1 - f), v: Math.hypot(v[0], v[1], v[2]) }; }
    if (v[2] > -0.5) break;
  }
  return null;
}

 
export function hedefeVur(bas, hedef, hiz, yan = 0, geri = 1.9) {
  const D = bas[2], dx = hedef.x - bas[0], uz = Math.hypot(dx, D); let yon = Math.atan2(dx, D), dik = kis(Math.atan2(hedef.y - bas[1], uz) + 0.5 * G * uz / (hiz * hiz), 0, 0.7), son = null, iyi = null, fark = 1e9;
  for (let i = 0; i < 14; i++) {
    son = gecis(bas, kalkis(hiz, yon, dik, yan, geri)); if (!son) { dik = Math.min(dik + 0.12, 0.75); if (dik >= 0.75) break; continue; }
    const ex = hedef.x - son.x, ey = hedef.y - son.y, e = Math.hypot(ex, ey); if (e < fark) { fark = e; iyi = { yon, dik, t: son.t, x: son.x, y: son.y, v: son.v }; } if (e < 0.004) break;
    yon += ex * Math.cos(yon) / uz; dik = kis(dik + ey / uz * (dik > 0.5 ? 0.6 : 0.95), 0, 0.75);
  }
  return iyi ? { ...iyi, fark, hiz, yan, geri } : { yon, dik, t: 0, x: hedef.x, y: 0, v: 0, fark: 99, hiz, yan, geri };
}
