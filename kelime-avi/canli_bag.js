"use strict";
// Canli ogrencinin oyuna baglandigi yer. Eskiden her hareket hazir karelerden (kisi basina 21 MB) oynatiliyordu; simdi ogrenci 3B olarak o anda cizilir (kisi basina 2,5 MB).
// Kisi (K: D oyuncu, N arkadas, YK yol ekrani) = {v, bx, yon, hx, sec, yur}. K.C: canli durumu (canli.js). WebGL2 yoksa eski kareler kullanilir.
const CB={m:null,bek:{},hat:{}}, canliMi=()=>CB.m??=VARLIK.ogr3b!==0&&!!window.WebGL2RenderingContext&&typeof CANLI==="object"&&KGL.hal>=0;
const CANLI_OG={im:[1],kim:[],kr:[1],n:30,canli:1}, CANLI_DOS=k=>["_govde.webp","_bas.webp","_govde_n.webp","_bas_n.webp"].map(a=>"varlik/ogr/"+k+a).concat([".json",".bin","_sac.bin"].map(a=>"varlik/ogr/ogr_"+k+a));
function canliOyuncu(ad){ const k=ad.startsWith("kiz")?"kiz":"erkek",V={ad,canli:1,kim:k,canta:ad.includes("_canta"),M:null,metre:.0024,z:1,adim:1.4,yol:{},basis:{}}; V.seri=new Proxy({},{get:(_,a)=>typeof a==="string"?{n:30,dosya:[],ay:800}:undefined}); V.og=new Proxy({},{get:(_,a)=>typeof a==="string"&&V.M?CANLI_OG:undefined});
  // dosya inmezse ekranlar yeniden istemesin: 4, 8, 16... en cok 60 sn beklenir (adla cagiran yere giris beklemez, dugmesi hemen dener); internet gelince sayac sifirlanir
  V.al=a=>{ if(V.yuk)return V.yuk; if(!a&&canliBekle(V))return Promise.reject(Error("bekle")); return V.yuk=CANLI.yukle(k).then(M=>{V.M=M;CB.hat[k]=0},e=>{V.yuk=null;CB.bek[k]=performance.now()+Math.min(60000,4000*2**(CB.hat[k]||0));CB.hat[k]=(CB.hat[k]||0)+1;throw e}) }; return V }
const canliBekle=V=>!!V?.canli&&performance.now()<(CB.bek[V.kim]||0); addEventListener("online",()=>{CB.bek={};CB.hat={}});
// ekran karti yolu acilmazsa eski karelere donulur
function canliBirak(){ CB.m=false; for(const a in OYN)delete OYN[a]; D.v=oyuncu(KISI_AD()); Object.assign(N,{v:null,gor:0,soru:null,konus:null,yur:null,haz:0});sorCiz();D.et=null;D.yur=null;D.hx=null;D.hz=-1;arkaYukle(); setTimeout(()=>{if(D.faz==="yol"&&D.git>=0)yereGit(D.hedef,1)},0); setTimeout(()=>{try{if(YUK.kurulu())cevrimdisi()}catch(e){}},9000) }
// baglanti koparsa (telefon arkaya alininca olur) kisi_gl.js kendini yeniler; 9 saniyede acilmazsa eski karelere donulur
const canliHazir=()=>{ if(KGL.kur()){CB.f=0;return true} const n=performance.now(); if(!CB.f||n-(CB.s||0)>1500){CB.f=n;CB.y=0} CB.s=n; if(!KGL.koptu){canliBirak();return false} if(n-(CB.y||0)>700){CB.y=n;KGL.yenile();if(KGL.kur()){CB.f=0;return true}} if(n-CB.f>9000&&navigator.onLine!==false)canliBirak(); return false };          // sure yalniz ekranda gecirilen zamandir; internet yokken eski kareler inemeyecegi icin denemeye devam edilir
// kisa ve genis ekran: ogrenci sol uca gidince alttaki kutu saga gecer, ayagini kapatmaz
function kutuYer(){ const k=document.body.classList,s=k.contains("kutuS"); if(!GENIS||!k.contains("kisa")){if(s)k.remove("kutuS");return} const X=((D.bx-D.kx)*PXM*OL+TG/2)*MG/TG; if(!s&&X<440)k.add("kutuS");else if(s&&X>490)k.remove("kutuS") }
const canliHal=K=>{ const M=K.v?.M; if(!M)return null; let C=K.C; if(!C||C.M!==M||Math.abs(C.x-K.bx)>.4){C=K.C=CANLI.kisi(M,K.bx,K.yon);C.P=D.P||0;C.hb=[0,0]} C.cantali=!!K.v.canta; return C };
// bakis: duvardaki bir noktaya (x,y metre) ya da kisiye. Duvar yuruyus cizgisinin 1,25 m arkasinda; + yatay kameraya dogru
const bakYon=(K,C,X,Y,z=-1.25)=>{const f=(X-K.bx)*C.yon;return[Math.max(-68,Math.min(68,Math.atan2(z,Math.max(f,.02))*57.3)),Math.max(-32,Math.min(38,Math.atan2(Y-C.M.boy*.93,Math.hypot(f,z))*57.3))]};
function canliBak(K,C){ const ana=K===D, gz=ana&&SAHNEDE.has(D.faz), e=gz?K.sec||(["plan","merak","panel","gir"].includes(D.faz)?ESYALAR(D.s).at(-1):null):null, T=D.P||0;
  if(ana&&D.tam!=null&&!K.yur&&D.T-D.tam<1.25){const t=D.T-D.tam;C.hb=[34,-3-9*Math.max(0,Math.sin(t*9.5))*Math.min(1,(1.25-t)*3)];return}          // anladi: kameraya donup bas sallar
  if(Math.abs(C.v)>.35){C.hb=e&&Math.abs(e.x-K.bx)<1.4?bakYon(K,C,e.x,e.y).map((q,i)=>q*(i?.7:.45)):[C.gez?.[0]*.35||4,-3];C.gezT=T+1.2;return}
  C.yz=e?0:1; if(e){const q=bakYon(K,C,e.x,e.y);C.hb=[Math.max(-66,Math.min(66,q[0]-20*(C.ac||0))),q[1]];return} if(N.gor&&(ana?N.soru:N.konus!=null)){const o=ana?N:D,f=(o.bx-K.bx)*C.yon;C.hb=[f>0?-8:46,ana?1:-1];return}
  if(T>(C.gezT||0)){C.gezT=T+2.6+Math.random()*4.2;const L=[[4,-2],[22,-4],[34,-1],[-6,2],[-30,5],[12,-8],[16,0]];let n=Math.floor(Math.random()*L.length);if(L[n]===C.gez)n=(n+1)%L.length;C.gez=L[n]} C.hb=C.gez||[10,-2] }
