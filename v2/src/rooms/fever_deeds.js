// SHOW ME MY RIVAL 2.0 - the end of the Fever Ward: the door stands open, and he does not get there. Coroutines on the stage S (_fort.js, F.on).
//   kneel   what still hangs comes down; the bolt, the door (unless it has been told: S.fyTold); he creeps as far as his hand. It lies in the light, the rest of him does not. Dead: the same, in the sheets, with his face to it
//   break   red.    you take the crutch he reaches for, and go. The door shuts, a black bar goes across the last of the light. He knocks
//   letup   gold.   you get under his high shoulder. Knock, drag; and then four legs find one step
//   betray  violet. a clean sheet, up to his chin. Wait here. The light on his mask gets narrower
// The door is far away in the picture: from the cut on, who walks there is a black figure of our own (fig), s 1 here .. 0.22 at the door. Q = S.fd: all that is drawn besides, as long as this fight is on the stage.
(function (R) {
  'use strict';
  if (!R.Fort||!R.Rig7||!R.Grit||!R.Grit.stain) return;
  var M=Math,PI=M.PI,F=R.Fort,H=F.H,G=R.Rig7,V7=G.POSE.rival,P7=G.POSE.player,PR=R.Pal.R7,INK=PR.night[0],K=R.Grit.kit,ST=R.Grit.stain,HUES=ST.HUES,sfx=H.sfx,cl=H.cl,h=R.Grit.h;
  function tw(o,k,v,s,e) {return R.Engine.tween(o,k,v,s,e||'io');}
  function ward(n) {var f=F.fever&&F.fever[n],a=[].slice.call(arguments,1); if (f) try {return f.apply(F.fever,a);} catch (e) {if (typeof console!=='undefined') console.error('fever '+n+' '+(e&&e.stack||e));}}      // what the place can do, if it can
  function mix(a,b) {var r = {},k; for (k in a) r[k]=a[k]; for (k in b) r[k]=b[k]; return r;}
  function clip(n,dur,o,his,yours) {o.quiet=true; G.clip(n,dur,o); V7[n]=his||V7.stand.slice(0,1); P7[n]=yours||P7.stand.slice(0,1);}

  // ======================== linen. One buffer at two dots a unit; every picture of a sheet is painted anew: torn at the edge, dry strokes along its folds, dark where it is wet
  var BH=0,buf,img,cv,cg,x0,y0,x1,y1,B32=[],bt=0,Z=2,BW=360,MM=null;
  R.Pal.rgb.forEach(function (q,i) {if (q) B32[i]=(255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0;});
  function wet() {var HH=R.Engine.H*Z | 0; if (BH!==HH) {BH=HH; cv=document.createElement('canvas'); cv.width=BW; cv.height=HH; cg=cv.getContext('2d',{willReadFrequently:true}); img=cg.createImageData(BW,HH); buf=new Uint32Array(img.data.buffer);} x0=BW; y0=BH; x1=y1 = -1; bt=R.Grit.beat() % 3*41; MM=HUES[ST.k>0.6?ST.hue:0];}
  function lay(g) {var w=x1-x0+1,q=y1-y0+1,y; if (w<1||q<1) return; cg.putImageData(img,0,0,x0,y0,w,q); g.imageSmoothingEnabled=false; g.drawImage(cv,x0,y0,w,q,x0/Z,y0/Z,w/Z,q/Z); for (y=y0; y<=y1; y++) buf.fill(0,y*BW+x0,y*BW+x1+1);}
  function dot(X,Y,c) {X |= 0; Y |= 0; if (X<0||Y<0||X>=BW||Y>=BH) return; buf[Y*BW+X]=c; if (X<x0) x0=X; if (X>x1) x1=X; if (Y<y0) y0=Y; if (Y>y1) y1=Y;}
  function along(a,c) {return K.st((a-c) >> 1,(a+c) >> 1);}
  // the folds of a hung sheet, once for each of eight: t darkness 0..255 on 128 x 128 (u across, v down), pegs where it hangs, sag how far its edge drops between them. Folds begin at a peg and fan out; three or four of them, each of its own width; the rest is quiet cloth
  var FO=[];
  function fold(n) {
    n&=7; if (FO[n]) return FO[n]; var T=new Uint8Array(16384),pg=n%3===1?[0.03,0.3,0.63,0.97]:[0.03,0.36+0.26*h(n,1,60),0.97],L=[],i,j,u,v,a,b,s=[],d,w,r;
    pg.forEach(function (p,k) {for (var m=0; m<(k&&k<pg.length-1?2:1); m++) L.push([p,(k?k<pg.length-1?(m?0.22:-0.2):-0.16:0.2)*(0.5+h(n,k*2+m,61)),0.42+0.55*h(n,k*2+m,62),0.03+0.075*h(n,k*2+m,63),170+80*h(n,k*2+m,64),m?1:-1]);});
    for (i=0; i<128; i++) {u=i/127; for (j=0; j<pg.length-2&&u>pg[j+1]; j++); a=cl((u-pg[j])/(pg[j+1]-pg[j]),0,1); s.push(4*a*(1-a)*(pg[j+1]-pg[j]));}
    for (j=0; j<128; j++) for (i=0; i<128; i++) {
      u=i/127; v=j/127; r=44+34*M.sin(u*4.2+n*1.7+v*0.8); d=(u-0.24-0.5*h(n,9,65)-0.1*M.sin(v*4+n))/0.13; if (d>0&&d<1&&v>0.45) r+=(1-d)*150*M.min(1,(v-0.45)*2.4);      // a belly that swells towards the hem
      L.forEach(function (q) {var z=v/q[2],c; if (z>1) return; c=q[0]+q[1]*M.pow(v,0.8)+0.014*M.sin(v*9+q[0]*20); w=0.012+q[3]*M.sin(M.min(1,z*1.15)*2.6); d=(u-c)*q[5]/w; if (d>-0.12&&d<1) r=M.max(r,q[4]*(d<0?1:1-0.55*d)*M.min(1,(1-z)*2.2));});
      if (v>0.93) r+=26; T[j*128+i]=cl(r,0,255);
    }
    return FO[n]={t:T,pegs:pg,sag:s};
  }
  // the tones of one sheet, worked out dot by dot when first asked for and kept while the drawing is the same (a drawing stands a sixth of a second): t -2 not known yet
  var SK={},SN=0,LO=null,LB=-1,LG=0,LS=null;
  function skin(o) {
    var w=cl((o.W||60)*Z | 0,16,320),l=cl((o.L||90)*Z | 0,16,320),k=[o.sd,o.W,o.L,o.bend,o.dirty,o.rag,o.top,o.gone,bt].join(),q=SK[k]; if (q) return q; if (SN++>30) {SK={}; SN=0;}
    q=SK[k]={w:w,l:l,t:new Int8Array(w*l).fill(-2)}; return q;
  }
  function tone(u,v,o) {
    if (o!==LO||bt!==LB||o.gone!==LG) {LO=o; LB=bt; LG=o.gone; LS=skin(o);} var i=u*LS.w | 0,j=v*LS.l | 0,r; if (i<0||j<0||i>=LS.w||j>=LS.l) return tone0(u,v,o); j=j*LS.w+i; r=LS.t[j]; return r===-2?LS.t[j]=tone0(u,v,o):r;
  }
  // tone of a sheet at u across, v down. o: n folds, sd, bend, dirty 0..1, wring (turns of the twist), top: its upper edge is torn too
  function tone0(u,v,o) {
    var g=o.gone||0,e=(0.03+0.1*h(u*23 | 0,o.sd,5)*h(u*7 | 0,o.sd,6)+(o.rag||0)*h(u*11 | 0,o.sd,7))*M.min(1,60/(o.L||60)),s,f,q=M.min(u,1-u),z=M.min(1,90/(o.L||90));
    if (v>1-e||o.top&&v<e*0.7) return -1; s=along(M.round(v*(o.L||90))+bt+o.sd*7,M.round(u*(o.W||60))); if (q<0.035*s+0.004||g&&s<g*1.1) return -1;
    if (v>1-e-0.03*z||q<0.045) return s>0.72?3:0;
f=fold(o.sd).t[(cl(v,0,0.999)*128 | 0)*128+(cl(u+(o.bend||0)*(v-0.5)*0.2,0,0.999)*128 | 0)]+(s-0.5)*92+(o.dirty||0)*60;
    if (v>1-e-0.09*z&&v<1-e-0.07*z) return 3; return f<104?6:f<150?5:f<200?4:f<238?3:2;
 }
  // p: (nu + 1) * (nv + 1) points x, y in the units of the screen, row by row from the top. col(u, v) a tone or -1
  function mesh(p,nu,nv,col) {
    var i,j,a,b,c,d,n,m,k,q,s,t,X,Y,r,xa,ya,xb,yb;
    for (j=0; j<nv; j++) for (i=0; i<nu; i++) {
      a=(j*(nu+1)+i)*2; b=a+2; c=a+(nu+1)*2; d=c+2; n=M.ceil(Z*1.25*M.max(M.abs(p[a]-p[b])+M.abs(p[a+1]-p[b+1]),M.abs(p[c]-p[d])+M.abs(p[c+1]-p[d+1])))||1; m=M.ceil(Z*1.25*M.max(M.abs(p[a]-p[c])+M.abs(p[a+1]-p[c+1]),M.abs(p[b]-p[d])+M.abs(p[b+1]-p[d+1])))||1; if (n>160) n=160; if (m>160) m=160;
      for (k=0; k<m; k++) {t=k/m; xa=p[a]+(p[c]-p[a])*t; ya=p[a+1]+(p[c+1]-p[a+1])*t; xb=p[b]+(p[d]-p[b])*t; yb=p[b+1]+(p[d+1]-p[b+1])*t; for (q=0; q<n; q++) {s=q/n; X=(xa+(xb-xa)*s)*Z; Y=(ya+(yb-ya)*s)*Z; if (X<0||Y<0||X>=BW||Y>=BH) continue; r=col((i+s)/nu,(j+t)/nv); if (r>=0) dot(X,Y,B32[MM[r]]);}}
   }
 }
  // tone of cloth at x, y with a body pressed into it from behind. L: limbs [x0, y0, x1, y1, r]; eyes [x, y]: a mask, only its hollows show. null: here it hangs as it did
  function press(x,Y,L,k,eyes) {
    var m=99,i,q,a,b,t,l,dx,dy,nx=0,ny=0,s=along(M.round(x*3)+bt,M.round(Y*2))-0.5; for (i=0; i<L.length; i++) {q=L[i]; a=q[2]-q[0]; b=q[3]-q[1]; l=a*a+b*b; t=l?cl(((x-q[0])*a+(Y-q[1])*b)/l,0,1):0; dx=x-q[0]-a*t; dy=Y-q[1]-b*t; l=M.sqrt(dx*dx+dy*dy); if (l-q[4]<m) {m=l-q[4]; nx=dx; ny=dy;}}
    if (m>13*k) return null; a=M.atan2(ny,nx);
    if (m>0) {if (m<2.6&&ny>0&&nx+ny > -0.5+s*2) return m<1.3?2:3; b=M.abs(M.sin(a*2.5+L[0][0]*0.1+0.6)); return b<0.2*(1-m/(13*k))+0.03&&m>1?(s>0.1?3:4):null;}      // the folds run to it like a star
    if (eyes) {dx=M.abs(x-eyes[0]); dy=Y-eyes[1]; if (dx>1.1&&dx<4.8&&M.abs(dy)<2-dx*0.22) return s>0.25?4:dy<0?2:3;}
    return nx*0.7+ny*0.5>2.2+s*3?5:6;
 }
  function linen(g,p,nu,nv,o) {wet(); mesh(p,nu,nv,function (u,v) {return tone(u,v,o);}); lay(g);}
  function fill(g,c,x,y,w,q) {g.fillStyle=R.Pal.hex[c]; g.fillRect(M.round(x*2)/2,M.round(y*2)/2,M.max(0.5,M.round(w*2)/2),M.max(0.5,M.round(q*2)/2));}
  function seg(g,c,xa,ya,xb,yb,w,w1) {var n=M.max(1,M.ceil(M.max(M.abs(xb-xa),M.abs(yb-ya))*1.4)),i,u,q; for (i=0; i<=n; i++) {u=i/n; q=w1===undefined?w:w+(w1-w)*u; fill(g,c,xa+(xb-xa)*u-q/2,ya+(yb-ya)*u-q/2,q,q);}}

  // ------------------------ a sheet with weight. pin(i, j) -> [x, y] or null in world units, asked for every step; balls() -> [[x, y, r]..] it cannot go through; it lies on the floor
  // o: x, y its upper left corner, w, l, nu, nv, sd, wind, vx, vy, pin, balls, floor (y, default 0), stiff
  function Cloth(o) {
    var nu=o.nu||7,nv=o.nv||9,n=(nu+1)*(nv+1),i,j,a,c=this,dx=o.w/nu,dy=o.l/nv; c.nu=nu; c.nv=nv; c.o=o; c.p=new Float32Array(n*2); c.q=new Float32Array(n*2); c.sx=dx; c.sy=dy; c.t=h(o.sd,1,1)*9; c.on=true; c.wind=o.wind||0; c.out=new Float32Array(n*2);
    for (j=0; j<=nv; j++) for (i=0; i<=nu; i++) {a=(j*(nu+1)+i)*2; if (o.at) {var z=o.at(i/nu,j/nv); c.p[a]=z[0]; c.p[a+1]=z[1];} else {c.p[a]=o.x+i*dx; c.p[a+1]=o.y+j*dy;} c.q[a]=c.p[a]-(o.vx||0)/60; c.q[a+1]=c.p[a+1]-(o.vy||0)/60;}
 }
  Cloth.prototype.step=function (dt) {
    var c=this,o=c.o,nu=c.nu,nv=c.nv,p=c.p,q=c.q,n=p.length,i,j,a,b,dx,dy,d,r,it,k,B,z,fl=o.floor||0; if (!c.on||!(dt>0)) return; c.acc=M.min(0.07,(c.acc||0)+dt);
    while (c.acc>=1/60) {c.acc-=1/60; c.t+=1/60; B=o.balls?o.balls():null;
      for (a=0; a<n; a+=2) {j=a/2/(nu+1) | 0; dx=(p[a]-q[a])*0.965; dy=(p[a+1]-q[a+1])*0.965; q[a]=p[a]; q[a+1]=p[a+1]; p[a]+=dx+(c.wind+260*M.sin(c.t*5+a*0.31+j*0.8))/3600; p[a+1]+=dy+(o.grav||420)/3600;}
      for (it=0; it<5; it++) {
        for (j=0; j<=nv; j++) for (i=0; i<=nu; i++) {a=(j*(nu+1)+i)*2; if (i<nu) link(p,a,a+2,c.sx,o.slack?1:0); if (j<nv) link(p,a,a+(nu+1)*2,c.sy,0);}
        if (c.pin!==null&&(c.pin||o.pin)) for (j=0; j<=nv; j++) for (i=0; i<=nu; i++) if ((z=(c.pin||o.pin)(i,j,nu,nv))) {a=(j*(nu+1)+i)*2; p[a]=z[0]; p[a+1]=z[1];}
        if (B) for (a=0; a<n; a+=2) for (k=0; k<B.length; k++) {dx=p[a]-B[k][0]; dy=p[a+1]-B[k][1]; r=B[k][2]; d=dx*dx+dy*dy; if (d<r*r) {d=M.sqrt(d)||0.1; p[a]+=dx/d*(r-d); p[a+1]+=dy/d*(r-d);}}
        for (a=0; a<n; a+=2) if (p[a+1]>fl) {p[a+1]=fl; q[a]+=(p[a]-q[a])*0.5;}
     }
   }
 };
  function link(p,a,b,l,slack) {var dx=p[b]-p[a],dy=p[b+1]-p[a+1],d=M.sqrt(dx*dx+dy*dy)||0.01; if (d<l&&(slack||d>l*0.35)) return; d=(d-l)/d*0.5; dx *= d; dy *= d; p[a]+=dx; p[a+1]+=dy; p[b]-=dx; p[b+1]-=dy;}
  Cloth.prototype.draw=function (g,ox,fy) {var c=this,i; if (!c.on) return; for (i=0; i<c.p.length; i+=2) {c.out[i]=c.p[i]-ox; c.out[i+1]=c.p[i+1]+fy+0.5;} linen(g,c.out,c.nu,c.nv,c.o);};

  // ------------------------ where the parts of a body are, in the world. 11 the hand of the weapon, 16 the other, 2 the neck, 0 the hip, 5 7 the feet
  function pt(a,i) {var s=G.stateOf(a); return {x:a.x+(a.flip ? -1:1)*s.P[i],y:a.y-s.P[i+1]};}
  function tip(a) {var c=G.stateOf(a).hist,u=c[2]*PI/180; return {x:a.x+(a.flip ? -1:1)*(c[0]+M.cos(u)*c[3]),y:a.y-(c[1]+M.sin(u)*c[3])};}
  // Somebody under a sheet: from the head down it falls to all sides and trails behind him. o: k how much there is of it (1 one sheet, 3 a mountain), lag (kept here), low: how high the hem is over the floor, sd
  function drape(g,a,o,ox,fy) {
    var n=pt(a,2),q=pt(a,0),b1=pt(a,11),b2=pt(a,16),f1=pt(a,5),f2=pt(a,7),big=a.who==='ash7'?1:1.35,k=o.k===undefined?1:o.k,m=(k-1)*3.4,e=o.also,B=[[n.x+(n.x-q.x)*0.3,n.y-5*big,6.6*big+m],[n.x,n.y+2,7*big+m*1.3],[q.x,q.y,6*big+m*1.6],[b1.x,b1.y,2.6+m*0.4],[b2.x,b2.y,2.6+m*0.4]],nb,nu=16,nv=6,p=[],i,j,u,v,x,y,t,lo,hi,X=[],Y=[],hem=M.min(-1,(a.y > -3?0:M.max(f1.y,f2.y))-(o.low===undefined?5:o.low)),vx,T=[];
    if (e) [[0,9],[2,9]].forEach(function (z) {z=[pt(e,z[0]),z[1]]; B.push([z[0].x,z[0].y,z[1]+m]);}); nb=B.length;
    vx=o.vx=(o.vx||0)+((a.vx||0)-(o.vx||0))*0.16; lo=M.min(q.x,n.x,f1.x,f2.x)-5-m; hi=M.max(q.x,n.x,f1.x,f2.x)+5+m; for (i=0; i<nb; i++) {lo=M.min(lo,B[i][0]-B[i][2]); hi=M.max(hi,B[i][0]+B[i][2]);}
    for (i=0; i<=nu; i++) {u=i/nu; x=lo+(hi-lo)*u; y=hem; for (j=0; j<nb; j++) {v=B[j][2]*B[j][2]-(x-B[j][0])*(x-B[j][0]); if (v>0) y=M.min(y,B[j][1]-M.sqrt(v));} X.push(x); Y.push(y);}
    for (i=0; i<=nu; i++) {y=Y[i]; for (j=0; j<i; j++) for (t=i+1; t<=nu; t++) y=M.min(y,Y[j]+(Y[t]-Y[j])*(i-j)/(t-j)); T.push(Y[i]+(y-Y[i])*0.75);}      // it is stretched from one high place to the next
    for (j=0; j<=nv; j++) for (i=0; i<=nu; i++) {u=i/nu; v=j/nv; t=v*v; y=T[i]+(hem-T[i])*v+(j===nv?2.5*M.sin(i*1.9+o.sd+R.Grit.beat()*0.7):0); x=X[i]+(u-0.5)*(6+m*2)*t-vx*0.075*t*(1+m*0.12)+M.sin(i*1.1+(R.Engine.time||0)*9-v*4)*1.6*t; p.push(x-ox,fy+y);}
    linen(g,p,nu,nv,{sd:o.sd||3,n:3+k,bend:vx*0.01,dirty:o.dirty||0,W:90,L:70,rag:0.1});
 }
  // a wrung sheet: q points [x, y] in the world, w its thickness, tw how much it is turned
  function rope(g,q,w,tws,ox,fy) {var p=[],n=q.length-1,i,j,dx,dy,d,r,nu=3; for (i=0; i<=n; i++) {dx=q[M.min(n,i+1)][0]-q[M.max(0,i-1)][0]; dy=q[M.min(n,i+1)][1]-q[M.max(0,i-1)][1]; d=M.sqrt(dx*dx+dy*dy)||1; r=w*(0.8+0.3*M.sin(i*2.4))*(i===n?1.7:1); for (j=0; j<=nu; j++) p.push(q[i][0]-ox-dy/d*r*(j/nu-0.5)*2,fy+q[i][1]+dx/d*r*(j/nu-0.5)*2);}
    wet(); mesh(p,nu,n,function (u,v) {var s=along(M.round(v*80)+bt,M.round(u*9)),f; if (u<0.13||u>0.87) return s>0.8?3:0; f=M.sin(v*tws*6.28+u*3.4); return f>0.3?6:f > -0.5?5:f > -0.85?3:0;}); lay(g);}
  function crutch(g,x,y,a) {var c=M.cos(a),s = -M.sin(a),X=x+c*40,Y=y+s*40,i,e,m=HUES[ST.k>0.6?ST.hue:0]; for (i=0; i<2; i++) {e=i?m[0]:m[5]; seg(g,e,x,y,X,Y,3.4-i*1.2); seg(g,e,X-s*7,Y+c*7,X+s*7,Y-c*7,5.2-i*1.4);} for (i = -5; i<6; i+=2.6) seg(g,m[6],X-s*i,Y+c*i,X-s*(i+1),Y+c*(i+1),1.6); seg(g,m[0],x+c*22-s*4,y+s*22+c*4,x+c*22+s*4,y+s*22-c*4,2.2);}      // his crutch by itself: x, y its foot, a its way (PI / 2 up)
  // a hand that holds: seen, with its fingers. d: which way they close
  function fist(g,x,y,d,his) {fill(g,INK,x-2.5,y-2.5,5,5); fill(g,his?PR.bone[3]:PR.wood[3],x-1.5,y-1.5,3,3.5); fill(g,PR.bone[his?5:4],x-(d>0?0.5:1.5),y-1.5,2,1); fill(g,PR.bone[his?5:4],x-(d>0?0.5:1.5),y+0.5,2,1);}
  function pass(C,x,sd) {var q=new Cloth({x:x-27,y:-176,w:54,l:70,nu:8,nv:8,sd:sd||3,vy:300,grav:560,slack:1}); C.push(q); slapSnd(0.7,0.7); return q;}      // a sheet that comes down past somebody: after 0.3 s it hides all of him
  function drip(S,x,y,n,dir) {S.st.fx.burst('shard',x,y,n,{dir:dir===undefined?PI/2:dir,spread:1.8,speed:1,colors:[HUES[0][5],HUES[0][6],HUES[0][4]]}); sfx('plash',1.3,0.35);}
  function slapSnd(p,v) {sfx('curtain',p||0.8,v||0.8); sfx('plash',(p||0.8)*0.8,(v||0.8)*0.5);}
  function thud(S,x,v) {var k=S.kit; k.puff(x-10,-70,v>0.6); k.puff(x+10,70,v>0.6); k.shake(1.5+3*v); k.kick(0,3+4*v); sfx('land',0.55,v); sfx('shove',0.5,0.5*v);}

  // the sheet that lies on somebody: u how far it has come down (0 over his head, 1 all of it), m how clearly the mask shows in it
  function shroud(g,a,w,ox,fy) {
    var n=pt(a,2),up=(1-w.u)*46,t=R.Engine.time||0,s=a.flip ? -1:1,q=pt(a,0),flat=n.y > -16; if (up>0.5) {
      var p=[],i,j,u,v,W0=30+12*w.u; for (j=0; j<=6; j++) for (i=0; i<=10; i++) {u=i/10; v=j/6; p.push(n.x-ox+(u-0.5)*W0*(1.5-0.3*v),fy+n.y-16-up+v*(12+30*w.u)+7*M.pow(M.abs(u-0.5)*2,2)*(0.4+w.u)+2.5*M.sin(u*8+t*7+v*2));} if (w.from) for (i=0,v=M.min(1,w.u*2.4),v *= v*(3-2*v); i<p.length; i+=2) {p[i]+=(w.from[i]-ox-p[i])*(1-v); p[i+1]+=(w.from[i+1]+fy-p[i+1])*(1-v);} linen(g,p,10,6,{sd:w.sd,n:5,W:110,L:40,gone:w.gone}); return;}
    w.k=1.15+(flat?0.4:0); if (w.low===undefined) w.low=6; drape(g,a,w,ox,fy);
    if (w.m>0&&!(w.gone>0.4)) {i=n.x-ox+s*(flat ? -6:3); j=fy+n.y-(flat?3:7); for (v=0; v<2; v++) {seg(g,HUES[0][3],i+s*(v*5-2.5),j-0.8,i+s*(v*5+0.6),j-0.8,1); seg(g,HUES[0][1],i+s*(v*5-2.5),j,i+s*(v*5+0.6),j,1.2);}}
 }
  R.FeverY = {fold:fold,press:press,seg:seg,pass:pass,tw:tw,ward:ward,mix:mix,clip:clip,wet:wet,lay:lay,along:along,tone:tone,mesh:mesh,Cloth:Cloth,pt:pt,tip:tip,drape:drape,rope:rope,crutch:crutch,fist:fist,him:him,drip:drip,slap:slapSnd,thud:thud,shroud:shroud,bt:function () {return bt;}};

  function buzz(a) {try {if (R.Engine.buzz) R.Engine.buzz(a);} catch (e) {/* no motor */}}
  function cam(S,z,x,f) {var c=S.st.cam; c.zf=z; c.hold=x; c.fast=f||4;}
  function cut(S,z,x) {var c=S.st.cam; c.zf=z; c.zt=cl(1+(z-1)*1.5,1,2); c.hold=c.foc=x; c.look=0; c.punch=0; c.fast=5;}
  function tones() {return HUES[ST.k>0.6?ST.hue:0];}

  // ======================== poses
  var NO = {l:0,in:2,s:205}; function y(q) {return mix(NO,q);}
  var RE = {h:[-10,2.6],n:[2,4],b:0.8,f:[-22,0],g:[-24,0.4],a:[-6,1],l:0,s:-90,o:[17,1.4],of:1,fg:1,r:26}; function e(q) {return mix(RE,q);}
  // his hand in the light: it opens, closes on nothing, creeps on by a finger, lies still. He lifts the mask to see if you are there
  clip('fd_reach',[180,150,190,170,200,240,900,300,300],{loop:true,fast:0.2},[e({}),e({o:[16.4,2.6]}),e({o:[17.6,1.2],fg:0}),e({o:[17,2.4],n:[2.2,4.2]}),e({n:[2.6,5],o:[19.4,1.2],fg:0,r:34}),e({n:[3,6.4],o:[20,1.4],r:48}),e({n:[3,6.2],o:[20,1.3],fg:0,r:52}),e({n:[2.4,4.4],o:[18.4,1.8],r:34}),e({b:1,h:[-10,3]})]);
  clip('fd_dead',[500,240,240,700,500],{loop:true,fast:0.3},[e({n:[1,3.4],o:[12,1],r:20}),e({n:[1,3.4],o:[12.6,1.8],r:20}),e({n:[1,3.4],o:[13.4,1],fg:0,r:20}),e({n:[1,3.8],b:1.2,o:[13.2,1],fg:0,r:23}),e({n:[1,3.3],o:[12.6,1],r:20})]);
  clip('fd_after',[160,500,700],{fast:0.05},[e({h:[-9,3.4],n:[5,7],o:[21,9],r:44}),e({h:[-9,3],n:[6,5.6],o:[22,6],r:48}),e({n:[4,3.4],o:[19,1],r:10})]);
  clip('fd_take',[260,360,260,500],{fast:0.1},null,[y({h:[-3,7],n:[5,12],b:-1.6,f:[6,0],g:[-9,0],a:[12,3],o:[2,9],r:-34}),y({h:[-3,6.4],n:[5.4,11],b:-1.8,f:[6,0],g:[-9,0],a:[13,1.4],o:[2,8],r:-20}),y({h:[-3,10],n:[-1,19],f:[5,0],g:[-7,0],a:[8,14],o:[3,11],r:-10}),y({h:[-1,11.4],n:[-1,20.6],b:0.4,f:[4,0],g:[-5,0],a:[7,15],o:[1,10],r:-24})]);
  // under his arm. He comes up in two goes
  clip('fd_under',[420,300,300,260,600],{fast:0.12},[e({h:[-9,5],n:[2,13],b:-1.4,f:[-14,0],g:[-20,0],a:[-2,3],o:[13,13],fg:0,r:0}),e({h:[-6,9],n:[3,19],b:-1.4,f:[-4,0],g:[-16,0],k:[1,1],a:[-4,9],o:[13,15],fg:0,r:-20}),e({h:[-7,7.6],n:[2,17],b:-1.6,f:[-4,0],g:[-17,0],k:[1,1],a:[-5,7],o:[13,13],fg:0,r:-34}),e({h:[-3,12.6],n:[2.4,23],b:-1,f:[0,0],g:[-10,0],a:[-6,13],o:[13,17],fg:0,r:-16}),e({h:[-2,13.8],n:[2,24.6],b:-0.6,f:[2,0],g:[-7,0],a:[-6,14],o:[13,18],fg:0,r:6})],
    [y({h:[-2,5],n:[-4,13.4],b:0.4,f:[7,0],g:[-9,0],k:[1,1],a:[-10,15],e:1,o:[6,7],r:-14}),y({h:[-1,7.4],n:[-3,15.4],b:-0.6,f:[6,0],g:[-7,0],a:[-10,17],e:1,o:[6,9],r:-26}),y({h:[-2,6],n:[-5,13.6],b:-0.8,f:[6,0],g:[-7,0],a:[-10,15],e:1,o:[6,7],r:-30}),y({h:[0,9.6],n:[-1.4,17.8],b:-0.6,f:[5,0],g:[-6,0],a:[-9,20],e:1,o:[5,11],r:-10}),y({h:[0,10.6],n:[-1,19],b:-0.3,f:[4,0],g:[-5,0],a:[-9,21],e:1,o:[5,11],r:4})]);
  clip('fd_tuck',[300,240,260,600],{fast:0.14},null,[y({h:[-3,7],n:[5,12.4],b:-1.5,f:[6,0],g:[-9,0],a:[12,6],o:[10,9],fg:1,of:1,r:-30}),y({h:[-3,6.6],n:[6,11.4],b:-1.6,f:[6,0],g:[-9,0],a:[15,4],o:[12,6],of:1,r:-34}),y({h:[-3,7],n:[4,12.8],b:-1.4,f:[6,0],g:[-9,0],a:[11,5],o:[13,7],of:1,r:-28}),y({h:[-3,7.2],n:[4,13],b:-1.3,f:[6,0],g:[-9,0],a:[0,7],o:[5.6,13.4],oe:1,of:1,r:-26})]);

  // ======================== black against the door. p: [height, left, right] from the hem up; the light eats at its edges (eat 0..1)
  function at(x,s,ox,fy) {return [90+(x-180)*s+(90-ox)*(0.35+0.65*s)*s,fy-45+45*s];}
  function shape(g,X,Yy,s,p,sd,eat,col) {
    var i,a,b,u,l,r,q,m=tones(),bt=R.Grit.beat() % 3; for (q=p[0][0]*s; q<p[p.length-1][0]*s; q+=0.5) {
      for (i=0; i<p.length-2&&q/s>p[i+1][0]; i++); a=p[i]; b=p[i+1]; u=(q/s-a[0])/(b[0]-a[0]); l=(a[1]+(b[1]-a[1])*u)*s+(h(q*2 | 0,sd,bt)-0.4)*1.1; r=(a[2]+(b[2]-a[2])*u)*s-(h(q*2 | 0,sd+1,bt)-0.4)*1.1; if (eat) {u=(r-l)*eat*0.5*(0.6+0.8*h(q | 0,sd,9)); l+=u; r-=u;} if (r-l<0.4) continue;
      fill(g,m[0],X+l,Yy-q,r-l,0.5); if (col&&r-l>2.4) {fill(g,col[0],X+l+0.6,Yy-q,r-l-1.2,0.5); if (h(q | 0,sd,33)>0.3) fill(g,col[1],X+l+(r-l)*0.5,Yy-q,(r-l)*0.3,0.5);}
      if (s>0.3) {u=s>2?1.5:0.5; if (h(q | 0,sd,31)>0.35/u) fill(g,m[5],X+l,Yy-q,u,0.5); if (h(q | 0,sd,32)>0.55/u) fill(g,m[4],X+r-u,Yy-q,u,0.5);}
   }
 }
  // both are seen from behind, and they go away from us: a foot comes up, the knee gives, the weight goes over to the other. a: where the step is
  function leg(g,X,Yy,s,x,hip,a,w,b) {var f=M.max(0,M.sin(a)),k=hip*0.52+f*2.4,kx=x*(1.1+f*0.5),y=Yy-f*5.5*s,m=tones(); seg(g,m[0],X+x*0.8*s,Yy-hip*s,X+kx*s,Yy-k*s,w*s,w*0.9*s); seg(g,m[0],X+kx*s,Yy-k*s,X+x*s,y-1*s,w*0.9*s,w*0.7*s); seg(g,m[0],X+(x-1)*s,y-0.8*s,X+(x+1+M.abs(x)*0.2)*s,y-0.8*s,1.8*s); if (b&&s>0.3) for (k=0; k<3; k++) seg(g,m[k===1?4:6],X+(x-w*0.45)*s,y-(3+k*3.4)*s,X+(x+w*0.45)*s,y-(4.4+k*3.4)*s,0.9*s);}
  // a strip or the scarf: n long, from x, y down; it answers late
  function tail(g,x,y,s,n,w,c,ph,t,out) {var i,u,q=m0(),X; for (i=0; i<n*s; i+=0.7) {u=i/(n*s); X=x+(out*u*n*0.35+M.sin(t*0.9-u*3.4+ph)*3.4*u)*s; fill(g,q,X-w*s/2-0.6,y+i,w*s+1.2,1);} for (i=0; i<n*s; i+=0.7) {u=i/(n*s); X=x+(out*u*n*0.35+M.sin(t*0.9-u*3.4+ph)*3.4*u)*s; if (h(i | 0,ph,R.Grit.beat()%3)>0.08) fill(g,c[u*3 | 0]||c[0],X-w*s/2,y+i,M.max(0.5,w*s*(1-u*0.4)),1);}}
  function m0() {return tones()[0];}
  var YOU=[[7,-6.4,6.6],[13,-5.6,5.8],[20,-5.6,5.8],[24,-6.2,6.2],[26.5,-4.4,4.4],[28,-4.6,4.6],[32,-5,4.9],[35.5,-3.9,4],[38,-2,2.4],[39.5,-0.4,1.4]];
  var TALL=[[17,-4.4,4.4],[25,-4.1,4.1],[33,-6.8,6.8],[36.5,-7.4,7.4],[39,-5,5],[40.6,-2.2,2.2],[42,-2.4,2.4],[44.6,-4.1,4.1],[48.6,-4.2,4.2],[51.6,-2,2]],HIM=[[14,-4.6,4.8],[22,-4.6,4.4],[29,-5.6,6.4],[34,-6.4,9.6],[38.4,-4,10.4],[41,-2.6,8.4],[42.4,-4,3.4],[45,-4.9,3.4],[49,-4.9,3.3],[52,-2.8,1.2]];
  function you(g,X,Yy,s,t,eat,cr) {var b=Yy+M.abs(M.sin(t))*s; leg(g,X,Yy,s,-2.7,11,t,3); leg(g,X,Yy,s,2.9,11,t+PI,3); if (cr) {seg(g,m0(),X+4*s,Yy-15*s,X-15*s,Yy-41*s,2.8*s); seg(g,m0(),X-20*s,Yy-37*s,X-10*s,Yy-46*s,4.4*s); for (var i=0; i<4; i++) seg(g,tones()[6],X-(18.4-i*2.6)*s,Yy-(38.6+i*2.3)*s,X-(17.2-i*2.6)*s,Yy-(39.8+i*2.3)*s,1.2*s);} shape(g,X+M.sin(t)*0.8*s,b,s,YOU,3,eat,eat>0.4?null:[PR.wood[1],PR.wood[2]]);}
  // him. o: tall (level shoulders, no limp), lame 0..1, eat, arm 0..1 lifted to knock
  function him(g,X,Yy,s,t,o) {
    var m=tones(),q=M.sin(t),L=o.lame||0,b=Yy+(o.low||0)*s-M.abs(q)*(1-L)*s,a=X+(q*0.9+(o.tall?0:1.4)+q*L*1.4)*s,hy=b-46.6*s,hx=a+(o.tall?0:-0.8)*s,i,y; b+=(1+q)*L*1.6*s; if (!o.noleg) {leg(g,X,Yy,s,-2.7,18,t,3.4,1); leg(g,X,Yy,s,2.9,18,L?PI*1.5+q*0.3:t+PI,3.4,1);}
    if (!o.eat) {tail(g,a+(o.tall?-5:7)*s,b-34*s,s,30,2,[m[6],m[6],m[4]],2,t,o.tall?-0.4:0.9); tail(g,a+4*s,b-24*s,s,21,1.8,[m[5],m[4],m[4]],4,t,0.5);}
    for (i=-1; i<2; i+=2) if (i>0||!o.arm&&!o.hold) {y=q*i*2; seg(g,m0(),a+i*6.4*s,b-35*s,a+i*(8+(o.tall?0:1))*s,b-26*s,3*s); seg(g,m0(),a+i*(8+(o.tall?0:1))*s,b-26*s,a+i*7.4*s,b-(17+y)*s,2.6*s);}
    shape(g,a,b,s,o.tall?TALL:HIM,7,o.eat||0); if (o.eat>0.5) return; if (o.arm!==undefined) {i=0.5+o.arm*1.5; seg(g,m0(),a-6*s,b-35*s,a-(6+9*M.cos(i))*s,b-(33+9*M.sin(i))*s,3.6*s); seg(g,m0(),a-(6+9*M.cos(i))*s,b-(33+9*M.sin(i))*s,a-(12+o.arm*1)*s,b-(40+o.arm*13)*s,3*s); seg(g,m0(),a-(12+o.arm)*s,b-(41+o.arm*13)*s,a-(12+o.arm)*s,b-(43+o.arm*13)*s,4.6*s); for (i=0; i<3; i++) seg(g,m[i&1?4:6],a-(13.4+o.arm)*s,b-(36+i*2.4+o.arm*12)*s,a-(10+o.arm)*s,b-(37.4+i*2.4+o.arm*12)*s,s);}
    for (i=0; i<5; i++) if (i!==3) seg(g,m[i&1?4:6],a-(4-i*0.4)*s,b-(19+i*3.8)*s,a+(3.4+i*0.7)*s,b-(21.4+i*3.6)*s,(i===2?1.5:1)*s);
    if (s>0.28) {seg(g,m[6],hx-4.4*s,hy+1.4*s,hx+3.4*s,hy-1.2*s,0.8*s); seg(g,m[4],hx-4*s,hy+2.8*s,hx+3*s,hy+1.6*s,0.6*s); for (i=-3; i<4; i++) fill(g,m[6],hx+(o.tall?4:3.2)*s-M.abs(i)*0.2*s,hy-i*s,M.max(0.5,1.1*s),s);}      // the strings of the mask, and its rim
    y=HUES[1]; seg(g,y[3],a-3.4*s,b-40*s,a+4*s,b-39.6*s,2.8*s); tail(g,a+1.5*s,b-39*s,s,26,4,[y[4],y[4],y[3]],0,t,o.tall?0.15:0.5);
 }
  // the two of you. lame 1: his bad leg drags and he sinks to one side at every second step. 0: one animal
  function both(g,X,Yy,s,t,eat,lame) {
    var i,m=tones(),q=M.sin(t),a=X+6*s,b=Yy+(1+q)*lame*1.6*s; him(g,a,Yy,s,t+PI*(1-lame),{lame:lame,eat:eat,hold:1}); you(g,X-7*s,Yy,s,t,eat,false); if (eat>0.5) return;
    seg(g,m[0],a-3*s,b-35*s,X-9*s,Yy-27.6*s,3.4*s); seg(g,m[0],X-9*s,Yy-27.6*s,X-14*s,Yy-22*s,2.8*s); for (i=0; i<4; i++) seg(g,m[i&1?4:6],a-(4+i*3.2)*s,b-(36.4-i*1.9)*s,a-(5.4+i*3.2)*s,b-(33-i*1.9)*s,0.9*s);      // his arm over you
 }
  // the door from near, when it is shut: the light is a slit, w half as wide as it is; bar 0..1 how far his crutch has come across it. He is at the foot of it, y how far he has come up
  function slit(g,q,fy) {
    var m=tones(),y,w,b=R.Grit.beat()%3,i,Y=fy-96,x; fill(g,m[0],0,0,180,R.Engine.H); for (y=M.max(0,fy-250); y<fy+70; y++) {w=q.w*(1-0.1*h(y,b,71)); i=K.st(y+b*41,y>>3); for (x=-1; x<2; x+=2) {if (i>0.35) fill(g,m[2],90+x*(w+3+9*i),y,x*4||1,1); if (h(y,b,x+75)>0.4) fill(g,m[1],90+x*(w+16+40*h(y>>1,b,72)),y,6,1); if (h(y>>2,3,x+73)>0.9) fill(g,m[2],x>0?96+w:14,y,70-w,0.5);} fill(g,m[6],90-w,y,w*2,1); if (i>0.7) fill(g,m[5],90-w,y,w,1); fill(g,m[4],90-w-1,y,1,1); fill(g,m[4],90+w,y,1,1);}
    x=90+34*q.bar-(1-q.bar)*150; Y+=q.j||0; seg(g,m[0],x-90,Y,x,Y-5,11); for (i=0; i<6; i++) seg(g,m[i&1?4:6],x-78+i*13,Y-5,x-73+i*13,Y+3.6,1.6); seg(g,m[0],x,Y-23,x+3,Y+13,15); seg(g,m[4],x-6,Y-26,x-4,Y+12,1); for (i=0; i<5; i++) seg(g,m[i%3?5:6],x-4,Y-20+i*7,x+8,Y-23+i*7,2);
    if (q.y>0) him(g,90+q.x,fy+176-q.y*96,2.3,q.t||0,{arm:q.arm,noleg:1}); for (i=0; i<q.dust.length; i++) {b=q.dust[i]; fill(g,m[i&1?4:6],b[0],fy-150+b[1],1.5,1.5+(i&1));}
 }

  // ------------------------ his face under the sheet, from near, with the last of the light on it. n: half the width of the light, look: where his eyes go, lid 0..1, grip 0..1 his fingers at the hem
  function face(g,n,q,fy) {
    var X,Yy,u,v,r,c,s,m,k=68,kv=116,cy=(fy-58)*2,e,i,w,t=R.Engine.time||0,edge,f=face.r,hem=0.6; fill(g,INK,0,0,180,R.Engine.H); g.imageSmoothingEnabled=false; if (f&&f.q===q&&t>=f.t&&t-f.t<0.075) {g.drawImage(cv,f.x,f.y,f.w,f.h,f.x/Z,f.y/Z,f.w/Z,f.h/Z); return;} wet(); m=MM;      // painted anew thirteen times a second
    for (Yy=M.round(cy)-216; Yy<cy+250; Yy+=2) for (X=16; X<344; X+=2) {
      u=(X-180)/k; v=(Yy-cy)/kv; s=along(X+bt,Yy); r=M.sqrt(u*u+v*v*(v>0?1+0.5*u*u:0.9)); edge=M.abs(X-180+(Yy-cy)*0.12-q.lx)-n*2+(s-0.5)*30; c = -1; e=hem+0.07*M.sin(u*3+1)+0.02*M.sin(u*11+t*0.8);
      if (v>e) {      // linen, up to the chin: three folds that run down from it
        if (M.abs(u)>1.5+(s-0.5)*0.9-(v-e)*0.2) continue; i=M.abs(u+0.1-(v-e)*0.5); w=M.abs(u-0.55-(v-e)*0.7); w=M.min(i,w,M.abs(u+0.75+(v-e)*0.5)); c=v<e+0.035?(s>0.3?0:3):v<e+0.1?6:w<0.05*(1.5-v+e)?3:w<0.16?5:6; if (edge>=0) c=c>4?(s>0.8?2:s>0.55?1:0):0; else if (s>0.86) c=4;
     } else if (r<1+(s-0.5)*0.14) {      // the mask: long, level slits with nothing in them. No nose, no mouth
        i=u*0.75+v*0.3+(s-0.5)*0.55; c=i>0.62?4:i>0.3?5:6; w=M.abs(M.abs(u)-0.42); i=v+0.02+(u<0?0.01:0); if (w<0.3+(s-0.5)*0.06&&M.abs(i)<0.032*(1-q.lid)+0.008) c=0; else if (w<0.27&&i<0&&i > -0.1) c=s>0.6?3:c>5?5:4; else if (M.abs(u+0.2-v*0.35-0.05*M.sin(v*19))<0.008&&v<-0.25) c=2;
        if (edge>=0) c=c<3?0:r>0.9&&u>-0.2&&s>0.4?3:s>0.74?2:s>0.5?1:0;
     }
      if (c>=0) {c=B32[m[c]]; dot(X,Yy,c); dot(X+1,Yy,c); dot(X,Yy+1,c); dot(X+1,Yy+1,c);}
   }
    if (q.grip>0) for (i=0; i<2; i++) for (r=0; r<52*q.grip; r++) for (w = -8; w<9; w++) {X=196+i*21+w+r*0.2; Yy=cy+kv*hem+34-r+i*5+(i===q.fin%2 ? -7*q.tap:0); if (r>44*q.grip&&M.abs(w)>11-(r-44*q.grip)) continue; s=along(X+bt,Yy | 0); edge=M.abs(X-180+(Yy-cy)*0.12-q.lx)-n*2+(s-0.5)*26; dot(X,Yy,B32[m[w>6||w < -6||r>52*q.grip-2?0:M.abs((r+w*0.5)%13)<4?(edge<0?6:2):s>0.8?1:0]]);}      // two of his fingers, in their strips
    face.r={q:q,t:t,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}; lay(g);
  }

  // ======================== what hangs on the stage
  function hang(S,d) {
    var st=S.st,o=S.o,Q=S.fd = {d:d,X:function (u) {return S.mid+d*u;},C:[],back:[],front:[],cr:null,t:0,n:0,held:null}; function gone() {return S.o!==o||S.fd!==Q;}
    Q.b=function (g,ox,fy) {if (gone()) {if (st.behind===Q.b) st.behind=null; return;} Q.back.forEach(function (f) {f(g,ox,fy);}); if (Q.cr&&!Q.cr.top) crutch(g,Q.cr.x-ox,fy+Q.cr.y,Q.cr.a);};
    Q.f=function (g,ox,fy) {if (gone()) {if (st.front===Q.f) st.front=null; return;} if (Q.cr&&Q.cr.top) crutch(g,Q.cr.x-ox,fy+Q.cr.y,Q.cr.a); Q.C.forEach(function (c) {c.draw(g,ox,fy);}); Q.front.forEach(function (f) {f(g,ox,fy);});};
    Q.e=function (dt) {if (gone()) {if (st.each===Q.e) st.each=null; return;} Q.t+=dt; R.Grit.rush.k=0; if (Q.step) Q.step(dt); Q.C.forEach(function (c) {c.step(dt);});}; st.behind=Q.b; st.front=Q.f; st.each=Q.e; return Q;
 }
  // a scrap that was still on the line
  function scrap(Q,x,sd) {if (Q.C.length>3) Q.C.shift(); var c=new Cloth({x:x,y:-150,w:7,l:20,nu:3,nv:6,sd:sd,W:16,L:40,n:1.6,slack:1,grav:60,wind:20*M.sin(sd*3),rag:0.2}); Q.C.push(c); return c;}
  function bolt(S,k) {sfx('lock',0.5); sfx('door_burst',0.45,0.6); sfx('big_bell',0.6,0.5); S.kit.shake(3); tw(S.o,'door',k,0.7,'out'); buzz([25]);}

  function* kneel(S) {
    var k=S.kit,P=S.P,V=S.V,o=S.o,d=V.x>=P.x?1 : -1,Q,n,dead=o.end!=='door',t,a,b,n0; ST.set('',0); k.reset(); P.y=V.y=0; P.airborne=V.airborne=false; P.hurt=V.hurt=0; P.alpha=V.alpha=1; Q=hang(S,d); Q.dead=dead; a=S.fyLast; if (a==='F') {V.swath=V.noprop=true; Q.sw=b={on:1,u:1,sd:6,m:1,low:0}; k.play(V,'fd_under',0.3,0,0); Q.front.push(function (g,ox,fy) {if (!(b.gone>=1)) shroud(g,V,b,ox,fy);});} S.st.top='p';
    o.bare=1; o.wrap=o.rip=null; o.veilT=0; o.leanT=0; tw(o,'lean',0,1.2); o.swing=1; if (o.bed) o.bed.v=d*40; o.way=S.mid+d*8;
    if (!Q.sw&&V.clip!=='slam'&&V.clip!=='fy_board'&&V.clip!=='fy_topple'&&V.clip!=='fi_sink') {      // he won the blow and stands. Then the light lies on you, not on him: he starts for the door, and the crutch slips on a wet sheet
      cam(S,1.15,S.mid+d*10,6); if (S.fyTold!==o) {bolt(S,dead?0.75:1); S.fyTold=o;} V.flip=d<0; k.play(V,'stand',0.1); yield 0.3; V.flip=d>0; k.play(V,'fi_limp'); a=V.x-d*18; k.go(V,a,0.34,k.eIn); sfx('clank',0.5,0.8); yield 0.2; ward('heap',S,a-d*4,17); sfx('curtain',1.5,1); yield 0.13; k.play(V,'fy_topple',0.36,0,3); k.go(V,a+d*20,0.34,k.eOut); sfx('whoosh_s',0.7,0.6); yield 0.3; thud(S,V.x,0.7); slapSnd(0.7,0.8); yield 0.14;
   } else {k.play(P,'stand',0.3); yield 0.15;}
    a=V.x+d * -14; Q.cr = {x:a,y:-12,a:d>0?0.06:PI-0.06}; tw(Q.cr,'x',Q.X(-1),0.5,'out'); tw(Q.cr,'y',-1.6,0.3,'in'); sfx('step',1.2,0.5);      // it slides away from him, towards the light
    if (S.fyTold!==o) {bolt(S,dead?0.75:1); S.fyTold=o; yield 0.2;} else if (dead) tw(o,'door',0.75,0.8);
    k.play(P,'walk'); t=cl(M.abs(P.x-Q.X(-28))/110,0.2,0.8); P.flip=Q.X(-28)<P.x; k.go(P,Q.X(-28),t,k.eLin); n0=n=Q.X(Q.sw?34:47); V.flip=n<V.x; if (!Q.sw) k.play(V,'nd_crawl'); a=cl(M.abs(V.x-n)/60,0.3,0.9); k.go(V,n,a,k.eLin); t=M.max(t,a); cam(S,1.3,Q.X(20),4);
    o.sheets=0; n=ward('up')||0; a=0; while (n>0||a<t) {if (n>0) {n--; ward('tear',S,Q.X(-60+h(n,1,77)*120),'fall',n & 1?1 : -1); slapSnd(0.7+h(n,2,77)*0.3,0.45);} yield 0.11; a+=0.11; if (M.abs(P.x-Q.X(-28))<1&&P.clip==='walk') {P.flip=d<0; k.play(P,'stand',0.3);}}
    k.halt(P); P.x=P.px=Q.X(-28); P.flip=d<0; k.play(P,'stand',0.3); k.halt(V); V.x=V.px=n0; V.flip=d>0; if (dead) slapSnd(0.5,0.6); if (!Q.sw) {V.swath=V.noprop=false; k.play(V,dead?'fd_dead':'fd_reach');} sfx('plash',0.7,0.5); sfx('hunt_breath',0.6,0.6);
    a=S.fyLast; if (a==='G') {sfx('curtain',0.4,0.8); b={k:0}; tw(b,'k',1,0.3,'out'); Q.back.push(function (g,ox,fy) {mound(g,Q.X(74)-ox,fy-9,54,50*b.k,2); mound(g,Q.X(58)-ox,fy-3,50,27*b.k,3); mound(g,Q.X(-34)-ox,fy-8,40,15*b.k,5);});}      // he is as you left him: on bare boards, in the ruins of the whole wall, or still under his sheet, on his knees
    cam(S,1.75,Q.X(26),5); for (n=0; n<3; n++) {k.go(V,V.x-d*(dead?0.5:2),0.14,k.eOut); sfx('curtain',1.1+n*0.1,0.3); yield 0.27;} Q.crept=0;      // near: the hand, a finger at a time
 }
  function mound(g,x,y,w,t,sd) {var p=[],i,j,u,v; for (j=0; j<=4; j++) for (i=0; i<=10; i++) {u=i/5-1; v=j/4; p.push(x+u*w*(0.75+0.25*v),y-t*M.sqrt(1-u*u*0.96)*(0.8+0.18*M.sin(i*1.1+sd))*(1-v));} linen(g,p,10,4,{sd:sd,W:w*2,L:60});}
  // while you think: a drop, a scrap that lets go, the crutch rolls a little, he drags himself a finger nearer, you look round at the door
  function wait(S,dt) {
    var Q=S.fd,k=S.kit,P=S.P,V=S.V,n; if (!Q) return; Q.w=(Q.w||0)+dt; if (Q.w<0.45) return; Q.w=0; n=Q.n++; if (n===3) cam(S,1.35,Q.X(12),4);
    if (n % 6===0) {scrap(Q,Q.X([8,-20,30,-2][(n/6 | 0) % 4]),3+n); sfx('curtain',1.2,0.2);}
    if (n % 6===1) {S.st.fx.burst('shard',Q.X(10+n % 5*4),-1,4,{dir:-PI/2,spread:1.6,speed:0.7,colors:[HUES[0][5],HUES[0][6]]}); sfx('plash',1.6,0.3);}
    if (Q.sw&&n%3===1) k.play(V,'fd_under',0.9,0,n%2?2:1); if (n % 6===2) {sfx('hunt_breath',0.62,0.5); if (!Q.sw&&!Q.dead&&Q.crept!==3) {Q.crept++; k.go(V,V.x-Q.d*1.6,0.4,k.eIO); sfx('curtain',0.8,0.25);}}
    if (n % 6===3) {P.flip=Q.d>0; k.play(P,'stand',0.3);}                                    // the door is over there
    if (n % 6===4) {P.flip=Q.d<0; k.play(P,'stand',0.3); sfx('step',0.9,0.2);}
    if (n % 6===5&&Q.cr) {tw(Q.cr,'x',Q.cr.x+(n % 12>6?1.5 : -1.5),0.3); sfx('step',1.6,0.14);}
 }
  // the sheet comes off him before you do anything
  function bare(Q,S) {if (!Q.sw) return; var V=S.V; tw(Q.sw,'gone',1,0.35,'in'); V.swath=V.noprop=false; S.kit.play(V,'fd_reach',0.4,0,1); S.kit.go(V,Q.X(47),0.4,S.kit.eIO); sfx('curtain',0.8,0.7); Q.sw=null;}
  // the walk to the door, drawn by f
  function walker(Q,x,f) {var w=Q.who = {s:1,t:0,eat:0,x:x,on:1}; Q.back.push(function (g,ox,fy) {if (!w.on) return; var p=at(w.x,w.s,ox,fy); f(g,p[0],p[1],w.s,w);}); return w;}

  function* broke(S) {
    var k=S.kit,P=S.P,V=S.V,o=S.o,Q=S.fd||hang(S,V.x>=P.x?1 : -1),d=Q.d,w,b = {on:0,w:22,bar:0,j:0,y:0,x:26,arm:0,t:0,dust:[]},i,n;
    if (!Q.cr) Q.cr = {x:Q.X(-1),y:-1.6,a:d>0?0.06:PI-0.06}; bare(Q,S); k.play(P,'walk'); k.go(P,Q.X(-16),0.4,k.eLin); cam(S,1.5,Q.X(14),3); yield 0.4; k.play(P,'fd_take',0.9,0,1); k.play(V,Q.dead?'fd_reach':'fd_after',1,0,1); yield 0.5; sfx('clank',1.1,0.5); buzz([15]);
    Q.cr.top=true; tw(Q.cr,'a',PI/2+d*0.12,0.6); tw(Q.cr,'x',Q.X(-5),0.6); k.play(P,'fd_take',0.7,2,3); sfx('step',1,0.6); k.play(V,'fd_after',0.4,0,1); yield 0.6; pass(Q.C,P.x,3); yield 0.16; k.play(V,'fd_after',0.6,2,2); sfx('plash',0.6,0.6); yield 0.15;      // his hand falls; a last sheet comes down past you
    P.hidden=true; Q.cr=null; w=walker(Q,Q.X(-14),function (g,X,Yy,s,w) {you(g,X,Yy,s,w.t,w.eat,true);}); cam(S,1.3,S.mid+d*6,5); ST.pour('break',S.mid,-60,2); tw(w,'s',0.23,1.7,'lin'); tw(w,'x',180,1.6,'io'); tw(w,'t',7*PI,1.7,'lin'); for (i=0; i<6; i++) {sfx('step',0.8+(i & 1)*0.1,0.8-i*0.09); yield 0.27; if (i===2) k.play(V,'fd_after',0.5,1,1); if (i===4) k.play(V,'nd_crawl');}
    tw(w,'eat',1,0.2); tw(o,'door',0,0.35,'in'); sfx('wheel_arm',0.5,0.5); yield 0.34; w.on=0; sfx('door_burst',0.6,0.9); k.shake(4); buzz([40]); yield 0.1;
    // from near: what is left is a slit, and then it is cut in two
    P.hidden=V.hidden=true; ST.set('break',1); cut(S,1,S.mid); b.on=1; Q.front.push(function (g,ox,fy) {if (b.on) slit(g,b,fy);}); tw(b,'w',12,0.3,'out'); yield 0.3; tw(b,'bar',1,0.13,'in'); sfx('string',0.6,0.5); yield 0.13; sfx('lock',0.6,1); sfx('clank',0.5,1); sfx('clang',0.45,0.8); k.shake(5); k.kick(4,0); buzz([60]); b.j=-3; tw(b,'j',0,0.16); yield 0.3;
    tw(b,'y',1,0.9,'out'); tw(b,'t',5,0.9); tw(b,'x',5,0.9); sfx('curtain',0.6,0.5); sfx('hunt_breath',0.6,0.7); yield 0.4; sfx('step',0.5,0.4); yield 0.42;      // he comes up out of the dark, along it
    for (i=0; i<3; i++) {tw(b,'arm',1,0.2,'out'); tw(b,'t',5.6+i*0.3,0.2); yield 0.24; tw(b,'arm',0.15,0.06,'in'); yield 0.06; sfx('stone',0.7-i*0.06,1); sfx('shove',0.5,0.7); sfx('clank',0.7,0.4); k.shake(4-i*0.6); b.w=22-i*3; b.j = -4+i; tw(b,'j',0,0.14); for (n=0; n<9; n++) {w=[60+60*M.random(),M.random()*30]; b.dust.push(w); tw(w,1,170+60*M.random(),0.8+M.random()*0.5,'in');} yield 0.08; tw(b,'w',12-i,0.12,'in'); yield 0.24;}      // each time it gives a little, and shuts
    tw(b,'y',0.85,1.2); tw(b,'arm',0.7,0.5); tw(b,'t',7,1.2); sfx('hunt_breath',0.55,0.6); yield 0.6; Q.step=function () {if (Q.t-(Q.k0||0)>1.5) {Q.k0=Q.t; tw(b,'arm',0.95,0.3,'out'); Q.k1=Q.t+0.4;} if (Q.k1&&Q.t>Q.k1) {Q.k1=0; tw(b,'arm',0.6,0.08,'in'); b.w=12; tw(b,'w',10,0.2); sfx('stone',0.5,0.3);}}; yield 0.7;      // by now he only leans on it
 }

  function* letup(S) {
    var k=S.kit,P=S.P,V=S.V,o=S.o,Q=S.fd||hang(S,V.x>=P.x?1 : -1),d=Q.d,w,i,l = {me:1};
    bare(Q,S); k.play(P,'walk'); k.go(P,Q.X(14),0.62,k.eLin); cam(S,1.5,Q.X(24),3); sfx('step',0.8); yield 0.32; sfx('step',0.9); yield 0.3; k.play(P,'fd_tuck',0.4,0,1); k.play(V,'fd_reach',0.4,4,5); yield 0.4; sfx('lock',1.5,0.3); buzz([12]);      // hand in hand
    S.st.top='r'; k.play(P,'fd_under',0.4,0,0); k.play(V,'fd_under',0.4,0,0); k.go(P,Q.X(22),0.3,k.eIO); k.go(V,Q.X(40),0.4,k.eIO); yield 0.45; sfx('hunt_breath',0.8,0.6); k.play(P,'fd_under',0.02,1,1); k.play(V,'fd_under',0.02,1,1); sfx('resist',0.8,0.5); yield 0.34; k.play(P,'fd_under',0.02,2,2); k.play(V,'fd_under',0.02,2,2); sfx('step',0.45,0.8); k.shake(1.4); k.puff(V.x,0,false); yield 0.36;      // once, and back
    k.play(P,'fd_under',0.5,3,4); k.play(V,'fd_under',0.5,3,4); k.go(V,Q.X(37),0.4,k.eIO); sfx('yank',0.6,0.5); yield 0.62; 
    pass(Q.C,Q.X(30),5); yield 0.31; P.hidden=V.hidden=true; cam(S,1.4,S.mid+d*5,5); w=walker(Q,Q.X(26),function (g,X,Yy,s,w) {both(g,X,Yy,s,w.t,w.eat,l.me);}); tw(w,'s',0.74,1.7,'lin'); tw(w,'t',4*PI,1.7,'lin'); tw(w,'x',180,3.6); tw(o,'door',1,0.8);
    for (i=0; i<4; i++) {sfx('stone',0.9,0.5); yield 0.16; sfx('curtain',0.7,0.3); sfx('step',0.5,0.5); k.shake(0.8); yield 0.265;}                         // knock, drag. His crutch stays where it lies
    tw(l,'me',0,0.8); ST.pour('letup',180,-76,2.2); sfx('big_bell',1,0.4); tw(w,'s',0.23,2.7,'lin'); tw(w,'t',11*PI,2.7,'lin'); cam(S,1.2,S.mid,0.8); for (i=0; i<7; i++) {sfx('step',0.72+(i & 1)*0.12,0.8-i*0.07); yield 0.385;}      // and then nobody limps
    tw(w,'eat',1,0.8,'in'); tw(w,'s',0.2,0.8); tw(w,'t',13*PI,0.8,'lin'); sfx('step',0.8,0.2); yield 0.5; sfx('gust',0.7,0.5); yield 0.4; w.on=0; ST.set('letup',1); scrap(Q,S.mid-16,4); Q.step=function () {if (Q.t-(Q.k0||0)>1.7) {Q.k0=Q.t; Q.n++; scrap(Q,S.mid-30+17*(Q.n % 4),Q.n+5); sfx('curtain',0.8,0.14);}}; yield 0.9;      // the wind comes in, that is all that moves
 }

  function* betray(S) {
    var k=S.kit,P=S.P,V=S.V,o=S.o,Q=S.fd||hang(S,V.x>=P.x?1 : -1),d=Q.d,w = {on:0,u:0,sd:6,m:0,low:0},q = {lx:0,lid:0.1,grip:0,fin:1,tap:0},n = {w:44,on:0},c,fig,i;
    bare(Q,S); k.play(P,'walk'); k.go(P,Q.X(8),0.6,k.eLin); cam(S,1.35,Q.X(20),3); yield 0.5; k.play(P,'fy_haul',0.2); P.flip=d>0; Q.C.push(c=new Cloth({x:P.x-24,y:-130,w:54,l:34,nu:10,nv:6,sd:6,W:110,L:60,n:5,vx:0,vy:90,slack:1,grav:200})); sfx('curtain_fall',0.8,0.5); sfx('curtain',0.6,0.7); yield 0.34;      // the last clean one, from the line
    P.flip=d<0; k.play(P,'fy_throw',0.3); for (i=0; i<c.p.length; i+=2) {c.q[i]=c.p[i]-d*1.6; c.q[i+1]=c.p[i+1]+1.7;} sfx('whoosh_s',0.5,0.5); yield 0.34; c.on=false; w.from=c.p; w.on=1; Q.front.push(function (g,ox,fy) {if (w.on) shroud(g,V,w,ox,fy);}); tw(w,'u',1,0.75,'io'); yield 0.75; slapSnd(0.6,0.4); k.play(V,'fd_dead'); w.m=1;
    k.play(P,'fd_tuck',0.8,0,2); k.go(P,Q.X(17),0.4,k.eIO); cam(S,1.7,Q.X(26),3); yield 0.4; sfx('curtain',1.1,0.4); yield 0.4; sfx('curtain',1.2,0.3); k.play(P,'fd_tuck',0.5,3,3); sfx('hunt_breath',1.2,0.3); yield 0.9;      // tucked in, up to the chin. Hush. I will be back
    k.play(P,'stand',0.3); yield 0.3; P.flip=d>0; ST.pour('betray',Q.X(40),-10,1.8); yield 0.15; pass(Q.C,P.x,4); yield 0.3; P.hidden=true; Q.cr=null; cam(S,1.15,S.mid+d*8,5); fig=walker(Q,Q.X(12),function (g,X,Yy,s,w) {you(g,X,Yy,s,w.t,w.eat,false);}); tw(fig,'s',0.3,1.5,'lin'); tw(fig,'x',180,1.4); tw(fig,'t',5*PI,1.5,'lin'); for (i=0; i<5; i++) {sfx('step',0.8+(i & 1)*0.1,0.7-i*0.08); yield 0.3;}
    // his face. What he sees of you is the light
    n.on=1; w.on=0; ST.set('betray',1); Q.front.push(function (g,ox,fy) {if (n.on) face(g,n.w,q,fy);}); cut(S,1,S.mid); for (i=0; i<3; i++) {sfx('step',0.9,0.3-i*0.08); yield 0.26;} tw(q,'grip',1,0.4,'out'); sfx('wheel_arm',0.4,0.4); tw(n,'w',15,1.1,'io'); yield 0.6; tw(q,'lid',1,0.08); yield 0.1; tw(q,'lid',0.05,0.14); yield 0.5; tw(n,'w',4.5,0.8,'io'); tw(q,'lx',34,1); sfx('hunt_breath',0.7,0.5); yield 0.9;
    o.door=0; o.dusk=1; sfx('lock',0.6,0.6); sfx('door_burst',0.4,0.4); tw(n,'w',2.6,0.12); buzz([20]); yield 0.6; Q.k0=Q.t;
    Q.step=function () {var t=Q.t-Q.k0,i; if (t>(Q.gap||1.1)) {Q.k0=Q.t; i=Q.n++ % 4; Q.gap=0.8+0.5*i; if (i===0) {q.fin=1+Q.n % 3; tw(q,'tap',1,0.12);} else tw(q,'tap',0,0.12); if (i===2) q.lid=1; if (i===1) sfx('step',0.5,0.05);} if (q.lid>0.1) q.lid=M.max(0.05,q.lid-0.07);};      // was that a step?
    yield 1;
 }
  F.on('fever',{kneel:kneel,wait:wait,break:broke,letup:letup,betray:betray});
})(globalThis.RIVAL=globalThis.RIVAL || {});
