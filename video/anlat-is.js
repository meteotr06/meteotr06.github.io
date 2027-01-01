// Anlatım parçalarının hesabı; ekran ve mikrofon anlat.js içinde.
// Anlatım parçası: { d: kayıt dosyası, ses: AudioBuffer, bas: ekrandaki yeri, ic: kaydın kaçıncı saniyesinden, sure }
const yuv = (x) => Math.round(x * 1000) / 1000;
// Yeni kayıt altındaki eskiyi siler; eskinin dışarıda kalan başı ve sonu durur.
export function ustuste(L, y) { const b = y.bas, s = y.bas + y.sure, C = []; for (const x of L) { const xs = x.bas + x.sure; if (xs <= b + .001 || x.bas >= s - .001) { C.push(x); continue; } if (b - x.bas >= .2) C.push({ ...x, sure: yuv(b - x.bas) }); if (xs - s >= .2) C.push({ ...x, bas: yuv(s), ic: yuv(x.ic + s - x.bas), sure: yuv(xs - s) }); } C.push(y); return C.sort((p, q) => p.bas - q.bas); }
// Anlatım sürerken öbür sesin kısılacağı aralıklar; arası 0,6 sn'den az olanlar birleşir, ses inip çıkmaz.
export function kisik(L, T) { const A = []; for (const x of [...L].sort((p, q) => p.bas - q.bas)) { const b = Math.max(0, x.bas), s = Math.min(T, x.bas + x.sure); if (s - b < .05) continue; const o = A[A.length - 1]; if (o && b - o[1] < .6) o[1] = Math.max(o[1], s); else A.push([b, s]); } return A; }
export const anlOku = (o) => Array.isArray(o) ? o.filter((x) => x && x.bas >= 0 && x.ic >= 0 && x.sure > .05 && x.boy > 0) : [];

