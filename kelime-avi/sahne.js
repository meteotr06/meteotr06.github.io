"use strict";
// Yukleme ve sahne cizimi: yerler, esyalar, kisiler, dokununca tepki veren parcalar.

// ---------- ilerleme sayilari
const SON=()=>SAHNELER.length-1, HER=i=>1+SAHNELER[i].ek.length, GEREK=i=>Math.min(3,HER(i));
const BULUNAN=i=>(D.ana>i?1:0)+SAHNELER[i].ek.filter(e=>D.bul.has(e.k)).length, TOPLAM=()=>SAHNELER.reduce((n,_,i)=>n+HER(i),0), HEPSI=()=>SAHNELER.reduce((n,_,i)=>n+BULUNAN(i),0);
const BUTUR=()=>{const L=[];SAHNELER.forEach((s,i)=>{if(D.ana>i)L.push({...KEL.get(s.kelime),yer:i});for(const e of s.ek)if(D.bul.has(e.k))L.push({...KEL.get(e.k),yer:i})});return L};
const BULUNANLAR=()=>{const L=BUTUR(),v=new Set(L.map(w=>w.k));for(const k of D.eski)if(!v.has(k))L.push(KEL.get(k));return L};
const ACIK_HESAP=()=>{D.acik=0;for(let i=0;i<=SON();i++){if(D.ana>i&&BULUNAN(i)>=GEREK(i))D.acik=i+1;else break}};

// ---------- yukleme
const SUR=u=>u.startsWith("data:")||!VARLIK.surum?u:u+"?s="+VARLIK.surum, ADR=u=>VARLIK.gomulu?.[u]||u;          // surum: resim degisince tarayici eskisini gostermesin
const resim=(u,kez=0)=>new Promise((r,h)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>kez<4?setTimeout(()=>resim(u,kez+1).then(r,h),250*2**kez):h(Error("yuklenemedi "+u));i.src=SUR(ADR(u))});
const GELDI=new Set, YOLDA={}, GOM=u=>YOLDA[u]??=resim(u).then(i=>(GELDI.add(u),i)).catch(e=>{delete YOLDA[u];throw e});
const NITELIK=(()=>{const r=innerWidth/innerHeight,dok=matchMedia("(pointer:coarse)").matches,gerek=PXM*innerHeight*Math.min(2.5,devicePixelRatio||1)/(r<=1?1920:Math.min(1920,2500/r)),bel=navigator.deviceMemory??(dok?4:8);return gerek>315&&bel>=(dok?8:4)&&!navigator.connection?.saveData&&!(navigator.connection?.downlink<4)?"p":"t"})();          // ogrenci karelerinin buyuklugu: ekranin istedigi piksel/metre ve bellege gore
const OYN={}, KISI_AD=(k=D.kisi,c=D.canta)=>{const a=(k||"erkek")+(c?"_canta":"");return OYUNCU[a]?a:Object.keys(OYUNCU).find(q=>q.startsWith(k||"erkek"))||Object.keys(OYUNCU)[0]};
function oyuncu(ad){ return OYN[ad]??=(()=>{ const B=OYUNCU[ad],N=B[NITELIK]||B.t,V={ad,metre:N.metre,seri:N.seri,yol:B.yol,basis:Object.fromEntries(Object.entries(B.basis).map(([a,L])=>[a,L.map(q=>q[0])])),og:{}}; V.adim=yBoy(yDiz(V,"yuru"));
  V.al=(L,yari=0)=>Promise.all(L.filter(a=>V.seri[a]?.dosya[yari]).map(a=>GOM(V.seri[a].dosya[yari]).then(im=>{(V.og[a]??={...V.seri[a],im:[null,null]}).im[yari]??=im}))); return V })() }
const TEMEL=["yuru","bekle_karsi"], GEZI=["yuru","bekle_karsi","yuruB","kalk_karsi","durA","durB","kisaA","kisaB","tekA","donyur","donA","donB","don","anla_karsi"], GIRIS=s=>{const y="_"+(s.v?.bakis||"yukari");return["yuru","bekle_karsi","durA","durA"+y,"bak"+y,"bekle"+y,"dusun"+y]};
const HAZ=s=>GIRIS(s).filter(a=>a!=="bekle_karsi"&&!a.startsWith("dusun"));          // yere girmek icin sart olanlar; dusunme ve duz bekleme yururken iner
const YER={}, yerTaban=ad=>YER[ad]??=(async()=>{const v=VARLIK.yer[ad];const[a,b,d,e,f,g]=await Promise.all([v.serit?null:GOM(v.uzak),GOM(v.yakin),GOM(v.on),v.isik&&GOM(v.isik),v.tutamac&&GOM(v.tutamac),v.serit&&GOM(v.serit)]);return{uzak:a,yakin:b,on:d,isik:e||null,tut:f||null,serit:g||null}})().catch(e=>{delete YER[ad];throw e});
const harfYukle=L=>Promise.all(L.map(a=>GOM(TURV.harf[a].d).then(i=>{HARF.im[a]=i})));
const PLAN_AD=s=>{const g=GENIS&&VARLIK.yer[s.ad].plang?"plang":"plan";return[g,s.yazili?TURV.yama[s.ad][g]:VARLIK.yer[s.ad][g]]};
const planYukle=async s=>{const[g,u]=PLAN_AD(s);if(s[g])return;const im=await GOM(u);s[g]=s.yazili?yereYaz(s,im,g):im};          // yakin plan: ekranin bicimine uyan
const yerYukle=s=>s.yuk??=(async()=>{ s.v=VARLIK.yer[s.ad].bilgi; if(s.yazili)await harfYukle(Object.keys(TURV.harf));
  const[tb]=await Promise.all([yerTaban(s.ad),planYukle(s),s.yazili&&GOM(TURV.yama[s.ad].d).then(im=>{const y=TURV.yama[s.ad];s.yama=yereYaz(s,im,"sahne",[y.x,y.y])}),...s.ek.map(async e=>{if(s.yazili){e.bos=await GOM(`varlik/s0_${e.id}.webp`);e.im=esyayaYaz(e)}else e.im=await GOM(`varlik/sk_${e.id}.webp`)})]);
  if(!s.yazili)s.yama=null; for(const e of s.ek){e.im2=null;e.kb=0} if(!s.ham)Object.assign(s,tb); s.hzr=true })().catch(e=>{s.yuk=null;throw e});
