import {renderCrestLayers as detailed,crestFrames,crestMotifs,paletteContrast} from './arma-katmanli60-original.mjs?v=143066390915068';
import {renderMotifLayer} from './arma-motif-lod.mjs?v=143066390915068';
export {crestFrames,crestMotifs,paletteContrast};
let serial=0;
export function renderCrestLayers({frame='classic',motif='falcon',colors=['{{RENK1}}','{{RENK2}}','{{RENK3}}'],id='arma-lod-'+(++serial),size=240}={}) {
  if(!Object.hasOwn(crestFrames,frame)||motif!==null&&!Object.hasOwn(crestMotifs,motif))throw new RangeError('Çerçeve veya motif bulunamadı');
  if(!Number.isFinite(size)||size<16||size>2048||!Array.isArray(colors)||colors.length!==3||colors.some(c=>typeof c!=='string'||!/^(#[0-9a-f]{6}|\{\{RENK[123]\}\})$/i.test(c))||!/^[a-z][a-z0-9_-]*$/i.test(id))throw new TypeError('Arma seçenekleri geçersiz');
  const f=crestFrames[frame],layer=motif===null?'':renderMotifLayer({motif,size,colors,id:id+'-new',motifScale:f.motifScale});
  if(size>=64){
    let svg=detailed({frame,motif,colors,id,size});
    if(motif!==null)svg=svg.replace(new RegExp('<g id="'+id+'-sembol"[\\s\\S]*?</g>'),layer);
    return svg;
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="'+size+'" height="'+size+'"><!-- GUVENLI_ALAN 78,78,162,162 --><path d="'+f.path+'" fill="'+colors[0]+'"/><path d="'+f.path+'" fill="none" stroke="'+colors[2]+'" stroke-width="12" stroke-linejoin="round"/>'+layer+'</svg>';
}
