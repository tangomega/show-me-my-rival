// SHOW ME MY RIVAL - the cruel chapter of the demo: he starts as you. Black, bone and one red.
// Everything is drawn into one picture of palette indices (180 wide, as high as the screen) and put down once a frame.
(function (R) {
  'use strict';
  var M = Math, C = {}, FPS = 30;

  function pic(w, h) { return { w: w, h: h, d: new Uint8Array(w * h), x: 0, y: 0, D: 1 }; }
  function box(b, x, y, w, h, c) {
    var D = b.D, a = M.max(0, M.round((x - b.x) * D)), e = M.min(b.w, M.round((x + w - b.x) * D)), t = M.max(0, M.round((y - b.y) * D)), u = M.min(b.h, M.round((y + h - b.y) * D)), X, Y;
    for (Y = t; Y < u; Y++) for (X = a; X < e; X++) b.d[Y * b.w + X] = c;
  }
  function poly(b, q, c) {
    var D = b.D, n = q.length, lo = 1e9, hi = -1e9, i, j, X, Y, y, xs, k, v;
    for (i = 1; i < n; i += 2) { lo = M.min(lo, q[i]); hi = M.max(hi, q[i]); }
    for (Y = M.max(0, M.floor((lo - b.y) * D)); Y < M.min(b.h, M.ceil((hi - b.y) * D)); Y++) {
      y = (Y + 0.5) / D + b.y; xs = [];
      for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y)) xs.push(q[i] + (y - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i]));
      xs.sort(function (a, e) { return a - e; });
      for (i = 0; i + 1 < xs.length; i += 2) for (X = M.max(0, M.ceil((xs[i] - b.x) * D - 0.5)); X < M.min(b.w, M.ceil((xs[i + 1] - b.x) * D - 0.5)); X++) {
        k = Y * b.w + X; v = typeof c === 'function' ? c(b.d[k], (X + 0.5) / D + b.x, y) : c; if (v) b.d[k] = v;
      }
    }
  }
  function ell(b, x, y, rx, ry, c) {
    var D = b.D, X, Y, u, v, k, q;
    for (Y = M.max(0, M.floor((y - ry - b.y) * D)); Y < M.min(b.h, M.ceil((y + ry - b.y) * D)); Y++) for (X = M.max(0, M.floor((x - rx - b.x) * D)); X < M.min(b.w, M.ceil((x + rx - b.x) * D)); X++) {
      u = ((X + 0.5) / D + b.x - x) / rx; v = ((Y + 0.5) / D + b.y - y) / ry;
      if (u * u + v * v <= 1) { k = Y * b.w + X; q = typeof c === 'function' ? c(b.d[k], u, v) : c; if (q) b.d[k] = q; }
    }
  }

  // the bodies of the game, on our own clock and grid: the lens and the engine's clock stand aside for one step
  var LENS = { look: {}, sw: 180, state: function () { return LENS; } }, ENG = { frame: 1e6, real: 0, thrift: 0 };
  function actor(who, clip, x, flip) { var d = R.Art.anim(who, clip); return { who: who, clip: clip, def: d, t: 0, f0: 0, f1: d.n - 1, seg: 0, rate: 1, pre: 0, x: x, y: 0, flip: flip, hurt: 0, mask: null, white: 0, alpha: 1, vx: 0 }; }
  function play(a, clip) { var d = R.Art.anim(a.who, clip); a.clip = clip; a.def = d; a.t = 0; a.f0 = 0; a.f1 = d.n - 1; }
  function step(a, dt, ck, D) {
    var L = R.Lens7, E = R.Engine; LENS.sw = 180 / (D || 1); ENG.frame++; ENG.real = ck; a.t += dt * 1000;
    try { R.Lens7 = LENS; R.Engine = ENG; R.Rig7.advance(a, ck); } finally { R.Lens7 = L; R.Engine = E; }
  }
  // poses of our own. Neither the game's bodies nor its poses are changed
  function clip(name, pose, fast) {
    var G = R.Rig7; if (G.POSE.player[name]) return;
    G.clip(name, [1000], { loop: true, quiet: true, fast: fast || 0.05 });
    G.POSE.rival[name] = G.POSE.player[name] = [pose];
  }
  function text(s, x, y, c) { TX.push([s, x, y, c]); }          // the game's own letters, put on top of the picture. x is the middle
  var TX = [];

  C.FPS = FPS; C.pic = pic; C.box = box; C.poly = poly; C.ell = ell; C.actor = actor; C.play = play; C.step = step; C.clip = clip; C.text = text; C.texts = TX;
  R.CruelDemo = C;
})(globalThis.RIVAL = globalThis.RIVAL || {});
(function (R) {
'use strict';
const C=R.CruelDemo;
// HIM, in the dark. A body of our own, not the rig's: every joint is given, every frame is a new drawing, and the outline never holds still.
const {box,poly}=C;const P=R.Pal.R7,B=P.bone,M=Math,RED=P.cloth;
const h=(i,s)=>{const v=M.sin(i*127.1+s*311.7)*43758.5453;return v-M.floor(v);};
// tones: in the light, at its edge, in the dark
const SKIN=[B[4],B[2],P.stone[3]],SHADE=[B[2],B[1],B[0]],FAR=[B[1],P.stone[3],P.stone[2]];
function lamp(L){const f=(x,y)=>{if(!L.on)return 2;const u=(x-L.x)/L.r,v=(y-L.y)/(L.r*(L.sq||1)),q=u*u+v*v;return q<1?0:q<1.75?1:2;};f.L=L;return f;}
function cap(b,x0,y0,r0,x1,y1,r1,m,li,o){const D=b.D,dx=x1-x0,dy=y1-y0,q=dx*dx+dy*dy||1,r=M.max(r0,r1)+1.2;
 const X0=M.max(0,M.floor((M.min(x0,x1)-r-b.x)*D)),X1=M.min(b.w-1,M.ceil((M.max(x0,x1)+r-b.x)*D)),Y0=M.max(0,M.floor((M.min(y0,y1)-r-b.y)*D)),Y1=M.min(b.h-1,M.ceil((M.max(y0,y1)+r-b.y)*D));
 for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const x=(X+.5)/D+b.x,y=(Y+.5)/D+b.y;let t=((x-x0)*dx+(y-y0)*dy)/q;t=t<0?0:t>1?1:t;const ex=x-x0-dx*t,ey=y-y0-dy*t,d=M.sqrt(ex*ex+ey*ey),w=r0+(r1-r0)*t;
  if(d<=w){const s=(ex*.5+ey*.85)/w>.35&&w>1.6;b.d[Y*b.w+X]=(s?o.sh:m)[li(x,y)];}else if(o.ink&&d<=w+1/D*1.01&&!(o.soft&&(m.includes(b.d[Y*b.w+X])||o.sh.includes(b.d[Y*b.w+X]))))b.d[Y*b.w+X]=1;}}
function ik(a,c,l0,l1,side){let dx=c[0]-a[0],dy=c[1]-a[1],d=M.hypot(dx,dy)||.01;if(d>l0+l1-.2){const k=(l0+l1-.2)/d;c=[a[0]+dx*k,a[1]+dy*k];dx*=k;dy*=k;d=l0+l1-.2;}const p=(d*d+l0*l0-l1*l1)/(2*d),q=M.sqrt(M.max(0,l0*l0-p*p));return[[a[0]+dx/d*p-side*dy/d*q,a[1]+dy/d*p+side*dx/d*q],c];}
// The edge of him: how far it is out of place, in eight drawings. It crawls even while he stands still.
const EDGE=[];for(let i=0;i<8;i++){EDGE[i]=new Float32Array(64);for(let j=0;j<64;j++)EDGE[i][j]=(h(j+3,i+11)-.5)*.7;}let NOW=EDGE[0];
// one piece of skin from many round pieces [x,y,r, x,y,r ...]: ink round the whole, no seams at the joints, and light only on the side that looks at the lamp
function flesh(b,q,m,sh,li,o){o=o||{};const D=b.D,W=b.w,d=b.d,L=li.L,gx=L?L.x:q[0]-30,gy=L?L.y:q[1]+40,nn=q.length/3-1,low=o.low===undefined?.12:o.low;
 for(let pass=o.bare?1:0;pass<2;pass++)for(let n=0;n<nn;n++){const i=n*3,x0=q[i],y0=q[i+1],r0=q[i+2],x1=q[i+3],y1=q[i+4],r1=q[i+5];if(r0<0||r1<0)continue;const dx=x1-x0,dy=y1-y0,qq=dx*dx+dy*dy||1,add=pass?0:1.05/D,r=M.max(r0,r1)+1.6;
  let lx=gx-(x0+x1)/2,ly=gy-(y0+y1)/2;const ll=M.hypot(lx,ly)||1;lx/=ll;ly/=ll;
  const X0=M.max(0,M.floor((M.min(x0,x1)-r-b.x)*D)),X1=M.min(W-1,M.ceil((M.max(x0,x1)+r-b.x)*D)),Y0=M.max(0,M.floor((M.min(y0,y1)-r-b.y)*D)),Y1=M.min(b.h-1,M.ceil((M.max(y0,y1)+r-b.y)*D));
  for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const x=(X+.5)/D+b.x,y=(Y+.5)/D+b.y;let t=((x-x0)*dx+(y-y0)*dy)/qq;t=t<0?0:t>1?1:t;const ex=x-x0-dx*t,ey=y-y0-dy*t,w=r0+(r1-r0)*t,e=ex*ex+ey*ey,g=w+add+(w>1?NOW[((x>>2)*5+(y>>1)*3)&63]:0);
   if(g<=0||e>g*g)continue;d[Y*W+X]=pass?((w<1.25||(ex*lx+ey*ly)/w>low?m:sh)[li(x,y)]):1;}}}
// a hand: a narrow palm and fingers with three bones each, too long, held apart. ang: where it points; curl 0..1
function hand(b,x,y,ang,curl,m,li,k){k=k||1;const c=M.cos(ang),s=M.sin(ang),fine=b.D*k>1.5,up=c<0?1:-1; // up: the side the thumb is on
 const sh=m===SKIN?SHADE:FAR,F=[];
 for(let i=0;i<4;i++){const o=i-1.5,l=[5.2,7,7.4,5.8][i]*k,a0=ang+o*.24*(1-curl*.35),bx=x+c*3.3*k-s*o*1.05*k,by=y+s*3.3*k+c*o*1.05*k,a1=a0-up*curl*.35,a2=a1+up*curl*1.5,a3=a2+up*curl*.9,p=[bx,by];
  for(const [aa,q]of[[a1,.42],[a2,.34],[a3,.28]])p.push(p[p.length-2]+M.cos(aa)*l*q,p[p.length-1]+M.sin(aa)*l*q);F.push(p);}
 const ta=ang+up*1.0,tb=ta-up*.75,tx=x+c*k+M.cos(ta)*2.6*k,ty=y+s*k+M.sin(ta)*2.6*k,T=[x+c*.6*k,y+s*.6*k,tx,ty,tx+M.cos(tb)*2.6*k,ty+M.sin(tb)*2.6*k];F.push(T);
 if(fine){for(const p of F){const q=[];for(let i=0;i<p.length;i+=2)q.push(p[i],p[i+1],i===2?.72*k:i===0?.7*k:.5*k);flesh(b,q,m,sh,li);}flesh(b,[x,y,1.1*k,x+c*3.2*k-s*.7*k,y+s*3.2*k+c*.7*k,1.45*k,x+c*3.2*k+s*.8*k,y+s*3.2*k-c*.8*k,1.3*k,x,y,1.1*k],m,sh,li,{low:-.3});}
 else{flesh(b,[x,y,1*k,x+c*2.8*k,y+s*2.8*k,1.5*k],m,m,li);for(const p of F)for(let i=0;i<p.length-2;i+=2)line(b,p[i],p[i+1],p[i+2],p[i+3],m,li);}}
