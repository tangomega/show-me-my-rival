// SHOW ME MY RIVAL 2.0 - the views of the endless structure, each with its own idea of too big. V.<name>(w, h, g) -> { o: the camera, r: the plate, ds: [upper door left, lower door right], a, J: the walk begins at a and parts at J }
(function(){const {render,project,put,rm,id,H,S}=Br,M=Math;
const box=(x,y,z,a,b,c,A,B,C)=>M.max(M.abs(x-a)-A,M.abs(y-b)-B,M.abs(z-c)-C);
const ell=(x,y,z,a,b,c)=>{const k=M.hypot(x/a,y/b,z/c),q=M.hypot(x/a/a,y/b/b,z/c/c);return q<1e-9?-M.min(a,b,c):k*(k-1)/q};
const smin=(a,b,k)=>{const h=M.max(0,k-M.abs(a-b))/k;return M.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
// a walk from a to b, a slab w wide, stepped in height
const walk=(x,y,z,a,b,w,th)=>{const dx=b[0]-a[0],dz=b[2]-a[2],l=M.hypot(dx,dz),u=((x-a[0])*dx+(z-a[2])*dz)/l,v=((x-a[0])*dz-(z-a[2])*dx)/l,f=M.max(0,M.min(1,u/l)),n=M.max(1,M.round(M.abs(b[1]-a[1])/1.6)),yy=a[1]+(b[1]-a[1])*(b[1]===a[1]?0:M.round(f*n)/n);return M.max(M.max(-u,u-l),M.abs(v)-w,(M.abs(y-yy+th)-th)*.6)};
const glow=(p,ds,k)=>{let v=0;for(const d of ds){const a=p[0]-d.x,b=p[1]-d.y-d.s*.5,c=p[2]-d.z+d.s*.7;v+=(k||4)*d.s*d.s/(a*a+b*b*1.3+c*c+d.s*d.s*1.1)}return v};
const V=window.V={box,ell,smin,smax,walk,glow};
const D=(x,y,z,s,ink,room,n)=>({x,y,z,s,ink,room,n});
const fin=(g,o,ds,ink,me,he)=>{const r=render(o);put(g,r,ink||'petrol',0,0);return{o,r,ds}};

// HIGHER: the walls let go. thin towers in white air, bridges too thin for the distance
V.high=function(w,h,g){const ds=[D(-39,52,214,14,'patina','bell','BELL TOWER'),D(42,2,176,14,'ice','ice','ICEHOUSE')];const J=[2,-8,96],h2=(a,b)=>H(a*31+7,b*17+3);
 const map=(x,y,z)=>{let s=1e9;const C=150;for(let a=-1;a<2;a++)for(let b=0;b<2;b++){const I=M.round(x/C)+a,K=M.floor(z/C)+b;if(K<2||K<6&&M.abs(I)<1.5&&K<4)continue;const q=h2(I,K),W=9+q*17,cx=I*C+(h2(K,I+9)-.5)*90,cz=K*C+(q-.5)*60;let t=M.max(M.abs(x-cx)-W,M.abs(z-cz)-W);t=M.max(t,-M.max(M.abs(rm(x-cx,W))-W*.13,cz-W-z-0+-2,z-(cz-W+5)));s=M.min(s,t);
   const Y=rm(y-q*300,210+q*120);s=M.min(s,M.max(M.abs(Y)-1.1,M.abs(z-cz)-2.4,M.abs(x-cx)-C))}
  for(const d of ds){const W=d.s+9;let t=M.max(M.abs(x-d.x)-W,M.abs(z-d.z-W)-W);t=M.max(t,-box(x,y,z,d.x,d.y+d.s,d.z,d.s,d.s,16));t=M.max(t,-M.max(M.abs(rm(y-d.y+8,64))-1,d.z+1.6-z-0,z-d.z-1.6));s=M.min(s,t,box(x,y,z,d.x,d.y-1,d.z-7,d.s+2,1,8))}
  s=M.min(s,walk(x,y,z,[-44,-8,-40],J,2.1,.7),walk(x,y,z,J,[-39,52,206],1.8,.7),walk(x,y,z,J,[42,2,168],1.8,.7));return s};
 const o={w,h,cam:[18,34,-62],yaw:-.04,pitch:-.1,f:186,hy:.42,map,far:2600,sun:[.45,.75,-.35],sky:()=>5.15,sh:260,steps:220,safe:.6,ao:3,
  shade:(s,ao,p,t,n)=>{const f=1-M.exp(-M.max(0,t-120)/520);let v=.1+ao*.7+s*2.6+(n===1?1:0);v+=glow(p,ds,1.2);const low=M.max(0,(-p[1]-60)/260);return M.min(6,v*(1-f)+5.1*f+low*1.6)},edge:d=>M.max(0,1-d/700)*.5};
 return fin(g,o,ds,'petrol',[-21,-8,30],[70,3,168])};

// THE TOP: no walls at all. one ceiling without an end, and white under it
V.top=function(w,h,g){const ds=[D(-44,84,232,12,'silver','moon','BLOOD MOON'),D(34,40,190,12,'patina','oath','OATH HALL')],Y=196;const J=[-2,0,84];
 const map=(x,y,z)=>{const P=64,u=rm(x,P),v=rm(z,P);let s=Y-y;let c=1e9;for(let k=0;k<4;k++)c=M.min(c,M.max(M.abs(u)-(27-k*5.5),M.abs(v)-(27-k*5.5),0)+0*k);
  let hole=1e9;for(let k=0;k<4;k++)hole=M.min(hole,M.max(M.abs(u)-(27-k*6),M.abs(v)-(27-k*6),y-(Y+8+k*8)));s=M.max(s,-hole);
  for(const d of ds){const W=d.s+5;let t=M.max(M.abs(x-d.x)-W,M.abs(z-d.z-W)-W,d.y-8-y);t=M.max(t,-box(x,y,z,d.x,d.y+d.s,d.z,d.s,d.s,12));s=M.min(s,t,box(x,y,z,d.x,d.y-1,d.z-6,d.s+1,1,7))}
  s=M.min(s,walk(x,y,z,[-26,-4,-60],J,2,.7),walk(x,y,z,J,[-44,84,226],1.7,.7),walk(x,y,z,J,[34,40,184],1.7,.7));return s};
 const o={w,h,cam:[14,26,-70],yaw:-.03,pitch:.13,f:170,hy:.5,map,far:5200,sun:[.3,.9,-.3],sky:(a,b)=>b>-.02?5.6:6,sh:.1,steps:260,safe:.7,ao:5,
  shade:(s,ao,p,t,n)=>{const f=1-M.exp(-M.max(0,t-150)/1500);let v=p[1]>Y-1?(n===2?1.5+ao*.9:.3+ao*.8)+(p[1]>Y+20?-.5:0):.15+(n===1?3.2:.5)+ao*.5;v+=glow(p,ds,.8);return v*(1-f)+5.4*f},edge:()=>.25};
 return fin(g,o,ds,'petrol',[-13,-2,20],[52,41,184])};

// LOWER: a city hangs over black water, and the only light is the slit under it
V.low=function(w,h,g){const ds=[D(-42,8,150,14,'clay','kiln','KILN'),D(40,2.6,120,13,'lead','leak','LEAK')],J=[-4,2.4,74],C=46,F=205;
 const map=(x,y0,z)=>{const y=M.abs(y0),u=rm(x,6),v=rm(y-C-9,9);let s=M.max(C-y,F-z,z-(F+150));s=M.max(s,-M.max(M.abs(u)-1.8,M.abs(v)-2.6,C+3-y,z-F-9));
  s=M.min(s,M.max(M.abs(rm(x-14,117))-7,F-9-z,C-y,z-F));s=M.min(s,M.max(M.abs(rm(y-C-92,143))-9,F-20-z,C-y,z-F));s=M.min(s,M.max(C-4-y,y-C-3,F-14-z,z-F));
  for(const d of ds){const W=d.s+5;let t=box(x,y,z,d.x,0,d.z+22,W,d.y+d.s*2+4,22);t=M.max(t,-box(x,y,z,d.x,d.y+d.s,d.z,d.s,d.s,10));s=M.min(s,t);s=M.min(s,box(x,y,z,d.x,d.y-1.2,d.z-7,d.s+2,1.2,8))}
  s=M.min(s,walk(x,y,z,[-22,2.4,-60],J,2.4,.8),walk(x,y,z,J,[-42,8,144],2,.8),walk(x,y,z,J,[40,2.6,114],2,.8));return s};
 const o={w,h,cam:[8,17,-62],yaw:0,pitch:0,f:176,hy:.62,map,far:2400,sun:[-.35,-.6,-.7],sky:()=>5.3,sh:90,steps:220,safe:.8,ao:4,
  shade:(s,ao,p,t,n)=>{const wet=p[1]<0,y=M.abs(p[1]);let v;if(y>C-5&&p[2]>F-25){v=-.15+ao*.75+s*.5+2.2*M.exp(-(y-C)/22)+(n===1?.5:0)-(y-C)/300;if(n===2||n===1&&wet)v=1.6+ao*1.4}else v=.2+ao*1.1+(n===1?2.2:0);v+=M.min(2.5,glow([p[0],y,p[2]],ds,2.4));return wet?v*.7-.35:v},edge:(d)=>.35};
 const q=fin(g,o,ds,'petrol',[-15.2,2.4,-5],[4,3,92]);q.wet=1;return q};

// THE BOTTOM: the two doors are its eyes
V.deep=function(w,h,g){const ds=[D(-47,8,140,13,'blood','quarry','QUARRY'),D(47,8,140,13,'sulphur','wake','WAKE')],J=[0,-34,58];
 const head=(x0,y0,z0)=>{const K=1.36,x=x0/K,y=y0/K,z=(z0-250)/K,X=M.abs(x),Z=z;let s=ell(x,y-28,Z,104,150,120);                               // skull
  s=smin(s,ell(x,y+78,Z+22,66,78,92),46);                                                                         // jaw
  s=smax(s,-(Z+112)+0,20);                                                                                         // the face is flat, a mask
  s=smin(s,box(x,y,Z,0,44-X*.05,-100,50,3,8),44);                                                                 // brow
  s=smin(s,M.max(M.abs(x)-(7+M.max(0,34-y)*.16),y-40,-30-y,-Z-104-(40-y)*.34),10);                                  // nose
  s=smin(s,ell(X-54,y+26,Z+88,24,17,26),18);                                                                       // cheek
  s=smax(s,-ell(X-37,y-15,Z+112,24,20,34),8);                                                                       // sockets
  s=smax(s,-box(x,y,Z,0,-66,-96,33,1.6+0*X,40),3);
  return s*K};
 const map=(x,y,z)=>{let s=head(x,y,z)*.8;for(const d of ds)s=M.max(s,-box(x,y,z,d.x,d.y+d.s,d.z,d.s,d.s,26));
  // what it carries: the whole building, its openings small as pores
  let b=M.max(176-y,-1e9),u=rm(x,7),v=rm(y,9);b=M.max(b,176-y);const face=112-z,wl=M.max(176-y,face);let ww=M.max(wl,-M.max(M.abs(u)-2.1,M.abs(v)-2.7,z-120));ww=M.min(ww,M.max(M.abs(rm(y-186,54))-4,100-z,176-y));s=M.min(s,ww);
  s=M.min(s,walk(x,y,z,[-20,-34,-70],J,2,.8),walk(x,y,z,J,[-47,8,96],1.8,.7),walk(x,y,z,J,[47,8,96],1.7,.7));for(const d of ds)s=M.min(s,box(x,y,z,d.x,d.y-1,118,8,1,24));return s};
 const o={w,h,cam:[7,-6,-92],yaw:0,pitch:.06,f:184,hy:.5,map,far:900,sun:[-.62,.42,-.66],sky:()=>0,sh:170,steps:240,safe:.75,ao:7,
  shade:(s,ao,p,t,n,nv)=>{const y=p[1];let v=.05+ao*.7+s*(y>170?1.5:2.3);v-=M.max(0,(-y-80)/70);if(M.abs(rm(y+3,17))<.7&&y<170)v-=.6;v+=M.min(1.7,glow(p,ds,1.5));if(n===1&&p[2]<140&&(p[2]<98||M.abs(M.abs(p[0])-47)<8.5)&&y<9)v+=2.4;return v},edge:(d)=>.45};
 return fin(g,o,ds,'petrol',[-9.6,-34,14],[4,-34,96])};
})();

Object.entries({high:[[-44,-8,-40],[2,-8,96]],top:[[-26,-4,-60],[-2,0,84]],low:[[-22,2.4,-60],[-4,2.4,74]],deep:[[-20,-34,-70],[0,-34,58]]}).forEach(([k,[a,J]])=>{const f=V[k];V[k]=(w,h,g)=>Object.assign(f(w,h,g),{a,J})});

(function(){const {render,project,put,rm,H,S}=Br,M=Math,{box,ell,smin,smax,walk,glow}=V;
const D=(x,y,z,s,room,n)=>({x,y,z,s,room,n});
const cap=(x,y,z,a,b,r)=>{const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],h=M.max(0,M.min(1,((x-a[0])*X+(y-a[1])*Y+(z-a[2])*Z)/(X*X+Y*Y+Z*Z)));return M.hypot(x-a[0]-X*h,y-a[1]-Y*h,z-a[2]-Z*h)-r};
const pyl=(x,y,z,d,down,up,dep)=>{const W=d.s+6;let t=box(x,y,z,d.x,d.y+(d.s*2+(up||6)-down)/2,d.z+(dep||20),W,(d.s*2+(up||6)+down)/2,dep||20);t=M.max(t,-box(x,y,z,d.x,d.y+d.s,d.z,d.s,d.s,10));return M.min(t,box(x,y,z,d.x,d.y-1,d.z-7,d.s+2,1,8))};
const paths=(x,y,z,a,J,ds)=>{let s=walk(x,y,z,a,J,2,.8);for(const d of ds)s=M.min(s,walk(x,y,z,J,[d.x,d.y,d.z-7],1.8,.8));return s};
const fin=(g,o,ds,a,J,k)=>{const f=k||.4,me=[a[0]+(J[0]-a[0])*f,a[1]+(J[1]-a[1])*f,a[2]+(J[2]-a[2])*f];o.a=a;o.J=J;const r=render(o);put(g,r,'petrol',0,0);return{o,r,ds,a,J,me:project(o,me),he:project(o,[J[0]+5,J[1],J[2]])}};
const base=(w,h,q)=>Object.assign({w,h,yaw:0,pitch:0,f:180,hy:.46,far:3000,sun:[-.5,.7,-.5],sky:()=>0,sh:300,steps:220,safe:.8,ao:3,edge:d=>M.max(.05,1-d/500)*.7},q);
// MIDDLE 2: one hall, frame after frame, and no end wall
V.hall=function(w,h,g){const ds=[D(-33,8,176,13,'nave','NAVE'),D(33,-28,132,13,'scales','SCALES')],a=[30,-24,-60],J=[-2,-24,84];
 const map=(x,y,z)=>{const u=rm(z-30,58),X=M.abs(x),fr=8+ (M.abs(rm(z-30,232))<30?6:0);let s=M.min(74-X,96-y);s=M.max(s,-M.max(M.abs(u)-15,X-140,M.abs(rm(y-8,52))-17));s=M.min(s,M.max(M.abs(u)-5,-M.max(X-(74-fr),y-(96-fr))));
  for(const d of ds)s=M.min(s,pyl(x,y,z,d,400));return M.min(s,paths(x,y,z,a,J,ds),M.max(M.abs(x)-2,M.abs(y+24.8)-.8,84-z))};
 return fin(g,base(w,h,{cam:[9,2,-66],map,pitch:-.03,sun:[.1,.95,-.2],sh:10,shade:(s,ao,p,t,n)=>{const l=M.exp(-((rm(p[2]-60,232)/34)**2));let v=.1+ao*.75+l*(n===1?3.4:2.7)*(p[1]>-60?1:.4)+(n===6?.4:0);v*=M.exp(-M.max(0,t-60)/1500);return v+M.min(2,glow(p,ds,2.2))-M.max(0,(-p[1]-40)/60)}}),ds,a,J)};
// MIDDLE 3: a stair whose every step is higher than you
V.steps=function(w,h,g){const HH=34,DD=36,ds=[D(-36,HH*3,DD*4+60,14,'moon','BLOOD MOON'),D(36,HH,DD*2+60,14,'kiln','KILN')],a=[40,0,-6],J=[0,0,40];
 const map=(x,y,z0)=>{const z=z0-60,k=M.floor(z/DD),m=M.ceil(y/HH);let s=1e9;for(const i of [k,k+1,m-1,m,m+1])s=M.min(s,M.max(y-i*HH,i*DD-z));for(const d of ds)s=M.max(s,-box(x,y,z0,d.x,d.y+d.s,d.z,d.s,d.s,16));
  s=M.min(s,walk(x,y,z0,J,[-4,HH,96],3,3),walk(x,y,z0,[-4,HH,96],[-30,HH*3,200],3,3));return s};
 return fin(g,base(w,h,{cam:[4,128,-120],map,pitch:-.12,hy:.42,safe:.7,sun:[-.35,.9,-.25],sh:400,shade:(s,ao,p,t,n)=>{const sl=((p[0]*.7+p[2]*.3+900)/230%1)<.42;let v=.05+ao*.5+(n===1?(sl?3.6:1.5):0)+(n===1?0:s*.5);v*=M.exp(-M.max(0,p[2]-330)/420);return v+M.min(2,glow(p,ds,2))}}),ds,a,J)};
// MIDDLE 4: something round got stuck
V.ball=function(w,h,g){const ds=[D(-37,2,170,13,'ice','ICEHOUSE'),D(37,-30,138,13,'oath','OATH HALL')],a=[-18,-32,-60],J=[2,-32,86];
 const map=(x,y,z)=>{const X=M.abs(x);let s=128-X;const u=rm(z,17),v=rm(y,23);s=M.max(s,-M.max(M.abs(u)-4.5,M.abs(v)-7,X-140));s=M.min(s,M.max(M.abs(rm(y-60,184))-9,114-X),M.max(M.abs(rm(z-70,150))-8,112-X));
  let b=M.hypot(x-6,y-150,z-300)-125;b+=M.abs(rm(y-148+(x-6)*.25,20))<.9?1.2:0;s=M.min(s,b);for(const d of ds)s=M.min(s,pyl(x,y,z,d,400));return M.min(s,paths(x,y,z,a,J,ds))};
 return fin(g,base(w,h,{cam:[10,2,-68],map,pitch:.1,hy:.5,sun:[-.62,.6,-.5],sh:60,safe:.7,ao:6,shade:(s,ao,p,t,n)=>{const b=M.hypot(p[0]-6,p[1]-150,p[2]-300)<128;let v=b?.05+ao*.5+s*3.6:.2+ao*.9+s*1+(n===1?1.2:0);v*=M.exp(-M.max(0,t-200)/600);return v+M.min(2,glow(p,ds,2.2))-M.max(0,(-p[1]-50)/60)}}),ds,a,J)};
// HIGHER 2: everything on stilts
V.stilts=function(w,h,g){const ds=[D(-38,36,190,13,'auction','AUCTION'),D(36,0,150,13,'nave','NAVE')],a=[-30,-6,-60],J=[0,-6,92],R0=[[196,34,17,2.2],[156,-3,17,2.2],[430,70,26,3],[800,10,40,4.5],[1300,150,60,7],[2100,60,90,11],[3300,330,140,16]];
 const map=(x,y,z)=>{let s=1e9;R0.forEach(([Z,Y,P,W],i)=>{if(i<2&&(i?x<4:x>-4))return;const q=M.max(M.abs(z-Z)-W*1.6,M.abs(y-Y+W)-W);const u=rm(x+i*7,P);s=M.min(s,q,M.max(M.abs(u)-W*.38,M.abs(z-Z)-W*.38,y-Y));s=M.min(s,M.max(M.abs(z-Z)-W*.3,M.abs(x)>1e4?1:M.abs(rm(y-Y,P*3.1))-W*.25,y-Y))});for(const d of ds)s=M.min(s,pyl(x,y,z,d,3,5,8));return M.min(s,paths(x,y,z,a,J,ds))};
 return fin(g,base(w,h,{cam:[10,26,-70],map,pitch:-.03,hy:.4,far:5200,safe:.7,sun:[.45,.75,-.35],sky:()=>5.3,sh:120,steps:300,shade:(s,ao,p,t,n)=>{const f=1-M.exp(-M.max(0,t-170)/700);let v=.1+ao*.6+s*2+(n===1?1.4:0)+glow(p,ds,.8);return M.min(6,v*(1-f)+5.2*f+M.max(0,(-p[1]-20)/70)*2.4)},edge:()=>.1}),ds,a,J)};
// HIGHER 3: a ring so wide that you only ever see a piece of it
V.ring=function(w,h,g){const ds=[D(-34,46,204,13,'bell','BELL TOWER'),D(38,18,168,13,'feast','FEAST')],a=[-34,-4,-60],J=[2,-4,96];
 const ringd=(x,y,z,cx,cy,cz,Rr,wd,dp,til)=>{const Y=(y-cy)*M.cos(til)+(z-cz)*M.sin(til),Z=(z-cz)*M.cos(til)-(y-cy)*M.sin(til),r=M.hypot(x-cx,Y),an=M.atan2(x-cx,-Y)*Rr;let s=M.max(M.abs(r-Rr)-wd,M.abs(Z)-dp);s=M.max(s,-M.max(M.abs(rm(an,wd*.5))-wd*.13,M.abs(r-Rr)-wd*.55,-Z-0*dp+-dp-3+0*Z,Z+dp-7));return s};
 const map=(x,y,z)=>{let s=ringd(x,y,z,40,560,520,470,46,60,.35);s=M.min(s,ringd(x,y,z,-700,900,1900,1150,80,90,-.3),ringd(x,y,z,900,1500,3000,1500,90,90,.2));for(const d of ds){s=M.min(s,pyl(x,y,z,d,3,5,8));s=M.min(s,M.max(M.abs(M.abs(x-d.x)-d.s-3)-.8,M.abs(z-d.z-8)-.8,d.y-y,y-400))}return M.min(s,paths(x,y,z,a,J,ds))};
 return fin(g,base(w,h,{cam:[10,30,-70],map,pitch:.12,hy:.6,far:5200,safe:.7,sun:[-.5,.6,-.5],sky:()=>5.4,sh:300,steps:260,shade:(s,ao,p,t,n)=>{const f=1-M.exp(-M.max(0,t-260)/1300);let v=.1+ao*.7+s*2.3+(n===1?1.2:0)+glow(p,ds,.8);return M.min(6,v*(1-f)+5.2*f)},edge:()=>.2}),ds,a,J)};
// THE TOP 2: the way out is a hole, and it is as wide as a town
V.hole=function(w,h,g){const ds=[D(-36,60,204,13,'stage','STAGE'),D(36,22,168,13,'moon','BLOOD MOON')],a=[-26,-6,-60],J=[0,-6,90];
 const map=(x,y,z)=>{const r=M.hypot(x-10,z-520),Y=300;let s=M.max(Y-y,M.max(0,0));let R0=300;let c=1e9;s=Y-y;for(let k=0;k<6;k++)s=M.max(s,-M.max(r-(R0-k*22),y-(Y+16+k*26)));s=M.max(s,-(M.max(r-168,0)<=0?M.max(r-168,-(y-Y)):1e9)*-1*-1);
  s=M.max(Y-y,-(M.max(r-300,y-Y-16)),-(M.max(r-276,y-Y-44)),-(M.max(r-252,y-Y-74)),-(M.max(r-228,y-Y-106)),-(r-204));const an=M.atan2(x-10,z-520);s=M.min(s,M.max(M.abs(rm(an*300,59))-5*r/300,Y-14-y,y-Y-8,300-r));
  for(const d of ds)s=M.min(s,pyl(x,y,z,d,400));return M.min(s,paths(x,y,z,a,J,ds))};
 return fin(g,base(w,h,{cam:[12,16,-74],map,pitch:.3,hy:.62,far:5000,safe:.75,sky:(x,y)=>y>.12?6:5.6,sh:.1,steps:260,ao:8,shade:(s,ao,p,t,n)=>{const f=1-M.exp(-M.max(0,t-300)/2600),r=M.hypot(p[0]-10,p[2]-520);let v;if(p[1]>270)v=.2+ao*.7+(r<302?(n===2?1.2:2.6)*(1-(p[1]-300)/260):0)+1.8*M.exp(-M.max(0,r-300)/70);else{v=.2+ao*.6+(n===1?3:0)+glow(p,ds,.8);v+=M.max(0,(-p[1]-30)/90)*5}return M.min(6,v*(1-f)+4.6*f)},edge:()=>.3}),ds,a,J)};
// LOWER 2: a dam, and it is not dry
V.dam=function(w,h,g){const ds=[D(-37,16,170,13,'leak','LEAK'),D(37,-14,134,13,'wake','WAKE')],a=[30,-18,-60],J=[-2,-18,84];
 const map=(x,y0,z)=>{const y=y0<-40?-80-y0:y0;const r=M.hypot(x-20,z+180),R1=520;let s=R1-r;const an=M.atan2(x-20,z+180)*R1;s=M.min(s,M.max(R1-14-r,M.abs(rm(an,118))-9));s=M.min(s,M.max(R1-22-r,M.abs(rm(y-120,170))-7));s=M.max(s,-M.max(M.abs(rm(an-59,118))-17,M.abs(rm(y-88,170))-5,r-R1-30));for(const d of ds)s=M.min(s,pyl(x,y0,z,d,400));return M.min(s,paths(x,y0,z,a,J,ds))};
 const fall=(x,y,z)=>{const an=M.atan2(x-20,z+180)*520,u=rm(an-59,118),k=M.round((an-59)/118),W=[0,13,16][(k+3)%3]||0;if(M.abs(u)>W)return 0;return y<(k===0?88:258)?1:0};
 return fin(g,base(w,h,{cam:[9,14,-70],map,pitch:.09,hy:.56,sun:[-.7,.5,-.3],sh:60,shade:(s,ao,p,t,n)=>{const wet=p[1]<-40,y=wet?-80-p[1]:p[1];let v=.1+ao*.75+s*.5+(n===1?.6:0)+.9*M.exp(-M.abs(y-90)/120);if(p[2]>200){const an=M.atan2(p[0]-20,p[2]+180)*520;if(fall(p[0],y,p[2]))v=2.4+2.4*H(M.round(an*.9),3)-(y>60?.6:0);v+=1.6*M.exp(-(y+40)/14)}v=wet?v*.6-.3:v;return v+M.min(2,glow(p,ds,2.2))},edge:()=>.4}),ds,a,J)};
// LOWER 3: four of the pillars are fingers
V.hand=function(w,h,g){const ds=[D(-41,24,164,13,'scales','SCALES'),D(38,-6,146,13,'fever','FEVER WARD')],a=[-14,-34,-60],J=[2,-34,80];
 const F=[[-104,-10,196,130,20],[-41,10,186,192,23],[22,14,186,212,24],[84,4,196,176,22]];
 const hand=(x,y,z)=>{let s=1e9;for(const [X,Y,Z,L,R] of F){const lean=(X+10)*.13;let f=cap(x,y,z,[X*.93,Y-70,Z+22],[X+lean*.3,Y+L*.38,Z],R);f=smin(f,cap(x,y,z,[X+lean*.3,Y+L*.38,Z],[X+lean*.7,Y+L*.72,Z+4],R*.93),6);f=smin(f,cap(x,y,z,[X+lean*.7,Y+L*.72,Z+4],[X+lean,Y+L,Z-4],R*.82),5);for(const q of [.38,.72]){f+=2.2*M.exp(-(((y-Y-L*q)/3)**2))}s=M.min(s,f)}
  s=smin(s,box(x,y,z,-10,-120,214,92,62,14)-16,24);s=smin(s,cap(x,y,z,[86,-150,190],[132,-62,120],25),30);s=smin(s,cap(x,y,z,[132,-62,120],[122,-2,82],21),8);return s};
 const map=(x,y,z)=>{let s=hand(x,y,z);for(const d of ds)s=M.max(s,-box(x,y,z,d.x,d.y+d.s,d.z,d.s,d.s,18));for(const d of ds)s=M.min(s,box(x,y,z,d.x,d.y-1,d.z-6,d.s+1,1,9));return M.min(s,paths(x,y,z,a,J,ds))};
 return fin(g,base(w,h,{cam:[9,6,-92],map,pitch:.12,hy:.52,far:900,safe:.7,ao:6,sun:[-.72,.45,-.4],sh:180,shade:(s,ao,p,t,n)=>{const y=p[1];let v=.05+ao*.65+s*2.4;if(M.abs(rm(y,15))<.6&&p[2]>120)v-=.5;v-=M.max(0,(-y-60)/50)+M.max(0,(y-150)/60);if(p[2]<150&&n===1)v+=1.6;return v+M.min(1.6,glow(p,ds,1.8))},edge:()=>.5}),ds,a,J)};
// THE BOTTOM 2: a hall of ribs
V.ribs=function(w,h,g){const ds=[D(-34,-2,176,13,'penance','PENANCE'),D(35,-24,136,13,'sleeper','SLEEPER')],a=[28,-30,-60],J=[-2,-30,84];
 const map=(x,y0,z)=>{const y=y0<-46?-92-y0:y0,k=M.round((z-40)/64),u=z-40-k*64,q=.9+.1*M.cos(k*.7);const X=x+M.sin(k*.45)*14,r=M.hypot(X*1.02,(y-22)*.72)*1;const an=M.atan2(X,y-22);let s=M.max(M.hypot(r-98*q,u+M.cos(an)*0+(1-M.cos(an))*7)-(7+3*M.cos(an)),0)-0;s=M.hypot(r-98*q,(u+(1-M.cos(an))*7)*.9)-(6.5+3.5*M.cos(an));
  let sp=M.hypot(X,y-168*q)-15;sp=M.max(sp,M.abs(rm(z-8,64))-24);sp=M.min(sp,M.max(M.abs(X)-4,M.abs(y-150*q)-16,M.abs(u)-8));s=M.min(s,sp*.8);for(const d of ds)s=M.min(s,pyl(x,y0,z,d,400));return M.min(s,paths(x,y0,z,a,J,ds))};
 return fin(g,base(w,h,{cam:[9,2,-70],map,pitch:.11,hy:.52,far:1700,safe:.62,ao:4,sun:[-.5,.55,-.65],sh:26,steps:260,sky:()=>.35,shade:(s,ao,p,t,n)=>{const wet=p[1]<-46;let v=.1+ao*.7+s*2.5+(n===1?.5:0);const f=1-M.exp(-M.max(0,t-120)/420);v=v*(1-f)+1.5*f;v=wet?v*.55-.35:v;return v+M.min(2,glow(p,ds,2))},edge:()=>.45}),ds,a,J)};
})();

