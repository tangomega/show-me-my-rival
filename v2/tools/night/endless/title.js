// the title: he sits on a ledge; the view pulls back in huge steps until the wall is a pillar, and the pillar one of thousands. then a city comes down
(function(){const {render,project,put,rm,H,S}=Br,M=Math,Q=1100,PH=390;
const sm=x=>{x=M.max(0,M.min(1,x));return x*x*x*(x*(x*6-15)+10)};
const KEY=[[0,46],[2.2,46],[4.3,250],[5.3,265],[7.7,2100],[8.7,2250],[11.2,9500],[30,11500]];
const dist=t=>{let i=0;while(KEY[i+1][0]<t)i++;const a=KEY[i],b=KEY[i+1];return M.exp(M.log(a[1])+(M.log(b[1])-M.log(a[1]))*(i===6?(t-a[0])/(b[0]-a[0]):sm((t-a[0])/(b[0]-a[0]))))};
const slab=t=>5200-4250*sm((t-10.6)/8.4);                                              // the underside of what comes down
window.V4={dist,slab,frame(g,t,w,h){const d0=dist(t),sy=slab(t),big=d0>9000||t>9.5;
 const map=(x,y,z,tt)=>{const px=(tt||1)/176;let s;
  // the pillars, 800 wide, without end; the way back is kept free
  const G=3400;let iz=M.round((z-400)/G),ix=M.round(x/G);if(iz<0){const jx=M.abs(ix)<5?(x<0?-5:5):ix,e=M.max(M.abs(x-jx*G),M.abs(z-400-iz*G))-400,q=M.max(M.abs(x-ix*G),M.abs(z-400))-400;if(q<e)iz=0;else ix=jx}
  const cx=x-ix*G,cz=z-400-iz*G,ax=M.abs(cx),az=M.abs(cz),d=M.max(ax,az)-400,al=ax>az?cz:cx;
  s=d;if(d<60+px*4){
   if(px<3.2){const u=rm(al,13),v=rm(y,19);s=M.max(s,-M.max(M.abs(u)-3.9,M.abs(v)-5.8,-d-13));s=M.min(s,M.max(M.abs(rm(y+9.5,19))-1,d-3))}
   if(px<26){const u=rm(al-50,100),v=rm(y-60,190);s=M.max(s,-M.max(M.abs(rm(al,400))-22,-d-60));s=M.min(s,M.max(M.abs(u)-5,d-9));s=M.min(s,M.max(M.abs(v)-10,d-18))}
   s=M.min(s,M.max(M.abs(rm(y-420,1500))-46,d-54))}
  if(big){let b=M.max(sy-y,M.abs(x-300)-4300,M.abs(z-6200)-2500);if(b<200){const u=rm(x-300,190),v=rm(y-sy-130,240);b=M.max(b,-M.max(M.abs(u)-55,M.abs(v)-75,z-3830));b=M.min(b,M.max(sy-y,sy+0-y,M.abs(y-sy-50)-60,3600-z,M.abs(x-300)-4400,z-8800))}s=M.min(s,b)}
  if(d0<1200)s=M.min(s,M.max(M.abs(x)-7,M.abs(y+3.7)-.9,M.abs(z+4)-4.5));              // his ledge
  return s};
 const k=M.log(d0/46)/M.log(9500/46),o={w,h,cam:[d0*.34,d0*(.12+.05*k)+3,-d0],yaw:-.32,pitch:-.1-.02*k,f:176,hy:.52,map,far:60000,near:M.min(20,d0*.2),sun:[-.62,.62,-.48],sky:()=>4.9,sh:d0*2.2,steps:260,safe:.8,ao:M.max(2,d0*.02),
  shade:(s,ao,p,tt,n)=>{const f=1-M.exp(-M.max(0,tt-d0*1.05)/(d0*(d0>1000?1.25:2.2)+500)),W=2.3+2.7*sm((k-.45)/.45),far1=sm((k-.6)/.4),slot=M.exp(-(((p[0]*.6+p[1]*.55-d0*.1)/(d0*.42))**2));let v=.12+ao*.75+s*(.7+2.6*slot);if(n===2)v-=.4;const inS=big&&p[2]>3500&&p[2]<8900&&p[1]>sy-2;if(inS)v=.05+ao*.5+(n===2?-.2:s*.7);const e=M.exp(-(p[0]*p[0]+(p[1]-8)**2+p[2]*p[2])/260)*2.2;return (inS?v+.9*f:v*(1-f)*(1-far1*.35)+W*f)+e-M.max(0,(-p[1]-d0*.8)/(d0*.5))*(1-far1)},edge:(d)=>M.max(.12,1-d/(d0*3.2))*.7};
 const r=render(o);put(g,r,'petrol',0,0);
 // him: sitting, the scarf over the edge; far away one red point
 const P=RIVAL.Pal,c=P.hex[P.R7.cloth[4]],A=project(o,[0,-2.8,-6]),u=176/A[2],R=(a,b,ww,hh,kk)=>{g.fillStyle=kk;g.fillRect(M.round(A[0]+a*u),M.round(A[1]+b*u),M.max(1,M.round(ww*u)),M.max(1,M.round(hh*u)))};
 if(u>.5){R(-1.4,-4.2,2.8,4.2,'#04101a');R(-1.4,0,1,2.2,'#04101a');R(.5,0,1,2.4,'#04101a');R(-.9,-6,1.8,1.9,'#fbfaf0');R(-.9,-6,1.8,.5,'#04101a');R(-.5,-5.2,.35,.35,'#04101a');R(.3,-5.2,.35,.35,'#04101a');R(-1.5,-4.4,3,.8,c);
  for(let i=0;i<16;i++)R(1.3+i*.62,-4.2+M.sin(t*2.6+i*.55)*i*.07+i*.05,.7,.8,i%5===4?P.hex[P.R7.cloth[3]]:c)}else{g.fillStyle=c;g.fillRect(M.round(A[0]),M.round(A[1])-1,u>.1?3:2,1);if(u>.1){g.fillStyle='#fbfaf0';g.fillRect(M.round(A[0])-1,M.round(A[1])-2,1,1)}}
 // the name, once the thing has come to rest
 [['SHOW ME',19.3],['MY RIVAL',19.9]].forEach(([n,a],i)=>{if(t<a)return;const hh=S.fit('MY RIVAL',46,164),y=52+i*M.round(hh*1.26),q=M.min(1,(t-a)/.5);g.save();g.beginPath();g.rect(0,0,180*q,h);g.clip();[[-1,0],[1,0],[0,-1],[0,1]].forEach(e=>S.big(g,n,8+e[0],y+e[1],hh,S.INK));S.big(g,n,8,y,hh,S.WHITE);g.restore()});
 return A}};
})();
