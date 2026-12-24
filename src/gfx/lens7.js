// SHOW ME MY RIVAL - the lens of the seventh fight: three layers at twice the pixel density, lit on the graphics chip.
//
//   R.Lens7.layers(h) -> { b, a, f }   2d contexts of the back, the bodies and the front, cleared, scaled so that callers
//                                      keep drawing in the game's own units (180 wide, h high)
//   R.Lens7.look                       this frame's light, reset by layers(): see blank() for every field
//   R.Lens7.light(x, y, r, i, col, rim) one light, in the same units; col = palette index or [r, g, b] 0..1
//   R.Lens7.wave(x, y, r, w, amp)      a ring of bent air
//   R.Lens7.show(ctx, x, y, s, view)   puts the finished picture on ctx; view = { sx, sy, sw, sh, h, roll, flip }
//
// Without WebGL (or after its context is lost) show() stacks the three layers as they are: no light, same picture.
// Nothing in here knows the rules, the bodies or the places. Places say how they are lit through R.Art.look7[act].
(function (R) {
  'use strict';

  var W = 180, D = 2, NL = 10, NR = 3, NW = 3;
  var L = null, gl = null, gcv = null, dead = false, P = {}, T = {}, quad = null, texH = 0, outW = 0, outH = 0;
  var lp = new Float32Array(NL * 4), lc = new Float32Array(NL * 3), wv = new Float32Array(NW * 4), waves = 0;
  var slow = 0, cap = 4, last = 0, calm = 0;

  function blank() {
    return {
      n: 0,
      amb: [0.62, 0.64, 0.74],      // light on the place where no lamp reaches
      body: [0.72, 0.72, 0.8],      // the same, on the bodies
      sky: [0, 0, 0],               // rim from above, on the bodies
      bloom: 0.9, wide: 0.6, knee: 0.62,
      ray: null,                    // { x, y, s (strength), col, len 0..1 }: beams from a bright place, cut by the bodies
      fog: 0, fogY: 138, fogH: 40, fogC: [0.3, 0.34, 0.45], fogV: 6,
      haze: 0, hazeY: 0,            // hot air: px of wobble, below / above that row
      lift: [0, 0, 0], gain: [1, 1, 1], sat: 1, con: 1.06,
      vig: 0.55, grain: 0.03, chroma: 0,
      dim: 0,                       // 0..1 the place steps back, the bodies stay
      pal: null,                    // the palette: a list of R.Pal indices, one constant array for a place. null = all of them
      flat: 0,                      // 1 = the layers as drawn (impact frames)
      drag: 0, dragX: 1, dragY: 0,  // 0..1 the place runs past along that way, drawn as strokes; the bodies stay sharp
      runX: 0, runY: 0, runF: 138,             // where the layers stand in the world: strokes belong to the place, not to the screen. runF = the row of the floor
      whole: 0,                     // 1 = the whole picture, whatever the camera does (a composed drawing)
      gust: 0,                      // -1..1 flames and lit drops lean from a shock
      t: 0
    };
  }
  var look = blank();

  var VS = 'attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}';
  var HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;\n';
  // what shines, and (in alpha) where the bodies are
  var FS_BRIGHT = HEAD + 'uniform sampler2D B,A,F;uniform float knee,dim;uniform vec2 px;' +
    'vec3 e(vec3 c){float m=max(c.r,max(c.g,c.b));return c*smoothstep(knee,1.,m)*(.6+.8*(m-min(c.r,min(c.g,c.b))));}' +
    'void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++){vec2 o=v+px*vec2(i==1||i==3?.5:-.5,i>1?.5:-.5);' +
    'vec4 b=texture2D(B,o),a=texture2D(A,o),f=texture2D(F,o);' +
    's+=vec4(e(b.rgb)*(1.-a.a)*(1.-f.a)*(1.-.5*dim)+e(a.rgb)*.8*(1.-f.a)+e(f.rgb)*1.15,a.a);}gl_FragColor=s*.25;}';
  var FS_BLUR = HEAD + 'uniform sampler2D S;uniform vec2 d;void main(){' +
    'gl_FragColor=texture2D(S,v)*.227+(texture2D(S,v+d*1.385)+texture2D(S,v-d*1.385))*.316+(texture2D(S,v+d*3.23)+texture2D(S,v-d*3.23))*.0703;}';
  var FS_RAY = HEAD + 'uniform sampler2D S;uniform vec2 c;uniform float len;void main(){vec2 d=(c-v)*len/24.,p=v;vec3 s=vec3(0.);float w=1.,o=1.;' +
    'p+=d*fract(sin(dot(v,vec2(12.99,78.23)))*43758.5);' +
    'for(int i=0;i<24;i++){p+=d;vec4 q=texture2D(S,p);o*=1.-.16*q.a;s+=q.rgb*w*o;w*=.955;}gl_FragColor=vec4(s/9.,1.);}';
  var FS_MAIN = HEAD +
    'uniform sampler2D B,A,F,G,Y;uniform vec4 view;uniform vec2 size;uniform float roll,flip,t,dim,flat_,sat,con,fog,fogV,haze,hazeY,rays;' +
    'uniform vec4 drag;uniform vec2 fogB;uniform vec3 runP;uniform vec3 amb,body,sky,lift,gain,fogC,rayC;uniform vec4 lp[' + NL + '];uniform vec3 lc[' + NL + '];uniform vec4 wv[' + NW + '];' +
    // crisp texels at any zoom: one screen pixel of blend between neighbours
    'vec2 crisp(vec2 p){return (floor(p*2.+.001)+.5)/vec2(360.,view2);}' +       // one texel, whole: nothing is blended
    'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}' +
    'float ed(float k){return (k+.62*(h1(vec2(k,9.))-.5))*7.5;}' +
    'void main(){vec2 u=vec2(v.x,1.-v.y);if(flip>.5)u.y=1.-u.y;u.y+=roll*(u.x-.5);vec2 p=view.xy+u*view.zw;' +
    'for(int i=0;i<' + NW + ';i++){vec4 w=wv[i];vec2 d=p-w.xy;float r=length(d)+.001,k=1.-abs(r-w.z)/w.w*1.;float g=exp(-pow((r-w.z)/w.w*2.,2.));p-=d/r*g*floor(1.+0.)*wa[i];}' +
    'if(haze>0.)p.x+=sin(p.y*.55+t*7.)*sin(p.y*.21-t*3.1)*haze*smoothstep(0.,40.,(p.y-hazeY)*sign(view.w));' +
    'vec2 c=crisp(p),q=p/vec2(180.,view2*.5);' +
    'vec4 b=texture2D(B,c),a=texture2D(A,c),f=texture2D(F,c);float run=min(1.,drag.z*1.6);' +
    // speed, drawn: the place is cut into bands along the way it runs. A band is one colour across and a slow change along; out of it come tapered strokes, a broad and a thin kind,
    // each pulled out of one spot that is much lighter or darker than its band. Spots stand on a grid that belongs to the world (runP), so a stroke is whole from head to tail: nine reads, no noise
    'if(drag.z>0.){vec2 D=drag.xy,N=vec2(-D.y,D.x),g=(floor(p*2.)+.5)*.5;float s=dot(g,D)+runP.x,w=dot(g,N)+runP.y,tk=floor(t*12.),k=floor(w/7.5),e0=ed(k),e1=ed(k+1.);if(w<e0){e1=e0;k-=1.;e0=ed(k);}else if(w>e1){e0=e1;k+=1.;e1=ed(k+1.);}' +
    'float c0=(e0+e1)*.5,hw=(e1-e0)*.5,r=h1(vec2(k,tk+7.)),of=h1(vec2(k,tk))*19.,j=floor((s-of)/19.),z=0.,hi=0.,lo=9.,ln=(12.+45.*r)*min(1.,drag.z*1.2);vec3 m=vec3(0.),H=m,O=m;' +
    'for(int i=0;i<5;i++){float sj=(j+1.-float(i))*19.+of,e=s-sj,u=e/ln,q=max(0.,1.-abs(e-19.)/38.);vec3 x=texture2D(B,(D*(sj-runP.x)+N*(c0-runP.y))/vec2(180.,view2*.5)).rgb;m+=x*q;z+=q;' +
    'float l=max(x.r,max(x.g,x.b));if(u>=0.&&u<1.&&abs(w-c0)<hw*(.3+.6*r)*pow(min(1.,u*4.),.6)*pow(1.-u,.8)){if(l>hi){hi=l;H=x;}if(l<lo){lo=l;O=x;}}}' +
    'm/=max(z,.01);float lm=max(m.r,max(m.g,m.b));if(hi>lm+.09)m=mix(m,H,.82);else if(lo<lm-.06)m=mix(m,O,.8);' +
    'k=floor(w/2.6);c0=(k+.5+.5*(h1(vec2(k,tk+3.))-.5))*2.6;if(h1(vec2(k,tk+11.))>.6){of=h1(vec2(k,tk+5.))*15.;j=floor((s-of)/15.);hi=lm+.16;ln=(26.+34.*h1(vec2(k,2.)))*min(1.,drag.z*1.2);' +
    'for(int i=0;i<4;i++){float sj=(j-float(i))*15.+of,e=s-sj,u=e/ln;if(u<1.&&abs(w-c0)<.95*min(1.,.3+u*5.)*pow(1.-u,.5)){vec3 x=texture2D(B,(D*(sj-runP.x)+N*(c0-runP.y))/vec2(180.,view2*.5)).rgb;float l=max(x.r,max(x.g,x.b));if(l>hi){hi=l;m=x;}}}}' +
    // where they stand the floor holds still
    'run*=1.-.85*smoothstep(-3.,0.,p.y-runP.z)*(1.-smoothstep(5.,16.,p.y-runP.z))*abs(D.x);b.rgb=mix(b.rgb,m,run);}' +
    'if(abs(drag.w)>.02&&p.y<fogB.x+4.){float j=.6+.4*sin(t*31.+p.x*.9);vec3 x=texture2D(B,crisp(p-vec2(drag.w*1.7*j,-.5))).rgb,y=texture2D(B,crisp(p-vec2(drag.w*3.6*j,-1.))).rgb;float m=max(b.r,max(b.g,b.b));b.rgb*=1.-.4*abs(drag.w)*(1.-run)*smoothstep(.6,.95,m);b.rgb=max(b.rgb,max(x*smoothstep(.62,.8,max(x.r,x.b)),y*.55*smoothstep(.72,.9,max(y.r,y.b)))*min(1.,abs(drag.w)*2.)*(1.-run));}' +
    'vec3 raw=mix(mix(b.rgb,a.rgb/max(a.a,.001),a.a),f.rgb/max(f.a,.001),f.a);' +
    // the bodies are round: their softened outline is the shape of them
    'vec2 e=vec2(2./180.,4./view2);float m0=texture2D(G,q).a;vec2 n=vec2(texture2D(G,q-vec2(e.x,0.)).a-texture2D(G,q+vec2(e.x,0.)).a,texture2D(G,q-vec2(0.,e.y)).a-texture2D(G,q+vec2(0.,e.y)).a)*2.2;' +
    'vec3 lb=amb*(1.-.62*dim),la=body,lf=vec3(0.),rim=vec3(0.);vec2 pt=(floor(p*2.)+.5)*.5;' +
    'for(int i=0;i<' + NL + ';i++){vec4 s=lp[i];if(s.w<=0.)break;vec2 d=s.xy-pt;float r=length(d),k=clamp(1.-r/abs(s.z),0.,1.);k=floor(k*4.+.6)*.25*s.w;vec2 z=d/(r+4.);' +
    'lb+=lc[i]*k*(1.-.4*dim)*(1.-.7*run);lf+=lc[i]*k;la+=lc[i]*k*(.35+.95*floor(max(0.,dot(n,z)+.15)*3.+.5)/3.);' +
    'if(i<' + NR + ')rim+=lc[i]*k*(1.-texture2D(A,crisp(p+normalize(d+.01)*.9)).a);}' +
    'rim+=sky*(1.-texture2D(A,crisp(p+vec2(0.,-.9))).a);' +
    'vec3 cb=b.rgb*lb;' +
    'float fg=0.;if(fog>0.){float hh=clamp(1.-abs(p.y-fogB.x)/fogB.y,0.,1.);float z=vn(vec2((p.x+t*fogV)*.028,p.y*.07-t*.05))*.6+vn(vec2((p.x-t*fogV*1.7)*.06,p.y*.13))*.4;fg=fog*floor(hh*smoothstep(.28,.85,z)*3.+.5)/3.;cb=mix(cb,fogC*(.5+lf),fg);}' +
    'vec3 ca=a.rgb/max(a.a,.001)*la+rim*(.35+a.rgb)*1.25;' +
    'vec3 col=mix(cb,ca,a.a);if(fog>0.)col=mix(col,fogC*(.5+lf),a.a*fg*.38);' +
    'col=mix(col,f.rgb/max(f.a,.001),f.a);' +
    '' +
    'if(rays>0.){vec3 y=texture2D(Y,q).rgb;col+=floor(y*3.+.5)/3.*rayC*rays*.7*(1.-a.a);}' +
    'float lum=dot(col,vec3(.3,.59,.11));col=mix(vec3(lum),col,sat);col=(col-.18)*con+.18;col=max(col,0.)*gain+lift*(1.-lum);' +
    'col=col*(1.+col*.12)/(1.+col*.28);' +
        'gl_FragColor=vec4(mix(col,raw,flat_),1.);}';
  FS_MAIN = FS_MAIN.replace('uniform vec4 wv[' + NW + '];', 'uniform vec4 wv[' + NW + '];uniform float wa[' + NW + '],view2;')
    .replace('k=1.-abs(r-w.z)/w.w*1.;float g', 'g').replace('floor(1.+0.)*', '');

  // The last word: every pixel of the picture takes the nearest colour of the palette, looked up in a cube of 32 x 32 x 32.
  var FS_INK = HEAD + 'uniform sampler2D M,C;void main(){vec3 c=floor(min(texture2D(M,v).rgb,.999)*32.);gl_FragColor=texture2D(C,vec2((c.b*32.+c.r+.5)/1024.,(c.g+.5)/32.));}';

  function prog(fs) {
    function sh(k, s) { var o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('lens7: ' + gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(), n, i, a, u = {};
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('lens7: ' + gl.getProgramInfoLog(p));
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (i = 0; i < n; i++) { a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); }
    return { p: p, u: u };
  }
  function tex() {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }
  function target(w, h) {
    var t = tex(), f = gl.createFramebuffer();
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
    P.bright = prog(FS_BRIGHT); P.blur = prog(FS_BLUR); P.ray = prog(FS_RAY); P.main = prog(FS_MAIN); P.ink = prog(FS_INK); cubes = {};
    T = { B: tex(), A: tex(), F: tex() }; texH = 0;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  }
  function targets(h) {
    var k, a = Math.round(h * 0.75), b = Math.round(h * 0.25);
    if (texH === h) return;
    for (k in T) if (T[k] && T[k].f) { gl.deleteFramebuffer(T[k].f); gl.deleteTexture(T[k].t); }
    T.g0 = target(135, a); T.g1 = target(135, a); T.h0 = target(45, b); T.h1 = target(45, b); T.y = target(90, h >> 1); T.m = target(W * GRID, h * GRID); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); texH = h;
  }

  // The palette as a cube, once for each set of colours. Distance in OKLab, hue counted more than lightness, so a dark red stays red.
  var cubes = {}, GRID = 1;
  function ok(r, g, b, o) {
    r = r <= 0.04045 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4); g = g <= 0.04045 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4); b = b <= 0.04045 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);
    var l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
    o[0] = 0.2105 * l + 0.7936 * m - 0.0041 * s; o[1] = 1.5 * (1.978 * l - 2.4286 * m + 0.4506 * s); o[2] = 1.5 * (0.0259 * l + 0.7828 * m - 0.8087 * s); return o;
  }
  function cube(pal) {
    var key = pal ? pal.join() : 'all', rgbs = R.Pal.rgb, n = 0, i, r, g, b, k, d, e, best, o = [0, 0, 0], a, px, list = [];
    if (cubes[key]) return cubes[key];
    if (pal) list = pal; else for (i = 1; i < rgbs.length; i++) list.push(i);
    a = new Float32Array(list.length * 3); for (i = 0; i < list.length; i++) { k = rgbs[list[i]]; ok(k[0] / 255, k[1] / 255, k[2] / 255, o); a[i * 3] = o[0]; a[i * 3 + 1] = o[1]; a[i * 3 + 2] = o[2]; }
    px = new Uint8Array(32768 * 4);
    for (g = 0; g < 32; g++) for (b = 0; b < 32; b++) for (r = 0; r < 32; r++) {
      ok((r + 0.5) / 32, (g + 0.5) / 32, (b + 0.5) / 32, o); best = 9;
      for (i = 0; i < list.length; i++) { d = o[0] - a[i * 3]; e = d * d; d = o[1] - a[i * 3 + 1]; e += d * d; d = o[2] - a[i * 3 + 2]; e += d * d; if (e < best) { best = e; k = list[i]; } }
      px[n++] = rgbs[k][0]; px[n++] = rgbs[k][1]; px[n++] = rgbs[k][2]; px[n++] = 255;
    }
    k = tex(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    return (cubes[key] = k);
  }

  function layer() { var c = document.createElement('canvas'); c.width = W * D; c.height = 2; return c; }
  function layers(h) {
    var k, c, g;
    boot();
    if (!L) L = { cv: [layer(), layer(), layer()], b: null, a: null, f: null, h: 0 };
    for (k = 0; k < 3; k++) {
      c = L.cv[k];
      if (c.height !== h * D) c.height = h * D;
      g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W * D, h * D); g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingEnabled = false;
      L['baf'[k]] = g;
    }
    L.h = h; look = R.Lens7.look = blank(); waves = 0;
    return L;
  }
  function rgb(c) { return typeof c === 'number' ? [R.Pal.rgb[c][0] / 255, R.Pal.rgb[c][1] / 255, R.Pal.rgb[c][2] / 255] : c; }
  // The first NR lights also draw a rim: a light with `rim` takes the place of one without.
  function light(x, y, r, i, col, rim) {
    var n = look.n, k, c = rgb(col), j;
    if (!(i > 0.01) || !(r > 1)) return;
    if (n >= NL) n = NL - 1; else look.n = n + 1;
    if (rim) { for (k = Math.min(n, look.rims || 0), j = 0; j < 4; j++) lp[n * 4 + j] = lp[k * 4 + j]; for (j = 0; j < 3; j++) lc[n * 3 + j] = lc[k * 3 + j]; look.rims = Math.min(NR - 1, (look.rims || 0) + 1); n = k; }
    lp[n * 4] = x; lp[n * 4 + 1] = y; lp[n * 4 + 2] = r; lp[n * 4 + 3] = i; lc[n * 3] = c[0]; lc[n * 3 + 1] = c[1]; lc[n * 3 + 2] = c[2];
  }
  function hush(k) { var i; for (i = 0; i < look.n * 3; i++) lc[i] *= 1 - 0.7 * k; for (i = 0; i < 3; i++) { look.amb[i] *= 1 - 0.62 * k; look.body[i] *= 1 - 0.3 * k; look.sky[i] *= 1 - 0.5 * k; } if (look.ray) look.ray.s *= 1 - 0.7 * k; look.bloom *= 1 - 0.4 * k; }      // the place holds its breath
  var wa = new Float32Array(NW);
  function wave(x, y, r, w, amp) { if (waves >= NW || !(amp > 0.05)) return; wv[waves * 4] = x; wv[waves * 4 + 1] = y; wv[waves * 4 + 2] = r; wv[waves * 4 + 3] = w; wa[waves++] = amp; }

  function bind(unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }
  function pass(p, to, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : w, to ? to.h : h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function blur(a, b, n) {
    gl.useProgram(P.blur.p); gl.uniform1i(P.blur.u.S, 0);
    while (n--) { bind(0, a.t); gl.uniform2f(P.blur.u.d, 1 / a.w, 0); pass(P.blur, b); bind(0, b.t); gl.uniform2f(P.blur.u.d, 0, 1 / a.h); pass(P.blur, a); }
  }
  // The eye closes a little against light that keeps coming back: one swell of brightness in a second is let through whole, the next ones only to a fifth above the level it had.
  // Reckoned from the lamps and the light of the place, so nothing is read back from the graphics chip.
  var EYE = { base: 0, up: false, full: true, at: -9, t: -9, k: 1 };
  function eye(q) {
    var e, i, now = R.Engine ? R.Engine.real : 0, d = now - EYE.t, k = 1; EYE.t = now; if (q.flat === 1) { EYE.at = now; return 1; }
    e = (q.amb[0] * 0.3 + q.amb[1] * 0.59 + q.amb[2] * 0.11) * 0.6; for (i = 0; i < q.n; i++) e += lp[i * 4 + 3] * lp[i * 4 + 2] * lp[i * 4 + 2] / 32000 * (lc[i * 3] * 0.3 + lc[i * 3 + 1] * 0.59 + lc[i * 3 + 2] * 0.11);
    if (!(d >= 0 && d < 0.5) || !EYE.base) { EYE.base = e; EYE.up = false; EYE.k = 1; return 1; }
    if (e > EYE.base * 1.16) { if (!EYE.up) { EYE.up = true; EYE.full = now - EYE.at > 1.05 || now < EYE.at; if (EYE.full) EYE.at = now; } } else if (e < EYE.base * 1.08) EYE.up = false;
    if (EYE.up && !EYE.full) k = Math.max(0.5, EYE.base * 1.1 / e); EYE.base += (e - EYE.base) * Math.min(1, d * (EYE.up ? 0.7 : 3)); EYE.k = k < EYE.k ? k : Math.min(k, EYE.k + d * 2); return EYE.k;
  }
  function render(w, h, V) {
    var u, k, x = eye(look), q = look, up = [T.B, T.A, T.F], Hh = L.h, ry = q.ray;
    if (gcv.width !== w) gcv.width = w; if (gcv.height !== h) gcv.height = h;
    targets(Hh);
    for (k = 0; k < 3; k++) { bind(k, up[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv[k]); }
    // canvases arrive top row first, so every v in the offscreen passes runs downwards, like the game's own y
    gl.useProgram(P.bright.p); u = P.bright.u; gl.uniform1i(u.B, 0); gl.uniform1i(u.A, 1); gl.uniform1i(u.F, 2); gl.uniform1f(u.knee, q.knee); gl.uniform1f(u.dim, q.dim); gl.uniform2f(u.px, 1 / 135, 1 / T.g0.h); pass(P.bright, T.g0);
    blur(T.g0, T.g1, 1);
    gl.useProgram(P.blur.p); bind(0, T.g0.t); gl.uniform2f(P.blur.u.d, 1 / 90, 0); pass(P.blur, T.h0); blur(T.h0, T.h1, 2);
    if (ry && ry.s > 0) { gl.useProgram(P.ray.p); bind(0, T.g0.t); gl.uniform1i(P.ray.u.S, 0); gl.uniform2f(P.ray.u.c, ry.x / W, ry.y / Hh); gl.uniform1f(P.ray.u.len, ry.len || 0.8); pass(P.ray, T.y); }
    gl.useProgram(P.main.p); u = P.main.u;
    bind(0, T.B); bind(1, T.A); bind(2, T.F); bind(3, T.g0.t); bind(4, T.h0.t); bind(5, T.y.t);
    gl.uniform1i(u.B, 0); gl.uniform1i(u.A, 1); gl.uniform1i(u.F, 2); gl.uniform1i(u.G, 3); gl.uniform1i(u.Y, 5);
    gl.uniform4f(u.view, V.sx, V.sy, V.sw, V.sh); gl.uniform2f(u.size, T.m.w, T.m.h); gl.uniform1f(u.view2, Hh * D); gl.uniform1f(u.roll, (V.roll || 0) * 2 / V.sh); gl.uniform1f(u.flip, V.flip ? 1 : 0);
    gl.uniform1f(u.t, q.t % 600); gl.uniform1f(u.dim, q.dim); gl.uniform1f(u.flat_, q.flat);
    gl.uniform1f(u.sat, q.sat); gl.uniform1f(u.con, q.con); gl.uniform1f(u.fog, q.fog); gl.uniform1f(u.fogV, q.fogV); gl.uniform2f(u.fogB, q.fogY, q.fogH); gl.uniform4f(u.drag, q.dragX, q.dragY, q.drag, q.gust);
    gl.uniform3f(u.runP, q.runX * q.dragX + q.runY * q.dragY, q.runY * q.dragX - q.runX * q.dragY, q.runF); gl.uniform1f(u.haze, q.haze); gl.uniform1f(u.hazeY, q.hazeY); gl.uniform1f(u.rays, ry ? ry.s : 0); gl.uniform3fv(u.rayC, ry ? rgb(ry.col || [1, 1, 1]) : [0, 0, 0]);
    gl.uniform3fv(u.amb, q.amb); gl.uniform3fv(u.body, q.body); gl.uniform3fv(u.sky, q.sky); gl.uniform3fv(u.lift, q.lift); gl.uniform3f(u.gain, q.gain[0] * x, q.gain[1] * x, q.gain[2] * x); gl.uniform3fv(u.fogC, q.fogC);
    for (k = q.n; k < NL; k++) lp[k * 4 + 3] = 0;
    for (k = waves; k < NW; k++) { wv[k * 4 + 2] = -999; wv[k * 4 + 3] = 1; wa[k] = 0; }
    gl.uniform4fv(u.lp, lp); gl.uniform3fv(u.lc, lc); gl.uniform4fv(u.wv, wv); gl.uniform1fv(u.wa, wa);
    pass(P.main, T.m); k = cube(q.pal);
    gl.useProgram(P.ink.p); bind(0, T.m.t); bind(1, k); gl.uniform1i(P.ink.u.M, 0); gl.uniform1i(P.ink.u.C, 1); pass(P.ink, null, w, h);
  }
  // A slow phone gets fewer pixels, never fewer frames: watch the time between frames, step the output down, stay there.
  function pace() {
    var n = typeof performance !== 'undefined' ? performance.now() : 0, d = n - last; last = n;
    if (d > 4 && d < 200) { slow += (d - slow) * 0.04; if (++calm > 150 && slow > 24 && cap > 2) { cap--; calm = 0; slow = 16; } }
  }
  var WHOLE = { sx: 0, sy: 0, sw: W, sh: 0, h: 0, roll: 0, flip: false };
  function show(ctx, x, y, s, V) {
    if (look.whole) { WHOLE.sh = WHOLE.h = V.h; WHOLE.flip = V.flip; V = WHOLE; }
    var w = Math.round(W * s), h = Math.round(V.h * s), k, q;
    if (!L) return;
    if (!dead && gl) {
      pace(); k = Math.min(s, cap); q = Math.round(W * k);
      try {
        render(W * GRID, Math.round(V.h * GRID), V);
        ctx.imageSmoothingEnabled = false; ctx.drawImage(gcv, 0, 0, gcv.width, gcv.height, x, y, w, h); ctx.imageSmoothingEnabled = false; return;
      } catch (e) { dead = true; }
    }
    ctx.imageSmoothingEnabled = false;
    if (V.flip) { ctx.save(); ctx.translate(0, y * 2 + h); ctx.scale(1, -1); }
    for (k = 0; k < 3; k++) {
      if (k === 1 && look.dim > 0.05 && !look.flat) { ctx.globalAlpha = look.dim * 0.6; ctx.fillStyle = R.Pal.hex[1]; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1; }
      ctx.drawImage(L.cv[k], V.sx * D, V.sy * D, V.sw * D, V.sh * D, x, y, w, h);
    }
    if (V.flip) ctx.restore();
  }

  R.Lens7 = { D: D, grid: function (n) { GRID = n; texH = 0; }, plain: false, layers: layers, light: light, hush: hush, wave: wave, show: show, look: look, lit: function () { return !!gl && !dead; }, state: function () { return { gl: !!gl, dead: dead, cap: cap, ms: slow }; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
