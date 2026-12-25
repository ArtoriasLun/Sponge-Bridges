/* Pixel world shared by the side-view demos: seeded weather, sky, hills, trees, road, rain and the runner.
   Everything is drawn into a small indexed-colour canvas and scaled up. PX(canvas, options) returns the pieces. */
function PX(cv,opt={}){
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,k)=>a+(b-a)*k;
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
const hash=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296};
const strSeed=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619);return h|0};

/* ───────── 1. 种子噪声 → 温度、湿度、气压（纯函数） ───────── */
const noise1=(seed,ch,x)=>{const i=Math.floor(x),f=x-i,u=f*f*f*(f*(f*6-15)+10);return lerp(hash(seed,ch,i),hash(seed,ch,i+1),u)};
const channel=(seed,ch,x)=>clamp((noise1(seed,ch,x)*.75+noise1(seed,ch+10,x*2.3)*.25-.5)*1.45+.5);
const climate=(seed,t)=>({
  T:4+30*channel(seed,1,t/75),
  H:.25+.75*channel(seed,2,t/52),
  P:988+46*channel(seed,3,t/60),
});

/* ───────── 2. 唯一的天气状态：只有 step() 能写它 ─────────
   因果链：气象量 → 云 → 雨 → 地面；云和雨 → 光照。每个量都有自己的惯性。 */
const freshWeather=()=>({t:0,T:18,H:.5,P:1012,cover:.3,rain:0,wind:.2,sun:.8,light:.9,haze:.1,wet:0,puddle:0,drift:0});
function step(W,seed,held,dt){
  W.t+=dt;
  const c=climate(seed,W.t);
  const to=(k,target,tau)=>{W[k]+=(target-W[k])*(1-Math.exp(-dt/tau))};
  for(const k of['T','H','P'])to(k,held[k]??c[k],3.5);
  const warm=(W.T-4)/30, lift=clamp((1014-W.P)/22,-1,1);
  to('cover',smooth(.3,.95,W.H*.82+lift*.34+.06),5);
  to('rain',smooth(.55,.9,W.cover)*smooth(.5,.88,W.H)*smooth(1015,999,W.P)*(.6+.4*warm),4);
  to('wind',.1+.9*smooth(1022,990,W.P),6);
  to('sun',1-smooth(.3,.85,W.cover),4);
  to('light',1-.34*smooth(.3,1,W.cover)-.14*W.rain,4);
  to('haze',clamp(smooth(.6,1,W.H)*.4+W.rain*.55),5);
  const dry=(.12+.5*warm+.7*W.sun+.2*W.wind)*(1.2-W.H);
  W.wet=clamp(W.wet+dt*(W.rain*1.3*(1-W.wet)/4-dry/16*(W.puddle>.05?.25:1)*smooth(.35,0,W.rain)));
  W.puddle=clamp(W.puddle+dt*(smooth(.12,.8,W.rain)*smooth(.5,.95,W.wet)*(1-W.puddle)/14-dry/30));
  W.drift+=dt*(3+15*W.wind);
}
const warmStart=seed=>{const W=freshWeather();W.t=-90;for(let i=0;i<360;i++)step(W,seed,{},.25);W.t=0;return W};

/* ───────── 3. 索引色材质：颜色每帧由天气状态算出 ───────── */
const MAT=[null];
const mat=(rgb,nl,haze=0,wet=0)=>MAT.push({c:[(rgb>>16&255)/255,(rgb>>8&255)/255,(rgb&255)/255],nl,haze,wet})-1;
const mtn=[.52,.6,.68,.76].map(h=>[mat(0x7d8f8a,1,h),mat(0x66788a,.15,h)]);
const hill=[mat(0x93b457,1,.3,.3),mat(0x769f4c,.6,.3,.3),mat(0x56803f,.2,.3,.3)];
const htree=[mat(0x5d8f45,1,.27,.3),mat(0x3f7040,.4,.27,.3),mat(0x2c5539,0,.27,.3)];
const roof=[mat(0xc65a3c,1,.24,.35),mat(0x8f3d33,.1,.24,.35)],wall=[mat(0xf0e2c4,1,.24,.2),mat(0xb8a891,.1,.24,.2)],win=mat(0x39474e,.1,.2);
const mead=[mat(0xa3bf4f,1,.1,.35),mat(0x82a945,.6,.1,.35),mat(0x5f8a3d,.25,.1,.35)];
const leaf=[mat(0x9cc04a,1,.08,.3),mat(0x679a3f,.6,.08,.3),mat(0x3d7038,.15,.08,.3),mat(0x28502f,0,.08,.3)];
const pine=[mat(0x6fa055,1,.08,.3),mat(0x417748,.45,.08,.3),mat(0x274f3b,0,.08,.3)];
const bark=[mat(0x9a7350,.9,.06,.5),mat(0x5e4436,.1,.06,.5)];
const dirt=[mat(0xe0bd86,.8,0,1),mat(0xcfa56d,.8,0,1),mat(0xb88b57,.7,0,1),mat(0x93693f,.5,0,1)];
const stone=[mat(0xd3cdbd,.9,0,.9),mat(0x928d84,.3,0,.9)];
const grass=[mat(0xa6bf4c,.85,0,.4),mat(0x7fa340,.6,0,.4),mat(0x5d8a37,.35,0,.4),mat(0x3d672f,.1,0,.4)];
const flower=[mat(0xfff6df,.8,0,.1),mat(0xf08a6a,.8,0,.1)];
const coat=[mat(0xffc832,.8,0,.1),mat(0xd9942a,.25,0,.1)],pant=[mat(0x3f566b,.7,0,.2),mat(0x2b3a50,.2,0,.2)],boot=mat(0x5a3127,.5,0,.2),skin=mat(0xf3c09a,.8),hair=mat(0x4b2f2a,.6,0,.2),scarf=[mat(0xe24a35,.9,0,.1),mat(0xa82c2c,.2,0,.1)],edge=mat(0x24303a,.2),ink=mat(0x20262b,.1);
const box=[mat(0x565b66,.8,0,.2),mat(0x3a3f4a,.4,0,.2),mat(0x23262f,.1,0,.2)],amber=[mat(0xffb84a,.8,0,.2),mat(0xe08a2e,.5,0,.2),mat(0xa85a1c,.1,0,.2)],white=[mat(0xfbf6e8,.8,0,.1),mat(0xc9c2b0,.2,0,.1)],red=[mat(0xe0533a,.8,0,.1),mat(0x9c2f2a,.2,0,.1)];
const LR=new Float32Array(MAT.length),LG=new Float32Array(MAT.length),LB=new Float32Array(MAT.length),LUT=new Uint32Array(MAT.length);
const pack=(r,g,b)=>4278190080|(b>1?255:b<0?0:b*255)<<16|(g>1?255:g<0?0:g*255)<<8|(r>1?255:r<0?0:r*255);

