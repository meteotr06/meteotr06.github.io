

export const ESIK = 20, SURE = 5000, TAVAN = 500, ISINMA = 3;
export function telSec({ tercih = null, guclu = false, telefon = false, webgl2 = true, saveData = false, azHareket = false, yavas = false } = {}) {
  if (!webgl2) return false; if (tercih === '1') return true; if (tercih === '0' || saveData) return false;
  return guclu || (telefon && !azHareket && !yavas);
}
export function olcerKur({ esik = ESIK, sure = SURE } = {}) {
  let son = null, atla = ISINMA, say = 0, top = 0, bitti = null;
  return {
    sonuc: () => bitti,
    kes() { son = null; },
     
    an(t, gizli = false) {
      if (bitti) return null; if (gizli) { son = null; return null; } const d = son === null ? null : t - son; son = t;
      if (d === null || d <= 0) return null; if (atla > 0) { atla--; return null; } say++; top += Math.min(d, TAVAN);
      if (top < sure) return null; const fps = say * 1000 / top; bitti = { fps: +fps.toFixed(1), yavas: fps < esik }; return bitti;
    }
  };
}
