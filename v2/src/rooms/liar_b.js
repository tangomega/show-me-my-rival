// SHOW ME MY RIVAL 2.0 - the Liar, rooms I and II (frame: liar_a.js, staging: LIAR_STAGING.md).
//   I   MORNING  a low huge sun, a bone-white plain. Every shadow falls towards you, only his stands up towards the sun, wears the red scarf and aims a small gun at you.
//   II  CLOTH    that morning was painted on a cloth, and the cloth hangs crooked in the dark. He is on it, twice as large as the grey one before it, and the red is his.
// For others:  S.o.shade 0..1 (nothing = 1): how far the red has left his body for the shadow; S.o.aim 0..1 (nothing: it aims while you think): how far the shadow's arm with the gun is up.
//   R.Liar7.shadow = { a: the shadow's own body, w: how it lies (own: it no longer does what he does), gun(): where its gun is in the world, [x, y] }
(function (R) {
  'use strict';
  var L=R.Liar7; if (!L||!R.Rig7) return;
  var M=Math,PI=M.PI,F=R.Fort,H=F.H,G=R.Grit,Q=R.Pal.R7,RED=Q.cloth,INK=Q.night[0],T7=R.Rig7,V7=T7.POSE.rival,P7=T7.POSE.player,cl=H.cl,rect=H.rect,sfx=H.sfx;
  var KIND=[],LV=[]; (function () {var k,i; for (k in Q) for (i=0; i<Q[k].length; i++) {KIND[Q[k][i]]=k; LV[Q[k][i]]=i/(Q[k].length-1);}})();
  var round=M.round,sin=M.sin,cos=M.cos,sqrt=M.sqrt,min=M.min,max=M.max,abs=M.abs,land=H.land,play,go,cut,hop,shake,eOut,eIn,eIO,eLin;      // the stage's words, short
  function words(k) {play=k.play; go=k.go; cut=k.cut; hop=k.hop; shake=k.shake; eOut=k.eOut; eIn=k.eIn; eIO=k.eIO; eLin=k.eLin;}
  function twA(k,v,s,e) {return tw(A,k,v,s,e);}
  function twB(k,v,s,e) {return tw(B,k,v,s,e);}
  function tw(o,k,v,s,e) {return R.Engine.tween(o,k,v,s,e || 'out');}
  function mix(a,b) {var r={},k; for (k in a) r[k]=a[k]; for (k in b) r[k]=b[k]; return r;}
  function lerp(a,b,k) {return a+(b-a)*k;}

  // ================ poses only these rooms need
  function clip(n,dur,o,his,yours) {o.quiet=true; T7.clip(n,dur,o); V7[n]=his||V7.stand.slice(0,1); P7[n]=yours||P7.stand.slice(0,1);}
  var ST=V7.stand[0],YS=P7.stand[0];
  clip('lb_aim',[1000,10],{fast: .1},[mix(ST,{a: [4,11],l: 0,o: [-4,15]}),mix(ST,{h: [-1,16],n: [.6,27],f: [6,0],g: [-7,0],a: [21,25.4],l: 0,o: [-5,15.4],of: 0})]);
  clip('lb_hand',[300,900],{fast: .16},[mix(ST,{a: [6,13],l: 0,r: -6}),mix(ST,{h: [0,15.4],n: [4.6,25.4],b: -.8,f: [8,0],g: [-7,0],a: [22,18],l: 0,o: [-5,15],r: -16})],
    [mix(YS,{o: [6,13],r: -4}),mix(YS,{h: [0,11],n: [3.4,19.6],o: [17,15],of: 1,r: 4})]);
  clip('lb_up',[240,700,700],{loop: true,loopFrom: 1,fast: .14},null,[mix(YS,{a: [6,20],l: 0,o: [4,20]}),mix(YS,{a: [7,31],l: 0,o: [-6,31],of: 0}),mix(YS,{a: [7.6,30],l: 0,o: [-6.6,30],of: 0})]);
  clip('lb_lean',[260,900,900],{loop: true,loopFrom: 1,fast: .12},[mix(ST,{n: [3,26]}),mix(ST,{h: [-3,14.6],n: [8.6,22],b: -2,f: [6,0],g: [-8,0],a: [13,14],s: -30,o: [10,16],of: 1,r: -26}),mix(ST,{h: [-3,14.4],n: [9,21.4],b: -2.2,f: [6,0],g: [-8,0],a: [13,13.4],s: -34,o: [10,15.4],of: 1,r: -30})]);

  // ================ the eye. The lens keeps a place at one pixel a pixel while the eye goes in on the bodies (lens7.js), so what belongs to the bodies but is painted with the place (shadows, red, ink) is set by hand to where they are shown
  var LK={k: 1,x: 0};
  function look() {var q=R.Lens7.state(),w=q&&q.gl&&!q.dead&&q.sw>90&&q.sw<180?q.sw:180; LK.k=180/w; LK.x=w<180?q.sx||0:0;}
  function X_(p,x) {return (x-p.cx-LK.x)*LK.k;}
  function Y_(p,y) {return p.fy+y*LK.k;}
  function eye(S,z,x) {var c=S.kit.cam; c.zf=z; c.hold=x; c.fast=9; c.look=0;}      // it goes there
  function jump(S,z,x) {eye(S,z,x); var c=S.kit.cam; c.zt=z; c.foc=x;}      // a cut
  // the blow itself: this room's own picture (q.fl) for a few hundredths, then everything stands still, then the weight
  function* hitch(S,q,kind,still) {q.fl=kind; S.kit.hold(.09); yield .035; q.fl=null; S.kit.hold(still||.12); yield .02;}

  // ================ a body that is not a body: a shadow, a painting. Built like the others, laid down at D pixels a unit
  function Ghost(who,D,skin) {return {who: who,D: D,d: D,skin: skin,a: null,S: null,cv: null,g: null,hand: [0,0],head: [0,40],neck: [0,30],n: 0};}
  function wake(S,b,from) {words(S.kit); if (b.S!==S||!b.a) {b.S=S; b.a=S.kit.actor(b.who,from.x,from.flip); play(b.a, 'idle');} return b.a;}
  function copy(a,b) {a.def=b.def; a.clip=b.clip; a.anim=b.anim; a.t=b.t; a.f0=b.f0; a.f1=b.f1; a.seg=b.seg; a.pre=b.pre; a.rate=b.rate; a.flip=b.flip; a.haste=b.haste; a.next = ''; if (b.watch&&b.clip==='rk_watch') {var w=a.watch||(a.watch={}),q=b.watch; w.hip=q.hip; w.sword=q.sword; w.amp=q.amp; w.stir=0; w.t=q.t; w.way=q.way; a.lie=b.lie;}}      // read from his body: the copy is under the same hand
  function step(S,a,dt) {
    a.t+=dt*1000*(a.pre>0&&a.t<a.pre?a.rate:a.haste); if (a.next&&(a.nextT-=dt)<=.001) play(a,a.next);
    if (a.md>0&&a.mt<a.md) {a.mt=min(a.md,a.mt+dt); a.x=a.mx0+(a.mx1-a.mx0)*a.me(a.mt/a.md);}
  }
  function photo(b,clock) {      // b.cv: 304 x 240, between the feet at 152, 216
    var E=R.Engine,f=E.frame,sk=T7.skin,st=R.Lens7.state,c=b.cv,D=b.d=b===PG?b.D:b.D*LK.k,g; if (!c) {c=b.cv=document.createElement('canvas'); c.width=304; c.height=240; b.g=c.getContext('2d');} g=b.g;
    g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,304,240); g.setTransform(D,0,0,D,0,0); g.imageSmoothingEnabled=false;
    try {E.frame = -9-(b.n++ & 1); R.Lens7.state=function () {return {sw: 180/D};}; T7.skin=function (s,B,K) {b.hand=[K.hand[0],K.hand[1]]; b.head=[K.head[0],K.head[1]]; b.neck=[K.neck[0],K.neck[1]-.5]; b.skin(s,B,K,b);}; R.Art.live7(g,b.a,152/D,216/D,clock,0,0);} finally {E.frame=f; R.Lens7.state=st; T7.skin=sk;}
    return c;
  }
  // every pixel anew: f(ramp, lightness, flake, stroke, x, y up, edge) -> colour or 0
  function paint(s,K,f) {
    var b=s.box(),W=s.W,D=s.d(),I=s.ix,x,y,o,q,c,e,N=128,ax=round(s.X0+K.hip[0]*D)-N*4,ay=round(s.Y0-K.hip[1]*D)-N*4,bt=G.beat() % 3,out=paint.o||(paint.o=new Uint8Array(W*s.H)),x0=max(2,b[0]),x1=min(W-3,b[2]),y0=max(2,b[1]),y1=min(s.H-3,b[3]);
    for (y=y0; y<=y1; y++) for (x=x0,o=y*W+x0; x<=x1; x++,o++) {c=I[o]; if (!c) {out[o]=0; continue;} q=((y-ay+bt*41) & 127)*N+((x-ax+bt*29) & 127); e=!I[o-1]||!I[o+1]||!I[o-W]||!I[o+W]; out[o]=f(KIND[c] || 'night',LV[c]||0,G.flake[q],G.stroke[q],x,s.Y0-y,e);}
    for (y=y0; y<=y1; y++) for (x=x0,o=y*W+x0; x<=x1; x++,o++) I[o]=out[o];
  }
  function dot(s,x,y,w,h,c) {var D=s.d(),X=round(s.X0+x*D),Y=round(s.Y0-y*D),i,j; w=max(1,round(w*D)); h=max(1,round(h*D)); for (j=0; j<h; j++) for (i=0; i<w; i++) if (X+i>0&&X+i<s.W-1&&Y+j>0&&Y+j<s.H-1) s.ix[(Y+j)*s.W+X+i]=c; s.grow(X,Y,X+w,Y+h);}
  function wide(S) {var c=S.kit.cam; words(S.kit); S.P.free=S.V.free=true; c.hold=90; c.zf=1; c.fast=8;}
  function hurt(S,a,d,n,y) {var k=S.kit; a.white=30; a.hurt=.1; k.hold(.09); shake(3); k.kick(d*6,1); k.blood(a.x,y===undefined?a.y-24:y,n||8,d>0 ? -.4:PI+.4); k.spark(a.x,a.y-24,12,d>0 ? -.3:PI+.3,1.5,270,23,21); sfx('hit',.8);}
  function crash(S,a,v) {var k=S.kit; a.y=0; a.airborne=false; a.land = ''; shake(2+3*v); k.kick(0,4*v); k.puff(a.x-7,-70,true); k.puff(a.x+7,70,true); k.hit.dust(a.x,0,.6+.6*v); sfx('land',.95-.3*v);}

  // ================ I. MORNING
  var HOR = -86,SX=112,SR=60,A=null;      // A: how the light and the shadows lie now
  function plain() {return {own: false,k: 1,dx: 0,dy: 0,sun: 0,sunx: 0,you: 0,youOwn: false,lean: .3,ylean: -.4,off: 1,tie: 1,fl: null,ink: []};}
  function far(S) {return min(40,abs(S.V.x-S.P.x)*.47);}      // how far from him his shadow stands: a body's width between them
  function red(o) {return o.shade===undefined||o.shade===null?1:cl(o.shade,0,1);}
  function whole(s,K,c) {paint(s,K,function (w,l,f,t,X,Y,e) {return e?INK:w==='steel'?Q.bone[4]:w==='bone'&&l>.3||f<14?INK:c;});}
  var FLAT=Q.steel[1],SH=Ghost('r1',1.12,function (s,B,K,b) {      // his: flat, no line inside it, thinner and paler than he is. The red is all it owns
    if (b.mine) {whole(s,K,b.solid); return;} var k=red(b.o),h=(b.o.aim===undefined||b.o.aim>.03||!b.S.busy),x=K.hand[0],y=K.hand[1],up=A&&A.own?0:1;
    paint(s,K,function (w,l,f,t,X,Y,e) {if (e&&f<46||t<12) return 0; return b.dark?INK:FLAT;});
    if (h&&up) {dot(s,x-1.4,y+3.4,11,2.6,INK); dot(s,x-1.2,y+1.4,2.6,5,INK); dot(s,x+2.2,y+1,1,1.8,INK); dot(s,x+7.4,y+4.4,1.2,1.2,INK);}
  });
  var YO=Ghost('ash7',1.05,function (s,B,K,b) {if (b.mine) {whole(s,K,b.solid); return;} var c=b.lit||A&&A.you>.4?Q.wood[2]:FLAT; paint(s,K,function (w,l,f,t,X,Y,e) {return e&&f<60||t<14?0:c;});});      // yours: flat, too, in the brown of your hood as soon as it stands
  L.shadow={w: null,a: null,gun: function () {return spot(SH,SH.hand[0]+7,SH.hand[1]+1.6);}};
  // how a shadow lies: k 0 as it must (towards us, away from the sun), 1 it stands up on the plain. -> the matrix, from the feet
  function lie(k,x,side,lean) {var away=cl((x-SX-(A?A.sunx:0))/70,-1.2,1.2); k=cl(k,0,1.2); return [lerp(-away*.9,lean*side,k)+sin(cl(k,0,1)*PI)*.8*side,lerp(-.46,1,k)];}
  // a shadow that stands up as somebody: among the bodies, so that it has its own colour and not the ink of the place
  function stands(b,S,g,ox,fy,c) {if (!b.a||!b.mine) return; b.solid=c; photo(b,S.st.clock); var z=1/LK.k,x=round((b.a.x-ox)*2)/2,y=fy+b.mine.y+b.a.y; g.imageSmoothingEnabled=false; g.save(); g.translate(x,y); g.scale(z,z*b.mine.k); g.drawImage(b.cv,-152,-216); g.restore();}
  function side(S) {return S&&S.V.x<S.P.x ? -1:1;}
  function spot(b,x,y) {var q=b.m||[0,1,0,0],a=b.a,X=(a&&a.flip ? -1:1)*x*b.D*(q[4]||1),Y = -y*b.D; return [q[2]+X+q[0]*Y,q[3]+q[1]*Y];}      // from its own body into the world
  function lay(p,b,k,x,y,sd,lean,w) {var m=lie(k,x,sd,lean),g=p.g; w=lerp(1,w||1,cl(k,0,1)); if (abs(m[1])<.03) m[1]=.03; b.m=[m[0],m[1],x,y,w]; if (b.mine) return; g.save();      // mine: somebody else draws it, among the bodies
     g.imageSmoothingEnabled=false; g.setTransform(g.getTransform().multiply(new DOMMatrix([w,0,m[0],m[1],round(X_(p,x)),round(Y_(p,y))]))); g.drawImage(b.cv,-152,-216); g.restore();}
  function mask(g,x,y,s,look,m) {      // a white face, eight by ten, that looks down to one of the three buttons
    var i,w; for (i = -5; i<=5; i++) {w=sqrt(1-i*i/32)*4*s*(i>1?.86:1); rect(g,INK,x-w-1,y+i*s,w*2+2,s);} for (i = -5; i<=5; i++) {w=sqrt(1-i*i/32)*4*s*(i>1?.86:1); rect(g,m[6],x-w,y+i*s,w*2,s);}
    rect(g,INK,x-3*s+look,y-s+1,2*s,1); rect(g,INK,x+1*s+look,y-s+1,2*s,1); rect(g,INK,x-s+look,y+3*s,2*s,1);
  }
  function stroke(g,c,x0,y0,x1,y1,w0,w1,seed) {var n=max(1,M.ceil(max(abs(x1-x0),abs(y1-y0)))),i,u,w,b=G.beat() % 3,st=abs(y1-y0)>abs(x1-x0); for (i=0; i<=n; i++) {u=i/n; w=lerp(w0,w1,u)*(.8+.4*G.h(i >> 2,b,seed||3)); if (w<.5) continue; if (st) rect(g,c,x0+(x1-x0)*u-w/2,y0+(y1-y0)*u,w,1); else rect(g,c,x0+(x1-x0)*u,y0+(y1-y0)*u-w/2,1,w);}}

  // When his body is read (S.o.thread) one thing alone may be red, and it is not this: every scarf of a shadow or of a painting is grey then
  var SC=[RED[2],RED[3],RED[4]],HOT=SC,COLD=[Q.steel[1],Q.steel[2],Q.steel[3]];
  // the red, streaming from (x, y) along d = [dx, dy]
  function scarf(g,x,y,d,w,t) {var n=round(sqrt(d[0]*d[0]+d[1]*d[1])*1.1),i,u,f,q,X,Y,j; for (j=0; j<2; j++) for (i=0; i<=n; i++) {u=i/n; f=sin(u*7-t*8); X=x+d[0]*u; Y=y+d[1]*u+sin(u*5.5-t*6.5)*6*u; q=w*(.62+.5*u)*(.86+.14*f); if (u>.86&&!j) continue; if (u>.8&&(i & 1)&&j) {q*=.5;} rect(g,j?(f>.3?SC[2]:f > -.62?SC[1]:SC[0]):INK,X-(j?0:1),Y-q/2-(j?0:1),j?1:2,q+(j?0:2));}}
  var POSTS=[[-38,-58,46],[7,-63,40],[31,-77,19],[170,-73,26],[214,-62,40],[54,-82,10]];
  L.room(1,{
    ink: function (c,l,f,s,e,w,o) {if (w !== 'cloth' || f>=red(o)*256) return null; return l>.7?(s>80?Q.stone[4]:Q.steel[2]):l>.5?(s>130?Q.steel[2]:INK):INK;},
    build: function (K) {
      return {
        posts: K.sheets(320,120,function (x,y,v) {var X=x-70,Y=y-120-40,i,q,w; for (i=0; i<POSTS.length; i++) {q=POSTS[i]; w=.7+q[2]/26; if (abs(X-q[0]-(Y-q[1])*.07*(i & 1?1 : -1))<w+(K.fl(x+v*9,y)-.5)&&Y<=q[1]&&Y>q[1]-q[2]) return 0;} return -1;}),
        sky: K.sheets(320,190,function (x,y,v) {var X=x-70,Y=y-190,s=K.st(round(x*.5)+v*17,y*3+v*29),f=K.fl(x+v*40,y),b=K.big(x*.35,y+40,13),r=sqrt((X-SX)*(X-SX)+Y*Y); if (r<82&&s>.62) return 3; if (b>.6+r/900&&s>.35) return r<120?3:2; return s>.9?2:s>.55||f<.1?1:0;}),
        sun: K.sheets(150,150,function (x,y,v) {var X=x-75,Y=y-75,r=sqrt(X*X+Y*Y)+(K.fl(x+v*30,y)-.5)*5; return r<SR?(K.st(x+v*19,y)>.93?5:6):r<SR+8&&K.st(x+v*19,y)>.5?4 : -1;}),
        land: K.sheets(320,260,function (x,y,v) {
          var X=x-70,Y=y+HOR,s=K.st(round(x*.45)+v*31,y*4+v*13),f=K.fl(x+v*9,y),i,q,dx,dy,u,w,far=y/86,e=K.big(x,v*9,14)*14;
          if (y<5+(K.big(x,3,22)-.5)*7) return y<1 ? -1:s>.7?3:0;
          for (i=0; i<POSTS.length; i++) {q=POSTS[i]; w=.6+q[2]/24; dx=(q[0]-SX)*.9; dy=(q[1]-HOR+6)*1.5; u=(Y-q[1])/dy; if (u>=0&&u<1&&abs(X-q[0]-dx*u)<w*(1+u*1.6)&&f>u*.7) return u<.6?1:2;}
          if (Y>27+e) return Y>42+e?(s>.95?2:s<.1?1:0):s>.5?3:0;
          u=abs(X-SX-y*.4)-20-y*.22; if (u<0&&s>.3) return 6; if (s>.95-far*.04) return 2; return s>.86?3:s>.6||f<.1?4:5;
        })
      };
    },
    back: function (p) {SC=p.o.thread?COLD:HOT; morning(p,p.q);},
    tick: function (S,dt) {
      var o=S.o,s=o.S,V=S.V,P=S.P,late=1-min(s.hp.r,s.hp.p*.4+.6),a,y,k; if (!A||A.S!==S) {A=plain(); A.S=S;} SH.o=o; a=wake(S,SH,V); L.shadow.a=a; L.shadow.w=A; y=wake(S,YO,P);
      if (A.own) step(S,a,dt); else {
        a.x=V.x; if (S.busy&&o.aim===undefined||red(o)<.05) copy(a,V); else {if (a.clip !== 'lb_aim') play(a, 'lb_aim'); a.flip=V.flip; k=o.aim===undefined?1:o.aim; a.t+=(k*1000*(.985+.015*sin(s.t*1.7))-a.t)*min(1,dt*(o.aim===undefined?6:30));}
      }
      if (A.youOwn) step(S,y,dt); else if (!S.busy&&s.hp.p<.42) {y.x=P.x; y.flip=P.flip; if (y.clip !== 'lb_up') play(y, 'lb_up'); step(S,y,dt); A.you+=(1-A.you)*min(1,dt*4);} else {y.x=P.x; copy(y,P); if (!S.busy) A.you*=1-min(1,dt*5);}
      if (!S.busy) {A.loose=18*cl((late-.25)/.7,0,1); if (s.hit&&s.t-s.hit.t<.5) A.dx=(s.hit.who === 'p' ? -8:10)*side(S)*(1-(s.t-s.hit.t)*2); else A.dx*=.8;}
      A.low=(A.low||0)+(70*(1-s.hp.r)-(A.low||0))*min(1,dt*2);
    }
  });
  function morning(p,q) {
    var g=p.g,a=A||plain(),h=p.hue,v=p.v,S=a.S,x,y,m,o=p.o,s=o.S,sd=side(S),i,w,r=red(o),st; look();
    x=round(SX+a.sunx-p.cx); y=p.fy+HOR+8+round((a.low||0)*.8+a.sun);
    if (a.fl) blind(p,a.fl,x,y); else {g.drawImage(q.sky[v].get(h),-70-p.cx,p.fy+HOR-188); g.drawImage(q.sun[v].get(h),x-75,y-75); g.drawImage(q.land[v].get(h),-70-p.cx,p.fy+HOR); g.drawImage(q.posts[v].get(h),-70-p.cx,p.fy-160);}
    if (!S||!SH.a||!YO.a) return;
    for (i=0; i<a.ink.length; i++) a.ink[i](p);
    photo(YO,S.st.clock); function yours() {lay(p,YO,a.you,YO.a.x-4*a.you*sd,YO.a.y*(a.you>.5?1 : -.4),sd,a.ylean);}
    if (a.you<.5) yours();
    photo(SH,S.st.clock); st=a.off*r; x=SH.a.x+a.dx-((a.loose||0)*(r>.5?.5:0)+far(S)*r)*a.off*sd; y=a.dy-10*st*a.k+SH.a.y*(r>.5?1 : -.4);
    if (a.tie>0&&r>.3&&a.off>.3&&!S.V.hidden) stroke(g,FLAT,X_(p,S.V.x-3*sd),Y_(p,2),X_(p,x+2*sd),Y_(p,y),5*a.tie*LK.k,3*a.tie*LK.k,4);      // where it hangs on his heels
    lay(p,SH,r*a.k,x,y,sd,a.lean,.82);
    if (r>.3) {m=spot(SH,SH.neck[0],SH.neck[1]); scarf(g,X_(p,m[0]),Y_(p,m[1]),[(SH.a.flip?26 : -26)*LK.k,-13*LK.k*cl(r*a.k,.1,1)],4.6*LK.k*r*lerp(.5,1,a.k),s.t);} if (a.you>=.5) yours();
    w=!s.busy&&s.pick?{S: -2,G: 0,F: 2}[s.pick]:null; if (s.pick&&S&&!S.busy) {m=spot(SH,SH.head[0]+1,SH.head[1]+1); mask(g,X_(p,m[0])+(w||0),Y_(p,m[1]),1.25,w||0,p.m);}
  }
  // what the morning looks like in the instant of a blow. sun: it turns black. cut: it is in two. rays: it bursts. big: it is right behind you. ring: there is only its rim
  function blind(p,kind,x,y) {
    var g=p.g,m=p.m,i,j,w,n,hy=p.fy+HOR,r=kind === 'big'?112:SR+4,sky=kind === 'cut'||kind === 'ring'?INK:m[6],sun=kind === 'cut'||kind === 'ring'?m[6]:INK; rect(g,sky,0,0,180,hy); rect(g,m[6],0,hy,180,500);
    if (kind === 'rays') for (i=0; i<17; i++) {w=PI+(i+.5)/17*PI; for (j=r+8; j<330; j+=2) {n=j*.075*(.7+.5*G.h(i,0,4)); if ((i & 1)&&y+sin(w)*j<hy) rect(g,INK,x+cos(w)*j-n/2,y+sin(w)*j-n/2,n,n);}}
    for (i = -r; i<=r; i++) {if (y+i>hy) break; w=sqrt(r*r-i*i)+(G.h(i >> 1,p.v,3)-.5)*6; n=kind === 'cut'?(i*.55):0; if (kind === 'cut') {rect(g,sun,x-w-9,y+i+7,max(1,w+n-4),1); rect(g,sun,x+n+9,y+i-7,max(1,w-n-4),1);} else rect(g,sun,x-w,y+i,w*2,1); if (kind === 'ring'&&w>9) {j=sqrt(max(0,(r-7)*(r-7)-i*i))+(G.h(i >> 1,p.v,5)-.5)*3; if (j>1) rect(g,INK,x-j+2,y+i,j*2,1);}}
    rect(g,INK,0,hy,180,2); for (i=0; i<26; i++) {j=G.h(i,p.v,7); rect(g,INK,G.h(i,p.v,2)*200-20,hy+8+j*j*140,8+G.h(i,1,3)*36*(.4+j),1+(j>.6?1:0));}
  }
  L.room(1,{enter: function* (S) {      // The sun comes up, the shadows fall as they must. Then his gets up, takes the red and the gun.
    var k=S.kit,o=S.o; if (o.room!==1) L.go(S,1); wide(S); A=plain(); A.S=S; A.sun=90; o.shade=0; o.aim=0;
    try {play(S.P, 'stand'); play(S.V, 'stand'); tw(A, 'sun',0,1, 'out'); sfx('gust',.7,.6); yield .9; play(S.V, 'bow',.6); yield .45; sfx('whoosh_f',.5,.7); tw(o, 'shade',1,.5, 'io'); yield .62; tw(o, 'aim',1,.22); yield .12; sfx('tick',.6); play(S.V, 'stand',.3); yield .7;}
    finally {o.shade=o.aim=undefined; A=plain(); A.S=S;}
  }});
  // ---------------------------------------------------------------- the blows of the morning. SH.a is his shadow, YO.a is yours; both are moved here like bodies
  function add(cell,id,who,fn) {
    L.add([1],cell,id,who, '',function* (c,W,Z,d,S) {
      var a=SH.a; wide(S); A.S=S; if (!a) {land(c,S,d); yield .5; return;}
      try {yield* fn(c,W,Z,d,S,S.kit,a,YO.a);} finally {
        var q=A,sd=side(S); A=plain(); A.S=S; A.low=q.low; A.loose=q.loose; if (q.own) {A.dx=a.x+q.dx-(S.V.x-far(S)*sd); A.dy=q.dy+10; tw(A, 'dx',0,.35, 'io'); tw(A, 'dy',0,.35, 'io'); A.tie=0; tw(A, 'tie',1,.4, 'in');}
        if (q.sunx) {A.sunx=q.sunx; tw(A, 'sunx',0,.4, 'io');} if (q.k<.9) {A.k=q.k; tw(A, 'k',1,.35, 'out');}}
    });
  }
  function take(S,a) {a.x=S.V.x-far(S)*side(S)+A.dx; A.own=true; A.dx=0; A.dy = -10; A.off=0;}      // from now on his shadow goes its own way, from where it stood
  function up(S,x,lean) {A.youOwn=true; YO.a.flip=S.P.flip; tw(A, 'you',1,.2, 'out'); if (lean!==undefined) tw(A, 'ylean',lean,.2); if (x!==undefined) S.kit.go(YO.a,x,.24,S.kit.eOut);}
  function rise(S,a,d,x,h,t) {a.flip=d>0; play(a, 'flip',t); S.kit.hop(a,x,h||18,t); a.land = 'land';}

  // He bows to you, very low. His shadow does not bow: its cut runs along the ground and comes up through you.
  add('S', 'bowcut', 'r',function* (c,W,Z,d,S,k,a) {
    var q={k: 0},zx=Z.x; take(S,a); eye(S,1.15,88); play(W, 'bow',.5); go(W,W.x-d*10,.4,eIO); play(a, 'tell_S',.34); sfx('step',.7,.5); tw(A, 'lean',.1,.3); yield .42; eye(S,1.2,86); yield .1; cut(a, 'strike',.09); go(a,a.x+d*8,.1,eIn);
    A.ink.push(function (p) {if (q.k<=0) return; var x0=X_(p,a.x+d*24),x1=lerp(x0,X_(p,zx+d*10),cl(q.k,0,1)); stroke(p.g,INK,x0,Y_(p,-20),x1,Y_(p,-2),2,10*LK.k*(q.k>1?2.2-q.k:1),5);}); yield .06; sfx('whoosh_s',.6); tw(q, 'k',1,.08, 'lin'); yield .09;
    k.line(zx+d*8,4,zx-d*12,-84,8,.26,INK,INK); land(c,S,d); sfx('cut_big',.8); play(Z, 'flung'); Z.y = -6; yield* hitch(S,A, 'cut',.14); eye(S,1,84); hop(Z,zx+d*4,62,.66); yield .2; tw(q, 'k',2.2,.5, 'lin'); play(a, 'stand',.3); yield .46;
    crash(S,Z,.8); play(Z, 'slam',.3,1,4); yield .36; play(W, 'stand',.4); yield .3; play(Z, 'getup7',.5,2,6); yield .4;
  });

  // Your shadow is faster than you and runs ahead. His has been waiting for it, and what it does to yours happens to you.
  add('G', 'ahead', 'r',function* (c,W,Z,d,S,k,a,y) {
    var zx=Z.x; take(S,a); eye(S,1.1,102); play(a, 'guard',.3,0,2); play(W, 'stand'); go(W,W.x-d*26,.34,eIO); play(Z, 'tell_S',.24); tw(A, 'lean',.05,.25); tw(A, 'dy',-3,.25); go(a,zx-d*72,.25); yield .22;
    up(S,zx-d*36,0); play(y, 'sprint'); play(Z, 'dash'); go(Z,zx+d*4,.2,eIn); sfx('dash',1.2,.7); yield .16; cut(Z, 'strike',.1); cut(y, 'strike',.1); yield .1;
    k.halt(Z); k.halt(y); eye(S,1.16,100); sfx('clash_s',.6); k.spark(zx-d*54,-30,16,-PI/2,5,240,23,22); shake(3); k.hold(.12); yield .3;      // steel, and nothing there
    cut(a, 'kick',.12); go(a,a.x+d*7,.12,eIn); sfx('whoosh_f',.6,.7); yield .12; land(c,S,d); play(y, 'gutted',.06); play(Z, 'gutted',.06); y.x+=d*3; yield* hitch(S,A, 'rays',.16); eye(S,1,96); go(y,zx-d*26,.4,eOut); go(Z,zx+d*14,.42,eOut); Z.skid=.4; yield .4;
    play(Z, 'sink',.4,0,3); play(y, 'sink',.4,0,3); play(a, 'stand',.3); play(W, 'bow',.5); yield .5; tw(A, 'you',0,.3); tw(A, 'lean',.3,.3); yield .3;
  });

  // You guard to the front. He snaps his fingers, the sun runs over to the other side, and his shadow stands up behind you.
  add('F', 'othersun', 'r',function* (c,W,Z,d,S,k,a) {
    var zx=Z.x; eye(S,1.15,84); play(Z, 'guard',.3,0,2); play(W, 'lb_hand',.3); yield .42; sfx('tick',.5); shake(1.5); yield .08; take(S,a); eye(S,1.1,64); tw(A, 'sunx',d*78,.42, 'io'); tw(A, 'k',.06,.18, 'in'); tw(A, 'dy',6,.18); sfx('gust',.6); yield .18; go(a,zx+d*47,.2,eLin); yield .2;
    a.flip=d>0; tw(A, 'lean',0,.01); tw(A, 'dy',-2,.2); tw(A, 'k',1,.2, 'out'); play(a, 'tell_S',.24); yield .38; play(Z, 'turnaway',.2,0,1); cut(a, 'straight',.09); go(a,a.x-d*9,.09,eIn); yield .09;
    H.land(c,S,-d); play(Z, 'flung'); Z.y = -4; sfx('shove',.7); yield* hitch(S,A, 'big',.14); eye(S,1,82); hop(Z,W.x+d*50,26,.36); yield .36; crash(S,Z,.6); play(Z, 'slam',.24,1,4); play(a, 'stand',.3); yield .34;      // and lie at his feet
    play(W, 'pushaside',.36,0,2); yield .3; tw(A, 'k',.06,.2, 'in'); yield .2; rise(S,Z,d,90+d*42,16,.36); tw(A, 'sunx',0,.4, 'io'); yield .4;
  });

  // You cut the shadow off his heels. Without it he weighs nothing and drifts up; you nail it to the ground, and he comes down.
  add('S', 'heels', 'p',function* (c,W,Z,d,S,k,a) {
    var zx=Z.x,wx=W.x; take(S,a); A.off=.0; eye(S,1.1,106); play(W, 'low'); play(Z, 'tell_F',.3); a.flip=Z.flip; tw(A, 'dy',-3,.3); hop(a,zx+d*42,18,.32); tw(A, 'lean',-.12,.3); A.band=1; yield .34;      // it steps out behind him to see better
    A.ink.push(function (p) {if (A.band>0) stroke(p.g,FLAT,X_(p,zx+d*3),Y_(p,2),X_(p,a.x-d*3),Y_(p,-1),7*LK.k,6*LK.k,4);});
    play(W, 'slide',.44); go(W,zx-d*38,.3,eOut); sfx('dash',.9); eye(S,1.3,zx+d*8); yield .24; k.line(zx-d*30,-3,zx+d*30,-3,4,.24,INK,23); sfx('cut_big',1.3,.8); k.spark(zx+d*20,-2,14,-PI/2,2.4,230,23,21); A.band=0; shake(2); k.hold(.16); yield .1;
    play(a, 'float'); go(a,zx+d*44,.7,eOut); tw(A, 'k',.8,.7); tw(A, 'lean',-.5,.7); play(Z, 'float'); Z.sink=false; eye(S,1,118); k.lift(Z,-58,.85,eOut); go(Z,zx-d*28,.85,eIO); sfx('silence',1,.4); yield .5; play(W, 'crouchland',.2,1,3); yield .2;
    play(W, 'sprint'); go(W,zx+d*22,.34,eIO); sfx('step',1.5,.6); yield .24; tw(A, 'k',.3,.16, 'in'); tw(A, 'lean',-1.1,.16, 'in'); cut(W, 'axe',.12); yield .12; k.halt(W); play(W, 'strike',.1,3,4); play(a, 'slam',.1,1,1); sfx('stone',.7); k.spark(W.x+d*18,-2,12,-PI/2,2,260,23,21); shake(2.4); k.hold(.08); yield .06;      // under him, and through it
    play(Z, 'undone',.1); k.lift(Z,0,.09,eIn); yield .09; land(c,S,d); crash(S,Z,1); play(Z, 'slam',.3,1,4); yield* hitch(S,A, 'sun',.16); go(Z,Z.x-d*4,.2); yield .5; W.flip=d>0; play(W, 'flip',.44); hop(W,wx,54,.46); W.land = 'crouchland'; tw(A, 'k',1,.3); tw(A, 'lean',.3,.3); yield .46; W.flip=d<0; play(Z, 'kneel',.3); yield .26;
  });

  // He leaps at you out of the sun. You turn your blade, the sun comes off it, straight into the mask, and burns his shadow down to his feet.
  add('G', 'blade', 'p',function* (c,W,Z,d,S,k,a) {
    var q={k: 0},zx=Z.x; take(S,a); eye(S,1.15,92); play(W, 'guard',.3,0,2); play(Z, 'tell_S',.24); play(a, 'tell_S',.24); yield .26; play(Z, 'leap',.12); hop(Z,W.x+d*52,36,.5); play(a, 'leap',.12); go(a,W.x+d*46,.5); tw(A, 'dy',12,.24); tw(A, 'k',.2,.24, 'in'); sfx('leap',.8); yield .24; play(Z, 'tell_S',.2,2,4);
    A.ink.push(function (p) {if (q.k<=0) return; if (q.k>.4) {rect(p.g,p.m[1],0,p.fy+HOR+5,180,400); for (var i=0; i<40; i++) rect(p.g,p.m[i % 3?0:2],G.h(i,p.v,4)*200-30,p.fy+HOR+8+G.h(i,2,4)*170,20+G.h(i,3,4)*50,1+(i & 1));} var g=p.g,w=q.k,x=X_(p,W.x+d*12),y=Y_(p,-34),sx=SX-p.cx; stroke(g,p.m[6],sx,p.fy+HOR-20,x,y,26*w,4*w,7); stroke(g,INK,sx-16*w,p.fy+HOR-6,x-3,y,1.4,1.4,8);});
    S.fx.back.push(function (g,ox,fy) {if (q.k<=0) return; var x=W.x+d*12-ox,y=fy-34,x1=zx+d*70-ox,y1=fy-66; stroke(g,Q.bone[5],x,y,x1,y1,3*q.k,40*q.k,9);});
    k.halt(Z); Z.airborne=true; q.k=1; jump(S,1.36,88); sfx('guard_up',1.5); sfx('bell',1.7,.5); shake(4); k.hold(.16); tw(A, 'k',.08,.12, 'out'); yield .12; land(c,S,d); Z.airborne=true; play(Z, 'flung'); k.hold(.12); yield .03; eye(S,1,100); hop(Z,zx+d*16,20,.42); yield .16; tw(q, 'k',0,.26, 'in'); yield .26;
    crash(S,Z,.5); play(Z, 'crouchland',.5,1,3); Z.flip=d>0; go(Z,zx+d*22,.3,eOut); play(W, 'stand',.3); yield .5; copy(a,Z); a.x=Z.x-d*30; tw(A, 'dy',-10,.5, 'io'); tw(A, 'k',1,.5, 'io'); yield .36;
  });

  // You leave your shadow standing before him with its sword up. He guards himself well, against the wrong one.
  add('F', 'decoy', 'p',function* (c,W,Z,d,S,k,a,y) {
    var wx=W.x,zx=Z.x; take(S,a); eye(S,1.15,92); play(Z, 'guard',.3,0,2); play(a, 'guard',.3,0,2); play(W, 'tell_S',.22); copy(y,W); y.x=wx; tw(A, 'k',.12,.26, 'in'); tw(A, 'dy',14,.26); go(a,zx+d*18,.26); up(S,undefined,0); yield .26; play(y, 'tell_S',.1,3,5); play(W, 'dash'); go(W,wx-d*60,.3,eIn); sfx('dash',1.5,.4); yield .3; W.hidden=true;      // you go. It stays
    play(y, 'sprint'); go(y,zx-d*42,.24,eLin); sfx('step',1.2,.5); yield .22; cut(y, 'strike',.1); yield .1; play(Z, 'parry',.2); eye(S,1.25,120); sfx('whoosh_s',1.4,.5); k.hold(.1); yield .12; tw(A, 'you',0,.22, 'in'); play(Z, 'guard',.1,2,2); yield .3;      // his steel meets nothing, and it falls flat
    W.hidden=false; W.x=W.px=zx+d*70; W.flip=d>0; play(W, 'leap'); W.y = -30; hop(W,zx+d*47,8,.13); eye(S,1.3,zx+d*12); sfx('whoosh_f',.8); cut(W, 'slash2',.14); yield .14; H.land(c,S,-d); sfx('cut_big',1); play(Z, 'twisted',.2); W.y=0; W.airborne=false; k.halt(W); yield* hitch(S,A, 'ring',.16); eye(S,1.1,118); go(Z,zx-d*20,.34,eOut); yield .36;
    play(Z, 'kneel',.3); yield .3; W.flip=d>0; eye(S,1,94); play(W, 'flip',.44); hop(W,wx,52,.46); W.land = 'crouchland'; tw(A, 'k',1,.4, 'io'); tw(A, 'dy',-10,.4); go(a,zx-d*26,.4); yield .48; W.flip=d<0;
  });

  // The wrapped blow. Lost: his shadow offers yours its hand, and yours is so polite as to take it. Won: you do not look at him at all, you go for what lies on the ground.
  L.room(1,{wrapped: function* (S,res,api) {
    var k=S.kit,P=S.P,V=S.V,d=side(S),a=SH.a,y=YO.a,i,px=P.x; wide(S); A.S=S; take(S,a); S.st.top=res.won;
    try {
      play(V, 'stand'); play(P, 'stand'); eye(S,1.05,92); yield .3;
      if (res.won === 'r') {
        play(a, 'lb_hand',.4,0,1); tw(A, 'lean',.05,.4); tw(A, 'dy',-3,.4); go(V,V.x+d*18,.5,eIO); go(a,104,.4); up(S,P.x+d*14,0); play(y, 'stand'); play(P, 'walk'); go(P,px-d*20,.4,eLin); yield .42; play(P, 'stand',.2); yield .16; play(y, 'lb_hand',.4,0,1); play(P, 'lb_hand',.4,0,1); go(y,104-d*41,.4,eIO); yield .46;
        for (i=0; i<2; i++) {sfx('step',1.5,.3); A.dy = -5; P.y = -1; yield .09; A.dy = -2; P.y=0; yield .11;} yield .2;
        play(a, 'catch',.16,0,1); play(y, 'caught',.16,0,1); yield .15; api.hit(); hurt(S,P,-d,0); k.blood(P.x,-34,3,-PI/2); play(P, 'caught'); yield* hitch(S,A, 'sun',.16); play(a, 'catch',.4,2,4); play(y, 'caught'); y.y=0; k.lift(P,-26,.4,eOut); tw(y, 'y',-22,.4); sfx('string',.5); yield .8;      // you hang from nothing. He has not lifted a finger
        play(V, 'bow',.6); play(a, 'hurl',.3,0,3); yield .24; tw(y, 'y',0,.3); play(y, 'flung'); go(y,P.x+d*22,.3); play(P, 'flung'); hop(P,P.x-d*4,14,.34); sfx('whoosh_s',.6); yield .34; crash(S,P,.7); play(P, 'slam',.3,1,4); tw(A, 'you',0,.2); tw(A, 'lean',.3,.3); yield .62;
      } else {
        play(a, 'tell_S',.4); go(a,V.x-d*22,.4); go(V,V.x+d*14,.4,eIO); play(P, 'tell_S',.3,0,3); yield .44; play(P, 'leap',.1); hop(P,V.x-d*82,50,.42); sfx('leap',.9); yield .2; eye(S,1.3,V.x-d*40); tw(A, 'k',.3,.2, 'in'); tw(A, 'dy',-3,.2); yield .06; cut(P, 'axe',.15); yield .16; P.y=0; P.airborne=false; k.halt(P); play(P, 'crouchland',.1,1,1);
        api.hit(); play(a, 'gutted',.1); hurt(S,V,d,12); play(V, 'gutted',.12); sfx('cut_big',.6); k.spark(P.x+d*18,-3,16,-PI/2,2,280,23,21); k.line(P.x+d*14,-40,P.x+d*24,2,4,.3,23,INK); yield* hitch(S,A, 'sun',.2); yield .4;      // two steps from you, and nobody near him
        eye(S,1.05,98); tw(A, 'k',.16,.5, 'in'); play(a, 'slam',.4,0,4); yield .3; play(V, 'death',.7); sfx('land',.6); yield .9; play(P, 'stand',.3); yield .4; play(P, 'flip',.4); P.flip=d<0; hop(P,px,18,.42); P.land = 'land'; play(V, 'rise',.5); tw(A, 'k',1,.4); yield .5;
      }
    } finally {i=A; A=plain(); A.S=S; A.low=i.low; A.loose=i.loose; A.dx=a.x-(S.V.x-far(S)*side(S)); tw(A, 'dx',0,.3); tw(A, 'tie',1,.01); if (i.k<.95) {A.k=i.k; tw(A, 'k',1,.3);}}
  }});
  // ================ II. THE CLOTH
  // B: how the cloth hangs. l, r how far its two upper corners have come down; bulge: the wind (or somebody) in it; wipe: how much of him has run off it; open: 0 it is still the whole world
  var B=null,W2=152,TOP = -212,CX=90,DROP=[[-3,19],[2,34],[30,6],[10,54]];
  function hung() {return {own: false,l: -3,r: 19,bulge: 0,wipe: 0,open: 1,x: 90,dx: 0,out: 0,ink: [],tie: 0,up: 32,bare: 0,fl: null};}
  var PG=Ghost('r1',1.75,function (s,Bd,K) {
    var m=B||hung(),top=130*(1-m.wipe),th=22+26*m.wipe+118*(m.pale||0),o=m.out;
    if (m.pale>.5) {paint(s,K,function (w,l,f,t) {return t<84?0:Q.bone[2];}); return;}      // his body is being read: one flat tone on the cloth, nothing in it to look at
    paint(s,K,function (w,l,f,t,X,Y,e) {
      if (Y>top-f*.12||(e&&f<110*(1-o)&&w !== 'bone')) return 0; if (e&&w === 'bone') return INK; if (w === 'bone' && l>.4) return f<16?INK:Q.bone[5]; if (w === 'cloth' && l>.7) return f>40?SC[2]:SC[1]; if (w === 'cloth' && l>.5) return t>150?SC[0]:INK;
      if (w === 'steel') return l>.45?Q.bone[5]:INK; if (t<th*(1-o)) return 0; return t>214?Q.steel[2]:t>200?Q.steel[1]:INK;
    });
  });
  function edge(m,x) {return TOP+lerp(m.l,m.r,cl((x-CX)/W2+.5,0,1));}      // the upper edge of the cloth over x
  function wave(m,x,t) {var u=(x-CX)/W2*2; return sin(t*1.7+u*2.6)*2.2+sin(t*2.9+u*5)*.9+m.bulge*cos(cl(u,-1,1)*PI/2);}
  function strips(p,m,cv,x0,w,y,h,sway) {var g=p.g,i,x; for (i=0; i<w; i+=3) {x=x0+i; g.drawImage(cv,i,0,3,h,round(x+sway-p.cx),round(p.fy+y+edge(m,x)-TOP+wave(m,x,p.t)),3,h);}}
  function toBody(p) {return [p[0]/LK.k+LK.x+p[2]*(1-1/LK.k),p[1]/LK.k];}      // what is painted on the cloth at [x - cx, y, cx], where the bodies are
  function sway(m,t) {return sin(t*.85)*2.4+m.dx;}
  L.room(2,{
    ink: L.rooms[1].ink,
    build: function (K) {
      sheetsOf(1);
      return {
        dark: K.sheets(320,330,function (x,y,v) {var s=K.st(x+v*17,y+v*29),f=K.fl(x+v*40,y),b=K.big(x,y,34); return s>.93&&b>.45?2:s>.7&&b>.5&&f>.4?1:0;}),
        cloth: K.sheets(W2,218,function (x,y,v) {
          var X=x+CX-W2/2,Y=y+TOP,s=K.st(round(x*.6)+v*23,y*2+v*11),t=K.st(y+60,x+v*9),f=K.fl(x+v*31,y),e=min(x,W2-1-x)-K.big(3,y,7)*4-f*2,r=sqrt((X-136)*(X-136)+(Y-HOR)*(Y-HOR))+(K.big(x,y,9)-.5)*5,z=Y-HOR+(K.big(x,5,17)-.5)*6;
          if (e<0||y<f*2) return -1; if (y>210-K.big(x,8,9)*9-f*3) return -1; if (e<1.6||y<4) return 0; if (y<9) return s>.4?4:2; if (e<6&&f<.5) return 3;
          if (z<0) {if (r<36) return s>.9?5:6; if (r<40) return s>.25?0:5; if (r<46&&s>.4) return 5; return s>.8?5:s>.36?4:s>.14?3:2;}
          if (z<3) return s>.25?0:3; if (z<34&&G.h(x >> 1,4,6)>.86&&z<G.h(x >> 1,5,6)*34) return 2;      // the horizon has run
          return t>.95?3:s>.86?4:s<.06?4:z>60&&s>.7?4:5;
        }),
        floor: K.sheets(320,170,function (x,y,v) {var s=K.st(round(x*.5)+v*31,y*5+v*13),f=K.fl(x+v*9,y),u=abs(x-160)/90; if (y<2) return s>.3?4:0; if (y % 13===11) return 0; if (y<12&&s>.45+u*.4) return 4; return s>.86+y/700?(y<40?3:2):s<.12?1:0;})
      };
    },
    back: function (p) {
      var m=B||hung(),g=p.g,q=p.q,h=p.hue,v=p.v,S=m.S,sw,i,x,y,a,s=p.o.S,n; look(); m.cx=p.cx; SC=p.o.thread?COLD:HOT;
      if (m.open<1) {      // the morning still fills the picture; its edges are coming in
        morning(p,sheetsOf(1)); if (m.open>0) {for (y = -300; y<160; y+=2) {n=G.h(y,v,3)*3; x=CX-W2/2-14*(1-m.open)+n; rect(g,p.m[0],0,p.fy+y,x-p.cx,2); x=CX+W2/2+14*(1-m.open)-n; rect(g,p.m[0],x-p.cx,p.fy+y,200,2);} for (x = -20; x<200; x+=3) {y=lerp(-300,edge(m,x),m.open); rect(g,p.m[0],x-p.cx,0,3,p.fy+y);} g.drawImage(q.floor[v].get(h),-70-p.cx,p.fy+60*(1-m.open)); ropes(p,m,s);} return;
      }
      g.drawImage(q.dark[v].get(h),-70-p.cx,p.fy-270); sw=sway(m,p.t); if (m.fl) bleach(p,m,sw); else strips(p,m,q.cloth[v].get(h),CX-W2/2,W2,TOP,218,sw);
      if (S&&PG.a) {
        for (i=0; i<m.ink.length; i++) m.ink[i](p,sw); a=PG.a; if (S.busy||!PG.cv||R.Engine.frame & 1) photo(PG,S.st.clock); y=edge(m,m.x)-TOP+wave(m,m.x,p.t); y-=m.up+20*(m.pale||0); PG.m=[0,1,m.x+sw,y-9]; if (m.up>12&&m.wipe<.5&&!m.fl&&!(m.pale>.1)) for (i=0; i<3; i++) stroke(g,i?p.m[3]:INK,m.x-30+i*9+sw-p.cx,p.fy-7+y+i*3,m.x+34-i*4+sw-p.cx,p.fy-9+y+i*3,5-i,1.5,i+3);
        if (m.wipe<.98) for (i=40; i<264; i+=3) {x=m.x-152+i; if (x<CX-W2/2+3&&m.out<.5||x>CX+W2/2-3&&m.out<.5) continue; g.drawImage(PG.cv,i,0,3,240,round(x+sw-p.cx),round(p.fy-9-216+y+wave(m,x,p.t)*.6),3,240);}
        n=spot(PG,PG.neck[0],PG.neck[1]+1); if (!m.bare&&m.wipe<.4&&!(m.pale>.3)) scarf(g,n[0]-p.cx,p.fy+min(n[1],-9),[(a.flip?1 : -1)*52,-18+m.bulge*.5],9*cl((.4-m.wipe)*4,0,1),p.t*.8);
      }
      ropes(p,m,s); g.drawImage(q.floor[v].get(h),-70-p.cx,p.fy);
    },
    tick: function (S,dt) {
      var s=S.o.S,n=min(3,M.ceil((s.hits.p+s.hits.r)/3)),a,w,x,u; if (!B||B.S!==S) {B=hung(); B.S=S;} a=wake(S,PG,S.V); SH.o=S.o;
      u=s.hit?s.t-s.hit.t:9; if (!B.own) {w=u<1.6?sin(u*8)*7*(1-u/1.6):0; B.l+=(DROP[n][0]+w-B.l)*min(1,dt*7); B.r+=(DROP[n][1]-w-B.r)*min(1,dt*7);}
      B.tie=n; if (B.own||S.busy) {u=S.o.thread&&!B.own&&S.V.clip==='rk_watch'?1:0; if (B.own) step(S,a,dt); else if (u) {if (a.clip !== 'stand') play(a, 'stand'); a.flip=S.V.flip; step(S,a,dt);} else copy(a,S.V); if (S.o.thread) { B.pale=(B.pale||0)+(u-(B.pale||0))*min(1,dt*9); if (u) B.x+=(46-B.x)*min(1,dt*5);} a.x=0;      // while his body is read the painted one stands still, up and to the left, and most of its paint is gone
      B.out*=1-min(1,dt*6); return;}
      a.flip=S.V.flip; x=90; u=s.pick?1:0; if (u) {x+={S: -20,G: 0,F: 20}[s.pick]; if (a.clip !== 'lb_lean') play(a, 'lb_lean');} else if (a.clip !== 'stand') play(a, 'stand'); B.x+=(x-B.x)*min(1,dt*7); B.out+=(u-B.out)*min(1,dt*14); step(S,a,dt); a.x=0;
    }
  });
  // the cloth in the instant of a blow: the picture is gone, there is only cloth. splat: ink thrown on it. taut: every thread pulls at one point. run: all its paint comes down. dust: beaten like a carpet. slit: open from top to bottom. bare: nothing
  function bleach(p,m,sw) {
    var g=p.g,x,i,j,y,w,kind=m.fl[0],fx=m.fl[1]-p.cx,fy=p.fy+(m.fl[2]||-30),b=p.v; for (x=CX-W2/2; x<CX+W2/2; x+=3) {y=edge(m,x)+wave(m,x,p.t); rect(g,p.m[6],x+sw-p.cx,p.fy+y+G.h(x,b,2)*3,3,-y-3*G.h(x,b,4));}
    if (kind === 'splat') for (i=0; i<54; i++) {w=G.h(i,0,3)*PI*2; j=16+G.h(i,1,3)*G.h(i,2,3)*120; y=6*(1-j/150)+1; stroke(g,INK,fx+cos(w)*j*.5,fy-20+sin(w)*j*.5,fx+cos(w)*j,fy-20+sin(w)*j,y,1,i);}
    if (kind === 'taut') for (i=0; i<13; i++) {x=CX-W2/2+6+i*(W2-12)/12; stroke(g,INK,x+sw-p.cx,p.fy+edge(m,x)+6,fx,fy,1.4,4,i);}
    if (kind === 'run') for (i=0; i<30; i++) {x=CX-W2/2+3+i*5; j=lerp(.25,.72,G.h(i,0,6)); y=edge(m,x); stroke(g,INK,x+sw-p.cx,p.fy+y+4,x+sw-p.cx,p.fy+y*(1-j),6,2.4,i);}
    if (kind === 'dust') for (i=0; i<22; i++) {w=PI+(i+.5)/22*PI; stroke(g,i & 1?INK:p.m[4],fx+cos(w)*34,fy+sin(w)*30,fx+cos(w)*150,fy+sin(w)*190,1.5,8,i);}
    if (kind === 'sun') {for (i = -44; i<=0; i++) {w=sqrt(44*44-i*i)+(G.h(i >> 1,b,3)-.5)*5; rect(g,INK,fx-w,p.fy-66+i,w*2,1);} rect(g,INK,CX-W2/2+sw-p.cx,p.fy-66,W2,2);}
    if (kind === 'slit') stroke(g,INK,fx-10,p.fy+edge(m,m.fl[1])+4,fx+4,p.fy-4,3,15,5);
  }
  function sheetsOf(n) {return L.sheets(L.rooms[n]);}
  function ropes(p,m,s) {      // a crooked beam with the cloth on it, four ropes, and those that have let go
    var g=p.g,i,x,y,sw=sway(m,p.t),t=p.t,k=m.tie,j=[2,0,3]; for (i=0; i<4; i++) {
      x=CX-66+i*44; y=p.fy+edge(m,x)-3; if (j.indexOf(i)>=0&&j.indexOf(i)<k) {stroke(g,p.m[3],x+8-p.cx,-4,x+8-p.cx+sin(t*2+i)*9,y-34,2,1,i); continue;} stroke(g,p.m[3],x+(i-1.5)*6-p.cx,-4,x+sw-p.cx,y,2.4,2.4,i);}
    for (i = -88; i<88; i+=2) {x=CX+i+sw; y=p.fy+edge(m,CX+i)+m.bulge*cos(i/88*PI/2)+(G.h(i,p.v,6)-.5)*1.4; rect(g,p.m[0],x-p.cx,y-5,2,8); if (G.h(i >> 2,p.v,2)>.3) rect(g,p.m[G.h(i >> 1,p.v,9)>.6?4:3],x-p.cx,y-4,2,2);}
    if (k<2) stroke(g,p.m[2],CX+78+sw-p.cx,p.fy-8,196-p.cx,p.fy+6,2,2,8); stroke(g,p.m[2],CX-78+sw-p.cx,p.fy-14,-12-p.cx,p.fy+6,2,2,9);
  }

  // ---------------------------------------------------------------- the blows of the cloth. a: the painted one, he moves on his cloth by himself
  function add2(cell,id,who,gx,fn) {L.add([2],cell,id,who, '',function* (c,W,Z,d,S) {wide(S); B.own=true; if (PG.a.clip !== 'stand') play(PG.a, 'stand'); tw(B, 'x',90-gx*side(S),.25); try {yield* fn(c,W,Z,d,S,S.kit,PG.a);} finally {calm(S);}});}
  function calm(S) {var q=B; B=hung(); if (S.o.shade===0) S.o.shade=undefined; ['l', 'r', 'x', 'bulge', 'wipe', 'out', 'up'].forEach(function (n) {B[n]=q[n];}); B.S=S; tw(B, 'bulge',0,.3); tw(B, 'wipe',0,.4); tw(B, 'up',32,.4); if (A) A.you=0; YO.lit=0;}
  function snap(l,r,t) {tw(B, 'l',l,t, 'in'); tw(B, 'r',r,t, 'in'); sfx('string',.6); sfx('curtain',.8);}

  // The grey one lifts a hand. The painted one swings, and what comes off the cloth is a stroke of the brush as wide as you.
  add2('S', 'brush', 'r',0,function* (c,W,Z,d,S,k,a) {
    var q={k: 0,f: 0},zx=Z.x; eye(S,1.1,88); play(W, 'lb_hand',.4); go(W,W.x-d*8,.4,eIO); play(a, 'tell_S',.3); tw(B, 'out',1,.3); sfx('curtain',.7,.6); yield .5; cut(a, 'strike',.12); sfx('whoosh_s',.45);
    S.fx.back.push(function (g,ox,fy) {var i,j,u,v,x,y; for (i=0; i<96*q.k; i++) {u=i/95; v=1-u; x=v*v*(90-d*66)+2*v*u*(90-d*6)+u*u*(zx-d*12)-ox; y=fy-v*v*176-2*v*u*8-u*u*30+q.f*(20+G.h(i,1,2)*60); for (j = -5; j<6; j++) if (G.h(i >> 3,j,4)>.12+q.f) rect(g,j === -5?Q.bone[5]:G.h(j,2,4)>.8?Q.steel[1]:INK,x+j*1.2*v,y+j*2.1*sin(.5+u*1.9),3,3);}}); tw(q, 'k',1,.17, 'lin'); yield .12; eye(S,1.3,78); yield .03;
    land(c,S,d); play(Z, 'flung'); Z.y = -5; shake(4); tw(B, 'bulge',-16,.12); yield* hitch(S,B,['splat',zx-d*4,-24],.14); eye(S,1,86); hop(Z,zx+d*8,42,.46); yield .16; tw(B, 'bulge',0,.5, 'back'); tw(q, 'f',1,.7, 'in'); yield .3; crash(S,Z,.9); play(Z, 'slam',.3,1,4); play(a, 'stand',.4); yield .5; play(W, 'idle',.3); rise(S,Z,d,90+d*42,10,.36); yield .36;
  });

  // You run him against the cloth. It gives like a sail, further and further, and then it gives you back.
  add2('G', 'sail', 'r',34,function* (c,W,Z,d,S,k,a) {
    var x=Z.x,q={k: 0}; eye(S,1.1,96); play(W, 'guard',.2,0,2); play(a, 'guard',.2,0,2); play(Z, 'dash'); go(Z,W.x+d*46,.24,eIn); yield .14; cut(Z, 'thrust',.1); yield .1; sfx('shove',.6); B.out=1; eye(S,1.25,112); go(W,W.x-d*14,.5); go(Z,Z.x-d*14,.5,eOut);
    B.ink.push(function (p,sw) {for (var i=0; i<9; i++) if (q.k>.05) stroke(p.g,p.m[i & 1?0:3],CX-74+i*18+sw-p.cx,p.fy+TOP+30,lerp(CX-74+i*18-p.cx,X_(p,W.x),q.k),p.fy-30,1,3.4*q.k,i);}); tw(q, 'k',1,.5); tw(B, 'bulge',40,.5); yield .56; sfx('silence',1,.3); yield .1;
    tw(B, 'bulge',-34,.09, 'out'); tw(B, 'up',8,.09); tw(B, 'x',B.x-d*20,.09); tw(q, 'k',0,.1); cut(a, 'straight',.05); sfx('gust',1.5); yield .06; land(c,S,d); play(Z, 'undone'); Z.y = -6; yield* hitch(S,B,['taut',Z.x-d*14,-30],.14); eye(S,1,90); hop(Z,x+d*4,100,.8); sfx('whoosh_s',.6); yield .2; tw(B, 'bulge',0,.6, 'back'); tw(B, 'up',32,.5); tw(B, 'x',90,.5); play(a, 'stand',.4); play(W, 'stand',.3); yield .6; Z.y=0; Z.airborne=false; play(Z, 'crouchland',.5,1,4); shake(4); k.puff(Z.x,60,true); sfx('land',.7); yield .5;
  });

  // Guard as you like: he has a rope untied, the picture tips, and you slide down it onto his fist. Then it tips the other way.
  add2('F', 'tip', 'r',30,function* (c,W,Z,d,S,k,a) {
    var x=Z.x; eye(S,1.1,90); play(Z, 'guard',.2,0,2); play(W, 'lb_hand',.3); play(a, 'lb_hand',.3); yield .42; snap(d>0?70 : -40,d>0 ? -40:70,.2); k.cam.roll = -d*5; yield .16; shake(3); play(Z, 'skid'); Z.flip=d>0; Z.skid=.5; go(Z,W.x+d*41,.5,eIn); sfx('stone',1.3,.6); eye(S,1.36,106); yield .4;
    cut(W, 'straight',.1); yield .1; k.halt(Z); land(c,S,d); play(Z, 'gutted',.12); W.next = ''; yield* hitch(S,B,['run',Z.x],.18); yield .14; snap(d>0 ? -30:50,d>0?50 : -30,.18); k.cam.roll=d*5; eye(S,1,84); yield .14; play(Z, 'tumble',.5); go(Z,x+d*8,.44,eIO); play(a, 'bow',.5); sfx('land',1.1); yield .46; play(Z, 'crouchland',.4,2,4); play(W, 'stand',.3); yield .36;
  });

  // You do not cut him, you cut what holds the picture up. The beam comes down on the grey one, with everything that hangs on it.
  add2('S', 'beam', 'p',44,function* (c,W,Z,d,S,k,a) {
    var x=Z.x,wx=W.x; eye(S,1,92); play(Z, 'tell_F',.3); play(W, 'leap',.12); hop(W,90+d*16,96,.64); sfx('leap',1); yield .24; cut(W, 'uppercut',.1); yield .1; k.line(90-d*4,-130,90+d*66,-190,5,.2,INK,23); sfx('cut_big',1.3); k.hold(.12); play(Z, 'stand',.1); yield .16;      // he looks up
    snap(d>0?6:158,d>0?158:6,.2); play(a, 'undone'); tw(B, 'wipe',.96,.16, 'in'); tw(B, 'x',90+d*34,.2, 'in'); go(W,90-d*12,.24); yield .19; land(c,S,d); play(Z, 'slam',.12,1,1); crash(S,Z,1.2); sfx('door_burst',.7); H.stone(S,x,-40,14,d); W.land = 'crouchland'; yield* hitch(S,B,['dust',x,-4],.16); eye(S,1.2,108); tw(B, 'bulge',14,.1); yield .56; eye(S,1,90); play(W, 'stand',.2); go(W,wx,.3); play(Z, 'slam',.2,3,4); yield .2; sfx('yank',.7); tw(B, 'l',4,.4, 'back'); tw(B, 'r',24,.4, 'back'); tw(B, 'x',90,.3); play(a, 'stand',.4); tw(B, 'wipe',0,.4); yield .36;
  });

  // His arm comes out of the paint. You catch it and pull, and all the paint comes with it: he runs off the cloth into your hands.
  add2('G', 'pull', 'p',0,function* (c,W,Z,d,S,k,a) {
    var q={k: 0,e: 0,b: 0},x=Z.x,wx=W.x; eye(S,1.1,88); play(W, 'guard',.2,0,2); play(Z, 'tell_S',.2); play(a, 'tell_S',.24); tw(B, 'out',1,.2); tw(B, 'up',14,.3); yield .34; cut(a, 'thrust',.12); play(Z, 'thrust',.2,0,2); go(Z,x+d*8,.2); yield .06;
    function sleeve(g,x0,y0,x1,y1,w) {for (var i = -1; i<3; i++) stroke(g,i<0?Q.bone[5]:INK,x0,y0+i*2,x1,y1+i*2,w,w*.8,i+4);}
    S.fx.front.push(function (g,ox,fy) {if (q.k<=0) return; var h=q.h,x1=wx+d*13-ox; if (!q.b) {h=spot(PG,PG.hand[0],PG.hand[1]); h=q.h=toBody([h[0]-ox,h[1],ox]);} sleeve(g,q.b?Z.x-d*11-ox:h[0],q.b?fy-28:fy+h[1],q.b?x1:lerp(h[0],x1,q.k),q.b?fy-27:lerp(fy+h[1],fy-28,q.k),4*(1-q.e));}); tw(q, 'k',1,.08, 'lin'); yield .08; sfx('clash_g',.8); shake(3); k.hold(.12); play(W, 'catch',.24,0,2); yield .24;
    tw(B, 'wipe',1,.2, 'in'); sfx('splash',.7); yield .18; Z.hidden=true; B.wipe=1; B.bare=1; S.o.shade=0; Z.x=Z.px=wx+d*62; Z.flip=d<0; q.b=1; Z.hidden=false; play(Z, 'caught',.1,2,2); play(W, 'catch',.1,3,3); jump(S,1.36,wx+d*32); sfx('string',.6); yield* hitch(S,B,['bare',90],.24); yield .22;      // your arm, bare cloth, and at the end of it him, with the red round his neck
    play(W, 'heave',.24,0,3); go(W,wx-d*4,.2); play(Z, 'skid'); go(Z,wx+d*47,.16,eIn); yield .08; cut(W, 'pommel',.1); yield .1; q.e=1; land(c,S,d); play(Z, 'hit',.2,1,2); k.burst('ash',Z.x,-30,14,0,3,1.4); yield* hitch(S,B,['sun',116,-60],.14); eye(S,1.05,94); go(Z,x+d*4,.5,eOut); Z.skid=.4; yield .44; q.k=0; play(Z, 'kneel',.3); yield .3; S.o.shade=undefined; B.bare=0; a.t=0; play(a, 'stand'); yield .1;
  });

  // You go behind the picture. He sees you pass as a shadow in the cloth, and guards the wrong end of it; you come through beside him, sword first.
  add2('F', 'through', 'p',42,function* (c,W,Z,d,S,k,a) {
    var x=W.x,q={k: 0,x: 0},y=wake(S,YO,W),zx=Z.x; play(Z, 'guard',.2,0,2); play(a, 'guard',.2,0,2); play(W, 'dash'); go(W,x-d*50,.2,eIn); sfx('dash',1.3); yield .2; W.hidden=true; go(Z,zx-d*16,.5,eIO); y.flip=d<0; play(y, 'sprint'); y.x=90-d*70; go(y,90+d*66,.62,eLin); if (A) A.you=0;
    B.ink.push(function (p) {if (y.mt<y.md) {step(S,y,1/60); photo(YO,S.st.clock); p.g.drawImage(YO.cv,round(X_(p,y.x))-152,p.fy-226);} if (q.k>0) {var u=X_(p,q.x); stroke(p.g,p.m[0],u-7,p.fy-96,u+7,p.fy-4,17*q.k,9*q.k,5); stroke(p.g,p.m[6],u-13*q.k,p.fy-96,u+2,p.fy-4,3,1,6);}}); sfx('curtain',1.3,.6); yield .3; Z.flip=!Z.flip; yield .32;
    q.x=zx+d*24; q.k=1; W.hidden=false; W.flip=d>0; W.x=W.px=q.x; W.y = -10; cut(W, 'thrust',.05); k.lift(W,0,.12); sfx('screen_cut',1.2); tw(B, 'bulge',12,.08); jump(S,1.3,128); yield .05; H.land(c,S,-d); play(Z, 'gutted',.14); yield* hitch(S,B,['slit',q.x],.16); go(Z,zx-d*24,.34,eOut); yield .34; eye(S,1.05,100); tw(q, 'k',0,.6, 'in'); play(Z, 'sink',.4,0,3); yield .28; W.flip=d>0; play(W, 'flip',.44); hop(W,x,50,.46); W.land = 'land'; yield .46; W.flip=d<0;
  });

  // The way in: you are still in the morning when a rope gives. The edges of the world come in, and it was a cloth.
  // The wrapped blow. Lost: he knocks you into the picture; the painted one pats your head, and it shakes you out. Won: you take the red by its end and pull the whole picture down on him.
  L.room(2,{
    enter: function* (S) {
      var k=S.kit; wide(S); if (!A||A.S!==S) {L.go(S,1); yield .05;}
      if (S.o.thread) {      // the fight that is read from his body: he kicks himself up and strikes, and at the first clash the morning creases, at the second its rope gives and it is a cloth
        var f=R.LiarFlow.flow; yield* f.up(92); yield* f.meet('axe',.15, 'parry',18,function () {L.go(S,2); wide(S); B=hung(); B.S=S; B.own=true; B.open=0; B.wipe=1; B.l=B.r = -8; tw(B, 'open',.96,.42, 'io'); sfx('curtain',.6);}); yield .1;
        yield* f.meet('spincut',.17, 'guard',0,function () {sfx('string',.8); snap(-3,40,.16); B.open=1; shake(5); sfx('door_burst',.8,.7); tw(B, 'r',19,.5, 'back'); tw(B, 'wipe',0,.6, 'lin');}); play(S.P, 'lock'); play(S.V, 'lock'); sfx('ember',.6); play(PG.a, 'stand'); yield .3; sfx('shove',1); play(S.P, 'skid'); go(S.P,60,.2,eOut); go(S.V,122,.2,eOut); yield .2; calm(S); return;
      }
      L.go(S,2); B=hung(); B.S=S; B.own=true; B.open=0; B.wipe=1; B.l=B.r = -8; play(S.P, 'stand'); play(S.V, 'stand'); yield .45; sfx('string',.5); shake(3); play(S.V, 'lb_hand',.4); yield .35; tw(B, 'open',.96,.6, 'io'); sfx('curtain',.6); yield .6;
      sfx('string',.8); snap(-3,40,.16); yield .16; B.open=1; shake(5); sfx('door_burst',.8,.7); play(S.P, 'tell_G',.2); tw(B, 'r',19,.5, 'back'); yield .4; tw(B, 'wipe',0,.7, 'lin'); sfx('ember',.6); play(PG.a, 'stand'); yield .8; play(S.V, 'bow',.5); play(PG.a, 'bow',.5); yield .5; calm(S);
    },
    wrapped: function* (S,res,api) {
      var k=S.kit,P=S.P,V=S.V,d=side(S),a=PG.a,y=wake(S,YO,P),x=P.x,q={k: 0},i; wide(S); B.own=true; tw(B, 'x',90,.2); S.st.top=res.won;
      if (res.won === 'r') {
        play(V, 'lb_hand',.4); play(a, 'stand',.2); tw(B, 'up',22,.5); tw(B, 'x',90+d*40,.5, 'io'); go(V,V.x+d*8,.4); play(P, 'stand'); yield .6; play(V, 'dash'); go(V,P.x+d*34,.14,eIn); yield .12; cut(V, 'uppercut',.08); yield .08; api.hit(); hurt(S,P,-d,9); play(P, 'flung'); yield* hitch(S,B,['splat',P.x,-30],.14); hop(P,90-d*44,34,.34,-46); sfx('whoosh_f',.6); yield .32;
        P.hidden=true; B.ink.push(function (p,sw) {photo(YO,S.st.clock); p.g.drawImage(YO.cv,round(90-d*44+sw-p.cx)-152,round(p.fy-224+q.k));}); YO.lit=1; tw(B, 'x',90+d*12,.5, 'io'); tw(B, 'up',6,.5); y.flip=d>0; play(y, 'slamwall',.4,1,4); tw(B, 'bulge',18,.1); sfx('splash',.6); shake(4); yield .35; play(y, 'stand'); tw(B, 'bulge',0,.3); play(V, 'walk'); go(V,90+d*62,.5,eIO); V.flip=d<0; yield .4;
        play(V, 'stand',.3); B.out=1; play(a, 'lb_lean',.3,0,1); yield .4; for (i=0; i<2; i++) {q.k=3; sfx('step',1.4,.4); yield .1; q.k=0; yield .14;} play(a, 'stand',.3); yield .16; tw(B, 'bulge',-30,.1); sfx('gust',1.2); yield .08; B.ink.length=0; P.hidden=false; P.x=90-d*44; P.y = -40; play(P, 'flung'); hop(P,x-d*6,16,.34); yield .34; crash(S,P,.8); play(P, 'slam',.3,1,4); yield .5;
      } else {
        play(V, 'lb_hand',.4); play(a, 'tell_S',.4); yield .5; play(P, 'leap',.1); hop(P,90+d*26,30,.3,-84); P.trail=.3; sfx('leap',1); yield .3; play(P, 'climb'); play(a, 'caught',.3,0,2); sfx('yank',.8); B.r+=22; shake(2); yield .34; play(V, 'tell_G',.2); B.l+=30; sfx('string',.6); shake(3); yield .3;
        snap(236,250,.3); play(a, 'undone'); k.lift(P,0,.28,eIn); P.land = 'crouchland'; go(P,90-d*24,.28); yield .24; api.hit(); hurt(S,V,d,0); play(V, 'slam',.1,1,1); crash(S,V,1.3); sfx('door_burst',.6);
        S.fx.front.push(function (g,ox,fy) {var i,u,y; for (i = -50; i<=50; i++) {u=1-i*i/2500; y=q.k*sqrt(u)*(13+G.kit.big(i+60,1,13)*26); rect(g,INK,V.x+i-ox,fy-y-1,1,y+3); rect(g,Q.bone[abs(i)>44?3:4],V.x+i-ox,fy-y,1,y);} if (q.k) for (i=0; i<7; i++) stroke(g,i & 1?INK:Q.bone[i % 3?2:5],V.x-10+i*3-ox,fy-21+(i & 1)*4,V.x-44+i*14-ox,fy,1,i & 1?1.6:4,i);}); q.k=1; yield .9;
        play(P, 'stand',.3); go(P,x,.4,eIO); q.k=.8; yield .12; q.k=1; yield .4; sfx('yank',.6); play(a, 'stand'); tw(B, 'l',0,.4); tw(B, 'r',22,.4); q.k=0; play(V, 'slam',.3,3,4); yield .4;
      }
      calm(S); P.hidden=false;
    }
  });
  // for phrases that are written elsewhere (src/liarwatch): the shadows, the painted one, how they lie and how the room looks in the instant of a blow
  L.b={photo: photo,stands: stands,wake: wake,SH: SH,YO: YO,PG: PG,A: function () {return A;},B: function () {return B;},plain: function (S) {A=plain(); A.S=S; return A;},wide: wide,take: take,up: up,eye: eye,jump: jump,hitch: hitch,hurt: hurt,crash: crash,spot: spot,copy: copy,side: side,tw: tw,stroke: stroke,X: X_,Y: Y_,calm: calm,snap: snap,edge: edge,far: far,body: toBody,HOR: HOR};
})(globalThis.RIVAL=globalThis.RIVAL||{});