function lighting(w){ // 光照只读 w
  const ov=smooth(.35,.95,w.cover),warm=clamp((w.T-4)/30),L=w.light;
  const top=mix3(mix3([.24,.53,.86],[.17,.55,.80],warm),mix3([.47,.54,.63],[.50,.53,.57],warm),ov).map(v=>v*lerp(L,1,.12));
  const hor=mix3(mix3([.77,.90,.98],[1,.90,.72],warm),mix3([.72,.78,.84],[.80,.79,.76],warm),ov).map(v=>v*lerp(L,1,.12));
  const sun=mix3([1,.95,.88],[1,.86,.62],warm).map(v=>v*w.sun);
  const amb=mix3(mix3([.56,.68,.88],[.62,.68,.78],warm),mix3([.66,.74,.84],[.76,.78,.80],warm),ov).map(v=>v*L*lerp(.98,1.3,ov));
  for(let i=1;i<MAT.length;i++){
    const m=MAT[i],hz=clamp(m.haze+(1-m.haze)*w.haze*(m.haze*1.25+.04)),dk=1-w.wet*m.wet*.38,o=[0,0,0];
    for(let k=0;k<3;k++){const sat=m.c[k]*dk;o[k]=lerp(sat*(amb[k]+sun[k]*m.nl*.62),hor[k],hz)}
    LR[i]=o[0];LG[i]=o[1];LB[i]=o[2];LUT[i]=pack(...o);
  }
  return{ov,warm,top,hor,sun,amb};
}

