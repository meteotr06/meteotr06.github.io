/* Dünya Ligi · tasarim-7 · SİMGELER — küçük düğme işaretleri (özgün). Saha, forma ve arma: gorsel.js */

/* ---------- simgeler ---------- */
const sv = ic => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
const dolu = ic => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ic}</svg>`;
export const IK = {
  saat: sv('<circle cx="12" cy="12" r="8.7"/><path d="M12 7v5.2l3.4 2"/>'),
  merkez: sv('<path d="M2.5 14.5c0-4.2 4.2-7 9.5-7s9.5 2.8 9.5 7"/><path d="M2.5 14.5V19c2.5 1.4 5.8 2 9.5 2s7-.6 9.5-2v-4.5c-2.5 1.4-5.8 2-9.5 2s-7-.6-9.5-2Z"/><path d="M6 8.7V3M18 8.7V3M4.5 3h3M16.5 3h3"/>'),
  kadro: sv('<path d="M8.2 3.5 4 5.8 2.6 10.3l3.1 1.2v9h12.6v-9l3.1-1.2L20 5.8l-4.2-2.3c-.6 1.6-2 2.5-3.8 2.5s-3.2-.9-3.8-2.5Z"/>'),
  taktik: sv('<circle cx="6" cy="6.5" r="2.7"/><path d="m15.5 15.5 4.5 4.5m0-4.5-4.5 4.5"/><path d="M9.5 6.5H15a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h2"/>'),
  lig: sv('<path d="M3 20h18M5 20v-6h4v6M10 20V5h4v15M15 20v-9h4v9"/>'),
  oyna: dolu('<path d="M7.5 4.2v15.6c0 .9 1 1.4 1.7.9l11-7.8c.6-.4.6-1.4 0-1.8l-11-7.8c-.7-.5-1.7 0-1.7.900Z"/>'),
  atla: dolu('<path d="M4 5.2v13.6c0 .7.8 1.1 1.4.7L13 14v4.8c0 .7.8 1.1 1.4.7l8-6.7c.5-.4.5-1.2 0-1.6l-8-6.7c-.6-.4-1.4 0-1.4.7V10L5.4 4.5C4.8 4.1 4 4.5 4 5.2Z"/>'),
  karar: dolu('<path d="M9 3.5h6A2.5 2.5 0 0 1 17.5 6v5.5a5.5 5.5 0 0 1-11 0V6A2.5 2.5 0 0 1 9 3.5Z"/><path d="M4 11.5a8 8 0 0 0 7 7.9V21h2v-1.6a8 8 0 0 0 7-7.9h-2a6 6 0 0 1-12 0H4Z"/>'),
  kutu: sv('<path d="M4 5h16v14H4z"/><path d="m4 6 8 7 8-7"/>'),
  indir: sv('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 15.5v4h15v-4"/>'),   /* 22 Ara: kariyer dosyası */
  yukle: sv('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4.5 15.5v4h15v-4"/>'),
  basin: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'),
  yonetim: sv('<path d="M4 20V9l8-5 8 5v11"/><path d="M4 20h16M9 20v-6h6v6"/>'),
  saglik: sv('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 8v8M8 12h8"/>'),
  oyuncu: sv('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'),
  tamam: sv('<path d="M5 12.5 10 17.5 19 7"/>'),
  kapat: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  sol: sv('<path d="M15 5l-7 7 7 7"/>'), sag: sv('<path d="M9 5l7 7-7 7"/>'),
  ara: sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
  transfer: sv('<path d="M4 8.5h15M15 4.5l4 4-4 4M20 15.5H5M9 11.5l-4 4 4 4"/>'),
  takas: sv('<path d="M7 4v14M3.5 14.5 7 18l3.5-3.5M17 20V6M13.5 9.5 17 6l3.5 3.5"/>'),
  sihir: sv('<path d="m4 20 11-11M14 4v3M14 11v2M9.5 8.5h2M17 8.5h3"/>'),
  geri: sv('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  ses: sv('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
  sessiz: sv('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/><path d="m16 9.5 5 5m0-5-5 5"/>'),
  top: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#f4f7f5"/><path d="M12 7.3l3.6 2.6-1.4 4.2H9.8l-1.4-4.2Z" fill="#10161c"/><path d="M12 2.6v4.7M15.6 9.9l5-1.6M14.2 14.1l3 4.2M9.8 14.1l-3 4.2M8.4 9.9l-5-1.6" stroke="#10161c" stroke-width="1.3"/></svg>',
  sari: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3.5" width="10.5" height="16" rx="1.6" fill="#ffd02e" transform="rotate(9 12 12)"/></svg>',
  kirmizi: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3.5" width="10.5" height="16" rx="1.6" fill="#f2453d" transform="rotate(9 12 12)"/></svg>',
  degis: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4v14M4 14.5 7.5 18l3.5-3.5" stroke="#ff6a60"/><path d="M16.5 20V6M13 9.5 16.5 6 20 9.5" stroke="#43d98a"/></svg>',
  sakat: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="#f2453d"/><path d="M12 7.5v9M7.5 12h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
  duduk: sv('<path d="M3 9.5h10.5l2-2.5H20v5.2a6.3 6.3 0 1 1-11.6 3.4"/><circle cx="9.5" cy="15" r="2"/>'),
  eldiven: sv('<path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11m0-1.5V4.8a1.5 1.5 0 0 1 3 0V10m0-.5V6a1.5 1.5 0 0 1 3 0v6m0-1.5a1.5 1.5 0 0 1 3 0V15a6.5 6.5 0 0 1-6.5 6.5h-.8a6 6 0 0 1-5-2.7l-2.3-3.5a1.6 1.6 0 0 1 2.6-1.8L7 14"/>'),
  sut: sv('<circle cx="6.5" cy="17.5" r="3"/><path d="M9.2 15 19.5 5M14.5 5h5v5"/>'),
  korner: sv('<path d="M5 21V3"/><path d="M5 4h10.5l-3 3.5 3 3.5H5" fill="currentColor"/>'),
};