const LISTE=i=>{const s=SAHNELER[i],v=VARLIK.yer[s.ad],V=D.v; return[...["uzak","yakin","on","isik","tutamac","serit"].filter(a=>v[a]&&!(a==="uzak"&&v.serit)).map(a=>v[a]),PLAN_AD(s)[1],...s.ek.map(e=>`varlik/${s.yazili?"s0":"sk"}_${e.id}.webp`),...(s.yazili?[TURV.yama[s.ad].d]:[]),...(D.ana>i?GEZI:HAZ(s)).filter(a=>V.seri[a]).map(a=>V.seri[a].dosya[0])]}, YUZDE=i=>{const L=LISTE(i);return Math.floor(100*L.filter(u=>GELDI.has(u)).length/L.length)};
async function yukle(){ for(const s of SAHNELER)s.v=VARLIK.yer[s.ad].bilgi; await harfYukle(["tebesir"]); window.TUMU=arkaYukle() }          // yer secme ekrani kucuk resimlerle hemen acilir, kalani arkada gelir
// Arkada inenler yalniz birazdan gerekecekler: once bakilan yer, ogrenci secilince yuruyusu; yere girilince arkadas ve bir sonraki yer. Mobil veride son ikisi inmez.
let arkaNo=0; async function arkaYukle(hepsi){ const no=++arkaNo,V=D.v,ag=navigator.connection,ic=SAHNEDE.has(D.faz),n=ic?D.s:D.dur,dene=async f=>{if(no===arkaNo)await f().catch(()=>{})}; if(!D.kisi&&!hepsi){await dene(()=>yerYukle(SAHNELER[n]));return no===arkaNo}
  await dene(()=>Promise.all([yerYukle(SAHNELER[n]),V.al(HAZ(SAHNELER[n]))])); await dene(()=>V.al(GIRIS(SAHNELER[n]))); await dene(()=>V.al(GEZI)); await dene(()=>V.al(GEZI,1));
  if(hepsi||ic&&!ag?.saveData&&ag?.type!=="cellular"){ const ar=oyuncu(ARKADAS_AD()); await dene(()=>ar.al(["yuru","bekle_karsi","kalk_karsi","durA","durB","kisaA","kisaB","don"])); if(no===arkaNo&&ar.og.don){N.v=ar;await dene(()=>ar.al(["yuru"],1))}
    for(const s of hepsi?SAHNELER:SAHNELER.slice(n+1,n+2))await dene(()=>Promise.all([yerYukle(s),V.al(GIRIS(s))])) } return no===arkaNo }
const ARKADAS_AD=()=>KISI_AD(D.kisi==="kiz"?"erkek":"kiz",!D.canta);          // yoldan gecen arkadas: obur ogrenci
// Sahne resimleri yoldayken acilir (createImageBitmap), sahneye girerken takilmaz; cikilan yerinkiler kapatilir.
const bit=async i=>{try{return i instanceof HTMLImageElement&&window.createImageBitmap?await createImageBitmap(location.protocol==="file:"?i:await(await fetch(i.src)).blob()):i}catch(e){return i}};
const birak=o=>{for(const k in o.ham||{}){o[k].close?.();o[k]=o.ham[k]}o.ham=null}, acBit=async(o,L)=>{o.ham??={};for(const k of L)if(o[k]&&!o.ham[k]){const h=o[k],b=await bit(h);if(b!==h){o.ham[k]=h;o[k]=b}}};
let hazSoz=Promise.resolve();
const hazirla=i=>hazSoz=hazSoz.catch(()=>{}).then(async()=>{ const s=SAHNELER[i],V=D.v,gez=D.ana>i; await Promise.all([yerYukle(s),V.al(HAZ(s)),gez&&V.al(GEZI)]); await planYukle(s); V.al(GIRIS(s)).then(()=>V.al(GEZI)).catch(()=>{});
  for(const o of SAHNELER)if(o!==s&&o.ham)birak(o); for(const a in OYN)if(OYN[a]!==V)for(const q in OYN[a].og)if(OYN[a].og[q].im.ham)birak(OYN[a].og[q].im);
  await acBit(s,["uzak","yakin","on"]); for(const a of["yuru","durA","bekle_karsi"])if(V.og[a])await acBit(V.og[a].im,[0,1]);
  const nefes=()=>new Promise(r=>setTimeout(r,12)); for(const im of[s.serit||s.uzak,s.yakin,s.on,s.plan,s.plang,...GIRIS(s).map(a=>V.og[a]?.im[0])])if(im){x.drawImage(im,0,0,2,2);await nefes()} for(const e of s.ek)if(!e.im2){e.im2=esyaIsik(s,e);await nefes()} });