/* ───────── 4. 烘焙可循环的地貌（只存材质编号，不存颜色） ───────── */
const mod=(a,n)=>((a%n)+n)%n;
const n2=(x,y,px,py,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash(s,mod(a,px),mod(b,py));return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
const fbm=(x,y,px,py,s,o=4)=>{let a=.5,t=0,m=0;for(let i=0;i<o;i++){t+=a*n2(x,y,px,py,s+i*31);m+=a;a*=.5;x*=2;y*=2;px*=2;py*=2}return t/m};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bay=(x,y)=>BAY[(x&3)|(y&3)<<2];
const layer=(w,h)=>({w,h,d:new Uint8Array(w*h)});
const put=(l,x,y,m)=>{y|=0;if(y>=0&&y<l.h)l.d[y*l.w+mod(Math.floor(x),l.w)]=m};

function blob(l,cx,cy,r,tones,s){
  for(let y=-r-2;y<=r+2;y++)for(let x=-r-2;x<=r+2;x++){
    const d=Math.hypot(x,y*1.12)/(r*(.82+.36*n2((x+40)/3.2,(y+40)/3.2,999,999,s)));
    if(d>1)continue;
    const k=clamp((x*.55-y*.85)/r*.5+.5+(bay(x+64,y+64)-.5)*.34+(hash(s,x>>1,y>>1)-.5)*.2);
    put(l,cx+x,cy+y,tones[Math.min(tones.length-1,Math.floor((1-k)*tones.length))]);
  }
}
function conifer(l,cx,by,h,tones,s){
  for(let y=0;y<h;y++){
    const seg=h/4.5,f=y/h,half=(f*.30+((y%seg)/seg)*.13)*h*.8+.5;
    for(let x=-Math.round(half);x<=half;x++){
      if(Math.abs(x)>half-1.5&&hash(s,x,y)<.4)continue;
      const k=x/half*.5+.5-((y%seg)/seg)*.32+(bay(x+64,y)-.5)*.3;
      put(l,cx+x,by-h+y,tones[k>.55?0:k>.2?1:2]);
    }
  }
}
const mtL=layer(1024,120);{
  const h=x=>{x=mod(x,1024);const a=1-Math.abs(fbm(x/128,3,8,64,5,4)*2-1);return 18+88*a**1.7};
  for(let x=0;x<1024;x++){const H=h(x);for(let y=Math.floor(120-H);y<120;y++){
    const d=y-(120-H),xs=x+d*.42+(n2(x/7,y/9,146,99,8)-.5)*13,lit=h(xs-3)-h(xs+3)>(n2(x/5,y/4,204,99,9)-.5)*2.5;
    const b=Math.min(3,Math.floor(clamp((y-24)/96)*3.4+bay(x,y)*.9));
    put(mtL,x,y,mtn[b][lit?0:1]);
  }}
}
const hlL=layer(1536,96);{
  const h=x=>20+44*fbm(mod(x,1536)/192,7,8,64,21,3);
  for(let x=0;x<1536;x++){const H=h(x),sl=h(x-4)-h(x+4);for(let y=Math.floor(96-H);y<96;y++){
    const d=y-(96-H),field=n2(x/42+d*.03,d/9,36,99,23);
    const k=.62+sl*.16-d*.006+(field-.5)*.7+(bay(x,y)-.5)*.3;put(hlL,x,y,hill[k>.62?0:k>.3?1:2]);
  }}
  for(let x=0;x<1536;x+=4){const c=n2(x/60,1,26,9,25),r=hash(26,x);if(c>.52&&r<.75){const by=96-h(x)+2+r*10;r<.4?conifer(hlL,x,by,10+hash(27,x)*9,htree,x):blob(hlL,x,by-4,3+Math.floor(hash(28,x)*4),htree,x)}}
  for(const x0 of[230,262,790,1210,1236]){const by=Math.floor(96-h(x0)+9),w=15+(x0%5);
    for(let x=0;x<w;x++)for(let y=0;y<8;y++)put(hlL,x0+x,by-y,wall[x>w*.55?0:1]);
    for(let y=0;y<7;y++)for(let x=-2+y;x<w+2-y*.4;x++)put(hlL,x0+x,by-8-y,roof[x>w*.5?0:1]);
    for(const q of[3,w-5])for(let y=3;y<6;y++)for(let x=0;x<2;x++)put(hlL,x0+q+x,by-y,win)}
}
const nrL=layer(2048,150);{
  const h=x=>9+13*fbm(mod(x,2048)/128,9,16,64,41,3);
  for(let x=70;x<2048;){const r=hash(43,x),by=Math.floor(150-h(x))+3;
    if(r<.36){const H=48+Math.floor(hash(44,x)*46);for(let y=0;y<8;y++)for(let q=-1;q<2;q++)put(nrL,x+q,by-y,bark[q>0?0:1]);conifer(nrL,x,by-5,H,pine,x)}
    else if(r<.74){const H=30+Math.floor(hash(45,x)*26),R=14+Math.floor(hash(46,x)*7);
      for(let y=0;y<H;y++){const w=2+(y<5?(5-y)*.5:0);for(let q=-w;q<=w;q++)put(nrL,x+q+Math.sin(y*.12+x),by-y,bark[q>.2?0:1])}
      for(let i=0;i<8;i++){const a=i/8*6.283+hash(47,x,i),k=i<1?0:.72;blob(nrL,Math.round(x+Math.cos(a)*R*k*1.15),Math.round(by-H-R*.35+Math.sin(a)*R*k*.75),Math.round(R*(.55+hash(48,x,i)*.22)),leaf,x+i)}}
    else for(let i=0;i<4;i++)blob(nrL,x+i*8-12,by-5,5+Math.floor(hash(49,x,i)*5),leaf,x+i);
    x+=34+Math.floor(hash(42,x)**1.6*150);
  }
  for(let x=0;x<2048;x++){const H=h(x),sl=h(x-3)-h(x+3);for(let y=Math.floor(150-H-(hash(50,x)*2));y<150;y++){
    const d=y-(150-H),k=.75+sl*.3-d*.03+(n2(x/9,d/3,228,99,51)-.5)*.6+(bay(x,y)-.5)*.35;put(nrL,x,y,mead[k>.68?0:k>.35?1:2])}}
  for(let x=0;x<2048;x+=16){if(n2(x/200,2,11,9,53)<.42)continue;const by=Math.floor(150-h(x));for(let y=-2;y<8;y++){put(nrL,x,by-y,bark[1]);put(nrL,x+1,by-y,bark[0])}for(let q=0;q<16;q++){const yy=Math.floor(150-h(x+q));put(nrL,x+q,yy-6,bark[0]);put(nrL,x+q,yy-3,bark[0]);put(nrL,x+q,yy-2,bark[1])}}
}
const ROAD0=9,ROAD1=37,FOOT=22; // 地面层内的行号
const gdL=layer(2048,120),puddleMap=new Float32Array(2048*120);{
  for(let x=0;x<2048;x++){
    const e0=ROAD0+Math.floor(n2(x/11,1,186,9,61)*3),e1=ROAD1-Math.floor(n2(x/9,2,228,9,62)*4),blade=Math.floor(hash(63,x)**2*6);
    for(let y=0;y<120;y++){let m=0;
      if(y<e0){if(y>=5-blade){const k=n2(x/5,y/2,410,99,64)+(bay(x,y)-.5)*.4;m=grass[y<5?(k>.5?0:1):k>.6?1:2]}}
      else if(y<e1){const k=n2(x/22,y/3.2,94,99,65)*.7+hash(66,x>>1,y)*.3+(Math.abs(y-17)<2||Math.abs(y-29)<2?-.13:0);
        m=dirt[y===e0?3:k>.6?0:k>.4?1:k>.24?2:3];
        puddleMap[y*2048+x]=fbm(x/64,y/11,32,99,67,3)*smooth(e0,e0+4,y)*smooth(e1,e1-4,y)+(Math.abs(y-29)<3?.05:0)}
      else{const d=y-e1,k=.72-d*.022+(n2(x/32,y/7,64,99,68)-.5)*.5+(hash(74,x,y>>2)-.5)*.22+(bay(x,y)-.5)*.22;m=grass[d<1+blade*.4?0:k>.42?1:k>.12?2:3];if(hash(69,x,y)<.0035)m=flower[hash(70,x)<.6?0:1]}
      gdL.d[y*2048+x]=m;
    }}
  for(let i=0;i<150;i++){const x=Math.floor(hash(71,i)*2048),y=ROAD0+5+Math.floor(hash(72,i)*18),r=1+Math.floor(hash(73,i)*2.4);for(let q=-r;q<=r;q++){put(gdL,x+q,y,stone[q>=0?0:1]);if(Math.abs(q)<r)put(gdL,x+q,y-1,stone[0]);put(gdL,x+q-1,y+1,dirt[3])}}
}
// 云纹理按排名均衡：阈值 = 云量时，恰好有这么大比例的天空被盖住
const CW=512,CH=256,cloudTex=new Float32Array(CW*CH);{
  const v=new Float32Array(CW*CH);for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const wx=fbm(x/64,y/32,8,8,83,2)*.9;v[y*CW+x]=fbm(x/85.333+wx,y/42.667+wx*.5,6,6,81,5)}
  // 域扭曲后仍需左右、上下无缝：周期取整即可
  const s=Float32Array.from(v).sort();for(let i=0;i<v.length;i++){let a=0,b=s.length;while(a<b){const m=a+b>>1;s[m]<v[i]?a=m+1:b=m}cloudTex[i]=a/s.length}
}

