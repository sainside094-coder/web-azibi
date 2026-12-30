/* ═══════════════════════════════════════════════════════════════════
   5 · CIELO Y TANIT
   Cielo: posición del sol y de la luna calculadas para la puerta de la boutique, sobre el relieve real (IGN/SCNE) que se ve desde ella.
   Tanit: granos que forman es Vedrà (relieve real), la luna de hoy, el signo de Tanit y una figura acampanada (interpretación gráfica).
   ═══════════════════════════════════════════════════════════════════ */
const { gsap, ScrollTrigger, APP } = window;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) };
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches, movil = matchMedia('(pointer:coarse)').matches || innerWidth < 821;
/* las escenas pesadas se preparan al final del vuelo, nunca mientras arranca */
const trasVuelo = f => { const e = () => APP.estatico || (APP.listo && APP.vuelo.u > 12.6) ? f() : setTimeout(e, 400); e() };
const dato = APP.dato;

/* ── astronomía: fórmulas de baja precisión (error ≈ 1 min para el sol, ≈ 1° para la luna) ── */
const G = Math.PI / 180, LAT = 38.8899665 * G, LON = 1.2249326 * G, OBL = 23.4397 * G, VEDRA = 220.6;
const PERFIL = [1494,1495,1496,1496,1492,1485,1478,1471,1465,1458,1461,1451,1435,1408,1385,1340,1324,1324,1324,1327,1317,1310,1303,1290,1261,1223,1176,1150,1124,1059,993,927,900,843,795,778,737,722,717,711,701,694,683,667,659,649,637,623,607,547,521,512,505,499,496,494,492,492,492,489,487,482,476,471,466,461,442,428,412,372,359,345,323,307,293,269,232,193,147,94,46,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,62,92,149,171,156,168,187,175,184,165,150,144,150,144,136,147,201,211,246,204,167,136,126,118,109,109,68,7,0,0,59,129,175,218,263,322,463,563,591,612,634,637,647,621,601,584,556,529,501,448,379,248,257,172,255,195,63,24,0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8,24,34,43,37,17,0,0,0,5,26,41,59,75,92,110,129,146,163,180,202,210,219,228,250,262,275,282,285,288,295,302,307,316,326,339,351,361,370,381,383,388,397,404,409,415,423,431,442,448,450,455,462,473,481,483,494,508,519,523,523,527,529,549,565,575,582,590,605,615,624,641,664,678,694,718,733,743,753,756,763,774,774,776,797,818,834,834,841,849,870,886,898,907,912,923,942,942,967,979,1013,1033,1056,1070,1092,1111,1128,1136,1141,1156,1169,1186,1205,1220,1241,1241,1252,1264,1282,1300,1318,1340]; /* altura del horizonte real en centésimas de grado, de 150° a 330°, cada medio grado */
const dias = ms => ms / 864e5 - .5 + 2440588 - 2451545;
const ecu = (l, b) => ({ ra: Math.atan2(Math.sin(l) * Math.cos(OBL) - Math.tan(b) * Math.sin(OBL), Math.cos(l)), dec: Math.asin(Math.sin(b) * Math.cos(OBL) + Math.cos(b) * Math.sin(OBL) * Math.sin(l)) });
const solE = d => { const M = G * (357.5291 + .98560028 * d); return ecu(M + G * (1.9148 * Math.sin(M) + .02 * Math.sin(2 * M) + .0003 * Math.sin(3 * M)) + G * 102.9372 + Math.PI, 0) };
const lunaE = d => { const L = G * (218.316 + 13.176396 * d), M = G * (134.963 + 13.064993 * d), F = G * (93.272 + 13.22935 * d); return { ...ecu(L + G * 6.289 * Math.sin(M), G * 5.128 * Math.sin(F)), dist: 385001 - 20905 * Math.cos(M) } };
const hor = (d, c) => { const H = G * (280.16 + 360.9856235 * d) + LON - c.ra; return { az: (Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(c.dec) * Math.cos(LAT)) / G + 540) % 360, alt: Math.asin(Math.sin(LAT) * Math.sin(c.dec) + Math.cos(LAT) * Math.cos(c.dec) * Math.cos(H)) } };
const refr = h => { h = Math.max(h, 0); return h + .0002967 / Math.tan(h + .00312536 / (h + .08901179)) - h };
const sol = ms => { const d = dias(ms), p = hor(d, solE(d)); return { az: p.az, alt: p.alt / G, ver: (p.alt + refr(p.alt)) / G } };
const luna = ms => { const d = dias(ms), m = lunaE(d), s = solE(d), p = hor(d, m), a = p.alt - Math.asin(6371 / m.dist) * Math.cos(p.alt), phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra)), inc = Math.atan2(149598000 * Math.sin(phi), m.dist - 149598000 * Math.cos(phi)), an = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra)); return { az: p.az, alt: (a + refr(a)) / G, luz: (1 + Math.cos(inc)) / 2, inc, crece: an < 0 } };
/* hora de la península: último domingo de marzo a último domingo de octubre, +2 */
const ultDom = (y, m) => { const d = new Date(Date.UTC(y, m + 1, 0)); return Date.UTC(y, m, d.getUTCDate() - d.getUTCDay(), 1) };
const local = (y, dia, min) => { const b = Date.UTC(y, 0, dia, 0, min) - 36e5; return b >= ultDom(y, 2) && b < ultDom(y, 9) ? b - 36e5 : b };
const perfil = az => { const k = clamp((az - 150) * 2, 0, PERFIL.length - 1.001), i = k | 0; return Math.max(0, mix(PERFIL[i], PERFIL[i + 1], k - i) / 100) };
function ocaso(y, dia) { let mar = 0, tierra = 0; for (let m = 900; m < 1380; m += .5) { const s = sol(local(y, dia, m)); if (!tierra && s.ver + .27 < perfil(s.az)) tierra = m; if (s.alt < -.833) { mar = m; return { mar, az: s.az, tierra: tierra && tierra < m - 2 ? tierra : 0 } } } }
const ahora = new Date(), ANO = +new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', year: 'numeric' }).format(ahora), [mH, dH] = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Madrid', month: 'numeric', day: 'numeric' }).format(ahora).split('/').map(Number), HOY = Math.round((Date.UTC(ANO, mH - 1, dH) - Date.UTC(ANO, 0, 1)) / 864e5) + 1;
const LOC = { es: 'es-ES', eivi: 'ca-ES', en: 'en-GB', de: 'de-DE' }, FMT = new Map(), fmt = (ms, o) => { const k = APP.idioma + JSON.stringify(o); let f = FMT.get(k); if (!f) FMT.set(k, f = new Intl.DateTimeFormat(LOC[APP.idioma], { timeZone: 'Europe/Madrid', ...o })); return f.format(ms) }, pon1 = (s, v) => { const e = $(s); if (e.textContent !== v) e.textContent = v }, hhmm = ms => fmt(ms, { hour: '2-digit', minute: '2-digit', hour12: false });
const fase = l => { const T = APP.t('cielo.fases'); return l.luz < .03 ? T[0] : l.luz > .97 ? T[3] : l.crece ? (l.luz < .5 ? T[1] : T[2]) : (l.luz > .5 ? T[4] : T[5]) };
/* el atlas del horizonte (100 puntos por grado en las islas); en el teléfono basta con la mitad */
APP.atlas = async n => { const o = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, b = await APP.dato(n), im = await createImageBitmap(b, o); if (!movil || im.width <= 2048) return im; const c = await createImageBitmap(im, { premultiplyAlpha: 'none', resizeWidth: 2048, resizeHeight: Math.round(im.height * 2048 / im.width), resizeQuality: 'high' }); im.close(); return c };
APP.detalle = (v, g, a, b) => { v[0] = Math.log2(a / 40.96 * g) - .35; v[1] = Math.log2(b / 40.96 * g) - .35; v[2] = g; return v };
APP.astro = { sol, luna, ocaso, local, HOY, ANO };

/* ── cielo, nubes y relieve del horizonte: lo comparten la sección del cielo y la escena del primer puesto ── */
const GL_CIELO = /* glsl */`
  float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
  float fb(vec2 p){ return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08; }
  vec3 cielo(float az,float al){ float a=max(al,0.),s=uS.y,d=(az-uS.x)/34.,g=exp(-d*d);
    vec3 dia=mix(vec3(.80,.84,.84),vec3(.25,.43,.62),1.-exp(-a/17.));
    vec3 oro=mix(mix(vec3(.76,.66,.60),vec3(1.02,.66,.34),g),mix(vec3(.34,.43,.55),vec3(.50,.52,.56),g),1.-exp(-a/mix(8.,13.,g)));
    vec3 ros=mix(mix(vec3(.42,.36,.42),vec3(.93,.42,.22),g),mix(vec3(.10,.14,.26),vec3(.16,.18,.31),g),1.-exp(-a/mix(6.,8.5,g)));
    vec3 noc=mix(vec3(.050,.066,.105),vec3(.013,.019,.042),1.-exp(-a/15.));
    vec3 c=mix(oro,dia,smoothstep(4.,17.,s)); c=mix(ros,c,smoothstep(-4.5,3.,s)); c=mix(noc,c,smoothstep(-14.,-4.,s));
    float q=length(vec2((az-uS.x)*cos(radians(al)),al-uS.y)); c+=vec3(1.,.62,.30)*(exp(-q/7.)*.42+exp(-q/1.6)*.35)*smoothstep(-5.,1.5,s);
    if(uL.y>-1.){ float ql=length(vec2(az-uL.x,al-uL.y)); c+=vec3(.55,.62,.74)*(exp(-ql/5.)*.11+exp(-ql/1.3)*.12)*uL.z*smoothstep(1.,-7.,s); } return c; }
  vec3 nubes(vec3 c,float az,float al){ float n=fb(vec2(az*.055+uT*.004,al*.42+az*.02))*.75+fb(vec2(az*.16,al*1.3+uT*.003))*.25; float k=smoothstep(.50,.80,n)*smoothstep(.4,4.,al)*(1.-smoothstep(17.,34.,al)); float d=(az-uS.x)/40.;
    vec3 l=mix(vec3(.93,.90,.86),vec3(1.05,.60,.36)*mix(.62,1.,exp(-d*d)),smoothstep(12.,1.,uS.y)); l=mix(vec3(.07,.08,.12),l,smoothstep(-9.,-.5,uS.y)); return mix(c,l,k*.55); }
  vec3 gAlb; float gD; /* color real y distancia del punto que se mira */
  /* uLo: nivel de detalle del color y del relieve, y grados por píxel */
  vec4 tierra(float az,float al){ gAlb=vec3(0.); gD=4000.; if(al<0.) return vec4(0.); vec2 u; float lo=0.; bool il=az>196.02&&az<229.98; al=max(al,.6*uLo.z);
    if(il){ if(al>7.1) return vec4(0.); u=vec2((az-196.)*100./4096.,1.-(716.-al*100.)/1308.); }
    else { float x=az>150.03&&az<195.95?(az-150.)*38.:az>268.55&&az<329.95?1748.+(az-268.5)*38.:-1.; if(x<0.||al>15.2) return vec4(0.); u=vec2(x/4096.,al*38./1308.); lo=-1.396; }
    vec4 k=textureLod(tIc,u,max(uLo.x+lo,0.)); if(k.a<.01) return vec4(0.); gAlb=k.rgb; vec3 n=textureLod(tI,u,max(uLo.y+lo,0.)).rgb; gD=il?2300.+n.b*2200.:n.b*n.b*6000.; return vec4(n,k.a); }
  vec3 pinta(vec4 t,float az,float al){ vec2 e=(t.rg*255.-128.)/127.; float up=sqrt(max(0.,1.-dot(e,e))); vec3 n=vec3(e.x,up,e.y); float D=gD;
    float a=radians(max(uS.y,0.)),z=radians(uS.x); vec3 s=vec3(sin(z)*cos(a),sin(a),cos(z)*cos(a)); float df=max(dot(n,s),0.);
    vec3 b=gAlb*mix(vec3(.60,.565,.55),vec3(1.06),smoothstep(4.,20.,uS.y));
    vec3 ls=mix(vec3(1.35,.66,.30),vec3(1.15,1.04,.90),smoothstep(1.,20.,uS.y))*smoothstep(-.8,3.,uS.y); vec3 am=cielo(az+90.,28.)*(.62+.46*up)+cielo(uS.x,2.)*.10; vec3 c=b*(ls*df*1.15+am);
    float zl=radians(uL.x),al2=radians(max(uL.y,0.)); vec3 m=vec3(sin(zl)*cos(al2),sin(al2),cos(zl)*cos(al2)); c+=b*vec3(.10,.13,.19)*max(dot(n,m),0.)*uL.z*step(0.,uL.y)*smoothstep(0.,-8.,uS.y);
    return mix(c,cielo(az,1.2),(1.-exp(-D/11500.))*.92); }`;

/* ═══════════════════════════════════════════════════════════════════
   TEJIDOS — dibujo de las telas: saris, brocado, alfombra afgana, esteras y pareos.
   Todo se traza al vuelo en lienzos 2D. Son dibujos inspirados en tejidos tradicionales, no prendas en venta.
   Cada tela se pinta dos veces: en color y como máscara de hilo metálico (blanco donde hay zari).
   ═══════════════════════════════════════════════════════════════════ */
function tallerTejidos() {
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) };
  const T2 = Math.PI * 2, azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lienzo = (w, h) => typeof document === 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  /* paleta para la máscara: todo negro salvo los hilos de metal */
  const soloMetal = new Proxy({}, { get: (_, k) => /^(oro|plata)/.test(k) ? '#fff' : '#000' });

  /* — motivos — */
  /* buta o mango: gota de punta curvada, como envolvente de círculos sobre una línea que se dobla */
  function gota(x, k = 1, fin = 1, lado = 1) {
    const N = 26, c = t => [lado * .46 * Math.pow(t, 2.4), .30 - 1.02 * t + .30 * t * t * t], r = t => .30 * k * Math.pow(Math.max(0, 1 - t / fin), .66) * (1 - .12 * Math.sin(t * 3.1)), I = [], D = [];
    for (let i = 0; i <= N; i++) { const t = i / N * fin, a = c(t), b = c(t + .01), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), R = r(t); I.push([a[0] + dy / l * R, a[1] - dx / l * R]); D.push([a[0] - dy / l * R, a[1] + dx / l * R]) }
    x.beginPath(); I.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); D.reverse().forEach(p => x.lineTo(...p)); const o = c(0); x.arc(o[0], o[1], r(0), Math.atan2(D.at(-1)[1] - o[1], D.at(-1)[0] - o[0]), Math.atan2(I[0][1] - o[1], I[0][0] - o[0]), lado < 0 ? false : false); x.closePath()
  }
  function flor(x, px, py, r, n, a, b, c) {
    x.save(); x.translate(px, py); x.fillStyle = a; for (let i = 0; i < n; i++) { x.rotate(T2 / n); x.beginPath(); x.ellipse(0, -r * .62, r * .24, r * .40, 0, 0, T2); x.fill() }
    if (b) { x.fillStyle = b; for (let i = 0; i < n; i++) { x.rotate(T2 / n); x.beginPath(); x.ellipse(0, -r * .56, r * .09, r * .22, 0, 0, T2); x.fill() } }
    x.fillStyle = c || a; x.beginPath(); x.arc(0, 0, r * .20, 0, T2); x.fill(); x.restore()
  }
  function buta(x, px, py, s, C, { lado = 1, giro = 0, lleno = C.a, detalle = 2 } = {}) {
    x.save(); x.translate(px, py); x.rotate(giro); x.scale(s, s); x.lineJoin = 'round';
    gota(x, 1.12, 1, lado); x.fillStyle = C.oro; x.fill(); gota(x, .90, .94, lado); x.fillStyle = lleno; x.fill();
    if (detalle > 0) { gota(x, .72, .84, lado); x.strokeStyle = C.oro; x.lineWidth = .022; x.setLineDash([.022, .036]); x.lineCap = 'round'; x.stroke(); x.setLineDash([]); gota(x, .50, .66, lado); x.fillStyle = C.b; x.fill(); x.lineWidth = .016; x.stroke() }
    if (detalle > 1) { flor(x, 0, .26, .15, 7, C.oro, C.c, C.c); x.strokeStyle = C.oro; x.lineWidth = .02; x.beginPath(); x.moveTo(0, .10); x.quadraticCurveTo(lado * .02, -.12, lado * .11, -.30); x.stroke(); for (const [a, b, e] of [[-.05, .02, -.7], [.07, -.02, .7], [-.01, -.12, -.6], [.11, -.15, .7]]) { x.beginPath(); x.ellipse(lado * a, b, .018, .05, lado * e, 0, T2); x.fillStyle = C.oro; x.fill() } }
    x.restore()
  }
  const rayita = (x, y, w, g, c) => { x.fillStyle = c; x.fillRect(0, y, w, g) };
  /* cenefas horizontales: devuelven su alto */
  const CENEFA = {
    lineas(x, y, w, u, C) { rayita(x, y, w, u * .5, C.oro); rayita(x, y + u * .75, w, u * .18, C.oro); rayita(x, y + u * 1.05, w, u * .5, C.b); rayita(x, y + u * 1.7, w, u * .18, C.oro); return u * 2 },
    templo(x, y, w, u, C, abajo) { const p = u * 1.15, n = Math.round(w / p), q = w / n; x.fillStyle = C.oro; for (let i = 0; i < n; i++) { x.beginPath(); const X = i * q; if (abajo) { x.moveTo(X, y); x.lineTo(X + q, y); x.lineTo(X + q / 2, y + u * 1.5) } else { x.moveTo(X, y + u * 1.5); x.lineTo(X + q, y + u * 1.5); x.lineTo(X + q / 2, y) } x.fill() } x.fillStyle = C.a; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(i * q + q / 2, y + u * (abajo ? .45 : 1.05), u * .16, 0, T2); x.fill() } return u * 1.5 },
    mangos(x, y, w, u, C) { const h = u * 7; rayita(x, y, w, h, C.b); const p = u * 5.2, n = Math.max(2, Math.round(w / p)), q = w / n; x.strokeStyle = C.oro; x.lineWidth = u * .13; x.beginPath(); for (let X = 0; X <= w; X += u * .3) { const Y = y + h * .94 - Math.abs(Math.sin(X / q * Math.PI)) * u * .55; X ? x.lineTo(X, Y) : x.moveTo(X, Y) } x.stroke();
      for (let i = 0; i < n; i++) { buta(x, i * q + q * .46, y + h * .56, u * 5.4, C, { lado: i % 2 ? 1 : 1, lleno: i % 2 ? C.c : C.a }); flor(x, i * q + q, y + h * .30, u * .85, 8, C.oro, C.a, C.c); flor(x, i * q, y + h * .30, u * .85, 8, C.oro, C.a, C.c); for (const s of [-1, 1]) { x.fillStyle = C.oro; x.beginPath(); x.ellipse(i * q + s * u * .55 + (s < 0 ? q : 0), y + h * .62, u * .16, u * .62, s * .6, 0, T2); x.fill() } } return h },
    celosia(x, y, w, u, C) { const h = u * 2.6; rayita(x, y, w, h, C.oro); const p = u * 1.3, n = Math.round(w / p), q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const X = i * q + (j ? q / 2 : 0) + q / 2, Y = y + h * (j ? .72 : .28); x.fillStyle = j ? C.a : C.b; x.beginPath(); x.moveTo(X, Y - u * .5); x.lineTo(X + q * .36, Y); x.lineTo(X, Y + u * .5); x.lineTo(X - q * .36, Y); x.fill(); x.fillStyle = C.oro; x.beginPath(); x.arc(X, Y, u * .13, 0, T2); x.fill() } return h },
    flores(x, y, w, u, C) { const h = u * 3; rayita(x, y, w, h, C.a); const n = Math.round(w / (u * 3)), q = w / n; for (let i = 0; i < n; i++) { flor(x, (i + .5) * q, y + h / 2, u * 1.25, 8, C.oro, C.b, C.c); x.fillStyle = C.oro; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(i * q, y + h / 2 + s * u * .55, u * .14, u * .46, 0, 0, T2); x.fill() } x.beginPath(); x.arc(i * q, y + h / 2, u * .15, 0, T2); x.fill() } return h },
    zari(x, y, w, u, C) { rayita(x, y, w, u * 3.4, C.oro); x.strokeStyle = C.oroS || C.b; x.globalAlpha = .5; x.lineWidth = u * .09; const p = u * .85; for (let X = -u * 4; X < w + u * 4; X += p) { x.beginPath(); x.moveTo(X, y); x.lineTo(X + u * 1.7, y + u * 1.7); x.lineTo(X, y + u * 3.4); x.stroke() } x.globalAlpha = 1; return u * 3.4 }
  };
  function cenefas(x, y, w, u, C, L, sube) { for (const k of L) { const [n, ab] = k.split(':'); if (sube) { const m = { lineas: 2, templo: 1.5, mangos: 7, celosia: 2.6, flores: 3, zari: 3.4 }[n] * u; y -= m; CENEFA[n](x, y, w, u, C, ab) } else y += CENEFA[n](x, y, w, u, C, ab) } return y }
  /* fondos repetidos; u = píxeles por centímetro */
  const CAMPO = {
    liso() { },
    butis(x, w, h, u, C, r) { const p = u * 6.4, q = u * 7.4; for (let j = -1, Y = 0; Y < h + q; Y += q / 2, j++) for (let X = (j & 1 ? p / 2 : 0) - p; X < w + p; X += p) buta(x, X, Y, u * 3.1, C, { lado: (j >> 1) & 1 ? 1 : -1, detalle: 1, lleno: C.a }) },
    florecillas(x, w, h, u, C) { const p = u * 5; for (let j = 0, Y = 0; Y < h + p; Y += p / 2, j++) for (let X = (j & 1 ? p / 2 : 0); X < w + p; X += p) flor(x, X, Y, u * .95, 6, C.oro, C.b, C.c) },
    bandhani(x, w, h, u, C, r) { const pt = (X, Y, s = 1) => { x.fillStyle = C.c; x.beginPath(); x.arc(X + (r() - .5) * u * .16, Y + (r() - .5) * u * .16, u * .23 * s, 0, T2); x.fill(); x.fillStyle = C.a; x.beginPath(); x.arc(X, Y, u * .075 * s, 0, T2); x.fill() };
      const p = u * 13; for (let j = 0, Y = p * .3; Y < h + p; Y += p * .86, j++) for (let X = (j & 1 ? p / 2 : 0); X < w + p; X += p) { for (const [R, n] of [[.9, 6], [2., 13], [3.1, 20], [4.4, 28]]) for (let i = 0; i < n; i++) pt(X + Math.cos(i / n * T2) * R * u, Y + Math.sin(i / n * T2) * R * u, R > 4 ? .85 : 1); pt(X, Y, 1.3) } },
    ikat(x, w, h, u, C, r) { const p = u * 9, q = u * 11, d = lienzo(Math.ceil(p), Math.ceil(q)), y = d.getContext('2d'); y.fillStyle = C.a; y.fillRect(0, 0, p, q);
      const romb = (k, c) => { y.fillStyle = c; for (let i = 0; i < q; i++) { const t = 1 - Math.abs(i / q * 2 - 1), a = t * p * .5 * k - (1 - k) * p * .12; if (a <= 0) continue; const j = (Math.floor(i / (u * .5)) * 7919 % 13 / 13 - .5) * u * .9 * k; y.fillRect(p / 2 - a - j * .5, i, a * 2 + j, 1) } };
      romb(1, C.b); romb(.8, C.c); romb(.62, C.a); romb(.42, C.oro); romb(.26, C.b); for (let Y = 0; Y < h + q; Y += q) for (let X = -p; X < w + p; X += p) { x.drawImage(d, X, Y); } },
    jaal(x, w, h, u, C) { const p = u * 11, q = u * 15; x.strokeStyle = C.oro; x.lineWidth = u * .26; x.lineCap = 'round'; for (let j = -1, Y = -q; Y < h + q; Y += q / 2, j++) for (let X = (j & 1 ? p / 2 : 0) - p; X < w + p; X += p) {
      x.beginPath(); x.moveTo(X, Y - q / 2); x.bezierCurveTo(X + p * .10, Y - q * .22, X + p * .5, Y - q * .28, X + p / 2, Y); x.bezierCurveTo(X + p * .5, Y + q * .28, X + p * .10, Y + q * .22, X, Y + q / 2); x.stroke(); x.beginPath(); x.moveTo(X, Y - q / 2); x.bezierCurveTo(X - p * .10, Y - q * .22, X - p * .5, Y - q * .28, X - p / 2, Y); x.stroke();
      flor(x, X, Y, u * 2.5, 8, C.oro, C.b, C.c); flor(x, X, Y, u * 1.2, 8, C.c, null, C.oro); for (const s of [-1, 1]) { for (const [a, b, e] of [[.17, -.26, .9], [.30, -.17, 1.2], [.17, .26, -.9], [.30, .17, -1.2]]) { x.fillStyle = C.oro; x.beginPath(); x.ellipse(X + s * p * a, Y + q * b, u * .30, u * .85, s * e, 0, T2); x.fill() } } x.fillStyle = C.b; x.beginPath(); x.arc(X, Y - q / 2, u * .55, 0, T2); x.fill(); x.fillStyle = C.oro; x.beginPath(); x.arc(X, Y - q / 2, u * .3, 0, T2); x.fill() } },
    rayas(x, w, h, u, C) { const S = [[2.2, C.a], [.25, C.oro], [.9, C.b], [.25, C.oro], [1.6, C.a], [.18, C.c], [.5, C.a], [.18, C.c]], P = S.reduce((s, a) => s + a[0], 0) * u; for (let X = 0; X < w; X += P) { let a = X; for (const [g, c] of S) { x.fillStyle = c; x.fillRect(a, 0, g * u + 1, h); a += g * u } } }
  };
  /* trama: hilos, nudos y pequeñas diferencias de tinte */
  function trama(x, w, h, u, r, k = 1) {
    x.save(); x.globalCompositeOperation = 'multiply'; for (let y = 0; y < h; y += 1 + (r() * 2.5 | 0)) { x.globalAlpha = (.03 + r() * .09) * k; x.fillStyle = r() < .5 ? '#6b5a4a' : '#c9b9a6'; x.fillRect(0, y, w, 1) } for (let X = 0; X < w; X += 1 + (r() * 3 | 0)) { x.globalAlpha = (.02 + r() * .06) * k; x.fillStyle = '#7b6a5a'; x.fillRect(X, 0, 1, h) }
    x.globalCompositeOperation = 'screen'; for (let i = 0; i < w * h / 5200; i++) { x.globalAlpha = .05 + r() * .13; x.fillStyle = '#fff'; x.fillRect(r() * w, r() * h, u * (1 + r() * 6), 1) } x.restore()
  }
  /* pinta con la paleta y con la máscara, y devuelve los dos lienzos */
  function teje(w, h, C, f, { semilla = 7, hilo = 1, u = 10 } = {}) {
    const a = lienzo(w, h), b = lienzo(w >> 1, h >> 1), x = a.getContext('2d', { willReadFrequently: false }), y = b.getContext('2d'); f(x, C, azar(semilla)); if (hilo) trama(x, w, h, u, azar(semilla + 3), hilo); y.scale(.5, .5); f(y, soloMetal, azar(semilla)); return { color: a, metal: b }
  }
  const PAL = {
    magenta: { a: '#a3123f', b: '#17595a', c: '#f0a21c', oro: '#d8a24a', oroS: '#7a4a14' }, azafran: { a: '#e07a12', b: '#8f1238', c: '#f7dc9a', oro: '#e2b25a', oroS: '#8a5418' }, pavo: { a: '#0f5f74', b: '#4b1a5e', c: '#e8a92a', oro: '#d9ab55', oroS: '#7a5018' },
    esmeralda: { a: '#1c6b4a', b: '#a4163c', c: '#f3d9a0', oro: '#d8a94e', oroS: '#7b5116' }, morado: { a: '#4e1d63', b: '#c4204f', c: '#f0b640', oro: '#dcb05c', oroS: '#7d5520' }, marfil: { a: '#eadfc8', b: '#a51f35', c: '#1f4f78', oro: '#cf9c45', oroS: '#8a5e20' }, granate: { a: '#6d0f22', b: '#143f52', c: '#e6a637', oro: '#d3a04a', oroS: '#6f4513' }, coral: { a: '#d9502f', b: '#1d5a6e', c: '#f8e2b0', oro: '#e0b05e', oroS: '#8f5a1e' }
  };
  /* un paño de sari: campo, cenefa abajo y, si se pide, cenefas a los lados */
  function sari(x, w, h, u, C, r, { campo = 'butis', abajo = ['lineas', 'mangos', 'celosia'], lados = 0 } = {}) {
    x.fillStyle = C.a; x.fillRect(0, 0, w, h); CAMPO[campo](x, w, h, u, C, r); if (abajo.length) cenefas(x, h, w, u, C, abajo, true);
    if (lados) for (const s of [0, 1]) { x.fillStyle = C.b; x.fillRect(s ? w - lados * u : 0, 0, lados * u, h); x.fillStyle = C.oro; x.fillRect(s ? w - lados * u : lados * u - u * .5, 0, u * .5, h); x.fillRect(s ? w - u * .35 : 0, 0, u * .35, h) }
  }
  /* retazos: rectángulos [x,y,w,h,paleta,campo,cenefas] en fracciones, con costura entre ellos */
  const retazos = (w, h, u, R, semilla = 7) => teje(w, h, PAL.magenta, (x, C0, r) => { for (const [a, b, c, d, pal, campo, ab, lados] of R) { x.save(); x.beginPath(); x.rect(a * w, b * h, c * w + 1, d * h + 1); x.clip(); x.translate(a * w, b * h); const C = C0 === soloMetal ? soloMetal : PAL[pal]; sari(x, c * w, d * h, u, C, r, { campo, abajo: ab || [], lados: lados || 0 }); x.restore() }
    if (C0 !== soloMetal) for (const [a, b, c, d] of R) { x.strokeStyle = 'rgba(30,8,8,.55)'; x.lineWidth = u * .16; x.strokeRect(a * w, b * h, c * w, d * h); x.strokeStyle = 'rgba(255,240,210,.7)'; x.lineWidth = u * .11; x.setLineDash([u * .55, u * .45]); x.strokeRect(a * w + u * .5, b * h + u * .5, c * w - u, d * h - u); x.setLineDash([]) } }, { semilla, u });

  /* tapiz de brocado para la sombra */
  const brocado = (W = 2048, H = 1640) => teje(W, H, PAL.granate, (x, C, r) => {
    const u = W / 340 * 1.6; x.fillStyle = C.a; x.fillRect(0, 0, W, H); CAMPO.jaal(x, W, H, u * 1.02, C, r);
    /* medallón y cuartos en las esquinas */
    const lobulo = (cx, cy, R, n, k) => { x.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * T2, q = R * (1 - k + k * Math.abs(Math.cos(a * n / 2))); i ? x.lineTo(cx + Math.cos(a) * q * 1.18, cy + Math.sin(a) * q) : x.moveTo(cx + Math.cos(a) * q * 1.18, cy + Math.sin(a) * q) } x.closePath() };
    const med = (cx, cy, R) => { lobulo(cx, cy, R * 1.06, 16, .13); x.fillStyle = C.oro; x.fill(); lobulo(cx, cy, R, 16, .13); x.fillStyle = C.b; x.fill(); for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * T2; buta(x, cx + Math.cos(a) * R * .90, cy + Math.sin(a) * R * .74, R * .30, C, { giro: a + Math.PI / 2, lleno: C.a }) } lobulo(cx, cy, R * .56, 8, .16); x.fillStyle = C.oro; x.fill(); lobulo(cx, cy, R * .52, 8, .16); x.fillStyle = C.a; x.fill(); flor(x, cx, cy, R * .46, 16, C.oro, C.b, C.c); flor(x, cx, cy, R * .20, 8, C.c, C.a, C.oro) };
    med(W / 2, H / 2, H * .27); const m = u * 13.5; x.save(); x.beginPath(); x.rect(m, m, W - 2 * m, H - 2 * m); x.clip(); for (const a of [m, W - m]) for (const b of [m, H - m]) med(a, b, H * .21); x.restore();
    /* orla por los cuatro lados */
    for (let l = 0; l < 4; l++) { x.save(); const L = l & 1 ? H : W; x.translate(W / 2, H / 2); x.rotate(l * Math.PI / 2); x.translate(-L / 2, -(l & 1 ? W : H) / 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(L, 0); x.lineTo(L - m, m); x.lineTo(m, m); x.clip(); cenefas(x, 0, L, u, C, ['zari', 'lineas', 'mangos', 'lineas', 'templo:1']); x.restore() }
  }, { semilla: 11, u: 9, hilo: .8 });

  /* alfombra afgana (Bujará): se anuda punto a punto en una retícula y después se amplía */
  function alfombra(n = 0) {
    const w = 252, h = 156, c = lienzo(w, h), x = c.getContext('2d'), I = x.createImageData(w, h), r = azar(31 + n), P = { r: [118, 26, 22], r2: [146, 40, 28], a: [22, 26, 52], c: [214, 188, 150], n: [184, 92, 34], v: [40, 62, 48] }, G = new Array(w * h).fill('r'), pon = (X, Y, k) => { if (X >= 0 && Y >= 0 && X < w && Y < h) G[Y * w + X] = k };
    const B = [[0, 2, 'a'], [2, 3, 'c'], [3, 5, 'r2'], [5, 6, 'a'], [6, 16, 'orla'], [16, 17, 'a'], [17, 19, 'c'], [19, 20, 'a'], [20, 25, 'zig'], [25, 26, 'a']], F = 26, eO = 14;
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) { const d = Math.min(X - eO, w - 1 - eO - X, Y, h - 1 - Y); if (X < eO || X >= w - eO) { const e = X < eO ? eO - X : X - (w - eO) + 1; G[Y * w + X] = [, 'a', 'r2', 'c', 'a', 'r', 'n', 'a', 'r2', 'r2', 'c', 'a', 'r', 'r', 'a'][e] || 'r'; continue } for (const [a, b, k] of B) if (d >= a && d < b) { const largo = Math.min(X - eO, w - 1 - eO - X) > d ? X : Y, p = largo % 14, q = d - a; if (k === 'orla') { const m = Math.abs(p - 7) + Math.abs(q - 4.5) * 1.35; G[Y * w + X] = m < 1.6 ? 'c' : m < 3.2 ? 'n' : m < 5 ? 'a' : m < 6 ? 'c' : 'r2' } else if (k === 'zig') { const m = Math.abs((largo % 8) - 4); G[Y * w + X] = q === Math.round(m) ? 'c' : q > m ? 'n' : 'a' } else G[Y * w + X] = k } }
    const cw = w - 2 * (F + eO), ch = h - 2 * F, nx = 5, ny = 3, pw = cw / nx, ph = ch / ny;
    const gul = (cx, cy, a, b) => { for (let y = -Math.ceil(b); y <= b; y++) for (let X = -Math.ceil(a); X <= a; X++) { const u = Math.abs(X) / a, v = Math.abs(y) / b, o = Math.max(u, v, (u + v) * .69); if (o > 1) continue; const par = (X < 0) !== (y < 0); let k = o > .93 ? 'a' : o > .84 ? 'c' : o > .78 ? 'a' : o > .46 ? (par ? 'n' : 'c') : o > .40 ? 'a' : o > .2 ? (par ? 'r2' : 'a') : 'c'; if (o > .50 && o < .74) { const g = Math.abs(u - .52) * a + Math.abs(v - .30) * b; if (g < 2.4) k = par ? 'a' : 'r'; else if (g < 3.6) k = par ? 'c' : 'a'; if (Math.abs(X) < 1 || Math.abs(y) < 1) k = 'a' } if (o < .16 && (Math.abs(X) + Math.abs(y)) % 2) k = 'r'; pon(Math.round(cx + X), Math.round(cy + y), k) } };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) gul(eO + F + (i + .5) * pw, F + (j + .5) * ph, pw * .43, ph * .40);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const X0 = Math.round(eO + F + i * pw), Y0 = Math.round(F + j * ph); for (let y = -7; y <= 7; y++) for (let X = -8; X <= 8; X++) { const m = Math.abs(X) + Math.abs(y) * 1.15; if (m > 8 || X0 + X < eO + F || X0 + X >= w - eO - F || Y0 + y < F || Y0 + y >= h - F) continue; const cr = Math.abs(X) < 1 || Math.abs(y) < 1; pon(X0 + X, Y0 + y, m > 7 ? 'a' : cr ? 'c' : m > 5 ? 'n' : m > 3 ? 'a' : m > 1.5 ? 'c' : 'r2') } }
    const ab = Array.from({ length: w }, () => 0); let q = 0; for (let X = 0; X < w; X++) { q += (r() - .5) * .05; q *= .94; ab[X] = q } for (let i = 0; i < w * h; i++) { const [a, b, c] = P[G[i]], k = .90 + r() * .2 + ab[i % w] * 1.5; I.data[i * 4] = a * k; I.data[i * 4 + 1] = b * k; I.data[i * 4 + 2] = c * k; I.data[i * 4 + 3] = 255 }
    x.putImageData(I, 0, 0); const o = lienzo(1512, 936), y = o.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, 1512, 936); /* cada nudo, con su pelo */ y.globalCompositeOperation = 'multiply'; for (let Y = 0; Y < 936; Y += 6) { y.fillStyle = 'rgba(40,20,14,.34)'; y.fillRect(0, Y + 5, 1512, 1) } for (let X = 0; X < 1512; X += 6) { y.fillStyle = 'rgba(40,20,14,.20)'; y.fillRect(X + 5, 0, 1, 936) } for (let i = 0; i < 14000; i++) { y.fillStyle = `rgba(60,30,20,${.05 + r() * .16})`; y.fillRect(r() * 1512, r() * 936, 2, 3 + r() * 5) } return { color: o, metal: null }
  }
  /* pleita: tiras trenzadas en espiga, cosidas unas a otras */
  function estera(W = 1024, H = 640) {
    const c = lienzo(W, H), x = c.getContext('2d'), r = azar(5); x.fillStyle = '#9c7a45'; x.fillRect(0, 0, W, H); const T = 64, p = 12;
    for (let k = 0, X = 0; X < W; X += T, k++) for (let y = -T; y < H + T; y += p) for (const s of [0, 1]) { const g = .74 + r() * .42; x.fillStyle = `rgb(${206 * g | 0},${170 * g | 0},${108 * g | 0})`; x.save(); x.beginPath(); x.rect(X + (s ? T / 2 : 0) + 1, 0, T / 2 - 1.4, H); x.clip(); x.translate(X + T / 2, y + (s ? p * .5 : 0)); x.transform(1, s ? .75 : -.75, 0, 1, 0, 0); x.fillRect(s ? 0 : -T / 2, 0, T / 2, p * .80); x.fillStyle = `rgba(255,236,190,${.18 + r() * .25})`; x.fillRect(s ? 0 : -T / 2, p * .16, T / 2, p * .16); x.restore() }
    x.globalCompositeOperation = 'multiply'; for (let X = 0; X < W; X += T) { x.fillStyle = 'rgba(70,45,16,.55)'; x.fillRect(X - 1, 0, 3, H) } return { color: c, metal: null }
  }
  /* ── pareos para la pared: cada uno recuerda a algo que se ve en las fotos de la tienda ── */
  const PAREO = {
    /* teñido por reserva, con un sol en el centro, como el vestido turquesa */
    vestidos(x, W, H, r, C) { x.fillStyle = C('#2fb3b4'); x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, H * .46, 0, W / 2, H * .46, H * .62); g.addColorStop(0, C('#8fe0dc')); g.addColorStop(.35, C('#35bdbd')); g.addColorStop(1, C('#169399')); x.fillStyle = g; x.fillRect(0, 0, W, H); x.lineCap = 'round';
      const raya = (cx, cy, r0, r1, n, w, a) => { for (let i = 0; i < n; i++) { const t = i / n * T2 + (r() - .5) * .05, q = r0 + (r() - .5) * (r1 - r0) * .2, m = r1 + (r() - .5) * (r1 - r0) * .35; for (let k = 0; k < 4; k++) { x.strokeStyle = C(`rgba(240,255,252,${a * (.2 + k * .22)})`); x.lineWidth = w * (1.7 - k * .42) * (.7 + r() * .6); x.beginPath(); x.moveTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q * 1.05); x.lineTo(cx + Math.cos(t) * m, cy + Math.sin(t) * m * 1.05); x.stroke() } } };
      raya(W / 2, H * .46, H * .07, H * .125, 26, W * .012, .34); raya(W / 2, H * .46, H * .19, H * .25, 44, W * .013, .34); raya(W / 2, H * .46, H * .32, H * .395, 64, W * .014, .32); raya(0, H, H * .12, H * .19, 40, W * .013, .3); raya(W, H, H * .12, H * .19, 40, W * .013, .3); raya(0, 0, H * .10, H * .15, 36, W * .012, .3); raya(W, 0, H * .10, H * .15, 36, W * .012, .3);
      for (let i = 0; i < 90; i++) { x.fillStyle = C(`rgba(255,255,255,${.03 + r() * .06})`); x.beginPath(); x.ellipse(r() * W, r() * H, W * (.02 + r() * .09), W * (.01 + r() * .03), r() * 3, 0, T2); x.fill() } },
    /* franjas de todos los colores, como las perchas */
    coleccion(x, W, H, r, C) { const P = ['#e4572e', '#f2b134', '#f7f1e3', '#1f8a8a', '#23395d', '#c2185b', '#f28f6b', '#7ec8c3', '#4a2c6b', '#e9e1cf', '#d8352a', '#2d6a4f', '#f6c65b', '#0f4c75']; let X = 0, k = 0; while (X < W) { const g = W * (.022 + r() * .055); x.fillStyle = C(P[k++ % P.length]); x.fillRect(X, 0, g + 1, H); if (r() < .55) { x.fillStyle = C(P[(k * 5) % P.length]); x.fillRect(X + g * .4, 0, g * .12, H) } X += g } x.fillStyle = C('#f7f1e3'); for (const y of [.055, .945]) x.fillRect(0, H * y - H * .006, W, H * .012); for (let i = 0; i < 26; i++) { x.fillStyle = C(P[i % P.length]); for (const y of [.03, .97]) { x.beginPath(); x.arc((i + .5) / 26 * W, H * y, W * .011, 0, T2); x.fill() } } },
    /* cachemir de colores vivos, como el bikini */
    playa(x, W, H, r, C) { x.fillStyle = C('#b3125e'); x.fillRect(0, 0, W, H); const Q = [{ a: '#5a1e82', b: '#f2c230', c: '#29a08b', oro: '#f7e9c8' }, { a: '#e2452f', b: '#2a9d8f', c: '#ffd166', oro: '#fff1d6' }, { a: '#0f7c8a', b: '#e83e6b', c: '#f9c74f', oro: '#fde7c2' }, { a: '#f29e1f', b: '#7a1f74', c: '#2a9d8f', oro: '#fff4dc' }].map(q => Object.fromEntries(Object.entries(q).map(([k, v]) => [k, C(v)]))); const s = W / 4.2; for (let j = -1, Y = 0; Y < H + s; Y += s * .74, j++) for (let X = (j & 1 ? s * .62 : 0) - s * .3; X < W + s; X += s * 1.24) { const q = Q[((j + 9) * 7 + Math.round(X / s) * 3) & 3]; buta(x, X, Y, s * (.92 + r() * .16), q, { lado: j & 1 ? 1 : -1, giro: (r() - .5) * .7 + (j & 1 ? .3 : -.2) }); flor(x, X + s * .60, Y + s * .10, s * .16, 8, q.oro, q.b, q.c); for (let k = 0; k < 7; k++) { x.fillStyle = Q[(k + j + 8) & 3].oro; x.beginPath(); x.arc(X + s * (.36 + .10 * Math.cos(k * .8)), Y - s * .32 + k * s * .10, s * .018, 0, T2); x.fill() } } },
    /* algodón blanco con calados, la moda adlib */
    ibicenca(x, W, H, r, C) { x.fillStyle = C('#ece2cd'); x.fillRect(0, 0, W, H); const oj = (X, Y, q) => { x.fillStyle = C('#b9a987'); x.beginPath(); x.arc(X, Y, q, 0, T2); x.fill(); x.strokeStyle = C('#ffffff'); x.lineWidth = q * .75; x.stroke() }, fl = (X, Y, q) => { for (let i = 0; i < 6; i++) { const t = i / 6 * T2; x.save(); x.translate(X + Math.cos(t) * q, Y + Math.sin(t) * q); x.rotate(t); x.fillStyle = C('#c4b596'); x.beginPath(); x.ellipse(0, 0, q * .48, q * .24, 0, 0, T2); x.fill(); x.strokeStyle = C('#ffffff'); x.lineWidth = q * .16; x.stroke(); x.restore() } oj(X, Y, q * .16) }; const p = W / 9; for (let j = 0, Y = p * .7; Y < H * .70; Y += p * .9, j++) for (let X = (j & 1 ? p : p / 2); X < W; X += p) fl(X, Y, p * .17); for (const y of [.745, .985]) { for (let X = 0; X < W; X += W / 60) oj(X + W / 120, H * y, W * .0042) } for (let i = 0; i < 8; i++) { const X = (i + .5) / 8 * W; fl(X, H * .865, W * .038); for (let k = 0; k < 16; k++) { const t = k / 16 * T2; oj(X + Math.cos(t) * W * .052, H * .865 + Math.sin(t) * W * .052, W * .0036) } } x.strokeStyle = C('#ffffff'); x.lineWidth = W * .004; for (let i = 0; i < 22; i++) { x.beginPath(); x.moveTo(0, H * (.72 + i * .0009)); x.lineTo(W, H * (.72 + i * .0009)); x.globalAlpha = .1; x.stroke(); x.globalAlpha = 1 } },
    /* bordado redondo con un ojo en el centro, como el bolso de mano */
    bolsos(x, W, H, r, C) { x.fillStyle = C('#17131c'); x.fillRect(0, 0, W, H); const c = ['#e8336d', '#f4b41a', '#2ec4b6', '#f1f1ea', '#7b2cbf', '#ff7f51', '#3a86ff'], aro = (cx, cy, R, n, k, w, h, col) => { for (let i = 0; i < n; i++) { const t = (i + k) / n * T2; x.save(); x.translate(cx + Math.cos(t) * R, cy + Math.sin(t) * R); x.rotate(t + Math.PI / 2); x.fillStyle = C(col[i % col.length]); x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(w / 2, 0); x.lineTo(0, h / 2); x.lineTo(-w / 2, 0); x.fill(); x.restore() } }, ojo = (cx, cy, R) => { [[1, '#f4b41a'], [.93, '#17131c'], [.86, '#e8336d'], [.66, '#17131c'], [.60, '#f1f1ea'], [.44, '#3a86ff'], [.26, '#17131c'], [.10, '#f1f1ea']].forEach(([k, q]) => { x.fillStyle = C(q); x.beginPath(); x.arc(cx, cy, R * k, 0, T2); x.fill() }); aro(cx, cy, R * .76, 22, 0, R * .13, R * .17, ['#f4b41a', '#2ec4b6']) }; const cy = H * .45; for (let k = 0; k < 7; k++) { const R = W * (.20 + k * .078); aro(W / 2, cy, R, 28 + k * 10, k * .5, W * .030, W * .046, [c[k % 7], c[(k + 3) % 7]]); for (let i = 0; i < 90 + k * 26; i++) { const t = i / (90 + k * 26) * T2; x.fillStyle = C(c[(k + 5) % 7]); x.fillRect(W / 2 + Math.cos(t) * (R + W * .037) - 1.5, cy + Math.sin(t) * (R + W * .037) - 1.5, W * .004, W * .004) } } ojo(W / 2, cy, W * .165); for (const [a, b] of [[.14, .075], [.86, .075], [.14, .90], [.86, .90]]) ojo(a * W, b * H, W * .075) },
    /* índigo estampado a mano, como el fondo azul de la vitrina */
    joyeria(x, W, H, r, C) { x.fillStyle = C('#1b2f6b'); x.fillRect(0, 0, W, H); const k = { a: C('#1b2f6b'), b: C('#4d74c9'), c: C('#e9eefb'), oro: C('#b9cbf2') }, p = W / 5; for (let j = 0, Y = 0; Y < H + p; Y += p * .5, j++) for (let X = j & 1 ? p / 2 : 0; X < W + p; X += p) { flor(x, X, Y, p * .27, 8, k.oro, k.a, k.c); flor(x, X, Y, p * .12, 8, k.b, null, k.c); for (let i = 0; i < 4; i++) { const t = i / 4 * T2 + Math.PI / 4; x.save(); x.translate(X + Math.cos(t) * p * .26, Y + Math.sin(t) * p * .26); x.rotate(t); x.fillStyle = k.b; x.beginPath(); x.ellipse(0, 0, p * .085, p * .028, 0, 0, T2); x.fill(); x.restore() } for (let i = 0; i < 16; i++) { const t = i / 16 * T2; x.fillStyle = k.c; x.beginPath(); x.arc(X + Math.cos(t) * p * .325, Y + Math.sin(t) * p * .325, p * .011, 0, T2); x.fill() } } for (let i = 0; i < 1600; i++) { x.fillStyle = C(`rgba(${r() < .5 ? '10,20,60' : '170,190,240'},.10)`); x.fillRect(r() * W, r() * H, 2 + r() * 9, 1 + r() * 2) } },
    /* mandala de sol */
    pareos(x, W, H, r, C) { x.fillStyle = C('#e2671c'); x.fillRect(0, 0, W, H); const c = { a: C('#e2671c'), b: C('#a3183a'), c: C('#ffe2a6'), d: C('#f6a821'), e: C('#5b1033') }, cx = W / 2, cy = H * .47, pet = (R, n, l, w, f, k = 0) => { for (let i = 0; i < n; i++) { const t = (i + k) / n * T2; x.save(); x.translate(cx, cy); x.rotate(t); x.beginPath(); x.moveTo(0, -R); x.quadraticCurveTo(w, -R - l * .45, 0, -R - l); x.quadraticCurveTo(-w, -R - l * .45, 0, -R); x.fillStyle = f; x.fill(); x.restore() } }; pet(W * .36, 32, W * .135, W * .038, c.b); pet(W * .365, 32, W * .092, W * .021, c.d); pet(W * .30, 24, W * .12, W * .036, c.e, .5); pet(W * .305, 24, W * .080, W * .019, c.c, .5); x.fillStyle = c.b; x.beginPath(); x.arc(cx, cy, W * .305, 0, T2); x.fill(); pet(W * .19, 20, W * .115, W * .036, c.d); pet(W * .195, 20, W * .078, W * .02, c.e); pet(W * .10, 16, W * .10, W * .032, c.c, .5); pet(W * .105, 16, W * .064, W * .016, c.b, .5); x.fillStyle = c.e; x.beginPath(); x.arc(cx, cy, W * .105, 0, T2); x.fill(); pet(W * .02, 12, W * .08, W * .026, c.d); x.fillStyle = c.c; x.beginPath(); x.arc(cx, cy, W * .022, 0, T2); x.fill();
      for (const y of [0, 1]) { const Y = y ? H - H * .085 : 0; x.fillStyle = c.b; x.fillRect(0, Y, W, H * .085); x.fillStyle = c.d; x.fillRect(0, y ? Y : Y + H * .080, W, H * .005); for (let i = 0; i < 18; i++) flor(x, (i + .5) / 18 * W, Y + H * .042, W * .021, 8, c.d, c.e, c.c) } for (let i = 0; i < 110; i++) { const X = r() * W, Y = H * (.1 + r() * .8); if (Math.hypot(X - cx, Y - cy) < W * .53) continue; flor(x, X, Y, W * .012, 6, c.c, null, c.b) } },
    /* lima con soles de línea */
    gafas(x, W, H, r, C) { x.fillStyle = C('#c3d82c'); x.fillRect(0, 0, W, H); const p = W / 4; for (let j = 0, Y = p * .35; Y < H + p; Y += p * .86, j++) for (let X = j & 1 ? 0 : p / 2; X < W + p; X += p) { x.strokeStyle = C('#f6f7e4'); x.lineWidth = p * .022; for (const R of [.12, .19]) { x.beginPath(); x.arc(X, Y, p * R, 0, T2); x.stroke() } for (let i = 0; i < 24; i++) { const t = i / 24 * T2, a = .24, b = i & 1 ? .33 : .40; x.beginPath(); x.moveTo(X + Math.cos(t) * p * a, Y + Math.sin(t) * p * a); x.lineTo(X + Math.cos(t) * p * b, Y + Math.sin(t) * p * b); x.stroke() } x.fillStyle = C('#1d6b52'); x.beginPath(); x.arc(X, Y, p * .065, 0, T2); x.fill() } }
  };
  function pareo(k, W = 900, H = 1080) { const a = lienzo(W, H), x = a.getContext('2d'); PAREO[k](x, W, H, azar(k.length * 13 + 5), c => c); trama(x, W, H, 8, azar(9), k === 'ibicenca' ? .5 : .9); /* dobladillo */ x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = W * .004; x.strokeRect(W * .014, W * .014, W * .972, H - W * .028); return { color: a, metal: null } }
  /* arena: relieve de pisadas y viento, una tesela de 4,6 m */
  function arena() {
    const N = 512, H = new Float32Array(N * N), G = new Float32Array(N * N), rn = azar(19), W = i => ((i % N) + N) % N;
    const ruido = (D, per, amp) => { const g = Float32Array.from({ length: per * per }, () => rn() - .5); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * per, v = y / N * per, i = u | 0, j = v | 0; let f = u - i, h = v - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); const a = g[j * per + i], b = g[j * per + (i + 1) % per], c = g[((j + 1) % per) * per + i], d = g[((j + 1) % per) * per + (i + 1) % per]; D[y * N + x] += amp * mix(mix(a, b, f), mix(c, d, f), h) } };
    ruido(H, 5, .55); ruido(H, 11, .40); ruido(H, 24, .24); ruido(H, 61, .10); ruido(G, 27, .5); ruido(G, 58, .35); ruido(G, 128, .18);
    const huella = (cx, cy, a, k) => { const c = Math.cos(a), s = Math.sin(a); for (let Y = -32; Y <= 32; Y++) for (let X = -32; X <= 32; X++) { const x = X * c + Y * s, y = -X * s + Y * c, e = Math.hypot(x / (8.4 + 2.2 * Math.sin((y + 6) * .09)), y / 19); if (e > 1.6) continue; H[W(Math.round(cy + Y)) * N + W(Math.round(cx + X))] += (-.62 * ss(1, .55, e) + .26 * ss(1.55, 1.12, e) * ss(.85, 1.1, e)) * k } };
    for (let i = 0; i < 30; i++) huella(rn() * N, rn() * N, rn() * 6.28, .5 + rn() * .5); for (let i = 0; i < 9; i++) huella(120 + (i % 2) * 24, i * 57, .08, 1); for (let i = 0; i < 9; i++) huella(i * 57, 360 + (i % 2) * 22, 1.5, .9);
    const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = clamp(H[i] * .32 + .6) * 255; d[i * 4 + 1] = clamp(G[i] * .7 + .5) * 255; d[i * 4 + 3] = 255 }
    return { n: N, d }
  }
  /* cal: relieve de brocha, lomos y desconchones */
  function cal() {
    const N = 512, A = new Float32Array(N * N), B = new Float32Array(N * N), rn = azar(41);
    const ruido = (D, px, py, amp, f = v => v) => { const g = Float32Array.from({ length: px * py }, () => rn()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * px, v = y / N * py, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); const q = g[j * px + i], r = g[j * px + (i + 1) % px], s = g[((j + 1) % py) * px + i], t = g[((j + 1) % py) * px + (i + 1) % px]; D[y * N + x] += amp * f(mix(mix(q, r, a), mix(s, t, a), b)) } }, lomo = v => 1 - Math.abs(v * 2 - 1);
    ruido(A, 3, 3, .9); ruido(A, 7, 6, .5); ruido(A, 13, 11, .32, lomo); ruido(A, 29, 23, .17, lomo); ruido(A, 61, 47, .10); ruido(A, 150, 130, .05); ruido(B, 9, 70, .5); ruido(B, 90, 16, .35); ruido(B, 200, 200, .5);
    for (let k = 0; k < 90; k++) { const cx = rn() * N, cy = rn() * N, a = rn() * 6.28, l = 20 + rn() * 70, w = 3 + rn() * 9; for (let s = -l; s < l; s += .7) for (let t = -w; t <= w; t += .8) { const x = ((cx + Math.cos(a) * s - Math.sin(a) * t + 3 * N) | 0) % N, y = ((cy + Math.sin(a) * s + Math.cos(a) * t + 3 * N) | 0) % N; A[y * N + x] += .010 * (1 - Math.abs(t) / w) * (1 - Math.abs(s) / l) } }
    const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = clamp(A[i] / 2.1) * 255; d[i * 4 + 1] = clamp(B[i] / 1.35) * 255; d[i * 4 + 3] = 255 }
    return { n: N, d }
  }
  /* sombra de palmera: hojas dibujadas una vez; el shader las mece */
  function palma() {
    let azarP = azar(12); const c = lienzo(1024, 1024), x = c.getContext('2d'), r = () => azarP(); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 1024); x.strokeStyle = '#000'; x.lineCap = 'round';
    const palma = (cx, cy, a, l, k) => { const P = []; for (let i = 0; i <= 60; i++) { const t = i / 60, b = a + k * t * t; P.push([cx + Math.cos(a + k * t * .55) * l * t, cy + Math.sin(a + k * t * .55) * l * t, b]) } x.lineWidth = 7; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); for (let i = 5; i < 60; i++) { const [px, py, b] = P[i], t = i / 60, h = l * .34 * Math.sin(Math.pow(t, .75) * 2.9) + 14; for (const s of [-1, 1]) { const q = b + s * (.95 - .5 * t) + (r() - .5) * .10; x.lineWidth = 6.4 * (1 - t * .5); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(q) * h * .6, py + Math.sin(q) * h * .6, px + Math.cos(q + s * .16) * h, py + Math.sin(q + s * .16) * h + h * .10); x.stroke() } } };
    for (const [a, b, ...e] of [[180, 60, .55, 620, .55], [200, 40, 1.15, 640, -.35], [150, 30, .12, 700, .75], [820, 900, -2.2, 560, -.6], [860, 930, -1.65, 600, .4], [900, 880, -2.75, 640, -.4]]) { const r0 = r; for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { const c0 = azar(a + b); azarP = c0; palma(a + dx, b + dy, ...e) } }
    return { color: c, metal: null }
  }
  return { arena, cal, palma, PAREO, pareo, PAL, CAMPO, CENEFA, teje, sari, retazos, brocado, alfombra, estera, buta, flor, cenefas, lienzo, azar, trama, soloMetal }
}
const Tejidos = tallerTejidos();

