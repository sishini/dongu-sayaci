'use strict';
// Yol kenarındaki arabalar: Blender'da hazırlanmış üç 3B model (arabalar.bin) ve boyaları (arabalar-renk.webp, arabalar-yuzey.webp).
// Arabalar(hazir) modelleri yükler; ciz() verilen kamerayla tek arabayı şeffaf bir tuvale çizer. WebGL2 yoksa arabalar hiç görünmez, yol aynı çalışır.
function Arabalar(hazir) {
  const TUR = ['van', 'suv', 'kamyonet'], cv = document.createElement('canvas'), A = { hazir: false, tuval: cv, turler: TUR };
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return A;
  const ORTAK = `#version 300 es
precision highp float;
uniform vec4 uCam;   // kamera: x, y, z, eğim
uniform vec4 uKare;  // W/2-X0, CY-Y0, F, -
uniform vec4 uAt;    // arabanın yeri x, z, dönüş, ölçek
uniform vec2 uBoy, uDer;
vec3 yer(vec3 m){float s=sin(uAt.z),c=cos(uAt.z);return vec3(uAt.x+(m.x*c+m.y*s)*uAt.w,m.z*uAt.w,uAt.y+(m.x*s-m.y*c)*uAt.w);}
vec4 kare(vec3 p){float s=sin(uCam.w),c=cos(uCam.w),dy=p.y-uCam.y,dz=p.z-uCam.z,d=max(.3,dz*c-dy*s),v=dy*c+dz*s;
 return vec4((uKare.x*d+uKare.z*(p.x-uCam.x))/uBoy.x*2.-d,d-(uKare.y*d-uKare.z*v)/uBoy.y*2.,((d-uDer.x)/(uDer.y-uDer.x)*2.-1.)*d,d);}`;
  const VS = ORTAK + `
layout(location=0) in vec3 aP;layout(location=1) in float aG;layout(location=2) in vec4 aN;layout(location=3) in vec2 aT;
out vec3 vP,vN,vM,vK;out vec2 vT;out float vG,vB;
void main(){vP=yer(aP*4.095875);float s=sin(uAt.z),c=cos(uAt.z);vN=vec3(aN.x*c+aN.y*s,aN.z,aN.x*s-aN.y*c);vT=aT;vG=aG;vM=aP*4.095875;vK=aN.xyz;vB=aN.w;gl_Position=kare(vP);}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vP,vN,vM,vK;in vec2 vT;in float vG,vB;out vec4 o;
uniform vec4 uOn;  // ön camın başı, sonu, alt yüksekliği; atlastaki satır
uniform sampler2D uRenk,uYuzey;uniform vec4 uCam;uniform float uAksam;
const vec3 L=normalize(vec3(-.42,.78,-.50));
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
// göğün, ufkun ve çimenin yansıması
vec3 cevre(vec3 r,float p){
 float y=r.y,k=.03+p*.55;
 vec3 g=mix(vec3(.93,.96,1.),vec3(.30,.52,.86),smoothstep(0.,.9,y));
 float ag=.10+.05*sin(r.x*7.+2.)+.03*sin(r.z*17.)+.02*sin(r.x*31.);
 g=mix(vec3(.10,.17,.10),g,smoothstep(ag-k,ag+k,y));
 g=mix(vec3(.15,.18,.14),g,smoothstep(-k,k*.6,y));
 float bulut=smoothstep(.2,.8,sin(r.x*3.1+1.)*sin(r.z*2.3+y*4.)+.2);g+=bulut*.22*smoothstep(.2,.6,y);
 return mix(g,vec3(.10,.14,.26)*(.5+y*.4)+vec3(.55,.28,.14)*exp(-abs(y-.05)*6.),uAksam);
}
void main(){
 // gövde boyası yandan, üstten ya da önden izdüşümle alınır (atlas 1450x2040, metre başına 220 piksel)
 vec2 t=vT,gx=dFdx(vT),gy=dFdy(vT);
 if(vB>.5){
  vec3 n=normalize(vK),mx=dFdx(vM),my=dFdy(vM);float sx=sign(vM.x);vec2 B=vec2(1450.,2040.)/220.;
  bool on=(vM.y>uOn.x&&vM.y<uOn.y&&n.z>.3&&vM.z>uOn.z)||n.y>(vM.y>uOn.y+.45?.25:1.)*n.z;
  if(abs(n.x)>max(n.y,n.z)){t=vec2(vM.y+2.75,2.-vM.z);gx=vec2(mx.y,-mx.z);gy=vec2(my.y,-my.z);}
  else if(on){t=vec2(5.518182+max(abs(vM.x),.012),2.-vM.z);gx=vec2(mx.x*sx,-mx.z);gy=vec2(my.x*sx,-my.z);}
  else{t=vec2(vM.y+2.75,2.018182+max(abs(vM.x),.012));gx=vec2(mx.y,mx.x*sx);gy=vec2(my.y,my.x*sx);}
  t.y+=uOn.w;t/=B;gx/=B;gy/=B;
 }
 vec3 a=lin(textureGrad(uRenk,t,gx,gy).rgb),s=textureGrad(uYuzey,t,gx,gy).rgb;float p=max(.03,s.r),m=s.g;
 vec3 N=normalize(vN),V=normalize(uCam.xyz-vP);if(dot(N,V)<0.)N=normalize(N-1.02*dot(N,V)*V);
 float nv=max(dot(N,V),.001),nl=max(dot(N,L),0.),ao=vG*vG*.35+vG*.65;
 float g=smoothstep(.05,.55,vG);
 vec3 gun=mix(vec3(1.02,.96,.86),vec3(.20,.17,.22),uAksam)*nl*g;
 vec3 gok=mix(mix(vec3(.26,.30,.20),vec3(.42,.50,.62),N.y*.5+.5),mix(vec3(.06,.07,.09),vec3(.16,.20,.34),N.y*.5+.5),uAksam)*ao;
 vec3 F0=mix(vec3(p<.06?.10:.045),a,m),R=reflect(-V,N),H=normalize(L+V);
 vec3 F=F0+(max(vec3(1.-p),F0)-F0)*pow(1.-nv,5.);
 float n=mix(900.,6.,pow(p,.45)),par=pow(max(dot(N,H),0.),n)*(n+8.)/60.;
 vec3 c=a*(1.-m)*(gun+gok)*.86+cevre(R,p)*F*mix(1.,.35,p)*smoothstep(.0,.7,vG)*1.1+min(par,6.)*F0*gun*2.2;
 c+=a*s.b*mix(.55,2.6,uAksam);
 c=c*(1.+c*.12)/(1.+c*.42)*1.12;
 o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}`;
  // yerdeki yumuşak gölge
  const GV = ORTAK + `
layout(location=0) in vec2 aQ;uniform vec2 uYari;out vec2 vQ;
void main(){vQ=aQ*(uYari+.75);gl_Position=kare(yer(vec3(vQ,0.)));gl_Position.z=gl_Position.w*.9999;}`;
  const GF = `#version 300 es
precision highp float;
in vec2 vQ;out vec4 o;uniform vec2 uYari;uniform vec2 uKay;uniform float uAksam;
float k(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){float a=(1.-smoothstep(-.28,.10,k(vQ,uYari,.3)))*.50,b=(1.-smoothstep(-.10,.22,k(vQ-uKay,uYari*vec2(1.,.98),.4)))*mix(.34,.16,uAksam);
 a=1.-(1.-a)*(1.-b);o=vec4(vec3(.05,.09,.10)*a,a);}`;
  const CAM = { van: [-.12, .90, 1.2, 0], suv: [-.12, .95, 1.12, 680 / 220], kamyonet: [.40, 1.76, 1.24, 1360 / 220] };
  const DIS = { van: [.84, 2.1], suv: [.9, 2.18], kamyonet: [.94, 2.63] };
  let P, G, dl, tex, quad;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('gölgelendirici: ' + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); }
    return { p, u };
  };
  function kur([bin, renk, yuzey]) {
    P = prog(VS, FS); G = prog(GV, GF); dl = {};
    const h = new Uint32Array(bin, 0, 6); let o = 24;
    TUR.forEach((t, i) => {
      const nv = h[i * 2], ni = h[i * 2 + 1], va = gl.createVertexArray(); gl.bindVertexArray(va);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bin, o, nv * 16), gl.STATIC_DRAW); o += nv * 16;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(bin, o, ni * 2), gl.STATIC_DRAW); o += (ni * 2 + 3) & ~3;
      [[3, gl.SHORT, 0], [1, gl.UNSIGNED_SHORT, 6], [4, gl.BYTE, 8], [2, gl.UNSIGNED_SHORT, 12]].forEach(([n, k, at], j) => { gl.enableVertexAttribArray(j); gl.vertexAttribPointer(j, n, k, true, 16, at); });
      dl[t] = { va, ni };
    });
    quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    tex = [renk, yuzey].map((im, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
    });
    A.hazir = true; hazir && hazir();
  }
  // o: { kam:{x,y,z,egim}, F, ox, oy (W/2 ve CY, tuvalin sol üstüne göre), en, boy, k (piksel oranı), x, z, yon, olcek, aksam }
  A.ciz = (tur, o) => {
    const w = Math.ceil(o.en * o.k), h = Math.ceil(o.boy * o.k); if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    gl.viewport(0, cv.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const K = o.kam, d0 = (o.z - K.z) * Math.cos(K.egim) + K.y * Math.sin(K.egim), ortak = q => { gl.useProgram(q.p); const u = q.u; gl.uniform4f(u.uCam, K.x, K.y, K.z, K.egim); gl.uniform4f(u.uKare, o.ox, o.oy, o.F, 0); gl.uniform4f(u.uAt, o.x, o.z, o.yon, o.olcek); gl.uniform2f(u.uBoy, w / o.k, h / o.k); gl.uniform2f(u.uDer, d0 - 4, d0 + 4); gl.uniform1f(u.uAksam, o.aksam); };
    ortak(G); gl.uniform2f(G.u.uYari, ...DIS[tur]); const s = Math.sin(o.yon), c = Math.cos(o.yon), gx = .34, gz = .38; gl.uniform2f(G.u.uKay, gx * c + gz * s, gx * s - gz * c);
    gl.depthMask(false); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
    ortak(P); gl.uniform4f(P.u.uOn, ...CAM[tur]); gl.uniform1i(P.u.uRenk, 0); gl.uniform1i(P.u.uYuzey, 1); tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.bindVertexArray(dl[tur].va); gl.drawElements(gl.TRIANGLES, dl[tur].ni, gl.UNSIGNED_SHORT, 0);
    return [w, h];
  };
  const resim = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const veri = Promise.all([fetch('arabalar.bin?v=1').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), resim('arabalar-renk.webp?v=1'), resim('arabalar-yuzey.webp?v=1')]);
  const dene = () => veri.then(kur).catch(e => { A.hazir = false; console.warn('Arabalar yüklenemedi', e); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); A.hazir = false; });
  cv.addEventListener('webglcontextrestored', dene);
  dene(); return A;
}
