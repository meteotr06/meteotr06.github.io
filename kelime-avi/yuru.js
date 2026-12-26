"use strict";
// Yuruyus: gercek insan kaydindan basilmis kareler (saniyede 60). yol: her karede alinan yol, basan ayaktan olculdu; bu yuzden ayak kaymaz.
// kalk -> yuru (64 kare = 2 adim) -> KAPI karesinde dur (B: oburu ayakla). Arkaya: don (yerinde) ya da donyur (donerek yuru).
// Parca = {a:seri, k:kare, d:yol, s:kac kare durur, y:yon}.   K = kisi: {v:oyuncu, bx:yer, yon, hx:hedef, sec:gidilen esya, yur:plan}
const KAPI={6:"kisaB",18:"durA",38:"kisaA",50:"durB"}, TEMPO=1, KARE60=s=>{const f=s*60,r=Math.round(f);return Math.abs(f-r)<.15?r:f};
// her hareketin hizi (kayittaki 60 kare/sn'nin kac kati): kalkis ve donus cabuk, yuruyuse yaklasirken yuruyusun hizina iner; durusun son yerlesmesi de cabuk
const HIZ=1.38, hizi=(a,k)=>a==="yuru"||a==="yuruB"||a.startsWith("kisa")||a==="tekA"?HIZ:a==="kalk_karsi"?2.6-(2.6-HIZ)*yum((k-14)/34):a==="don"||a.startsWith("don")&&a!=="donyur"?2.1:a==="donyur"?2.2-(2.2-HIZ)*yum((k-20)/32):a.startsWith("dur")?HIZ+.9*yum((k-8)/26):1;
const kis=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), yum=x=>{x=kis(x);return x*x*(3-2*x)}, ara=(a,b,o)=>a+(b-a)*o;
const yDiz=(V,a,i=0,j)=>{const L=[],uz=a.startsWith("durA_")?28:a.startsWith("dur")?50:999;j??=V.yol[a].length;for(;i<j;i++)L.push({a,k:i,d:V.yol[a][i],s:(i>=uz?2:1)/hizi(a,i)});return L};
const yBoy=L=>L.reduce((t,q)=>t+q.d,0);
const yKapat=(V,p)=>{const a=KAPI[p];return a[0]==="k"?[...yDiz(V,a),...yDiz(V,"dur"+a[4],32)]:yDiz(V,a)};
function yDuz(V,p,m,cz=()=>0){ V.kb??=Object.fromEntries(Object.keys(KAPI).map(f=>[f,yBoy(yKapat(V,f))])); let en=null,t=0;                       // p. yuruyus karesinden m metre ilerleyip dur
  for(let n=0;n<1000;n++){ const f=(p+n)%64; if(KAPI[f]){const b=t+V.kb[f],h=Math.abs(b-m)+cz(b);if(!en||h<en.h)en={h,n,y:t,b};if(b>m+1.3)break} t+=V.yol.yuru[f] }
  const o=en.y?kis((m-en.b+en.y)/en.y,.95,1.05):1,L=[]; let bak=0,say=0; for(let i=0;i<en.n;i++){const f=(p+i)%64;if(f===0)bak=en.n-i>=64&&say++%2===0;L.push({a:bak?"yuruB":"yuru",k:f,d:V.yol.yuru[f]*o,s:1/HIZ})} return [...L,...yKapat(V,(p+en.n)%64)] }
function yDurum({a,k}){ if(a==="yuru"||a==="yuruB")return{p:(k+1)%64}; if(a==="kalk_karsi")return k===51?{p:0}:null; if(a==="durA"||a==="durB")return k===49?{d:a[3]}:k===67?{r:1}:null; if(a==="donyur")return k===53?{p:34,ters:1}:null; if(a==="don")return k===59?{r:1,ters:1}:null; return null }
function yPlan(V,d,x,yon,h,e){ const m=(h-x)*yon, isa=(L,y)=>L.map(q=>({...q,y})), cz=(x0,y)=>b=>{if(!e)return 0;const u=(e.x-x0-y*b)*y;return u<0?3:u<.35?1.5:u>.95?u-.95:0};          // cz: esyanin onunu kapatma, arkani donme
  const geri=(bas,m,x)=>{const L=[...bas,...yDiz(V,"donyur",bas.length?12:0)];const s=yBoy(L);return [...isa(L,yon),...isa(yDuz(V,34,-m+s,cz(x+yon*s,-yon)),-yon)]};
  if(d.p!=null){ if(m>=.2)return isa(yDuz(V,d.p,m,cz(x,yon)),yon); const L=[]; let f=d.p; while(f!==6&&f!==38){L.push({a:"yuru",k:f,d:V.yol.yuru[f],s:1/HIZ});f=(f+1)%64} const a=KAPI[f],q=[...L,...yDiz(V,a),...yDiz(V,"dur"+a[4],32,50)]; return [...isa(q,yon),...geri(yDiz(V,"don"+a[4]),m-yBoy(q),x+yon*yBoy(q))] }
  if(d.d)return m<=-.45?geri(yDiz(V,"don"+d.d),m,x):null;
  const on=e?(e.x-x)*yon>=0:m>=0; if(Math.abs(m)<(m<0?.45:.28))return on?[]:isa(yDiz(V,"don"),yon); if(m<0)return geri([],m,x);
  const tek=[...yDiz(V,"kalk_karsi",0,30),...yDiz(V,"tekA"),...yDiz(V,"durA",38)],B=yDiz(V,"kalk_karsi"),cT=L=>Math.abs(yBoy(L)-m)+cz(x,yon)(yBoy(L)),uz=[...B,...yDuz(V,0,m-yBoy(B),cz(x+yon*yBoy(B),yon))]; return isa(cT(tek)<=cT(uz)?tek:uz,yon) }
