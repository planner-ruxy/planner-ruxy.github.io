// Legătura dintre pagini și pânzele 3D, scena de pe pagina Azi, copertele și silueta care aleargă
const cu3 = () => !!(TREI.ok && OB3 && PEISAJ), calmM = matchMedia('(prefers-reduced-motion:reduce)'), secunde = () => performance.now() / 1000;
// pagina se reface la fiecare apăsare, dar pânza rămâne aceeași: nu clipește și animația nu o ia de la capăt
const VED = {};
function vedere3(k, cls, f, o, et, rot) {
  let v = VED[k]; if (!v) v = VED[k] = { c: h('canvas', { 'aria-hidden': et ? null : 'true', role: et ? 'img' : null }), f, o: {}, facut: false };
  v.c.className = cls; if (et) v.c.setAttribute('aria-label', et); const m = JSON.stringify(o); if (m !== v.amp) { v.amp = m; v.facut = false; } Object.assign(v.o, o);
  if (calmM.matches || S.pref.petale === false) { v.facut = false; v.o.de = null; } if (rot && !v.rot) { v.rot = true; OB3.rotire(v.c, v.o); } VIU.V.add(v); return v.c;
}
const porneste = (k, p0) => { const v = VED[k]; if (v) { v.o.de = secunde(); if (p0 != null) v.o.p0 = p0; } };

/* Obiceiurile ca flori */
const CUL_TIP = [6, 1, 0, 7, 2, 4, 3, 1], culOb = o => o.cul != null ? o.cul : CUL_TIP[floareTip(o)], hexOb = o => CULORI[culOb(o)][1];
const vas = (o, k, loc, cls, ghiv) => cu3() ? vedere3(loc + ':' + o.id, cls, OB3.floare, { tip: floareTip(o), cul: culOb(o), st: stadiu(o, k), inf: o.zile[k] ? 1 : 0, ghiveci: ghiv ? 1 : 0 }) : svg(planta(o, k, ghiv), cls);

