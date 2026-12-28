"use strict";
// Turlar, kelimeler, kayit ve kelimenin esya ustune yazilmasi.
// Kelimeler havuz.js'te: iki mektup, 25'er kelime. Yazisiz yerlere ve esyalara (tur.js) kelime burada basilir.

// ---------- karistirma: ayni tohum her acilista ayni dagilimi verir
const tohumla=t=>()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296};
const karistir=(L,r=Math.random)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
const kucult=k=>k.replace(/İ/g,"I").toLowerCase(), trKucult=kucult, basBuyuk=k=>k[0].toUpperCase()+k.slice(1), adiyla=k=>k[0]+kucult(k.slice(1));

// ---------- kelimeler: ad -> bilgi
const YAKINLAR=w=>w.yanlis, SEZ=w=>[w.bugun,...w.yanlis].map(basBuyuk);          // sorunun siklari: ilki dogru, otekiler ayni turden ve cumleye oturan yanlislar
const ILK=SAHNELER.map(s=>({ek:EKLER[s.ad].slice(0,4).map(e=>({...e}))})), TURSAY=HAVUZ.length, KEL=new Map();          // her yerde 1 buyuk + 4 kucuk yazi: 25 kelime
HAVUZ.forEach((t,i)=>t.kelime.forEach(w=>KEL.set(w.k,{k:w.k,bugun:w.kb,ara:TURKCE?`${w.kb}, ${w.b}`:w.kb,trk:w.b,cev:w.t,anlam:w.a,cumle:w.c,kul:w.u,yanlis:w.y,s:w.s,tur:i+1})));
const TURKEL=[];for(const w of KEL.values())(TURKEL[w.tur]??=[]).push(w);
// yan yana sorulursa iki dogru cevap olacak kelimeler
const CIFT=new Set("DISCOVER EXPLORE|PEACE CALM|LAZY CALM|SAFE CAREFUL|SAFE BRAVE|SAFE CALM|COLLECT DELIVER|COLLECT RECEIVE|COLLECT BORROW|DELIVER RECEIVE|REPLY RECEIVE|BORROW RECEIVE|VALLEY FOREST|MEMORY DREAM|DIARY SECRET|DIARY MEMORY|SURPRISE SECRET|LUCKY PROUD|POLITE GENEROUS|NERVOUS LONELY|NERVOUS CAREFUL|ANCIENT STRANGE|SECRET PROMISE|ADVENTURE SURPRISE|ADVENTURE DREAM|CORNER BORDER|BRIDGE BORDER|CASTLE FOREST".split("|"));
const yakin=(a,b)=>a.bugun===b.bugun||CIFT.has(a.k+" "+b.k)||CIFT.has(b.k+" "+a.k);
const fiil=k=>KEL.get(k)?.s==="verb";

// ---------- mektuplar
const havuzNo=n=>(n-1)%TURSAY+1, mektupu=n=>HAVUZ[havuzNo(n)-1].mektup;

// mektupta k kelimesinin gectigi cumle
function mCumle(n,k,kal){ const f=kucult(k).slice(0,4); let t="",i=-1,u=0; for(const[a,q]of mektupu(n)){t+=a;if(q){if(i<0&&kucult(q).slice(0,4)===f){i=t.length;u=q.length}t+=q}} if(i<0)return""; const b=Math.max(...[". ","! ","? "].map(z=>i>1?t.lastIndexOf(z,i-2):-1)),s=t.slice(i).search(/[.!?]/),B=b<0?0:b+2,Z=s<0?t.length:i+s+1; return(kal?t.slice(B,i)+"<b>"+t.slice(i,i+u)+"</b>"+t.slice(i+u,Z):t.slice(B,Z)).trim() }

const mCeviri=(n,k)=>HAVUZ[havuzNo(n)-1].mt?.[k]||"";          // o cumlenin Turkcesi