/* ───────── 5. 渲染：所有函数只拿到冻结的天气快照 w ───────── */
const g=cv.getContext('2d',{alpha:false});
let W=0,H=0,gy=0,img,buf;
function resize(){const r=opt.size||cv.parentNode.getBoundingClientRect(),s=Math.max(1,Math.floor(Math.min(r.height/(opt.rows||190),r.width/(opt.cols||165))));
  W=Math.ceil(r.width/s);H=Math.ceil(r.height/s);cv.width=W;cv.height=H;cv.style.width=W*s+'px';cv.style.height=H*s+'px';
  gy=H-Math.round(clamp(H*(opt.floor||.2),42,120));img=g.createImageData(W,H);buf=new Uint32Array(img.data.buffer)}
const blend=(i,r,gg,b,a)=>{const c=buf[i];buf[i]=pack(lerp((c&255)/255,r,a),lerp((c>>8&255)/255,gg,a),lerp((c>>16&255)/255,b,a))};
const dot=(x,y,r,gg,b,a)=>{x|=0;y|=0;if(x>=0&&x<W&&y>=0&&y<H)blend(y*W+x,r,gg,b,a)};

function drawSky(w,L,camX){
  const N=26,rows=[];for(let i=0;i<=N;i++)rows.push(mix3(L.top,L.hor,(i/N)**1.25));
  const end=gy-8,sx=W*.7,sy=Math.max(26,end*.24),R=Math.max(8,H*.042);
  const tone=[];for(let i=0;i<6;i++){const k=i/5,lit=mix3([1,1,.99],[1,.94,.84],L.warm),sh=mix3([.66,.76,.88],[.42,.46,.52],L.ov);
    tone.push(mix3(sh,mix3(lit,[.80,.82,.85],L.ov),k).map(v=>v*lerp(w.light,1,.18)))}
  const c1=w.cover*1.06,c2=w.cover*.75;
  for(let y=0;y<end;y++){
    const f=y/end,v=Math.floor(y*1.25)&CH-1,v2=(Math.floor(y*2.6)+90)&CH-1,thin=smooth(1,.55,f)*.12,flat=smooth(.6,1,f)*L.ov*.3,low=smooth(.3,.95,f)*(.25+.65*L.ov);
    for(let x=0;x<W;x++){
      const b=bay(x,y);let c=rows[Math.min(N,Math.floor(f*N+b))],r=c[0],gg=c[1],bb=c[2];
      const dx=x-sx,dy=y-sy,d=Math.sqrt(dx*dx+dy*dy);
      if(d<R*7){const q=d<R?1:Math.floor((1-d/(R*7))**2*6+b)/6*.42,a=q*w.sun;r=lerp(r,1,a);gg=lerp(gg,lerp(.98,.93,L.warm),a);bb=lerp(bb,lerp(.90,.68,L.warm),a)}
      const u2=Math.floor(x*1.9+camX*.02+w.drift*.45)&CW-1,q2=cloudTex[v2*CW+u2]-(1-c2);
      if(q2>0){const a=Math.floor(clamp(q2*7)*3+b)/3*.5,t=tone[3+(b>.5)];r=lerp(r,t[0],a);gg=lerp(gg,t[1],a);bb=lerp(bb,t[2],a)}
      const u=Math.floor(x*.85+camX*.035+w.drift)&CW-1,n=cloudTex[v*CW+u],q=n-(1-c1)-thin*(1-L.ov);
      if(q>0){const lit=n-cloudTex[((v-7)&CH-1)*CW+((u+5)&CW-1)],a=Math.floor(clamp(q*13)*3+b*.99)/3;
        const k=.66+lit*2.3-q*(.45+.5*L.ov)-w.rain*.12+flat,t=tone[clamp(Math.floor(k*5+b),0,5)],hz=low*(b>.5?1:.8);
        r=lerp(r,lerp(t[0],L.hor[0],hz),a);gg=lerp(gg,lerp(t[1],L.hor[1],hz),a);bb=lerp(bb,lerp(t[2],L.hor[2],hz),a)}
      buf[y*W+x]=pack(r,gg,bb);
    }}
}
function drawLayer(l,bottom,off,sway){
  for(let r=0;r<l.h;r++){const y=bottom-l.h+r;if(y<0||y>=H)continue;
    const s=sway?Math.round(sway(l.h-r)):0,o=mod(Math.floor(off)+s,l.w),row=r*l.w;
    for(let x=0,i=y*W;x<W;x++,i++){let k=o+x;while(k>=l.w)k-=l.w;const m=l.d[row+k];if(m)buf[i]=LUT[m]}}
}
const isWater=(wx,row,w)=>w.puddle>.02&&row>=ROAD0&&row<ROAD1&&puddleMap[row*2048+mod(wx,2048)]>.68-w.puddle*.33;
function drawGround(w,L,camX,time){
  const o=Math.floor(camX),top=gy-FOOT,road=top+ROAD0,th=.68-w.puddle*.33;
  for(let r=0;r<120;r++){const y=top+r;if(y>=H)break;if(y<0)continue;
    const inRoad=r>=ROAD0&&r<ROAD1,ry=clamp(road-Math.floor((r-ROAD0)*3.4)-3,0,H-1);
    for(let x=0;x<W;x++){const k=mod(o+x,2048),m=gdL.d[r*2048+k],i=y*W+x;if(!m)continue;
      if(!inRoad||w.wet<.01){buf[i]=LUT[m];continue}
      const p=puddleMap[r*2048+k],water=w.puddle>.02&&p>th;
      const rx=clamp(x+Math.round(Math.sin(r*1.9+time*2.4+k*.05)*(water?.6+w.wind:2)),0,W-1),c=buf[ry*W+rx],rr=(c&255)/255,rg=(c>>8&255)/255,rb=(c>>16&255)/255;
      if(water){const a=p-th<.02?.45:.8;buf[i]=pack(lerp(LR[m]*.6,rr*.94,a),lerp(LG[m]*.6,rg*.96,a),lerp(LB[m]*.6,rb,a))}
      else{const a=w.wet*(.1+.3*smooth(.1,.0,Math.abs(hash(5,k>>2,r)-.5)));buf[i]=pack(lerp(LR[m],rr,a),lerp(LG[m],rg,a),lerp(LB[m],rb,a))}
    }}
}

