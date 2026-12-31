// Ağır ses işleri ayrı iş parçacığında yürür; ekran donmaz. Mesaj: { no, ad, K } → { no, K, sonuc } ya da { no, hata }.
import { yap } from './ses-is.js';
onmessage = (e) => { const { no, ad, K } = e.data; try { const sonuc = yap(ad, K); postMessage({ no, K, sonuc }, K.map((a) => a.buffer)); } catch (h) { postMessage({ no, hata: String(h) }); } };