// ---------- esyalarin yerleri. 1. turda sabit (ekler.js); sonraki turlarda her yer icin buradan rastgele secilir, boylece her mektupta yeniden aranir.
// [esya, x, y, dip (dayandigi yer), aci, boy, kes, isiksiz]
const YERLER={ metro:{hep:[["mus|int",2.451,1.752],["int|mus",3.162,1.752]],n:4,L:[["mun|esr",-1.3,.02],["mun|esr",-2.15,.02],["mun|esr",1.15,.02],["mun|esr",2.45,.02],["bas|fig|vak",-2.72,1.3],["bas|fig|vak",-2.72,1.78],["bas|fig",1.78,1.15],["sin|sev",-2.72,1.45,,,.3],["sin|sev",1.78,1.08,,,.28],["ozd|tin|yas",1.7,1.2],["ozd|tin|yas",-2.68,1.5],["ste|cal",2.72,.675,.56,.08],["mef|yei",3.0,.63,.56,0,.14]]},
 okul:{hep:[],n:4,L:[["ozd|tin|yas",-1.09,1.18],["ozd|tin|yas",-.75,.93],["ozd|tin|yas",-.42,1.05],["ozd|tin|yas",.62,1.25],["ozd|tin|yas",1.38,1.21],["vak|fig|bas",-1.08,.93,,,.19],["vak|fig|bas",-.74,1.2,,,.19],["vak|fig|bas",.66,.93,,,.19],["vak|fig|bas",1.02,1.24,,,.19],["muh|sev|sin",2.11,1.75,,,.34],["muh|sev|sin",-.35,1.965,,,.29],["muh|sev|sin",.85,1.965,,,.29],["muh|sev|sin",2.86,1.0,,,.28],["ste|cal",1.24,.735,.617,0],["ste|cal",.98,.735,.617,0],["ste|cal",-.45,1.832,1.714,0],["ste|cal",.6,1.832,1.714,0],["mun|esr",-.5,.02],["mun|esr",.35,.02],["mun|esr",2.7,.02],["mef|yei",1.0,.69,.617,0,.14]]},
 sokak:{hep:[],n:4,L:[["mef|yei",1.305,1.035,,0,.15,.975],["mef|yei",3.2,1.36,,0,.14],["sev|muh|sin",-.1,1.45,,,.34],["sev|muh|sin",-.68,1.4,,,.34],["sev|muh|sin",.42,1.36,,,.34],["bor|mns",.97,1.75,,,.52],["bor|mns",.4,1.7,,,.5],["bor|mns",-.5,1.6,,,.5],["uz",-.66,2.05,,0],["uz",.92,2.13,,0],["fig|bas|vak",3.18,1.63,,,.2],["fig|bas|vak",-1.2,1.3,,,.18],["fig|bas|vak",3.18,.84,,,.2],["mun|esr",.0,.02],["mun|esr",2.3,-.05],["mun|esr",-1.5,.02],["ozd|tin|yas",-1.19,1.52]]},
 otobus:{hep:[],n:4,L:[["gon|vak|bas",-.36,1.37,,,.2,,1],["gon|vak|bas",1.05,1.42,,,.2,,1],["gon|vak|bas",2.5,1.4,,,.2,,1],["gon|vak|bas",-2.72,1.25,,,.2,,1],["sin|sev",1.14,.72,,,.28],["sin|sev",1.4,.74,,,.28],["mns|bor",-1.82,2.48,,,.38],["mns|bor",-2.72,2.48,,,.38],["esr|mun",1.0,-.11],["esr|mun",-.4,-.11],["esr|mun",-2.3,-.11],["esr|mun",2.2,-.11],["ste|cal",-.65,.695,.58,.07],["ste|cal",.19,.695,.58,-.06],["mef|yei",.61,.655,.58,0,.14],["mef|yei",-1.07,.655,.58,0,.14]]},
 ev:{hep:[],n:4,L:[["san",1.6,.3,.145,0],["san",-.76,.35,.195,0],["yei|mef",-.07,.9,.845,0,.12],["yei|mef",2.42,.545,.49,0,.12],["muj",-.8,1.79,,0],["muj",-.8,2.14,,0],["cal|ste",2.06,.755,,.14],["cal|ste",2.86,.765,,-.1],["yas|ozd|tin",.46,.44],["yas|ozd|tin",-.27,.44],["yas|ozd|tin",.86,.5],["yas|ozd|tin",-.72,1.3],["yas|ozd|tin",-1.62,1.42]]} };
