// SHOW ME MY RIVAL - the four places of the seventh fight (SEVENTH.md 3). Loads after backgrounds.js.
//
//   R.Art.arena7(g, act, t, cam, o)     back layers     R.Art.arena7fg(g, act, t, cam, o)   front layers
//     act  1 the altar, 2 the roof, 3 behind the screen, 4 the still water; 5 to 7 are in arena7b.js.  t = seconds.
//     cam  { x, y } world offset in px (x about -150..150, y about -30..30). z is left to the caller (scale g).
//     o    { floorY, k:0..1, flash:0..1, souls:0..66 (24; from 12 up some stand in the foreground), w:180, left:0, top:0, bottom:floorY+44 }
//   R.Art.arena7ripple(x, y, power)     a footfall: x = world px, y = px below the floor line, power 0..1.5
//   R.Art.arena7prep(act)               bakes everything an act needs, so that nothing hitches on its first frame
//
// How it is built: every layer is an indexed buffer painted once, baked to a canvas and drawn at x - cam.x * p.
// The floors are true perspective planes: each pixel row is drawn at its own parallax, so the ground shears under the
// fighters (who stand on the row where p = 1). The water mirrors its sky the same way, row by row.
// Layer y is relative to the floor line. Nothing is allocated per frame.
(function (R) {
  'use strict';

  var Pix=R.Pix,P=R.Pal.hex,TAU=Math.PI*2,M=Math,
    rd=M.round,flo=M.floor,sin=M.sin,cos=M.cos,abs=M.abs,sqrt=M.sqrt,max=M.max,min=M.min,pow=M.pow,ceil=M.ceil,atan2=M.atan2;

  // ---- helpers ---------------------------------------------------------------------------------
  function h32(x,y,s) {
    var n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041))|0;
    n=Math.imul(n^(n>>>13),1274126177);
    return (n^(n>>>16))>>>0;
  }
  function rnd(x,y,s) { return h32(x,y,s)/4294967296; }
  var B4=[0,2,3,1];
  function dth(x,y,lv) { return B4[((y&1)<<1)|(x&1)]<lv; }
  function cl(v) { return v<0?0:v>1?1:v; }
  function mod(a,n) { return ((a%n)+n)%n; }
  // ramp of palette indices; v in 0..n-1, 2x2 dither between neighbours
  function rampAt(r,v,x,y) {
    var i;
    if (v<=0) return r[0];
    if (v>=r.length-1) return r[r.length-1];
    i=flo(v);
    return r[dth(x,y,flo((v-i)*5))?i+1:i];
  }

  // A layer: parallax p, rows y0..y1 relative to the floor, wide enough for a 200 px view at cam.x +-155.
  function lay(p,y0,y1,w,ox) {
    var m=12+ceil(155*abs(p)),i;
    if (PART) { i=PART.li++; return PART.l[i]||(PART.l[i]={ p:p,ox:ox===undefined?-m:ox,oy:y0,w:w||180+2*m,h:y1-y0,img:Pix.make(w||180+2*m,y1-y0),cv:null }); }
    return { p:p,ox:ox===undefined?-m:ox,oy:y0,w:w||180+2*m,h:y1-y0,img:Pix.make(w||180+2*m,y1-y0),cv:null };
  }
  function px(l,x,y,c) { Pix.set(l.img,rd(x)-l.ox,rd(y)-l.oy,c); }
  function at(l,x,y) { return Pix.get(l.img,x-l.ox,y-l.oy); }
  function box(l,x,y,w,h,c) { Pix.fill(l.img,x-l.ox,y-l.oy,w,h,c); }
  // f(x, y, colour) -> new colour, or undefined to leave it
  function each(l,f) {
    var d,i=0,x,y,r,k;
    if (PART) {                              // a layer in bites: a few rows, a look at the clock
      k=PART.ei++; y=PART.e[k]||0; if (y>=l.h) return; d=l.img.d; i=y*l.w;
      for (; y<l.h; y++) {
        for (x=0; x<l.w; x++,i++) { r=f(x+l.ox,y+l.oy,d[i]); if (r!==undefined) d[i]=r; }
        if (until&&(y&1)&&y<l.h-1&&performance.now()>until) { PART.e[k]=y+1; throw STOP; }
      }
      PART.e[k]=l.h; return;
    }
    d=l.img.d;
    for (y=0; y<l.h; y++) for (x=0; x<l.w; x++,i++) { r=f(x+l.ox,y+l.oy,d[i]); if (r!==undefined) d[i]=r; }
  }
  function disc(l,cx,cy,r,c) {
    for (var y=flo(cy-r); y<=cy+r; y++) for (var x=flo(cx-r); x<=cx+r; x++) {
      if ((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r) px(l,x,y,c);
    }
  }
  function line(l,x0,y0,x1,y1,c,w) {
    var n=max(abs(x1-x0),abs(y1-y0),1),i;
    for (i=0; i<=n; i++) box(l,rd(x0+(x1-x0)*i/n),rd(y0+(y1-y0)*i/n),w||1,1,c);
  }
  // q = [x, y, x, y, ...]
  function poly(l,q,c,dx,dy) {
    var n=q.length,y,i,j,a,b=-1e9,xs,x;
    dx=dx||0; dy=dy||0; a=1e9;
    for (i=1; i<n; i+=2) { a=min(a,q[i]); b=max(b,q[i]); }
    for (y=flo(a); y<=b; y++) {
      xs=[];
      for (i=0,j=n-2; i<n; j=i,i+=2) {
        if ((q[i+1]>y)!==(q[j+1]>y)) xs.push(q[i]+(y-q[i+1])/(q[j+1]-q[i+1])*(q[j]-q[i]));
      }
      xs.sort(function (u,v) { return u-v; });
      for (i=0; i+1<xs.length; i+=2) for (x=rd(xs[i]); x<=rd(xs[i+1]); x++) px(l,x+dx,y+dy,c);
    }
  }
  // Rim light: pixels of colour `c` (0 = any) whose neighbour at (dx, dy) is empty or not in the same shape become `to`.
  function rim(l,c,dx,dy,to,lv,y0,y1) {
    var s=Pix.clone(l.img),x,y,v,n;
    for (y=0; y<l.h; y++) for (x=0; x<l.w; x++) {
      v=s.d[y*l.w+x];
      if (!v||(c&&v!==c)||(y0!==undefined&&(y+l.oy<y0||y+l.oy>y1))) continue;
      n=Pix.get(s,x+dx,y+dy);
      if ((c?n!==c:!n)&&(!lv||dth(x,y,lv))) l.img.d[y*l.w+x]=to;
    }
  }
  // Baking in small bites. A build is written as one function; its heavy parts go through J(key, make), which keeps what
  // is made. While R.Art.arena7warm runs, J stops the build as soon as the time is up (it throws STOP) and the next bite
  // starts the function again: what is kept comes back at once, and work goes on where it stopped.
  // many = true: `make` only lays layers and fills them with each(), so each() itself may stop between two rows.
  var KEPT={},HALF={},STOP={ stop:1 },until=0,PART=null;
  function J(key,make,many) {
    var r=KEPT[key],was=PART;
    if (r!==undefined) return r;
    if (until&&performance.now()>until) throw STOP;
    PART=many?HALF[key]||(HALF[key]={ l:[],e:[] }):null; if (PART) PART.li=PART.ei=0;
    try { r=make(); } finally { PART=was; }
    delete HALF[key]; KEPT[key]=r===undefined?null:r;
    return r;
  }
  function done(l) { if (l.img) l.cv=Pix.toCanvas(l.img); l.img=null; return l; }
  function put(g,l,cx,fy) { g.drawImage(l.cv,rd(l.ox-cx*l.p),fy+l.oy); }
  // Perspective floor: row y (relative to the floor line) has scale and parallax 1 + y / D.
  function shear(g,l,cx,fy) {
    for (var i=0; i<l.h; i++) g.drawImage(l.cv,0,i,l.w,1,rd(l.ox-cx*(1+(i+l.oy)/l.D)),fy+l.oy+i,l.w,1);
  }
  function floorLay(D,y0,y1) { var l=lay(1+y1/D,y0,y1); l.D=D; return l; }
  function chain(l,x,y0,y1) {
    for (var y=y0,i=0; y<y1; y++,i++) {
      var t=i%6;
      if (t===0||t===3) px(l,x,y,5); else if (t<3) { px(l,x-1,y,4); px(l,x+1,y,5); } else px(l,x,y,4);
    }
  }
  // Text -> palette mask through the game's own font.
  function textImg(s,scale,c) {
    var w=R.Font.width(s,scale)+2,h=9*scale,cv=document.createElement('canvas'),g,d,i,m=Pix.make(w,h);
    cv.width=w; cv.height=h; g=cv.getContext('2d');
    R.Font.draw(g,s,0,0,10,scale>1?{ scale:scale }:null);
    d=g.getImageData(0,0,w,h).data;
    for (i=0; i<w*h; i++) if (d[i*4+3]>127) m.d[i]=c;
    return m;
  }
  function stamp(l,img,x,y,map) { if (img) Pix.blit(l.img,img,x-l.ox,y-l.oy,false,map); }

  // Periodic value noise (period in cells), used for clouds and mist.
  function vn(x,y,pw,s) {
    var xi=flo(x),yi=flo(y),fx=x-xi,fy=y-yi,a,b;
    fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy);
    a=rnd(mod(xi,pw),yi,s); a+=(rnd(mod(xi+1,pw),yi,s)-a)*fx;
    b=rnd(mod(xi,pw),yi+1,s); b+=(rnd(mod(xi+1,pw),yi+1,s)-b)*fx;
    return a+(b-a)*fy;
  }
  // x wraps at W
  function fbm(x,y,W,cw,ch,s) {
    var v=0,a=0.5,n=W/cw,i;
    for (i=0; i<4; i++) { v+=a*vn(x/W*n,y/ch+i*7.3,n,s+i); a*=0.5; n*=2; ch/=2; }
    return v/0.9375;
  }

  // ---- ripples and splashes: a fixed pool, stamped with the time of the last back-layer draw ------
  var RN=28,rip=[],ripI=0,now=0,lastAct=0;
  for (var ri=0; ri<RN; ri++) rip.push({ x:0,y:0,t:-99,p:0 });
  function ripple(x,y,power) {
    var r=rip[ripI];
    ripI=(ripI+1)%RN;
    r.x=x; r.y=y||0; r.t=now; r.p=power>0?min(1.5,power):0.6;
  }
  // small tables the draw calls read (kept out of them so that nothing is allocated per frame)
  var CHX=[-46,24,151,226],CHY=[0,6,22,0],SHARD=[28,9,27,10],BOLTX=[94,30,118],ASH=[5,7,6,13],SPD=[150,380,250];
  function dot(g,c,x,y,w,h) { g.fillStyle=P[c]; g.fillRect(rd(x),rd(y),w,h||1); }
  function drawRipples(g,act,cx,fy) {
    var i,j,r,a,life,rad,s,sx,sy,n,an;
    for (i=0; i<RN; i++) {
      r=rip[i]; a=now-r.t;
      if (a<0) { r.t=-99; continue; }
      life=act===4?1.6+r.p:0.45;
      if (a>life) continue;
      s=1+r.y/60; sx=90+(r.x-90-cx)*s; sy=fy+r.y;
      if (act===4) {
        for (j=0; j<3; j++) {
          rad=(a-j*0.22)*(15+r.p*11);
          if (rad<1.5||a>life-j*0.3) continue;
          ring(g,sx,sy+1,rad,rad*0.3,a/life>0.66?1:a/life>0.4?2:3,W4[j?1:0],W4[2]);
        }
      } else {
        n=act===2?9:5;
        for (j=0; j<n; j++) {
          an=(j+0.5)/n*2-1; rad=a/life;
          dot(g,act===2?(j&1?28:7):act===3?8:act===6?13:act===7?27:6,sx+an*(4+r.p*13)*rad+an*3,
            sy-(act===1?2:9)*r.p*(1-an*an*0.7)*sin(rad*Math.PI)-1,(act===1||act===5)&&rad<0.5?2:1);
        }
        if (act!==1&&act!==5&&act!==6) ring(g,sx,sy+1,2+a/life*9*r.p,1+a/life*2,2,act===2||act===7?27:5,0);
      }
    }
  }
  // a flat ellipse of water, broken up as it fades
  function ring(g,x,y,rx,ry,dens,c,c2) {
    var n=max(8,min(72,rd(rx*3))),i,a,u,v;
    g.fillStyle=P[c];
    for (i=0; i<n; i++) {
      if (dens<3&&(i%3)>=dens) continue;
      a=i/n*TAU; u=rd(x+cos(a)*rx); v=rd(y+sin(a)*ry);
      if (c2) g.fillStyle=P[a<Math.PI?c:c2];
      g.fillRect(u,v,rx>8&&abs(sin(a))>0.6?2:1,1);
    }
  }

  // ==============================================================================================
  // 1. THE ALTAR. A headless saint; the moon in the rose window stands where its head should be.
  // ==============================================================================================
  var A1=null,WX=90,WY=-113,WR=51;
  // Rose window: which pane (or 0 = stone) is at (x, y) from the centre. 1 hub, 2/3 petals, 4 large roundels, 5 small, 6 rim.
  function pane(x,y) {
    var r=sqrt(x*x+y*y),a,s,o,u,v;
    if (r>WR) return 0;
    if (r<8) return abs(x)<0.6||abs(y)<0.6?0:1;
    if (r<10.5) return 0;
    // sector, offset from its centre
    a=atan2(y,x)/TAU*12+12.5; s=flo(a); o=(a-s-0.5)/12*TAU;
    u=r*cos(o); v=r*sin(o);
    if (u<27) return r<32&&abs(v)<u*0.268-1.1?(abs(u-19)<0.6?0:2+(s&1)):0;
    if (u<34&&(u-27)*(u-27)+v*v<36) return 2+(s&1);
    if ((u-43.5)*(u-43.5)+v*v<15) return 5;
    a=atan2(y,x)/TAU*12+12; s=flo(a); o=(a-s-0.5)/12*TAU;
    u=r*cos(o); v=r*sin(o);
    if ((u-41)*(u-41)+v*v<40) return abs(u-41)<0.6||abs(v)<0.5?0:4;
    return r>48.5&&r<50.3?6:0;
  }
  //           dark, halo, moonlit
  var TINT=[null,[27,28,10],[26,27,10],[26,28,10],[16,17,19],[26,27,9],[26,27,28]];
  // where the blows land on the glass
  var IMP=[[14,9],[-20,-16],[26,-24],[-10,30]];
  // < 1 on a crack line, for the first `st` impacts
  function crackDist(x,y,st) {
    var i,dx,dy,r,a,n,w,best=9,k;
    for (i=0; i<min(4,st+1); i++) {
      dx=x-IMP[i][0]; dy=y-IMP[i][1]; r=sqrt(dx*dx+dy*dy);
      if (r>22+(st-i)*20) continue;
      n=7; a=atan2(dy,dx)/TAU*n+n; k=rd(a+(rnd(i,flo(r/6),5)-0.5)*0.25)%n;
      w=abs(a%n-k); if (w>n/2) w=n-w;
      best=min(best,w/n*TAU*r,abs(r-8-(k&1)*3)*(i===0||st>2?1:9));
    }
    return best;
  }
  // has this bit of pane fallen out by stage st?
  function gone(x,y,id,st) {
    var c=h32(flo((x+y*0.4)/5),flo((y-x*0.3)/6),id)%100,d=99,i,dx,dy;
    for (i=0; i<=min(3,st); i++) { dx=x-IMP[i][0]; dy=y-IMP[i][1]; d=min(d,sqrt(dx*dx+dy*dy)); }
    if (st>=4) return x*x+y*y<45*45?c<97:c<60;
    return st>=1&&d<4+st*4+c*0.06;
  }
  function stoneGone(x,y,st) {
    var r=sqrt(x*x+y*y),a=atan2(y,x);
    if (st<4) return st===3&&r<9&&x>0;
    return r<27+sin(a*3+1)*6+(h32(flo(a*9),1,3)%9)||(a>-0.5&&a<0.35&&r<46);
  }
  // [dark, halo, moonlit] + tracery for one crack stage
  function glass(st) {
    var out=[],v,l,x,y,id,c,cr;
    for (v=0; v<4; v++) {
      l=lay(0.35,WY-52,WY+53,105,WX-52);
      for (y=-52; y<=52; y++) for (x=-52; x<=52; x++) {
        id=pane(x,y);
        if (v===3) {
          if (id||x*x+y*y>52*52||stoneGone(x,y,st)) continue;
          c=st&&crackDist(x,y,st)<0.8?7:pane(x,y-1)||pane(x-1,y)?3:2;
          px(l,WX+x,WY+y,c);
          continue;
        }
        if (!id||(st&&gone(x,y,id,st))) continue;
        c=TINT[id][v];
        if (id<4&&v<2&&h32(x>>2,y>>2,9)%9===0) c=TINT[id][v+1];
        cr=st?crackDist(x,y,st):9;
        if (cr<0.75) c=v===2?23:v?9:28; else if (cr<1.5&&v<2) c=1;
        px(l,WX+x,WY+y,c);
      }
      out.push(done(l));
    }
    return out;
  }
  function wall1() {
    var l=lay(0.35,-262,0),b,i,s,e;
    each(l,function (x,y) {
      var dx=x-WX,dy=y-WY,r=sqrt(dx*dx+dy*dy),row=flo(y/9),ox=mod(x+(row&1)*11+(h32(row,1,1)%5),22),a,v,id;
      if (r<=51.5) return 0;
      if (r<53) return 5;
      if (r<55) return dy<0||dx<-20?3:4;
      // voussoirs
      if (r<62) {
        a=atan2(dy,dx)/TAU*32; v=abs(a-rd(a))*r/5;
        return v<0.6?2:r<56||r>61?5:(h32(rd(a+0.5),1,7)%4?4:3);
      }
      if (r<63.5) return 1;
      // light spilling from the window onto the wall around it
      id=1.5+(1-cl((r-60)/60))*1.3-cl((-y-165)/60)*1.5-cl(abs(dx)/150-0.2);
      if (mod(y,9)===0||ox===0) return id>2.2?2:id>1?(dth(x,y,2)?2:1):1;
      v=h32(flo((x+(row&1)*11+(h32(row,1,1)%5))/22),row,3)%7;
      if (v===0) id+=0.5; else if (v===1) id-=0.4;
      return rampAt([1,2,3,4],id,x,y);
    });
    // the great arch over the window, on clustered shafts
    for (b=0; b<2; b++) {
      s=b?1:-1;
      for (i=0; i<4; i++) {
        var X=WX+s*(68+i*3),c=[5,3,4,2][i],y,px0=null;
        box(l,b?X:X-1,-120,2,120,c);
        // two arcs meeting in a point
        for (y=-120; y>-200; y--) {
          var rr=120+i*3,cx=WX-s*52,d=rr*rr-(y+120)*(y+120),xx;
          if (d<0) break;
          xx=rd(cx+s*sqrt(d));
          if ((xx-WX)*s<0) break;
          if (px0===null) px0=xx;
          line(l,px0,y,xx,y,c,2); px0=xx;
        }
      }
      box(l,WX+s*73-9,-122,18,3,5); box(l,WX+s*73-8,-119,16,1,2);
      // lancets either side, one of them broken
      for (e=0; e<3; e++) lancet(l,WX+s*(100+e*28),-34,82,e+b);
    }
    return done(l);
  }
  function lancet(l,x,y0,h,n) {
    for (var y=0; y<h; y++) {
      var w=y>h-16?rd(8*sqrt(1-pow((y-h+16)/16,2))*0.95):8,i,c;
      for (i=-w-2; i<=w+1; i++) {
        c=i<-w||i>=w?(i<0?4:3):i===-1||i===0||y%13===0?1
          :(abs(((i+20)%7)-3)+abs(y%13-6)>7)?26:h32(i>>2,y>>3,n)%5===0?27:26;
        if (n===1&&y>30&&y<58&&i>-w&&i<w&&rnd(i>>1,y>>2,4)<0.55) c=1;
        px(l,x+i,y0-y,c);
      }
    }
    box(l,x-11,y0+1,22,2,4);
  }
  function saint() {
    var l=lay(0.5,-152,-8),i,y;
    var LW=[-4,-93,-12,-106,-22,-124,-32,-137,-39,-141,-43,-131,-45,-114,-43,-98,-37,-82,-29,-68,-19,-58,-9,-58];
    var RW=[4,-93,11,-101,17,-110,16,-103,23,-106,20,-96,27,-95,19,-84,13,-72,8,-62];
    poly(l,LW,2,90); poly(l,RW,2,90);
    // the long feathers
    for (i=0; i<9; i++) poly(l,[-9-i*4,-62-i*6,-13-i*4,-50-i*7.4,-16-i*3.8,-66-i*6],2,90);
    each(l,function (x,y,v) {
      // distance below the leading edge
      var X=abs(x-90),e=-92-(X-6)*1.35,u;
      if (!v) return;
      u=X+(y+90)*0.13;
      if (y-e<12) return mod(flo(u)+flo((y-e)/4)*2,5)===0?2:3;
      if (X<13+(y+90)*0.1) return 1;
      return mod(flo(u),4)===0?1:mod(flo(u),4)===1&&y-e<26?3:2;
    });
    rim(l,0,0,-1,28,4,-152,-84); rim(l,0,-1,0,27,4,-152,-96); rim(l,0,1,0,27,4,-152,-84);
    poly(l,[-14,-8,-11,-44,-8,-60,-8,-72,-11,-82,-11,-90,-7,-95,-3,-97,-3,-102,0,-99,2,-103,3,-97,7,-95,11,-90,11,-82,8,-72,8,-60,11,-44,14,-8],4,90);
    rim(l,4,0,-1,28,4,-110,-88); rim(l,4,-1,0,6); rim(l,4,1,0,5);
    for (y=-68; y<-8; y++) for (i=-2; i<=2; i++) px(l,90+i*4+rd(sin(y*0.05+i)*1.4),y,i&1?2:5);
    // the mantle
    for (i=0; i<6; i++) { line(l,82,-90+i*3,90,-84+i*3,i&1?3:5); line(l,98,-90+i*3,90,-84+i*3,i&1?3:4); }
    // hands on the pommel
    box(l,84,-76,13,4,5); box(l,86,-77,9,1,6); box(l,88,-80,5,4,4);
    box(l,89,-72,2,42,6); box(l,91,-72,1,42,1); box(l,83,-69,14,2,5); box(l,83,-69,14,1,7);
    line(l,94,-96,98,-84,1); line(l,98,-84,95,-74,1);
    return done(l);
  }
  var CAND=[],FL=null;
  function steps1() {
    var l=lay(0.72,-60,-8),base,i,x,y,c,s,h,st=[[60,-14,6],[49,-20,6],[38,-26,6]];
    CAND.length=0;
    for (i=0; i<3; i++) {
      s=st[i];
      box(l,90-s[0],s[1]-s[2],s[0]*2,s[2]+7,3); box(l,90-s[0],s[1]-s[2],s[0]*2,1,6); box(l,90-s[0],s[1]-s[2]+1,s[0]*2,1,4);
      box(l,90-s[0],s[1],s[0]*2,1,1);
      for (x=90-s[0]+7; x<90+s[0]; x+=17) box(l,x+i*4,s[1]-4,1,4,2);
      box(l,79+i,s[1]-s[2],22-i*2,1,19); box(l,79+i,s[1]-s[2]+1,22-i*2,s[2]+(i?0:6),17);
      box(l,80+i,s[1]-s[2],1,s[2],25); box(l,99-i,s[1]-s[2],1,s[2],25);
      for (x=14; x<s[0]; x+=5+h32(x,i,2)%4) for (c=0; c<2; c++) {
        if (h32(x,i,c+5)%5===0) continue;
        h=2+h32(x,i,7+c)%5; y=s[1]-s[2]-h;
        CAND.push([c?90+x:89-x,y,h,h32(x,i,11+c)%7===0]);
      }
    }
    // the altar, its cloth torn
    box(l,68,-45,44,13,4); box(l,66,-47,48,3,6); box(l,66,-47,48,1,7); box(l,66,-44,48,1,2);
    for (x=74; x<106; x++) { h=7+h32(x>>1,1,1)%4; box(l,x,-47,1,h,17); px(l,x,-47,18); px(l,x,-47+h-1,24); }
    box(l,89,-45,2,5,25); box(l,87,-44,6,1,25);
    CAND.push([69,-53,6,false],[72,-51,4,false],[109,-52,5,false],[111,-50,3,true]);
    base=Pix.clone(l.img);
    // candlelight on the stone
    each(l,function (x,y,v) {
      var b=0,j,q,d;
      if (!v) return;
      for (j=0; j<CAND.length; j++) { q=CAND[j]; if (q[3]) continue; d=1-sqrt(pow((x-q[0])/9,2)+pow((y-q[1])/7,2)); if (d>0) b+=d; }
      b=min(2,b*1.3); c={ 1:[1,15,15],2:[2,15,14],3:[3,14,13],4:[4,14,13],6:[6,13,12],7:[7,12,11],17:[17,17,18] }[v];
      return c?rampAt(c,b,x,y):undefined;
    });
    for (i=0; i<CAND.length; i++) {
      c=CAND[i]; box(l,c[0]-1,c[1],3,c[2],11); box(l,c[0]+1,c[1],1,c[2],12); px(l,c[0]-1,c[1],10); px(l,c[0],c[1]-1,1);
      if (c[3]) box(l,c[0]-1,c[1],3,c[2],13);
    }
    return done(l);
  }
  function piers() {
    var l=lay(0.6,-262,-6),i,x,k,y;
    for (i=-2; i<=3; i++) {
      x=90+(i-0.5)*198;
      for (k=-13; k<13; k++) box(l,x+k,-262,1,262,[2,4,5,4,3,2,3,5,6,5,4,3,2,3,4,5,4,3,2,2,3,4,3,2,2,1][k+13]);
      for (y=-250; y<-10; y+=26) box(l,x-13,y+(h32(i,y,1)%3),26,1,2);
      box(l,x-16,-124,32,6,4); box(l,x-16,-124,32,1,6); box(l,x-15,-118,30,1,1);
      box(l,x-17,-20,34,14,4); box(l,x-17,-20,34,1,6); box(l,x-15,-26,30,6,3); box(l,x-15,-26,30,1,5);
    }
    each(l,function (x,y,v) { if (v&&y<-170&&dth(x,y,flo((-y-150)/22))) return max(1,v-2); });
    return done(l);
  }
  // moonlight through the tracery: slats that widen toward the floor
  function beams1() {
    var l=lay(0.5,-112,0);
    each(l,function (x,y) {
      var f=(y+112)/112,u=(x-90+f*46)/(34+f*14),s;
      if (abs(u)>1) return;
      s=sin(u*9+1)>0.1;
      return dth(x,y,s?(abs(u)<0.6&&f>0.25?2:1):0)?(f<0.5&&s?27:26):undefined;
    });
    return done(l);
  }
  function floor1() {
    var l=floorLay(52,-14,60);
    each(l,function (x,y) {
      var s=1+y/52,X=(x-90)/s,z=60/s,row=flo(z/7),c,e=0.55/s,u,v,r,ed=abs(X);
      // the carpet
      if (ed<15) {
        c=ed>12.4&&ed<13.6?24:z%9<e*2&&ed<12?16:ed>14.4?16:17;
        if (h32(rd(X),rd(z*1.5),6)%31===0) c=16;
      } else {
        u=X/19+(row&1)*0.5;
        c=z%7<e*1.4||mod(u,1)*19<e?1:h32(flo(u),row,8)%5===0?4:3;
        if (c>1&&z%7>7-e*1.6) c=5;
      }
      if (y>14&&dth(x,y,min(4,flo((y-8)/8)))) return c===17?16:c>3?2:1;
      // the window, lying on the floor
      u=X+42; v=(z-55)*1.6; r=sqrt(u*u+v*v);
      if (r<34&&(r>30||r<27&&abs(sin(atan2(v,u)*4))>0.3&&r>6)) c={ 3:26,4:26,5:27,17:18 }[c]||c;
      // warm at the foot of the steps
      if (y<-6&&c<6&&dth(x,y,y<-10?2:1)) c=ed<64?14:c;
      return c;
    });
    return done(l);
  }
  function build1() {
    var a={ gl:[] },i,l;
    a.sky=lay(0.1,-190,-40);
    each(a.sky,function (x,y) {
      var r=sqrt((x-90)*(x-90)+(y-WY)*(y-WY)),n;
      if (r<16) return r>14.6?8:h32(x>>2,y>>2,3)%5===0||(x-95)*(x-95)+(y-WY-4)*(y-WY-4)<26?9:10;
      n=fbm(x+100,y,320,40,14,3);
      return rampAt([2,26,27,28],(n-0.42)*4+cl(1-(r-16)/34)*2,x,y);
    });
    done(a.sky);
    a.wall=wall1(); a.saint=saint(); a.steps=steps1(); a.piers=piers(); a.beam=beams1(); a.floor=floor1();
    a.chain=lay(0.62,-262,-78,11,0);
    chain(a.chain,5,-262,-90); stamp(a.chain,Pix.parse(['...6...','..5.6..','.5...6.','.55o66.','5544556','5444456','.54445.','..545..','...4...']),2,-90); done(a.chain);
    // the near pews and one candelabrum, out of focus: pure silhouette
    a.fg=lay(1.4,-30,62);
    for (i=-3; i<=3; i++) {
      var x=90+i*112+(i>0?18:-18); if (!i) continue;
      poly(a.fg,[-30,62,-30,26,-26,22,-22,26,-20,30,22,31,24,27,28,24,31,28,31,62],1,x);
    }
    rim(a.fg,0,0,-1,3); done(a.fg);
    if (!FL) {
      FL=[];
      [['..l..','.lml.','.lnl.','.kmk.','..k..'],['.l...','.lml.','.lnl.','.kmk.','..k..'],['...l.','..ml.','.lnl.','.kml.','..k..'],
       ['....o....','..o.o.o..','.o.o.o.o.','..o.l.o..','o.o...o.o','..o.l.o..','.o.o.o.o.','..o.o.o..','....o....']].forEach(function (q) { FL.push(Pix.toCanvas(Pix.parse(q))); });
    }
    return (A1=a);
  }
  // draws only the part of a glass layer that a disc of moonlight covers
  function moonRows(g,l,cx,fy,mx,my,r) {
    var x0=rd(l.ox-cx*l.p),i,h,a,b;
    for (i=-r; i<=r; i++) {
      h=sqrt(r*r-i*i); a=max(0,rd(mx-h)-x0); b=min(l.w,rd(mx+h)-x0);
      if (b>a&&my+i>=l.oy&&my+i<l.oy+l.h) g.drawImage(l.cv,a,my+i-l.oy,b-a,1,x0+a,fy+my+i,b-a,1);
    }
  }
  function draw1(g,t,cx,fy,o) {
    var a=A1||build1(),st=o.k>=0.97?4:o.k>0?1+min(2,flo(o.k*3)):0,gl=a.gl[st]||(a.gl[st]=glass(st)),i,c,x,f,sway;
    put(g,a.sky,cx,fy);
    put(g,gl[0],cx,fy);
    moonRows(g,gl[1],cx,fy,90-cx*0.1,WY,36);
    moonRows(g,gl[2],cx,fy,90-cx*0.1,WY,20);
    if (st===4) rainSheet(g,0,t,cx*0.2,90-cx*0.35-48,fy+WY-48,96,96);
    put(g,a.wall,cx,fy);
    put(g,gl[3],cx,fy);
    put(g,a.beam,cx,fy);
    put(g,a.saint,cx,fy);
    for (i=0; i<4; i++) {
      sway=rd(sin(t*(st===4?2.1:0.7)+i*1.9)*(st===4?2.4:0.9));
      g.drawImage(a.chain.cv,rd(CHX[i]-cx*0.62)+sway,fy-262-CHY[i]);
    }
    shear(g,a.floor,cx,fy);
    put(g,a.steps,cx,fy);
    for (i=0; i<CAND.length; i++) {
      c=CAND[i]; if (c[3]||(st===4&&i%3)) continue;
      f=h32(i,flo(t*7+i*0.37),5)%3; x=rd(c[0]-cx*0.72+a.steps.ox)-a.steps.ox;
      if (f||i&1) g.drawImage(FL[3],x-4,fy+c[1]-7);
      g.drawImage(FL[f],x-2-(st===4?1:0),fy+c[1]-5);
    }
    put(g,a.piers,cx,fy);
    // dust in the beams, falling so slowly it seems held
    for (i=0; i<26; i++) {
      f=((i*0.618+t*(0.012+(i%5)*0.004))%1);
      x=90-cx*0.5-f*46+(((i*0.377)%1)*2-1)*(30+f*16)+sin(t*0.5+i)*2;
      dot(g,i%3?27:28,x,fy-108+f*100,1);
    }
    // glass, falling
    if (o.k>0) for (i=0; i<8+st*6; i++) {
      f=(i*0.381+t*(0.55+(i%4)*0.12))%1; if ((i*7+flo(t*0.6+i*0.381))%5>st) continue;
      x=90-cx*0.45+((i*0.618)%1-0.5)*84+f*(i%5-2)*9;
      dot(g,SHARD[(i+flo(t*9))&3],x,fy+WY-20+f*f*128,1,1+(i&1));
    }
  }
  function front1(g,t,cx,fy,o) {
    put(g,A1.fg,cx,fy);
    if (o.k>=0.97) rainSheet(g,0,t,cx*1.2,o.left,o.top,o.w,o.bottom-o.top);
    for (var i=0; i<12; i++) dot(g,i&1?6:7,mod(i*37-cx*1.2+sin(t*0.4+i)*6,o.w+20)+o.left-10,fy-150+((i*53+t*(3+i%5))%190),1);
  }

  // ==============================================================================================
  // 2. THE ROOF. The world falls away behind the ridge.
  // ==============================================================================================
  var A2=null,CW=320,RT=96,rainCv=null;
  // Tiling sheets of slanted rain: 0 far and thin, 1 near and heavy, 2 mid
  function buildRain() {
    rainCv=[];
    // count, length, body, head
    [[26,6,26,27],[15,11,6,8],[16,9,5,7]].forEach(function (q,k) {
      var m=Pix.make(RT,RT),i,j,x,y,n;
      for (i=0; i<q[0]; i++) {
        x=h32(i,1,40+k)%RT; y=h32(i,2,40+k)%RT; n=q[1]+h32(i,3,k)%q[1];
        for (j=0; j<n; j++) m.d[mod(y+j,RT)*RT+mod(x-flo(j*0.75),RT)]=q[j>n*0.7?3:2];
      }
      rainCv.push(Pix.toCanvas(m));
    });
  }
  // Moves along its own slant (three across for four down), so the streaks travel, not slide.
  function rainSheet(g,k,t,off,x0,y0,w,h) {
    if (!rainCv) buildRain();
    var v=SPD[k]*t,dx=mod(flo(-v*0.75-off),RT),dy=mod(flo(v),RT),x,y,X,Y,ww,hh;
    x0=rd(x0); y0=rd(y0); w=rd(w); h=rd(h);
    for (Y=y0; Y<y0+h; Y+=hh) {
      y=mod(Y-dy,RT); hh=min(RT-y,y0+h-Y);
      for (X=x0; X<x0+w; X+=ww) { x=mod(X-dx,RT); ww=min(RT-x,x0+w-X); g.drawImage(rainCv[k],x,y,ww,hh,X,Y,ww,hh); }
    }
  }
  // One band of cloud, tileable. Lit variants burn from the inside: the thin parts open first.
  function cloud(y0,y1,cw,ch,seed,cut,ramp,lit) {
    var a=lay(0,y0,y1,CW,0),b=lay(0,y0,y1,CW,0),c=lay(0,y0,y1,CW,0),h=y1-y0;
    each(a,function (x,y) {
      var f=(y-y0)/h,n=fbm(x+y*0.5,y,CW,cw,ch,seed),up=fbm(x+y*0.5,y-5,CW,cw,ch,seed),v,e=cut-(cut?sin(f*Math.PI)*0.2:0);
      if (cut&&(n<e||f<0.04&&dth(x,y,2))) return;
      v=(n-up)*9+(n-0.5)*3+1.2+(cut?f*0.6:f*f*2.6);
      px(b,x,y,rampAt(lit,v+0.2,x,y));
      px(c,x,y,rampAt(lit,v+1.4+(0.62-n)*3,x,y));
      return rampAt(ramp,v,x,y);
    });
    return [done(a),done(b),done(c)];
  }
  function strip(g,set,lv,off,fy,x0,w) {
    var l=set[lv],x=flo(x0-mod(flo(off)+x0,CW));
    for (; x<x0+w; x+=CW) g.drawImage(l.cv,x,fy+l.oy);
  }
  // The storm, lit from inside: the flash is a ragged ball of light in the cloud, brighter at its heart.
  function sky2(g,set,lv,off,fy,o,mx,f) {
    var i,n,r,w,l,a,b,X,s0=mod(flo(off),CW);
    strip(g,set,0,off,fy,o.left,o.w);
    for (n=1; n<=lv; n++) {
      l=set[n]; r=(n===1?120:62)*(0.55+f*0.45);
      for (i=-r|0; i<r; i+=2) {
        if (i-112<l.oy||i-111>=l.oy+l.h) continue;
        w=sqrt(r*r-i*i)*(1.2+sin(i*0.11+n)*0.22+sin(i*0.27)*0.1)+h32(i>>1,n,3)%9; a=max(o.left,rd(mx-w)); b=min(o.left+o.w,rd(mx+w));
        for (; a<b; a+=w) { X=mod(a+s0,CW); w=min(b-a,CW-X); g.drawImage(l.cv,X,i-112-l.oy,w,2,a,fy+i-112,w,2); }
      }
    }
  }
  // a crocketed spire, leaning
  function spire(l,x,y0,h,w,lean,c,hi) {
    var y,f,W,X;
    for (y=0; y<h; y++) {
      f=y/h; W=w*(1-f); X=x+lean*f*f;
      line(l,rd(X-W),y0-y,rd(X+W),y0-y,c);
      px(l,X-W,y0-y,hi); if (W>3) { px(l,X,y0-y,1); if (y%9<5) px(l,X-W*0.5,y0-y,1); }
      if (y%11===0&&f<0.93) { box(l,rd(X-W)-2,y0-y-1,3,2,c); px(l,X-W-2,y0-y-2,hi); box(l,rd(X+W),y0-y-1,3,2,c); }
    }
  }
  function towers(lit) {
    var l=lay(0.34,-190,20),hi=lit?9:4,m=2,y,i;
    // the bell tower, far off, its lantern still burning
    box(l,16,-92,34,112,m); box(l,13,-94,40,3,m); box(l,13,-95,40,1,hi); box(l,14,-58,38,2,m); box(l,14,-59,38,1,hi);
    for (i=0; i<2; i++) { box(l,20+i*14,-88,11,26,1); box(l,21+i*14,-90,9,2,1); }
    poly(l,[27,-66,28,-76,31,-82,33,-84,35,-82,38,-76,39,-66],lit?6:5); box(l,32,-66,2,3,24); px(l,30,-78,7);
    spire(l,33,-95,46,15,0,m,hi); for (i=0; i<4; i++) spire(l,15+i*12,-95,14,2.6,0,m,hi);
    for (y=-50; y<18; y+=14) { box(l,24,y,4,9,1); box(l,38,y,4,9,1); }
    box(l,24,-36,4,9,21); box(l,25,-34,2,6,22);
    box(l,16,-92,1,112,hi); l.ox+=34;
    return done(l);
  }
  // the near spire: enormous, cracked, tipping away from the fight
  function leaning(lit) {
    var l=lay(0.55,-214,26),hi=lit?10:5,m=1,y,i;
    box(l,132,-76,40,102,m); spire(l,152,-76,126,19,17,m,hi);
    spire(l,134,-72,44,5,3,m,hi); spire(l,171,-72,38,5,3,m,hi);
    box(l,129,-78,46,4,m); box(l,129,-79,46,1,hi);
    poly(l,[143,-18,143,-52,147,-61,152,-66,157,-61,161,-52,161,-18],3); box(l,151,-62,2,44,m); box(l,143,-40,18,2,m);
    box(l,132,-76,1,100,hi); box(l,133,-76,1,100,lit?7:4);
    for (y=-70; y<20; y+=8) for (i=0; i<40; i++) if ((i+y*3)%13&&h32(i>>2,y,1)%3) { if (at(l,132+i,y)===m) px(l,132+i,y,3); }
    // the crack that will bring it down
    line(l,158,-120,153,-108,4,2); line(l,153,-108,161,-100,4,2); line(l,161,-100,157,-90,4,1);
    return done(l);
  }
  // far below: hills, then roofs, a few windows
  function town(lit) {
    var l=lay(0.16,-50,24),i,x,y,w,h,c;
    each(l,function (x,y) { var e=-40+sin(x*0.035)*5+sin(x*0.09+1)*2; return y<e?undefined:y<e+1?(lit?6:3):rampAt(lit?[4,3,2]:[2,2,1],(y-e)/20,x,y); });
    for (i=0; i<90; i++) {
      x=l.ox+h32(i,1,1)%l.w; y=-32+flo(i/90*34); w=4+(i/14|0)+h32(i,2,1)%4; h=3+(i/30|0);
      c=i%3?2:3;
      poly(l,[x-w/2-1,y,x,y-h-1,x+w/2+1,y],lit?4:c); line(l,x-w/2-1,y,x,y-h-1,lit?7:c+1); box(l,x-(w>>1),y,w,h,1);
      if (h32(i,3,1)%3===0) px(l,x,y+1,h32(i,4,1)%3?25:21);
    }
    return done(l);
  }
  var GARG=[-10,2,-12,-8,-10,-18,-16,-33,-6,-25,-2,-29,0,-39,4,-34,9,-35,14,-31,20,-29,15,-27,18,-24,12,-23,9,-20,11,-14,18,-10,17,2,12,2,11,-6,5,-3,8,2];
  function gargoyles() {
    var l=lay(0.86,-46,16),i,q,k,X;
    for (i=0; i<4; i++) {
      X=[-104,7,176,292][i]; q=GARG.slice(); if (i>1) for (k=0; k<q.length; k+=2) q[k]=-q[k];
      poly(l,q,1,X); box(l,X-9,2,20,14,1);
    }
    rim(l,0,0,-1,5); rim(l,0,-1,0,5);
    for (i=0; i<4; i++) px(l,[-104,7,176,292][i]+(i>1?-10:10),-31,19);
    return done(l);
  }
  function floor2() {
    var l=floorLay(96,-3,60),HX=6;
    each(l,function (x,y) {
      var s=1+y/96,X=(x-90)/s,k,row,u,v,id,c,hx,hy,r,a,y0;
      // ridge stones
      if (y<0) return y===-3?(h32(flo(X/9),4,1)%4?6:undefined):mod(X,9)<1?2:y===-2?5:4;
      if (y<2) return 1;
      k=pow((y-2)/58,0.8)*9; row=flo(k); v=k-row; y0=pow(row/9,1/0.8)*58+2;
      u=X/11+(row&1)*0.5; id=flo(u); u-=id;
      hx=(X-HX)/29; hy=(y-24)/14; r=hx*hx+hy*hy; a=atan2(hy,hx); r+=(h32(flo(a*5),1,2)%5)*0.06-0.06+sin(a*3+1)*0.1;
      // the hole we came up through: the window's light, far below
      if (r<1) {
        if (r>0.86) return 1;
        // rafters, then candles a long way down
        u=X-HX+(y-24)*0.7; v=X-HX-(y-24)*1.9;
        if (abs(u+11)<1.3||abs(u-13)<1.3||abs(v-4)<1.2&&r>0.2) return 1;
        c=h32(rd(X/3),y>>1,9); if (y>21&&rd(X)%3===0&&c%9===0) return y&1?21:22;
        return rampAt([15,15,24,25],(1-r)*2.2+(y-24)*0.09,x,y);
      }
      // a slate missing: laths
      if (h32(id,row,12)%11===0) return v<0.3?1:15;
      c=h32(id,row,13)%6; c=c===0?5:c<3?3:4;
      if (u<0.09) return 1;
      if (y-y0<1) return 1;
      if (y-y0<2&&c>3) c=c+1;
      if (v>0.82) c=2;
      // running water
      if (h32(id,row,14)%7===0&&v>0.3&&v<0.5) c=27;
      if (r<1.9&&dth(x,y,flo((1.95-r)*4))) c=c>3?24:14;
      if (y>16&&dth(x,y,min(4,flo((y-8)/9)))) return c===14||c===24?15:c>3?2:1;
      return c;
    });
    return done(l);
  }
  function build2() {
    var a={},i,x;
    a.c0=J('2c0',function () { return cloud(-262,-30,80,46,11,0,[2,3,4,5,7,8],[4,29,30,7,8,9]); },true);
    a.c1=J('2c1',function () { return cloud(-262,-92,64,30,23,0.5,[1,2,3,29,5],[2,4,29,8,10]); },true);
    a.c2=J('2c2',function () { return cloud(-150,-52,80,14,37,0.66,[2,3,4,5],[4,29,30,8]); },true);
    [0,1].forEach(function (n) { (a.tow=a.tow||[])[n]=J('2t'+n,function () { return towers(n); }); (a.lean=a.lean||[])[n]=J('2l'+n,function () { return leaning(n); }); (a.town=a.town||[])[n]=J('2w'+n,function () { return town(n); }); });
    a.garg=J('2g',gargoyles); a.floor=J('2f',floor2,true);
    a.bolt=[0,1,2].map(function (n) {
      var l=lay(0,-230,-30,90,0),x=45,y=-230,X,Y,bx,by,j;
      while (y<-34) { X=x+(rnd(n,y,1)-0.5)*22; Y=y+5+rnd(n,y,2)*12; line(l,x+1,y,X+1,Y,28,2); line(l,x,y,X,Y,23,2);
        if (rnd(n,y,3)<0.4) { bx=X; by=Y; for (j=0; j<4; j++) { line(l,bx,by,bx+(n-1||1)*6,by+7,j<2?9:28); bx+=(n-1||1)*6; by+=7; } }
        x=X; y=Y; }
      return done(l);
    });
    a.fg=lay(1.45,-70,62);
    for (i=-2; i<=2; i++) { if (!i) continue; x=90+i*150-(i>0?42:-42); spire(a.fg,x,62,74-(i&1)*12,10,i*2,1,4); box(a.fg,x-12,34,24,28,1); }
    done(a.fg);
    return (A2=a);
  }
  function draw2(g,t,cx,fy,o) {
    var a=A2||build2(),f=o.flash,lv=f>0.55?2:f>0.18?1:0,L=lv?1:0,i,x,y,n,u;
    // where the lightning is
    n=flo(t*0.7)%3; x=BOLTX[n]-cx*0.08;
    sky2(g,a.c0,lv,cx*0.05+t*9,fy,o,x,f);
    sky2(g,a.c1,lv,cx*0.1+t*38,fy,o,x,f);
    if (f>0.7) g.drawImage(a.bolt[n].cv,rd(x-45),fy-230);
    sky2(g,a.c2,lv,cx*0.2+t*80,fy,o,x,f);
    put(g,a.town[L],cx,fy);
    put(g,a.tow[L],cx+280,fy+30); put(g,a.tow[L],cx-410,fy+22); put(g,a.tow[L],cx,fy);
    rainSheet(g,0,t,cx*0.4,o.left,o.top,o.w,o.bottom-o.top);
    put(g,a.lean[L],cx,fy);
    // a torn banner on the leaning spire, cracking in the wind
    x=rd(162-cx*0.55); y=fy-172;
    for (i=0; i<30; i++) {
      u=sin(t*13-i*0.42)*(0.4+i*0.06); n=8-(i/6|0)-(i>24?h32(i,flo(t*9),1)%3:0);
      if (n>0) { dot(g,cos(t*13-i*0.42)>0?17:16,x-i,y+u+i*0.28,1,n); if (L) dot(g,19,x-i,y+u+i*0.28,1); }
    }
    rainSheet(g,2,t,cx*0.7,o.left,o.top,o.w,o.bottom-o.top);
    put(g,a.garg,cx,fy);
    shear(g,a.floor,cx,fy);
    if (L) for (i=0; i<9; i++) dot(g,9,mod(i*27-cx,220)-10,fy-3,9);
    // rain breaking on the slates
    for (i=0; i<16; i++) {
      n=flo(t*11+i*0.7); y=2+h32(i,n,1)%40; x=h32(i,n,2)%190-5;
      if (h32(i,n,3)&1) { dot(g,7,x-1,fy+y-1,1); dot(g,28,x+1,fy+y-2,1); } else dot(g,28,x,fy+y,2);
    }
    // sparks and soot, sucked up out of the hole
    for (i=0; i<14; i++) {
      u=(i*0.29+t*(0.5+(i%4)*0.13))%1;
      dot(g,u<0.3?22:u<0.6?20:24,96-cx*1.25+(i%7-3)*6-u*u*60,fy+24-u*52,1);
    }
  }
  function front2(g,t,cx,fy,o) {
    put(g,A2.fg,cx,fy);
    rainSheet(g,1,t,cx*1.3,o.left,o.top,o.w,o.bottom-o.top);
    // spray torn off the ridge
    for (var i=0; i<5; i++) {
      var u=(i*0.37+t*1.5)%1,x=mod(i*61-cx,230)-u*90+40;
      dot(g,6,x,fy-3-u*7-i%3,7-(u*4|0)); dot(g,5,x+9,fy-5-u*9,4);
    }
  }

  // ==============================================================================================
  // 3. BEHIND THE SCREEN. The victory screen, cut in half, hanging like scenery.
  // ==============================================================================================
  // the cut: y = SY + (x - SX) * SLOPE, at the screen's parallax
  var A3=null,SLOPE=-0.42,SX=90,SY=-96;
  // the game's own ending, 176 x 118
  function screenImg() {
    var m=Pix.make(176,118),i,t;
    Pix.fill(m,0,0,176,118,24); Pix.fill(m,1,1,174,116,25); Pix.fill(m,1,1,174,1,21); Pix.fill(m,5,5,166,108,24); Pix.fill(m,6,6,164,106,3);
    for (i=0; i<106; i++) for (t=6; t<170; t++) if (dth(t,i,i<40?0:i<70?1:2)) m.d[(i+6)*176+t]=2;
    for (i=0; i<4; i++) { Pix.fill(m,i&1?165:2,i>1?107:2,9,9,21); Pix.fill(m,i&1?167:4,i>1?109:4,5,5,24); }
    t=textImg('IT IS',5,10); Pix.blit(m,Pix.solid(t,1),90-(t.w>>1),19); Pix.blit(m,t,88-(t.w>>1),16);
    t=textImg('OVER',5,10); Pix.blit(m,Pix.solid(t,1),90-(t.w>>1),62); Pix.blit(m,t,88-(t.w>>1),59);
    Pix.fill(m,18,55,140,1,18);
    return m;
  }
  // Paint a rotated image (nearest), keeping only one side of a line through its own space.
  function paste(l,m,cx,cy,ang,side,scale) {
    var c=cos(ang),s=sin(ang),r=ceil(sqrt(m.w*m.w+m.h*m.h)/2*(scale||1)),x,y,u,v,k,e;
    for (y=-r; y<=r; y++) for (x=-r; x<=r; x++) {
      u=(x*c+y*s)/(scale||1)+m.w/2; v=(-x*s+y*c)/(scale||1)+m.h/2;
      if (u<0||v<0||u>=m.w||v>=m.h) continue;
      k=m.d[(v|0)*m.w+(u|0)]; if (!k) continue;
      if (side) { e=((v-m.h/2)-(u-m.w/2)*SLOPE)*side; if (e<0) continue; if (e<1.2) k=23; else if (e<2.6&&k<10) k=25; }
      px(l,cx+x,cy+y,k);
    }
  }
  var DIM={ 1:1,2:1,3:2,4:2,5:2,6:3,7:3,8:4,9:4,10:5,11:5,12:4,14:2,15:1,16:1,17:16,18:16,19:17,20:14,21:14,22:13,23:6,24:15,25:14,26:2,27:26,28:26,29:2,30:29 };
  // the reflection of a layer in the black glass floor, squashed and combed
  function mirror(l,depth) {
    var o=lay(l.p,0,depth,l.w,l.ox);
    each(o,function (x,y) { var c=at(l,x,-4-flo(y*2.1)); return c&&(y&1||dth(x,y>>1,3-(y>>4)))?DIM[c]||1:undefined; });
    return done(o);
  }
  // a health bar, snapped
  function hudBar() {
    var m=Pix.make(108,18),i;
    Pix.fill(m,0,0,108,18,1); Pix.fill(m,1,1,106,16,5); Pix.fill(m,3,3,102,12,3);
    for (i=0; i<8; i++) if (i<5) { Pix.fill(m,4+i*13,4,11,10,18); Pix.fill(m,4+i*13,4,11,3,19); Pix.fill(m,4+i*13,12,11,2,17); } else Pix.fill(m,4+i*13,4,11,10,2);
    for (i=0; i<18; i++) Pix.fill(m,96+(h32(i>>1,1,1)%8),i,20,1,0);
    return m;
  }
  function hudButton(k) {
    var m=Pix.make(52,58),im=R.Art.spriteImg&&R.Art.spriteImg('icon_'+k+'_big'),t=textImg({ S:'STRIKE',G:'GUARD',F:'FEINT' }[k],1,10);
    Pix.fill(m,0,0,52,58,24); Pix.fill(m,0,0,50,56,25); Pix.fill(m,0,0,50,1,21); Pix.fill(m,3,3,46,52,1); Pix.fill(m,4,4,44,50,4);
    if (im) Pix.blit(m,im,16,12); Pix.blit(m,t,26-(t.w>>1),39); Pix.fill(m,8,50,36,1,R.Pal.move[k][1]);
    for (var i=0; i<24; i++) Pix.fill(m,0,i,(k==='G'?24-i:0)+(h32(i>>1,k==='S'?1:2,3)%3&&k==='G'?2:0),1,0);
    return m;
  }
  function hudDiamond(on) {
    var m=Pix.make(25,25),x,y,d;
    for (y=0; y<25; y++) for (x=0; x<25; x++) { d=abs(x-12)+abs(y-12); if (d<13) m.d[y*25+x]=d>11?1:d>8?25:on?(d<3?23:x+y<24?22:21):2; }
    return m;
  }
  var ROT=16;
  // [kind, world x, y, parallax, turn seconds per step (0 = rock), dim]
  var BITS=[
    ['bar',30,-150,0.3,0,1],['F',-66,-92,0.36,1.5,1],['d1',122,-160,0.3,0.7,1],['V',214,-120,0.3,2,1],['R',-20,-52,0.3,1.8,1],
    ['S',-40,-112,0.82,1.9,0],['G',222,-98,0.82,-1.7,0],['bar',196,-164,0.74,0,0],['d1',12,-152,0.74,0.9,0],['d0',171,-70,0.74,-0.8,0],['d1',-74,-60,0.74,1.1,0],['F',292,-120,0.82,1.6,0]
  ];
  function build3() {
    var a={ b:[] },m=J('3m',screenImg),src={},l,hi,lo,i,k,q,L,n,x,y;
    lo=J('3s0',function () { L=lay(0.55,-262,0); paste(L,m,86,-82,-0.035,1); return L; }); hi=J('3s1',function () { L=lay(0.55,-262,0); paste(L,m,97,-106,0.052,-1); return L; });
    q=J('3s',function () {
    [[32,0.9],[160,1]].forEach(function (r) { for (y=-262; y<-100; y++) { x=r[0]+rd(sin((y+262)*0.012)*r[1]); if (at(hi,x,y)) break; px(hi,x,y,13); px(hi,x+1,y,y%3?14:15); } });
    // struts: the lower half is propped up from behind like a stage flat
    line(lo,24,-26,14,0,14,2); line(lo,150,-30,162,0,14,2); box(lo,6,-3,20,3,15); box(lo,152,-3,20,3,15);
    each(lo,function (x,y,v) { if (v&&y>-46&&dth(x,y,min(4,flo((y+50)/5)))) return v>9?DIM[v]:v>2&&v<9?2:v; });
    return [mirror(lo,60),done(hi),done(lo)]; });
    a.loR=q[0]; a.hi=q[1]; a.lo=q[2];
    // the back wall of the theatre: letters the size of houses, and the raw grid of the display
    a.far=J('3f',function () {
    l=lay(0.16,-262,0); q=textImg('RIVAL',11,2);
    each(l,function (x,y) { return mod(x,12)===0&&mod(y,12)===0?3:undefined; });
    stamp(l,q,-70,-190);
    n=Pix.clone(l.img); for (i=0; i<l.h; i++) if (i>100&&i<112) for (k=0; k<l.w; k++) l.img.d[i*l.w+k]=Pix.get(n,k-9,i); return done(l); },true);
    src.bar=hudBar(); src.S=hudButton('S'); src.G=hudButton('G'); src.F=hudButton('F'); src.d1=hudDiamond(1); src.d0=hudDiamond(0);
    src.V=textImg('V',5,10); src.R=textImg('R',6,10);
    a.rot={};
    BITS.forEach(function (b) {
      var key=b[0]+b[5]; if (a.rot[key]) return;
      var s=b[5]?Pix.remapped(src[b[0]],DIM):src[b[0]],r=ceil(sqrt(s.w*s.w+s.h*s.h)/2)+1,set=[];
      for (k=0; k<ROT; k++) set.push(J('3r'+key+k,function () { L=lay(0,-r,r,r*2,-r); paste(L,s,0,0,k/ROT*TAU,0); return done(L); }));
      a.rot[key]={ r:r,f:set };
    });
    a.floor=J('3g',function () {
    l=floorLay(64,0,60);
    each(l,function (x,y) {
      var s=1+y/64,X=(x-90)/s,z=60/s;
      if (y===0) return 5; if (y===1) return 2;
      if (mod(X,34)<0.7/s||z%13<0.5/s) return y<34?3:2;
      return;
    });
    return done(l); },true);
    // cables in the near dark, and the corner of a frame that fell
    l=lay(1.35,-262,62); a.fg=l;
    [[-60,90,7],[-6,60,-5],[4,140,4],[176,110,-6],[250,150,6]].forEach(function (r) {
      for (y=-262; y<-262+r[1]+80; y++) { x=r[0]+rd(sin((y+262)/70)*r[2]); box(l,x,y,2,1,1); if (y%4===0) px(l,x,y,3); }
      px(l,x-1,y,24); px(l,x+2,y,25); px(l,x,y+1,24);
    });
    [[-92,0.5],[8,0.42],[196,-0.5],[290,0.3]].forEach(function (r) { q=Pix.make(70,60); Pix.fill(q,0,0,70,60,1); Pix.fill(q,9,9,61,51,0); paste(l,q,r[0],46,r[1],0); });
    rim(l,1,0,-1,24,3,8,62); done(l);
    return (A3=a);
  }
  function bitAt(b,i,t) { return b[4]?mod(flo(t/abs(b[4]))*(b[4]<0?-1:1)+i*3,ROT):mod(rd(sin(flo(t*1.2)*0.4+i)*1.4)+(i>5?2:15),ROT); }
  // the cut in the world. w = half width in px
  function seam(g,t,cx,fy,w,o) {
    var y,x,ex=-cx*0.55+SX,i,a,hot=w*2.4,fl;
    // y = SY + (x - ex) * SLOPE  ->  x
    for (y=-240; y<0; y++) {
      x=ex+(y-SY)/SLOPE; if (x<o.left-30||x>o.left+o.w+30) continue;
      fl=h32(y,flo(t*8),1)%3-1;
      if (w>0.8) { g.fillStyle=P[25]; a=x-hot*1.9-4-fl; g.fillRect(rd(a)+((y&1)?0:1),fy+y,1,1); g.fillRect(rd(x+hot*1.9+4+fl),fy+y,1,1); }
      g.fillStyle=P[21]; g.fillRect(rd(x-hot-1),fy+y,ceil(hot*2+2),1);
      g.fillStyle=P[23]; g.fillRect(rd(x-hot*0.8),fy+y,ceil(hot*1.6),1);
    }
    // motes of light bleeding out of it
    for (i=0; i<10; i++) {
      a=(i*0.27+t*0.25)%1; x=o.left+mod(i*47+13,o.w);
      dot(g,a<0.4?23:21,x,fy+SY+(x-ex)*SLOPE-a*18*(i&1?1:-0.6),1);
    }
  }
  function draw3(g,t,cx,fy,o) {
    var a=A3||build3(),i,b,x,y,f,r,n,bob,w=0.35+o.k*2.6;
    put(g,a.far,cx,fy);
    for (n=0; n<2; n++) {
      for (i=0; i<BITS.length; i++) {
        b=BITS[i]; if ((b[5]?0:1)!==n) continue;
        r=a.rot[b[0]+b[5]]; bob=sin(t*0.35+i*2.1)*4;
        x=b[1]-cx*b[3]; y=fy+b[2]+bob; f=r.f[bitAt(b,i,t)];
        if (n&&i>5&&i!==8&&i!==9&&i!==10) { dot(g,14,x-1,fy-262,1,262+b[2]+bob); dot(g,13,x,fy-262,1,262+b[2]+bob); }
        g.drawImage(f.cv,rd(x)-r.r,rd(y)-r.r);
      }
      if (n===0) {
        x=rd(sin(flo(t*2)*0.35)*1.4);
        seam(g,t,cx,fy,w,o);
        put(g,a.lo,cx,fy);
        g.drawImage(a.hi.cv,rd(a.hi.ox-cx*0.55)+x+rd(o.k*12-7),fy+a.hi.oy+rd(11-o.k*18));
      }
    }
    dot(g,1,o.left,fy,o.w,o.bottom-fy);
    put(g,a.loR,cx,fy);
    // the seam in the floor: a broken smear of light under the far end
    x=90-cx*0.55+(0-SY)/SLOPE;
    for (i=4; i<44; i+=2) { y=-i*2.1; n=90-cx*0.55+(y-SY)/SLOPE; r=2+w*2+(h32(i,flo(t*5),1)%3); dot(g,i<20?25:24,n-r,fy+i,r*2); if (w>1) dot(g,21,n-r/2,fy+i,r); }
    shear(g,a.floor,cx,fy);
    // ash, rising
    for (i=0; i<26; i++) {
      y=(i*0.618+t*(0.03+(i%5)*0.012))%1;
      dot(g,ASH[i&3],mod(i*41-cx*0.6+sin(t*0.7+i)*5,o.w+12)+o.left-6,fy+2-y*190,1);
    }
  }
  function front3(g,t,cx,fy,o) {
    put(g,A3.fg,cx,fy);
    for (var i=0; i<14; i++) {
      var y=(i*0.618+t*(0.07+(i%4)*0.03))%1;
      dot(g,i%4?8:21,mod(i*53-cx*1.3+sin(t*0.9+i*2)*8,o.w+20)+o.left-10,fy+44-y*210,1+(i%3===0),1+(i%5===0));
    }
  }

  // ==============================================================================================
  // 4. THE STILL WATER.
  // ==============================================================================================
  // horizon row, moon centre and radius, stages from night to dawn
  var A4=null,HZ=-44,MY=-72,MR=38,ST=6;
  //          high sky ......................... horizon
  var SKY=[
    [1,1,2,2,26,26,27],[1,1,2,2,26,27,27],[1,1,2,2,29,29,7],
    [1,2,2,16,29,17,19],[1,16,16,17,17,18,19],[16,16,17,17,18,19,20]
  ];
  //          moon light, mid, crater, limb
  var MOON=[[10,9,8,28],[10,9,8,28],[10,11,8,12],[22,11,12,21],[22,21,20,20],[23,22,21,20]];
  //          figures: far, mid, near, rim on the near ones; reflection
  var SOUL=[[26,26,2,28,26],[26,26,2,28,26],[3,3,2,9,2],[29,16,2,20,16],[16,16,1,21,16],[17,16,1,22,16]];
  // water glints (light, mid), ripple dark, for the current stage
  var GLINT=[[28,27,2],[28,27,2],[28,29,2],[20,30,16],[20,18,16],[21,19,16]],W4=GLINT[0];
  var WET={ 1:1,2:1,26:2,27:26,28:27,29:2,30:29,8:7,9:8,10:8,11:12,12:13,16:1,17:16,18:17,19:18,20:18,21:20,22:21,23:21 };
  function sky4(s) {
    var l=lay(0.06,-262,HZ+1),m=lay(0.06,HZ,94),r=SKY[s],q=MOON[s];
    each(l,function (x,y) {
      var dx=x-90,dy=y-MY,d=sqrt(dx*dx+dy*dy),f=(y+215)/(215+HZ),v,n,c;
      if (d<=MR) {
        n=fbm(x+120,y*1.2,320,26.6667,24,71)+(dx*-0.3+dy*-0.5)/MR*0.12;
        c=d>MR-1.2&&dx+dy>-8?q[3]:n<0.4?q[2]:n<0.47?(dth(x,y,2)?q[2]:q[1]):n<0.56?q[1]:q[0];
      } else {
        v=max(pow(cl(f),1.7)*6,4.8-(d-MR)*0.13);
        c=rampAt(r,v,x,y);
        if (f<0.6&&h32(x,y,77)%460===0) c=s<3?[7,28,9][h32(x,y,78)%3]:c;
      }
      // long flat bars of cloud, one of them across the face of the moon
      n=fbm(x+160,y*1.0,320,80,7,91);
      if (y>-150&&y<HZ-9&&n>0.665+(d<MR?0.045:0)) c=d<MR?(n>0.7?q[3]:q[2]):r[max(0,min(6,flo(pow(cl(f),1.7)*6)+(n>0.7?2:1)))];
      // mist on the line
      if (y>HZ-8) { v=fbm(x+40,y*1.0,320,40,8,55)*10-(HZ-y); if (v>0) c=d<MR&&v<4?q[2]:dth(x,y,v>4?4:2)?r[6]:c; }
      return c;
    });
    // the mirror
    each(m,function (x,y) {
      var j=(y-HZ)/60,c=at(l,rd(90+(x-90)*(1+(rnd(y>>(y>0?1:0),5,5)-0.45)*j*0.5)),max(-262,2*HZ-y));
      if (y>-30&&h32(y,x>>4,6)%13<j*3) c=SKY[s][4];
      c=WET[c]||c;
      if (y>22&&dth(x,y,flo((y-18)/8))) c=s>2?(c>19?17:16):2;
      return y>8&&s<3&&c===1?2:c;
    });
    return [done(l),done(m)];
  }
  // One hooded figure: 0 far (9 tall), 1 mid (14), 2 near (21). Rows of half widths.
  var HOOD=[[1,1,1,2,2,2,2,2,2],[1,1.5,1.5,1.5,2,3,3,3,3,3,3,3.5,3.5,3],[1,2,2.5,2.5,2.5,2,3,4,4.5,4.5,4.5,4.5,4.5,4.5,4.5,5,5,5,5,5,4.5]];
  var RANK=[[0.2,HZ+1,10.5],[0.3,HZ+3,17],[0.42,HZ+5,31]],SLOTS=null;
  // the order in which they arrive: the first alone, before the moon
  function slots() {
    var a=[],r,i,n,x;
    for (r=0; r<3; r++) { n=[17,11,6][r]; for (i=-n; i<=n; i++) { x=i*RANK[r][2]+(r===1?8:0)+(rnd(i,r,9)-0.5)*RANK[r][2]*0.5; a.push([r,90+x,abs(x)*[1.15,1,0.8][r]+[30,14,0][r]+rnd(i,r,8)*18,i]); } }
    a[17+17+1+11+11+1+6][1]=91; a[17+17+1+11+11+1+6][2]=-9;
    a.sort(function (u,v) { return u[2]-v[2]; });
    return (SLOTS=a);
  }
  function souls(n,s) {
    var out=[],r,i,q,l,m,H,y,w,c=SOUL[s],bow,x0;
    if (!SLOTS) slots();
    for (r=0; r<3; r++) {
      l=lay(RANK[r][0],HZ-20,RANK[r][1]+1); m=lay(RANK[r][0],0,24);
      for (i=0; i<min(n,SLOTS.length); i++) {
        q=SLOTS[i]; if (q[0]!==r) continue;
        H=HOOD[r]; bow=h32(q[3],r,4)%3-1; x0=rd(q[1]);
        for (y=0; y<H.length; y++) { w=H[y]; box(l,rd(x0-w+(y<4&&r?bow:0)),RANK[r][1]-H.length+1+y,rd(w*2),1,c[r]); }
        // some still hold their swords
        if (r===2&&h32(q[3],5,4)%3===0) { box(l,x0+5,RANK[r][1]-11,1,12,c[r]); box(l,x0+4,RANK[r][1]-9,3,1,c[r]); }
      }
      if (r) { rim(l,0,0,-1,r===2?c[3]:s<3?27:c[0]); if (r===2) rim(l,c[2],1,0,s<3?27:18,2); }
      for (y=0; y<24; y++) for (i=0; i<m.w; i++) if (Pix.get(l.img,i,RANK[r][1]-y-l.oy)) m.img.d[y*m.w+i]=r<2&&s<3?26:c[4];
      out.push([done(l),done(m)]);
    }
    return out;
  }
  function build4() {
    var a={ sky:[],s:null,n:-1,st:-1 },l,q,y;
    // the nearest of them stand behind you: shoulders and hoods at the edge of the picture
    l=a.fg=J('4f',function () {
    l=lay(1.5,-8,94);
    [[-180,12,1],[-112,6,-1],[-58,18,1],[9,7,1],[173,11,-1],[238,5,-1],[304,10,1],[350,16,-1]].forEach(function (r) {
      for (y=0; y<94; y++) { q=y<14?sqrt(y+0.6)*3.1:y<17?9:9+min(10,sqrt(y-16)*4); box(l,rd(r[0]-q+max(0,5-y)*r[2]*0.5),r[1]+y,rd(q*2),1,1); }
    }); return l; });
    a.fgs=[27,27,7,18,19,20].map(function (c,j) { return J('4f'+j,function () { var k={ p:l.p,ox:l.ox,oy:l.oy,w:l.w,h:l.h,img:Pix.clone(l.img) }; rim(k,0,0,-1,c); rim(k,1,1,0,c,4,-8,30); return done(k); }); });
    return (A4=a);
  }
  function st4(k) { return min(ST-1,flo(k*(ST-1)+0.001)); }
  function draw4(g,t,cx,fy,o) {
    var a=A4||build4(),s=st4(o.k),sk=a.sky[s]||(a.sky[s]=J('4s'+s,skyJ(s),true)),i,y,x,w,d,l,m,n=o.souls,r;
    W4=GLINT[s];
    if (a.n!==n||a.st!==s) { a.s=souls(n,s); a.n=n; a.st=s; }
    put(g,sk[0],cx,fy);
    l=sk[1]; x=l.ox-cx*l.p;
    // the mirror, row by row: the nearer the water, the wider it moves
    for (i=0; i<l.h; i++) {
      y=min(1,i/106); d=rd(sin(i*(0.95-y*0.55)-t*1.1)*(0.4+y*3.4)+sin(i*0.23+t*0.6)*y*2);
      g.drawImage(l.cv,0,i,l.w,1,rd(x)+d,fy+l.oy+i,l.w,1);
    }
    for (r=0; r<3; r++) {
      m=a.s[r][1];
      for (i=1; i<HOOD[r].length; i++) {
        d=rd(sin(i*0.9-t*1.1+r)*i*0.09);
        if (i>HOOD[r].length*0.45&&(i&1)) continue;
        g.drawImage(m.cv,0,i,m.w,1,rd(m.ox-cx*m.p)+d,fy+RANK[r][1]+i,m.w,1);
      }
      put(g,a.s[r][0],cx,fy);
    }
    // glints: long under the moon, scarce in the dark
    for (i=0; i<46; i++) {
      y=2+pow(h32(i,1,6)%100/100,1.3)*88; d=1+(HZ+y)/60;
      x=h32(i,2,6)%420-120; w=sin(t*(0.5+i%5*0.13)+i*1.9); if (w<0) continue;
      x=90+(x-90-cx*0.8)*max(0.3,d); w=rd(w*(3+y*0.09));
      dot(g,abs(x+cx*0.06-90)<40?W4[0]:i%3?W4[2]:W4[1],x-w,fy+HZ+y,w*2+1);
    }
  }
  function front4(g,t,cx,fy,o) {
    var i,x,y,u,s=st4(o.k);
    if (o.souls>11) put(g,A4.fgs[s],cx,fy);
    // petals. They do not hurry.
    for (i=0; i<16; i++) {
      u=(i*0.618+t*(0.022+(i%4)*0.007))%1; y=fy-160+u*200;
      x=mod(i*59-cx*(0.5+(i%3)*0.35)-t*(3+i%4)+sin(t*0.8+i*2)*7,o.w+24)+o.left-12;
      d2(g,s>2?(i%3?19:11):i%4?8:18,x,y,flo(t*2.2+i)&3);
    }
  }
  function d2(g,c,x,y,f) { dot(g,c,x,y,f===1?1:2,f===3?2:1); if (f===2) dot(g,c,x+1,y+1,1); }

  // ---- public ----------------------------------------------------------------------------------
  var O={ floorY:0,k:0,flash:0,souls:24,w:180,left:0,top:0,bottom:0,swing:null,hand:null,strings:null,tilt:0,reflect:null };
  function opts(o) {
    o=o||O;
    O.floorY=o.floorY>0?rd(o.floorY):172; O.k=cl(+o.k||0); O.flash=cl(+o.flash||0);
    O.souls=o.souls===undefined||o.souls===null?24:max(0,min(66,o.souls|0));
    O.swing=typeof o.swing==='number'?max(-1,min(1,o.swing)):null; O.hand=o.hand||null; O.strings=o.strings||null; O.tilt=+o.tilt||0; O.reflect=o.reflect||null;
    O.w=o.w>0?o.w:180; O.left=o.left||0; O.top=o.top||0; O.bottom=o.bottom>0?o.bottom:O.floorY+44;
    return O;
  }
  var BUILD=[null,build1,build2,build3,build4],DRAW=[null,draw1,draw2,draw3,draw4],FRONT=[null,front1,front2,front3,front4];
  var READY={},BUILT={},PREP={};      // ids from arena7b.js that are baked
  function built(act) { return act===1?A1:act===2?A2:act===3?A3:act===4?A4:BUILT[act]; }
  function run(g,act,t,cam,o,front) {
    var cx=cam&&cam.x||0,fy;
    act=DRAW[act|0]?act|0:1; o=opts(o); t=t>0?t:0;
    fy=o.floorY-rd(cam&&cam.y||0);
    if (!built(act)) BUILD[act]();
    g.save();
    g.beginPath(); g.rect(o.left,o.top,o.w,o.bottom-o.top); g.clip();
    if (front) FRONT[act](g,t,cx,fy,o);
    else {
      if (act!==lastAct) { for (var i=0; i<RN; i++) rip[i].t=-99; lastAct=act; }
      now=t;
      dot(g,act===4&&st4(o.k)>4?16:1,o.left,o.top,o.w,o.bottom-o.top);
      DRAW[act](g,t,cx,fy,o);
      drawRipples(g,act,cx,fy);
    }
    g.restore();
  }
  function prep(act) {
    var i;
    if (typeof document==='undefined'||!BUILD[act]) return;
    if (!built(act)) BUILD[act]();
    if (PREP[act]) PREP[act]();
    if (act<5&&!rainCv) buildRain();
    if (act===1) for (i=0; i<5; i++) A1.gl[i]=A1.gl[i]||J('1g'+i,glassJ(i));
    if (act===4) for (i=0; i<ST; i++) A4.sky[i]=A4.sky[i]||J('4s'+i,skyJ(i),true);
    READY[act]=true;
  }
  function glassJ(i) { return function () { return glass(i); }; }
  function skyJ(i) { return function () { return sky4(i); }; }
  // Bakes `act` for at most `ms` milliseconds; true when there is nothing left to do.
  function warm(act,ms) {
    if (READY[act]||typeof document==='undefined'||!BUILD[act]) return true;
    until=performance.now()+ms;
    try { prep(act); } catch (e) { if (e!==STOP) throw e; } finally { until=0; }
    return !!READY[act];
  }

  R.Art=R.Art||{};
  R.Art.arena7=function (g,act,t,cam,o) { run(g,act,t,cam,o,false); };
  R.Art.arena7fg=function (g,act,t,cam,o) { run(g,act,t,cam,o,true); };
  R.Art.arena7ripple=ripple;
  R.Art.arena7prep=prep; R.Art.arena7warm=warm; R.Art._a7kept=KEPT;
  // for arena7b.js: the tables it registers into, and the brushes both files paint with
  R.Art._a7={ BUILD:BUILD,DRAW:DRAW,FRONT:FRONT,BUILT:BUILT,PREP:PREP,opts:opts,h32:h32,rnd:rnd,dth:dth,cl:cl,mod:mod,rampAt:rampAt,lay:lay,px:px,at:at,box:box,each:each,
    disc:disc,line:line,poly:poly,rim:rim,done:done,put:put,shear:shear,J:J,floorLay:floorLay,chain:chain,textImg:textImg,stamp:stamp,fbm:fbm,dot:dot };
  R.Art.inits=R.Art.inits||[];
  R.Art.inits.push(function () { prep(1); });
})(globalThis.RIVAL=globalThis.RIVAL||{});
