// Borcanul procrastinării, peretele cu medalii și albumul cu poze instant
const BIL_P = 40;                                      // puncte pentru un bilet făcut
const inBor = () => S.bilete.filter(b => !b.scos && !b.gata), inMana = () => S.bilete.filter(b => b.scos && !b.gata).sort((a, b) => b.scos.localeCompare(a.scos))[0] || null;
const weekend = k => ziSapt(k) === 6 ? plus(k, -1) : k; // sâmbăta de care ține ziua
const poateExtrage = k => ziSapt(k) >= 5 && !S.extrageri[weekend(k)] && inBor().length > 0;
const bileteT = n => n === 1 ? 'un bilet' : n + (n % 100 > 0 && n % 100 < 20 ? '' : ' de') + ' bilete';
const animate = () => cu3() && S.pref.petale !== false && !calmM.matches;
let _trag = null, _ttrag = 0;

const biletNou = t => { S.bilete.push({ id: id(), t, pus: azi(), scos: null, gata: null, cul: S.bilete.length % 6 }); };
function puneBilet(t) { biletNou(t); salveaza(); deseneaza(); if (VED.bp && animate() && !_trag) { VED.bp.o.mod = 'pun'; VED.bp.o.c = (inBor().length - 1) % 6; porneste('bp'); } }
// biletul se alege și se salvează înainte de animație: dacă închide pagina la mijloc, nu se pierde nimic
function extrage() {
  const a = azi(); if (_trag || !poateExtrage(a)) return; const l = inBor(), b = l[Math.floor(Math.random() * l.length)], vechi = inMana();
  if (vechi) vechi.scos = null; b.scos = a; S.extrageri[weekend(a)] = b.id; salveaza(); trage(b, false, !!vechi);
}
function trage(b, proba, intors) {
  _trag = { b: b.id, proba, x: proba ? b : null, intors }; deseneaza(); const an = animate() && VED.bp; if (an) { VED.bp.o.mod = 'scot'; VED.bp.o.c = b.cul; porneste('bp'); }
  clearTimeout(_ttrag); _ttrag = setTimeout(() => { const T = _trag; _trag = null; if (pag !== 'bor') return; deseneaza(); arataBilet(T.proba ? T.x : S.bilete.find(x => x.id === T.b), T.proba, T.intors); }, an ? DURATA * 1000 - 120 : 0);
}
function arataBilet(b, proba, intors) {
  if (!b) return; VIU.explozie(innerWidth / 2, innerHeight / 2.4, PASTEL.map(p => p[1]), 46);
  fereastra(h('div', { class: 'centru' }, h('div', { class: 'foita', style: '--k:' + PASTEL[b.cul % 6][1] }, h('small', {}, proba ? 'Un bilet de probă' : 'Biletul tău'), h('p', {}, b.t), h('span', {}, '♥')),
    h('p', { class: 'sub' }, proba ? 'Așa arată extragerea. Cea adevărată e sâmbătă sau duminică, din biletele tale.' : `Îl ai de făcut weekendul ăsta. Primești o medalie și ${BIL_P} de puncte.` + (intors ? ' Biletul rămas nefăcut s-a întors în borcan.' : '')), h('div', { class: 'butoane' }, buton(proba ? 'Am înțeles' : 'Mă apuc de el', inchide, 'tare'))));
}
const biletGata = b => cuUndo('Bravo, l-ai făcut!', () => { const x = S.bilete.find(y => y.id === b.id); x.gata = azi(); });
const borcanAm = n => cu3() ? vedere3('bp', 'borP', OB3.amanari, { n }, `Borcanul procrastinării, cu ${bileteT(n)}`, true) : svg(`<svg viewBox="0 0 200 230" role="img" aria-label="Borcanul procrastinării"><ellipse cx="100" cy="212" rx="84" ry="14" fill="#a98be8"/>${Array.from({ length: Math.min(n, 24) }, (_, i) => `<g transform="translate(${52 + i % 4 * 26 + (Math.floor(i / 4) % 2) * 9} ${178 - Math.floor(i / 4) * 17}) rotate(${(i * 47) % 50 - 25})"><rect x="0" y="0" width="26" height="17" rx="2" fill="${PASTEL[i % 6][1]}" stroke="#7a4664" stroke-opacity=".4"/><path d="M0 0l13 9 13-9" fill="none" stroke="#7a4664" stroke-opacity=".5"/></g>`).join('')}<path d="M62 52h76q34 26 34 78 0 76-72 76T28 130q0-52 34-78Z" fill="#ffeaf640" stroke="#f3b6d2" stroke-width="4"/><path d="M56 32q44-34 88 0v18H56Z" fill="#ffd3e3" stroke="#e7a63a" stroke-width="3"/><path d="m100 2 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z" fill="#ffc857"/></svg>`, 'borPs');
function pgBor() {
  const a = azi(), l = inBor(), m = _trag && !_trag.proba ? null : inMana(), pot = poateExtrage(a), we = ziSapt(a) >= 5, zl = we ? 7 - ziSapt(a) + 5 : 5 - ziSapt(a), gata = S.bilete.filter(b => b.gata), azG = gata.filter(b => b.gata === a);
  const cand = _trag ? 'Se amestecă biletele…' : pot ? 'E weekend. Trage unul și vezi ce îți iese.' : !l.length ? 'Pune întâi un bilet în borcan.' : we ? 'Ai tras deja biletul de weekendul ăsta.' : `Borcanul se deschide sâmbătă, ${zl === 1 ? 'mâine' : 'peste ' + zl + ' zile'}.`;
  const tr = buton(_trag ? 'Se amestecă…' : 'Extrage un bilet', extrage, 'tare'); tr.disabled = !!_trag || !pot; const pb = buton('Vezi cum se extrage', () => { if (!_trag) trage({ id: 'proba', t: 'Fac ordine în sertarul cu cabluri', cul: 4 }, true); }); pb.disabled = !!_trag;
  const er = S.bilete.length;
  return [coperta('vraja', 'Borcanul procrastinării', 'Ce tot amâni,', 'așteaptă aici', 'Scrie pe bilețele lucrurile pe care nu le faci. Sâmbăta sau duminica tragi unul la întâmplare și îl faci.', [tr, pb], String(l.length), (l.length === 1 ? 'bilet în borcan' : (l.length % 100 > 0 && l.length % 100 < 20 || !l.length ? '' : 'de ') + 'bilete în borcan') + '. ' + cand, borcanAm(l.length)),
    h('div', { class: 'doua' }, h('div', {}, card('borcan', titlu('Pune', 'un bilet'), 'Un lucru mic pe care îl tot lași pe mâine', adauga('bil', 'Sortez dulapul, sun la dentist…', puneBilet),
      l.length > 0 && h('details', { class: 'detB', open: _desB ? '' : null, ontoggle: e => { _desB = e.target.open; } }, h('summary', {}, `Ce ai pus în borcan (${l.length})`), l.map(b => h('div', { class: 'rand' }, h('i', { class: 'pct', style: 'background:' + PASTEL[b.cul % 6][1] }), h('span', {}, b.t, h('small', {}, b.pus === a ? 'pus azi' : 'pus acum ' + zileTxt(Math.max(1, intre(b.pus, a))))), iconBtn('x', 'Scoate din borcan ' + b.t, () => cuUndo('Scos din borcan', () => { S.bilete = S.bilete.filter(x => x.id !== b.id); }), 'mic')))), !er && h('p', { class: 'sub' }, 'Poți trimite și din lista zilei: apasă borcanul de lângă un lucru nefăcut.'))),
      h('div', {}, card('stea', titlu('Biletul', 'tău'), m ? 'Ultimul scos din borcan' : _trag && !_trag.proba ? 'Se amestecă biletele…' : azG.length ? 'Făcut azi' : 'Aici apare biletul pe care îl tragi', m && h('div', { class: 'foita', style: '--k:' + PASTEL[m.cul % 6][1] }, h('small', {}, 'Tras pe ' + scurt(m.scos)), h('p', {}, m.t)), m && h('div', { class: 'butoane mij' }, buton(`Am făcut-o! +${BIL_P}`, () => biletGata(m), 'tare'), buton('Pune-l înapoi', () => cuUndo('S-a întors în borcan', () => { S.bilete.find(x => x.id === m.id).scos = null; }))),
        !m && azG.map(b => h('div', { class: 'rand gata' }, h('i', { class: 'pct', style: 'background:' + PASTEL[b.cul % 6][1] }), h('span', {}, b.t))), gata.length > 0 && h('p', { class: 'sub' }, `${gata.length === 1 ? 'Un bilet făcut' : bileteT(gata.length) + ' făcute'}, ${gata.length * BIL_P} de puncte pentru copac`)))),
    peretele()];
}
let _desB = false;