/* Scena de pe pagina Azi */
let momAles = null;
const MOM = [['', 'Automat, după ceas', 'ceas'], ['zori', 'Răsărit', 'zori'], ['zi', 'Zi', 'azi'], ['amurg', 'Apus', 'amurg'], ['noapte', 'Noapte', 'luna']];
function scena(salut, sub, esteAzi, anul, afirm, Z, gata, cate) {
  const fz = momAles || (esteAzi ? fazaZi() : 'zi'), l = vii(), n = l.filter(o => o.zile[zi]).length, niv = nivel(), pr = cate ? Math.round(gata / cate * 100) : 0;
  if (momAles && esteAzi) salut = { zori: ['Bună', 'dimineața,'], zi: ['Bună', 'ziua,'], amurg: ['Bună', 'seara,'], noapte: ['Noapte', 'bună,'] }[momAles].concat(' ' + S.nume);
  let fund; if (cu3()) { const nou = !VED.erou; fund = vedere3('erou', 'cer3', PEISAJ.vedere, { mare: true, fz }); VED.erou.o.mare = true; PEISAJ.moment(fz, nou || calmM.matches); } else fund = scenaVeche(fz, esteAzi);
  return h('section', { class: 'scenaZi v3 ' + fz, 'aria-label': 'Grădina de azi' }, fund,
    h('div', { class: 'momente', role: 'group', 'aria-label': 'Momentul zilei' }, MOM.map(([m, t, i]) => { const on = (momAles || '') === m; return h('button', { type: 'button', class: on ? 'on' : '', 'aria-pressed': String(on), 'aria-label': t, title: t, onclick: () => { momAles = m || null; deseneaza(); } }, ic(i)); })),
    h('div', { class: 'salut' }, h('div', {}, h('p', { class: 'dataS' }, ic('stea'), sub, esteAzi && [' · ', h('b', { id: 'ceas' }, p2(acum().getHours()) + ':' + p2(acum().getMinutes()))]), h('h1', {}, titlu(salut[0], salut[1], salut[2])),
      h('p', {}, l.length ? `${n} din ${l.length} ${l.length === 1 ? 'obicei înflorit' : 'obiceiuri înflorite'}` : 'Grădina ta așteaptă primul obicei'), h('div', { class: 'ziP' }, h('small', {}, 'Ziua'), bara(pr), h('small', {}, pr + '%')),
      h('button', { type: 'button', class: 'vorba' + (Z.spus ? ' on' : ''), 'aria-pressed': String(!!Z.spus), title: 'Apasă după ce ai spus-o', onclick: () => { if (!Z.spus) VIU.infloreste(); scrieZi(zi, { spus: !Z.spus }); deseneaza(); } }, (Z.spus ? '✓ ' : '') + '„' + afirm + '”'), !esteAzi && buton('Înapoi la azi', () => { zi = azi(); deseneaza(); }))),
    h('div', { class: 'straturi' }, l.map(o => { const b = h('button', { type: 'button', role: 'checkbox', 'aria-checked': String(!!o.zile[zi]), 'aria-label': o.n, class: o.zile[zi] ? 'on' : '', onclick: () => bifaObicei(o, zi) }, vas(o, zi, 'e', 'fl3'), h('span', {}, (o.zile[zi] ? '✓ ' : '') + o.n)); b.disabled = zi > azi(); return b; }),
      h('button', { type: 'button', class: 'pl', 'aria-label': 'Plantează un obicei', onclick: () => dObicei() }, h('i', {}, '+'), h('span', {}, l.length ? 'Plantează' : 'Plantează primul obicei'))),
    h('div', { class: 'jetoane' }, h('span', {}, gata === 1 ? 'O reușită mică azi' : gata + ' reușite mici azi'), h('span', {}, anul), h('button', { type: 'button', onclick: () => mergi('grad') }, `Nivelul ${niv} · ${xp()} puncte`)));
}
function cObic() {
  const l = vii(), n = l.filter(o => o.zile[zi]).length;
  return card('floare', titlu('Obiceiurile', 'mele'), l.length ? `${n} din ${l.length} în floare` : 'Primul obicei, prima floare', l.length > 0 && h('div', { class: 'obMic' }, l.map(o => { const s = serie(o), b = h('button', { type: 'button', role: 'checkbox', 'aria-checked': String(!!o.zile[zi]), class: o.zile[zi] ? 'on' : '', style: '--hc:' + hexOb(o), onclick: () => bifaObicei(o, zi) }, h('div', {}, h('span', { class: 'bifa' + (o.zile[zi] ? ' on' : '') }, ic('bif')), h('b', {}, o.n), h('small', {}, s ? '🔥 ' + (s === 1 ? 'o zi' : zileTxt(s)) : 'Azi începe')), vas(o, zi, 'a', 'fl3')); b.disabled = zi > azi(); return b; })),
    h('div', { class: 'butoane' }, buton('Toate obiceiurile', () => mergi('grad')), buton('+ Obicei nou', () => dObicei(), 'tare')));
}

/* Coperta de sus a paginilor: Bibliotecă, Bani, Corp, Casa */
const coperta = (cls, sus, t1, t2, text, but, mare, et, art) => h('section', { class: 'coperta ' + cls }, h('div', { class: 'copT' }, h('small', {}, sus), h('h1', {}, titlu(t1, t2)), h('p', {}, text), h('div', { class: 'butoane' }, but), h('div', { class: 'copN' }, h('b', {}, mare), h('span', {}, et))), h('div', { class: 'copA' }, art));

