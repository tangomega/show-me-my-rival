// SHOW ME MY RIVAL - three more places for the seventh fight (SEVENTH.md 4). Loads after arena7.js and registers into it:
// R.Art.arena7 / arena7fg / arena7ripple / arena7prep take ids 5, 6 and 7 with the same arguments.
(function (R) {
  'use strict';

  var Z=R.Art&&R.Art._a7;
  if (!Z) return;
  var Pix=R.Pix,P=R.Pal.hex,TAU=Math.PI*2,M=Math,
    rd=M.round,flo=M.floor,sin=M.sin,cos=M.cos,abs=M.abs,sqrt=M.sqrt,max=M.max,min=M.min,pow=M.pow,ceil=M.ceil,atan2=M.atan2,exp=M.exp,
    h32=Z.h32,rnd=Z.rnd,dth=Z.dth,cl=Z.cl,mod=Z.mod,rampAt=Z.rampAt,lay=Z.lay,px=Z.px,at=Z.at,box=Z.box,each=Z.each,disc=Z.disc,line=Z.line,
    poly=Z.poly,rim=Z.rim,done=Z.done,put=Z.put,shear=Z.shear,floorLay=Z.floorLay,chain=Z.chain,textImg=Z.textImg,stamp=Z.stamp,fbm=Z.fbm,dot=Z.dot,J=Z.J;

  // Rounded limbs. q = [x0, y0, x1, y1, r0, r1, tag]; shade(tag, nx, ny, x, y, along 0..1, depth) -> colour, 0 = skip.
  // A later limb lies in front of an earlier one and is cut out from it by a line of colour `sep`.
  function limb(l,q,shade,sep) {
    var x0=q[0],y0=q[1],dx=q[2]-x0,dy=q[3]-y0,L=dx*dx+dy*dy||1,r=max(q[4],q[5])+1,x,y,k,R0,ex,ey,d,c;
    for (y=flo(min(y0,q[3])-r); y<=max(y0,q[3])+r; y++) for (x=flo(min(x0,q[2])-r); x<=max(x0,q[2])+r; x++) {
      k=cl(((x-x0)*dx+(y-y0)*dy)/L); R0=q[4]+(q[5]-q[4])*k; ex=x-x0-dx*k; ey=y-y0-dy*k; d=sqrt(ex*ex+ey*ey);
      if (d>R0) { if (sep&&d<R0+1&&at(l,x,y)) px(l,x,y,sep); continue; }
      c=shade(q[6],ex/R0,ey/R0,x,y,k,d/R0); if (c) px(l,x,y,c);
    }
  }
  // a layer with its own size, drawn at a point
  function spr(x0,y0,x1,y1) { return lay(0,y0,y1,x1-x0,x0); }
  function putAt(g,l,x,y) { g.drawImage(l.cv,rd(x)+l.ox,rd(y)+l.oy); }

  // ==============================================================================================
  // 5. THE TOLL. We hang over the well of the tower and look straight down it. The bell has a man for a tongue.
  //    o.swing -1..1: the bell's angle; at -1 and 1 the clapper is against the lip (toll there, with o.flash = 1).
  // ==============================================================================================
  var A5=null,VX=90,VY=26,      // where the well ends
    PIV=-170,LIP=124,           // the bell's pivot above the floor, and how far its lip hangs below that
    BA=0.2,BN=25,CA=0.62,CN=33; // bell: +-angle, frames; clapper: +-angle, frames
  // the well is eight walls: which one, how far across it (-0.414..0.414), and the distance to the middle
  var oS=0,oU=0,oR=0;
  function oct(x,y) {
    var dx=x-VX,dy=y-VY,a,d;
    a=atan2(dy,dx)/TAU*8+0.5; oS=mod(flo(a),8); d=(a-flo(a)-0.5)/8*TAU; oR=sqrt(dx*dx+dy*dy)*cos(d)+0.001; oU=M.tan(d);
  }
  // sectors: 6 is straight up, 2 straight down. Cold light falls on the upper walls, red climbs the lower ones.
  var LIT=[0.45,0,0,0,0.2,0.75,0.35,1];
  // fissures: [x, y at the top, slope, first stage, width]
  var FIS=[[12,-262,0.16,1,3],[168,-262,-0.2,2,4],[-60,-240,0.5,2,3],[246,-250,-0.42,1,4],[74,-262,-0.1,3,3]];
  function fissure(x,y,st) {
    var i,q,c,w,best=9;
    for (i=0; i<FIS.length; i++) {
      q=FIS[i]; if (q[3]>st) continue;
      c=q[0]+(y-q[1])*q[2]; if (abs(x-c)>32) continue;
      c+=(rnd(flo(y/9),i,3)-0.5)*13+(rnd(flo(y/3),i,4)-0.5)*4;
      w=(q[4]+(st-q[3])*3.4)*cl(1.35-(y+262)/(120+st*24)); if (w<0.35) continue;
      best=min(best,abs(x-c)-w);
    }
    return best;
  }
  // stone of the well at (x, y). near = the part that cracks
  function well(x,y,st) {
    var r,s,u,z,row,fz,hp,v,n,c,id,f,col,w,q;
    oct(x,y); r=oR; s=oS; u=oU; z=1000/r; hp=r*r/1000;                                  // hp: px per unit of depth
    f=st?fissure(x,y,st):9;
    if (st&&r>98&&f<0) return 0;
    // brick
    q=r>120?0.45:r>64?0.7:r>38?2:6; row=flo(z/q); fz=z/q-row; hp*=q;
    n=r>64?5:r>38?4:2; w=(u/0.828+0.5)*n+(row&1)*0.5; id=flo(w); w-=id;
    c=h32(id+s*31,row,3);
    if (st>=4&&y<4&&r>100+(c%5)*9-(abs(u)<0.3?14:0)&&(abs(u)<0.33||r>150+(c%7)*8)) return 0;
    if (st>=2&&r>104&&f<4+st&&c%4===0) return 0;
    // a gallery every so often: a ledge, its shadow, and its rail
    v=mod(z,r>60?5:9);
    col=r>86?0:r>50?1:2;
    // the values: cold from above, red from below
    var cold=cl((r-70)/95)*2.1*(0.35+LIT[s])+(c%7===0?0.5:c%7===1?-0.4:0), red=cl((66-r)/52);
    // windows: tall louvres on the slanting walls
    if ((s&1)&&s>4&&z>5.4&&z<9.4&&abs(u)<(z<6.3?0.2*sqrt(cl(1-pow((6.3-z)/0.9,2))):0.2)) {
      if (abs(u)>0.172||abs(u)<0.012) return 1;
      if (mod(z,0.62)<0.2) return z<8?5:4;
      return st?28:abs(u+0.02)<0.13&&z<7.8?28:27;
    }
    if ((s&1)&&s>4&&z>4.9&&z<9.7&&abs(u)<0.235) return z<6.3&&abs(u)>0.17?5:4;
    // the stair that winds down the wall
    q=mod(z*1.0+(s+u/0.828+0.5)*0.95,7.6);
    if (r>17&&q<1.05) {
      w=(u/0.828+0.5)*(r>64?7:4); w-=flo(w);
      if (q<0.2+w*0.22) return r>86?(LIT[s]>0.4?8:6):r>52?(s>4?5:24):19;
      if (q<0.36+w*0.22) return r>86?4:r>52?3:17;
      return q>0.86?1:r>86?2:r>52?1:16;
    }
    if (v<0.42) return r>86?(LIT[s]>0.4?6:4):r>50?14:19;
    if (v<0.95) return 1;
    if (abs(u)>0.397) return r>86?(LIT[s]>0.4?5:3):r>50?2:17;
    if (fz*hp<1||(w*0.828/n*r<1)) return r>46?1:15;
    if (red>0.02) return rampAt([2,15,16,16,17,18,20],red*red*6.4+(c%5===0?0.5:0)+(s>0&&s<4?0.3:0),x,y);
    c=rampAt([1,2,3,4,5,6],cold+0.75+(fz*hp<2&&r>100?0.8:0)+(st&&f<9&&r>98?(9-f)*0.22:0),x,y);
    return c;
  }
  var BASE5=null,CALM=[0,1,1,2,2,3,3,4,4,4,4];
  function wellLay(p,r0,r1,st) {
    var l=lay(p,-262,62);
    if (st&&l.img&&!l.on) { l.img=Pix.clone(BASE5); l.on=1; }
    each(l,function (x,y,v) { var c; oct(x,y); if (oR<r0||oR>r1) return; if (st&&(oR<96||fissure(x,y,st)>=9&&(st<4||y>=4))) return; c=well(x,y,st); return oR>86&&c<11&&(y>-46||y>-60&&dth(x,y,1+((y+60)>>2)))?CALM[c]:c; });
    if (r1>900&&!st) BASE5=Pix.clone(l.img);
    if (st) each(l,function (x,y,v) {        // the broken edge catches the sky
      if (!v||at(l,x-1,y)&&at(l,x,y-1)&&at(l,x+1,y)&&at(l,x,y+1)) return; oct(x,y); if (oR<104) return;
      if (!at(l,x-1,y)&&x>l.ox||!at(l,x,y-1)&&y>-262) return y<-20&&LIT[oS]>0.3?9:28;
      if (!at(l,x+1,y)&&x<l.ox+l.w-1||!at(l,x,y+1)&&y<61) return 1;
    });
    return done(l);
  }
  function sky5() {
    var l=lay(0.05,-262,62);
    each(l,function (x,y) {
      var n=fbm(x*0.8+y*0.6+400,y*0.8,480,60,16,17),v=(n-0.36)*9+cl(1-abs(x-96-y*0.3)/90)*1.6;
      return h32(x,y,5)%700===0?10:rampAt([26,27,27,28,28,9,10],v,x,y);
    });
    return done(l);
  }
  // half width of the bell, d = px below the shoulder (0..LIP-22)
  var BH=100;
  function bw(d) {
    var f=d/BH;
    if (d<0) return 33*sqrt(cl(1-d*d/196));
    return 33+8*pow(cl(f/0.75),0.8)+(f>0.55?21*pow((f-0.55)/0.45,2.1):0);
  }
  // A face pushing out of the bronze from the inside, sculpted as a height field and lit like the rest of it.
  function g2(u,d,cu,cd,su,sd) { u=(u-cu)/su; d=(d-cd)/sd; return exp(-u*u-d*d); }
  function faceH(u,d) {
    var U=abs(u),h;
    h=1.5*g2(u,d,0,46,0.62,34);                                                      // the head
    h+=0.9*g2(U,d,0.24,28,0.2,4)+0.35*g2(u,d,0,30,0.1,6);                              // brows, drawn up in the middle
    h-=1.9*g2(U,d,0.26,37.5+(U-0.26)*14,0.13,5.2);                                   // the sockets
    h+=0.55*g2(U,d,0.27,39+(U-0.26)*14,0.075,2.4);                                   // the lids, shut
    h+=1.0*g2(u,d,0,45,0.055,9)+0.5*g2(U,d,0.07,53,0.05,2.6);                         // nose
    h+=0.6*g2(U,d,0.45,51,0.12,7)-0.7*g2(U,d,0.43,66,0.08,11);                         // cheekbones, and the hollows under them
    h+=0.9*g2(u,d,0,70,0.31,17)-2.8*g2(u,d,0,70,0.18,12);                            // a mouth pulled open
    return h;
  }
  function relief(u,d) {
    var a=faceH(u-0.03,d)-faceH(u+0.03,d),b=faceH(u,d-1.2)-faceH(u,d+1.2),m=g2(u,d,0,70,0.18,11.5);
    if (m>0.42) return -9;
    return -a*1.5-b*1.1-1.7*g2(abs(u),d,0.26,37.5+(abs(u)-0.26)*14,0.12,4.4)*(d<38?1:0.55);
  }
  // both are asked for in every frame of the bell, so they are worked out once: relief by (u, d), and the patina by (a, d)
  var REL=null,PAT=null;
  function tables5(k) {                    // in ten parts
    var u,d; if (!REL) { REL=new Float32Array(121*70); PAT=new Float32Array(161*150); }
    for (d=k*7; d<k*7+7; d++) for (u=0; u<121; u++) REL[d*121+u]=relief((u-60)/60,d+15);
    for (d=k*15; d<k*15+15; d++) for (u=0; u<161; u++) PAT[d*161+u]=(fbm(u,d,160,20,20,41)-0.5)*3.2;
  }
  // one frame: [body, the inside of its mouth]
  function bellFrame(ang) {
    var ca=cos(ang),sa=sin(ang),X=rd(-sa*LIP),l=spr(X-78,-4,X+78,LIP+16),m=spr(X-78,LIP-34,X+78,LIP+30),ry=10;
    each(spr(X-78,-4,X+78,LIP+30),function (x,y) {
      var a=x*ca+y*sa,d,w,u,e,v,c,cr,n,rl; d=-x*sa+y*ca-(LIP-BH);
      if (d<=BH+ry+3&&d>BH-ry-6) {                                                     // the mouth
        w=bw(BH)-1; e=pow(a/w,2)+pow((d-BH)/ry,2);
        if (e<1.16&&e>1) px(m,x,y,d>BH?(a>0?20:19):1);
        else if (e<=1) px(m,x,y,e>0.8&&d>BH?16:d>BH+3?rampAt([1,15,16,17],(d-BH)/ry*2.6+(e-0.4),x,y):1);
      }
      if (d<-22||d>BH) return;
      if (d<-13) { if (abs(a)<9&&(abs(a)>4||d<-19||d>-14)) px(l,x,y,a<-6?28:a<-3?27:a>6?16:2); return; }
      w=bw(d); if (abs(a)>w) return;
      u=a/w; if (d>BH-ry*sqrt(cl(1-u*u))) return;                                      // we see it from below: the near lip rises
      e=d+(d>30?ry*sqrt(cl(1-u*u))*pow(cl(d/BH),2):0);                                   // rings bend with the lip
      // light: a cold blade down the left, the red well on the right and the underside
      v=2.2*exp(-pow((u+0.55)/0.2,2))+0.9*exp(-pow((u+0.1)/0.4,2))+0.75*exp(-pow((u-0.24)/0.24,2))-(u>0.5?(u-0.5)*2:0)-0.1+cl(d/60)*0.25;
      n=PAT[rd(d+30)*161+rd(a)+80]; v+=n*0.55;
      rl=e>17&&e<83?REL[rd(e-15)*121+rd(u*60)+60]:0; v+=rl;
      if (abs(e-6)<1.2||abs(e-16)<1||abs(e-84)<1.3||abs(e-89)<0.8) v+=1.3; else if (abs(e-8)<1||abs(e-18)<1||abs(e-87)<1||abs(e-91)<1) v-=1.5;
      if (e>8.8&&e<15.2) { c=mod(M.asin(u)*13,3.6); v+=c<1.2?-1.3:c<2.2?0.8:0; }              // a band of mourners, or of teeth
      if (e>97.5) v+=1.1;
      c=n>0.35&&u<0.5||d<4?rampAt([1,2,26,27,28,9],v+1.1,x,y):rampAt([1,2,15,24,25,21,22],v+1.45,x,y);
      w=cl((d-30)/70)*cl((u-0.3)/0.6)*3.6+(e>97?1.2:0)+(d>70?0.4:0); 
      if (w>0.8) c=rampAt([c,16,17,18,19],w-0.4,x,y);
      if (u>0.965-(d>60?0.015:0)) c=d>30?19:17;
      if (u<-0.97) c=d<60?28:27;
      // the crack
      cr=a-26-(rnd(flo(d/7),1,8)-0.5)*9+(BH-d)*0.16-(rnd(flo(d/2),2,8)-0.5)*2; w=cl((d-26)/74)*3.1;
      if (rl<-8) c=e>76?16:1;
      if (d>24&&abs(cr)<w+0.4) c=1; else if (d>24&&cr>=w&&cr<w+1.5) c=d>60?20:25;
      if (d>52&&abs(cr+4+(d-52)*0.3)<0.7&&d<76) c=1;
      px(l,x,y,c);
    });
    return [done(l),done(m)];
  }
  // the man in the bell: hung by the feet, wrapped, his arms bound over his chest
  function clapFrame(ang) {
    var c=cos(ang),s=sin(ang),l=spr(-88,-4,88,122),i,B;
    function at2(q) { return [q[0]*c-q[1]*s,q[0]*s+q[1]*c,q[2]*c-q[3]*s,q[2]*s+q[3]*c,q[4],q[5],q[6]]; }
    function shade(tag,nx,ny,x,y,k,d) {
      var v=-nx*0.75-ny*0.25,red=ny*0.6+nx*0.75,a=x*c+y*s,b=-x*s+y*c,w;
      if (tag===1) return v>0.2?13:15;
      if (tag===3) return d>0.55&&v>0?14:1;                                               // holes in the sack
      w=mod(b+a*(tag===2?0.5:-0.3),tag===6?99:6.5);
      if (red>0.7) return red>0.92?20:18;
      v+=0.35-(w<1?0.55:0)+(tag===6?0.25:0)-(tag===0&&b<84?(84-b)*0.02:0);
      return rampAt([1,15,14,13,12,11,10],v*2.6+2.1,x,y);
    }
    B=[[0,0,0,54,1.3,1.3,1],[-2.2,50,-2.8,72,2.8,4.2,0],[2.2,50,2.8,72,2.8,4.2,0],[-2.8,72,-3.2,84,4.2,5.4,0],[2.8,72,3.2,84,4.2,5.4,0],
      [0,84,0,90,7,6.2,2],[0,90,0,103,6.2,8.6,2],[-9.4,101,-8.2,87,3,2.5,5],[9.4,101,8.2,87,3,2.5,5],[-8,87,2.5,93,2.4,2.2,5],[8,87,-2.5,96,2.4,2.2,5],[0,104,0,109,2.8,2.6,0],[0,113.5,0,117.5,5.4,4.9,6]];
    for (i=0; i<B.length; i++) limb(l,at2(B[i]),shade,1);
    // upside down: the mouth is above the eyes
    [[-2,118,-2,118.4,1.1,1.1,3],[2.1,118,2.1,118.4,1.1,1.1,3],[0,111.8,0,113.6,1.7,1.9,3]].forEach(function (q) { limb(l,at2(q),shade,0); });
    // rope: twice round the ankles, once round the knees, twice round the arms, a noose
    [[53,5.2],[56,5.4],[74,7.6],[90,10.8],[98,11.8],[108,3.4]].forEach(function (q) {
      for (var a=-q[1]; a<=q[1]; a+=0.5) { var b=q[0]+1.3*(1-pow(a/q[1],2))+a*0.12; px(l,a*c-b*s,a*s+b*c,a<-q[1]*0.3?25:24); px(l,a*c-(b+1)*s,a*s+(b+1)*c,1); }
    });
    return done(l);
  }
  // r = radius, n teeth, sp spokes (n % sp must be 0). Frames cover one spoke.
  function gearSet(r,n,sp,N) {
    var out=[],k,l,t;
    function solid(x,y) {
      var d=sqrt(x*x+y*y),a=mod(atan2(y,x)-t,TAU),c;
      if (d<r*0.09) return false;
      if (d<r*0.26||d<=r-3&&d>r*0.72) return true;
      if (d>r-3) return d<=r+1&&mod(a/TAU*n,1)<0.5;
      c=mod(a/TAU*sp+0.5,1)-0.5; return abs(c*TAU/sp*d)<1.3+r*0.045;
    }
    function f(x,y) {
      if (!solid(x,y)) return;
      if (!solid(x,y+1)) return y>r*0.55||y>0&&abs(x)<r*0.75?(y>r*0.85?19:17):1;                  // red from the well
      if (!solid(x-1,y)||!solid(x,y-1)) return y<r*0.35?(x+y<-r*0.5?7:5):3;  // cold from the windows
      return y>r*0.3&&dth(x,y,1)?16:2;
    }
    for (k=0; k<N; k++) { l=spr(-r-3,-r-3,r+4,r+4); t=k/N*TAU/sp; each(l,f); out.push(done(l)); }
    return { r:r,f:out };
  }
  // [x, y, set, direction]; they tick, they do not glide
  var GEAR=[[0,-80,1,1],[24,-126,0,-1],[184,-84,1,-1],[160,-131,0,1],[-70,-92,1,1],[-46,-140,0,-1],[-104,-134,0,1],[252,-88,1,-1],[226,-134,0,1],[288,-128,0,-1]];
  function frame5() {
    var l=lay(0.44,-262,20),i,x,y;
    // the bell frame: king posts and braces, black against the well
    for (i=-1; i<=1; i+=2) for (y=-262; y<20; y++) {
      x=90+i*(99+max(0,y+150)*0.05);
      box(l,rd(x)-5,y,10,1,1); px(l,x-5,y,y<-60?6:3); px(l,x-4,y,y<-60?4:2); px(l,x+4,y,y>-60?17:3); if (y>-30) px(l,x+3,y,16);
      if (h32(y>>2,i,3)%3===0) px(l,x-1,y,2);
      if (y>-176&&y<-112) { x=90+i*(98-(y+176<0?0:(-112-y)*0.75)); box(l,rd(x)-3,y,6,1,1); px(l,x-(i>0?-2:3),y,i>0?4:5); }
    }
    box(l,-20,-182,220,13,1); box(l,-20,-182,220,1,6); box(l,-20,-181,220,1,4); box(l,-20,-170,220,1,17);
    for (x=-14; x<200; x+=26) { box(l,x,-179,2,2,5); }
    return done(l);
  }
  function beam5() {
    var l=floorLay(150,-4,24);
    each(l,function (x,y) {
      var s=1+y/150,X=(x-90)/s+90,k,j,g,c,n;
      if (y===-4) return h32(flo(X/7),3,1)%4===0?6:undefined;
      if (y<8) {                                      // its worn upper face: three boards
        k=y<-1?0:y<3?1:2; j=[-3,-1,3][k];
        if (y===j) return k?1:8;
        g=mod(X+k*47,118); if (g<1) return 1; if (g>114&&g<116&&(y-j)===1||g>2&&g<4&&(y-j)===1) return 7;
        n=fbm(X+300,y*5+k*20,960,30,3,61);
        c=rampAt([2,15,14,13,12],(n-0.42)*8+1.4+(y===j+1?0.8:0)-(k===2?0.4:0),x,y);
        return abs(X-90)>70&&c===13&&dth(x,y,2)?6:c;
      }
      if (y===8) return 13; if (y===9) return 14;
      // the front: adzed oak, iron straps
      g=mod(X-20,70);
      if (g<11) {
        if (y>21) return g<10?17:0;
        if (g<1) return 5; if (g>9.4) return 1;
        return (g>3&&g<6&&(y===12||y===18))?7:(g>3&&g<7&&(y===13||y===19))?1:y>18?16:3;
      }
      if (g<13) return 1;
      if (y>20) return y===21?(dth(x,y,3)?18:17):undefined;
      n=fbm(X+300,y*4,960,44,4,67);
      if (n<0.37) return 1;
      return y>16&&dth(x,y,(y-15)>>1)?16:n>0.6?14:n>0.5?15:2;
    });
    return done(l);
  }
  function well5(p,r0,r1,st) { return J('5w'+r1+'.'+st,function () { return wellLay(p,r0,r1,st); },true); }
  function build5() {
    var a={ near:[] },i,l;
    a.sky=J('5s',sky5,true); a.near[0]=well5(0.32,84,999,0); a.mid=well5(0.2,34,112,0); a.deep=well5(0.1,0,52,0);
    a.glow=J('5l',function () { return [0,1,2].map(function (i) {
      var l=spr(-20,-20,20,20);
      each(l,function (x,y) { var d=max(abs(x),abs(y),(abs(x)+abs(y))*0.707); return rampAt([0,18,19,20,21,22,23],(17+i*1.5-d)*0.36,x,y)||undefined; });
      return done(l);
    }); });
    a.bell=[]; for (i=0; i<10; i++) J('5t'+i,function () { tables5(i); }); for (i=0; i<BN; i++) a.bell.push(J('5b'+i,function () { return bellFrame((i/(BN-1)*2-1)*BA); },true));
    a.clap=[]; for (i=0; i<CN; i++) a.clap.push(J('5c'+i,function () { return clapFrame((i/(CN-1)*2-1)*CA); }));
    a.gear=[J('5g0',function () { return gearSet(21,12,4,9); },true),J('5g1',function () { return gearSet(33,30,5,8); },true)];
    a.frame=J('5f',frame5); a.beam=J('5m',beam5,true);
    // the near dark: a gear we almost touch, and chains
    l=a.fg=lay(1.35,-262,62);
    [[-96,58,34],[300,60,38],[28,76,30]].forEach(function (q) {
      for (var y=flo(q[1]-q[2]-4); y<62; y++) for (var x=q[0]-q[2]-4; x<=q[0]+q[2]+4; x++) {
        var d=sqrt((x-q[0])*(x-q[0])+(y-q[1])*(y-q[1])),n=mod(atan2(y-q[1],x-q[0])/TAU*20,1);
        if (d<q[2]&&d>q[2]*0.72||d<q[2]+4&&d>=q[2]&&n<0.5) px(l,x,y,1);
      }
    });
    rim(l,1,0,-1,17); 
    [-40,-34,214,221].forEach(function (x,i) { for (var y=-262; y<[-70,-40,-96,-54][i]; y++) { box(l,x,y,(i&1)+2,1,1); if (y%4===0) px(l,x+(y%8?0:1),y,4); } });
    done(l);
    return (Z.BUILT[5]=A5=a);
  }
  function near5(a,st) { return a.near[st]||(a.near[st]=well5(0.32,84,999,st)); }
  function rope(g,x,y0,y1,amp,t,c,c2) {
    for (var y=y0,u; y<y1; y+=3) { u=rd(x+sin(t*0.9-(y-y0)*0.012)*amp*(y-y0)/(y1-y0)); g.fillStyle=P[1]; g.fillRect(u-1,y,4,3); g.fillStyle=P[c]; g.fillRect(u,y,2,3); g.fillStyle=P[c2]; g.fillRect(u+((y/3)&1),y,1,2); }
  }
  function draw5(g,t,cx,fy,o) {
    var m,u,a=A5||build5(),st=o.k>=0.97?4:min(3,flo(o.k*4+0.02)),i,j,q,s,e,x,y,k,n,f=o.flash,sh=f>0.05?((flo(t*30)&1)*2-1)*(f>0.6?2:1):0,
      sw=o.swing===null?sin(t*1.05)*0.62:-o.swing,sx=sin(t*0.5)*1.6,sy=rd(sin(t*0.37)*1.4);
    // it is the beam that sways; so the tower moves, and the men on the beam do not
    if (st) put(g,a.sky,cx,fy);
    put(g,a.deep,cx+sx*2+sh*2,fy+sy);
    // the light at the bottom breathes
    k=0.5+0.5*sin(t*0.8); x=90-cx*0.1; for (i=0; i<3; i++) { n=(3-i)*4+rd(k*2)+rd(f*6); putAt(g,a.glow[min(2,rd(k*1.4+f*2))],x,fy+VY+sy); break; }
    put(g,a.mid,cx+sx*1.4+sh,fy+sy); put(g,near5(a,st),cx+sx+sh,fy+rd(sy*0.6));
    // embers and paper, drawn up the well
    for (i=0; i<18; i++) {
      e=(i*0.618+t*(0.06+(i%5)*0.015))%1; q=i*2.4+e*2.2; n=6+e*e*190;
      x=90-cx*(0.1+e*0.3)+cos(q)*n; y=fy+VY+sin(q)*n*0.95; dot(g,e<0.25?22:e<0.5?19:e<0.75?17:5,x,y,1);
    }
    put(g,a.frame,cx+sx*0.8,fy);
    for (i=0; i<GEAR.length; i++) {
      q=GEAR[i]; s=a.gear[q[2]]; x=q[0]-cx*0.42; if (x<-40||x>220) continue;
      e=t*(q[2]?0.75:1.5); n=flo(e); e=min(1,(e-n)*4); n=mod(rd((n+e*e)*2)*q[3]+(i*3)%s.f.length,s.f.length);
      dot(g,1,x-1,fy-262,3,262+q[1]); dot(g,4,x-1,fy-262,1,262+q[1]);
      putAt(g,s.f[n],x,fy+q[1]);
    }
    // the bell. Whole frames, and the rest of the angle as a sideways nudge
    x=90-cx*0.5; e=sw*BA; n=max(0,min(BN-1,rd((e/BA+1)/2*(BN-1)))); y=fy+PIV;
    s=-(e-(n/(BN-1)*2-1)*BA)*LIP*0.8+sh;
    // the note itself, leaving the lip
    if (f>0.03) for (i=0; i<3; i++) {
      m=(1-f)*170+i*24+40; if (f<0.12&&i) continue;
      g.fillStyle=P[f>0.6?23:f>0.3?20:17];
      for (j=0; j<90; j++) { if (h32(j>>2,i,flo(t*4))%5<1+(1-f)*3) continue; u=j/90*TAU; q=y+LIP+sin(u)*m*0.3; if (q<fy-6) g.fillRect(rd(x+cos(u)*m),rd(q),abs(sin(u))>0.5?4:2,1); }
    }
    putAt(g,a.bell[n][1],x+s,y);
    k=e+(CA-BA)*sw*sw*sw; j=max(0,min(CN-1,rd((k/CA+1)/2*(CN-1))));
    putAt(g,a.clap[j],x-sin(e)*42-(k-(j/(CN-1)*2-1)*CA)*80,y+42);
    putAt(g,a.bell[n][0],x+s,y);
    rope(g,rd(13-cx*0.7),fy-262,fy+60,5,t+1,24,13); rope(g,rd(254-cx*0.7),fy-262,fy+60,5,t+3,24,13); rope(g,rd(-60-cx*0.7),fy-262,fy+60,5,t,24,13);
    shear(g,a.beam,cx,fy);
    // dust: it lies along the beam until the toll lifts all of it at once
    for (i=0; i<72; i++) {
      x=mod(i*0.618034*(o.w+8)-cx,o.w+8)+o.left-4; q=(h32(i,1,2)%100)/100; e=1-f;
      if (f>0.02) { n=sin(min(1,0.12+e)*M.PI)*(5+q*q*34); dot(g,n>16?5:i%5===0?20:f>0.4?11:8,x+(q-0.5)*e*14,fy+(i%8)-3-n,q<0.45?3:q<0.8?2:1,q<0.3&&f>0.25?2:1); }
      else if (i%3===0) dot(g,6,x,fy+(i%9)-3,1+(i&1));
    }
    // and mortar comes down
    if (f>0.03||st>1) for (i=0; i<6+st*4; i++) {
      e=(i*0.381+t*(0.5+(i%4)*0.13))%1; if (f<0.03&&i%3) continue;
      x=mod(i*53-cx*0.6,o.w+20)-10+o.left; dot(g,i&1?5:7,x,fy-190+e*e*250,1+(i%3===0),1+(i%2));
    }
  }
  function front5(g,t,cx,fy,o) {
    put(g,A5.fg,cx,fy);
    for (var i=0; i<14; i++) dot(g,i%3?17:19,mod(i*37-cx*1.3+sin(t*0.6+i)*7,o.w+20)+o.left-10,fy+50-((i*0.618+t*(0.05+(i%4)*0.02))%1)*150,1);
  }
  Z.PREP[5]=function () { for (var i=1; i<5; i++) near5(A5,i); };
  Z.BUILD[5]=build5; Z.DRAW[5]=draw5; Z.FRONT[5]=front5;

  // ==============================================================================================
  // 6. THE WAGER. A toy theatre, rotten, and we are the toys.
  //    o.hand { x, y }: world px of the middle of the control bar (y from the floor line, up is negative; about -92).
  //    o.strings [[x, y] or null, x4]: world points the strings run to. o.tilt -1..1: how the bar is held.
  //    o.k: the scenery falls, piece by piece, each in its own time (0.5 s), and what is behind it is black.
  // ==============================================================================================
  var A6=null,HN=9,HA=0.3,UP=1e9,FELL=[],last6=-9,MOONX=60,MOONY=-84;
  function paint(l,x,y,seed) { return fbm(x+500,y+300,960,24,12,seed); }        // brush work
  // One flat of the painted sky: violet night, tin stars, the wash of the footlights from below
  function skyFlat(x0,x1,i) {
    var l=lay(0.06,-176,-2,x1-x0,x0);
    each(l,function (x,y) {
      var n=paint(x,y*2,51),v=1.3+cl((y+150)/130)*2.2+(n-0.5)*2.4+sin(y*0.16+sin(x*0.05)*2)*0.5,q,sx,sy,d;
      if (x===x0) return 1; if (x===x1-1) return 15; if (x===x0+1) return 30;
      // stars, eight pointed, one to a cell
      sx=flo(x/19); sy=flo(y/21); q=h32(sx,sy,8);
      if (q%3&&y<-60) { sx=abs(x-sx*19-4-q%11); sy=abs(y-sy*21-5-(q>>5)%11); d=sx+sy; if (d===0) return 22; if ((sx===0||sy===0)&&d<=(q%2?3:2)) return 21; if (sx===sy&&d===2&&q%2) return 25; }
      // where the paint has come away: bare board
      if (h32(x>>1,y>>2,i+3)%97===0||n<0.27) return 14;
      if (y>-52&&dth(x,y,min(3,(y+52)>>4))) return v>2.6?24:16;
      return rampAt([1,2,16,29,29,30],v,x,y);
    });
    // battens and nails
    for (var y=-170; y<0; y+=44) { px(l,x0+4,y,21); px(l,x1-5,y,21); px(l,x0+4,y+1,1); px(l,x1-5,y+1,1); }
    return done(l);
  }
  // the moon: a laughing face the size of a cartwheel
  function moon6() {
    var l=spr(-36,-36,37,37),R0=31,q;
    each(l,function (x,y) {
      var r=sqrt(x*x+y*y),X,v,n,e,U;
      if (r>R0+3) return;
      if (r>R0+2) return 15; if (r>R0) return x-y>6?14:24;                          // the thickness of the card
      if (r>R0-1.2) return 13;
      n=paint(x,y,77); X=x+4; U=abs(X);
      v=2.6+(y+4)/R0*1.1-x/R0*0.4+(n-0.5)*3-cl((r-22)/9)*1.1;
      // cheeks pushed up by the laugh, brows, nose
      e=pow((U-17)/8,2)+pow((y-4)/6.5,2); if (e<1) v+=1.2-(y<2?-0.5:(y-4)*0.24); else if (e<1.5&&y>4) v-=1.6;
      if (abs(y+12-pow((U-12)/6,2)*3)<1.4&&U>4&&U<20) return 14;
      if (U<4.6&&y>-7&&y<6) v+=X<0?1.1:-0.5; if (pow(X/5.4,2)+pow((y-5)/3.6,2)<1) v+=1.1; if (abs(y-8.4)<0.9&&U<4.6) v-=2.4;
      // eyes: squeezed half shut; the pupils are drawn by the frame
      e=pow((U-12)/6.2,2)+pow((y+4+(U-12)*0.12)/4.2,2); if (e<1&&y>-7) return e>0.72?14:22; if (e<1.5&&y<-5) v-=1.3;
      // the mouth
      e=y-11-(-pow(U/15,2)*5); q=7.5+cos(min(1,U/17)*1.57)*5.5;
      if (U<17.5&&e>0&&e<q) {
        if (e<1||e>q-1) return 1;
        if (e<4.6) return mod(X+30,4.4)<0.9?14:mod(X,31)<4&&X>3?1:e<2?11:10;
        if (e>q-3.6&&U<13) return mod(X+32,4.8)<0.9?14:12;
        return e>7&&U<8?18:16;
      }
      if (h32(x>>1,y>>1,4)%67===0) return 13;
      return rampAt([14,13,12,12,11,11,10],v,x,y);
    });
    for (q=-9; q<5; q++) px(l,q+rd(sin(q)*1.2),-30+abs(q+2)*0.4+7,13);                   // a tear in the card
    return done(l);
  }
  function cloud6(w,h,s) {
    var l=spr(-w,-h,w,8),i,C=[];
    for (i=0; i<7; i++) C.push([(i/6*2-1)*(w-h*0.62),-h*0.12*(i&1)-(1-pow(i/3-1,2))*h*0.38,h*(0.36+rnd(i,s,3)*0.2)]);
    each(l,function (x,y) {
      var j,d=9,b=9,e,v;
      for (j=0; j<7; j++) { e=sqrt(pow(x-C[j][0],2)+pow(y-C[j][1],2))-C[j][2]; if (e<d) { d=e; } b=min(b,abs(e+3.6)); }
      if (y>1) return y===2&&abs(x)<w-h*0.6?24:undefined;
      if (d>0&&(y<-1||abs(x)>w-h*0.6)) return;
      if (d>-1.2) return y>-h*0.3?20:9;
      if (b<0.6&&d<-3&&d>-5.5&&y<-h*0.2) return 30;
      v=1.6+(y+h*0.6)/h*2.2+(paint(x,y,s)-0.5)*3; 
      return rampAt([30,30,7,7,8],v+0.8,x,y);
    });
    return done(l);
  }
  // Baroque sea: boards cut to a row of curling crests, sliding against each other
  function wave6(p,y0,h,L,ramp,crest,s) {
    var l=lay(p,y0-h-3,-1,180+2*(26+ceil(155*p)),-(26+ceil(155*p)));
    each(l,function (x,y) {
      var j,e=99,b,c,u,v,X,on=false,d;
      // each tooth: a hump that leans and curls over at the tip
      for (j=-1; j<=1; j++) {
        c=flo(x/L)+j; X=x-(c+0.5)*L-(h32(c,s,1)%5-2); u=y-y0+h+(h32(c,s,2)%4);           // u: below the tip
        if (u<0) continue;
        v=u/h; b=-L*0.62*pow(v,0.8)-1+(u<5?0:0); d=L*0.3*pow(v,1.7)+(u<5?4-pow((u-2.4)/2.2,2)*3:0)-(u>=5&&u<11?3*sin((u-5)/6*M.PI):0);
        if (X>=b&&X<=d) { on=true; e=min(e,X-b,99); v=min(X-b,d-X); if (v<1.1) e=0; else e=min(e,v); }
      }
      if (y>=y0) { if (!on) e=99; on=true; }
      if (!on) return;
      if (e<1) return crest; if (e<2) return 1;
      v=e+paint(x,y,s)*5+(y-y0)*0.3;
      if (h32(x>>1,y>>1,s+9)%83===0) return 14;
      if (y<y0+2&&v>6&&mod(v,7)<1.1) return ramp[3];                                     // one or two strokes that follow the crest
      return rampAt(ramp,1.9-(y-y0+h)/h*0.8+(paint(x,y,s+2)-0.5)*2.6,x,y);
    });
    return done(l);
  }
  // a paper ship, rocking
  function ship6() {
    var out=[],k,l,a,c,s;
    function T(q) { var o=[],i; for (i=0; i<q.length; i+=2) o.push(q[i]*c-q[i+1]*s,q[i]*s+q[i+1]*c); return o; }
    for (k=0; k<7; k++) {
      l=spr(-24,-46,25,10); a=(k/6*2-1)*0.2; c=cos(a); s=sin(a);
      poly(l,T([-1,-42,1,-42,1,-8,-1,-8]),24); poly(l,T([-13,-32,12,-34,16,-22,14,-14,-11,-13,-7,-22]),12); poly(l,T([-9,-41,8,-42,10,-35,-8,-34]),11);
      poly(l,T([1,-45,-11,-43,1,-40]),18);
      poly(l,T([-19,-14,-15,-9,14,-9,20,-17,17,3,-14,3]),24); poly(l,T([-18,-12,-15,-7,14,-7,18,-13,18,-11,14,-5,-15,-5,-18,-9]),25);
      [[-9,-3],[-2,-3],[5,-3]].forEach(function (q) { poly(l,T([q[0],q[1]-1,q[0]+3,q[1]-1,q[0]+3,q[1]+2,q[0],q[1]+2]),21); });
      poly(l,T([2,-29,9,-30,9,-22,2,-22]),10); poly(l,T([3,-27,4,-27,4,-25,3,-25]),1); poly(l,T([7,-27,8,-27,8,-25,7,-25]),1); poly(l,T([3,-23,8,-23,8,-22,3,-22]),18);
      rim(l,0,-1,0,14); rim(l,0,0,1,15);
      out.push(done(l));
    }
    return out;
  }
  // heavy velvet: v = where in the folds, light = how much of the footlights gets there
  function velvet(f,light,x,y) {
    var s=sin(f),v=(s+1)*0.95+light*1.9+0.35*sin(f*2.3+1);
    if (s<-0.9) return light>1?16:1;
    return rampAt([1,16,16,17,18,18,19],v,x,y);
  }
  function curtains() {
    var l=lay(0.28,-262,3),side;
    each(l,function (x,y) {
      var X=x<90?x:180-x,e,f,v,TY=-46,w,li=cl((y+130)/130),h;
      // the drawn edge: sweeps down to the tie, then spills open again
      e=y<TY?16+34*pow(cl((TY-y)/100),0.62)+(y>-60?0:0):16+14*pow(cl((y-TY)/44),0.7);
      if (X>e) return;
      w=e+95; f=(X+95)/w; 
      if (abs(y-TY+(X-e)*0.3)<2.6) return abs(y-TY+(X-e)*0.3)<0.8?22:mod(X+y,3)<1?24:25;      // the cord
      if (X>e-1) return 25; if (X>e-2.2) return y%3?24:21; if (X>e-3) return 16;
      h=h32(flo((X+y*0.12)/5),flo(y/7),31);
      if (h%53===0&&abs(mod(X+y*0.12,5)-2.5)+abs(mod(y,7)-3.5)*0.7<2.3) return 1;              // moths
      v=y<TY?f*34+sin(y*0.02)*0.8:f*34+sin((y-TY)*0.12)*0.7;
      return velvet(v,li*li+(abs(y-TY)<9?-0.35:0)-cl((y-TY)/12)*0.75,x,y);
    });
    // tassels
    for (side=0; side<2; side++) for (var j=0; j<17; j++) for (var i=-2; i<=2; i++) if (abs(i)<=1+(j>4?1:0)||j<3&&abs(i)<2) px(l,(side?166:14)+i,-42+j,j<5?(i<0?22:25):(i+j)%2?24:(i<0?21:25));
    return done(l);
  }
  function valance() {
    var l=lay(0.3,-262,-88);
    each(l,function (x,y) {
      var L=61,c=flo((x-90)/L+0.5),u=((x-90)/L+0.5-c)*2-1,b=-108-15*u*u+(c?0:2),v,li;
      if (y>b+6) return; 
      if (y>b) return y>b+1.2?((x&1)?(y>b+4?24:25):y>b+3&&h32(x,1,1)%4?0:24):21;
      if (y>b-1.4) return 25; if (y>b-3) return 24;
      if (abs(u)>0.93) return 1;
      li=cl((y+150)/45);
      // swags: the folds hang between two points
      v=y+15*u*u+140; if (y<-146) return velvet(x*0.42+sin(x*0.11),0,x,y);
      return velvet(v*0.62+u*0.5,li*1.1-abs(u)*0.4,x,y);
    });
    // gilt bosses where the swags meet, each a small laughing face
    for (var i=-3; i<=4; i++) {
      var X=90+rd((i-0.5)*61),Y=-126; disc(l,X,Y,6.4,1); disc(l,X,Y,5.4,24); disc(l,X-0.6,Y+0.8,4.2,25); box(l,X-3,Y-2,2,2,1); box(l,X+2,Y-2,2,2,1); box(l,X-3,Y+1,7,2,1); box(l,X-2,Y+3,5,1,1); box(l,X-2,Y+1,5,1,22);
    }
    return done(l);
  }
  function floor6() {
    var l=floorLay(52,-7,22);
    each(l,function (x,y) {
      var s=1+y/52,X=(x-90)/s+300,b=flo(X/9),u=X/9-b,z=60/s,n,c,j=(b%2?0.4:0)+z/26,li;
      if (y===-7) return 1;
      if (y>19) return y===20?25:y===21?24:21;
      if (u<0.09) return 1; if (mod(j,1)<0.025/s&&y<14) return 1; if (u<0.2) return 13;
      n=fbm(X*3,z*2+b*31,2880,9,30,b%7+80);
      // pools of light, one in front of each lamp
      li=cl((y+4)/18)*(0.55+0.45*cos((x-90)/s*TAU/30*1.0)); 
      c=rampAt([1,15,14,13,12,25,21],1.1+(n-0.5)*2.4+cl((y+8)/24)*1.3+li*1.7,x,y);
      return h32(b,flo(j),5)%7===0&&c===14?15:c;
    });
    return done(l);
  }
  // what holds the strings, waiting in the dark for the scenery to go
  function giant6() {
    var l=lay(0.03,-150,0);
    each(l,function (x,y) {
      var X=x-92,U=abs(X),e,q,v;
      // the eyes: lit from underneath, so only the lower lids and the wet of them
      e=pow((U-37)/17,2)+pow((y+100-(U-37)*0.18)/8,2);
      if (e<1) { q=sqrt(pow(U-37+(X<0?-3:3),2)+pow(y+99,2)); return q<2.2?22:q<5.5?1:e>0.66&&y>-100?14:y>-101?(dth(x,y,2)?13:14):dth(x,y,1)?15:1; }
      if (e<1.9&&y>-97) return dth(x,y,2)?15:16;
      if (abs(y+118+U*0.0-pow((U-38)/15,2)*4)<1.5&&U>16&&U<60) return dth(x,y,1)?15:0;
      // the grin, from one side of the stage to the other
      e=y+62+pow(U/62,2)*26; q=5+17*sqrt(cl(1-pow(U/64,2)));
      if (U<64&&e>0&&e<q) { if (e<1.4||e>q-1.2) return 1; v=mod(X+200,9.5); if (v<1.1||abs(e-q*0.52)<0.8) return 1; return rampAt([15,14,13,12],e/q*3-(U/64)*1.6+(v<3?0.5:0),x,y); }
      if (U<70&&e>=q&&e<q+3) return dth(x,y,2)?16:0;
      if (U>60&&U<72&&abs(y+80-(U-66)*1.5)<14) return 1;
      return 1;
    });
    return done(l);
  }
  // The hand. (0, 0) is the middle of the control bar.
  function handFrame(a) {
    var l=spr(-62,-118,66,26),c=cos(a),s=sin(a),ox=0,oy=-14;
    function T(q) {
      var o=q.slice(); o[0]=(q[0]-ox)*c-(q[1]-oy)*s+ox; o[1]=(q[0]-ox)*s+(q[1]-oy)*c+oy; o[2]=(q[2]-ox)*c-(q[3]-oy)*s+ox; o[3]=(q[2]-ox)*s+(q[3]-oy)*c+oy; return o;
    }
    function shade(tag,nx,ny,x,y,k,d) {
      var v;
      if (tag===1) { v=ny; return v<-0.45?25:v<0.35?24:15; }                                       // wood
      if (tag===2) return d>0.86?16:nx*0.5+ny*0.5>0.3?16:nx<-0.62?2:1;                                // sleeve
      if (tag===3) { v=-nx*0.3+ny*0.7; return d>0.9?16:v>0.35?19:v>-0.2?18:17; }                      // cuff
      // kid leather gone grey: the light comes from the footlights, far below
      v=ny*1.35-nx*0.75+0.35*(1-d)+(paint(x*1.4,y*1.4,33)-0.5)*1.5;
      if (nx>0.62&&ny<0.45) return 17;
      return rampAt([15,14,13,12,11,10,23],v*2.1+2.9-(tag===5?0.7:0),x,y);
    }
    var B=[[-46,0,46,0,2.6,2.6,1],[-20,-7,20,8,2.2,2.2,1],
      [30,-128,22,-86,19,17,2],[23,-85,20,-76,17.5,16.5,3],
      // thumb behind, laid along the bar
      [19,-50,33,-30,9,7,5],[33,-30,31,-9,7,5.4,5],
      [19,-72,13,-60,12,14.5,0],[14,-58,4,-36,16.5,15,0],
      // little, ring, middle, index
      [18,-36,23,-19,7,6,0],[23,-19,18,0,6,4.6,0],
      [9,-33,11,-12,7.6,6.5,0],[11,-12,7,5,6.5,4.8,0],
      [-2,-33,-4,-11,7.8,6.8,0],[-4,-11,-5,7,6.8,4.9,0],
      [-11,-39,-23,-20,7.6,6.8,0],[-23,-20,-18,1,6.8,4.8,0]],i;
    for (i=0; i<B.length; i++) limb(l,T(B[i]),shade,i===7||i>7&&!(i&1)?0:1);
    // stitched darts on the back of the glove, and a hole a finger has worn through
    [[-1,-55,-5,-41],[7,-56,4,-40],[15,-55,13,-41]].forEach(function (q) { q=T(q); line(l,q[0],q[1],q[2],q[3],14); line(l,q[0]+1,q[1],q[2]+1,q[3],10); });
    var h=T([-19,-1,-19,-1]); disc(l,h[0],h[1],2.1,1); px(l,h[0],h[1],18);
    // holes for the strings
    for (i=0; i<4; i++) { h=T([SX4[i],0,0,0]); box(l,rd(h[0])-1,rd(h[1])-1,2,3,1); }
    var o=Pix.outline(l.img,1); l.img=o;
    return done(l);
  }
  var WP6=[0.12,0.16,0.21],SX4=[-43,-31,32,43];
  var MASKS6=null,MROW=[
    ['...aaaaaaa...','..aaaaaaaaa..','.aaaaaaaaaab.','.a11aaaaa11b.','.1111aaa1111.','.a111aaa111b.','.aaaaabaaaab.','.aaaaabaaabb.','.a1aaaaaaa1b.','.a1jjjjjjj1b.','..11a1a1a11..','..b1111111b..','...baaaabb...','....bbbbb....'],
    ['...aaaaaaa...','..aaaaaaaaa..','.aaaaaaaaaab.','.aaa1aaa1aab.','.aa11aaa11ab.','.a111aaa111b.','.aiaaabaaaib.','.aiaaabaaaib.','.aiaaaaaaabb.','.aaa11111ab..','..a1111111b..','..a1aaaaa1b..','...baaaabb...','....bbbbb....'],
    ['....ppppp....','..lppppppoo..','.lpppppppppo.','.lp11ppp11po.','.p1111p1111o.','.pp11pop11po.','.ppppllpoppo.','.pppllllooo..','..ppolloopo..','..pp1111oo...','..op1jj1oo...','...o1111o....','...oopooo....','....ooo......'],
    ['...bbbbbbb...','..bbbbbbbbb..','.bb1bbbbb1cc.','.b111bbb111c.','.b111bbb111c.','.bb1bbbbb1bc.','.bbbbbcbbbbc.','.bbbb111bbbc.','.bbb11111bcc.','.bbb11111bc..','..bb11111bc..','..bb11111c...','...bc111cc...','....ccccc....'],
    // from behind: they are only masks
    ['...ooooooo...','..o1111111o..','.o111111111o.','.o111111111o.','.1111111111g.','.h1111i1111g.','.1hhhhihhhh1.','.11111i11111.','.1111i1i1111.','.111i111i111.','..11i111i11..','..11111i111..','...1111111...','....11111....']
  ];
  function lip6() {
    // the edge of the stage, tin hoods on it, seen from the seats
    var l=lay(1.22,8,62),x,i,y;
    box(l,l.ox,22,l.w,40,1); box(l,l.ox,22,l.w,1,24); box(l,l.ox,25,l.w,1,16);
    for (x=l.ox-mod(l.ox,30)-15; x<l.ox+l.w; x+=30) for (i=-7; i<=7; i++) for (y=0; y<10; y++) if (pow(i/7.5,2)+pow((9-y)/9.5,2)<1) {
      px(l,x+i,13+y,pow((abs(i)+1)/7.5,2)+pow((10-y)/9.5,2)>=1?(y<2?22:y<5?25:24):y>7?15:1);
    }
    return done(l);
  }
  function seats6(p,y0,W) {
    var l=lay(p,y0-2,62),i,x,y,u;
    for (i=flo((l.ox-90)/W)-1; i*W+90<l.ox+l.w+W; i++) { x=i*W+90;
      for (y=0; y<62; y++) for (u=-(W/2-1); u<=W/2-1; u++) { var c=y0+4*pow(u/(W/2),2)+(abs(u)>W/2-3?2:0); if (y0+y>=c) px(l,x+u,y0+y,y0+y<c+1?17:y0+y<c+2&&abs(u)<W/2-3?16:1); }
    }
    return done(l);
  }
  // [x, row, face]; the order in which they turn round to look at you
  var SEAT=[[92,0,0],[37,1,1],[148,1,2],[-22,0,3],[204,0,0],[64,0,1],[-77,1,0],[261,1,3],[120,0,3],[8,0,2],[176,0,0],[-133,1,2],[316,1,1],[-50,0,1],[232,0,2],[92,1,0],[-105,0,3],[288,0,0]];
  // pieces of scenery, in the order in which they fall. k = kind: 0 flat of sky, 1 cloud, 2 ship, 3 wave, 4 moon
  var PIECE=[[1,0],[0,3],[2,0],[0,1],[3,0],[1,1],[0,4],[4,0],[0,0],[3,1],[0,2],[3,2]];
  function build6() {
    var a={ sky:[],hand:[] },i;
    for (i=0; i<5; i++) a.sky.push(J('6s'+i,function () { return skyFlat(-22+i*45,-22+(i+1)*45,i); },true));
    a.moon=J('6m',moon6,true); a.cloud=[J('6k0',function () { return cloud6(38,22,5); }),J('6k1',function () { return cloud6(30,18,9); })]; a.ship=J('6p',ship6);
    a.wave=[J('6w1',function () { return wave6(0.12,-34,15,27,[1,26,26,27],28,1); },true),J('6w2',function () { return wave6(0.16,-23,14,31,[1,26,27,28],11,2); },true),J('6w3',function () { return wave6(0.21,-11,13,36,[1,2,26,27],12,3); },true)];
    a.cur=J('6c',curtains,true); a.val=J('6v',valance,true); a.floor=J('6f',floor6,true); a.giant=J('6g',giant6); a.lip=J('6l',lip6); a.seat=[J('6e0',function () { return seats6(1.4,29,28); }),J('6e1',function () { return seats6(1.6,46,34); })];
    for (i=0; i<HN; i++) a.hand.push(J('6h'+i,function () { return handFrame((i/(HN-1)*2-1)*HA); }));
    MASKS6=MROW.map(function (q) { return Pix.toCanvas(Pix.parse(q)); });
    // the same faces in the dark of the stalls
    MASKS6.push.apply(MASKS6,MROW.slice(0,4).map(function (q) { return Pix.toCanvas(Pix.remapped(Pix.parse(q),{ 10:12,11:13,12:14,25:24,21:25,24:15,19:18 })); }));
    for (i=0; i<PIECE.length; i++) FELL[i]=UP;
    return (Z.BUILT[6]=A6=a);
  }
  // A flat falls on its face: it shortens from the top while its foot stays put.
  function flatDown(g,l,x,fy,age,foot) {
    if (age<0) { g.drawImage(l.cv,rd(x)+l.ox,fy+l.oy); return; }
    if (age>0.5) return;
    var h=max(1,rd(l.h*cos(pow(age*2,2.4)*1.57)));
    g.drawImage(l.cv,0,0,l.w,l.h,rd(x)+l.ox,fy+l.oy+l.h-h,l.w,h);
  }
  function puff(g,x,y,w,age,n) {
    var a=age-0.48,i,q; if (age<0||a<0||a>0.7) return;
    for (i=0; i<n; i++) { q=h32(i,3,6)%100/100; dot(g,a<0.25?12:a<0.45?13:14,x+(i/n-0.5)*w*(1+a*0.5),y-sin(min(1,a*2)*1.57)*q*18,a<0.35?3:2,a<0.3?2:1); }
  }
  function draw6(g,t,cx,fy,o) {
    var a=A6||build6(),n=PIECE.length,i,q,age,x,y,s,l,jump=t<last6||t-last6>0.4,b;
    last6=t;
    for (i=0; i<n; i++) { if (jump||o.k<(i+0.7)/n) FELL[i]=UP; if (o.k>=(i+0.7)/n&&FELL[i]===UP) FELL[i]=jump?t-9:t; }
    // it breathes, a little
    g.drawImage(a.giant.cv,rd(a.giant.ox-cx*0.03),fy+a.giant.oy+rd(sin(t*0.8)*1.5));
    b=mod(t,5.3)<0.16; if (b) { dot(g,1,20-cx*0.03,fy-112,148,20); }
    // sky first, then things in front of it; the fallen are skipped
    for (i=0; i<n; i++) if (PIECE[i][0]===0) { l=a.sky[PIECE[i][1]]; flatDown(g,l,-cx*0.06,fy,t-FELL[i]); }
    for (i=0; i<n; i++) {
      if (PIECE[i][0]===0) { if (t>=FELL[i]&&t-FELL[i]<1.3) puff(g,a.sky[PIECE[i][1]].ox+22-cx*0.06,fy-34,60,t-FELL[i],12); continue; }
      if (PIECE[i][0]!==4) continue;
      age=t-FELL[i]; if (age>1) continue;
      x=MOONX-cx*0.08+sin(t*0.6)*2; y=fy+MOONY+rd(sin(t*0.9)*1.4);
      if (age<0) { dot(g,13,x-14,fy-262,1,262+MOONY-22); dot(g,13,x+13,fy-262,1,262+MOONY-22); } else y+=age*age*170;
      putAt(g,a.moon,x,y);
      // it watches whoever is winning
      s=o.hand?max(-2,min(2,(o.hand.x-90)/30)):sin(t*0.5)*2.4; dot(g,1,x-17+s,y-6,3,4); dot(g,1,x+7+s,y-6,3,4);
    }
    for (i=0; i<n; i++) if (PIECE[i][0]===1) {
      age=t-FELL[i]; if (age>0.9) continue; q=PIECE[i][1];
      x=(q?146:112)-cx*0.1+sin(t*0.22+q*2)*(q?9:-12); y=fy+(q?-62:-86); if (age>0) y+=age*age*160; else { dot(g,13,x-8,fy-262,1,262+(q?-62:-86)-8); dot(g,13,x+9,fy-262,1,262+(q?-62:-86)-8); }
      putAt(g,a.cloud[q],x,y);
    }
    for (s=0; s<3; s++) {
      if (s===1) for (i=0; i<n; i++) if (PIECE[i][0]===2) {
        age=t-FELL[i]; if (age>0.8) break; q=sin(t*0.9);
        putAt(g,a.ship[max(0,min(6,rd((q*0.9+1)*3+(age>0?age*8:0))))],128-cx*0.14+sin(t*0.3)*8,fy-32+rd(cos(t*0.9)*2)+(age>0?age*age*110:0));
      }
      for (i=0; i<n; i++) if (PIECE[i][0]===3&&PIECE[i][1]===s) {
        q=t*(0.75-s*0.08)+s*2.1; flatDown(g,a.wave[s],-cx*WP6[s]+sin(q)*(8+s*3)*(s&1?-1:1),fy+(t<FELL[i]?rd(cos(q)*1.6):0),t-FELL[i]);
        if (t>=FELL[i]) puff(g,90,fy-6,190,t-FELL[i],26);
      }
    }
    put(g,a.cur,cx,fy); put(g,a.val,cx,fy);
    shear(g,a.floor,cx,fy);
    // dust hanging in the light of the footlights
    for (i=0; i<26; i++) { q=(i*0.618+t*(0.02+(i%4)*0.008))%1; dot(g,q<0.35?21:q<0.6?25:24,mod(i*43.7-cx*0.7+sin(t*0.6+i)*6,o.w+12)+o.left-6,fy+10-q*120,1); }
  }
  function front6(g,t,cx,fy,o) {
    var a=A6,i,j,q,x,y,hx,hy,ang,c,s,x0,y0,x1,y1,d,turned,f,lx;
    // the glow standing on each lamp
    for (x=-15-30*8; x<450; x+=30) {
      lx=x-cx*1.22; if (lx<-16||lx>200) continue; j=h32(x,flo(t*6),4)%3;
      for (i=0; i<9; i++) { q=8-i+(j===0?1:0); g.fillStyle=P[i<3?23:i<5?22:i<7?21:25]; if (i<2) g.fillRect(rd(lx)-q+2,fy+14-i,q*2-3,1); else for (d=-q+((i>>1)&1); d<=q; d+=i<5?2:3) g.fillRect(rd(lx)+d,fy+14-i,1,1); }
    }
    put(g,a.lip,cx,fy);
    // the audience: nobody, in masks
    turned=o.k*SEAT.length*0.9+1.2;
    for (j=0; j<2; j++) {
      for (i=0; i<SEAT.length; i++) {
        q=SEAT[i]; if (q[1]!==j) continue; x=q[0]-cx*(j?1.6:1.4)+(j?0:0); if (x<-10||x>190) continue;
        f=i<turned; y=(j?35:18)+(f?abs(sin(t*9+i*1.7))*(sin(t*0.7+i)>0.2?1.6:0):0);
        g.drawImage(MASKS6[f?(j?0:0)+q[2]+(o.k>0.5?0:5):4],rd(x)-6,fy+rd(y));
      }
      put(g,a.seat[j],cx,fy);
    }
    // the hand and what hangs from it
    hx=(o.hand?o.hand.x:122+cx+sin(t*0.45)*7)-cx; hy=fy+(o.hand?o.hand.y:-93+sin(t*0.8)*3); ang=o.tilt||sin(t*0.62)*0.4; ang=max(-1,min(1,ang));
    i=rd((ang+1)/2*(HN-1)); ang=(i/(HN-1)*2-1)*HA; c=cos(ang); s=sin(ang);
    if (o.strings) for (j=0; j<4; j++) {
      x0=hx+SX4[j]*c-14*s; y0=hy+SX4[j]*s+14*c-14; q=o.strings[j];
      if (!q) { for (d=0; d<12; d++) dot(g,12,x0+sin(t*1.7+j)*d*d*0.03,y0+d,1); continue; }                              // cut
      x1=q[0]-cx; y1=fy+q[1]; d=max(1,abs(y1-y0)); 
      for (y=0; y<d; y+=2) { f=y/d; g.fillStyle=P[1]; g.fillRect(rd(x0+(x1-x0)*f)+1,rd(y0+(y1-y0)*f),1,2); g.fillStyle=P[f>0.7?21:f>0.35?11:12]; g.fillRect(rd(x0+(x1-x0)*f+sin(f*M.PI)*sin(t*21+j*2)*0.7),rd(y0+(y1-y0)*f),1,2); }
      dot(g,22,x1-1,y1-1,3,1); dot(g,21,x1-1,y1,3,1);
    }
    putAt(g,a.hand[i],hx,hy);
  }
  Z.BUILD[6]=build6; Z.DRAW[6]=draw6; Z.FRONT[6]=front6;

  // ==============================================================================================
  // 7. THE LATE MIRROR. Mirrors facing mirrors; every reflection is a little further from the truth.
  //    o.k: somebody in the farthest one comes a step nearer. He is never seen to move: the candles go out first.
  //    o.reflect(g, pane): called for each big pane in view, clipped to its glass. Draw what the pane should show; the
  //    cold and the dirt of the glass are laid over it. pane = { i, x, y, w, h (the glass, screen px), floorY (where a
  //    reflected foot stands), wx (world x that is mirrored at the middle of the pane) }. The object is reused.
  //    R.Art.arena7panes(cam, o) -> the same objects for all six panes, `on` = in view.
  // ==============================================================================================
  var A7=null,EY=-44,FH7=38,CH7=86,HW=50,                              // eye line, floor and ceiling below and above it, half width
    S7=[1,0.69,0.5,0.375,0.29,0.228,0.18],N7=6,STEP7=6,
    PX7=[-85,-35,15,165,215,265],PW=34,PT=-116,PB=-12,             // the big panes: centres, width, top, bottom
    PANES=PX7.map(function (x,i) { return { i:i,x:0,y:0,w:PW,h:PB-PT,floorY:0,wx:0,on:false }; }),
    CX7=[37,143,-60,240],HIM7=[0.235,0.3,0.39,0.5,0.64,0.8,0.98],step7=0,flick7=-9,last7=-9;
  function dim7(c) { return c===28||c===8||c===9||c===10?27:c===27||c===7||c===31?26:c===26||c===6||c===5?2:c===21||c===22?24:c===25?15:1; }
  // The hole in frame i, as a signed distance in px (negative inside). Tall, with a pointed arch.
  function hole(X,y,s) {
    var w=43*s,top=EY-72*s,spring=EY-40*s,r,e;
    X=abs(X);
    if (y>spring) return max(X-w,y-(EY+34*s));
    r=w*1.35; e=w-r; return max(sqrt(pow(X-e,2)*(1)+pow((y-spring)*(sqrt(r*r-e*e)/(spring-top)),2))-r,-99);
  }
  // a carved frame, by distance from the glass
  function carve(d,along,s,nx,ny,x,y) {
    var u=d/s,v;
    if (u<1.2) return 28; if (u<2.1) return 1;
    if (u>6.2) return u<7.2?6:1;
    v=sin(along/s*0.95)*1.1+(3.9-abs(u-3.9))*0.85-nx*0.9-ny*0.5;
    return rampAt([1,2,26,3,5,27,28],v+1.1,x,y);
  }
  // the inside of the corridor between frame i and frame i+1
  function hall(X,y,i) {
    var a=abs(X)/HW,b=(y-EY)/FH7,c=(EY-y)/CH7,s=max(a,b,c),z=1/s,z0=1/S7[i],z1=1/S7[i+1],q=(z-z0)/(z1-z0),h=(y-EY)/s,far=cl(1-s),lum=far*far*3.6,L=X<0,v,u,n;
    if (s===b) {                                                                          // the floor
      u=flo(X/s/14.3+50.5)+flo(z*2.6); if (i===3) u++;                                          // in one of them the tiles are the other way round
      if (i===1&&X>-10*s) { v=(X/s+20-(q-0.5)*30)/60; if (abs(q-0.5)<0.16+0.1*(1-X/s/HW)&&X/s>-12+rnd(y,1,1)*8) return X/s>18?25:24; }                  // the light from the open door
      return u&1?rampAt([1,1,2,26,27],lum+0.2,x7,y7):rampAt([2,2,26,27,28],lum*1.05+(1-abs(X/s)/60)*0.8,x7,y7);
    }
    if (s===c) return mod(z*3,1)<0.18||abs(abs(X/s)-25)<1.2?1:rampAt([1,1,2,26],lum*0.8,x7,y7);
    // walls: on the left a mirror, on the right a door
    if (h>30) return h>31.5?2:27; if (h<-78) return 2;
    if (L) {
      if (q>0.3&&q<0.88&&h>-66&&h<24) {
        if (q<0.35||q>0.83||h<-63||h>21.5) return i<3?28:27;
        v=(q-0.35)/0.48; return abs(mod(h*0.02+v*0.9,1)-0.5)<0.09&&dth(x7,y7,2)?27:rampAt([1,2,26,27,28],lum+0.7+(h+66)/90*0.7,x7,y7);
      }
    } else if (q>0.26&&q<0.8&&h>-40) {
      if (q<0.31||q>0.75||h<-37.5) return i===1?25:5;
      if (i===1) return q<0.44?15:h>-10&&h<-4&&q>0.66?22:rampAt([24,25,21,22],(h+40)/70*2.4+(q-0.5)*2,x7,y7);                       // open. Someone has left a light on.
      if (abs(q-0.68)<0.04&&abs(h+2)<2) return 28;
      return abs(mod(h+40,26)-13)<10&&q>0.37&&q<0.62?2:3;
    }
    n=mod(z*9,1)<0.12?0.8:0;
    return rampAt([1,2,26,27,28],lum*0.9+0.45+n-(h<-40?0.5:0),x7,y7);
  }
  var x7=0,y7=0;
  function level(i) {
    var s=S7[i],l=i?spr(rd(90-HW*s-34),-150,rd(90+HW*s+34),-1):lay(0.5,-262,-5),tilt=i===2?0.055:0;
    l.p=0.5*s; each(l,function (x,y) {
      var X=x-90,d,h,a,o,nx,ny,D=99,c,m; x7=x; y7=y;
      a=X*cos(tilt)-(y-EY)*sin(tilt); h=EY+X*sin(tilt)+(y-EY)*cos(tilt);
      d=hole(a,h,s);
      if (d<=0) {
        if (i<N7-1&&max(abs(X)/HW,(y-EY)/FH7,(EY-y)/CH7)<=S7[i+1]+0.012) return 0;       // the next mirror shows here
        if (i===N7-1) { c=cl(1-sqrt(pow(X/12,2)+pow((y-EY+2)/18,2))); return rampAt([26,27,28,9],c*3.4,x,y); }
        return hall(X,y,i);
      }
      o=h>EY-40*s; nx=o?(a<0?-1:1):a/(43*s); ny=o?0:-0.8;
      if (d<7.2*s) return carve(d,o?h:abs(a)*1.2+h*0.6,s,-nx,-ny,x,y)||1;
      if (i) return y<EY-72*s-9*s?1:h32(x>>2,y>>2,i)%6?1:2;
      return wall7(x,y);
    });
    return l;
  }
  function paneD(x,y) {                  // signed distance to the nearest big pane, or 99
    var i,b=99,X,d,w=PW/2,sp=PT+20;
    for (i=0; i<6; i++) { X=abs(x-PX7[i]); if (X>w+12) continue; d=y>sp?max(X-w,y-PB):sqrt(X*X*0.9+pow((y-sp)*w/20,2))-w*0.985; b=min(b,d); }
    return b;
  }
  function wall7(x,y) {
    var d=paneD(x,y),u,v,c,X=abs(x-90),i;
    if (d<=0) return 0;
    if (d<6) {
      if (d<1.2) return 28; if (d<2) return 1; if (d>5) return y<PT+14?27:5;
      v=sin((y>PT+20?y:x*1.1+y*0.4)*1.05)*1.1+(3.4-abs(d-3.5))*0.7+(y<PT+20?0.9:0); return rampAt([1,2,26,3,5,27],v+0.7,x,y);
    }
    // skirting
    if (y>-11) return y===-10?27:y===-9?26:y===-6?1:2;
    // a crest over each pane: a face with nothing on it
    for (i=0; i<6; i++) { u=x-PX7[i]; v=y-(PT-9); if (u*u/36+v*v/64<1) return u*u/36+v*v/64>0.72?(u<0?27:5):abs(u)>1.2&&abs(u)<4&&abs(v+1)<1?1:rampAt([2,26,5,27,28],2.2-u*0.25-v*0.13,x,y); if (abs(u)<19&&abs(v-7+abs(u)*-0.42+4)<1.4+ (h32(u>>1,1,1)&1)) return u<0?27:26; }
    if (y<-140) return y===-141?27:y===-142?1:y<-150&&dth(x,y,2)?1:2;
    // damask that has begun to look like something
    u=mod(x-90,22)-11; v=mod(y+flo((x-90)/22)*13,26)-13; c=abs(u)/8+abs(v)/12;
    if (c<1&&(c>0.82||abs(abs(u)-3)<1&&abs(v+3)<1.4||abs(v-5)<0.8&&abs(u)<4)) return dth(x,y,2)?26:2;
    return y>-40&&dth(x,y,1)?1:2;
  }
  // what the glass holds when nobody stands before it, and what lies over what it holds
  function glass7() {
    var a=[],k;
    for (k=0; k<3; k++) (function (k) {
      var u=spr(0,0,PW,PB-PT),o=spr(0,0,PW,PB-PT);
      each(u,function (x,y) {
        var X=x-PW/2,f=y/(PB-PT),n=fbm(x+k*50,y,300,20,30,k+70),b=y-(PB-PT-14);
        if (b>0) return (flo(X/(4+b*0.35)+20)+flo(b/3.4))&1?1:26;                      // the floor goes on in there
        if (b===0) return 27;
        if (abs(X-(k-1)*5)<5-(k===1?0:1)&&y>34&&b<-1) return abs(X-(k-1)*5)>(k===1?3.4:2.4)||y<36?26:1;    // a doorway that is not in the room
        return rampAt([1,2,26,27],0.6+f*0.9+(n-0.5)*2,x,y);
      });
      each(o,function (x,y) {
        var g=x+y*0.55-k*17,q=mod(g,58),e=min(x,PW-1-x,PB-PT-1-y),n=fbm(x+k*90,y,300,9,9,k+20);
        if (e<7&&n>0.4+e*0.035) return n>0.5+e*0.03?1:15;                             // the silver has rotted
        q+=n*3; if (n>0.5&&q>1&&q<7&&dth(x,y,q<2||q>5?1:2)) return n>0.62?28:27; if (n>0.45&&q>10&&q<12&&dth(x,y,1)) return 27;
        return;
      });
      a.push([done(u),done(o)]);
    })(k);
    return a;
  }
  // He has your hood and your shoulders. The arms are too long.
  function him(s,n) {
    var H=rd(66*s),W=ceil(20*s),l=spr(-W-3,-H-ceil(8*s),W+4,2),B,i,near=n>3;
    function shade(tag,nx,ny,x,y,k,d) {
      if (tag===1) return near?(d<0.55&&ny>-0.5?1:2):1;
      if (tag===2) return n>4?(nx<-0.2?9:8):n>2?7:27;
      if (n>2&&d>0.84&&y<-9*s&&(nx<-0.3||ny<-0.6)) return 28;
      return n>3&&y>-46*s&&mod(x*(1-y*0.004)/s+sin(y*0.09)*0.8,4.6)<1?26:n>3&&mod(x*(1-y*0.004)/s+sin(y*0.09)*0.8,4.6)<2?2:1;
    }
    B=[[-4,-2,-4,-24,2.4,3,0],[4,-2,4,-24,2.4,3,0],[0,-7,0,-42,9.5,6.8,0],[-8,-46,8,-46,4,4,0],[-10,-45,-12,-26,2.6,2,0],[-12,-26,-11,-13,2,1.4,0],
      n>5?[10,-45,16,-52,2.6,2.2,0]:[10,-45,12,-26,2.6,2,0],n>5?[16,-52,13,-62,2.2,1.6,0]:[12,-26,11,-13,2,1.4,0],[1.2,-51,1.6,-56,5.6,5.6,0],[1.6,-56,-0.5,-63.5,5.6,1.8,0],[2.2,-54,2.6,-57,3.6,3.4,1]];
    for (i=0; i<B.length; i++) limb(l,B[i].map(function (v,j) { return j<6?v*s:v; }),shade,0);
    if (n>2) each(l,function (x,y,c) {                          // the mist he brings with him, so that he is always a hole in something
      var d=sqrt(pow(x/(18*s),2)+pow((y+36*s)/(35*s),2)); return c||d>1?undefined:rampAt([0,26,26,27,28],(1-d)*6.5+0.3,x,y)||undefined;
    });
    if (n<3) { rim(l,0,-1,0,27); rim(l,0,1,0,26); }
    // hands: pale, and one of them, at the end, is against the glass
    if (n>1) { var hx=rd(-11*s),hy=rd(-11*s); for (i=0; i<(n>3?3:1); i++) box(l,hx-1+i,hy-(i===1?0:1),1,n>3?5:2,n>4?9:7); hx=rd(11*s); if (n<6) for (i=0; i<(n>3?3:1); i++) box(l,hx-1+i,hy-(i===1?0:1),1,n>3?5:2,n>4?8:27); }
    if (n>5) { box(l,rd(13*s)-3,rd(-64*s),6,5,9); for (i=0; i<4; i++) box(l,rd(13*s)-3+i*2-(i>2?0:0),rd(-64*s)-(i===0||i===3?3:5),1,6,10); box(l,rd(13*s)+3,rd(-64*s)+1,2,1,9); }
    // eyes, when he is close enough
    if (n>3) { px(l,rd(0.9*s),rd(-55*s),n>4?10:28); px(l,rd(0.9*s)+max(2,rd(3.4*s)),rd(-55*s)-(n>5?1:0),n>4?10:28); }
    return done(l);
  }
  function floor7() {
    var l=floorLay(60,-5,60);
    each(l,function (x,y) {
      var s=1+y/60,X=(x-90)/s+400,z=60/s,u=X/19,v=z/7.5,a=mod(u,1),b=mod(v,1),ch=(flo(u)+flo(v))&1;
      if (y===-5) return 1;
      if (a*19*s<1||b*7.5<0.62/s) return y>30?2:26;
      if (b*7.5<1.3/s&&!ch) return y<16?27:26;                       // a polished edge
      if (ch) return dth(x,y,y>18?3:2)?1:undefined;
      return h32(x+flo(y/2)*7,y,3)%67===0?26:undefined;
    });
    return done(l);
  }
  function build7() {
    var a={ lv:[],him:[] },i,l,m,x,y,c,f;
    for (i=0; i<N7; i++) a.lv.push(J('7l'+i,function () { return level(i); },true));
    a.glass=J('7g',glass7,true); a.floor=J('7f',floor7,true);
    for (i=0; i<=STEP7; i++) a.him.push(J('7h'+i,function () { return him(HIM7[i],i); }));
    // the black floor remembers the wall
    l=a.lv[0]; m=lay(0.5,-5,60);
    each(m,function (x,y) {
      var Y=-12-flo((y+5)*1.9),j,c; if ((y&1)&&y>14&&dth(x,y,2)) return 1;
      function look(x) { var c=at(l,x,Y),j; if (!c&&abs(x-90)<HW) for (j=1; j<N7&&!c; j++) c=at(a.lv[j],x,Y); return dim7(c||26); }
      x+=(y>>2)&1; j=look(x-1); c=look(x); if (c!==j&&c!==look(x+1)&&(c===27||c===26)) c=j; return y>26&&c>1&&dth(x,y,min(4,(y-18)>>3))?1:y>10&&c===27?26:c;
    });
    a.refl=done(m);
    a.lv.forEach(done);
    a.flame=[];
    [['..s..','.svs.','.vav.','.vav.','..v..'],['.s...','.svs.','.vav.','.vav.','..v..'],['...s.','.svs.','.vav.','.vav.','..v..'],
     ['..v..','.vav.','.vav.','.svs.','..s..'],['..v..','.vav.','.vav.','.svs.','.s...'],['..v..','.vav.','.vav.','.svs.','...s.']].forEach(function (q) { a.flame.push(Pix.toCanvas(Pix.parse(q))); });
    l=spr(-13,-13,14,14); each(l,function (x,y) { var d=sqrt(x*x+y*y); return d<3.4&&dth(x,y,2)?31:d<12.5&&dth(x,y,d<8?2:1)&&(d<9||(x+y)%4===0)?27:undefined; }); a.halo=done(l);
    // candle on a bracket, and its opposite: the wax runs up
    a.cand=[0,1].map(function (k) {
      l=spr(-6,-14,7,14); f=k?-1:1;
      box(l,-1,k?-8:-1,3,10,8); box(l,-1,k?-8:-1,1,10,10); box(l,1,k?-8:-1,1,10,6); px(l,-2,f*3,9); px(l,2,f*2,7); px(l,2,f*3+f,7);
      box(l,-4,k?-10:9,9,1,27); box(l,-3,k?-11:10,7,1,5); box(l,-1,k?-13:11,3,2,26);
      return done(l);
    });
    l=spr(-7,-9,8,10); [[-5,-3,5],[-2,-7,8],[1,-7,8],[4,-4,6]].forEach(function (q) { box(l,q[0],q[1],2,q[2],27); px(l,q[0],q[1],28); }); box(l,-5,2,10,6,27); box(l,-6,4,1,3,27); box(l,6,1,2,3,27);
    each(l,function (x,y,c) { return c&&!dth(x,y,3)?0:c; }); a.print=done(l);
    // nearest of all: the edges of mirrors we are standing among
    l=a.fg=lay(1.4,-262,62);
    [[-196,1],[376,-1]].forEach(function (q) {
      for (y=-262; y<62; y++) { x=q[0]; c=26; box(l,q[1]>0?x-c:x,y,c,1,1); px(l,q[1]>0?x:x-1,y,27); px(l,q[1]>0?x-1:x,y,1); px(l,q[1]>0?x-4:x+3,y,mod(y,6)<4?26:5); }
    });
    done(l);
    return (Z.BUILT[7]=A7=a);
  }
  function setPanes(cx,fy,w,left) {
    for (var i=0; i<6; i++) { var q=PANES[i]; q.x=rd(PX7[i]-PW/2-cx*0.5); q.y=fy+PT; q.floorY=fy-22; q.on=q.x<left+w&&q.x+PW>left; q.wx=q.x+PW/2+cx; }
    return PANES;
  }
  R.Art.arena7panes=function (cam,o) { o=Z.opts(o); return setPanes(cam&&cam.x||0,o.floorY-rd(cam&&cam.y||0),o.w,o.left); };
  function draw7(g,t,cx,fy,o) {
    var a=A7||build7(),n=min(STEP7,flo(o.k*STEP7+0.02)),i,j,q,x,y,s,l,out,f;
    if (t<last7||t-last7>0.4) { step7=n; flick7=-9; } else if (n!==step7) { step7=n; flick7=t; }
    last7=t; out=t-flick7<0.22; j=max(0,min(N7-1,N7-n));              // he is drawn over mirror j, and the nearer ones over him
    for (i=N7-1; i>=0; i--) {
      l=a.lv[i]; s=S7[i];
      if (i===0) {
        // the big panes lie in the near wall
        setPanes(cx,fy,o.w,o.left);
        for (q=0; q<6; q++) if (PANES[q].on) {
          f=PANES[q]; y=a.glass[q%3];
          g.drawImage(y[0].cv,f.x,f.y);
          if (o.reflect) {
            g.save(); g.beginPath(); g.rect(f.x,f.y,PW,f.h); g.clip(); o.reflect(g,f);
            g.globalCompositeOperation='multiply'; g.globalAlpha=0.75; g.fillStyle=P[28]; g.fillRect(f.x,f.y,PW,f.h);
            g.globalCompositeOperation='source-over'; g.globalAlpha=0.3; g.fillStyle=P[26]; g.fillRect(f.x,f.y,PW,f.h);
            g.restore();
          }
          if (o.k>0.3+q*0.09) g.drawImage(a.print.cv,f.x+(q*7)%16,f.y+34+(q*13)%22);
          g.drawImage(y[1].cv,f.x,f.y);
        }
      }
      put(g,l,cx,fy);
      if (i===j&&!out) putAt(g,a.him[n],90-cx*0.5*HIM7[n],fy+EY+rd(FH7*HIM7[n]));
      // the candle on the left wall of each stretch; in the second it burns downward
      if (!out&&i<4) {
        s=(S7[i]*0.78+S7[i+1]*0.22); x=rd(90-HW*s*0.99-cx*0.5*s); y=fy+rd(EY-6*s); f=h32(i,flo(t*6),2)&1; q=i===1?1:-1;
        dot(g,28,x,y,i<2?2:1,max(2,rd(7*s))); dot(g,10,x,y+(q>0?rd(7*s):-1-(i<2?1:0)),i<2?2:1,i<2?2:1); dot(g,31,x+(f&&i<2?1:0),y+(q>0?rd(7*s)+(i<2?2:1):-2-(i<2?2:0)),1,i<2?2:1);
      }
    }
    // two candles on the near wall, either side. Look at them.
    for (i=0; i<4; i++) {
      x=rd(CX7[i]-cx*0.5); if (x<-14||x>194) continue; y=fy-60; q=i===1||i===2?1:0;
      if (!out) putAt(g,a.halo,x,y+(q?7:-5));
      putAt(g,a.cand[q],x,y);
      if (!out) g.drawImage(a.flame[(q?3:0)+h32(i,flo(t*5+i),2)%3],x-2,y+(q?2:-6));
    }
    put(g,a.refl,cx,fy);
    // light standing in the floor
    if (!out) for (i=0; i<17; i++) { q=h32(i,flo(t*4),3)%3; x=90-cx*0.5; if (n<5) dot(g,i<7?28:27,x-3-q+(i&1),fy-3+i*2,5+q); if (i&1) { dot(g,i<5?31:i<11?27:26,37-cx*0.5-1+(q&1),fy+6+i,2); dot(g,i<5?31:i<11?27:26,143-cx*0.5-1+(q&1),fy+6+i,2); } }
    shear(g,a.floor,cx,fy);
  }
  function front7(g,t,cx,fy,o) {
    put(g,A7.fg,cx,fy);
    // dust, falling upward, and only in the corner of the eye
    for (var i=0; i<9; i++) dot(g,i%3?26:27,mod(i*47-cx*1.2+sin(t*0.2+i)*4,o.w+20)+o.left-10,fy+30-((i*0.618+t*0.011*(1+i%3))%1)*170,1);
  }
  Z.BUILD[7]=build7; Z.DRAW[7]=draw7; Z.FRONT[7]=front7;
})(globalThis.RIVAL=globalThis.RIVAL||{});
