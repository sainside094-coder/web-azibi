/* ═══════════════════════════════════════════════════════════════════
   EL GRABADO — la primera imagen del vuelo, estampada en cobre sobre el papel de la bolsa.
   No es un dibujo guardado: los trazos se calculan al momento sobre el fotograma en 3D, siguiendo las formas de la roca.
   ═══════════════════════════════════════════════════════════════════ */
function creaGrabado({ THREE, R, camO }) {
  const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', rt = (o = {}) => new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false, generateMipmaps: false, ...o }), rL = rt({ type: THREE.HalfFloatType }), rD = rt({ type: THREE.HalfFloatType }), rE = rt();
  const mat = (u, fs) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: VS, fragmentShader: 'precision highp float; varying vec2 v; ' + fs });
  /* 1 · tono suavizado y qué es roca (cálida) y qué es mar (azul) */
  const mL = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){ float k=exp(-float(i*i+j*j)*.30); c+=texture2D(t,v+vec2(float(i),float(j))*d).rgb*k; w+=k; } c/=w; gl_FragColor=vec4(dot(c,vec3(.32,.58,.10)),smoothstep(.012,.085,c.r-c.b),dot(texture2D(t,v).rgb,vec3(.32,.58,.10)),1.); }`);
  /* 2 · dirección del trazo: a lo largo de las formas */
  const mD = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 d; float l(vec2 p){ return texture2D(t,p).r; } void main(){ vec3 T=vec3(0.); for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){ vec2 p=v+vec2(float(i),float(j))*d*2.6; vec2 g=vec2(l(p+vec2(d.x,0.))-l(p-vec2(d.x,0.)),l(p+vec2(0.,d.y))-l(p-vec2(0.,d.y))); T+=vec3(g.x*g.x,g.y*g.y,g.x*g.y)*exp(-float(i*i+j*j)*.22); } float a=.5*atan(2.*T.z,T.x-T.y)+1.5707963; vec2 q=vec2(cos(a),sin(a)); q.y=abs(q.y)<.001?.001:q.y; q*=sign(q.y); vec2 b=normalize(mix(vec2(.18,1.),q,smoothstep(.00004,.0009,T.x+T.y))); gl_FragColor=vec4(b,sqrt(T.x+T.y),1.); }`);
  /* 3 · la tinta: trazos cortos ladera abajo en la roca, líneas en el agua, contorno */
  const mE = mat({ tL: { value: null }, tD: { value: null }, uR: { value: new THREE.Vector2() }, uE: { value: 1 }, uIs: { value: new THREE.Vector2(.5, .5) }, uHo: { value: .6 }, uAs: { value: 1 } }, `uniform sampler2D tL,tD; uniform vec2 uR,uIs; uniform float uE,uHo,uAs;
    float az(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+1.),f.x),f.y); }
    void main(){ vec2 q=v*uR/uE; /* píxeles de página */ vec3 L=texture2D(tL,v).rgb; vec4 Dd=texture2D(tD,v); float s=0.,w2=0.; for(int k=0;k<2;k++){ vec2 u=v,pr=Dd.xy*(k==0?1.:-1.); for(int i=0;i<13;i++){ vec2 t=texture2D(tD,u).xy; pr=dot(t,pr)<0.?-t:t; u+=pr*1.15*uE/uR; float h=1.-float(i)/14.; s+=(ru(u*uR/uE/1.02)-.5)*h; w2+=h*h; } } s/=sqrt(w2)*.215;
      vec2 e=1.1*uE/uR; float bx=texture2D(tL,v+vec2(e.x,0.)).g-texture2D(tL,v-vec2(e.x,0.)).g,by=texture2D(tL,v+vec2(0.,e.y)).g-texture2D(tL,v-vec2(0.,e.y)).g; float cx=texture2D(tL,v+vec2(e.x,0.)).r-texture2D(tL,v-vec2(e.x,0.)).r,cy=texture2D(tL,v+vec2(0.,e.y)).r-texture2D(tL,v-vec2(0.,e.y)).r; float bor=length(vec2(bx,by)),bl=length(vec2(cx,cy));
      float d=length((v-uIs)*vec2(uAs,1.))/mix(.56,1.,smoothstep(.5,1.3,uAs)); float roca=L.g*(1.-smoothstep(uHo+.022,uHo+.050,v.y)), cerca=smoothstep(1.02,.30,d);
      float den=mix(.88,.030,smoothstep(.27,.70,L.r)); den*=max(smoothstep(.0010,.009,Dd.z),smoothstep(.62,.40,L.r))*.92+.08; den=clamp(den*mix(.55,1.,cerca),.012,.93); float th=.62*log(den/(1.-den)); float tinta=smoothstep(-.42,.42,th-s)*roca*smoothstep(1.35,.75,d);
      tinta=max(tinta,smoothstep(.26,.60,bor)*smoothstep(1.2,.5,d)*.95*(1.-smoothstep(uHo+.022,uHo+.050,v.y))); tinta=max(tinta,smoothstep(.060,.15,bl)*roca*.85*cerca);
      /* el agua: líneas que se juntan hacia el horizonte y se rompen con la luz */ float ba=max(uHo-v.y,0.)*uR.y/uE; float li=pow(ba/3.3,.88),f=abs(fract(li)-.5)*2.,pa=.88*pow(max(ba,.5)/3.3,-.12)/3.3; float ro=ru(vec2(q.x*.014+floor(li)*7.3,floor(li)*3.1))*.65+ru(vec2(q.x*.07,floor(li)*5.7+40.))*.35; float dm=smoothstep(.60,.18,L.r)*.40*smoothstep(.86,.10,d)*(1.-roca)*step(v.y,uHo); float an=clamp(dm*1.5*smoothstep(.36,.66,ro+dm*.45),0.,.8); float aa=pa*2.2; float mar=(1.-smoothstep(an-aa,an+aa,f))*smoothstep(.02,.10,an);
      tinta=max(tinta,mar*(1.-roca)); gl_FragColor=vec4(tinta,roca,0.,1.); }`);
  const eq = new THREE.Scene(), pl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mL); pl.frustumCulled = false; eq.add(pl); const pasa = (m, o) => { pl.material = m; R.setRenderTarget(o); R.render(eq, camO) };
  const fin = { tE: { value: rE.texture }, tPa: { value: null }, uGr: { value: new THREE.Vector4(0, 0, 0, 0) }, uGl: { value: new THREE.Vector3() }, uVp: { value: new THREE.Vector2(1, 1) }, uIs: mE.uniforms.uIs };
  return { fin, haz(rA, cam, vw, vh) { const W = rA.width, H = rA.height, e = W / vw; rL.setSize(W, H); rD.setSize(W >> 1, H >> 1); rE.setSize(W, H); mL.uniforms.t.value = rA.texture; mL.uniforms.d.value.set(.55 * e / W, .55 * e / H); pasa(mL, rL); mD.uniforms.t.value = rL.texture; mD.uniforms.d.value.set(1.3 * e / W, 1.3 * e / H); pasa(mD, rD);
      const p = new THREE.Vector3(-2467, 120, 2583).project(cam), f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); f.y = 0; f.normalize().multiplyScalar(9e4).add(cam.position); f.y = 0; f.project(cam); const u = mE.uniforms; u.tL.value = rL.texture; u.tD.value = rD.texture; u.uR.value.set(W, H); u.uE.value = e; u.uAs.value = vw / vh; u.uIs.value.set(p.x * .5 + .5, p.y * .5 + .5); u.uHo.value = f.y * .5 + .5; pasa(mE, rE); R.setRenderTarget(null); fin.uVp.value.set(vw, vh) },
    fuera() { for (const x of [rL, rD, rE, mL, mD, mE]) x.dispose(); fin.tPa.value?.dispose() } }
}

/* ═══════════════════════════════════════════════════════════════════
   4 · VUELO — Three.js + GSAP ScrollTrigger.
   Relieve LiDAR y ortofoto reales (IGN/SCNE, CC BY 4.0), relucidos para última hora de la tarde.
   Las fotografías de la boutique se proyectan sobre su propia profundidad: la cámara avanza dentro de ellas.
   Unidades: metros. Origen: la puerta de la boutique. +x este, +z sur, +y arriba.
   ═══════════════════════════════════════════════════════════════════ */
const { gsap, ScrollTrigger, APP } = window;
const $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) };
const ORIGEN = [1.2249326, 38.8899665], MLON = 86780, MLAT = 111014, aX = lon => (lon - ORIGEN[0]) * MLON, aZ = lat => -(lat - ORIGEN[1]) * MLAT;
const PARCHES = {"vedra":{"bbox":[1.188,38.861,1.205,38.8725],"grid":[640,554],"step":0.5},"cala":{"bbox":[1.216,38.882,1.236,38.897],"grid":[640,614],"step":0.25},"all":{"bbox":[1.18,38.856,1.25,38.905],"grid":[512,458],"step":0.5},"shop":{"bbox":[1.2225,38.8885,1.2265,38.8915],"grid":[200,192],"step":0.25},"nell":{"bbox":[1.206,38.867,1.216,38.8745],"grid":[320,307],"step":0.5},"far":{"bbox":[1.15,38.83,1.48,39.01],"grid":[360,252],"step":1.0}};
const EDIFICIOS = [{"p":[[1.2244346,38.8904777],[1.2241641,38.8905478],[1.2241283,38.8904642],[1.2243988,38.890394]],"b":5.0,"t":7.0,"a":243},{"p":[[1.2251264,38.8897913],[1.2249754,38.8897519],[1.2250966,38.8894705],[1.2251985,38.889497],[1.2251162,38.8896883],[1.2251652,38.8897011]],"b":7.0,"t":13.0,"a":356},{"p":[[1.2299444,38.8870972],[1.2300417,38.8870698],[1.2300334,38.8870521],[1.2300725,38.887041],[1.23013,38.8871647],[1.2301644,38.887155],[1.2301512,38.8871266],[1.2302319,38.8871039],[1.2302725,38.8871913],[1.2300212,38.8872622]],"b":62.0,"t":65.0,"a":353},{"p":[[1.2309556,38.8863637],[1.2308538,38.8864735],[1.2308044,38.8864458],[1.2309062,38.8863359]],"b":71.0,"t":73.0,"a":80},{"p":[[1.2306761,38.8944816],[1.2307667,38.8944073],[1.2308739,38.8944865],[1.2307834,38.8945608]],"b":68.0,"t":69.0,"a":146},{"p":[[1.2307705,38.8941554],[1.2307955,38.8940785],[1.2308553,38.8940903],[1.2308302,38.8941672]],"b":68.0,"t":68.0,"a":47},{"p":[[1.2306088,38.8939683],[1.2306985,38.8938944],[1.2308099,38.8939762],[1.2307201,38.8940501]],"b":67.0,"t":68.0,"a":151},{"p":[[1.2307258,38.894168],[1.2307236,38.8942027],[1.2306178,38.8941986],[1.23062,38.8941639]],"b":68.0,"t":68.0,"a":36},{"p":[[1.2278693,38.8862958],[1.2278935,38.8862727],[1.2278697,38.8862576],[1.2278455,38.8862806]],"b":63.0,"t":63.0,"a":9}];
/* planta de la boutique y construcciones vecinas, calcadas de la ortofoto */
EDIFICIOS.push({ p: [[1.224917, 38.889996], [1.224971, 38.890016], [1.225052, 38.889928], [1.224994, 38.889897]], b: 6.5, t: 7, h: 3.1 }, { p: [[1.224640, 38.890060], [1.224705, 38.890080], [1.224760, 38.889990], [1.224700, 38.889965]], b: 4.2, t: 5.5, h: 2.7 }, { p: [[1.224735, 38.890055], [1.224790, 38.890070], [1.224800, 38.889975], [1.224770, 38.889965]], b: 5, t: 6, h: 2.6 });

