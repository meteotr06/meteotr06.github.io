/* UCTUGUN SEMTIN ADI. veri/semt.json: OpenStreetMap bina kayitlarindaki adres etiketlerinden (hazirla_semt.py), 200 m'lik hucreler. Adi bilinmeyen yerde hicbir sey yazilmaz. */
export function semtKur(v) {
  let n = 0; for (let i = 1; i < v.r.length; i += 2) n += v.r[i];
  const G = new Uint16Array(n), h = n / v.w, AD = v.ad.map((a) => { const [m, i] = a.split("|"); return m ? [m, i || ""] : [i || "", ""]; }); let p = 0; for (let i = 0; i < v.r.length; i += 2) { G.fill(v.r[i], p, p + v.r[i + 1]); p += v.r[i + 1]; }
  const yer = (x, z) => { const i = Math.floor(x / v.h) - v.x, j = Math.floor(z / v.h) - v.z; return i < 0 || j < 0 || i >= v.w || j >= h ? 0 : G[j * v.w + i]; };
  let aday = 0, sure = 0, son = 0, kal = 0, ara = 0, saat = 0; const gor = new Map();
  /* Doner: [semt, ilce] ya da null. Semtin ustunde 0,8 sn kalinca yazilir, 3,4 sn durur; iki yazi arasi en az 4 sn; ayni ad bir dakika icinde yinelenmez */
  function guncelle(dt, x, z, uygun) {
    saat += dt; const n = uygun ? yer(x, z) : 0; if (n !== aday) { aday = n; sure = 0; } else sure += dt;
    if (kal > 0) { kal = uygun ? kal - dt : 0; if (kal <= 0) { kal = 0; ara = 4; } } else { ara -= dt; if (n && sure > .8 && ara <= 0 && !(saat - gor.get(AD[n][0]) < 60)) { son = n; kal = 3.4; gor.set(AD[n][0], saat); } }
    return kal > 0 ? AD[son] : null;
  }
  const bastan = () => { aday = sure = son = kal = ara = saat = 0; gor.clear(); };   /* yeni ucus: oncekinin adi ekranda kaliyordu */
  return { guncelle, bastan, ad: (x, z) => { const a = yer(x, z); return a ? AD[a] : null; }, say: AD.length - 1 };
}