const yTers=q=>q.a==="don"||q.a==="donyur"&&q.k===53?-q.y:q.y;
function ySon(V,L,x,yon,e){ for(const q of L){x+=q.y*q.d;yon=yTers(q)} return e&&(e.x-x)*yon<-.05?[...L,...yDiz(V,"don").map(q=>({...q,y:yon}))]:L }          // esya arkada kaldiysa ona don
function yBasla(K){ const V=K.v,e=K.sec,y=K.yur; let h=K.hx; if(!y){K.yur={q:ySon(V,yPlan(V,{r:1},K.bx,K.yon,h,e),K.bx,K.yon,e),i:-1,t:1,kal:0,h,e};return}
  let x=K.bx; for(let j=Math.max(0,y.i);j<y.q.length;j++){ if(j>y.i)x+=y.q[j].y*y.q[j].d; const d=yDurum(y.q[j]),yn=yTers(y.q[j]); if(d&&K.bir&&!e&&d.p!=null&&Math.abs(h)<YSINIR-.01&&(h-x)*yn<.22)h=K.hx=x+.22*yn; const L=d&&K.bir&&!e&&d.r&&(h-x)*yn<.28?[]:d&&yPlan(V,d,x,yTers(y.q[j]),h,e); if(L){const L2=ySon(V,L,x,yTers(y.q[j]),e);y.q=[...y.q.slice(0,j+1).map((q,n)=>n>y.i?{...q,s:Math.min(q.s,1)}:q),...L2];break} } y.h=h; y.e=e }          // yeni hedef: adimi bozmadan, ilk uygun kareden sonra
const yBas=(K,k,g)=>{const p=K.bk;K.bk=k;if(p&&p[0]===k[0]&&p[1]===k[1])return;const a=p&&p[0]===k[0]&&p[1]<k[1]?p[1]+1:k[1];if((K.v.basis[k[0]]||[]).some(q=>q>=a&&q<=k[1]))adimCal(g,K.bx)};          // ses, ayagin yere degdigi karede
// kisiyi dt kadar yurut. donen: 0 yuruyor/duruyor, 1 durmak uzere, 2 bitti
let gezT=-9; const gezHaz=V=>{ if(GEZI.every(a=>a==="yuruB"||a==="anla_karsi"||!V.seri[a]||V.og[a]?.im[0]))return true; if(D.T-gezT>4&&!canliBekle(V)){gezT=D.T;V.al(GEZI).catch(()=>{})} return false };          // kareler inmeden yeni yola cikilmaz: baslamis yuruyus surer, hedef bekler
function yAdim(K,dt,g=.5){ if(K.v?.canli)return canliAdim(K,dt,g); if(K.hx!=null&&(!K.yur||K.yur.h!==K.hx||K.yur.e!==K.sec)&&(K!==D||gezHaz(K.v)))yBasla(K); const y=K.yur; if(!y)return 0; let bitti=false; y.t+=dt*60;
  while(y.t>=y.kal){ y.t-=y.kal; const son=y.q[y.i]; y.i++; if(y.i>=y.q.length){if(son)K.yon=yTers(son);bitti=true;break} const q=y.q[y.i]; K.yon=q.y; K.bx+=q.y*q.d; y.kal=q.s; y.k=[q.a,q.k]; if(g)yBas(K,y.k,g) }
  const q=y.q[y.i], dur=q&&q.a.startsWith("dur")&&q.k>=44&&y.q.length-y.i<24; const bek=K.hx!=null&&(y.h!==K.hx||y.e!==K.sec); if(bitti){if(!bek)K.hx=null;K.yur=null;K.bosT=D.T} return bek?0:bitti?2:dur?1:0 }
const yPay=K=>{const y=K.yur,a=y?.q[y.i],b=y?.q[y.i+1];return a&&b?b.y*b.d*kis(y.t/a.s):0};          // iki hareket karesi arasindaki pay: hizli ekranda govde akar
const yDurus=K=>K.yur?.k?K.yur.k:["bekle_karsi",Math.floor(Math.max(0,D.T-(K.bosT||0))*15)%K.v.seri.bekle_karsi.n];
// yere giris: ekran disindan yuruyup DURX noktasinda kelimeye bakar
function yGir(V,yon){ if(V.canli)return{n:canliGir(V)}; V.gir??={}; if(V.gir[yon])return V.gir[yon]; const son=yon==="_karsi"?yDiz(V,"durA"):[...yDiz(V,"durA",0,22),...yDiz(V,"durA"+yon)],L=[]; let t=yBoy(son),f=17; while(t<DURX-GIRX){L.unshift({a:"yuru",k:f,d:V.yol.yuru[f],s:1/HIZ});t+=V.yol.yuru[f];f=(f+63)%64}
  let x=DURX-t,z=0; const Z=[...L,...son].map(q=>{x+=q.d;const r={x,k:[q.a,q.k],t:z};z+=q.s;return r}); return V.gir[yon]={Z,n:z/60,oku(s){const f=KARE60(s);let i=0;while(i<Z.length-1&&Z[i+1].t<=f)i++;const a=Z[i],b=Z[i+1];return b?{...a,x:a.x+(b.x-a.x)*(f-a.t)/(b.t-a.t)}:a}} }
