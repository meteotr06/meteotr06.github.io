"use strict";
// Turlar, kelimeler, kayit ve kelimenin esya ustune yazilmasi.
// 1. tur: veri.js + ekler.js (yazilar resmin icinde). 2-19. turlar: havuz.js; yazisiz yerlere ve esyalara (tur.js) kelime burada basilir.

// ---------- karistirma: ayni tohum her acilista ayni dagilimi verir
const tohumla=t=>()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296};
const karistir=(L,r=Math.random)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
const kucult=k=>k.toLocaleLowerCase("tr"), basBuyuk=k=>k[0].toLocaleUpperCase("tr")+k.slice(1), adiyla=k=>k[0]+kucult(k.slice(1));
const INCE=new Set(["İSTİKBAL","LÜGAT","FİRKAT","TAKAT","HASBİHÂL","MECAL","MEŞAKKAT"]);          // TDK: kalin sesli ama ince ek alir (istikbali, takati)
const miEki=k=>{if(INCE.has(k))return"mi";const v=[...k].reverse().find(c=>"AEIİOÖUÜÂÎÛ".includes(c));return"AIÂ".includes(v)?"mı":"EİÎ".includes(v)?"mi":"OUÛ".includes(v)?"mu":"mü"};

// ---------- kelimeler: ad -> bilgi
const ILK=SAHNELER.map(s=>({kelime:s.kelime,balon:s.balon,sez:s.sez,ek:EKLER[s.ad].map(e=>({...e}))})), TURSAY=HAVUZ.length+1, KEL=new Map();
for(const s of SAHNELER){KEL.set(s.kelime,{k:s.kelime,bugun:s.bugun,anlam:s.anlam,cumle:s.cumle,kul:s.kullanim,yanlis:s.yanlis,tur:1});for(const e of EKLER[s.ad])KEL.set(e.k,{k:e.k,bugun:e.bugun,anlam:e.anlam,cumle:e.cumle,kul:e.kullanim,yanlis:e.yanlis,tur:1})}
HAVUZ.forEach((t,i)=>t.kelime.forEach(w=>KEL.set(w.k,{k:w.k,bugun:w.b,anlam:w.a,cumle:w.c,kul:w.u,yanlis:w.y,not:w.i,tur:i+2})));
const TURKEL=[];for(const w of KEL.values())(TURKEL[w.tur]??=[]).push(w);
// yan yana sorulursa iki dogru cevap olacak kelimeler
const YAKIN=[["sonsuz","kalıcı"],["aşk","tutkun"],["umutsuzluk","feryat"],["feryat","gözyaşı"],["ruh","Tanrı"],["tek, ayrı","bencil"],["halüsinasyon","hayal gücü"],["izlenim","halüsinasyon"],["baskın","baskı yönetimi"],["baskı yönetimi","sömürge"],["becerikli","bilen"],["olumlu","cana yakın"],["umutsuzluk","kırılmak"],["başından geçenler","izlenim"],["tek, ayrı","olumlu"],["tutkun","bilen"],["sarhoş","bencil"]];
const yakin=(a,b)=>a.bugun===b.bugun||YAKIN.some(p=>p.includes(a.bugun)&&p.includes(b.bugun))||a.tur===b.tur&&a.tur>1&&(HAVUZ[a.tur-2].yakin||[]).some(g=>g.includes(a.k)&&g.includes(b.k));
const fiil=k=>/M[AE]K$/.test(k)&&k.length>4;

// ---------- mektuplar
const MEKTUP1=[["Sana ","serencamımı","başımdan geçenleri"],[" yazıyorum. Büyük dedem ","istibdat","baskı yönetimi"],[" yıllarında kitaplarını saklarmış, kelimeleri bana kaldı. ","Hodbin","Bencil"],[" insanlar da gördüm. Ama ","payidar","kalıcı"],[" dostluklar kurdum. Bu mektubu sakla: yazılan söz ","bengüdür","sonsuzdur"],[".","",""]];
const havuzNo=n=>(n-1)%TURSAY+1, mektupu=n=>havuzNo(n)===1?MEKTUP1:HAVUZ[havuzNo(n)-2].mektup;