(function(){V.wall=function(w,h,g){const {render,project,put,rm,id,H,S}=Br,M=Math,PX=13,PY=19,Z=130;
 const up={x:-24,y:24,ink:'patina',room:'oath',n:'OATH HALL'},dn={x:56,y:-70,ink:'clay',room:'kiln',n:'KILN'},ds=[up,dn];const L0=[8,-20];
 const box=(x,y,z,a,b,c,A,B,C)=>M.max(M.abs(x-a)-A,M.abs(y-b)-B,M.abs(z-c)-C);
 const stair=(x,y,z,a,b)=>{const u=(x-a[0])/(b[0]-a[0]),yy=a[1]+(b[1]-a[1])*M.round(u*22)/22;return M.max(M.max(-u,u-1)*M.abs(b[0]-a[0]),(M.abs(y-yy+1)-2.4)*.45,M.abs(z-(Z-9))-3)};
 const map=(x,y,z,t)=>{let s=Z-z,u=rm(x,PX),v=rm(y,PY),hole=M.max(M.abs(u)-3.9,M.abs(v)-5.8,z-(Z+15));s=M.max(s,-hole);
  for(const d of ds)s=M.max(s,-M.max(M.abs(x-d.x)-15.5,M.abs(y-d.y-16)-16,z-(Z+34)));
  let q=M.max(M.abs(rm(y+PY/2,PY))-1,Z-3-z);for(const d of ds)q=M.max(q,-M.max(M.abs(x-d.x)-15.5,M.abs(y-d.y-16)-16));s=M.min(s,q);
  s=M.min(s,M.max(M.abs(rm(x-76,PX*9))-8,Z-22-z));                                    // piers without end
  s=M.min(s,M.max(M.abs(rm(y-118,300))-13,Z-46-z));                                   // a deck as thick as a house
  s=M.min(s,box(x,y,z,L0[0],L0[1]-1,40,2.2,.9,80));s=M.min(s,box(x,y,z,L0[0],L0[1]-1,Z-9,9,1,9));
  for(const d of ds){s=M.min(s,box(x,y,z,d.x,d.y-1,Z-10,17,1.2,10));s=M.min(s,stair(x,y,z,[L0[0]+(d.x>L0[0]?8:-8),L0[1]],[d.x+(d.x>L0[0]?-15:15),d.y]))}
  s=M.min(s,M.max(M.abs(rm(x-150,420))-24,M.abs(z-60)-22));                            // what hangs in the drop
  return s};
 const walk=(x,y,z)=>{let s=M.min(box(x,y,z,L0[0],L0[1]-1,40,2.2,.9,80),box(x,y,z,L0[0],L0[1]-1,Z-9,9,1,9));for(const d of ds)s=M.min(s,stair(x,y,z,[L0[0]+(d.x>L0[0]?8:-8),L0[1]],[d.x+(d.x>L0[0]?-15:15),d.y]));return s};
 const o={w,h,cam:[34,30,-66],yaw:.0,pitch:-.17,f:186,hy:.44,map,far:3200,sun:[-.5,.78,-.38],sky:()=>1.1,sh:420,steps:230,safe:.8,ao:3,
  shade:(s,ao,p,t,n)=>{const deep=M.max(0,(-p[1]-74)/80),slot=(((p[0]*.55+p[1]*.62+p[2]*.3)/131%1)+1.62)%1<.36;let v=.1+ao*.62+(slot?s*3.4:s*.6)+M.max(0,p[1]-60)/160;if(n===2)v-=.4;const f=M.min(1,M.max(0,(t-190)/900));v=v*(1-f)+1.25*f-deep*1.7;
   if(walk(p[0],p[1],p[2])<.5)v+=n===1?2.6:1;for(const d of ds){const a=p[0]-d.x,b=p[1]-d.y-6,c=p[2]-Z+12,r=a*a+b*b*1.4+c*c;if(p[2]<Z+1)v+=900/(r+260)}return v},edge:(d,j)=>M.max(.08,1-d/420)*.75};
 const r=render(o);put(g,r,'petrol',0,0);
 ds.forEach(d=>{d.z=Z;d.s=15});return{o,r,ds,a:[L0[0],L0[1],-12],J:[L0[0],L0[1],Z-9]}};
})();
// looking straight down a well with no bottom. your way is one line of light along its walls, room after room, into the dark