const ENB={afis:.71,bilet:2.07,cikartma:1,not:1.04,kagit:.75,kitap:.72,kart:1.41,tabela:2.7,levha:.9,plak:1}, ESYA={}; Object.values(EKLER).flat().forEach(e=>ESYA[e.id]=e);
function yerSec(ad,kel,r){ const Y=YERLER[ad],uz=k=>k.length>8; for(let kez=0;kez<200;kez++){ const S=[],al=q=>{const id=karistir(q[0].split("|"),r).find(a=>!S.some(z=>z.id===a)); if(!id)return; const E=ESYA[id],h=q[5]||E.h,w=h*ENB[E.tip],e={id,tip:E.tip,renk:E.renk,koyu:E.koyu,x:q[1],y:q[2],h,dip:q[3],aci:q[4],kes:q[6],isiksiz:q[7],w}; if(S.some(z=>Math.abs(z.x-e.x)<(z.w+w)/2+.07&&Math.abs(z.y-e.y)<(z.h+h)/2+.07)||S.filter(z=>z.tip===e.tip).length>1)return; S.push(e)};
    if(Y.hep.length)[al([Y.hep[0][0].split("|")[r()<.5?0:1],...Y.hep[0].slice(1)]),al([Y.hep[1][0],...Y.hep[1].slice(1)])]; for(const q of karistir(Y.L,r)){if(S.length===Y.n)break;al(q)}
    if(S.length<Y.n||Math.min(...S.map(e=>e.x))>-.2||Math.max(...S.map(e=>e.x))<.8)continue;          // iki yana da dagilsin
    const K=[...kel].sort((a,b)=>uz(b)-uz(a)||fiil(b)-fiil(a)),bos=[...S],es=[]; for(const w of K){const i=bos.findIndex(e=>!(uz(w)&&DAR.has(e.tip))&&!(fiil(w)&&e.tip==="tabela"));if(i<0)break;es.push([w,bos.splice(i,1)[0]])} if(es.length===kel.length)return es } return null }

// ---------- turu kur: 5 mektup kelimesi yerlerin buyuk esyalarina, 20 kelime kucuk esyalara rastgele dagilir
const DAR=new Set(["cikartma","not"]);          // uzun kelime bunlarda okunmaz
function turKur(n,tohum){ const g=havuzNo(n), T=TURKEL[g];
  { const r=tohumla(tohum), t=HAVUZ[g-1], ana=karistir(t.ana,r), ek=karistir(T.map(w=>w.k).filter(k=>!ana.includes(k)),r), yer=SAHNELER.flatMap((s,i)=>ILK[i].ek.map(e=>e.tip));
    ek.forEach((k,i)=>{if(k.length>8&&DAR.has(yer[i])){const j=ek.findIndex((q,z)=>q.length<=8&&!DAR.has(yer[z]));if(j>=0)[ek[i],ek[j]]=[ek[j],ek[i]]}});
    { const i=yer.indexOf("tabela"),j=fiil(ek[i])?ek.findIndex((q,z)=>!fiil(q)&&z!==i&&!DAR.has(yer[z])):-1; if(j>=0)[ek[i],ek[j]]=[ek[j],ek[i]] }
    for(const s of SAHNELER)s.buyuk=null; let z=0; const r2=tohumla(tohum^0x5bd1e995); SAHNELER.forEach((s,i)=>{const w=KEL.get(ana[i]);Object.assign(s,w,{kelime:w.k,balon:[MT.neDemek(kucult(w.k)),MT.balon(mCumle(n,w.k,1))],sez:SEZ(w),yazili:true,ek:(yerSec(s.ad,ek.slice(z,z+=ILK[i].ek.length),r2)||ILK[i].ek.map((e,n)=>[ek[z-ILK[i].ek.length+n],e])).map(([w,e])=>({id:e.id,tip:e.tip,x:e.x,y:e.y,h:e.h,renk:e.renk,aci:e.aci,dip:e.dip,kes:e.kes,isiksiz:e.isiksiz,koyu:e.koyu,...KEL.get(w)}))})}) }
  for(const s of SAHNELER){s.yuk=null;s.hzr=false;s.anaE=null;s.kelimeT=null;s.engel=null} }