// ---------- turu kur: 5 mektup kelimesi yerlerin buyuk esyalarina, 23 kelime kucuk esyalara rastgele dagilir
const DAR=new Set(["cikartma","not"]);          // uzun kelime bunlarda okunmaz
function turKur(n,tohum){ const g=havuzNo(n), T=TURKEL[g];
  if(g===1)SAHNELER.forEach((s,i)=>{Object.assign(s,KEL.get(ILK[i].kelime),{kelime:ILK[i].kelime,balon:ILK[i].balon,sez:ILK[i].sez,yazili:false,ek:ILK[i].ek.map(e=>({...e,...KEL.get(e.k)}))})});
  else { const r=tohumla(tohum), t=HAVUZ[g-2], ana=karistir(t.ana,r), ek=karistir(T.map(w=>w.k).filter(k=>!ana.includes(k)),r), yer=SAHNELER.flatMap((s,i)=>ILK[i].ek.map(e=>e.tip));
    ek.forEach((k,i)=>{if(k.length>8&&DAR.has(yer[i])){const j=ek.findIndex((q,z)=>q.length<=8&&!DAR.has(yer[z]));if(j>=0)[ek[i],ek[j]]=[ek[j],ek[i]]}});
    { const i=yer.indexOf("tabela"),j=fiil(ek[i])?ek.findIndex((q,z)=>!fiil(q)&&z!==i&&!DAR.has(yer[z])):-1; if(j>=0)[ek[i],ek[j]]=[ek[j],ek[i]] }          // sokak adi fiil olmasin (ULESMEK SOKAGI)
    let z=0; SAHNELER.forEach((s,i)=>{const w=KEL.get(ana[i]);Object.assign(s,w,{kelime:w.k,balon:[`${adiyla(w.k)} ${miEki(w.k)}?`,"Mektupta da vardı. Ne demek?"],sez:[basBuyuk(w.bugun),basBuyuk(w.yanlis[Math.floor(r()*w.yanlis.length)])],yazili:true,ek:ILK[i].ek.map(e=>{const q=KEL.get(ek[z++]);return{id:e.id,tip:e.tip,x:e.x,y:e.y,h:e.h,renk:e.renk,aci:e.aci,dip:e.dip,kes:e.kes,isiksiz:e.isiksiz,koyu:e.koyu,...q}})})}) }
  for(const s of SAHNELER){s.yuk=null;s.hzr=false;s.anaE=null;s.kelimeT=null} }

// ---------- kayit. {v:5, tur, toh, ana, bul:[bu turda bulunanlar], eski:[onceki turlar], ogr:{kelime:{i,b,g}}, kisi, canta, gor}
const KAYIT="kelimeAvi4", ID2K={}; ILK.forEach((s,i)=>{ID2K[SAHNELER[i].ad]=s.kelime;s.ek.forEach(e=>ID2K[e.id]=e.k)});
const kelimeMi=k=>KEL.has(k);
function kayitDuzelt(k){ if(!k||typeof k!=="object")return{}; const y=q=>k.v===5?q:ID2K[q]||q, L=q=>Array.isArray(q)?[...new Set(q.map(y).filter(kelimeMi))]:[], say=(q,a,b,o)=>Number.isInteger(q)&&q>=a&&q<=b?q:o;          // eski kayit (v4) esya adlarini tutuyordu, burada kelimeye cevrilir
  const o={v:5,tur:say(k.tur,1,9999,1),toh:say(k.toh,0,2**31,1),ana:say(k.ana,0,SAHNELER.length,0),bul:L(k.bul),eski:L(k.eski),ogr:{},kisi:["erkek","kiz"].includes(k.kisi)?k.kisi:null,canta:k.canta!==false,gor:k.gor&&typeof k.gor==="object"?k.gor:{}};
  if(k.ogr&&typeof k.ogr==="object")for(const a in k.ogr){const q=k.ogr[a],w=y(a);if(kelimeMi(w)&&q&&Number.isFinite(q.g)&&q.b>=0&&q.b<=3)o.ogr[w]={i:q.i?1:0,b:q.b|0,g:q.g}}
  const g=havuzNo(o.tur); o.bul=o.bul.filter(w=>KEL.get(w).tur===g); return o }
