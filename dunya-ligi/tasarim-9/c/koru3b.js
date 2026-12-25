

export const KORU = { pencere: 45, dinlen: 15, dus: 38, birak: 62, uzun: 400, uzunSay: 8, kat: [1, .8, .64, .5] };
export function koruKur() {
  let b = 0, n = 0, top = 0, bos = KORU.dinlen, uzun = 0;
  return { basamak: () => b, oran: () => KORU.kat[b],
     
    kare(ms) {
      if (ms > KORU.uzun) { if (++uzun < KORU.uzunSay) return ''; uzun = 0; return 'birak'; } uzun = 0;
      if (bos > 0) { bos--; return ''; } top += ms; if (++n < KORU.pencere) return ''; const o = top / n; n = top = 0;
      if (o > KORU.dus && b < KORU.kat.length - 1) { b++; bos = KORU.dinlen; return 'dusur'; } return o > KORU.birak ? 'birak' : '';
    } };
}
