"use strict";
// Ogrenciyi ekran kartinda tek geciste boyar: yerin isigi, gunes, hacim, golge, yansima. Eskiden her karede 40 kez tuval degisiyordu; zayif ekran kartinda oyun saniyede 9 kareye dusuyordu.
// WebGL2 yoksa ya da baglam yitirilirse kisiCiz eski yoldan (2B tuval) cizer; gorunus aynidir.
const KGL=(()=>{ const EN=1024,BOY=1024,TE=768,TB=832,GE=512,GB=768; let gl=null,cv=null,hal=0,P1,P2,im,fb; const yuva={}, bas=new Map(), sabit=new Map();
  const VS=`#version 300 es
in vec2 q;uniform vec4 hed;uniform vec3 boy;out vec2 u;void main(){u=q;vec2 p=(hed.xy+q*hed.zw)/boy.xy*2.-1.;gl_Position=vec4(p.x,p.y*boy.z,0,1);}`;
  // 1: govde ve bas karesi ara dokuya toplanir (agirliklari toplami 1). govde kubik buyutulur
  const F1=`#version 300 es
precision highp float;uniform sampler2D t;uniform vec4 src;uniform vec2 ts;uniform float w;uniform int kub;in vec2 u;out vec4 o;
vec4 al(vec2 p){return texture(t,clamp(p,src.xy+.5,src.xy+src.zw-.5)/ts);}
void main(){vec2 p=src.xy+u*src.zw;if(kub==0){o=al(p)*w;return;}
vec2 i=floor(p-.5)+.5,f=p-i,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),c=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),bc=b+c,m=i+c/bc,l=i-1.,r=i+2.;
vec4 s=(al(vec2(l.x,l.y))*a.x+al(vec2(m.x,l.y))*bc.x+al(vec2(r.x,l.y))*d.x)*a.y+(al(vec2(l.x,m.y))*a.x+al(m)*bc.x+al(vec2(r.x,m.y))*d.x)*bc.y+(al(vec2(l.x,r.y))*a.x+al(vec2(m.x,r.y))*bc.x+al(r)*d.x)*d.y;
s=clamp(s,0.,1.);o=vec4(min(s.rgb,s.a),s.a)*w;}`;
  const F2=`#version 300 es
precision highp float;uniform sampler2D im,isik,gun,glk;uniform vec4 R;uniform vec2 S,T,cap;uniform float VM,by,mod_,lod,gz,egim,ten,gren;uniform vec4 L;uniform vec3 ort,boya;uniform vec4 gu,ha,hb;uniform vec4 ma,mb;uniform vec4 g1,g2,g3,g4;in vec2 u;out vec4 o;
float A(vec2 p,float l){return any(lessThan(p,vec2(0)))||any(greaterThan(p,S))?0.:textureLod(im,p/T,l).a;}
vec3 iz(ivec2 k){k=clamp(k,ivec2(0),ivec2(7,23));return mix(texelFetch(isik,ivec2(int(L.x)*8+k.x,k.y),0).rgb,texelFetch(isik,ivec2(int(L.y)*8+k.x,k.y),0).rgb,L.z);}
vec4 mit(float x){vec4 d=vec4(1.+x,x,1.-x,2.-x);vec4 d2=d*d,d3=d2*d;vec4 r;r.yz=(7.*d3.yz-12.*d2.yz+5.3333333)/6.;r.xw=(-2.3333333*d3.xw+12.*d2.xw-20.*d.xw+10.6666667)/6.;return r;}
vec3 isikAl(vec2 p){vec2 e=vec2(.62,1.75)/VM,g=vec2(((p.x-cap.x)*by/e.x+.5)*8.,((p.y-cap.y)/e.y+1.)*24.)-.5,f=floor(g),d=g-f;ivec2 k=ivec2(f);vec4 wx=mit(d.x),wy=mit(d.y);vec3 s=vec3(0);for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=iz(k+ivec2(i-1,j-1))*wx[i]*wy[j];return s;}
float maske(vec2 p,vec2 k){vec2 s=k/VM;float l=max(2.32,log2(length(s)/7.)),m=0.;for(int i=0;i<7;i++)m+=1.-A(p-s*(float(i)+.6)/7.,l);m/=7.;return A(p,2.32)*m*m*(3.-2.*m);}
vec3 dodge(vec3 c,vec3 s){vec3 q=c/max(vec3(.004),1.-s);float m=max(q.r,max(q.g,q.b));return m<=.62?q:q*((.62+.30*(1.-exp((.62-m)/.30)))/m);}
void main(){vec2 p=R.xy+u*R.zw;
if(mod_==1.){float a=A(p,lod),g=1.;if(gz>0.){float y=(cap.y-p.y)/gz;g=y<0.?1.:y<.35?mix(1.,.6,y/.35):y<1.?mix(.6,0.,(y-.35)/.65):0.;}o=vec4((gz>0.?vec3(16,9,8):vec3(20,12,10))/255.,1)*(a*g);return;}
if(mod_==3.){vec2 s=p;float a;if(s.y>=g1.w){vec2 q=vec2(s.x-g1.x-g1.z*(s.y-g1.y)/g2.x,(s.y-g1.y)/g2.x);a=A(vec2(q.x*by,q.y)/g2.y+cap,lod);}else{if(s.x<g4.x||s.x>g4.y){o=vec4(0);return;}vec2 q=(s-g3.xy)/g3.z;a=A(vec2(q.x*by,q.y)/g2.y+cap,lod);}
 vec2 t=vec2((s.x-g4.z)/2820.,(s.y-880.)/380.);if(t.x<0.||t.x>1.||t.y>1.)a=0.;o=vec4(texture(glk,t).rgb,1)*a;return;}
if(any(lessThan(p,vec2(0)))||any(greaterThan(p,S))){o=vec4(0);return;}
vec4 t=lod>0.?textureLod(im,p/T,lod):texture(im,p/T,egim);float a=t.a;if(a<.003){o=vec4(0);return;}vec3 c=min(vec3(1),t.rgb/a);if(ten>0.){float d=c.r-c.b,k=smoothstep(.10,.24,d)*smoothstep(.22,.38,(c.g-c.b)/max(d,.001));c=mix(c,c*vec3(.99,.982,1.05)*(1.-.12*smoothstep(.50,.85,dot(c,vec3(.3,.59,.11)))),k*ten);}
if(L.w>0.){c=mix(c,c*isikAl(p),.86);c=c+ort-c*ort;if(gu.w>0.){vec2 g=vec2((p.x-cap.x)*VM*by*94.+gu.x,(p.y-cap.y)*VM*94.+gu.y);vec2 k=g/gu.zw;if(k.x>=0.&&k.x<=1.&&k.y>=0.&&k.y<=1.)c=dodge(c,texture(gun,k).rgb);}
 if(ha.w>0.){c=mix(c,c*ha.rgb,ha.w*maske(p,vec2(by*-.085,-.020)));c=mix(c,dodge(c,hb.rgb),hb.w*maske(p,vec2(by*.030,.020)));}}
c*=boya;if(gren>0.){vec3 sk=clamp(c,0.,1.);sk=sk*sk*(3.-2.*sk);c=mix(c,sk,.34);float ly_=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(ly_),c,1.07));vec3 z=fract(vec3(gl_FragCoord.xyx)*.1031);z+=dot(z,z.yzx+33.33);float e=fract((z.x+z.y)*z.z)+fract((z.z+z.y)*z.x)-1.;c=clamp(c+e*gren*(.55+.9*sqrt(max(c.g,0.)))*(1.-.6*c.g),0.,1.);}float m=mod_==4.?1.-pow(1.-a,4.):1.;if(mod_==2.){float y=(cap.y-p.y)/gz;m=y<ma.x?mb.x:y<ma.y?mix(mb.x,mb.y,(y-ma.x)/(ma.y-ma.x)):y<ma.z?mix(mb.y,mb.z,(y-ma.y)/(ma.z-ma.y)):y<ma.w?mix(mb.z,mb.w,(y-ma.z)/(ma.w-ma.z)):mb.w;}
o=vec4(c*a,a)*m;}`;
  // 3: metro treni. o: kayma (0-4,4 m), arka/on: gorunen derinlik araligi. (u,v): kacis noktasina gore yer
  const F3=`#version 300 es
precision highp float;uniform sampler2D t;uniform vec4 b;uniform vec2 ts;in vec2 u;out vec4 o;
vec4 al(float p,float m,float v){return texture(t,vec2((1410.+p-1556.)*.75,(732.4+v*p/m-8.)*.75)/ts);}
float ic(float d){return clamp(d+.5,0.,1.);}
void main(){float m=1456.-1410.+u.x*656.,v=330.-732.4+u.y*806.,C=7279.4;if(m<142.){o=vec4(0);return;}float z=C/m-8.;if(z<b.y-.05||z>b.z){o=vec4(0);return;}
float a=ic(58.+(m-100.)*.5816-v);if(b.z<60.){float n=3008./(8.+b.z);a*=ic(m-n*2.42);float y=m<n*2.54?mix(-1.10,-1.39,(m/n-2.42)/.12)*n:m<n*2.72?mix(-1.39,-1.5,(m/n-2.54)/.18)*n:mix(-n*1.5,-560.,(m-n*2.72)/(900.-n*2.72));a*=ic(v-y);}
float ust=-.6*m,alt=.58*m;a*=ic(v-ust)*ic(alt-v);if(a<=0.){o=vec4(0);return;}
float p=C/(z+8.-b.x),r=C/(z+8.-b.x+4.4);o=al(p,m,v);if(b.x>.05){float k=b.x/4.4;vec4 e=al(r,m,v)*k;o=e+o*(1.-e.a);}o*=a;}`;
  let P3=null,trT=null,trB=null;
  // doku: tren resmi (ImageBitmap). Sonuc tuvalin sol ust 656x806 kosesinde
  function tren(doku,o,arka,on){ gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,EN,BOY);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(P3.p);gl.activeTexture(gl.TEXTURE0);
    if(trB!==doku){ if(trT)gl.deleteTexture(trT);const e=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);trT=dokuAc(doku,0,0,1);gl.generateMipmap(gl.TEXTURE_2D);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,e);trB=doku } else gl.bindTexture(gl.TEXTURE_2D,trT);
    const u=P3.u;gl.uniform3f(u.boy,EN,BOY,-1);gl.uniform4f(u.hed,0,0,656,806);gl.uniform1i(u.t,0);gl.uniform2f(u.ts,doku.width,doku.height);gl.uniform4f(u.b,o,arka,on,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return cv }
  const derle=(v,f)=>{const p=gl.createProgram();for(const[t,k]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(t);gl.shaderSource(s,k);gl.compileShader(s);gl.attachShader(p,s)}gl.bindAttribLocation(p,0,"q");gl.linkProgram(p);return p}, prog=(v,f,p=derle(v,f))=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error("GL "+gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
  const dokuAc=(b,w,h,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(b)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);else gl.texStorage2D(gl.TEXTURE_2D,mip?1+Math.floor(Math.log2(Math.max(w,h))):1,gl.RGBA8,w,h);return t};
  let kay=0,den=0,ac=0;
  let on=null;          // onceden baslatilan derleme: sonucu sorulmazsa tarayici ana isi durdurmaz
  const tuvAl=()=>{if(!cv){cv=document.createElement("canvas");cv.width=EN;cv.height=BOY;const k=cv;k.addEventListener("webglcontextlost",()=>{if(k===cv){hal=-1;kay=1;on=null;if(performance.now()-ac>2e4)den=0;KGL.kayip?.()}})} return gl=cv.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:"low-power"})};
  function onden(){ if(hal||on)return; try{if(!tuvAl()||gl.isContextLost())return;gl.getExtension("KHR_parallel_shader_compile");on=[gl,derle(VS,F1),derle(VS,F2),derle(VS,F3)];gl.flush()}catch(e){on=null} }
  function kur(){ if(hal>0&&gl.isContextLost()){hal=-1;kay=1} if(hal)return hal>0; hal=-1; try{ if(!tuvAl()||gl.isContextLost())return false;
      bas.clear();sabit.clear();for(const a in yuva)delete yuva[a]; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE); {const h=on&&on[0]===gl?on:[];on=null;P1=prog(VS,F1,h[1]);P2=prog(VS,F2,h[2]);P3=prog(VS,F3,h[3]);trT=trB=null} const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      try{CKS.C=null}catch(e){} im=dokuAc(null,TE,TB,1);fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,im,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return false; gl.useProgram(P2.p);["im","isik","gun","glk"].forEach((a,i)=>gl.uniform1i(P2.u[a],i)); hal=1 }catch(e){KGL.hata=String(e);hal=-1} return hal>0 }
  // kare levhasi: her kisinin iki yuvasi (simdiki ve karisan kare). ayni kare yeniden yuklenmez
  const kareYukle=(ad,b)=>{const y=yuva[ad]??={t:dokuAc(null,GE,GB,0),b:null};if(y.b!==b){gl.bindTexture(gl.TEXTURE_2D,y.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,b);y.b=b}return y.t};
  const basYukle=b=>{let t=bas.get(b);if(t)bas.delete(b);else{t=dokuAc(b);if(bas.size>=14){const[e,s]=bas.entries().next().value;gl.deleteTexture(s);bas.delete(e)}}bas.set(b,t);return t};
  const sabitYukle=b=>{let t=sabit.get(b);if(!t){t=dokuAc(b);if(sabit.size>=8){const[e,s]=sabit.entries().next().value;gl.deleteTexture(s);sabit.delete(e)}sabit.set(b,t)}return t};
  const renk=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  // L: [{q:kare, w:agirlik, x,y: sol ust, ters:aynali mi}]
  function topla(kim,L,kaba){ try{CKS.C=null}catch(e){} gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,TE,TB);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P1.p);const u=P1.u;gl.uniform3f(u.boy,TE,TB,1);gl.activeTexture(gl.TEXTURE0);
    L.forEach(({q,w,x,y,ters},i)=>{ const koy=(X,Y,W,H)=>gl.uniform4f(u.hed,ters?x-X:x+X,y+Y,ters?-W:W,H); gl.uniform1f(u.w,w);
      const g=q.g;gl.bindTexture(gl.TEXTURE_2D,kareYukle(kim+i,g.b));gl.uniform1i(u.kub,kaba?0:1);gl.uniform2f(u.ts,GE,GB);gl.uniform4f(u.src,0,0,g.w,g.h);koy(g.x*q.z,g.y*q.z,g.w*q.z,g.h*q.z);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      const k=q.k;if(!k)return;gl.bindTexture(gl.TEXTURE_2D,basYukle(k.b));gl.uniform1i(u.kub,0);gl.uniform2f(u.ts,k.b.width,k.b.height);gl.uniform4f(u.src,k.sx,k.sy,k.w,k.h);koy(k.x,k.y,k.W,k.H);gl.drawArrays(gl.TRIANGLE_STRIP,0,4) }); gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,im);gl.generateMipmap(gl.TEXTURE_2D) }
  // B: {w,h,ax,ay,VM,by, isik:{b,i,j,q}, ort, gunes:{b,x,y}, hacim, boya}; is: [{X,Y,W,H, R:[x,y,w,h], mod, lod, gz, ma, mb, g}]
  function ciz(B,is){ gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,EN,BOY);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(P2.p);const u=P2.u; gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,im); gl.uniform3f(u.boy,EN,BOY,-1);gl.uniform2f(u.S,B.w,B.h);gl.uniform2f(u.T,TE,TB);gl.uniform2f(u.cap,B.ax,B.ay);gl.uniform1f(u.VM,B.VM);gl.uniform1f(u.by,B.by);
    gl.uniform1f(u.ten,B.ten||0);gl.uniform1f(u.gren,B.gren||0);gl.uniform3fv(u.boya,B.boya||[1,1,1]);gl.uniform3fv(u.ort,B.ort?renk(B.ort):[0,0,0]); const I=B.isik;gl.uniform4f(u.L,I?I.i:0,I?I.j:0,I?I.q:0,I?1:0);if(I){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sabitYukle(I.b))}
    const G=B.gunes;gl.uniform4f(u.gu,G?G.x:0,G?G.y:0,G?G.b.width:1,G?G.b.height:0);if(G){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,sabitYukle(G.b))} const h=B.hacim;gl.uniform4f(u.ha,...(h?[...renk(h.g),h.gg]:[0,0,0,0]));gl.uniform4f(u.hb,...(h?[...renk(h.r),h.rg]:[0,0,0,0]));
    for(const q of is){ gl.uniform4f(u.hed,q.X,q.Y,q.W,q.H);gl.uniform4f(u.R,...q.R);gl.uniform1f(u.mod_,q.mod);gl.uniform1f(u.lod,q.lod||0);gl.uniform1f(u.egim,q.egim||0);gl.uniform1f(u.gz,q.gz||0);if(q.ma){gl.uniform4fv(u.ma,q.ma);gl.uniform4fv(u.mb,q.mb)} if(q.g){for(let i=0;i<4;i++)gl.uniform4fv(u["g"+(i+1)],q.g[i]);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,sabitYukle(q.gb))} gl.drawArrays(gl.TRIANGLE_STRIP,0,4) } return cv }
  // kayiptan sonra HEP yeni tuval acilir: geri verilen eski tuval dogru boyuyor ama drawImage ondan bos kopyaliyor (Chromium, 23.12.2026'da olculdu)
  const yenile=()=>{if(hal<0&&kay&&(den<12||navigator.onLine===false)){den++;cv=null;gl=null;hal=0;if(kur()){kay=0;ac=performance.now()}}};
  // canli ogrenci ayni ara dokuya cizilir; isik, golge ve yansima hatti degismez
  const canli=f=>{f(gl,fb);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);for(let i=7;i>=0;i--){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,null)} gl.bindTexture(gl.TEXTURE_2D,im);gl.generateMipmap(gl.TEXTURE_2D)};          // golge dokusu 2. gozde bagli kalirsa gunessiz yerde cizim sessizce reddedilir
  return{kur,onden,yenile,topla,canli,ciz,tren,EN,BOY,TE,TB,GE,GB,get cv(){return cv},get gl(){return gl},get hal(){return hal},get koptu(){return kay},set hal(h){hal=h},hata:""} })();