// ---------- kisi: golge, yerin isigi, yansima
const GK=1.45, GOLGE={sokak:{gu:.46,c:.97,d:.148,dip:1169,k:.86,duvar:1},okul:{gu:.75,c:1.62,d:.219,dip:1144,z:1.15},otobus:{gu:.9,c:1.11,d:.302,dip:1186,z:.55},metro:{gu:.75,c:1.7,d:.30,dip:1127,z:.95}};
const PUF=[2124,1360,155,119], YANSIMA={metro:.26,okul:.20,otobus:.05}, tuv=()=>{const k=document.createElement("canvas");return[k,k.getContext("2d")]}, [y2,yx]=tuv(), [lc,lx]=tuv(), [kc,kx]=tuv(), [g2,gx]=tuv(); lc.width=24; lc.height=32;
const kareYeri=(S,k)=>{const cift=S.dosya.length>1,y=cift?k&1:0,im=y&&S.im[1]||S.im[0],i=cift?k>>1:k;return[im,(i%S.sut)*S.en,Math.floor(i/S.sut)*S.boy]};          // tek kareler henuz inmediyse bir onceki kare
const buyut=(k,w,h)=>{if(k.width<w||k.height<h){k.width=Math.max(k.width,w);k.height=Math.max(k.height,h)}};
function kisiCiz(V,o,s,kay,arka){ const so=o.sol??1; if(so<.02)return; const v=s.v||{}; let[ad,k]=o.k; if(!V.og[ad]?.im[0]){ad=["bekle_karsi","bekle_yukari","bekle_asagi","yuru"].find(a=>V.og[a]?.im[0]);k=0;if(!ad)return} const S=V.og[ad],oz=arka?.965:1,ol=V.metre*PXM*oz,AY=AYAK-(arka?17:0),w=S.en,h=S.boy,ax=S.ax,ay=S.ay,merk=540+(o.x-kay)*PXM; if(merk<540-VW/2-560||merk>540+VW/2+560)return;
  const[im,sx,sy]=kareYeri(S,k),X=merk-ax*ol,Y=AY-ay*ol,en=w*ol,boy=h*ol; buyut(g2,w,h); buyut(y2,w,h);
  gx.globalCompositeOperation="source-over"; gx.clearRect(0,0,g2.width,g2.height); gx.drawImage(im,sx,sy,w,h,0,0,w,h);
  const gd=v.golge??.5, yon=-(v.isikYonu??-.6), sil=(kg,kb,max)=>{ const W=Math.ceil(w/kg),Q=Math.ceil(h/kb); buyut(kc,W,Q); kx.globalCompositeOperation="source-over"; kx.clearRect(0,0,kc.width,kc.height); kx.imageSmoothingQuality="high"; kx.drawImage(g2,0,0,w,h,0,0,w/kg,h/kb); kx.globalCompositeOperation="source-in"; let f="#140c0a"; if(max){f=kx.createLinearGradient(0,ay/kb,0,(ay-max/V.metre)/kb);f.addColorStop(0,"rgba(16,9,8,1)");f.addColorStop(.35,"rgba(16,9,8,.6)");f.addColorStop(1,"rgba(16,9,8,0)")} kx.fillStyle=f; kx.fillRect(0,0,kc.width,kc.height); return[W,Q] };
  const by=o.yon<0?-1:1, px=8/ol, G=GOLGE[s.ad], koy=(W,Q)=>x.drawImage(kc,0,0,W,Q,-ax*ol,-ay*ol,W*px*ol,Q*px*ol); let[W,Q]=sil(px,px,G&&!G.duvar?G.z:0); x.save(); x.imageSmoothingQuality="high"; x.globalAlpha=(.42*gd+.06)*so*(G?1.15:1);
  if(!G){x.translate(merk,AY+1); x.transform(1,0,-yon*1.15,-.24,0,0); x.scale(by,1); koy(W,Q)}          // evde isik arkadan (lambalardan) gelir: golge bize dogru
  else { const KAT=arka?4:11; x.save(); x.beginPath(); x.rect(merk-900,G.dip,1800,200); x.clip(); x.globalAlpha*=G.gu; x.globalAlpha=1-(1-Math.min(.95,x.globalAlpha*GK))**(3/KAT); for(let n=0;n<KAT;n++){const u=n*10/(KAT-1);x.save(); x.translate(merk-6+1.2*u,AY-10+1.8*u); x.transform(1,0,-G.c,G.d,0,0); x.scale(by,1); koy(W,Q); x.restore()} x.restore();          // yerdeki parca, duvarin dibine kadar; katlar govdenin kalinligi
    const dx=(AYAK-G.dip)/G.d*G.c, kose=540+(-1.31-kay)*PXM; if(G.duvar&&merk+dx+90>kose){ x.beginPath(); x.rect(kose,0,3000,G.dip); x.clip(); x.translate(merk+dx,G.dip+(AYAK-G.dip)/G.d*G.k); x.scale(by*G.k,G.k); koy(W,Q) } }          // duvara cikan parca
  x.restore();
  if(s.ad==="ev"){ x.save(); x.beginPath(); x.ellipse(540+(PUF[0]-1410)-kay*PXM,PUF[1],PUF[2],PUF[3],0,0,7); x.clip(); x.drawImage(s.yakin,540-1410-kay*PXM,0,2820,1920); x.restore() }          // golge pufun ustune dusmesin
  [W,Q]=sil(6/ol,6/ol,.15); x.save(); x.imageSmoothingQuality="high"; x.globalAlpha=.62*so; x.translate(merk+yon*2,AY+3); x.scale(by*1.03,.22); x.drawImage(kc,0,0,W,Q,-ax*ol,-ay*ol,W*6,Q*6); x.drawImage(kc,0,0,W,Q,-ax*ol,-ay*ol+16,W*6,Q*6); x.restore();       // ayaklarin degdigi yer: her ayak icin ayri, kalkinca solar
  if(s.isik){ const q=kis((o.x+2.4)/1.2,0,3.999), i=Math.floor(q), u=1.75/V.metre, e=.62/V.metre; lx.imageSmoothingEnabled=false; for(const[z,j]of[[1,i],[q-i,i+1]]){ lx.globalAlpha=z; for(const[kx0,ke,hx0]of[[0,1,0],[0,8,8],[7,1,16]])for(const[ky0,kh,hy0]of[[0,1,0],[0,24,4],[23,1,28]])lx.drawImage(s.isik,j*8+kx0,ky0,ke,kh,hx0,hy0,8,kh===24?24:4) }          // yerin olculmus isigi (kaynak/isik_paket.py)
    gx.save(); gx.imageSmoothingQuality="high"; gx.globalCompositeOperation="multiply"; gx.globalAlpha=.86; if(o.yon<0){gx.translate(2*ax,0);gx.scale(-1,1)} gx.drawImage(lc,ax-e*1.5,ay-u*28/24,e*3,u*32/24); gx.restore();
    gx.globalCompositeOperation="destination-in"; gx.drawImage(im,sx,sy,w,h,0,0,w,h); gx.globalCompositeOperation="source-over"; }
  const ya=YANSIMA[s.ad]||0; if(ya){ yx.globalCompositeOperation="source-over"; yx.clearRect(0,0,y2.width,y2.height); yx.drawImage(g2,0,0); yx.globalCompositeOperation="destination-in"; const q=yx.createLinearGradient(0,ay,0,ay*.42); q.addColorStop(0,"rgba(0,0,0,1)"); q.addColorStop(1,"rgba(0,0,0,0)"); yx.fillStyle=q; yx.fillRect(0,0,y2.width,y2.height); const yk=3.5/ol,YW=Math.ceil(w/yk),YH=Math.ceil(h/yk); buyut(kc,YW,YH); kx.globalCompositeOperation="source-over"; kx.clearRect(0,0,kc.width,kc.height); kx.drawImage(y2,0,0,w,h,0,0,w/yk,h/yk); x.save(); x.globalAlpha=ya*so; x.imageSmoothingQuality="high"; x.translate(merk,AY+2); x.scale(by,-.92); x.drawImage(kc,0,0,YW,YH,-ax*ol,-ay*ol,YW*3.5,YH*3.5); x.restore(); }
  x.save(); x.globalAlpha=so; x.imageSmoothingQuality="high"; if(o.yon<0){x.translate(merk,0);x.scale(-1,1);x.drawImage(g2,0,0,w,h,X-merk,Y,en,boy)} else x.drawImage(g2,0,0,w,h,X,Y,en,boy); x.restore() }