const dato = APP.dato;
const movil = matchMedia('(pointer:coarse)').matches || innerWidth < 821;
const pocoAncho = navigator.connection?.saveData, pocaMem = (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;

async function arranca() {
  if (APP.estatico) return;
  if (new URLSearchParams(location.search).has('sinvuelo')) { APP.vuelo = { u: 13, TOTAL: 13 }; APP.listo = true; return }
  if (!gsap || pocoAncho || pocaMem || !('DecompressionStream' in window) || !window.createImageBitmap) return APP.pasaAEstatico();
  { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return APP.pasaAEstatico(); g.getExtension('WEBGL_lose_context')?.loseContext() }
  let THREE; try { THREE = await import('three') } catch { return APP.pasaAEstatico() }
  const lienzo = $('#lienzo'); let R;
  try { R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); R.debug.checkShaderErrors = /[?&]manual\b/.test(location.search) } catch { return APP.pasaAEstatico() }
  R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
  const maxT = R.capabilities.maxTextureSize, ANI = Math.min(movil ? 4 : 8, R.capabilities.getMaxAnisotropy());
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; APP.perdida(() => { $('#escena').classList.remove('lista'); APP.pasaAEstatico() }, $('#escena')) });

  /* ── texturas ── */
  const TEX = []; /* de dónde sale cada una, por si hay que volver a leerla */
  async function lee(id, max) {
    const b = await dato(id); let im = await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const lim = Math.min(max, maxT); if (Math.max(im.width, im.height) > lim) { const k = lim / Math.max(im.width, im.height), c = await createImageBitmap(im, { resizeWidth: Math.round(im.width * k), resizeHeight: Math.round(im.height * k), resizeQuality: 'high' }); im.close(); im = c } return im;
  }
  const sube = (t, im) => { t.image = im; t.onUpdate = () => { im.close?.(); t.onUpdate = null }; t.needsUpdate = true };
  async function tex(id, { max = 4096, lineal = false, espejo = false, mips = true } = {}) {
    const im = await lee(id, max), t = new THREE.Texture(im); TEX.push([t, id, max]); t.flipY = false; t.colorSpace = lineal ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = mips ? ANI : 1;
    t.wrapS = t.wrapT = espejo ? THREE.MirroredRepeatWrapping : THREE.ClampToEdgeWrapping; sube(t, im); return t;
  }
  /* ruido y oleaje: teselas periódicas calculadas una sola vez */
  function ruido() {
    const N = 256, d = new Uint8Array(N * N * 4); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, q5 = f => f * f * f * (f * (f * 6 - 15) + 10);
    for (let c = 0; c < 4; c++) { const acc = new Float32Array(N * N); let amp = 1, tot = 0; for (let per = 6 + c * 3; per <= 128; per *= 2) { const gx = new Float32Array(per * per), gy = new Float32Array(per * per); for (let i = 0; i < gx.length; i++) { const a = rnd() * 6.28318; gx[i] = Math.cos(a); gy[i] = Math.sin(a) }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * per, v = y / N * per, i = u | 0, j = v | 0, f = u - i, h = v - j, a = q5(f), b = q5(h), i1 = (i + 1) % per, j1 = (j + 1) % per, k0 = j * per + i, k1 = j * per + i1, k2 = j1 * per + i, k3 = j1 * per + i1; acc[y * N + x] += amp * mix(mix(gx[k0] * f + gy[k0] * h, gx[k1] * (f - 1) + gy[k1] * h, a), mix(gx[k2] * f + gy[k2] * (h - 1), gx[k3] * (f - 1) + gy[k3] * (h - 1), a), b) } tot += amp; amp *= .58 } for (let i = 0; i < N * N; i++) d[i * 4 + c] = clamp(acc[i] / tot * 1.35 + .5) * 255 }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  function olas() {
    const N = 256, sx = new Float32Array(N * N), sy = new Float32Array(N * N); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 46; k++) { const an = .5 + (rnd() - .5) * 2.4, m = 2 + Math.pow(rnd(), 1.5) * 30, kx = Math.round(Math.cos(an) * m), ky = Math.round(Math.sin(an) * m), l = Math.hypot(kx, ky); if (!l) continue; const a = 1 / Math.pow(l, .92), ph = rnd() * 6.283; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = Math.cos((kx * x + ky * y) / N * 6.28318 + ph) * a; sx[y * N + x] += c * kx / l * 2; sy[y * N + x] += c * ky / l * 2 } }
    let mx = 0; for (let i = 0; i < N * N; i++) mx = Math.max(mx, Math.abs(sx[i]), Math.abs(sy[i])); const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = 127.5 + sx[i] / mx * 127; d[i * 4 + 1] = 127.5 + sy[i] / mx * 127; d[i * 4 + 3] = 255 }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = ANI; t.needsUpdate = true; return t;
  }
  const tR = ruido(), tO = olas(), nada = new THREE.DataTexture(new Uint8Array([0, 0, 255, 255]), 1, 1); nada.needsUpdate = true;

  /* ── atmósfera compartida ── */
  const U = { uCam: { value: new THREE.Vector3() }, uT: { value: 0 }, tR: { value: tR }, uSol: { value: new THREE.Vector3(-.915, .325, -.16).normalize() }, uCorte: { value: 0 }, uNoche: { value: 0 } };
  const CIELO = /* glsl */`
    precision highp float; uniform vec3 uCam,uSol; uniform float uT,uNoche; uniform sampler2D tR;
    vec3 lunar(vec3 c){ if(uNoche<=0.) return c; float l=dot(c,vec3(.25,.6,.15)); return mix(c,mix(vec3(l),c,.32)*vec3(.175,.245,.385),uNoche); }
    vec3 cielo(vec3 d){ float h=max(d.y,0.); float s=max(dot(d,uSol),0.);
      float hz=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSol.x,0.,uSol.z))),0.),2.);
      vec3 c=mix(mix(vec3(.70,.62,.64),vec3(1.06,.66,.38),hz),vec3(.34,.53,.75),1.-exp(-h*7.5)); c=mix(c,vec3(.045,.135,.335),1.-exp(-h*2.1));
      c+=vec3(1.,.64,.32)*(pow(s,6.)*.20+pow(s,48.)*.55+pow(s,900.)*4.); if(uNoche>0.){ vec3 n=mix(vec3(.105,.140,.205),vec3(.020,.034,.078),1.-exp(-h*4.2)); n+=vec3(.30,.38,.52)*(pow(s,8.)*.10+pow(s,60.)*.25)+vec3(.05,.06,.085)*hz*exp(-h*4.); c=mix(c,n,uNoche); } return c; }
    float cum(vec2 q){ return texture2D(tR,q*.052).r*.55+texture2D(tR,q*.149+.37).g*.30+texture2D(tR,q*.43+.11).b*.15; }
    vec3 nubes(vec3 c,vec3 d){ if(d.y<=0.) return c; vec2 q=d.xz/(d.y+.11)+vec2(uT*.006,uT*.002); float s=max(dot(d,uSol),0.);
      float ci=texture2D(tR,mat2(.9,.43,-.43,.9)*q*vec2(.018,.155)+.3).g*.7+texture2D(tR,q*vec2(.07,.34)).b*.3;
      c=mix(c,mix(mix(vec3(.92,.76,.72),vec3(1.30,.86,.55),s),vec3(.10,.13,.20),uNoche),smoothstep(.54,.90,ci)*.50*smoothstep(.02,.22,d.y));
      float n=cum(q); float a=smoothstep(.57,.76,n); if(a<=0.) return c;
      float luz=clamp((n-cum(q+normalize(uSol.xz)*.55))*4.6+.42,0.,1.);
      vec3 k=mix(vec3(.40,.40,.54),mix(vec3(1.16,.90,.72),vec3(1.55,.98,.55),pow(s,3.)),luz); k+=vec3(1.,.66,.36)*pow(s,14.)*(1.-a)*1.6;
      k=mix(k,vec3(.085,.11,.17)+luz*.07,uNoche); return mix(c,k,a*.93*smoothstep(.006,.085,d.y)); }
    vec3 aire(vec3 c,vec3 p){ vec3 v=p-uCam; float L=length(v); vec3 d=v/L; float f=1.-exp(-pow(L/12800.,1.22)); f*=mix(.74,1.,exp(-max(min(uCam.y,p.y),0.)/420.)); return mix(c,cielo(normalize(vec3(d.x,max(d.y,0.)+.02,d.z))),clamp(f,0.,1.)); }
    float nube(vec3 p){ return smoothstep(.54,.82,texture2D(tR,p.xz/5200.+vec2(uT*.0011,uT*.0004)).b); }
    vec3 tono(vec3 c){ c*=.70; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
    vec3 atono(vec3 y){ y=min(pow(max(y,0.),vec3(2.2)),vec3(.97)); vec3 a=2.43*y-2.51,b=.59*y-.03,k=.14*y; return (-b-sqrt(max(b*b-4.*a*k,0.)))/(2.*a)/.70; }`;

  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 3, 90000); cam.matrixAutoUpdate = true;
  /* cielo */
  const mCielo = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: CIELO + `varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=nubes(cielo(d),d); float n=uNoche>.01?smoothstep(.57,.76,cum(d.xz/(d.y+.11)+vec2(uT*.006,uT*.002))):0.;
      if(uNoche>.01&&d.y>0.){ vec2 g=vec2(atan(d.z,d.x)*62.,asin(d.y)*62.); vec2 i=floor(g),f=fract(g)-.5; vec4 r=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3)),dot(i,vec2(419.2,371.9)),dot(i,vec2(73.7,157.3))))*43758.5453); float w=fwidth(g.y)*1.15; float e=smoothstep(w*1.5,0.,length(f-(r.xy-.5)*.8))*step(.76,r.z)*(.22+1.9*pow(r.w,5.)); c+=vec3(1.,.95,.86)*e*(.8+.2*sin(uT*(1.+r.x*2.)+r.y*30.))*uNoche*smoothstep(.01,.16,d.y)*(1.-n); } c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.004; gl_FragColor=vec4(tono(c),1.); }` });
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), mCielo); cielo.frustumCulled = false; cielo.renderOrder = 5; escena.add(cielo);

  /* ── relieve ── */
  async function alturas(n) {
    const { grid: [w, h] } = PARCHES[n], b = new Uint8Array(await new Response((await dato('h_' + n)).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), N = w * h, q = new Int32Array(N);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const z = b[i] | b[i + N] << 8; q[i] = (z & 1 ? -((z + 1) >> 1) : z >> 1) + (x ? q[i - 1] : 0) + (y ? q[i - w] : 0) - (x && y ? q[i - w - 1] : 0) }
    return q;
  }
  function sombra(n) {
    const { q, w, h, x0, x1, z0, z1, step } = H[n], N = w * h, dx = (x1 - x0) / (w - 1), dz = (z1 - z0) / (h - 1), y = new Float32Array(N), m = new Float32Array(N), s = U.uSol.value;
    for (let i = 0; i < N; i++) y[i] = Math.max(0, q[i] * step);
    /* barrido desde el sol: cada celda hereda la altura de la sombra que le llega de la anterior */
    const baja = s.y / Math.hypot(s.x, s.z), col = Math.abs(s.x / dx) >= Math.abs(s.z / dz), na = col ? w : h, nb = col ? h : w, da = col ? dx : dz, db = col ? dz : dx, sa = col ? s.x : s.z, sb = col ? s.z : s.x;
    const dir = sa < 0 ? 1 : -1, r = -sb / Math.abs(sa) * da / db, cae = baja * da * Math.hypot(1, sb / sa), en = col ? (a, b) => b * w + a : (a, b) => a * w + b;
    for (let k = 0; k < na; k++) { const a = dir > 0 ? k : na - 1 - k; for (let b = 0; b < nb; b++) { const c = en(a, b); if (!k) { m[c] = y[c]; continue } const p = clamp(b - r, 0, nb - 1.001), b0 = p | 0, f = p - b0; m[c] = Math.max(y[c], mix(m[en(a - dir, b0)], m[en(a - dir, b0 + 1)], f) - cae) } }
    /* oclusión: cuánto queda la celda por debajo de la media de su entorno */
    const I = new Float64Array((w + 1) * (h + 1));
    for (let j = 0; j < h; j++) for (let i = 0, f = 0; i < w; i++) { f += y[j * w + i]; I[(j + 1) * (w + 1) + i + 1] = I[j * (w + 1) + i + 1] + f }
    const media = (i, j, R) => { const a = Math.max(0, i - R), b = Math.min(w, i + R + 1), c = Math.max(0, j - R), d = Math.min(h, j + R + 1); return (I[d * (w + 1) + b] - I[c * (w + 1) + b] - I[d * (w + 1) + a] + I[c * (w + 1) + a]) / ((b - a) * (d - c)) };
    const data = new Uint8Array(N * 4), r1 = Math.max(2, Math.round(9 / dx)), r2 = Math.max(5, Math.round(38 / dx)), blanda = 3 + dx * .7;
    for (let j = 0, c = 0; j < h; j++) for (let i = 0; i < w; i++, c++) { const k = ((h - 1 - j) * w + i) * 4, ao = 1 - clamp((media(i, j, r1) - y[c]) / (r1 * dx) * 1.5) * .55 - clamp((media(i, j, r2) - y[c]) / (r2 * dx) * 1.8) * .40; data[k] = 255 * (1 - ss(1.1, blanda + 3.5, m[c] - y[c])); data[k + 1] = 255 * clamp(ao, .25, 1) }
    for (let paso = 0; paso < 2; paso++) { const o = Uint8Array.from(data); for (let j = 1; j < h - 1; j++) for (let i = 1, k = (j * w + 1) * 4; i < w - 1; i++, k += 4) data[k] = (o[k] * 4 + (o[k - 4] + o[k + 4] + o[k - w * 4] + o[k + w * 4]) * 2 + o[k - w * 4 - 4] + o[k - w * 4 + 4] + o[k + w * 4 - 4] + o[k + w * 4 + 4]) >> 4 }
    const tx = new THREE.DataTexture(data, w, h); tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true;
    H[n].tx = tx; H[n].luz = (px, pz) => { if (px < x0 || px > x1 || pz < z0 || pz > z1) return 1; const i = Math.round((px - x0) / dx), j = Math.round((pz - z0) / dz); return data[((h - 1 - j) * w + i) * 4] / 255 };
    return tx;
  }
  const VS_T = `uniform vec4 uCaja; attribute vec3 nor; varying vec3 vP,vN; varying vec2 vU; void main(){ vP=position; vN=nor; vU=vec2((position.x-uCaja.x)/uCaja.z,1.-(position.z-uCaja.y)/uCaja.w); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
  const FS_T = CIELO + /* glsl */`uniform sampler2D tM,tS; uniform float uRoca,uCorte; varying vec3 vP,vN; varying vec2 vU; vec2 wp;
    float fzr(float p,float r){ return mix(.30,1.,p)*mix(.45,1.,r); }
    float ro(vec2 p,vec2 e){ return texture2D(tR,mat2(.94,.34,-.34,.94)*(p/e+wp)).r; }
    float tri(vec3 p,vec3 w,vec2 e){ return ro(p.zy,e)*w.x+ro(p.xy+31.,e)*w.z+ro(p.xz+17.,e.xx)*w.y; }
    void main(){ if(uCorte>.5&&vP.y<-.2) discard; vec3 n=normalize(vN); float L=distance(uCam,vP),pe=1.-n.y,pend=smoothstep(.28,.70,pe);
      vec3 nb=n; vec3 c=texture2D(tM,vU).rgb*2.; vec3 cb=texture2D(tM,vU,mix(3.4,5.,pend*uRoca)).rgb*2.; float lc=dot(c,vec3(.33)),lb=max(dot(cb,vec3(.33)),.02);
      c=mix(c,cb*mix(1.,lc/lb,.30),smoothstep(.36,.66,pe)*.97);
      float azul=clamp((c.b*1.06-c.r)*9.,0.,1.)*smoothstep(1.2,5.,vP.y)*uRoca; c=mix(c,dot(c,vec3(.333))*vec3(1.42,1.26,1.04),azul); c*=mix(.66,.61,uRoca); vec2 so=texture2D(tS,vU).rg;
      c=mix(c,mix(vec3(dot(c,vec3(.3,.5,.2))),c,.86)*vec3(1.09,.985,.915),uRoca); c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,mix(.84,1.,uRoca));
      float cerca=1.-smoothstep(1100.,3600.,L);
      if(cerca>0.){ vec3 w=pow(abs(n),vec3(3.)); w/=(w.x+w.y+w.z); wp=(texture2D(tR,(vP.xz+vP.y*vec2(.6,-.5))/210.).gb-.5)*1.1;
        vec2 e1=vec2(82.,190.),e2=vec2(34.,120.); vec3 ds=uSol;
        float a=tri(vP,w,e1),b=tri(vP,w,e2); float re=(a-tri(vP+ds*7.,w,e1))*2.6*mix(.60,1.,smoothstep(450.,1350.,L))+(b-tri(vP+ds*3.,w,e2))*.75;
        float est=texture2D(tR,vec2((vP.x+vP.z)*.0011,(vP.y+(vP.x-vP.z)*.16)/64.)).b*.62+texture2D(tR,vec2((vP.x-vP.z)*.0023,(vP.y-(vP.x+vP.z)*.09)/21.)).r*.38;
        float kg=fzr(pend,uRoca)*cerca*uRoca*mix(.30,.46,smoothstep(450.,1350.,L)); /* de cerca, el relieve grande deja sitio al fino */ kg*=smoothstep(.08,.14,kg); if(kg>0.){ vec3 gr=vec3(tri(vP+vec3(5.,0.,0.),w,e2)-b,tri(vP+vec3(0.,5.,0.),w,e2)-b,tri(vP+vec3(0.,0.,5.),w,e2)-b); nb=normalize(n-(gr-n*dot(gr,n))*3.6*kg); }
        float fz=mix(.30,1.,pend)*mix(.45,1.,uRoca)*cerca;
        c*=1.+clamp(re,-.62,.80)*fz*(.30+.70*so.r); c*=mix(1.,.60+.66*a+.14*b,fz*.9); c*=mix(1.,.56+.90*est,pend*uRoca*cerca);
        /* al llegar a la cala, la ortofoto se queda corta: piedra, arena y mata seca a su tamaño */
        float lj=L/mix(1.,2.1,uRoca),fin=1.-smoothstep(130.,560.,lj); if(fin>0.){ vec2 g1=vec2(15.,19.),g2=vec2(4.6,6.2); float d1=tri(vP,w,g1),d3=tri(vP+uSol*.8,w,g1),d2=tri(vP,w,g2),d4=tri(vP+uSol*.26,w,g2),ce=1.-smoothstep(60.,230.,lj),are=smoothstep(.05,.015,pe)*smoothstep(7.,2.,vP.y)*(1.-uRoca); c*=clamp(1.+fin*mix(1.,.55,are)*((d1-d3)*2.1+(d1-.5)*.8+((d2-d4)*1.4+(d2-.5)*.7)*ce)*(.45+.55*so.r),.60,1.38); c*=mix(vec3(1.),vec3(.80,.86,.62),fin*(1.-are)*(1.-uRoca*.6)*smoothstep(.56,.68,texture2D(tR,vP.xz/23.).b*.6+d2*.4)*.55); } }
      float dd=dot(nb,uSol),dif=.5*(dd+sqrt(dd*dd+.022*uRoca+.0004)); /* el paso de luz a sombra, sin corte */ c/=1.+max(dot(c,vec3(.33))-.20,0.)*1.25; float sh=so.r*(1.-.55*nube(vP)); c*=vec3(1.,.70,.42)*2.55*dif*sh+vec3(.36,.50,.80)*(.60+.40*n.y)*so.g*.86+vec3(.34,.21,.11)*(1.-n.y)*.34*so.g; c*=mix(.55,1.,smoothstep(-.5,2.2,vP.y)); gl_FragColor=vec4(tono(aire(lunar(c),vP)),1.); }`;
  const mallas = {}, H = {};
  async function parche(n, tMax, salto) {
    const P = PARCHES[n], [w0, h0] = P.grid, [q, t] = await Promise.all([alturas(n), tex('t_' + n, { max: tMax })]);
    const x0 = aX(P.bbox[0]), x1 = aX(P.bbox[2]), z0 = aZ(P.bbox[3]), z1 = aZ(P.bbox[1]); H[n] = { q, w: w0, h: h0, x0, x1, z0, z1, step: P.step }; const tS = sombra(n);
    const w = Math.floor((w0 - 1) / salto) + 1, h = Math.floor((h0 - 1) / salto) + 1, dx = (x1 - x0) / (w0 - 1), dz = (z1 - z0) / (h0 - 1), pos = new Float32Array(w * h * 3), nor = new Int8Array(w * h * 3), A = (x, y) => q[clamp(y, 0, h0 - 1) * w0 + clamp(x, 0, w0 - 1)] * P.step;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 3) { const x = i * salto, y = j * salto; pos[k] = x0 + x * dx; pos[k + 1] = A(x, y); pos[k + 2] = z0 + y * dz; let nx = (A(x - salto, y) - A(x + salto, y)) / (2 * salto * dx), nz = (A(x, y - salto) - A(x, y + salto)) / (2 * salto * dz); const l = 127 / Math.hypot(nx, 1, nz); nor[k] = nx * l; nor[k + 1] = l; nor[k + 2] = nz * l }
    const indice = (s) => { const I = []; for (let j = 0; j + s < h; j += s) for (let i = 0; i + s < w; i += s) { const a = j * w + i, b = a + s, c = a + s * w, d = c + s, ya = pos[a * 3 + 1], yb = pos[b * 3 + 1], yc = pos[c * 3 + 1], yd = pos[d * 3 + 1]; if (Math.max(ya, yb, yc, yd) < -1.4 || Math.min(ya, yb, yc, yd) < -200) continue; Math.abs(ya - yd) < Math.abs(yb - yc) ? I.push(a, c, d, a, d, b) : I.push(a, c, b, b, c, d) } return new THREE.BufferAttribute(new Uint32Array(I), 1) };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('nor', new THREE.BufferAttribute(nor, 3, true)); const fino = indice(1); g.setIndex(fino); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, tM: { value: t }, tS: { value: tS }, uCaja: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) }, uRoca: { value: n === 'vedra' || n === 'nell' ? 1 : .35 } }, vertexShader: VS_T, fragmentShader: FS_T, side: THREE.DoubleSide })); m.matrixAutoUpdate = false; m.renderOrder = 1; escena.add(m); mallas[n] = m;
    if (!movil && n !== 'shop') m.userData = { fino, basto: n === 'far' ? fino : indice(2), rudo: n === 'far' ? fino : indice(n === 'all' ? 2 : 4), c: g.boundingSphere.center, r: { cala: 1150, vedra: 1500, nell: 1100 }[n] || 1e9 };
    return t;
  }
  const suelo = (x, z) => { for (const n of ['shop', 'cala', 'all']) { const p = H[n]; if (!p || x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1) continue; const u = (x - p.x0) / (p.x1 - p.x0) * (p.w - 1), v = (z - p.z0) / (p.z1 - p.z0) * (p.h - 1), i = Math.min(p.w - 2, u | 0), j = Math.min(p.h - 2, v | 0), f = u - i, g = v - j, k = j * p.w + i, y = mix(mix(p.q[k], p.q[k + 1], f), mix(p.q[k + p.w], p.q[k + p.w + 1], f), g) * p.step; if (y > -100) return y } return 0 };
  const TM = movil ? { far: 512, all: 1024, vedra: 2048, nell: 1024, cala: 1536, shop: 1400 } : {}, SA = movil ? 2 : 1;
  const [tFar, tAll, tVedra, tNell, tCala, tShop, tMar] = await Promise.all([...['far', 'all', 'vedra', 'nell', 'cala', 'shop'].map(n => parche(n, TM[n] || 4096, n === 'shop' ? 1 : SA)), tex('sea', { lineal: true })]);

  /* ── mar ── */
  const caja = n => { const b = PARCHES[n].bbox; return new THREE.Vector4(aX(b[0]), aZ(b[3]), aX(b[2]) - aX(b[0]), aZ(b[1]) - aZ(b[3])) };
  const rRef = movil ? null : new THREE.WebGLRenderTarget(2, 2, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const mMar = new THREE.ShaderMaterial({
    uniforms: { ...U, tSo: { value: H.all.tx }, tO: { value: tO }, tMar: { value: tMar }, tCala: { value: tCala }, tShop: { value: tShop }, tRef: { value: rRef ? rRef.texture : nada }, uRef: { value: rRef ? 1 : 0 }, uRes: { value: new THREE.Vector2() }, uAll: { value: caja('all') }, uCala: { value: caja('cala') }, uShop: { value: caja('shop') } },
    vertexShader: `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: CIELO + /* glsl */`uniform sampler2D tO,tMar,tCala,tShop,tRef,tSo; uniform vec2 uRes; uniform float uRef; uniform vec4 uAll,uCala,uShop; varying vec3 vP;
      vec2 en(vec4 b){ return vec2((vP.x-b.x)/b.z,1.-(vP.z-b.y)/b.w); } float borde(vec2 u,float m){ vec2 a=smoothstep(vec2(0.),vec2(m),u)*smoothstep(vec2(0.),vec2(m),1.-u); return a.x*a.y; }
      vec2 o(vec2 p,float e,vec2 v){ return texture2D(tO,p/e+v*uT/e).rg*2.-1.; }
      void main(){ vec3 V=uCam-vP; float L=length(V); V/=L;
        float ra=texture2D(tR,vP.xz/2300.+uT*.0007).r; float viento=smoothstep(.32,.70,ra);
        float rb=texture2D(tR,vP.zx/870.+3.).g, rc=texture2D(tR,(vP.xz+vP.zx*vec2(.7,-.4))/390.).b;
        mat2 g1=mat2(.955,.296,-.296,.955),g2=mat2(.454,.891,-.891,.454),g3=mat2(-.629,.777,-.777,-.629);
        vec2 s=(o(g1*vP.xz,17.3,vec2(1.1,.7))*g1)*.095*(1.-smoothstep(160.,900.,L))*mix(.5,1.4,rc)+(o(g2*vP.xz,43.7,vec2(-1.3,1.0))*g2)*.080*(1.-smoothstep(420.,1900.,L))*mix(.35,1.5,rb)+(o(g3*vP.xz,117.1,vec2(2.1,1.2))*g3)*.034*(1.-smoothstep(1100.,4200.,L))*mix(1.5,.3,rc);
        s+=(vec2(texture2D(tR,vP.xz/1310.+uT*.0012).a,texture2D(tR,vP.zx/1130.-uT*.0010).a)-.5)*.05*(1.-smoothstep(3000.,12000.,L)); s*=mix(.55,1.25,viento);
        vec3 N=normalize(vec3(-s.x,1.,-s.y)); float s2=mix(.0035,.017,smoothstep(120.,2600.,L))*mix(.7,1.4,viento);
        vec2 ua=en(uAll); float ma=borde(ua,.02); vec3 mr=mix(vec3(0.,0.,1.),texture2D(tMar,clamp(ua,0.,1.)).rgb,ma);
        float som=mr.r; vec3 hondo=vec3(.0055,.047,.088)*mix(.72,1.28,ra)*mix(.85,1.15,rb), clara=vec3(.028,.265,.285); vec3 cu=mix(hondo,clara,pow(som,1.15)); cu=mix(cu,vec3(.30,.40,.33),pow(som,6.)*.5);
        vec2 uc=en(uCala); float mc=borde(uc,.09); if(mc>0.){ vec3 k=texture2D(tCala,uc+s*.004).rgb*2.; vec2 us=en(uShop); float ms=borde(us,.06); if(ms>0.) k=mix(k,texture2D(tShop,us+s*.012).rgb*2.,ms); cu=mix(cu,k,mc*.93); }
        float nv=max(dot(N,V),.0); float ndv=max(V.y,.02); float F=.02+.98*pow(1.-nv,5.*exp(-2.7*sqrt(s2)))/(1.+22.7*pow(s2,.75)); F=clamp(F,.02,.86);
        vec3 Rf=reflect(-V,N); Rf.y=abs(Rf.y)+.03; Rf=normalize(Rf); vec3 ref=nubes(cielo(Rf),Rf);
        if(uRef>.5){ vec2 q=gl_FragCoord.xy/uRes+vec2(s.x*.16,s.y*.30)/(1.+L*.0004); float ab=.052*sqrt(s2/.012); vec4 e=vec4(0.); float pe=0.; for(int i=0;i<7;i++){ float k=(float(i)-3.)/3.; float g=exp(-k*k*1.7); e+=texture2D(tRef,clamp(q+vec2(k*ab*.10*(mod(float(i),2.)*2.-1.),k*ab),.003,.997),1.6)*g; pe+=g; } e/=pe; if(e.a>.004) ref=mix(ref,atono(e.rgb/e.a),smoothstep(0.,1.,e.a)*.80); }
        float so=mix(1.,texture2D(tSo,clamp(ua,0.,1.)).r,ma); cu*=(1.-.34*nube(vP))*mix(.62,1.08,so); vec3 c=mix(lunar(cu),ref*mix(.80,1.,so),F);
        vec3 Hh=normalize(V+uSol); vec2 z=Hh.xz/Hh.y-s*1.35; float br=exp(-dot(z,z)/(2.*s2))/(6.2832*s2); float gl=br*(.02+.98*pow(1.-max(dot(Hh,V),0.),5.))/(4.*ndv*pow(Hh.y,4.)); float chis=texture2D(tR,vP.xz/53.+uT*.013).r*texture2D(tR,vP.zx/17.-uT*.029).g; gl*=clamp(chis*chis*11.,.10,2.2)*(1.-.45*smoothstep(900.,5200.,L))+.45*smoothstep(900.,5200.,L); c+=mix(vec3(1.,.66,.34),vec3(.42,.52,.68),uNoche)*min(gl*1.6,3.0)*mix(.12,1.,mr.b)*(1.-.6*nube(vP))*so;
        float nf=texture2D(tR,vP.xz/23.+vec2(uT*.012,-uT*.009)).r*.6+texture2D(tR,vP.xz/7.-uT*.02).g*.4; float fo=smoothstep(.80,1.06,mr.g+(nf-.5)*.62+.05*sin(uT*.55+ra*20.))*ma; c=mix(c,lunar(vec3(.93,.88,.80)),fo*.78);
        gl_FragColor=vec4(tono(aire(c,vP)),1.); }` });
  const mar = new THREE.Mesh(new THREE.CircleGeometry(80000, 96), mMar); mar.rotation.x = -Math.PI / 2; mar.position.set(-1000, 0, 1500); mar.renderOrder = 3; escena.add(mar);

  /* ── pinos y sabinas, en la posición que tienen en la ortofoto ── */
  {
    const b = new DataView(await (await dato('trees')).arrayBuffer()), tot = b.byteLength / 8, n = movil ? Math.min(2600, tot) : tot, P = PARCHES.cala.bbox, x0 = aX(P[0]), x1 = aX(P[2]), z0 = aZ(P[3]), z1 = aZ(P[1]);
    const g0 = new THREE.BufferGeometry(); { const vs = [], ns = [], ix = [], base = new THREE.IcosahedronGeometry(1, 0).attributes.position;
      /* copa en varias matas, para que la silueta no sea una bola */
      for (const [cx, cy, cz, k] of [[0, .05, 0, .80], [.56, -.10, .22, .56], [-.50, -.06, .34, .52], [-.16, -.12, -.56, .55], [.14, .46, -.06, .48]]) { const o = vs.length / 3; for (let i = 0; i < base.count; i++) { const x = base.getX(i), y = base.getY(i), z = base.getZ(i), r = 1 + .30 * Math.sin(x * 6.1 + z * 4.3 + cx * 9) * Math.sin(y * 5.7 + x * 3.1) + .14 * Math.sin(z * 11.7 + y * 9. + cz * 7) * Math.cos(x * 10.3); vs.push(cx + x * r * k, Math.max(cy + y * r * k * .80, -.34), cz + z * r * k); ns.push(x + cx * .7, y * 1.1 + .15 + cy * .6, z + cz * .7); ix.push(o + i) } }
      g0.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); g0.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); g0.setIndex(ix) }
    const p = g0.attributes.position;
    const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; g.setAttribute('position', p); g.setAttribute('normal', g0.attributes.normal); const o = new Float32Array(n * 4), c = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { const x = mix(x0, x1, b.getUint16(i * 8, true) / 65535), z = mix(z0, z1, b.getUint16(i * 8 + 2, true) / 65535), s = b.getUint8(i * 8 + 4) / 60; o.set([x, suelo(x, z) + s * .5, z, s * 1.12], i * 4); const lz = mix(.34, 1.06, H.cala.luz(x, z)); for (let k = 0; k < 3; k++) c[i * 4 + k] = b.getUint8(i * 8 + 5 + k) * lz; c[i * 4 + 3] = (i * 97) % 255 }
    g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 4, true)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `attribute vec4 aO,aC; varying vec3 vP,vN,vC; varying float vH; void main(){ float a=aC.a*6.28; mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 q=position; q.xz=r*q.xz; q.y*=.85+aC.a*.4; vN=normal; vN.xz=r*vN.xz; vP=aO.xyz+q*aO.w; vH=position.y; vC=pow(aC.rgb,vec3(2.2)); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: CIELO + `uniform float uCorte; varying vec3 vP,vN,vC; varying float vH; void main(){ if(uCorte>.5) discard; vec3 n=normalize(vN); float h=texture2D(tR,(vP.xz+vP.y*.7)/3.1).r; float h2=texture2D(tR,(vP.xz-vP.y)/9.).g; vec3 V=normalize(uCam-vP); if(h<.52*(1.-smoothstep(.0,.42,abs(dot(n,V))))) discard; float d=max(dot(n,uSol)*.75+.25,0.); vec3 b=(vC*1.35+vec3(.018,.024,.006))*vec3(1.08,1.06,.74); vec3 c=b*(vec3(1.,.80,.55)*3.3*d*d+vec3(.46,.62,.92)*.6*(.45+.55*n.y)); c*=(.42+1.05*h)*(.72+.5*h2)*mix(.36,1.05,smoothstep(-.35,.55,vH)); c*=1.-.3*nube(vP); gl_FragColor=vec4(tono(aire(lunar(c),vP)),1.); }` }));
    m.frustumCulled = false; m.renderOrder = 2; escena.add(m); mallas.arboles = m;
    if (!movil) {
      /* matorral alrededor de los pinos de la cala: matas bajas donde la foto aérea ya tiene verde */
      const os = [], cs = []; let s0 = 5; const az = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) { const x = o[i * 4], z = o[i * 4 + 2]; if (Math.hypot(x, z) > 720) continue; for (let k = 0; k < 4; k++) { const a = az() * 6.283, d = 2.5 + az() * 8, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, y = suelo(px, pz), r = .55 + az() * 1.05; if (y < 2.2 || Math.hypot(px, pz) < 16) continue; const v = .78 + az() * .55; os.push(px, y + r * .25, pz, r); cs.push(Math.min(255, c[i * 4] * v * 1.12), Math.min(255, c[i * 4 + 1] * v * 1.06), c[i * 4 + 2] * v * .86, (os.length * 37) % 255) } }
      const gs = new THREE.InstancedBufferGeometry(), b0 = new THREE.IcosahedronGeometry(1, 0), pb = b0.attributes.position; for (let i = 0; i < pb.count; i++) { const x = pb.getX(i), y = pb.getY(i), z = pb.getZ(i), r = 1 + .34 * Math.sin(x * 6.1 + z * 4.3) * Math.sin(y * 5.7 + x * 3.1); pb.setXYZ(i, x * r, Math.max(y * r * .7, -.3), z * r) }
      gs.setAttribute('position', pb); gs.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from({ length: pb.count * 3 }, (_, i) => pb.array[i] + (i % 3 === 1 ? .2 : 0)), 3)); gs.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(os), 4)); gs.setAttribute('aC', new THREE.InstancedBufferAttribute(new Uint8Array(cs), 4, true)); gs.instanceCount = os.length / 4;
      const ms = new THREE.Mesh(gs, m.material); ms.frustumCulled = false; ms.renderOrder = 2; m.add(ms);
    }
  }
  /* ── edificios: planta real, tejado de la ortofoto ── */
  {
    const pos = [], nor = [], baj = []; for (const e of EDIFICIOS) { const p = e.p.map(([a, b]) => [aX(a), aZ(b)]), al = e.h || (e.a > 200 && e.b < 20 ? 4.4 : 3.1), y1 = Math.min(e.t, e.b + 3) + al, y0 = e.b - 1; let ar = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; ar += a[0] * b[1] - b[0] * a[1] }); if (ar < 0) p.reverse();
      p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), n = [dz / l, 0, -dx / l]; pos.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y0, a[1], b[0], y1, b[1], a[0], y1, a[1]); for (let k = 0; k < 6; k++) nor.push(...n); for (const [h, s] of [[y0 - y1, 0], [y0 - y1, l], [0, l], [y0 - y1, 0], [0, l], [0, 0]]) baj.push(h, s, l) });
      THREE.ShapeUtils.triangulateShape(p.map(a => new THREE.Vector2(a[0], a[1])), []).forEach(t => t.forEach(i => { pos.push(p[i][0], y1, p[i][1]); nor.push(0, 1, 0); baj.push(0, 0, 0) })) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(baj, 3));
    escena.add(Object.assign(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, tSc: { value: H.cala.tx }, tM: { value: tCala }, tS: { value: tShop }, uCala: { value: caja('cala') }, uShop: { value: caja('shop') } }, vertexShader: `attribute vec3 aB; varying vec3 vP,vN,vB; void main(){ vP=position; vN=normal; vB=aB; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader: CIELO + `varying vec3 vB; uniform sampler2D tM,tS,tSc; uniform vec4 uCala,uShop; varying vec3 vP,vN; vec2 en(vec4 b){ return vec2((vP.x-b.x)/b.z,1.-(vP.z-b.y)/b.w); } void main(){ vec2 s=en(uShop); vec3 t=(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.?texture2D(tS,s).rgb:texture2D(tM,en(uCala)).rgb)*2.; vec3 nn=dot(vN,uCam-vP)<0.?-vN:vN; float mu=texture2D(tR,vec2((vP.x+vP.z)/9.,vP.y/5.)).r; vec3 w=vec3(.66,.58,.47)*(.78+.44*mu)*(vec3(1.,.80,.55)*2.1*max(dot(nn,uSol),0.)+vec3(.62,.60,.58)*.40); w*=.45+.55*smoothstep(3.5,8.5,vP.y); float so=texture2D(tSc,en(uCala)).r; t*=.72*mix(.62,1.22,so); w*=mix(.55,1.12,so); if(vB.z>2.6){ float n=floor(vB.z/2.7), f=fract(vB.y/vB.z*n), az=fract(sin(floor(vB.y/vB.z*n)*91.7+floor(vP.x*.11+vP.z*.07)*13.1)*4375.5); float aw=fwidth(vB.y/vB.z*n)+.02; float hueco=smoothstep(.26-aw,.26,f)*(1.-smoothstep(.70,.70+aw,f))*smoothstep(-3.0,-2.9,vB.x)*(1.-smoothstep(-1.02,-.92,vB.x))*step(.18,az); vec3 madera=mix(vec3(.10,.055,.03),vec3(.055,.085,.10),step(.72,az)); w=mix(w,madera*(.6+so),hueco); w*=1.+.20*smoothstep(-.34,-.24,vB.x); w*=mix(.62,1.,smoothstep(-3.6,-2.2,vB.x)); } vec3 c=mix(w,t,step(.5,vN.y)); gl_FragColor=vec4(tono(aire(lunar(c),vP)),1.); }` })), { renderOrder: 2 }));
  }
  /* ── gaviotas alrededor del islote ── */
  const aves = (() => {
    const n = movil ? 16 : 34, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.5, 0, 0, .55, 1.15, .16, -.05, 1.15, .16, -.05, 0, 0, .55, 2.5, .02, .55, 0, 0, .55, 0, 0, -.5, -1.15, .16, -.05, -1.15, .16, -.05, -2.5, .02, .55, 0, 0, .55], 3));
    const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const r = Math.random; a.set([r() * 6.283, 90 + r() * 420, 70 + r() * 210, r()], i * 4) } g.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uC: { value: new THREE.Vector3(-1720, 0, 3080) } }, vertexShader: `attribute vec4 aO; uniform float uT; uniform vec3 uC; varying vec3 vP; varying float vA; void main(){ float d=aO.w>.5?1.:-1.,v=(.045+.05*aO.w)*130./aO.y*2.2,a=aO.x+uT*v*d; float pl=smoothstep(.1,.5,sin(uT*.43+aO.x*5.)); vec3 q=position; q.y+=abs(q.x)*(.15+.42*sin(uT*(6.5+aO.w*2.)+aO.x*9.)*pl); q*=1.25; float ba=.35*d; q.xy=mat2(cos(ba),sin(ba),-sin(ba),cos(ba))*q.xy; vec2 t=vec2(-sin(a),cos(a))*d,l=vec2(-t.y,t.x); vec3 c=uC+vec3(cos(a)*aO.y*1.3,aO.z+sin(a*2.+aO.x*3.)*18.,sin(a)*aO.y); vP=c+vec3(l.x*q.x-t.x*q.z,q.y,l.y*q.x-t.y*q.z); vA=abs(position.x); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: CIELO + `uniform float uCorte; varying vec3 vP; varying float vA; void main(){ if(uCorte>.5) discard; vec3 c=mix(vec3(.95,.86,.74),vec3(.10,.09,.09),smoothstep(1.9,2.2,vA)); gl_FragColor=vec4(tono(aire(lunar(c),vP)),1.); }` })); m.frustumCulled = false; m.renderOrder = 2; escena.add(m); return m;
  })();

  /* ── barcas fondeadas en la cala y veleros junto al islote ── */
  {
    const P = [], N = [], C = [], V = [], tri = (a, b, c, col, vela = 0) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) { P.push(...p); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(...col); V.push(vela) } };
    const blanco = [.90, .87, .80], azul = [.05, .12, .24], madera = [.36, .22, .11], lona = [.95, .91, .82];
    const borda = [[0, 1.05], [.21, .66], [.31, .16], [.30, -.50], [.23, -.95]], todo = [...borda, ...[...borda].reverse().filter(p => p[0]).map(([x, z]) => [-x, z])];
    todo.forEach(([x, z], i) => { const [x2, z2] = todo[(i + 1) % todo.length], q = (a, b, k, y) => [a * k, y, b * (.9 + k * .1)];
      for (const [y0, y1, k0, k1, col] of [[0, .10, .66, .90, azul], [.10, .20, .90, 1, blanco]]) { tri(q(x, z, k0, y0), q(x, z, k1, y1), q(x2, z2, k1, y1), col); tri(q(x, z, k0, y0), q(x2, z2, k1, y1), q(x2, z2, k0, y0), col) }
      const d = (a, b) => [a * .80, .205, b * .88]; tri([x, .20, z], d(x, z), d(x2, z2), blanco); tri([x, .20, z], d(x2, z2), [x2, .20, z2], blanco); tri(d(x, z), [0, .215, 0], d(x2, z2), madera) });
    const caja = (x, y0, y1, z0, z1, col) => { const p = [[-x, z0], [x, z0], [x, z1], [-x, z1]]; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % 4]; tri([a, y0, b], [c, y1, d], [c, y0, d], col); tri([a, y0, b], [a, y1, b], [c, y1, d], col) }); tri([-x, y1, z0], [-x, y1, z1], [x, y1, z1], col); tri([-x, y1, z0], [x, y1, z1], [x, y1, z0], col) };
    caja(.15, .20, .34, -.42, .10, blanco); caja(.016, .2, 2.15, .14, .17, lona); caja(.012, .44, .47, -.78, .15, madera); caja(.045, .47, .56, -.70, .10, azul); caja(.11, .20, .25, -.82, -.52, azul);
    tri([.01, 2.12, .15], [.01, .46, -.82], [.01, .46, .12], lona, 1); tri([0, 1.82, .17], [0, .34, .96], [0, .42, .2], lona, 1);
    const VXb = -2230, VZb = 2600, sitios = [...[[-92, 112, .9], [-34, 118, 2.7], [-72, 118, 4.4], [-170, 130, .6], [-95, 236, 2.4], [52, 178, 1.2], [-245, 305, 4.1], [96, 296, 5.3], [-16, 392, .2], [-318, 176, 3.0], [-188, 236, 1.7]].filter(([x, z]) => suelo(x, z) < .3).map(([x, z, a], i) => [x, z, a, 4.2 + (i % 3) * .9, 0]),
      [VXb - 390, VZb + 640, 1.9, 9, 1], [VXb + 330, VZb + 760, 2.3, 8, 1], [VXb - 640, VZb + 1010, 1.2, 10, 1], [-1130, 1480, 4.0, 9, 1], [-690, 930, 3.6, 8, 1]];
    const g = new THREE.InstancedBufferGeometry(); for (const [n, d, k] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aV', V, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(d, k));
    g.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(sitios.flatMap(s => s.slice(0, 4))), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(sitios.map(s => s[4])), 1)); g.instanceCount = sitios.length;
    const mece = `attribute vec4 aO; attribute float aS; uniform float uT; vec3 sitio(vec3 q){ float f=aO.x*.13+aO.y*.07; float ba=sin(uT*.9+f)*.035+aS*.11; q.xy=mat2(cos(ba),sin(ba),-sin(ba),cos(ba))*q.xy; q*=aO.w; float c=cos(aO.z),s=sin(aO.z); vec2 h=mat2(c,-s,s,c)*q.xz; return vec3(aO.x+h.x,q.y+sin(uT*1.3+f)*.10,aO.y+h.y); }`;
    const barcas = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: mece + `attribute vec3 color; attribute float aV; varying vec3 vP,vN,vC; void main(){ vec3 q=position; if(aV>.5&&aS<.5) q=vec3(0.,.2,0.); vP=sitio(q); float c=cos(aO.z),s=sin(aO.z); vN=normal; vN.xz=mat2(c,-s,s,c)*vN.xz; vC=color; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: CIELO + `varying vec3 vP,vN,vC; void main(){ vec3 n=normalize(vN); if(dot(n,uCam-vP)<0.) n=-n; vec3 c=vC*(vec3(1.,.74,.48)*2.1*max(dot(n,uSol)*.7+.3,0.)+vec3(.40,.54,.80)*(.55+.45*n.y)*.75); gl_FragColor=vec4(tono(aire(lunar(c),vP)),1.); }` }));
    /* estelas de los que navegan */
    const e = new THREE.InstancedBufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute([-.2, 0, -.9, .2, 0, -.9, 2.1, 0, -14, -.2, 0, -.9, 2.1, 0, -14, -2.1, 0, -14], 3)); e.setAttribute('aO', g.attributes.aO); e.setAttribute('aS', g.attributes.aS); e.instanceCount = sitios.length;
    const estelas = new THREE.Mesh(e, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: U, vertexShader: mece + `varying vec3 vP; varying vec2 vE; void main(){ vE=vec2(position.x/(.2+(-position.z-.9)*.145),(-position.z-.9)/13.1); float c=cos(aO.z),s=sin(aO.z); vec2 h=mat2(c,-s,s,c)*(position.xz*aO.w); vP=vec3(aO.x+h.x,.25,aO.y+h.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); if(aS<.5) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: CIELO + `varying vec3 vP; varying vec2 vE; void main(){ float n=texture2D(tR,vP.xz/17.+uT*.02).g; float a=(1.-vE.y)*(1.-vE.y)*smoothstep(1.,.35,abs(vE.x))*(.35+.65*smoothstep(.0,.9,abs(vE.x)))*smoothstep(.30,.72,n); gl_FragColor=vec4(tono(aire(lunar(vec3(.96,.92,.86)),vP)),a*.85); }` }));
    const so = new THREE.InstancedBufferGeometry(); so.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1.5, 1, 0, -1.5, 1, 0, 1.5, -1, 0, -1.5, 1, 0, 1.5, -1, 0, 1.5], 3)); so.setAttribute('aO', g.attributes.aO); so.setAttribute('aS', g.attributes.aS); so.instanceCount = sitios.length;
    const sombras = new THREE.Mesh(so, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: U, vertexShader: mece + `varying vec3 vP; varying vec2 vE; void main(){ vE=position.xz/vec2(1.,1.5); float c=cos(aO.z),s=sin(aO.z); vec2 h=mat2(c,-s,s,c)*(position.xz*aO.w*vec2(.62,.95)); vP=vec3(aO.x+h.x-uSx*aO.w*.22,.12,aO.y+h.y-uSz*aO.w*.22); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`.replace('uSx', '(-.915)').replace('uSz', '(-.16)'),
      fragmentShader: CIELO + `varying vec3 vP; varying vec2 vE; void main(){ float n=texture2D(tR,vP.xz/6.+uT*.03).g; float r=length(vE+(n-.5)*.45); float a=smoothstep(1.,.25,r); gl_FragColor=vec4(tono(aire(lunar(vec3(.006,.045,.062)),vP)),a*.62); }` }));
    sombras.frustumCulled = false; sombras.renderOrder = 4; escena.add(sombras); mallas.sombras = sombras;
    barcas.frustumCulled = estelas.frustumCulled = false; barcas.renderOrder = 2; estelas.renderOrder = 4; escena.add(barcas, estelas); mallas.estelas = estelas;
  }

  /* ── recorrido de cámara: posición y punto de mira en metros reales ── */
  const VX = -2230, VZ = 2600;
  const RUTA = [ /* u, posición, mira, campo de visión */
    [0.0, [VX - 1420, 470, VZ + 1960], [VX + 760, 318, VZ - 900], 38],
    [0.9, [VX - 1010, 390, VZ + 1660], [VX + 300, 205, VZ - 160], 39],
    [1.9, [VX - 120, 225, VZ + 1400], [VX - 170, 150, VZ - 20], 42],
    [2.75, [VX + 860, 140, VZ + 900], [VX - 60, 178, VZ - 90], 43],
    [3.4, [VX + 1290, 165, VZ + 250], [VX + 130, 160, VZ - 130], 45],
    [4.0, [VX + 1560, 205, VZ - 430], [VX + 1640, 85, VZ - 2600], 46],
    [4.6, [-520, 176, 1420], [-90, 20, -60], 45],
    [5.2, [-250, 100, 610], [-6, 12, -20], 44],
    [5.75, [-104, 40, 196], [0, 8, -4], 44],
    [6.3, [-34, 15, 56], [3, 7.6, -4], 44],
    [6.7, [-20, 11, 34], [3, 7.6, -4], 43]];
  const claves = RUTA.map(([u, p, m, f]) => { const d = [m[0] - p[0], m[1] - p[1], m[2] - p[2]]; return { u, v: [p[0], Math.log(p[1]), p[2], Math.atan2(d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2])), f] } });
  for (let i = 1; i < claves.length; i++) while (Math.abs(claves[i].v[3] - claves[i - 1].v[3]) > Math.PI) claves[i].v[3] += claves[i].v[3] > claves[i - 1].v[3] ? -2 * Math.PI : 2 * Math.PI;
  const pend = claves.map((k, i) => k.v.map((_, c) => { const a = claves[Math.max(0, i - 1)], b = claves[Math.min(claves.length - 1, i + 1)]; return i === 0 || i === claves.length - 1 ? 0.6 * (b.v[c] - a.v[c]) / (b.u - a.u) : (b.v[c] - a.v[c]) / (b.u - a.u) }));
  function ruta(u) { u = clamp(u, 0, claves.at(-1).u); let i = 0; while (i < claves.length - 2 && u > claves[i + 1].u) i++; const a = claves[i], b = claves[i + 1], h = b.u - a.u, t = (u - a.u) / h, t2 = t * t, t3 = t2 * t; return a.v.map((v, c) => (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * h * pend[i][c] + (3 * t2 - 2 * t3) * b.v[c] + (t3 - t2) * h * pend[i + 1][c]) }

  /* ── fotografías con profundidad ── */
  const FOTOS = { facade: { W: 1119, H: 1405, f: 1052, cx: 560, cy: 505, d: [.0477, .5334] }, room: { W: 1448, H: 1086, f: 1073, cx: 680, cy: 400, d: [.1111, .5714] }, wall: { W: 1448, H: 1086, f: 1073, cx: 724, cy: 430, d: [.2667, .4258] }, mannequin: { W: 1448, H: 1086, f: 1073, cx: 724, cy: 543, d: [.3030, .4717] }, hangers: { W: 1448, H: 1086, f: 1073, cx: 724, cy: 543, d: [.3030, 1.3971] } };
  const VS_F = `uniform sampler2D tD; uniform vec4 uK; uniform vec4 uL; uniform vec2 uPl; varying vec2 vU; void main(){ vU=position.xy; vec2 m=abs(mod(position.xy+1.,2.)-1.); float z=1./mix(uL.x,uL.y,texture2D(tD,vec2(m.x,m.y)).r); z=mix(z,uPl.y,uPl.x); vec3 p=vec3((position.x*uK.x-uL.z)/uK.z,(uL.w-(1.-position.y)*uK.y)/uK.z,-1.)*z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const FS_F = `precision highp float; uniform sampler2D tM,tH; uniform float uHueco,uA,uLuz; varying vec2 vU; void main(){ vec3 c=texture2D(tM,vU).rgb*uLuz; float a=uA*(1.-uHueco*texture2D(tH,vU).r); gl_FragColor=vec4(c,a); }`;
  async function foto(n) {
    const F = FOTOS[n], [m, d] = await Promise.all([tex('p_' + n, { lineal: true, espejo: true, max: movil ? 1448 : innerWidth * Math.min(2, devicePixelRatio || 1) > 1800 ? 2896 : 2048 }), tex('d_' + n, { lineal: true, mips: false })]);
    const g = new THREE.PlaneGeometry(1.5, 1.5, movil ? 130 : 220, movil ? 130 : 220); g.translate(.5, .5, 0);
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: true, side: THREE.DoubleSide, uniforms: { tM: { value: m }, tD: { value: d }, tH: { value: nada }, uK: { value: new THREE.Vector4(F.W, F.H, F.f, 0) }, uL: { value: new THREE.Vector4(F.d[0], F.d[1], F.cx, F.cy) }, uPl: { value: new THREE.Vector2(0, 7.1) }, uHueco: { value: 0 }, uA: { value: 1 }, uLuz: { value: 1 } }, vertexShader: VS_F, fragmentShader: FS_F })); o.frustumCulled = false; o.F = F; return o;
  }
  const [fac, sala, par, man, per] = await Promise.all(['facade', 'room', 'wall', 'mannequin', 'hangers'].map(foto));
  { /* hueco de la puerta, trazado sobre la fotografía */
    const c = document.createElement('canvas'); c.width = 560; c.height = 702; const x = c.getContext('2d'), k = .5; x.fillStyle = '#000'; x.fillRect(0, 0, 560, 702); x.filter = 'blur(1.6px)'; x.fillStyle = '#fff'; x.beginPath();[[706, 438], [876, 438], [876, 560], [860, 580], [852, 640], [834, 668], [830, 706], [712, 706], [712, 640], [706, 560]].forEach(([a, b], i) => i ? x.lineTo(a * k, b * k) : x.moveTo(a * k, b * k)); x.fill();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; fac.material.uniforms.tH.value = t;
  }
  const eFac = new THREE.Scene(); sala.position.set(1.6, 0, -6.3); sala.renderOrder = 1; fac.renderOrder = 2; fac.material.depthTest = false; eFac.add(sala, fac);
  const eDe = o => { const s = new THREE.Scene(); s.add(o); return s }, ePar = eDe(par), eMan = eDe(man), ePer = eDe(per);
  const camF = new THREE.Camera(); let vw = 1, vh = 1;
  const vert = () => clamp((1.15 - vw / vh) / .6);
  function lente(F, rx, ry, zoom = 1) { const s = Math.max(vw / F.W, vh / F.H) * zoom, p0 = 2 * F.f * s / vw, p1 = 2 * F.f * s / vh; return [p0, p1, rx, ry] }
  /* foco en píxeles de la foto → rayo, sin salirse nunca del encuadre */
  function rayo(F, fx, fy, zoom = 1) { const s = Math.max(vw / F.W, vh / F.H) * zoom, mx = vw / 2 / s, my = vh / 2 / s; return [(clamp(fx, mx, F.W - mx) - F.cx) / F.f, (F.cy - clamp(fy, my, F.H - my)) / F.f] }
  function proyecta([p0, p1, rx, ry]) { const n = .04, f = 60; camF.projectionMatrix.set(p0, 0, p0 * rx, 0, 0, p1, p1 * ry, 0, 0, 0, -(f + n) / (f - n), -2 * f * n / (f - n), 0, 0, -1, 0); camF.projectionMatrixInverse.copy(camF.projectionMatrix).invert() }
  const flota = { x: 0, y: 0, tx: 0, ty: 0 }; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; flota.tx = e.clientX / innerWidth - .5; flota.ty = e.clientY / innerHeight - .5 }, { passive: true });
  function pintaFachada(u, obj, t) {
    const q = clamp((u - 6.0) / 2.2), e = mix(q * .22, 1, q * q * (3 - 2 * q)) * mix(.8, 1, q) ,  v = vert(), z = mix(.0, -6.3, e), x = 1.6 * ss(.05, .85, q), tras = ss(8.2, 9.75, u);
    const a = rayo(FOTOS.facade, mix(600, 690, v), mix(382, 440, v)), k = Math.max(.35, 7.3 + z), puerta = [(1.6 - x) / k, -.42 / k], fin = rayo(FOTOS.room, mix(mix(676, 860, tras), mix(600, 1010, tras), v), mix(500, 520, tras));
    const e1 = ss(.2, .62, q), e2 = ss(.6, 1, q), atras = Math.max(0, 6.3 + z), rx = mix(mix(a[0], puerta[0], e1), fin[0], e2), ry = mix(mix(a[1], puerta[1], e1), fin[1], e2), L0 = lente(FOTOS.facade, 0, 0), L1 = lente(FOTOS.room, 0, 0), l = i => Math.exp(mix(Math.log(L0[i]), Math.log(L1[i] * (1 + atras / 2.05)), ss(.34, .8, q)));
    camF.position.set(x + mix(0, .22, tras) + flota.x * .09, -flota.y * .05 + Math.sin(t * .6) * .008, z - 1.05 * tras); proyecta([l(0), l(1), rx, ry]);
    fac.visible = q < .999; const U1 = fac.material.uniforms, U2 = sala.material.uniforms; U1.uHueco.value = ss(.14, .42, q); U1.uPl.value.x = mix(.28, .97, ss(.28, .62, q)); U1.uA.value = 1 - ss(.84, .965, q); U1.uLuz.value = 1 + .22 * ss(.45, .9, q); sala.visible = q > .08; U2.uLuz.value = mix(.30, 1, ss(.38, .97, q));
    dibuja(eFac, obj);
  }
  function pintaFoto(esc, F, u, de, a, tray, obj, t) {
    const q = clamp((u - de) / (a - de)), e = mix(q, ss(0, 1, q), .4), v = vert(), k = tray(e, v), r = rayo(F, k.fx, k.fy, k.zoom || 1);
    camF.position.set(k.x + flota.x * .06, k.y - flota.y * .04 + Math.sin(t * .55) * .005, k.z); proyecta(lente(F, r[0], r[1], k.zoom || 1)); dibuja(esc, obj);
  }
  const TRAY = {
    par: (e, v) => ({ x: mix(-.16, .20, e), y: 0, z: mix(-.10, -.56, e), fx: mix(mix(470, 400, v), mix(960, 1040, v), e), fy: 520 }),
    man: (e, v) => ({ x: mix(.08, -.06, e), y: mix(-.10, .06, e), z: mix(-.08, -.40, e), fx: mix(mix(640, 560, v), 760, e), fy: mix(760, 380, e), zoom: 1.12 }),
    per: (e, v) => ({ x: mix(-.12, .12, e), y: 0, z: mix(-.03, -.20, e), fx: mix(mix(560, 400, v), mix(900, 1040, v), e), fy: 540, zoom: 1.06 })
  };
  function dibuja(e, obj) { camF.updateMatrixWorld(true); R.setRenderTarget(obj); R.setClearColor(0x30221b, 1); R.clear(); R.render(e, camF) }

  /* ── composición: inmersión y giro de cabeza, con desenfoque de movimiento ── */
  const opA = { samples: movil ? 2 : 4, generateMipmaps: false }, rA = new THREE.WebGLRenderTarget(2, 2, opA), rB = new THREE.WebGLRenderTarget(2, 2, { generateMipmaps: false, samples: 2 });
  const camO = new THREE.Camera(), GRA = creaGrabado({ THREE, R, camO });
  const mFin = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { ...GRA.fin, tA: { value: rA.texture }, tB: { value: rB.texture }, tR: { value: tR }, uM: { value: 0 }, uTipo: { value: 0 }, uDir: { value: new THREE.Vector2(1, 0) }, uT: U.uT, uFoco: { value: new THREE.Vector2(.5, .5) }, uAsp: { value: 1 }, uVel: { value: 0 }, tG: { value: null }, uG: { value: 0 }, uUi: { value: new THREE.Vector4(0, movil ? .22 : .15, movil ? .09 : .035, movil ? .62 : .52) }, uNit: { value: new THREE.Vector3() } },
    vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: /* glsl */`precision highp float; varying vec2 v; uniform sampler2D tA,tB,tR,tG; uniform float uG,uM,uTipo,uT,uAsp,uVel; uniform vec2 uDir,uFoco; uniform vec4 uUi; uniform vec3 uNit; uniform sampler2D tE,tPa; uniform vec4 uGr; uniform vec3 uGl; uniform vec2 uVp,uIs;
      ${APP.GL_PAPEL}
      vec2 pap(vec2 p){ vec2 u=clamp(fract(p/1180.),.0006,.9994),t=vec2(texture2D(tPa,vec2(u.x*.5,u.y)).r,texture2D(tPa,vec2(u.x*.5+.5,u.y)).r)*2.-1.; return sign(t)*t*t*.62; } float az0(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float rq(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az0(i),az0(i+vec2(1.,0.)),f.x),mix(az0(i+vec2(0.,1.)),az0(i+1.),f.x),f.y); }
      vec2 esp(vec2 u){ return abs(mod(u+1.,2.)-1.); } float az(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c; float j=az(gl_FragCoord.xy+fract(uT)*91.);
        if(uM<=0.){ if(uVel>.002){ c=vec3(0.); for(int i=0;i<10;i++){ float k=(float(i)+j)/10.; c+=texture2D(tA,mix(v,uFoco,k*uVel*smoothstep(.05,.6,length(v-uFoco)))).rgb; } c/=10.; } else { c=texture2D(tA,v).rgb; if(uNit.z>0.){ vec3 a=texture2D(tA,v+vec2(uNit.x,0.)).rgb,b=texture2D(tA,v-vec2(uNit.x,0.)).rgb,d=texture2D(tA,v+vec2(0.,uNit.y)).rgb,e=texture2D(tA,v-vec2(0.,uNit.y)).rgb; vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e))); vec3 w=-sqrt(clamp(min(mn,1.-mx)/max(mx,1e-3),0.,1.))*mix(.125,.19,uNit.z); c=clamp((c+(a+b+d+e)*w)/(1.+4.*w),0.,1.); } } }
        else if(uTipo<.5){ float m=uM,e=m*m*(3.-2.*m);
          /* se abre un arco de medio punto, como una puerta encalada */
          vec2 q=(v-uFoco)*vec2(uAsp,1.); float w=pow(e,2.3)*(uAsp*.72+.75), hb=w*1.25; vec2 d=q-vec2(0.,w*.08);
          float df=d.y>0.?length(d)-w:(abs(d.x)>w?length(vec2(abs(d.x)-w,max(-d.y-hb,0.))):max(abs(d.x)-w,-d.y-hb));
          float px=fwidth(q.y)*1.2; float dentro=1.-smoothstep(-px,px,df);
          vec3 a=texture2D(tA,uFoco+(v-uFoco)*(1.-.34*e)).rgb*(1.-.34*smoothstep(0.,.55,e)); a*=1.-.34*exp(-max(df,0.)*16.);
          vec3 b=texture2D(tB,uFoco+(v-uFoco)*(1.-.11*(1.-e))).rgb; c=mix(a,b,dentro);
          float vivo=smoothstep(0.,.10,m)*(1.-smoothstep(.72,.96,m)); c=mix(c,vec3(.975,.955,.915),(1.-smoothstep(px,px*2.4,abs(df)))*vivo);
          c=mix(c,vec3(.975,.955,.915),(1.-smoothstep(px*.5,px*1.5,abs(df-.024)))*vivo*.55); }
        else { float m=uM,e=m*m*m*(m*(m*6.-15.)+10.);
          /* la foto siguiente entra como una hoja que corre sobre la anterior */
          float s=dot(v-.5,uDir)/(abs(uDir.x)+abs(uDir.y))+.5, corte=1.-e, px=fwidth(s)*1.2;
          vec3 a=texture2D(tA,esp(v+uDir*e*.16)).rgb*(1.-.30*e); a*=1.-.42*exp(-max(corte-s,0.)*15.)*smoothstep(0.,.08,m);
          vec3 b=texture2D(tB,esp(v-uDir*(1.-e)*.20)).rgb; c=mix(a,b,smoothstep(corte-px,corte+px,s));
          c=mix(c,vec3(.975,.955,.915),(1.-smoothstep(px,px*2.2,abs(s-corte)))*smoothstep(0.,.06,m)*(1.-smoothstep(.94,1.,m))); }
                if(uG>0.){ vec3 g=texture2D(tG,v).rgb; c=1.-(1.-c)*(1.-g*.55*uG); float l=dot(c,vec3(.25,.62,.13)); c=mix(c,c*c*(3.-2.*c),.30*uG); c=mix(vec3(l),c,1.+.09*uG); c+=mix(vec3(-.014,.002,.024),vec3(.016,.004,-.016),smoothstep(.25,.75,l))*uG; } if(uUi.x>0.){ /* el sol en el agua no pasa por encima de la letra */ float hi=smoothstep(.40,.95,max(c.r,max(c.g,c.b))),ab=smoothstep(uUi.y,uUi.z,v.y); c=mix(c,vec3(.13,.23,.36)+c*.12,uUi.x*uUi.w*1.16*hi*ab); c*=1.-uUi.x*.22*hi*smoothstep(.86,.98,v.y); } vec2 r=(v-.5)*vec2(1.,.92); c*=1.-dot(r,r)*.46; c+=(az(gl_FragCoord.xy+fract(uT*7.)*53.)-.5)*.022;
        if(uGr.z>0.){ vec2 p=vec2(v.x,1.-v.y)*uVp,g=pap(p)*.68; vec4 E=texture2D(tE,v+vec2(g.x,-g.y)*2.2/uVp); vec2 q=(v-uIs)*vec2(uAsp,1.); float d=length(q),no=0.,am=.52; vec2 qn=q*2.6+3.; mat2 gi=mat2(.80,.60,-.60,.80); for(int i=0;i<6;i++){ no+=am*rq(qn); qn=gi*qn*2.13+vec2(1.7,9.2); am*=.52; } no=no*1.02;
          /* el color entra como una aguada: primero la roca, después el agua y el cielo */ float ft=uGr.y*(uAsp*.62+1.55)-(d*.92+(no-.5)*.62+(1.-E.g)*.20),agua=smoothstep(0.,.055,ft),real=smoothstep(.34,.86,ft); float en=uGr.x*(uAsp*.6+.9)-d,mo=smoothstep(0.,.14,en+(no-.5)*.2);
          vec3 pc=gam(luzPapel(g,p,uGl,0.,rq(p*1.7)*rq(p*.63+9.))); vec3 tin=c*(pc/vec3(.632,.745,.792))*(1.-.15*exp(-pow((ft-.040)/.024,2.))); vec3 r0=mix(pc,tin,agua); vec3 co=gam(luzCobre(g*.92+(vec2(az0(floor(p*1.6)),az0(floor(p*1.6)+7.))-.5)*.055,p,uGl)+vec3(.90,.475,.245)*exp(-pow((en-.10)/.07,2.))*.7); r0=mix(r0,co,E.r*mo*(1.-smoothstep(.22,.70,ft))); c=mix(r0,c,real); }
        gl_FragColor=vec4(c,1.); }` });
  const eFin = new THREE.Scene(); eFin.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mFin)); eFin.children[0].frustumCulled = false;

  const g1 = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false }), g2 = g1.clone(); mFin.uniforms.tG.value = g1.texture;
  const mG = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, u: { value: 0 } }, vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 d; uniform float u; vec3 b(vec2 p){ vec3 c=texture2D(t,p).rgb; return u>0.?max(c-u,0.)/(1.-u):c; } void main(){ vec3 c=b(v)*.227; c+=(b(v+d*1.385)+b(v-d*1.385))*.316; c+=(b(v+d*3.23)+b(v-d*3.23))*.070; gl_FragColor=vec4(c,1.); }` });
  const eG = new THREE.Scene(); eG.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mG)); eG.children[0].frustumCulled = false;
  function resplandor() {
    const u = mG.uniforms, w = g1.width, h = g1.height, pasa = (de, a, x, y, corte) => { u.t.value = de.texture; u.d.value.set(x, y); u.u.value = corte; R.setRenderTarget(a); R.render(eG, camO) };
    pasa(rA, g2, 1.6 / w, 0, .80); pasa(g2, g1, 0, 1.6 / h, 0); pasa(g1, g2, 3.6 / w, 0, 0); pasa(g2, g1, 0, 3.6 / h, 0);
  }

  /* ── tamaño y calidad adaptativa ── */
  let calidad = 1, dprMax = movil ? 1.6 : 2, uUlt = -1, parR = 0; const caja0 = $('#escena'), MSAA = movil ? 2 : 4, minimo = () => clamp(.8 / px, .45, .56);
  function talla() { const r = caja0.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height), p = Math.min(devicePixelRatio || 1, dprMax, Math.max(1, Math.sqrt(3.7e6 / (w * h)))); if (w === vw && h === vh && p === px && qAct) return; vw = w; vh = h; px = p; uUlt = -1; R.setPixelRatio(px); R.setSize(vw, vh, false); mFin.uniforms.uAsp.value = vw / vh; qAct = 0 }
  let px = 1, qAct = 0; function destino(q) { if (q === qAct) return; qAct = q; parR = 0; rA.samples = q < .8 ? 2 : MSAA; const W = Math.round(vw * px * q), Hh = Math.round(vh * px * q); rA.setSize(W, Hh); rB.setSize(W, Hh); if (rRef) rRef.setSize(W >> 1, Hh >> 1); g1.setSize(Math.max(2, W >> 2), Math.max(2, Hh >> 2)); g2.setSize(Math.max(2, W >> 2), Math.max(2, Hh >> 2)); mMar.uniforms.uRes.value.set(W, Hh) }
  addEventListener('resize', talla);

  /* ── fotograma ── */
  const camR = new THREE.Camera(); camR.matrixAutoUpdate = false; camR.matrixWorldAutoUpdate = false; const ESP = new THREE.Matrix4().makeScale(1, -1, 1), qv = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ'); let balan = 0, entrada = 0;
  const MA = ['all', 'vedra', 'nell', 'cala'];
  function pintaVuelo(u, obj, t, paso) {
    const [x, ly, z, yaw, pit, fov] = ruta(u), y = Math.exp(ly), y1 = ruta(Math.min(u + .08, 6.7))[3], y0 = ruta(Math.max(u - .08, 0))[3], asp = vw / vh, i = 1 - entrada; balan = clamp((y1 - y0) * -.32, -.16, .16);
    const am = clamp(y / 400, .02, 1); cam.position.set(x + Math.sin(t * .21) * 7 * am - i * 420, y + Math.sin(t * .33 + 1) * 4 * am + i * 150, z + Math.cos(t * .17) * 7 * am + i * 560);
    eul.set(pit - flota.y * .035 + Math.sin(t * .27) * .0022, -yaw - flota.x * .05 + Math.sin(t * .19) * .003, balan + Math.sin(t * .23) * .003); cam.quaternion.setFromEuler(eul);
    cam.aspect = asp; cam.fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * mix(1, 1.62, ss(1.25, .5, asp))) * 180 / Math.PI; cam.near = clamp(y * .06, .6, 12); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); U.uCam.value.copy(cam.position);
    const nivel = ref => { for (const k of MA) { const m = mallas[k], d = m.userData; if (!d.fino) continue; const g = ref ? d.rudo : d.c.distanceTo(cam.position) < d.r ? d.fino : d.basto; if (m.geometry.index !== g) m.geometry.setIndex(g) } };
    mallas.arboles.visible = cam.position.length() < 2600; aves.visible = u < 4.3;
    if (rRef && !paso && !(calidad < .86 && parR++ % 2)) { nivel(true); mallas.far.visible = false; mallas.estelas.visible = mallas.sombras.visible = false; mar.visible = false; cielo.visible = false; const ar = mallas.arboles.visible; mallas.arboles.visible = false; U.uCorte.value = 1; camR.projectionMatrix.copy(cam.projectionMatrix); camR.projectionMatrixInverse.copy(cam.projectionMatrixInverse); camR.matrixWorld.multiplyMatrices(ESP, cam.matrixWorld); camR.matrixWorldInverse.copy(camR.matrixWorld).invert(); R.setRenderTarget(rRef); R.setClearColor(0x000000, 0); R.clear(); R.render(escena, camR); U.uCorte.value = 0; mar.visible = cielo.visible = mallas.far.visible = mallas.estelas.visible = mallas.sombras.visible = true; mallas.arboles.visible = ar } nivel(false);
    R.setRenderTarget(obj); R.setClearColor(0xd9c7ae, 1); R.clear(); R.render(escena, cam);
    if (u > 4.55 && u < 6.05) { qv.set(1, 11.5, 1).project(cam); APP.sena = [(qv.x * .5 + .5) * vw, (-qv.y * .5 + .5) * vh, ss(4.6, 4.95, u) * (1 - ss(5.65, 5.95, u))] } else APP.sena = null;
    return y;
  }
  const TOTAL = 13, TR = [[5.82, 6.42, 0], [9.2, 9.75, 1, [1, 0]], [10.2, 10.75, 1, [.35, .94]], [11.25, 11.8, 1, [1, 0]]];
  const ESCENAS = [(u, o, t, p) => pintaVuelo(u, o, t, p), (u, o, t) => pintaFachada(u, o, t), (u, o, t) => pintaFoto(ePar, FOTOS.wall, u, 9.2, 10.75, TRAY.par, o, t), (u, o, t) => pintaFoto(eMan, FOTOS.mannequin, u, 10.2, 11.8, TRAY.man, o, t), (u, o, t) => pintaFoto(ePer, FOTOS.hangers, u, 11.25, 12.9, TRAY.per, o, t)];
  let uAnt = 0, altura = 560, noche = 0; const bNoche = $('#noche');
  bNoche.onclick = () => { const v = bNoche.getAttribute('aria-pressed') !== 'true'; bNoche.setAttribute('aria-pressed', v); bNoche.querySelector('span').textContent = APP.t(v ? 'vuelo.nocheOff' : 'vuelo.nocheOn'); gsap.to({ v: noche }, { v: +v, duration: 2.6, ease: 'sine.inOut', onUpdate() { noche = this.targets()[0].v } }) };
  function fotograma(u, t) {
    U.uT.value = t; U.uNoche.value = noche * (1 - ss(4.7, 5.75, u)); let i = 0, m = 0, tr = null; for (let k = 0; k < TR.length; k++) { if (u >= TR[k][1]) i = k + 1; else if (u > TR[k][0]) { i = k; m = (u - TR[k][0]) / (TR[k][1] - TR[k][0]); tr = TR[k] } }
    destino(i === 0 ? calidad : 1); const a = ESCENAS[i](u, rA, t, m > .12); if (i === 0) altura = a; else APP.sena = null; if (m > 0) ESCENAS[i + 1](u, rB, t);
    const F = mFin.uniforms; F.uM.value = m; F.uTipo.value = tr ? tr[2] : 0; if (tr?.[3]) F.uDir.value.set(tr[3][0], tr[3][1]).normalize(); F.uNit.value.set(1 / rA.width, 1 / rA.height, i === 0 && calidad < 1 ? clamp((1 - calidad) * 2.2, .15, 1) : 0); F.uFoco.value.set(.5, tr && !tr[2] ? .47 : .5); F.uVel.value = i === 0 ? clamp(Math.abs(u - uAnt) * 1.1 * ss(3.6, 5.2, u), 0, .07) : i === 1 ? .032 * ss(7.25, 7.6, u) * (1 - ss(7.75, 8.12, u)) : 0; uAnt = u;
    F.uUi.value.x = F.uG.value = i === 0 ? 1 - m : 0; if (i === 0) resplandor(); R.setRenderTarget(null); R.render(eFin, camO);
  }

  /* ── interfaz del vuelo, dirigida por ScrollTrigger ── */
  const estado = { u: 0 }, rot = [...document.querySelectorAll('.rotulo')].map(e => ({ e, de: +e.dataset.de, a: +e.dataset.a, lado: e.dataset.lado })), tit = $('#titulo'), pista = $('#pista'), regla = $('.regla'), out = $('#altura'), sena = $('#sena'), sI = $('[data-sombra=i]'), sD = $('[data-sombra=d]'), sT = $('[data-sombra=t]'), sB = $('[data-sombra=b]'), mandos = $('#mandos');
  const cabV = $('#cab'), vuelo = $('#vuelo'); document.documentElement.style.setProperty('--largo', TOTAL * (movil ? .68 : .74) + 1);
  function interfaz(u) {
    const tx = u < 6.2 ? APP.t('vuelo.sobreMar').replace('{n}', Math.max(8, Math.round(altura))) : u < 8.1 ? APP.t('vuelo.puerta') : APP.t('vuelo.dentro'); if (out.textContent !== tx) out.textContent = tx;
    if (APP.sena) { sena.style.opacity = APP.sena[2]; sena.style.transform = `translate(${APP.sena[0].toFixed(1)}px,${(APP.sena[1] - 74).toFixed(1)}px)` } else if (sena.style.opacity !== '0') sena.style.opacity = 0;
    if (u === uUlt) return; uUlt = u; /* en reposo no se toca nada más */
    const o = 1 - ss(.35, 1.05, u); tit.style.opacity = o; tit.style.visibility = o < .01 ? 'hidden' : ''; tit.style.transform = `translateY(${-u * 5}vh) scale(${1 + u * .10})`; cabV.classList.toggle('sin-marca', u < .62 || (u > 6.1 && u < 6.9)); sT.style.opacity = sB.style.opacity = ss(5.9, 6.3, u) * (1 - ss(12.25, 12.5, u)); pista.style.opacity = 1 - ss(.08, .4, u);
    let si = 0, sd = 0; for (const r of rot) { const a = ss(r.de, r.de + .22, u) * (1 - ss(r.a - .2, r.a, u)); r.e.style.opacity = a; r.e.style.visibility = a < .01 ? 'hidden' : 'visible'; r.e.style.transform = `translateY(${((1 - ss(r.de, r.de + .35, u)) * 46 - ss(r.a - .3, r.a, u) * 40).toFixed(1)}px)`; if (r.lado === 'i') si = Math.max(si, a); if (r.lado === 'd') sd = Math.max(sd, a) }
    sI.style.opacity = si; sD.style.opacity = sd; regla.style.setProperty('--p', u / TOTAL);
    /* se sale de la tienda por el mismo arco por el que se entró: detrás está la playa, hace cincuenta años */
    const f = ss(12.36, 12.98, u); if (f > 0) { const w = vw * Math.pow(1 - f, .92), h = vh * Math.pow(1 - f, .80), l = (vw - w) / 2, t = (vh - h) * .46, r = w / 2 * ss(0, .22, f); caja0.style.clipPath = `inset(${t.toFixed(1)}px ${l.toFixed(1)}px ${(vh - h - t).toFixed(1)}px ${l.toFixed(1)}px round ${r.toFixed(1)}px ${r.toFixed(1)}px 0 0)` } else caja0.style.clipPath = ''; caja0.style.visibility = u > 12.975 ? 'hidden' : ''; bNoche.style.opacity = 1 - ss(5.2, 5.6, u); bNoche.style.visibility = u > 5.6 ? 'hidden' : ''; mandos.style.opacity = 1 - ss(12.2, 12.5, u); mandos.style.pointerEvents = u > 12.4 ? 'none' : '';
  }
  let vivo = true, visible = true, meta = 0, ult = performance.now(), t0 = ult, suma = 0, ritmo = [], fija = false, msIni = 0;
  /* baja la resolución interna en proporción a lo que falta para ir a 60; si llegar al mínimo no sirve de nada, el freno no es la gráfica y se recupera nitidez */
  function ajusta(ms) {
    if (ms <= 18.5) return; msIni ||= ms; const m = minimo();
    if (calidad > m) { calidad = Math.max(m, calidad * clamp(Math.sqrt(15 / ms), .65, .9)); return }
    fija = true; if (ms > msIni * .94 && ms < 45) calidad = .8;
  }
  const st = ScrollTrigger.create({ trigger: vuelo, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { meta = s.progress * TOTAL }, onRefresh: s => { meta = s.progress * TOTAL } });
  APP.vuelo = { get u() { return estado.u }, get calidad() { return calidad }, set noche(v) { noche = v }, TOTAL, ir: u => scrollTo(0, vuelo.offsetTop + u / TOTAL * (vuelo.offsetHeight - innerHeight)), foto: (u, t = 12, ent = 1) => { estado.u = meta = uAnt = u; entrada = ent; flota.x = flota.y = 0; fotograma(u, t); interfaz(u) } };
  let tSuelta = 0; new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; clearTimeout(tSuelta); if (visible) { talla(); ult = performance.now(); ritmo = []; suma = 0; requestAnimationFrame(bucle) }
    /* ya en la playa, el vuelo devuelve la memoria de sus lienzos; se rehacen al volver a subir */
    else if (vivo) tSuelta = setTimeout(() => { if (visible) return; for (const r of [rA, rB, rRef, g1, g2]) r?.setSize(4, 4); qAct = 0; vw = 0 }, 1500) }).observe(caja0);
  document.addEventListener('visibilitychange', () => { ult = performance.now() });
  /* en el teléfono, lejos del vuelo, la gráfica devuelve también su relieve y sus fotos; se vuelven a leer al acercarse, con la historia de por medio */
  let enCasa = true, trae = null, cercaV = true; const cede = () => new Promise(r => setTimeout(r));
  const libera = async () => { await trae; if (cercaV || !enCasa || !vivo) return; enCasa = false; caja0.classList.remove('lista'); for (const [t] of TEX) { t.dispose(); t.image = null } escena.traverse(o => o.geometry?.dispose()) };
  const repone = () => enCasa ? null : trae ||= (async () => { for (const [t, id, max] of TEX) { sube(t, await lee(id, max)); R.initTexture(t); await cede() } enCasa = true; trae = null; caja0.classList.add('lista'); uUlt = -1; ult = performance.now(); if (visible) requestAnimationFrame(bucle); if (!cercaV) libera() })();
  if (movil) new IntersectionObserver(e => { cercaV = e.at(-1).isIntersecting; if (APP.listo) cercaV ? repone() : libera() }, { rootMargin: '3400px 0px 400px' }).observe(vuelo);
  let enBucle = false, grab = null;
  function bucle(ahora) {
    if (!vivo || !visible || !enCasa || enBucle) return; enBucle = true; const dt = Math.min(.1, (ahora - ult) / 1000 || .016); ult = ahora; const lejos = Math.abs(meta - estado.u) > 2.2;
    estado.u = lejos ? meta : estado.u + (meta - estado.u) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(meta - estado.u) < .0004) estado.u = meta;
    flota.x += (flota.tx - flota.x) * (1 - Math.exp(-dt * 2.2)); flota.y += (flota.ty - flota.y) * (1 - Math.exp(-dt * 2.2));
    if (grab?.quieto && meta < .02) { mFin.uniforms.uT.value = (ahora - t0) / 1000; R.setRenderTarget(null); R.render(eFin, camO) } else fotograma(estado.u, grab ? 8 + (ahora - grab.t) / 1000 : (ahora - t0) / 1000 + 8); interfaz(estado.u); APP.sonido?.(estado.u, altura);
    if (estado.u < 5.8 && !fija && !grab) { ritmo.push(dt * 1000); suma += dt; if (ritmo.length >= 24 || (suma > .8 && ritmo.length > 4)) { ajusta(ritmo.sort((a, b) => a - b)[ritmo.length >> 1]); ritmo = []; suma = 0 } }
    enBucle = false; requestAnimationFrame(bucle);
  }

  /* ── listo ── */
  talla(); for (const t of [tFar, tAll, tVedra, tNell, tCala, tShop, tMar, ...[fac, sala, par, man, per].flatMap(o => [o.material.uniforms.tM.value, o.material.uniforms.tD.value])]) { R.initTexture(t); await new Promise(r => setTimeout(r)) }
  window.CARGA?.(.88); await Promise.all([R.compileAsync(escena, cam), R.compileAsync(eFac, camF), R.compileAsync(ePar, camF)]).catch(() => { });
  window.CARGA?.(.96); for (const u of [6.4, 9.4, 10.4, 11.4]) { fotograma(u, 8); await new Promise(r => setTimeout(r)) }
  /* se mide la gráfica con el telón aún bajado, para no arrancar a tirones */
  if (!new URLSearchParams(location.search).has('manual')) { const g = R.getContext(), b = new Uint8Array(4), mide = u => { let m = 1e9; for (let i = 0; i < 4 && m > 9; i++) { const t = performance.now(); fotograma(u, 8 + i); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); m = Math.min(m, performance.now() - t); if (m > 80) break } return m };
    fotograma(1.9, 8); const ms = Math.max(mide(1.9), mide(5.2)); if (ms > 13) calidad = clamp(Math.sqrt(12 / ms), minimo(), 1) }
  ScrollTrigger.refresh(); meta = estado.u = st.progress * TOTAL; uAnt = estado.u; entrada = estado.u > .3 ? 1 : 0; fotograma(estado.u, 8); interfaz(estado.u);
  const manual = new URLSearchParams(location.search).has('manual'), G = GRA.fin, entra = (ease = 'power2.out') => { if (!entrada) gsap.to({ v: 0 }, { v: 1, duration: 6.5, ease, onUpdate() { entrada = this.targets()[0].v } }) };
  const luzG = k => G.uGl.value.set(vw * mix(.06, .86, k) + flota.x * vw * .2, vh * .30, Math.max(420, Math.min(vw, 1500) * .5));
  const estampa = async () => { const b = await createImageBitmap(await dato('papel'), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; G.tPa.value = t; GRA.haz(rA, cam, vw, vh); luzG(0) };
  caja0.classList.add('lista'); t0 = ult = performance.now();
  /* la entrada: el grabado de la bolsa se estampa, se colorea como una lámina iluminada a mano y echa a andar */
  const telon = document.getElementById('intro'); if (telon && !telon.classList.contains('fuera') && !manual && !entrada && location.hash.length < 2) try {
    await estampa(); G.uGr.value.set(0, 0, 1, 0); grab = { quieto: true, t: performance.now() }; R.setRenderTarget(null); R.render(eFin, camO);
    APP.telon = cb => {
      const o = { i: 0, f: 0, l: 0 }, prisa = () => tl.timeScale(4), oye = ['wheel', 'touchmove', 'keydown', 'pointerdown'], suelta = () => oye.forEach(e => removeEventListener(e, prisa));
      const tl = gsap.timeline({ onUpdate() { if (grab) { G.uGr.value.set(o.i, o.f, 1, 0); luzG(o.l) } }, onComplete() { suelta(); G.uGr.value.set(0, 0, 0, 0); t0 = performance.now() - (performance.now() - grab.t); grab = null; GRA.fuera(); G.tE.value = G.tPa.value = null } });
      tl.to(o, { l: 1, duration: 5.4, ease: 'none' }, 0).to(o, { i: 1, duration: 1.9, ease: 'power1.inOut' }, .15).add(() => { grab.quieto = false; grab.t = performance.now(); entra('sine.inOut') }, 2.25).to(o, { f: 1, duration: 3.1, ease: 'power1.in' }, 2.25).add(cb.color, 3.0).add(cb.fin, 4.5);
      oye.forEach(e => addEventListener(e, prisa, { passive: true, once: true })); try { if (sessionStorage.getItem('azibi')) tl.timeScale(1.7); sessionStorage.setItem('azibi', '1') } catch { } return tl
    }
  } catch (e) { console.warn('Entrada sin grabado:', e); grab = null; G.uGr.value.set(0, 0, 0, 0) }
  if (!grab) entra();
  APP.vuelo.grabado = async (i, f, l = .5) => { if (!G.tPa.value) { entrada = 0; fotograma(0, 8); await estampa() } G.uGr.value.set(i, f, i < 0 ? 0 : 1, 0); luzG(l); R.setRenderTarget(null); R.render(eFin, camO) };
  if (manual) { vivo = false; APP.manual = true } else requestAnimationFrame(bucle);
  window.CARGA?.(1); APP.listo = true; if (movil && !manual && !cercaV) libera();
}

/* ── sonido: viento y mar sintetizados, apagado hasta que el visitante lo pide ── */
(() => {
  const b = $('#sonido'); let ac = null, g, gv, gm, fm, on = false;
  function crea() { ac = new (window.AudioContext || window.webkitAudioContext)(); const n = ac.sampleRate * 6, buf = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l = l * .985 + (Math.random() * 2 - 1) * .12; d[i] = l } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k) } }
    const src = r => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = (n - 4000) / ac.sampleRate; s.playbackRate.value = r; s.start(); return s }, fil = (t, f, q) => { const x = ac.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q; return x }, gan = v => { const x = ac.createGain(); x.gain.value = v; return x };
    g = gan(0); g.connect(ac.destination); gv = gan(.3); const fv = fil('bandpass', 420, .6); src(1.3).connect(fv).connect(gv).connect(g); gm = gan(0); fm = fil('lowpass', 900, .3); const ola = gan(.55); src(.8).connect(fm).connect(ola).connect(gm).connect(g);
    const lfo = (f, p, a) => { const o = ac.createOscillator(), k = gan(a); o.frequency.value = f; o.connect(k).connect(p); o.start() }; lfo(.11, ola.gain, .38); lfo(.17, fv.frequency, 160); lfo(.07, gv.gain, .08) }
  APP.sonido = (u, y) => { if (!on || !ac) return; const t = ac.currentTime, dentro = ss(7.2, 8.4, u); gv.gain.setTargetAtTime(.75 * ss(20, 420, y) * (1 - ss(5, 6.6, u)) + .04, t, .4); gm.gain.setTargetAtTime(mix(mix(.35, 1.5, ss(4.2, 6.3, u)), .5, dentro), t, .4); fm.frequency.setTargetAtTime(mix(1300, 340, dentro), t, .4) };
  b.onclick = () => { on = !on; if (!ac) crea(); ac.resume(); vol(); document.documentElement.classList.toggle('con-sonido', on); b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = APP.t(on ? 'vuelo.sonidoOff' : 'vuelo.sonidoOn') };
  document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume() });
  /* fuera del vuelo, el mar sigue sonando en la playa de la historia y en la puesta de sol, y ahí se puede callar */
  const ve = { vuelo: true, playa: false, cielo: false }, vol = () => { if (!ac) return; const t = ac.currentTime; g.gain.setTargetAtTime(on && (ve.vuelo || ve.playa || ve.cielo) ? .5 : 0, t, .7); if (!ve.vuelo && (ve.playa || ve.cielo)) { gv.gain.setTargetAtTime(ve.playa ? .10 : .05, t, 1); gm.gain.setTargetAtTime(ve.playa ? .95 : .60, t, 1); fm.frequency.setTargetAtTime(ve.playa ? 1450 : 820, t, 1) } };
  for (const [k, q] of [['vuelo', '#escena'], ['playa', '.pue-in'], ['cielo', '.ci-v']]) new IntersectionObserver(e => { ve[k] = e.at(-1).isIntersecting; if (k === 'vuelo' && APP.vuelo?.u > 12.9) ve.vuelo = false; vol() }, { threshold: k === 'vuelo' ? 0 : .3 }).observe($(q));
  document.querySelectorAll('.calla').forEach(e => e.onclick = () => on && b.click());
})();

arranca().catch(e => { console.warn('Vuelo no disponible:', e); APP.pasaAEstatico() });