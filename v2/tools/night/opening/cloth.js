// CLOTH: a gorge between two walls without an end, and his scarf hung through all of it, down to you
(function(){const {shoot,project,rm,H,S,box,ss,spr,dot,C}=L,M=Math;
T.cloth=(g,w,h,k)=>{const land=w>h,u=land?h/330:w/180,f=176*u;
 const cx=z=>M.sin(z/260+2.4)*34*ss(80,500,z),cy=z=>{const i=z/300,fl=M.floor(i),q=i-fl,sg=4*q*(1-q);return -58+ss(40,1700,z)*760-sg*46*ss(120,400,z)},cw=z=>9+34*ss(30,500,z);
 const map=(x,y,z,t)=>{const X=M.abs(x),W=132+22*M.sin(z/700);let s=W-X;const al=rm(z,19),v=rm(y,27);if(s<30){s=M.max(s,-M.max(M.abs(al)-5.6,M.abs(v)-8,X-W-16));const I=M.round(z/230),J=M.round(y/190),q=H(I+(x>0?40:0),J*3);if(q>.35)s=M.min(s,M.max(W-14-q*34-X,M.abs(rm(z,230))-34-q*50,M.abs(rm(y,190))-40-q*34));s=M.min(s,M.max(W-7-X,M.abs(rm(y-90,190))-4))}
  s=M.min(s,M.max(M.abs(rm(z,300))-7,M.abs(y-(cy(M.round(z/300)*300)-7))-6,60-z,z-1850));
  const yy=cy(z);s=M.min(s,M.max(M.abs(x-cx(z)+(y-yy)*.4)-cw(z)*(1+.12*M.sin(z/33)),M.abs(y-yy-M.sin((x-cx(z))/4.2+z/80)*1.6*ss(60,300,z)-1.4)-1.3,z-1800,40-z)*.55);
  s=M.min(s,box(x,y,z,0,-61.5,10,9,1.5,46));return s};
 const o={w,h,cam:[10,-30,-90],yaw:-.03,pitch:.30,f,hy:.56,map,far:4200,sun:[.25,.9,.2],sh:200,steps:320,safe:.7,ao:6,edge:d=>M.max(.1,.5-d/3000),sky:()=>6.4,
  shade:(s,ao,p,t,n)=>{const [x,y,z]=p;const f1=1-M.exp(-M.max(0,t-160)/(1050)),up=ss(-200,900,y);if(M.abs(y-cy(z)-1.4)<5&&M.abs(x-cx(z)+(y-cy(z))*.4)<cw(z)*1.2&&z>40&&z<1800){return 101.7+ao*1.1+(n===2?.1:1.1)+M.sin((x-cx(z))/4.2+z/80+1)*.7}let v=.05+ao*.7+s*1.3+(n===1?.9:0);v+=(n===3||n===4)?.35:0;return v*(1-f1)+(3.2+2.8*up)*f1-M.max(0,(-y-90)/70)*(1-f1)}};
 const r=shoot(g,o,k);let a=project(o,[0,-60,34]);const X=M.round(a[0]),Y=M.round(a[1]);spr(g,X-3,Y-11,['..II..','.IIII.','.IIII.','..II..','.IIII.','IIIIII','IIIIII','IIIIII','IIIIII','IIIIII','.I..I.']);a=project(o,[cx(1500),cy(1500)+3,1500]);spr(g,a[0]-1,a[1]-6,['.W.','III','III','III','III','I.I']);return r}})();