/* telar: los dibujos se hacen en otro hilo y llegan como mapas de bits; si el navegador no puede, aquí mismo */
const telar = (() => {
  let w = null, n = 0; const espera = new Map();
  try {
    if (typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(2, 2).getContext('2d')) throw 0;
    w = new Worker(URL.createObjectURL(new Blob([`const T=(${tallerTejidos})(); onmessage=async e=>{ const{i,f,a}=e.data; try{ const r=T[f](...a),o={},t=[]; if(r.d){ o.n=r.n; o.d=r.d; t.push(r.d.buffer) } else for(const k of ['color','metal']) if(r[k]){ o[k]=await createImageBitmap(r[k],{imageOrientation:'flipY',premultiplyAlpha:'none'}); t.push(o[k]) } postMessage({i,o},t) }catch(x){ postMessage({i,x:String(x)}) } }`], { type: 'text/javascript' })));
    w.onmessage = e => { const { i, o, x } = e.data, p = espera.get(i); espera.delete(i); x ? p.no(x) : p.si(o) }; w.onerror = () => { w = null; for (const p of espera.values()) p.no('hilo'); espera.clear() }
  } catch { w = null }
  const aqui = async (f, a) => { await new Promise(r => setTimeout(r)); return Tejidos[f](...a) };
  return async (f, ...a) => { if (!w) return aqui(f, a); try { return await new Promise((si, no) => { espera.set(++n, { si, no }); w.postMessage({ i: n, f, a }) }) } catch { return aqui(f, a) } }
})();

/* ═══════════════════════════════════════════════════════════════════
   TELAS — simulación de tejido.
   Cada paño es una red de partículas (XPBD con pasos pequeños) movida por el viento y por la mano;
   la gráfica la convierte en una superficie B-spline lisa, con sus pliegues, su brillo y la luz que la atraviesa.
   ═══════════════════════════════════════════════════════════════════ */
const PI = Math.PI;

class Tela {
  /* nx × ny partículas; donde(u,v) da la posición inicial; fijo(i,j) dice qué partículas están sujetas */
  constructor(o) {
    const { nx, ny, w, h, donde, fijo = () => false } = o; Object.assign(this, { nx, ny, w, h });
    this.masa = o.masa ?? .12; this.flexion = o.flexion ?? 6e-6; this.estira = o.estira ?? 2e-9; this.cizalla = o.cizalla ?? 4e-7; this.roce = o.roce ?? .35; this.aire = o.aire ?? 1; this.choca = o.choca || null; this.pasos = o.pasos ?? 8; this.grav = o.grav ?? 9.81;
    const N = this.N = nx * ny, p = this.p = new Float32Array(N * 3), W = this.W = new Float32Array(N).fill(1); this.q = new Float32Array(N * 3); this.n = new Float32Array(N * 3); this.f = new Float32Array(N * 3);
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) { const a = donde(i / (nx - 1), j / (ny - 1)); p[k * 3] = a[0]; p[k * 3 + 1] = a[1]; p[k * 3 + 2] = a[2]; if (fijo(i, j)) W[k] = 0 }
    this.q.set(p); this.ini = p.slice();
    const A = [], B = [], L = [], K = [], dx = w / (nx - 1), dy = h / (ny - 1), une = (a, b, l, k) => { A.push(a); B.push(b); L.push(l); K.push(k) }, id = (i, j) => j * nx + i;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i + 1 < nx) une(id(i, j), id(i + 1, j), dx, 0); if (j + 1 < ny) une(id(i, j), id(i, j + 1), dy, 0);
      if (i + 1 < nx && j + 1 < ny) { une(id(i, j), id(i + 1, j + 1), Math.hypot(dx, dy), 1); une(id(i + 1, j), id(i, j + 1), Math.hypot(dx, dy), 1) }
      if (i + 2 < nx) une(id(i, j), id(i + 2, j), dx * 2, 2); if (j + 2 < ny) une(id(i, j), id(i, j + 2), dy * 2, 2)
    }
    this.A = Int32Array.from(A, x => x * 3); this.B = Int32Array.from(B, x => x * 3); this.L = Float32Array.from(L); this.K = Uint8Array.from(K); this.M = A.length;
    this.tw = nx + 2; this.th = ny + 2; this.dat = new Float32Array(this.tw * this.th * 4); this.agarre = -1; this.t = 0; this.h0 = 0;
  }
  /* tirantes: ninguna partícula se aleja de su sujeción más de lo que mide la tela; evita que parezca de goma */
  ata() { const { nx, ny, w, h, W, N } = this, F = []; for (let i = 0; i < N; i++) if (!W[i]) F.push(i); if (!F.length) return this; this.tA = new Int32Array(N); this.tL = new Float32Array(N); const dx = w / (nx - 1), dy = h / (ny - 1); for (let i = 0; i < N; i++) { let m = 1e9, b = F[0]; for (const f of F) { const d = Math.hypot((i % nx - f % nx) * dx, ((i / nx | 0) - (f / nx | 0)) * dy); if (d < m) { m = d; b = f } } this.tA[i] = b * 3; this.tL[i] = m * 1.004 } return this }
  reinicia() { this.p.set(this.ini); this.q.set(this.ini); this.h0 = 0 }
  /* desplaza la tela entera sin darle velocidad */
  corre(x, y, z) { const { p, q } = this; for (let i = 0; i < p.length; i += 3) { p[i] += x; q[i] += x; p[i + 1] += y; q[i + 1] += y; p[i + 2] += z; q[i + 2] += z } }
  fija(i, j, v = true) { this.W[j * this.nx + i] = v ? 0 : 1 }
  mueve(k, x, y, z) { const p = this.p; p[k * 3] = x; p[k * 3 + 1] = y; p[k * 3 + 2] = z }
  normales() {
    const { nx, ny, p, n } = this;
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k += 3) {
      const l = (i ? k - 3 : k), r = (i < nx - 1 ? k + 3 : k), u = (j ? k - nx * 3 : k), d = (j < ny - 1 ? k + nx * 3 : k);
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, m = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); n[k] = x * m; n[k + 1] = y * m; n[k + 2] = z * m
    }
  }
  /* viento(x,y,z,t,salida) rellena el vector del aire en ese punto; mano: {x,y,z,r,vx,vy,vz} empuja como un puño que se mueve */
  paso(dt, t, viento, mano) {
    dt = Math.min(dt, 1 / 30); const S = Math.max(4, Math.round(this.pasos * Tela.ritmo)), h = dt / S, h2 = h * h, { p, q, W, f, n, A, B, L, K, M, N } = this, v = [0, 0, 0], cd = 1.35 * this.aire / this.masa, cf = .05 * this.aire / this.masa, g = this.grav;
    this.normales(); const inv = this.h0 ? 1 / this.h0 : 0;
    for (let k = 0, i = 0; i < N; i++, k += 3) {
      if (!W[i]) continue; viento(p[k], p[k + 1], p[k + 2], t, v);
      const rx = v[0] - (p[k] - q[k]) * inv, ry = v[1] - (p[k + 1] - q[k + 1]) * inv, rz = v[2] - (p[k + 2] - q[k + 2]) * inv, d = (rx * n[k] + ry * n[k + 1] + rz * n[k + 2]), s = d * Math.min(6, .6 + Math.abs(d) * .4) * cd * .5;
      f[k] = n[k] * s + rx * cf; f[k + 1] = n[k + 1] * s + ry * cf - g; f[k + 2] = n[k + 2] * s + rz * cf
    }
    const al = [this.estira / h2, this.cizalla / h2, this.flexion / h2], fr = Math.exp(-this.roce * h), rel = this.h0 ? h / this.h0 : 1, tope = (this.vmax ?? 9) ** 2 * h2;
    for (let s = 0; s < S; s++) {
      const c = s ? fr : fr * rel;
      for (let i = 0, k = 0; i < N; i++, k += 3) { if (!W[i]) { q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; continue }
        const x = p[k], y = p[k + 1], z = p[k + 2]; let a = (x - q[k]) * c + f[k] * h2, b = (y - q[k + 1]) * c + f[k + 1] * h2, e = (z - q[k + 2]) * c + f[k + 2] * h2; const m2 = a * a + b * b + e * e; if (m2 > tope) { const r = Math.sqrt(tope / m2); a *= r; b *= r; e *= r } p[k] = x + a; p[k + 1] = y + b; p[k + 2] = z + e; q[k] = x; q[k + 1] = y; q[k + 2] = z }
      if (mano) this.puno(mano, h);
      for (let m = 0; m < M; m++) { const e = m, a = A[e], b = B[e], wa = W[a / 3], wb = W[b / 3], w = wa + wb; if (!w) continue;
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], l2 = dx * dx + dy * dy + dz * dz, l = Math.sqrt(l2) || 1e-9, C = l - L[e]; const kk = K[e]; if (kk === 2 && C > 0) continue;
        const r = C / (w + al[kk]) / l; p[a] += dx * r * wa; p[a + 1] += dy * r * wa; p[a + 2] += dz * r * wa; p[b] -= dx * r * wb; p[b + 1] -= dy * r * wb; p[b + 2] -= dz * r * wb }
      if (this.tA) { const { tA, tL } = this; for (let i = 0, k = 0; i < N; i++, k += 3) { if (!W[i]) continue; const a = tA[i]; if (W[a / 3]) continue; const dx = p[k] - p[a], dy = p[k + 1] - p[a + 1], dz = p[k + 2] - p[a + 2], l2 = dx * dx + dy * dy + dz * dz, L0 = tL[i]; if (l2 > L0 * L0) { const s1 = L0 / Math.sqrt(l2); p[k] = p[a] + dx * s1; p[k + 1] = p[a + 1] + dy * s1; p[k + 2] = p[a + 2] + dz * s1 } } }
      if (this.choca) this.choca(p, q, W, N)
    }
    this.h0 = h; if (!(Math.abs(p[(N >> 1) * 3 + 1]) < 1e3)) this.reinicia()
  }
  puno(m, h) {
    const { p, q, W, N } = this, r = m.r;
    for (let i = 0, k = 0; i < N; i++, k += 3) { if (!W[i]) continue; const x = p[k] - m.x, y = p[k + 1] - m.y, z = p[k + 2] - m.z, d2 = x * x + y * y + z * z; if (d2 > r * r) continue; const d = Math.sqrt(d2) || 1e-6, c = (r - d) / d;
      p[k] += x * c; p[k + 1] += y * c; p[k + 2] += z * c; const fr = .22 * (1 - d / r) + .06; q[k] = mix(q[k], p[k] - m.vx * h, fr); q[k + 1] = mix(q[k + 1], p[k + 1] - m.vy * h, fr); q[k + 2] = mix(q[k + 2], p[k + 2] - m.vz * h, fr) }
  }
  /* textura con las posiciones, orlada con una fila extrapolada para que la B-spline llegue al borde */
  vuelca() {
    const { nx, ny, tw, th, p, dat } = this;
    for (let j = 0; j < ny; j++) for (let i = 0, k = j * nx * 3, o = ((j + 1) * tw + 1) * 4; i < nx; i++, k += 3, o += 4) { dat[o] = p[k]; dat[o + 1] = p[k + 1]; dat[o + 2] = p[k + 2] }
    const ex = (o, a, b) => { dat[o] = 2 * dat[a] - dat[b]; dat[o + 1] = 2 * dat[a + 1] - dat[b + 1]; dat[o + 2] = 2 * dat[a + 2] - dat[b + 2] };
    for (let j = 1; j <= ny; j++) { const r = j * tw * 4; ex(r, r + 4, r + 8); const e = r + (tw - 1) * 4; ex(e, e - 4, e - 8) }
    const R = tw * 4; for (let i = 0; i < tw; i++) { const o = i * 4; ex(o, o + R, o + R * 2); const e = (th - 1) * R + o; ex(e, e - R, e - R * 2) }
  }
}
Tela.ritmo = 1; /* baja en equipos justos de procesador: menos pasos por fotograma, tela algo más elástica */

/* brisa del mar: rachas que recorren la tela */
const brisa = (bx, by, bz, fuerza = 1) => (x, y, z, t, o) => {
  const a = .55 + .45 * Math.sin(x * 1.7 - t * 1.9 + Math.sin(t * .37) * 2.1) * Math.sin(t * .53 + z * .8 + y * .6), b = Math.sin(x * 4.1 + y * 2.3 - t * 4.3), c = Math.sin(y * 3.7 - x * 1.3 - t * 3.1 + z * 2.);
  const k = fuerza * (.35 + 1.1 * a * a); o[0] = bx * k + .35 * c * k; o[1] = by * k + .22 * b * k; o[2] = bz * k + .55 * b * c * k + .3 * c * k
};

/* ── superficie: el vértice evalúa la B-spline sobre la textura de posiciones ── */
const GL_TELA = /* glsl */`
  uniform highp sampler2D tPos; uniform vec2 uN;
  vec3 cp(ivec2 c){ return texelFetch(tPos,c,0).xyz; }
  void tela(vec2 st, out vec3 P, out vec3 Tu, out vec3 Tv){
    vec2 s=clamp(st,0.,1.)*(uN-1.); vec2 i=min(floor(s),uN-2.); vec2 f=s-i; ivec2 b=ivec2(i);
    vec4 fx=vec4(1.,f.x,f.x*f.x,f.x*f.x*f.x), fy=vec4(1.,f.y,f.y*f.y,f.y*f.y*f.y);
    vec4 wx=vec4(1.-3.*fx.y+3.*fx.z-fx.w,4.-6.*fx.z+3.*fx.w,1.+3.*fx.y+3.*fx.z-3.*fx.w,fx.w)/6., wy=vec4(1.-3.*fy.y+3.*fy.z-fy.w,4.-6.*fy.z+3.*fy.w,1.+3.*fy.y+3.*fy.z-3.*fy.w,fy.w)/6.;
    vec4 dx=vec4(-1.+2.*fx.y-fx.z,-4.*fx.y+3.*fx.z,1.+2.*fx.y-3.*fx.z,fx.z)*.5, dy=vec4(-1.+2.*fy.y-fy.z,-4.*fy.y+3.*fy.z,1.+2.*fy.y-3.*fy.z,fy.z)*.5;
    P=vec3(0.); Tu=vec3(0.); Tv=vec3(0.);
    for(int j=0;j<4;j++){ vec3 r=vec3(0.),d=vec3(0.); for(int k=0;k<4;k++){ vec3 c=cp(b+ivec2(k,j)); r+=c*wx[k]; d+=c*dx[k]; } P+=r*wy[j]; Tu+=d*wy[j]; Tv+=r*dy[j]; }
  }`;

/* ═══════════════════════════════════════════════════════════════════
   ESCENARIO — un solo motor para las escenas de tela (el primer puesto y la pared encalada).
   Luz: un sol, el cielo de ese instante y sombras que la seda tiñe de su color.
   ═══════════════════════════════════════════════════════════════════ */
/* el mismo cielo del shader, en JavaScript, para saber qué luz llega de cada lado */
const cieloJS = (() => {
  const lin1 = v => { v = v * (1 + v * .18) / (1 + v * .42); v = Math.pow(Math.max(v, 0), .93); const y = Math.min(Math.pow(v, 2.2), .97), a = 2.43 * y - 2.51, b = .59 * y - .03, k = .14 * y; return (-b - Math.sqrt(Math.max(b * b - 4 * a * k, 0))) / (2 * a) / .70 };
  const m3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], E = Math.exp;
  return (az, al, S, L) => {
    const a = Math.max(al, 0), s = S[1], d = (az - S[0]) / 34, g = E(-d * d);
    const dia = m3([.80, .84, .84], [.25, .43, .62], 1 - E(-a / 17)), oro = m3(m3([.76, .66, .60], [1.02, .66, .34], g), m3([.34, .43, .55], [.50, .52, .56], g), 1 - E(-a / mix(8, 13, g))), ros = m3(m3([.42, .36, .42], [.93, .42, .22], g), m3([.10, .14, .26], [.16, .18, .31], g), 1 - E(-a / mix(6, 8.5, g))), noc = m3([.050, .066, .105], [.013, .019, .042], 1 - E(-a / 15));
    let c = m3(oro, dia, ss(4, 17, s)); c = m3(ros, c, ss(-4.5, 3, s)); c = m3(noc, c, ss(-14, -4, s)); return c.map(lin1)
  }
})();

const GL_COMUN = /* glsl */`
  precision highp float; precision highp int;
  uniform vec3 uCam,uSol,uSolC,uAmbA,uAmbB,uAmbS,uS,uLo; uniform vec4 uL,uSk,uLam; uniform float uT,uAzC,uEsc; uniform highp sampler2D tSd; uniform sampler2D tSc,tI,tIc; uniform mat4 uMS;`;