/* Silueta care aleargă: articulații adevărate, desenate pe pânză */
const ALEARGA = (() => {
  const CO = [[0, 31], [.15, 6], [.36, -29], [.5, -14], [.7, 32], [.86, 52]], GE = [[0, 12], [.15, 30], [.36, 12], [.5, 82], [.7, 112], [.86, 62]], G = Math.PI / 180;
  const cic = (l, f) => { f = ((f % 1) + 1) % 1; const n = l.length; let i = n - 1; while (i > 0 && l[i][0] > f) i--; const a = l[(i - 1 + n) % n][1], b = l[i][1], c = l[(i + 1) % n][1], d = l[(i + 2) % n][1], dt = ((l[(i + 1) % n][0] - l[i][0]) + 1) % 1, u = (f - l[i][0]) / dt; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); };
  const A = document.createElement('canvas'), B = document.createElement('canvas');
  // tub neted printr-un șir de puncte, cu grosimea fiecăruia
  const tub = (x, p, gr) => { const n = p.length; for (let i = 0; i < n - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n - 1, i + 2)], q = (j, u) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); for (let k = 0; k <= 16; k++) { const u = k / 16; x.beginPath(); x.arc(q(0, u), q(1, u), Math.max(.004, q(2, u)) + (gr || 0), 0, 7); x.fill(); } } };
  const din = (p, u, l) => [p[0] + Math.sin(u * G) * l, p[1] + Math.cos(u * G) * l];
  function membre(f) {
    const pic = (q, hx) => { const a = cic(CO, q), k = cic(GE, q), H = [hx, .012], g = din(H, a, .245), s = a - k, gl = din(g, s, .235), p = s + 80, t = din(gl, p, .085), m1 = din(H, a, .12), m2 = din(g, s, .075), m3 = din(g, s, .16); return [[...H, .062], [m1[0] - .004, m1[1], .055], [...g, .034], [m2[0] - Math.cos(s * G) * .010, m2[1] + Math.sin(s * G) * .010, .036], [...m3, .024], [...gl, .0155], [...din(gl, p, .045), .018], [...t, .0125]]; };
    const br = (q, sx) => { const a = 41 * Math.cos((q - .36) * 6.283) - 10, U = [sx, -.268], c = din(U, a, .138), e = a + 86 + 14 * Math.cos((q - .36) * 6.283), m = din(c, e, .125), d = din(m, e + 6, .035); return [[...U, .030], [...din(U, a, .07), .025], [...c, .0205], [...din(c, e, .05), .0205], [...m, .0125], [...d, .0135]]; };
    return { p1: pic(f, .006), p2: pic(f + .5, -.004), b1: br(f, .050), b2: br(f + .5, .058) };
  }
  function trup(x, f, gr) { tub(x, [[-.004, .022, .062], [-.006, -.03, .060], [.014, -.105, .043], [.032, -.175, .050], [.046, -.235, .051], [.054, -.275, .034]], gr); const c = (a, b, r) => { x.beginPath(); x.arc(a, b, r + (gr || 0), 0, 7); x.fill(); }; c(.066, -.205, .032); c(-.032, .012, .050); tub(x, [[.056, -.28, .026], [.070, -.325, .021], [.080, -.36, .024]], gr);
    x.beginPath(); x.ellipse(.092, -.398, .045 + (gr || 0), .056 + (gr || 0), .22, 0, 7); x.fill(); c(.120, -.383, .018); c(.136, -.395, .0065); c(.078, -.413, .053); c(.056, -.408, .040);
    const co = [[.024, -.425, .022]]; for (let i = 1; i < 8; i++) { const u = 1.5 + .42 * Math.sin(f * 12.566 - i * .75) + i * .05, p = co[i - 1]; co.push([p[0] - Math.sin(u) * .034, p[1] + Math.cos(u) * .034 + .004 * i, .024 * Math.sin(Math.PI * (.28 + i / 11)) + .003]); } tub(x, co, gr); }
  return function (t, v, w, hh) {
    const x = v.x || (v.x = v.c.getContext('2d')), o = v.o, s = Math.min(w, hh * 1.02), f = t * .98, sc = s * .80, cx = w / 2, cy = hh * .475 + Math.cos(f * 12.566) * s * .012; x.clearRect(0, 0, w, hh);
    const p = Math.min(1, o.p || 0), R0 = s * .435, X = w / 2, Y = hh / 2, inel = (a, b, st, lw, um) => { x.beginPath(); x.arc(X, Y, R0, a, b); x.strokeStyle = st; x.lineWidth = lw; x.lineCap = 'round'; x.shadowColor = um || 'transparent'; x.shadowBlur = um ? s * .06 : 0; x.stroke(); x.shadowBlur = 0; };
    const fg = x.createRadialGradient(X, Y, 0, X, Y, R0 * 1.12); fg.addColorStop(0, 'rgba(90,240,225,.20)'); fg.addColorStop(.7, 'rgba(70,150,230,.07)'); fg.addColorStop(1, 'rgba(70,150,230,0)'); x.fillStyle = fg; x.fillRect(0, 0, w, hh);
    // panglicile de lumină din spate
    x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const y0 = cy - sc * (.30 - i * .13), g = x.createLinearGradient(cx + sc * .02, 0, cx - s * .56, 0); g.addColorStop(0, 'rgba(120,255,235,0)'); g.addColorStop(.25, `rgba(${[120, 150, 255, 120, 180][i]},${[255, 220, 190, 230, 200][i]},${[235, 255, 230, 255, 255][i]},.42)`); g.addColorStop(1, 'rgba(120,160,255,0)'); x.strokeStyle = g; x.lineWidth = s * (.004 + .005 * ((i + 1) % 3)); x.beginPath(); for (let k = 0; k <= 26; k++) { const u = k / 26, a = cx + sc * .02 - u * s * .58, b = y0 + Math.sin(u * 5.2 - t * 5 + i * 1.7) * s * .030 * u + u * u * s * .04 * (i - 2) * .5; k ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); }
    x.globalCompositeOperation = 'source-over'; inel(0, 6.283, 'rgba(160,230,255,.16)', s * .022); if (p > 0) { const g = x.createLinearGradient(X - R0, Y - R0, X + R0, Y + R0); g.addColorStop(0, '#8ffff0'); g.addColorStop(.6, '#46d8d2'); g.addColorStop(1, '#6ea8ff'); inel(-1.5708, -1.5708 + p * 6.283, g, s * .022, '#4ff0dc'); const u = -1.5708 + p * 6.283; x.fillStyle = '#fff'; x.beginPath(); x.arc(X + Math.cos(u) * R0, Y + Math.sin(u) * R0, s * .0135, 0, 7); x.fill(); }
    const M = membre(f), S0 = Math.ceil(sc * 1.3); if (A.width !== S0) { A.width = A.height = B.width = B.height = S0; } const a = A.getContext('2d'), b = B.getContext('2d');
    const sus = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, S0, S0); c.setTransform(sc, 0, 0, sc, S0 / 2, S0 * .5); c.fillStyle = '#fff'; };
    const vop = (c, st) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; const g = c.createLinearGradient(S0 * .3, S0 * .1, S0 * .7, S0 * .95); st.forEach((q, i) => g.addColorStop(i / (st.length - 1), q)); c.fillStyle = g; c.fillRect(0, 0, S0, S0); };
    // mâna și piciorul din spate, mai stinse
    sus(b); tub(b, M.b2); tub(b, M.p2); vop(b, ['#3fb9c4', '#2b8fb5', '#3566ad']);
    // corpul, cu o dungă fină de umbră în jurul brațului din față
    sus(a); tub(a, M.p1); trup(a, f); a.globalCompositeOperation = 'destination-out'; tub(a, M.b1, .0065); a.globalCompositeOperation = 'source-over'; tub(a, M.b1); vop(a, ['#f2fffb', '#8ff7e6', '#49dcd4', '#62b2ff']);
    a.globalCompositeOperation = 'source-atop'; const lu = a.createLinearGradient(S0 * .38, 0, S0 * .66, S0 * .12); lu.addColorStop(0, 'rgba(18,60,120,.34)'); lu.addColorStop(.55, 'rgba(18,60,120,0)'); lu.addColorStop(1, 'rgba(255,255,255,.45)'); a.fillStyle = lu; a.fillRect(0, 0, S0, S0);
    const px = cx - S0 / 2, py = cy - S0 / 2; const um = x.createRadialGradient(cx, hh * .5 + R0 * .93, 0, cx, hh * .5 + R0 * .93, R0 * .5); um.addColorStop(0, 'rgba(110,255,235,.34)'); um.addColorStop(1, 'rgba(110,255,235,0)'); x.save(); x.translate(0, (hh * .5 + R0 * .93) * .86); x.scale(1, .14); x.fillStyle = um; x.fillRect(0, 0, w, hh * 2); x.restore();
    x.globalAlpha = .85; x.drawImage(B, px, py); x.globalAlpha = 1; x.shadowColor = 'rgba(80,245,225,.85)'; x.shadowBlur = s * .075; x.drawImage(A, px, py); x.shadowBlur = s * .02; x.drawImage(A, px, py); x.shadowBlur = 0;
    for (let i = 0; i < 22; i++) { const u = (i * .377 + t * (.05 + (i % 5) * .018)) % 1, a2 = X + R0 * (1.1 - u * 2.3), b2 = Y + Math.sin(i * 2.4 + t * .6) * R0 * .85; x.fillStyle = `rgba(190,255,245,${.55 * Math.sin(u * Math.PI)})`; x.beginPath(); x.arc(a2, b2, s * (.002 + (i % 4) * .0012), 0, 7); x.fill(); }
  };
})();
