/* AKROBASIYI KOLAY YAPTIRAN KATMAN: ucagi degil yalniz hangi hareketin isteyecegini secer (ucus hareket.js ve fizigin isi).
   1) oneri: durumuna uyan, SU AN yapilabilen hareket (kisa R ya da telefonda dugmeye dokun)  2) yone cek (telefon) / iki kez bas (klavye)  3) sira: hareket surerken istenen ardina eklenir  4) seri: ard arda bitenler sayilir */
export const YONLER = ["tonoSag", "donSag", "dalis", "donSol", "tonoSol", "fren", "halka", "yukari"];   /* 0 derece = sag, saat yonunde */
/* menudeki kisa aciklama: yalniz olcumde ise yarayan harekete yazilir */
export const FAYDA = { dalis: "füzeden kaç", donSag: "füzeden kaç", donSol: "füzeden kaç", tam: "füzeden kaç", yavas: "arkandaki geçsin", fren: "arkandaki geçsin", kestirme: "uzaktakine yetiş", sarkan: "arkasına geç", makas: "öne fırlat", capraz: "az hızla geri dön", zikzak: "nişanını boz", kuba: "ters yöne", sandel: "dönerken yüksel", burun: "hızın düşer", kobra: "hızın düşer", jdon: "dar yerde geri dön" };
export const CIFT = { KeyA: "tonoSol", KeyD: "tonoSag", KeyS: "halka", KeyW: "dalis", KeyQ: "ficiSol", KeyE: "ficiSag" };
export function akroKur(HAREKET) {
  const sira = []; let once = { k: "", bas: -9, bir: -9, kisa: false }, seri = 0, sonT = -9, say = 0, sonAd = "", onAd = "", onT = -9;
  const olur = (k, u, boy) => !HAREKET.neden(k, u, boy);
  /* s: { u, boy, gelen: fuzenin sag/sol yani (null: yok), ark: dusman arkada ve yakin, ustte: dusman yukarida, V } -> [ad, neden] */
  function oneri(s) {
    const L = []; if (s.gelen !== null && s.gelen !== undefined) L.push(["dalis", "füzeden kaç"], [s.gelen > 0 ? "donSag" : "donSol", "füzeden kaç"]); else if (s.ark) L.push(["yavas", "arkandaki geçsin"], ["fren", "arkandaki geçsin"], [s.yan > 0 ? "donSag" : "donSol", "arkandakinden kaç"]);
    else if (s.kapan) L.push(["yoyo", "önüne düşme"]); else if (s.savas && s.geride) L.push([s.ustte ? "yukari" : "donSag", "düşmana dön"]);
    const G = ["halka", "ficiSag", "yukari", "tonoSag", "bicak", "dikey", "tonoSol"]; for (let i = 0; i < G.length; i++) { const k = G[i]; if (k !== sonAd) L.push([k, ""]); } if (s.boy > 1800) L.splice(L.length - 5, 0, ["dalis", ""]);
    for (const x of L) if (HAREKET.LISTE[x[0]] && olur(x[0], s.u, s.boy)) return x; return null;
  }
  return { sira, get seri() { return seri; }, get son() { return sonAd; },
    /* oneri titremesin: yapilabildigi surece en az 2,5 sn ayni ad durur; tehlike hemen degistirir */
    sec(t, s) { const y = oneri(s); if (!y) { onAd = ""; return null; } if (onAd && !y[1] && t - onT < 2.5 && olur(onAd, s.u, s.boy) && onAd !== sonAd) return [onAd, ""]; if (y[0] !== onAd) { onAd = y[0]; onT = t; } return y; },
    /* iki kisa vurus: ucmak icin basili tutanin ve seyrek duzeltenin tusu hareket sayilmaz */
    basti(kod, t) { const h = once.k === kod && once.kisa && t - once.bir < .16 ? CIFT[kod] || null : null; once = { k: kod, bas: t, bir: -9, kisa: false }; return h; }, birakti(kod, t) { if (once.k === kod) { once.bir = t; once.kisa = t - once.bas < .15; } },
    yon(dx, dy) { return YONLER[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]; },
    ekle(ad) { if (sira.length < 3) { sira.push(ad); return true; } return false; }, temizle() { sira.length = 0; }, bastan() { sira.length = 0; seri = say = 0; sonT = -9; sonAd = onAd = ""; },
    /* n: KD.harSay (tamamlanan), ad: son biten. Doner: seri buyuduyse yeni sayi */
    adim(t, n, ad) { if (n <= say) { say = n; return 0; } say = n; seri = t - sonT < 14 && ad !== sonAd ? seri + 1 : 1; sonT = t; sonAd = ad; return seri > 1 ? seri : 0; } };
}