const GL_LUZ = /* glsl */`
  vec3 atono(vec3 y){ y=min(pow(max(y,0.),vec3(2.2)),vec3(.97)); vec3 a=2.43*y-2.51,b=.59*y-.03,k=.14*y; return (-b-sqrt(max(b*b-4.*a*k,0.)))/(2.*a)/.70; }
  vec3 lin(vec3 c){ c=max(c,0.); c=c*(1.+c*.18)/(1.+c*.42); return atono(pow(c,vec3(.93))); }
  float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
  float az21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  vec2 disco(float i,float n,float a){ float r=sqrt((i+.5)/n),t=i*2.39996+a; return r*vec2(cos(t),sin(t)); }
  vec3 sombra(vec3 P,vec3 N){ vec3 s=(uMS*vec4(P+N*.012,1.)).xyz; if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.) return vec3(1.);
    float a=ign(gl_FragCoord.xy)*6.2832,z=s.z-uSk.w,bl=0.,nb=0.; for(int i=0;i<BUSCA;i++){ float d=texture(tSd,s.xy+disco(float(i),float(BUSCA),a)*uSk.y*5.).r; if(d<z){ bl+=d; nb+=1.; } }
    if(nb<.5) return vec3(1.); float r=clamp((z-bl/nb)*uSk.z,uSk.y,uSk.y*16.); vec3 c=vec3(0.); for(int i=0;i<TOMAS;i++){ vec2 q=s.xy+disco(float(i),float(TOMAS),a+1.7)*r; c+=texture(tSd,q).r<z?texture(tSc,q).rgb:vec3(1.); } return c/float(TOMAS); }
  vec3 cieloL(vec3 d){ return lin(cielo(uAzC+degrees(atan(d.x,-d.z)),degrees(asin(clamp(d.y,-1.,1.))))); }
  vec3 amb(vec3 n){ vec3 a=mix(uAmbB,uAmbA,smoothstep(-.7,.8,n.y)); vec2 h=normalize(uSol.xz); return a+uAmbS*pow(max(dot(n,normalize(vec3(h.x,.18,h.y)))*.5+.5,0.),3.); }
  vec3 lampara(vec3 P,vec3 n,float en){ if(uLam.w<=0.) return vec3(0.); vec3 l=uLam.xyz-P; float d2=dot(l,l); l/=sqrt(d2); return vec3(1.,.52,.20)*uLam.w*(max(dot(n,l),0.)+en*max(-dot(n,l),0.))/(.12+d2); }
  float ggx(float nh,float r){ float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(3.14159*d*d); }
  float gEsp=1.; /* cuánto brilla lo que no es metal: el papel, casi nada */
  /* superficie corriente: difusa, brillo y ambiente */
  vec3 ilumina(vec3 P,vec3 N,vec3 V,vec3 c,float rug,float met,vec3 so,float ao){ float nl=max(dot(N,uSol),0.),nv=max(dot(N,V),.03); vec3 H=normalize(uSol+V); float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.); vec3 f0=mix(vec3(.04*gEsp),c,met),F=f0+(1.-f0)*pow(1.-vh,5.); float k=(rug+1.)*(rug+1.)/8.,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
    vec3 o=(c*(1.-met)*.3183*3.14159*nl+F*ggx(nh,rug)*G*nl*3.14159)*uSolC*so; vec3 R=reflect(-V,N); vec3 Fa=f0+(max(vec3(1.-rug)*gEsp,f0)-f0)*pow(1.-nv,5.); vec3 er=mix(cieloL(normalize(vec3(R.x,abs(R.y)+.02,R.z))),amb(R),clamp(rug*1.25,0.,1.)); if(R.y<0.) er=mix(er,uAmbB,smoothstep(0.,-.35,R.y));
    return o+(c*(1.-met)*(amb(N)+lampara(P,N,0.))+er*Fa)*ao; }`;
