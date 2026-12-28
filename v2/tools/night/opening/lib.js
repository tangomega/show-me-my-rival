window.T={};
window.L=(function(){const {render,project,rm,H,S}=Br,M=Math,G=RIVAL.Grit,P=RIVAL.Pal;
const RED='0a0610 2c0a14 5a121c 8e1c22 c43028 e4503c ffe2cc';
const box=(x,y,z,a,b,c,A,B,C)=>M.max(M.abs(x-a)-A,M.abs(y-b)-B,M.abs(z-c)-C);
const ss=(a,b,x)=>{x=M.max(0,M.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// tones with a bank (100 a bank), several rays a dot, then the brush
function shoot(g,o,k,inks,q){k=k||1;const w=o.w,h=o.h,O=Object.assign({},o,{w:w*k,h:h*k,f:o.f*k,raw:1}),r=render(O),F=new Float32Array(w*h),B=new Uint8Array(w*h),D=new Float32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=[0,0,0,0,0],s=[0,0,0,0,0];let d=1e9;for(let a=0;a<k;a++)for(let b=0;b<k;b++){const e=(j*k+a)*w*k+i*k+b;let v=r.F[e],n=0;while(v>50){v-=100;n++}v=M.max(-1,M.min(7,v));c[n]++;s[n]+=v;d=M.min(d,r.D[e])}let n=0;for(let a=1;a<5;a++)if(c[a]>c[n])n=a;if(c[1]*3>=k*k)n=1;F[j*w+i]=s[n]/c[n];B[j*w+i]=n;D[j*w+i]=d}
 const R={F,B,D,w,h,o:Object.assign({},o,{raw:1})};if(g)lay(g,R,inks,q);return R}
function layv(g,R,v,inks){lay(g,R,inks,1,v)}
function lay(g,R,inks,q,vv){vv=vv||0;const {w,h,F,B}=R,LL=(inks||['petrol',RED]).map(n=>G.ink(n).map(c=>P.rgb[c])),d=g.createImageData(w,h),n=q===undefined?1:q;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=j*w+i,t=M.max(0,M.min(6,M.round(F[e]+((S.st(i+vv*41,j+vv*23)-.5)*.55+(S.fl(i*1.7+vv*31,j)-.5)*.35)*n)));d.data.set([...LL[B[e]][t],255],e*4)}g.putImageData(d,0,0)}
const C={I:'#04070f',W:'#fbfaf0',B:'#efe4cc',R:P.hex[P.R7.cloth[4]],r:P.hex[P.R7.cloth[3]],o:P.hex[P.R7.wood[4]],p:P.hex[P.R7.wood[5]],q:P.hex[P.R7.wood[2]],s:'#a2c4c4'};
const spr=(g,x,y,rows,fl,fx)=>rows.forEach((l,j)=>[...l].forEach((c,i)=>{if(C[c]){g.fillStyle=C[c];g.fillRect(M.round(x)+(fx?-1:1)*i,M.round(y)+(fl?-j:j),1,1)}}));
const dot=(g,x,y,c,w,h)=>{g.fillStyle=c;g.fillRect(M.round(x),M.round(y),w||1,h||1)};
// the shield of the mask, distance in its own square (-1..1), about right
const SH=RIVAL.Mask.shape;const mask2=(x,y)=>{let d=1e9,ins=true;const n=SH.length;let best=-1e9;for(let i=0;i<n;i++){const a=SH[i],b=SH[(i+1)%n],ex=b[0]-a[0],ey=b[1]-a[1],l=M.hypot(ex,ey);const s=((x-a[0])*-ey+(y-a[1])*ex)/l;best=M.max(best,s)}return best};
return{shoot,lay,layv,project,rm,H,S,RED,box,ss,spr,dot,C,mask2,ink:n=>G.ink(n).map(c=>P.hex[c])}})();
