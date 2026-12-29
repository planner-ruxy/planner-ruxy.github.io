// Peisajul de pe pagina Azi: cer, munți, lac și pajiște, desenate în three.js. Totul e calculat, fără poze.
const TREI = (() => {
  const T = window.THREE, E = { get ok() { return !!E.R && S.pref.d3 !== false; }, T, R: null, info: () => E.R && E.R.info };
  if (!T) return E;
  try { E.R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return E; }
  const R = E.R; let W = 0, H = 0; R.setPixelRatio(1); R.outputColorSpace = T.SRGBColorSpace; R.autoClear = false; R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  // toate vederile folosesc același renderer; rezultatul se copiază în pânza lor
  E.pe = (v, w, h, f) => { if (w > W || h > H) { W = Math.max(W, w); H = Math.max(H, h); R.setSize(W, H, false); } R.setScissorTest(true); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.clear(); f(); const x = v.x || (v.x = v.c.getContext('2d')); x.clearRect(0, 0, w, h); x.drawImage(R.domElement, 0, H - h, w, h, 0, 0, w, h); };
  return E;
})();

const PEISAJ = (() => {
  const T = TREI.T; if (!TREI.R) return null;
  const c3 = x => new T.Color().setStyle(x, T.LinearSRGBColorSpace);   // culorile rămân exact cum sunt scrise
  const M = {
    zori: { sus: '#6d78bd', mij: '#c79ac6', oriz: '#ffd6ae', soC: '#ffd992', norL: '#ffe0c9', norU: '#a884b6', dF: '#a893c2', dA: '#4c6060', ce: '#f7cdbd', apa: '#b7a0c8', amb: '#efd2cf', so: [.655, .262], gl: 1, st: .06, nr: .56, ex: .95, lu: 0 },
    zi: { sus: '#3f86d6', mij: '#86bfee', oriz: '#e2f1f3', soC: '#fff4cd', norL: '#ffffff', norU: '#b4c8e2', dF: '#8fb1d0', dA: '#4c8052', ce: '#dcebf0', apa: '#5fa3cf', amb: '#ffffff', so: [.76, .43], gl: .62, st: 0, nr: .5, ex: 1.06, lu: 0 },
    amurg: { sus: '#39386f', mij: '#ad5c8a', oriz: '#ffa561', soC: '#ffc878', norL: '#ffad80', norU: '#64457f', dF: '#80598c', dA: '#38384f', ce: '#f2916f', apa: '#a5638a', amb: '#e0a295', so: [.83, .238], gl: 1.1, st: .22, nr: .6, ex: .86, lu: 0 },
    noapte: { sus: '#060b20', mij: '#142248', oriz: '#344a82', soC: '#d3dfff', norL: '#4c5f97', norU: '#0e1734', dF: '#24335f', dA: '#0c172b', ce: '#3c4f86', apa: '#15234a', amb: '#5f72b4', so: [.8, .39], gl: .5, st: 1, nr: .4, ex: .62, lu: 1 }
  };
  const U = { t: { value: 0 }, asp: { value: 2 }, par: { value: new T.Vector2() }, so: { value: new T.Vector2(.6, .1) } };
  for (const k of ['sus', 'mij', 'oriz', 'soC', 'norL', 'norU', 'dF', 'dA', 'ce', 'apa', 'amb']) U[k] = { value: c3(M.zi[k]) };
  for (const k of ['gl', 'st', 'nr', 'ex', 'lu']) U[k] = { value: M.zi[k] };
  const ZG = `float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float N(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
  float F(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*N(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
  const cer = new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: `precision highp float;varying vec2 u;uniform float t,asp,gl,st,nr,ex,lu;uniform vec2 par,so;uniform vec3 sus,mij,oriz,soC,norL,norU,dF,dA,ce,apa,amb;${ZG}
  float cr(float x,float b,float a,float f,float s){return b+a*(F(vec2(x*f+s,s*1.7))-.42);}
  vec3 cerul(vec2 p,vec2 S){float y=clamp(p.y/.56,0.,1.);vec3 c=mix(oriz,mij,smoothstep(0.,.5,y));c=mix(c,sus,smoothstep(.35,1.,y));
    vec2 dl=p-S;float d=length(dl);
    vec2 g=p*vec2(210.,210.);float sr=H(floor(g));vec2 gf=fract(g)-.5;c+=st*smoothstep(.985,1.,sr)*smoothstep(.42,.0,length(gf))*(.55+.45*sin(t*(1.+sr*3.)+sr*90.))*smoothstep(.02,.25,p.y);
    c+=soC*gl*(.50*exp(-d*6.)+.30*exp(-d*2.1));
    float ang=atan(dl.y,dl.x);c+=soC*gl*(1.-lu)*.10*smoothstep(.45,.8,N(vec2(ang*7.,t*.05)))*exp(-d*2.6);
    float k=1./(p.y*1.5+.22);vec2 q=vec2(p.x*k*.75+t*.010,k*1.9);float f=F(q*1.15+vec2(3.,7.)),f2=F(q*1.15+vec2(3.,7.)+normalize(vec2(-dl.x,-.35))*.16);
    float m=smoothstep(1.02-nr,1.24-nr*.9,f+.12);float lit=clamp(.55+(f-f2)*3.6,0.,1.);
    vec3 nc=mix(norU,norL,lit);nc+=soC*gl*.35*exp(-d*3.2)*(1.-lu);
    if(lu<.5){float disc=smoothstep(.052,.040,d);c=mix(c,vec3(1.,.985,.90),disc*(1.-m*.35));}
    else{float disc=smoothstep(.0505,.0475,d);vec2 mp=dl/.05;float cra=F(mp*1.7+4.);vec3 mc=mix(vec3(.72,.77,.90),vec3(1.,.99,.96),smoothstep(.32,.62,cra));mc*=.72+.28*smoothstep(1.2,-.6,mp.x*.55-mp.y*.35);c=mix(c,mc,disc);}
    c=mix(c,nc,m*.88*smoothstep(0.,.07,p.y));return c;}
  float chip(vec2 p,out float um){float cs=.075,m=0.;um=0.;float id=floor(p.x/cs);for(int j=-1;j<=1;j++){float i=id+float(j),r=H(vec2(i,3.1));if(r<.5)continue;float cx=(i+.5+(r-.75)*1.2)*cs,hh=.045+.085*H(vec2(i,9.)),w=.0065+.006*H(vec2(i,5.)),yb=cr(cx,.052,.12,1.9,31.)-.012,y=(p.y-yb)/hh;if(y<0.||y>1.)continue;float ww=w*pow(sin(3.1416*pow(y,.5)),.8)+.0008,dx=p.x-cx+(N(p*260.)-.5)*.004;float e=smoothstep(ww,ww-.003,abs(dx));if(e>m){m=e;um=dx/ww;}}return m;}
  vec3 lume(vec2 p,vec2 S){vec3 c=cerul(p,S);float sd=sign(S.x-p.x);float a,e;vec3 k;
    a=cr(p.x,.175,.30,.85,5.);e=smoothstep(0.,.003,a-p.y);float re=F(vec2(p.x*9.,p.y*16.)+2.);k=mix(ce,dF,.55+.35*smoothstep(.0,.2,p.y))*(.90+.22*re);k+=soC*gl*.12*smoothstep(.45,.7,re);c=mix(c,k,e);
    a=cr(p.x,.112,.22,1.35,17.);e=smoothstep(0.,.003,a-p.y);re=F(vec2(p.x*16.,p.y*30.)+8.);k=mix(mix(ce,dF,.8),dA,.38)*(.84+.34*re);c=mix(c,mix(k,ce,.34*smoothstep(.09,0.,p.y)),e);
    float um;float ch=chip(p,um);
    a=cr(p.x,.052,.12,1.9,31.);e=smoothstep(0.,.004,a-p.y+(N(p*vec2(150.,90.))-.5)*.008);re=F(vec2(p.x*38.,p.y*70.));k=mix(dA,ce,.12)*(.66+.72*re);k+=soC*gl*.18*smoothstep(.02,0.,a-p.y);
    vec3 kc=dA*(.55+.35*re)+soC*gl*.20*smoothstep(.1,1.,um*sd);c=mix(c,kc,ch);c=mix(c,k,e);
    a=.012+.020*F(vec2(p.x*7.,2.))+.010*N(vec2(p.x*60.,1.));e=smoothstep(0.,.004,a-p.y);c=mix(c,mix(dA*(.55+.55*re),ce,.10),e);return c;}
  void main(){float hz=.45;vec2 p=vec2((u.x-.5)*asp-par.x*.018,u.y-hz-par.y*.006),S=vec2((so.x-.5)*asp,so.y);vec3 c;
    if(p.y>0.)c=lume(p,S);else{float d=-p.y,z=1./(d+.045);
      float w1=N(vec2(p.x*z*1.4+t*.12,z*5.-t*.55))-.5,w2=N(vec2(p.x*z*4.-t*.2,z*13.-t*.9))-.5;
      vec2 q=vec2(p.x+w1*.030*smoothstep(0.,.18,d),d*.92+(w1*.05+w2*.035)*smoothstep(0.,.2,d)+.002);
      c=lume(q,S);c=mix(c*.90,apa,.20+.55*smoothstep(0.,.45,d));
      float ax=abs(p.x-S.x),lat=.035+d*.42;float gs=smoothstep(.50,.92,N(vec2(p.x*z*7.,z*24.-t*1.6))*.6+(w2+.5)*.5);c+=soC*gl*gs*exp(-ax*ax/(lat*lat))*(.95-.7*d);
      c+=soC*gl*.10*smoothstep(.72,.95,N(vec2(p.x*z*9.,z*30.+t)))*smoothstep(.02,.1,d);
      c=mix(c,dA*.5,.35*exp(-d*85.));}
    float cf=F(vec2(p.x*2.2-t*.02,p.y*9.+t*.01));c=mix(c,ce,(.62-.25*st)*exp(-abs(p.y-.012)*17.)*smoothstep(.25,.75,cf));
    float mal=.150+.045*F(vec2(p.x*3.,4.))-u.y;float em=smoothstep(-.004,.012,mal);vec3 pam=vec3(.17,.27,.13)*amb*(.55+.9*F(p*vec2(26.,40.)));c=mix(c,pam*ex,em);
    c*=mix(1.,.90,smoothstep(.5,1.1,length((u-.5)*vec2(1.1,1.2))));c+=(H(u*991.+t)-.5)/200.;gl_FragColor=vec4(c,1.);}` });

  /* Atlasul de plante, pictat pe pânză */
  let sem = 7; const r = () => (sem = (sem * 16807) % 2147483647) / 2147483647, ri = (a, b) => a + r() * (b - a);
  const CW = 256, CH = 512, atl = document.createElement('canvas'); atl.width = CW * 8; atl.height = CH * 2; const g = atl.getContext('2d');
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  const cel = (i, f) => { g.save(); g.translate((i % 8) * CW + CW / 2, (i < 8 ? 1 : 2) * CH); g.beginPath(); g.rect(-CW / 2 + 2, -CH + 2, CW - 4, CH - 4); g.clip(); f(); g.restore(); };
  const fir = (x0, y0, x1, y1, w, a, b, k = 0) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; const cx = (x0 + x1) / 2 + k, cy = (y0 + y1) / 2; g.beginPath(); g.moveTo(x0 - w, y0); g.quadraticCurveTo(cx - w * .8, cy, x1, y1); g.quadraticCurveTo(cx + w * .8, cy, x0 + w, y0); g.fill(); };
  const frunza = (x, y, u, l, w, hh, ll) => { g.save(); g.translate(x, y); g.rotate(u); const gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, hsl(hh, 38, ll - 9)); gr.addColorStop(.5, hsl(hh, 42, ll + 5)); gr.addColorStop(1, hsl(hh, 46, ll + 13)); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -l * .3, -w * .8, -l * .8, 0, -l); g.bezierCurveTo(w * .8, -l * .8, w, -l * .3, 0, 0); g.fill(); g.strokeStyle = hsl(hh, 40, ll + 22, .5); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .9); g.stroke(); g.restore(); };
  const evantai = (x, y, s) => { for (let i = 0; i < 9; i++) frunza(x, y, -1.9 + i * .47 + ri(-.1, .1), s * ri(.75, 1), s * .13, ri(108, 132), ri(26, 36)); };
  const lupin = (H0, S0, L0) => () => { for (let i = 0; i < 8; i++) { const y = -20 - i * 20, s = i % 2 ? 1 : -1; fir(0, y, s * ri(30, 62), y - ri(22, 50), 2, hsl(112, 30, 24), hsl(112, 34, 34), 0); evantai(s * ri(34, 62), y - ri(20, 44), ri(34, 52)); } fir(0, 0, 14, -CH + 36, 5, hsl(112, 32, 25), hsl(95, 32, 42), 6);
    const n = 34; for (let k = 0; k < n; k++) { const v = k / n, y = -178 - v * 300, R0 = 37 * Math.pow(1 - v, .8) * (.86 + .14 * Math.sin(k * 2.3)) + 5, m = Math.round(9 - v * 5); for (let j = 0; j < m; j++) { const u = (j + r()) / m * 2 - 1, x = Math.sin(u * 1.5) * R0, sp = 1 - Math.abs(u) * .4, s = (13 * (1 - v * .62)) * ri(.8, 1.15), l = L0 - 15 + sp * 13 + u * 9 + ri(-6, 6) - (1 - v) * 3, verde = v > .86 ? (v - .86) * 5 : 0;
      g.save(); g.translate(x + 13 * v * v + 3, y + ri(-6, 6)); g.rotate(u * .9 + ri(-.25, .25)); g.fillStyle = hsl(H0 + ri(-9, 9) - verde * 60, S0 - verde * 25, l); g.beginPath(); g.ellipse(0, 0, s * .62, s, 0, 0, 7); g.fill(); g.fillStyle = hsl(H0 + 14 + ri(-6, 6), S0 + 6, Math.min(94, l + 19), .85); g.beginPath(); g.ellipse(s * .14, -s * .32, s * .34, s * .5, .3, 0, 7); g.fill(); g.fillStyle = hsl(H0 - 12, S0, l - 20, .45); g.beginPath(); g.ellipse(-s * .2, s * .5, s * .32, s * .3, 0, 0, 7); g.fill(); g.restore(); } } };
  const cap = (x, y, s, H0, S0, L0, n, turt, centru = [44, 88, 56]) => { g.save(); g.translate(x, y); g.rotate(ri(-.3, .3)); g.scale(1, turt); for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * 6.283 + ri(-.05, .05)); const gr = g.createLinearGradient(0, 0, 0, -s); gr.addColorStop(.1, hsl(H0 - 8, S0, L0 - 20)); gr.addColorStop(.55, hsl(H0, S0, L0)); gr.addColorStop(1, hsl(H0 + 8, S0, Math.min(97, L0 + 13))); g.fillStyle = gr; const w = s * 2.5 / n * 1.15; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -s * .35, -w * .95, -s * 1.02, 0, -s * ri(.9, 1.03)); g.bezierCurveTo(w * .95, -s * 1.02, w, -s * .35, 0, 0); g.fill(); g.restore(); } const q = g.createRadialGradient(-s * .05, -s * .08, 0, 0, 0, s * .27); q.addColorStop(0, hsl(centru[0] + 6, centru[1], centru[2] + 20)); q.addColorStop(1, hsl(centru[0] - 10, centru[1], centru[2] - 12)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, s * .26, 0, 7); g.fill(); g.restore(); };
  const camp = (H0, S0, L0, n, sz, centru) => () => { for (let i = 0; i < 24; i++) fir(ri(-40, 40), 0, ri(-95, 95), -ri(60, 210), ri(1.5, 3.5), hsl(ri(105, 130), 34, 20), hsl(ri(88, 115), 40, ri(36, 50)), ri(-20, 20)); for (let i = 0; i < 7; i++) { const x = -88 + i * 29 + ri(-8, 8), y = -ri(210, 440), k = x * .25; fir(x * .25, 0, x, y, 2.4, hsl(112, 32, 24), hsl(98, 34, 42), k); frunza(x * .5, y * .4, ri(-1, 1), 40, 6, 112, 32); cap(x, y, sz * ri(.75, 1.12), H0 + ri(-8, 8), S0, L0 + ri(-4, 4), n, ri(.55, .92), centru); } };
  const iarba = (a, b) => () => { for (let i = 0; i < 46; i++) { const x = ri(-60, 60); fir(x, 0, x * 1.5 + ri(-46, 46), -ri(150, 480) * (1 - Math.abs(x) / 130), ri(2, 5), hsl(ri(a, b), 36, 16), hsl(ri(a - 26, b - 16), 44, ri(34, 56)), ri(-26, 26)); } };
  cel(0, lupin(266, 48, 58)); cel(1, lupin(318, 52, 70)); cel(2, lupin(232, 52, 62));
  cel(3, () => { for (let i = 0; i < 13; i++) { const x = -90 + i * 15 + ri(-6, 6), y = -ri(230, 400); fir(x * .3, 0, x, y, 1.8, hsl(110, 24, 26), hsl(100, 26, 46), x * .2); for (let k = 0; k < 17; k++) { const v = k / 17, w = 9 * (1 - v * .6); for (let j = -1; j < 2; j++) { g.fillStyle = hsl(262 + ri(-10, 12), 44, ri(48, 72)); g.beginPath(); g.ellipse(x + j * w * .7 + ri(-1, 1), y - v * 82 + ri(-2, 2), w * .46, w * .62, j * .5, 0, 7); g.fill(); } } } });
  cel(4, camp(52, 30, 93, 15, 36)); cel(5, camp(332, 68, 76, 8, 40)); cel(6, camp(20, 88, 68, 6, 38, [30, 40, 26])); cel(7, iarba(104, 134)); cel(8, iarba(84, 116));
  cel(9, () => { for (let i = 0; i < 70; i++) { const x = ri(-100, 100), y = -ri(0, 210) * (1 - Math.abs(x) / 150); frunza(x, y, ri(-1.1, 1.1), ri(40, 82), ri(8, 15), ri(104, 136), ri(18, 38)); } });
  cel(10, () => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); const q = g.createRadialGradient(12, -262, 4, 40, -280, 105); q.addColorStop(0, '#fff3d8'); q.addColorStop(.5, '#ffb35c'); q.addColorStop(1, '#c85a3a'); g.fillStyle = q; g.beginPath(); g.moveTo(3, -262); g.bezierCurveTo(30, -380, 122, -372, 104, -292); g.bezierCurveTo(98, -252, 40, -250, 3, -256); g.fill(); g.beginPath(); g.moveTo(3, -256); g.bezierCurveTo(60, -250, 92, -214, 66, -178); g.bezierCurveTo(44, -160, 14, -200, 3, -250); g.fill(); g.strokeStyle = 'rgba(70,30,30,.55)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff8'; for (const [a, b, c] of [[88, -330, 6], [94, -306, 5], [62, -196, 5]]) { g.beginPath(); g.arc(a, b, c, 0, 7); g.fill(); } g.restore(); } g.fillStyle = '#3a2430'; g.beginPath(); g.ellipse(0, -245, 5, 40, 0, 0, 7); g.fill(); });
  cel(11, camp(210, 62, 74, 6, 30)); cel(12, camp(284, 44, 78, 9, 34));
  const tex = new T.CanvasTexture(atl); tex.premultiplyAlpha = true; tex.anisotropy = 8; tex.colorSpace = T.NoColorSpace;

  const planteaza = (L, extra = {}) => { L.sort((a, b) => a.d - b.d); const G = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1, 1, 8); q.translate(0, .5, 0); G.index = q.index; G.setAttribute('position', q.attributes.position); G.setAttribute('uv', q.attributes.uv); G.instanceCount = L.length;
    G.setAttribute('a', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(o => [o.x, o.y, o.h, o.d])), 4)); G.setAttribute('b', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(o => [o.c, o.f, o.l, o.k || 0])), 4));
    const m = new T.ShaderMaterial({ uniforms: Object.assign({ map: { value: tex }, sc: { value: 1 }, plin: { value: 0 } }, U, extra), transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, side: T.DoubleSide,
      vertexShader: `attribute vec4 a,b;uniform float t,asp,sc,st;uniform vec2 par;varying vec2 w;varying float vy,vd,vx,vl;void main(){vec2 p=position.xy;float he=a.z*sc,wi=he*.5/asp*sign(b.z);vec2 o=vec2(a.x,a.y);float bend=p.y*p.y*(.030+.05*a.w)*(sin(t*1.15+a.x*4.+b.y)+.45*sin(t*2.7+b.y*3.))*a.z;
        if(b.w>.5){o+=vec2(sin(t*.23+b.y)*.38+sin(t*.9+b.y)*.05,sin(t*.61+b.y*2.)*.16);wi*=(.22+.78*abs(sin(t*8.+b.y)))*(1.-st*.98);he*=1.-st*.98;bend=0.;}
        vec2 z=o+vec2(p.x*wi+bend/asp*.8,p.y*he-abs(bend)*.12)+par*vec2(-.012-.05*a.w,.008*a.w);float i=b.x;w=(vec2(mod(i,8.),i<8.?1.:0.)+vec2(uv.x*.984+.008,uv.y*.99+.005))/vec2(8.,2.);vy=p.y;vd=a.w;vx=z.x;vl=abs(b.z);gl_Position=vec4(z,0.,1.);}`,
      fragmentShader: `precision highp float;uniform sampler2D map;uniform vec3 amb,soC,ce;uniform vec2 so;uniform float gl,ex,st,plin;varying vec2 w;varying float vy,vd,vx,vl;void main(){vec4 c=texture2D(map,w);if(c.a<.01)discard;float lum=dot(c.rgb,vec3(.33));
        vec3 k=c.rgb*amb*ex*vl*mix(.62,1.12,smoothstep(0.,.7,vy));float dx=abs(vx-(so.x*2.-1.));k+=soC*gl*lum*(.34*exp(-dx*2.)+.05)*smoothstep(.1,1.,vy)*(1.-plin);k=mix(k,ce*c.a,(1.-vd)*.36*(1.-plin));gl_FragColor=vec4(k,c.a);}` });
    const me = new T.Mesh(G, m); me.frustumCulled = false; return me; };
  const L = [], ad = (c, x, y, h, d, l = 1, k = 0) => L.push({ c, x, y, h, d, f: r() * 6.28, l: l * (r() < .5 ? -1 : 1), k });
  for (let i = 0; i < 150; i++) ad(r() < .5 ? 7 : 8, ri(-1.1, 1.1), ri(-.76, -.68), ri(.14, .27), ri(0, .12), ri(.8, 1));
  for (let i = 0; i < 46; i++) ad([3, 4, 5, 11, 12][i % 5], ri(-1.1, 1.1), ri(-.80, -.72), ri(.20, .32), ri(.12, .22));
  for (let i = 0; i < 230; i++) { const v = r(); ad(r() < .5 ? 7 : 8, ri(-1.12, 1.12), -.80 - v * .30, .26 + v * .22, .2 + v * .5, ri(.72, 1.02)); }
  for (let i = 0; i < 74; i++) { const v = r(), x = ri(-1.1, 1.1), e = Math.abs(x); ad([4, 5, 6, 3, 11, 12, 5, 4][i % 8], x, -.88 - v * .28, (.30 + v * .22) * (.75 + e * .7), .3 + v * .42); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, e = Math.pow(r(), .8), x = s * (1.09 - e * .46); ad([0, 1, 2, 0, 0, 2, 1][i % 7], x, -1.12, (1.62 - e * 1.0) * ri(.86, 1.08), .62 + r() * .34); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; ad(i % 3 ? 9 : 7, s * ri(.62, 1.1), -1.14, ri(.42, .66), .84 + r() * .12, .8); }
  for (let i = 0; i < 40; i++) ad(r() < .5 ? 7 : 8, ri(-1.1, 1.1), -1.16, ri(.26, .38), .97, .72);
  for (let i = 0; i < 4; i++) ad(10, -.35 + i * .33, -.28 + (i % 2) * .22, .15 + (i % 3) * .02, .99, 1, 1);
  const scena = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fund = new T.Mesh(new T.PlaneGeometry(1, 1), cer), paj = planteaza(L); fund.frustumCulled = false; fund.renderOrder = 0; paj.renderOrder = 1;
  // polen ziua, licurici noaptea
  const NP = 90, pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(NP * 3).map(() => r()), 3));
  const pul = new T.Points(pg, new T.ShaderMaterial({ uniforms: Object.assign({ px: { value: 1 } }, U), transparent: true, depthTest: false, blending: T.AdditiveBlending, vertexShader: `uniform float t,px,st;uniform vec2 par;varying float v;void main(){vec3 q=position;float s=t*(.012+.02*q.z);vec2 p=vec2(fract(q.x+s+.02*sin(t*.4+q.y*30.))*2.2-1.1,mix(fract(q.y+s*.6)*1.5-1.05,-.95+q.y*.85+.05*sin(t*.7+q.x*40.),st));v=mix(.30+.25*sin(t+q.x*60.),pow(.5+.5*sin(t*(1.1+q.z)+q.x*80.),4.),st)*(q.z*.6+.4);gl_Position=vec4(p-par*.05*q.z,0.,1.);gl_PointSize=px*mix(3.+5.*q.z,9.+13.*q.z,st);}`, fragmentShader: `precision highp float;uniform vec3 soC;uniform float st;varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.)*step(d,1.);vec3 c=mix(soC,vec3(1.,.86,.42),st);gl_FragColor=vec4(c*a*v,a*v);}` })); pul.frustumCulled = false; pul.renderOrder = 2;
  scena.add(fund, paj, pul);

  let din = null, spre = 'zi', de = 0, mou = [0, 0]; const pune = (m, k) => { for (const c in M.zi) if (c === 'so') U.so.value.set(...m.so); else if (typeof m[c] === 'number') U[c].value = m[c]; else U[c].value.copy(m[c].isColor ? m[c] : c3(m[c])); };
  pune(M.zi); const poza = () => { const o = {}; for (const c in M.zi) o[c] = c === 'so' ? U.so.value.toArray() : U[c].value.isColor ? U[c].value.clone() : U[c].value; return o; };
  function moment(m, pe_loc) { if (m === spre && !pe_loc) return; if (pe_loc) { spre = m; din = null; pune(M[m]); } else { din = poza(); spre = m; de = performance.now() / 1000; } }
  function amesteca(t) { if (!din) return; let k = Math.min(1, (t - de) / 1.8); k = k * k * (3 - 2 * k); const m = M[spre]; for (const c in m) if (c === 'so') U.so.value.set(din.so[0] + (m.so[0] - din.so[0]) * k, din.so[1] + (m.so[1] - din.so[1]) * k + (m.lu !== din.lu ? -.5 * Math.sin(k * Math.PI) : 0)); else if (c === 'lu') U.lu.value = k < .5 ? din.lu : m.lu; else if (typeof m[c] === 'number') U[c].value = din[c] + (m[c] - din[c]) * k; else U[c].value.copy(din[c]).lerp(c3(m[c]), k); if (k >= 1) din = null; }
  addEventListener('pointermove', e => { mou = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true });
  function vedere(t, v, w, h) { amesteca(t); U.t.value = t % 3600; U.asp.value = w / h; U.par.value.x += (mou[0] - U.par.value.x) * .05; U.par.value.y += (mou[1] - U.par.value.y) * .05; paj.material.uniforms.sc.value = Math.max(.62, Math.min(1, w / h / 2.1)); pul.material.uniforms.px.value = h / 400; TREI.pe(v, w, h, () => TREI.R.render(scena, cam)); }
  /* Pajiștea de la capătul fiecărei pagini: aceleași plante, fundal transparent */
  const L2 = []; const ad2 = (c, x, y, h, d) => L2.push({ c, x, y, h, d, f: r() * 6.28, l: r() < .5 ? -1 : 1 });
  for (let i = 0; i < 190; i++) ad2(r() < .5 ? 7 : 8, ri(-1.05, 1.05), -1.1, ri(.5, 1.05), .3 + r() * .3); for (let i = 0; i < 60; i++) ad2([0, 3, 4, 5, 6, 11, 12, 1, 5, 4][i % 10], ri(-1.03, 1.03), -1.12, i % 10 === 0 || i % 10 === 7 ? ri(1.3, 1.9) : ri(.9, 1.45), .4 + r() * .5);
  const alb = { amb: { value: c3('#ffffff') }, ex: { value: 1 }, st: { value: 0 }, plin: { value: 1 }, asp: { value: 8 }, par: { value: new T.Vector2() } }, s2 = new T.Scene(), p2 = planteaza(L2, alb); s2.add(p2);
  function strip(t, v, w, h) { U.t.value = t % 3600; alb.asp.value = w / h; alb.amb.value.set(S.tema === 'vis' ? '#a596dc' : '#ffffff'); TREI.pe(v, w, h, () => TREI.R.render(s2, cam)); }
  return { vedere, moment, strip, get acum() { return spre; } };
})();