const GL_TONO = /* glsl */`vec3 tono(vec3 c){ c=max(c,0.)*.70; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;

class Escenario {
  constructor(THREE, lienzo, { movil = false } = {}) {
    this.T = THREE; this.movil = movil; const R = this.R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: 'high-performance' });
    R.autoClear = false; R.debug.checkShaderErrors = /[?&]manual\b/.test(location.search); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; this.lienzo = lienzo; this.def = { BUSCA: movil ? 4 : 7, TOMAS: movil ? 8 : 16 };
    const n = movil ? 1024 : 2048, V3 = (...a) => new THREE.Vector3(...a);
    this.sRT = new THREE.WebGLRenderTarget(n, n, { depthTexture: new THREE.DepthTexture(n, n, THREE.UnsignedIntType), generateMipmaps: false, minFilter: THREE.LinearFilter }); this.sCam = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 60); this.sCam.layers.set(1);
    this.blanco = this.liso(255, 255, 255); this.negro = this.liso(0, 0, 0);
    this.U = { uCam: { value: V3() }, uSol: { value: V3(0, 1, 0) }, uSolC: { value: V3(1, 1, 1) }, uAmbA: { value: V3() }, uAmbB: { value: V3() }, uAmbS: { value: V3() }, uS: { value: V3() }, uLo: { value: V3(2, 1, .03) }, uL: { value: new THREE.Vector4(0, -20, 0, 0) }, uSk: { value: new THREE.Vector4() }, uLam: { value: new THREE.Vector4(0, 2, 0, 0) }, uT: { value: 0 }, uAzC: { value: 222 }, uEsc: { value: 1 }, tSd: { value: this.sRT.depthTexture }, tSc: { value: this.sRT.texture }, uMS: { value: new THREE.Matrix4() }, tI: { value: this.negro }, tIc: { value: this.negro } };
    const hf = { type: THREE.HalfFloatType, generateMipmaps: false, depthBuffer: false }; this.rt = new THREE.WebGLRenderTarget(4, 4, { ...hf, depthBuffer: true, samples: movil ? 2 : 4 }); this.nb = movil ? 4 : 5; this.bl = Array.from({ length: this.nb }, () => new THREE.WebGLRenderTarget(4, 4, hf));
    this.eP = new THREE.Scene(); this.cP = new THREE.Camera(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.eP.add(this.q);
    const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', mp = (u, f) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: vs, fragmentShader: 'precision highp float; varying vec2 v; ' + f });
    this.mBaja = mp({ t: { value: null }, d: { value: new THREE.Vector2() }, u: { value: 0 } }, 'uniform sampler2D t; uniform vec2 d; uniform float u; vec3 k(vec2 o){ vec3 c=min(texture2D(t,v+o*d).rgb,vec3(14.)); if(u>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(u,u*2.6,l); } return c; } void main(){ gl_FragColor=vec4(k(vec2(0.))*.25+(k(vec2(-1.,-1.))+k(vec2(1.,-1.))+k(vec2(-1.,1.))+k(vec2(1.,1.)))*.125+(k(vec2(0.,-1.6))+k(vec2(0.,1.6))+k(vec2(-1.6,0.))+k(vec2(1.6,0.)))*.0625,1.); }');
    this.mSube = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 d; uniform float k; void main(){ vec3 c=texture2D(t,v).rgb*4.; for(int i=0;i<4;i++){ vec2 a=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.); c+=texture2D(t,v+a*d).rgb+texture2D(t,v+(i<2?vec2(a.y,0.):vec2(0.,a.y))*d*1.4).rgb*2.; } gl_FragColor=vec4(c/16.*k,1.); }' });
    this.mFin = mp({ t: { value: this.rt.texture }, b: { value: this.bl[0].texture }, uB: { value: .10 }, uX: { value: 1 }, uT: this.U.uT, uAs: { value: 1 }, uFoto: { value: 0 }, uCaja: { value: new THREE.Vector4(.5, .5, .4, .4) }, uGiro: { value: 0 }, uFla: { value: 0 }, uFon: { value: V3(.05, .035, .028) }, uAp: { value: 1 }, uFun: { value: 0 }, uFunC: { value: V3(.188, .133, .106) }, uSom: { value: new THREE.Vector4() }, uNi: { value: V3() } }, GL_TONO + /* glsl */`uniform sampler2D t,b; uniform float uB,uX,uT,uAs,uFoto,uGiro,uFla,uAp,uFun; uniform vec4 uCaja,uSom; uniform vec3 uFon,uFunC,uNi; float az(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      vec3 esc(vec2 u,float k){ vec3 c=texture2D(t,u).rgb; /* a menos resolución, un punto de nitidez: la letra de la pared tiene que leerse */ if(uNi.z>0.){ vec3 e=texture2D(t,u+vec2(uNi.x,0.)).rgb,w=texture2D(t,u-vec2(uNi.x,0.)).rgb,n=texture2D(t,u+vec2(0.,uNi.y)).rgb,s=texture2D(t,u-vec2(0.,uNi.y)).rgb; vec3 mi=min(c,min(min(e,w),min(n,s))),ma=max(c,max(max(e,w),max(n,s))); c=clamp(c+(c-(e+w+n+s)*.25)*uNi.z,mi*.82,ma*1.12); } c+=texture2D(b,u).rgb*uB; vec2 r=(u-.5)*vec2(1.,.9); vec3 qs=uSom.xyz*vec3(smoothstep(.60,.06,v.x),smoothstep(.40,.80,v.x),smoothstep(.56,.10,v.y)); qs.xy*=mix(.16,1.,smoothstep(1.,.68,v.y)); /* arriba no hay letra: que el sol brille */ float so=(1.-qs.x)*(1.-qs.y)*(1.-qs.z); /* debajo del texto, los brillos no pasan de ahí */ c=tono(c*uX*so*(1.-dot(r,r)*mix(.85,1.3,k))); c*=1.-.72*max(qs.x,max(qs.y,qs.z))*smoothstep(.22,.92,max(c.r,max(c.g,c.b))); if(k>0.){ float l=dot(c,vec3(.3,.55,.15)); vec3 d=mix(vec3(l),c,.80); d=mix(vec3(.17,.115,.10),vec3(.985,.93,.80),d); d*=mix(vec3(1.),vec3(1.05,.985,.90),k); c=mix(c,d,k); } return c; }
      void main(){ vec3 c; if(uFoto<=0.){ c=esc(v,0.); } else {
          /* la escena se queda quieta y se convierte en una copia en papel, con su margen blanco */
          float k=uFoto; vec2 q=(v-mix(vec2(.5),uCaja.xy,k))*vec2(uAs,1.); float a=uGiro*k; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; vec2 m=mix(vec2(uAs,1.)*.5,uCaja.zw,k); vec2 d=abs(q)-m; float px=fwidth(q.y); float mar=.020*k; float r=.010; float dd=length(max(d+r,0.))+min(max(d.x+r,d.y+r),0.)-r;
          vec2 di=abs(q)-(m-mar); float den=max(di.x,di.y); vec2 u=q/(m-mar)*.5; float as2=(m.x-mar)/(m.y-mar); vec2 cu=as2>uAs?vec2(1.,uAs/as2):vec2(as2/uAs,1.); u=u*mix(vec2(1.),cu,1.)+.5; vec3 f=esc(clamp(u,0.,1.),k); vec3 pap=vec3(.955,.935,.885)-.018*az(floor(q*900.)); f=mix(pap,f,smoothstep(px,-px,den)*1.); f*=1.-.10*smoothstep(.006,0.,abs(den))*k;
          vec3 fo=uFon; vec2 qs=q-vec2(.012,-.020)*k; vec2 ds=abs(qs)-m; float so=length(max(ds,0.))+min(max(ds.x,ds.y),0.); fo*=1.-.62*smoothstep(.055,-.01,so)*k; c=mix(fo,f,smoothstep(px,-px,dd)); }
        c=mix(c,vec3(1.,.985,.95),uFla); c=mix(c,uFunC,uFun); c*=uAp; c+=(az(gl_FragCoord.xy+fract(uT*7.)*53.)-.5)*.020; gl_FragColor=vec4(c,1.); }`);
    this.calidad = 1; this.w = this.h = 1
  }
  liso(r, g, b) { const t = new this.T.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t }
  textura(c, { srgb = true, rep = false, mips = true, ani = 8 } = {}) { const T = this.T, t = new T.Texture(c); if (typeof ImageBitmap !== 'undefined' && c instanceof ImageBitmap) t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.generateMipmaps = mips; t.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = Math.min(ani, this.R.capabilities.getMaxAnisotropy()); t.wrapS = t.wrapT = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.needsUpdate = true; return t }
  datos({ n, d }) { const T = this.T, t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t }
  /* material: `vert` puede mover el vértice (P, N, vUv); `frag` rellena c, rug, met, n, ao */
  mate({ vert = '', cab = '', frag = '', luz = '', u = {}, lados = true, sombra = true, tras = 'vec3(0.)', attr = '', trans = false, extra = {}, corta = '' }) {
    const T = this.T, U = { ...this.U, ...u }, ds = lados ? T.DoubleSide : T.FrontSide;
    const v = `${GL_COMUN} ${attr} varying vec3 vP,vN,vTu,vTv; varying vec2 vUv; ${cab} void main(){ vec3 P=position,N=normal,Tu=vec3(1.,0.,0.),Tv=vec3(0.,1.,0.); vUv=uv; ${vert} vec4 w=modelMatrix*vec4(P,1.); mat3 M=mat3(modelMatrix); vP=w.xyz; vN=M*N; vTu=M*Tu; vTv=M*Tv; gl_Position=projectionMatrix*viewMatrix*w; }`;
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, defines: this.def, uniforms: U, side: ds, transparent: trans, vertexShader: v.replace(/varying/g, 'out').replace(/attribute/g, 'in'), fragmentShader: (`${GL_COMUN} varying vec3 vP,vN,vTu,vTv; varying vec2 vUv; ${cab} ` + GL_CIELO + GL_LUZ + ` out vec4 sal; void main(){ vec3 V=normalize(uCam-vP),n=normalize(vN),c=vec3(.5); float rug=.8,met=0.,ao=1.,alfa=1.; bool cara=dot(n,V)>0.; if(!cara) n=-n; vec3 ng=n; ${corta} ${frag} ${luz || 'vec3 so=sombra(vP,ng); vec3 o=ilumina(vP,n,V,c,rug,met,so,ao);'} sal=vec4(o,alfa); }`).replace(/varying/g, 'in'), ...extra });
    const s = sombra ? new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, side: ds, vertexShader: v.replace(/varying/g, 'out').replace(/attribute/g, 'in'), fragmentShader: (`${GL_COMUN} varying vec3 vP,vN,vTu,vTv; varying vec2 vUv; ${cab} out vec4 sal; void main(){ ${corta} vec3 tr=${tras}; sal=vec4(tr,1.); }`).replace(/varying/g, 'in') }) : null;
    return { m, s }
  }
  pon(esc, geo, mt, { sombra = true, orden = 0 } = {}) { const o = new this.T.Mesh(geo, mt.m); o.frustumCulled = false; o.renderOrder = orden; if (mt.s && sombra) { o.layers.enable(1); o.userData.s = mt.s; (esc.userData.som ||= []).push(o) } esc.add(o); return o }
  /* tela: malla fina que sigue a la simulación */
  paño(esc, tela, { color, metal, ancho, alto, brillo = .5, pasaLuz = .5, u = {}, corta = '', frag = '', malla = [64, 96], orden = 0, vuelta = 1 }) {
    const T = this.T, t = new T.DataTexture(tela.dat, tela.tw, tela.th, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; const [mx, my] = malla, g = new T.PlaneGeometry(1, 1, mx, my);
    const mt = this.mate({ u: { tPos: { value: t }, uN: { value: new T.Vector2(tela.nx, tela.ny) }, tC: { value: color }, tM: { value: metal || this.negro }, uBr: { value: brillo }, uPl: { value: pasaLuz }, uTam: { value: new T.Vector2(tela.w, tela.h) }, uVu: { value: vuelta }, ...u }, cab: 'uniform sampler2D tC,tM; uniform float uBr,uPl,uVu; uniform vec2 uTam;', corta,
      attr: GL_TELA, vert: 'vec3 a,b; vec2 st=vec2(uv.x,1.-uv.y); tela(st,P,a,b); Tu=normalize(a); Tv=normalize(b); N=normalize(cross(Tv,Tu))*uVu;',
      frag: /* glsl */`c=texture(tC,vUv).rgb; float me=texture(tM,vUv).r; vec3 tu=normalize(vTu),tv=normalize(vTv); float L=distance(uCam,vP),hi=1.-smoothstep(1.5,7.,L); vec2 g=vUv*uTam; float tr1=sin(g.x*1900.)*.5+.5,tr2=sin(g.y*1700.)*.5+.5; float gr=az21(floor(g*vec2(260.,900.))),ge=az21(floor(g*vec2(900.,260.))+7.); n=normalize(n+(tu*(gr-.5)+tv*(ge-.5))*.10*hi); ${frag}`,
      luz: /* glsl */`vec3 so=sombra(vP,ng*sign(dot(ng,uSol))); float nl=dot(n,uSol); vec3 H=normalize(uSol+V); float th=dot(tu,H),tw=dot(tv,H); float an=pow(max(1.-th*th,0.),mix(18.,70.,uBr))*.55+pow(max(1.-tw*tw,0.),mix(10.,34.,uBr))*.45; float nv=max(dot(n,V),0.),bor=pow(1.-nv,3.);
        vec3 cs=mix(c,c*c,.45)*1.18; vec3 o=c*max(nl,0.)*uSolC*so; o+=cs*pow(max(-nl,0.),.75)*uPl*1.7*uSolC*so; o+=(c*.35+.10)*an*max(nl*.8+.2,0.)*uBr*uSolC*so*.75; vec3 aD=amb(n),aA=amb(-n); o+=c*aD*.86+cs*aA*uPl*.85+c*lampara(vP,n,.6); o+=mix(c,vec3(.8),.4)*bor*(aD+aA)*.16*uBr;
        if(me>.01){ vec3 mo=mix(vec3(.93,.63,.28),c*1.25,.35); vec3 nm=normalize(n+(vec3(gr,ge,gr*ge)-.5)*.42); vec3 Rm=reflect(-V,nm); float nh=max(dot(nm,H),0.); vec3 m=mo*(ggx(nh,.30)*max(dot(nm,uSol),0.)*uSolC*so*1.1+mix(amb(Rm),cieloL(normalize(vec3(Rm.x,abs(Rm.y)+.03,Rm.z))),.55)*1.15+max(nl,0.)*uSolC*so*.28)+mo*.35*pow(max(-nl,0.),1.)*uPl*uSolC*so*.6; m+=mo*step(.985,gr*ge*1.6)*pow(max(dot(nm,H),0.),12.)*uSolC*so*2.*hi; o=mix(o,m,me*.86); }`,
      tras: 'pow(texture(tC,vUv).rgb,vec3(1.7))*uPl*1.25*(1.-texture(tM,vUv).r*.7)' });
    const o = this.pon(esc, g, mt, { orden }); o.userData.tela = tela; o.userData.tex = t; tela.vuelca(); t.needsUpdate = true; return o
  }
  /* sol en azimut y altura; la luz del ambiente sale del propio cielo */
  sol(az, alt, { fuerza = 1, centro = [0, 1, 0], radio = 4, azC = 222 } = {}) {
    const U = this.U, r = PI / 180, d = (az - azC) * r, a = alt * r, T = this.T; U.uAzC.value = azC; U.uS.value.set(az, alt, 0); const s = U.uSol.value.set(Math.sin(d) * Math.cos(a), Math.sin(a), -Math.cos(d) * Math.cos(a)).normalize();
    const S = [az, alt], k = ss(-1.2, 5, alt), cal = ss(0, 24, alt); U.uSolC.value.set(mix(3.7, 3.5, cal), mix(2.0, 3.15, cal), mix(.92, 2.7, cal)).multiplyScalar(k * fuerza);
    const cen = cieloJS(az + 90, 60, S), h1 = cieloJS(az + 180, 12, S), h2 = cieloJS(az, 7, S), h3 = cieloJS(az + 90, 12, S); U.uAmbA.value.set(...cen.map((v, i) => v * .55 + h1[i] * .25 + h3[i] * .3)); const sue = [.60, .46, .31]; U.uAmbB.value.set(...cen.map((v, i) => (v * .5 + h3[i] * .35 + U.uSolC.value.getComponent(i) * Math.max(Math.sin(a), 0) * .30) * sue[i])); U.uAmbS.value.set(...h2.map(v => v * .85));
    const c = this.sCam, C = new T.Vector3(...centro); c.left = -radio; c.right = radio; c.top = radio; c.bottom = -radio; c.near = .1; c.far = radio * 2 + 34; c.position.copy(C).addScaledVector(s, radio + 3); c.up.set(0, 1, 0); c.lookAt(C); c.updateProjectionMatrix(); c.updateMatrixWorld(); const m = U.uMS.value; m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const tx = 1 / this.sRT.width; U.uSk.value.set(tx, tx * 1.1, (c.far - c.near) * .022 / (radio * 2), .012 / (c.far - c.near))
  }
  talla(w, h, dpr) { if (w === this.w && h === this.h && dpr === this.dpr) return; Object.assign(this, { w, h, dpr }); const R = this.R; R.setPixelRatio(dpr); R.setSize(w, h, false); this.ajusta() }
  ajusta() { const q = this.calidad, W = Math.max(2, Math.round(this.w * this.dpr * q)), H = Math.max(2, Math.round(this.h * this.dpr * q)); if (W === this.rt.width && H === this.rt.height) return; this.rt.setSize(W, H); this.bl.forEach((b, i) => b.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); this.mFin.uniforms.uAs.value = this.w / this.h; this.mFin.uniforms.uNi.value.set(1 / W, 1 / H, q < .97 ? clamp((1 - q) * 3.2, .3, 1.5) : 0) }
  /* fuera de pantalla no hace falta guardar los lienzos intermedios: son la mayor parte de la memoria */
  suelta() { this.rt.setSize(4, 4); this.bl.forEach(b => b.setSize(4, 4)) }
  /* una escena que queda lejos devuelve también sus texturas; `sube` las repone antes de volver a verla */
  texturas(esc) { const v = new Set(), U = this.U; esc.traverse(o => { for (const m of [o.material, o.userData.s]) for (const u of Object.values(m?.uniforms || {})) { const t = u.value; if (t?.isTexture && !t.isRenderTargetTexture && t !== this.sRT.depthTexture && t !== U.tI.value && t !== U.tIc.value) v.add(t) } }); return v }
  deja(esc) { for (const t of this.texturas(esc)) t.dispose() }
  async sube(esc) { for (const t of this.texturas(esc)) if (t.image) { this.R.initTexture(t); await new Promise(r => setTimeout(r)) } }
  /* compila y sube todo antes de que se vea, repartido para no trabar la página */
  async calienta(esc, cam) {
    const R = this.R, L = esc.userData.som || [], oc = []; esc.traverse(o => { if (!o.visible) { oc.push(o); o.visible = true } }); const cede = () => new Promise(r => setTimeout(r));
    try { await R.compileAsync(esc, cam); for (const o of L) { o.userData.m = o.material; o.material = o.userData.s } await R.compileAsync(esc, this.sCam) } catch { } for (const o of L) if (o.material === o.userData.s) o.material = o.userData.m;
    try { for (const m of [this.mBaja, this.mSube, this.mFin]) { this.q.material = m; await R.compileAsync(this.eP, this.cP) } } catch { }
    const v = new Set(); for (const o of esc.children) for (const u of Object.values(o.material?.uniforms || {})) { const t = u.value; if (t?.isTexture && !t.isRenderTargetTexture && t !== this.sRT.depthTexture && !v.has(t)) { v.add(t); if (t.image) { R.initTexture(t); await cede() } } } for (const o of oc) o.visible = false
  }
  pasa(m, a) { this.q.material = m; this.R.setRenderTarget(a); this.R.render(this.eP, this.cP) }
  pinta(esc, cam, { sombras = true, umbral = .9 } = {}) {
    const R = this.R; this.U.uCam.value.setFromMatrixPosition(cam.matrixWorld); { const a = this.U.tIc.value.image?.width || 4096, b = this.U.tI.value.image?.width || 2048; this.U.uLo.value.fromArray(APP.detalle([], cam.fov / this.rt.height, a, b)) } const L = esc.userData.som || [];
    for (const o of esc.children) if (o.userData.tex && o.visible) { o.userData.tela.vuelca(); o.userData.tex.needsUpdate = true }
    if (sombras) { for (const o of L) { o.userData.m = o.material; o.material = o.userData.s } R.setRenderTarget(this.sRT); R.setClearColor(0xffffff, 1); R.clear(); R.render(esc, this.sCam); for (const o of L) o.material = o.userData.m }
    R.setRenderTarget(this.rt); R.setClearColor(0, 1); R.clear(); R.render(esc, cam);
    let a = this.rt; const B = this.mBaja.uniforms; this.bl.forEach((b, i) => { B.t.value = a.texture; B.d.value.set(1 / a.width, 1 / a.height); B.u.value = i ? 0 : umbral; this.pasa(this.mBaja, b); a = b }); const S = this.mSube.uniforms; for (let i = this.nb - 1; i > 0; i--) { S.t.value = this.bl[i].texture; S.d.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); S.k.value = 1; this.pasa(this.mSube, this.bl[i - 1]) }
    this.pasa(this.mFin, null)
  }
}

/* ═══════════════════════════════════════════════════════════════════
   EL PRIMER PUESTO — recreación en 3D del relato publicado por la boutique.
   Ejes: x derecha, y arriba, z hacia la cámara. Al fondo, el horizonte real: Es Vedrà a 220,6°.
   ═══════════════════════════════════════════════════════════════════ */
const GL_FONDO = /* glsl */`
  uniform sampler2D tAr; uniform float uCosta,uHum; uniform mat4 uInv;
  vec3 todo(vec3 d,float sol){ float az=uAzC+degrees(atan(d.x,-d.z)),al=degrees(asin(clamp(d.y,-1.,1.))); vec3 c=lin(nubes(cielo(az,al),az,al));
    float es=smoothstep(-4.,-9.,uS.y); if(es>0.&&al>0.){ vec2 g=vec2(az,al)*3.4,i=floor(g); float r=h1(i); vec2 f=fract(g)-.5-(vec2(h1(i+3.),h1(i+9.))-.5)*.7; c+=vec3(.9,.88,.8)*smoothstep(.10,.0,length(f))*step(.80,r)*pow(fract(r*57.),3.)*es*(.7+.3*sin(uT*(1.+r*3.)+r*40.))*smoothstep(.5,6.,al)*2.; }
    float rs=length(vec2((az-uS.x)*cos(radians(al)),al-uS.y)); c+=vec3(1.,.55,.20)*(exp(-rs*rs*.9)*2.2+exp(-rs*.55)*.55)*smoothstep(-2.,2.,uS.y)*sol; c=mix(c,vec3(38.,24.,11.),smoothstep(.36,.27,rs)*sol);
    vec4 t=tierra(az,al); if(t.a>.01) c=mix(c,lin(pinta(t,az,al)),smoothstep(.12,.88,t.a)); return c; }
  vec3 refleja(vec3 R,float ab){ float az=uAzC+degrees(atan(R.x,-R.z)),al=degrees(asin(clamp(R.y,-1.,1.))); vec3 c=lin(cielo(az,al)); float rs=length(vec2((az-uS.x),al-uS.y)*vec2(1.,.6)); c+=vec3(1.,.55,.20)*exp(-rs*.42)*.5*smoothstep(-2.,2.,uS.y);
    vec3 s=vec3(0.); float w=0.; for(int i=0;i<5;i++){ float k=(float(i)+ign(gl_FragCoord.xy+floor(fract(uT*3.)*8.)*5.))/5.; float a=al*.55+ab*k*k; vec4 t=tierra(az+(k-.5)*ab*.12,a); float q=smoothstep(.3,.7,t.a); if(q>0.) s+=pinta(t,az,a)*q; w+=q; } if(w>0.) c=mix(c,lin(s/w)*1.05,w/5.); return c; }
  vec2 ola(vec2 p,float L){ vec2 g=vec2(0.); vec3 F=vec3(.55,1.7,5.1); for(int i=0;i<3;i++){ float f=F[i]; float k=1./(1.+pow(L*f*.022,2.)); if(k<.02) continue; vec2 w=vec2(.13,.9)*uT*(.55+.22*float(i)); vec2 q=vec2(p.x*.62,p.y)*f+w*(i==1?vec2(-1.4,1.):vec2(1.)); float a=vn(q),e=.22; g+=vec2(vn(q+vec2(e,0.))-a,vn(q+vec2(0.,e))-a)/e*k*(i==0?.10:i==1?.13:.085); } return g; }
  float altoAr(vec2 p){ return texture(tAr,p/4.6).r+.30*texture(tAr,mat2(.8,.6,-.6,.8)*p/3.1+.3).g+.16*texture(tAr,mat2(.6,-.8,.8,.6)*p/.83).g; }`;

async function creaPuesto(E, { movil = false } = {}) {
  const T = E.T, esc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200), U = E.U, V3 = (x, y, z) => new T.Vector3(x, y, z), telas = [], mover = [], espera = () => new Promise(r => setTimeout(r));
  const todos = async o => { const k = Object.keys(o), v = await Promise.all(Object.values(o)); return Object.fromEntries(k.map((x, i) => [x, v[i]])) };

  const tAr = E.datos(await telar('arena'));
  const uF = { tAr: { value: tAr }, uCosta: { value: -5.2 }, uHum: { value: 1 }, uInv: { value: new T.Matrix4() } };
  const mF = new T.ShaderMaterial({ glslVersion: T.GLSL3, defines: E.def, uniforms: { ...U, ...uF }, depthTest: false, depthWrite: false, vertexShader: 'out vec2 vQ; void main(){ vQ=position.xy; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: GL_COMUN + GL_CIELO + GL_LUZ + GL_FONDO + /* glsl */`in vec2 vQ; out vec4 sal;
      void main(){ vec4 h=uInv*vec4(vQ,1.,1.); vec3 d=normalize(h.xyz/h.w-uCam); vec3 c;
        if(d.y>=-.0004){ c=todo(d,1.); }
        else { float t=-uCam.y/d.y; vec3 P=uCam+d*t; vec3 V=-d; float vaiv=sin(uT*.42+sin(P.x*.21)*1.3)*.32+sin(uT*.23+P.x*.11)*.22; float n0=vn(vec2(P.x*.8,uT*.12))*.5+vn(vec2(P.x*2.3,uT*.2+4.))*.22; float s=P.z-(uCosta+vaiv+n0-.3);
          if(s>0.){ /* arena */
            float px=t/900.; float L=t; vec2 p=P.xz; float e=.018+px*2.; float a0=altoAr(p); vec2 g=vec2(altoAr(p+vec2(e,0.))-a0,altoAr(p+vec2(0.,e))-a0)/e; float seca=smoothstep(.15,1.5,s+.25*vn(p*1.7)); g*=mix(.02,.105,seca)/(1.+L*.03)*mix(.40,1.,smoothstep(1.4,5.,L)); /* a los pies de la cámara, arena más lisa: ahí va el texto en el teléfono */
            float gr=az21(floor(p*420.)); vec3 n=normalize(vec3(-g.x,1.,-g.y)); n=normalize(n+vec3(gr-.5,0.,az21(floor(p*420.)+5.)-.5)*.28*seca/(1.+L*.18));
            vec3 al=mix(vec3(.30,.205,.125),vec3(.60,.445,.285),seca)*(.80+.30*vn(p*.9)+.16*(gr-.5)*seca); al*=.72+.45*a0; float po=smoothstep(.56,.70,vn(p*vec2(1.1,3.6))+.45*(vn(p*vec2(9.,31.))-.5))*smoothstep(.35,.7,s)*(1.-smoothstep(1.2,2.1,s)); al=mix(al,vec3(.085,.052,.030)*(.6+.9*vn(p*vec2(14.,60.))),po*.85); vec3 so=sombra(P,vec3(0.,1.,0.));
            float nl=max(dot(n,uSol),0.); float bk=pow(max(dot(-V,uSol),0.),6.); c=al*(nl*1.25+.05*bk)*uSolC*so+al*(amb(n)+lampara(P,n,0.))*mix(.55,1.,a0);
            c+=uSolC*so*step(.9965,az21(floor(p*300.)))*seca*pow(max(dot(normalize(uSol+V),n),0.),4.)*.9/(1.+L*.12);
            float mo=1.-smoothstep(.0,.85,s+.12*vn(p*3.)); if(mo>0.){ vec3 nm=normalize(vec3(-g.x*.3,1.,-g.y*.3)); vec3 R=reflect(d,nm); float F=.03+.97*pow(1.-max(dot(nm,V),0.),5.); c=mix(c,todo(normalize(vec3(R.x,abs(R.y)+.01,R.z)),.5)*mix(vec3(1.),so,.4),F*mo*.92); }
            float es=smoothstep(.13,.0,s-.06*vn(p*5.+uT*.1))*smoothstep(.22,.55,vn(p*vec2(5.,9.)+uT*vec2(.05,.18))); c=mix(c,(vec3(.85)*amb(vec3(0.,1.,0.))+vec3(.55)*uSolC*max(uSol.y,.05)*2.)*1.05,es*.85);
          } else { /* mar */
            float L=t; vec2 p=P.xz; vec2 g=ola(p,L); float or=smoothstep(-3.2,-.1,s); g*=mix(1.,.55,or); vec3 n=normalize(vec3(-g.x,1.,-g.y)); vec3 R=reflect(d,n); R.y=abs(R.y)+.012; R=normalize(R); float F=.02+.98*pow(1.-max(dot(n,V),0.),5.); F=min(F,mix(.86,.62,smoothstep(20.,700.,L)*0.+or*.4));
            vec3 re=refleja(R,mix(3.2,5.5,smoothstep(10.,120.,L))); vec3 hon=mix(vec3(.010,.060,.082),vec3(.055,.26,.24),smoothstep(-26.,-1.,s)); vec3 am=amb(vec3(0.,1.,0.)); vec3 ag=hon*(am*2.2+uSolC*.35*max(uSol.y,.03)); vec3 so=sombra(P,vec3(0.,1.,0.)); ag=mix(ag,vec3(.30,.215,.14)*(am+uSolC*so*uSol.y)*.9,or*or*.75);
            c=mix(ag,re,F); vec3 H=normalize(uSol+V); float r=mix(.16,.30,smoothstep(8.,400.,L)); float nh=max(dot(n,H),0.); float br=ggx(nh,r)*(.02+.98*pow(1.-max(dot(V,H),0.),5.)); float ch=smoothstep(.35,.8,vn(p*vec2(6.,11.)/(1.+L*.02)+uT*vec2(.4,1.1))); c+=uSolC*br*.42*mix(.35+1.5*ch,1.,smoothstep(60.,500.,L));
            float cr=smoothstep(.62,.86,vn(vec2(P.x*.35+3.,P.z*1.5-uT*.55))+.35*g.y)*smoothstep(-2.6,-.5,s)*(1.-smoothstep(-.35,.0,s)); float es=max(smoothstep(-.5,.0,s)*smoothstep(.30,.62,vn(p*vec2(4.,8.)+uT*vec2(.1,.3))),cr*.8); c=mix(c,(vec3(.85)*am+vec3(.7)*uSolC*max(uSol.y,.06)*1.8),es*.72);
            c=mix(c,lin(cielo(uAzC+degrees(atan(d.x,-d.z)),.3)),smoothstep(300.,6000.,L)*.8);
          } }
        sal=vec4(c,1.); }` });
  const fondo = new T.Mesh(new T.PlaneGeometry(2, 2), mF); fondo.frustumCulled = false; fondo.renderOrder = -10; esc.add(fondo);

  /* ── bambú: caña con sus nudos ── */
  const mBam = E.mate({ cab: 'uniform float uTono; varying float vK;', attr: 'attribute float aK;', vert: 'vK=aK;', corta: 'if(vP.y<-.004) discard;', u: { uTono: { value: 0 } }, frag: /* glsl */`float v=vUv.y,u=vUv.x; float f=fb(vec2(u*9.+vK*7.,v*1.3)),f2=fb(vec2(u*46.,v*2.7+vK)); c=mix(vec3(.66,.46,.17),vec3(.90,.70,.33),f); c=mix(c,vec3(.36,.30,.10),smoothstep(.55,.85,fb(vec2(u*3.,v*.8+vK*3.)))*.35); c*=.80+.34*f2; c=mix(c,vec3(.23,.135,.055),smoothstep(.035,.0,abs(vK))*.75); c=mix(c,vec3(.70,.60,.40),smoothstep(.09,.02,abs(vK-.055))*.38); c*=mix(.45,1.,smoothstep(.0,.35,vP.y)); rug=.38+.2*f2; ao=mix(.6,1.,smoothstep(0.,.3,vP.y));` });
  function cana(largo, r, { sem = 1, curva = .012, ent = .27 } = {}) {
    const S = movil ? 9 : 14, rn = Tejidos.azar(sem * 131 + 7), nud = []; let y = -.05 - rn() * .2; while (y < largo + .3) { nud.push(y); y += ent * (.82 + rn() * .36) } const filas = []; for (let k = 0; k < nud.length - 1; k++) for (const t of [-.10, -.035, 0, .04, .12, .5]) { const v = nud[k] + t * (t < 0 ? ent * .3 : (nud[k + 1] - nud[k])); if (v >= 0 && v <= largo) filas.push([v, t < .3 ? t : .5]) } filas.unshift([0, .5]); filas.push([largo, .5]); filas.sort((a, b) => a[0] - b[0]);
    const P = [], N = [], X = [], K = [], I = []; filas.forEach(([v, t], j) => { const R = r * (1 - .10 * v / largo) * (1 + .13 * Math.exp(-(t * t) / .0009) + .03 * Math.exp(-((t - .06) ** 2) / .002)), bx = curva * Math.sin(v / largo * 3.1 + sem), bz = curva * Math.sin(v / largo * 2.3 + sem * 2.1); for (let i = 0; i <= S; i++) { const a = i / S * 2 * PI; P.push(bx + Math.cos(a) * R, v, bz + Math.sin(a) * R); N.push(Math.cos(a), 0, Math.sin(a)); X.push(i / S, v); K.push(t); if (j && i) { const o = j * (S + 1) + i; I.push(o - S - 2, o - 1, o, o - S - 2, o, o - S - 1) } } });
    { const o = P.length / 3; P.push(curva * Math.sin(3.1 + sem), largo, curva * Math.sin(2.3 + sem * 2.1)); N.push(0, 1, 0); X.push(.5, largo); K.push(0); const b = (filas.length - 1) * (S + 1); for (let i = 0; i < S; i++) I.push(b + i, o, b + i + 1) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(X, 2)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); g.setIndex(I); return g
  }
  const bambu = (largo, r, x, y, z, { rz = 0, rx = 0, ry = 0, sem = 1, curva } = {}) => { const o = E.pon(esc, cana(largo, r, { sem, curva }), mBam); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o };
  /* atados de cuerda */
  const mCue = E.mate({ frag: 'c=vec3(.42,.30,.165)*(.7+.6*fb(vUv*vec2(40.,6.))); rug=.95; ao=.8;' });
  const atado = (x, y, z, r, n = 4, { eje = 'y' } = {}) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const o = E.pon(esc, new T.TorusGeometry(r + .004, .0052, 6, 18), mCue); o.position.set(x, y, z); if (eje === 'y') { o.rotation.x = PI / 2 + (i % 2 ? .35 : -.35); o.position.y += (i - n / 2) * .008 } else { o.rotation.y = PI / 2 + (i % 2 ? .3 : -.3); o.position.x += (i - n / 2) * .008 } g.userData.l = (g.userData.l || []).concat(o) } return g.userData.l };

  /* ── kimono de saris ── */
  await espera(); const tx = c => ({ color: E.textura(c.color), metal: c.metal ? E.textura(c.metal, { srgb: false }) : null });
  const cose = [];
  function kimono(x, y, z, R, { alto = 1.26, k = 1, fina = 1 } = {}) {
    const D = (movil ? .72 : 1) * fina, nb = Math.round(17 * D) | 1, ny = Math.round(35 * D), nm = Math.round(12 * D), nym = Math.round(17 * D), an = .63 * k, me = an / 2, G = [], mk = (w, h, nx, ny2, x0, zz, tex, extra = {}) => { const t = new Tela({ nx, ny: ny2, w, h, masa: .11, flexion: 6e-6, roce: .45, aire: 1, donde: (a, b) => [x + x0 + a * w, y - b * h, z + zz + (zz > 0 ? .012 : -.012) * Math.min(1, b * 8)], fijo: (i, j) => j === 0, ...extra }).ata(); telas.push(t); const o = E.paño(esc, t, { ...tex, brillo: .85, pasaLuz: .62, malla: [Math.round(nx * 3), Math.round(ny2 * 3)], vuelta: 1 }); G.push(o); return t };
    const esp = mk(an, alto, nb, ny, -me, -.032, R.espalda), fw = me - .062, nf = (nb + 1) >> 1, fi = mk(fw, alto, nf, ny, -me, .032, R.frenteI), fd = mk(fw, alto, nf, ny, me - fw, .032, R.frenteD); const mw = .43 * k, mh = .60 * k;
    const M = [-1, 1].map(s => [mk(mw, mh, nm, nym, s < 0 ? -me - mw - .004 : me + .004, -.030, s < 0 ? R.mangaI : R.mangaD), mk(mw, mh, nm, nym, s < 0 ? -me - mw - .004 : me + .004, .030, s < 0 ? R.mangaI : R.mangaD)]);
    const col = (t, i) => Array.from({ length: t.ny }, (_, j) => j * t.nx + i), fil = (t, j) => Array.from({ length: t.nx }, (_, i) => j * t.nx + i);
    cose.push([esp, col(esp, 0), fi, col(fi, 0)], [esp, col(esp, nb - 1), fd, col(fd, nf - 1)]); M.forEach(([a, b], s) => { cose.push([a, fil(a, nym - 1), b, fil(b, nym - 1)], [a, col(a, s ? nm - 1 : 0).slice(Math.round(nym * .45)), b, col(b, s ? nm - 1 : 0).slice(Math.round(nym * .45))]); const n = Math.round(nym * .42), ci = col(a, s ? 0 : nm - 1), eb = col(esp, s ? nb - 1 : 0); const fb2 = s ? fd : fi, cf = col(fb2, s ? nf - 1 : 0); for (let j = 0; j < n; j++) { const e = Math.min(ny - 1, Math.round(j * (mh / (nym - 1)) / (alto / (ny - 1)))); cose.push([a, [ci[j]], esp, [eb[e]]], [b, [ci[j]], fb2, [cf[e]]]) } });
    return { telas: [esp, fi, fd, ...M.flat()], mallas: G }
  }
  const une = () => { for (const [a, ia, b, ib] of cose) for (let k = 0; k < ia.length; k++) { const i = ia[k] * 3, j = ib[k] * 3, wa = a.W[ia[k]], wb = b.W[ib[k]], w = wa + wb; if (!w) continue; for (let e = 0; e < 3; e++) { const d = b.p[j + e] - a.p[i + e]; a.p[i + e] += d * wa / w; a.q[i + e] += d * wa / w * .9; b.p[j + e] -= d * wb / w; b.q[j + e] -= d * wb / w * .9 } } };
  const ropa = async (R, u) => { const an = .63, al = 1.26, f = (.315 - .062), t = async (w, h, r, s) => tx(await telar('retazos', Math.round(w * 100 * u), Math.round(h * 100 * u), u, r, s)); return await todos({ espalda: t(an, al, R.espalda, 3), frenteI: t(f, al, R.frente, 5), frenteD: t(f, al, R.frente.map(([a, b, c, d, ...e]) => [1 - a - c, b, c, d, ...e]), 6), mangaI: t(.43, .60, R.manga, 8), mangaD: t(.43, .60, R.manga.map(([a, b, c, d, ...e]) => [1 - a - c, b, c, d, ...e]), 9) }) };
  const K1 = { espalda: [[0, 0, 1, .20, 'azafran', 'florecillas', ['templo']], [0, .20, 1, .52, 'magenta', 'butis'], [0, .72, 1, .28, 'magenta', 'liso', ['lineas', 'celosia', 'mangos', 'lineas', 'templo']]],
    frente: [[0, 0, .76, .30, 'azafran', 'florecillas', ['templo']], [0, .30, .76, .42, 'magenta', 'butis'], [0, .72, .76, .28, 'magenta', 'liso', ['lineas', 'celosia', 'mangos', 'lineas', 'templo']], [.76, 0, .24, 1, 'pavo', 'florecillas']],
    manga: [[0, 0, .70, 1, 'morado', 'ikat'], [.70, 0, .30, 1, 'morado', 'florecillas']].map((a, i) => i ? [0, 0, .28, 1, 'pavo', 'jaal'] : [.28, 0, .72, 1, 'coral', 'butis', ['zari', 'lineas']]) };
  const k1 = kimono(0, 1.60, 0, await ropa(K1, movil ? 9 : 14)); await espera();
  bambu(2.10, .019, -1.05, 1.60, 0, { rz: -PI / 2, sem: 4, curva: .004 }); bambu(1.90, .027, -.97, -.12, 0, { sem: 5, rz: .02 }); bambu(1.88, .027, .97, -.12, 0, { sem: 6, rz: -.015 }); atado(-.98, 1.605, 0, .03, 5); atado(.97, 1.605, 0, .03, 5);

  const funde = L => { const P = [], N = [], X = [], K = [], I = []; for (const g of L) { const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); X.push(...g.attributes.uv.array); K.push(...(g.attributes.aK ? g.attributes.aK.array : new Float32Array(g.attributes.position.count))); for (const i of g.index.array) I.push(i + o) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(X, 2)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); g.setIndex(I); return g };
  const puntual = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z));

  /* ── más prendas para los pases privados ── */
  const K2 = { espalda: [[0, 0, 1, .34, 'marfil', 'bandhani'], [0, .34, 1, .40, 'pavo', 'jaal'], [0, .74, 1, .26, 'pavo', 'liso', ['zari', 'lineas', 'mangos', 'templo']]], frente: [[0, 0, .76, .34, 'marfil', 'bandhani'], [0, .34, .76, .40, 'pavo', 'jaal'], [0, .74, .76, .26, 'pavo', 'liso', ['zari', 'lineas', 'mangos', 'templo']], [.76, 0, .24, 1, 'magenta', 'florecillas']], manga: [[0, 0, .3, 1, 'magenta', 'jaal'], [.3, 0, .7, 1, 'esmeralda', 'florecillas', ['zari', 'templo']]] };
  const K3 = { espalda: [[0, 0, 1, .5, 'morado', 'butis'], [0, .5, 1, .5, 'azafran', 'florecillas', ['celosia', 'flores', 'lineas', 'templo']]], frente: [[0, 0, .76, .5, 'morado', 'butis'], [0, .5, .76, .5, 'azafran', 'florecillas', ['celosia', 'flores', 'lineas', 'templo']], [.76, 0, .24, 1, 'esmeralda', 'liso']], manga: [[0, 0, .3, 1, 'esmeralda', 'ikat'], [.3, 0, .7, 1, 'granate', 'bandhani', ['zari']]] };
  const uk = movil ? 7 : 9; await espera(); const k2 = kimono(-1.02, 1.56, -1.02, await ropa(K2, uk), { k: .86, alto: 1.16, fina: .62 }); await espera(); const k3 = kimono(1.02, 1.56, -1.02, await ropa(K3, uk), { k: .86, alto: 1.16, fina: .62 }); await espera();
  const pasada = [bambu(4.05, .022, -2.02, 1.565, -1.02, { rz: -PI / 2, sem: 9, curva: .008 })];

  /* ── cuatro postes y el tapiz ── */
  const ESQ = [[-1.80, 1.22], [1.80, 1.22], [-1.72, -1.30], [1.72, -1.30]], ALT = [2.36, 2.36, 2.14, 2.14];
  const postes = ESQ.map(([x, z], i) => bambu(ALT[i] + .55, .040, x, -.45, z, { sem: 20 + i, rz: (i & 1 ? -1 : 1) * .018, curva: .014 }));
  const ataP = ESQ.map(([x, z], i) => atado(x + (i & 1 ? -1 : 1) * .012, ALT[i] - .10, z, .042, 5));
  const bro = tx(await telar('brocado', movil ? 1280 : 2048, movil ? 1024 : 1640));
  const nb = movil ? 28 : 40, nz = movil ? 24 : 34, LX = 3.86, LZ = 3.06; /* el sobrante cuelga por delante, con su fleco */
  const toldo = new Tela({ nx: nb, ny: nz, w: LX, h: LZ, masa: .30, flexion: 2e-5, cizalla: 3e-7, roce: .8, aire: .9, donde: (a, b) => [(a - .5) * 3.5, 2.10 - .20 * Math.abs(((b * 5) % 1) * 2 - 1) - .03 * Math.sin(a * 9), -1.30 + b * .16], pasos: movil ? 7 : 9 }); telas.push(toldo);
  const mToldo = E.paño(esc, toldo, { ...bro, brillo: .5, pasaLuz: .50, malla: movil ? [90, 76] : [130, 110], corta: 'float fl=min(1.-vUv.y,vUv.y); if(fl<.026){ float h=fract(vUv.x*170.); float l=.026*(.35+.65*fract(sin(floor(vUv.x*170.)*91.7)*437.)); if(h>.62||.026-fl>l) discard; }' });
  const PIN = [[1, nz - 6], [nb - 2, nz - 6], [1, 1], [nb - 2, 1]];

  /* ── alfombras y esteras que se desenrollan ── */
  const GL_ROLLO = /* glsl */`uniform float uR,uLa; uniform vec2 uOn;`;
  const suelo = (tex, l, a, x, z, giro, y, sem, orden) => { const u = { tC: { value: E.textura(tex.color) }, uR: { value: 0 }, uLa: { value: l }, uOn: { value: new T.Vector2(sem, 0) } }, g = new T.PlaneGeometry(l, a, movil ? 60 : 110, 14); g.rotateX(-PI / 2); g.translate(l / 2, 0, 0);
    const o = E.pon(esc, g, E.mate({ u, cab: 'uniform sampler2D tC; ' + GL_ROLLO, vert: /* glsl */`float xf=uR*uLa, s=P.x-xf; float ho=.010*sin(P.x*5.1+uOn.x)*sin(P.z*4.3+uOn.x*2.)+.006*sin(P.x*13.+P.z*7.); if(s<=0.){ P.y=max(ho,0.)+.004; N=normalize(vec3(-.05*cos(P.x*5.1+uOn.x)*sin(P.z*4.3+uOn.x*2.),1.,-.04*cos(P.z*4.3))); } else { float R=.035+.055*sqrt(max(uLa-xf,0.)/uLa); float th=s/R; float ro=R*(1.-.055*th/6.2832*1.6); ro=max(ro,.012); P.x=xf+sin(th)*ro; P.y=R-cos(th)*ro+.004; N=vec3(-sin(th),cos(th),0.); }`, frag: 'c=texture(tC,vUv).rgb; vec2 g=vUv*vec2(uLa,1.); float hi=1.-smoothstep(1.2,4.5,distance(uCam,vP)),gr=mix(.5,az21(floor(g*520.)),hi); n=normalize(n+vec3(gr-.5,0.,(az21(floor(g*520.)+3.)-.5)*hi)*.45); c*=.86+.28*gr; rug=.95; ao=mix(.72,1.,smoothstep(0.,.03,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)))); if(!cara) c*=.5;' }), { orden });
    o.position.set(x, y, z); o.rotation.y = giro; return { o, u } };
  const [tEst, tAlf, tAlf2] = await Promise.all([telar('estera'), telar('alfombra', 0), telar('alfombra', 4)]);
  const pisos = [suelo(tEst, 3.3, 1.25, -1.62, .62, .03, .004, 1, 0), suelo(tEst, 3.2, 1.2, 1.62, -.62, PI + .02, .004, 2, 0), suelo(tAlf, 2.15, 1.33, -1.36, .26, .055, .013, 3, 1), suelo(tAlf2, 1.75, 1.08, 1.72, .60, PI - .16, .022, 4, 1)];

  /* ── armario hecho con una caja de embarque ── */
  const tabla = (w, h, d, x, y, z, k, vert) => { const g = new T.BoxGeometry(w, h, d), U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) { const a = vert ? P.getY(i) : P.getX(i), b = vert ? P.getX(i) + P.getZ(i) : P.getY(i) + P.getZ(i); U.setXY(i, a + k * 3.1, b) } g.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(U.count).fill(k), 1)); return puntual(g, x, y, z) };
  const mMad = E.mate({ cab: 'varying float vK;', attr: 'attribute float aK;', vert: 'vK=aK;', corta: 'if(vP.y<-.004) discard;', frag: /* glsl */`float g=fb(vec2(vUv.x*2.2+vK*5.,vUv.y*42.+vK*11.)),k=fb(vec2(vUv.x*7.+vK,vUv.y*9.)); float ve=smoothstep(.42,.62,fb(vec2(vUv.x*1.1+vK*9.,vUv.y*88.))); c=mix(vec3(.34,.215,.115),vec3(.64,.46,.275),g); c*=.74+.42*ve; c=mix(c,c*vec3(.62,.60,.60),smoothstep(.45,.8,k)*.5); c*=.82+.36*fract(vK*7.31); rug=.86; n=normalize(n+vec3(0.,(ve-.5)*.12,0.));` });
  const armario = new T.Group(); const AX = -1.22, AZ = -.86, AW = .98, AH = 1.62, AD = .50; let mCaja; {
    const L = [], tn = 6; for (let i = 0; i < tn; i++) { const h = AH / tn - .008; L.push(tabla(AW, h, .016, 0, (i + .5) * AH / tn, -AD / 2, i * .37 + .1)); for (const s of [-1, 1]) L.push(tabla(.016, h, AD, s * AW / 2, (i + .5) * AH / tn, 0, i * .53 + s * .2 + .9, false)) } for (const y of [.03, .62, AH + .01]) L.push(tabla(AW + .02, .020, AD, 0, y, 0, y * 1.7 + .3)); for (const s of [-1, 1]) { L.push(tabla(.055, AH, .022, s * (AW / 2 - .02), AH / 2, AD / 2 + .008, s * .3 + 1.4, true)); L.push(puntual(tabla(.05, .60, .014, 0, 0, 0, s + 2.2, true), s * (AW / 2 + .012), .95, 0, s * .0, PI / 2, 0)) } L.push(tabla(AW + .04, .06, .022, 0, AH - .02, AD / 2 + .008, 2.7));
    /* puertas abiertas a los lados */ for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = tabla(.155, AH - .1, .014, (i + .5) * .160, AH / 2, 0, i * .41 + s, true); puntual(g, 0, 0, 0, 0, s < 0 ? PI - .62 : .62 - .0, 0); puntual(g, s * (AW / 2 + .01), 0, AD / 2 + .02); L.push(g) }
    mCaja = E.pon(esc, funde(L), mMad); mCaja.position.set(AX, 0, AZ); mCaja.rotation.y = .30 }
  /* ropa colgada dentro: un muestrario de retazos */
  const aw = movil ? 960 : 1440, ah = movil ? 420 : 640, atlas = tx(await telar('retazos', aw, ah, movil ? 7 : 10, ['magenta', 'azafran', 'pavo', 'marfil', 'morado', 'coral', 'esmeralda', 'granate', 'azafran'].map((p, i) => [i / 9, 0, 1 / 9, 1, p, ['butis', 'bandhani', 'jaal', 'florecillas', 'ikat', 'rayas', 'florecillas', 'jaal', 'butis'][i], i % 2 ? ['zari', 'templo'] : ['lineas', 'templo']]), 21));
  const mRop = E.mate({ u: { tC: { value: atlas.color }, tM: { value: atlas.metal } }, cab: 'uniform sampler2D tC,tM;', vert: 'P.z+=sin(uT*1.3+P.x*9.)*.008*(1.-smoothstep(0.,.5,P.y+.6));', frag: 'c=texture(tC,vUv).rgb; float me=texture(tM,vUv).r; met=me*.8; rug=mix(.8,.38,me); ao=mix(.45,1.,smoothstep(-.03,.03,vN.z)); ' });
  const colgadas = (n, w, h, sem) => { const L = [], rn = Tejidos.azar(sem); for (let i = 0; i < n; i++) { const k = (i * 4 + sem) % 9, g = new T.PlaneGeometry(.15, h * (.8 + rn() * .2), 10, 6), P = g.attributes.position, U = g.attributes.uv; const hh = g.parameters.height, f1 = rn() * 6; for (let j = 0; j < P.count; j++) { const x = P.getX(j), y = P.getY(j); P.setXYZ(j, x * (.8 + .35 * (1 - U.getY(j))), y - hh / 2, .022 * Math.sin(x * 62 + f1) * (.35 + .65 * (1 - U.getY(j)))); U.setXY(j, (k + .06 + U.getX(j) * .88) / 9, U.getY(j)) } g.computeVertexNormals(); puntual(g, (i / (n - 1) - .5) * w, 0, (rn() - .5) * .05, 0, .55 * (rn() - .5) + .5, 0); L.push(g) } return funde(L) };
  const ropaA = E.pon(esc, colgadas(9, .78, .86, 3), mRop); ropaA.position.set(AX, 1.52, AZ); ropaA.rotation.y = .30; const barraA = bambu(.96, .012, AX - .46, 1.53, AZ + .14, { rz: -PI / 2, ry: .30, sem: 31, curva: 0 });
  const pilas = E.pon(esc, funde([0, 1, 2, 3, 4, 5, 6].map(i => { const g = new T.BoxGeometry(.24, .045, .30, 1, 1, 1), U = g.attributes.uv; for (let j = 0; j < U.count; j++) U.setXY(j, (((i * 5 + 2) % 9) + .1 + U.getX(j) * .8) / 9, .3 + U.getY(j) * .08); return puntual(g, -.28 + (i % 3) * .28, .655 + (i / 3 | 0) * .050, .02, 0, (i % 2 ? 1 : -1) * .05, 0) })), mRop); pilas.position.set(AX, 0, AZ); pilas.rotation.y = .30;

  /* ── capazos de paja ── */
  const mCap = E.mate({ corta: 'if(vP.y<0.) discard;', frag: 'vec2 q=vUv*vec2(46.,26.); float z=abs(fract(q.x+floor(q.y)*.5)-.5)*2.; float e=smoothstep(.95,.55,z)*smoothstep(.0,.25,fract(q.y))*smoothstep(1.,.75,fract(q.y)); c=mix(vec3(.26,.165,.075),vec3(.74,.55,.29)*(.75+.5*az21(floor(q))),e); n=normalize(n+vec3(0.,.35*(fract(q.y)-.5),0.)); rug=.9; if(!cara) c*=.42; ao=mix(.5,1.,smoothstep(0.,.12,vP.y));' });
  const capazo = (x, z, r, h, g0) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T.Vector2(r * (.66 + .36 * Math.sin(t * 1.75)), t * h)) } const o = E.pon(esc, new T.LatheGeometry(pts, 26), mCap); o.position.set(x, .02, z); o.rotation.y = g0; const as = [-1, 1].map(s => { const a = E.pon(esc, new T.TorusGeometry(r * .52, .010, 6, 18, PI), mCue); a.position.set(x + Math.sin(g0) * s * r * .92, h + .015, z + Math.cos(g0) * s * r * .92); a.rotation.y = g0; a.rotation.x = s * .28; return a }); return [o, ...as] };
  const capazos = [...capazo(1.28, .30, .20, .30, .5), ...capazo(.98, .62, .145, .21, 1.3)];

  /* ── espejo viejo con marco de bambú ── */
  const espejo = new T.Group(); esc.add(espejo); const MW = .36, MH = .52;
  const mEsp = E.mate({ cab: GL_FONDO.slice(0, GL_FONDO.indexOf('vec3 todo')), u: uF, frag: '', luz: /* glsl */`vec3 R=reflect(-V,n); float az=uAzC+degrees(atan(R.x,-R.z)),al=degrees(asin(clamp(R.y,-1.,1.))); vec3 re=lin(nubes(cielo(az,max(al,0.)),az,max(al,0.))); float mo=3.2+4.2*vn(vec2(az*.09,3.))+1.6*vn(vec2(az*.41,9.)); vec3 la=mix(vec3(.17,.20,.09),vec3(.50,.36,.22),smoothstep(.35,.7,fb(vec2(az*.7,al*1.1)))); re=mix(la*(uSolC*.62+uAmbA),re,smoothstep(mo-.35,mo+.2,al)); re*=1.25; if(al<-1.) re=mix(re,vec3(.60,.445,.285)*(uSolC*uSol.y+uAmbA),.85);
    float d=min(min(vUv.x,1.-vUv.x)*uMar.x,min(vUv.y,1.-vUv.y)*uMar.y); float ma=fb(vUv*vec2(9.,13.)); float ve=smoothstep(.66,.84,ma+.34*exp(-d*60.)); re*=vec3(.86,.84,.78); re=mix(re,vec3(.10,.07,.045),ve*.75); vec3 o=re+ilumina(vP,n,V,vec3(.02),.12,0.,sombra(vP,ng),1.)*.25;` , sombra: true }); mEsp.m.fragmentShader = mEsp.m.fragmentShader.replace('out vec4 sal;', 'uniform vec2 uMar; out vec4 sal;'); mEsp.m.uniforms.uMar = { value: new T.Vector2(MW, MH) };
  const enE = (g, m, x, y, z, rz = 0) => { const o = E.pon(esc, g, m); esc.remove(o); espejo.add(o); o.position.set(x, y, z); o.rotation.z = rz; return o };
  enE(new T.PlaneGeometry(MW, MH), mEsp, 0, -.42 - MH / 2, 0); enE(new T.BoxGeometry(MW, MH, .010), mMad, 0, -.42 - MH / 2, -.008); for (const s of [-1, 1]) { enE(cana(MH + .14, .017, { sem: 40 + s, ent: .17, curva: 0 }), mBam, s * MW / 2, -.42 - MH - .07, .006); enE(cana(MW + .14, .017, { sem: 43 + s, ent: .15, curva: 0 }), mBam, -MW / 2 - .07, -.42 - (s < 0 ? 0 : MH), .012, -PI / 2) } for (const s of [-1, 1]) { const g = new T.CylinderGeometry(.0035, .0035, .455, 5); enE(g, mCue, s * MW / 4, -.21, 0, s * .40) }
  espejo.position.set(1.62, 2.20, 1.24);

  /* ── joyas de plata: collares colgados de una caña ── */
  const mPla = E.mate({ cab: 'varying float vK;', attr: 'attribute float aK;', vert: 'vK=aK;', frag: 'c=mix(vec3(.80,.79,.77),vec3(.07,.32,.36),step(.5,vK)); met=1.-step(.5,vK); rug=mix(.24,.35,step(.5,vK));' });
  const collares = (() => { const L = [], rn = Tejidos.azar(8); for (let c = 0; c < 6; c++) { const x0 = -.40 + c * .16, an = .05 + rn() * .012, la = .17 + rn() * .15, n = Math.round(la * 105); for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, x = x0 + an * Math.sin(t * PI / 2) * (1.05 - .25 * t * t), y = -la * (1 - Math.pow(Math.abs(t), 2.2)), g = new T.IcosahedronGeometry(.0052 + (Math.abs(t) < .2 ? .003 : 0) + (i % 5 ? 0 : .0016), 1); const idx = Array.from({ length: g.attributes.position.count }, (_, k) => k); g.setIndex(idx); g.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(idx.length).fill(i % 7 === 3 ? 1 : 0), 1)); L.push(puntual(g, x, y, .02)) } const p = new T.CylinderGeometry(.021, .021, .004, 14); p.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(p.attributes.position.count).fill(c % 2 ? 0 : 1), 1)); L.push(puntual(p, x0, -la - .024, .02, PI / 2)) } return funde(L) })();
  const joyas = [E.pon(esc, collares, mPla), bambu(1.0, .013, 0, 0, 0, { rz: -PI / 2, sem: 51, curva: 0 })]; joyas[0].position.set(-1.28, 1.66, 1.20); joyas[1].position.set(-1.77, 1.67, 1.20);

  /* ── la tienda de bambú y cristal ── */
  const uAlz = { uAz: { value: 0 } }, mPar = E.mate({ cab: 'uniform float uTono,uAz; varying float vK;', attr: 'attribute float aK;', vert: 'vK=aK;', u: { uTono: { value: 0 }, ...uAlz }, corta: 'if(vP.y<-.004||vP.y>uAz*2.6-.45*fract(sin(floor(vK*50.)*7.13)*91.)) discard;', frag: 'float f=fb(vec2(vUv.x*9.+vK*31.,vUv.y*1.3)),f2=fb(vec2(vUv.x*46.,vUv.y*2.7+vK*13.)); c=mix(vec3(.56,.40,.17),vec3(.80,.64,.34),f)*(.72+.5*fract(vK*37.7)); c*=.8+.34*f2; float nu=abs(fract(vUv.y/.29+vK*17.)-.5); c=mix(c,vec3(.23,.135,.055),smoothstep(.45,.49,nu)*.8); rug=.45; ao=mix(.6,1.,smoothstep(0.,.3,vP.y));' });
  const muro = (x0, z0, x1, z1, y0, y1, r = .020, hueco) => { const L = [], l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / (r * 1.96)); for (let i = 0; i <= n; i++) { const t = i / n; const g = new T.CylinderGeometry(r, r, y1 - y0, movil ? 5 : 7, 1, true); const U = g.attributes.uv; for (let j = 0; j < U.count; j++) U.setY(j, U.getY(j) * (y1 - y0)); g.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(U.count).fill(Tejidos.azar(i * 97 + (x0 * 31 | 0) + 501)()), 1)); L.push(puntual(g, mix(x0, x1, t), (y0 + y1) / 2, mix(z0, z1, t))) } return funde(L) };
  const tienda = [E.pon(esc, funde([muro(-1.78, 1.18, -1.70, -1.28, 0, 2.12), muro(1.78, 1.18, 1.70, -1.28, 0, 2.12), muro(-1.74, 1.24, -.62, 1.24, 0, .62), muro(.62, 1.24, 1.74, 1.24, 0, .62)]), mPar)];
  const techo = (() => { const L = []; for (let i = 0; i < 46; i++) { const g = new T.CylinderGeometry(.022, .022, 4.1, 6, 1, true); const U = g.attributes.uv; for (let j = 0; j < U.count; j++) U.setY(j, U.getY(j) * 4.1); g.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(U.count).fill(Tejidos.azar(i * 53 + 11)()), 1)); L.push(puntual(g, 0, 2.40 - i * .0052, 1.52 - i * .0645, 0, 0, PI / 2)) } return funde(L) })(); const mTec = E.mate({ cab: 'uniform float uTono; varying float vK;', attr: 'attribute float aK;', vert: 'vK=aK;', u: { uTono: { value: 0 } }, frag: 'float f=fb(vec2(vUv.x*9.+vK*31.,vUv.y*1.3)); c=mix(vec3(.50,.35,.15),vec3(.74,.58,.30),f)*(.7+.5*fract(vK*37.7)); float nu=abs(fract(vUv.y/.31+vK*17.)-.5); c=mix(c,vec3(.23,.135,.055),smoothstep(.45,.49,nu)*.8); rug=.5;' }); const oTec = E.pon(esc, techo, mTec); tienda.push(oTec);
  const marcos = [[-1.76, .64, 1.14], [-.62, 0, 2.2], [.62, 0, 2.2]].slice(1).map(([x, y, l], i) => bambu(l, .030, x, y, 1.24, { sem: 61 + i, curva: 0 })); const dintel = [bambu(3.6, .030, -1.8, 2.16, 1.24, { rz: -PI / 2, sem: 65, curva: 0 }), bambu(1.16, .022, -1.78, .64, 1.25, { rz: -PI / 2, sem: 66, curva: 0 }), bambu(1.16, .022, .62, .64, 1.25, { rz: -PI / 2, sem: 67, curva: 0 })];
  const mCri = E.mate({ trans: true, sombra: false, extra: { depthWrite: false }, frag: '', luz: /* glsl */`vec3 R=reflect(-V,n); float F=.04+.96*pow(1.-max(dot(n,V),0.),5.); vec3 re=cieloL(normalize(vec3(R.x,abs(R.y)+.02,R.z))); float b=smoothstep(.03,.0,abs(fract((vUv.x+vUv.y*.7)*1.1+.2)-.5)-.16)*.045; vec3 o=re*1.1+uAmbA*.3; alfa=clamp(F*1.4+b+.045,0.,1.);` });
  const cristales = [-1.19, 1.19].map(x => { const o = E.pon(esc, new T.PlaneGeometry(1.12, 1.50), mCri, { orden: 8 }); o.position.set(x, 1.40, 1.245); return o });
  const bombilla = E.pon(esc, new T.SphereGeometry(.032, 12, 10), E.mate({ sombra: false, luz: 'vec3 o=vec3(1.,.50,.17)*uLam.w*7.;' })); bombilla.position.set(0, 1.98, .15);

  /* polvo de arena al clavar los postes */
  const NP = movil ? 60 : 120, gP = new T.BufferGeometry(); { const p = new Float32Array(NP * 3), a = new Float32Array(NP * 4), rn = Tejidos.azar(3); for (let i = 0; i < NP; i++) { const [x, z] = ESQ[i % 4], g = rn() * 6.28; p.set([x, 0, z], i * 3); a.set([Math.cos(g) * (.2 + rn()), .5 + rn(), Math.sin(g) * (.2 + rn()), rn()], i * 4) } gP.setAttribute('position', new T.BufferAttribute(p, 3)); gP.setAttribute('aV', new T.BufferAttribute(a, 4)); gP.setAttribute('aI', new T.BufferAttribute(Float32Array.from({ length: NP }, (_, i) => i % 4), 1)) }
  const uPol = { uG: { value: new T.Vector4(0, 0, 0, 0) }, uPx: { value: 1 } }, polvo = new T.Points(gP, new T.ShaderMaterial({ uniforms: { ...U, ...uPol }, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 aV; attribute float aI; uniform vec4 uG; uniform float uPx; varying float vA; void main(){ float t=aI<.5?uG.x:aI<1.5?uG.y:aI<2.5?uG.z:uG.w; vec3 p=position+vec3(aV.x*.42*sqrt(t),aV.y*.40*t*(1.35-t),aV.z*.42*sqrt(t)+.25*t); vA=(t<=0.||t>=1.)?0.:(1.-t)*smoothstep(0.,.08,t)*(.4+.6*aV.w); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=uPx*(.05+.11*t+.05*aV.w)/-v.z; }', fragmentShader: 'uniform vec3 uSolC,uAmbA; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.62,.46,.30)*(uSolC*.42+uAmbA),vA*.42*smoothstep(1.,.1,r)); }' })); polvo.frustumCulled = false; polvo.renderOrder = 7; esc.add(polvo);

  const viento = { k: 1, f: brisa(.62, .16, 2.35) }, soplo = (x, y, z, t, o) => { viento.f(x, y, z, t, o); o[0] *= viento.k; o[1] *= viento.k; o[2] *= viento.k };
  const ve = (L, v) => L.flat().forEach(o => { o.visible = v });
  const TL = { k1: k1.telas, k2: k2.telas, k3: k3.telas, toldo: [toldo] }, activa = { k1: true, k2: false, k3: false, toldo: false };
  const reb = t => t < .62 ? Math.pow(t / .62, 2) : 1 - .06 * Math.sin((t - .62) / .38 * PI) * (1 - (t - .62) / .38);
  let congelado = false;

  /* ── recorrido: u = 0…7,6 ── */
  const RUTA = [ /* u, cámara, mira, semiancho que debe caber, desplazamiento en ordenador [x,y], en móvil */
    [0.0, [-1.5, 1.42, 10.6], [0, 1.28, 0], 1.9, [.30, .02], [0, -.10]], [.75, [-.6, 1.34, 7.4], [0, 1.16, 0], 1.35, [.28, .01], [0, .12]],
    [1.35, [1.15, 1.22, 3.75], [0, 1.06, 0], .98, [.27, .0], [0, .20]], [2.06, [-1.9, 1.46, 6.0], [0, 1.18, -.5], 1.9, [-.25, 0], [0, .20]], [2.94, [.7, 1.12, 9.0], [0, 1.30, 0], 2.42, [.275, .02], [0, .16]],
    [3.98, [2.3, 1.80, 7.1], [-.05, 1.0, 0], 2.74, [-.30, .01], [0, .20]], [5.1, [0, 1.42, 8.8], [0, 1.18, 0], 2.35, [.0, .0], [0, .0]], [5.6, [0, 1.42, 8.8], [0, 1.18, 0], 2.35, [.0, .0], [0, .0]], [6.5, [-1.7, 1.32, 8.2], [0, 1.20, 0], 2.3, [.25, .02], [0, .18]], [7.6, [-1.3, 1.36, 8.8], [0, 1.20, 0], 2.35, [.25, .02], [0, .18]]];
  const plano = ([u, p, m, a, d, e]) => [...p, ...m, a, ...d, ...e], CL = RUTA.map(k => ({ u: k[0], v: plano(k) })), TA = CL.map((k, i) => k.v.map((_, c) => { const a = CL[Math.max(0, i - 1)], b = CL[Math.min(CL.length - 1, i + 1)]; return i && i < CL.length - 1 ? (b.v[c] - a.v[c]) / (b.u - a.u) * .8 : 0 }));
  const ruta = u => { u = clamp(u, 0, CL.at(-1).u); let i = 0; while (i < CL.length - 2 && u > CL[i + 1].u) i++; const a = CL[i], b = CL[i + 1], h = b.u - a.u, t = (u - a.u) / h, t2 = t * t, t3 = t2 * t; return a.v.map((v, c) => (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * h * TA[i][c] + (3 * t2 - 2 * t3) * b.v[c] + (t3 - t2) * h * TA[i + 1][c]) };

  const api = { esc, cam, telas, uF, viento, FIN: 7.6, mano: null, raton: { x: 0, y: 0 }, sol: { az: 232, alt: 7 },
    estado(u, dt, t) {
      /* pases privados */ const p2 = ss(1.55, 2.0, u); activa.k2 = activa.k3 = p2 > 0; for (const k of [k2, k3]) ve(k.mallas, p2 > 0); ve(pasada, p2 > 0);
      { const y = (1 - p2) * 2.2, d = y - (api._y2 ?? 0); api._y2 = y; if (d) for (const e of [...TL.k2, ...TL.k3]) e.corre(0, d, 0); pasada[0].position.y = 1.565 + y }
      /* postes */ const G = [0, 1, 2, 3].map(i => clamp((u - 2.38 - i * .09) / .42)); postes.forEach((o, i) => { const g = reb(G[i]); o.visible = G[i] > 0; o.position.y = -.45 + (1 - g) * 3.6; o.rotation.x = (1 - g) * .10 }); uPol.uG.value.set(...G.map((g, i) => clamp((u - 2.38 - i * .09 - .26) / .55))); polvo.visible = u > 2.6 && u < 3.4;
      /* tapiz: se extiende desde los postes de atrás */ const p3 = clamp((u - 2.86) / .62), suelta = ss(5.72, 6.0, u); { const v = u > 2.8 && suelta < 1; if (v && !activa.toldo) toldo.reinicia(); activa.toldo = v } mToldo.visible = activa.toldo; ataP.forEach(L => ve(L, p3 > .05 && suelta < .5));
      if (activa.toldo) { const e = p3 * p3 * (3 - 2 * p3); PIN.forEach(([i, j], k) => { const [x, z] = ESQ[k], d = k < 2, y = ALT[k] - .07; toldo.W[j * nb + i] = 0; const zz = d ? mix(-1.05, z, e) : z, yy = (d ? mix(2.35, y, e) + Math.sin(e * PI) * .5 : y) + suelta * 3.4; toldo.mueve(j * nb + i, x * (d ? mix(.94, 1, e) : 1), yy, zz + suelta * 1.2) }) }
      /* suelo */ pisos.forEach((p, i) => { const k = ss(0, 1, clamp((u - 3.42 - i * .10) / .46)); p.u.uR.value = k; p.o.visible = u > 3.40 + i * .10 });
      const cae = (a, b) => { const k = clamp((u - a) / b); return [k > 0, (1 - reb(k)) * 3] }; { const [v, y] = cae(3.62, .40); ve([mCaja, ropaA, barraA, pilas], v); mCaja.position.y = y; pilas.position.y = y; ropaA.position.y = 1.52 + y; barraA.position.y = 1.53 + y } { const [v, y] = cae(3.98, .34); ve(capazos, v); capazos.forEach(o => { o.userData.y ??= o.position.y; o.position.y = o.userData.y + y }) }
      { const k = clamp((u - 3.80) / .5); espejo.visible = k > 0; const a = 1 - ss(0, 1, k); espejo.rotation.z = Math.sin(t * 1.05) * .035 + a * Math.sin(k * 14) * .5; espejo.rotation.y = -.34 + Math.sin(t * .62) * .16 + a * 2; espejo.position.y = 2.20 + (1 - ss(0, .6, k)) * 1.6 } ve(joyas, u > 1.75); { const y = (1 - ss(1.75, 2.1, u)) * 1.4; joyas[0].position.y = 1.66 + y; joyas[1].position.y = 1.67 + y; }
      /* bambú y cristal; anochece */ const p6 = ss(5.75, 6.55, u); uAlz.uAz.value = p6; ve([tienda[0]], p6 > 0); { const k = clamp((u - 6.05) / .45); oTec.visible = k > 0; oTec.position.y = (1 - reb(k)) * 2.6 } { const k = clamp((u - 5.95) / .4); ve([...marcos, ...dintel], k > 0); marcos.forEach(o => { o.position.y = (1 - reb(k)) * -2.3 }); dintel.forEach((o, i) => { o.userData.x ??= o.position.x; o.position.x = o.userData.x + (1 - ss(0, 1, k)) * (i % 2 ? -4 : 4) }) } { const k = ss(6.28, 6.62, u); ve(cristales, k > 0); cristales.forEach((o, i) => { o.position.x = (i ? 1.19 : -1.19) + (1 - k) * (i ? 1.4 : -1.4) }) }
      const n = ss(5.75, 7.1, u); U.uLam.value.set(0, 1.98, .15, ss(6.35, 6.85, u) * 2.1 * (.985 + .015 * Math.sin(t * 9))); bombilla.visible = u > 6.3;
      api.sol.alt = mix(mix(9.2, 4.2, ss(0, 5.2, u)), -7.4, n); api.sol.az = mix(mix(230.5, 235, ss(0, 5.2, u)), 244, n); viento.k = mix(1, .55, n)
    },
    paso(dt, t) { for (const k in TL) if (activa[k]) for (const e of TL[k]) e.paso(dt, t, soplo, api.mano); une() },
    camara(u, t) {
      const [px, py, pz, mx, my, mz, an, dx, dy, ex, ey] = ruta(u), as = E.w / E.h, ver = as < .85, k = ss(.8, 1.25, as), R = api.raton, vr = .35; cam.position.set(px + R.x * vr + Math.sin(t * .23) * .05, py + R.y * .10 + Math.sin(t * .31 + 1) * .02, pz); cam.up.set(0, 1, 0); cam.lookAt(mx, my, mz); const d = Math.hypot(px - mx, py - my, pz - mz), t0 = Math.tan(13 * PI / 180), tn = Math.max(t0, an / d / as * 1.04); cam.fov = 2 * Math.atan(tn) * 180 / PI; cam.aspect = as; cam.near = .1; cam.far = 160; cam.updateProjectionMatrix();
      const sx = mix(ex, dx, k), sy = mix(ey, dy, k); cam.projectionMatrix.elements[8] -= sx * 2; cam.projectionMatrix.elements[9] -= sy * 2; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true); uF.uInv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); uPol.uPx.value = E.rt.height / Math.tan(cam.fov * PI / 360) * .5 * 2
    },
    pinta(t) { U.uT.value = t; E.sol(api.sol.az, api.sol.alt, { fuerza: 1, centro: [0, 1.05, .1], radio: 2.9 }); E.pinta(esc, cam) } };
  return api
}

/* ═══════════════════════════════════════════════════════════════════
   LA PARED — una pared encalada al sol. De la cuerda cuelgan ocho telas; detrás de cada una, la foto real.
   Ejes: x a lo largo de la pared, y arriba, z hacia la cámara. La pared mira al sur.
   ═══════════════════════════════════════════════════════════════════ */
async function creaPared(E, { movil = false, piezas, foto, rotulo, titulo } = {}) {
  const T = E.T, esc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60), U = E.U, espera = () => new Promise(r => setTimeout(r));
  const PASO = movil ? 1.72 : 2.36, N = piezas.length, HC = 2.02, X = i => i * PASO;

  const tCal = E.datos(await telar('cal')), tPal = E.textura((await telar('palma')).color, { srgb: false, rep: true });
  const uW = { tCal: { value: tCal }, tPal: { value: tPal }, uHoja: { value: 1 } }, GL_PAL = /* glsl */`uniform sampler2D tPal; uniform float uHoja; float hojas(vec3 P){ vec2 k=vec2(uSol.x,uSol.y)/max(uSol.z,.15); vec2 q=P.xy-k*P.z; q+=vec2(sin(uT*.55+q.y*.8)*.035+sin(uT*1.27)*.012,sin(uT*.43+q.x*.7)*.028); vec2 u=vec2(q.x+k.x*.8,q.y-k.y*.9)/5.4+vec2(.13,.42); float d=textureLod(tPal,u,2.3).r*.6+textureLod(tPal,u*1.010+.003,3.7).r*.4; return mix(1.,mix(.10,1.,smoothstep(.16,.86,d)),uHoja); }`;

  /* pared y suelo */
  const mPar = E.mate({ u: uW, cab: 'uniform sampler2D tCal; ' + GL_PAL + ' float cal(vec2 p){ return texture(tCal,p/3.1).r+.34*texture(tCal,mat2(.8,.6,-.6,.8)*p/1.13+.4).r+.05*texture(tCal,p/.47).g; }', frag: /* glsl */`
      vec2 p=vP.xy; float L=distance(uCam,vP),e=.006+L*.0011; float a=cal(p); vec2 g=vec2(cal(p+vec2(e,0.))-a,cal(p+vec2(0.,e))-a)/e; n=normalize(vec3(-g*.052,1.)); float m=texture(tCal,p/2.3+.7).r; c=mix(vec3(.80,.785,.75),vec3(.90,.89,.865),smoothstep(.35,.75,a)); c*=.94+.10*texture(tCal,p/.8).g;
      float ba=smoothstep(.62,.0,vP.y+.22*(m-.5)); c=mix(c,c*vec3(.86,.80,.70),ba*.75); c=mix(c,vec3(.62,.50,.36),smoothstep(.10,.0,vP.y+.09*(m-.5))*.8); rug=.93; ao=mix(.62,1.,smoothstep(0.,.42,vP.y))*mix(.86,1.,smoothstep(.2,.6,a));`,
    luz: 'vec3 so=sombra(vP,vec3(0.,0.,1.))*hojas(vP); vec3 o=ilumina(vP,n,V,c,rug,met,so,ao);' });
  const L0 = -7, L1 = X(N - 1) + 9; { const g = new T.PlaneGeometry(L1 - L0, 7, 1, 1); g.translate((L0 + L1) / 2, 3.2, 0); E.pon(esc, g, mPar, { sombra: false }) }
  const mSue = E.mate({ u: uW, sombra: false, cab: 'uniform sampler2D tCal; ' + GL_PAL, frag: /* glsl */`vec2 p=vP.xz; vec2 q=p*vec2(1.7,2.1); q.x+=floor(q.y)*.5; vec2 i=floor(q),f=fract(q); float h=az21(i); float ju=smoothstep(.5,.455,max(abs(f.x-.5),abs(f.y-.5))+.03*texture(tCal,p*1.3).r); c=mix(vec3(.66,.60,.50),vec3(.80,.74,.63),h)*(.80+.35*texture(tCal,p*.9+h).r); c=mix(vec3(.42,.37,.30),c,ju); float e=.01; float a=texture(tCal,p*1.1).r; n=normalize(vec3(-(texture(tCal,p*1.1+vec2(e,0.)).r-a)*2.2,1.,-(texture(tCal,p*1.1+vec2(0.,e)).r-a)*2.2)); rug=.8; ao=mix(.55,1.,smoothstep(0.,.5,vP.z))*mix(.8,1.,ju);`, luz: 'vec3 so=sombra(vP,vec3(0.,1.,0.))*hojas(vP); vec3 o=ilumina(vP,n,V,c,rug,met,so,ao);' });
  { const g = new T.PlaneGeometry(L1 - L0, 7); g.rotateX(-PI / 2); g.translate((L0 + L1) / 2, 0, 3.5); E.pon(esc, g, mSue, { sombra: false }) }

  /* cuerda, pinzas de madera y clavos */
  const XU = X(N) - PASO * .72, XZ = X(N - 1) + (movil ? .96 : 1.60), catena = x => { if (x > XU) { const f = Math.min(1, (x - XU) / (XZ - XU)); return HC - .012 * 4 * f * (1 - f) } const k = (x - (-PASO * .72)) / PASO, f = k - Math.floor(k); return HC - .055 * 4 * f * (1 - f) * .55 }, mCue = E.mate({ u: uW, cab: GL_PAL, frag: 'c=vec3(.55,.43,.27)*(.72+.5*step(.5,fract(vUv.x*620.+vUv.y*3.)));rug=.95;' });
  { /* la cuerda acaba atada al último clavo y le cuelga el cabo */ const pts = [], n = N * 24, xf = XZ; for (let i = 0; i <= n; i++) { const x = mix(-PASO * 1.72, xf, i / n); pts.push(new T.Vector3(x, catena(x) + .012, .20)) } for (let i = 1; i <= 9; i++) { const k = i / 9; pts.push(new T.Vector3(xf + .012 + Math.sin(k * 3.4) * .030, HC + .012 - k * .34, .222 - k * .05)) } E.pon(esc, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n + 24, .0062, 6), mCue) }
  const mMad = E.mate({ frag: 'float g=fb(vec2(vUv.x*3.+vP.x*9.,vUv.y*22.)); c=mix(vec3(.56,.38,.20),vec3(.78,.60,.38),g); rug=.7;' }), mCla = E.mate({ frag: 'c=vec3(.13,.115,.10); met=.6; rug=.55;' });
  for (let i = -1; i <= N + 1; i++) { const x = i > N ? XZ : X(i) - PASO * .72, y = catena(x) + .012; const o = E.pon(esc, new T.CylinderGeometry(.006, .006, .24, 8), mCla); o.rotation.x = PI / 2; o.position.set(x, y + .006, .11); const h = E.pon(esc, new T.CylinderGeometry(.013, .013, .008, 10), mCla); h.rotation.x = PI / 2; h.position.set(x, y + .006, .232) }

  /* cada pieza: rótulo pintado, foto pegada a la pared y tela */
  const mz = movil ? .92 : 1, AN = 1.30 * mz, AL = 1.56 * mz, NX = movil ? 22 : 30, NY = movil ? 26 : 36, PINZ = 6, P = [];
  const mFoto = (tx, uv, tam) => E.mate({ u: { ...uW, tC: { value: tx }, uUV: { value: uv }, uTm: { value: tam } }, cab: GL_PAL + 'uniform sampler2D tC; uniform vec4 uUV; uniform vec2 uTm;', vert: 'vec2 b=abs(uv-.5)*2.; P.z+=.010*pow(max(b.x,b.y),6.)+.012*b.x*b.x*b.y*b.y*b.y;', frag: 'vec2 q=(vUv-.5)*(1.+2.*.028/uTm)+.5; vec2 d=min(q,1.-q)*uTm; float den=smoothstep(0.,.0012,min(d.x,d.y)); c=mix(vec3(.90,.885,.84),texture(tC,uUV.xy+clamp(q,0.,1.)*uUV.zw).rgb*(1.02+(az21(floor(q*uTm*760.))-.5)*.13+(az21(floor(q*uTm*410.)+31.)-.5)*.07),den); rug=mix(.85,.5,den); gEsp=.5;', luz: 'vec3 so=sombra(vP,ng)*hojas(vP); vec3 o=ilumina(vP,n,V,c,rug,met,so,1.);' });
  const creaRot = () => E.mate({ trans: true, sombra: false, u: { ...uW, tC: { value: E.negro } }, extra: { depthWrite: false }, cab: 'uniform sampler2D tC; ' + GL_PAL, frag: 'float t=texture(tC,vUv).r; c=vec3(.028,.115,.205); rug=.85; alfa=t; n=vec3(0.,0.,1.);', luz: 'vec3 so=sombra(vP,vec3(0.,0.,1.))*hojas(vP); vec3 o=ilumina(vP,n,V,c,rug,met,so,1.);' });
  for (let i = 0; i < N; i++) {
    const z = piezas[i], x0 = X(i), tx = await telar('pareo', z.tela, movil ? 640 : 1040, movil ? 768 : 1248);
    const donde = o => k => { const t = k / (PINZ - 1), cx = x0 - AN / 2, ab = x0 - AN / 2 - (movil ? .20 : .42) * mz; return [mix(cx + .03 + t * (AN - .06), ab + t * .24 * mz, o), .200 + (k % 2 ? .045 : -.045) * o] };
    const t = new Tela({ nx: NX, ny: NY, w: AN, h: AL, masa: z.fina ? .085 : .125, flexion: z.fina ? 5e-6 : 1.1e-5, roce: .55, aire: 1, pasos: 7, donde: (a, b) => [x0 + (a - .5) * AN * .97, HC - .02 - b * AL, .20 + .02 * Math.sin(a * 14 + i) * b], choca: (p, q, W, n) => { for (let k = 0, e = 2; k < n; k++, e += 3) if (p[e] < .035) { p[e] = .035; q[e - 2] = mix(q[e - 2], p[e - 2], .3); q[e - 1] = mix(q[e - 1], p[e - 1], .3) } } });
    const pin = Array.from({ length: PINZ }, (_, k) => Math.round(k / (PINZ - 1) * (NX - 1))); pin.forEach(k => t.fija(k, 0)); t.ata();
    const m = E.paño(esc, t, { color: E.textura(tx.color), brillo: z.fina ? .15 : .42, pasaLuz: z.fina ? .85 : .55, malla: movil ? [66, 78] : [100, 120], u: uW }); m.material.fragmentShader = m.material.fragmentShader.replace('out vec4 sal;', GL_PAL + ' out vec4 sal;').replace('vec3 so=sombra(vP,ng*sign(dot(ng,uSol)));', 'vec3 so=sombra(vP,ng*sign(dot(ng,uSol)))*hojas(vP);');
    const pz = pin.map(() => { const g = E.pon(esc, new T.BoxGeometry(.014, .072, .016), mMad); return g });
    /* foto */ const [, , fw, fh] = z.recorte, as = fw / fh, hh = movil ? Math.min(1.30, .95 / as) : Math.min(1.30, 1.24 / as), ww = hh * as, tF = await foto(z.foto), oF = E.pon(esc, new T.PlaneGeometry(ww, hh, 14, 14), mFoto(tF, new T.Vector4(0, 0, 1, 1), new T.Vector2(ww, hh))); oF.position.set(x0 + (movil ? Math.min(.10, (1.06 - ww) / 2) : .34), movil ? 1.20 : 1.215, .010); oF.rotation.z = [.012, -.016, .010, -.008, .018, -.012, .014, -.010][i % 8];
    P.push({ z, x0, t, m, pz, pin, donde, oF, ww, hh, a: 0, va: 0 })
  }
  /* rótulos pintados: se rehacen al cambiar de idioma */
  const XT = -PASO * (movil ? 1.02 : 1.10), letra = () => { const g = new T.PlaneGeometry(1, 1); return E.pon(esc, g, creaRot(), { orden: 1 }) }, oT = letra();
  const rot = P.map((p, i) => { const o = letra(); o.position.set(p.x0, 0, .0022); return o });
  function rotula() { if (titulo) { const r = titulo(), a = r.alto * r.lienzo.width / r.lienzo.height; oT.material.uniforms.tC.value.dispose?.(); oT.material.uniforms.tC.value = E.textura(r.lienzo, { srgb: false }); oT.scale.set(a, r.alto, 1); oT.position.set(XT - (movil ? 0 : .26), r.y, .0022) } rot.forEach((o, i) => { const r = rotulo(P[i].z, i); o.material.uniforms.tC.value.dispose?.(); o.material.uniforms.tC.value = E.textura(r.lienzo, { srgb: false }); const h = r.alto * mz; o.scale.set(h * r.lienzo.width / r.lienzo.height, h, 1); o.position.set(P[i].x0 + r.x * mz, r.y, .0022) }) }
  rotula();

  const br = brisa(.10, .02, .30), G = { x: 0 };
  const api = { uW, GL_PAL, XT, esc, cam, P, PASO, X, HC, AL, rotula, mano: null, raton: { x: 0, y: 0 }, x: -1, FINX: X(N - 1), rayo: new T.Raycaster(),
    /* cx: por dónde va la cámara */
    paso(dt, t, cx) {
      const vis = (cam.userData.semi || 2) + AN * .8;
      for (const p of P) { const d = p.x0 - cx, cerca = Math.abs(d) < vis + .5; p.m.visible = p.oF.visible = cerca; p.pz.forEach(o => o.visible = cerca); if (!cerca) { p.lejos = true; continue }
        const ob = ss(PASO * .60, PASO * .22, Math.abs(d + PASO * .04)); p.va += ((p.forza ?? ob) - p.a) * 46 * dt - p.va * 11 * dt; p.a = clamp(p.a + p.va * dt, -.04, 1.06); const f = p.donde(p.a);
        p.pin.forEach((k, j) => { const [x, z] = f(j), y = catena(x) - .012; p.t.mueve(k, x, y, z); p.pz[j].position.set(x, y + .012, z + .002); p.pz[j].rotation.z = Math.sin(x * 40) * .10 });
        const ra = Math.abs(p.va) * 1.3; const cal = 1 - .72 * clamp(p.a); const v = (x, y, z, tt, o) => { br(x, y, z, tt, o); o[0] = o[0] * cal - p.va * .7; o[2] *= cal; o[2] += ra * .8 + .5 * cal * Math.exp(-((d * 1.1) ** 2)) * (.5 + .5 * Math.sin(tt * 1.7 + x)) };
        p.lejos = false; p.t.paso(dt, t, v, api.mano) }
    },
    camara(cx, t, { cerca = 0, cy = 1.17, sx = 0, sy = 0 } = {}) { const as = E.w / E.h, R = api.raton, alto = movil || as < .85 ? 2.34 : 2.30, d = mix(5.3, 1.9, cerca); cam.fov = 2 * Math.atan(alto / 2 / 5.3) * 180 / PI; cam.position.set(cx + R.x * .20 * (1 - cerca * .6), cy + R.y * .07 * (1 - cerca * .6) + Math.sin(t * .3) * .008, d); cam.lookAt(cx + R.x * .05, cy, 0); cam.aspect = as; cam.near = .1; cam.far = 40; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] -= sx * 2; cam.projectionMatrix.elements[9] -= sy * 2; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true); cam.userData.semi = alto / 2 * as * d / 5.3 },
    /* del amanecer al mediodía */
    luz(k, cx) { const az = mix(108, 200, ss(0, 1, k)), alt = k < 0 ? mix(5, -5, clamp(-k / .16)) : mix(5, 46, Math.sin(clamp(k) * PI * .56)); E.sol(az, alt, { fuerza: mix(.92, .60, ss(0, .35, k)), centro: [cx, 1.05, 0], radio: Math.max(2.3, (cam.userData.semi || 2) + .9), azC: 0 }); const A = U.uAmbA.value, B = U.uAmbB.value; const q = mix(.80, .60, ss(0, .35, k)); A.set(A.x * q * .84, A.y * q * .97, A.z * q * 1.12); B.multiplyScalar(q); B.addScaledVector(U.uSolC.value, .085 * U.uSol.value.y); U.uAmbS.value.multiplyScalar(q * .7); U.uLam.value.w = 0; uW.uHoja.value = ss(-.02, .10, k) },
    pinta(t) { U.uT.value = t; E.pinta(esc, cam, { umbral: 1.15 }) } };
  /* cada tela se asienta antes de verse, a ratos sueltos para no trabar la página */
  for (const p of P) { const f = p.donde(0); p.pin.forEach((k, j) => { const [x, z] = f(j); p.t.mueve(k, x, catena(x) - .012, z) }); for (let i = 0; i < 36; i++) { p.t.paso(1 / 60, i / 60, (x, y, z, tt, o) => br(x, y, z, tt, o), null); if (i % 6 === 5) await espera() } }
  return api
}

/* ═══════════════════════════════════════════════════════════════════
   CALENDARIO DE TACO — el que regalan las tiendas por Navidad: un cartón con foto y un taco de hojas.
   Cada hoja lleva el sol y la luna de ese día en Cala d'Hort, calculados. La hoja se arranca.
   ═══════════════════════════════════════════════════════════════════ */
const orto = (y, dia) => { for (let m = 300; m < 620; m += .5) { const s = sol(local(y, dia, m)); if (s.alt > -.833) return m } return 0 };
/* datos de un día contado desde hoy */
function datosDia(n) {
  const f = new Date(Date.UTC(ANO, 0, HOY + n)), y = f.getUTCFullYear(), dia = Math.round((Date.UTC(y, f.getUTCMonth(), f.getUTCDate()) - Date.UTC(y, 0, 1)) / 864e5) + 1, tot = Math.round((Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / 864e5), sale = orto(y, dia), pone = ocaso(y, dia).mar, ay = ocaso(y, Math.max(1, dia - 1)).mar - orto(y, Math.max(1, dia - 1)), luz = pone - sale, t = local(y, dia, pone), l = luna(t);
  return { n, y, mes: f.getUTCMonth(), d: f.getUTCDate(), sem: f.getUTCDay(), dia, resta: tot - dia, sale: local(y, dia, sale), pone: t, luz, dif: dia > 1 ? luz - ay : 0, l, ms: local(y, dia, 720) }
}
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
function fraseLuz(D) { const T = APP.t, h = Math.floor(D.luz / 60), m = Math.round(D.luz % 60), hh = m === 60 ? [h + 1, 0] : [h, m], q = Math.round(Math.abs(D.dif)), a = T('dia.luz').replace('{h}', hh[0]).replace('{m}', hh[1]); return { a, b: q < 1 ? T('dia.igual') : T(D.dif > 0 ? 'dia.mas' : 'dia.menos').replace('{n}', q).replace('{s}', q === 1 ? '' : T('dia.plural')) } }

function dibujaLuna(x, cx, cy, R, l, tinta) {
  x.save(); x.translate(cx, cy); x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = tinta; x.fill(); const k = 2 * l.luz - 1, s = l.crece ? 1 : -1; x.beginPath(); x.arc(0, 0, R * .955, -PI / 2, PI / 2, s < 0); x.ellipse(0, 0, Math.abs(k) * R * .955, R * .955, 0, PI / 2, -PI / 2, (k > 0) === (s > 0) ? false : true); x.closePath(); x.fillStyle = '#fbf7ec'; x.fill();
  x.clip(); x.fillStyle = 'rgba(40,50,70,.13)'; for (const [a, b, r] of [[-.35, -.32, .26], [.02, -.42, .17], [.30, -.10, .24], [-.45, .10, .20], [-.10, .02, .16], [.18, .42, .13], [-.28, .48, .10]]) { x.beginPath(); x.ellipse(a * R, b * R, r * R, r * R * .82, a, 0, 7); x.fill() } x.restore()
}
/* una hoja del taco */
function dibujaHoja(D, W = 840) {
  const H = Math.round(W * 1.176), c = Tejidos.lienzo(W, H), x = c.getContext('2d'), u = W / 840, F = '"Times New Roman","Times aZIBI",Times,serif', loc = LOC[APP.idioma], f = o => new Intl.DateTimeFormat(loc, { timeZone: 'Europe/Madrid', ...o }).format(D.ms), rojo = D.sem === 0, tinta = '#15263a', col = rojo ? '#b3261e' : tinta, r = Tejidos.azar(D.dia + 3);
  x.fillStyle = '#f8f4ea'; x.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < .5 ? '150,130,95' : '255,255,255'},${.03 + r() * .07})`; x.fillRect(r() * W, r() * H, 1 + r() * 9 * u, 1) }
  /* perforado */ x.fillStyle = 'rgba(90,75,50,.42)'; for (let X = 9 * u; X < W; X += 17 * u) { x.beginPath(); x.arc(X, 27 * u, 2.6 * u, 0, 7); x.fill() }
  x.textBaseline = 'alphabetic'; x.fillStyle = tinta; x.font = `${54 * u}px ${F}`; x.fillText(mayus(f({ month: 'long' })), 48 * u, 104 * u); x.textAlign = 'right'; x.fillText(String(D.y), W - 48 * u, 104 * u); x.fillRect(48 * u, 128 * u, W - 96 * u, 2.4 * u);
  x.fillStyle = col; x.textAlign = 'center'; x.font = `${560 * u}px ${F}`; x.letterSpacing = `${-26 * u}px`; x.fillText(String(D.d), W / 2 - 10 * u, 560 * u); x.letterSpacing = '0px';
  x.font = `italic ${76 * u}px ${F}`; x.fillText(mayus(f({ weekday: 'long' })), W / 2, 664 * u); x.fillStyle = tinta; x.fillRect(48 * u, 700 * u, W - 96 * u, 2.4 * u);
  /* sol */ const T = APP.t, sx = 96 * u, sy = 782 * u; x.strokeStyle = tinta; x.lineWidth = 3 * u; x.beginPath(); x.arc(sx, sy, 24 * u, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; x.beginPath(); x.moveTo(sx + Math.cos(a) * 33 * u, sy + Math.sin(a) * 33 * u); x.lineTo(sx + Math.cos(a) * 45 * u, sy + Math.sin(a) * 45 * u); x.stroke() }
  x.textAlign = 'left'; const hm = t => new Intl.DateTimeFormat(loc, { timeZone: 'Europe/Madrid', hour: 'numeric', minute: '2-digit', hour12: false }).format(t); const s1 = T('dia.sale').replace('{h}', hm(D.sale)), s2 = T('dia.pone').replace('{h}', hm(D.pone)), l1 = fase(D.l), l2 = Math.round(D.l.luz * 100) + '\u00a0%', an = (...q) => Math.max(...q.map(t => x.measureText(t).width));
  /* las dos columnas caben siempre, con aire entre ellas, en los cuatro idiomas */ let z = 43, w1, w2; do { z--; x.font = `${z * u}px ${F}`; w1 = an(s1, s2); w2 = an(l1, l2) } while (z > 30 && w1 + w2 > 484 * u); x.fillText(s1, 160 * u, 772 * u); x.fillText(s2, 160 * u, 822 * u);
  /* luna */ const lw = W - 48 * u - w2; dibujaLuna(x, lw - 56 * u, sy, 38 * u, D.l, '#22334a'); x.fillText(l1, lw, 772 * u); x.fillText(l2, lw, 822 * u);
  const L = fraseLuz(D); x.fillStyle = tinta; x.fillRect(48 * u, 862 * u, W - 96 * u, 1.4 * u); x.font = `italic ${36 * u}px ${F}`; x.fillText(L.a, 48 * u, 916 * u); x.textAlign = 'right'; x.fillText(L.b, W - 48 * u, 916 * u);
  return c
}