function kayitOku(){ for(const a of [KAYIT,KAYIT+"-yedek"]){let h=null;try{h=localStorage.getItem(a);if(!h)continue;const k=JSON.parse(h);if(k&&typeof k==="object")return kayitDuzelt(k)}catch(e){try{if(h)localStorage.setItem(KAYIT+"-bozuk",h)}catch(_){}}} return kayitDuzelt({}) }          // bozuksa bir onceki kullanilir
function kayitYaz(k){ try{const y=JSON.stringify(k),o=localStorage.getItem(KAYIT);if(o&&o!==y)localStorage.setItem(KAYIT+"-yedek",o);localStorage.setItem(KAYIT,y)}catch(e){} }

// ---------- harfler: windows yazi tipinden cekilmis kaliplar (tur.js). Yazi once saydam tuvale beyaz basilir, sonra boyanir.
const HARF={im:{},sira:Object.fromEntries([...TURV.harfler].map((h,i)=>[h,i]))};
const dizgi=(stil,k)=>{ const H=TURV.harf[stil],L=[]; let x=0,ust=1e9,alt=-1e9,sol=1e9,sag=-1e9,o=""; for(const c of k){const h=H.k[HARF.sira[c]];if(!h){x+=H.t*.3;o="";continue}const[gx,gy,gw,gh,adv,ox]=h;x+=H.c[o+c]||0;L.push({gx,gy,gw,gh,x:x+ox,y:gy-H.t});sol=Math.min(sol,x+ox);sag=Math.max(sag,x+ox+gw);ust=Math.min(ust,gy-H.t);alt=Math.max(alt,gy-H.t+gh);x+=adv;o=c} return{L,en:sag-sol,boy:alt-ust,sol,ust} };
// k kelimesini dort kosesi verilen yuzeye (sol ust, sag ust, sag alt, sol alt) sigdirip basar. oran: yuzeyin gercek en/boy orani
function yuzeyeYaz(hedef,stil,k,kose,oran,renk,carp,guc=1){ const d=dizgi(stil,k),im=HARF.im[stil]; if(!im||!d.L.length)return; const o=Math.min(oran/d.en,1/d.boy),bx=(oran-d.en*o)/2,by=(1-d.boy*o)/2, P=(u,v)=>[0,1].map(i=>(1-v)*((1-u)*kose[0][i]+u*kose[1][i])+v*((1-u)*kose[3][i]+u*kose[2][i]));
  const t=document.createElement("canvas"),g=t.getContext("2d"); t.width=hedef.canvas.width;t.height=hedef.canvas.height; g.imageSmoothingQuality="high";
  for(const h of d.L){const u0=(bx+(h.x-d.sol)*o)/oran,v0=by+(h.y-d.ust)*o,u1=u0+h.gw*o/oran,v1=v0+h.gh*o,a=P(u0,v0),b=P(u1,v0),c=P(u0,v1);g.setTransform((b[0]-a[0])/h.gw,(b[1]-a[1])/h.gw,(c[0]-a[0])/h.gh,(c[1]-a[1])/h.gh,a[0],a[1]);g.drawImage(im,h.gx,h.gy,h.gw,h.gh,0,0,h.gw,h.gh)}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="source-in";g.fillStyle=`rgb(${renk})`;g.fillRect(0,0,t.width,t.height); hedef.save();hedef.setTransform(1,0,0,1,0,0);hedef.globalAlpha=guc;hedef.globalCompositeOperation=carp?"multiply":"source-over";hedef.drawImage(t,0,0);hedef.restore() }
