// SHOW ME MY RIVAL - the lens of the seventh fight: three layers at twice the pixel density become one picture, 180 pixels wide.
//
//   R.Lens7.layers(h) -> { b, a, f }   2d contexts of the back, the bodies and the front, cleared, scaled so that callers
//                                      keep drawing in the game's own units (180 wide, h high)
//   R.Lens7.over                       what is painted straight onto the finished pixels, between the bodies and the front (fx7.js, hit7.js):
//                                      over.paint = function (view, over) fills over.px (180 x over.h, ABGR, 0 = nothing), called once from show()
//   R.Lens7.look                       this frame's light, reset by layers(): see blank() for every field
//   R.Lens7.light(x, y, r, i, col, rim, place) one light, in the same units; col = palette index or [r, g, b] 0..1; place 0..1 how much of it the place gets
//   R.Lens7.wave(x, y, r, w, amp)      a ring of bent air
//   R.Lens7.hand                       function (look, view) or null: a room's own hand, asked just before the picture is made. It may set look.brush (0..1, how
//                                      dry the brush is that lays on the place), look.boil (1: the strokes hang on the picture, not on the world) and look.pal
//                                      look.tint = { key, a, b, y }: the place and what flies before it are printed with other inks, the bodies keep theirs. a: seven palette
//                                      indices that stand for the first seven of look.pal, above the row y of the world; b: the same below it
//   R.Lens7.show(ctx, x, y, s, view)   puts the finished picture on ctx; view = { sx, sy, sw, sh, h, roll, flip }
//
// The camera is put on the grid here (snap): sizes come off a ladder, and the left and the upper edge lie a whole number of finished pixels from the
// world, so a place never swims under a slow eye and a shake is whole pixels.
// Without WebGL (or after its context is lost) show() lays the layers over each other on the same grid: no light, same pixels.
// Nothing in here knows the rules, the bodies or the places. Places say how they are lit through R.Art.LOOK7[act].
(function (R) {
  'use strict';

  var W = 180, D = 2, NL = 10, NR = 3, NW = 3, GRID = 1;
  var L = null, gl = null, gcv = null, dead = false, P = {}, T = {}, quad = null, texH = 0;
  var lp = new Float32Array(NL * 4), lc = new Float32Array(NL * 3), lq = new Float32Array(NL), wv = new Float32Array(NW * 4), wa = new Float32Array(NW), waves = 0;
  var over = { px: null, bytes: null, h: 0, on: false, cover: false, top: false, paint: null, sc: 1 };      // cover: it is the whole picture. top: it lies over the front, too

  function blank() {
    return {
      n: 0,
      amb: [0.62, 0.64, 0.74],      // light on the place where no lamp reaches
      body: [0.72, 0.72, 0.8],      // the same, on the bodies
      sky: [0, 0, 0],               // rim from above, on the bodies
      haze: 0, hazeY: 0,            // hot air: whole rows slip sideways, below / above that row
      lift: [0, 0, 0], gain: [1, 1, 1], sat: 1, con: 1.06,
      dim: 0,                       // 0..1 the place steps back, the bodies stay. Three steps, no fade
      pop: 0, popX: 90, popY: 100, popR: 60, popF: 1,      // a blow: inside this hard shape the place is pop times brighter, which is the next tone of its own colours. popF = how flat
      pal: null,                    // the palette: a list of R.Pal indices, one constant array for a place. null = all of them
      flat: 0,                      // 1 = the layers as drawn (impact frames)
      drag: 0, dragX: 1, dragY: 0,  // 0..1 the place runs past along that way, drawn as flat bars; the bodies stay sharp
      camX: 0, fogY: 138,           // where the layers stand in the world, and the row of the floor
      whole: 0,                     // 1 = the whole picture, whatever the camera does (a composed drawing)
      brush: 0, boil: 0,            // the place is laid on with a dry brush: torn edges, strokes a tone lighter or darker (needs R.Grit's noise)
      tint: null,
      t: 0
    };
  }
  var look = blank();

  var VS = 'attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}';
  var HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;\n';
  // where the bodies are, softened: the shape that the light on them is reckoned from
  var FS_MASK = HEAD + 'uniform sampler2D A;uniform vec2 d;void main(){float s=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=texture2D(A,v+d*(vec2(float(i),float(j))-1.5)).a;gl_FragColor=vec4(s/16.);}';
  // the four tones a place is running past in, for each third of its height: the colours that are really there and lie nearest to its darks, its middle, half-way to its lights and a little short of them:
  // (as bright as those, and in the colour of the whole: a rare red or gold is no tone of it; where all is one flat colour, a step down and up from it) never white and never the yellow of a lamp, which would be as bright as a sword
  var FS_TONE = HEAD + 'uniform sampler2D B;uniform float fy;float l(vec3 c){return dot(c,vec3(.35,.5,.15));}vec3 at(int i,int j,float z){return texture2D(B,vec2((float(i)+.5+.3*float(j))/6.2,(z+(float(j)+.5)/4.)/3.*fy)).rgb;}' +
    'void main(){float z=floor(v.y*3.),k=floor(v.x*4.),n=0.,b=0.;vec3 m=vec3(0.),lo=m,hi=m,c,o=m;for(int j=0;j<4;j++)for(int i=0;i<6;i++)m+=at(i,j,z);m/=24.;float e=l(m),d;vec3 w=m-e;' +
    'for(int j=0;j<4;j++)for(int i=0;i<6;i++){c=at(i,j,z);if(l(c)<l(m)){lo+=c;n+=1.;}else{hi+=c;b+=1.;}}lo=n>0.?lo/n:m;hi=b>0.?hi/b:m;m=k<1.?lo:k<2.?m:mix(m,hi,k<3.?.5:.8);m*=min(1.,(e+.16)/max(l(m),.001));n=99.;for(int j=0;j<4;j++)for(int i=0;i<6;i++){c=at(i,j,z);b=2.*abs(l(c)-l(m))+3.*max(0.,l(c)-l(m)-.04)+2.2*distance(c-l(c),w);if(b<n){n=b;o=c;}}d=l(o)-e;if(k<1.&&d>-.03)o*=.6;if(k>1.&&(d<.03||d>.3))o*=(e+.05*k)/max(l(o),.001);gl_FragColor=vec4(o,1.);}';
  var FS_MAIN = HEAD +
    'uniform sampler2D B,A,F,G,O,C,Y,Q,N;uniform vec4 br,view;uniform vec3 size,fix;uniform float roll,flip,t,dim,flat_,sat,con,haze,hazeY,otop,view2,floor_;' +
    'uniform vec2 tn;uniform vec3 drag,amb,body,sky,lift,gain;uniform float pop;uniform vec4 popP;uniform vec4 lp[' + NL + '];uniform vec3 lc[' + NL + '];uniform float lq[' + NL + '];uniform vec4 wv[' + NW + '];uniform float wa[' + NW + '];' +
    'vec2 tx(vec2 p){return (floor(p*2.+.001)+.5)/vec2(360.,view2);}' +       // one texel, whole: nothing is blended
    'float h1(float a,float b){return fract(sin(a*12.71+b*31.17)*4375.85);}' +
    'vec3 tone(float k,float z){return texture2D(Y,vec2((k+.5)*.25,(z+.5)/3.)).rgb;}' +
    'float ed(float k,float l,float g){return floor((k+.7*(h1(k,l)-.5))*g);}' +
    // speed, drawn: flat bars on whole pixels, three drawings in turn. A band has one tone; in it lies one long bar of another, blunt in front, its tail drawn in by steps; here and there a thin light one. A tall picture has half as many, more than twice as long
    'vec3 bars(vec2 i,vec3 b){float ax=step(.5,abs(drag.x)),s=mix(i.y,i.x,ax)*(drag.x+drag.y),w=mix(i.x,i.y,ax),tk=floor(t*13.),l=mod(tk,3.),n=size.x/180.,g=size.y>size.x*1.45?28.:13.,P=g*17.+79.,m=g/13.;s=floor(s/n);w=floor(w/n);' +
    'float k=floor(w/g);if(w<ed(k,l,g))k-=1.;else if(w>=ed(k+1.,l,g))k+=1.;float e0=ed(k,l,g),e1=ed(k+1.,l,g),r=h1(k,l+3.),z=ax>.5?clamp(floor((e0+e1)*.5/floor_*3.+(g>13.?h1(k,l+15.)*1.6-.8:0.)),0.,2.):1.;' +
    'if(h1(k,l+5.)>drag.z*1.4)return b;float q=r<.55?0.:1.;vec3 c=tone(q,z);' +
    'float len=(60.+110.*h1(k,l+7.))*m,x=mod(s+h1(k,l+9.)*P+tk*71.*m,P),hb=floor((1.+h1(k,l+11.)*4.)*m),y=abs(w-floor((e0+e1)*.5));' +
    'if(x<len&&y<=min(hb,floor(x/9.))&&y+(len-x<2.?1.:0.)<=hb)c=tone(q<.5?(r<.3?1.:2.):r<.8?0.:2.,z);' +
    'if(h1(k,l+13.)>.78){x=mod(x+130.,P);if(x<(30.+50.*r)*m&&w>=e0+2.&&w<e0+(x>12.?4.:3.))c=tone(3.,z);}return c;}' +
    'void main(){vec2 i=floor(vec2(v.x,1.-v.y)*size.xy);if(flip>.5)i.y=size.y-1.-i.y;i.y+=floor(roll*(v.x-.5)+.5);' +
    'vec4 o=texture2D(O,(i+.5)/size.xy);if(size.z>.5&&o.a>.5&&otop>.5){gl_FragColor=vec4(o.rgb,1.);return;}' +
    'float st=view.z;vec2 p=view.xy+(i+.5)*st;' +
    'for(int j=0;j<' + NW + ';j++){vec4 w=wv[j];if(w.z<0.)break;vec2 d=p-w.xy;float r=length(d)+.001,g=exp(-pow((r-w.z)/w.w*2.,2.));p-=floor(d/r*g*wa[j]/st+.5)*st;}' +
    'if(haze>0.)p.x+=floor(sin(floor(p.y*.5)*1.1+t*7.)*sin(floor(p.y*.5)*.42-t*3.1)*haze/st+.5)*st*step(0.,(p.y-hazeY)*view.w);' +
    'vec2 c=tx(p);bool tall=size.y>size.x*1.45,run=drag.z>0.&&(tall||abs(drag.x)<.5||p.y<popP.w-1.);vec4 f=run&&tall?vec4(0.):texture2D(F,c);if(size.z>.5&&o.a>.5&&f.a<.5){gl_FragColor=vec4(o.rgb,1.);return;}' +
    'float big=.5;vec3 nz=vec3(.5);vec2 cb=c;if(br.x>0.){vec2 m=br.w>.5?i+br.yz:floor(p/st+.5)+br.yz;nz=texture2D(N,(m+.5)/128.).rgb;big=dot(vec4(texture2D(N,(floor(m/9.)+.5)/128.).r,texture2D(N,(floor(m/9.+vec2(1.,0.))+.5)/128.).r,texture2D(N,(floor(m/21.)+7.5)/128.).r,texture2D(N,(floor(m/21.+vec2(0.,1.))+7.5)/128.).r),vec4(.25));vec3 e=texture2D(N,(i+br.yz*vec2(3.,5.)+.5)/128.).rgb;cb=tx(p+vec2(e.b<.16?-1.:e.b>.84?1.:0.,e.r<.1?-1.:e.r>.9?1.:0.)*st);}' +
    'vec4 b=texture2D(B,cb),a=texture2D(A,c);if(fix.z>.5&&distance(b.rgb,texture2D(Q,c).rgb)<.004)b=texture2D(Q,tx((p-view.xy)/st+fix.xy));if(run)b.rgb=bars(i,b.rgb);' +
    'vec3 raw=mix(mix(b.rgb,a.rgb/max(a.a,.001),a.a),f.rgb/max(f.a,.001),f.a),col=raw;' +
    'if(flat_<1.){bool still=a.a>.9&&a.a<.985,on=a.a>.02&&!still;' +       // still: the blades behind him (fx7.js, wheel). They take no light of their own
    'vec2 q=p/vec2(180.,view2*.5),e=vec2(2./180.,4./view2),n=vec2(0.);if(on)n=vec2(texture2D(G,q-vec2(e.x,0.)).a-texture2D(G,q+vec2(e.x,0.)).a,texture2D(G,q-vec2(0.,e.y)).a-texture2D(G,q+vec2(0.,e.y)).a)*2.2;' +
    'vec3 lb=amb*(1.-.62*dim),la=body,rim=vec3(0.);' +
    'for(int j=0;j<' + NL + ';j++){vec4 s=lp[j];if(s.w<=0.)break;vec2 d=s.xy-p;float r=length(d),k=1.-r/s.z;if(k<=0.)continue;' +
    'lb+=lc[j]*lq[j]*s.w*(k>.5?.75:k>.15?.35:0.)*(1.-.4*dim);' +       // a lamp on the place is two clean rings
    'if(on){k=floor(k*4.+.6)*.25*s.w;la+=lc[j]*k*(.35+.95*floor(max(0.,dot(n,d/(r+4.))+.15)*3.+.5)/3.);' +
    'if(j<' + NR + ')rim+=lc[j]*k*(1.-texture2D(A,tx(p+floor(d/(r+.01)+.5)*st)).a);}}' +
    'if(on)rim+=sky*(1.-texture2D(A,tx(p-vec2(0.,st))).a);' +
    'if(pop>0.){vec2 d=p-popP.xy;if(popP.z<0.)d.y*=3.2;if(length(d)<abs(popP.z)&&(popP.z>0.||p.y>popP.w))lb*=1.+pop;}' +
    'if(run)lb=amb*1.2;vec3 ca=a.rgb/max(a.a,.001);ca=still?ca*(1.-.3*dim):ca*la+rim*(.35+ca)*1.25;' +
    'col=mix(mix(b.rgb*lb,ca,still?1.:a.a),f.rgb/max(f.a,.001),f.a);' +
    'float lum=dot(col,vec3(.3,.59,.11));col=mix(vec3(lum),col,sat);col=(col-.18)*con+.18;col=max(col,0.)*gain+lift*(1.-lum);col=col*(1.+col*.12)/(1.+col*.28);col=mix(col,raw,flat_);}' +
    // the dry brush: along its strokes a tone lighter or darker, and here and there it has not touched the ground
    // The strokes gather in patches, as a hand lays them, and a light tone goes down to a cold one
    'if(br.x>0.&&a.a<.02&&f.a<.02){float l=dot(col,vec3(.3,.59,.11)),k=smoothstep(.25,.75,big)*br.x,red=step(.12,col.r-col.g);if(l<.06){if(nz.g>1.-.1*k)col+=.09;}else{if(nz.g>1.-.2*k)col=col*1.3+.05;else if(nz.g<.05*br.x+.34*k)col=mix(vec3(l),col,red)*(l>.6?.7:.58);if(nz.r<.03*k)col*=.34;}}' +
    // the last word: every pixel takes the nearest colour of the palette, looked up in a cube of 32 x 32 x 32
    'vec3 k=floor(min(max(col,0.),.999)*32.);gl_FragColor=texture2D(C,vec2((k.b*32.+k.r+.5)/1024.,tn.x>0.?(k.g+(a.a<.02?(p.y<tn.y?32.:64.):0.)+.5)/96.:(k.g+.5)/32.));}';

  function prog(fs) {
    function sh(k, s) { var o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('lens7: ' + gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(), n, i, a, u = {};
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('lens7: ' + gl.getProgramInfoLog(p));
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (i = 0; i < n; i++) { a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); }
    return { p: p, u: u };
  }
  function tex(near) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
    return t;
  }
  function target(w, h, near) {
    var t = tex(near), f = gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t: t, f: f, w: w, h: h };
  }
  function boot() {
    if (gcv) return;
    gcv = document.createElement('canvas');
    if (R.Lens7.plain) { dead = true; return; }
    var o = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    try {
      gl = gcv.getContext('webgl', o) || gcv.getContext('experimental-webgl', o);
      if (!gl) { dead = true; return; }
      gcv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; });
      gcv.addEventListener('webglcontextrestored', function () { try { setup(); dead = false; } catch (e) { dead = true; } });
      setup();
    } catch (e) { dead = true; if (typeof console !== 'undefined') console.warn(String(e && e.message || e)); }
  }
  function setup() {
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    P.mask = prog(FS_MASK); P.tone = prog(FS_TONE); P.main = prog(FS_MAIN); cubes = {};
    noise = null; T = { B: tex(true), Q: tex(true), A: tex(), F: tex(true), O: tex(true), G: null, Y: target(4, 3, true) }; texH = 0;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  }
  function targets(h) {
    if (texH === h) return;
    if (T.G) { gl.deleteFramebuffer(T.G.f); gl.deleteTexture(T.G.t); }
    T.G = target(90, h >> 1); texH = h;
  }

  // The palette as a cube, once for each set of colours. Distance in OKLab, hue counted more than lightness, so a dark red stays red.
  var cubes = {};
  function ok(r, g, b, o) {
    r = r <= 0.04045 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4); g = g <= 0.04045 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4); b = b <= 0.04045 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);
    var l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
    o[0] = 0.2105 * l + 0.7936 * m - 0.0041 * s; o[1] = 1.5 * (1.978 * l - 2.4286 * m + 0.4506 * s); o[2] = 1.5 * (0.0259 * l + 0.7828 * m - 0.8087 * s); return o;
  }
  var LAB = null, CUT = { key: '', px: null, a: null, list: null, n: 0 };                      // the cube being cut: `n` of its 32 slices are there
  function cube(pal, ms, tint) {                                       // ms: only so long, for one that is wanted later (prime). -> the texture, or undefined while it is not whole
    var key = (pal ? pal.join() : 'all') + (tint ? '|' + tint.key : ''), rgbs = R.Pal.rgb, c = CUT, n, i, r, b, k, d, e, best, o = [0, 0, 0], a, px, list, l, end, L0, L1, L2, N, m, q, t;
    if (cubes[key]) return cubes[key];
    if (c.key !== key) {
      c.key = key; c.n = 0; c.px = new Uint8Array(32768 * (tint ? 12 : 4)); list = pal ? pal.slice() : []; if (!pal) for (i = 1; i < rgbs.length; i++) list.push(i); c.list = list;
      a = c.a = new Float32Array(list.length * 3); for (i = 0; i < list.length; i++) { k = rgbs[list[i]]; ok(k[0] / 255, k[1] / 255, k[2] / 255, o); a[i * 3] = o[0]; a[i * 3 + 1] = o[1]; a[i * 3 + 2] = o[2]; }
    }
    if (!LAB) LAB = { d: new Float64Array(32768 * 3), n: 0 };
    a = c.a; px = c.px; list = c.list; N = list.length; l = LAB.d; end = ms === undefined ? 0 : performance.now() + ms;
    while (c.n < 32) {
      if (LAB.n === c.n) { n = c.n * 3072; for (b = 0; b < 32; b++) for (r = 0; r < 32; r++) { ok((r + 0.5) / 32, (c.n + 0.5) / 32, (b + 0.5) / 32, o); l[n++] = o[0]; l[n++] = o[1]; l[n++] = o[2]; } LAB.n++; }
      for (b = c.n * 1024, n = b * 4, r = b + 1024; b < r; b++) {
        L0 = l[b * 3]; L1 = l[b * 3 + 1]; L2 = l[b * 3 + 2]; best = 9;
        for (i = 0; i < N; i++) { d = L0 - a[i * 3]; e = d * d; d = L1 - a[i * 3 + 1]; e += d * d; d = L2 - a[i * 3 + 2]; e += d * d; if (e < best) { best = e; k = list[i]; m = i; } }
        if (tint) { q = rgbs[m < 7 ? tint.a[m] : k]; t = n + 131072; px[t] = q[0]; px[t + 1] = q[1]; px[t + 2] = q[2]; px[t + 3] = 255; q = rgbs[m < 7 ? tint.b[m] : k]; t += 131072; px[t] = q[0]; px[t + 1] = q[1]; px[t + 2] = q[2]; px[t + 3] = 255; }
        px[n++] = rgbs[k][0]; px[n++] = rgbs[k][1]; px[n++] = rgbs[k][2]; px[n++] = 255;
      }
      c.n++; if (end && performance.now() >= end) return undefined;
    }
    gl.activeTexture(gl.TEXTURE7); k = tex(true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, tint ? 96 : 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    c.key = ''; c.px = null; return (cubes[key] = k);
  }
  function prime(pal, ms, tint) { return !gl || dead || !!cube(pal, ms, tint); }      // -> true: nothing left to do

  var SOLID = { alpha: false };                                // the place fills its layer, and so does the plain picture: nothing to blend
  function layer() { var c = document.createElement('canvas'); c.width = W * D; c.height = 2; return c; }
  function layers(h) {
    var k, c, g;
    boot();
    if (!L) L = { cv: [layer(), layer(), layer()], b: null, a: null, f: null, h: 0 };
    for (k = 0; k < 3; k++) {
      c = L.cv[k];
      if (c.height !== h * D) c.height = h * D;
      g = c.getContext('2d', k ? undefined : SOLID); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W * D, h * D); g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingEnabled = false;
      L['baf'[k]] = g;
    }
    if (over.h !== h) { over.h = h; over.px = new Uint32Array(W * h); over.bytes = new Uint8Array(over.px.buffer); }
    over.on = over.cover = over.top = false; over.paint = null; held = 0;
    L.h = h; look = R.Lens7.look = blank(); waves = 0;
    return L;
  }
  // Without a graphics chip only what the eye is on is painted. The eye may still be put on the next size (snap) and shaken (n): that much is left round it.
  // back: the hindmost layer is left whole; that of the bodies always is, they may be drawn stretched. near() -> true if it holds; wide() ends it. With a chip nothing is cut: speed, haze and rings read far beside themselves.
  function near(sx, sy, sw, sh, n, back) {
    var k, g, m = 15 + n, u = m * L.h / W; if (gl && !dead) return false;
    for (k = 0; k < 3; k++) { g = L['baf'[k]]; g.save(); if (k === 1 || !k && back) continue; g.beginPath(); g.rect(Math.floor(sx - m), Math.floor(sy - u), Math.ceil(sw + 2 * m) + 1, Math.ceil(sh + 2 * u) + 1); g.clip(); }
    return true;
  }
  function wide() { L.b.restore(); L.a.restore(); L.f.restore(); }
  function rgb(c) { return typeof c === 'number' ? [R.Pal.rgb[c][0] / 255, R.Pal.rgb[c][1] / 255, R.Pal.rgb[c][2] / 255] : c; }
  // The first NR lights also draw a rim: a light with `rim` takes the place of one without.
  function light(x, y, r, i, col, rim, place) {
    var n = look.n, k, c = rgb(col), j;
    if (!(i > 0.01) || !(r > 1)) return;
    if (n >= NL) n = NL - 1; else look.n = n + 1;
    if (rim) { for (k = Math.min(n, look.rims || 0), j = 0; j < 4; j++) lp[n * 4 + j] = lp[k * 4 + j]; for (j = 0; j < 3; j++) lc[n * 3 + j] = lc[k * 3 + j]; lq[n] = lq[k]; look.rims = Math.min(NR - 1, (look.rims || 0) + 1); n = k; }
    lp[n * 4] = x; lp[n * 4 + 1] = y; lp[n * 4 + 2] = r; lp[n * 4 + 3] = i; lc[n * 3] = c[0]; lc[n * 3 + 1] = c[1]; lc[n * 3 + 2] = c[2]; lq[n] = place === undefined ? 1 : place;
  }
  function hush(k) { var i; k = Math.round(k * 4) / 4; for (i = 0; i < look.n * 3; i++) lc[i] *= 1 - 0.7 * k; for (i = 0; i < 3; i++) { look.amb[i] *= 1 - 0.62 * k; look.body[i] *= 1 - 0.3 * k; look.sky[i] *= 1 - 0.5 * k; } }      // the place holds its breath, in steps
  function wave(x, y, r, w, amp) { if (waves >= NW || !(amp > 0.5)) return; wv[waves * 4] = x; wv[waves * 4 + 1] = y; wv[waves * 4 + 2] = r; wv[waves * 4 + 3] = w; wa[waves++] = amp; }

  function bind(unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }
  function pass(to, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : w, to ? to.h : h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  // The eye closes a little against light that keeps coming back: one swell of brightness in a second is let through whole, the next ones only to a fifth above the level it had.
  // Reckoned from the lamps and the light of the place, so nothing is read back from the graphics chip.
  var EYE = { base: 0, up: false, full: true, at: -9, t: -9, k: 1 };
  function eye(q) {
    var e, i, now = R.Engine ? R.Engine.real : 0, d = now - EYE.t, k = 1; EYE.t = now; if (q.flat === 1) { EYE.at = now; return 1; }
    e = (q.amb[0] * 0.3 + q.amb[1] * 0.59 + q.amb[2] * 0.11) * 0.6; for (i = 0; i < q.n; i++) e += lq[i] * lp[i * 4 + 3] * lp[i * 4 + 2] * lp[i * 4 + 2] / 32000 * (lc[i * 3] * 0.3 + lc[i * 3 + 1] * 0.59 + lc[i * 3 + 2] * 0.11);
    if (!(d >= 0 && d < 0.5) || !EYE.base) { EYE.base = e; EYE.up = false; EYE.k = 1; return 1; }
    if (e > EYE.base * 1.16) { if (!EYE.up) { EYE.up = true; EYE.full = now - EYE.at > 1.05 || now < EYE.at; if (EYE.full) EYE.at = now; } } else if (e < EYE.base * 1.08) EYE.up = false;
    if (EYE.up && !EYE.full) k = Math.max(0.5, EYE.base * 1.1 / e); EYE.base += (e - EYE.base) * Math.min(1, d * (EYE.up ? 0.7 : 3)); EYE.k = k < EYE.k ? k : Math.min(k, EYE.k + d * 2); return EYE.k;
  }
  // ------------------------------------------------------------------ the camera, on the grid
  // A place that is drawn at one and a third is chewed: some of its pixels are two wide and some one. So the place stays as it was painted, one of its pixels for one of the picture, while the eye goes in; only the bodies,
  // which are drawn anew for every size, come nearer, with what lies under them. The stage paints the place, says place(true), and paints on: what has changed since then belongs to the bodies.
  // At twice the size the place comes along, whole again. place(false): a place with the bodies' own shadows in it goes in steps of a half
  var held = 0, FX = [0, 0, 0], HALF = [180, 120, 90], NEAR = [180, 156, 135, 120, 108, 90], now = W;
  function place(own) { held = own ? 1 : 2; if (own && gl && !dead && lv) { bind(0, T.Q); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv[0]); held = 3; } }
  var LADDER = [180, 168, 156, 144, 132, 120, 110, 100, 90, 82], lv = 0, S = { sx: 0, sy: 0, sw: W, sh: 0, h: 0, roll: 0, flip: false };
  function snap(V) {
    var h = V.h, fy = look.fogY, st, f, x, y, l, m, k; FX[2] = 0;
    S.h = h; S.roll = Math.round(V.roll || 0); S.flip = V.flip;
    if (look.wild) { S.sx = S.sy = 0; S.sw = W; S.sh = h; S.roll = 0; return S; }      // a picture of its own: shown whole at once, and the step of the place is as it was afterwards
    if (look.whole) { S.sx = S.sy = 0; S.sw = W; S.sh = h; S.roll = 0; return S; }
    l = held === 2 ? HALF : held && gl && !dead ? NEAR : LADDER; k = held === 2 ? 6 : 0; if (lv > l.length - 1) lv = l.length - 1;
    while (lv > 0 && V.sw > l[lv] + 0.6 + k) lv--; while (lv < l.length - 1 && V.sw < l[lv + 1] - 1 + k) lv++;      // a step only when it is due: an eye that hovers does not flutter
    m = lv; if (held && held !== 2 && gl && !dead && l[m] > 90) while (m && fy * (1 - l[m] / W) > V.sy + 4) m--;      // the eye goes up with a leap: there is no place above the place, so it draws back instead
    k = held === 3 && now > 90 && now < W ? 1 : 0; S.sw = now; now = l[m];      // the step that is due is told to the bodies first (state), and taken with the next picture: so they are drawn for the size they are shown at
    S.sh = h * S.sw / W; st = S.sw / W;
    x = V.sx + (V.sw - S.sw) / 2; x = x < 0 ? 0 : x > W - S.sw ? W - S.sw : x; S.sx = Math.round((x + look.camX) / st) * st - look.camX;
    f = (fy - V.sy) / V.sh; y = fy - f * S.sh; if (k) { f = V.sy - fy * (1 - V.sw / W); y = fy * (1 - S.sw / W) + (f < -4 ? 0 : f > 12 ? 12 : f); } y = y < 0 ? 0 : y > h - S.sh ? h - S.sh : y; S.sy = fy - Math.round((fy - y) / st) * st;
    if (k) { x = Math.round((S.sx + S.sw / 2 - W / 2) / st); FX[0] = Math.round(look.camX) - look.camX + (Math.abs(x) < 4 ? x : 0); FX[1] = fy - Math.round((fy - S.sy) / st); FX[2] = 1; }
    return S;
  }
  function paintOver(V) {
    if (!over.paint) return;
    if (!over.cover) over.px.fill(0); over.on = true; over.sc = W / V.sw; over.paint(V, over);
  }
  var toneAt = -1, noise = null;
  // R.Grit's three noises in one small picture that repeats
  function grain() { var G = R.Grit, a, i; if (noise || !G) return noise; a = new Uint8Array(128 * 128 * 4); for (i = 0; i < 16384; i++) { a[i * 4] = G.flake[i]; a[i * 4 + 1] = G.stroke[i]; a[i * 4 + 2] = G.fine[i]; a[i * 4 + 3] = 255; } gl.activeTexture(gl.TEXTURE8); noise = tex(true); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 128, 128, 0, gl.RGBA, gl.UNSIGNED_BYTE, a); return noise; }
  function render(w, h, V) {
    var u, k, x, x7, q = look, Hh = L.h;
    if (gcv.width !== w) gcv.width = w; if (gcv.height !== h) gcv.height = h;
    targets(Hh); x = eye(q);
    if (!over.cover) {
      bind(0, T.B); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv[0]); bind(1, T.A); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv[1]); bind(2, T.F); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv[2]);
      if (q.flat < 1) { gl.useProgram(P.mask.p); gl.uniform1i(P.mask.u.A, 1); gl.uniform2f(P.mask.u.d, 1.5 / W, 1.5 / Hh); pass(T.G); }
      if (q.drag > 0 && toneAt !== (k = Math.floor(q.t * 13))) { toneAt = k; gl.useProgram(P.tone.p); gl.uniform1i(P.tone.u.B, 0); gl.uniform1f(P.tone.u.fy, q.fogY / Hh); pass(T.Y); }
    }
    k = cube(q.pal, undefined, q.tint); bind(7, T.Q); bind(4, T.O); if (over.on) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, Hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, over.bytes);
    bind(3, T.G.t); bind(5, k); bind(6, T.Y.t); gl.useProgram(P.main.p); u = P.main.u;
    gl.uniform1i(u.B, 0); gl.uniform1i(u.A, 1); gl.uniform1i(u.F, 2); gl.uniform1i(u.G, 3); gl.uniform1i(u.O, 4); gl.uniform1i(u.C, 5); gl.uniform1i(u.Y, 6); gl.uniform1i(u.Q, 7); gl.uniform3f(u.fix, FX[0], FX[1], FX[2]);
    k = q.brush > 0 && grain() ? q.brush : 0; x7 = Math.floor((R.Engine ? R.Engine.real : 0) * 8) % 3; if (k) bind(8, noise); gl.uniform1i(u.N, 8);
    gl.uniform4f(u.br, k, q.boil ? x7 * 37 : Math.round(q.camX * w / V.sw), q.boil ? x7 * 53 : -Math.round(q.fogY * w / V.sw), q.boil ? 1 : 0);
    gl.uniform4f(u.view, V.sx, V.sy, V.sw / w, q.haze < 0 ? -1 : 1); gl.uniform3f(u.size, w, h, over.on ? 1 : 0); gl.uniform1f(u.view2, Hh * D); gl.uniform1f(u.roll, V.roll * 2 * GRID); gl.uniform1f(u.flip, V.flip ? 1 : 0); gl.uniform1f(u.otop, over.top || over.cover ? 1 : 0);
    gl.uniform1f(u.t, q.t % 600); gl.uniform1f(u.dim, Math.round(q.dim * 3) / 3); gl.uniform1f(u.flat_, q.flat); gl.uniform1f(u.sat, q.sat); gl.uniform1f(u.con, q.con); gl.uniform1f(u.haze, Math.abs(q.haze)); gl.uniform1f(u.hazeY, q.hazeY);
    gl.uniform3f(u.drag, q.dragX, q.dragY, q.drag); gl.uniform1f(u.floor_, (q.fogY - V.sy) * W / V.sw); gl.uniform1f(u.pop, q.pop * x); gl.uniform4f(u.popP, q.popX, q.popY, q.popF ? -q.popR : q.popR, q.fogY);
    gl.uniform3fv(u.amb, q.amb); gl.uniform3fv(u.body, q.body); gl.uniform3fv(u.sky, q.sky); gl.uniform3fv(u.lift, q.lift); gl.uniform3f(u.gain, q.gain[0] * x, q.gain[1] * x, q.gain[2] * x);
    for (k = q.n; k < NL; k++) lp[k * 4 + 3] = 0;
    for (k = waves; k < NW; k++) { wv[k * 4 + 2] = -999; wv[k * 4 + 3] = 1; wa[k] = 0; }
    gl.uniform4fv(u.lp, lp); gl.uniform3fv(u.lc, lc); gl.uniform1fv(u.lq, lq); gl.uniform4fv(u.wv, wv); gl.uniform1fv(u.wa, wa);
    gl.uniform2f(u.tn, q.tint ? 1 : 0, q.tint ? q.tint.y : 0); pass(null, w, h);
  }
  // Without a graphics chip: the same view of the same layers, sampled onto the same 180 pixels, and only then made large.
  var pcv = null, pcx = null, ocv = null, ocx = null, oim = null;
  function plain(V, h) {
    var k, q = look, n, x;
    if (!pcv) { pcv = document.createElement('canvas'); pcv.width = W; pcx = pcv.getContext('2d', SOLID); ocv = document.createElement('canvas'); ocv.width = W; ocx = ocv.getContext('2d'); }
    if (pcv.height !== h || !oim) { pcv.height = ocv.height = h; oim = new ImageData(new Uint8ClampedArray(over.px.buffer), W, h); } else if (oim.data.buffer !== over.px.buffer) oim = new ImageData(new Uint8ClampedArray(over.px.buffer), W, h);
    pcx.setTransform(1, 0, 0, 1, 0, 0); pcx.globalAlpha = 1; pcx.imageSmoothingEnabled = false;
    if (over.on) ocx.putImageData(oim, 0, 0);
    for (k = 0; k < 3 && !over.cover; k++) {
      if (k === 1 && q.dim > 0.17 && !q.flat) { pcx.globalAlpha = Math.round(q.dim * 3) / 3 * 0.6; pcx.fillStyle = R.Pal.hex[1]; pcx.fillRect(0, 0, W, h); pcx.globalAlpha = 1; }
      if (k === 2 && over.on && !over.top) pcx.drawImage(ocv, 0, 0);
      pcx.drawImage(L.cv[k], Math.max(0, V.sx) * D, Math.max(0, V.sy) * D, V.sw * D, V.sh * D, 0, 0, W, h);
    }
    if (over.on && (over.top || over.cover)) pcx.drawImage(ocv, 0, 0);
    if (V.roll) for (k = 0; k < 12; k++) { n = Math.round(-V.roll * 2 * ((k + 0.5) / 12 - 0.5)); if (n) { x = k * 15; pcx.drawImage(pcv, x, 0, 15, h, x, n, 15, h); } }      // a tilt: strips that slip by whole pixels
    return pcv;
  }
  // A slow phone is not helped by a smaller picture any more, it is 180 pixels wide. This only says how it does.
  var slow = 0, last = 0;
  function pace() { var n = typeof performance !== 'undefined' ? performance.now() : 0, d = n - last; last = n; if (d > 4 && d < 200) slow += (d - slow) * 0.04; }
  function show(ctx, x, y, s, V) {
    var w = Math.round(W * s), h = Math.round(V.h * s), c = null, v;
    if (!L) return;
    pace(); if (R.Lens7.hand) R.Lens7.hand(look, V); v = snap(V); paintOver(v); ctx.imageSmoothingEnabled = false;
    if (!dead && gl) { try { render(W * GRID, Math.round(V.h * GRID), v); c = gcv; } catch (e) { dead = true; } }
    if (c) { ctx.drawImage(c, 0, 0, c.width, c.height, x, y, w, h); return; }
    c = plain(v, L.h);
    if (v.flip) { ctx.save(); ctx.translate(0, y * 2 + h); ctx.scale(1, -1); }
    ctx.drawImage(c, 0, 0, W, V.h, x, y, w, h);
    if (v.flip) ctx.restore();
  }

  R.Lens7 = { place: place, D: D, grid: function (n) { GRID = n; }, plain: false, hand: null, layers: layers, near: near, wide: wide, prime: prime, light: light, hush: hush, wave: wave, show: show, look: look, over: over, lit: function () { return !!gl && !dead; }, state: function () { return { gl: !!gl, dead: dead, ms: slow, sw: now, sx: S.sx, sy: S.sy, sh: S.sh, roll: S.roll }; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