// Bulunan kelimenin yerine gelen yeni kelimeye bos bir yer secer; duranlara (kal) dokunmaz. Metronun iki cercevesi hic bos kalmaz.
function yerEkle(ad,kal,giden,yeni,r){ const Y=YERLER[ad],uz=k=>k.length>8,gen=e=>e.h*ENB[e.tip],ayni=(q,e)=>Math.abs(q[1]-e.x)<.03&&Math.abs(q[2]-e.y)<.03;
  for(let kez=0;kez<300;kez++){ const S=kal.map(e=>({...e,w:gen(e)})),es=new Map(),L=[...Y.hep,...karistir(Y.L,r)]; for(const w of karistir(yeni,r).sort((a,b)=>uz(b)-uz(a)||fiil(b)-fiil(a))){ for(const q of L){ const cer=Y.hep.includes(q); if(!cer&&kez<200&&giden.some(e=>ayni(q,e)))continue; const id=karistir(q[0].split("|"),r).find(a=>!S.some(z=>z.id===a)); if(!id)continue;
        const E=ESYA[id],h=q[5]||E.h,g=h*ENB[E.tip],e={id,tip:E.tip,renk:E.renk,koyu:E.koyu,x:q[1],y:q[2],h,dip:q[3],aci:q[4],kes:q[6],isiksiz:q[7],w:g}; if(uz(w)&&DAR.has(e.tip)||fiil(w)&&e.tip==="tabela"||S.some(z=>Math.abs(z.x-e.x)<(z.w+g)/2+.07&&Math.abs(z.y-e.y)<(z.h+h)/2+.07)||!cer&&S.filter(z=>z.tip===e.tip).length>1)continue; S.push(e);es.set(w,e);break } if(!es.has(w))break }
    if(es.size===yeni.length&&(kez>=150||Math.min(...S.map(e=>e.x))<=-.2&&Math.max(...S.map(e=>e.x))>=.8))return es } return null }
const EKALAN=e=>({id:e.id,tip:e.tip,x:e.x,y:e.y0??e.y,h:e.h0??e.h,renk:e.renk,aci:e.aci,dip:e.dip,kes:e.kes,isiksiz:e.isiksiz,koyu:e.koyu});          // telefonda buyutulmus boy degil, asil boy
// duzen: hangi kelime nerede duruyor. Kayitla birlikte yazilir, acilista aynen geri konur
const DUZEN=5;          // esyalarin ve yerlerinin surumu. Yerler degisince artirilir: eski yerlere gore yazilmis duzen konmaz
const duzenAl=()=>SAHNELER.map(s=>[s.buyuk||0,...s.ek.map(e=>[e.k,e.id,e.x,e.y0??e.y,e.h0??e.h,e.dip??null,e.aci??null,e.kes??null,e.isiksiz?1:0])]);
function duzenKoy(z){ const gor=new Set(SAHNELER.map(s=>s.kelime)),tek=k=>kelimeMi(k)&&!gor.has(k)&&!!gor.add(k),sayi=v=>v===null||Number.isFinite(v);
  if(!Array.isArray(z)||z.length!==SAHNELER.length||!z.every((p,i)=>Array.isArray(p)&&p.length===SAHNELER[i].ek.length+1&&(p[0]===0||tek(p[0]))&&p.slice(1).every(q=>Array.isArray(q)&&tek(q[0])&&!!ESYA[q[1]]?.tip&&q.slice(2,5).every(Number.isFinite)&&Math.abs(q[2])<5&&q[3]>-.5&&q[3]<3&&q[4]>.02&&q[4]<1.5&&q.slice(5,8).every(sayi))))return false;
  SAHNELER.forEach((s,i)=>{const[b,...L]=z[i];s.buyuk=b||null;s.ek=L.map(([k,id,x,y,h,dip,aci,kes,isz])=>{const E=ESYA[id];return{id,tip:E.tip,x,y,h,renk:E.renk,aci:aci??undefined,dip:dip??undefined,kes:kes??undefined,isiksiz:isz?1:undefined,koyu:E.koyu,...KEL.get(k)}})}); return true }