// kucuk ekranlardaki (yer secme, karakter) sade cizim
function kisiBas(g,S,k,X,Y,ol){ if(!S?.im[0])return; const[im,sx,sy]=kareYeri(S,k); g.save();g.translate(X,Y);g.fillStyle="rgba(20,14,10,.34)";g.beginPath();g.ellipse(0,0,S.boy*ol*.15,S.boy*ol*.018,0,0,7);g.fill();g.imageSmoothingQuality="high";g.drawImage(im,sx,sy,S.en,S.boy,-S.ax*ol,-S.ay*ol,S.en*ol,S.boy*ol);g.restore() }

// ---------- yerlerin canli parcalari
const kapali=new Set();          // sondurulen lambalar: "ev:0"
const LKAT=(s,h)=>h.kat||(s.ad==="metro"||s.ad==="ev"&&h.x<700?"uzak":"yakin");          // lambanin durdugu katman
const parla=(X,Y,r,k,a)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${k},${a})`);g.addColorStop(1,`rgba(${k},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)};
const CAMASIR=[[375,342,58,70],[461,344,90,107],[581,334,55,78],[666,319,54,63]], KOMSU=[2338,612,96,126], CAY=[2285,1030], TOP=[1013,557,41];
function yaprak(X,Y,a,q,p,k,r=1){ if(r<=0)return; x.save();x.globalAlpha*=r;x.translate(X,Y);x.rotate(p<1?q*(1+a):a*6);x.scale(1,p<1?.35+.65*Math.abs(Math.sin(q*2.3+a*6)):.45);x.fillStyle=k%2?"#c22a72":"#d5488f";x.beginPath();x.ellipse(0,0,8,5.5,0,0,7);x.fill();x.restore() }
function canliCiz(s,kat,ofs,t){ const Q=u=>540+u-1410+ofs, go=(X,r)=>X>540-VW/2-r&&X<540+VW/2+r;          // Q: resimdeki x -> sahne
  let li=0; for(const[i,h]of(s.v?.hareket||[]).entries()){ const X=Q(h.x),Y=h.y,no=h.tur==="lamba"?li++:0;
    if(h.tur==="lamba"&&LKAT(s,h)===kat&&go(X,700)){ x.save(); if(kapali.has(s.ad+":"+no)){x.globalCompositeOperation="multiply";if(s.ad==="ev"){parla(X,Y,620,"62,54,72",.72);parla(X,Y,120,"70,62,66",.80)}else{parla(X,Y,520,"96,88,92",.34);parla(X,Y,46,"92,84,84",.78)}} else {x.globalCompositeOperation="lighter";parla(X,Y,Math.min(170,h.r||120),"255,226,170",.13+.012*Math.sin(t*1.7+rnd(i+1)*6))} x.restore() }
    if(h.tur==="toz"&&kat==="yakin"&&s.ad!=="sokak"&&s.ad!=="otobus"&&!AZ&&go(X,400))for(let k=0;k<5;k++){ const a=rnd(i*31+k*3+7),b=rnd(i*17+k*5+2),q=(t*(.02+.016*a)+b)%1,u=(rnd(k*7+i*3+4)-.5)*1.5*h.r+Math.sin(t*.35+a*9)*24,v=(.5-q)*1.5*h.r,o=Math.max(0,1-Math.hypot(u,v)/h.r)*Math.sin(Math.PI*q); x.fillStyle=`rgba(255,246,222,${.42*o*(.6+.4*Math.sin(t*.9+a*9))})`;x.beginPath();x.arc(X+u,Y+v,1.3+a*1.7,0,7);x.fill()} }          // toz yalniz isik huzmesinde
  if(kat==="yakin"&&SAAT[s.ad])saatCiz(SAAT[s.ad],Q,t); if(kat==="yakin")tepkiCiz(s,Q,t); if(AZ)return;
  if(s.ad==="sokak"){
    if(kat==="uzak"){ const q=t%19; if(q<2.6)for(let k=0;k<2;k++){const p=q/2.6-k*.10;if(p<0||p>1)continue;const X=Q(330+360*p),Y=250-170*p+18*Math.sin(p*5+k)+k*20,w=9*Math.sin(t*17+k*2);x.strokeStyle="rgba(48,42,48,.72)";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(X-10,Y-w);x.quadraticCurveTo(X-3,Y-2,X,Y);x.quadraticCurveTo(X+3,Y-2,X+10,Y-w);x.stroke()}          // iki serce
      for(const[k,[cx,cy,cw,ch]]of CAMASIR.entries())if(go(Q(cx),cw))for(let y=0;y<ch;y+=5){const w=(3*Math.sin(t*1.25+k*1.3)+1.3*Math.sin(t*2.3+k*2.1))*(y/ch)**1.4;x.drawImage(s.uzak,cx*s.uzak.width/2820,(cy+y)*s.uzak.height/1920,cw*s.uzak.width/2820,5*s.uzak.height/1920,Q(cx)+w,cy+y,cw,5.5)} }          // camasirlar
    if(kat==="yakin")for(let k=0;k<4;k++){ const P=11+3*rnd(k+3),n=Math.floor((t+k*3.1)/P),q=((t+k*3.1)/P-n)*P,a=rnd(n*13+k*7+1),b=rnd(n*5+k*11+2),dus=5.2+a; if(q>dus+1)continue; const p=Math.min(1,q/dus); yaprak(Q(1410+(1.6+2*b)*PXM)+Math.sin(q*1.7+a*6)*26*(1-p*.5),ara(AYAK-(2.75+.4*a)*PXM,AYAK-8+a*22,p),a,q,p,k,q>dus?1-(q-dus):Math.min(1,q*2)) } }          // begonvil yapraklari
  if(s.ad==="ev"){
    if(kat==="uzak"){const[wx,wy,ww,wh]=KOMSU,q=t%46,o=q>30?Math.min(1,(q-30)/.5)*Math.min(1,(46-q)/.5):0;if(o>0){x.save();x.globalCompositeOperation="multiply";x.fillStyle=`rgba(58,62,96,${.93*o})`;x.fillRect(Q(wx),wy,ww,wh);x.restore()}}          // karsi evde isik soner, yanar
    if(kat==="yakin"&&go(Q(CAY[0]),80))for(let k=0;k<9;k++){const p=(t*.15+k/9)%1;parla(Q(CAY[0])+Math.sin(p*5+k*.7+t*.7)*9*p,CAY[1]-104*p,5+13*p,"255,248,236",.30*Math.sin(Math.PI*p))} } }          // cay buhari
