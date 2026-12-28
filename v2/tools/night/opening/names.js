// The title picture as a still, in any format: T.cityN with the name, T.city without; T.cloth is the picture that came second (cloth.js)
L.slab=(g,t,x,y,h,T,o)=>RIVAL.Opening.slab(g,t,x,y,h,T,o.cut[1],o.cut[0]);
T.cityN=(g,w,h,k)=>{const M=Math;T.city(g,w,h,k);if(w>h*1.3){const t=w>400?5.4:3.9,H=w>400?50:34,y=M.round(h*.24),c={cut:[.10,.52,2]},side=w/2-76*(w>400?1:.72);L.slab(g,'SHOW ME',M.round(side/2)+5,y,H,t,c);L.slab(g,'MY RIVAL',M.round(w-side/2)-5,y,H,t,c)}
 else if(w>h*.7){const t=w/29.5,H=M.round(w*.16);L.slab(g,'SHOW ME',w/2,7,H,t,{cut:[-.09,.56,2]});L.slab(g,'MY RIVAL',w/2,h-H-7,H,t,{cut:[-.09,.5,2]})}
 else{L.slab(g,'SHOW ME',w/2,9,34,6.1,{cut:[-.09,.56,2]});L.slab(g,'MY RIVAL',w/2,h-46,34,6.1,{cut:[-.09,.5,2]})}};