async function creaCalendario(E, P, { movil, foto, X0 }) {
  const T = E.T, esc = P.esc, U = E.U, CW = .60, CH = .985, HW = .345, HH = HW * 1.176, y0 = 1.62, uW = P.uW, cal = new T.Group(); esc.add(cal);
  const partes = [], pon = (g, m, x, y, z, o = {}) => { const k = E.pon(esc, g, m, o); k.position.set(X0 + x, y, z); partes.push(k); return k };
  /* cartón: foto, nombre de la tienda y taco */
  const liz = Tejidos.lienzo(movil ? 720 : 1200, Math.round((movil ? 720 : 1200) * CH / CW)), tCar = E.textura(liz), recorte = async i => { const n = P.detalles.length, e = P.detalles[((i % n) + n) % n], im = await foto(e.foto); return { ...e, im } }, L = [];
  async function carton(i) {
    const e = await recorte(i), x = liz.getContext('2d'), W = liz.width, H = liz.height, u = W / 1200, m = 56 * u, fw = W - 2 * m, fh = H * .352; x.fillStyle = '#a9cfe0'; x.fillRect(0, 0, W, H); const r = Tejidos.azar(6); for (let k = 0; k < 1500; k++) { x.fillStyle = `rgba(${r() < .5 ? '140,120,90' : '255,255,255'},${.03 + r() * .06})`; x.fillRect(r() * W, r() * H, 1 + r() * 8, 1) }
    const [ex, ey, ew, eh] = e.recorte, as = fw / fh, q = ew / eh > as ? [ex + (ew - eh * as) / 2, ey, eh * as, eh] : [ex, ey + (eh - ew / as) * .3, ew, ew / as]; x.fillStyle = '#f7f5ee'; x.fillRect(m - 14 * u, m - 14 * u, fw + 28 * u, fh + 28 * u); x.drawImage(e.im, q[0] * e.k, q[1] * e.k, q[2] * e.k, q[3] * e.k, m, m, fw, fh);
    /* el rótulo de la tienda */ const L = P.letrero; x.shadowColor = 'rgba(20,50,70,.25)'; x.shadowBlur = 10 * u; x.shadowOffsetY = 4 * u; x.drawImage(L, W * .17, m + fh + 44 * u, W * .66, W * .66 * L.height / L.width); x.shadowColor = 'transparent'; x.fillStyle = '#1c4a63'; x.textAlign = 'center'; x.font = `italic ${43 * u}px "Times New Roman","Times aZIBI",Times,serif`; x.fillText(APP.t('vuelo.lugar'), W / 2, m + fh + 44 * u + W * .66 * L.height / L.width + 62 * u); tCar.needsUpdate = true
  }
  const mCar = E.mate({ u: { ...uW, tC: { value: tCar } }, cab: P.GL_PAL + 'uniform sampler2D tC;', vert: 'P.z+=.006*uv.x*uv.x*uv.y-.004*uv.y;', frag: 'c=texture(tC,vUv).rgb; rug=.75; gEsp=.45;', luz: 'vec3 so=sombra(vP,ng)*hojas(vP); vec3 o=ilumina(vP,n,V,c,rug,met,so,1.);' });
  pon(new T.PlaneGeometry(CW, CH, 10, 14), mCar, 0, y0 - CH / 2, .012); { const cl = E.mate({ frag: 'c=vec3(.16,.14,.12); met=.7; rug=.4;' }); const o = pon(new T.CylinderGeometry(.006, .009, .05, 10), cl, 0, y0 + .030, .025); o.rotation.x = PI / 2; const mc = E.mate({ frag: 'c=vec3(.70,.18,.13);rug=.8;' }); for (const s of [-1, 1]) { const g = new T.CylinderGeometry(.0014, .0014, .075, 5), k = pon(g, mc, s * .028, y0 + .004, .020); k.rotation.z = s * .82 } }
  /* taco: bloque de hojas con lomo */
  const yT = y0 - CH + .036 + HH, mBlo = E.mate({ u: uW, cab: P.GL_PAL, frag: 'c=vec3(.90,.87,.79)*(.80+.20*step(.4,fract(vP.z*900.))); rug=.9;', luz: 'vec3 so=sombra(vP,ng)*hojas(vP); vec3 o=ilumina(vP,n,V,c,rug,met,so,1.);' }), GR = .024; pon(new T.BoxGeometry(HW, HH, GR), mBlo, 0, yT - HH / 2, .014 + GR / 2); { const o = pon(new T.BoxGeometry(HW + .012, .020, GR + .006), E.mate({ frag: 'c=vec3(.42,.022,.02); rug=.5; met=.0;' }), 0, yT + .003, .014 + GR / 2) }
  const mHoj = tx => E.mate({ u: { ...uW, tC: { value: tx } }, cab: P.GL_PAL + 'uniform sampler2D tC;', frag: 'c=texture(tC,vUv).rgb; rug=.9; gEsp=.3;', luz: 'vec3 so=sombra(vP,ng)*hojas(vP); vec3 o=ilumina(vP,n,V,c,rug,met,so,1.);' });
  const WH = movil ? 640 : 1000, tex = n => { const t = E.textura(dibujaHoja(datosDia(n), WH)); return t };
  let n0 = 0, tA = tex(0), tB = tex(1), estado = 0, reloj = 0, suelta = 0, sel = -1, foco = null; const mB = mHoj(tB), base = pon(new T.PlaneGeometry(HW, HH), mB, 0, yT - HH / 2, .014 + GR + .0008);
  const nx = 13, ny = 16, z0 = .014 + GR + .003, he = new Tela({ nx, ny, w: HW, h: HH, masa: .10, flexion: 2e-9, cizalla: 2e-9, estira: 0, roce: 2.6, aire: .40, pasos: 10, donde: (a, b) => [X0 + (a - .5) * HW, yT - b * HH, z0 + .0015 * b], choca: (p, q, W, N) => { for (let k = 0, e = 2; k < N; k++, e += 3) if (estado < 2 && p[e] < z0) { p[e] = z0; q[e - 2] = mix(q[e - 2], p[e - 2], .4); q[e - 1] = mix(q[e - 1], p[e - 1], .4) } } }); he.vmax = 5; for (let i = 0; i < nx; i++) he.fija(i, 0); he.ata();
  const mH = E.paño(esc, he, { color: tA, brillo: .04, pasaLuz: .30, malla: movil ? [26, 32] : [40, 48], u: uW }); mH.material.fragmentShader = mH.material.fragmentShader.replace('out vec4 sal;', P.GL_PAL + ' out vec4 sal;').replace('vec3 so=sombra(vP,ng*sign(dot(ng,uSol)));', 'if(!cara) c=vec3(.93,.90,.83); vec3 so=sombra(vP,ng*sign(dot(ng,uSol)))*hojas(vP);');
  partes.push(mH); await carton(0);
  const aire0 = (x, y, z, t, o) => { o[0] = .05 * Math.sin(t * 1.1 + y * 5); o[1] = 0; o[2] = .10 + .34 * Math.max(0, Math.sin(t * .9 + x * 7)) * Math.max(0, Math.sin(t * .31)) }, cae = (x, y, z, t, o) => { o[0] = .7 * Math.sin(t * 2.1 + y * 3); o[1] = .3 * Math.cos(t * 1.7); o[2] = .5 * Math.sin(t * 2.7 + x * 4) };
  const pasaHoja = () => { n0++; mH.material.uniforms.tC.value = tB; mH.userData.s.uniforms.tC.value = tB; tA.dispose(); tA = tB; tB = tex(n0 + 1); mB.m.uniforms.tC.value = tB; he.reinicia(); for (let i = 0; i < nx; i++) he.fija(i, 0); estado = 0; carton(n0); api.alPasar?.(datosDia(n0)) };
  const api = { ver(v) { for (const o of partes) o.visible = v }, X0, y: y0 - CH / 2, get dia() { return datosDia(n0) }, get ocupado() { return estado > 0 },
    arranca() { if (estado) return; estado = 1; reloj = 0; suelta = 0; he.agarre = (ny - 1) * nx + nx - 1; he.W[he.agarre] = 0; foco = [he.p[he.agarre * 3], he.p[he.agarre * 3 + 1], he.p[he.agarre * 3 + 2]] },
    async ve(n) { n0 = n - 1; tB.dispose(); tB = tex(n); pasaHoja() }, rehaz() { const a = tex(n0), b = tex(n0 + 1); tA.dispose(); tB.dispose(); tA = a; tB = b; mH.material.uniforms.tC.value = mH.userData.s.uniforms.tC.value = a; mB.m.uniforms.tC.value = b; carton(n0) },
    /* tirar de la hoja con el puntero: punto en el plano del calendario */
    coge(x, y) { if (estado) return false; let m = 1e9, k = -1; for (let i = 0; i < he.N; i++) { if (!he.W[i]) continue; const d = Math.hypot(he.p[i * 3] - x, he.p[i * 3 + 1] - y); if (d < m) { m = d; k = i } } if (m > .09) return false; sel = k; he.W[k] = 0; foco = [x, y, z0]; return true },
    tira(x, y) { if (sel < 0) return; foco = [x, y, z0 + Math.min(.20, Math.hypot(x - he.ini[sel * 3], y - he.ini[sel * 3 + 1]) * .7)] },
    deja() { if (sel >= 0) { he.W[sel] = 1; sel = -1 } },
    paso(dt, t) {
      reloj += dt; if (estado === 1) { const k = clamp(reloj / .95), a = he.agarre * 3, e = ss(0, 1, k); he.mueve(he.agarre, mix(foco[0], X0 - .02, e), mix(foco[1], yT + .06, e) , foco[2] + .26 * Math.sin(k * PI * .72)); const q = Math.floor(ss(.34, .96, k) * (nx + .5)); for (let i = 0; i < q && i < nx; i++) he.fija(nx - 1 - i, 0, false); if (k >= 1) { he.W[he.agarre] = 1; estado = 2; reloj = 0 } }
      if (sel >= 0) { const a = sel * 3; he.mueve(sel, mix(he.p[a], foco[0], .35), mix(he.p[a + 1], foco[1], .35), mix(he.p[a + 2], foco[2], .35)); /* cede el perforado donde más tira */ const L = HH / (ny - 1); let li = 0; for (let i = 0; i < nx; i++) { if (he.W[i]) { li++; continue } const b = (nx + i) * 3, d = Math.hypot(he.p[b] - he.p[i * 3], he.p[b + 1] - he.p[i * 3 + 1], he.p[b + 2] - he.p[i * 3 + 2]) / L; if (d > 1.045 && suelta <= 0) { he.fija(i, 0, false); suelta = .022; li++ } } suelta -= dt; if (li >= nx) { api.deja(); estado = 2; reloj = 0 } }
      he.paso(dt, t, estado === 2 ? cae : aire0, null); if (estado === 2 && (reloj > 1.9 || he.p[(he.N >> 1) * 3 + 1] < -.6)) pasaHoja() } };
  return api
}

