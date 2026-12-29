// SHOW ME MY RIVAL 2.0 - the way in, as a film. The wall is the same at every size (every block is made of blocks, 6 times smaller), so however far he walks, it looks no nearer. ENTER.frame(g, t) paints 180 x 390 at second t
(function(){const {render,project,rm,H,S}=Br,M=Math,G=RIVAL.Grit,E=RIVAL.Endless,P=RIVAL.Pal,Q=6,A0=13,VR=1.45;
const ss=(a,b,x)=>{x=M.max(0,M.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const Z=0;let LV=[];                                                                     // the levels that can be seen from here: [size, weight]
const levels=d=>{LV=[];for(let l=0;l<9;l++){const p=A0*M.pow(Q,l),px=p*176/d;if(px>2.2&&px<900)LV.unshift([p,ss(2.2,6,px),l])}};
// the wall stands at z = 0 and goes on for ever to both sides and up. -z is outside
const wall=(x,y,z,inn)=>{let s=-z,f=0;for(const [p,w,l] of LV){if(l===0&&!inn)w;const q=p*VR,i=M.round(x/p),j=M.round((y-q*.4)/q),u=x-i*p,v=y-q*.4-j*q,k=H(i*7+l*31,j*13+l*17);if(l>0||inn){const col=H(i,l*7+3);if(l>0&&col>.72)s=M.min(s,M.max(M.abs(u)-p*.1,f-p*.24*w-z));if(l>0&&H(j,l*5+1)>.7)s=M.min(s,M.max(M.abs(v)-q*.045,f-p*.3*w-z))}
  const a=l?.36+k*.08:.3,b=l?.38+k*.06:.32,dep=p*(.16+k*.22)*w;if(l&&k<.22)continue;const bx=M.max(M.abs(u)-p*a,M.abs(v)-q*b,z-f-dep);s=M.max(s,-bx);if(M.abs(u)<p*a&&M.abs(v)<q*b)f+=dep}return s};
const DOOR=[1.7,5];
let F=null;const put=(g,r,mul)=>{F=r.F;if(!g)return;const L=G.ink('petrol').map(k=>P.rgb[k]),d=g.createImageData(180,390),v0=PUTV;for(let j=0;j<390;j++)for(let i=0;i<180;i++){const v=r.F[j*180+i]+(mul||0),t=M.max(0,M.min(6,M.round(v+(S.st(i+v0*41,j+v0*23)-.5)*.55+(S.fl(i*1.7+v0*31,j)-.5)*.35)));d.data.set([...L[t],255],(j*180+i)*4)}g.putImageData(d,0,0)};let PUTV=0;
const R=(g,x,y,w,h,c)=>{g.fillStyle=typeof c==='number'?P.hex[c]:c;g.fillRect(M.round(x),M.round(y),w,h)};
// a bigger walker for the near pictures: hood, cloak, sword; seen from behind
const man=(g,x,y,k,st,dark)=>{const h=8*k,u0=M.round(x),v0=M.round(y),side=[],sh=st&1;for(let j=0;j<h;j++)for(let i=-h*.3;i<=h*.3;i++){const a=(i+.0)/h,v=(j+.5)/h;let w=-1,t=1;
   if(v>.8){const q=(v-.885)/.115;w=q*q<1?.085*M.sqrt(1-q*q):-1;t=2}else if(v>.72)w=.06+(.8-v)*1.1;else if(v>.13)w=.15+(.72-v)*.09+(H(j*3,7)-.5)*.012;else{const L=a<0?sh:!sh;w=(M.abs(M.abs(a)-.07)<.038&&(v>.035||!L))?9:-1;t=0}
   if(M.abs(a)>w){if(v>.2&&v<.62&&M.abs(a-.17-(.62-v)*.14)<.013)R(g,u0+i,v0-j-1,1,1,S.BONE);continue}const rim=w<1?(w-M.abs(a))*h:9;if(!dark){if(rim<1.1&&v>.14)t=v>.7?5:4;else if(M.abs(a-.02)<.012&&v<.7)t=0;else if(v<.45&&S.fl(i*3,j)>.62)t=2}R(g,u0+i,v0-j-1,1,1,dark?(rim<1.1&&v>.14?P.hex[G.ink('petrol')[3]]:S.INK):P.hex[P.R7.wood[t]])}};
// the shots outside: he walks, and the wall is as far away as before
const walk=(g,t,o)=>{const d=o.d-(o.v||2.2)*t;levels(d+o.back);const zc=-d-o.back,gl=[M.max(1.7,(d+o.back)*.0042)];
 const map=(x,y,z)=>{let s=M.min(y,z<-d*.5-2000?1e9:1e9);const w=wall(x,y,z);s=M.min(y,w);return s};
 const sun=[-M.cos(o.az),o.el,-M.sin(o.az)];
 const c={w:180,h:390,raw:1,cam:[o.x||0,o.y,zc],yaw:o.yaw||0,pitch:o.pitch(t),f:176,hy:.5,near:.5,far:(d+o.back)*400,sun,sky:()=>o.top||.3,sh:o.sh||(d+o.back)*3,steps:230,safe:.72,ao:(d+o.back)*.02,map,edge:e=>M.max(.08,1-e/((d+o.back)*4))*.6,
  shade:(s,ao,p,tt,n)=>{const [x,y,z]=p,D=d+o.back;if(y<tt*.0012+.05&&n===1&&z<-.5){let v=.35+ao*.5;const j=M.abs(rm(z,60))<tt*.004+.5||M.abs(rm(x-30,60))<tt*.004+.5;if(j&&tt<900)v-=.5;v+=.8*M.exp(-M.abs(z)/(D*.05));const b=M.abs(x)/(1.7+M.min(11,M.abs(z)*.022)+tt*.0026);if(b<1)v+=2.9*(1-b*.4)*(.45+.55*M.exp(-M.abs(z)/(D*.5)));return v}
   if(M.abs(x)<DOOR[0]+tt*.0014&&y<DOOR[1]+tt*.0014&&z>-3)return 6.4;
   const gd=M.hypot(x,(y-3)*.8)/(8+D*.02);const f=1-M.exp(-M.max(0,tt-D*1.15)/(D*o.haze));let v=.15+ao*1+s*o.sun*(n===1?1.1:1)+M.max(0,1.7*M.exp(-gd*gd));return v*(1-f)+(o.top||.3)*f}};
 const r=render(c);put(g,r);if(!g)return c;const a=project(c,[0,0,-d]),k=176/a[2]*3.6/7.2;if(k>1.15)man(g,a[0],a[1],k,M.floor(t*3.4));else E.you(g,a[0],a[1],M.floor(t*3.4));return c};
// at the end every opening shuts but one, and that one is red: the last door of the night
// inside: the same wall from behind. there is no floor, and every opening is as bright as yours
const inside=(g,t,D,o)=>{levels(D);const yc=3.5+D*.12,xc=D*.1;const TH=.1+.68*(1-ss(1.6,9,A0*176/D)),oh=(i,j)=>i===0&&j===0||H(i*5+91,j*3+17)>TH;
 const map=(x,y,z)=>{const yy=y+A0*VR*.4-2.6;let s=wall(x,yy,z,1);return M.min(s,M.max(M.abs(x)-2.1,M.abs(y+.8)-.8,z-2,-z-9999))};
 const c={w:180,h:390,raw:1,cam:[xc,yc,-D],yaw:-.1*ss(20,200,D),pitch:-.02-.1*ss(20,300,D)+.06*ss(300,2000,D),f:176,hy:.5,near:.5,far:D*30,sun:[-.4,.75,-.5],sky:()=>0,sh:D,steps:210,safe:.72,ao:D*.02,map,edge:e=>.3,
  shade:(s,ao,p,tt,n)=>{const [x,y,z]=p,yy=y+A0*VR*.4-2.6,q=A0*VR,i=M.round(x/A0),j=M.round((yy-q*.4)/q),u=x-i*A0,v=yy-q*.4-j*q,fw=tt*.004;let a=.12+ao*.7+s*.35;const px=A0*176/tt;
   if(z<-3||M.abs(x)<2.2&&y<.3&&y>-1.7){a+=n===1?3.2*M.exp(z/60)+.8:0;return a}
   const m=tt/176*.55;if(n===6&&M.abs(u)<M.max(1.7,m)&&v>-M.max(2.6,m)-(px>5?1.2:0)&&v<M.max(2.4,m)&&oh(i,j)&&!o.shut)return i===0&&j===0?6.4:px<4?4.2+H(i,j)*2:6.4;
   if(n===1)a+=1.2;a+=1.3*M.exp(-(M.max(0,M.abs(u)-1.7)+M.max(0,M.abs(v)-2.6))/2.2)*ss(3,9,px);return a}};
 const r=render(c);put(g,r);if(!g)return c;const m=project(c,[0,0,-6-t*.9]),k=176/m[2]*3.6/7.2;if(k>1.15)man(g,m[0],m[1],k,M.floor(t*3.4),true);else if(k>.12)E.you(g,m[0],m[1],M.floor(t*3.4));if(o.shut){R(g,122,58,2,3,P.R7.cloth[5]);R(g,121,61,4,1,P.R7.cloth[2])}return c};
const OUT=[[0,3.6,{d:92000,az:2.1,el:.62,sun:3,haze:2.2,top:1.6}],[3.6,6,{d:15400,az:1.6,el:.42,sun:2.7,haze:2,top:1.2}],[6,8.4,{d:2540,az:1,el:.3,sun:2.3,haze:1.8,top:.8}],[8.4,10.8,{d:400,az:.75,el:1.1,sh:46,sun:2,haze:1.8,top:.35}]].map(([a,b,o])=>[a,b,Object.assign({back:88,y:24,x:0,pitch:()=>.42},o)]);
const NEAR=q=>({d:62,v:2,back:44,y:11,az:.75,el:1.1,sh:14,sun:2.6,haze:30,top:.7,pitch:()=>.34+q*.98}),ATDOOR={d:11.4,v:3,back:15,y:4.6,az:.75,el:1.1,sh:14,sun:1.5,haze:9,top:.1,pitch:()=>.16};
// for the game (bake.js): the shots as plates, without him. e1 to e4 far away, e5 near, e6 looking up, e7 at the door, i0 to i6 inside, each from further off
const RD=v=>M.round(v*10)/10,KD=[24,41,70,120,205,350,600,1050];
window.ENTERBAKE=n=>{const k=+n[1];if(n[0]==='e'){const o=k<5?OUT[k-1][2]:k<7?NEAR(k-5):ATDOOR,c=walk(null,k===4?1.2:k===5?.4:0,o),a=project(c,[0,0,-(o.d-(o.v||2.2)*(k===4?1.2:k===5?.4:0))]),b=project(c,[0,2.5,0]);return{F,me:[RD(a[0]),RD(a[1]),RD(176/a[2]*.5)],door:[RD(b[0]),RD(b[1])]}}
 const c=inside(null,0,KD[k],{}),a=project(c,[0,0,0]);const w=[];if(!k)for(let u=0;u<=7.5;u+=.25){const D=24*M.exp(M.log(1050/24)*ss(.8,6.6,u)),q={w:180,h:390,f:176,hy:.5,cam:[D*.1,3.5+D*.12,-D],yaw:-.1*ss(20,200,D),pitch:-.02-.1*ss(20,300,D)+.06*ss(300,2000,D)},m=project(q,[0,0,-6-u*.9]);w.push([RD(m[0]),RD(m[1]),M.round(176/m[2]*50)/100])}return{F,door:[RD(a[0]),RD(a[1])],D:KD[k],me:k?undefined:w}};
window.ENTER={T:31.6,frame(g,t){PUTV=M.floor(t*7)%3;
 for(const [a,b,o] of OUT)if(t<b)return walk(g,t-a,o);
 if(t<16){const u=t-10.8,q=ss(.5,2.6,u)*(1-ss(3.5,5,u));return walk(g,u,NEAR(q))}
 if(t<19.4){const u=t-16,d=M.max(.2,8.6-u*3);const c=walk(g,u,ATDOOR);if(u>3)R(g,0,0,180,390,S.INK);return c}
 if(t<20)return R(g,0,0,180,390,S.INK);
 const u=t-20;const D=24*M.exp(M.log(1050/24)*ss(.8,6.6,u));inside(g,u,D,{shut:u>7.4});if(t>31.2)R(g,0,0,180,390,S.INK)}};
})();