/* 跑者 */
let clock=0;
const S=64,spr=new Uint8Array(S*S),me={x:0,v:0,dir:1,go:0,face:1,ph:0,s:0};
const chain=Array.from({length:9},(_,i)=>({x:-i*3,y:0,px:-i*3,py:0}));
const sset=(x,y,m)=>{x=Math.round(x);y=Math.round(y);if(x>0&&x<S-1&&y>0&&y<S-1)spr[y*S+x]=m};
const disc=(cx,cy,r,m,m2)=>{for(let y=-Math.ceil(r);y<=r;y++)for(let x=-Math.ceil(r);x<=r;x++)if(x*x+y*y<=r*r+.4)sset(cx+x,cy+y,m2&&x*.5-y*.6<-r*.25?m2:m)};
const limb=(x0,y0,x1,y1,r0,r1,m,m2)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*1.5);for(let i=0;i<=n;i++){const k=i/n;disc(lerp(x0,x1,k),lerp(y0,y1,k),lerp(r0,r1,k),m,m2)}};
let neck=[0,0];
const LOOK={coat,pant,boot,skin,hair,scarf,hood:null,carry:0,duck:0};
function poseRunner(w){
  const{coat,pant,boot,skin,hair,scarf}=LOOK;spr.fill(0);const s=me.s,ph=me.ph,gr=S-5;
  const leg=p=>{const a=.82*Math.sin(p)*s+.12*s,kn=.08+s*(.2+1.35*Math.max(0,Math.cos(p))**1.3),k=[Math.sin(a)*8,Math.cos(a)*8];return[k,[k[0]+Math.sin(a-kn)*8.5,k[1]+Math.cos(a-kn)*8.5],a-kn]};
  const A=leg(ph),B=leg(ph+Math.PI),low=Math.max(A[1][1],B[1][1])-LOOK.duck*4.5,hx=30,hy=gr-1-low-s*2.4*Math.max(0,Math.sin(ph*2+.6));
  const lean=.2*s,br=(1-s)*Math.sin(ph*2)*.4,tx=hx+Math.sin(lean)*12,TX=tx,ty=hy-Math.cos(lean)*12-br;
  const drawLeg=(l,m)=>{limb(hx,hy,hx+l[0][0],hy+l[0][1],2.1,1.7,m);limb(hx+l[0][0],hy+l[0][1],hx+l[1][0],hy+l[1][1],1.6,1.4,m);const f=l[2],fx=hx+l[1][0],fy=hy+l[1][1];limb(fx,fy-1,fx+Math.cos(f)*3.4,fy-Math.sin(f)*3.4,1.5,1,boot)};
  const arm=(p,m,ox=0)=>{const tx=TX+ox,a=LOOK.carry?.5+.12*Math.sin(p)*s:-.95*Math.sin(p)*s+.05,e=LOOK.carry?1.75:.25+1.25*s,ex=tx+Math.sin(a)*6-1,ey=ty+2+Math.cos(a)*6;limb(tx-1,ty+2,ex,ey,1.9,1.7,m);const X=ex+Math.sin(a+e)*5.5,Y=ey+Math.cos(a+e)*5.5;limb(ex,ey,X,Y,1.6,1.3,m);if(!ox)disc(X,Y,1.1,skin)};
  arm(ph+Math.PI,coat[1]);drawLeg(B,pant[1]);drawLeg(A,pant[0]);
  limb(tx,ty+1,hx-s*1.2,hy+2,3.2,4.6,coat[0]);for(let y=1;y<S;y++)for(let x=S-2;x>2;x--){const i=y*S+x;if(spr[i]===coat[0]&&(spr[i-2]!==coat[0]||spr[i+S]!==coat[0]))spr[i]=coat[1]}
  const cx=tx+1.5+lean*3,cy=ty-6,hood=LOOK.hood??smooth(.03,.3,w.rain);
  disc(lerp(cx-5,cx-1.2,hood),lerp(cy+5,cy-.6,hood),lerp(2.8,6,hood),coat[hood>.5?0:1]);
  disc(cx,cy,4.4,skin);
  if(hood<.8)for(let y=-6;y<=2;y++)for(let x=-6;x<=5;x++)if(x*x+y*y<30&&(y<-1.5||x<-1.5)&&!(x>0&&y>-2))sset(cx+x,cy+y,hair);
  if(hood>.3)for(let y=-7;y<=5;y++)for(let x=-7;x<=5;x++){const d=x*x+y*y;if(d<38&&d>13&&(x<1.6||y<-2.4)&&(y+7)/12<hood*1.5-.2)sset(cx+x,cy+y,x<-2&&y>-2?coat[1]:coat[0])}
  sset(cx+3,cy,ink);sset(cx+3,cy-1,ink);
  limb(tx-2.4,ty,tx+3,ty+.4,1.4,1.4,scarf[0]);
  arm(ph,coat[1],-1);arm(ph,coat[0]);
  for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const i=y*S+x;if(!spr[i]&&(ok(i-1)||ok(i+1)||ok(i-S)||ok(i+S)))spr[i]=edge}
  neck=[tx-2.4-30,ty-(S-4)];
}
const ok=i=>spr[i]&&spr[i]!==edge;
function scarfStep(w,dt,time){
  const f=me.face,ax=neck[0]*f,ay=neck[1],air=-me.v-w.wind*75;chain[0].x=ax;chain[0].y=ay;
  for(let i=1;i<chain.length;i++){const p=chain[i],vx=(p.x-p.px)*.9,vy=(p.y-p.py)*.9;p.px=p.x;p.py=p.y;p.x+=vx+air*6*dt*dt;p.y+=vy+(190+Math.sin(time*11-i*.9)*Math.abs(air)*4)*dt*dt}
  for(let n=0;n<4;n++)for(let i=1;i<chain.length;i++){const a=chain[i-1],b=chain[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=(d-2.9)/d;if(i===1){b.x-=dx*k;b.y-=dy*k}else{a.x+=dx*k*.5;a.y+=dy*k*.5;b.x-=dx*k*.5;b.y-=dy*k*.5}chain[0].x=ax;chain[0].y=ay}
}
function drawRunner(w,L,camX,sx){
  // 影子的浓淡 = 直射光
  for(let y=-2;y<=2;y++)for(let x=-15;x<=9;x++){const d=((x+3)/12)**2+(y/2.4)**2;if(d<1)dot(sx+x,gy+y,.10,.12,.16,(d<.6?.42:.24)*(.3+.7*w.sun))}
  const px=(cb)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){const m=spr[y*S+x];if(m)cb(sx+(x-30)*me.face,y-(S-4),m)}};
  const sc=[];for(let i=1;i<chain.length;i++){const a=chain[i-1],b=chain[i];for(let k=0;k<4;k++){const x=lerp(a.x,b.x,k/4),y=lerp(a.y,b.y,k/4);sc.push([x,y,scarf[0]],[x,y+1,scarf[0]],[x,y+2,scarf[1]])}}
  const ref=(x,dy,m)=>{const yy=gy+Math.floor(-dy*.62)+1,row=yy-gy+FOOT;if(isWater(Math.floor(camX)+Math.round(x),row,w))dot(x+Math.round(Math.sin(yy*1.4+clock*3)*.7),yy,LR[m],LG[m],LB[m],.62)};
  if(w.puddle>.02){px(ref);for(const[a,b,m]of sc)ref(sx+a,b,m)}
  for(const[a,b,m]of sc)dot(Math.round(sx+a),Math.round(gy+b),LR[m],LG[m],LB[m],1);
  px((x,dy,m)=>dot(x,gy+dy,LR[m],LG[m],LB[m],1));
}