/* ═══════════════════════════════════════════════════════════════════
   ESCENAS — une el motor de telas con la página: historia (el primer puesto) y colección + diario (la pared).
   Un único lienzo y un único contexto WebGL que se muda de una sección a otra.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  const H = $('#historia'), C = $('#coleccion'), cH = $('.pue-in'), cC = $('.par-in'), raiz = document.documentElement, manual = new URLSearchParams(location.search).has('manual');
  const LARGO = { pue: movil ? .66 : .70, arco: movil ? 46 : 52 }, FIN = 7.6, TR = [.07, .72, .80]; /* tramos de la pared: título, telas, calendario */
  raiz.style.setProperty('--arco', LARGO.arco); raiz.style.setProperty('--pue', (1 + LARGO.arco / 100 + FIN * LARGO.pue + .35).toFixed(3)); raiz.style.setProperty('--par', movil ? 7.4 : 7.8);
  /* sin escenas en 3D, el calendario es la misma hoja del día, dibujada y quieta */
  const dice = D => { const f = new Intl.DateTimeFormat(LOC[APP.idioma], { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(D.ms); $('#dia-voz').textContent = APP.t('dia.voz').replace('{f}', mayus(f)).replace('{a}', hhmm(D.sale)).replace('{b}', hhmm(D.pone)).replace('{l}', `${fase(D.l).toLowerCase()}, ${Math.round(D.l.luz * 100)} %`); $('#dia-hoy').hidden = D.n === 0 };
  let hojaPuesta = false; const hojaLlana = () => { if (hojaPuesta) return; hojaPuesta = true; let n = 0; const d = $('#par-d'), pon = async () => { await document.fonts?.ready; const D = datosDia(n), c = dibujaHoja(D, 760); c.className = 'par-h'; c.setAttribute('aria-hidden', 'true'); $('canvas.par-h', d)?.remove(); d.append(c); dice(D) }; pon(); APP.alCambiar.push(pon); $('#dia-arranca').onclick = () => { n = Math.min(364, n + 1); pon() }; $('#dia-hoy').onclick = () => { n = 0; pon() } };
  if (QUIETO || APP.estatico || !gsap) { hojaLlana(); return }
  APP.trasElArco = () => VH * (LARGO.arco / 100 + LARGO.pue * .34);
  const lz = document.createElement('canvas'); lz.className = 'c-telas'; lz.setAttribute('aria-hidden', 'true');
  let THREE, E = null, P = null, W = null, CAL = null, donde = null, yH = 0, yC = 0, hC = 1, vis = { H: false, C: false }, u = 0, w = 0, raf = 0, ult = 0, reloj = 0, tEsc = 6, quieta = false, ritmo = [], muerto = false, prep = null, prepW = null, mano = null, dedo = null, agarra = false;
  /* en el teléfono, innerHeight cambia al esconderse la barra del navegador: se mide con lo mismo que usa la hoja de estilos */
  const regla = document.createElement('i'); regla.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none'; document.body.append(regla); let VH = innerHeight, hS = innerHeight;
  let hF = .4; /* parte de la pantalla que ocupa el texto del calendario en móvil */
  const mide = () => { const q = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent } return y }; yH = q(H); yC = q(C); hC = C.offsetHeight; VH = regla.offsetHeight || innerHeight; hS = cC.offsetHeight || innerHeight; hF = $('#par-d').offsetHeight / hS }; APP.alMedir.push(mide); mide();
  const metaU = () => clamp((scrollY - yH - VH * LARGO.arco / 100) / (VH * LARGO.pue), 0, FIN + .3), metaW = () => clamp((scrollY - yC) / (hC - hS), -.4, 1.14);

  /* — texturas de las fotos: solo el recorte que se ve — */
  const NOM = { fachada: 'p_facade', pared: 'p_wall', sala: 'p_room', maniqui: 'p_mannequin', perchas: 'p_hangers' }, mapas = {}, abierta = k => mapas[k] ??= dato(NOM[k]).then(b => createImageBitmap(b)), cierra = () => { for (const k in mapas) { mapas[k].then(b => b.close()); delete mapas[k] } };
  let tCierra = 0; const recorta = async (k, r, flip) => { clearTimeout(tCierra); tCierra = setTimeout(cierra, 6000); const im = await abierta(k), F = APP.RECURSOS.fotos[k], q = im.width / F.w, x = Math.round(r[0] * q), y = Math.round(r[1] * q), an = Math.max(1, Math.min(Math.round(r[2] * q), im.width - x)), al = Math.max(1, Math.min(Math.round(r[3] * q), im.height - y)), tope = movil ? 900 : 1500; return createImageBitmap(im, x, y, an, al, { imageOrientation: flip ? 'flipY' : 'none', premultiplyAlpha: 'none', ...(an > tope ? { resizeWidth: tope, resizeHeight: Math.round(al * tope / an), resizeQuality: 'high' } : {}) }) };

  /* — letra pintada en la pared — */
  const F = '"Times New Roman","Times aZIBI",Times,serif';
  const parte = (x, t, an) => { const L = ['']; for (const p of t.split(' ')) { const a = (L.at(-1) + ' ' + p).trim(); if (x.measureText(a).width > an && L.at(-1)) L.push(p); else L[L.length - 1] = a } return L }, equilibra = (x, t, an) => { const n = parte(x, t, an).length; let w = an; while (w > 60 && parte(x, t, w - 12).length === n) w -= 12; return parte(x, t, w) };
  function pintura(f, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; f(x, w, h); /* la brocha no cubre igual en todas partes */ x.globalCompositeOperation = 'multiply'; for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(150,150,150,${Math.random() * .20})`; x.fillRect(Math.random() * w, Math.random() * h, 8 + Math.random() * w * .06, 1 + Math.random() * 3) } return c }
  const rotulo = p => { const [a, b] = [APP.t('prendas')[p.k][0], APP.t('prendas')[p.k][1]], W0 = 1500, H0 = 330, L = pintura(x => { let z = 236; x.letterSpacing = '-7px'; do { x.font = `${z}px ${F}`; z -= 6 } while (x.measureText(a).width > W0 - 20); x.fillText(a, 8, 206); x.letterSpacing = '0px'; let y = 74; do { x.font = `italic ${y}px ${F}`; y -= 3 } while (x.measureText(b).width > W0 - 24); x.fillText(b, 14, 302) }, W0, H0); return { lienzo: L, alto: movil ? .235 : .37, x: movil ? .0 : .325, y: movil ? .305 : .362 } };
  const titulo = () => { const T = APP.t('coleccion.titulo'), D = APP.t('coleccion.texto'), W0 = movil ? 1100 : 2048, H0 = movil ? 1330 : 1180, L = pintura(x => { let z = movil ? 262 : 330; for (; z > (movil ? 196 : 240); z -= 6) { x.font = `${z}px ${F}`; x.letterSpacing = `${-z * .032}px`; if (parte(x, T, W0 - 30).length < 3) break } let y = z * .84; for (const l of equilibra(x, T, W0 - 30)) { x.fillText(l, 6, y); y += z * .90 } x.letterSpacing = '0px'; const q = movil ? 68 : 74; x.font = `${q}px ${F}`; y -= z * .90 - q * 2.15; for (const l of parte(x, D, movil ? W0 - 30 : 1180)) { x.fillText(l, 12, y); y += q * 1.26 } }, W0, H0); return { lienzo: L, alto: movil ? 1.21 : 1.44, y: movil ? 1.30 : 1.24 } };

  async function prepara() {
    if (prep) return prep; return prep = (async () => {
      THREE = await import('three'); await document.fonts?.ready; E = new Escenario(THREE, lz, { movil }); lz.addEventListener('webglcontextlost', e => { e.preventDefault(); muerto = true; APP.perdida(() => { raiz.classList.add('sin-telas'); montaSencillo() }, donde) });
      const im = async n => { const t = new THREE.Texture(await APP.atlas(n)); t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t };
      const [b, c] = await Promise.all(['tierra_n', 'tierra_c'].map(im)); E.U.tI.value = b; E.U.tIc.value = c;
      pon(cH); P = await creaPuesto(E, { movil }); P.estado(0, 0, tEsc); for (let i = 0; i < 40; i++) { tEsc += 1 / 60; P.paso(1 / 60, tEsc); if (i % 4 === 3) await new Promise(r => setTimeout(r)) } P.camara(0, 0); await E.calienta(P.esc, P.cam); mideCalidad(() => { P.camara(0, 0); P.pinta(tEsc) }); H.classList.add('lista'); APP.puesto = P; { const i = $('#pue-hoy img'); if (i && !i.src) urlFoto(i.dataset.src).then(r => { i.decoding = 'sync'; i.onload = () => i.classList.add('ok'); i.src = r }) } marcha()
    })().catch(e => { console.warn('Escenas de tela no disponibles:', e); muerto = true; raiz.classList.add('sin-telas'); montaSencillo() })
  }
  const montaSencillo = () => { APP.sinTelas?.(); hojaLlana() };
  async function preparaPared() {
    if (prepW) return prepW; return prepW = (async () => {
      await prepara(); if (muerto) return; const LB = APP.LOOKBOOK, enc = APP.RECURSOS.encuadres;
      const piezas = LB.map(p => ({ k: p.k, id: p.id, tela: p.k, fina: p.k === 'ibicenca', foto: p.id, recorte: enc[p.id].slice(1) })), tx = {};
      const foto = async id => tx[id] ??= E.textura(await recorta(enc[id][0], enc[id].slice(1), true));
      W = await creaPared(E, { movil, piezas, foto, rotulo, titulo }); const L = document.createElement('canvas'); await letrero(L); W.letrero = L; W.detalles = APP.DIARIO.map(id => ({ foto: id, recorte: [0, 0, enc[id][3], enc[id][4]], k: 0 }));
      const bm = {}; const fotoB = id => bm[id] ??= recorta(enc[id][0], enc[id].slice(1), false).then(b => { const d = W.detalles.find(x => x.foto === id); d.k = b.width / enc[id][3]; return b });
      CAL = await creaCalendario(E, W, { movil, foto: fotoB, X0: W.FINX + (movil ? 1.62 : 2.35) }); CAL.alPasar = dice; dice(CAL.dia); W.luz(-.1, W.XT); W.camara(W.XT, 0); await E.calienta(W.esc, W.cam); C.classList.add('lista'); APP.pared = W; APP.cal = CAL; marcha()
    })().catch(e => { console.warn('Pared no disponible:', e); C.classList.add('sin-telas'); montaSencillo() })
  }
  /* el rótulo azul de la puerta, para el cartón del calendario */
  async function letrero(c) { c.width = 1378; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1378, 300); x.strokeStyle = '#3a9fd0'; x.lineWidth = 20; x.strokeRect(10, 10, 1358, 280); const s = $('#rotulo').innerHTML.replace(/currentColor/g, '#2b93c8').replace(/var\(--gris[^)]*\)/g, '#6f7075'), im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="94 28 1378 188" width="1230" height="168">${s}</svg>`); await im.decode(); x.drawImage(im, 74, 66, 1230, 168) }

  /* — calidad: se mide la gráfica una vez y después se vigila el ritmo — */
  const DPR = () => Math.min(devicePixelRatio || 1, movil ? 1.5 : 1.75, Math.max(1, Math.sqrt(3.2e6 / (innerWidth * innerHeight))));
  function mideCalidad(f) { const g = E.R.getContext(), b = new Uint8Array(4), lee = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); f(); lee(); let m = 1e9; for (let i = 0; i < 2; i++) { const t = performance.now(); f(); lee(); m = Math.min(m, performance.now() - t); if (m > 90) break } if (m > 12) { E.calidad = clamp(Math.sqrt(11 / m), .5, 1); E.ajusta() } }
  function pon(caja) { if (donde !== caja) { donde = caja; caja.prepend(lz) } const r = caja.getBoundingClientRect(); E.talla(Math.max(1, r.width), Math.max(1, r.height), DPR()); E.ajusta() }

  /* — textos de la historia — */
  const post = () => E.mFin.uniforms, cajaFoto = () => { const as = E.w / E.h; return as < .9 ? [.5, .665, as * .41, as * .41 / 1.24] : [.695, .5, Math.min(.42, as * .235), Math.min(.42, as * .235) / 1.24] };
  let textos = []; const lee = () => { textos = $$('.pue-r').map(e => ({ e, de: +e.dataset.de, a: +e.dataset.a })) }; lee(); APP.alCambiar.push(() => { lee(); if (W) { W.rotula(); CAL.rehaz(); dice(CAL.dia) } });
  const hoy = $('#pue-hoy'), p79 = $('#pue-1979'), nota = $('.pue-n');
  function interfazH(u) {
    let si = 0, sd = 0; for (const r of textos) { const a = ss(r.de, r.de + .16, u) * (1 - ss(r.a - .14, r.a, u)); r.e.style.opacity = a; r.e.style.visibility = a < .01 ? 'hidden' : 'visible'; r.e.style.transform = `translate3d(0,${((1 - ss(r.de, r.de + .30, u)) * 38 - ss(r.a - .24, r.a, u) * 34).toFixed(1)}px,0)`; if (r.e.classList.contains('der')) sd = Math.max(sd, a); else si = Math.max(si, a) }
    const k = ss(4.92, 5.22, u) * (1 - ss(5.54, 5.80, u)), f = post(), c = cajaFoto(), bajo = E.w / E.h < .9; f.uFoto.value = k; f.uCaja.value.set(...c); f.uGiro.value = -.035; f.uFla.value = Math.max(0, 1 - Math.abs(u - 4.86) / .075) * .9; const h = ss(7.02, 7.42, u);
    f.uSom.value.set(bajo ? 0 : si * .62 * (1 - k), bajo ? 0 : sd * .62 * (1 - k), bajo ? Math.max(si, sd) * .86 * (1 - k * .8) : 0, 0); f.uAp.value = 1 - .30 * h; f.uX.value = 1; f.uB.value = .10; f.uFun.value = 0;
    p79.style.top = bajo ? `${((1 - c[1] + c[3]) * 100 + 2.4).toFixed(1)}vh` : ''; p79.style.opacity = ss(5.16, 5.30, u) * (1 - ss(5.46, 5.58, u)); hoy.style.opacity = ss(0, .3, h); hoy.style.visibility = h < .01 ? 'hidden' : 'visible'; hoy.style.transform = `translate3d(0,${((1 - h) * 62).toFixed(2)}vh,0) rotate(${(2.6 + (1 - h) * 7).toFixed(2)}deg)`; nota.style.opacity = u > .1 && u < .7 || u > 7.2 ? .8 : 0
  }
  /* — pared: del avance del scroll a la posición de la cámara, con una pausa en cada tela — */
  function lugar(s) { const [a, b, c] = TR, n = W.P.length - 1; if (s <= a) return { x: mix(W.XT, W.X(0), ss(.45, 1, s / a)), z: 0 }; if (s <= b) { const k = (s - a) / (b - a) * n; return { x: W.X(k - Math.sin(k * 2 * PI) / (2 * PI) * .82), z: 0 } } const k = ss(0, 1, clamp((s - b) / (c - b))); return { x: mix(W.X(n), CAL.X0, k), z: k } }
  const btP = () => $$('#par-l button'), ficha = $('#par-d'), pista = $('#par-p'); let actual = -2;
  function interfazC(s) {
    const [a, b, c] = TR, n = W.P.length - 1, i = s < a * .8 ? -1 : s > b + (c - b) * .5 ? 99 : Math.round(clamp((s - a) / (b - a)) * n); if (i !== actual) { actual = i; btP().forEach((e, j) => e.toggleAttribute('data-actual', j === i)); C.classList.toggle('en-telas', i >= 0 && i < 99) }
    const o = ss(b + (c - b) * .72, c + .02, s); ficha.style.opacity = o; ficha.style.visibility = o < .02 ? 'hidden' : 'visible'; ficha.style.transform = `translate3d(0,${((1 - o) * 30).toFixed(1)}px,0)`; pista.style.opacity = usada ? 0 : ss(a * .9, a * 1.15, s) * (1 - ss(a + (b - a) * .30, a + (b - a) * .36, s))
  }
  let usada = false, tSuelta = 0;

  /* — la mano: el puntero empuja la tela — */
  const v3 = {}; function rayo(cam, x, y, z) { const v = (v3.v ??= new THREE.Vector3()).set(x / E.w * 2 - 1, 1 - y / E.h * 2, .5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld), o = cam.position, k = (z - o.z) / (v.z - o.z); return [o.x + (v.x - o.x) * k, o.y + (v.y - o.y) * k] }
  const mueve = e => { const r = donde?.getBoundingClientRect(); if (!r) return; dedo = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), tipo: e.pointerType }; const R = P?.raton; if (e.pointerType === 'mouse') for (const s of [P, W]) if (s) { s.rx = (e.clientX / innerWidth - .5) * 2; s.ry = (.5 - e.clientY / innerHeight) * 2 } if (agarra) CAL.tira(...rayo(W.cam, dedo.x, dedo.y, .06)) };
  function laMano(cam, z, r, dt) { if (!dedo || (performance.now() - dedo.t > (dedo.tipo === 'mouse' ? 2600 : 260))) { mano = null; return null } const [x, y] = rayo(cam, dedo.x, dedo.y, z); if (!mano) return mano = { x, y, z: z + r * .55, r, vx: 0, vy: 0, vz: 0 }; const k = 1 - Math.exp(-dt * 22), nx = mix(mano.x, x, k), ny = mix(mano.y, y, k), L = 4; mano.vx = clamp((nx - mano.x) / Math.max(dt, .004), -L, L); mano.vy = clamp((ny - mano.y) / Math.max(dt, .004), -L, L); mano.x = nx; mano.y = ny; return mano }
  for (const c of [cH, cC]) { c.addEventListener('pointermove', mueve, { passive: true }); c.addEventListener('pointerleave', () => { dedo = null; APP.punto?.(null) }) }
  /* qué hay bajo el puntero en la pared: una foto, el calendario o nada */
  const bajo = e => { if (!W || actual < 0) return null; const r = cC.getBoundingClientRect(), [x, y] = rayo(W.cam, e.clientX - r.left, e.clientY - r.top, .02); if (actual === 99) return Math.abs(x - CAL.X0) < .2 && y < CAL.y + .1 && y > CAL.y - .52 ? 'hoja' : null; for (let i = 0; i < W.P.length; i++) { const p = W.P[i], o = p.oF.position; if (Math.abs(x - o.x) < p.ww / 2 && Math.abs(y - o.y) < p.hh / 2) return x < o.x - p.ww / 2 + (1 - p.a) * p.ww * 1.1 ? 'tela' : i } return null };
  let baja = null; cC.addEventListener('pointerdown', e => { if (e.target !== lz || e.button) return; mueve(e); baja = [e.clientX, e.clientY]; if (bajo(e) === 'hoja' && CAL.coge(...rayo(W.cam, dedo.x, dedo.y, .06))) { agarra = true; cC.setPointerCapture?.(e.pointerId) } });
  addEventListener('pointerup', e => { if (agarra) { agarra = false; CAL.deja(); if (baja && Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) < 7) CAL.arranca(); baja = null; return } if (!baja) return; const m = Math.hypot(e.clientX - baja[0], e.clientY - baja[1]); baja = null; if (m > 8) { usada = true; return } const q = bajo(e); if (typeof q === 'number') btP()[q].click(); else if (q === 'tela') { usada = true } });
  addEventListener('pointercancel', () => { if (agarra) { agarra = false; CAL.deja() } baja = null });
  cC.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const q = e.target === lz ? bajo(e) : null; lz.style.cursor = typeof q === 'number' ? 'zoom-in' : q === 'hoja' ? 'grab' : '' }, { passive: true });
  const irA = s => { const y = yC + s * (hC - hS); APP.lenis ? APP.lenis.scrollTo(y, { duration: 1.4, force: true }) : scrollTo({ top: y, behavior: 'smooth' }) };
  /* el índice lleva por la cuerda hasta la prenda; si ya se está delante, abre la foto. Con teclado, abre siempre */
  $('#par-l').addEventListener('click', e => { const b = e.target.closest('button'), i = b ? +b.dataset.i : -1; if (i >= 0 && e.detail > 0 && W && !muerto && i !== actual) { e.stopPropagation(); irA(TR[0] + (TR[1] - TR[0]) * i / 7) } });
  $('#par-l').addEventListener('focusin', e => { const i = +e.target.dataset.i; if (e.target.matches(':focus-visible') && i >= 0) irA(TR[0] + (TR[1] - TR[0]) * i / 7) });
  $('#dia-arranca').onclick = () => CAL?.arranca(); $('#dia-hoy').onclick = () => CAL?.ve(0);

  /* — bucle — */
  const f = t => {
    raf = 0; if (muerto || !E || document.hidden) return; const quien = vis.C && W ? 'C' : vis.H && P ? 'H' : null; if (!quien) return;
    const dt = Math.min(.05, (t - ult) / 1000 || .016); if (ult) { ritmo.push(Math.min(120, t - ult)); if (ritmo.length >= 30) { const m = ritmo.sort((a, b) => a - b)[15]; ritmo = []; if (m > 19 && E.calidad > .5) { E.calidad = Math.max(.5, E.calidad * clamp(Math.sqrt(15 / m), .7, .9)); E.ajusta() } } } ult = t; reloj += dt; cuadro(quien, dt); raf = requestAnimationFrame(f)
  };
  let gasto = 0; const cuesta = ms => { gasto += (ms - gasto) * .06; if (gasto > 7 && Tela.ritmo > .55) { Tela.ritmo = Math.max(.55, Tela.ritmo * .86); gasto = 5 } };
  function cuadro(quien, dt, forzado) {
    if (quien === 'H') {
      pon(cH); const m = metaU(); u = forzado ? m : Math.abs(m - u) > 2.2 ? m : u + (m - u) * (1 - Math.exp(-dt * 6)); quieta = u > 4.87 && u < 5.62; const d = quieta ? 0 : dt; tEsc += d; for (const k of ['x', 'y']) P.raton[k] += ((P['r' + k] || 0) - P.raton[k]) * (1 - Math.exp(-dt * 2.4)); P.estado(quieta ? 4.87 : u, d, tEsc); P.camara(u, reloj); P.mano = laMano(P.cam, .04, .17, dt); if (d) { const t0 = performance.now(); P.paso(d, tEsc); cuesta(performance.now() - t0) } interfazH(u); P.pinta(tEsc)
    } else {
      pon(cC); const m = metaW(); w = forzado ? m : Math.abs(m - w) > .3 ? m : w + (m - w) * (1 - Math.exp(-dt * 6.5)); tEsc += dt; const w1 = Math.min(1, w), L = lugar(clamp(w)); for (const k of ['x', 'y']) W.raton[k] += ((W['r' + k] || 0) - W.raton[k]) * (1 - Math.exp(-dt * 2.4)); const as = E.w / E.h, q = L.z, li = clamp(1 - hF - .045, .42, .8), ce = as < .9 ? clamp((5.3 - Math.max(1.0 / li, .64 / as) / 2.34 * 5.3) / 3.4, 0, .8) : .765; W.camara(L.x, reloj, { cerca: q * ce, cy: mix(1.17, CAL.y + (as < .9 ? .02 : .045), q), sx: as < .9 ? 0 : q * .23, sy: as < .9 ? q * (.5 - li / 2) : 0 }); W.luz(w < 0 ? w * 1.25 : clamp(w / TR[2]), L.x); W.mano = agarra ? null : laMano(W.cam, .20, .19, dt); if (q < .98) { const t0 = performance.now(); W.paso(dt, tEsc, L.x); cuesta(performance.now() - t0) } else W.P.forEach(p => { p.m.visible = p.oF.visible = false; p.lejos = true }); if (q > .02) CAL.paso(dt, tEsc); CAL.ver(q > .02); interfazC(w1);
      const p = post(); p.uFoto.value = 0; p.uFla.value = 0; p.uAp.value = 1; p.uB.value = .055; p.uSom.value.set(0, 0, 0, 0); { const ent = 1 / (hC / hS - 1), sal = ss(1 + ent * .10, 1 + ent * .95, w); p.uFun.value = w < .5 ? 1 - ss(-ent * .98, -ent * .06, w) : sal * .88; p.uFunC.value.set(...(w < .5 ? [.188, .133, .106] : [.085, .090, .125])) } p.uX.value = 1; W.pinta(tEsc)
    }
  }
  const marcha = () => { if (!raf && !manual) { ult = 0; ritmo = []; raf = requestAnimationFrame(f) } };
  if (location.hash === '#historia') setTimeout(() => { mide(); scrollTo(0, yH + APP.trasElArco()) }, 60);
  const ob = (el, k) => new IntersectionObserver(e => { vis[k] = e.at(-1).isIntersecting; if (vis[k]) { k === 'C' ? preparaPared() : prepara(); marcha() } else if (!manual) { clearTimeout(tSuelta); tSuelta = setTimeout(() => { if (E && !vis.H && !vis.C && (P || W)) E.suelta() }, 1500) } }).observe(el); ob(cH, 'H'); ob(cC, 'C');
  document.addEventListener('visibilitychange', () => document.hidden || marcha()); addEventListener('resize', () => { if (E && donde) { mide(); pon(donde) } });
  /* se preparan con tiempo: el puesto, dentro de la tienda; la pared, mientras se mira a Tanit */
  new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); prepara() } }, { rootMargin: '1800px' }).observe(H); new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); preparaPared() } }, { rootMargin: '2600px' }).observe(C);
  /* en el teléfono, la gráfica solo guarda las telas que están cerca */
  if (movil && !manual) for (const [el, que] of [[H, () => P], [C, () => W]]) new IntersectionObserver(e => { const s = que(), v = e.at(-1).isIntersecting; if (!s || muerto || v === !s.fuera) return; s.fuera = !v; v ? E.sube(s.esc) : E.deja(s.esc) }, { rootMargin: '2400px 0px' }).observe(el);
  { const e = () => (APP.listo && (APP.vuelo?.u ?? 13) > 6.6) ? prepara() : muerto || setTimeout(e, 500); e() }
  APP.escenas = { prepara, preparaPared, irA, TR, get W() { return W }, get E() { return E }, foto: (q, n = 60, dt = 1 / 60) => { for (let i = 0; i < n - 1; i++) { if (q === 'H') { tEsc += quieta ? 0 : dt; P.estado(quieta ? 4.87 : u, dt, tEsc); if (!quieta) P.paso(dt, tEsc) } else { tEsc += dt; const w1 = Math.min(1, w), L = lugar(clamp(w)); W.paso(dt, tEsc, L.x); CAL.paso(dt, tEsc) } } cuadro(q, dt, true) }, pre: (q, s) => { if (q === 'H') u = s; else w = s } };
})();

/* ═════════ CIELO ═════════ */
(() => {
  const sec = $('#cielo'), cv = $('#c-cielo'), tz = $('#c-trazo'), x2 = tz.getContext('2d'), iD = $('#ci-dia'), iH = $('#ci-hora'), marco = $('.ci-v');
  const E = { dia: HOY, min: 1080 }, V = { az: 232, fov: 62, s: null }; let O = ocaso(ANO, HOY), S, L, W = 1, H = 1, px = 1, visto = false, tween = null, gl = null, P = null, un = {}, listo = false, cq = 1, trazado = '', ritmo = [], tAnt = 0;
  iD.max = 365; iD.value = HOY; E.min = Math.round(O.mar) - 24;
  const tam = [0, 2048, 4096];
  /* en verano el sol se esconde antes detrás de la ladera, y con él su reflejo */
  const libre = () => { const p = perfil(S.az); return p > .15 ? .10 + .90 * clamp((S.ver - p) / .5 + .5) : 1 };
  const hY = () => H * (W > 820 ? .70 : .72);
  function calcula() { const t = local(ANO, E.dia, E.min); S = sol(t); L = luna(t); if (O.dia !== E.dia) { O = ocaso(ANO, E.dia); O.dia = E.dia } }
  function textos() {
    calcula();
    const t = local(ANO, E.dia, E.min), T = APP.t, d = Math.round(O.az - VEDRA), tO = local(ANO, E.dia, O.mar), l = luna(tO);
    iD.value = E.dia; iH.min = Math.round(O.mar) - 200; iH.max = Math.round(O.mar) + 130; iH.value = Math.round(E.min);
    pon1('#ci-diav', fmt(t, { day: 'numeric', month: 'long' })); pon1('#ci-horav', hhmm(t)); iD.setAttribute('aria-valuetext', $('#ci-diav').textContent); iH.setAttribute('aria-valuetext', $('#ci-horav').textContent);
    pon1('#ci-f1', hhmm(tO)); pon1('#ci-f2', `${fase(l)}, ${Math.round(l.luz * 100)}\u00a0%`); pon1('#ci-f3', `${d}°`);
    pon1('#ci-frase', O.tierra ? T('cielo.tierra').replace('{h}', hhmm(local(ANO, E.dia, O.tierra))) : T('cielo.mar'));
    $$('[data-dia]').forEach(b => b.setAttribute('aria-pressed', diaDe(b.dataset.dia) === E.dia));
  }
  const diaDe = k => k === 'hoy' ? HOY : { invierno: [11, 21], equi: [2, 20], verano: [5, 21] }[k].reduce((m, d) => Math.round((Date.UTC(ANO, m, d) - Date.UTC(ANO, 0, 1)) / 864e5) + 1);
  /* encuadre: es Vedrà y el lugar del ocaso caben siempre juntos en pantallas anchas */
  const meta = () => W > 820 ? (() => { const f = clamp(O.az + 7 - 207, 56, 104); return [207 + f / 2, f] })() : [clamp(O.az - 6, 224, 300), 42];

  const FS = /* glsl */`#version 300 es
  precision highp float; uniform vec2 R; uniform vec4 uV; uniform vec3 uS; uniform vec4 uL; uniform vec3 uLo; uniform float uT; uniform sampler2D tI,tIc; out vec4 o;
` + GL_CIELO + /* glsl */`  void main(){ vec2 q=gl_FragCoord.xy; float az=uV.x+(q.x-R.x*.5)*uV.y,al=(q.y-uV.z)*uV.y; vec3 c;
    if(al>=0.){ c=cielo(az,al);
      float es=smoothstep(-5.,-13.,uS.y); if(es>0.){ vec2 g=vec2(az,al)*2.6,i=floor(g); float r=h1(i); vec2 f=fract(g)-.5-(vec2(h1(i+3.),h1(i+9.))-.5)*.7; float tw=.75+.25*sin(uT*(1.+r*3.)+r*40.); c+=vec3(.95,.93,.88)*smoothstep(.11,.0,length(f))*step(.80,r)*pow(fract(r*57.),3.)*es*tw*smoothstep(.5,7.,al); }
      vec2 dl=vec2((az-uL.x)*cos(radians(al)),al-uL.y)/.95; float rl=length(dl); if(rl<1.06&&uL.y>-2.){ vec3 n=vec3(dl,sqrt(max(0.,1.-rl*rl))); vec3 s=vec3(sin(uL.w),0.,-cos(uL.w)); float a=.35; s.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*s.xy; float li=smoothstep(-.04,.22,dot(n,s))*(.80+.30*fb(dl*2.1+4.)); float no=smoothstep(3.,-6.,uS.y); c=mix(c,mix(c+vec3(.72,.70,.64)*li*.5,vec3(.96,.91,.80)*li+vec3(.03,.035,.05),no),smoothstep(1.05,.97,rl)*max(no,li)); }
      c=nubes(c,az,al); float rs=length(vec2((az-uS.x),(al-uS.y)*mix(1.16,1.,smoothstep(0.,6.,uS.y)))); vec3 ds=mix(mix(vec3(6.,3.6,2.),vec3(3.,1.5,.75),smoothstep(.10,.58,rs)),vec3(7.,5.4,3.8),smoothstep(0.,11.,uS.y)); float bs=max(.05,uLo.z*.8); c=mix(c,ds,smoothstep(.57+bs,.57-bs,rs));
      vec4 t=tierra(az,al); if(t.a>.01) c=mix(c,pinta(t,az,al),smoothstep(.12,.88,t.a));
    } else { float b=-al,d=5.65/tan(radians(b)); vec2 p=vec2((az-uV.x)*.0175*d,d); float lj=smoothstep(40.,1500.,d);
      float n1=fb(vec2(p.x*.16,p.y*.10+uT*.10)),n2=fb(vec2(p.x*.55+uT*.06,p.y*.34-uT*.16)+n1*1.5),n3=fb(vec2(az*2.1+uT*.12,log(d)*13.+uT*.35)+n1*1.3); float s=(n1-.5)*.9+(n2-.5)*mix(.9,.15,lj)+(n3-.5)*.55;
      float ar=b*.55+abs(s)*mix(17.,3.2,lj)+.25,zr=az+s*mix(5.,.9,lj); vec3 rf=nubes(cielo(zr,ar),zr,ar); vec4 t=tierra(zr,b*.9+max(s,0.)*2.2); if(t.a>.1) rf=mix(rf,pinta(t,zr,b),.72*smoothstep(.2,.8,t.a));
      float F=mix(.30,.88,exp(-b/4.6)); vec3 ho=mix(vec3(.010,.022,.036),vec3(.030,.125,.150),smoothstep(-5.,12.,uS.y)); c=mix(ho,rf,clamp(F+s*.28,.08,.95));
      float ds=(az-uS.x)/(1.1+b*.62),br=smoothstep(.46,.80,n2*.52+n3*.62+exp(-ds*ds)*.16); c+=vec3(1.45,.66,.32)*exp(-ds*ds)*br*smoothstep(-1.5,1.2,uS.y)*uS.z*mix(1.,.55,smoothstep(9.,24.,uS.y))*exp(-b/16.);
      float dm=(az-uL.x)/(1.0+b*.55); c+=vec3(.62,.70,.82)*exp(-dm*dm)*br*uL.z*smoothstep(0.,2.,uL.y)*smoothstep(0.,-9.,uS.y)*.75*exp(-b/16.);
      if(b<.5){ /* bruma del horizonte; al pie de las laderas cercanas no hay */ vec4 t0=tierra(az,.3); c=mix(c,cielo(az,.1),smoothstep(.5,.0,b)*.6*(1.-t0.a*(1.-smoothstep(900.,2600.,gD)))); } }
    /* lo que se pasa de brillo se aclara hacia un blanco cálido, sin virar a limón */
    c=c*(1.+c*.18)/(1.+c*.42); float mx=max(c.r,max(c.g,c.b)); if(mx>.90){ float q=mx-.90; c=mix(c*(.90+.10*(1.-exp(-q*10.)))/mx,vec3(1.,.955,.85),1.-exp(-q*.80)); } c=pow(max(c,0.),vec3(.93)); c+=(h1(q+fract(uT)*61.)-.5)*.018; o=vec4(c,1.); }`;
  async function prepara() {
    if (gl !== null) return; gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }) || false; if (!gl) { marco.classList.add('sin-gl'); return }
    const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h }; P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0.,1.); }')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); { const k = gl.getExtension('KHR_parallel_shader_compile'); if (k) while (!gl.getProgramParameter(P, k.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 40)) }
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(P), gl.getShaderInfoLog(gl.getAttachedShaders(P)[1])); gl = false; marco.classList.add('sin-gl'); return } gl.useProgram(P); for (const n of ['R', 'uV', 'uS', 'uL', 'uLo', 'uT', 'tI', 'tIc']) un[n] = gl.getUniformLocation(P, n);
    const maxT = gl.getParameter(gl.MAX_TEXTURE_SIZE); for (const [i, n] of [[1, 'tierra_n'], [2, 'tierra_c']]) { const im = await APP.atlas(n); tam[i] = im.width; if (im.width > maxT) { gl = false; marco.classList.add('sin-gl'); return } gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); im.close() }
    gl.uniform1i(un.tI, 1); gl.uniform1i(un.tIc, 2); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = false; APP.perdida(() => marco.classList.add('sin-gl'), marco) }); listo = true; talla(); pinta(performance.now()); { const b = new Uint8Array(4), lee = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); lee(); const t = performance.now(); pinta(t); lee(); const ms = performance.now() - t; if (ms > 12) { cq = clamp(Math.sqrt(10 / ms), .5, 1); talla(); pinta(performance.now()) } } marco.classList.add('lista');
  }
  function talla() { const r = marco.getBoundingClientRect(); W = r.width; H = r.height; px = Math.min(Math.min(devicePixelRatio || 1, 1.5) * (movil ? .8 : .9), Math.sqrt(2.4e6 / Math.max(1, W * H))) * cq; const a = Math.round(W * px), b = Math.round(H * px); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b } const d = Math.min(devicePixelRatio || 1, 2), a2 = Math.round(W * d), b2 = Math.round(H * d); if (tz.width !== a2 || tz.height !== b2) { tz.width = a2; tz.height = b2 } x2.setTransform(d, 0, 0, d, 0, 0); trazado = ''; [V.az, V.fov] = meta() }
  const X = az => (az - V.az) / V.fov * W + W / 2, Y = al => hY() - al / V.fov * W;
  function trazo() {
    const k = [E.dia, E.min.toFixed(1), V.az.toFixed(2), V.fov.toFixed(2)].join(); if (k === trazado) return; trazado = k;
    x2.clearRect(0, 0, W, H); x2.lineWidth = 1; x2.font = 'italic 17px "Times New Roman","Times aZIBI",serif'; x2.textAlign = 'center'; x2.strokeStyle = x2.fillStyle = '#FAF8F3';
    /* recorrido del sol en el día elegido, con una marca por hora */
    x2.globalAlpha = .62; x2.setLineDash([1, 6]); x2.lineCap = 'round'; x2.lineWidth = 1.5; x2.beginPath(); let y0 = true; for (let m = 600; m <= O.mar + 4; m += 6) { const s = sol(local(ANO, E.dia, m)); if (s.ver < perfil(s.az) * .2 - .5) break; const a = X(s.az), b = Y(s.ver); if (b < H * (W > 820 ? .40 : .52)) continue; y0 ? x2.moveTo(a, b) : x2.lineTo(a, b); y0 = false } x2.stroke(); x2.setLineDash([]);
    for (let h = 11; h * 60 <= O.mar; h++) { const s = sol(local(ANO, E.dia, h * 60)), a = X(s.az), b = Y(s.ver); if (a < 30 || a > W - 30 || b < H * (W > 820 ? .43 : .54) || Math.abs(h * 60 - E.min) < 26) continue; x2.globalAlpha = .9; x2.beginPath(); x2.arc(a, b, 2.4, 0, 7); x2.fill(); x2.globalAlpha = .82; x2.fillText(`${h} h`, a, b - 11) }
    if (W <= 820) { /* en el teléfono, el nombre va encima: a la derecha pasa el sol */ const a = X(VEDRA - .3), b = Y(7.1); if (a > 38 && a < W - 38) { x2.globalAlpha = .85; x2.lineWidth = 1; x2.beginPath(); x2.moveTo(a, b); x2.lineTo(a, b - 20); x2.stroke(); x2.fillText('Es Vedrà', a, b - 28) } } else { const a = X(VEDRA + 5.1), b = Y(2.9); if (a > 8 && a < W - 130) { x2.globalAlpha = .85; x2.lineWidth = 1; x2.beginPath(); x2.moveTo(a, b); x2.lineTo(a + 30, b); x2.stroke(); x2.textAlign = 'left'; x2.fillText('Es Vedrà', a + 38, b + 5); x2.textAlign = 'center' } }
  }
  function pinta(t) {
    calcula(); const [az, f] = meta(); const k = QUIETO ? 1 : .07; V.az += (az - V.az) * k; V.fov += (f - V.fov) * k;
    if (gl && listo) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(un.R, cv.width, cv.height); gl.uniform4f(un.uV, V.az, V.fov / cv.width, (H - hY()) * px, 0); gl.uniform3f(un.uLo, ...APP.detalle([], V.fov / cv.width, tam[2], tam[1])); gl.uniform3f(un.uS, S.az, S.ver, libre()); gl.uniform4f(un.uL, L.az, L.alt, L.luz, L.crece ? Math.PI - L.inc : Math.PI + L.inc); gl.uniform1f(un.uT, QUIETO ? 20 : (t / 1000) % 1000); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    trazo();
  }
  let on = false; const bucle = t => { if (!on) return;
    if (tAnt) ritmo.push(Math.min(200, t - tAnt)); tAnt = t; if (ritmo.length >= 24) { const ms = ritmo.sort((a, b) => a - b)[12]; ritmo = []; if (ms > 18.5 && cq > .5) { cq = Math.max(.5, cq * .82); const { az, fov } = V; talla(); V.az = az; V.fov = fov } }
    pinta(t); if (!QUIETO) requestAnimationFrame(bucle) }, cambia = () => { textos(); if (QUIETO || !on) pinta(0) };
  const va = (o, d = 1.4) => { tween?.kill(); if (!gsap || QUIETO) { Object.assign(E, o); return cambia() } tween = gsap.to(E, { ...o, duration: d, ease: 'power2.inOut', onUpdate() { E.dia = Math.round(E.dia); textos() }, onComplete: textos }) };
  const pon = d => { const o = ocaso(ANO, d); va({ dia: d, min: Math.round(o.mar) - 24 }, 1.8) };
  iD.oninput = () => { tween?.kill(); const r = E.min - O.mar; E.dia = +iD.value; O = ocaso(ANO, E.dia); O.dia = E.dia; E.min = O.mar + r; cambia() }; iH.oninput = () => { tween?.kill(); E.min = +iH.value; cambia() };
  $$('[data-dia]').forEach(b => b.onclick = () => pon(diaDe(b.dataset.dia)));
  const pasa = (fin = 85, d = 13) => { tween?.kill(); if (!gsap || QUIETO) return va({ min: O.mar - 2 }); E.min = O.mar - 95; tween = gsap.to(E, { min: O.mar + fin, duration: d, ease: 'sine.inOut', onUpdate: textos }) }; $('#ci-ver').onclick = () => pasa();
  let ar = null; marco.addEventListener('pointerdown', e => { if (e.button) return; ar = [e.clientX, E.min]; tween?.kill(); marco.setPointerCapture(e.pointerId); marco.classList.add('mueve') });
  marco.addEventListener('pointermove', e => { if (!ar) return; E.min = clamp(ar[1] + (e.clientX - ar[0]) * V.fov / W * 4.4, O.mar - 200, O.mar + 130); cambia() }); ['pointerup', 'pointercancel'].forEach(t => marco.addEventListener(t, () => { ar = null; marco.classList.remove('mueve') }));
  addEventListener('resize', () => { talla(); pinta(0) }); APP.alCambiar.push(cambia); talla(); calcula(); textos(); trazo();
  new IntersectionObserver(e => { if (!e[0].isIntersecting) return; prepara() }, { rootMargin: '1400px' }).observe(sec); if (!QUIETO) trasVuelo(prepara);
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { tAnt = 0; ritmo = []; requestAnimationFrame(bucle) } on = v }).observe(marco);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !visto) { visto = true; o.disconnect(); if (!QUIETO && !APP.manual) pasa(11, 10) /* al llegar, se queda en el resplandor de después */ } }, { threshold: .55 }).observe(marco);
  APP.cielo = { pon: (d, m) => { tween?.kill(); visto = true; E.dia = d; O = ocaso(ANO, d); O.dia = d; E.min = O.mar + m; [V.az, V.fov] = meta(); textos(); pinta(9000) }, get E() { return E }, get listo() { return listo }, prepara,
    /* el cielo de ese instante, a cualquier tamaño, para la postal */
    async foto(w, h) { await prepara(); for (let i = 0; i < 80 && gl && !listo; i++) await new Promise(r => setTimeout(r, 100)); if (!gl || !listo) return null; calcula(); const k = movil ? 1 : 1.5, a = Math.round(w * k), b = Math.round(h * k), f = clamp(O.az + 7 - 207, 56, 104), t = gl.createTexture(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, a, b); gl.uniform2f(un.R, a, b); gl.uniform4f(un.uV, 207 + f / 2, f / a, b * .30, 0); gl.uniform3f(un.uLo, ...APP.detalle([], f / a, tam[2], tam[1])); gl.uniform3f(un.uS, S.az, S.ver, libre()); gl.uniform4f(un.uL, L.az, L.alt, L.luz, L.crece ? Math.PI - L.inc : Math.PI + L.inc); gl.uniform1f(un.uT, 37.4); gl.drawArrays(gl.TRIANGLES, 0, 3); const d = new Uint8Array(a * b * 4); gl.readPixels(0, 0, a, b, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(t);
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = a; c.height = b; const im = x.createImageData(a, b); for (let j = 0; j < b; j++) im.data.set(d.subarray((b - 1 - j) * a * 4, (b - j) * a * 4), j * a * 4); x.putImageData(im, 0, 0); return c } };
})();


