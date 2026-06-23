// Ferrofluid background — exact shaders from React Bits @react-bits/Ferrofluid-JS-CSS
// Ported to vanilla WebGL (no React / OGL dependency needed)
(function () {
  var canvas = document.getElementById('ferrofluid-bg');
  if (!canvas) return;

  var gl = canvas.getContext('webgl', { alpha: true }) ||
           canvas.getContext('experimental-webgl', { alpha: true });
  if (!gl) return;

  // ── Config (exact props from the React Bits export) ──────────────────────
  var colors        = ["#000000", "#10B981", "#06B6D4"];
  var speed         = 0.5;
  var scale         = 1.6;
  var turbulence    = 1;
  var fluidity      = 0.1;
  var rimWidth      = 0.2;
  var sharpness     = 2.5;
  var shimmer       = 1.5;
  var glow          = 2;
  var flowDirection = 'down';
  var opacity       = 1;
  var mouseEnabled  = true;
  var mouseStrength = 1;
  var mouseRadius   = 0.35;
  var mouseDampen   = 0.15;

  // ── Colour helpers ────────────────────────────────────────────────────────
  var MAX_COLORS = 8;
  function hexToRGB(hex) {
    var c = hex.replace('#', '').padEnd(6, '0');
    return [parseInt(c.slice(0,2),16)/255,
            parseInt(c.slice(2,4),16)/255,
            parseInt(c.slice(4,6),16)/255];
  }
  var base = colors.slice(0, MAX_COLORS);
  var colorCount = base.length;
  var colorArr = [];
  for (var i = 0; i < MAX_COLORS; i++)
    colorArr.push(hexToRGB(base[Math.min(i, base.length - 1)]));
  var avg = [0,0,0];
  for (var i = 0; i < colorCount; i++) {
    avg[0] += colorArr[i][0]; avg[1] += colorArr[i][1]; avg[2] += colorArr[i][2];
  }
  avg[0] /= colorCount; avg[1] /= colorCount; avg[2] /= colorCount;

  function flowVec(d) {
    if (d === 'up')    return [0,  1];
    if (d === 'down')  return [0, -1];
    if (d === 'left')  return [-1, 0];
    if (d === 'right') return [1,  0];
    return [0, -1];
  }

  // ── Shaders (taken verbatim from Ferrofluid.jsx installed by shadcn) ──────
  var VS = [
    'attribute vec2 position;',
    'attribute vec2 uv;',
    'varying vec2 vUv;',
    'void main(){vUv=uv;gl_Position=vec4(position,0.0,1.0);}',
  ].join('\n');

  var FS = [
    'precision highp float;',
    'uniform vec3  iResolution;',
    'uniform vec2  iMouse;',
    'uniform float iTime;',
    'uniform vec3  uColor0;',
    'uniform vec3  uColor1;',
    'uniform vec3  uColor2;',
    'uniform vec3  uColor3;',
    'uniform vec3  uColor4;',
    'uniform vec3  uColor5;',
    'uniform vec3  uColor6;',
    'uniform vec3  uColor7;',
    'uniform int   uColorCount;',
    'uniform vec3  uMouseColor;',
    'uniform vec2  uFlow;',
    'uniform float uSpeed;',
    'uniform float uScale;',
    'uniform float uTurbulence;',
    'uniform float uFluidity;',
    'uniform float uRimWidth;',
    'uniform float uSharpness;',
    'uniform float uShimmer;',
    'uniform float uGlow;',
    'uniform float uOpacity;',
    'uniform float uMouseEnabled;',
    'uniform float uMouseStrength;',
    'uniform float uMouseRadius;',
    'varying vec2 vUv;',
    '#define PI 3.14159265',
    'vec3 palette(float h){',
    '  int count=uColorCount;',
    '  if(count<1)count=1;',
    '  int idx=int(floor(clamp(h,0.0,0.999999)*float(count)));',
    '  if(idx<=0)return uColor0;',
    '  if(idx==1)return uColor1;',
    '  if(idx==2)return uColor2;',
    '  if(idx==3)return uColor3;',
    '  if(idx==4)return uColor4;',
    '  if(idx==5)return uColor5;',
    '  if(idx==6)return uColor6;',
    '  return uColor7;',
    '}',
    'float hash(vec3 p3){',
    '  p3=fract(p3*0.1031);',
    '  p3+=dot(p3,p3.zyx+33.33);',
    '  return fract((p3.x+p3.y)*p3.z);',
    '}',
    'float smin(float a,float b,float k){',
    '  float r=exp2(-a/k)+exp2(-b/k);',
    '  return -k*log2(r);',
    '}',
    'float sinlerp(float a,float b,float w){',
    '  return mix(a,b,(sin(w*PI-PI/2.0)+1.0)/2.0);',
    '}',
    'float vn(vec2 p,float s,float seed){',
    '  vec2 cellp=floor(p/s);',
    '  vec2 relp=mod(p,s);',
    '  float g1=hash(vec3(cellp,seed));',
    '  float g2=hash(vec3(cellp.x+1.0,cellp.y,seed));',
    '  float g3=hash(vec3(cellp.x+1.0,cellp.y+1.0,seed));',
    '  float g4=hash(vec3(cellp.x,cellp.y+1.0,seed));',
    '  float bx=sinlerp(g1,g2,relp.x/s);',
    '  float tx=sinlerp(g4,g3,relp.x/s);',
    '  return sinlerp(bx,tx,relp.y/s);',
    '}',
    'float dbn(vec2 p,float s,float seed){',
    '  float o=s/2.0;',
    '  float n0=vn(p,s,seed);',
    '  float n1=vn(p+vec2(o,o),s,seed+0.1);',
    '  float n2=vn(p+vec2(-o,o),s,seed+0.2);',
    '  float n3=vn(p+vec2(o,-o),s,seed+0.3);',
    '  float n4=vn(p+vec2(-o,-o),s,seed+0.4);',
    '  return(2.0*n0+1.5*n1+1.25*n2+1.125*n3+n4)/7.0;',
    '}',
    'void mainImage(out vec4 fragColor,in vec2 fragCoord){',
    '  float ref=700.0/max(uScale,0.05);',
    '  vec2 p=fragCoord/iResolution.y*ref;',
    '  float spd=200.0*uSpeed;',
    '  float t=iTime;',
    '  vec2 dir=uFlow;',
    '  vec2 perp=vec2(-dir.y,dir.x);',
    '  float distort1=vn(p+perp*(t*spd),60.0,10.0)*50.0*uTurbulence;',
    '  float distort2=vn(p-perp*(t*spd),120.0,15.0)*100.0*uTurbulence;',
    '  float peaks =dbn(p+distort1+dir*(t*spd*0.5),40.0,1.0);',
    '  float peaks2=dbn(p+distort2-dir*(t*spd*0.5),40.0,0.0);',
    '  float mapeaks=smin(peaks,peaks2,max(uFluidity,0.001));',
    '  float mGlow=0.0;',
    '  if(uMouseEnabled>0.5){',
    '    vec2 mp=iMouse/iResolution.y*ref;',
    '    float md=length(p-mp)/ref;',
    '    float rr=max(uMouseRadius,0.02);',
    '    mGlow=exp(-md*md/(rr*rr))*uMouseStrength;',
    '  }',
    '  float band=(uRimWidth-abs((mapeaks-0.4)*2.0))*5.0;',
    '  float ltn=clamp(band-vn(p+dir*(t*spd*0.5),60.0,12.0)*uShimmer,0.0,1.0);',
    '  ltn=pow(ltn,uSharpness)*uGlow;',
    '  ltn*=clamp(1.0-mGlow,0.0,1.0);',
    '  float h=clamp(0.5+(peaks-peaks2)*0.8,0.0,1.0);',
    '  vec3 col=palette(h);',
    '  vec3 outc=col*ltn;',
    '  float a=clamp(max(outc.r,max(outc.g,outc.b)),0.0,1.0);',
    '  fragColor=vec4(outc,a*uOpacity);',
    '}',
    'void main(){',
    '  vec4 color;',
    '  mainImage(color,vUv*iResolution.xy);',
    '  gl_FragColor=color;',
    '}',
  ].join('\n');

  // ── Compile shaders ───────────────────────────────────────────────────────
  function mkShader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Ferrofluid shader error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Ferrofluid link error:', gl.getProgramInfoLog(prog));
    return;
  }
  gl.useProgram(prog);

  // ── Full-screen triangle geometry (same as OGL Triangle) ─────────────────
  var posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  var posLoc = gl.getAttribLocation(prog, 'position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  var uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0, 2,0, 0,2]), gl.STATIC_DRAW);
  var uvLoc = gl.getAttribLocation(prog, 'uv');
  gl.enableVertexAttribArray(uvLoc);
  gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

  // ── Uniform locations ─────────────────────────────────────────────────────
  var U = {};
  ['iResolution','iMouse','iTime',
   'uColor0','uColor1','uColor2','uColor3','uColor4','uColor5','uColor6','uColor7',
   'uColorCount','uMouseColor','uFlow',
   'uSpeed','uScale','uTurbulence','uFluidity','uRimWidth','uSharpness',
   'uShimmer','uGlow','uOpacity','uMouseEnabled','uMouseStrength','uMouseRadius'
  ].forEach(function(n) { U[n] = gl.getUniformLocation(prog, n); });

  // Set static uniforms once
  for (var i = 0; i < MAX_COLORS; i++) {
    var c = colorArr[i];
    gl.uniform3f(U['uColor' + i], c[0], c[1], c[2]);
  }
  gl.uniform1i(U.uColorCount,    colorCount);
  gl.uniform3f(U.uMouseColor,    avg[0], avg[1], avg[2]);
  var fv = flowVec(flowDirection);
  gl.uniform2f(U.uFlow,          fv[0], fv[1]);
  gl.uniform1f(U.uSpeed,         speed);
  gl.uniform1f(U.uScale,         scale);
  gl.uniform1f(U.uTurbulence,    turbulence);
  gl.uniform1f(U.uFluidity,      fluidity);
  gl.uniform1f(U.uRimWidth,      rimWidth);
  gl.uniform1f(U.uSharpness,     sharpness);
  gl.uniform1f(U.uShimmer,       shimmer);
  gl.uniform1f(U.uGlow,          glow);
  gl.uniform1f(U.uOpacity,       opacity);
  gl.uniform1f(U.uMouseEnabled,  mouseEnabled ? 1.0 : 0.0);
  gl.uniform1f(U.uMouseStrength, mouseStrength);
  gl.uniform1f(U.uMouseRadius,   mouseRadius);

  // ── Resize ────────────────────────────────────────────────────────────────
  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width  = Math.round(window.innerWidth  * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform3f(U.iResolution, canvas.width, canvas.height, 1);
  }
  resize();
  window.addEventListener('resize', resize);

  // ── Mouse (tracked on document so pointer-events:none doesn't block it) ──
  var mouseTarget  = [0, 0];
  var mouseCurrent = [0, 0];
  var lastT = 0;
  document.addEventListener('pointermove', function (e) {
    var dpr = window.devicePixelRatio || 1;
    mouseTarget[0] = e.clientX * dpr;
    mouseTarget[1] = (window.innerHeight - e.clientY) * dpr;
  });

  // ── Render loop ───────────────────────────────────────────────────────────
  gl.clearColor(0, 0, 0, 0);
  function render(t) {
    gl.uniform1f(U.iTime, t * 0.001);

    // Exponential mouse dampening (same as React Bits component)
    if (mouseDampen > 0 && lastT > 0) {
      var dt  = (t - lastT) / 1000;
      var fac = 1 - Math.exp(-dt / Math.max(1e-4, mouseDampen));
      if (fac > 1) fac = 1;
      mouseCurrent[0] += (mouseTarget[0] - mouseCurrent[0]) * fac;
      mouseCurrent[1] += (mouseTarget[1] - mouseCurrent[1]) * fac;
    } else {
      mouseCurrent[0] = mouseTarget[0];
      mouseCurrent[1] = mouseTarget[1];
    }
    lastT = t;

    gl.uniform2f(U.iMouse, mouseCurrent[0], mouseCurrent[1]);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}());