/* 粒子：脚下是尘土还是水花由地面干湿决定 */
const bits=[],rings=[];
function footfall(w,camX,sx){
  const wx=Math.floor(camX)+sx+4*me.face,wetHere=isWater(wx,FOOT,w)?1:smooth(.35,.95,w.wet)*.45,dust=smooth(.3,.02,w.wet)*smooth(.95,.4,w.H);
  const n=Math.round(wetHere>0?wetHere*16:dust*6),water=wetHere>0;
  for(let i=0;i<n;i++)bits.push({x:wx+(Math.random()*8-4),y:0,vx:water?(Math.random()-.5)*75+me.v*.35:-me.v*.12-Math.random()*14*me.face-w.wind*14,vy:water?-25-Math.random()*62*Math.sqrt(wetHere):-6-Math.random()*13,life:water?.6:.75,t:0,water});
  if(wetHere===1)rings.push({x:wx,y:0,t:0,big:1});
}
function drawBits(w,L,camX,dt){
  for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.water?240:4)*dt;if(b.t>b.life||b.y>3){bits.splice(i,1);continue}
    const x=b.x-camX,y=gy+b.y,a=1-b.t/b.life;if(b.water){const c=mix3(L.hor,[1,1,1],.35);dot(x,y,...c,.85);if(b.vy<0)dot(x,y+1,...c,.45)}
    else{const m=dirt[0],r=b.t<.25?0:1;for(let q=0;q<=r;q++)for(let p=0;p<=r;p++)dot(x+q,y+p,LR[m],LG[m],LB[m],a*.6)}}
  for(let i=rings.length;i--;){const r=rings[i];r.t+=dt*(r.big?2.2:4);if(r.t>1){rings.splice(i,1);continue}
    const x=r.x-camX,y=gy+r.y,c=mix3(L.hor,[1,1,1],.4),a=(1-r.t)*(r.big?.8:.65),R=r.big?3+r.t*8:1+r.t*3;
    if(r.water||r.big){for(let q=-R;q<=R;q++){const h=Math.round(Math.sqrt(Math.max(0,1-(q/R)**2))*R*.28);dot(x+q,y+h,...c,a);dot(x+q,y-h,...c,a*.6)}}
    else{dot(x-r.t*2.5,y-Math.sin(r.t*3.14)*2.5,...c,a);dot(x+r.t*2.5,y-Math.sin(r.t*3.14)*2.5,...c,a)}}
}
const MAXD=1100,drops=Array.from({length:MAXD},(_,i)=>({on:false,x:0,y:0,z:.4+.6*hash(90,i)**1.4,i}));
function drawRain(w,L,camX,dt){
  const want=w.rain**.8*MAXD*clamp(W*H/90000,.35,1.3),c=mix3(L.hor,[1,1,1],.45),slope=-(w.wind*150+me.v*.75)/370;
  for(const d of drops){
    if(!d.on){if(d.i<want&&Math.random()<dt*3.2){d.on=true;d.y=-10-Math.random()*20;d.x=Math.random()*(W+Math.abs(slope)*H)-(slope>0?slope*H:0);d.land=lerp(-FOOT+4,H-gy-4,Math.random()*d.z)}else continue}
    const vy=370*d.z*(.8+.4*w.rain);d.y+=vy*dt;d.x+=slope*vy*dt;
    if(d.y>=gy+d.land){const wx=Math.floor(d.x+camX),row=Math.floor(d.land)+FOOT;d.on=false;if(d.x>0&&d.x<W&&rings.length<260)rings.push({x:wx,y:Math.floor(d.land),t:0,water:isWater(wx,row,w)});continue}
    const n=Math.round((5+7*w.rain)*d.z),a=(.2+.42*d.z)*(.7+.3*w.rain);for(let k=0;k<n;k++)dot(d.x-slope*k,d.y-k,...c,a*(1-k/n*.6));
  }
}
const blades=Array.from({length:520},(_,i)=>({x:hash(95,i)*1800,h:7+hash(96,i)**2*17,c:hash(97,i),p:hash(98,i)*6.28})).filter(b=>n2(b.x/90,3,20,9,99)>.42);
function drawFront(w,camX,time){
  for(const b of blades){const x=mod(b.x-camX*1.35,1800)-10;if(x>W+20)continue;
    const bend=-(w.wind*.55+Math.sin(time*(1.4+w.wind*3)+b.p+x*.03)*(.08+.22*w.wind)),h=b.h*(.7+H/900);
    for(let k=0;k<h;k++){const f=k/h,m=grass[f>.72?(b.c>.5?0:1):f>.35?2:3],X=x+bend*f*f*h;dot(X,H-k,LR[m],LG[m],LB[m],1);if(f<.55)dot(X+1,H-k,LR[m]*.85,LG[m]*.85,LB[m]*.85,1)}
    if(b.c>.9){const m=flower[b.c>.95?0:1],X=x+bend*h;for(const[q,p]of[[0,0],[1,0],[0,1],[1,1],[-1,0],[0,-1]])dot(X+q,H-h+p,LR[m],LG[m],LB[m],1)}}
}