/* ═══════════════════════════════════════════════════════════════════
   POSTAL — la puesta elegida, con el cielo de ese día y esa hora, sello y matasellos. Se dibuja en el dispositivo: nada sale de él si no se comparte.
   Y la misma cita, en un archivo .ics para el calendario.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  const d = $('#postal'), cv = $('#postal-c'), tx = $('#postal-x'), env = $('#postal-env'), gua = $('#postal-gua'); if (!d) return;
  const AN = 1800, AL = 1200, B = 54, HI = 918, F = '"Times New Roman","Times aZIBI",Times,serif', TINTA = '#10283A', COBRE = '#8A4B22'; let cielo = null, sello = null, rot = null, dat = null;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] };
  const svg = async (id, w, h, caja, col) => { const s = $(id).innerHTML.replace(/currentColor/g, col).replace(/var\(--gris[^)]*\)/g, '#6f7075').replace(/id="[^"]*"/g, ''), im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja || $(id).getAttribute('viewBox')}" width="${w}" height="${h}">${s}</svg>`); await im.decode(); return im };
  const azar = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);

  /* el sello: el grabado de es Vedrà en cobre sobre papel azul */
  async function creaSello(hora) {
    const w = 236, h = 300, k = 2, [c, x] = lienzo((w + 20) * k, (h + 20) * k); x.scale(k, k); x.translate(10, 10);
    const paso = 18.15, r = 5.6; x.beginPath(); x.rect(0, 0, w, h); x.fillStyle = '#F6F2E8'; x.shadowColor = 'rgba(10,18,28,.42)'; x.shadowBlur = 9 * k; x.shadowOffsetY = 3 * k; x.fill(); x.shadowColor = 'transparent';
    x.globalCompositeOperation = 'destination-out'; for (const [a, b, dx, dy, n] of [[0, 0, 1, 0, w / paso], [0, h, 1, 0, w / paso], [0, 0, 0, 1, h / paso], [w, 0, 0, 1, h / paso]]) for (let i = 0; i <= n + .01; i++) { x.beginPath(); x.arc(a + dx * i * paso, b + dy * i * paso, r, 0, 7); x.fill() } x.globalCompositeOperation = 'source-over';
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#B9CFD8'); g.addColorStop(1, '#93B0BC'); x.fillStyle = g; x.fillRect(16, 16, w - 32, h - 32); x.strokeStyle = COBRE; x.lineWidth = 1; x.strokeRect(21, 21, w - 42, h - 42);
    const b = await createImageBitmap(await dato('g_isla')), sx = b.width * .515, [ci, xi] = lienzo(Math.round(b.width - sx), b.height); xi.drawImage(b, -sx, 0); const q = xi.getImageData(0, 0, ci.width, ci.height), p = q.data; for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i]; p[i] = 122; p[i + 1] = 64; p[i + 2] = 28 } xi.putImageData(q, 0, 0);
    const iw = w - 50, ih = iw * ci.height / ci.width; x.drawImage(ci, 25, h - 84 - ih, iw, ih); x.beginPath(); x.moveTo(25, h - 84); x.lineTo(w - 25, h - 84); x.stroke(); const m = await svg('#azibi', 1296, 376, null, COBRE); x.drawImage(m, 34, 34, 112, 112 * 376 / 1296); x.fillStyle = COBRE; x.font = `italic 21px ${F}`; x.textAlign = 'left'; x.fillText("Cala d'Hort", 32, h - 52); x.font = `italic 17px ${F}`; x.fillText('Ibiza', 32, h - 32); x.font = `27px ${F}`; x.textAlign = 'right'; x.fillText(hora, w - 31, h - 33); return c
  }
  /* el matasellos, con la tinta un poco comida */
  function matasellos(dia, hora) {
    const [c, x] = lienzo(620, 300), R = 108, cx = 440, cy = 150, r = azar(dat.n * 7919 + 13); x.strokeStyle = x.fillStyle = TINTA; x.lineWidth = 3.4; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R - 36, 0, 7); x.stroke();
    const arco = (t, a0, s, rad) => { x.font = `25px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; const l = [...t], an = l.map(q => x.measureText(q).width + 3.2), su = an.reduce((a, b) => a + b, 0); let a = a0 - s * su / 2 / rad; l.forEach((q, i) => { a += s * an[i] / 2 / rad; x.save(); x.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); x.rotate(a + s * Math.PI / 2); x.fillText(q, 0, 0); x.restore(); a += s * an[i] / 2 / rad }) }; arco("CALA D'HORT", -Math.PI / 2, 1, R - 18); arco('IBIZA', Math.PI / 2, -1, R - 18);
    x.font = `31px ${F}`; x.fillText(dia, cx, cy - 13); x.font = `italic 25px ${F}`; x.fillText(hora, cx, cy + 20); x.lineWidth = 3.4; for (let k = 0; k < 5; k++) { x.beginPath(); for (let i = 0; i <= 80; i++) { const X = i / 80 * 318, Y = cy - 60 + k * 30 + Math.sin(X / 25) * 7; i ? x.lineTo(X, Y) : x.moveTo(X, Y) } x.stroke() }
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { x.globalAlpha = r() * .85; x.beginPath(); x.arc(r() * 620, r() * 300, r() * 2.3, 0, 7); x.fill() } return c
  }
  /* un día que ya ha pasado este año es el del año que viene */
  function datos() { const E = APP.cielo.E, a = E.dia < HOY ? ANO + 1 : ANO, o = ocaso(a, E.dia), t = local(a, E.dia, E.min), tO = local(a, E.dia, o.mar); return { n: E.dia, o, t, tO } }
  function compone() {
    if (!cielo) return; cv.width = AN; cv.height = AL; const x = cv.getContext('2d'), r = azar(5); x.fillStyle = '#F7F4EC'; x.fillRect(0, 0, AN, AL); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(110,90,60,${r() * .035})`; x.fillRect(r() * AN, r() * AL, 2 + r() * 26, 1) } x.drawImage(cielo, B, B, AN - 2 * B, HI); x.strokeStyle = 'rgba(20,20,20,.16)'; x.lineWidth = 1; x.strokeRect(B + .5, B + .5, AN - 2 * B - 1, HI - 1);
    const mat = matasellos(fmt(dat.tO, { day: '2-digit', month: '2-digit', year: '2-digit' }), hhmm(dat.tO)); x.save(); x.translate(AN - B - 172, B + 194); x.rotate(.035); x.drawImage(sello, -128, -160, 256, 320); x.restore(); x.save(); x.globalAlpha = .82; x.globalCompositeOperation = 'multiply'; x.translate(AN - B - 408, B + 262); x.rotate(-.14); x.drawImage(mat, -310, -150); x.restore();
    const T = tx.value.trim(), fe = fmt(dat.tO, { day: 'numeric', month: 'long', year: 'numeric' }), y0 = B + HI, y1 = AL - B * .55, mx = 1150; let z = 70; x.fillStyle = TINTA; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const t1 = T || "Cala d'Hort, Ibiza"; do { x.font = `italic ${z}px ${F}`; z -= 2 } while (x.measureText(t1).width > mx && z > 30); const c = (y0 + y1) / 2; x.fillText(t1, B + 4, c + 4); x.fillStyle = COBRE; x.font = `36px ${F}`; x.fillText(`${mayus(fe)}. ${APP.t('postal.sol').replace('{h}', hhmm(dat.tO))}`, B + 6, c + 58); x.drawImage(rot, AN - B - 390, c - 26, 390, 390 * 188 / 1378)
  }
  const mayus = s => s[0].toUpperCase() + s.slice(1);
  async function abre() {
    dat = datos(); d.showModal(); document.body.style.overflow = 'hidden'; const [e, xe] = lienzo(AN, AL); cv.width = AN; cv.height = AL; cv.getContext('2d').drawImage(e, 0, 0); await new Promise(r => setTimeout(r, 60)); await document.fonts?.ready;
    const w = AN - 2 * B; cielo = await APP.cielo.foto(w, HI); if (!cielo) { const [c, x] = lienzo(w, HI), g = x.createLinearGradient(0, 0, 0, HI); [[0, '#39455c'], [.45, '#a5798a'], [.68, '#f0a765'], [.70, '#51627a'], [1, '#101a28']].forEach(q => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0, 0, w, HI); cielo = c }
    rot ??= await svg('#rotulo', 1378, 188, null, '#2b93c8'); sello = await creaSello(hhmm(dat.tO)); compone(); if (gsap && !QUIETO) gsap.fromTo(cv, { rotateX: 58, rotateZ: -5, y: 120, opacity: 0, transformPerspective: 1400 }, { rotateX: 0, rotateZ: 0, y: 0, opacity: 1, duration: 1.1, ease: 'power3.out' })
  }
  const archivo = () => new Promise(r => cv.toBlob(b => r(new File([b], `cala-dhort-${fmt(dat.tO, { year: 'numeric' })}-${String(dat.n).padStart(3, '0')}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', .93));
  const baja = async f => { const g = window.GUARDA && await Promise.race([window.GUARDA, new Promise(r => setTimeout(r, 1500))]); if (g) { try { await g.save({ filename: f.name, data: f }) } catch { } return } const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4e4) };
  $('#ci-postal').onclick = abre; let td = 0; tx.addEventListener('input', () => { clearTimeout(td); td = setTimeout(compone, 90) });
  { let ok = false; try { ok = !!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }) } catch {} env.hidden = !ok }
  env.onclick = async () => { const f = await archivo(); try { await navigator.share({ files: [f], title: APP.t('postal.titulo') }) } catch (e) { if (e.name !== 'AbortError') baja(f) } }; gua.onclick = async () => baja(await archivo());
  d.addEventListener('close', () => { document.body.style.overflow = ''; cielo = null; cv.width = cv.height = 1 }); d.addEventListener('click', e => { if (e.target === d || e.target === d.firstElementChild) d.close() });

  /* la cita: de media hora antes a veinte minutos después; si el día ya ha pasado, el año que viene */
  $('#ci-guardar').onclick = () => {
    const E = APP.cielo.E, a = E.dia < HOY ? ANO + 1 : ANO, o = ocaso(a, E.dia), t = local(a, E.dia, o.mar), z = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''), es = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), dob = l => { const b = new TextEncoder(); let o = '', n = 0; for (const c of l) { const k = b.encode(c).length; if (n + k > 73) { o += '\r\n '; n = 1 } o += c; n += k } return o };
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//aZIBI//Cala d Hort//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:puesta-${a}-${E.dia}@azibi`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(t - 18e5)}`, `DTEND:${z(t + 12e5)}`, `SUMMARY:${es(APP.t('cielo.evento'))}`, `LOCATION:${es("Cala d'Hort, 07830 Sant Josep de sa Talaia, Ibiza")}`, 'GEO:38.88997;1.22493', `DESCRIPTION:${es(`${APP.t('postal.sol').replace('{h}', hhmm(t))}. ${APP.t('cielo.nota')}`)}`, `URL:${APP.RECURSOS.enlaces.mapa}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT2H', `DESCRIPTION:${es(APP.t('cielo.evento'))}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    baja(new File([L.map(dob).join('\r\n') + '\r\n'], `puesta-de-sol-cala-dhort-${a}-${String(E.dia).padStart(3, '0')}.ics`, { type: 'text/calendar' }))
  };
  APP.postal = { abre, compone }
})();