const YUZEY={metro:["gazete",1760/340,1],okul:["tebesir",2180/470,0],sokak:["boya",2200/560,0],otobus:["afis",1520/330,1],ev:["gazete",1070/170,0]};          // yazi tipi, yazi yerinin orani, koyu murekkep mi
function yereYaz(s,im,hangi,ofs=[0,0]){ const[st,oran,koyu]=YUZEY[s.ad],[mur,zem]=TURV.murek[s.ad][hangi],k=document.createElement("canvas"),g=k.getContext("2d"); k.width=im.width;k.height=im.height;g.drawImage(im,0,0); yuzeyeYaz(g,st,s.kelime,TURV.kose[s.ad][hangi].map(p=>[p[0]-ofs[0],p[1]-ofs[1]]),oran,koyu?mur.map((v,i)=>Math.min(255,Math.round(255*v/Math.max(1,zem[i])))):mur,koyu); return k }
function satirla(g,t,en){ const L=[]; let s=""; for(const w of t.split(" ")){const y=s?s+" "+w:w;if(g.measureText(y).width>en&&s){L.push(s);s=w}else s=y} L.push(s); return L }
const SATYAZI={serif:'%px Georgia,"Noto Serif",serif',italik:'italic %px Georgia,"Noto Serif",serif',el:'italic %px "Segoe Print","Bradley Hand",cursive'};
function esyayaYaz(e){ const b=TURV.esya[e.id],k=document.createElement("canvas"),g=k.getContext("2d"),[x,y,w,h]=b.kutu; k.width=e.bos.width;k.height=e.bos.height;g.drawImage(e.bos,0,0); yuzeyeYaz(g,b.stil,e.k,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],w/h,b.renk,b.carp);
  if(b.sat){ const[sx,sy,sw,sh,r,tip,hiza,bas]=b.sat,t=e.cumle.replace(/<\/?b>/g,""); let p=bas,L; do{g.font=SATYAZI[tip].replace("%",p.toFixed(1));L=satirla(g,t,sw);p*=.94}while(L.length*p*1.34>sh&&p>9); g.fillStyle=`rgb(${r})`;g.textBaseline="top";g.textAlign=hiza==="orta"?"center":"left"; L.forEach((q,i)=>g.fillText(q,hiza==="orta"?sx+sw/2:sx,sy+i*p*1.38)) }          // kagittaki kucuk yazi: ornek cumle
  return k }
// ekrandaki tebesir basliklari: <canvas class="tb" data-k="KELIME">
function tebesirCiz(kok=document){ for(const c of kok.querySelectorAll("canvas.tb")){const k=c.dataset.k;if(!k||c.dataset.o===k||!HARF.im.tebesir)continue;c.dataset.o=k; const d=dizgi("tebesir",k),q=c.clientHeight||42,z=Math.min(3,(devicePixelRatio||1)*MK),yk=TURV.harf.tebesir.t*1.28,o=q*z/yk; c.height=Math.round(q*z);c.width=Math.ceil((d.en+8)*o);c.style.width=c.width/z+"px";c.setAttribute("role","img");c.setAttribute("aria-label",k); const g=c.getContext("2d");g.imageSmoothingQuality="high";for(const h of d.L)g.drawImage(HARF.im.tebesir,h.gx,h.gy,h.gw,h.gh,(h.x-d.sol+4)*o,(h.y+TURV.harf.tebesir.t*1.02)*o,h.gw*o,h.gh*o);g.globalCompositeOperation="source-in";g.fillStyle="#ffd65c";g.fillRect(0,0,c.width,c.height)} }
