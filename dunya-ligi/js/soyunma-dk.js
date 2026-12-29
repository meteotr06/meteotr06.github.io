 
import { oynayanlar } from './mac-oynayan.js?v=17805863106944';
export const dkHarita = (m, taraf) => { const d = m && m[taraf + 'Dakika']; if (d && typeof d === 'object') return d; const o = {}; for (const id of oynayanlar(m, taraf) || []) o[id] = 90; return o; };