(function(){const {render,put,rm}=Br;V.well=function(w,h,g){const M=Math,RX=150,RZ=290,PER=4*(RX+RZ);
 const box=(x,y,z,a,b,c,A,B,C)=>M.max(M.abs(x-a)-A,M.abs(y-b)-B,M.abs(z-c)-C);
 const at=(u,d)=>{u=((u%PER)+PER)%PER;if(u<2*RX)return[-RX+u,RZ-d,2];u-=2*RX;if(u<2*RZ)return[RX-d,RZ-u,1];u-=2*RZ;if(u<2*RX)return[RX-u,-RZ+d,0];u-=2*RX;return[-RX+d,-RZ+u,3]};
 const map=(x,y,z)=>{const dx=RX-M.abs(x),dz=RZ-M.abs(z),d=M.min(dx,dz),al=dx<dz?z:x,PX=24,PY=30,u=rm(al,PX),v=rm(y,PY);
  let s=M.max(d,-M.max(M.abs(u)-7,M.abs(v)-10,-d-16));
  s=M.min(s,M.max(M.abs(rm(y+PY/2,PY))-1.3,d-6));                                  // the decks
  s=M.min(s,M.max(M.abs(rm(y+330,900))-16,d-34));                                   // a belt, a storey thick
  s=M.min(s,M.max(M.abs(z-95)-13,M.abs(rm(y+560,2600))-9),M.max(M.abs(x+62)-9,M.abs(rm(y+1250,2600))-9));  // two bridges as wide as streets
  return s};
 const o={w,h,cam:[18,330,-30],yaw:0,pitch:-1.5,f:168,hy:.5,map,far:9000,sun:[-.3,.92,.2],sky:()=>0,sh:700,raw:1,steps:300,safe:.85,ao:4,
  shade:(s,ao,p,t,n)=>{const k=M.exp(M.min(0,p[1])/700);let v=.1+ao*1*k+s*3*k*k+(n===1?.8*k:0);v-=M.max(0,(-p[1]-700)/2600);return v},edge:d=>M.max(0,1-d/2600)*.9};
 return{o,r:render(o),ds:[]}}})();

