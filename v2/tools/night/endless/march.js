// SHOW ME MY RIVAL 2.0 - a small ray marcher in the inks of the fortress: a distance function and a tone function in, a plate of tones 0 to 6 out (F: before the brush, a: after it).
// It runs only when the plates are baked (bake.js), never in the game.
window.Br=(function(){const M=Math,S=RIVAL.Soot,H=RIVAL.Grit.h;const rm=(x,p)=>x-p*M.round(x/p),id=(x,p)=>M.round(x/p);
// render: o {w,h,cam,yaw,pitch,f,map(x,y,z,t)->d, sun:[..], far, fog(p,t)->tone float, lit(p,n)->tone or null}
function render(o){if(!o.fit&&!o.raw){o.fit=1;o.hy=((o.hy||.5)*300+20)/340;o.h=340}const {w,h,cam,f,map,far}=o,cy=M.cos(o.yaw),sy=M.sin(o.yaw),cp=M.cos(o.pitch),sp=M.sin(o.pitch),T=new Float32Array(w*h),D=new Float32Array(w*h),L=new Float32Array(w*h),N=new Int8Array(w*h),P=[];
 const sun=o.sun,sl=M.hypot(...sun);sun[0]/=sl;sun[1]/=sl;sun[2]/=sl;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=(i-w/2+.5)/f,b=-(j-h*(o.hy||.5)+.5)/f,c=1;const l=M.hypot(a,b,c);a/=l;b/=l;c/=l;const b2=b*cp+c*sp,c2=c*cp-b*sp,dx=a*cy+c2*sy,dz=c2*cy-a*sy,dy=b2;let t=o.near||.5,d=0,k=0;for(;k<(o.steps||170)&&t<far;k++){d=map(cam[0]+dx*t,cam[1]+dy*t,cam[2]+dz*t,t);if(d<.0009*t+.01)break;t+=d*(o.safe||.85)}
  const q=j*w+i;D[q]=t;if(t>=far||k>=(o.steps||170)&&d>.02*t){D[q]=far;L[q]=o.sky(dx,dy,dz);N[q]=0;continue}
  const x=cam[0]+dx*t,y=cam[1]+dy*t,z=cam[2]+dz*t,e=.0012*t+.02;let nx=map(x+e,y,z,t)-map(x-e,y,z,t),ny=map(x,y+e,z,t)-map(x,y-e,z,t),nz=map(x,y,z+e,t)-map(x,y,z-e,t);const nl=M.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;N[q]=M.abs(ny)>.6?(ny>0?1:2):M.abs(nx)>M.abs(nz)?(nx>0?3:4):(nz>0?5:6);
  let s=M.max(0,nx*sun[0]+ny*sun[1]+nz*sun[2]);if(s>0){let u=e*6+.3,m;for(k=0;k<70&&u<(o.sh||900);k++){m=map(x+nx*e*3+sun[0]*u,y+ny*e*3+sun[1]*u,z+nz*e*3+sun[2]*u,t);if(m<.0006*t+.005){s=0;break}u+=M.max(m*.9,.05)}}
  let ao=1,st;for(k=1;k<4;k++){st=(o.ao||2)*k*k*(.4+t*.006);ao-=M.max(0,(st-map(x+nx*st,y+ny*st,z+nz*st,t))/st)*.22}
  L[q]=o.shade(s,M.max(0,ao),[x,y,z],t,N[q],[nx,ny,nz])}
 const a=new Int8Array(w*h),F=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i;let v=L[q];
  // the lit edge: a top or a corner nearer than what is behind it
  let e=0;if(D[q]<far){for(const [di,dj] of [[0,-1],[-1,0]]){const r=(j+dj)*w+i+di;if(j+dj<0||i+di<0)continue;if(D[r]>D[q]*1.05+1.5)e=M.max(e,dj?1:.7);else if(N[r]!==N[q]&&N[q]!==2&&dj)e=M.max(e,.35)}e*=o.edge?o.edge(D[q],j):1}
  v+=e*2.2;F[q]=v;const s=S.st(i,j)-.5,n=S.fl(i*1.7,j)-.5;a[q]=M.max(0,M.min(6,M.round(v+s*.55+n*.35)))}
 return{a,D,F,w,h}}
const project=(o,p)=>{const x=p[0]-o.cam[0],y=p[1]-o.cam[1],z=p[2]-o.cam[2],cy=M.cos(o.yaw),sy=M.sin(o.yaw),cp=M.cos(o.pitch),sp=M.sin(o.pitch),a=x*cy-z*sy,c2=x*sy+z*cy,b=y*cp-c2*sp,c=c2*cp+y*sp;return[o.w/2+a/c*o.f,o.h*(o.hy||.5)-b/c*o.f,c]};
function put(g,r,ink,x,y){const c=document.createElement('canvas');c.width=r.w;c.height=r.h;const q=c.getContext('2d'),d=q.createImageData(r.w,r.h),l=RIVAL.Grit.ink(ink).map(k=>RIVAL.Pal.rgb[k]);for(let i=0;i<r.a.length;i++){const v=l[r.a[i]];d.data.set([v[0],v[1],v[2],255],i*4)}q.putImageData(d,0,0);g.drawImage(c,x,y);return c}
return{render,project,put,rm,id,H,S}})();