const SAAT={metro:{x:763,y:240,r:58,s:()=>{const d=new Date;return[d.getHours(),d.getMinutes()]}},okul:{x:2463,y:195,r:56,s:()=>[10,38]},ev:{x:1477,y:197,r:60,s:()=>[19,24]}};          // metroda gercek saat; okulda gunduz, evde aksam
function saatCiz(S,Q,t){ const[a,b]=S.s(),X=Q(S.x),Y=S.y; if(X<540-VW/2-90||X>540+VW/2+90)return; const n=Math.floor(t),z=t-n,sn=(n+(z<.12?z/.12:1))*6, kol=(der,l,g,r,k)=>{const u=der*Math.PI/180;x.strokeStyle=r;x.lineWidth=g;x.beginPath();x.moveTo(X-Math.sin(u)*k,Y+Math.cos(u)*k);x.lineTo(X+Math.sin(u)*l,Y-Math.cos(u)*l);x.stroke()};
  x.save();x.lineCap="round";x.shadowColor="rgba(30,18,10,.4)";x.shadowBlur=3;x.shadowOffsetX=1.5;x.shadowOffsetY=2.5; kol(a%12*30+b*.5,S.r*.52,6,"#2b2622",8); kol(b*6,S.r*.76,4,"#2b2622",9); kol(sn,S.r*.80,1.8,"#b3392c",13); x.shadowColor="transparent";x.fillStyle="#2b2622";x.beginPath();x.arc(X,Y,4.5,0,7);x.fill();x.restore() }
const TUT=[486,613,932,1040,2106,2222,2479,2588], TUTY=156;          // otobus tutamaclarinin asildigi yerler
function tutamacCiz(s,ofs,t){ if(!s.tut)return; const w=s.tut.width,g=s.tut.height; for(const[i,u]of TUT.entries()){ const X=540+u-1410+ofs; if(X<540-VW/2-120||X>540+VW/2+120)continue; x.save();x.translate(X,TUTY);x.rotate(AZ?0:.045*Math.sin(t*5+i*.7)+.02*Math.sin(t*2.3+i));x.drawImage(s.tut,-w/2,77-TUTY,w,g);x.restore() } }