// THE LAST DOOR: it was not made for you
(function(){const {render,rm}=Br,M=Math,{box,walk}=V;V.gate=function(w,h,g){const a=[-24,-30,-60],J=[0,-30,120];
 const map=(x,y,z)=>{let s=300-z;const X=M.abs(x);for(let k=0;k<5;k++)s=M.max(s,-M.max(X-(36+k*9),y-(200+k*10),z-(340-k*8)));s=M.max(s,-M.max(X-30,y-190,z-420));const u=rm(x,17),v=rm(y,23);s=M.max(s,-M.max(M.abs(u)-4,M.abs(v)-6,85-X,z-310));s=M.min(s,M.max(M.abs(rm(x-0,212))-10,280-z));s=M.min(s,M.max(X-34,M.abs(y+36)-6,z<120?1e3:114-z),walk(x,y,z,a,J,2.4,.8));return s};
 const o={w,h,cam:[7,4,-80],yaw:0,pitch:.13,f:176,hy:.56,map,far:2000,sun:[-.5,.6,-.6],sky:()=>0,sh:80,steps:220,safe:.8,ao:5,shade:(s,ao,p,t,n)=>{const X=M.abs(p[0]);let v=.05+ao*.7+s*.7;if(p[2]>296&&X<80&&p[1]<250)v+=2.6*(1-(X-30)/50)*(n===6?.5:1);if(n===1)v+=2.6*M.exp(-M.abs(p[0])/16);return v-M.max(0,(-p[1]-46)/60)},edge:()=>.4};
 return{o,r:render(o),ds:[{x:0,y:-30,z:301,s:30,hh:220}],a,J}}})();

// The wall that runs past you when you fall or rise: 340 rows, and the last one fits under the first
(function(){const {render,rm}=Br,M=Math;V.shaft=function(w,h,g){const map=(x,y,z)=>{let s=2000-z;const u=rm(x-6,14),v=rm(y,20);s=M.max(s,-M.max(M.abs(u)-4,M.abs(v)-6,z-2014));s=M.min(s,M.max(M.abs(rm(y-10,20))-1,1997-z));s=M.min(s,M.max(M.abs(rm(x-24,132))-11,1980-z),M.max(M.abs(rm(y-60,170))-9,1986-z));return s};
 const o={w,h:340,raw:1,cam:[0,0,0],yaw:0,pitch:0,f:2000,hy:.5,near:1900,map,far:3000,sun:[-.5,.72,-.5],sky:()=>0,sh:120,steps:120,safe:.8,ao:3,shade:(s,ao,p,t,n)=>.25+ao*.8+s*1.7+(n===1?1:0),edge:()=>.6};return{o,r:render(o),ds:[]}}})();
