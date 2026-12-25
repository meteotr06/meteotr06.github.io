

export const yayinKipiMi = host => !/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(String(host == null ? '' : host));
export const YAYIN = (() => { try { return yayinKipiMi(location.hostname); } catch { return false; } })();


export const DISK = (() => { if (YAYIN) return false; try { return !!performance.getEntriesByType('navigation')[0]?.serverTiming?.some(t => t.name === 'dlsunucu'); } catch { return false; } })();