// ---------- KELIME AKISI. Mektuplarin besi disindaki 40 kelime tek siradadir. Bulunan kelimenin yerine, o yerden cikinca siradaki gelir.
// Once hic bulunmamislar (mektup sirasiyla), onlar bitince en eski bulunan geri doner: akis hic durmaz.
const MEKTUPTA=new Set(HAVUZ.flatMap(t=>t.ana));
const AKIS=TURKEL.flatMap((T,n)=>T?karistir(T.map(w=>w.k).filter(k=>!MEKTUPTA.has(k)),tohumla(n*7919)):[]);
const buyukAd=s=>s.buyuk||s.kelime;          // yerin buyuk yazisi: once mektubun kelimesi, cozulunce akistan gelen
function tazele(ilk){ const B=D.bul,E=D.eski,gor=new Set(SAHNELER.flatMap(s=>[s.kelime,buyukAd(s),...s.ek.map(e=>e.k)])),uy=k=>!B.has(k)&&!gor.has(k); let say=0;
  const taze=AKIS.filter(k=>uy(k)&&!E.has(k)), donen=[...E].filter(k=>uy(k)&&!MEKTUPTA.has(k)), bayat=k=>B.has(k)||E.has(k)&&(taze.length>0||!!ilk),
    al=()=>{const y=taze.shift()||donen.shift();if(y)return y;for(const w of B){const i=D.yeri[w]??0;if(!gor.has(w)&&YERSAY()[i]>HER(i)){B.delete(w);delete D.yeri[w];E.delete(w);E.add(w);gor.add(w);return w}}};          // hepsi bulunduysa en eski bulunan yeniden sorulur
  SAHNELER.forEach((s,i)=>{ let ek=0,by=0; const yn=new Set(),kel=s.ek.map(e=>{if(!bayat(e.k))return e.k;const y=al();if(!y)return e.k;ek++;yn.add(y);return y});
    if(D.ana>i&&(!s.buyuk||bayat(s.buyuk))){const y=al();if(y){s.buyuk=y;by=1}}
    if(!ek&&!by)return; say++; if(s.ham)birak(s); const r=tohumla((D.toh^Math.imul(B.size+1,0x9E3779B1)^Math.imul(i+1,0x5bd1e995))|0), yr=yerEkle(s.ad,s.ek.filter((e,n)=>!yn.has(kel[n])),s.ek.filter((e,n)=>yn.has(kel[n])),[...yn],r), L=kel.map((w,n)=>[w,yn.has(w)&&yr?.get(w)||s.ek[n]]);
    s.ek=L.map(([w,e])=>({...EKALAN(e),...KEL.get(w),satir:yn.has(w)?undefined:e.satir}));
    s.yazili=true;s.yuk=null;s.hzr=false;s.anaE=null;s.kelimeT=null;s.engel=null;s.plan=s.plang=null }); return say }

