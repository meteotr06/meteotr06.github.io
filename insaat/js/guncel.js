import { SURUM } from './surum.js';
const $ = i => document.getElementById(i);
export async function guncelKur(kaydet) {
  $('surum').textContent = 'Sürüm ' + SURUM; const d = $('b-denetle'), not = m => { $('g-not').textContent = m; };
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) { d.hidden = true; return; }
  let k, istendi = false, son = 0; let ilk = !navigator.serviceWorker.controller;
  const hazir = () => { if (!k.waiting || !navigator.serviceWorker.controller) return false; $('yeni').hidden = false; not('Yeni sürüm hazır.'); return true; };
  const izle = w => w && (kurulu => w.addEventListener('statechange', () => { if (w.state === 'installed') { kurulu = true; hazir() || ilk && not('İnternetsiz de açılır.'); ilk = false; } if (w.state === 'redundant' && !istendi && !kurulu) { iner.hidden = true; not('İndirme yarım kaldı. Eldeki sürüm çalışıyor.'); } }))(w.state === 'installed' || w.state === 'activated');
  let sus = 0; const iner = $('iner'); navigator.serviceWorker.addEventListener('message', e => { const v = e.data && e.data.inen; if (typeof v !== 'number') return; const p = Math.floor(v * 100); clearTimeout(sus); if (!ilk) { if (v < 1) not('Yeni sürüm iniyor, %' + p); return; } sus = setTimeout(() => { iner.hidden = true; }, 9e4);   iner.hidden = false; iner.textContent = v < 1 ? 'İnternetsiz oynamak için iniyor, %' + p : 'Artık internetsiz de açılır.'; if (v >= 1) setTimeout(() => { iner.hidden = true; }, 4000); });
  navigator.serviceWorker.startMessages && navigator.serviceWorker.startMessages();
  try { k = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch { d.hidden = true; return; }
  k.addEventListener('updatefound', () => izle(k.installing)); izle(k.installing); hazir();
  const ara = async elle => { if (!elle && Date.now() - son < 6e5) return; son = Date.now(); if (elle) not('Bakılıyor…'); try { try { await k.update(); } catch { k = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); izle(k.installing); }   if (elle && !hazir()) not(k.installing ? 'Yeni sürüm iniyor…' : 'En yeni sürüm bu.'); } catch { if (elle) not('Bağlantı yok. Eldeki sürüm çalışıyor.'); } };
  d.onclick = () => ara(true); $('b-guncelle').onclick = () => { if (!k.waiting) return; istendi = true; kaydet(); k.waiting.postMessage('gec'); }; $('b-sonra').onclick = () => { $('yeni').hidden = true; };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (istendi) location.reload(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) ara(false); }); addEventListener('online', () => ara(false));
}
