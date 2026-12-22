/* MAÇ SIRASINDA KARAR — canlı ekrandaki şerit (geri çekil / planda kal / yüklen) ve oyuncu değiştirme sayfası. Bütün sayılar motorun kendi hesabıdır (motor-asil.js mudahale) */
import { S, esc, kisaAd } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { $, $$, E, EY, dil, etkin, foto, sayfaAc, sayfaKapat, titre } from './ekran.js';

const yz = v => { const n = Math.round((v - 1) * 1000) / 10; return n ? `${n > 0 ? '+' : '−'}%${String(Math.abs(Math.abs(n) >= 10 ? Math.round(n) : n)).replace('.', ',')}` : 'aynı'; };
const etkiYaz = ([a, b]) => `Gol beklentimiz <b class="${a > 1.0005 ? 'iyi' : a < .9995 ? 'kotu' : ''}">${yz(a)}</b>, rakibin <b class="${b < .9995 ? 'iyi' : b > 1.0005 ? 'kotu' : ''}">${yz(b)}</b>`;
function cumle(d) {
  const c = S.canli, [x, y] = M.skorAn(c, c.t), f = c.ev === S.biz ? x - y : y - x, dk = c.t < c.b1 ? Math.min(45, c.t + 1) : 45 + c.t - c.b1 + 1, sr = d.saha.filter(s => s.sari && !s.yok);
  if (d.tempo !== 'dengeli') return etkiYaz(M.TEMPOLAR[d.tempo].kat);
  if (f < 0 && dk >= 60) return `Geridesin. Yüklenirsen: ${etkiYaz(M.TEMPOLAR.hucum.kat)}`;
  if (f > 0 && dk >= 70) return `Öndesin. Geri çekilirsen: ${etkiYaz(M.TEMPOLAR.savunma.kat)}`;
  if (sr.length) return `${sr.slice(0, 2).map(s => esc(kisaAd(s.p.ad))).join(' ve ')}${sr.length > 2 ? ` ve ${sr.length - 2} oyuncu daha` : ''} sarı kartlı`;
  return 'Maç önündeki planla oynuyoruz';
}
const ic = d => `<div class="ikili" role="group" aria-label="Oyun">${Object.entries(M.TEMPOLAR).map(([k, v]) => `<button data-e="tempo:${k}" aria-pressed="${d.tempo === k}">${v.ad}</button>`).join('')}</div>
  <button class="dgs" data-e="degistir" ${d.hak ? '' : 'disabled'}><span class="gi">${IK.degis}</span><b>Oyuncu değiştir</b><em>${d.hak ? `${d.hak} hak` : 'hak bitti'}</em></button><p>${cumle(d)}</p>`;
export function seritKur() { const d = M.mudahale?.durum(); return d ? `<section class="pano mdh" id="mdh" aria-label="Maç kararları">${ic(d)}</section>` : ''; }
const tazele = () => { const el = $('#mdh'), d = M.mudahale?.durum(); if (el && d) el.innerHTML = ic(d); };
E.seritTazele = yeni => { if (yeni.some(o => ['gol', 'sari', 'kirmizi', 'degisiklik', 'sakat', 'devre'].includes(o.tip)) || [59, 69].includes(S.canli.t - S.canli.b1 + 45)) tazele(); };
EY.tempo = k => { const d = M.mudahale.durum(); if (!d || d.tempo === k) return; titre(14); const r = M.mudahale.uygula({ eylem: k }); if (r.oldu) E.kararSonrasi(); tazele(); };

/* ---------- oyuncu değiştirme: çıkan → giren → motorun hesapladığı etki → onay ---------- */
let sec = { c: null, g: null }, etki = null;
const satir = (s, e, ek, sag) => `<button data-e="${e}">${foto(s.p)}<span><b lang="${dil(s.p)}">${esc(s.p.ad)}</b><small>${ek}</small></span><strong>${sag}</strong></button>`;
function ciz() {
  const d = M.mudahale.durum(); if (!d) { sayfaKapat(); return; }
  const cs = sec.c !== null ? d.saha[sec.c] : null, Y = cs ? d.yedek(sec.c) : [], gs = Y.find(x => x.p.id === sec.g), bos = !d.hak ? 'Beş değişiklik hakkı da kullanıldı.' : !d.pencere && d.dk !== 'Devre arası' ? 'Üç duraklama hakkı da kullanıldı.' : '';
  const govde = bos ? `<p class="dg-n">${bos}</p>` : !cs ? `<h3>Kim çıksın?</h3><div class="oy-l">${d.saha.filter(s => s.p && !s.yok).map(s => satir(s, 'dgcik:' + s.i, `${s.slot}${s.sari ? ' · sarı kartlı' : ''}${s.yeni ? ' · sonradan girdi' : ''}`, etkin(s))).join('')}</div>`
    : !gs ? `<div class="oy-l dg-sec">${satir(cs, 'dgcik:', `${cs.slot} · çıkıyor`, etkin(cs))}</div><h3>Kim girsin?</h3><div class="oy-l">${Y.length ? Y.map(s => { const f = etkin(s) - etkin(cs); return satir(s, 'dggir:' + s.p.id, `${s.p.mevki}${s.k < .995 ? ` · ${cs.slot} onun yeri değil` : ''}`, `${etkin(s)}<small class="${f > 0 ? 'iyi' : f < 0 ? 'kotu' : ''}">${f > 0 ? '+' : f < 0 ? '−' : '±'}${Math.abs(f)}</small>`); }).join('') : '<p class="dg-n">Bu yere girebilecek yedek yok.</p>'}</div>`
      : `<div class="oy-l dg-sec">${satir(cs, 'dgcik:', `${cs.slot} · çıkıyor`, etkin(cs))}${satir(gs, 'dggir:', `${gs.p.mevki} · giriyor`, etkin(gs))}</div><p class="dg-e">${etki.oldu ? etkiYaz(etki.etki) : `Yapılamıyor: ${esc(etki.neden)}.`}</p><button class="hap" data-e="dgyap" ${etki.oldu ? '' : 'disabled'}>Değişikliği yap</button>`;
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><small>${d.dk}</small><h2>Oyuncu değiştir</h2><p>${d.hak} oyuncu, ${d.pencere} duraklama hakkın kaldı</p></div><div class="sy-ic dg">${govde}
    <button class="dg-oto" data-e="dgoto" role="switch" aria-checked="${d.oto}"><span><b>Yardımcı antrenör de değiştirsin</b><small>${d.oto ? 'Senin yapmadığın değişiklikleri o yapar' : 'Sakatlık dışında yalnız sen değiştirirsin'}</small></span><i></i></button></div>`, 'degis');
}
EY.degistir = () => { sec = { c: null, g: null }; etki = null; ciz(); };
EY.dgcik = i => { sec = { c: i === '' ? null : +i, g: null }; ciz(); };
EY.dggir = id => { sec.g = id || null; etki = id ? M.mudahale.dene(emir()) : null; ciz(); };
const emir = () => ({ eylem: 'degisiklik', cikanId: M.mudahale.durum().saha[sec.c].p.id, girenId: sec.g });
EY.dgyap = () => { const r = M.mudahale.uygula(emir()); if (!r.oldu) { etki = r; ciz(); return; } titre(20); sayfaKapat(); E.kararSonrasi(); tazele(); };
EY.dgoto = () => { const d = M.mudahale.durum(); if (M.mudahale.uygula({ eylem: 'otomatik', ac: !d.oto }).oldu) { E.kararSonrasi(); if (sec.g) etki = M.mudahale.dene(emir()); } ciz(); };
E.emirSec = () => sec;