/* Medaliile. Se calculează din date; ce s-a câștigat rămâne pe perete chiar dacă mai târziu se șterge obiectivul sau obiceiul. */
const PRAG_M = { ser: [7, 30, 100, 365], carti: [1, 5, 12, 25, 50], bilete: [4, 12, 26, 52], niv: [5, 10, 15, 20] };
function medaliiMeritate() {
  const L = [], a = azi(), ad = (k, t, x, n, s, d, src) => L.push({ k, t, x, n, s, d, src: src || '' });
  for (const o of S.obiceiuri) { let c = 0, ant = null; const pus = new Set(); for (const k of Object.keys(o.zile).filter(k => o.zile[k]).sort()) { c = ant && plus(ant, 1) === k ? c + 1 : 1; ant = k; if (PRAG_M.ser.includes(c) && !pus.has(c)) { pus.add(c); ad(`ser:${o.id}:${c}`, 'serie', String(c), o.n, zileTxt(c) + ' la rând', k, o.id); } } }
  for (const o of S.obiective) if (o.pasi.length && o.pasi.every(p => p.d)) ad('tel:' + o.id, 'tel', '🎯', o.n, 'Obiectiv atins, toți pașii sunt gata', a, o.id);
  for (const b of S.borcane) if (b.tinta > 0 && inBorcan(b) >= b.tinta) ad('eco:' + b.id, 'eco', '💰', b.n, 'Borcan de economii plin', b.misc.length ? b.misc[b.misc.length - 1].d : a, b.id);
  const c = S.carti.filter(x => x.gata).sort((x, y) => x.gata.localeCompare(y.gata)); for (const n of PRAG_M.carti) if (c.length >= n) ad('carti:' + n, 'carte', '📚', n === 1 ? 'Prima carte terminată' : n + (n < 20 ? '' : ' de') + ' cărți terminate', c[n - 1].n, c[n - 1].gata);
  const g = S.bilete.filter(b => b.gata).sort((x, y) => x.gata.localeCompare(y.gata)); for (const b of g) ad('bil:' + b.id, 'bilet', '💌', b.t, `Amânat ${zileTxt(Math.max(1, intre(b.pus, b.gata)))}, apoi făcut`, b.gata, b.id);
  for (const n of PRAG_M.bilete) if (g.length >= n) ad('bilete:' + n, 'cupa', '🏆', n + (n < 20 ? '' : ' de') + ' bilete făcute', 'Borcanul procrastinării', g[n - 1].gata);
  const v = nivel(); for (const n of PRAG_M.niv) if (v >= n) ad('niv:' + n, 'copac', '🌳', 'Copacul, nivelul ' + n, numeNiv(n), a);
  return L;
}
let _medNoi = [];
function strangeMedalii() {
  if (!S.inceput) return; const M = medaliiMeritate(), are = new Set(M.map(m => m.k)), am = new Set(S.medalii.map(m => m.k)), tacut = !S.medInit, a = azi(); let sch = tacut;
  for (const m of M) if (!am.has(m.k)) { S.medalii.push(Object.assign({}, m, { c: tacut ? '' : a })); sch = true; if (!tacut) _medNoi.push(m.k); }
  // bifat din greșeală și debifat în aceeași zi: medalia de azi pleacă; dacă sursa a fost ștearsă, rămâne
  const surse = new Set([...S.obiceiuri, ...S.obiective, ...S.borcane, ...S.bilete].map(x => x.id)), r = S.medalii.filter(m => m.c !== a || are.has(m.k) || (m.src && !surse.has(m.src))); if (r.length !== S.medalii.length) { S.medalii = r; sch = true; }
  S.medInit = true; if (sch) salveaza(); if (_medNoi.length) setTimeout(arataMedalii, 60);
}
// una câte una, după ce se închide orice altă fereastră
function arataMedalii() { while (_medNoi.length && !document.querySelector('.fer')) { const m = S.medalii.find(x => x.k === _medNoi[0]); _medNoi.shift(); if (m) { VIU.explozie(innerWidth / 2, innerHeight / 2.6, ['#ffc857', '#ffe9a8', '#ff9fc0', '#c9b2ff'], 44); return dMedalie(m, true); } } }
const discul = (m, cls = '') => h('span', { class: `mdl t-${m.t} ${cls}`, 'aria-hidden': 'true' }, h('i', { class: 'pg' }), h('i', { class: 'pd' }), h('span', { class: 'disc' }, h('b', { class: m.t === 'serie' ? 'nrM' : '' }, m.x), m.t === 'serie' && h('small', {}, 'zile')));
function dMedalie(m, nou) {
  const b = m.t === 'bilet' && S.bilete.find(x => x.id === m.src);
  fereastra(h('div', { class: 'centru medalie' }, discul(m, 'mareM'), h('h2', {}, titlu(nou ? 'O medalie' : 'Medalia', nou ? 'nouă' : 'ta')), h('p', {}, h('b', {}, m.n)), h('p', { class: 'sub' }, m.s + (m.t === 'bilet' ? ` · +${BIL_P} de puncte` : '')), h('p', { class: 'sub' }, 'Câștigată pe ' + scurt(m.d) + ' ' + m.d.slice(0, 4)),
    h('div', { class: 'butoane' }, buton(nou ? 'Mulțumesc' : 'Închide', inchide, 'tare'), nou && pag !== 'bor' && buton('Vezi peretele', () => { mergi('bor'); const p = document.querySelector('.perete'); if (p) p.scrollIntoView({ block: 'center' }); }), !nou && b && buton('De fapt nu l-am făcut', () => { inchide(); cuUndo('Biletul e din nou de făcut', () => { const x = S.bilete.find(y => y.id === b.id); x.gata = null; S.medalii = S.medalii.filter(y => y.k !== m.k); }); }, 'pal'))));
}
function urmeaza() {
  const are = k => S.medalii.some(m => m.k.startsWith(k)), L = [], g = S.bilete.filter(b => b.gata).length, c = S.carti.filter(x => x.gata).length, v = nivel(), n1 = PRAG_M.bilete.find(n => n > g), n2 = PRAG_M.carti.find(n => n > c), n3 = PRAG_M.niv.find(n => n > v);
  if (!are('bil:')) L.push(['💌', 'Primul bilet făcut']); if (!are('ser:')) L.push(['7', 'Un obicei, 7 zile la rând']); if (n2) L.push(['📚', n2 === 1 ? 'Prima carte terminată' : `${n2} cărți terminate (ai ${c})`]); if (!are('tel:')) L.push(['🎯', 'Primul obiectiv atins']); if (g && n1) L.push(['🏆', `${n1} bilete făcute (ai ${g})`]); if (!are('eco:')) L.push(['💰', 'Un borcan de economii plin']); if (n3) L.push(['🌳', `Copacul la nivelul ${n3} (e la ${v})`]);
  return L.slice(0, 4);
}
function peretele() {
  const l = S.medalii.slice().sort((x, y) => y.d.localeCompare(x.d)), u = urmeaza();
  return h('section', { class: 'perete' }, h('header', {}, h('h2', {}, titlu('Peretele', 'cu medalii')), h('p', {}, l.length ? (l.length === 1 ? 'O medalie câștigată' : `${l.length}${l.length % 100 > 0 && l.length % 100 < 20 ? '' : ' de'} medalii câștigate`) + '. Apasă pe una ca să afli povestea ei.' : 'Prima medalie își așteaptă cuiul.')),
    h('div', { class: 'cuie' }, l.map((m, i) => h('button', { type: 'button', class: 'pePerete', style: `--dl:-${(i % 7) * .6}s`, 'aria-label': `Medalie: ${m.n}, ${m.s}`, onclick: () => dMedalie(m) }, discul(m), h('span', { class: 'plac' }, h('b', {}, m.n), h('small', {}, m.t === 'serie' ? m.s : scurt(m.d) + ' ' + m.d.slice(0, 4))))),
      u.map(([x, t]) => h('div', { class: 'pePerete golM' }, h('span', { class: 'mdl', 'aria-hidden': 'true' }, h('span', { class: 'disc' }, h('b', { class: x === '7' ? 'nrM' : '' }, x))), h('span', { class: 'plac' }, h('small', {}, 'Urmează'), h('b', {}, t))))));
}