function line(b,x0,y0,x1,y1,m,li){const D=b.D,n=M.max(1,M.ceil(M.max(M.abs(x1-x0),M.abs(y1-y0))*D));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,X=M.floor((x-b.x)*D),Y=M.floor((y-b.y)*D),z=D>1.5?1:0;for(let j=0;j<=z;j++)for(let q=0;q<=z;q++)if(X+q>=0&&Y+j>=0&&X+q<b.w&&Y+j<b.h)b.d[(Y+j)*b.w+X+q]=m[li(x,y)];}}
// the head: a man's, a little too long, with a face too small for it that sits too low. a: tilt (0 upright, PI hanging), open 0..1.
// When the head hangs, the face on it stays the right way up. Open, it parts from the crown down and the two halves of the face go with their sides.
function head(b,x,y,a,li,o){const D=b.D,W=b.w,c=M.cos(a),s=M.sin(a),f=o.face||-1,op=o.open||0,G=op*4.6,R0=15,turn=c<-.25?-1:1,L=li.L;let lx=L?L.x-x:-30,ly=L?L.y-y:40;const ll=M.hypot(lx,ly)||1;lx/=ll;ly/=ll;
 const X0=M.max(0,M.floor((x-R0-b.x)*D)),X1=M.min(W,(x+R0-b.x)*D),Y0=M.max(0,M.floor((y-R0-b.y)*D)),Y1=M.min(b.h,(y+R0-b.y)*D);
 const wide=v=>v<-9||v>9?-1:v<-1?5.3*M.sqrt(M.max(0,1-(v+1)*(v+1)/64)):v<4?5.3-(v+1)*.28:v<7.6?3.9-(v-4)*.36:2.6*M.sqrt(M.max(0,1-(v-7.6)*(v-7.6)/2));
 for(let Y=Y0;Y<Y1;Y++)for(let X=X0;X<X1;X++){const wx=(X+.5)/D+b.x,wy=(Y+.5)/D+b.y,dx=wx-x,dy=wy-y,u=dx*c+dy*s,v=-dx*s+dy*c,k=Y*W+X;
  const sd=u<f*.6?-1:1,g=op?G*(sd===f?.55:1.5)*M.max(0,(6.5-v)/15):0,uu=op?u-sd*g:u,w=wide(v)+NOW[((v+20)|0)&63]*.55;
  if(op&&M.abs(u-f*.6)<g){if(v>-8+g*.8&&v<7)b.d[k]=1;continue;}
  const e=M.abs(uu)-w;if(wide(v)<0||e>0){if(e<1.05/D+.02&&v>-10&&v<10&&wide(M.max(-8.9,M.min(8.9,v)))>=0)b.d[k]=1;continue;}
  const nu=uu/5.3,nv=v/8.8;let col=(nu*(lx*c+ly*s)+nv*(ly*c-lx*s)+.62*M.sqrt(M.max(0,1-nu*nu-nv*nv))>.02?SKIN:SHADE)[li(wx,wy)];
  // the face: two holes, not level, and a mouth that is a little open
  const fu=(uu-f*.7)*f,fv=v*turn,e1=(fu-1.75)/1.25,e2=(fv-1.5)/1.5,e3=(fu+1.35)/1.3,e4=(fv-1)/1.7,dn=SHADE[li(wx,wy)];
  // sockets first, sunk in, then the holes under the brow; the cheek is hollow on the far side
  if(e1*e1+e2*e2<1||e3*e3+e4*e4<1)col=dn;if(fu>1.5&&fu<3.4&&fv>3.2&&fv<6-(fu-1.5)*.7)col=dn;
  if(e1*e1<.55&&fv>.7&&fv<2-e1*.3||e3*e3<.6&&fv>-.1&&fv<1.7+e3*.4)col=1;else if(fu>-1.1&&fu<1.35&&M.abs(fv-5.4-(turn<0?0:.1))<.5)col=1;else if(turn<0&&fu>-.6&&fu<1&&fv>5.9&&fv<6.9)col=dn;
  b.d[k]=col;}}
