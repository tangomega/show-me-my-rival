// SHOW ME MY RIVAL 2.0 - the Liar's rooms V and VI (frame and rules: liar_a.js).
//   V  THE HOUSE     the scenery is gone and there are the seats. They fill with you, and every you holds a phone. What you fight is a grey board on a stick; he sits among them, in red.
//   VI YOUR BUTTON   both stand on the button you press, as big as a house. He has shot a hole in it and looks through. The enormous mark is always the one under your own thumb.
// What the two rooms remember lies in S.o.S.d (D below): lit 0..1 the footlights, full: how many sit there, r x: where he sits, hole 0..1, sign: the mark, dip: the floor is pressed down.
(function(R){
  'use strict';
  var L7=R.Liar7,G=R.Grit;if(!L7||!G||!G.kit)return;
  var M=Math,PI=M.PI,H=R.Fort.H,K=G.kit,P7=R.Pal.R7,INK=P7.night[0],BONE=P7.bone[4],WHITE=P7.bone[5],RED=P7.cloth,WOOD=P7.wood,ST=P7.stone,S3=ST[3],S4=ST[4],S5=ST[5],B3=P7.bone[3],T1=P7.steel[1],T2=P7.steel[2],rect=H.rect,sfx=H.sfx,h=G.h,cl=K.cl;
  function D(o){var s=L7.state(o);return s.d||(s.d={lit:1,full:null,r:1,x:103,duck:0,tr:1,tx:103,clap:0,hole:1,sign:'S',dip:0,hx:0,hy:0,tilt:0,hk:1,vx:121,vy:0,vis:true});}
  var S0,CUT=false,KIT,sin=M.sin,cos=M.cos,flo=M.floor,abs=M.abs,rnd=M.round,min=M.min,max=M.max,near=H.near,play=function(a,b,c,d,e){KIT.play(a,b,c,d,e);};
  function lerp(a,b,u){return a+(b-a)*u;}
  function under(S,f){S.fx.back.push(f);}
  function over(S,f){S.fx.front.push(f);}
  function chips(k,x,y,n,a,b,c){k.burst('shard',x,y,n,a,b,c);}
  function fr(t){return flo(t*6)%3;}
  function*go(t,f){var u=0;while(u<t){yield .016;u+=.016;f(min(1,u/t));}}
  function paint(w,hh,f){var c=document.createElement('canvas'),g,d,x,y,t,q,j;c.width=w;c.height=hh;g=c.getContext('2d');d=g.createImageData(w,hh);for(y=0;y<hh;y++)for(x=0;x<w;x++){t=f(x,y);if(!t)continue;q=R.Pal.rgb[t];j=(y*w+x)*4;d.data[j]=q[0];d.data[j+1]=q[1];d.data[j+2]=q[2];d.data[j+3]=255;}g.putImageData(d,0,0);return c;}
  function three(w,hh,f){return[0,1,2].map(function(v){return paint(w,hh,function(x,y){return f(x,y,v);});});}
  function put(g,c,x,y,r,sx,sy,ox,oy){g.save();g.translate(rnd(x),rnd(y));if(r)g.rotate(r);if(sx!==undefined)g.scale(sx,sy===undefined?sx:sy);g.drawImage(c,-(ox||0),-(oy||0));g.restore();}
  // a body as it stands now, as a picture that can be turned, folded and cut: in front as it is, behind bare boards
  // The way in where he is read from his body: he comes at you once more, you cut through him and through the street behind him, and he is cardboard. The lamps go on over a full house, and the stick is already pushing up the next one
  function* sawnOff(S){
    var k=KIT=S0=S.kit,f=R.LiarFlow.flow,d,P=S.P,V=S.V,q,z={u:0},x,i;near(S,1.15,90);yield*f.up(112,.22);k.play(V,'sprint');k.go(V,P.x+36,.24,k.eIn);sfx('dash',1,.7);yield .16;k.cut(P,'spincut',.09);yield .09;x=V.x;k.halt(V);
    k.line(x-26,-70,x+22,-4,5,.2);k.shake(5);k.hold(.09);sfx('cut_big',.8);sfx('guard_break',.7);k.play(V,'slam',0,1,1);L7.go(S,5);d=D(S.o);d.lit=1;d.full=40;d.held=true;d.r=1;d.x=240;d.duck=.35;V.x=V.px=x;k.pose(V,'tell_S',1);x+=8;V.x=V.px=x;eye(S,1.5,x-14);yield .05;q=card(S,V);V.hidden=true;chips(k,x,-30,14,-PI/2,3,2);
    under(S,function(c,ox,fy){if(z.u<1)[-1,1].forEach(function(s){c.save();c.translate(rnd(x-ox+s*(3+z.u*20)),fy);c.rotate(s*z.u*z.u*1.4);c.beginPath();if(s<0){c.moveTo(-60,-110);c.lineTo(12,-110);c.lineTo(-12,14);c.lineTo(-60,14);}else{c.moveTo(12,-110);c.lineTo(60,-110);c.lineTo(60,14);c.lineTo(-12,14);}c.clip();show(c,q,0,0,0);c.restore();});});hush();yield .1;R.Engine.tween(z,'u',1,.4,'in');yield .14;near(S,1.02,90);for(i=0;i<4;i++){sfx('clank',.9+i*.12,.55);d.lit=i&1?1:.3;k.shake(1);yield .045;}d.lit=1;R.Engine.tween(d,'x',103,.6,'out');yield .16;
    sfx('stone',.8);k.shake(4);k.puff(x+34,60,true);k.play(P,'stalk');k.go(P,59,.3,k.eIO);S.fx.back.length=0;V.hidden=false;V.sink=true;V.x=V.px=122;V.y=62;V.flip=true;k.play(V,'stand',.1,0,0);sfx('string',.5);for(i=0;i<4;i++){k.lift(V,44-i*15,.06,k.eOut);sfx('clank',.6+i*.1,.6);yield .08;}
    V.sink=false;V.y=0;k.halt(V);V.airborne=false;k.shake(3);sfx('stone',1.4,.6);d.full=null;d.duck=0;d.held=false;d.tx=103;d.tr=1;d.clap=1.6;yield*f.meet('thrust',.16,'parry',20);
  }
  function card(S,a){
    var c=document.createElement('canvas'),g,b,i;c.width=c.height=260;g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(2,2);R.Art.live7(g,a,65,105,S.st.clock,0,0);
    function tint(f){var q=document.createElement('canvas'),e;q.width=q.height=260;e=q.getContext('2d');e.drawImage(c,0,0);e.globalCompositeOperation='source-atop';e.scale(2,2);f(e);return q;}
    var ink=tint(function(e){rect(e,INK,0,0,130,130);}),wood=tint(function(e){rect(e,B3,0,0,130,130);for(i=0;i<130;i+=9)rect(e,INK,i,0,1,130);rect(e,S5,0,60,130,7);rect(e,INK,0,59,130,1);rect(e,INK,0,67,130,1);rect(e,S5,0,86,130,7);rect(e,INK,0,85,130,1);rect(e,INK,0,93,130,1);});
    b=document.createElement('canvas');b.width=b.height=260;g=b.getContext('2d');for(i=0;i<8;i++)g.drawImage(ink,rnd(cos(i*PI/4)*4),rnd(sin(i*PI/4)*4));g.drawImage(wood,0,0);
    return{c:c,b:b};
  }
  function show(g,q,x,y,r,sx,sy,back){g.save();g.imageSmoothingEnabled=false;g.translate(rnd(x),rnd(y));if(r)g.rotate(r);g.scale(sx===undefined?1:sx,sy===undefined?1:sy);g.drawImage(back?q.b:q.c,-65,-105,130,130);g.restore();}
  function stub(g,x,y,n){rect(g,INK,x-3,y-n,6,n+12);rect(g,S5,x-2,y-n,4,n+10);} // what is left of the stick
  function eye(S,z,x){near(S,z,x);S.kit.cam.fast=15;} // in at once for the grip and the hit, out again for the flight
  // the hit: the stage's own, and one drawing out of the things of this room (V: the footlights blow up, or all the phones go off; VI: the paper cracks away from it)
  function bang(c,S,d){var m=D(S.o),L=c.L;H.land(c,S,d);m.hitT=S.o.S.t;m.hitX=L.x;m.hitY=L.y-26;m.hitW=c.won==='r'?'r':'p';if(L===S.V&&CUT){L.white=0;m.bend=d*20;m.bv=0;}S.kit.hold(.12);}
  function hot(o,d){var u=o.S.t-(d.hitT===undefined?-9:d.hitT);return u>=0&&u<.05?d.hitW:null;}
  function*fly(a,x,y,t,h){var X=a.x,Y=a.y;S0.halt(a);a.airborne=true;yield*go(t,function(u){a.x=lerp(X,x,u);a.y=lerp(Y,y,u*u)-sin(u*PI)*(h||0);});a.airborne=false;} // a long fall without the page of strokes: one sees him land
  function hush(){sfx('silence',1,.5);}
  function up(a,t){play(a,'tumble',t,2,4);}
  function flat(S,a,v){play(a,'slam',0,1);thud(S,a.x,v);}
  function thud(S,x,v){var k=S.kit;k.ring(x,0,30+26*v,.22,.3,11,4);k.puff(x-9,-80,true);k.puff(x+9,80,true);k.shake(2+3*v);k.kick(0,3+5*v);sfx('land',.7,.9);}

  // ==== V: THE HOUSE
  var B=[54,86,113,136],SZ=[1,.84,.7,.57],SW=[31,26,21,17],SEATS=[[1,103],[0,90],[1,51],[0,59],[1,77],[0,28],[1,129]],LAMP=24;
  function bend(x){x-=90;return x*x/620;} // the rows come round at the sides: a horseshoe, and you stand in its mouth
  function seatX(r,i){return 90+(i+(r&1?.5:0))*SW[r];}
  // The board he sent up: sawn out along his outline, painted one flat black, a white margin where the saw went wide, a black edge. No light falls on it as on a body. The mask is a
  // flat pale oval, the scarf a flat grey one. When it is hit it bends, as a card does
  var CT=null;
  function saw(S,B,K){
    var W=S.W,I=S.ix,D1=S.d(),z=max(1,rnd(D1)),b=S.box(),d=CUT,m=6*z,x0=max(m,b[0]),x1=min(W-1-m,b[2]),y0=max(m,b[1]),y1=min(S.H-1-m,b[3]),x,y,o,c,i,q,n,k,w;if(x1<x0||!d)return;if(!CT||CT.length<I.length)CT=new Uint8Array(I.length);CT.fill(0);
    k=(d.bend||0)*(K.dir||1)*(d.flip?-1:1);
    for(y=y0;y<=y1;y++){w=(S.Y0-y)/D1/55;q=w>0?rnd(k*w*w*D1*.5):0;for(x=x0,o=y*W+x0;x<=x1;x++,o++){c=I[o];if(!c||x+q<m||x+q>=W-m)continue;CT[o+q]=HUE[c]||INK;}}
    x0=max(m,x0-24*z*(k?1:0));x1=min(W-1-m,x1+24*z*(k?1:0));
    n=[[BONE,z],[INK,z]];for(i=0;i<2;i++)for(q=0;q<n[i][1];q++){ // the margin, then the edge, one pixel at a time
      x0--;x1++;y0--;y1++;w=n[i][0];for(y=y0;y<=y1;y++)for(x=x0,o=y*W+x0;x<=x1;x++,o++)if(!CT[o]&&(on(CT[o-1])||on(CT[o+1])||on(CT[o-W])||on(CT[o+W])))CT[o]=255;
      for(y=y0;y<=y1;y++)for(x=x0,o=y*W+x0;x<=x1;x++,o++)if(CT[o]===255)CT[o]=w;}
    for(y=max(0,y0-2);y<=min(S.H-1,y1+2);y++)for(x=max(0,x0-2),o=y*W+x;x<=min(W-1,x1+2);x++,o++)I[o]=CT[o];
    S.grow(x0,y0,x1,y1);
  }
  function on(c){return c&&c!==255;}
  var HUE={};P7.bone.forEach(function(c,i){HUE[c]=i>1?BONE:INK;});P7.cloth.forEach(function(c,i,q){HUE[c]=i/(q.length-1)>.45?S4:INK;});
  function sawn(S,d){ // the brush that lays the grit on the bodies steps aside for him, and only for him, and only here
    var f=R.Rig7&&R.Rig7.skin,q;CUT=S.o.room===5&&!d.real?d:false;if(!f||f.saw||!CUT)return;q=R.Rig7.skin=function(s,B,K){if(CUT&&B.id!=='ash7'&&G.style==='liar')saw(s,B,K);else f(s,B,K);};q.saw=true;
  }
  // one of you: black hood, no face to speak of, and the light of a little screen on the chin
  function someone(s,pose){ // 1: the head turned to the side, the phone held out after it
    var tn=pose===1?4.5:0;return three(rnd(30*s),rnd(42*s),function(x,y,v){
      var u=(x+.5)/s-15,w=(y+.5)/s,f=K.fl(x+v*31+pose*9,y),t=K.st(x+v*17,y*2+pose*40),a=abs(u),q,body,e;
      q=(u*u)/72+(w-13)*(w-13)/118;e=w<6?2.4+w*.9-a:-1;body=w>18&&a<min(13.5,5.5+(w-18)*1.7);
      if(pose!==2){if(abs(u-tn*2)<4.6&&w>25-tn&&w<38-tn)return abs(u-tn*2)<3.4&&w>26.2-tn&&w<36.8-tn?(tn?WHITE:BONE):INK;if(a<7&&w>32&&w<37)return T2;}
      if(q>1&&!body&&!(e>0&&q<1.5))return 0;
      if(q>.8&&!body)return u<3&&f>.25?S4:INK;
      if((u-tn)*(u-tn)/27+(w-14.5)*(w-14.5)/44<1)return pose!==2&&w>17-tn/2&&(u-tn)*(u-tn)/12+(w-17)*(w-17)/9<1?S5:INK;
      if(body&&a>min(13.5,5.5+(w-18)*1.7)- 1.3)return u<0&&f>.3?S3:INK;
      return t>.86?T1:INK;
    });
  }
  // he, among them. pose 1: he claps
  function he(s,pose,grey){ // grey: S.o.thread, where red is only the thread itself
    return three(rnd(34*s),rnd(44*s),function(x,y,v){
      var u=(x+.5)/s-17,w=(y+.5)/s,a=abs(u),f=K.fl(x+v*31,y),t=K.st(x+v*13,y),q=u*u/46+(w-11.5)*(w-11.5)/100;
      if(q<1)return abs(a-3)<1.5&&abs(w-11)<1.7?INK:abs(u)<2&&w>16.6&&w<17.6?INK:f<.03?B3:WHITE;
      if(w>20&&w<27&&a<11-abs(w-23.5)*.7||u>5&&u<11&&w>24&&w<39 -(u-5))return grey?(f<.1?INK:t>.4?S5:S4):f<.1?RED[2]:t>.4?RED[4]:RED[3];
      if(pose&&a<(pose>1?6:2.6)&&a>(pose>1?2:-1)&&w>28&&w<35)return WHITE;
      if(q<1.45)return INK;
      return w>21&&a<min(16,6+(w-21)*2)?(t>.93?T2:INK):0;
    });
  }
  // his head as large as a house: mask, hood, scarf. 90 x 128, the chin at 74
  function great(far,ash){ // far: behind the paper, where no light falls on it. ash: without his red (S.o.thread: the red is somewhere else)
    var RED=ash?[INK,ST[2],ST[2],S3,S3]:P7.cloth;
    return three(90,128,function(x,y,v){
      var u=x-44.5,a=abs(u),f=K.fl(x+v*29,y),t=K.st(x+v*13,y+v*23),b=(y-41)/36,w=27*Math.sqrt(max(0,1-Math.pow(abs(b),b>0?1.9:2.7)))+(K.big(y+90,u>0?7:31,7)-.5)*2,q=a/max(1,w),ey,k=K.big(x,y+v*2,9);
      if(y>78+(k-.5)*9&&y<101+(k-.5)*10-a*.12&&a<41)return t<.16?RED[1]:t>.6?RED[4]:RED[3];
      if(y>95&&u>16&&u<32+k*5)return t<.2?RED[1]:t>.55?RED[4]:RED[3];
      if(y>5&&y<77&&q<1){ // the flat mask and nothing else: two thin bows, a short line, a crack. No nose, no cheeks: never a person
        ey=(a/27-.46)/.34;if(abs(ey)<1&&abs(y-36-6*ey*ey)<3.1*(1-ey*ey*.7))return INK;
        if(abs(y-62)<.9&&a<6+k*2)return P7.bone[1];
        if(abs(u+14 -(y-8)*.33 -(k-.5)*7)<.7&&y<27)return INK;
        if(far)return q>.8&&u>0?(t>.4?P7.bone[2]:B3):t<.07?B3:t<.2?P7.bone[4]:WHITE;return q>.82&&u>0?(t>.4?P7.bone[2]:B3):t<.13?B3:t<.36?P7.bone[4]:WHITE;
      }
      if(u*u/1500+(y-46)*(y-46)/2050<1+(k-.5)*.1)return t>.94?T1:INK;
      return y>84&&a<30+(y-84)*1.6?INK:0;
    });
  }
  function house(dim,low){
    return function(X,Y,v){
      var x=X-110,y=260-Y,u=x-90,q=y-bend(x),f=K.fl(X+v*37,Y),s=K.st(X+v*17,Y+v*29),r,w,i,a,t,k,top;
      if(y<0){a=u/(1-y*.018);if(y>-3)return dim?1:s>.25?5:3;i=K.md(a,22);return i<1.1&&f>.3?0:s>.9+y*.0012?(y>-30?4:2):y>-16&&f>.52?(dim?1:3):f>.86?1:0;}
      if(q<50+(f-.5)*3){ // the light of the lamps on the wall of the pit: it goes up like a hedge of bone
        if(dim)return s>.85?1:0;a=abs(K.md(u,LAMP)- LAMP/2)/(LAMP/2);if(y<40&&a<.55-y*.012+(f-.5)*.3)return s<.08?5:6;return y>40&&s<.34?4:s<.1?4:s<.16?3:5;
      }
      if(q<54)return s>.8?1:0;
      for(r=3;r>=0&&q<B[r];r--);if(r<0)return 0;w=SW[r];top=(r<3?B[r+1]:156)- B[r];k=q-B[r];i=K.md(u -(r&1?w/2:0)+w/2,w)- w/2;a=abs(i)/(w/2);
      if(q>156){if(q>176&&q<190){if(q<178.5)return 0;t=q>186?3:K.md(x,14)<2?0:2;return dim?min(1,t):s>.8?t+1:s<.2?t-1:t;}if(q>212&&q<222)return dim?0:s>.6?2:1;return s>.95&&!dim?1:0;}
      t=[4,4,3,2][r];if(low&&r<2)t=r?1:0;if(dim)t=r<2?1:0;
      if(k<1.5)return 0; // empty seats: round pale backs, one beside the other
      if(a<.84&&k<top*.8-a*a*a*top*.42+(f-.5)*1.4)return low&&r<2?(k>top*.62-a*a*a*top*.42?t+1:s>.8?t+1:t):a>.66&&s>.3?max(0,t-2):k<top*.22?max(0,t-1):s>.72?t+1:s<.2?max(0,t-1):t;
      return s>.9&&!dim&&!(low&&r<2)?1:0;
    };
  }
  function crowd(p,d,r,S,him){ // who sits in row r. him: only he
    var g=p.g,i,x,y,s=SZ[r],c,k,t=p.o.S.t,full=d.full!==null?d.full:cl(15+S.thrown*4+(S.hits.p+S.hits.r)*2.4+(1-S.hp.r)*34,0,60),a,up,ph=flo(t*6);
    for(i=-8;i<=8&&!him;i++){
      x=seatX(r,i);if(x-p.cx<-18||x-p.cx>198)continue;if(h(i,r,41)*60>=full)continue;if(!d.empty&&r===rnd(d.r)&&abs(x-d.x)<SW[r]*.62)continue;
      a=d.arms&&d.arms.r===r?max(0,1-abs(x-d.arms.x)/46):0;up=d.stand?8*s:0;k=d.look;c=r===0&&d.low?2:(k>.5||h(i,r,43+flo(t/2.6+h(i,r,5)*9))<.62)&&a<.2?0:2;
      y=p.fy-B[r]- bend(x)- 41*s-up+sin(t*(1.6+h(i,r,4))+i*2)*1.2+(d.down?15*s:0)-(d.jump?abs(sin(t*12+i))*5:0);x-=p.cx;
      if(a>.2||d.jump){k=(12+8*a)*s;rect(g,INK,x-9*s,y+24*s-k,5*s,k+6*s);rect(g,INK,x+5*s,y+24*s-k,5*s,k+6*s);rect(g,T2,x-8*s,y+24*s-k,3*s,k);rect(g,T2,x+6*s,y+24*s-k,3*s,k);rect(g,WHITE,x-8*s,y+21*s-k,3*s,3*s);rect(g,WHITE,x+6*s,y+21*s-k,3*s,3*s);}
      g.save();g.beginPath();g.rect(x-20,0,40,p.fy-B[r]- bend(x+p.cx));g.clip();if(d.turn!==undefined&&d.turn!==null){c=p.q.you[r][1][(p.v+i+9)%3];g.translate(rnd(x),rnd(y));if(d.turn<x+p.cx)g.scale(-1,1);g.drawImage(c,-rnd(15*s),0);}else g.drawImage(p.q.you[r][c][(p.v+i+9)%3],rnd(x-15*s),rnd(y));g.restore();
      if(d.shot&&(d.shot===2||h(i,r,ph)<.4)){k=9*s;y+=31*s;rect(g,WHITE,x-k,y-1,k*2,2);rect(g,WHITE,x-1,y-k,2,k*2);rect(g,WHITE,x-k/2,y-k/2,k,k);}
    }
    if(d.empty||rnd(d.r)!==r)return;
    s*=1.16;x=d.x;y=p.fy-B[r]- bend(x);k=d.duck*40*s+(d.duck>.2&&d.duck<.9?sin(t*22)*1.5:0)-(d.rise||0);c=d.clap>0?1+(flo(t*7)& 1):0;
    g.save();g.beginPath();g.rect(x-p.cx-40,0,80,y);g.clip();g.drawImage(p.q[p.o.thread?'hb':'he'][r][c][p.v],rnd(x-p.cx-17*s),rnd(y-43*s+k+sin(t*1.3)));g.restore();
  }
  function slot(g,x,y,w){rect(g,BONE,x-w/2-1,y-1,w+2,5);rect(g,INK,x-w/2,y,w,4);}
  function post(p,d){var x=d.vx-p.cx,y=p.fy+d.vy,g=p.g;if(!d.vis||d.real)return;slot(g,x,p.fy+9,17);rect(g,INK,x-4,y-24,8,36-d.vy);rect(g,S5,x-2,y-22,4,33-d.vy);rect(g,INK,x-6,y-20,12,6);rect(g,S5,x-5,y-19,10,4);rect(g,INK,x-4,y-18,1,1);rect(g,INK,x+3,y-18,1,1);}
  L7.house=function(S){KIT=S0=S.kit;return{d:D(S.o),card:card,show:show,stub:stub,slot:slot,bend:bend,B:B,rect:rect,chips:chips,INK:INK,BONE:BONE,WHITE:WHITE,S3:S3,S4:S4,S5:S5,B3:B3,clean:clean};}; // for scenes in other files
  L7.room(5,{
    near:64,far:74,
    ink:function(c,l,f,s,e,w,o){ // sawn out of a board and painted one flat black (saw above). Only when he stands there himself is there black, and red
      var d=o.S&&o.S.d;if(d&&d.real)return null;return HUE[c]||INK;
    },
    build:function(K){var f=house(false),z=house(true);return{back:K.sheets(400,370,f),low:K.sheets(400,140,(function(l){return function(x,y,v){var u=260-y-60-bend(x-110);return u>B[2]-1.5||u<50.5?-1:l(x,y+60,v);};})(house(false,true))),dark:K.sheet(400,370,function(x,y){return z(x,y,0);}),veil:K.sheets(LAMP+14,62,function(x,y,v){var a=min(x,LAMP+13-x)- 3-K.fl(x+v*20,y)*7;return a<0||y<3+K.fl(x,y+v*9)*5?-1:K.st(x+v*9,y)>.9?2:0;}),you:SZ.map(function(s){return[0,1,2].map(function(q){return someone(s,q);});}),hb:SZ.map(function(s){return[0,1,2].map(function(q){return he(s*1.16,q,true);});}),he:SZ.map(function(s){return[0,1,2].map(function(q){return he(s*1.16,q);});}),great:great()};},
    back:function(p){
      var o=p.o,S=o.S,d=D(o),g=p.g,i,j,x,r,n,on,z=hot(o,d);H.rect(g,p.m[0],0,0,180,700);g.drawImage((d.lit<.35||z==='r'?p.q.dark:p.q.back[p.v]).get(p.hue),-110-p.cx,p.fy-260);
      if(d.low&&d.lit>=.35&&!z)g.drawImage(p.q.low[p.v].get(p.hue),-110-p.cx,p.fy-200); // while blades move the two rows behind them are dark
      if(z){ // the footlights blow up: a white wall, and spikes of it over all the seats. When you are hit, every phone goes off instead
        rect(g,WHITE,0,p.fy-46,180,46);if(z==='p')for(i=-8;i<=8;i++){x=90+(i+.5)*LAMP-p.cx;n=84+h(i,3,61)*96;for(j=0;j<n;j+=3)rect(g,WHITE,x-LAMP*.62*(1-j/n)-h(i,j,62)*2,p.fy-44-j,LAMP*1.24*(1-j/n)+h(i,j,63)*3,3);}
        r=d.shot;if(z==='r'){d.shot=2;for(i=3;i>=0;i--)crowd(p,d,i,S);d.shot=r;}else crowd(p,d,rnd(d.r),S,true);if(d.giant)d.giant(p);for(i=-8;i<=8;i++)rect(g,INK,90+(i+.5)*LAMP-p.cx-7,p.fy-4,14,5);return;
      }
      for(r=3;r>=0;r--){if(r===1&&d.giant)d.giant(p);crowd(p,d,r,S);}
      n=min(6,flo((1-S.hp.r)*5+S.hits.r*.4));
      for(i=-8;i<=8;i++){x=90 +(i+.5)*LAMP-p.cx;if(x<-20||x>200)continue;on=(i+8.5)/17<d.lit&&!(n>0&&abs(i+.5)>1.6&&h(i,7,77)*9<n)&&!d.dark;if(!on&&d.lit>=.35)g.drawImage(p.q.veil[p.v].get(p.hue),rnd(x-LAMP/2-7),p.fy-60);rect(g,p.m[0],x-7,p.fy-5,14,6);rect(g,on?p.m[6]:p.m[2],x-5,p.fy-6 -(on?p.v:0),10,3);rect(g,p.m[0],x-5,p.fy-3,10,1);} // the lamps, in their tin
      if(p.o.thread)post(p,d); // behind him: his foot has something to say
      if(d.dark){rect(g,INK,0,0,180,p.fy);for(r=3;r>=0;r--)for(i=-8;i<=8;i++)if(h(i,r,41)<.9){x=seatX(r,i);rect(g,p.m[5],x-p.cx-2*SZ[r],p.fy-B[r]- bend(x)- 12*SZ[r],4*SZ[r],7*SZ[r]);}}
    },
    front:function(p){if(!p.o.thread)post(p,D(p.o));},
    tick:function(S,dt){
      var d=D(S.o),s=S.o.S,q,m,V=S.V;sawn(S,d);d.low=S.busy;d.flip=V.flip;d.bv=((d.bv||0)-(d.bend||0)*900*dt)*max(0,1-9*dt);d.bend=(d.bend||0)+d.bv*dt;if(abs(d.bend)<.4&&abs(d.bv)<9)d.bend=d.bv=0;d.vx=V.x;d.vy=V.y;d.vis=!V.hidden&&!V.sink;d.clap=max(0,d.clap-dt);d.look=s.pick?1:d.gaze?1:0;if(!S.busy){(KIT=S.kit).pose(V,'stand',0);d.empty=d.real=false;if(s.hit&&s.hit.who==='r'&&s.t-s.hit.t<1.4&&s.hit!==d.was){d.was=s.hit;d.clap=1.6;}}
      if(d.held)return;q=SEATS[(flo(s.t/4.2)+s.hits.p+s.hits.r*2)% SEATS.length];if(!S.busy){d.tr=q[0];d.tx=q[1];}
      m=d.tr!==d.r?1:abs(d.tx-d.x)>2?.35:0; // along the row he goes bent double, past everybody's knees; into another one he dives
      d.duck+=cl(m-d.duck,-dt*4,dt*5);if(m===1&&d.duck>.98){d.r=d.tr;d.x=d.tx+(d.tx>90?-40:40);}if(m===.35&&d.duck>.3)d.x+=cl(d.tx-d.x,-dt*70,dt*70);
    },
    // The scenery is cut, and behind it is a house. One lamp after the other goes on; somebody in red looks for his seat; a stick pushes the board up through the floor
    enter:function*(S){
      if(S.o.thread)return yield*sawnOff(S);
      var k=KIT=S0=S.kit,d=D(S.o),P=S.P,V=S.V,i;d.lit=0;d.full=0;d.held=true;d.r=1;d.x=240;d.duck=.35;play(P,'regard',.4,0,1);play(V,'stand');yield .15;yield*L7.tear(S,5,{way:'cut',x:90,sec:.45});V.hidden=true;hush();near(S,1.02,90);play(P,'turnaway',.4,0,3);yield .25;
      for(i=1;i<=6;i++){d.lit=i===6?1:.24+i*.12;sfx('clank',.9+i*.06,.55);k.shake(.8);yield .09;}
      sfx('hunt_step',1.6,.4);yield*go(.75,function(u){d.x=lerp(212,103,u);d.full=u*9|0;});d.duck=0;d.held=false;d.tx=d.x=103;d.tr=1;sfx('tick',.6);
      V.hidden=false;V.sink=true;V.x=V.px=122;V.y=62;V.flip=true;play(V,'stand',.1,0,0);play(P,'stalk');P.flip=false;sfx('string',.5);for(i=0;i<4;i++){k.lift(V,44-i*15,.09,k.eOut);d.full=10+i*5;sfx('clank',.6+i*.1,.6);yield .13;}
      V.sink=false;V.y=0;k.halt(V);V.airborne=false;k.shake(3);sfx('stone',1.4,.6);d.full=null;d.clap=1.6;play(P,'tell_G',.2,0,2);yield .45;
    },
    wrapped:function*(S,res,api){
      var k=KIT=S.kit,d=D(S.o),P=S.P,V=S.V,g=P.x<V.x?1:-1,x=V.x,q,z={k:0,b:-1},u,sw;d.held=true;d.gaze=1;S.st.top='p';
      if(res.won==='p'){ // you split the board from top to bottom; between the halves he sits, and your sword is already on its way
        d.r=1;d.x=x;d.duck=1;eye(S,1.25,(P.x+x)/2+g*6);play(V,'tell_S',.4,0,2);play(P,'stalk');k.go(P,x-g*48,.4,k.eLin);yield .42;play(P,'leap',.12);P.trail=.3;k.hop(P,x-g*27,34,.34);sfx('leap',.9);yield .24;k.cut(P,'strike',.1);yield .1;P.y=0;P.airborne=false;k.halt(P);
        q=card(S,V);V.hidden=true;k.line(x+1,-96,x-1,0,6,.2);k.shake(4);k.hold(.09);sfx('cut_big',.8);sfx('guard_break',.7);chips(k,x,-30,16,-PI/2,3,2);u=0;
        under(S,function(c,ox,fy){[-1,1].forEach(function(s){c.save();c.translate(rnd(x-ox+s*u*24),fy);c.rotate(s*u*u*1.35);c.beginPath();c.rect(s<0?-60:0,-110,60,125);c.clip();show(c,q,0,0,0);c.restore();});stub(c,x-ox,fy,8);});
        d.duck=0;eye(S,1.05,x-g*30);play(P,'flip',.3,1,5);k.hop(P,x-g*62,14,.3);P.land='crouchland';yield*go(.34,function(v){u=v*.55;});hush();yield .3; // there he is
        k.cut(P,'hurl',.12);yield .12;sfx('whoosh_f',.8);sw={u:0};under(S,function(c,ox,fy,t){var X=lerp(x-g*54,x,sw.u)- ox,Y=fy-lerp(26,B[1]+ 20,sw.u),a=sw.u>=1?-1.2:t*26,i;for(i=-9;i<13;i++){rect(c,INK,X+cos(a)*i-2,Y+sin(a)*i-2,4,4);}for(i=-9;i<13;i++)rect(c,i<-4?INK:WHITE,X+cos(a)*i-1,Y+sin(a)*i-1,2,2);});
        yield*go(.16,function(v){sw.u=v;});api.hit();d.hitT=S.o.S.t;d.hitW='p';sfx('deathblow',1.1);k.hold(.13);k.shake(6);k.kick(0,-7);k.ring(x,-B[1]- 20,40,1,.3,23,4);k.blood(x,-B[1]- 14,12,-PI/2);d.stand=1;u=.6;d.duck=.25;yield*go(.35,function(v){u=.6+v*.4;d.duck=.25+v*.75;});sfx('stone',.7);k.shake(3);yield .45; // the halves fall, and in the row a head goes down
        d.stand=0;S.fx.back.length=0;V.hidden=false;V.sink=true;V.x=V.px=x;V.y=62;play(V,'stand',.1,0,0);play(P,'draw7',.4);k.lift(V,0,.35,k.eOut);sfx('string',.6);yield .36;V.sink=false;V.y=0;
      }else{ // he stands up in the last row, and does not stop standing up
        d.empty=true;play(V,'bow',.5);play(P,'tell_S',.4,0,2);d.giant=function(p){var X=lerp(90,P.x+g*26,z.k)- p.cx,Y=p.fy-92-z.k*92,s=.45+z.k*.65;var i;if(z.k<=0)return;p.g.save();p.g.beginPath();p.g.rect(0,0,180,p.fy-B[0]- 2);p.g.clip();for(i=0;i<90;i+=3)rect(p.g,INK,X-min(78,24+i*1.7)*s,Y+(72+i*2)*s,min(78,24+i*1.7)*2*s,7*s);put(p.g,p.q.great[p.v],X,Y,-g*.12*z.k,s,s,45,30);p.g.restore();};
        near(S,1,90);yield .3;sfx('hunt_step',.5);for(u=0;u<5;u++){q=z.k;sfx('string',.7-u*.09,.6);yield*go(.15,function(v){z.k=lerp(q,(u+1)/5,v*(2-v));});yield .05;if(u===2){play(P,'regard',.3,0,1);}}
        hush();yield .35;d.down=1;sfx('whoosh_s',.45);
        over(S,function(c,ox,fy){var a,i,X,Y;if(z.b<0)return;a=lerp(-2.6,.18,z.b);X=P.x+g*88-ox;Y=fy-74;for(i=0;i<190;i+=2){rect(c,INK,X-g*cos(a)*i,Y+sin(a)*i+10-7,4,17-i*.05);}for(i=6;i<186;i+=2){rect(c,WHITE,X-g*cos(a)*i,Y+sin(a)*i+10-4,3,5);rect(c,B3,X-g*cos(a)*i,Y+sin(a)*i+11,3,2);}});
        play(P,'guard',.12,0,2);yield*go(.15,function(v){z.b=v*v*.93;});api.hit();d.hitT=S.o.S.t;d.hitW='r';z.b=.97;P.flip=g<0;k.hold(.12);k.shake(8);k.kick(-g*9,8);P.white=30;k.blood(P.x,-22,14,g>0?PI+.4:-.4);sfx('final_blow',.8);sfx('stone',.5);play(P,'flung');k.hop(P,P.x-g*42,46,.42);k.puff(P.x,-60,true);z.b=1;yield .42;P.y=0;flat(S,P,1);
        yield .2;S.fx.front.length=0;d.down=0;yield*go(.45,function(v){z.k=1-v*v;});d.empty=false;d.r=3;d.x=90;d.tr=3;d.tx=90;d.duck=1;d.clap=1.8;up(P,.4);yield .4;
      }
      d.held=false;d.gaze=0;d.giant=null;
    }
  });
  function clean(S){KIT=S0=S.kit;var d=D(S.o);d.held=d.empty=d.real=d.dark=d.shot=d.down=d.jump=false;d.arms=null;d.giant=null;d.gaze=0;d.rise=0;d.dip=d.inv=0;d.off=false;d.thumb=null;d.vis=true;S.o.flash=0;S.P.y=min(0,S.P.y);S.V.y=min(0,S.V.y);}
  function mv(n,cell,id,who,fn){L7.add([n],cell,id,who,'',function*(c,A,L,d,S){clean(S);try{yield*fn(c,A,L,d,S,S.kit,D(S.o));}finally{clean(S);}});}

  // You cut the stick. The board falls into the seats, and all of you carry it along on your hands and throw it back
  mv(5,'S','d_surf','p',function*(c,A,L,d,S,k,m){
    var x=L.x,q,b={x:x,y:0,r:0,s:1},to,e=x>90?-1:1,on=true;eye(S,1.15,90);play(A,'tell_S',.16,0,2);play(L,'tell_S',.16,0,3);yield .18;play(L,'overback',.2,0,1);play(A,'slide');A.trail=.2;k.go(A,x-d*44,.17,k.eLin);eye(S,1.42,x-d*18);sfx('dash',1.2);yield .17;k.cut(A,'slash2',.07);yield .07;x=L.x; // it lifts its sword; you are already at its foot
    q=card(S,L);k.line(x-d*30,-8,x+d*26,-10,5,.2);bang(c,S,d);L.hidden=true;chips(k,x,-8,14,-PI/2,2,2);sfx('guard_break',1.2);
    under(S,function(g,ox,fy){stub(g,x-ox,fy,6);rect(g,WHITE,x-ox-2,fy-9,1,4);rect(g,WHITE,x-ox+1,fy-7,1,3);if(on)show(g,q,b.x-ox,fy-b.y,b.r,b.s,b.s,b.y>B[0]);});b.y=5;b.r=d*.1;
    yield .09;eye(S,1,90);sfx('whoosh_s',1.2);m.arms={r:0,x:x};m.full=15;play(A,'walk');k.go(A,x-d*52,.7,k.eLin);
    yield*go(.42,function(u){b.x=lerp(x,x-e*8,u);b.y=lerp(5,B[0]+40,u)+sin(u*PI)*42;b.r=-e*u*u*(PI/2+PI);b.s=lerp(1,.84,u);m.full=15+u*34;});sfx('land',1.2,.7);k.shake(2);
    to=90+e*46;play(A,'regard',.4,0,1);yield*go(.8,function(u){b.x=lerp(x-e*8,to,u);b.y=B[0]+40+bend(b.x)+abs(sin(u*PI*4))*11;b.r=-e*(PI/2+PI)+sin(u*PI*4)*.22;m.arms.x=b.x;if(u*4 % 1<.08)sfx('step',1.4,.4);});
    sfx('shove',.9);m.arms=null;m.jump=true;yield*go(.4,function(u){b.x=lerp(to,x+d*8,u);b.y=lerp(B[0]+40+bend(to),0,u*u)+sin(u*PI)*40;b.r=-e*lerp(PI*1.5,PI*4,u);b.s=lerp(.84,1,u);});m.jump=false;
    on=false;L.hidden=false;L.x=L.px=x+d*8;L.flip=d>0;L.y=0;flat(S,L,.9);m.bend=-12;chips(k,L.x,-4,10,-PI/2,2.4,1.4);yield .2;S.fx.back.length=0;up(L,.34);play(A,'land',.3);yield .34;
  });
  // His sword meets yours, and the board goes round on its stick like a weathercock, and beats itself to splinters on your blade
  mv(5,'G','d_cock','p',function*(c,A,L,d,S,k){
    var x,q,w={a:0,on:true},n=0,m;eye(S,1.15,90);play(A,'tell_G',.16,0,2);play(L,'tell_S',.16,0,3);yield .17;k.cut(L,'strike',.1);k.go(L,A.x+d*46,.1,k.eIn);yield .1;play(A,'parry',.2,0,1);H.clang(S,A.x+d*22,-30,1,H.rad(d,-.8));x=L.x;q=card(S,L);L.hidden=true;eye(S,1.4,x-d*22);
    under(S,function(g,ox,fy){var z=cos(w.a);stub(g,x-ox,fy,14);if(abs(z)<.12){rect(g,INK,x-ox-4,fy-56,8,52);rect(g,BONE,x-ox-3,fy-55,6,50);rect(g,INK,x-ox-2,fy-54,4,48);}else show(g,q,x-ox,fy-2,sin(w.a*.5)*.05,z,1,z<0);});
    play(A,'graspwrist',.1,0,1);yield*go(1.05,function(u){w.a=u*u*PI*11;m=flo(w.a/PI);if(m>n){n=m;k.go(A,x-d*48-d*(n % 2)*3,.04);H.clang(S,x-d*26,-20-n*7 % 26,.3,H.rad(d,2.6));chips(k,x-d*16,-30,2,-PI/2,3,1.4);sfx('clank',.8+n*.07,.6);}});
    k.cut(A,'heave',.12);hush();yield*go(.12,function(u){w.a=PI*(11+u);});S.fx.back.length=0;L.hidden=false;L.x=L.px=x;play(L,'bentback',.2);bang(c,S,d);play(L,'gutted',.4,0,1);D(S.o).bend=26;chips(k,x,-28,26,H.rad(d,-.4),2,2.6);sfx('door_burst',1.3);yield .12;eye(S,1.05,90); // you put your shoulder in its way: it stops, and bends
    k.go(L,x+d*16,.34);yield .5;play(L,'stand',.2,0,0);play(A,'land',.2);yield .26;
  });
  // The board guards; you are not talking to the board. Over the lamps, over the backs of the seats, up to the one in red: what hits him there breaks here
  mv(5,'F','d_seats','p',function*(c,A,L,d,S,k,m){
    var x0=A.x,q={x:x0,y:0,s:1,on:false},r,tx,i,a,w,e;m.held=true;m.r=1;m.x=tx=L.x>90?51:129;m.duck=0;eye(S,1.12,90);play(L,'guard',.25,0,2);play(A,'tell_S',.16,0,3);k.go(A,L.x-d*54,.16);yield .18;play(A,'leap',.1);k.puff(A.x,0,true);sfx('leap',1.1);near(S,1,90);
    under(S,function(g,ox,fy,t){var z;if(!q.on)return;g.save();g.translate(rnd(q.x-ox),rnd(fy-q.y));g.scale(q.s,q.s);w=A.y;A.y=0;A.hidden=false;for(z=0;z<8;z++)R.Art.live7(g,A,rnd(cos(z*PI/4)*1.6),rnd(sin(z*PI/4)*1.6),t,1,BONE);R.Art.live7(g,A,0,0,t,0,0);A.hidden=true;A.y=w;g.restore();});
    x0=A.x;q.x=x0;q.on=true;A.hidden=true;yield*go(.28,function(u){q.x=lerp(x0,x0+(tx-x0)*.25,u);q.y=lerp(0,B[0]+30,u)+sin(u*PI)*24;q.s=lerp(1,.9,u);});
    play(L,'guard',.2,1,2);m.arms={r:0,x:q.x};play(A,'sprint');A.flip=tx<q.x;a=q.x;e=H.sgn(tx-a);
    for(i=0;i<5;i++){r=i<3?0:1;sfx('step',1.2+i*.12,.6);yield*go(.1,function(u){u=(i+u)/5;q.x=lerp(a,tx-e*40,u);q.y=lerp(B[0]+32,B[0]+46,u)+bend(q.x)+abs(sin(u*PI*5))*9;q.s=lerp(.9,.84,u);});m.arms={r:r,x:q.x};if(i===2)sfx('mind',1,.5);} // over everybody's heads
    m.arms=null;eye(S,1.22,(tx+L.x)/2);a=q.x;r=q.y;play(A,'bigboot',.16,0,2);m.rise=8;yield*go(.14,function(u){q.x=lerp(a,tx-e*31,u);q.y=lerp(r,B[1]-29+bend(tx),u)+sin(u*PI)*12;q.s=.84;});
    bang(c,S,d);k.blood(tx,-B[1]- 28-bend(tx),9,e>0?0:PI);k.ring(tx,-B[1]- 26-bend(tx),26,1,.25,23,4);sfx('deathblow',1.4,.6);m.stand=1;m.rise=0;play(L,'undone',.3,0,1);m.bend=26;chips(k,L.x,-26,22,-PI/2,5,2);w=m.x;yield*go(.16,function(u){m.x=w+e*14*u;m.duck=.3*u;});m.duck=1;near(S,1.02,90); // he is thrown over the back of his seat; the board breaks at the knees
    flat(S,L,.8);play(A,'flip',.4,1,5);a=q.x;r=q.y;yield*go(.42,function(u){q.x=lerp(a,L.x-d*64,u);q.y=lerp(r,0,u*u)+sin(u*PI)*26;q.s=lerp(.84,1,u);});q.on=false;A.hidden=false;A.x=A.px=L.x-d*64;A.flip=d<0;play(A,'crouchland',.24,1,3);k.puff(A.x,0,true);sfx('land',1.1,.6);m.stand=0;yield .12;up(L,.34);yield .32;
  });
  // You lunge, and there is only a slot in the floor. It runs under your feet like a fin, and the board comes up behind you
  mv(5,'S','d_slot','r',function*(c,A,L,d,S,k){
    var x0=A.x,z={x:x0,on:true},u0;eye(S,1.15,90);play(L,'tell_F',.18,0,3);play(A,'tell_S',.2,0,2);yield .2;k.cut(L,'thrust',.12);k.go(L,x0+d*24,.2,k.eLin);yield .06;A.sink=true;k.lift(A,66,.2,k.eLin);sfx('clank',.7);sfx('whoosh_s',1.4,.6);yield .22;k.halt(A);A.airborne=false;A.y=66;
    under(S,function(g,ox,fy){if(z.on){slot(g,z.x-ox,fy+9,24);slot(g,z.x-ox,fy+4,12);rect(g,INK,z.x-ox-7,fy-1,14,3);}});play(L,'regard',.3,0,1);yield .22;u0=z.x;eye(S,1.35,L.x+d*8);
    yield*go(.46,function(u){u=u*u*(3-2*u);z.x=lerp(u0,L.x+d*46,u);if((S.st.clock*60|0)%3===0){k.spark(z.x,-1,3,-PI/2,1.4,120,23,21);k.puff(z.x,0,false);}if(z.x*d>(L.x-d*4)*d&&L.y===0){L.y=-7;sfx('clank',1.3,.7);k.shake(1.5);}else if(L.y<0)L.y=min(0,L.y+.6);});L.y=0;
    A.x=A.px=z.x;A.flip=d>0;k.pose(A,'tell_S',3);k.lift(A,-8,.1,k.eOut);sfx('string',1.4);sfx('stone',1.2,.7);chips(k,A.x,-2,12,-PI/2,1.4,1.8);eye(S,1.45,L.x+d*22);yield .24;A.sink=false;k.cut(A,'strike',.09);k.go(A,L.x+d*38,.09,k.eIn);k.lift(A,0,.09);yield .09;A.y=0;A.airborne=false; // it stands behind you, sword up, one long moment
    bang(c,S,-d);z.x=A.x;L.flip=d<0;play(L,'launch',.3,0,3);yield .05;k.hop(L,L.x-d*26,20,.34);eye(S,1.05,90);yield .16;A.sink=true;k.lift(A,66,.2,k.eLin);sfx('clank',.8);yield .2;L.y=0;play(L,'slam',0,2);thud(S,L.x,.5);A.x=A.px=z.x=x0;A.flip=d<0;play(A,'stand',.1,0,0);yield .12;k.lift(A,0,.16,k.eOut);sfx('clank',1.1,.6);up(L,.5);k.go(L,x0+d*64,.6,k.eIO);yield .2;A.sink=false;A.y=0;D(S.o).clap=1;yield .42;L.flip=d>0; // before you have turned round it stands where it stood
  });
  // Your blade goes into the wood and stays there. So the board falls over: on you, like a door
  mv(5,'G','d_door','r',function*(c,A,L,d,S,k){
    var x=A.x,q,w={r:0,y:2};eye(S,1.15,90);play(L,'tell_S',.16,0,3);play(A,'guard',.2,0,2);yield .17;k.cut(L,'strike',.1);k.go(L,x+d*42,.1,k.eIn);L.trail=.1;yield .1;L.x=L.px=x+d*42;k.halt(L);H.clang(S,x+d*8,-28,.5,-PI/2);sfx('stone',1.5,.8);chips(k,x+d*6,-28,8,H.rad(d,-.6),1.5,1.2);
    q=card(S,A);A.hidden=true;S.st.top='r';eye(S,1.4,x+d*26);yield .1;
    under(S,function(g,ox,fy){stub(g,x-ox,fy,8);if(w.r<.25)show(g,q,x-ox,fy-w.y,d*w.r);});over(S,function(g,ox,fy){if(w.r>=.25)show(g,q,x-ox,fy-w.y,d*w.r);});
    k.go(L,x+d*47,.07);sfx('yank',1.1);yield .12;k.go(L,x+d*41,.06);yield .12;k.go(L,x+d*50,.07);sfx('yank',1.3);yield .14;play(L,'regard',.3,0,1);k.go(L,x+d*60,.4,k.eIO);sfx('string',.4,.8); // it creaks, and you let go
    yield*go(.5,function(u){w.r=.34*u*u;});play(L,'guard',.1,0,2);yield*go(.13,function(u){w.r=lerp(.34,.86,u*u);});bang(c,S,d);sfx('slam',.5);sfx('door_burst',.7);yield .07; // its head on yours, and you hold it up for as long as you can blink
    play(L,'slam',0,1);k.go(L,x+d*72,.1);eye(S,1.1,90);yield*go(.09,function(u){w.r=lerp(.86,PI/2-.04,u*u);w.y=lerp(2,9,u);});thud(S,x+d*40,1.3);k.puff(x+d*70,d*90,true);yield .45;
    k.go(L,x+d*64,.3,k.eIO);yield*go(.32,function(u){u=u*u*(3-2*u);w.r=(PI/2-.04)*(1-u);w.y=lerp(9,2,u);});sfx('clank',.8);S.fx.back.length=S.fx.front.length=0;A.hidden=false;play(A,'stand',.1,0,0);D(S.o).bend=-7;k.shake(1.5);D(S.o).clap=1.2;yield .1;up(L,.4);yield .4;
  });
  // The house goes dark and every phone flashes. In each flash the board is where it was, and somebody else is nearer
  mv(5,'F','d_flash','r',function*(c,A,L,d,S,k,m){
    var x=A.x,q,on=true,X=[L.x-d*74,L.x-d*46,L.x+d*46],i;play(L,'guard',.3,0,2);play(A,'stand',.1,0,0);eye(S,1.12,90);yield .2;q=card(S,A);A.hidden=true;m.vis=false;
    under(S,function(g,ox,fy){if(!on)return;stub(g,x-ox,fy,13);show(g,q,x-ox,fy);});m.dark=true;m.empty=true;m.real=true;sfx('candle_out',.7);yield .34;
    for(i=0;i<3;i++){A.hidden=false;A.x=A.px=X[i];A.flip=i===2?d>0:d<0;k.pose(A,['regard','bow','tell_F'][i],i===2?2:1);m.dark=false;m.shot=true;S.o.flash=1;sfx('screen_cut',1.2+i*.1,.8);yield .05;S.o.flash=0;yield .13+i*.02;if(i===2)break;A.hidden=true;m.shot=false;m.dark=true;yield .2-i*.05;if(i===0)play(L,'tell_G',.1,0,2);}
    eye(S,1.42,L.x+d*22);yield .1;k.cut(A,'strike',.09);k.go(A,L.x+d*42,.09);yield .09;bang(c,S,-d);sfx('deathblow',1.2,.6);yield .05;play(L,'twisted',.2);k.go(L,L.x-d*16,.2);yield .26;eye(S,1.1,90);m.shot=false;S.o.flash=1;yield .05;S.o.flash=0; // and he sits down again
    m.real=false;m.empty=false;on=false;A.x=A.px=x;A.flip=d<0;play(A,'stand',.1,0,0);m.clap=1.5;m.vis=true;play(L,'kneel',.24);yield .34;L.flip=d>0;play(L,'rise',.3);k.go(L,x+d*64,.3,k.eIO);yield .3;
  });

  // ==== VI: YOUR BUTTON
  var WORD={S:'STRIKE',G:'GUARD',F:'FEINT'},PW=184,PH=274,TOP=206,HX=137,HY=-112;
  function mark(kind,tone,v){ // the same strokes as on the buttons (R.Soot.sign), a hundred high
    var z=104,p=R.Soot.plate(z,z),q=z/22;function l(a,b,c,e,t,u){p.line(a*q,b*q,c*q,e*q,tone,t*q,u===undefined?undefined:u*q);}
    if(kind==='S'){l(7,15,20,1.5,4.4,1.2);l(2.5,11,10.5,19,2.8);l(1.8,20.2,6,16,3.4);}
    else if(kind==='G'){p.poly([2,2,20,2,20,11,16,17,11,21,6,17,2,11].map(function(a){return a*q;}),tone);p.poly([5,5,10,5,10,17,7.5,14.5,5,10.5].map(function(a){return a*q;}),-1);p.poly([12.4,5,17,5,17,10.5,14.7,14.5,12.4,17].map(function(a){return a*q;}),-1);}
    else{l(18,2,10,4.5,1.6,4);l(10,4.5,6,10,4,5);l(6,10,9,16.5,5,4.2);l(9,16.5,18.5,20,4.2,1.2);l(15,10.5,16,11.5,3);}
    return p.ink(v,{warp:1.5,seed:kind.charCodeAt(0)});
  }
  function hem(x,y,v){return min(x-K.big(y,3,11)*9-K.fl(v*9,y)*3,PW-1-x-K.big(y,40,12)*9-K.fl(v*9+40,y)*3,y-K.big(x,70,13)*9-K.fl(x,v*7)*3,PH-1-y-K.big(x,99,12)*9-K.fl(x,v*7+50)*3);}
  function thumb(){ // yours: ink, a pale nail, and the brown sleeve
    return three(92,270,function(x,y,v){
      var u=x-45.5,a=abs(u),w=268-y,f=K.fl(x+v*23,y),t=K.st(x+v*17,y+v*9),k=w<40?38*M.sqrt(max(0,1 -(40-w)*(40-w)/1600)):38-5*M.exp(-(w-92)*(w-92)/900)+3*M.exp(-(w-128)*(w-128)/500),n;
      if(w>176+K.big(x,v,9)*12)return a>44-f*3?0:a>41||w<184?INK:t>.6?WOOD[5]:t>.22?WOOD[4]:WOOD[2];if(a>k -(f<.3?1:0))return 0;if(a>k-2.6)return WHITE;if(a>k-4)return INK;
      n=u*u/520+(w-42)*(w-42)/900;if(n<1&&w>14)return n>.86?INK:w>60?B3:t<.12?B3:t<.35?BONE:WHITE;
      if((abs(w-112-u*u*.006)<1||abs(w-122+u*u*.005)<1.2||abs(w-132+u*u*.007)<.9)&&a<27)return B3;
      return a>k-8&&u>0&&f>.35?B3:t>.9?S4:t>.8?T1:INK;
    });
  }
  function finger(ash){var RED=ash?[INK,ST[2],ST[2],S3,S3]:P7.cloth;return three(36,220,function(x,y,v){var u=x-17.5,a=abs(u),w=218-y,f=K.fl(x+v*23,y),t=K.st(x+v*17,y+v*9),k=(w<17?15*M.sqrt(max(0,1 -(17-w)*(17-w)/289)):15)- 2*M.exp(-(w-50)*(w-50)/200);if(a>k)return 0;if(a>k-2.4)return INK;if(w>188+K.big(x,v,5)*14)return INK;if(w>40&&w<56+K.big(x,v,5)*4)return t<.2?RED[1]:t>.55?RED[4]:RED[3];if((abs(w-62)<1||abs(w-68)<1||abs(w-138)<1)&&a<10)return INK;return u>k*.45&&t>.3?P7.bone[2]:t<.2?B3:WHITE;});}
  function fin(S,t){var q=L7.rooms[6].q;return(S.o.thread?q.fingerA:q.finger)[fr(t)];}
  function calm(o){return o.thread&&R.Scenes.lwatch&&R.Scenes.lwatch.eyes;} // his body is being read: what is painted on the ground stands back
  // one button: X the left side of its paper on the screen, Y the floor's row, s its scale. Used for the room, its neighbours, and the one on his phone
  function button(g,q,m,hue,v,X,Y,s,kind,inv,off,pale){
    g.save();g.translate(rnd(X),rnd(Y));if(s!==1)g.scale(s,s);g.drawImage((inv?q.pressed:q.paper[v]).get(hue),0,-TOP);if(!off)g.drawImage(inv?q.sinv[kind].get(hue):(pale?q.pale:q.sign)[kind][v].get(hue),7,-156);
    R.Soot.big(g,WORD[kind],91,pale?10:5,pale?15:20,inv?m[5]:pale?m[3]:m[0],{align:'center'});g.restore();
  }
  function ragged(g,x,y,r,k){var i,a,q;g.beginPath();for(i=0;i<26;i++){a=i/26*PI*2;q=r*(i&1?.86+.1*h(i,1,31):1.02+.22*h(i,2,31))*(k||1);g.lineTo(rnd(x+cos(a)*q),rnd(y+sin(a)*q));}g.closePath();}
  L7.room(6,{
    near:62,far:72,
    ink:function(c,l,f,s,e,w){return w==='cloth'?(l>.6?S3:l>.4&&s>90?ST[2]:INK):null;}, // black on paper; the red is behind the hole
    build:function(K){
      var q={sign:{},sinv:{},pale:{},great:great(true),greatA:great(true,true),thumb:thumb(),finger:finger(),fingerA:finger(true)};['S','G','F'].forEach(function(n){q.sign[n]=[0,1,2].map(function(v){return mark(n,0,v);});q.sinv[n]=mark(n,5,1);q.pale[n]=[0,1,2].map(function(v){return mark(n,4,v);});});
      q.paper=K.sheets(PW,PH,function(x,y,v){var d=hem(x,y,v),s=K.st(x+v*17,y+v*29),f=K.fl(x+v*40,y),z=y-TOP;if(d<0)return -1;if(d<1.4)return y>TOP?2:3;if(d<4&&f<.5)return 4;if(y>12&&y<46&&(abs(x-158+y*.24)<5||abs(x-140+y*.24)<5))return s<.06?2:0;if(z>=0&&z<2)return s>.2?0:3;if(z>=2)return z<9&&f<.6?3:s>.86?3:s<.36?5:4;if(z>-5&&f<.24)return 4;return s<.05?4:s<.3?5:f<.012?3:6;});
      q.pressed=K.sheet(PW,PH,function(x,y){var d=hem(x,y,1),s=K.st(x,y);return d<0?-1:d<2?5:abs(y-TOP)<1.5?4:s>.93?2:s>.86?1:0;});return q;
    },
    back:function(p){
      var o=p.o,S=o.S,d=D(o),g=p.g,q=p.q,X=-2-p.cx,Y=p.fy+d.dip,inv=d.inv>0,x=HX-p.cx,y=Y+HY,w=1-S.hp.r,r=(27+9*w)*d.hole,i,j,a,n,u,X1,Y1,x0,y0,r0;rect(g,p.m[0],0,0,180,700);
      if(X>12)button(g,q,p.m,p.hue,p.v,X-190,p.fy,1,d.sign==='S'?'F':'S');if(X<-10)button(g,q,p.m,p.hue,p.v,X+190,p.fy,1,d.sign==='F'?'G':'F');
      g.save();if(d.turn>0){a=max(.02,abs(cos(PI*(1-d.turn))));g.translate(X+92,0);g.scale(a,1);g.translate(-X-92,0);}button(g,q,p.m,p.hue,p.v,X,Y,1,d.turn>.5?d.from:d.sign,inv,d.off,calm(o));
      if(hot(o,d)){ // the blow runs up through the paper: it cracks away from where it landed, wide at first, then a hair
        a=d.hitX-p.cx;u=p.fy+d.hitY-4;g.strokeStyle=R.Pal.hex[INK];g.lineCap='butt';
        for(i=0;i<8;i++){n=-PI*(.04+.92*i/7)+(h(i,1,71)-.5)*.24;X1=a+cos(n)*46;Y1=u+sin(n)*42;for(j=0;j<7+h(i,2,71)*7;j++){r0=8+h(i,j,73)*12;x0=X1+cos(n)*r0;y0=Y1+sin(n)*r0;g.lineWidth=max(1,rnd(6-j*.8));g.beginPath();g.moveTo(rnd(X1),rnd(Y1));g.lineTo(rnd(x0),rnd(y0));g.stroke();if(j===2||j===5){g.lineWidth=1;g.beginPath();g.moveTo(rnd(x0),rnd(y0));g.lineTo(rnd(x0+cos(n+.9)*16),rnd(y0+sin(n+.9)*16));g.stroke();}X1=x0;Y1=y0;n+=(h(i,j,72)-.5)*1.1;}}}
      n=d.hole>0?5+min(9,S.hits.p+S.hits.r+flo(w*7)):0; // what holds the paper together goes, line by line
      for(i=0;i<n;i++){a=i*2.4+h(i,3,32)*.8;u=r*.9;X1=x+cos(a)*u;Y1=y+sin(a)*u;for(j=0;j<2+w*5+h(i,4,32)*3;j++){a+=(h(i,j,33)- .5)*1.3;u=5+h(i,j,34)*9;X1+=cos(a)*u;Y1+=sin(a)*u;if(Y1>p.fy+60)break;g.strokeStyle=R.Pal.hex[p.m[inv?5:0]];g.lineWidth=j<2?2:1;g.beginPath();g.moveTo(rnd(X1-cos(a)*u),rnd(Y1-sin(a)*u));g.lineTo(rnd(X1),rnd(Y1));g.stroke();}}
      if(r>1){
        ragged(g,x,y,r,1.16);g.fillStyle=R.Pal.hex[p.m[3]];g.fill();g.save();ragged(g,x,y,r);g.fillStyle=R.Pal.hex[INK];g.fill();g.clip();
        if(d.hk>.02)for(i=0;i<32;i++){a=.64+w*.2;j=i*4-42;g.drawImage((o.thread?q.greatA:q.great)[p.v],0,i*4,90,4,rnd(x+d.hx-45*a-d.tilt*j*.4),rnd(y-8+d.hy +(1-d.hk)*78+j*a),rnd(90*a),M.ceil(4*a));}g.restore();
        for(i=0;i<9;i++){a=i*.7+.2;u=r*.98;X1=x+cos(a)*u;Y1=y+sin(a)*u;n=4+h(i,6,35)*5;rect(g,p.m[6],X1-n/2,Y1-1,n,3);rect(g,p.m[4],X1-n/2,Y1+2,n*.8,1);} // the torn lips of it, bent towards you
      }
      g.restore();
    },
    front:function(p){var d=D(p.o),t=d.thumb;if(t)put(p.g,p.q.thumb[p.v],t.x-p.cx,p.fy+t.y,t.r||0,t.sx||1,t.sy||1,46,268);},
    tick:function(S,dt){
      CUT=false;var d=D(S.o),f=S.o.ground,s=S.o.S,V=S.V,P=S.P,u=min(1,dt*5),tx=cl((P.x-HX)*.13,-12,8),ty=2,tl=sin(s.t*.8)*.2+(V.vx||0)*.002;if(s.pick){d.sign=s.pick;tx=-13;ty=-4;tl=.5;d.pt=min(1,(d.pt||0)+dt*5);}else d.pt=max(0,(d.pt||0)- dt*6);
      if(d.turn>0)d.turn=max(0,d.turn-dt/.2);if(f&&S.o.thread&&f!==d.sign&&calm(S.o)){d.from=d.sign;d.sign=f;d.turn=1;sfx('curtain',1.4,.5);} // the ground is the button you pressed last: it turns over like the one under your thumb
      if(!d.held){d.hx+=(tx-d.hx)*u;d.hy+=(ty-d.hy)*u;d.tilt+=(tl-d.tilt)*u;}if(!S.busy){d.thumb=d.pt>0?{x:56,y:-64-90*(1-d.pt)*(1-d.pt)- 2*sin(s.t*5),r:.12}:null;d.dip=d.pt>.9?3:0;}if(d.dip&&!d.loose){if(P.y>=0)P.y=d.dip;if(V.y>=0)V.y=d.dip;}else if(!S.busy){if(P.y>0)P.y=0;if(V.y>0)V.y=0;}
    },
    // He holds up his phone. On it is your button, and it does not stop growing. Then somebody shoots a hole in it, from the other side
    enter:function*(S){
      var k=S.kit,d=D(S.o),P=S.P,V=S.V,z={u:0},q=L7.rooms[6].q,x=90,h=S.o.thread?.55:1;clean(S);d.held=true;d.r=0;d.x=x;d.duck=1;d.gaze=1;d.sign=S.o.S.pick||d.sign;near(S,1,90);play(P,'regard',.4,0,1);yield*go(.25*h,function(u){d.duck=1-u;});sfx('tick',1.2);yield .2*h;if(!q)q=L7.rooms[6].q=L7.rooms[6].build(K);sfx('eye_open',.8);
      under(S,function(g,ox,fy,t){var u=z.u,s=lerp(.07,1,u*u),X=lerp(x-90*.07,-2,u*u),Y=fy+lerp(-(B[0]+17),0,u*u),m=K.HUES[0],v=fr(t),b=3+10*u;if(u>=1)rect(g,m[0],0,0,180,700);rect(g,m[0],X-ox-b,Y-TOP*s-b,PW*s+2*b,PH*s+2*b);rect(g,m[3],X-ox-b,Y-TOP*s-b,PW*s+2*b,1);button(g,q,m,0,v,X-ox,Y,s,d.sign);});
      sfx('whoosh_s',.5);yield*go(.62*h,function(u){z.u=u;});d.hole=0;d.hk=0;L7.go(S,6);S.fx.back.length=0;sfx('land',.6);k.shake(4);k.kick(0,6);V.hidden=false;play(V,'stand');play(P,'land',.3);yield .4;
      S.o.flash=1;sfx('door_burst',1.5);sfx('final_blow',1.3,.8);yield .04;S.o.flash=0;k.shake(8);k.kick(4,5);play(P,'low',.2,0,1);chips(k,HX,HY,34,PI/2,6,2.4);yield*go(.1,function(u){d.hole=.3+.7*u;});sfx('stone',1.2,.5);yield .4*h;
      d.hx=0;d.hy=0;d.tilt=.6;sfx('string',.4);yield*go(.5*h,function(u){d.hk=u*(2-u);d.tilt=.6-.5*u;});d.held=false;d.gaze=0;if(S.o.thread){V.x=V.px=max(V.x,118);yield*R.LiarFlow.flow.meet('bigboot',.17,'guard',24);return;} // and he who lay there kicks
      play(P,'tell_G',.2,0,2);yield .35;
    },
    wrapped:function*(S,res,api){
      var k=S.kit,d,P=S.P,V=S.V,g=P.x<V.x?1:-1,z={y:0,x:0,sy:1},q=L7.rooms[6].q,a,x;clean(S);d=D(S.o);d.held=d.loose=true;near(S,1.05,90);
      if(res.won==='p'){ // you do nothing at all: your own thumb comes down on him. What is left of him is a print
        x=V.x;S.st.top='r';play(P,'stand');play(V,'tell_S',.5,0,3);d.thumb={x:x,y:-330};yield .35;sfx('hunt_step',.4);yield*go(.45,function(u){d.thumb.y=lerp(-250,-84,u*(2-u));d.tilt=-.6*u;d.hy=8*u;});play(V,'regard',.2,0,1);hush();yield .32; // he looks up; so does the one behind
        yield*go(.1,function(u){d.thumb.y=lerp(-84,3,u*u);});api.hit();d.inv=1;d.dip=7;P.y=-7;k.hold(.13);k.shake(9);k.kick(0,12);sfx('slam',.4);sfx('final_blow',.7);d.thumb.sy=.95;k.blood(x-40,-4,6,PI);k.blood(x+40,-4,6,0);V.hidden=true;yield .14;d.inv=0;k.hop(P,P.x-g*8,16,.3);P.land='land';d.hy=4;yield .4;
        a=card(S,V);d.dip=0;V.x=x;under(S,function(c,ox,fy){show(c,a,x-ox,fy+4,0,1.5-z.y*.5,.3+z.y*.7);});sfx('yank',.6);yield*go(.4,function(u){d.thumb.y=lerp(3,-300,u*u);});yield .3;sfx('string',1.3);yield*go(.24,function(u){z.y=sin(u*1.9)*1.06;});S.fx.back.length=0;V.hidden=false;V.y=0;play(V,'stagger',.4,0,3);d.hk=1;yield .4; // he comes off the paper with a snap
      }else{ // the head goes away from the hole. A white finger comes through, and presses you: like a button
        x=P.x;play(V,'bow',.6);play(P,'tell_S',.4,0,2);sfx('string',.5);yield*go(.35,function(u){d.hk=1-u;d.tilt=.8*u;});d.hk=0;sfx('hunt_step',.5);z={x:HX,y:HY+4,w:.55};
        under(S,function(c,ox,fy,t){var a=z.x-HX,b=z.y-HY,n=M.sqrt(a*a+b*b);put(c,fin(S,t),HX-ox,fy+HY,M.atan2(-a,b),z.w,(n+8)/218,18,8);});S.st.top='r';
        yield*go(.45,function(u){u=u*u*(3-2*u);z.x=lerp(HX,x+g*14,u);z.y=lerp(HY+6,-58,u);z.w=.55+.6*u;});play(P,'regard',.2,0,1);yield .1;for(a=0;a<2;a++){sfx('tick',.7);yield*go(.16,function(u){z.y=-58+sin(u*PI)*16;});yield .06;} // it tries, twice, whether you give
        hush();yield .2;play(P,'sinking',.1);yield*go(.09,function(u){z.x=lerp(x+g*14,x+g*3,u);z.y=lerp(-58,7,u*u);});api.hit();d.inv=1;d.dip=9;V.y=0;P.hidden=true;k.hold(.13);k.shake(9);k.kick(0,12);sfx('slam',.5);sfx('final_blow',.9);k.blood(x-20,-3,8,PI);k.blood(x+20,-3,8,0);yield .12;d.inv=0;for(a=0;a<3;a++){yield .09;z.w=1.2+a*.05;z.y=8+a;sfx('clank',.6-a*.1,.5);k.shake(2);}
        yield .12;P.hidden=false;play(P,'slam',0,2);P.y=9;yield*go(.32,function(u){z.x=lerp(x,HX,u*u);z.y=lerp(9,HY+4,u*u);z.w=1.3-.8*u;});S.fx.back.length=0;d.dip=0;P.y=0;k.hop(P,x-g*12,18,.3);sfx('clank',1.2);yield .3;up(P,.4);yield*go(.4,function(u){d.hk=u*(2-u);d.tilt=.6-.5*u;});
      }
      d.held=d.loose=false;d.hk=1;d.thumb=null;d.dip=0;
    }
  });
  // The enormous mark is a sword. You take it off the paper
  mv(6,'S','d_mark','p',function*(c,A,L,d,S,k,m){
    var q=L7.rooms[6].q,z={x:21,y:-68,r:0,on:false,man:false,f:0},X=90-d*61,a,b;m.sign='S';eye(S,1,90);play(L,'tell_F',.3,0,3);play(A,'leap',.1);sfx('leap',1);A.flip=true;k.hop(A,32,20,.24,-44);yield .24;k.halt(A);A.flip=d<0;play(A,'overback',.2);sfx('yank',.6);m.off=z.on=true;k.shake(3);chips(k,50,-100,16,PI/2,5,1.2);
    under(S,function(g,ox,fy,t){var v=fr(t),i,w;if(z.man){w=L.y;L.hidden=false;R.Art.live7(g,L,L.x-ox,fy,t,0,0);L.hidden=true;L.y=w;}if(!z.on)return;for(i=0;i<4;i++)put(g,q.sinv.S.get(0),z.x-ox+[2,0,-2,0][i],fy+z.y+[0,2,0,-2][i],z.r*d,d,1,16,88);put(g,q.sign.S[v].get(0),z.x-ox,fy+z.y,z.r*d,d,1,16,88);});
    a=A.x;yield*go(.26,function(u){z.r=-1*u;z.x=lerp(21,A.x+d*3,u);z.y=lerp(-68,A.y-34,u);});k.cut(L,'thrust',.24);k.go(L,90+d*34,.24,k.eIO);play(A,'overback',.1,1,1);b=A.y;m.tilt=.5;yield*go(.28,function(u){A.x=lerp(a,X-d*4,u);A.y=lerp(b,0,u*u);z.x=A.x+d*3;z.y=A.y-34;});hush();sfx('land',.8);k.shake(2);play(L,'regard',.2,0,1);yield .16; // he sees how long it is
    k.cut(A,'axe',.13);sfx('whoosh_s',.45);yield*go(.13,function(u){z.r=lerp(-1,.62,u*u);z.x=lerp(X-d*1,X,u);z.y=lerp(-34,-22,u);A.y=-26*u;A.x=lerp(X-d*4,X-d*2,u);}); // you go up with the hilt as the point comes down
    L.x=L.px=90+d*49;L.flip=d<0;play(L,'slam',0,1);z.man=true;z.r=.80;z.x=X;z.y=-13;A.y=-30;play(A,'land',.1);bang(c,S,d);L.x=90+d*49;k.halt(L);L.flip=d<0;play(L,'slam',0,1);L.hidden=true;sfx('slam',.5);k.shake(8);k.kick(0,8);eye(S,1.12,90);thud(S,90+d*30,1.2);m.hy=7;yield .12;play(A,'stand',.2);A.flip=d<0;yield*go(.1,function(u){A.y=lerp(-30,-22,u);});hush();yield .55;
    eye(S,1,90);play(A,'hurl',.3);k.halt(A);yield*go(.36,function(u){z.r=lerp(.8,-PI*2,u);z.x=lerp(X,21,u);z.y=lerp(-13,-68,u)- sin(u*PI)*40;A.y=min(0,lerp(-22,0,u*3));z.man=u<.3;if(!z.man)L.hidden=false;});z.on=false;m.off=false;A.y=0;k.shake(3);sfx('seal',.7);up(L,.34);yield .34;
  });
  // Your Guard is your thumb. It comes down between the two of you, his sword stays in the nail, and it flicks him away
  mv(6,'G','d_thumb','p',function*(c,A,L,d,S,k,m){
    var x=A.x+d*31,t,n;m.sign='G';eye(S,1.05,90);play(A,'tell_G',.2,0,2);play(L,'tell_S',.2,0,3);t=m.thumb={x:x,y:-260,sx:.5,sy:.95,r:0};yield .16;k.cut(L,'strike',.16);k.go(L,x+d*38,.16,k.eIn);L.trail=.1;yield .05;yield*go(.09,function(u){t.y=-260*(1-u*u);});t.y=1;m.inv=1;H.clang(S,x+d*16,-24,1,H.rad(d,-.8));sfx('slam',.7);k.shake(5);yield .05;m.inv=0;m.dip=4;eye(S,1.3,x+d*10);play(L,'wristheld',.3,1,3);
    for(n=0;n<2;n++){k.go(L,x+d*43,.06);sfx('yank',1+n*.2,.7);yield .1;k.go(L,x+d*37,.06);yield .09;}play(L,'regard',.2,0,1);m.tilt=-.5;yield*go(.26,function(u){t.r=d*.34*u;t.y=1-6*u;});hush();yield .16; // it draws back
    yield*go(.06,function(u){t.r=d*(.34-.7*u);t.x=x+d*6*u;});bang(c,S,d);sfx('door_burst',1.2);m.dip=0;yield .05;eye(S,1,90);play(L,'flung');n=90+d*68;m.tilt=.6;yield*go(.24,function(u){L.x=lerp(x+d*37,n,u);L.y=-58*u*(2-u);t.r=d*(-.36-.25*u);});k.halt(L);L.airborne=true;L.px=L.x;play(L,'slamwall',0,1);k.shake(4);sfx('stone',.9);chips(k,n,-80,12,PI/2,4,1.5);yield*go(.3,function(u){t.y=-280*u*u;L.y=-58+3*u;});m.thumb=null; // against the edge of the paper, and down it
    yield*fly(L,n-d*4,0,.34);L.y=0;play(L,'slam',0,2);thud(S,L.x,.9);yield .2;up(L,.34);k.go(L,x+d*44,.46,k.eIO);yield .42;
  });
  // You run round the edge and along the back of the paper. He watches your shadow go by, turns after it, and you come through where he is not looking
  mv(6,'F','d_back','p',function*(c,A,L,d,S,k,m){
    var x=L.x-d*25,X=90-d*104,z={x:X,on:false,r:0},w;x=L.x-d*42;m.sign='F';eye(S,1.05,90);play(L,'guard',.2,0,2);play(A,'sprint');A.flip=d>0;k.go(A,X,.34,k.eLin);sfx('dash',1.2);yield .34;A.hidden=true;sfx('whoosh_f',.7);play(A,'sprint');A.flip=d<0;z.on=true;
    under(S,function(g,ox,fy,t){var i;if(z.on){A.hidden=false;w=A.y;A.y=0;for(i=0;i<2;i++)R.Art.live7(g,A,z.x-ox+i*2,fy-1,t,1,ST[i?3:4]);A.y=w;A.hidden=true;}if(z.r>0){ragged(g,x-ox,fy-27,z.r,1.17);g.fillStyle=R.Pal.hex[INK];g.fill();ragged(g,x-ox,fy-27,z.r);g.fillStyle=R.Pal.hex[S5];g.fill();}});
    yield*go(.5,function(u){z.x=lerp(X,L.x+d*34,u);m.tilt=lerp(-.5*d,.5*d,u);if(u>.62&&L.flip===d>0){L.flip=d<0;play(L,'guard',.16,0,2);}if(u*6 % 1<.1)sfx('step',.7,.4);});hush();yield*go(.2,function(u){z.x=lerp(L.x+d*34,x,u);});z.on=false;
    A.x=A.px=x;A.hidden=false;A.flip=d<0;S.st.top='p';play(A,'leap',.1);sfx('guard_break',1.2);chips(k,x,-28,22,PI/2,6,1.6);eye(S,1.42,x+d*20);yield*go(.08,function(u){z.r=27*u;});k.cut(A,'bigboot',.12);yield .12;bang(c,S,d);L.flip=d<0;yield .05;play(L,'flung');eye(S,1.08,90);k.hop(L,90+d*56,26,.36);yield .36;L.y=0;flat(S,L,.8);yield*go(.3,function(u){z.r=27*(1-u);});sfx('seal',1.2,.5);k.go(A,90-d*31,.4,k.eIO);up(L,.4);k.go(L,90+d*33,.4,k.eIO);yield .42;L.flip=d>0;
  });
  // The small one stops his sword a finger above your hood, and bows. The large one behind him does not stop
  mv(6,'S','d_big','r',function*(c,A,L,d,S,k,m){
    var x0=A.x,z=0,q;m.sign='F';eye(S,1.1,90);play(L,'tell_F',.18,0,3);play(A,'tell_S',.24,0,3);yield .2;k.cut(L,'thrust',.12);k.go(L,x0+d*58,.12);yield .1;k.cut(A,'strike',.1);k.go(A,x0+d*12,.1,k.eIn);eye(S,1.3,x0+d*34);L.x=L.mx1;yield .1;k.pose(A,'strike',2);play(L,'low',.1,0,0);hush();m.held=true;yield .42;play(A,'bow',.3);sfx('string',.6);yield*go(.34,function(u){m.hy=-6*u;m.tilt=.6*u;});
    over(S,function(g,ox,fy){var x=HX-ox,y=fy+HY+8,X=L.x-ox+0,Y=fy-14,n=110,i,u,w;for(q=0;q<2;q++)for(i=0;i<n*z;i++){u=i/n;w=(q?9:14)*(.55+u)*(u>.86?(1-u)/.14:1);rect(g,q?(i % 9<1?B3:WHITE):INK,lerp(x,X,u)- w/2,lerp(y,Y,u)-(q?1:2),w,q?2:4);if(q)rect(g,P7.bone[2],lerp(x,X,u)+ w*.2,lerp(y,Y,u)- 1,w*.3,2);}});
    eye(S,1.06,90);play(A,'flip',.26,1,5);k.hop(A,x0-d*6,14,.26);m.hy=8;yield*go(.2,function(u){z=.12*u;});yield*go(.08,function(u){z=.12+.88*u*u;});z=1;bang(c,S,d);sfx('final_blow',.9);sfx('stone',.6);k.shake(7);k.kick(0,9);play(L,'gutted',.2);yield .07;play(L,'sinking',.2);yield .34;yield*go(.14,function(u){z=1-u;});sfx('draw',.6);m.held=false;play(L,'slam',0,2);k.go(L,x0+d*60,.3);play(A,'stand',.2);thud(S,L.x,.4);yield .3;up(L,.36);yield .36;
  });
  // He puts one foot down. The button goes in under both of you, and comes out again under you
  mv(6,'G','d_press','r',function*(c,A,L,d,S,k,m){
    var x=A.x,y;m.sign='S';m.loose=true;near(S,1,90);play(L,'tell_S',.16,0,3);play(A,'stand',.1,0,0);yield .17;play(L,'leap',.1);k.hop(L,x+d*52,30,.34);sfx('leap',1.1);eye(S,1.3,x+d*26);yield .2;k.cut(L,'strike',.18);play(A,'punt',.12,0,1);yield .13;play(A,'crouchland',.2,1,3);L.y=0;k.halt(L);sfx('big_bell',.5,.5);sfx('slam',.5);k.shake(4);m.hy=9;
    yield*go(.16,function(u){y=m.dip=24*u*(2-u);A.y=L.y=y;});play(L,'stagger',.3,0,1);hush();yield .24;play(L,'crouchland',.1,2,2);yield*go(.05,function(u){m.dip=24-34*u;A.y=L.y=m.dip;}); // click
    m.dip=-10;bang(c,S,d);sfx('door_burst',1.3);near(S,1,90);k.ring(L.x,-8,50,.3,.3,23,5);k.puff(L.x-8,-90,true);k.puff(L.x+8,90,true);L.trail=.5;play(L,'flung');k.lift(L,-168,.3);k.go(L,L.x+d*14,.6,k.eLin);A.y=-10;play(A,'stand',.1,0,0);yield .06;m.hy=-9;yield*go(.24,function(u){m.dip=-10*(1-u)+sin(u*14)*3*(1-u);A.y=m.dip;});
    m.dip=0;A.y=0;play(L,'undone',.3,0,2);yield .12;play(A,'walk');k.go(A,x,.4);sfx('whoosh_s',.6);yield*fly(L,x+d*58,0,.36);L.y=0;flat(S,L,1.3);m.hy=8;sfx('slam',.6);yield .3;play(A,'stand',.2);up(L,.4);k.go(L,x+d*62,.4,k.eIO);yield .42;
  });
  // Somebody taps you on the shoulder. Of course you turn round
  mv(6,'F','d_tap','r',function*(c,A,L,d,S,k,m){
    var z={x:90+d*150,y:-30},x=90+d*8,n;m.sign='G';eye(S,1.06,90);play(L,'guard',.2,0,2);k.go(L,x,.3,k.eIO);play(A,'stand',.1,0,0);k.go(A,x-d*64,.3,k.eIO);over(S,function(g,ox,fy,t){put(g,fin(S,t),z.x-ox,fy+z.y,d*PI/2,.8,.8,18,218);});m.held=true;yield*go(.3,function(u){z.x=lerp(x+d*140,x+d*22,u*(2-u));m.hk=1-.5*u;});
    for(n=0;n<2;n++){yield*go(.09,function(u){z.x=x+d*lerp(22,9,u);});sfx('tick',.8+n*.1);k.go(L,x-d*3*(n+1),.05);k.puff(L.x,0,false,-30);yield*go(.12,function(u){z.x=x+d*lerp(9,24,u);});yield .06;}
    play(L,'regard',.2,0,1);L.flip=d<0;yield*go(.16,function(u){z.x=x+d*lerp(24,150,u*u);});play(A,'tell_S',.24,0,3);k.go(A,L.x-d*56,.24,k.eIO);eye(S,1.42,L.x-d*18);yield .4;k.cut(A,'strike',.09);k.go(A,L.x-d*44,.09);yield .09;bang(c,S,d);L.flip=d<0;yield .05;eye(S,1.08,90);play(L,'undone',.3,0,1);k.go(L,x+d*22,.2);yield .2;play(L,'slam',0,2);thud(S,L.x,.6);m.held=false;m.hk=1;play(A,'bow',.5);yield .4;L.flip=d>0;up(L,.36);play(A,'stand',.2);k.go(A,x-d*62,.3,k.eIO);yield .36;
  });
})(globalThis.RIVAL=globalThis.RIVAL||{});