function canliIler(K,C,dt,g){ canliBak(K,C); C.telH=K===D?telHal():0; if(C.telH===2)C.hb=[10,-24]; const b=CANLI.adim(C,dt); C.P=D.P||0; if(g&&b.length)for(const _ of b)if(Math.abs(C.v)>.25)adimCal(g*(.7+.3*Math.min(1,Math.abs(C.v)/1.28)),C.x); return b }
// yuru.js'teki yAdim ile ayni sozlesme: 0 yuruyor ya da duruyor, 1 durmak uzere, 2 vardi
function canliAdim(K,dt,g=.5){ const C=canliHal(K); if(!C)return 0; if(K.hx!=null&&(!K.yur||K.yur.h!==K.hx||K.yur.e!==K.sec))K.yur={canli:1,q:[],i:0,h:K.hx,e:K.sec}; if(!K.yur){if(C.yon!==K.yon)C.yon=K.yon;return 0} if(C.hx==null&&K.hx==null){K.yur=null;return 0}
  C.x=K.bx; C.hx=K.hx; canliIler(K,C,dt,g); K.bx=C.x; if(C.hx!=null){K.yon=C.yon;return Math.abs(C.hx-C.x)<.16&&Math.abs(C.v)<.75?1:0}
  const e=K.yur.e; if(e&&(e.x-K.bx)*K.yon<-.05)K.yon=-K.yon; C.yon=K.yon; K.hx=null;K.yur=null;K.bosT=D.T; return 2 }
// yere giris: kapidan yuruyerek gelir. n: varis suresi (bir kez hesaplanir)
const canliGir=V=>V.girN??=(()=>{const c=CANLI.kisi(V.M,GIRX,1);c.v=1.28;c.hx=DURX;let n=0;while(c.hx!=null&&n<400){CANLI.adim(c,1/60);n++}return n/60})();
function canliBaslat(K,x,v){ K.bx=x;K.yon=1;K.C=null;const C=canliHal(K);if(C){C.v=v;C.ev=.1} return C }
const canliBoy=VM=>{const w=Math.ceil(1.24/VM),h=Math.ceil(1.93/VM);return{w,h,ax:w/2,ay:h-Math.ceil(.075/VM)}};
const canliVM=pm=>Math.max(1/pm,1.24/(KGL.TE-1),1.93/(KGL.TB-1));          // piksel basina metre: ekranin kendi pikseli, ara dokuya sigdigi kadar
const canliIsik=(s,v)=>{const y=v?.isikYonu??-.6;return{yon:[y*.95,.66,.62],ayon:[-y*.9,.42,-.7],ev:s.ad==="ev"?1:0}};
const canliKare=(C,T,VM,canta,kx,isik,aciEk)=>KGL.canli((gl,fb)=>{try{CANLI.ciz(gl,C,{fb,W:KGL.TE,H:KGL.TB},{VM,ax:T.ax,ay:T.ay,canta,kx,ters:1,isik,kaba:KAL.k<1})}catch(e){if(!gl.isContextLost()){console.warn("canli birakildi:",e.message);setTimeout(()=>{if(CB.m)canliBirak()},0)}}});          // cihaz cizemezse oyun durmaz, eski karelere gecilir
function canliKisi(V,o,s,kay,arka,K){ if(!canliHazir())return; const so=o.sol??1,C=canliHal(K); if(so<.02||!C)return; const dt=(D.P||0)-(C.P||0); if(dt>0){C.hx=K.yur?K.hx:null;if(!K.yur&&C.yon!==K.yon)C.yon=K.yon;canliIler(K,C,Math.min(.3,dt),0)}
  const v=s.v||{},dol=dolan(s,o.x),oz=(arka?.965:1)*(1+.022*dol),M=x.getTransform(),VM=canliVM(PXM*oz*Math.hypot(M.a,M.b)),ol=VM*PXM*oz,AY=AYAK-(arka?17:0)+38*dol,merk=540+(o.x-kay)*PXM; if(merk<540-VW/2-560||merk>540+VW/2+560)return; kisiGL(V,o,s,kay,arka,K,null,"",0,so,v,VM,ol,AY,merk,C) }
