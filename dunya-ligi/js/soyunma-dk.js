 
import { oynayanlar } from './mac-oynayan.js?v=115173675145253';
export const dkHarita = (m, taraf) => { const d = m && m[taraf + 'Dakika']; if (d && typeof d === 'object') return d; const o = {}; for (const id of oynayanlar(m, taraf) || []) o[id] = 90; return o; };
