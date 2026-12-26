// SHOW ME MY RIVAL 2.0 - the Fever Ward: what you win there, the blows that meet, and the three that end it. Flags and tools as in _fort.js.
// Everything in here is wet linen and somebody who falls. You run in it, wring it, are held up by it.
// Its tools (linen, Cloth, drape, rope, fist) are R.FeverY, made in fever_deeds.js, which is loaded first.
(function (R) {
  'use strict';
  if (!R.Fort||!R.Rig7||!R.Grit||!R.FeverY) return;
  var M=Math,PI=M.PI,F=R.Fort,H=F.H,G=R.Rig7,V7=G.POSE.rival,h=R.Grit.h,sfx=H.sfx,cl=H.cl,rad=H.rad,near=H.near;
  var Y=R.FeverY,Y0=Y,wet=Y.wet,lay=Y.lay,beat=Y.bt,tw=Y.tw,ward=Y.ward,mix=Y.mix,clip=Y.clip,along=Y.along,mesh=Y.mesh,tone=Y.tone,Cloth=Y.Cloth,pt=Y.pt,tip=Y.tip,drape=Y.drape,rope=Y.rope,crutch=Y.crutch,fist=Y.fist,drip=Y.drip,slapSnd=Y.slap,thud=Y.thud,shroud=Y.shroud;
  // the end of a whip (e) follows the hand, its middle (m) follows both, later: that is all there is to it
  function lash(q,a,d,dt) {var u=M.min(1,dt*16),z=q.hit || {x:a.x-d*20,y:M.min(-2,a.y+14)},i,v; q.e[0]+=(z.x-q.e[0])*u; q.e[1]+=(z.y-q.e[1])*u; u *= 0.55; q.m[0]+=((a.x+q.e[0])/2-q.m[0])*u; q.m[1]+=((a.y+q.e[1])/2-12-q.m[1])*u; q.q=[]; for (i=0; i<10; i++) {v=i/9; q.q.push([a.x*(1-v)*(1-v)+2*v*(1-v)*q.m[0]+v*v*q.e[0],a.y*(1-v)*(1-v)+2*v*(1-v)*q.m[1]+v*v*q.e[1]]);}}
  function home(S,a) {return S.mid+(a===S.P ? -33:33);}

  // ======================== poses. Same units and letters as poses7.js
  var NO = {l:0,in:2,s:205},BARE = {l:0,s:-90};
  function y(q) {return mix(NO,q);} function b(q) {return mix(BARE,q);}
  // the sheet between your two hands, like a cape; and wrung: one hand over, one under, and the whole back goes with it
  clip('fy_cape',[200,200],{loop:true,fast:0.08},null,[y({h:[-3,10],n:[-2,19],b:0.6,f:[6,0],g:[-8,0],a:[0,25],e:1,o:[16,23],of:1,r:2}),y({h:[-3,9.8],n:[-2.4,18.7],b:0.7,f:[6,0],g:[-8,0],a:[0,24.6],e:1,o:[16,22.4],of:1,r:4})]);
  clip('fy_wring',[160,160],{loop:true,fast:0.07},null,[y({h:[-4,8.4],n:[3,15.4],b:-1.2,f:[7,0],g:[-9,0],a:[13,20],e:1,o:[7,8],of:1,y:26,t:-20,r:-14}),y({h:[-5,9],n:[-4,18],b:1.2,f:[7,0],g:[-9,0],a:[6,9],o:[12,21],oe:1,of:1,y:-24,t:20,r:12})]);
  clip('fy_whip',[90,60,60,260],{contact:2,snap:[0.3,0,0,0],fast:0.03},null,[y({h:[-3,9],n:[-6,17],b:1,f:[6,0],g:[-8,0],a:[-13,21],e:1,o:[6,13],y:60,t:-40,r:8}),y({h:[0,9.4],n:[0,18.6],f:[8,0],g:[-7,0],a:[-3,30],e:1,o:[2,12],y:10,r:6}),y({h:[4,8.4],n:[9,15.6],b:-1,f:[11,0],g:[-9,0],a:[19,19],o:[-6,14],y:-30,t:24,r:-8}),y({h:[3,8],n:[7,14.6],b:-1.2,f:[11,0],g:[-9,0],a:[16,9],o:[-6,12],y:-30,t:24,r:-14})]);
  // he is asleep on your shoulder, you hold him: under the arm, and flat on his back
  clip('fy_slump',[500,500],{loop:true,fast:0.1},[{h:[-9,11],n:[4,20],b:-2,f:[-13,0],g:[-19,0],k:[1,1],a:[12,16],s:-62,l:15,o:[11,12],of:1,r:-52},{h:[-9,10.6],n:[4,19.4],b:-2.3,f:[-13,0],g:[-19,0],k:[1,1],a:[12,15.4],s:-66,l:15,o:[11,11],of:1,r:-58}]);
  clip('fy_hug',[500,500],{loop:true,fast:0.08},null,[y({h:[-3,10.4],n:[-3,19.6],b:1,f:[6,0],g:[-8,0],a:[12,15],o:[12,20],oe:1,of:1,fg:1,r:14}),y({h:[-3.4,10],n:[-3.6,19],b:1.3,f:[6,0],g:[-8,0],a:[12,14.4],o:[12.4,18.6],oe:1,of:1,fg:1,r:8})]);
  clip('fy_pat',[140,140],{loop:true,fast:0.04},null,[y({h:[-3,10.4],n:[-3,19.6],b:1,f:[6,0],g:[-8,0],a:[12,15],o:[13,24],oe:1,of:1,fg:1,r:6}),y({h:[-3,10.2],n:[-3,19.4],b:1,f:[6,0],g:[-8,0],a:[12,15],o:[11,20],oe:1,of:1,fg:1,r:4})]);
  // your chest, offered; and the heel that was meant all the time
  clip('fy_open',[360,360],{loop:true,fast:0.09},null,[y({h:[0,11.4],n:[-1.4,20.4],b:1.6,f:[4.6,0],g:[-5,0],a:[-11,17],e:1,o:[10,20],oe:1,fg:1,r:18}),y({h:[0.4,11.2],n:[-1,20.2],b:1.8,f:[4.6,0],g:[-5,0],a:[-11.4,18],e:1,o:[10.6,21],oe:1,fg:1,r:24})]);
  clip('fy_heel',[90,60,300],{contact:1,snap:[0.4,0,0],fast:0.03},null,[y({h:[-1,9.6],n:[-3,18],b:0.6,f:[3,6],g:[-4,0],a:[-9,14],o:[8,18],fg:1,r:6}),y({h:[-3,7.4],n:[-10,13.4],b:0.8,f:[17,3],g:[-4,0],a:[-15,7],o:[-4,19],oe:1,fg:1,r:20}),y({h:[-3,7.6],n:[-9,14],b:0.6,f:[14,7],g:[-4,0],a:[-15,7],o:[-3,20],oe:1,fg:1,r:12})]);
  // what a man on a crutch does without it: for one breath nothing at all
  clip('fy_hang',[140,300],{fast:0.05},[b({h:[1,15.4],n:[6,26],b:-0.6,f:[1,0],g:[-7,1],a:[11,18],o:[-7,20],fg:1,r:0}),b({h:[2,15],n:[9,25],b:-0.8,f:[0,0],g:[-9,3],a:[12,13],e:1,o:[-9,26],oe:1,fg:1,r:-34})]);
  clip('fy_topple',[110,80,70,500],{contact:3,fast:0.04},[b({h:[2,14],n:[11,21],b:-0.8,f:[0,0],g:[-10,4],a:[18,18],o:[6,30],oe:1,fg:1,r:0}),b({h:[3,11],n:[15,14],f:[-3,1],g:[-12,7],a:[22,9],o:[20,16],fg:1,r:14}),b({h:[3,6],n:[16,7],f:[-8,1],g:[-14,9],a:[24,2],o:[22,3],fg:1,r:14}),b({h:[2,4],n:[14,4.2],b:0.4,f:[-12,0],g:[-13,1.6],a:[23,1],o:[18,1],fg:1,r:-20})]);
  // two cards of one house
  var LB=[{h:[-9,11.6],n:[4,20.4],b:-1.2,f:[-5,0],g:[-15,0],a:[6,8],s:-78,l:14,o:[3,7],r:-30},{h:[-9,11.2],n:[4.6,19.6],b:-1.5,f:[-5,0],g:[-15,0],a:[6.4,7],s:-74,l:13,o:[3,6],r:-36}],LY=[{h:[-7,9.4],n:[3,17.4],b:-0.8,f:[-4,0],g:[-12,0],a:[4,6],s:-70,l:9,o:[2,6],r:2},{h:[-7,9],n:[3.4,16.8],b:-1,f:[-4,0],g:[-12,0],a:[4,5.6],s:-66,l:9,o:[2,5.4],r:-4}];
  clip('fy_lean',[420,420],{loop:true,fast:0.12},LB,LY);
  clip('fy_butt',[170,60,240],{contact:1,snap:[0.6,0,0.3],fast:0.03},[mix(LB[0],{n:[-9,24],b:1.6,a:[2,10],r:26}),mix(LB[0],{h:[-4,12],n:[11,19.6],a:[4,10],r:-28}),mix(LB[0],{h:[-4,13.4],n:[3,24],b:0,a:[6,10],r:-10})],[mix(LY[0],{n:[-9,17.4],b:1.4,a:[0,8],r:28}),mix(LY[0],{h:[-2,9.6],n:[9,17.6],a:[2,8],r:-20}),mix(LY[0],{h:[-3,10.4],n:[1,19.4],b:0,a:[3,8],r:-6})]);
  // a blow with all he has, and it is not enough to bend a sleeve
  clip('fy_heavy',[260,300],{loop:true,fast:0.1},[{h:[-3,12.6],n:[2,22.6],b:-1,f:[7,0],g:[-9,0],a:[6,31],e:1,s:74,o:[-7,11],r:-8},{h:[-3.6,12.2],n:[0,22.4],b:-0.4,f:[7,0],g:[-9,0],a:[3,30],e:1,s:98,o:[-8,13],r:4}]);
  clip('fy_rest',[300,300],{loop:true,fast:0.1},[{h:[-4,12],n:[3,21],b:-1.8,f:[7,0],g:[-9,0],a:[13,17],s:6,o:[-3,7],r:-40},{h:[-4,11.6],n:[3.6,20.2],b:-2,f:[7,0],g:[-9,0],a:[13,16.4],s:4,o:[-3,6.4],r:-46}]);
  clip('fy_finger',[200,500],{fast:0.12},null,[y({h:[-1,11.2],n:[0,20.2],f:[4,0],g:[-5,0],a:[-4,9.4],o:[9,17],of:1,r:4}),y({h:[0,11.2],n:[2,20],b:-0.4,f:[5,0],g:[-5,0],a:[-4,9.4],o:[16.4,20],of:1,r:8})]);
  // his crutch is caught, level, and what is done to it is done to his whole back
  (function () {var q = {h:[1,12.6],n:[6,22],b:-0.8,f:[9,0],g:[-9,0],a:[17,20],s:2,o:[12,18],of:1,r:-8}; clip('fy_stuck',[200,200,200],{fast:0.06},[mix(q,{n:[4,21],a:[17,22],e:1,y:34,t:-22,r:16}),mix(q,{h:[0,11],n:[9,17],b:-1.6,a:[18,16],s:6,y:-34,t:26,r:-34}),mix(q,{h:[-2,9.6],n:[1,18.6],b:1.4,f:[10,0],g:[-11,0],k:[1,1],a:[16,21],e:1,s:-4,y:50,t:-40,r:34})]);})();
  // over your shoulder like a sack; and on the tips of the toes, both of you
  clip('fy_sack',[150,150],{loop:true,fast:0.08},[b({h:[0,10],n:[11,5],b:2.4,f:[-7,-2],g:[-9,1],a:[15,-6],o:[12,-7],r:-40}),b({h:[0,10.4],n:[11,4],b:2.6,f:[-8,0],g:[-8,-2],a:[13,-7],o:[14,-6],r:-50})]);
  (function () {function w(H0,N0,o) {return [[5,0,-4,0],[7,4,-4,0],[9,0,-4,0],[5,0,1,4]].map(function (q,i) {return mix(o,{h:[0.4,H0+(i & 1)],n:[0,N0+(i & 1)],b:0.8,f:[q[0],q[1]],g:[q[2],q[3]],a:[4,H0+3],o:[3,H0+5],r:6});});} clip('fy_tip',[90,90,90,90],{loop:true,fast:0.05},w(15,26,BARE),w(11,20,NO));})();
  // backwards, straight as a board
  (function () {var p=b({h:[0,16],n:[0,27],f:[4,0],g:[-3,0],a:[-6,17],o:[6,18],fg:1,r:8}),q=mix(p,{a:[-11,25],e:1,o:[11,27],oe:1}); function T(a,d,up) {return G.turned(mix(a,{r:0}),d,[1.45,1.66],0,0,up||0);} clip('fy_board',[300,300,240,160,600],{contact:4,fast:0.12},[T(p,5),T(p,18),T(q,42),T(q,68),T(q,84,2)]);})();
  // two hands low on an iron rail
  clip('fy_bedwalk',V7.walk.map(function () {return 150;}),{loop:true,even:1,feet:1,fast:0.14,go:[30,0]},V7.walk.map(function (p) {return mix(p,b({h:[p.h[0]-3,p.h[1]-3],n:[4,21],b:-1.8,a:[13,13],o:[12,14],of:1,r:-34}));}));
  clip('fy_haul',[200,200],{loop:true,fast:0.06},null,[y({h:[-1,8],n:[6,15],b:-1,f:[6,0],g:[-8,0],a:[-6,20],e:1,o:[-5,22],oe:1,r:-6}),y({h:[0,7.6],n:[7,14],b:-1.2,f:[6,0],g:[-8,0],a:[-5,18.6],e:1,o:[-4,21],oe:1,r:-10})]);
  clip('fy_throw',[120,80,300],{contact:1,snap:[0.4,0,0],fast:0.05},null,[y({h:[-3,8.6],n:[-6,16],b:1,f:[6,0],g:[-8,0],a:[-12,9],o:[-10,12],y:40,r:6}),y({h:[2,11],n:[5,20],f:[9,0],g:[-7,0],a:[13,28],e:1,o:[10,30],oe:1,fg:1,of:1,r:14}),y({h:[1,11],n:[2,20],b:0.4,f:[8,0],g:[-7,0],a:[13,24],o:[11,26],fg:1,of:1,r:10})]);

  // ======================== what every move here does. S.fx.C: sheets that fly in this move
  function add(cell,id,who,flags,fn) {
    F.add('fever',cell,id,who,flags,function* (c,A,L,d,S) {
      var o=S.o,bed0=o.bed0=o.bed,C=S.fx.C=[]; S.fx.hook=function (dt) {for (var i=0; i<C.length; i++) C[i].step(dt);}; S.fx.front.push(function (g,ox,fy) {for (var i=0; i<C.length; i++) if (!C[i].behind) C[i].draw(g,ox,fy);}); S.fx.back.push(function (g,ox,fy) {for (var i=0; i<C.length; i++) if (C[i].behind) C[i].draw(g,ox,fy);});
      try {yield* fn(c,A,L,d,S,S.kit,C);} finally {o.wrap=null; if (S.o.end===null||c.won!=='p') S.V.swath=S.V.noprop=false; if (bed0) {o.bed=bed0;} A.alpha=L.alpha=1;}
   });
 }
  function soak(C,t) {C.forEach(function (q) {tw(q.o,'gone',1,t||0.35,'in');});}      // a sheet on the floor goes black with water and is floor
  function stay(S,n,w) {S.fyLast=n; var o=S.settle,q=S.o,f; S.settle=function* () {S.settle=o; if (w) {f=S.st.front=function (g,ox,fy) {if (S.o===q) shroud(g,S.V,w,ox,fy); else if (S.st.front===f) S.st.front=null;};}};}              // after a last blow nobody walks him back, and what lies on him stays (w)
  // a sheet that hangs right before us from a line far over the picture. f(u, y) -> [push, light]: what stands behind it
  function hung(g,x,w,hem,o,ox,fy,f) {var p=[],nu=8,nv=12,i,j,u,v,Y,t=R.Engine.time||0,s=o.sway||0; for (j=0; j<=nv; j++) for (i=0; i<=nu; i++) {u=i/nu; v=j/nv; Y = -260+(hem+260)*v; p.push(x-ox+(u-0.5)*w*(1+0.06*M.sin(v*7+o.sd))+v*v*(s+3*M.sin(t*1.7+o.sd+u)),fy+Y+1.5*M.sin(u*9+t*2)*v);}
    wet(); mesh(p,nu,nv,function (u,v) {var a=tone(u,v,o),q; if (a<0||!f) return a; q=f((u-0.5)*w,-260+(hem+260)*v); return q===null?a:q;}); lay(g);}
  // you, pressed into it from behind: hood, a shoulder, one arm up with the blade. b: { x, y, d, k }
  function form(b) {return function (x,Y) {if (!(b.k>0.05)||Y<b.y-46) return null; var d=b.d,k=b.k,f=b.y; return Y0.press(x,Y,[[b.x,f,b.x+d,f+3,5.4*k],[b.x-d*3,f+11,b.x+d*4,f+11,4.4*k],[b.x-d,f+12,b.x-d*2,f+26,5*k],[b.x+d*4,f+10,b.x+d*11,f+3,2.4*k],[b.x+d*11,f+3,b.x+d*9,f-8,2*k],[b.x+d*9,f-9,b.x-d*3,f-23,1*k]],k);};}
  function bed(S,g,q,ox,fy) {ward('bed',g,q.x-ox,fy+(q.y||0),1);}

  // ======================== STRIKE against his FEINT

  // He goes away behind the washing. You run straight through it: each sheet stays on you, and what falls on him in the end is a white mountain
  add('S','mountain','p','h',function* (c,A,L,d,S,k,C) {
    var w = {k:0,sd:4,low:4},n,x,q;
    near(S,1.08); k.play(L,'tell_F',0.2,0,3); k.play(A,'low',0.14,0,0); yield 0.12; k.go(L,L.x+d*12,0.3,k.eIO); k.go(A,A.x-d*36,0.2,k.eOut); A.skid=0.2; sfx('curtain',0.7,0.5); yield 0.2;
    S.fx.front.push(function (g,ox,fy) {if (w.k>0) drape(g,A,w,ox,fy);});
    k.play(A,'sprint'); x=A.x; for (n=0; n<3; n++) {q=0.16+n*0.035; k.go(A,x+(L.x-d*40-x)*(n+1)/3,q,k.eLin); A.haste=1.1-n*0.16; sfx('step',0.9-n*0.14); yield q*0.55; ward('tear',S,A.x+d*9,'run',d); slapSnd(1-n*0.17,0.9); sfx('curtain_fall',1-n*0.1,0.6); k.kick(d * -3,0); k.shake(1+n); drip(S,A.x,-26,6,rad(d,PI)); w.k=w.k||0.8; tw(w,'k',1.1+n*0.75,0.1,'out'); w.sd=4+n; if (n===1) {L.flip=d>0; k.play(L,'stand',0.2); sfx('tick',0.7);} sfx('step',0.8-n*0.14,1); yield q*0.45;}      // heavier with each
    k.play(L,'tell_G',0.3,0,2); k.go(L,L.x+d*2,0.3); k.play(A,'leap',0.1); k.hop(A,L.x+d*2,42,0.46,-4); tw(w,'k',6,0.34,'out'); tw(w,'low',-9,0.2); S.st.top='r'; near(S,1,L.x-d*12); sfx('whoosh_s',0.45); sfx('silence',1,0.4); yield 0.28; k.play(A,'star'); yield 0.16;
    H.ground(A,k); A.y = -2; A.x=L.x-d*8; w.low=0; k.play(A,'slam',0.12,1,2); H.land(c,S,d); S.st.top='p'; L.y=0; k.play(L,'slam',0.1,1,2); k.go(L,L.x+d*5,0.16,k.eOut); slapSnd(0.45,1); thud(S,L.x,1); drip(S,L.x-14,-8,12,PI+0.6); drip(S,L.x+14,-8,12,-0.6); tw(w,'k',5.4,0.12,'out'); k.hold(0.06); yield 0.3;
    k.play(A,'rise',0.3); A.y=0; tw(w,'k',1.3,0.3); near(S,1.12); sfx('curtain',0.6,0.6); k.play(L,'nd_crawl'); L.flip=d<0; k.go(L,home(S,L)+d*26,0.7,k.eIO); yield 0.3;      // the mountain gets up. He creeps out on the other side
    q=pt(A,2); w.k=0; C.push(new Cloth({x:A.x-11,y:q.y-10,w:22,l:27,sd:9,vx:-d*70,vy:-60,slack:1})); k.play(A,'heave',0.3,1,3); A.flip=d>0; sfx('curtain',1.1,0.7); k.go(A,home(S,A)+d*20,0.44,k.eIO); yield 0.3; A.flip=d<0; k.play(A,'land',0.2); soak(C); yield 0.2;
 });

  // A bed comes out of the dark, and your boot is behind it. It takes him off his feet and away through two sheets. What comes back is the bed
  add('S','bed','p','',function* (c,A,L,d,S,k,C) {
    var q = {x:A.x-d*76,y:0},x,on=true,n,x1; S.o.bed=null;
    S.fx.back.push(function (g,ox,fy) {if (on&&!q.top) bed(S,g,q,ox,fy);}); S.fx.front.push(function (g,ox,fy) {if (on&&q.top) bed(S,g,q,ox,fy);});
    near(S,1.05); k.play(L,'tell_F',0.24,0,3); k.play(A,'catch',0.14,0,1); A.flip=d>0; tw(q,'x',A.x+d*4,0.26,'in'); sfx('wheel_arm',0.7,0.8); sfx('clank',0.5,0.5); yield 0.2; k.lift(A,-20,0.1); A.flip=d<0; k.play(A,'bigboot',0.2,0,1); yield 0.1; q.x=A.x+d*20; k.lift(A,0,0.06,k.eIn); tw(q,'x',A.x+d*27,0.06); yield 0.06;
    k.cut(A,'bigboot',0.05); yield 0.05; H.ground(A,k); sfx('clang',0.55); sfx('shove',0.9); k.ring(A.x+d*16,-18,20,1,0.16,23,3); k.hold(0.04); x=L.x; tw(q,'x',x-d*14,0.13,'lin'); k.play(L,'tell_G',0.1,0,1); k.spark(A.x+d*26,-2,8,rad(-d,0.4),0.8,200,23,22); yield 0.12;
    H.land(c,S,d); sfx('clank',0.6); L.flip=d<0; L.flip=d>0; k.play(L,'slam',0.24,0,2); q.top=false; k.halt(L); L.trail=0.3; tw(L,'y',-17,0.1,'out'); x1=x+d*130; tw(q,'x',x1,0.6,'lin'); tw(L,'x',x1+d*6,0.6,'lin'); S.st.cam.hold=A.x+d*52; S.st.cam.zf=1;
    for (n=0; n<2; n++) {yield 0.13; ward('tear',S,L.x+d*8,'run',d); slapSnd(0.9-n*0.2,0.9); k.shake(2.4); drip(S,L.x,-24,8,rad(d,PI)); C.push(new Cloth({x:L.x-14,y:-48,w:28,l:34,sd:3+n,vx:d*(190-n*50),vy:-40,slack:1}));}      // each comes along for a way
    k.play(A,'stand',0.3); yield 0.26; L.hidden=true; k.halt(L); on=false; sfx('door_burst',0.5,0.6); sfx('clank',0.4,0.8); k.shake(3); soak(C,0.4); yield 0.1;
    // it comes back at once, and nobody lies in it. It bumps against your knees; and behind the rail he gets up
    on=true; q.top=false; q.x=S.mid+d*132; n=A.x+d*34; tw(q,'x',n,0.5,'in'); for (x=0; x<3; x++) {sfx('string',1.7-x*0.12,0.3); sfx('tick_low',0.8,0.6); yield 0.166;} sfx('clank',0.9,0.7); k.shake(1.6); k.play(A,'stagger',0.2,0,1); tw(q,'x',n+d*5,0.1); k.halt(L); L.y=0; L.x=L.px=n+d*30; L.hidden=false; L.flip=d>0; k.play(L,'fi_wakeup',0.36,0,2); sfx('hunt_breath',0.8,0.7); yield 0.34; k.play(L,'fy_bedwalk',0.3,0,1); sfx('step',0.6,0.5); yield 0.2; k.play(A,'kick',0.3,0,1); yield 0.16; sfx('clank',0.8,0.5); k.play(A,'land',0.16); on=false; if (S.o.bed0) {S.o.bed=S.o.bed0; S.o.bed.x=q.x; S.o.bed.v=d*95; S.o.bed.white=1;} yield 0.16;      // your foot stops it
 });

  // ======================== GUARD against his STRIKE

  // You hold a wet sheet out to him. His blow goes in and is gone. You fold it over, and wring; he pulls, and you let go of one end
  add('G','wring','p','h',function* (c,A,L,d,S,k,C) {
    var m = {on:false,tws:1,w:4,sag:0},ch = {on:false,m:null},w,n,x=A.x;
    near(S,1.2); k.play(L,'tell_S',0.26,0,3); k.play(A,'catch',0.1,0,1); ward('tear',S,A.x+d*8,'pull',-d); sfx('curtain_fall',1.1,0.5); yield 0.1; k.play(A,'fy_cape');
    w=new Cloth({x:A.x,y:-34,w:30,l:33,sd:5,W:60,slack:1,balls:function () {var t=L.clip==='thrust'?tip(L):null; return t?[[t.x,t.y,5],[t.x+d*6,t.y,4]]:[];},pin:function (i,j,nu) {var a; if (j||i&&i<nu) return null; a=pt(A,(i===0)===(d>0)?11:16); return [a.x,a.y];}}); C.push(w);
    S.fx.front.push(function (g,ox,fy) {var a=pt(A,11),e=pt(A,16); if (w.on) {fist(g,a.x-ox,fy+a.y,d); fist(g,e.x-ox,fy+e.y,d);}});
    slapSnd(1.1,0.5); yield 0.18; k.cut(L,'thrust',0.17); L.trail=0.12; k.go(L,A.x+d*57,0.17,k.eIn); sfx('swing',0.6); yield 0.17;
    sfx('bow',0.5,0.9); slapSnd(0.55,0.9); k.hold(0.05); k.shake(1.2); L.haste=0; k.go(A,x-d*5,0.12,k.eOut); A.skid=0.1; near(S,1.55,(A.x+L.x)/2-d*4); yield 0.2;      // no steel, no bone. Like a fist into a bed
    w.on=false; m.on=true; S.st.top='p'; ch.on=false;
    S.fx.front.push(function (g,ox,fy) {
      var a,e,t,i,q; if (m.on) {a=pt(A,11); e=pt(A,16); t=tip(L); t.x=A.x+d*cl((t.x-A.x)*d+5,25,32); t.y=cl(t.y,-36,-25); for (i=0; i<2; i++) {q=i?e:a; rope(g,[[q.x,q.y],[(q.x+t.x)/2,(q.y+t.y)/2+m.sag],[t.x,t.y+(i ? -2:2)]],m.w,m.tws*0.6,ox,fy);} rope(g,[[t.x-5,t.y+4],[t.x-1,t.y-5],[t.x+3,t.y+5],[t.x+7,t.y-4]],3.6,2,ox,fy); fist(g,a.x-ox,fy+a.y,d); fist(g,e.x-ox,fy+e.y,d);}
      if (ch.on&&ch.q) {rope(g,ch.q,3.2,5,ox,fy); a=pt(A,11); fist(g,a.x-ox,fy+a.y,d);}
   });
    for (n=0; n<3; n++) {k.play(A,'fy_wring',0.02,n & 1?0:1,n & 1?0:1); tw(m,'tws',3+n*2.4,0.12,'out'); tw(m,'w',3.4-n*0.5,0.12); sfx('string',1-n*0.16,0.9); sfx('string',0.6-n*0.08,0.6); drip(S,tip(L).x,-24,9); L.haste=1; k.play(L,'fy_stuck',0.02,n,n); k.go(L,A.x+d*(76-n*3),0.1); k.shake(1+n*0.6); k.punch(0.04); yield 0.17;}
    k.play(L,'heave',0.2,0,0); k.go(L,L.x+d*5,0.16); k.go(A,A.x+d*5,0.16); sfx('resist',0.7,0.6); yield 0.17;      // he pulls with everything
    m.on=false; ch.on=true; ch.e=[L.x-d*12,-26]; ch.m=[L.x-d*24,-20]; w=S.fx.hook; S.fx.hook=function (dt) {w(dt); lash(ch,pt(A,11),d,dt);}; k.play(L,'stagger',0.24,1,3); k.go(L,L.x+d*8,0.2,k.eOut); sfx('string',1.6); near(S,1.1); k.cut(A,'fy_whip',0.2); yield 0.14; k.go(A,L.x-d*58,0.07,k.eIn); sfx('whoosh_f',1.3); yield 0.05;
    ch.hit = {x:L.x-d*5,y:-40}; k.line(A.x+d*18,-38,L.x,-42,5,0.18); k.ring(L.x-d*4,-42,26,1,0.16,23,3); sfx('screen_cut',1.4,0.8); slapSnd(1.5,1); H.land(c,S,d); drip(S,L.x,-42,16,rad(d,-0.5)); k.play(L,'whirl'); L.trail=0.2; k.go(L,home(S,L)+d*27,0.4,k.eOut); yield 0.1; ch.hit=null; yield 0.28;
    k.play(L,'kneel',0.16); sfx('step',0.5); yield 0.18; ch.on=false; C.push(new Cloth({x:A.x+d*12,y:-14,w:9,l:16,sd:2,n:2})); slapSnd(0.7,0.4); k.play(A,'land',0.16); yield 0.18; soak(C,0.2); yield 0.12;
 });

  // The blow has lifted him on to his toes, and there he falls asleep. You were ready for everything, only not to hold somebody. Then you put him down
  add('G','lullaby','p','',function* (c,A,L,d,S,k) {
    var n,x;
    near(S,1.15); k.play(A,'tell_G',0.16,0,2); k.play(L,'fy_heavy'); k.go(L,A.x+d*50,0.42,k.eIO); sfx('hunt_breath',0.8,0.6); sfx('step',0.6); yield 0.22; sfx('step',0.5); yield 0.22;
    k.play(L,'fy_topple',0.5,0,1); k.go(L,A.x+d*27,0.24,k.eIn); sfx('whoosh_s',0.5,0.5); k.play(A,'deflect',0.2,0,0); yield 0.2; A.haste=1; k.play(A,'fy_hug'); k.play(L,'fy_slump'); S.st.top='p'; k.go(A,A.x-d*5,0.12,k.eOut); k.go(L,A.x+d*21,0.12); sfx('shove',0.5,0.7); sfx('curtain',0.9,0.4); k.shake(1.4); near(S,1.6,A.x+d*9); yield 0.2;
    sfx('silence',1,0.6); sfx('hunt_breath',0.6,0.5); yield 0.28; k.play(A,'fy_pat'); for (n=0; n<2; n++) {yield 0.14; sfx('step',1.5,0.25); yield 0.14;}      // there, there
    near(S,1.08); k.play(A,'heave',0.24,0,0); x=A.x; k.play(L,'flung',0.3,0,3); k.halt(L); tw(L,'y',-40,0.2,'out'); tw(L,'x',x+d*2,0.2); sfx('yank',0.6); yield 0.2; k.ts(0.4); yield 0.03; k.ts(1); k.play(A,'heave',0.2,1,2); k.halt(L); tw(L,'x',x+d*36,0.11,'in'); tw(L,'y',0,0.11,'in'); k.play(L,'slam',0.12,0,0); yield 0.11;      // over your hip, flat, with your whole back in it
    H.land(c,S,d); L.y=0; L.flip=d<0; k.play(L,'slam',0.34,1,4); sfx('land',0.7,0.9); thud(S,L.x,1); k.ring(L.x,-1,50,0.24,0.3,11,4); k.hold(0.07); yield 0.36;
    k.play(A,'fy_finger',0.2,0,0); k.go(A,L.x-d*24,0.2,k.eIO); near(S,1.25); yield 0.2; k.play(L,'slam',0.1,3,3); sfx('hunt_breath',1,0.4); yield 0.12; k.play(A,'stand',0.16); k.go(A,A.x-d*12,0.2); L.flip=d>0; k.play(L,'kneel',0.2); yield 0.22;      // he wakes
 });

  // ======================== FEINT against his GUARD

  // You open your arms: here. He knows what a blow is worth in this house. While he thinks about it, your heel has his crutch
  add('F','gift','p','h',function* (c,A,L,d,S,k) {
    var q = {on:0,x:0,y:0,a:PI/2},x=L.x,n;
    S.fx.front.push(function (g,ox,fy) {var e; if (!q.on) return; if (q.on===2) {e=pt(A,11); q.x=e.x-M.cos(q.a)*20; q.y=M.min(-1,e.y+M.sin(q.a)*20);} crutch(g,q.x-ox,fy+q.y,q.a); if (q.on===2) fist(g,pt(A,11).x-ox,fy+pt(A,11).y,d);});
    near(S,1.15); k.play(L,'guard',0.2,0,2); k.play(A,'walk'); k.go(A,x-d*42,0.3,k.eLin); sfx('step',0.8); yield 0.28; k.play(A,'fy_open'); sfx('step',0.7); near(S,1.42,x-d*20); yield 0.26;
    sfx('tick',0.8); k.play(L,'tell_S',0.24,0,1); yield 0.26; k.play(L,'stand',0.26); sfx('tick',0.6); sfx('hunt_breath',1,0.4); yield 0.3;      // yes. No. It is a gift
    k.cut(A,'fy_heel',0.09); k.go(A,x-d*34,0.09,k.eIn); near(S,1.15); yield 0.09; q.on=1; q.x=x-d*10; q.y=0; q.a=PI/2; sfx('clank',0.9); sfx('step',1.2,0.7); k.hold(0.06); k.shake(2); k.spark(q.x,-3,8,rad(-d,-0.8),1.2,170,23,22); tw(q,'y',-64,0.3,'out'); tw(q,'x',x-d*22,0.52,'lin'); tw(q,'a',PI/2+d*6.28,0.52,'lin'); k.play(L,'fy_hang',0.2); sfx('whoosh_f',1.2,0.6); yield 0.3;      // he leans on it. It is not there
    sfx('silence',1,0.4); yield 0.1; k.play(L,'fy_topple',0.3,0,1); k.go(L,x-d*4,0.24,k.eIn); tw(q,'y',-26,0.2,'in'); k.play(A,'catch',0.16,0,1); yield 0.2; q.on=2; q.a=PI/2; sfx('lock',1.2,0.7); k.play(A,'fy_whip',0.02,0,0); q.a=PI/2+d*0.6; k.go(A,x-d*40,0.08); yield 0.08;
    k.cut(A,'fy_whip',0.09); tw(q,'a',PI/2-d*1.25,0.1,'in'); sfx('swing',0.6); yield 0.09; k.slash(A.x+d*10,-28,38,rad(d,0),d,9,0.8,1); H.land(c,S,d); k.hold(0.05); near(S,1.04); k.play(L,'flung',0.34,0,5); L.trail=0.3; k.hop(L,x+d*34,26,0.36); sfx('step',0.7,0.9); yield 0.36;      // with his own leg, so to speak
    H.ground(L,k); L.flip=d<0; k.play(L,'fy_topple',0,3,3); thud(S,L.x,0.7); yield 0.16; q.on=1; q.x=A.x+d*16; q.y = -20; q.a=PI/2-d*0.5; k.play(A,'fy_throw',0.3,1,2); tw(q,'x',L.x-d*6,0.3,'lin'); tw(q,'a',PI/2-d*6.9,0.3,'lin'); tw(q,'y',-46,0.15,'out'); yield 0.15; tw(q,'y',-3,0.15,'in'); yield 0.15; sfx('clank',0.8,0.7); q.a=d>0?0.04:PI-0.04; q.x=L.x-d*22; q.y = -2; k.shake(1); L.flip=d>0; k.play(L,'kneel',0.24); yield 0.2;      // you give it back. He needs it
 });

  // Two sheets, and you are in both. He beats the one flat, then the other. Under the hem of the first a hand comes out
  add('F','hems','p','',function* (c,A,L,d,S,k,C) {
    var x=L.x,s=[{x:x-d*33,hem:-9,on:1,o:{sd:6,n:4,W:110,L:230,sway:0},b:{x:-d*2,y:-32,d:d,k:0}},{x:x+d*33,hem:-11,on:1,o:{sd:11,n:5,W:110,L:230,sway:0},b:{x:0,y:-32,d:-d,k:0}}],w = {drop:1};
    S.fx.front.push(function (g,ox,fy) {s.forEach(function (q) {if (q.on) hung(g,q.x,40,q.hem-240*w.drop,q.o,ox,fy,form(q.b));});});
    near(S,1.1,x); k.play(L,'guard',0.2,0,2); k.play(A,'tell_F',0.14,0,2); tw(w,'drop',0,0.22,'in'); sfx('curtain',0.6,0.8); k.go(A,x-d*26,0.24,k.eIO); yield 0.24; slapSnd(0.8,0.6); A.hidden=true; k.go(L,x,0.1); yield 0.08;
    tw(s[0].b,'k',1,0.12,'out'); tw(s[0].o,'sway',d*7,0.14,'out'); sfx('bow',0.8,0.6); k.play(L,'tell_S',0.16,0,3); yield 0.22; k.cut(L,'slash2',0.1); yield 0.1; sfx('swing',0.7); slapSnd(0.7,1); k.arc(L,1,34,1); s[0].b.k=0; tw(s[0].o,'sway',-d*18,0.08,'out'); k.shake(2); drip(S,s[0].x,-30,9,rad(-d,0)); yield 0.12; tw(s[0].o,'sway',0,0.5);      // flat. Nobody
    tw(s[1].b,'k',1,0.12,'out'); tw(s[1].o,'sway',-d*7,0.12,'out'); sfx('tick',0.7); yield 0.1; L.flip=d<0; k.cut(L,'strike',0.17); yield 0.17; sfx('swing',0.6); slapSnd(0.6,1); s[1].b.k=0; s[1].on=0; ward('tear',S,s[1].x,'fall',d); C.push(new Cloth({x:s[1].x-20,y:-60,w:40,l:48,sd:11,vx:d*80,slack:1})); k.shake(2.4); k.play(L,'guard',0.2,2,3); yield 0.16;
    // the hem behind him
    A.hidden=false; k.halt(A); A.x=A.px=x-d*42; A.y=0; A.flip=d<0; k.play(A,'slide'); S.st.top='p'; k.go(A,x-d*29,0.18,k.eOut); A.skid=0.18; sfx('plash',1.2,0.6); near(S,1.4,x-d*6); yield 0.17; k.play(A,'catch',0.1,0,1); A.y=0; sfx('lock',0.8); k.play(L,'swept',0.2); L.hurt=0.06; k.hold(0.05); yield 0.14;      // by the ankle
    k.cut(A,'uppercut',0.09); near(S,1.02); sfx('yank',0.7); yield 0.09; H.land(c,S,d); L.flip=d<0; k.play(L,'undone'); L.trail=0.3; s[0].on=0; ward('tear',S,x,'pull',d); C.push(new Cloth({at:function (u,v) {return [s[0].x-20+u*40,-62+v*52];},x:0,y:0,w:40,l:52,sd:6,vx:d*120,vy:-150,slack:1})); k.hop(L,x+d*24,50,0.52); k.hop(A,x-d*26,14,0.3); A.land='crouchland'; yield 0.5;      // up he goes, and the sheet with him
    H.ground(L,k); k.play(L,'slam',0.24,1,3); thud(S,L.x,0.8); slapSnd(0.5,0.8); k.play(A,'land',0.3); yield 0.2; soak(C,0.3); L.flip=d>0; k.play(L,'tumble',0.2,3,4); yield 0.2;
 });

  // ======================== the same from both. c.won says who lands it; a tie that nobody wins is let go of (c.fire)
  function none(c,S) {if (!c.done) c.fire(); S.kit.apart(c,26,0.34);}

  // Both let the guard fall: after you. Both get what they want, twice. Then neither can stand, and they stand on each other
  add('SS','afteryou','x','',function* (c,A,L,d,S,k) {
    var m=(A.x+L.x)/2,n,r=27;
    near(S,1.15,m); k.play(A,'stand',0.2); k.play(L,'stand',0.2); k.go(A,m-d*24,0.32,k.eIO); k.go(L,m+d*24,0.32,k.eIO); sfx('step',0.7); yield 0.2; sfx('step',0.6); yield 0.2;
    for (n=0; n<2; n++) {                   // slow and wide, both at once, and nobody lifts a hand against it
      k.play(A,n?'press':'tell_S',0.16,0,1); k.play(L,n?'press':'tell_S',0.16,0,1); yield 0.16; k.cut(A,n?'uppercut':'pommel',0.1); k.cut(L,n?'uppercut':'pommel',0.1); k.go(A,m-d*r/1.4,0.1,k.eIn); k.go(L,m+d*r/1.4,0.1,k.eIn); sfx('whoosh_s',0.8-n*0.1); yield 0.1; A.white=L.white=24; A.hurt=L.hurt=0.1; sfx('hit',0.7-n*0.1); sfx('hit',1-n*0.1,0.7); k.ring(m,-30,22+n*8,1,0.18,23,3); k.spark(m,-32,12,-PI/2,5,190,23,22); k.hold(0.09); k.shake(3); k.punch(0.08);
      k.play(A,'stagger',0.24,0,2); k.play(L,'stagger',0.24,0,2); k.go(A,m-d*(32+n*6),0.2,k.eOut); k.go(L,m+d*(32+n*6),0.2,k.eOut); A.skid=L.skid=0.16; S.o.leanT = -(S.o.leanT||0.6); yield 0.24;
   }
    k.play(A,'fy_lean'); k.play(L,'fy_lean'); k.go(A,m-d*r/2,0.24,k.eIn); k.go(L,m+d*r/2,0.24,k.eIn); yield 0.22; sfx('shove',0.4,0.8); near(S,1.6,m); k.shake(1); yield 0.16; sfx('hunt_breath',0.9,0.6); yield 0.3; sfx('hunt_breath',0.7,0.5); yield 0.18;      // forehead on forehead
    if (!c.won) {none(c,S); yield 0.4; return;}
    k.cut(A,'fy_butt',0.2); yield 0.2; H.land(c,S,d); near(S,1.15); sfx('step',0.5); L.flip=d>0; k.play(L,'fy_lean',0.02,1,1); k.go(L,L.x+d*4,0.1); yield 0.14; k.play(L,'kneel',0.3); k.go(A,A.x-d*10,0.3,k.eIO); sfx('step',0.4,0.8); yield 0.3; k.play(A,'stand',0.2); k.play(L,'kneel',0,5); yield 0.12;      // one of them was only resting
 });

  // Nobody strikes. They sway, they fall, and each falls against the other's guard. They go round once like that. Then one of them is not there
  add('GG','props','x','',function* (c,A,L,d,S,k) {
    var m=(A.x+L.x)/2,t=0,T=0.95,u,a,r=27,w=0,e=A===S.P?30:38;
    near(S,1.1,m); k.play(A,'guard',0.3,0,1); k.play(L,'guard',0.3,0,1); yield 0.28; k.play(A,'sway',0.4,0,1); k.play(L,'sway',0.4,2,3); sfx('hunt_breath',1,0.4); yield 0.26;
    k.play(A,'lock'); k.play(L,'lock'); k.go(A,m-d*r/2,0.24,k.eIn); k.go(L,m+d*r/2,0.24,k.eIn); yield 0.22; H.clang(S,m,-32,0.5); sfx('clash_g',0.5,0.7); near(S,1.4,m); S.o.swing=1; k.play(A,'fy_lean'); k.play(L,'fy_lean'); yield 0.12;
    while (t<T) {yield 0.016; t+=0.016; u=M.min(1,t/T); u=u*u*(3-2*u); a=u*PI*2; k.halt(A); k.halt(L); r=24+4*M.abs(M.cos(a)); A.x=A.px=m-d*M.cos(a)*r/2; L.x=L.px=m+d*M.cos(a)*r/2; A.flip=(L.x<A.x); L.flip=(A.x<L.x); S.st.top=(M.sin(a)>0)===(A===S.P)?'p':'r'; if ((n1(t)!==w)) {w=n1(t); sfx('step',0.6+(w & 1)*0.12,0.7); k.puff(m+(w & 1?9 : -9),0,false); if (w===3) slapSnd(0.7,0.4);}}      // a dance, if you like
    function n1(t) {return t/0.17 | 0;}
    A.flip=d<0; L.flip=d>0; if (!c.won) {none(c,S); yield 0.4; return;}
    sfx('silence',1,0.5); k.play(A,'low',0.12,0,0); k.go(A,A.x-d*14,0.16,k.eOut); near(S,1.15); yield 0.08; k.play(L,L===S.V?'fy_topple':'dy_topple',0.4,0,2); if (L===S.P) k.play(L,'fy_lean'); k.go(L,L.x-d*12,0.26,k.eIn); yield 0.16; A.x=A.px=A.x; k.hop(A,L.x+d*e,24,0.3); k.play(A,'flip',0.3,1,5); sfx('leap',1.1,0.7); yield 0.3; H.ground(A,k); A.flip=d>0; k.cut(A,'pommel',0.08); yield 0.08;
    H.land(c,S,-d); S.st.top=A===S.P?'p':'r'; k.ring(L.x,-24,24,1,0.16,23,3); k.play(L,'launch',0.24,1,3); L.flip=d>0; k.go(L,L.x-d*22,0.24,k.eOut); yield 0.24; k.play(L,'slam',0.2,1,3); thud(S,L.x,0.6); k.play(A,'land',0.24); yield 0.2;      // in the back; where he stood there is only floor
    k.play(A,'leap',0.1); k.hop(A,m-d*38,26,0.36); A.flip=d<0; L.flip=d>0; k.play(L,'tumble',0.3,2,4); k.go(L,m+d*34,0.36,k.eIO); yield 0.36; H.ground(A,k); k.play(A,'land',0.1); yield 0.08;
 });

  // Both hide, and both behind the same sheet. Four feet under one hem, back to back. They go a step. They stop. They know
  add('FF','onesheet','x','',function* (c,A,L,d,S,k,C) {
    var m=(A.x+L.x)/2,w = {drop:1,on:1},o = {sd:8,n:6,W:150,L:230,sway:0},b = {x:0,y:-32,d:d,k:0},n;
    S.fx.front.push(function (g,ox,fy) {if (w.on) hung(g,w.x===undefined?m:w.x,96,-15-240*w.drop,o,ox,fy,form(b));});
    near(S,1.1,m); k.play(A,'tell_F',0.16,0,3); k.play(L,'tell_F',0.16,0,3); tw(w,'drop',0,0.26,'in'); sfx('curtain',0.6,0.8); yield 0.18; k.play(A,'dash',0.1); k.play(L,'dash',0.1); k.go(A,m-d*19,0.18,k.eIO); k.go(L,m+d*19,0.18,k.eIO); yield 0.18; slapSnd(0.8,0.6);
    A.flip=d>0; L.flip=d<0; k.play(A,'fy_tip',0.02,0,0); k.play(L,'fy_tip',0.02,0,0); near(S,1.6,m); S.fx.low=1; sfx('silence',1,0.4); yield 0.3;
    for (n=0; n<2; n++) {k.play(A,'fy_tip',0.28,0,3); k.play(L,'fy_tip',0.28,0,3); k.go(A,m-d*19+(n+1)*6,0.22,k.eIO); k.go(L,m+d*19+(n+1)*6,0.22,k.eIO); sfx('step',0.8,0.5); sfx('step',0.6,0.6); yield 0.27;}      // in step
    k.play(A,'fy_tip',0.02,0,0); k.play(L,'fy_tip',0.02,0,0); sfx('tick',0.8); yield 0.24; if (!c.won) {w.on=0; none(c,S); yield 0.4; return;}
    A.flip=d<0; sfx('step',1,0.4); k.go(A,L.x-d*22,0.12); yield 0.14; b.x=d*14; tw(b,'k',1,0.07,'out'); tw(o,'sway',d*12,0.08,'out'); sfx('bow',0.8,0.8); k.play(A,'catch',0.08,0,1); yield 0.08;      // one turns round a little sooner
    H.land(c,S,d); S.st.top=L===S.V?'r':'p'; w.on=0; ward('tear',S,m,'run',d); sfx('curtain_fall',0.8,0.9); slapSnd(0.6,1); near(S,1.02); C.push(new Cloth({at:function (u,v) {return [m+10-37+u*74+d*16*M.sin(u*PI)*M.sin(v*PI),-80+v*70];},x:0,y:0,w:60,l:60,nu:9,nv:9,sd:8,W:120,n:5,vx:d*200,vy:-30,slack:1,balls:function () {return [[L.x,L.y-24,13],[L.x,L.y-38,9],[L.x,L.y-10,11]];}})); S.st.top=A===S.P?'p':'r';
    L.flip=d<0; k.play(L,'launch',0.3,0,3); L.flip=d>0; k.hop(L,home(S,L)+d*20,16,0.36); k.play(A,'dash',0.2); k.go(A,A.x-d*6,0.2,k.eOut); yield 0.36; H.ground(L,k); k.play(L,'slam',0.3,1,4); thud(S,L.x,0.8); slapSnd(0.5,0.9); k.play(A,'land',0.2); yield 0.34;      // straight through the wet cloth, and it takes him along
    k.play(L,'nd_crawl'); k.go(L,L.x+d*3,0.3); soak(C,0.45); yield 0.34;
 });

  // ======================== THE LAST BLOW. Nothing walks him back; what comes next is the kneeling (fever_deeds.js)
  function light(S) {var o=S.o; if (o.end!=='door') return; S.fyTold=S.o; tw(o,'door',1,0.5,'out'); sfx('lock',0.5); sfx('door_burst',0.45,0.7); sfx('big_bell',0.6,0.5); S.kit.shake(3);}      // the bolt, far back. S.fyTold: the opening has been told

  // All that still hangs, in one run. He is on your shoulder; each sheet hangs on to you where you go through it and streams behind, so that behind you it grows white, and before you there is nothing left but the door
  add('S','everything','p','hz',function* (c,A,L,d,S,k,C) {
    var w = {n:0,run:0,up:0,off:0},n,x,x1,q,N=5,f=S.fx.hook; S.fx.hook=function (dt) {R.Grit.rush.k=0; f(dt); if (w.run) {L.x=L.px=A.x+d*(16-w.up*0.75); L.y = -w.up-1.5*M.abs(M.sin((R.Engine.time||0)*11));}};
    near(S,1.1); k.play(L,'tell_F',0.2,0,3); k.play(A,'low',0.14,0,0); k.go(A,A.x-d*14,0.16,k.eOut); yield 0.2; k.play(A,'sprint'); k.go(A,L.x-d*20,0.17,k.eIn); sfx('dash',0.7); yield 0.16; sfx('shove',0.6); sfx('hit',0.6,0.8); k.hold(0.08); k.shake(3); L.white=20;      // under his ribs
    S.st.top='r'; k.halt(L); L.flip=d>0; L.hurt=0; k.play(L,'fy_sack'); tw(w,'up',19,0.16,'out'); w.run=1; k.play(A,'heave',0.2,0,1); near(S,1.2,A.x+d*10); sfx('yank',0.6,0.6); yield 0.2;      // up with him
    x=A.x; x1=cl(x+d*104,70,292); if (M.abs(x1-x)<70) x1=x+d*70; k.play(A,'walk'); A.haste=2.1; S.o.way=x1+d*30; S.st.cam.zf=1; S.st.cam.hold=x+d*30;
    function sheet(n,X) {var y0=-30-n*3,g=false,q=new Cloth({x:X-22,y:-96,w:44,l:74,nu:7,nv:8,sd:n+1,slack:1,grav:170,pin:function (i,j,nu) {var z; if (j) return null; if (!g&&(A.x-X)*d > -9) {g=true; q.wind=-d*880; ward('tear',S,X,'pull',-d*20); slapSnd(1.1-n*0.12,0.9); sfx('curtain_fall',0.8+n*0.08,0.8); k.shake(1.4+n*0.3); drip(S,X,-40,7,rad(d,PI));} if (!g) return [X-22+i*44/nu,-96]; if (w.off) return null; z=d>0?nu-i:i; return z<2?[A.x-d*(4+z*5+n*2),y0+z*3]:null;}}); q.behind=true; C.push(q);}
    sheet(0,x+d*24); for (n=0; n<N; n++) {q=0.24-n*0.012; k.go(A,x+(x1-x)*(n+1)/N,q,k.eLin); S.st.cam.hold=A.x+d*16; yield q*0.5; if (n<N-1) sheet(n+1,x+(x1-x)*(n+1)/N+d*26); sfx('step',0.7-n*0.05,1); yield q*0.5;}
    // it stops, and there is nothing any more, only the door. He slides off your shoulder into its light
    k.halt(A); k.play(A,'heave',0.24,1,3); A.skid=0.2; k.go(A,A.x+d*5,0.16,k.eOut); n=ward('up')||0; while (n-- > 0) ward('tear',S,A.x-d*60,'fall',-d); sfx('silence',1,0.6); near(S,1.12,A.x+d*20); yield 0.22; w.run=0; w.off=1; C.forEach(function (q) {q.wind=-d*200; q.o.grav=420;}); S.st.top='p'; L.y=-19; k.play(L,'flung',0.24,2,5); k.halt(L); tw(L,'x',cl(A.x+d*34,34,326),0.24); tw(L,'y',0,0.24,'in'); yield 0.23;
    c.pow=1.18; H.land(c,S,d); L.y=0; k.halt(L); k.play(L,'slam',0.3,1,4); sfx('final_blow',0.8,0.8); thud(S,L.x,1); k.ring(L.x,0,56,0.22,0.3,23,4); slapSnd(0.4,1); k.hold(0.06); yield 0.3; k.play(A,'crouchland',0.4,2,4); light(S); yield 0.36; k.play(A,'stand',0.4); near(S,1.2,(A.x+L.x)/2); yield 0.3; stay(S,'S'); soak(C,0.5); yield 0.2;
 });

  // The hardest blow he ever wanted to give. It arrives, and rests on your arm like a hand. One finger
  add('G','finger','p','hz',function* (c,A,L,d,S,k,C) {
    var x=A.x,o=S.o;
    near(S,1.15); k.play(A,'tell_G',0.2,0,2); k.play(L,'fy_heavy'); k.go(L,x+d*56,0.5,k.eIO); sfx('hunt_breath',0.7,0.7); sfx('step',0.5); yield 0.26; sfx('step',0.45); yield 0.3; sfx('charge',0.6,0.6); k.shake(1.4); yield 0.14; k.cut(L,'strike',0.2); L.haste=0.5; k.go(L,x+d*44,0.3,k.eIO); yield 0.2;
    k.play(L,'fy_rest'); L.haste=1; near(S,1.7,x+d*18); sfx('curtain',1.6,0.25); k.play(A,'guard',0.2,1,2); yield 0.36; sfx('silence',1,1); sfx('hunt_breath',0.6,0.6); yield 0.36;      // that was it
    k.play(A,'fy_finger',0.3,0,0); near(S,2,x+d*20); S.fx.front.push(function (g,ox,fy) {if (A.clip!=='fy_finger') return; var e=pt(A,16),i; for (i=0; i<2; i++) Y.seg(g,i?R.Pal.R7.bone[5]:R.Pal.R7.night[0],e.x-ox,fy+e.y,e.x-ox+d*(5.4-i*0.6),fy+e.y-0.6,i?1.5:3); fist(g,e.x-ox-d,fy+e.y+0.5,d);}); yield 0.24; k.play(A,'fy_finger',0.02,1,1); k.go(A,L.x-d*32,0.14,k.eIO); yield 0.16; sfx('tick',0.5,1); k.hit.hush(0.4,0.4); k.halt(L); H.land(c,S,d); k.play(L,'fy_board',1.3,0,4); k.halt(L); L.trail=0; yield 0.14; near(S,1.02,L.x+d*6); yield 0.5;
    // he takes the line with him, and with the line the whole wall
    C.push(new Cloth({x:L.x-10+d*4,y:-92,w:62*1,l:70,nu:9,nv:9,sd:7,W:130,n:5,vx:d*14,vy:10,slack:1,grav:190})); C[0].behind=true; ward('tear',S,L.x+d*10,'fall',d); sfx('string',0.6,0.8); sfx('string',0.4,0.6); yield 0.4; ward('tear',S,L.x+d*40,'fall',d); ward('tear',S,L.x-d*40,'fall',d); yield 0.42;
    thud(S,L.x+d*20,0.8); slapSnd(0.4,1); sfx('final_blow',0.6,0.6); light(S); k.play(A,'stand',0.5); near(S,1.08,L.x-d*6); yield 0.6; soak(C,0.5); yield 0.5; stay(S,'G');
 });

  // He waits for the cut that you hold over him. A sheet comes down on him instead, slowly, from all sides. He stands in it. Then he stands less
  add('F','coverlet','p','hz',function* (c,A,L,d,S,k,C) {
    var w = {on:0,u:1,sd:6,m:0},x=L.x,n,cc;
    near(S,1.12); k.play(L,'guard',0.2,0,2); k.play(A,'tell_S',0.16,0,3); k.go(A,x-d*48,0.18,k.eOut); yield 0.2; k.play(L,'tell_G',0.24,0,3); sfx('tick',0.7); yield 0.26; k.play(A,'fy_haul',0.16); A.flip=d>0; ward('tear',S,A.x-d*6,'pull',d); sfx('curtain_fall',0.8,0.8); yield 0.17; A.flip=d<0;
    k.play(A,'fy_throw',0.3); C.push(cc=new Cloth({x:A.x-20,y:-52,w:58,l:34,nu:10,nv:6,sd:6,W:120,n:5,vx:d*150,vy:-230,grav:210,slack:1})); sfx('whoosh_s',0.4); near(S,1,x-d*14); yield 0.3; k.play(A,'stand',0.3); k.play(L,'guard',0.2,1,3); yield 0.16;
    // it opens over him
    cc.on=false; w.from=cc.p; w.on=1; w.u=0; tw(w,'u',1,0.42,'in'); S.fx.front.push(function (g,ox,fy) {if (w.on) shroud(g,L,w,ox,fy);}); sfx('curtain',0.5,0.7); yield 0.42; H.land(c,S,d); L.white=0; k.halt(L); k.play(L,'stand',0.2); L.flip=d>0; L.swath=L.noprop=true; sfx('clank',0.6,0.6); slapSnd(0.6,0.7); near(S,1.35,x-d*8); yield 0.5;
    sfx('hunt_breath',0.7,0.6); tw(w,'m',1,0.3); yield 0.3; k.play(A,'walk'); k.go(A,x-d*27,0.5,k.eLin); yield 0.42; k.play(A,'fy_finger',0.3,0,1); sfx('silence',1,0.8); yield 0.24; k.play(L,'kneel',0.9); w.low=1; sfx('curtain',0.7,0.5); for (n=0; n<3; n++) {yield 0.28; sfx('step',0.45-n*0.05,0.4);}      // your hand on his head
    sfx('land',0.5,0.6); k.shake(1.4); sfx('final_blow',0.5,0.5); light(S); k.play(A,'stand',0.4); near(S,1.1,x); yield 0.55; yield 0.2; stay(S,'F',w);
 });
})(globalThis.RIVAL=globalThis.RIVAL || {});