/* ═════════ TANIT ═════════ */
/* cuatro piezas esculpidas que se deshacen en granos y vuelven a formarse; las mallas se modelan en hilos aparte */
function taller() {
  onmessage = ({ data: { cual, fino, NG, rel } }) => {
    let s = 9 + cual; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, hy = Math.hypot, mx = (a, b, t) => a + (b - a) * t, sm = (a, b, k) => { const h = cl(.5 + .5 * (b - a) / k); return mx(b, a, h) - k * h * (1 - h) }, st = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v) };
    const h3 = (x, y, z) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295 };
    const ruido = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = st(0, 1, x - i), v = st(0, 1, y - j), w = st(0, 1, z - k); return mx(mx(mx(h3(i, j, k), h3(i + 1, j, k), u), mx(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), mx(mx(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), mx(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) };
    const fbm = (x, y, z) => ruido(x, y, z) * .55 + ruido(x * 2.1, y * 2.1, z * 2.1) * .3 + ruido(x * 4.3, y * 4.3, z * 4.3) * .15;
    const eli = (x, y, z, a, b, c) => { const k0 = hy(x / a, y / b, z / c), k1 = hy(x / a / a, y / b / b, z / c / c); return k0 * (k0 - 1) / (k1 || 1e-6) }, cap = (x, y, z, a, b, r0, r1 = r0) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = cl(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)); return hy(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - mx(r0, r1, t) };
    const ex2 = (d, z, h, r) => { const a = d + r, b = Math.abs(z) - h + r; return Math.min(Math.max(a, b), 0) + hy(Math.max(a, 0), Math.max(b, 0)) - r };
    /* signo de Tanit: triángulo, barra y disco, en relieve de canto redondeado */
    const signo = (x, y, z) => {
      const ax = Math.abs(x), disco = ex2(hy(x, y - .66) - .315, z, .10, .035), hueco = hy(x, y - .66) - .235; let d = Math.max(disco, -ex2(hueco, z - .115, .045, .012));
      d = Math.min(d, ex2(hy(x, y - .66) - .085, z - .06, .035, .03));
      const n = hy(1.2, .66), t = Math.max((ax * 1.2 + (y - .24) * .66) / n, -.98 - y), ti = Math.max((ax * 1.2 + (y - .06) * .66) / n, -.88 - y), t3 = Math.max((ax * 1.2 + (y + .12) * .66) / n, -.80 - y);
      d = Math.min(d, Math.max(ex2(t, z, .10, .022), -ex2(ti, z - .125, .055, .012))); d = Math.min(d, ex2(t3, z - .065, .022, .016));
      const c = Math.min(cap(ax, y, z, [0, .27, 0], [.60, .27, 0], .062), cap(ax, y, z, [.60, .27, 0], [.665, .44, 0], .062, .05)); return sm(d, c, .03);
    };
    /* figura acampanada: campana, alas plegadas cruzadas por delante, tocado alto */
    const figura = (x, y, z) => {
      const q = cl((.34 - y) / 1.34), R = .235 + .245 * Math.pow(q, 1.15) + .02 * st(.93, 1, q), r = hy(x, z * 1.16), th = Math.atan2(x, z); let d = Math.max((r - R) * .82, y - .26, -1 - y); d = sm(d, eli(x, y - .20, z, .272, .165, .205), .10);
      if (y < .36 && z > -.25) { const ala = (k, g) => { const u = th * k, a = u - 1.25, b = y - .10, c = -.905, e = -.425, p = a * c * .62 + b * e, t = a * e * .62 - b * c; const w = .285 * Math.pow(cl(1 - p / 1.24), .62) * st(-.55, .1, p); const m = st(.02, -.02, Math.abs(t) - w) * st(1.3, 1.22, p); return m * (g + .0075 * Math.cos(t * 62) + .006 * Math.cos(p * 26 + Math.abs(t) * 34) * st(.1, -.1, t)) }; d -= Math.max(ala(1, .040), ala(-1, .018)) }
      d += .004 * Math.cos(th * 26) * st(-.55, -.8, y);
      d = Math.min(d, hy(r - .492, y + .965) - .022);
      const ax = Math.abs(x), Y = y - .60; d = sm(d, cap(x, y, z, [0, .30, 0], [0, .52, .01], .085, .075), .05); let c = eli(x, Y, z - .02, .125, .165, .135); c = sm(c, eli(x, Y + .12, z - .085, .055, .045, .05), .05);
      c = Math.max(c, -(eli(ax - .052, Y - .028, z - .158, .034, .021, .026))); c = sm(c, eli(ax - .052, Y - .024, z - .132, .024, .0125, .017), .006); c = sm(c, cap(x, Y, z, [0, .052, .142], [0, -.022, .172], .011, .019), .016); c = sm(c, cap(ax, Y, z, [.018, .058, .147], [.088, .048, .112], .0095), .018);
      c = sm(c, eli(x, Y + .058, z - .148, .032, .0085, .016), .006); c = sm(c, eli(x, Y + .078, z - .145, .025, .0095, .016), .006); d = Math.min(d, c);
      const ph = Math.atan2(Y, ax); let p = Math.max(eli(x, Y - .01, z + .022, .175, .195, .155), z - .095 + .25 * ax); p += .007 * Math.cos(ph * 24); d = sm(d, p, .012); d = sm(d, cap(ax, y, z, [.150, .60, .035], [.165, .33, .105], .042, .030) + .005 * Math.cos(y * 95), .02);
      const k = (y - .745) / .235, rk = mx(.135, .175, cl(k)); let kal = Math.max(Math.abs(hy(x, z + .012) - rk + .012) - .016, Math.abs(y - .862) - .118); kal = Math.min(kal, Math.max(hy(x, z + .012) - rk, Math.abs(y - .85) - .09), hy(hy(x, z + .012) - .178, y - .975) - .017, hy(hy(x, z + .012) - .142, y - .755) - .017); const an = Math.round(Math.atan2(x, z + .012) / .3927) * .3927; kal = Math.min(kal, hy(x - Math.sin(an) * .158, y - .865, z + .012 - Math.cos(an) * .158) - .023); d = Math.min(d, kal);
      d = Math.min(d, hy(ax - .150, Y + .055, z - .055) - .022); const cr = hy(x, y - .315); d = Math.min(d, Math.abs(cr - .165) < .05 && y < .33 && z > 0 ? hy(cr - .150, z - .185 + .30 * x * x) - .012 : 9); return d;
    };
    /* dónde conserva la figura su pan de oro: tocado, pendientes, collar y orla */
    const oroDe = (x, y, z) => {
      const ax = Math.abs(x), r = hy(x, z + .012); let o = 0;
      if (y > .735) o = Math.max(st(.03, .012, Math.abs(y - .975)), st(.03, .012, Math.abs(y - .755)), st(.04, .022, Math.abs(y - .865)) * st(.166, .178, r));
      o = Math.max(o, st(.04, .024, hy(ax - .150, y - .545, z - .055)));
      if (y < .34 && z > 0) o = Math.max(o, st(.024, .012, Math.abs(hy(x, y - .315) - .150)) * st(.12, .15, z));
      return Math.max(o, st(.04, .02, Math.abs(y + .965)));
    };
    const nor = (f, x, y, z, e = .0022) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e), n0 = a - b - c + d, n1 = -a - b + c + d, n2 = -a + b - c + d, l = hy(n0, n1, n2) || 1; return [n0 / l, n1 / l, n2 / l] };
    const lin = v => Math.pow(cl(v), 2.2);

    /* redes de superficie: un vértice por celda cortada, un cuadrilátero por arista con cambio de signo */
    const malla = (f, x0, x1, y0, y1, z0, z1, h, pinta) => {
      const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, F = new Float32Array(nx * ny * nz), B = 6, lejos = h * B * .87 * 1.3 + .012;
      for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
        const c = f(x0 + (bi + 2.5) * h, y0 + (bj + 2.5) * h, z0 + (bk + 2.5) * h), far = Math.abs(c) > lejos, ei = Math.min(nx, bi + B), ej = Math.min(ny, bj + B), ek = Math.min(nz, bk + B);
        for (let k = bk; k < ek; k++) for (let j = bj; j < ej; j++) { let o = bi + nx * (j + ny * k); for (let i = bi; i < ei; i++, o++) F[o] = far ? (c > 0 ? 1 : -1) : f(x0 + i * h, y0 + j * h, z0 + k * h) }
      }
      const V = new Int32Array(nx * ny * nz).fill(-1), P = [], sal = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], AR = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float64Array(8);
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const o = i + nx * (j + ny * k); let m = 0; for (let c = 0; c < 8; c++) { v[c] = F[o + sal[c]]; if (v[c] < 0) m |= 1 << c }
        if (!m || m === 255) continue;
        let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of AR) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++ }
        V[o] = P.length / 3; P.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
      }
      const I = [], quad = (a, b, c, d, dir) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; dir ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c) };
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const o = i + nx * (j + ny * k), a = F[o] < 0, X = 1, Y = nx, Z = nx * ny;
        if (a !== F[o + X] < 0) quad(V[o - Y - Z], V[o - Z], V[o], V[o - Y], a);
        if (a !== F[o + Y] < 0) quad(V[o - X - Z], V[o - X], V[o], V[o - Z], a);
        if (a !== F[o + Z] < 0) quad(V[o - X - Y], V[o - Y], V[o], V[o - X], a);
      }
      const nv = P.length / 3, pos = new Float32Array(P), no = new Float32Array(nv * 3), col = new Float32Array(nv * 3), mr = new Float32Array(nv * 2);
      for (let q = 0; q < nv; q++) {
        let x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2]; const n = nor(f, x, y, z), d = cl(f(x, y, z), -h, h); x -= n[0] * d; y -= n[1] * d; z -= n[2] * d;
        let occ = 0; for (const [p, w] of [[.025, 1.1], [.065, .55], [.16, .22]]) occ += Math.max(0, p - f(x + n[0] * p, y + n[1] * p, z + n[2] * p)) * w;
        pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z; no.set(n, q * 3); const t = pinta(x, y, z, n, cl(1 - occ * 11, .14, 1)); col.set([lin(t[0]), lin(t[1]), lin(t[2])], q * 3); mr.set([t[3], t[4]], q * 2);
      }
      return { pos, no, col, mr, idx: new Uint32Array(I) };
    };

    const rejilla = (nu, nv, punto) => { const nt = (nu + 1) * (nv + 1), pos = new Float32Array(nt * 3), no = new Float32Array(nt * 3), col = new Float32Array(nt * 3), mr = new Float32Array(nt * 2), I = [];
      for (let j = 0, q = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, q++) { const t = punto(i / nu, j / nv, i, j); pos.set(t.p, q * 3); no.set(t.n, q * 3); col.set(t.c.map(lin), q * 3); mr.set(t.m, q * 2); if (i < nu && j < nv && !t.no) { const a = q, b = q + 1, c = q + nu + 2, d = q + nu + 1; I.push(a, d, b, b, d, c) } }
      return { pos, no, col, mr, idx: new Uint32Array(I) } };

    const vedra = () => {
      const { q, w, h, sx, sz } = rel, A = (i, j) => q[cl(j, 0, h - 1) * w + cl(i, 0, w - 1)] * .5, K = 1 / 470;
      const alt = (u, v) => { const i = Math.floor(u), j = Math.floor(v); return mx(mx(A(i, j), A(i + 1, j), u - i), mx(A(i, j + 1), A(i + 1, j + 1), u - i), v - j) };
      let a = w, b = 0, c = h, d = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (A(i, j) > 2) { a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j) }
      a = Math.max(0, a - 3); c = Math.max(0, c - 3); b = Math.min(w - 1, b + 3); d = Math.min(h - 1, d + 3);
      const paso = fino ? 1.05 : 1.9, nu = Math.round((b - a) / paso), nv = Math.round((d - c) / paso), du = (b - a) / nu, dv = (d - c) / nv;
      const Y = (u, v) => { const y = alt(u, v); if (y <= .6) return -1.02; const r = (ruido(u * .9, v * .9, 1) - .5) * 5 + (ruido(u * 2.3, v * 2.3, 4) - .5) * 2.4; return Math.max(.3, y + r * st(3, 30, y)) * K - 1 };
      return rejilla(nu, nv, (fu, fv) => {
        const u = a + fu * (b - a), v = c + fv * (d - c), y = Y(u, v), ex = du * sx * K, ez = dv * sz * K, nx = (Y(u - du, v) - Y(u + du, v)) / (2 * ex), nz = (Y(u, v - dv) - Y(u, v + dv)) / (2 * ez), l = hy(nx, 1, nz), n = [nx / l, 1 / l, nz / l];
        const x = (u / w - .5) * w * sx * K, z = (v / h - .5) * h * sz * K, alto = (y + 1) / K;
        const medio = (Y(u - 6, v) + Y(u + 6, v) + Y(u, v - 6) + Y(u, v + 6)) / 4, ao = cl(1 - (medio - y) * 9, .42, 1.12), g = fbm(x * 14, y * 14, z * 14), estr = fbm(x * 4, y * 38, z * 4);
        let col = [.68, .57, .42];
        const risco = st(.72, .42, n[1]); col = col.map((v, k) => mx(v, [.60, .53, .45][k], risco));
        col = col.map((v, k) => mx(v, [.66, .44, .28][k], st(.55, .78, estr) * risco * .7));
        const mata = st(.50, .62, fbm(x * 22 + 7, y * 22, z * 22)) * st(.55, .82, n[1]) * st(12, 40, alto); col = col.map((v, k) => mx(v, [.35, .36, .22][k], mata * .85));
        const moja = st(16, 2, alto); col = col.map((v, k) => mx(v, [.30, .24, .18][k], moja));
        return { p: [x, y, z], n, c: col.map(v => v * (.66 + .66 * g) * mx(1, ao, .9)), m: [0, mx(.93, .42, moja)], no: alt(u, v) <= .6 && alt(u + du, v) <= .6 && alt(u, v + dv) <= .6 && alt(u + du, v + dv) <= .6 };
      });
    };

    const luna = () => {
      const cr = []; const nuevo = (n, a, b, e) => { for (let i = 0; i < n; i++) { const y = rnd() * 2 - 1, t = rnd() * 6.2832, r = Math.sqrt(1 - y * y); cr.push([Math.cos(t) * r, y, Math.sin(t) * r, a + b * Math.pow(rnd(), e)]) } };
      nuevo(16, .12, .20, 1.6); nuevo(90, .045, .07, 2); nuevo(340, .016, .03, 2);
      const R = .74, radio = (x, y, z) => { let d = (fbm(x * 3.1, y * 3.1, z * 3.1) - .5) * .022 + (fbm(x * 14, y * 14, z * 14) - .5) * .008;
        for (const c of cr) { const dx = x - c[0]; if (dx > c[3] * 1.6 || dx < -c[3] * 1.6) continue; const q = hy(dx, y - c[1], z - c[2]) / c[3]; if (q > 1.6) continue; const k = Math.pow(c[3], .85) * .14; d += q < 1 ? -k * (1 - q * q) + k * .55 * Math.pow(q, 6) : k * .55 * Math.exp(-(q - 1) * (q - 1) * 16) }
        return R * (1 + d) };
      const nu = fino ? 360 : 220, nv = fino ? 240 : 150;
      return rejilla(nu, nv, (fu, fv) => {
        const la = (.5 - fv) * Math.PI, lo = fu * 6.283185, x = Math.cos(la) * Math.cos(lo), y = Math.sin(la), z = -Math.cos(la) * Math.sin(lo), r = radio(x, y, z);
        const e = .007, t1 = [-Math.sin(lo), 0, -Math.cos(lo)], t2 = [-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)];
        const g = t => { const a = [x + t[0] * e, y + t[1] * e, z + t[2] * e], b = [x - t[0] * e, y - t[1] * e, z - t[2] * e], la_ = hy(...a), lb = hy(...b); return (radio(a[0] / la_, a[1] / la_, a[2] / la_) - radio(b[0] / lb, b[1] / lb, b[2] / lb)) / (2 * e * R) };
        const g1 = g(t1), g2 = g(t2), n = [x - g1 * t1[0] - g2 * t2[0], y - g1 * t1[1] - g2 * t2[1], z - g1 * t1[2] - g2 * t2[2]], l = hy(...n);
        const mar = st(.50, .62, fbm(x * 2.2 + 3, y * 2.2, z * 2.2)), grano = fbm(x * 19, y * 19, z * 19), alto = cl((r / R - 1) * 22, -.3, .3), t = (.86 - .34 * mar + alto * .4) * (.80 + .40 * grano);
        return { p: [x * r, y * r + .10, z * r], n: [n[0] / l, n[1] / l, n[2] / l], c: [t * .97, t * .92, t * .83], m: [0, .96] };
      });
    };

    const tinte = (a, b, t) => [mx(a[0], b[0], t), mx(a[1], b[1], t), mx(a[2], b[2], t)];
    const M = cual === 0 ? vedra() : cual === 1 ? luna()
      : cual === 2 ? malla(signo, -.80, .80, -1.03, 1.03, -.16, .18, fino ? .0072 : .0105, (x, y, z, n, ao) => {
        const g = fbm(x * 9, y * 9, z * 9), pat = cl(st(.46, .70, fbm(x * 4.5 + 9, y * 4.5, z * 4.5)) * .55 + (1 - ao) * 1.1);
        const c = tinte([.93, .72, .40], [.34, .28, .17], pat).map(v => v * (.86 + .28 * g) * mx(1, ao, .7)); return [...c, mx(1, .55, pat), mx(.27, .68, pat) + (g - .5) * .16];
      })
      : malla(figura, -.54, .54, -1.03, 1.03, -.47, .47, fino ? .0068 : .0100, (x, y, z, n, ao) => {
        const g = fbm(x * 11, y * 11, z * 11), m = fbm(x * 3.2 + 5, y * 3.2, z * 3.2);
        let c = tinte([.56, .36, .26], [.72, .53, .40], st(.36, .66, m)); c = tinte(c, [.44, .25, .17], (1 - ao) * .75).map(v => v * (.84 + .32 * g) * mx(1, ao, .55));
        const o = oroDe(x, y, z) * st(.24, .40, fbm(x * 26, y * 26, z * 26)); c = tinte(c, [1, .76, .36].map(v => v * mx(1, ao, .5)), o); return [...c, o, mx(.84, .30, o)];
      });

    /* granos: puntos repartidos por la superficie, ordenados de abajo arriba para que el vuelo sea coherente */
    const { pos, no, col, idx } = M, nt = idx.length / 3, acu = new Float64Array(nt); let tot = 0;
    for (let t = 0; t < nt; t++) { const a = idx[t * 3] * 3, b = idx[t * 3 + 1] * 3, c = idx[t * 3 + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]; tot += hy(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); acu[t] = tot }
    const G = [];
    for (let g = 0; g < NG; g++) { const r = (g + rnd()) / NG * tot; let a = 0, b = nt - 1; while (a < b) { const m = a + b >> 1; acu[m] < r ? a = m + 1 : b = m } const i = idx[a * 3], j = idx[a * 3 + 1], k = idx[a * 3 + 2]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v } const w = 1 - u - v, mz = A => [0, 1, 2].map(e => A[i * 3 + e] * w + A[j * 3 + e] * u + A[k * 3 + e] * v); const p = mz(pos); G.push({ p, n: mz(no), c: mz(col), o: p[1] + (rnd() - .5) * .35 }) }
    G.sort((a, b) => a.o - b.o);
    const gp = new Float32Array(NG * 3), gn = new Float32Array(NG * 3), gc = new Float32Array(NG * 3);
    G.forEach((v, i) => { gp.set(v.p, i * 3); gn.set(v.n, i * 3); gc.set(v.c, i * 3) });
    const fin = { ...M, gp, gn, gc }; postMessage(fin, Object.values(fin).map(a => a.buffer));
  };
}
(async () => {
  const sec = $('#tanit'), cv = $('#c-tanit'), pasos = $$('.tan-r'), guias = $$('.tan-g'), fN = $('#tan-fase'), marcas = $$('.tan-i button'), pista = $('.tan-ayuda');
  const L0 = luna(local(ANO, HOY, ocaso(ANO, HOY).mar)); const pintaFase = () => { fN.textContent = APP.t('tanit.fase').replace('{f}', fase(L0).toLowerCase()).replace('{n}', Math.round(L0.luz * 100)).replace(' %', '\u00a0%') }; pintaFase(); APP.alCambiar.push(pintaFase);
  marcas.forEach((b, j) => b.onclick = () => { const y = sec.offsetTop + (sec.offsetHeight - innerHeight) * [.2, 1.3, 2.3, 3.35][j] / 4.25; APP.lenis ? APP.lenis.scrollTo(y, { duration: 2.4 }) : scrollTo({ top: y, behavior: 'smooth' }) });
  if (QUIETO) return;
  await new Promise(r => { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); r() } }, { rootMargin: '2600px' }); o.observe(sec); APP.despiertaTanit = r; trasVuelo(() => setTimeout(r, 1200)) });
  if (APP.estatico || !gsap) return;
  let THREE, R; try { THREE = await import('three'); R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); R.debug.checkShaderErrors = /[?&]manual\b/.test(location.search) } catch { sec.classList.add('sin-gl'); return }
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; let parS = 0;
  let vivo = true; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; APP.perdida(() => sec.classList.add('sin-gl'), sec) });
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 30), G3 = new THREE.Group(); esc.add(G3);
  const FON = new THREE.Color(), fondo = k => R.setClearColor(FON.setRGB(mix(.188, .082, k), mix(.133, .054, k), mix(.106, .042, k), THREE.SRGBColorSpace), 1);

  /* estudio: cielo cálido y tres cajas de luz para los reflejos del metal */
  { const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 v; void main(){ vec3 c=mix(vec3(.035,.022,.016),vec3(.30,.21,.14),smoothstep(-.5,.1,v.y)); c=mix(c,vec3(.10,.085,.08),smoothstep(.1,.9,v.y)); gl_FragColor=vec4(c,1.); }' })));
    const caja = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m) };
    caja(5, 4, -5, 5, 5, 0xffe3bd, 5.5); caja(1.2, 7, 7, 1, 1, 0xffd39a, 4); caja(6, 1, 0, 2, -8, 0xfff0dc, 3); caja(2.5, 2.5, 4, 5, 6, 0xffffff, 2);
    const pm = new THREE.PMREMGenerator(R); esc.environment = pm.fromScene(e, .03).texture; pm.dispose() }
  const sol1 = new THREE.DirectionalLight(0xffe2bc, 3), canto = new THREE.DirectionalLight(0xffc98a, 2.2), aire = new THREE.HemisphereLight(0x8c7a6a, 0x1c120d, .5);
  sol1.castShadow = true; sol1.shadow.mapSize.setScalar(movil ? 1024 : 2048); Object.assign(sol1.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 1, far: 9 }); sol1.shadow.bias = -.0005; sol1.shadow.normalBias = .014; sol1.shadow.radius = 3;
  canto.position.set(2.6, 1.6, -3); esc.add(sol1, canto, aire);

  const RUIDO = `float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float rn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
    float dSale(vec3 p){ return clamp(rn(p*3.3)*.34+rn(p*11.)*.12+.54*(1.-(p.y+1.04)/2.08),0.,1.); }
    float dLlega(vec3 p){ return clamp(rn(p*3.3+7.)*.34+rn(p*11.)*.12+.54*(p.y+1.04)/2.08,0.,1.); }`;
  const BUMP = `vec3 relieve(vec3 N, float h, float k){ vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); vec3 r1=cross(py,N), r2=cross(N,px); float det=dot(px,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*N-k*g); }`;

  /* material de cada pieza: PBR con color, metal y rugosidad por vértice, poro fino y desintegración */
  const ROCA = `float em=1.-smoothstep(.42,.82,abs(normalize(vNo).y)); float can=rn(vec3(vObj.x*14.,vObj.y*3.,vObj.z*14.))*.5+rn(vec3(vObj.x*34.,vObj.y*7.,vObj.z*34.))*.32+rn(vec3(vObj.x*78.,vObj.y*18.,vObj.z*78.))*.18, est=rn(vec3(vObj.x*5.,vObj.y*58.,vObj.z*5.)+3.)*.6+rn(vec3(vObj.x*12.,vObj.y*131.,vObj.z*12.))*.4, gri=smoothstep(.02,.26,abs(rn(vObj*vec3(21.,11.,21.)+9.)-.5)*2.), pie=rn(vObj*95.)*.6+rn(vObj*210.)*.4;`;
  const pieza = (grano, fuerza, env, roca = false) => {
    const u = { uSale: { value: 0 }, uLlega: { value: 1.01 } };
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: env, side: THREE.DoubleSide });
    const corta = s => { s.uniforms.uSale = u.uSale; s.uniforms.uLlega = u.uLlega;
      s.vertexShader = 'varying vec3 vObj;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj=position;');
      s.fragmentShader = 'uniform float uSale,uLlega; varying vec3 vObj;\n' + RUIDO + '\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n float ds=uSale>0.?dSale(vObj):1., dl=uLlega<1.?dLlega(vObj):0.; if(ds<uSale || dl>uLlega) discard;') };
    m.onBeforeCompile = s => { corta(s);
      s.vertexShader = 'attribute vec2 aMR; varying vec2 vMR; varying vec3 vNo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMR=aMR; vNo=normal;');
      s.fragmentShader = 'varying vec2 vMR; varying vec3 vNo;\n' + s.fragmentShader
        .replace('void main() {', BUMP + '\nvoid main() {')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMR.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMR.x;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n normal=relieve(normal, rn(vObj*${grano.toFixed(1)})+.5*rn(vObj*${(grano * 2.7).toFixed(1)})${roca ? '+em*(can*3.8+est*1.3)+(1.-em)*pie*1.1' : ''}, ${fuerza.toFixed(4)});`)
        .replace('#include <color_fragment>', '#include <color_fragment>' + (roca ? `\n ${ROCA} diffuseColor.rgb*=mix(.70+.55*pie,(.46+.86*can)*(.70+.52*est)*mix(.90,1.,gri),em); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,.96,.78),em*smoothstep(.46,.74,est)*.55);` : ''))
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(.75,.45,.18)*max(uSale>0.?1.-smoothstep(uSale,uSale+.035,ds):0., uLlega<1.?smoothstep(uLlega-.035,uLlega,dl):0.);') };
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = corta;
    return { m, d, u };
  };
  const PIEZAS = [pieza(46, .0052, .55, true), pieza(34, .0035, .0), pieza(62, .0016, 1.15), pieza(78, .0022, .55)];

  /* arena: rizos concéntricos que respiran, con sombra de contacto */
  const uS = { uT: { value: 0 }, uR: { value: .6 } };
  { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x6e4c31), roughness: .92, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: .25 });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, uS);
      s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP=(modelMatrix*vec4(position,1.)).xyz; vP.x-=modelMatrix[3].x;');
      s.fragmentShader = 'uniform float uT,uR; varying vec3 vP;\n' + RUIDO + '\n' + s.fragmentShader.replace('void main() {', BUMP + '\nvoid main() {')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n float q=length(vP.xz); float on=sin(q*24.-uT*.8+rn(vP*2.3)*5.)*.62+rn(vP*58.)*.55+rn(vP*130.)*.35; normal=relieve(normal,on,.0095);')
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=.72+.56*rn(vP*90.); float r2=dot(vP.xz,vP.xz); diffuseColor.rgb*=1.-.72*exp(-r2/(uR*uR)*1.6); diffuseColor.a*=exp(-r2*.34);') };
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), m); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -1.012; suelo.receiveShadow = true; suelo.renderOrder = -1; G3.add(suelo); uS.malla = suelo }

  const dpr0 = () => Math.min(devicePixelRatio || 1, movil ? 1.75 : 1.5);
  const NG = movil ? 26000 : 70000;
  const rel = await (async () => { const b = new Uint8Array(await new Response((await dato('h_vedra')).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), w = 640, h = 554, n = w * h, q = new Int32Array(n); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const z = b[i] | b[i + n] << 8; q[i] = (z & 1 ? -((z + 1) >> 1) : z >> 1) + (x ? q[i - 1] : 0) + (y ? q[i - w] : 0) - (x && y ? q[i - w - 1] : 0) } return { q, w, h, sx: .017 * 86780 / 639, sz: .0115 * 111014 / 553 } })();
  const obra = URL.createObjectURL(new Blob([`(${taller})()`], { type: 'text/javascript' }));
  const encargos = [0, 1, 2, 3].map(cual => new Promise((ok, no) => { const t = new Worker(obra); t.onmessage = e => { ok(e.data); t.terminate() }; t.onerror = no; t.postMessage({ cual, fino: !movil, NG, rel: cual ? null : rel }) }));
  const formas = [], monta = (f, i) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.no, 3)); g.setAttribute('color', new THREE.BufferAttribute(f.col, 3)); g.setAttribute('aMR', new THREE.BufferAttribute(f.mr, 2)); g.setIndex(new THREE.BufferAttribute(f.idx, 1));
    const me = new THREE.Mesh(g, PIEZAS[i].m); me.customDepthMaterial = PIEZAS[i].d; me.castShadow = me.receiveShadow = true; me.frustumCulled = false; me.visible = false; G3.add(me);
    formas[i] = { me, gp: new THREE.BufferAttribute(f.gp, 3), gn: new THREE.BufferAttribute(f.gn, 3), gc: new THREE.BufferAttribute(f.gc, 3) };
  };
  (await Promise.all(encargos.slice(0, 2))).forEach(monta);
  let completo = false; const resto = Promise.all(encargos.slice(2)).then(f => { f.forEach((x, i) => monta(x, i + 2)); completo = true; if (APP.tanit) APP.tanit.listo = true });

  /* granos en vuelo */
  const U = { uM: { value: 0 }, uT: { value: 0 }, uModo: { value: 1 }, uPx: { value: 1 }, uL: { value: new THREE.Vector3(.5, .6, .7) } };
  const gg = new THREE.BufferGeometry(); { const a = new Float32Array(NG * 4); for (let i = 0; i < NG * 4; i++) a[i] = Math.random(); gg.setAttribute('aR', new THREE.BufferAttribute(a, 4)) }
  const granos = new THREE.Points(gg, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `attribute vec3 pB,nA,nB,cA,cB; attribute vec4 aR; uniform float uM,uT,uModo,uPx; uniform vec3 uL; varying vec3 vC; ${RUIDO}
    vec3 flujo(vec3 p,float t){ return vec3(sin(p.y*2.7+t*.7+p.z*1.9)+.5*sin(p.z*5.3-t),.6*sin(p.x*2.3+t*.5)+.5*sin(p.z*3.1+p.x*4.1+t*.8),sin(p.x*2.9-t*.6+p.y*2.1)+.5*sin(p.y*5.9+t)); }
    void main(){ vec3 r=aR.xyz-.5, A=position, B=pB, nb=nB, cb=cB; float ini, fin;
      if(uModo<.5){ ini=dSale(A)*.52; fin=.46+dLlega(B)*.52; }
      else if(uModo<1.5){ B=position; nb=nA; cb=cA; float q=.25+aR.y*2.2, a=aR.x*6.2832; A=vec3(sin(a)*q,-1.0,cos(a)*q); ini=aR.z*.3; fin=.46+dLlega(B)*.52; }
      else { B=A+vec3(2.9,.9+aR.y,-.7)*(.55+aR.y*.8)+r*1.6; nb=nA; cb=cA; ini=dSale(A)*.52; fin=ini+.75; }
      fin=max(fin,ini+.14); float t=clamp((uM-ini)/(fin-ini),0.,1.), k=t*t*(3.-2.*t), w=sin(3.14159*k);
      vec3 p=mix(A,B,k); p+=w*(flujo(p*1.25+aR.x*1.3,uT)*.17+r*.34); p.y+=w*.16*aR.y; float c=cos(w*.55*(aR.x+.3)), s=sin(w*.55*(aR.x+.3)); p.xz=mat2(c,-s,s,c)*p.xz; p.y=max(p.y,-1.0);
      vec3 n=normalize(mix(nA,nb,k)+r*.9*w+1e-4), base=mix(cA,cb,k); vec4 v=modelViewMatrix*vec4(p,1.); vec3 nw=normalize(mat3(modelMatrix)*n);
      float dif=max(dot(nw,uL),0.), brillo=pow(max(dot(normalize(nw+r*1.4),normalize(uL+vec3(0.,0.,1.))),0.),26.);
      vC=base*(.34+1.75*dif)+vec3(1.,.76,.42)*brillo*1.3*step(.55,aR.w);
      gl_Position=projectionMatrix*v; gl_PointSize=uPx*(.55+1.1*aR.w*aR.w+w*.35)/-v.z;
      if(t<=0.||t>=1.) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `varying vec3 vC; void main(){ vec2 q=gl_PointCoord-.5; if(dot(q,q)>.25) discard; gl_FragColor=vec4(vC,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); granos.frustumCulled = false; G3.add(granos);

  /* polvo suspendido, con profundidad de campo */
  const uP = { uT: U.uT, uPx: U.uPx, uO: { value: 1 } };
  { const n = movil ? 160 : 420, p = new Float32Array(n * 3), a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p.set([(Math.random() - .5) * 7, Math.random() * 2.6 - 1, (Math.random() - .5) * 3.4], i * 3); a.set([Math.random(), Math.random()], i * 2) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(a, 2));
    const polvo = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uP, transparent: true, depthWrite: false, vertexShader: 'attribute vec2 aR; uniform float uT,uPx,uO; varying float vA,vD; void main(){ vec3 p=position; p.x+=sin(uT*.11*(.4+aR.x)+aR.y*30.)*.35; p.y=mod(p.y+1.+uT*.022*(.3+aR.y),2.6)-1.; vec4 v=modelViewMatrix*vec4(p,1.); float foco=abs(-v.z-5.1); vD=clamp(foco*.55,0.,1.); gl_Position=projectionMatrix*v; gl_PointSize=uPx*(.8+aR.x*1.4+vD*vD*9.*aR.y)/-v.z; vA=uO*(.55-.43*vD)*(.5+.5*sin(uT*(.5+aR.x)+aR.y*20.)); }', fragmentShader: 'varying float vA,vD; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; gl_FragColor=vec4(vec3(.93,.76,.52),vA*smoothstep(1.,mix(.6,.1,vD),r)); }' }));
    polvo.frustumCulled = false; esc.add(polvo) }

  let W = 1, H = 1, dpr = 1, on = false, meta = 0, p = 0, ult = 0, lx = .4, ly = .5, tx = .4, ty = .5, seg = null, ritmo = [], baja = 1, giro = 0, vg = 0, arr = null, reloj = 0;
  const talla = () => { const r = cv.parentElement.getBoundingClientRect(), d = dpr0() * baja; if (W === r.width && H === r.height && d === dpr && ult) return; W = r.width; H = r.height; dpr = d; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); U.uPx.value = H * dpr * (movil ? .0125 : .0118) }; talla(); addEventListener('resize', talla);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2 } if (arr) { vg = (e.clientX - arr) * .006; giro += vg; arr = e.clientX } }, { passive: true });
  cv.addEventListener('pointerdown', e => { if (e.button) return; arr = e.clientX; vg = 0; cv.classList.add('mueve'); pista.classList.add('usada') });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { arr = null; cv.classList.remove('mueve') }));
  /* cinco tramos: 0 es Vedrà · 1 luna · 2 signo · 3 figura · viento */
  const LADO = [1, -1, innerWidth < 1400 ? .86 : 1, -1], GIRO = [-2.43, 0, -.34, .26], ESC = [.92, 1, 1, 1.04], ALT = [.30, 0, 0, 0], RADIO = [1.25, .45, .62, .62], v3 = new THREE.Vector3(), PLAZA = [[.335, .66, .1], [.70, .42, .05], [.40, -.42, .1]];
  const luzLuna = new THREE.Vector3(Math.sin(L0.inc) * (L0.crece ? 1 : -1), .10, Math.cos(L0.inc)).normalize(), LZ = new THREE.Vector3();
  function pinta(q, t) {
    const u = clamp(q) * 4.25, ent = reloj, i = Math.min(formas.length - 2, Math.max(0, Math.floor(u - .5))), kk = u < .5 ? 0 : clamp((u - i - .5) / .62), viento = 0;
    const modo = viento > 0 ? 2 : (u < .5 && ent < 1) ? 1 : 0, a = viento > 0 ? formas.length - 1 : i, b = viento > 0 ? a : i + 1, clave = `${a}${b}`;
    if (seg !== clave) { seg = clave; const A = formas[a], B = formas[b]; gg.setAttribute('position', A.gp); gg.setAttribute('nA', A.gn); gg.setAttribute('cA', A.gc); gg.setAttribute('pB', B.gp); gg.setAttribute('nB', B.gn); gg.setAttribute('cB', B.gc) }
    U.uModo.value = modo; U.uM.value = modo === 2 ? viento * 1.3 : modo === 1 ? ent : kk; U.uT.value = t;
    formas.forEach((f, j) => { let sale = 0, llega = 1.01, v = false;
      if (modo === 2) { if (j === a) { v = viento < .72; sale = viento * 1.3 / .52 } }
      else if (modo === 1) { if (j === 0) { v = ent > .46; llega = (ent - .46) / .52 } }
      else if (j === a) { v = kk < .53; sale = kk / .52 } else if (j === b) { v = kk > .46; llega = kk >= .99 ? 1.01 : (kk - .46) / .52 }
      f.me.visible = v; PIEZAS[j].u.uSale.value = sale; PIEZAS[j].u.uLlega.value = llega });
    granos.visible = modo === 2 || (modo === 1 ? ent < 1 : kk > 0 && kk < 1);
    fondo(1 - ss(3.8, 4.2, u));
    const ancho = W / H > 1, sk = ss(0, 1, kk), lado = mix(LADO[i], LADO[i + 1], sk), px = ancho ? lado * Math.min(.88, W / H * .50) : 0;
    G3.position.set(px, (ancho ? 0 : .52) + mix(ALT[i], ALT[i + 1], sk) * (ancho ? 1 : .6), 0); G3.scale.setScalar(mix(ESC[i], ESC[i + 1], sk) * (ancho ? 1 : .80));
    G3.rotation.y = mix(GIRO[i], GIRO[i + 1], sk) + Math.sin(t * .22) * .14 + (u - i - .5) * .14 + tx * .10 + giro;
    uS.malla.rotation.z = -G3.rotation.y; uS.uT.value = t; uS.uR.value = mix(RADIO[i], RADIO[i + 1], sk); uS.malla.material.opacity = (1 - viento) * (modo === 1 ? ss(0, .3, ent) : 1);
    const kl = i === 0 ? ss(.55, 1, kk) : i === 1 ? 1 - ss(0, .45, kk) : 0;
    LZ.set(-.55 + lx * 1.0, .62 + ly * .35, .70).normalize(); U.uL.value.copy(LZ).lerp(luzLuna, kl).normalize();
    sol1.position.copy(U.uL.value).multiplyScalar(4).add(v3.set(px, 0, 0)); sol1.target.position.set(px, 0, 0); sol1.target.updateMatrixWorld();
    sol1.intensity = 2.7 + kl * 1.1; canto.intensity = 2.4 * (1 - kl); aire.intensity = .55 * (1 - kl) + .03;
    uP.uO.value = 1 - viento * .6;
    cam.position.set(tx * .05, .36 + ly * .10, ancho ? 5.1 - .22 * Math.sin(Math.PI * kk) : 6.1); cam.lookAt(0, -.02 + mix(.12, .02, ss(0, 1, u)), 0);
    R.shadowMap.needsUpdate = !on || !(movil || baja < 1) || parS++ % 2 === 0; /* en equipos justos, la sombra se renueva cada dos fotogramas */
    R.render(esc, cam);
    pasos.forEach((e, j) => { const de = j === 0 ? -.2 : j - .02, o = ss(de, de + .16, u) * (1 - (j === 3 ? 0 : ss(j + .44, j + .60, u))); e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; const y = (1 - ss(de, de + .34, u)) * (innerWidth > 820 ? 50 : 8) - (j === 3 ? 0 : ss(j + .42, j + .64, u)) * 46; e.style.transform = `translateY(${y.toFixed(1)}px)`; e.style.setProperty('--e', j ? ss(de, de + .3, u).toFixed(3) : 1) });
    const act = u < .8 ? 0 : u < 1.8 ? 1 : u < 2.8 ? 2 : 3; marcas.forEach((b, j) => { const c = j === act ? 'step' : 'false'; if (b.getAttribute('aria-current') !== c) b.setAttribute('aria-current', c) });
    const og = ancho && Math.abs(giro) < .5 ? ss(2.10, 2.2, u) * (1 - ss(2.44, 2.54, u)) : 0; G3.updateMatrixWorld(); guias.forEach((e, j) => { e.style.opacity = og; e.style.visibility = og < .01 ? 'hidden' : 'visible'; if (og < .01) return; v3.set(...PLAZA[j]).applyMatrix4(G3.matrixWorld).project(cam); e.style.transform = `translate(${((v3.x * .5 + .5) * W).toFixed(1)}px,${((-v3.y * .5 + .5) * H).toFixed(1)}px)`; e.style.setProperty('--l', ss(2.10 + j * .03, 2.28 + j * .03, u)) });
  }
  let entra = 0; const st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => { meta = s.progress }, onRefresh: s => { meta = s.progress } });
  const en = ScrollTrigger.create({ trigger: sec, start: 'top 85%', end: 'top top', onUpdate: s => { entra = s.progress }, onRefresh: s => { entra = s.progress } });
  const bucle = t => { if (!on || !vivo) return; const dt = Math.min(.1, (t - ult) / 1000 || .016); ult = t; const f = 1 - Math.exp(-dt * 4.2); p += (meta - p) * f; lx += (tx - lx) * f * .5; ly += (ty - ly) * f * .5;
    /* la primera pieza se levanta sola al llegar, aunque no se siga haciendo scroll */
    if (entra > .25) reloj = Math.min(1.02, reloj + dt / 2.6);
    if (!arr) { giro += vg; vg *= .93; giro *= Math.pow(.55, dt) }
    /* antes de pintar: cambiar el tamaño después dejaba un fotograma en blanco */
    ritmo.push(dt * 1000); if (ritmo.length >= 30) { const ms = ritmo.sort((a, b) => a - b)[15]; ritmo = []; if (ms > 19 && baja > .56) { baja = Math.max(.55, baja * .84); talla() } }
    pinta(p, t / 1000);
    requestAnimationFrame(bucle) };
  await R.compileAsync?.(esc, cam).catch(() => { });
  meta = st.progress; entra = en.progress; pinta(meta, 8); { const g = R.getContext(), b = new Uint8Array(4), lee = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); lee(); const t = performance.now(); pinta(meta, 8); lee(); const ms = performance.now() - t; if (ms > 13) { baja = clamp(Math.sqrt(12 / ms), .55, 1); talla(); pinta(meta, 8) } } sec.classList.add('lista');
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) { ritmo = []; ult = performance.now(); if (Math.abs(p - meta) > .3) p = meta; requestAnimationFrame(bucle) } }).observe(cv);
  APP.tanit = { set baja(v) { baja = v; W = 0; talla() }, foto: (u, t = 8, e = 1.02) => { on = false; reloj = e; lx = .3; ly = .4; tx = 0; giro = vg = 0; pinta(u / 4.25, t) }, listo: completo };
  await resto;
})().catch(e => { console.warn('Tanit no disponible:', e); $('#tanit').classList.add('sin-gl') });
/* ═══════════════════════════════════════════════════════════════════
   LA BOLSA — el papel azul de la tienda, arrugado, con la estampación en cobre: el grabado de es Vedrà y el mapa salen del relieve real.
   El lienzo va pegado a la página (no a la ventana) y avanza a saltos: así el papel y las letras se mueven como una sola cosa.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  const S = $('#visita'), lz = $('#c-bolsa'), caja = $('.bol-lz'), zG = $('#bol-g'), zM = $('.bol-ma'), zT = $('#t-visita'), zK = $('.pie-pag .marca'), zA = $('.bol-asa'), aqui = $('.aqui');
  /* la tienda dentro del mapa: 38,88997 N 1,22493 E en el recuadro [1,18 38,856 · 1,25 38,905] */
  const LUG = [(1.2249326 - 1.18) / .07, (38.905 - 38.8899665) / .049]; Object.assign(aqui.style, { left: LUG[0] * 100 + '%', top: LUG[1] * 100 + '%' });
  const imagen = async (k, o) => createImageBitmap(await dato(k), o), estrecho = () => innerWidth < 821;
  /* sin WebGL: las mismas estampas, planas */
  let llano = false; async function plano() { if (llano) return; llano = true; S.classList.add('plana'); for (const [e, k] of [[zG, 'g_isla'], [zM, 'g_mapa']]) { const b = await imagen(k), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d'); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), q = d.data; for (let i = 0; i < q.length; i += 4) { q[i + 3] = q[i]; q[i] = q[i + 1] = q[i + 2] = 0 } x.putImageData(d, 0, 0); c.toBlob(r => e.style.setProperty('--im', `url(${URL.createObjectURL(r)})`)) } }
  const cuando = f => new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); f() } }, { rootMargin: '1600px' }).observe(S);
  const gl = APP.estatico && !QUIETO ? null : lz.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) { cuando(plano); return }

  const FS = `#version 300 es
  precision highp float; uniform vec2 uR; uniform float uD,uS,uW,uH,uT; uniform vec3 uL; uniform vec4 uG,uM,uX,uK,uA,uB,uRev; uniform vec2 uGu,uLug,uPar; uniform sampler2D tP,tG,tM,tX,tK; out vec4 o;
  float az(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+1.),f.x),f.y); }
  vec3 rel(vec2 p){ vec3 a=texture(tP,p/1180.).xyz,b=texture(tP,vec2(p.y,-p.x)/1690.+.37).xyz; float m=smoothstep(.38,.62,ru(p/460.+7.)); return mix(a,vec3(-b.y,b.x,b.z*.7),m); }
  ${APP.GL_PAPEL}
  float ranura(vec2 q,vec2 b){ vec2 d=abs(q)-b+b.y; return length(max(d,0.))+min(max(d.x,d.y),0.)-b.y; }
  bool den(vec2 p,vec4 r){ return p.x>r.x&&p.y>r.y&&p.x<r.x+r.z&&p.y<r.y+r.w; }
  void main(){
    vec2 p=vec2(gl_FragCoord.x/uD,uS+uR.y-gl_FragCoord.y/uD); vec3 noche=vec3(.0044,.0070,.0144); vec3 A=rel(p); float k=.68; vec2 g=A.xy*k;
    /* la mano, por detrás del papel */ vec2 db=p-uB.xy; float G=uB.z*exp(-dot(db,db)/(2.*uB.w*uB.w)); g-=G*db/(uB.w*uB.w);
    /* fuelles laterales */ float c0=max(14.,uW*.026),fx=min(p.x,uW-p.x),la=p.x<uW*.5?1.:-1.; g.x-=la*.30*(1.-smoothstep(c0-1.4,c0+1.4,fx)); float ple=exp(-pow((fx-c0)/1.5,2.));
    vec3 base=vec3(.352,.510,.585),c=luzPapel(g,p,uL,A.z,ru(p*1.7)*ru(p*.63+9.)); c*=1.-.20*ple;
    /* cobre */ vec2 q=p+g*2.2; float f=0.,br=0.,fi=0.; vec2 rl=vec2(0.);
    if(den(q,uG)){ vec2 u=(q-uG.xy)/uG.zw; float e=uRev.x*1.3-u.x; f=texture(tG,vec2(mix(uGu.x,uGu.y,u.x),u.y),-.7).r*smoothstep(0.,.10,e); br=exp(-pow((e-.09)/.07,2.))*step(uRev.x,.999); }
    if(den(q,uX)){ vec2 u=(q-uX.xy)/uX.zw,t=1.2/uX.zw; float e=uRev.y*1.3-u.x; float m=texture(tX,u,-.4).r; f=max(f,m*smoothstep(0.,.10,e)); rl=vec2(texture(tX,u+vec2(t.x,0.)).r-texture(tX,u-vec2(t.x,0.)).r,texture(tX,u+vec2(0.,t.y)).r-texture(tX,u-vec2(0.,t.y)).r)*.34; br=max(br,exp(-pow((e-.09)/.07,2.))*step(uRev.y,.999)); }
    if(den(q,uM)){ vec2 u=(q-uM.xy)/uM.zw; float d=distance(u*vec2(1.117,1.),uLug*vec2(1.117,1.)),e=uRev.z*1.32-d; float m=texture(tM,u,-.7).r*smoothstep(0.,.09,e); f=max(f,m); fi=1.; br=max(br,exp(-pow((e-.05)/.05,2.))*step(uRev.z,.999)); }
    if(den(q,uK)){ vec2 u=(q-uK.xy)/uK.zw,t=1.2/uK.zw; float e=uRev.w*1.3-u.x; float m=texture(tK,u,-.4).r; f=max(f,m*smoothstep(0.,.10,e)); rl+=vec2(texture(tK,u+vec2(t.x,0.)).r-texture(tK,u-vec2(t.x,0.)).r,texture(tK,u+vec2(0.,t.y)).r-texture(tK,u-vec2(0.,t.y)).r)*.34; br=max(br,exp(-pow((e-.09)/.07,2.))*step(uRev.w,.999)); }
    if(f>.004){ vec2 gg=g*.92+rl+(vec2(az(floor(p*1.6)),az(floor(p*1.6)+7.))-.5)*.055; vec3 co=luzCobre(gg,p,uL)*mix(1.,.72,fi)+vec3(.90,.475,.245)*br*.6; c=mix(c,co,min(f*mix(1.05,1.30*clamp(1050./(uM.z*uD),1.,1.7),fi),1.)); }
    /* asa troquelada: el otro lado de la bolsa y, detrás, la noche */ float s=ranura(p-uA.xy,uA.zw); vec2 pq=p-uA.xy-uPar; float s2=ranura(pq,uA.zw*vec2(.985,.94)); float aa=.75/uD;
    vec3 inn=base*(.12+.24*smoothstep(-uA.w,uA.w*1.2,p.y-uA.y))*(.8+.35*clamp(dot(normalize(vec3(-rel(p+300.).xy*.6,1.)),normalize(vec3(-.3,-.6,.7))),0.,1.)); inn*=mix(.35,1.,smoothstep(0.,16.,-s)); inn=mix(noche,inn,smoothstep(-aa,aa,s2)); inn+=vec3(.20,.23,.24)*exp(-pow((s2-.9)/.8,2.))*step(0.,pq.y)*.6;
    float bo=exp(-pow((s-1.1)/.9,2.)); c=mix(c,vec3(.80,.85,.86)*mix(.55,1.05,smoothstep(-uA.w,uA.w,p.y-uA.y)),bo*.75); c*=1.-.20*exp(-max(s,0.)/7.)*smoothstep(0.,-uA.w,p.y-uA.y); c=mix(inn,c,smoothstep(-aa,aa,s));
    /* borde dentado de arriba */ float ye=15.+5.*(ru(vec2(p.x/210.,3.))-.5)*2.+2.4*(ru(vec2(p.x/47.,8.))-.5)+A.x*3.+3.4*abs(fract(p.x/9.)-.5)*2.; float es=p.y-ye; c=mix(c,vec3(.86,.90,.90),exp(-pow((es-.8)/.8,2.))*.8); c*=mix(.86,1.,smoothstep(0.,26.,es)); c=mix(noche,c,smoothstep(-aa,aa,es));
    c=min(c,vec3(1.)); c=mix(c,c/(1.+max(c-.72,0.)*.8),1.); c=gam(c); o=vec4(c+(az(gl_FragCoord.xy+uT)-.5)/255.,1.);
  }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
  void main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.); }`)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  const U = {}; let listo = false, ptt = false, vis = false, pide = 0, W = 1, H = 1, vh = 1, alto = 1, dpr = 1, cal = 1, Y = -1, y0 = 0, R = {}, ult = 0;
  const luz = { x: 0, y: 0, z: 1, mx: 0, my: 0 }, bul = { x: 0, y: 0, a: 0, ma: 0, mx: 0, my: 0 }, rev = QUIETO ? { x: 1, y: 1, z: 1, w: 1 } : { x: 0, y: 0, z: 0, w: 0 }, met = { ...rev }, T = {}; let raton = null, incl = null;
  const nueva = (u, rep) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t };
  const sube = (u, im) => { T[u] ??= nueva(u); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, T[u]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D) };
  /* relieve del papel: pendientes x|y en una tira, con raíz para no perder las suaves; la tercera es la curvatura */
  async function papel() { const b = await imagen('papel', { colorSpaceConversion: 'none' }), n = b.height, c = document.createElement('canvas'); c.width = 2 * n; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); b.close(); const d = x.getImageData(0, 0, 2 * n, n).data, lut = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 127.5 - 1; lut[i] = Math.sign(v) * v * v * .62 } const o = new Float32Array(n * n * 4), gx = (i, j) => lut[d[(j * 2 * n + i) * 4]], gy = (i, j) => lut[d[(j * 2 * n + i + n) * 4]], m = n - 1; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) { o[k] = gx(i, j); o[k + 1] = gy(i, j); o[k + 2] = gx(i + 1 & m, j) - gx(i - 1 & m, j) + gy(i, j + 1 & m) - gy(i, j - 1 & m) } T[0] = nueva(0, true); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, n, n, 0, gl.RGBA, gl.FLOAT, o) }
  /* letras estampadas: se dibujan justo donde está el texto de la página */
  const de = (e, m = 0) => { const a = e.getBoundingClientRect(), s = S.getBoundingClientRect(); return [a.left - s.left - m, a.top - s.top - m, a.width + 2 * m, a.height + 2 * m] };
  function letras() { const m = 14, r = R.X = de(zT, m), k = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas'); c.width = Math.ceil(r[2] * k); c.height = Math.ceil(r[3] * k); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.scale(k, k); const e = getComputedStyle(zT); x.font = `${e.fontStyle} ${e.fontWeight} ${e.fontSize} ${e.fontFamily}`; x.letterSpacing = e.letterSpacing; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    /* líneas tal como las ha partido el navegador */ const ra = document.createRange(), nodo = [...zT.childNodes].find(n => n.nodeType === 3); if (nodo) { const s = zT.getBoundingClientRect(), M = x.measureText('x'), as = M.fontBoundingBoxAscent, ds = M.fontBoundingBoxDescent; let li = '', top = null, iz = 0, hh = 0; const echa = () => { if (li.trim()) x.fillText(li.replace(/\s+$/, ''), iz - s.left + m, top - s.top + m + (hh - as - ds) / 2 + as) }; for (let i = 0; i < nodo.length; i++) { ra.setStart(nodo, i); ra.setEnd(nodo, i + 1); const q = ra.getClientRects()[0]; if (!q) continue; if (top === null || Math.abs(q.top - top) > q.height * .5) { echa(); li = ''; top = q.top; iz = q.left; hh = q.height } li += nodo.data[i] } echa() } sube(3, c) }
  async function marca() { const r = R.K = de(zK, 6), k = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas'); c.width = Math.min(4000, Math.ceil(r[2] * k)); c.height = Math.ceil(c.width * r[3] / r[2]); const q = c.width / r[2], s = $('#rotulo').innerHTML.replace(/currentColor/g, '#fff').replace(/var\(--gris[^)]*\)/g, '#fff'), im = new Image(), w = Math.round((r[2] - 12) * q), h = Math.round((r[3] - 12) * q); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${$('#rotulo').getAttribute('viewBox')}" width="${w}" height="${h}">${s.replace(/id="[^"]*"/g, '')}</svg>`); try { await im.decode() } catch { return } const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 6 * q, 6 * q, w, h); sube(4, c) }

  function mide() {
    W = S.clientWidth; H = S.offsetHeight; vh = innerHeight; { let y = 0, e = S; while (e) { y += e.offsetTop; e = e.offsetParent } y0 = y } alto = Math.min(H, Math.round(vh * 1.5)); const px = W * alto, tope = movil ? 2.6e6 : 5.2e6; dpr = Math.min(devicePixelRatio || 1, movil ? 2 : 1.75, Math.sqrt(tope / px)) * cal; const w = Math.max(1, Math.round(W * dpr)), h = Math.max(1, Math.round(alto * dpr)); if (lz.width !== w || lz.height !== h) { lz.width = w; lz.height = h } lz.style.height = alto + 'px'; Y = -1;
    const g = de(zG), m = parseFloat(getComputedStyle($('.bol-c')).paddingLeft), an = W - 2 * m, bajo = estrecho(), as = bajo ? 2650 * .485 / 589 : 2650 / 589; R.G = [m, g[1] + g[3] - an / as, an, an / as]; R.Gu = bajo ? [.515, 1] : [0, 1]; R.M = de(zM); const a = de(zA); R.A = [W / 2, 17 + (a[3] - 17) * .52, Math.min(W * .21, 168), Math.min(W * .062, 31)];
    luz.z = Math.max(420, Math.min(W, 1500) * .50)
  }
  /* si cambia el alto de lo que hay encima, la sección se mueve aunque no cambie de tamaño */
  APP.alMedir.push(() => { let y = 0, e = S; while (e) { y += e.offsetTop; e = e.offsetParent } if (y !== y0) { y0 = y; marcha() } });
  const pon = (n, ...v) => { const l = U[n] ??= gl.getUniformLocation(pr, n); gl['uniform' + v.length + 'f'](l, ...v) };
  function pinta(t = performance.now(), dt = .016) {
    const s = clamp(scrollY - y0, -vh, H), paso = vh * .25, yy = clamp(Math.round((s - vh * .25) / paso) * paso, 0, Math.max(0, H - alto)); if (yy !== Y) { Y = yy; lz.style.transform = `translate3d(0,${Y}px,0)` }
    /* la luz sigue al puntero; sin ratón, al desplazamiento y a la inclinación del teléfono */
    const v = s / vh, dx = raton ? raton.x : W * (.5 + .36 * Math.sin(v * 1.9 + .6) + (incl ? incl.x * .5 : 0)), dy = raton ? raton.y + s : s + vh * (.30 + .16 * Math.sin(v * 2.6) + (incl ? incl.y * .4 : 0)), e = 1 - Math.exp(-dt * 5); luz.mx = dx; luz.my = dy; if (!ult) { luz.x = dx; luz.y = dy } luz.x += (dx - luz.x) * e; luz.y += (dy - luz.y) * e;
    const f = 1 - Math.exp(-dt * 7); bul.x += (bul.mx - bul.x) * f; bul.y += (bul.my - bul.y) * f; bul.a += (bul.ma - bul.a) * (1 - Math.exp(-dt * 3.2)); for (const k in rev) rev[k] = Math.min(met[k], rev[k] + dt * (k === 'z' ? .42 : .62));
    gl.viewport(0, 0, lz.width, lz.height); gl.useProgram(pr); pon('uR', W, alto); pon('uD', lz.width / W); pon('uS', Y); pon('uW', W); pon('uH', H); pon('uT', t * .001 % 10); pon('uL', luz.x, luz.y, luz.z); pon('uG', ...R.G); pon('uGu', ...R.Gu); pon('uM', ...R.M); pon('uX', ...(R.X || [0, 0, 0, 0])); pon('uK', ...(R.K || [0, 0, 0, 0])); pon('uA', ...R.A); pon('uB', bul.x, bul.y, bul.a * 17, movil ? 70 : 105); pon('uRev', rev.x, rev.y, rev.z, rev.w); pon('uLug', ...LUG); pon('uPar', (luz.x / W - .5) * -26, 9 + clamp(s / vh, -1, 1) * 16);
    ['tP', 'tG', 'tM', 'tX', 'tK'].forEach((n, i) => { gl.uniform1i(U[n] ??= gl.getUniformLocation(pr, n), i) }); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const quieto = () => Math.abs(luz.mx - luz.x) + Math.abs(luz.my - luz.y) < .6 && Math.abs(bul.ma - bul.a) < .004 && Object.keys(rev).every(k => rev[k] >= met[k]);
  const bucle = t => { pide = 0; if (!vis || !listo || document.hidden) { ult = 0; return } const dt = Math.min(.05, (t - ult) / 1000 || .016); pinta(t, dt); ult = t; if (!quieto()) marcha(); else ult = t }, marcha = () => { if (!pide && listo && vis) pide = requestAnimationFrame(bucle) };
  async function prepara() {
    if (ptt) return; ptt = true; try {
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(gl.getAttachedShaders(pr)[1]) || gl.getProgramInfoLog(pr)); await document.fonts?.ready; await papel(); const [a, b] = await Promise.all([imagen('g_isla'), imagen('g_mapa')]); sube(1, a); sube(2, b); a.close(); b.close(); mide(); letras(); await marca(); T[4] ??= (sube(4, new ImageData(1, 1)), T[4]);
      const g = new Uint8Array(4), lee = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, g); pinta(); lee(); const t0 = performance.now(); pinta(); lee(); const m = performance.now() - t0; if (m > 9) { cal = clamp(Math.sqrt(8 / m), .5, 1); mide() } ult = 0; pinta(); listo = true; S.classList.add('lista'); marcha()
    } catch (e) { console.warn('La bolsa va sin relieve:', e); plano() }
  }
  lz.addEventListener('webglcontextlost', e => { e.preventDefault(); listo = false; APP.perdida(() => { S.classList.remove('lista'); plano() }, S) });
  cuando(prepara); new IntersectionObserver(e => { vis = e.at(-1).isIntersecting; marcha() }, { rootMargin: '10% 0px' }).observe(S);
  for (const [el, k, m] of [[zG, 'x', '-22% 0px'], [zT, 'y', '-14% 0px'], [zM, 'z', '-24% 0px'], [zK, 'w', '-4% 0px']]) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); met[k] = 1; marcha() } }, { rootMargin: m }).observe(el);
  addEventListener('scroll', marcha, { passive: true }); if (QUIETO) { /* papel quieto: la luz no sigue al puntero */ } else if (RATON) { S.addEventListener('pointermove', e => { raton = { x: e.clientX, y: e.clientY }; bul.mx = e.clientX; bul.my = e.clientY + scrollY - y0; if (!bul.ma) { bul.x = bul.mx; bul.y = bul.my } bul.ma = 1; marcha() }, { passive: true }); S.addEventListener('pointerleave', () => { bul.ma = 0; marcha() }) }
  else { const toca = e => { if (!e.isPrimary) return; bul.mx = e.clientX; bul.my = e.clientY + scrollY - y0; bul.x = bul.mx; bul.y = bul.my; bul.ma = 1; marcha() }, deja = () => { bul.ma = 0; marcha() }; S.addEventListener('pointerdown', toca, { passive: true }); addEventListener('pointerup', deja, { passive: true }); addEventListener('pointercancel', deja, { passive: true }); addEventListener('deviceorientation', e => { if (e.gamma == null) return; incl = { x: clamp(e.gamma / 32, -1, 1), y: clamp((e.beta - 42) / 36, -1, 1) }; if (vis) marcha() }, { passive: true }) }
  let ta = 0; const rehaz = () => { if (!listo) return; clearTimeout(ta); ta = setTimeout(async () => { mide(); letras(); await marca(); ult = 0; pinta(); marcha() }, 60) }; new ResizeObserver(rehaz).observe(S); APP.alCambiar.push(rehaz); document.addEventListener('visibilitychange', marcha);
  APP.bolsa = { set cal(v) { cal = v; mide() }, prepara, pinta, mide, luz, bul, rev, met, pon: (x, y) => { raton = x == null ? null : { x, y } }, get listo() { return listo } };
})();