// ayagin yere degdigi yerdeki koyuluk, tabanin biciminde: topuk kalkinca yalniz parmak ucunun altinda, topukla basarken yalniz topugun altinda. pm: metre basina ekran birimi
const AYK_IZ=()=>{if(AYK_IZ.k)return AYK_IZ.k;const k=AYK_IZ.k=document.createElement("canvas");k.width=k.height=96;const g=k.getContext("2d"),G=g.createRadialGradient(48,48,0,48,48,48);for(const[a,b]of[[0,1],[.45,.9],[.68,.5],[.86,.14],[1,0]])G.addColorStop(a,`rgba(13,9,8,${b})`);g.fillStyle=G;g.fillRect(0,0,96,96);return k};
// ayakkabinin ucunun yerden yuksekligi: topuk kalkinca parmak kemigi yukselir ama ucu hala yerdedir
const burunY=(C,M,b)=>{const q=C.c.q,i=b*4,x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],vx=.048,vy=-M.yer[b][1],a=-2*z*vy,c=2*z*vx,d=2*(x*vy-y*vx);return C.c.p[b*3+1]+vy+w*c+z*a-x*d};
function ayakAlti(g,C,merk,AY,pm,so){ const M=C.M,p=C.c.p,k=AYK_IZ(); g.save(); for(const n of["L","R"]){const a=M.i[n+" Foot"],b=M.i[n+" Toe0"],dx=p[b*3]-p[a*3],dz=p[b*3+2]-p[a*3+2],u=Math.hypot(dx,dz)||1,ux=dx/u,uz=dz/u,qa=Math.exp(-Math.max(0,p[a*3+1]-M.yer[a][1])/.016),qb=Math.max(Math.exp(-Math.max(0,p[b*3+1]-M.yer[b][1])/.016),Math.exp(-Math.max(0,burunY(C,M,b))/.016));
    const s0=(u-.015)*(1-qa)-.045*qa,s1=.03*(1-qb)+(u+.062)*qb,m=(s0+s1)/2,h=Math.max(.03,(s1-s0)/2),X=merk+(p[a*3]+ux*m)*pm,Y=AY+(p[a*3+2]+uz*m)*pm*.18+.004*pm,ax=Math.abs(ux),az=Math.abs(uz),rx=h*ax+.043*az,ry=(h*az+.043*ax)*.18,f=Math.max(qa,qb);          // s0-s1: tabanin yere degen parcasi, bilekten one dogru
    for(const[ex,ey,al]of[[.075,.019,.20*Math.sqrt(f)],[.022,.007,.60*f]]){const W=(rx+ex)*pm,H=(ry+ey)*pm;g.globalAlpha=al*so;g.drawImage(k,X-W,Y-H,2*W,2*H)}} g.restore() }
// kucuk ekranlar (yol, Karakter): sade isikta tek kisi. pm: cizim birimi basina metre degil, metre basina birim
function canliBas(g,C,canta,X,Y,pm,kx=0){ if(!C||!canliHazir())return; const q=g.getTransform().a,VM=canliVM(pm*q),T=canliBoy(VM),k=VM*pm; canliKare(C,T,VM,canta,kx,{yon:[-.45,.66,.66]}); const cv=KGL.ciz({w:T.w,h:T.h,ax:T.ax,ay:T.ay,VM,by:1,ten:0},[{X:0,Y:0,W:T.w,H:T.h,R:[0,0,T.w,T.h],mod:0,egim:0}]);
  g.save();g.translate(X,Y);{const R=pm*.42,G=g.createRadialGradient(0,0,0,0,0,R);G.addColorStop(0,"rgba(12,8,6,.6)");G.addColorStop(.5,"rgba(12,8,6,.32)");G.addColorStop(1,"rgba(12,8,6,0)");g.save();g.scale(1,.15);g.fillStyle=G;g.fillRect(-R,-R,2*R,2*R);g.restore()} g.imageSmoothingQuality="high";g.drawImage(cv,0,0,T.w,T.h,-T.ax*k,-T.ay*k,T.w*k,T.h*k);g.restore() }
