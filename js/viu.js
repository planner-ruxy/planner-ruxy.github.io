// Tot ce se mișcă trece pe aici: o singură buclă pentru toate pânzele, petalele din fundal și „înflorirea” la bifat.
const VIU = (() => {
  const V = new Set(), calm = matchMedia('(prefers-reduced-motion:reduce)');
  let nr = 0, inainte = 0, med = 16, q = 1, fx = null, part = [], plutesc = [];
  const dpr = () => Math.min(devicePixelRatio || 1, 2) * q;
  const deseneazaV = (v, t) => {
    const d = v.o.mare ? Math.min(dpr(), 1.5) : dpr(), w = Math.max(2, Math.round(v.c.clientWidth * d)), hh = Math.max(2, Math.round(v.c.clientHeight * d));
    if (v.c.clientWidth < 2) return; if (v.c.width !== w || v.c.height !== hh) { v.c.width = w; v.c.height = hh; }
    try { v.f(t, v, w, hh); v.facut = true; } catch (e) { console.error('pânză', e); V.delete(v); }
  };
  const seVede = c => { const r = c.getBoundingClientRect(); return r.bottom > -40 && r.top < innerHeight + 40 && r.width > 0; };
  function cadru(t = performance.now() / 1000, doarNoi) { for (const v of V) if (!v.c.isConnected) V.delete(v); else if (!(doarNoi && v.facut) && seVede(v.c)) deseneazaV(v, t); }
  function bucla(ms) {
    requestAnimationFrame(bucla); if (document.hidden) return;
    const dt = ms - inainte, t = ms / 1000; inainte = ms; nr++;
    if (dt < 250) { med += (dt - med) * .03; if (nr % 90 === 0) { if (med > 30 && q > .55) q -= .15; else if (med < 18 && q < 1) q = Math.min(1, q + .05); } }
    const stau = calm.matches || S.pref.petale === false, pas = Math.max(2, Math.ceil(V.size / 6)); let i = 0; for (const v of V) { if (!v.c.isConnected) { V.delete(v); continue; } i++; if (stau && v.facut) continue; if (!v.o.mare && v.facut && v.o.de == null && (i + nr) % pas) continue; if (seVede(v.c)) deseneazaV(v, t); }
    petale(t, Math.min(dt, 50) / 1000);
  }
  // petalele care plutesc în spate și cele care sar când bifezi
  function petala(x, p) { x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, .45 + .55 * Math.abs(Math.cos(p.f))); x.globalAlpha = p.a; x.fillStyle = p.c; x.beginPath(); const s = p.s; x.moveTo(0, s); x.bezierCurveTo(-s * 1.1, s * .3, -s * .75, -s, 0, -s * .72); x.bezierCurveTo(s * .75, -s, s * 1.1, s * .3, 0, s); x.fill(); x.globalAlpha = p.a * .35; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-s * .25, -s * .2, s * .16, s * .5, .3, 0, 7); x.fill(); x.restore(); }
  function pregateste() {
    if (fx) return; const f = k => { const c = document.createElement('canvas'); c.className = 'fx ' + k; c.setAttribute('aria-hidden', 'true'); document.body.append(c); return c; };
    fx = { spate: f('spate'), fata: f('fata') };
  }
  const marime = c => { const w = innerWidth, h = innerHeight; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d'); };
  function petale(t, dt) {
    pregateste(); const cu = S.pref.petale !== false && !calm.matches, b = getComputedStyle(document.body);
    if (cu && (nr % 2 === 0 || part.length)) {
      if (plutesc.length < 16) plutesc.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: 5 + Math.random() * 8, r: Math.random() * 6, f: Math.random() * 6, v: 10 + Math.random() * 16, k: Math.random() * 9, i: plutesc.length % 3 });
      const x = marime(fx.spate); x.clearRect(0, 0, innerWidth, innerHeight); const cul = [b.getPropertyValue('--acc2'), b.getPropertyValue('--f2'), b.getPropertyValue('--f3')];
      for (const p of plutesc) { p.y += p.v * dt * 2; p.x += Math.sin(t * .5 + p.k) * 14 * dt * 2 + 5 * dt; p.r += dt * .7; p.f += dt * 1.3; if (p.y > innerHeight + 20) { p.y = -20; p.x = Math.random() * innerWidth; } p.a = .5; p.c = cul[p.i]; petala(x, p); }
    } else if (!cu && plutesc.length) { plutesc = []; marime(fx.spate).clearRect(0, 0, innerWidth, innerHeight); }
    if (part.length) { const x = marime(fx.fata); x.clearRect(0, 0, innerWidth, innerHeight); part = part.filter(p => (p.v2 -= dt) > 0);
      for (const p of part) { p.vx *= .985; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.f += dt * 6; p.a = Math.min(1, p.v2 * 1.6); petala(x, p); } if (!part.length) x.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function explozie(x, y, cul, n = 22) { if (calm.matches || S.pref.petale === false) return; const b = getComputedStyle(document.body), c = cul || [b.getPropertyValue('--acc'), b.getPropertyValue('--acc2'), b.getPropertyValue('--f5')];
    for (let i = 0; i < n; i++) { const u = -Math.PI * Math.random(), v = 120 + Math.random() * 260; part.push({ x, y, vx: Math.cos(u) * v, vy: Math.sin(u) * v * 1.15, r: Math.random() * 6, vr: (Math.random() - .5) * 9, f: Math.random() * 6, s: 4 + Math.random() * 6, v2: 1 + Math.random() * .7, c: c[i % c.length] }); } if (part.length > 160) part = part.slice(-160); }
  let ultimClic = [0, 0]; addEventListener('pointerdown', e => { ultimClic = [e.clientX, e.clientY]; }, true);
  // cardurile se înclină ușor după mouse
  let inclin = null; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches || S.pref.petale === false) return; const c = e.target.closest && e.target.closest('.planta,.borcan,.ritual,.camera,.coperta,.ob3'); if (inclin && inclin !== c) { inclin.style.removeProperty('--rx'); inclin.style.removeProperty('--ry'); } inclin = c; if (!c) return; const r = c.getBoundingClientRect(), k = Math.min(1, 420 / Math.max(r.width, r.height)); c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 5 * k + 'deg'); c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 5 * k + 'deg'); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
  requestAnimationFrame(bucla);
  return { V, cadru, pune: (c, f, o = {}) => { V.add({ c, f, o, facut: false }); return c; }, explozie, infloreste: (cul, n) => explozie(ultimClic[0] || innerWidth / 2, ultimClic[1] || innerHeight / 2, cul, n), stare: () => ({ q, med, v: V.size }) };
})();
const panza = (cls, f, o, et) => VIU.pune(h('canvas', Object.assign({ class: cls }, et ? { role: 'img', 'aria-label': et } : { 'aria-hidden': 'true' })), f, o);