// ---------- dokununca tepki veren esyalar (resim pikselinde yer ve yaricap)
const saatYaz=([a,b])=>`Saat ${String(a).padStart(2,"0")}.${String(b).padStart(2,"0")}`, tikla=()=>{ton(150,0,.09,.5,"sine",70);ton(150,.17,.09,.5,"sine",70);ton(140,.36,.1,.45,"sine",66)};
const lamba=(yer,n)=>()=>{const k=yer+":"+n;kapali.has(k)?kapali.delete(k):kapali.add(k);hisir(0,.025,.3,2400,1)};
const OBJ={
 metro:[
  {x:763,y:240,r:80,alta:1,yap(){for(let i=0;i<3;i++)hisir(i*.28,.03,.12,2600,5);return saatYaz(SAAT.metro.s())}},
  {x:2100,y:672,r:62,sure:1.6,kutu:1,yap(){ton(988,0,.9,.16);ton(784,.42,1.1,.16);return"Tren birazdan kalkacak."}},
  {x:1780,y:760,r:150,yap(){for(let i=0;i<3;i++)ton(1175,i*.24,.13,.05,"square");return"Kapılar kapanıyor."}},
  {x:2013,y:1020,r:90,yap(){ton(420,0,.12,.10,"triangle",300);hisir(0,.10,.2,900,1);return"Çöpünü buraya at."}}],
 okul:[
  {x:2463,y:195,r:76,alta:1,yap(){for(let i=0;i<18;i++)ton(i%2?1318:1046,i*.065,.09,.07,"triangle");return"Zil çaldı!"}},
  {x:TOP[0],y:TOP[1],r:58,sure:1.9,top:1,yap(){for(const[b,g]of[[.62,.42],[1.08,.3],[1.42,.2],[1.68,.12]])ton(120,b,.12,g,"sine",58)}},
  {x:2467,y:800,r:150,yap(){tikla();return"Şu an ders var."}},
  {x:944,y:181,r:80,yap:lamba("okul",0)},{x:2158,y:181,r:80,yap:lamba("okul",1)},
  {x:2048,y:530,r:60,yap(){hisir(0,.5,.05,700,1);return"Dünya burada, kelimeler nerede?"}}],
 sokak:[
  {x:1720,y:1010,r:190,yap(){for(let i=0;i<9;i++)ton(2349+i%2*280,i*.055,.3,.05);return"Zırr zırr!"}},
  {x:2660,y:790,r:140,yap(){tikla();return"Kimse açmadı."}},
  {x:2200,y:170,r:230,sure:5,yaprak:1,yap(){hisir(0,.6,.10,3200,.8)}},
  {x:2190,y:530,r:170,yap(){ton(300,0,.1,.1,"triangle",240);hisir(0,.08,.2,1200,1);return"Pencere kapalı."}}],
 otobus:[
  ...[863,1997,2702].map(X=>({x:X,y:727,r:62,sure:5,durak:1,yap(){ton(1319,0,.5,.14);ton(1047,.16,.7,.12);return"Bir sonraki durakta duracak."}})),
  {x:858,y:832,r:52,sure:1.2,kart:1,yap(){ton(1760,0,.11,.05,"square");ton(2217,.13,.16,.05,"square");return"Kart okundu."}},
  {x:2380,y:950,r:62,yap(){hisir(0,.2,.12,1500,.8);return"Biri çantasını unutmuş."}}],
 ev:[
  {x:1477,y:197,r:76,alta:1,yap(){ton(392,0,1.6,.16,"triangle");ton(784,0,.9,.05);return saatYaz(SAAT.ev.s())}},
  {x:1731,y:760,r:86,yap:lamba("ev",0)},{x:2705,y:657,r:86,yap:lamba("ev",1)},{x:506,y:758,r:60,yap:lamba("ev",2)},
  {x:2285,y:1010,r:60,yap(){ton(2093,0,.35,.05);ton(3136,.02,.3,.03);return"Çay hâlâ sıcak."}},
  {x:1775,y:1390,r:110,yap(){hisir(0,.28,.16,3000,.7);return"Biri yarım bırakmış."}}] };
function objDokun(xm,Y){ const s=SAHNELER[D.s],px=1410+xm*PXM; let en=null,ed=1; for(const o of OBJ[s.ad]||[]){const q=Math.hypot(px-o.x,Y-o.y)/o.r;if(q<ed){ed=q;en=o}} if(!en)return false; en.t=D.T; const m=en.yap(); const q=Math.min(.42,en.r/PXM*.8); if(m)etiketKoy((en.x-1410)/PXM,(AYAK-en.y)/PXM+q,m,2.4,null,(AYAK-en.y)/PXM-q),D.et.alta=en.alta; return true }
const etiketKoy=(bx,by,m,sure=2.4,kim,alt)=>{D.et={x:bx,y:by,m,t:D.T,sure,kim,alt}};
function tepkiCiz(s,Q,t){ for(const o of OBJ[s.ad]||[]){ if(o.t==null||t-o.t>(o.sure||0))continue; const q=t-o.t,X=Q(o.x);
    if(o.top){ const[tx,ty,r]=TOP,g=s.yakin.width/2820,yk=q<.62?1-((q-.31)/.31)**2:q<1.08?.55*(1-((q-.85)/.23)**2):q<1.42?.28*(1-((q-1.25)/.17)**2):q<1.68?.12*(1-((q-1.55)/.13)**2):0; x.drawImage(s.yakin,(tx+62)*g,(ty-r-3)*g,(2*r+6)*g,(2*r+2)*g,X-r-3,ty-r-3,2*r+6,2*r+2); x.save(); x.translate(X,ty-170*Math.max(0,yk)); x.rotate(2*Math.PI*yum(q/1.75)); x.beginPath(); x.arc(0,0,r-2,0,7); x.clip(); x.drawImage(s.yakin,(tx-r)*g,(ty-r)*g,2*r*g,2*r*g,-r,-r,2*r,2*r); x.restore() }          // top sekiyor
    if(o.kutu){x.save();x.globalCompositeOperation="lighter";parla(X,o.y-34,46,"255,90,60",.75*Math.abs(Math.sin(q*6))*(1-q/1.6));x.restore()}
    if(o.kart){x.save();x.fillStyle=`rgba(70,235,120,${.8*(1-q/1.2)})`;x.fillRect(X-20,801,40,29);x.restore()}
    if(o.durak){x.save();x.font="800 25px Consolas,monospace";x.textAlign="center";x.fillStyle=`rgba(214,40,28,${q%1<.65?1:.25})`;x.fillText("DURACAK",Q(518),432);x.restore()}
    if(o.yaprak)for(let k=0;k<12;k++){const a=rnd(k*7+Math.floor(o.t*9)),b=rnd(k*3+2),p=Math.min(1,q/(2.6+a*1.4));yaprak(Q(1980+560*b)+Math.sin(q*2+a*6)*30,ara(150+130*a,AYAK-6+20*a,p),a,q,p,k,Math.min(1,(5-q)*1.5))} } }
