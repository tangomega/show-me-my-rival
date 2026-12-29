// CITY: towers at every depth; from this one spot their lit windows are his face
(function(){const {shoot,project,rm,H,S,box,ss,spr,dot,C,mask2}=L,M=Math;
const eye=(X,Y)=>{for(const e of [-1,1]){const a=(X-e*.30)*e,b=Y-.10;const top=.080-.17*a+(a<-.10?-(-.10-a)*.9:0),bot=-.070-.06*a+(a>.05?(a-.05)*.62:0);if(a>-.185&&a<.20&&b<top&&b>bot)return e}return 0};
// a blade went through the mask as it went through the letters
const CUT=(X,Y)=>X+.30+(Y-.10)*.34,SLIDE=(X,Y)=>CUT(X,Y)<0&&Y>-.98?Y+.07:Y;
const FACE=(X,Y0)=>{const cut=CUT(X,Y0),Y=SLIDE(X,Y0);let d=mask2(X,Y);if(d<0&&M.abs(cut)<.018)return[-.6,0];if(d<0){if(eye(X,Y))return[-1,0];if(Y<.02&&Y>-.27&&X>.0-(Y+.27)*-.02&&X<.12-(Y+.27)*.30)return[2.7,0];if(M.abs(Y+.50+.02*M.cos(X*8))<.030&&M.abs(X)<.19)return[-.6,0];if(M.abs(Y+.60)<.03&&M.abs(X)<.09)return[3.8,0];
   const k=X-.20+Y*.16+(Y<-.1?.06*M.sin(Y*9):0),br=Y>.20&&Y<.27&&M.abs(M.abs(X)-.3)<.2?-1.1:0;return[(k<0?6.5:k<.17?5.3:k<.34?4.1:3.1)+br-(d>-.05?.9:0),0]}
 // the scarf: once round the neck, cloth with folds that hang, its left end torn, the other off into the wind
 const nx=X/.74,arc=-1.15-.13*M.sqrt(M.max(0,1-nx*nx)),sag=.05*ss(-.30,-.95,X),tear=-.80+.13*M.abs(rm(Y+.04,.085))/.0425*(.6+.4*M.sin(M.floor((Y+2)/.085)*2.3)),hw=(.160+.018*M.sin(X*9+1))*(X<0?.62+.38*ss(-.80,-.25,X):1);if(X>tear&&nx<1&&M.abs(Y-arc+sag)<hw){const q=(Y-arc+sag)/hw,f=M.sin((X*3.6+q*.55)*2.3+M.sin(X*4)*.8);return[3.8+q*1.15+(f>.75?.5:f<-.72?-1.3:f<-.42?-.5:0)-(X>.42?.4:0),1]}
 const t=X-.50;if(t>0){const m=-1.17+.23*M.sin(t*2.5)+t*.05,w=.055+.11*ss(0,.25,t)+.03*M.sin(t*3+1),q=(Y-m)/w;if(M.abs(q)<1){const f=M.sin(t*6-q*.9+M.sin(t*3)*1.2);return[3.6+q*1.2+(f>.75?.5:f<-.72?-1.3:f<-.4?-.5:0),1]}}
 return 0};window.FACE=FACE;
T.city=(g,w,h,k)=>{const O=window.CITY||{},land=w>h,sq=M.abs(w/h-1)<.35,u=1,f=176,HZ=land||sq?h-58:273,MH=land?87:86,CX=w/2-2,CY=HZ-129;
 const cam=[O.dx||0,16+(O.dy||0),-120+(O.dz||0)],Q=130,C0=[0,16,-120];const scr=(x,y,z)=>{const c=M.max(12,z-C0[2]);return[w/2+(x-C0[0])/c*f,HZ-(y-C0[1])/c*f]};
 const pic=(sx,sy)=>O.hide?0:FACE((sx-CX)/MH,-(sy-CY)/MH);const EX=CX+.305*MH,EY=CY-.105*MH;
 const tw=(i,j)=>{const z=520+j*150,q=H(i*7+3,j*13+1),e=H(j*5,i*3+2);return{cx:(i+(j&1)*.5)*Q*(1+j*.12)+(q-.5)*30,cz:z,W:(30+e*26)*(1+j*.12),top:j>6?1e5:(60+q*150+j*70)*(1+j*.1)*(H(i,j)>.8?1.6:1),k:H(i*3+1,j*7+5)}};
 const near=(x,z,j)=>{const st=Q*(1+j*.12);let T0=null,bd=1e9;for(let b=-1;b<2;b++){const q=tw(M.round(x/st-(j&1)*.5)+b,j),d=M.max(M.abs(x-q.cx),M.abs(z-q.cz))-q.W;if(d<bd){bd=d;T0=q}}return[T0,bd]};
 const SZ=30;
 const map=(x,y,z,t)=>{if(y<-1)return -1;let s=M.max(y,z-1700);const j0=M.round((z-520)/150);for(let a=-1;a<2;a++){const j=M.max(0,M.min(8,j0+a)),st=Q*(1+j*.12),i0=M.round(x/st-(j&1)*.5);for(let b=-1;b<2;b++){const T0=tw(i0+b,j),dx=M.abs(x-T0.cx),dz=M.abs(z-T0.cz),d=M.max(dx,dz)-T0.W;let q=M.max(d,y-T0.top);if(q<14){const px=(T0.cz+120)/f,PX=px*3.4,PY=px*4.4,al=dx>dz?z-T0.cz:x-T0.cx;q=M.max(q,-M.max(M.abs(rm(al,PX))-PX*.32,M.abs(rm(y,PY))-PY*.31,-d-6));q=M.min(q,M.max(d-3,M.abs(rm(y-PY/2,PY*(9+(i0+b&3))))-PY*.3,y-T0.top));q=M.min(q,M.max(dx-T0.W*.5,dz-T0.W*.5,y-T0.top-T0.W*.5*H(i0+b,j+9)))}s=M.min(s,q)}if(j===0&&a<0)break}
  s=M.min(s,box(x,y,z,0,.9,SZ,9,.9,5));return M.min(s,1800-z)};
 const WZ=p=>{let t=300;const d=[(EX-w/2)/f,(HZ-EY)/f,1];for(let k=0;k<400;k++){const s=map(C0[0]+d[0]*t,C0[1]+d[1]*t,C0[2]+t,t);if(s<.4)break;t+=s*.6}return C0[2]+t};const mist=(sx,d)=>O.hide?0:M.exp(-(((sx-w/2)/(land?80:50))**2))*(d<7?M.exp(-(((d-7)/9)**2)):M.exp(-(((d-7)/8)**2)));
 const GT=O.gate&&(()=>{const W=O.wz||window.WZK||(window.WZK=WZ()),u=(W+120)*6/f/24;return{x:(EX-w/2)/f*(W+120),y:C0[1]+(HZ-EY)/f*(W+120),z:W,u}})();
 if(GT){O.wz=GT.z;const D=O.near*GT.u;cam[0]=GT.x-(O.sx-w/2)/f*D;cam[1]=GT.y-O.ay*D;cam[2]=GT.z-D}else if(O.near){const W=O.wz||window.WZK||(window.WZK=WZ());O.wz=W;cam[0]=C0[0]+(EX-w/2)/f*(W+120-O.near);cam[1]=C0[1]+(HZ-EY)/f*(W+120-O.near);cam[2]=W-O.near}const hz=GT?(O.sy+O.ay*f)/h:HZ/h;
 const G3=GT&&((x,y,z)=>{const u=GT.u,X=M.abs((x-GT.x)/u),Y=(y-GT.y)/u,Z=(z-GT.z)/u;return[X,Y,Z,u]});
 const mapG=GT&&((x,y,z,t)=>{const [X,Y,Z,u]=G3(x,y,z);let s=map(x,y,z,t)/u;
  const slab=M.max(X-19,M.abs(Y-3)-20,M.abs(Z)-5),step=M.max(X-12.5,M.abs(Y-1.5)-15.5,M.abs(Z)-7.5);s=M.min(s,slab,step);s=M.max(s,-M.max(X-7.5,Y-12,-Y-12,M.abs(Z)-60));
  s=M.min(s,M.max(X-7,-12.9-Y>0?-12.9-Y:Y+12,Z-6));s=M.min(s,M.max(M.abs(X-6.5)-.5,M.abs(Y+12.4)-.75-.0,Z+7.4));
  const pz=rm(Z+30,64);s=M.min(s,M.max(X-4.2,M.abs(pz)-3,Y+12.5,Z+6));return s*u});
 const o={w,h,cam,yaw:0,pitch:0,f,hy:hz,map:GT?mapG:map,far:3000,sun:[-.4,.7,-.5],sh:.1,steps:260,safe:.7,ao:6,sky:()=>.3,edge:d=>d<200?.8:.20,
  shade:(s,ao,p,t,n)=>{const [x,y,z]=p;if(GT){const [X,Y,Z]=G3(x,y,z),dg=M.hypot(X/7.5,M.max(0,M.abs(Y)/12));if(X<7.6&&M.abs(Y)<12.1&&Z>-5.2){if(Z>9)return 6.6;if(n===1)return 4.6+Z*.2;return 3.1+Z*.24+(n===2?-.5:0)}
   if(X<7.1&&Z<-5&&Y>-14&&Y<-11){const d=-Z-5;if(n!==1)return n===5||n===6?1.2:.4;const jt=M.abs(rm(Z,8))<.12+t*.0016/GT.u?-1.3:0,fall=M.exp(-d/13),c=X<5.9+d*.02?1:.55;return .5+ao*.5+4.7*fall*c+1.5*M.exp(-d/130)+jt*(.4+fall)}
   if(X<19.2&&Y<23.2&&Y>-17.2&&M.abs(Z)<7.7){const j2=M.abs(rm(Y+1.5,8))<.14+t*.0014/GT.u?-.7:0,e=M.max(0,M.hypot(M.max(0,X-7.5),M.max(0,Y-12))-.0);return .2+ao*.9+(n===3||n===4?-.3:n===1?1:0)+2.7*M.exp(-e/2.1)+j2*.8+(Z>-6?-.35:0)}
   if(X<4.4&&Y<-12&&Z<-5)return .1+ao*.5}
   const [sx,sy]=scr(x,y,z);if(z<90&&y>.5)return n===1?4.6:.2;
   if(y<.6){const dy=sy-HZ,Y=HZ-dy*1.36+4,row=M.floor(dy),wob=(H(row,7+(O.v||0))-.5)*M.min(12,dy*.2);const c=pic(sx+wob,Y),br=S.st(M.round(sx*.45+(O.v||0)*9),M.round(sy*2.2)),end=1-ss(land?46:52,land?62:70,dy);const mi=5.6*mist(sx,dy)-(br>.7?.8:0);if(c&&c[0]>0&&br>.38+dy*.0032){const v=c[1]?100+c[0]*.62:c[0]*.95;if(end>H(row,3))return c[1]?(mi>1.5?mi:v):M.max(v,mi)}return M.max(.05+(br>.86?1:0)+.7*M.exp(-dy/5),mi)}
   const j=M.max(0,M.min(8,M.round((z-520)/150))),[T0,bd]=near(x,z,j);
   const px=(T0.cz+120)/f,PX=px*3.4,PY=px*4.4,dx=M.abs(x-T0.cx),dz=M.abs(z-T0.cz),side=dx>dz,a=side?z-T0.cz:x-T0.cx,ai=M.round(a/PX),vi=M.round(y/PY),wx=side?x:T0.cx+ai*PX,wz=side?T0.cz+ai*PX:z,q=scr(wx,vi*PY,wz),X=(sx-CX)/MH,Yy=-(sy-CY)/MH,Ys=SLIDE(X,Yy),inF=!O.hide&&mask2(X,Ys)<0;if(O.hide&&M.abs(sx-EX)<2.2&&M.abs(sy-EY)<3)return 6.5;
   if(inF){const e=eye(X,Ys);if(e){if(e>0&&M.abs(sx-EX)<2.2&&M.abs(sy-EY)<3)return 6.5;return -.7}}
   const c=pic(q[0],q[1]);const deep=bd<-1.2&&M.abs(rm(a,PX))<PX*.36&&M.abs(rm(y,PY))<PY*.36,ms=5.2*mist(sx,sy-HZ);
   if(deep){if(c)return c[0]<1?.4:c[1]*100+c[0];const r=H(ai*3+M.round(T0.cx),vi*5+j);return M.max(ms,r>.990-(T0.k>.8?.02:0)?4.6:-.4)}
   if(c&&c[0]>0)return c[1]?100+M.max(.9,c[0]-(side?1.5:1.1)):M.max(.5,c[0]*.66-.4)*(side?.72:1);if(c&&c[0]<0)return .2;
   const r=M.hypot((sx-CX)/MH/.82,(sy-CY)/MH);return M.max(ms,.10+ao*.55+(side?-.35:.35)+(T0.k-.45)*.9+j*.05+(n===1?.6:0)+(O.hide?2.2*M.exp(-M.hypot(sx-EX,(sy-EY))/7):1.15*M.exp(-M.max(0,r-.98)*3.2)))}};
 const r=shoot(g,o,k);r.eye=[EX,EY];if(O.near){const e=(sx,sy)=>{const c=O.wz+120,q=project(Object.assign({raw:1},o),[(sx-w/2)/f*c,16+(HZ-sy)/f*c,O.wz]);return q};const A=e(EX-2.2,EY-3),B=e(EX+2.2,EY+3);r.win=[A[0],A[1],B[0],B[1]];return r}const a=project(o,[0,1.8,SZ]);const X=M.round(a[0]),Y=M.round(a[1]);r.at=[X,Y];if(O.bare||!g)return r;L.men(g,X,Y,O.t||0);return r};
// you, and what the water shows instead of you
L.men=(g,X,Y,t)=>{spr(g,X-4,Y-18,['...III..','..IIIII.','..IIIII.','..IIIII.','...III..','..IIIII.','.IIIIIII','.IIIIIII','.IIIIIII','.IIIIIII','.IIIIIII','IIIIIIII','IIIIIIII','IIIIIIII','IIIIIIII','IIIIIIII','..II.II.','..II.II.','..II.II.']);for(let i=0;i<11;i++)dot(g,X+4+i*.5,Y-10+i,C.W);
 const him=['....II..II....','....II..II....','...IIII.II....','...IIIIIIIII..','..IIIIIIIIII..','...IIIIIIIII..','...IIIIIIIII..','...IIIIIIII...','...IIIIIIII...','..IIIIIIIIII..','..IIIIIIIIII..','...IIIIIIII...','....RRRRRR....','...RRRRRRRR...','...rrIWWIrr...','...IIWWWWII...','...IWWIIWWI...','..IIWWWWWWII..','..IIWWWWWWII..','..IIIIWWIIII..','..IIWWWWWWII..','...IWWWWWWI...','...IIWWWWII...','....IIIIII....'];
 him.forEach((l,j)=>{const w=j%5===3&&j<13?M.round(M.sin(j*2+t*3)):0;[...l].forEach((c,i)=>{if(C[c])dot(g,X-7+i+w,Y+3+j,C[c])})});for(let i=0;i<34;i++)dot(g,X+4+i,Y+16+M.round(M.sin(i*.30-t*4)*i*.10+i*.08),i>23?C.r:C.R,1,i<22?2:1)}})();
