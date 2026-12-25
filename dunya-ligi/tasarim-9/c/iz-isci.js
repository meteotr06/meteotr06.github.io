

self.onmessage = async (e) => {
  const { no, url, m, hz } = e.data;
  try { const H = await import(url), h = H.hareketKur(m, { hz }); self.postMessage({ no, hz: h.hz, oyuncu: h.oyuncu, yari: h.yari }, h.yari.flatMap((y) => [y.top.buffer, y.poz.buffer, y.sahip.buffer, y.sah.buffer, y.K.buffer])); }
  catch (x) { self.postMessage({ no, hata: String(x && x.message || x) }); }
};
