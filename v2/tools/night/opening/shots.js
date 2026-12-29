// the opening as the film paints it: every place marched anew for every frame (the game shows baked plates, R.Opening). The list of shots is the game's own
window.WIN=[112,132];
window.SHOTS=RIVAL.Opening.SHOTS;L.slab=(g,t,x,y,h,T,o)=>RIVAL.Opening.slab(g,t,x,y,h,T,o.cut[1],o.cut[0]);
(function(){const M=Math,{project,H,S}=Br,E=RIVAL.Endless,{ss,dot,C}=L;let a=0;SHOTS.forEach(s=>{s.at=a;a+=s[1]});window.TOTAL=a;
// an open door, far away: only its light
L.lit=(g,a,b,c,d)=>{const w=M.max(2,M.round((c-a)*.62)),h=M.max(3,M.round((d-b)*.86)),x=M.round((a+c)/2-w/2),y=M.round(d-h);dot(g,x-1,y-1,C.I,w+2,h+1);dot(g,x,y,C.W,w,h);dot(g,x+w-M.max(1,w*.2),y,'#a2c4c4',M.max(1,w*.2),h)};
const VW={wall:1,hall:1,steps:1,ball:1,stilts:1,ring:1,high:1,top:1,hole:1,dam:1,low:1,hand:1,ribs:1,deep:1};
const zoom=(s,u)=>{const z0=s[2]||1;return M.exp(M.log(z0)*(1-u))};
const im={};window.RL=async l=>{for(const p of l)if(!im[p])im[p]=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=RF[p]})};
const scaled=(g,img,z,ay)=>{const q=document.createElement('canvas');q.width=180;q.height=390;const e=q.getContext('2d',{willReadFrequently:true});e.drawImage(img,0,0);const A=new Uint32Array(e.getImageData(0,0,180,390).data.buffer),d=g.createImageData(180,390),B=new Uint32Array(d.data.buffer);for(let j=0;j<390;j++)for(let i=0;i<180;i++){const X=M.max(0,M.min(179,M.floor(90+(i-89.5)/z))),Y=M.max(0,M.min(389,M.floor(ay+(j-ay+.5)/z)));B[j*180+i]=A[Y*180+X]}g.putImageData(d,0,0)};
const AT={feast:260,bell:240,oath:250,stage:250,kiln:270,nave:150,quarry:290,draught:290,moon:230,organ:240,leak:280,ice:270,sleeper:270,scales:250,wake:280,fever:280};
window.FR=(g,i)=>{let s=SHOTS[0];for(const q of SHOTS)if(q.at<=i)s=q;const f=i-s.at,u=f/M.max(1,s[1]-1),t=i/60,n=s[0];ZZ.v=M.floor(t*7)%3;ZZ.z=1;ZZ.ay=undefined;g.fillStyle=C.I;g.fillRect(0,0,180,390);
 if(n==='black'){dot(g,...WIN,C.W,4,6);return}
 if(n==='title'){titleAt(g,f/60);return}
 if(n==='walk'){walk(g,f/60);return}
 if(n==='r:garden'){ZZ.z=zoom(s,u);ZZ.ay=200;GATE.garden(g);return}
 if(n.slice(0,2)==='r:'){const r=n.slice(2),L0=RN[r],k=M.min(L0.length-1,r==='kiln'?14+M.floor(f*.45):r==='nave'?M.floor(f*.75):f+(s[1]<9?10:0));scaled(g,im[L0[k]],zoom(s,u)*(r==='kiln'?1.2:1),AT[r]);return}
 ZZ.z=zoom(s,u);
 if(VW[n]||n==='well'){ZZ.ay=n==='well'?195:205;const q=V[n](180,n==='well'?390:300,g);if(n!=='well'){for(const e of q.ds){const A=project(q.o,[e.x-e.s,e.y+(e.hh||e.s*2),e.z]),B=project(q.o,[e.x+e.s,e.y,e.z]);if(e.room)L.lit(g,A[0],A[1],B[0],B[1])}const a=q.a,J=q.J,P=k=>[a[0]+(J[0]-a[0])*k,a[1]+(J[1]-a[1])*k,a[2]+(J[2]-a[2])*k],m=project(q.o,P(.38+f*.0012)),h=project(q.o,P(.96));man(g,m,176*ZZ.z,t);E.him(g,h[0]+2,h[1],t)}else{Br.put(g,q.r,'petrol',0,0)}return}
 if(n.slice(0,2)==='g_'){ZZ.ay=200;GATE[n.slice(2)](g);return}
 if(n==='e2'){ZZ.ay=250;PL('e2',g);return}
 if(n==='in5'||n==='in6'){ZZ.ay=200;PL(n==='in5'?'i4':'i6',g);return}};
const PL=(n,g)=>{ENTERBAKE(n);const[o,r]=LAST;Br.put(g,r,'petrol',0,0)};
const man=(g,m,f,t)=>{E.you(g,m[0],m[1],M.floor(t*3.4))};
// you walk into the gate, and we let go of you. Where everything stands is the game's own (R.Opening.walk)
const walk=(g,t)=>{const O=RIVAL.Opening,q=O.walk(t),k=6*(1-ss(.1,1.1,t));window.CITY={hide:1,bare:1,gate:1,near:q.D,sx:q.sx,sy:q.sy,ay:q.ay,v:ZZ.v};const r=window.T.city(null,180,390,1);if(k)for(let i=0;i<r.F.length;i++)r.F[i]-=k;L.layv(g,r,ZZ.v);window.CITY={};O.go(g,q,0,390)};
// the name and the picture; it lives: the water, his cloth, lights that go on and off
const titleAt=(g,t)=>{const v=M.floor(t*6)%3;window.CITY={v,t};if(!TT[v]){TT[v]=T.city(null,180,390,2)}const r=TT[v];const F0=r.F,F=F0.slice();r.F=F;for(let k=0;k<14;k++){const q=M.floor(t*.7+H(k,3)*9);if(H(q,k)>.5)continue;const x=M.floor(H(k*3,q)*180),y=M.floor(20+H(q,k*7)*235);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const e=(y+j)*180+x+i;if(e<F.length&&r.B[e]===0&&F0[e]<2.2)F[e]=4.8}}
 const c=((t*26)%560)-120;for(let j=0;j<273;j++)for(let i=0;i<180;i++){const l=M.abs(i*.8+j*.55-c);if(l<34){const e=j*180+i;F[e]+=(F[e]>.5?.8:.2)*(1-l/34)}}
 ZZ.v=v;L.layv(g,r,v);r.F=F0;L.men(g,r.at[0],r.at[1],t);const a=1;L.slab(g,'SHOW ME',90,9,34,6.1,{cut:[-.09,.56,2]});L.slab(g,'MY RIVAL',90,344,34,6.1,{cut:[-.09,.5,2]})};const TT={};window.CITY={}})();
