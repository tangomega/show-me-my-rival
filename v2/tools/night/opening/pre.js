// before views.js: the pictures can be seen from nearer
window.ZZ={z:1,d:0};(function(){const real=Br.render,put0=Br.put,M=Math;
Br.render=o=>{const Z=window.ZZ;if(!o.fit&&!o.raw){o.fit=1;o.raw=1;o.hy=((o.hy||.5)*300+45)/390;o.h=390}if(Z.z!==1){o.f*=Z.z}if(Z.ay!==undefined&&Z.z>1){const c=o.hy*o.h;o.hy=(Z.ay-(Z.ay-c)*Z.z)/o.h}if(Z.dx){}const r=real(o);window.LAST=[o,r];return r};
Br.put=(g,r,ink,x,y)=>{const v=window.ZZ.v||0,S=Br.S,G=RIVAL.Grit,P=RIVAL.Pal,L=G.ink(ink).map(k=>P.rgb[k]),d=g.createImageData(r.w,r.h);for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++){const t=M.max(0,M.min(6,M.round(r.F[j*r.w+i]+(S.st(i+v*41,j+v*23)-.5)*.55+(S.fl(i*1.7+v*31,j)-.5)*.35)));d.data.set([...L[t],255],(j*r.w+i)*4)}g.putImageData(d,x,y)}})();