function backdrop(w,L,camX,time){clock=time;drawSky(w,L,camX);drawLayer(mtL,gy-FOOT-6,camX*.05);drawLayer(hlL,gy-FOOT+2,camX*.16);drawLayer(nrL,gy-FOOT+8,camX*.45,h=>h>26?Math.sin(time*(1+w.wind*1.8)+h*.03)*w.wind*(h-26)*.035:0);drawGround(w,L,camX,time)}
/* a filled rectangle turned about its middle; pick(u,v) gives a material number (0 = skip) */
function sprite(cx,cy,w2,h2,a,pick,mirrorY){const R=Math.ceil(Math.hypot(w2,h2)/2)+1,ca=Math.cos(a),sa=Math.sin(a);for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const u=x*ca+y*sa+w2/2,v=-x*sa+y*ca+h2/2;if(u<0||v<0||u>=w2||v>=h2)continue;const m=pick(u|0,v|0);if(m)dot(cx+x,cy+y,LR[m],LG[m],LB[m],1)}}
/* plants on their own, as small canvases (for the 3D demos) */
function plant(kind,sd){const l=layer(80,96),b=95;if(kind==='pine'){for(let y=0;y<8;y++)for(let q=-1;q<2;q++)put(l,40+q,b-y,bark[q>0?0:1]);conifer(l,40,b-5,74+(sd%3)*7,pine,sd)}else if(kind==='tree'){for(let y=0;y<42;y++){const w=2+(y<5?(5-y)*.5:0);for(let q=-w;q<=w;q++)put(l,40+q+Math.sin(y*.12+sd),b-y,bark[q>.2?0:1])}for(let i=0;i<8;i++){const a=i/8*6.283+hash(47,sd,i),k=i<1?0:.72;blob(l,Math.round(40+Math.cos(a)*18*k),Math.round(b-50+Math.sin(a)*18*k*.75),Math.round(18*(.55+hash(48,sd,i)*.22)),leaf,sd+i)}}else for(let i=0;i<4;i++)blob(l,28+i*8,b-6,6+Math.floor(hash(49,sd,i)*5),leaf,sd+i);const c=document.createElement('canvas');c.width=80;c.height=96;const q=c.getContext('2d'),im=q.createImageData(80,96),u=new Uint32Array(im.data.buffer);for(let i=0;i<u.length;i++)if(l.d[i])u[i]=LUT[l.d[i]];q.putImageData(im,0,0);return c}
/* a square of ground that repeats */
function patch(kind,f=1){const N=192*f,D=24*f,c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d'),im=q.createImageData(N,N),u=new Uint32Array(im.data.buffer);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=fbm(x/D,y/D,8,8,kind==='dirt'?65:68,3)*.62+.19+(bay(x,y)-.5)*.3+(hash(66,x,y)-.5)*.12;let m=kind==='dirt'?dirt[k>.62?0:k>.42?1:k>.3?2:3]:grass[k>.66?0:k>.4?1:k>.27?2:3];if(kind!=='dirt'&&hash(69,x/f|0,y/f|0)<.003)m=flower[hash(70,x/f|0)<.6?0:1];u[y*N+x]=LUT[m]}q.putImageData(im,0,0);return c}
return{plant,patch,clamp,lerp,smooth,mix3,hash,bay,strSeed,climate,freshWeather,step,warmStart,mat,MAT,lighting,backdrop,drawFront,drawRain,drawBits,drawRunner,poseRunner,scarfStep,footfall,sprite,dot,isWater,resize,me,LOOK,bits,rings,spr,S,neckAt:()=>neck,flush:()=>g.putImageData(img,0,0),g,
get W(){return W},get H(){return H},get gy(){return gy},get FOOT(){return FOOT},M:{mtn,hill,htree,roof,wall,win,mead,leaf,pine,bark,dirt,stone,grass,flower,coat,pant,boot,skin,hair,scarf,edge,ink,box,amber,white,red},LR,LG,LB,LUT};
}