// S: everything about where he is. p pelvis, c chest, hd head, ha tilt, H hands [x,y,angle,curl], F feet, eb elbow side, kn knee side
function thing(b,S,li,t){const k=M.floor(t*11);NOW=EDGE[k*5&7];const j=(p,i,a)=>[p[0]+(h(i,k)-.5)*(a||.9),p[1]+(h(i+50,k)-.5)*(a||.9)];
 const p=j(S.p,1),c=j(S.c,2),hd=j(S.hd,3,.7),AL=S.al||[31,33],LL=S.ll||[30,33],sh=S.shw===undefined?4:S.shw,dir=S.dir||-1;
 const dx=c[0]-p[0],dy=c[1]-p[1],L=M.hypot(dx,dy)||1,ax=dx/L,ay=dy/L,nx=-ay,ny=ax; // n: to his right on the picture when he stands
 const s0=[c[0]+nx*sh*.3,c[1]+ny*sh*.3],s1=[c[0]-nx*sh,c[1]-ny*sh],bk=-dir;let hip=null; // bk*n: his back
 const limb=(a,to,l,side,m,w,i,isHand)=>{const sm=M.min(1,l[0]/24),[e0,q]=ik(a,j(to,i,.6),l[0],l[1],side),e=j(e0,i+9,1);w*=.62+.38*sm;const SH=m===SKIN?SHADE:FAR,
   ux=e[0]-a[0],uy=e[1]-a[1],ul=M.hypot(ux,uy)||1,vx=q[0]-e[0],vy=q[1]-e[1],vl=M.hypot(vx,vy)||1;
   let ox=ux/ul-vx/vl,oy=uy/ul-vy/vl;const ol=M.hypot(ox,oy);if(ol>.2){ox/=ol;oy/=ol;}else ox=oy=0; // o: out of the bend
   const at=(z,vx_,vy_,u,off)=>[z[0]+vx_*u+ox*off,z[1]+vy_*u+oy*off];
   if(isHand){const A=at(a,ux,uy,.3,-.7),A2=at(a,ux,uy,.78,.1),E=[e[0]+ox*1.1*sm,e[1]+oy*1.1*sm],B1=at(e,vx,vy,.2,-.8*sm),B2=at(e,vx,vy,.62,0);
    flesh(b,[a[0],a[1],w*1.15,A[0],A[1],w*.95,A2[0],A2[1],w*.55,E[0],E[1],w*.72,B1[0],B1[1],w*.86,B2[0],B2[1],w*.52,q[0],q[1],w*.42],m,SH,li);hand(b,q[0],q[1],to[2],to[3]||0,m,li);}
   else{const f=to[2]===undefined?dir:to[2],A=at(a,ux,uy,.35,.3),A2=at(a,ux,uy,.84,-.2),E=[e[0]+ox*.9*sm,e[1]+oy*.9*sm],B1=at(e,vx,vy,.12,-.2),B2=at(e,vx,vy,.34,-1.5*sm),B3=at(e,vx,vy,.72,-.2);hip=[a[0],a[1],w*1.4,A[0],A[1],w*1.2];
    flesh(b,[q[0]-f*1.6,q[1],.9,q[0]+f*2.4,q[1]-.5,1,q[0]+f*7.2,q[1]+.7,.7],m,SH,li);
    flesh(b,[a[0],a[1],w*1.45,A[0],A[1],w*1.2,A2[0],A2[1],w*.62,E[0],E[1],w*.86,B1[0],B1[1],w*.66,B2[0],B2[1],w*.92,B3[0],B3[1],w*.48,q[0],q[1]-.6,w*.44],m,SH,li);}};
 if(S.F)limb(p,S.F[1],LL,S.kn[1],FAR,2.2,20);if(!S.far1front&&!S.hideA1)limb(s1,S.H[1],AL,S.eb[1],FAR,2.1,24,true);
 if(S.F)limb(p,S.F[0],LL,S.kn[0],SKIN,2.3,22);
 if(!S.hideTrunk){ // the trunk: hips, almost no belly, a cage of ribs too deep for it, and a backbone that stands out
  const z=M.min(1,L/26),arch=S.arch||0,X=(u,o)=>{const q=arch*4*u*(1-u);return[p[0]+dx*u+nx*(q+bk*o*z),p[1]+dy*u+ny*(q+bk*o*z)];},q=[];
  for(let i=0;i<7;i++){const v=X(.14+i*.145,[2.6,2.5,2.7,3.5,4.6,4.9,3.9][i]);flesh(b,[v[0],v[1],1.15,v[0]+.01,v[1],1.15],SHADE,FAR,li);}
  for(const [u,o,r]of[[-.03,0,3.6],[.1,.3,3.4],[.3,1.3,1.75],[.44,.8,2.7],[.6,-.1,4.5],[.82,0,5.1],[1,.7,4.2]]){const v=X(u,o);q.push(v[0],v[1],r*(.55+.45*z));}flesh(b,q,SKIN,SHADE,li,{low:.02});
  if(hip)flesh(b,hip,SKIN,SHADE,li,{bare:1}); // the near leg grows out of him, no joint
  const rib=[B[1],B[0],P.stone[2]];for(let i=0;i<4;i++){const u=.46+i*.115,r=[2.1,3.4,4.2,4.3][i]*z,v=X(u,-r),w=X(u+.075,.6);line(b,v[0],v[1],w[0],w[1],rib,li);}}
 if(!S.hideHead){const hx=M.sin(S.ha)*-4,hy=M.cos(S.ha)*4,tx=hd[0]+hx,ty=hd[1]+hy,mx=(c[0]+tx)/2+(S.nb||0),my=(c[1]+ty)/2;
  flesh(b,[c[0],c[1],2.9,c[0]+(mx-c[0])*.5,c[1]+(my-c[1])*.5,1.7,mx,my,1.35,tx,ty,1.7],SKIN,SHADE,li);
  head(b,hd[0],hd[1],S.ha+(h(7,k)-.5)*.07,li,{open:S.open,face:dir});}
 if(!S.hideA0)limb(s0,S.H[0],AL,S.eb[0],SKIN,2.2,26,true);if(S.far1front)limb(s1,S.H[1],AL,S.eb[1],SKIN,2.2,24,true);
}
// ------------------------------------------------ the drawing: very near, for less than a second
// The same face, as large as the picture, coming apart down the middle in a straight line. Behind it is yours, in his red. op 0..1. Fills any height
function near(b,op,t){const k=M.floor(t*12),J=(i,a)=>(h(i,k)-.5)*(a||3),H=b.h,cy=M.round(H*.46),cx=90,g=M.round(4+op*37),p=(q,c,x,y,sx)=>poly(b,q.map((v,i)=>i&1?v+y:v*(sx||1)+x),c);b.d.fill(1);b.x=b.y=0;b.D=1;
 { // you, in there: hood, bound face, and at the end the eyes
  const x=cx+J(200,1.2),y=cy;
  p([-60,H,-52,64,-37,30,-41,-24,-30,-62,-8,-80,8,-80,30,-62,41,-24,37,30,52,64,60,H],RED[1],x,y);
  p([-29,30,-33,-22,-23,-50,0,-60,23,-50,33,-22,29,30,14,60,-14,60],1,x,y);
  p([-25,-30,-14,-42,14,-42,25,-30,24,14,13,44,-13,44,-24,14],RED[3],x,y);
  p([-25,-19,25,-23,25,-7,-25,-3],1,x,y);p([-24,14,25,5,25,8,-24,17],RED[1],x,y);p([-20,29,20,22,19,25,-18,32],RED[1],x,y);
  if(op>.62){const n=op>.75?4:2;for(const s of[-1,1]){const ex=M.round(x+s*12),ey=y-13-s;box(b,ex-2,ey-n/2,5,n,B[5]);}}}
 for(const s of[-1,1]){const N=24,out=[],w=v=>v<.42?84-30*M.pow(1-v/.42,2):84-44*M.pow((v-.42)/.58,1.7);
  for(let i=0;i<=N;i++){const v=i/N;out.push(cx+s*(g+w(v))+J(i+s*30+40,2.4),-8+v*(H+16));}
  poly(b,[cx+s*g,-8,...out,cx+s*g,H+8],B[4]);
  if(s>0){const q=out.slice();for(let i=N;i>=0;i--){const v=i/N;q.push(cx+g+w(v)*(.72+.1*M.sin(v*9)),-8+v*(H+16));}poly(b,q,B[2]);}
  // its own eye: a hole, one a little higher. Half of the mouth
  const ex=cx+s*(g+25),ey=cy-26+(s>0?7:0),q=[];for(let i=0;i<14;i++){const a=i/14*M.PI*2;const sg=M.sin(a);q.push(ex+M.cos(a)*(s>0?13:15)*(1+.18*sg)+J(i+s*9+90,1.6),ey+(sg<0?sg*13:sg*(s>0?19:23))+J(i+s*9+120,1.6));}poly(b,q.map((v,i)=>i&1?v-5:v-s*2),B[2]);poly(b,q,1);
  p([0,0,14,1+J(150,1.5),27,3,26,6,13,7,0,8],1,cx+s*g,M.round(H*.84),s);
  box(b,s>0?cx+g:cx-g-3,0,3,H,B[2]);box(b,s>0?cx+g-1:cx-g,0,1,H,1);}
 // hands inside it take hold of the edge and pull
 const grip=M.min(1,op*2.2);for(const [s,yy,sz,dk]of[[-1,.18,1,0],[1,.6,1.08,1],[-1,.68,.95,0],[1,.13,.9,1]]){const y=H*yy,x=cx+s*g,z=M.min(38,g*1.5);
  for(const [e,c]of[[1.2,1],[0,dk?B[0]:B[1]]])p([-7,-5*sz-e,-z*.5,-3*sz-e,-z-e,6*sz-e,-z-e,19*sz+e,-z*.5,30*sz+e,-7,33*sz+e],c,x,y,s);
  for(let f=0;f<4;f++){const l=([25,33,31,22][f]*grip+J(f+yy*50+9,1.5))*sz,y0=y+f*9.5*sz,dr=(f-1.4)*2.2*sz,r=3.7*sz,kn=[0,3,2.5,-1][f],m=dk?B[2]:B[5],d=dk?B[1]:B[2];
   const fing=(e,c,dy)=>p([-9-kn,-r+1.4-e,-6-kn,-r-e,l*.36,-r-e+.6+dr*.3,l*.46,-r-e-.4+dr*.4,l*.58,-r-e+.8+dr*.6,l-3,-r+1-e+dr,l+e,-r+3-e*.5+dr,l+e,r-3+e*.5+dr,l-3,r-1+e+dr,l*.5,r+e+dr*.5,-6-kn,r+e,-9-kn,r-1.4+e],c,x,y0+dy,s);
   fing(1.2,1,0);fing(0,d,0);p([-9-kn,-r+1.4,-6-kn,-r,l*.36,-r+.6+dr*.3,l*.46,-r-.4+dr*.4,l*.58,-r+.8+dr*.6,l-3,-r+1+dr,l-1,-r+3+dr,l-2,dr+1,l*.5,1+dr*.5,-9-kn,1],m,x,y0,s);
   p([l*.44,-1.6+dr*.4,l*.47,-1.6+dr*.4,l*.5,2+dr*.5,l*.47,2+dr*.5],1,x,y0,s);}}
}
Object.assign(C,{thing,lamp,near,cap,hand,line,head,SKIN,SHADE,FAR,h});
})(globalThis.RIVAL = globalThis.RIVAL || {});
// THE CHANGE. C.change(X): from the moment he has stopped copying you through the one burst of violence, until he has put you back on and gone back into the depth.
(function (R) {
'use strict';
const C=R.CruelDemo,M=Math,G0=140,DEEP=s=>90+50*s;
C.change=function*(X){
const {S,L,you,me,snd,run,to,settle,ease,pose}=X,T=C,B=R.Pal.R7.bone,{play}=C,step=(a,dt,ck,D)=>C.step(a,dt,ck,D);
// 2. the change ----------------------------------------------------------------------------------
// the sword falls: its arm has gone past it
const HX=112,SH=[109,117];                                       // where the shoulder of the cloak is
const base=l=>({p:[HX+1,126-l],c:[HX,117-l],hd:[HX-4,108-l],ha:0,H:[[99,128-l,1.9,.6],[122,128-l,1.2,.6]],F:[[HX-3,G0],[HX+4,G0-2]],eb:[1,-1],kn:[1,-1],dir:-1,al:[8,8],ll:[8,8],shw:3,arch:0});
me.still=false;play(me,'m_bare');step(me,.1,me.k+=.1,1);step(me,.1,me.k+=.1,1);me.still=true;snd('clink');
S.under=()=>{T.line(X.b,86,141,106,141,[B[2],B[2],B[2]],()=>0);T.line(X.b,103,139,103,143,[B[1],B[1],B[1]],()=>0);};
const f=o=>Object.assign(base(0),{hideTrunk:1,hideHead:1,F:null,hideA1:1},o);
S.he=f({al:[6,7]});yield* run(.5);
S.cam=[62,56,2];settle(you,2);step(me,.1,me.k+=.1,2);
snd('stretch');yield* to(1.0,f({al:[13,14],H:[[95,136,1.8,.2],[122,128,1.2,.6]]}));snd('crack');yield* to(.1,f({al:[17,18],H:[[91,139,2.7,.05],[122,128,1.2,.6]]}));yield* run(.4);
// the elbow turns round, slowly, all the way. The hand does not move
snd('stretch');yield* to(.8,f({al:[19,20],H:[[90,139,2.8,.05],[122,128,1.2,.6]],eb:[-1,-1]}));yield* run(.2);
S.he.hideA1=0;snd('crack');yield* to(.1,f({hideA1:0,al:[19,20],H:[[90,139,2.8,.05],[137,139,.4,.05]],eb:[-1,1]}));yield* run(.4);
// it gets up. there are other legs under yours
const up=(l,al,ll,o)=>Object.assign(base(l),{hideTrunk:1,hideHead:1,al:[al,al+1],ll:[ll,ll+1],H:[[90,139,2.8,.05],[138,139,.4,.05]],F:[[HX-8,G0],[HX+10,G0-2]],eb:[-1,1],kn:[1,-1]},o||{});
C.clip('m_limp',{h:[0,10.6],n:[-.6,18.4],b:-1.2,f:[.8,-2],g:[-.8,-2.6],a:[.6,3.4],s:-90,l:0,sb:1,o:[-1,3],r:-64},.06);
// a hand of his in front of the cloth it holds
const grip=(...n)=>li=>{for(const i of n){const h=S.he.H[i];T.hand(X.b,h[0],h[1],h[2],h[3],i?T.FAR:T.SKIN,li);}};
// one foot, then the other: the one that carries him stays where it is
const foot=function*(i,x,y,d,q){const F0=S.he.F.map(v=>v.slice());yield* run(d,u=>{const e=ease(u),h=S.he.H;S.he=Object.assign({},S.he,{F:F0.map((v,j)=>j===i?[v[0]+(x-v[0])*e,v[1]+(y-v[1])*e-7*M.sin(M.PI*u)]:v)},q?q(e):{});});snd('step',0,.55);};
S.cam=[0,0,1];settle(you);me.still=false;play(me,'m_hang');step(me,.1,me.k+=.1,1);
const rise=function*(l0,l,al,ll,d,o){snd('crack');yield* to(d,up(l,al,ll,o),u=>{me.y=-(l0+(l-l0)*ease(u));});me.y=-l;};
yield* rise(0,8,21,13,.07);yield* run(.5);yield* rise(8,13,24,17,.07);yield* run(.13);yield* rise(13,21,27,20,.07);yield* run(.5);
snd('rise');yield* to(1.35,up(50,40,37,{H:[[92,122,1.8,.3],[134,122,1.2,.3]]}),u=>{me.y=-(21+29*ease(u));});me.y=-50;yield* run(.75);
// its head drops. It was only hanging there. The one it hung on stands up behind it
play(me,'m_limp');step(me,.1,me.k+=.1,1);snd('crack');yield* run(.55);
const TALL={hideTrunk:0,hideHead:0,p:[114,74],c:[111,42],hd:[104,24],ha:.35,H:[[87,122,1.7,.15],[137,120,1.4,.15]],F:[[104,G0],[122,G0-2]],eb:[-1,1],kn:[1,-1],dir:-1,al:[42,42],ll:[36,36],shw:5,arch:3};
S.he=Object.assign({},S.he,{hideTrunk:0,hideHead:0,p:[113,79],c:[113,72],hd:[112,68],ha:0,arch:0,al:[40,40]});
snd('rise');yield* to(1.3,Object.assign({},TALL,{ha:0,hd:[110,23]}),u=>L.sq=.95+.35*ease(u));yield* run(.3);
// he takes it off himself with two fingers, holds it out, and lets go
const s0=S.he;yield* to(.4,Object.assign({},s0,{H:[s0.H[0],[116,71,1.5,.8]],eb:[-1,-1]}));S.over=grip(1);snd('cloth');
yield* to(.8,Object.assign({},s0,{H:[s0.H[0],[143,84,1.5,.8]],eb:[-1,-1],hd:[114,25],ha:.5}),u=>{me.x=S.he.H[1][0]-3;me.y=S.he.H[1][1]-121;});yield* run(.4);
S.he.H[1][3]=0;play(me,'m_husk');me.fastk=1;const y0=me.y;yield* run(.23,u=>{me.y=y0*(1-u*u);me.x=140;step(me,1/30,me.k+=1/30,1);});me.y=0;me.still=true;snd('soft');yield* run(.25);
S.over=null;yield* to(.55,Object.assign({},TALL,{ha:.1}));snd('crack');yield* to(.07,Object.assign({},TALL,{hd:[101,27],ha:-.75}));yield* run(.6);
// 3. gentle -------------------------------------------------------------------------------------
play(you,'y_look');snd('breath');
yield* to(1.35,Object.assign({},TALL,{p:[112,70],c:[92,48],hd:[76,74],ha:2.85,H:[[72,112,2.4,.3],[40,84,1.6,.4]],arch:-7}));yield* run(.3);
S.cam=[12,58,2];settle(you,2);S.under=null;const near0=Object.assign({},S.he,{hd:[74,88],c:[92,56],ha:2.85,H:[[76,120,2.7,.3],[32,98,1.2,.4]]});S.he=near0;
snd('cloth',.2);yield* to(.8,Object.assign({},near0,{H:[[61,118,2.9,.5],[34,106,1.1,.5]]}));yield* to(.45,Object.assign({},S.he,{H:[[61,122,2.7,.7],[36,112,1.0,.6]]}));snd('cloth');yield* to(.5,Object.assign({},S.he,{H:[[61,117,3,.5],[38,113,.9,.6]],ha:2.6}));
snd('voice',.1,'good');yield* run(1.2);snd('hush');yield* run(.45);snd('crack');yield* to(.07,Object.assign({},S.he,{ha:3.5,hd:[72,90]}));yield* run(.38);
S.near=.3;snd('open');yield* run(.3,u=>S.near=.3+.15*u);yield* run(.6,u=>S.near=.45+.55*ease(u));yield* run(.25);S.near=-1;
// 4. and then not -------------------------------------------------------------------------------
S.cam=[0,0,1];L.r=40;L.sq=2.2;you.fast=true;S.husk=0;
// his whole back goes with it, and his feet do not
const hold=(x,y,r)=>{const w=(x-90)/50,q=M.max(0,(y-60)/68);return{hideTrunk:0,hideHead:0,p:[93+w*7,66+4*q],c:[89+w*24,38+15*q],hd:[89+w*36,26+26*q],ha:w*.9,H:[[x,y,1.6,.8],[x+6,y-3,1.6,.8]],F:[[80,G0],[106,G0-2]],eb:[-1,1],kn:[1,-1],dir:r,al:[45,46],ll:[39,41],arch:2+4*q,shw:5,open:.5};};
S.he=hold(52,122,-1);play(you,'y_up');
// up slowly enough to see, down too fast
const swing=function*(xa,xb,top,sec,fl,last){snd('whoosh');you.flip=fl;play(you,'y_up');yield* run(sec,u=>{const v=M.pow(u,1.5);you.x=xa+(xb-xa)*v;you.y=u>=.99?0:-top*M.sin(v*M.PI);L.x=you.x;S.he=hold(you.x,G0+you.y-11,xb<xa?-1:1);});play(you,'y_flat');step(you,1/30,X.ck+=.03,1);step(you,1/30,X.ck+=.03,1);snd('slam');S.flash=last?17:4;yield* run(last?.567:.134);S.shake=last?0:5;};
yield* swing(50,138,72,.34,true);yield* run(.42);yield* swing(138,34,84,.27,false);yield* run(.1);yield* swing(34,52,96,.27,false,true);yield* run(1.15);
you.fast=false;you.k=X.ck;
// 5. he puts you back on ---------------------------------------------------------------------------
// he lets go, straightens, and steps back over to it, as if nothing had been
S.husk=1;me.x=140;me.y=0;me.fy=G0;snd('stretch');const a0=S.he,low=Object.assign({},TALL,{F:a0.F,p:[98,72],c:[97,44],hd:[92,27],ha:0,open:0,H:[[78,122,1.7,.15],[114,121,1.4,.15]]});
yield* to(.75,low,u=>{L.r=40+32*ease(u);L.sq=.95+.35*ease(u);L.x=52+34*ease(u);});yield* run(.12);
const by=(q,r)=>e=>{const o=pose(q,r,e);return{p:o.p,c:o.c,hd:o.hd,ha:o.ha,H:o.H};},mid=pose(low,Object.assign({},TALL,{F:a0.F}),.5);
yield* foot(1,126,G0-2,.24,by(low,mid));yield* foot(0,108,G0,.24,by(mid,Object.assign({},TALL,{p:[117,74],c:[118,44],hd:[114,27],ha:.2,H:[[104,122,1.7,.15],[136,122,1.4,.15]]})));
// down to it, one clean fold at the hip
const F1=S.he.F;yield* to(.45,Object.assign({},S.he,{dir:1,p:[116,76],c:[131,64],hd:[140,82],ha:-2.6,H:[[133,132,1.5,.7],[145,132,1.5,.7]],arch:5}));snd('cloth');yield* run(.12);
// up with it by the shoulders. it hangs between his hands and he looks at it
me.still=false;play(me,'m_limp');step(me,.1,me.k+=.1,1);S.over=grip(0,1);const car=()=>{me.x=(S.he.H[0][0]+S.he.H[1][0])/2;me.y=(S.he.H[0][1]+S.he.H[1][1])/2-122;};me.y=-8;
yield* to(.55,Object.assign({},S.he,{p:[116,76],c:[117,46],hd:[126,36],ha:-.9,H:[[133,80,1.5,.7],[145,80,1.5,.7]],arch:3}),u=>{car();me.y=M.min(me.y,0);});yield* run(.35);
// he holds it out to you: that one could carry it
if(X.offer){play(you,'y_look');you.x=50;you.flip=false;snd('cloth');yield* to(.9,Object.assign({},S.he,{dir:-1,p:[118,76],c:[110,48],hd:[101,36],ha:.5,H:[[91,86,1.5,.7],[103,86,1.5,.7]],arch:-2}),car);if((yield* X.offer(car,TALL))==='gave')return;}
// over the front of him, and his head goes down inside
yield* to(.5,Object.assign({},S.he,{dir:-1,p:[114,80],c:[113,56],hd:[113,46],ha:0,H:[[106,72,1.5,.7],[118,72,1.5,.7]],arch:0}),car);snd('cloth');
S.over=null;const mx=me.x;yield* to(.45,Object.assign({},S.he,{p:[113,79],c:[113,73],hd:[112,69],ha:0,H:[[90,122,1.8,.2],[136,122,1.2,.2]]}),u=>{me.x=mx+(112-mx)*u;});me.x=112;me.y=-50;
S.he=Object.assign(up(50,40,37,{F:F1}),{H:S.he.H});snd('crack');play(me,'m_hang');step(me,.1,me.k+=.1,1);yield* to(.1,up(50,40,37,{F:F1,H:[[92,122,1.8,.3],[134,122,1.2,.3]]}));yield* run(.3);
// he folds up under it, a joint at a time, till only you are left, and one arm
yield* rise(50,32,34,28,.08,{F:F1,H:[[90,139,2.8,.05],[138,139,.4,.05]]});yield* run(.2);yield* rise(32,14,25,18,.08,{F:F1});yield* run(.14);yield* rise(14,0,20,8,.08,{F:F1});me.y=0;play(me,'m_bare');yield* run(.12);
S.he=f({hideA1:0,al:[20,20],H:[[90,139,2.8,.05],[138,139,.4,.05]],eb:[-1,1]});yield* run(.18);snd('crack');yield* to(.1,Object.assign({},S.he,{al:[20,8],H:[[90,139,2.8,.05],[118,128,1.2,.6]]}));S.he.hideA1=1;yield* run(.35);
snd('voice',0,'again');yield* run(1.1);
// away again, into the depth. one arm he has forgotten: it lies where it is until he is too far, and then it comes after him
play(you,'rise');S.he=null;let g=[90,139];
S.over=li=>{const s=S.husk,lo=(x,y)=>M.min(1,li(x,y)),x=me.x-3*s,y=me.fy+me.y-22*s,e=[(x+g[0])/2-2*s,M.min(y,g[1])-5*s],w=M.max(.62,s);T.cap(X.b,x,y,1.8*w,e[0],e[1],1.3*w,T.SKIN,lo,{sh:T.SHADE,ink:true});T.cap(X.b,e[0],e[1],1.4*w,g[0],g[1],1*w,T.SKIN,lo,{sh:T.SHADE,ink:true,soft:true});T.hand(X.b,g[0],g[1],2.8,.05,T.SKIN,lo,M.max(.55,s));};
const lr=L.r,lx=L.x,N=8,wait=[.3,.26,.3,.26,.55,.2,.2,.2];for(let i=1;i<=N;i++){const s=1-.62*i/N;S.husk=s;me.x=112-8*i/N;me.fy=DEEP(s);me.y=i&1?-1.6*s:0;L.r=lr-(lr-34)*M.min(1,i/5);L.sq=1.3-.35*M.min(1,i/5);L.x=lx-(lx-52)*M.min(1,i/5);snd('step',0,s);
 if(i>=3&&i!==4){const q=[me.x-23*M.max(.72,s),me.fy+1],p0=g;yield* run(.1);yield* run(.1,u=>{g=[p0[0]+(q[0]-p0[0])*u,p0[1]+(q[1]-p0[1])*u];});yield* run(M.max(.034,wait[i-1]-.2));}else yield* run(wait[i-1]);}me.y=0;
play(you,'idle');me.flip=false;play(me,'idle');settle(me);me.flip=true;play(me,'m_bare');settle(me);yield* run(.6);
};
})(globalThis.RIVAL = globalThis.RIVAL || {});
// HIS SOUND, all of it computed. C.render(name, arg, sr, variant) -> samples, or null. C.sound plays it in the page.
// Phones play little below 200 Hz: every low sound here carries its own overtones (WAVE 1), so that it is still there without the bass.
(function (R) {
'use strict';
const C=R.CruelDemo,P=Math.PI*2,TS=4096;let SR=44100,n=0,o=null,sd=11;
// chance comes from a table made once: far cheaper than working out each number
const NO=new Float32Array(131072);for(let i=0,q=90210;i<131072;i++){q^=q<<13;q^=q>>>17;q^=q<<5;NO[i]=q/2147483648;}const rn=()=>NO[sd=(sd+1)&131071],ru=(a,b)=>a+(b-a)*(rn()*.5+.5);
// one turn of a wave: 0 pure, 1 rich in overtones
const WAVE=[1,16].map(m=>{const w=new Float32Array(TS+1);let p=0;for(let i=0;i<=TS;i++){let s=0;for(let k=1;k<=m;k++)s+=Math.sin(P*k*i/TS+k*k*.7*(m>1))/Math.pow(k,.55);w[i]=s;p=Math.max(p,Math.abs(s));}return w.map(x=>x/p);});
// the envelope and the pitch are worked out every 32 samples, straight lines between. The insides of the loops are
// small functions of their own: a browser makes those fast after a moment, a long loop only after a long moment
const BL=32,Z=new Float64Array(8);
function wblock(o,k,m,w,ph,st,e,de){for(;k<m;k++){ph+=st;if(ph>=TS)ph-=TS;e+=de;o[k]+=w[ph|0]*e;}return ph;}
function nblock(o,k,m,r,ka,kb,e,de){let x=Z[0],y=Z[1],b=Z[2];for(;k<m;k++){r=(r+1)&131071;x+=(NO[r]-x)*ka;y+=(x-y)*ka;b+=(y-b)*kb;e+=de;o[k]+=(y-b)*e;}Z[0]=x;Z[1]=y;Z[2]=b;return r;}
function tone(t,f0,f1,d,g,p=3,a=.002,wv=0){const w=WAVE[wv],N=d*SR|0,A=Math.max(1,a*SR),q=Math.log(f1/f0);let ph=0,k=t*SR|0,e=0;
 for(let i=0;i<N&&k<n;i+=BL){const u=Math.min(1,(i+BL)/N),e1=Math.pow(1-u,p)*Math.min(1,(i+BL)/A)*g;if(i===0&&A<BL)e=g*.5;ph=wblock(o,k,Math.min(n,k+BL),w,ph,f0*Math.exp(q*u)/SR*TS,e,(e1-e)/BL);k+=BL;e=e1;}}
function noise(t,lo,hi,d,g,p=3,a=.002){const N=d*SR|0,A=Math.max(1,a*SR),ka=1-Math.exp(-P*hi/SR),kb=1-Math.exp(-P*lo/SR);let k=t*SR|0,e=0;Z.fill(0);
 for(let i=0;i<N&&k<n;i+=BL){const u=Math.min(1,(i+BL)/N),e1=Math.pow(1-u,p)*Math.min(1,(i+BL)/A)*g;if(i===0&&A<BL)e=g*.7;sd=nblock(o,k,Math.min(n,k+BL),sd,ka,kb,e,(e1-e)/BL);k+=BL;e=e1;}}
// ONE bone: a short knock with three uneven pitches of its own. No two are alike
function bone(t,g=1,z=1){const f=ru(330,620)*z,m=f*ru(1.9,2.7),h=m*ru(1.6,2.1);noise(t,500,4200,.007,1.3*g,1,.0003);tone(t,f*1.15,f,ru(.03,.06),.8*g,3,.0004);tone(t,m*1.08,m,ru(.014,.03),.6*g,3,.0004);tone(t,h,h*.96,ru(.006,.014),.3*g,2,.0004);tone(t,190*z,85*z,.07,.5*g,3,.001,1);}
// a joint going: a tick, the break, and what falls after it, never on a beat
function snap(t,g=1){const k=2+(ru(0,4)|0);let s=t;if(ru(0,1)>.5){bone(s,.3*g,1.5);s+=ru(.018,.045);}bone(s,g,.85);noise(s,180,1800,.07,.9*g);for(let i=0;i<k;i++){s+=ru(.012,.03)*(1+i*ru(.3,1.3));bone(s,g*ru(.2,.65),ru(.8,1.6));}}
// a throat. segs: [seconds, f1, f2, f3, voice, breath, level]; pitch(u, el) in Hz; many: how many throats at once.
// Worked out at half the rate (nothing in a throat is above 4 kHz), then brought to height g, so that it never flattens into a buzz
const GN=[2.2,3.6,3],BW=[80,110,170],MANY=[1,1.06,1.41,1.5,2.12];
function pulses(x,m,ph,j,st){let p=ph[j];for(let i=0;i<m;i++){p+=st;if(p>=1)p-=1;x[i]+=p<.4?p*2*(1-p/.6):p<.46?-1.2:0;}ph[j]=p;}
function form(x,q,m,y,j,a,b,g){let u=y[j],v=y[j+1];for(let i=0;i<m;i++){const z=a*u-b*v+x[i]*g;v=u;u=z;q[i]+=z;}y[j]=u;y[j+1]=v;}
function mouth(x,m,s,l,many,r){let vo=l[0],br=l[1],xo=l[2];for(let i=0;i<m;i++){vo+=(s[4]-vo)*.008;br+=(s[5]-br)*.008;r=(r+1)&131071;const z=(x[i]/many-.12)*vo+NO[r]*br*.35;x[i]=z-xo*.93;xo=z;}l[0]=vo;l[1]=br;l[2]=xo;return r;}
function lips(q,w,k,m,s,l,grit){let lv=l[3],h=l[4],a=l[5],b=l[6],pk=l[7];for(let i=0;i<m;i++){lv+=(s[6]-lv)*.005;if(!grit)h=q[i]*lv;else if((k+i)%3===0)h=Math.round(q[i]*lv*1.6)/1.6;a+=(h-a)*.6;b+=(a-b)*.6;w[k+i]=b;if(b>pk)pk=b;else if(-b>pk)pk=-b;}l[3]=lv;l[4]=h;l[5]=a;l[6]=b;l[7]=pk;}
function spread(o,k,w,i,m,h){for(;i<m;i++){o[k+i*2]+=w[i]*h;o[k+i*2+1]+=(w[i]+w[i+1])*.5*h;}}
function throat(t,segs,g,pitch,many=1,grit=1){const k0=t*SR|0,HR=SR/2,tot=segs.reduce((a,s)=>a+s[0],0),M=Math.min((n-k0>>1)-1,tot*HR|0),w=new Float32Array(M+1),x=new Float64Array(BL),q=new Float64Array(BL),l=new Float64Array(8),y=new Float64Array(6),ph=new Float64Array(5),c=segs[0].slice(1,4),det=MANY.map(v=>many>1?v*(1+rn()*.008):1);
 for(let i=0;i<many;i++)ph[i]=i/many;l[7]=1e-6;let si=0,end=segs[0][0]*HR;
 for(let k=0;k<M;k+=BL){while(k>=end&&si<segs.length-1)end+=segs[++si][0]*HR;const s=segs[si],m=Math.min(BL,M-k),el=(k+BL)/HR,f=pitch(Math.min(1,el/tot),el)/HR*(1+rn()*.03);x.fill(0);q.fill(0);
  for(let i=0;i<many;i++)pulses(x,m,ph,i,f*det[i]);sd=mouth(x,m,s,l,many,sd);
  for(let j=0;j<3;j++){c[j]+=(s[j+1]-c[j])*.1;const r=Math.exp(-Math.PI*BW[j]/HR);form(x,q,m,y,j*2,2*r*Math.cos(P*c[j]/HR),r*r,j===1?-GN[j]:GN[j]);}
  lips(q,w,k,m,s,l,grit);}
 for(let i=0;i<M;i+=BL)spread(o,k0,w,i,Math.min(M,i+BL),g/l[7]);}
// a broken machine that nearly has words: g-OO-d (nothing) g-OO-d, slower. a-g-AI-n
const V={good:[[.05,260,1000,2100,.5,0,.25],[.02,320,1250,2100,.2,3,1],[.24,430,1020,2250,1,.15,1],[.06,260,1650,2600,.8,0,.3],[.03,300,1750,2700,0,2,.35],[.2,300,1200,2300,0,.25,.12],[.05,250,1000,2100,.5,0,.25],[.02,320,1250,2100,.2,3,1],[.5,440,980,2200,1,.25,1.05],[.1,250,1650,2600,.8,0,.35],[.04,300,1750,2700,0,2,.3]],
 again:[[.17,620,1200,2450,1,.2,.8],[.06,250,1900,2300,.6,0,.2],[.02,300,2000,2400,.2,3,.9],[.44,540,1800,2500,1,.2,1.05],[.16,300,1500,2500,1,.1,.6],[.32,250,1350,2300,1,.35,.4]]};
const speech={good:(u,e)=>84*(1-.3*u)*(1+.03*Math.sin(P*19*e))*(Math.sin(P*2.3*e+.6)>.95?.5:1),again:(u,e)=>76*(1+.12*Math.sin(u*3))*(1-.32*u)*(1+.03*Math.sin(P*17*e))*(u>.72?.5:1)};
// a foot a long way off: no edge to it, and the room gives it back
const away=(t,g)=>{for(const [d,q] of [[0,1],[.11,.4],[.25,.22],[.43,.1]]){noise(t+d,140,650,.11,1.5*g*q,3,.006);tone(t+d,130,75,.13,.5*g*q,3,.004,1);}};
const F={
before(t){away(t,.8);away(t+.93,1);bone(t+1.06,.1,.8);},                    // somebody is walking before there is anybody to see
far(t){away(t,1);away(t+.62,.7);away(t+1.51,1.2);tone(t+.2,49,45,2.2,.32,1,.8,1);tone(t+.2,52.5,46,2.2,.28,1,1,1);},
ui(t){tone(t,240,240,.05,.1,1);},
step(t,s){s=s||.5;const q=s*s;noise(t,90,500+900*s,.09,.5+1.1*q,3,.004-.003*s);tone(t,120,58,.12,.12+.75*q,3,.002,1);const h=t+ru(.05,.085);noise(h,200,700+1300*s,.06,.25+.6*q);if(s>.4)bone(h+ru(0,.03),.1+.3*q,ru(.7,1));if(s>.8)noise(t+.14,300,1500,.13,.4,1.2,.05);},
hush(){},
clink(t,a,v){const z=[1,.94,1.07][v%3];tone(t,1720*z,1690*z,.7,.3,4);tone(t,2630*z,2600*z,.5,.16,4);tone(t,1012*z,1004*z,.45,.16,3);noise(t,1200,5000,.03,1);tone(t+.13,1690*z,1670*z,.35,.14,4);tone(t+.21,1705*z,1670*z,.2,.07,4);},
// sinew: it sticks, it slips, faster and faster, and it stops dead just before the joint goes
stretch(t){let s=0;while(s<1.12){const u=s/1.12,g=.25+.75*u,f=300+330*u+rn()*60;tone(t+s,f*1.12,f,.028,.42*g,2,.001);tone(t+s,f*2.3,f*2.1,.016,.26*g,2,.0006);noise(t+s,350,2400,.016,1.1*g,2,.0006);s+=(.055-.034*u)*ru(.55,1.6);if(ru(0,1)>.93)s+=.07;}tone(t,88,131,1.12,.16,.25,.4,1);},
crack(t){snap(t,1);},
fold(t){let s=0,i=0;while(s<1.02){snap(t+s,.35+.6*s);s+=ru(.05,.2)*(i++%3===2?.45:1.1);}noise(t,250,1300,1.1,.35,.5,.5);},
rise(t){for(const [a,b,g] of [[48,71,.5],[51,77,.45],[96.5,140,.3],[145,217,.2],[154,226,.18]])tone(t,a,b,1.95,g,.55,.7,1);noise(t,300,1300,1.9,.3,.5,1.2);let s=.12;while(s<1.6){bone(t+s,ru(.12,.42),ru(.7,1.2));s+=ru(.05,.42);}},
cloth(t){noise(t,400,2600,.36,.75,1.5,.1);noise(t+ru(.08,.14),700,3400,.12,.6,2,.03);},
soft(t){noise(t,120,1000,.17,1.7,3,.004);tone(t,115,60,.16,.5,3,.003,1);},
// in through the teeth, in pieces. He waits. Out, warm, with a voice under it
breath(t){for(const [d,l,g] of [[0,.4,.5],[.33,.36,.7],[.62,.66,1]]){noise(t+d,500,2100,l,1.7*g,.7,l*.6);}throat(t+1.42,[[.35,560,1100,2300,.25,1.3,.9],[.65,420,900,2200,.45,1,.35]],.55,u=>62-14*u,1,0);},
voice(t,w){throat(t,V[w],1,speech[w]);},
// everything at once after nothing: the skull goes, then five throats in one, wider as he comes, cut off in the middle
open(t){snap(t,1.3);bone(t,1.4,.6);noise(t,150,2600,.16,2.2);tone(t,170,52,.4,1,2,.001,1);throat(t+.03,[[.2,330,750,2100,1,.5,.7],[.25,560,950,2300,1,.8,1],[.57,820,1200,2500,1,1,1.7]],1.3,(u,e)=>92*(1-.2*u)*(1+.05*Math.sin(P*13*e)),5,0);tone(t,61,55,1.04,.5,.05,.05,1);for(const s of [.21,.37,.66,.81])bone(t+s+rn()*.03,.8,.8);},
// it draws in and stops: the hole before the blow is part of the blow
whoosh(t,a,v){const z=[1,.88,1.12][v%3];noise(t,220*z,1500*z,.27,1.5,.25,.2);noise(t+.09,600*z,2600*z,.17,1.1,.25,.13);tone(t,95*z,190*z,.26,.12,.3,.2,1);},
slam(t,a,v){const z=[1,.9,.8][v%3];noise(t,300,5200,.03,2.6,1.5,.0003);tone(t,210*z,48*z,.5,1.5,2,.0008,1);tone(t,96*z,38*z,.9,.4,2,.001);noise(t,220,1700,.34,3.8,2,.001);noise(t+.02,60,420,.7,1.6,2.2);bone(t+.004,1.4,.55*z);let s=.03;for(let i=0;i<7;i++){s+=ru(.012,.03)*(1+i*.7);noise(t+s,300,2600,.03,1.9*(1-i*.11),1.5,.0005);bone(t+s,.7*(1-i*.1),ru(.5,1.1)*z);}noise(t+.2,300,1700,.85,.3,1.6,.05);},
light(t){noise(t,900,4500,.012,1.6,2,.0003);tone(t,900,700,.014,.6,2,.0004);noise(t+.027,700,3000,.012,.8,2,.0004);}};
// seconds, how hard it is pushed into the roof, the roof, how many kinds there are
const T={before:[1.7,1,.3,1],far:[2.6,1,.3,1],ui:[.1,.9,1,1],step:[.32,.9,.62,3],clink:[.85,1,.4,3],stretch:[1.2,1.5,.45,3],crack:[.45,1.9,.42,5],fold:[1.35,1.4,.5,1],rise:[2.1,1.6,.5,2],cloth:[.45,1.3,.6,2],soft:[.22,1.6,.5,1],breath:[2.5,1.4,.5,1],open:[1.09,2.2,.72,1],whoosh:[.33,1.7,.5,3],slam:[1.25,1.9,.66,3],light:[.06,1,.5,1],good:[1.36,1.9,.5,1],again:[1.22,1.7,.5,1]};
// a soft roof: nothing gets above g, whatever meets under it
function roof(d,i,m,a,g){let dc=Z[0];for(;i<m;i++){dc+=(d[i]-dc)*.002;let x=(d[i]-dc)*a;x=x>3?3:x<-3?-3:x;d[i]=x*(27+x*x)/(27+9*x*x)*g;}Z[0]=dc;}
const turn={};
C.render=function(name,arg,sr,v){const key=name==='voice'?arg:name,q=T[key];if(!q||name==='good'||name==='again')return null;if(v===undefined)v=turn[key]=((turn[key]===undefined?-1:turn[key])+1)%q[3];SR=sr||44100;n=Math.ceil(q[0]*SR);o=new Float32Array(n);
 sd=(key.length*7919+key.charCodeAt(0)*104729+v*15485863+77)&131071;F[name](0,arg,v);
 const d=o,e=Math.min(n,.006*SR|0);Z.fill(0);for(let i=0;i<n;i+=BL)roof(d,i,Math.min(n,i+BL),q[1],q[2]);for(let i=0;i<e;i++)d[n-1-i]*=i/e;for(let i=0;i<16;i++)d[i]*=i/16;o=null;return d;};
// the dark itself: a rumble without an end. It stops when he holds still. Every pitch in it turns a whole number of times in 8 seconds
function dblock(q,i,m,k1,k2,k3,k4,air,r){let a=Z[0],b=Z[1],c=Z[2],d=Z[3],e=Z[4];for(;i<m;i++){r=(r+1)&131071;const x=NO[r];a+=(x-a)*k1;b+=(a-b)*k2;c+=(x-c)*k3;d+=(c-d)*k3;e+=(d-e)*k4;q[i]=(a-b)*.21+(d-e)*.07*air;}Z[0]=a;Z[1]=b;Z[2]=c;Z[3]=d;Z[4]=e;return r;}
function lines(q,out,i,m,L){for(;i<m;i++){const x=q[i],y=(q[i+1<L?i+1:0]-x)*.25,j=i*4;out[j]=x;out[j+1]=x+y;out[j+2]=x+y*2;out[j+3]=x+y*3;}}
// worked out at a quarter of the rate, there is nothing high in it
C.rumble=function(sr){SR=sr||44100;const Q=SR/4,L=8*Q|0,X=Q>>1,q=new Float32Array(L+X),s=WAVE[0],out=new Float32Array(L*4),k=f=>1-Math.exp(-P*f/Q),k1=k(150),k2=k(20),k3=k(620),k4=k(260);let r=0;Z.fill(0);
 for(let i=0;i<L+X;i+=BL){const u=i%L/L,air=Math.max(0,.35+.35*s[u*2%1*TS|0]+.3*s[(u*5+.3)%1*TS|0]);r=dblock(q,i,Math.min(L+X,i+BL),k1,k2,k3,k4,air,r);}
 for(let i=0;i<X;i++){const u=i/X;q[i]=q[i]*Math.sqrt(u)+q[L+i]*Math.sqrt(1-u);}
 for(const [c,g] of [[328,.05],[345,.04]]){let ph=0;for(let i=0;i<L;i+=BL)ph=wblock(q,i,Math.min(L,i+BL),WAVE[1],ph,c*TS/L,g,0);}
 for(let i=0;i<L;i+=BL)lines(q,out,i,Math.min(L,i+BL),L);return out;};
const cache={},last={};let src=null,vol=null,live=[],calls=0;
function graph(){const k=R.Audio&&R.Audio._kit,g=k&&k.graph&&k.graph();return g?{ctx:k.ctx(),out:g.sfx}:null;}
function buffer(g,d){const u=g.ctx.createBuffer(1,d.length,g.ctx.sampleRate);u.getChannelData(0).set(d);return u;}
const steps=s=>s===undefined?.5:Math.max(1,Math.round(s*6))/6,key=(name,arg,v)=>name+':'+(arg===undefined||arg===null?'':arg)+':'+v,kinds=(name,arg)=>T[name==='voice'?arg:name];
// what to have ready, in the order it is needed: first one of each, then the other kinds
const todo=['before','rumble','far','step:.3333333333333333','whoosh','step:.5','step:.6666666666666666','step:1','clink','crack','stretch','rise','cloth','soft','breath','voice:good','open','slam','fold','voice:again','light','step:.8333333333333334'].map(s=>{const q=s.split(':');return[q[0],q[0]==='step'?+q[1]:q[1],0];});
for(const k of ['crack','whoosh','step','slam','stretch','clink','rise','cloth'])for(let v=1;v<T[k][3];v++)(k==='step'?[2/6,4/6,1]:[undefined]).forEach(a=>todo.push([k,a,v]));
function work(g){while(todo.length){const [k,a,v]=todo.shift();if(k==='rumble'){if(cache.rumble)continue;cache.rumble=buffer(g,C.rumble(g.ctx.sampleRate));return;}if(cache[key(k,a,v)])continue;make(g,k,a,v);return;}}
function make(g,name,arg,v){const d=C.render(name,arg,g.ctx.sampleRate,v);return cache[key(name,arg,v)]=d?buffer(g,d):null;}
function hold(t,down,up,back){if(!vol)return;vol.gain.cancelScheduledValues(t);vol.gain.setTargetAtTime(0,t,down);if(up)vol.gain.setTargetAtTime(1,t+up,back);}
C.sound={
 // one short piece of work at a time, so that no frame waits for it
 warm(){const g=graph();if(g)work(g);},
 // a kind that is ready, not the one heard last. Only if there is none is it made now
 get(g,name,arg){const q=kinds(name,arg);if(!q)return null;const id=name+':'+arg,ok=[];for(let v=0;v<q[3];v++)if(cache[key(name,arg,v)])ok.push(v);if(!ok.length)return make(g,name,arg,0);const p=ok.length>1?ok.filter(v=>v!==last[id]):ok,v=p[Math.random()*p.length|0];last[id]=v;return cache[key(name,arg,v)];},
 play(name,arg,delay){const g=graph();if(!g)return;const t=g.ctx.currentTime+(delay||0);
  // true silence: the dark stops, and so does the end of everything that was still sounding
  if(name==='hush'){hold(t,.02,1.6,1.2);for(const l of live)if(l.t<t-.05)l.g.gain.setTargetAtTime(0,t,.03);return;}
  if(name==='light')hold(t,.02);if(name==='slam')hold(t,.01,.35,.4);
  if(name==='step')arg=steps(arg);const u=this.get(g,name,arg);if(!u)return;const s=g.ctx.createBufferSource(),v=g.ctx.createGain(),l={s,g:v,t};s.buffer=u;s.connect(v);v.connect(g.out);live.push(l);s.onended=()=>{live=live.filter(q=>q!==l);v.disconnect();};s.start(t);},
 dark(){const g=graph();if(!g)return;if(++calls>40&&calls%4===0)work(g);if(src||!cache.rumble||!cache['before::0'])return;src=g.ctx.createBufferSource();src.buffer=cache.rumble;src.loop=true;vol=g.ctx.createGain();vol.gain.value=0;vol.gain.setTargetAtTime(1,g.ctx.currentTime,.6);src.connect(vol);vol.connect(g.out);src.start();this.play('before',undefined,.1);},
 stop(){if(src){try{src.stop();src.disconnect();vol.disconnect();}catch(e){}}for(const l of live){try{l.s.onended=null;l.s.stop();l.g.disconnect();}catch(e){}}live=[];src=vol=null;calls=0;}
};
})(globalThis.RIVAL = globalThis.RIVAL || {});
// THE CHAPTER. You wait in a small light, somebody comes nearer each time you act, and it is you. Then C.change, then the last blow.
(function (R) {
  'use strict';
  var C = R.CruelDemo, M = Math, FPS = C.FPS, G0 = 140, RP = R.Pal.R7, B = RP.bone, RED = RP.cloth;
  var NAMES = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, ORDER = ['S', 'G', 'F'], CLIP = { S: 'strike', G: 'guard', F: 'feint' };
  var GREY = null, DIM = null, X = null;
  function DEEP(s) { return 90 + 50 * s; }
  function ease(u) { return u * u * (3 - 2 * u); }
  function mix(a, c, u) { return a === null || a === undefined ? c : Array.isArray(a) ? a.map(function (v, i) { return mix(v, c[i], u); }) : typeof a === 'number' ? a + (c - a) * u : a; }
  function pose(a, c, u) { var o = {}, k; for (k in c) o[k] = a[k] === undefined ? c[k] : mix(a[k], c[k], u); return o; }

  function poses() {
    var U = C.clip, i, l, p;
    U('y_flat', { h: [2, 2.8], n: [-7, 3.6], b: 0.6, f: [11, 0], g: [8, 3], a: [-11, 1.4], s: 180, o: [-9, 6], oe: 1, r: 70 }, 0.03);
    U('y_up', { h: [0, 10], n: [-8, 13], b: 1.4, f: [8, 5], g: [7, 1], a: [-10, 5], e: 1, s: -80, o: [-6, 20], oe: 1, r: 40 }, 0.06);
    U('y_freeze', { h: [-0.8, 10.2], n: [0.2, 18.6], b: 0, f: [5, 0], g: [-5, 0], a: [5, 9], s: -52, o: [-2, 9], r: 2 }, 0.3);
    U('y_look', { h: [-1.4, 9.8], n: [-1.6, 18], b: 0.8, f: [5, 0], g: [-6, 0], a: [5, 9], s: -52, o: [-3, 10], r: 30 }, 0.25);
    U('m_bare', { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [-1, 9], s: -90, l: 0, sb: 1, o: [-2, 9], r: -5 }, 0.05);
    U('m_hang', { h: [0, 10.6], n: [0, 19], b: 0, f: [1.6, -1], g: [-1.6, -1.6], a: [-1, 9], s: -90, l: 0, sb: 1, o: [-2, 9], r: -26 }, 0.5);
    U('m_husk', { h: [2, 1.6], n: [-5, 2], b: 0.6, f: [8, 0], g: [6, 1], a: [-7, 1.4], s: 180, l: 0, o: [-6, 2], oe: 1, r: 80 }, 0.12);
    if (GREY) return;
    GREY = [];                                                   // what is left of your colours: four greys
    for (i = 0; i < R.Pal.rgb.length; i++) { p = R.Pal.rgb[i]; l = p ? p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11 : 0; GREY[i] = i === 0 ? 0 : l < 26 ? 1 : l < 62 ? B[0] : l < 118 ? B[1] : l < 172 ? B[2] : B[4]; }
    DIM = [{}, {}, {}]; DIM[1][B[0]] = RP.stone[2]; DIM[1][B[1]] = B[0]; DIM[1][B[2]] = B[1]; DIM[1][B[4]] = B[2];
    DIM[2][B[0]] = RP.stone[2]; DIM[2][B[1]] = B[0]; DIM[2][B[2]] = RP.stone[3]; DIM[2][B[4]] = B[1];
  }

  // a body of the game in greys, at any size: far away it is the same drawing on fewer pixels
  function spr(b, a, x, y, k, li, ink) {
    var G = R.Rig7, s = G.stateOf(a), w = s.rx1 - s.rx0 + 1, hh = s.ry1 - s.ry0 + 1, fl = s.dir < 0, cx = M.round((x - b.x) * b.D), cy = M.round((y - b.y) * b.D), x0 = fl ? -(s.rx1 - G.X0 + 1) * k : (s.rx0 - G.X0) * k, X_, Y, u, v, c, px, py, t;
    for (Y = M.floor((s.ry0 - G.Y0) * k); Y <= M.ceil((s.ry0 - G.Y0 + hh) * k); Y++) for (X_ = M.floor(x0); X_ <= M.ceil(x0 + w * k); X_++) {
      u = M.floor((X_ + 0.5) / k); v = M.floor((Y + 0.5) / k) + G.Y0; if (fl) u = -u - 1; u += G.X0;
      if (u < s.rx0 || u > s.rx1 || v < s.ry0 || v > s.ry1) continue;
      c = s.raw[(v - s.ry0) * w + u - s.rx0]; if (!c) continue;
      px = cx + X_; py = cy + Y; if (px < 0 || py < 0 || px >= b.w || py >= b.h) continue;
      t = ink ? 0 : li(px / b.D + b.x, py / b.D + b.y); b.d[py * b.w + px] = ink ? 1 : DIM[t][GREY[c]] || GREY[c];
    }
  }
  function lit() { return 0; }
  function near1(li) { return function (x, y) { return M.min(1, li(x, y)); }; }
  // what he did to you: a small red tear that will not hold still. It is the only colour there is
  function wound(b, w, t) { var k = M.floor(t * 9) & 1; C.box(b, w[0] - 3, w[1] - 1, 6, 1, RED[3]); C.box(b, w[0] - 2 + k, w[1], 5, 1, RED[4] || RED[3]); C.box(b, w[0] - 3 + k, w[1] + 1, 4, 1, RED[3]); }

  function make(H, floorY) {
    var S = { cam: [0, 0, 1], he: null, near: -1, flash: 0, shake: 0, black: false, husk: 0 }, L = { x: 50, y: 122, r: 34, sq: 0.95, on: true };
    var you = C.actor('ash7', 'idle', 50, false), me = C.actor('ash7', 'idle', 112, true);
    you.fy = me.fy = G0;
    var X = { S: S, L: L, you: you, me: me, b: C.pic(180, H), off: floorY - G0, t: 0, ck: 1, nf: 0, ev: [], live: false, press: null, sel: -1, selT: 0, waits: [], ease: ease, pose: pose, line: null };
    X.snd = function (n, d, a) { X.ev.push([X.t + (d || 0), n, a]); if (X.hear) X.hear(n, a, d || 0); };
    X.settle = function (a, D) { for (var i = 0; i < 14; i++) { a.k = (a.k || X.ck) + 0.1; C.step(a, 0.1, a.k, D || 1); } };
    X.run = function* (sec, f) { var n = M.max(1, M.round(sec * FPS)), i; for (i = 0; i < n; i++) { if (f) f((i + 1) / n, (i + 1) / FPS); yield; } };
    // from where he is to the next key, each joint on its own clock: the hands first, the head last
    X.to = function* (sec, q, f) {
      var a = S.he || q;
      yield* X.run(sec, function (u, s) { var o = pose(a, q, ease(u)), e = M.min(1, u * 1.35), l = M.max(0, (u - 0.2) / 0.8); o.H = mix(a.H, q.H, ease(e)); o.hd = mix(a.hd, q.hd, ease(l)); o.ha = mix(a.ha, q.ha, ease(l)); S.he = o; if (f) f(u, s); });
    };
    return X;
  }

  // one thirtieth of a second
  function tick(X) {
    var S = X.S, you = X.you, me = X.me, slow = X.nf % 4 === 0;
    X.t += 1 / FPS; X.ck += 1 / FPS;
    if (me.fast) C.step(me, 1 / FPS, me.k = (me.k || X.ck) + 1 / FPS, S.cam[2]);
    else if (!me.still && slow) C.step(me, 0.1, me.k = (me.k || X.ck) + 0.1, S.cam[2]);
    if (you.fast) C.step(you, 1 / FPS, you.k = (you.k || X.ck) + 1 / FPS, S.cam[2]);
    else if (slow) C.step(you, 0.1, you.k = (you.k || X.ck) + 0.1, S.cam[2]);
    if (S.shake > 0) S.shake = M.max(0, S.shake - 0.4);
    if (S.flash > 0) S.flash--;
    if (X.selT > 0) X.selT--;
    X.nf++;
  }

  // what the dark was hiding: seen only in the white of a blow. Six coats on hooks, and one of them is not empty
  function hall(X) {
    var i, x, b = X.b, a = X.coat;
    if (!a) { a = X.coat = C.actor('ash7', 'm_hang', 0, false); X.settle(a); a = X.coat2 = C.actor('ash7', 'm_bare', 0, true); X.settle(a); }
    b.d.fill(B[4]); C.poly(b, [-40, 142, 220, 142, 220, 400, -40, 400], B[2]);
    for (i = 0; i < 6; i++) { x = 8 + i * 33; C.box(b, x, -140, 1, 166, 1); spr(b, i === 4 && X.S.flash > 4 && X.S.flash < 11 ? X.coat2 : X.coat, x, 46 + (i & 1) * 4, 1, lit); }
  }

  function paint(X) {
    var S = X.S, L = X.L, b = X.b, you = X.you, me = X.me, D = S.cam[2], sx = S.shake > 0 ? (X.nf & 1 ? 1 : -1) * M.ceil(S.shake) : 0, li, k, i, q, y2, c, n = b.d.length;
    C.texts.length = 0;
    b.D = D; b.x = S.cam[0] + sx; b.y = S.cam[1] - X.off / D + (S.shake > 2 ? (X.nf & 2 ? 2 : -1) : 0);
    if (S.black) { b.d.fill(1); buttons(X); return; }
    if (S.near >= 0) { C.near(b, S.near, X.t); return; }
    li = C.lamp(L);
    if (S.flash > 0) {
      hall(X); q = X.b2 && X.b2.d.length === n ? X.b2 : (X.b2 = C.pic(b.w, b.h)); q.d.fill(0); q.x = b.x; q.y = b.y; q.D = D; if (S.he) C.thing(q, S.he, lit, X.t);
      for (i = 0; i < n; i++) if ((c = q.d[i])) b.d[i] = c === 1 ? B[4] : RED[3];
      spr(b, you, you.x, you.fy + you.y, 1, li, true); return;
    }
    b.d.fill(1);
    if (L.on) { k = M.floor(X.t * 9); C.ell(b, L.x + (C.h(1, k) - 0.5), you.fy + 2, L.r, 9 + M.max(0, L.r - 34) * 0.12, B[0]); }
    if (S.under) S.under(li);
    if (!S.hideYou) spr(b, you, you.x, you.fy + you.y, 1, lit);
    if (S.he) C.thing(b, S.he, li, X.t);
    if (S.husk) spr(b, me, me.x, me.fy + me.y, S.husk, X.far ? near1(li) : li);
    if (S.over) S.over(li);
    if (S.wound) wound(b, S.wound, X.t);
    buttons(X);
  }
  function buttons(X) {
    var b = X.b, y = X.btnY, h = X.btnH, i, x, on, m, D = b.D, bx = b.x, by = b.y;
    b.D = 1; b.x = b.y = 0;
    if (X.two) for (i = 0; i < 2; i++) {
      x = 4 + i * 87; on = X.sel === i && X.selT > 0; C.box(b, x, y, 85, h, X.live || on ? B[2] : RP.stone[2]); C.box(b, x + 1, y + 1, 83, h - 2, on ? B[4] : 1);
      C.text(X.two[i], x + 43, y + (h >> 1) - 4, on ? 1 : X.live ? B[4] : RP.stone[3]);
    } else for (i = 0; i < 3; i++) {
      m = ORDER[i]; x = 4 + i * 58; on = X.sel === i && X.selT > 0;
      C.box(b, x, y, 56, h, X.live || on ? B[2] : RP.stone[2]); C.box(b, x + 1, y + 1, 54, h - 2, on ? B[4] : 1);
      C.text(NAMES[m], x + 28, y + (h >> 1) - 4, on ? 1 : X.live ? B[4] : RP.stone[3]);
    }
    if (X.line) for (i = 0; i < X.line.length; i++) C.text(X.line[i], 90, X.lineY + i * 11, B[4]);
    b.D = D; b.x = bx; b.y = by;
  }

  // ------------------------------------------------------------------------------------------------ what happens
  // wait for a press. f(seconds) runs while you hesitate, and how long it took is kept
  function* ask(X, f) {
    var s = 0, m; X.press = null; X.live = true;
    while (!X.press) { s += 1 / FPS; if (f) f(s); if (X.auto && s > X.auto(X.waits.length)) X.press = X.pick ? X.pick(X.waits.length) : 'S'; yield; }
    m = X.press; X.press = null; X.live = false; X.waits.push(s); X.sel = X.two ? (m === 'S' ? 0 : 1) : ORDER.indexOf(m); X.selT = 9; return m;
  }
  function* act(X, m, both) {                                    // your move, and his if he does the same
    var you = X.you, me = X.me;
    C.play(you, CLIP[m]); you.fast = true; if (both) { C.play(me, CLIP[m]); me.fast = true; }
    X.snd('whoosh'); yield* X.run(0.42);
    C.play(you, 'idle'); you.fast = false; if (both) { C.play(me, 'idle'); me.fast = false; }
  }

  function* chapter(X) {
    var S = X.S, L = X.L, you = X.you, me = X.me, run = X.run, snd = X.snd, i, m, n = 0, at = 0, side = 1;
    X.settle(you); X.settle(me); me.k = you.k; me.t = you.t; X.far = true;
    // how near he is: 0 far away, 3 in front of you. side: which way round you he comes
    function place(p) { var s = 0.24 + 0.76 * M.pow(p / 3, 1.25); S.husk = s; me.x = side > 0 ? 100 + 12 * p / 3 : 22 - 12 * p / 3; me.fy = DEEP(s); me.flip = side > 0; at = p; }
    yield* run(1.8);
    place(0); snd('far'); yield* run(1);
    // 1. you do not see him come. A strike lets him in, a guard holds him back a little, a feint and he is on your other side. If you wait he comes anyway
    while (at < 2.99) {
      m = yield* ask(X, function (t) { var k = M.floor(t / 1.6); if (k > n && at < 2.4) { n = k; place(at + 0.2); snd('step', 0, S.husk); } }); n = 0;
      yield* act(X, m); S.black = true; if (m === 'F' && at < 1.7) side = -side; i = M.min(3, at + (m === 'G' ? 0.6 : 1.05)); if (i > 2.7) { i = 3; side = 1; }
      place(i); snd('step', 0, S.husk); yield* run(0.18); X.settle(me); S.black = false; yield* run(0.4);
    }
    X.far = false;
    // 2. it is you
    yield* run(0.8, function (u) { L.r = 34 + 38 * ease(u); L.x = 50 + 32 * ease(u); }); yield* run(0.5);
    for (i = 0; i < 2; i++) { m = yield* ask(X); if (m === 'S') snd('clink', 0.2); yield* act(X, m, true); yield* run(0.25); }
    me.still = true; snd('hush'); yield* run(0.9);
    m = yield* ask(X); yield* act(X, m); yield* run(0.7);          // he does not do it this time
    C.play(you, 'y_freeze'); yield* run(0.5);
    // 3. what is in there, and then what he offers you
    X.offer = function* (car, TALL) {
      var w0 = [54, 121], y0, h;
      S.wound = w0; yield* run(0.5); X.line = ['He can carry that.']; snd('voice', 0, 'good'); yield* run(1.3);
      X.two = ['I CARRY IT', 'HE CARRIES IT']; m = yield* ask(X); yield* run(0.35); X.line = null;
      if (m === 'S') { X.two = null; C.play(you, 'kneel'); snd('breath'); yield* run(0.9); S.wound = null; yield* run(0.3); return 'kept'; }
      // it goes out of you, over the floor, into that one. And then somebody is standing in there
      snd('cloth'); yield* run(0.3, function (u) { S.wound = [54, 121 + 18 * u * u]; });
      snd('stretch'); yield* run(0.9, function (u) { S.wound = [54 + (me.x - 54) * ease(u), 139]; });
      y0 = me.y; yield* run(0.45, function (u) { S.wound = [me.x, 139 - (139 - (me.fy + me.y - 14)) * ease(u)]; }); C.play(you, 'idle'); X.two = null;
      snd('crack'); C.play(me, 'm_hang'); yield* run(0.5);
      h = Object.assign({}, S.he); yield* run(0.5, function (u) { me.y = y0 * (1 - ease(u)); S.he = Object.assign({}, h, { H: h.H.map(function (v) { return [v[0], v[1] - y0 * ease(u) * 0.6, v[2], v[3]]; }) }); S.wound = [me.x, me.fy + me.y - 14]; }); me.y = 0; snd('soft');
      C.play(me, 'm_bare'); S.over = null; yield* X.to(0.9, Object.assign({}, TALL, { p: [128, 74], c: [125, 42], hd: [117, 26], ha: 0.6, F: S.he.F, H: [[104, 118, 1.7, 0.15], [147, 120, 1.4, 0.15]] })); yield* run(0.4);
      // the one you have to cut down again
      m = yield* ask(X); C.play(you, CLIP[m]); you.fast = true; snd('whoosh'); yield* run(0.23, function (u) { you.x = 50 + 16 * u; });
      snd('slam'); S.shake = 4; S.wound = null; C.play(me, 'm_husk'); me.fast = true; yield* run(0.35); snd('soft'); me.fast = you.fast = false; C.play(you, 'y_freeze'); snd('hush'); yield* run(1.5);
      snd('crack'); yield* X.to(0.07, Object.assign({}, S.he, { ha: -0.7 })); yield* run(0.9); snd('voice', 0, 'again'); yield* run(1.1);
      S.black = true; snd('step', 0.1, 0.8); snd('step', 0.45, 0.5); snd('step', 0.8, 0.3); yield* run(1.2);
      S.he = null; S.over = S.under = null; you.x = 50; C.play(you, 'idle'); C.play(me, 'm_bare'); side = 1; place(0.6); me.y = 0; X.settle(me); X.settle(you); L.r = 34; L.x = 52; L.sq = 0.95; X.far = true; S.black = false; yield* run(0.8);
      return 'gave';
    };
    yield* C.change(X); S.wound = null; X.far = false;
    // 4. your last blow. There is nobody in there
    m = yield* ask(X); S.over = null; C.play(you, CLIP[m]); you.fast = true; snd('whoosh'); yield* run(0.2);
    S.black = true; yield* run(0.2); S.black = false; X.far = false; S.husk = 1; me.x = 84; me.fy = G0; me.flip = true; me.y = 0; me.still = false; C.play(me, 'm_bare'); X.settle(me); L.x = 66; L.r = 44; snd('slam'); S.shake = 4; yield* run(0.16);
    C.play(me, 'm_husk'); me.fast = true; snd('cloth'); yield* run(0.4); snd('soft'); C.play(you, 'idle'); you.fast = me.fast = false; snd('hush'); yield* run(1.5);
    // and he comes to fetch it
    S.he = { p: [100, -60], c: [96, -40], hd: [96, -60], ha: 0, H: [[92, -20, 1.6, 0.1], [92, -20, 1.6, 0.1]], F: null, eb: [1, 1], kn: [1, 1], dir: -1, al: [92, 92], ll: [30, 30], shw: 0, arch: 0, hideTrunk: 1, hideHead: 1, hideA1: 1 };
    snd('stretch'); yield* X.to(1.3, Object.assign({}, S.he, { H: [[86, 134, 1.6, 0.1], [92, -20, 1.6, 0.1]] })); yield* run(0.25); S.he.H = [[86, 136, 1.6, 0.9], [92, -20, 1.6, 0.1]]; snd('crack'); yield* run(0.5);
    snd('rise'); yield* X.to(1.1, Object.assign({}, S.he, { H: [[90, -20, 1.6, 0.9], [92, -20, 1.6, 0.1]] }), function (u) { me.y = -160 * ease(M.min(1, u * 1.35)); });
    S.he = null; S.husk = 0; yield* run(0.7); snd('voice', 0, 'again'); yield* run(1.5);
    snd('light'); S.black = true; X.gone = true; yield* run(0.9);
  }
  C.make = make; C.tick = tick; C.paint = paint; C.chapter = chapter; C.poses = poses;

  // ------------------------------------------------------------------------------------------------ the scene
  var it = null, acc = 0, wrm = 0, img = null, u32 = null, LUT = null, done = false, dirty = true;
  function place_() {
    var E = R.Engine, L = E.lay, old = X.b; if (!old || old.h !== E.H) X.b = C.pic(180, E.H);
    X.off = L.floorY - G0; X.btnY = L.btnY; X.btnH = L.btnH; X.lineY = L.bandY + 6; dirty = true;
  }
  function leave() { if (done) return; done = true; R.Engine.go(R.Scenes.demo ? 'demo' : 'title', null, 0.4); }
  function press(m) { if (X && X.live && !X.press) X.press = m; }

  var scene = {
    enter: function () {
      var i, p;
      poses(); X = make(R.Engine.H, R.Engine.lay.floorY); place_(); done = false; acc = 0; wrm = 0; img = null;
      if (!LUT) { LUT = new Uint32Array(256); for (i = 0; i < 256; i++) { p = R.Pal.rgb[i] || [0, 0, 0]; LUT[i] = (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0; } }
      X.hear = function (n, a, d) { C.sound.play(n, a, d); };
      R.SceneKit.music(null, 0.6); it = chapter(X); it.next(); paint(X);
    },
    exit: function () { C.sound.stop(); X = null; it = null; },
    resize: function () { if (X) { place_(); paint(X); } },
    update: function (dt) {
      var n = 0; if (!X || done) return;
      if (wrm < 40) { if (!(wrm & 1)) C.sound.warm(wrm >> 1); wrm++; } C.sound.dark();
      acc += dt;
      while (acc >= 1 / FPS && n++ < 3) { acc -= 1 / FPS; tick(X); if (it.next().done) { leave(); break; } dirty = true; }
      if (acc > 0.1) acc = 0;
    },
    draw: function (g) {
      var b, i, t; if (!X) return; if (dirty) { paint(X); dirty = false; } b = X.b;
      if (!img || img.height !== b.h) { img = g.createImageData(180, b.h); u32 = new Uint32Array(img.data.buffer); }
      for (i = 0; i < b.d.length; i++) u32[i] = LUT[b.d[i]];
      g.putImageData(img, 0, 0);
      for (i = 0; i < C.texts.length; i++) { t = C.texts[i]; R.Font.draw(g, t[0], t[1], t[2], t[3], CENTER); }
    },
    down: function (x, y) { if (X && y >= X.btnY - 4) press(X.two ? (x < 90 ? 'S' : 'F') : ORDER[M.max(0, M.min(2, M.floor(x / 60)))]); return false; },
    key: function (k) { if (NAMES[k]) press(k); else if (k === 'OK') press('S'); },
    back: function () { leave(); }
  };
  var CENTER = { align: 'center' };
  R.Scenes = R.Scenes || {};
  R.Scenes.demo_cruel = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
