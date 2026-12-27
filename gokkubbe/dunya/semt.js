/* UCTUGUN SEMTIN ADI. veri/semt.json: OpenStreetMap bina kayitlarindaki adres etiketlerinden (hazirla_semt.py), 200 m'lik hucreler. Adi bilinmeyen yerde hicbir sey yazilmaz. */
export function semtKur(v) {
  let n = 0; for (let i = 1; i < v.r.length; i += 2) n += v.r[i];
  const G = new Uint16Array(n), h = n / v.w, AD = v.ad.map((a) => { const [m, i] = a.split("|"); return m ? [m, i || ""] : [i || "", ""]; }); let p = 0; for (let i = 0; i < v.r.length; i += 2) { G.fill(v.r[i], p, p + v.r[i + 1]); p += v.r[i + 1]; }
  const yer = (x, z) => { const i = Math.floor(x / v.h) - v.x, j = Math.floor(z / v.h) - v.z; return i < 0 || j < 0 || i >= v.w || j >= h ? 0 : G[j * v.w + i]; };
  let aday = 0, sure = 0, son = 0, kal = 0, ara = 0, saat = 0; const gor = new Map();
  /* Doner: [semt, ilce] ya da null. Semtin ustunde 0,8 sn kalinca yazilir, 3,4 sn durur; iki yazi arasi en az 4 sn; ayni ad bir dakika icinde yinelenmez */
  /* YANINDAN GECILEN YAPI (oyuncunun yolladigi videodan): alcakta (700 m alti) taninan yapinin ya da koprunun 220 m yakininda adi ustte, semt altta yazar. Semtten once gelir; ayni ad bir dakika icinde yinelenmez */
  let YL = [], yapi = null; const yapilar = (L) => { YL = L; };
  const yapiBul = (x, z) => { let en = 220, a = null; for (const k of YL) { const dx = k.bx - k.ax, dz = k.bz - k.az, l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - k.ax) * dx + (z - k.az) * dz) / l)) : 0, m = Math.hypot(x - k.ax - dx * t, z - k.az - dz * t) - k.r; if (m < en) { en = m; a = k.ad; } } return a; };
  function guncelle(dt, x, z, uygun, yk = 1e9) {
    if (uygun && yk < 700 && YL.length && !(yapi && kal > 1)) { const a = yapiBul(x, z); if (a && !(saat - gor.get(a) < 60)) { gor.set(a, saat); const n = yer(x, z); yapi = [a, n ? AD[n][0] : ""]; kal = 3.4; saat += dt; return yapi; } }
    saat += dt; const n = uygun ? yer(x, z) : 0; if (n !== aday) { aday = n; sure = 0; } else sure += dt;
    if (kal > 0) { kal = uygun ? kal - dt : 0; if (kal <= 0) { kal = 0; ara = 4; yapi = null; } } else { ara -= dt; if (n && sure > .8 && ara <= 0 && !(saat - gor.get(AD[n][0]) < 60)) { son = n; yapi = null; kal = 3.4; gor.set(AD[n][0], saat); } }
    return kal > 0 ? yapi || AD[son] : null;
  }
  const bastan = () => { aday = sure = son = kal = ara = saat = 0; yapi = null; gor.clear(); };   /* yeni ucus: oncekinin adi ekranda kaliyordu */
  return { guncelle, bastan, yapilar, yapiBul, ad: (x, z) => { const a = yer(x, z); return a ? AD[a] : null; }, say: AD.length - 1 };
}