function etiketCiz(kay){ const e=D.et; if(!e)return; const q=D.T-e.t; if(q>e.sure){D.et=null;return} const k=VH/M, p=17.5*k, X0=540+((e.kim?e.kim.bx:e.x)-kay)*PXM, Y=AYAK-e.y*PXM, a=yum(q/.16)*yum((e.sure-q)/.25); x.save(); x.font=`700 ${p}px "Segoe UI",system-ui,Roboto,sans-serif`; const L=satirla(x,e.m,Math.min(VW*.62,300*k)),w=Math.max(...L.map(m=>x.measureText(m).width))+p*1.7,h=L.length*p*1.28+p*1.05,X=kis(X0,540-VW/2+w/2+14*k,540+VW/2-w/2-14*k),ters=e.alt!=null&&(e.alta||Y-h-14*k<Y0+(GENIS?8:76)*k),YU=ters?AYAK-e.alt*PXM+14*k:Math.max(Y0+76*k,Y-h-14*k),u=kis(X0-X,-w/2+p*1.4,w/2-p*1.4);
  x.globalAlpha=a; x.translate(X,YU+h); x.scale(.92+.08*a,.92+.08*a); x.shadowColor="rgba(10,14,20,.34)";x.shadowBlur=18;x.shadowOffsetY=6; x.fillStyle="#fffdf6"; x.beginPath(); x.roundRect?x.roundRect(-w/2,-h,w,h,p*.9):x.rect(-w/2,-h,w,h); if(ters){x.moveTo(u-p*.55,1-h);x.lineTo(u,-h-p*.72);x.lineTo(u+p*.55,1-h)}else{x.moveTo(u+p*.55,-1);x.lineTo(u,p*.72);x.lineTo(u-p*.55,-1)} x.fill(); x.shadowColor="transparent"; x.fillStyle="#20303a"; x.textAlign="center"; x.textBaseline="middle"; L.forEach((m,i)=>x.fillText(m,0,-h+p*.56+(i+.5)*p*1.28)); x.restore() }

// ---------- sakli kelimelerin yazili oldugu esyalar
const ISIKR={metro:[250,236,214],okul:[255,240,216],sokak:[255,232,200],otobus:[250,238,218],ev:[212,184,154]};          // yerin isik rengi (ayni yerdeki beyaz esyalardan)
function esyaIsik(s,e){ try{ const w=e.im.width,h=e.im.height,[k,g]=tuv(),[b,q]=tuv(),n=14; k.width=w;k.height=h;b.width=b.height=n; const Hh=e.h*PXM,W=Hh*w/h,r=ISIKR[s.ad]||[255,255,255];
    q.imageSmoothingQuality="high"; q.fillStyle="#888"; q.fillRect(0,0,n,n); q.drawImage(s.yakin,1410+e.x*PXM-W*.6,AYAK-e.y*PXM-Hh*.6,W*1.2,Hh*1.2,0,0,n,n); const d=q.getImageData(0,0,n,n),L=[]; for(let i=0;i<n*n;i++)L.push(.3*d.data[4*i]+.59*d.data[4*i+1]+.11*d.data[4*i+2]); const m=[...L].sort((a,b)=>b-a)[Math.floor(n*n*.12)]||1;
    for(let i=0;i<n*n;i++){const v=e.isiksiz?1:kis(L[i]/m,.80,1);for(let c=0;c<3;c++)d.data[4*i+c]=r[c]*v*(e.koyu||1);d.data[4*i+3]=255} q.putImageData(d,0,0);
    g.drawImage(e.im,0,0); g.globalCompositeOperation="multiply"; g.imageSmoothingQuality="high"; g.drawImage(b,0,0,w,h); g.globalCompositeOperation="destination-in"; g.drawImage(e.im,0,0); return k }catch(_){return e.im} }          // esya, durdugu yerdeki gunes ve golgeyi alir (yer yuklenince bir kez)
function esyaKuc(s,e,w){ const t=e.im2||(e.im2=esyaIsik(s,e)), m=x.getTransform(), p=Math.max(8,Math.round(w*Math.hypot(m.a,m.b))); if(p*1.6>=t.width)return t; const b=p>1.35*Math.round(w*c.height/VH)?2*Math.round(w*c.height/VH):p; if(e.kb===b||e.kb&&Math.abs(e.kb-b)<3)return e.kc; let q=t; while(q.width>b){const W=Math.max(b,Math.ceil(q.width/2)),[n,g]=tuv();n.width=W;n.height=Math.max(1,Math.round(W*t.height/t.width));g.imageSmoothingQuality="high";g.drawImage(q,0,0,n.width,n.height);q=n} e.kb=b; return e.kc=q }          // kucuk ekranda yazi parcalanmasin: yari yariya kucultulur
function esyalar(s,kay){ for(const e of s.ek){ const X=540+(e.x-kay)*PXM; if(D.faz!=="yakin"&&(X<540-VW/2-400||X>540+VW/2+400))continue; const h=e.h*PXM*e.im.height/(e.im.height-52*e.im.height/Math.max(e.im.width,e.im.height)*.6), w=h*e.im.width/e.im.height, yer=e.y<.15; let a=e.aci??(["not","kagit","cikartma","kart"].includes(e.tip)?(rnd(e.x*7+3)-.5)*.10:0); if(D.ip&&D.ip.e===e){const q=D.T-D.ip.t;if(q<2.6)a+=Math.sin(q*13)*.10*Math.exp(-q*1.1)}
    if(e.dip!=null){const Y=AYAK-e.dip*PXM,r=w*.56;x.save();x.translate(X+3,Y);x.scale(1,.11);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,"rgba(20,10,6,.62)");g.addColorStop(.55,"rgba(20,10,6,.38)");g.addColorStop(1,"rgba(20,10,6,0)");x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore()}          // bastigi yerdeki golge
    x.save(); if(e.kes!=null){x.beginPath();x.rect(X-w,0,2*w,AYAK-e.kes*PXM);x.clip()} x.translate(X,AYAK-e.y*PXM); if(yer){const q=D.faz==="yakin"&&D.sec===e?(D.kapa!=null?1-yum((D.t-D.kapa)/.45):yum(D.t/.75)):0;x.transform(1,0,-.25*(1-q),ara(.42,1,q),0,0)} x.rotate(a); if(yer&&D.sec===e&&D.faz==="yakin"){const q=D.kapa!=null?1-yum((D.t-D.kapa)/.45):yum(D.t/.75),k=c.height/VH;x.shadowColor=`rgba(22,13,7,${.55*q})`;x.shadowBlur=34*k*q;x.shadowOffsetX=10*k*q;x.shadowOffsetY=30*k*q} x.drawImage(esyaKuc(s,e,w),-w/2,-h/2,w,h); x.restore();
    if(D.faz==="kes"&&!D.bul.has(e.k))parilti(e,X,w,h) } }