// ---------- kayit. {v:5, tur, toh, ana, bul:[bu mektupta bulunanlar], yr:[her birinin bulundugu yer], eski:[daha once bulunanlar, en eski basta], ogr:{kelime:{i,b,g}}, kisi, canta, gor}
const KAYIT="fiftyWords2", ESKIK="fiftyWords1";          // fiftyWords1: ilk 50 kelimeyle oynanan kayit; silinmez, yeni mektuplara sayilmaz
const kelimeMi=k=>KEL.has(k);
function kayitDuzelt(k){ if(!k||typeof k!=="object")return{}; const y=q=>q, L=q=>Array.isArray(q)?[...new Set(q.map(y).filter(kelimeMi))]:[], say=(q,a,b,o)=>Number.isInteger(q)&&q>=a&&q<=b?q:o;
  const o={v:5,tur:say(k.tur,1,9999,1),toh:say(k.toh,0,2**31,1),ana:say(k.ana,0,SAHNELER.length,0),bul:L(k.bul),eski:L(k.eski),ogr:{},kisi:["erkek","kiz"].includes(k.kisi)?k.kisi:null,canta:k.canta!==false,gor:k.gor&&typeof k.gor==="object"?k.gor:{}};
  if(k.ogr&&typeof k.ogr==="object")for(const a in k.ogr){const q=k.ogr[a],w=y(a);if(kelimeMi(w)&&q&&Number.isFinite(q.g)&&q.b>=0&&q.b<=5)o.ogr[w]={i:q.i?1:0,b:q.b|0,g:q.g}}
  o.yeri={}; if(Array.isArray(k.yr)&&Array.isArray(k.bul))k.bul.forEach((w,i)=>{const y=k.yr[i];if(Number.isInteger(y)&&y>=0&&y<SAHNELER.length)o.yeri[w]=y}); o.bul=o.bul.filter(w=>!MEKTUPTA.has(w)); o.dz=k.v===5&&k.dv===DUZEN&&k.dz?k.dz:null; return o }
function kayitOku(){ for(const a of [KAYIT,KAYIT+"-yedek"]){let h=null;try{h=localStorage.getItem(a);if(!h)continue;const k=JSON.parse(h);if(k&&typeof k==="object")return kayitDuzelt(k)}catch(e){try{if(h)localStorage.setItem(KAYIT+"-bozuk",h)}catch(_){}}} let e={};try{const k=JSON.parse(localStorage.getItem(ESKIK)||"{}")||{};e={kisi:k.kisi,canta:k.canta}}catch(h){} return kayitDuzelt(e) }          // bozuksa bir onceki kullanilir
function kayitYaz(k){ try{const y=JSON.stringify(k),o=localStorage.getItem(KAYIT);if(o&&o!==y)try{JSON.parse(o);localStorage.setItem(KAYIT+"-yedek",o)}catch(h){} localStorage.setItem(KAYIT,y);return true}catch(e){return false} }