/* Albumul: rame de Instax Mini, în culori pastel */
const RAME = [['Alb', '#fffdf9'], ...PASTEL], PE_PAG = 4; let pagA = -1; const _dev = new Set();
async function pozeAlbum(fis) {
  const l = fis.filter(f => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|avif|heic)$/i.test(f.name)); if (!l.length) return fis.length ? toast('Alege poze, de exemplu JPG sau PNG.') : null; let n = 0, rau = 0; const prima = S.album.length; toast(l.length === 1 ? 'Se developează poza…' : `Se developează ${l.length} poze…`);
  for (const f of l) { try { const u = await micsoreaza(f), i = id(); await pozaPune(i, u); POZE_C.set(i, u); S.album.push({ id: id(), p: i, t: '', d: f.lastModified ? cheie(new Date(f.lastModified)) : azi(), c: 1 + S.album.length % 6 }); _dev.add(i); salveaza(); n++; } catch (e) { rau++; } }
  if (n) pagA = Math.floor(prima / (2 * PE_PAG)); if (pag === 'alb') deseneaza(); toast(n ? (n === 1 ? 'O poză nouă în album' : n + (n % 100 > 0 && n % 100 < 20 ? '' : ' de') + ' poze noi în album') + (rau ? `, ${rau} nu s-au putut citi` : '') : 'Poza nu s-a putut citi. Încearcă JPG sau PNG.');
}
const instant = (a, mare) => { const f = h('span', { class: 'insta mini1' + (_dev.has(a.p) ? ' dev' : ''), style: '--k:' + RAME[a.c % RAME.length][1] }, pozaImg(a.p, a.t || 'Poză din ' + scurt(a.d)), h('em', {}, a.t || (mare ? '' : scurt(a.d) + ' ' + a.d.slice(0, 4)))); if (_dev.has(a.p)) setTimeout(() => _dev.delete(a.p), 50); return f; };
function dPoza(i) {
  const a = S.album[i]; if (!a) return; const cad = h('div', { class: 'mareP' }, instant(a, true)), t = h('input', { value: a.t, maxlength: 60, placeholder: 'Scrie ceva pe ramă' }), d = h('input', { type: 'date', value: a.d }), z = h('div', { class: 'rame', role: 'group', 'aria-label': 'Culoarea ramei' });
  const el = () => S.album.find(x => x.id === a.id), redes = () => cad.replaceChildren(instant(el(), true)), cul = () => z.replaceChildren(...RAME.map(([n, c], j) => h('button', { type: 'button', class: el().c === j ? 'on' : '', 'aria-pressed': String(el().c === j), onclick: () => { el().c = j; salveaza(); cul(); redes(); deseneaza(); } }, h('i', { style: 'background:' + c }), h('small', {}, (el().c === j ? '✓ ' : '') + n)))); cul();
  t.oninput = () => { el().t = t.value; salveaza(); cad.querySelector('em').textContent = t.value; }; t.onchange = () => deseneaza(); d.onchange = () => { if (d.value) { el().d = d.value; salveaza(); deseneaza(); } };
  const st = iconBtn('st', 'Poza dinainte', () => dPoza(i - 1)), dr = iconBtn('dr', 'Poza următoare', () => dPoza(i + 1)); st.disabled = i < 1; dr.disabled = i >= S.album.length - 1;
  fereastra(h('div', { class: 'dPoza' }, h('div', { class: 'navP' }, st, cad, dr), h('div', { class: 'perechi' }, h('label', {}, 'Ce scrie pe ea?', t), h('label', {}, 'Din ce zi?', d)), z, h('div', { class: 'butoane' }, buton('Gata', () => { inchide(); deseneaza(); }, 'tare'), buton('Șterge poza', () => { inchide(); cuUndo('Poză ștearsă', () => { S.album = S.album.filter(x => x.id !== a.id); }); }, 'pal'))));
}
const foiTot = () => Math.floor(S.album.length / (2 * PE_PAG)) + 1;
const locPoza = j => h('button', { type: 'button', class: 'locP', onclick: () => { const f = document.getElementById('pozeF'); if (f) f.click(); } }, h('span', { class: 'insta mini1', style: '--k:' + RAME[1 + j % 6][1] }, svg(SCENE[j % SCENE.length], 'scA'), h('em', {}, '+ poza ta')));
function foaie(p, q) {
  const n = S.album.length, st = (p * 2 + q) * PE_PAG, l = S.album.slice(st, st + PE_PAG);
  return h('div', { class: 'foaieA ' + (q ? 'dr' : 'st') }, l.map((a, j) => h('button', { type: 'button', class: 'pozaA', onclick: () => dPoza(st + j), 'aria-label': a.t || 'Poză din ' + scurt(a.d) }, h('i', { class: 'banda b' + (st + j) % 3 }), instant(a))), !n ? [0, 1].map(j => locPoza(q * 2 + j)) : st + l.length === n && l.length < PE_PAG && st <= n ? locPoza(n) : null, h('small', { class: 'nrPg' }, String(p * 2 + q + 1)));
}
const albumul = p => h('section', { class: 'albumC', ondragover: e => e.preventDefault(), ondrop: e => { e.preventDefault(); pozeAlbum([...e.dataTransfer.files]); } }, foaie(p, 0), h('div', { class: 'inele', 'aria-hidden': 'true' }, Array.from({ length: 6 }, () => h('i'))), foaie(p, 1));
const albMiscat = () => S.pref.petale !== false && !calmM.matches, albIngust = () => innerWidth <= 800;
let _alb = null, _cerere = 0;                          // animația în curs; _alb() o duce la capăt pe loc
function joacaAlbum(ms, L, gata) {
  let facut = false; const an = L.map(([e, k, o]) => e.animate(k, Object.assign({ duration: ms, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' }, o)));
  const f = () => { if (facut) return; facut = true; clearTimeout(t); _alb = null; an.forEach(a => a.cancel()); gata(); }, t = setTimeout(f, ms + 40); _alb = f;
}
const frunzaA = (...c) => { const f = h('div', { class: 'frunza', 'aria-hidden': 'true' }, ...c); f.inert = true; return f; };
// pozele foii următoare se încarcă înainte să se miște foaia, altfel ar apărea goale o clipă
const pregateste = p => Promise.race([Promise.all(S.album.slice(p * 2 * PE_PAG, (p + 1) * 2 * PE_PAG).map(async a => { try { if (!POZE_C.has(a.p)) { const u = await pozaIa(a.p); if (u) POZE_C.set(a.p, u); } const i = new Image(); i.src = POZE_C.get(a.p); await i.decode(); } catch (e) {} })), new Promise(r => setTimeout(r, 700))]);
async function intoarce(d) {
  if (_alb) _alb(); const de = pagA, la = de + d; if (la < 0 || la >= foiTot()) return; pagA = la; const c = ++_cerere;
  if (!albMiscat()) return deseneaza(); await pregateste(la); if (c !== _cerere) return; const C = document.querySelector('.raftAl>.albumC'); if (pag !== 'alb' || !C) return;
  const gata = () => { if (pag === 'alb') deseneaza(); }, box = (f, e) => Object.assign(f.style, { left: e.offsetLeft + 'px', top: e.offsetTop + 'px', width: e.offsetWidth + 'px', height: e.offsetHeight + 'px' });
  if (albIngust()) {                                    // pe telefon foile stau una sub alta: se întoarce toată foaia, din stânga
    const nou = albumul(la), R0 = C.parentElement, sus = d > 0 ? C : nou, jos = d > 0 ? nou : C; if (d > 0) C.replaceWith(nou); const f = frunzaA(sus); box(f, jos); R0.append(f); f.style.transformOrigin = '0 50%'; R0.style.perspectiveOrigin = `50% ${Math.max(0, innerHeight / 2 - R0.getBoundingClientRect().top)}px`;
    const K = [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-80deg)', opacity: 1, offset: .8 }, { transform: 'rotateY(-100deg)', opacity: 0 }]; f.style.zIndex = 3; sus.style.backfaceVisibility = 'visible';
    return joacaAlbum(720, [[f, K, { direction: d > 0 ? 'normal' : 'reverse' }]], gata);
  }
  const [st, dr] = [...C.children].filter(x => x.classList.contains('foaieA')), H = Math.max(st.offsetHeight, dr.offsetHeight), vechi = d > 0 ? dr : st, baza = foaie(la, d > 0 ? 1 : 0), spate = foaie(la, d > 0 ? 0 : 1); C.style.minHeight = C.offsetHeight + 'px';
  const f = frunzaA(); box(f, vechi); vechi.replaceWith(baza); const u1 = h('i', { class: 'umbF' }), u2 = h('i', { class: 'umbF dosF' }); spate.classList.add('dosF'); f.append(vechi, u1, spate, u2); f.style.height = H + 'px'; f.style.transformOrigin = d > 0 ? '-17px 50%' : 'calc(100% + 17px) 50%'; C.append(f);
  joacaAlbum(980, [[f, [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${d > 0 ? -180 : 180}deg)` }]], [u1, [{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: 1 }]], [u2, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }]]], gata);
}
// coperta se deschide când intri pe pagină; o apăsare o deschide pe loc
async function deschideAlbumul() {
  const C = document.querySelector('.raftAl>.albumC'); if (pag !== 'alb' || !C || !albMiscat()) return; if (_alb) _alb(); const c = ++_cerere, R0 = C.parentElement;
  const ing = albIngust(), n = S.album.length, W = C.offsetWidth, fata = h('div', { class: 'copAl' }, h('div', { class: 'etA' }, h('i', {}, '📷'), h('b', {}, 'Amintiri'), h('small', {}, n ? (n === 1 ? 'o poză' : n + (n % 100 > 0 && n % 100 < 20 ? '' : ' de') + ' poze') : 'prima poză te așteaptă')));
  const f = frunzaA(fata); Object.assign(f.style, { top: C.offsetTop + 'px', height: C.offsetHeight + 'px', zIndex: 4 });
  const gata = () => { f.remove(); R0.onclick = null; C.style.clipPath = ''; }; R0.append(f); R0.onclick = () => { if (_alb) _alb(); };
  // coperta închisă se vede imediat, iar pozele se încarcă în spatele ei
  const T0 = 'translateX(-' + W / 4 + 'px)'; if (!ing) { Object.assign(f.style, { left: W / 2 + 'px', width: W / 2 + 'px', transformOrigin: '0 50%', transform: T0 }); C.style.clipPath = 'inset(-10px -10px -60px 50%)'; C.style.transform = T0; } else Object.assign(f.style, { left: 0, width: W + 'px' });
  _alb = () => { _alb = null; _cerere++; C.style.transform = ''; gata(); }; await pregateste(pagA); if (c !== _cerere) return; if (!C.isConnected) { _alb = null; return; } C.style.transform = '';
  if (ing) { Object.assign(f.style, { transformOrigin: '0 50%' }); R0.style.perspectiveOrigin = `50% ${Math.max(0, innerHeight / 2 - R0.getBoundingClientRect().top)}px`; fata.style.backfaceVisibility = 'visible'; return joacaAlbum(1250, [[f, [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(0deg)', opacity: 1, offset: .25 }, { transform: 'rotateY(-80deg)', opacity: 1, offset: .88 }, { transform: 'rotateY(-100deg)', opacity: 0 }]]], gata); }
  const cl = C.cloneNode(true); cl.style.clipPath = ''; cl.style.width = W + 'px'; const dos = h('div', { class: 'copAl dosF' }, cl); f.append(dos);
  joacaAlbum(1500, [[f, [{ transform: T0 + ' rotateY(0deg)' }, { transform: T0 + ' rotateY(0deg)', offset: .22 }, { transform: 'translateX(0px) rotateY(-180deg)' }]], [C, [{ transform: T0 }, { transform: T0, offset: .22 }, { transform: 'translateX(0px)' }]]], gata);
}
function pgAlb() {
  const f = h('input', { type: 'file', id: 'pozeF', accept: 'image/*', multiple: true, hidden: true, 'aria-label': 'Alege poze pentru album', onchange: () => { const l = [...f.files]; f.value = ''; pozeAlbum(l); } }), n = S.album.length, tot = foiTot(); if (pagA < 0) pagA = Math.max(0, Math.ceil(n / (2 * PE_PAG)) - 1); pagA = Math.min(pagA, tot - 1);
  const st = iconBtn('st', 'Foile dinainte', () => intoarce(-1)), dr = iconBtn('dr', 'Foile următoare', () => intoarce(1)); st.id = 'albSt'; dr.id = 'albDr'; st.disabled = pagA < 1; dr.disabled = pagA >= tot - 1;
  if (ultima !== 'alb') queueMicrotask(deschideAlbumul);
  return [cap('Albumul', 'cu amintiri', n ? `${n === 1 ? 'O poză' : n + (n % 100 > 0 && n % 100 < 20 ? '' : ' de') + ' poze'}. Rămân doar pe dispozitivul acesta.` : 'Alege pozele preferate și le pun în rame Instax, în culori pastel', f, buton('+ Adaugă poze', () => f.click(), 'tare')),
    tot > 1 && h('div', { class: 'navluna navAl' }, st, h('b', {}, `Foile ${pagA * 2 + 1}-${pagA * 2 + 2} din ${tot * 2}`), dr), h('div', { class: 'raftAl' }, albumul(pagA))];
}