// ipucu istenince ya da uzun sure dokunulmazsa bulunmamis esyanin ustunden bir isik gecer
function parilti(e,X,w,h){ const ip=D.ip&&D.ip.e===e&&D.T-D.ip.t<3; if(!ip&&(AZ||D.yur||D.T-D.dokT<9))return; const q=ip?(D.T-D.ip.t)%1:(D.T-D.dokT-9+rnd(e.x*3+1)*2.2)%4.4; if(q>1)return; const Y=AYAK-e.y*PXM-h*.30,s=Math.sin(Math.PI*q),r=(13+.05*h)*(.6+.4*s),k=X+w*(.30-.6*q)*.8; x.save(); x.globalCompositeOperation="lighter"; parla(k,Y,r*2.2,"255,244,214",.42*s); x.fillStyle=`rgba(255,252,240,${.9*s})`; x.translate(k,Y); x.beginPath(); for(let i=0;i<8;i++){const a=i*Math.PI/4,u=i%2?r*.16:r;x.lineTo(Math.cos(a)*u,Math.sin(a)*u)} x.fill(); x.restore() }

// ---------- sahne
const UZK={sokak:.85,okul:.85,ev:.85};          // uzak katmanin kayma payi; dusuk olursa kapinin/kosenin arkasina resmin bos kenari gelir
const kamera=ox=>kis((ox-DURX)*.22,-Math.min(.42,KX),Math.min(.75,KX));
function sahneCiz(i,o,kzor,onSol=0){ const s=SAHNELER[i], kay=kzor??kamera(o.x), T=D.T; x.save();
  const lev=(im,h)=>x.drawImage(im,540-1410-kay*PXM*h,0,2820,1920), UZ=UZK[s.ad]??.15, sinir=Math.max(0,1410-VW/2), so=kis(-kay*PXM*1.5,-sinir,sinir);          // so: on katman, kenari ekrana girmeden
  if(s.ad==="otobus"){ x.save(); if(!AZ)x.translate(0,Math.sin(T*9.1)*.9+Math.sin(T*5.3)*1.1); const im=s.serit,BY=7398,u=(T*430)%BY; for(let n=-1;n<2;n++){const X=540-VW/2-200+u+n*BY;if(X>540+VW/2+4||X+BY<540-VW/2-4)continue;x.drawImage(im,X,430,BY+1,780)} x.restore() } else lev(s.uzak,UZ); canliCiz(s,"uzak",-kay*PXM*UZ,T);
  lev(s.yakin,1); if(s.yama){const y=TURV.yama[s.ad];x.drawImage(s.yama,540-1410-kay*PXM+y.x,y.y)} tutamacCiz(s,-kay*PXM,T); esyalar(s,kay); canliCiz(s,"yakin",-kay*PXM,T);
  if(N.gor&&(D.faz==="kes"||D.faz==="yakin"))kisiCiz(N.v,{x:N.bx,yon:N.yon,k:yDurus(N),sol:1-onSol},s,kay,1); kisiCiz(D.v,o,s,kay);
  if(onSol<1){x.save();x.globalAlpha=1-onSol;if(s.ad==="sokak"&&!AZ){x.translate(540-1410+so,0);x.rotate(.0055*Math.sin(T*.9)+.003*Math.sin(T*2.1));x.drawImage(s.on,0,0,2820,1920)}else x.drawImage(s.on,540-1410+so,0,2820,1920);x.restore()} if(D.faz==="kes")etiketCiz(kay); x.restore() }
const PLAN=()=>D.gor.plan?1.5:2.3;
function planCiz(s,t,kay=0){ const o=1.02+.075*yum(t/PLAN()), sar=AZ?0:s.ad==="otobus"?Math.sin(D.T*7)*1.6:Math.sin(D.T*1.3)*2.2; x.save(); x.translate(540+kay+(AZ?0:Math.sin(D.T*.9)*3),960+sar); x.scale(o,o); if(GENIS&&s.plang){const k=Math.max(VW/s.plang.width,VH/s.plang.height);x.drawImage(s.plang,-s.plang.width*k/2,Y0+VH/2-960-s.plang.height*k/2,s.plang.width*k,s.plang.height*k)} else if(s.plan||s.plang){const im=s.plan||s.plang,k=Math.max(1,VW/1080)*1920/im.height;x.drawImage(im,-im.width*k/2,Y0+VH/2-960-(GENIS?.38:.5)*im.height*k,im.width*k,im.height*k)} x.restore() }