// ---------- harfler: windows yazi tipinden cekilmis kaliplar (tur.js). Yazi once saydam tuvale beyaz basilir, sonra boyanir.
const HARF={im:{},sira:Object.fromEntries([...TURV.harfler].map((h,i)=>[h,i]))};
const EL={el:1,tebesir:1},basH=k=>k.split(" ").map(q=>q[0]+kucult(q.slice(1))).join(" ");          // elyazisi: ilk harf buyuk
const dizgi=(stil,k)=>{ if(EL[stil])k=basH(k); const H=TURV.harf[stil],L=[]; let x=0,ust=1e9,alt=-1e9,sol=1e9,sag=-1e9,o=""; for(const c of k){const h=H.k[HARF.sira[c]];if(!h){x+=H.t*.3;o="";continue}const[gx,gy,gw,gh,adv,ox]=h;x+=H.c[o+c]||0;L.push({gx,gy,gw,gh,x:x+ox,y:gy-H.t});sol=Math.min(sol,x+ox);sag=Math.max(sag,x+ox+gw);ust=Math.min(ust,gy-H.t);alt=Math.max(alt,gy-H.t+gh);x+=adv+(stil==="boya"?H.t*.055:0);o=c} return{L,en:sag-sol,boy:alt-ust,sol,ust} };
// k kelimesini dort kosesi verilen yuzeye (sol ust, sag ust, sag alt, sol alt) sigdirip basar. oran: yuzeyin gercek en/boy orani
function yuzeyeYaz(hedef,stil,k,kose,oran,renk,carp,guc=1){ const d=dizgi(stil,k),im=HARF.im[stil]; if(!im||!d.L.length)return; const o=Math.min(oran/d.en,1/d.boy),bx=(oran-d.en*o)/2,by=(1-d.boy*o)/2, P=(u,v)=>[0,1].map(i=>(1-v)*((1-u)*kose[0][i]+u*kose[1][i])+v*((1-u)*kose[3][i]+u*kose[2][i]));
  const t=document.createElement("canvas"),g=t.getContext("2d"),U=[0,1].map(i=>Math.floor(Math.min(...kose.map(p=>p[i])))-4),S=[0,1].map(i=>Math.ceil(Math.max(...kose.map(p=>p[i])))+4-U[i]); t.width=S[0];t.height=S[1]; g.imageSmoothingQuality="high";          // yalniz yazinin kapladigi yer kadar
  for(const h of d.L){const u0=(bx+(h.x-d.sol)*o)/oran,v0=by+(h.y-d.ust)*o,u1=u0+h.gw*o/oran,v1=v0+h.gh*o,a=P(u0,v0),b=P(u1,v0),c=P(u0,v1);g.setTransform((b[0]-a[0])/h.gw,(b[1]-a[1])/h.gw,(c[0]-a[0])/h.gh,(c[1]-a[1])/h.gh,a[0]-U[0],a[1]-U[1]);g.drawImage(im,h.gx,h.gy,h.gw,h.gh,0,0,h.gw,h.gh)}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="source-in";g.fillStyle=`rgb(${renk})`;g.fillRect(0,0,t.width,t.height); hedef.save();hedef.setTransform(1,0,0,1,0,0);hedef.globalAlpha=guc;hedef.globalCompositeOperation=carp?"multiply":"source-over";hedef.drawImage(t,U[0],U[1]);hedef.restore() }
const YUZEY={metro:["gazete",1760/340,1],okul:["tebesir",2180/470,0],sokak:["boya",2200/560,0],otobus:["afis",1520/330,1],ev:["gazete",1070/170,0]};          // yazi tipi, yazi yerinin orani, koyu murekkep mi
function yereYaz(s,im,hangi,ofs=[0,0]){ const[st,oran,koyu]=YUZEY[s.ad],[mur,zem]=TURV.murek[s.ad][hangi],k=document.createElement("canvas"),g=k.getContext("2d"); k.width=im.width;k.height=im.height;g.drawImage(im,0,0); yuzeyeYaz(g,st,buyukAd(s),TURV.kose[s.ad][hangi].map(p=>[p[0]-ofs[0],p[1]-ofs[1]]),oran,koyu?mur.map((v,i)=>Math.min(255,Math.round(255*v/Math.max(1,zem[i])))):mur,koyu); return k }
function satirla(g,t,en){ if(t.includes("\n"))return t.split("\n").flatMap(q=>satirla(g,q,en)); const L=[]; let s=""; for(const w of t.split(" ")){const y=s?s+" "+w:w;if(g.measureText(y).width>en&&s){L.push(s);s=w}else s=y} L.push(s); return L }
const SATYAZI={serif:'%px Georgia,"Noto Serif",serif',italik:'italic %px Georgia,"Noto Serif",serif',el:'%px "Segoe Script","Bradley Hand","Snell Roundhand",cursive',daktilo:'600 %px Roboto,"Segoe UI",Arial,sans-serif'};
// yazinin esya resmindeki yeri ve buyuklugu (resim pikseli): ilk turun yazilari resme onceden basilidir, yer ayni kutudur
const yaziYeri=e=>{const b=TURV.esya[e.id];if(!b)return null;if(e.yz?.k!==e.k){const[,y,w,h]=b.kutu,d=dizgi(b.stil,e.k),o=Math.min(w/d.en,h/d.boy);e.yz={k:e.k,en:d.en*o,cap:TURV.harf[b.stil].k[HARF.sira.E][3]*o,y:y+h/2,h:d.boy*o}}return e.yz};
function esyayaYaz(e,b0=e.bos){ const b=TURV.esya[e.id],k=document.createElement("canvas"),g=k.getContext("2d"),[x,y,w,h]=b.kutu; k.width=e.bos.width;k.height=e.bos.height;g.drawImage(b0,0,0); yuzeyeYaz(g,b.stil,e.k,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],w/h,b.renk,b.carp);
  if(b.sat){ const[sx,sy,sw,sh,r,tip,hiza,bas]=b.sat,t=e.satir||e.cumle.replace(/<\/?b>/g,""); let p=bas,L; do{g.font=SATYAZI[tip].replace("%",p.toFixed(1));L=satirla(g,t,sw);p*=.94}while(L.length*p*1.34>sh&&p>9); g.fillStyle=`rgb(${r})`;g.textBaseline="top";g.textAlign=hiza==="orta"?"center":"left"; L.forEach((q,i)=>g.fillText(q,hiza==="orta"?sx+sw/2:sx,sy+i*p*1.38)) }          // kagittaki kucuk yazi: ornek cumle
  return k }
