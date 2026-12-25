 
import * as T from '../varlik/three.module.min.js?v=49434346209524';
import { damga } from './surum.js?v=49434346209524';
const YOL = new URL('../varlik/', import.meta.url).href, ONCE = new Map(), BEKLE = [];
const UA = navigator.userAgent, saf = /^((?!chrome|android|crios|edg).)*safari/i.test(UA) ? +(UA.match(/Version\/(\d+)/) || [0, 0])[1] : 99, ESKI = typeof createImageBitmap === 'undefined' || saf < 17;
 
const yol = (ad) => (/^(data|blob|https?):/.test(ad) ? ad : damga(YOL + ad));
export function doku(ad, renk = true, tekrar = false, aniz = 8) {
  if (ONCE.has(ad)) return ONCE.get(ad); const t = new T.Texture(); if (renk) t.colorSpace = T.SRGBColorSpace; if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniz; ONCE.set(ad, t);
  const eski = () => new Promise((f, r) => { const i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; f(); }; i.onerror = () => r(new Error(ad)); i.src = yol(ad); });
  const yeni = () => fetch(yol(ad)).then((r) => { if (!r.ok) throw new Error(ad + ' ' + r.status); return r.blob(); }).then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then((r) => { t.image = r; t.flipY = false; t.needsUpdate = true; });
  BEKLE.push((ESKI ? eski() : yeni().catch(eski)).catch((e) => console.error('doku yüklenemedi', e))); return t;
}
export const dokularHazir = () => Promise.all(BEKLE);