// ekrandaki tebesir basliklari: <canvas class="tb" data-k="KELIME">
function tebesirCiz(kok=document){ for(const c of kok.querySelectorAll("canvas.tb")){const k=c.dataset.k;if(!k||c.dataset.o===k)continue;c.dataset.o=k; const q=c.clientHeight||42,z=Math.min(3,(devicePixelRatio||1)*MK),h=q*z,g=c.getContext("2d"),F=`700 ${Math.round(h*.86)}px "Kelime Serif",Georgia,"Noto Serif",serif`; g.font=F; const w=Math.ceil(g.measureText(k).width+h*.10); c.height=Math.round(h);c.width=w;c.style.width=w/z+"px";c.setAttribute("role","img");c.setAttribute("aria-label",k); g.font=F;g.textBaseline="alphabetic";g.fillStyle=getComputedStyle(c).color;g.fillText(k,h*.02,h*.80)} }
/*BOSLUK*/const UYAR=new Map("BRIDGE CASTLE PLATFORM FOREST|CORNER BRIDGE CASTLE FOREST PLATFORM|BRAVE NERVOUS CAREFUL LUCKY POLITE|LAZY HEAVY LUCKY|POLITE LUCKY CAREFUL|NERVOUS LAZY CAREFUL|NARROW CROWDED|CAREFUL BRAVE|CROWDED NARROW|BORROW COLLECT REPAIR|COLLECT BORROW RECEIVE DISCOVER PROTECT REPAIR|VALLEY BORDER|ADVENTURE SURPRISE MEMORY DREAM|MEMORY ADVENTURE SURPRISE DREAM SECRET|PEACE SECRET|DREAM MEMORY SECRET|SECRET DREAM MEMORY SURPRISE ADVENTURE|SURPRISE SECRET ADVENTURE DREAM|DISTANCE VALLEY BORDER|BORDER VALLEY|DISCOVER EXPLORE RECEIVE PROTECT COLLECT|RECEIVE DISCOVER|REPAIR PROTECT RECEIVE BORROW COLLECT|EXPLORE DISCOVER|HONEST CALM PROUD GENEROUS|PROUD CALM GENEROUS|SAFE CALM LONELY|STRANGE LONELY|CALM SAFE|LONELY STRANGE SAFE CALM|GENEROUS PROUD LONELY STRANGE HONEST".split("|").map(s=>s.split(" ")).map(a=>[a[0],new Set(a.slice(1))]));/*BOSLUK-SON*/
