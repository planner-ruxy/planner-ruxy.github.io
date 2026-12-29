// Mesele: săptămâna, lista de cumpărături cu frigiderul și debaraua, rețetele
let vMese = 'sapt';
const pasBifat = {};                                  // pașii bifați cât gătește; nu se salvează
const LOC = { f: ['Frigiderul', 'în frigider', '🧊'], c: ['Debaraua', 'în debara', '🧺'] };
const nrT = n => String(Math.round(n * 100) / 100).replace('.', ',');
const cantit = (q, u) => !q ? '' : u === 'g' ? (q >= 1000 ? nrT(q / 1000) + ' kg' : nrT(q) + ' g') : u === 'ml' ? (q >= 1000 ? nrT(q / 1000) + ' l' : nrT(q) + ' ml') : nrT(q) + ' buc';

/* Recunoașterea unui aliment: doar după numele întreg, ca „ulei” să nu devină „ulei de măsline” */
const curat = s => simplu(String(s)).replace(/[.,]+$/, '').replace(/\s+/g, ' ').replace(/^de /, '').trim();
let _idx = null; const indice = () => { if (!_idx) { _idx = {}; for (const k in ALIM) for (const n of [ALIM[k][0], ...ALIM[k].slice(5)]) _idx[curat(n)] = k; } return _idx; };
const cheiaDupa = n => indice()[curat(n)] || null;
const emojiPt = n => { const k = cheiaDupa(n); if (k) return ALIM[k][1]; for (const c of curat(n).split(' ')) if (c.length > 2 && indice()[c]) return ALIM[indice()[c]][1]; return '🛒'; };
const cheieA = x => x.k || 'n:' + curat(x.n), acasa = x => S.bucatarie.acasa.find(a => cheieA(a) === cheieA(x)), peLista = x => S.bucatarie.lista.find(a => cheieA(a) === cheieA(x));
const inLoc = (x, f) => f(x) || (TINE_LOC[x.k] || []).map(k => f({ k })).find(Boolean), amEu = x => inLoc(x, acasa), eScris = x => inLoc(x, peLista);
const raftul = x => x.k && ALIM[x.k] ? ALIM[x.k][3] : 'Altele';

// „2 kg cartofi”, „Ulei (2 linguri)”, „3 ouă” -> alimentul, cantitatea de cumpărat și cum se măsoară
function intelegeAliment(rand) {
  let t = '', q = 0, u = '', r = rand.trim();
  r = r.replace(/\((.*)\)/, (_, x) => { t = x.trim(); return ' '; });
  const m = /(^|\s)(\d+(?:[.,]\d+)?)\s*(kg|kilograme|kilogram|gr|grame|g|litri|litru|l|ml|bucăți|bucati|bucată|bucata|buc|linguri[țt]e|linguri[țt][ăa]|linguri|lingur[ăa]|c[ăa][țt]ei|c[ăa][țt]el|c[ăa]ni|can[ăa]|plicuri|plic|cutii|cutie|borcane|borcan|felii|felie|leg[ăa]turi|leg[ăa]tur[ăa]|pachete|pachet)?(?=[\s.,]|$)\.?/i.exec(r);
  if (m) { const n = +m[2].replace(',', '.'), x = simplu(m[3] || 'buc');
    if (/^(kg|kilo)/.test(x)) { q = n * 1000; u = 'g'; } else if (/^(g|gr|grame)$/.test(x)) { q = n; u = 'g'; } else if (/^(l|litr)/.test(x) && !/^(ling|leg)/.test(x)) { q = n * 1000; u = 'ml'; } else if (x === 'ml') { q = n; u = 'ml'; } else if (/^buc/.test(x)) { q = n; u = 'buc'; } else t = t || m[0].trim();
    r = r.slice(0, m.index) + ' ' + r.slice(m.index + m[0].length); }
  const n = r.replace(/\s+/g, ' ').replace(/^[\s,;:-]+|[\s,;:-]+$/g, '').replace(/^de /i, ''); if (!n) return null;
  const k = cheiaDupa(n); return { k, n: k ? ALIM[k][0] : n[0].toUpperCase() + n.slice(1), ic: emojiPt(n), q, u: u || (k ? ALIM[k][4] : 'buc'), t };
}
const maiMulte = v => v.split(/,(?!\d)|(?<!\d),|[;\n]/).map(intelegeAliment).filter(Boolean);

/* Rețetele: cele de început își iau textul din RETETAR, cele schimbate de ea îl au salvat */
const ingrediente = r => (r.ing || (RETETAR[r.id] || {}).ing || []).map(x => Array.isArray(x) ? { k: x[0], n: ALIM[x[0]][0], ic: ALIM[x[0]][1], q: x[1], u: ALIM[x[0]][4], t: x[2] || '' } : x);
const pasiR = r => r.pasi || (RETETAR[r.id] || {}).pasi || [], portii = r => r.por != null ? r.por : (RETETAR[r.id] || {}).por || '';
const lipsa = r => ingrediente(r).filter(x => !DE_BAZA.includes(x.k) && !amEu(x)), retDupa = i => S.retete.find(r => r.id === i);
const timpT = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
const lipsesc = n => n === 1 ? 'Lipsește un ingredient' : `Lipsesc ${n} ingrediente`;

function puneLista(l) { let n = 0; for (const x of l) { const e = peLista(x); if (e) { if (!e.q && x.q) { e.q = x.q; e.u = x.u; } continue; } S.bucatarie.lista.push({ id: id(), k: x.k || null, n: x.n, ic: x.ic, q: x.q || 0, u: x.u || 'buc', d: false }); n++; } return n; }
function puneAcasa(l, unde) { let dubluri = 0; for (const x of l) { const e = acasa(x); if (e) { e.putin = false; if (unde) e.unde = unde; dubluri++; } else S.bucatarie.acasa.push({ id: id(), k: x.k || null, n: x.n, ic: x.ic, unde: unde || (x.k && ALIM[x.k] ? ALIM[x.k][2] : 'c'), putin: false }); } return dubluri; }
const cateLista = n => n === 0 ? 'Erau deja pe listă' : n === 1 ? 'Un lucru pus pe listă' : `${n} lucruri puse pe listă`;

/* Ce lipsește pentru mesele planificate de azi încolo, plus ce e pe terminate. O rețetă se numără o dată, chiar dacă apare de două ori. */
function completari() {
  const a = azi(), ids = new Set(); for (let i = 0; i < 7; i++) Object.values(S.mese[plus(a, i)] || {}).forEach(x => ids.add(x));
  const M = new Map(), pune = (x, de) => { const c = cheieA(x), e = M.get(c) || { k: x.k, n: x.n, ic: x.ic, q: 0, u: x.u, de: [] }; if (x.q && (!e.q || e.u === x.u)) { e.q += x.q; e.u = x.u; } if (!e.de.includes(de)) e.de.push(de); M.set(c, e); };
  for (const i of ids) { const r = retDupa(i); if (r) lipsa(r).forEach(x => pune(x, r.n)); }
  for (const x of S.bucatarie.acasa) if (x.putin) pune({ k: x.k, n: x.n, ic: x.ic, q: 0, u: 'buc' }, 'e pe terminate');
  return { l: [...M.values()].filter(x => !eScris(x)).sort((x, y) => RAFTURI.indexOf(raftul(x)) - RAFTURI.indexOf(raftul(y))), planificate: ids.size };
}

/* Ferestre */
const EMO_M = ['🍽️', '🍝', '🍕', '🍲', '🥘', '🍗', '🥩', '🐟', '🍤', '🍚', '🥔', '🍟', '🌮', '🍔', '🥪', '🥗', '🥚', '🥞', '🧇', '🧁', '🍰', '🍪', '🍫', '🍨', '🍓', '🍎', '🍌', '🍋', '🥑', '🥕', '🥦', '🍅', '🍄', '🌽', '🧀', '🥛', '🍞', '🥣', '🍯', '🛒'];
const alegeEmo = (v, l, f) => { const z = h('div', { class: 'emo', role: 'group', 'aria-label': 'Emoji' }), a = () => z.replaceChildren(...(l.includes(v) ? l : [v, ...l]).map(e => h('button', { type: 'button', class: e === v ? 'on' : '', 'aria-pressed': String(e === v), 'aria-label': 'Emoji ' + e, onclick: () => { v = e; f(e); a(); } }, e))); a(); return z; };
function dLista(x) {
  const n = h('input', { value: x.n, maxlength: 60 }), c = h('input', { value: cantit(x.q, x.u), placeholder: '1 kg', maxlength: 20 }); let ic = x.ic;
  formular('Schimbă', 'pe listă', [h('div', { class: 'perechi' }, h('label', {}, 'Ce cumperi?', n), h('label', {}, 'Cât?', c)), alegeEmo(ic, EMO_M, e => { ic = e; })], 'Salvează', () => { const a = intelegeAliment(n.value); if (!a) return 'Scrie ce cumperi.'; const y = c.value.trim() ? intelegeAliment(c.value + ' x') : null; if (c.value.trim() && !(y && y.q)) return 'Scrie cantitatea, de exemplu 1 kg, 500 ml sau 3.'; const schimbat = a.n !== x.n; Object.assign(x, { n: a.n, k: a.k, ic: ic !== x.ic || !schimbat ? ic : a.ic, q: y ? y.q : 0, u: y ? y.u : a.u }); });
}
function dAcasa(x) {
  const alt = x.unde === 'f' ? 'c' : 'f', f = (t, g) => () => { inchide(); cuUndo(t, g); }, el = () => S.bucatarie.acasa.find(a => a.id === x.id);
  const z = h('div', { class: 'schE', hidden: true }, alegeEmo(x.ic, EMO_M, e => { el().ic = e; salveaza(); inchide(); deseneaza(); }));
  fereastra(h('div', { class: 'dAc' }, h('div', { class: 'emMare' }, x.ic), h('h2', {}, x.n), h('p', { class: 'sub' }, `Stă ${LOC[x.unde][1]}` + (x.putin ? ', e pe terminate' : '')),
    h('div', { class: 'listB' }, buton('S-a terminat, pune pe listă', f('Pus pe listă', () => { puneLista([el()].map(a => ({ k: a.k, n: a.n, ic: a.ic }))); S.bucatarie.acasa = S.bucatarie.acasa.filter(a => a.id !== x.id); }), 'tare'),
      buton(x.putin ? 'Mai am destul' : 'E pe terminate', f(x.putin ? 'Ai destul' : 'Notat: e pe terminate', () => { const a = el(); a.putin = !a.putin; })), buton('Mută ' + LOC[alt][1], f('Mutat ' + LOC[alt][1], () => { el().unde = alt; })), buton('Alt emoji', () => { z.hidden = !z.hidden; }), z, buton('Scoate de aici', f('Scos', () => { S.bucatarie.acasa = S.bucatarie.acasa.filter(a => a.id !== x.id); }), 'pal'))));
}
const randI = x => x.n + (x.q ? ' ' + cantit(x.q, x.u) : '') + (x.t ? ` (${x.t})` : '');
function dReteta(r) {
  const n = h('input', { value: r ? r.n : '', placeholder: 'Salata mamei', maxlength: 60 }), m = h('input', { inputmode: 'numeric', value: r ? r.min : '', placeholder: '30' }), p = h('input', { value: r ? portii(r) : '', placeholder: '4 porții', maxlength: 24 });
  const c = h('select', {}, [['p', 'Prânz sau cină'], ['m', 'Dimineața']].map(([v, t]) => { const o = h('option', { value: v }, t); o.selected = r && r.tip === v; return o; })), I = h('textarea', { rows: 6, value: r ? ingrediente(r).map(randI).join('\n') : '', placeholder: 'Cartofi 1 kg\n3 ouă\nUlei (2 linguri)' }), P = h('textarea', { rows: 6, value: r ? pasiR(r).join('\n') : '', placeholder: 'Un pas pe rând' }); let ic = r ? r.ic : '🍽️';
  formular(r ? 'Schimbă' : 'O rețetă', r ? 'rețeta' : 'nouă', [h('label', {}, 'Cum se numește?', n), h('div', { class: 'trei' }, h('label', {}, 'Minute', m), h('label', {}, 'Câte ies', p), h('label', {}, 'Când', c)), alegeEmo(ic, EMO_M, e => { ic = e; }), h('label', {}, 'Ingrediente, câte unul pe rând', I), h('label', {}, 'Mod de preparare, câte un pas pe rând', P)], 'Salvează', () => {
    const v = intreg(m.value); if (!n.value.trim()) return 'Scrie numele rețetei.'; if (!(v > 0 && v < 1500)) return 'Scrie câte minute durează, de exemplu 30.';
    const o = { n: n.value.trim(), ic, min: v, por: p.value.trim(), tip: c.value, ing: I.value.split('\n').map(x => x.trim()).filter(Boolean).map(intelegeAliment).filter(Boolean), pasi: P.value.split('\n').map(x => x.trim().replace(/^\d+[.)]\s*/, '')).filter(Boolean) };
    if (r) Object.assign(r, o); else S.retete.push(Object.assign({ id: id() }, o)); });
}
// k, c: ziua și masa din care a fost deschisă, dacă e cazul
function dRet(r, k, c) {
  const I = ingrediente(r), P = pasiR(r), L = lipsa(r), nota = !r.pasi && (RETETAR[r.id] || {}).nota, B = pasBifat[r.id] || (pasBifat[r.id] = {});
  fereastra(h('div', { class: 'retD' }, h('div', { class: 'retC' }, h('div', { class: 'emMare' }, r.ic), h('div', {}, h('h2', {}, r.n), h('div', { class: 'jet2' }, h('span', {}, '⏱️ ' + timpT(r.min)), portii(r) && h('span', {}, '🍽️ ' + portii(r)), h('span', {}, I.length ? (L.length ? '🛒 ' + lipsesc(L.length).toLowerCase() : '✓ ai tot ce trebuie') : 'fără ingrediente')), nota && h('p', { class: 'sub' }, nota))),
    h('div', { class: 'retDoi' }, h('div', {}, h('h3', {}, 'Ingrediente'), I.length ? h('ul', { class: 'ingr' }, I.map(x => { const a = amEu(x), bz = DE_BAZA.includes(x.k); return h('li', { class: a || bz ? 'am' : 'nu' }, h('i', {}, x.ic), h('span', {}, x.n, h('small', {}, x.t || cantit(x.q, x.u) || 'după gust')), h('em', {}, bz ? '' : a ? (a.putin ? 'mai ai puțin' : '✓ ai') : eScris(x) ? 'pe listă' : 'lipsește')); })) : h('p', { class: 'sub' }, 'Nu are încă ingrediente.'),
      L.filter(x => !eScris(x)).length > 0 && buton(`Pune pe listă ce lipsește (${L.filter(x => !eScris(x)).length})`, () => { const n = puneLista(L.filter(x => !eScris(x))); salveaza(); inchide(); deseneaza(); toast(cateLista(n)); }, 'tare')),
      h('div', {}, h('h3', {}, 'Mod de preparare'), P.length ? h('ol', { class: 'pasiR' }, P.map((p, i) => { const b = h('button', { type: 'button', class: B[i] ? 'on' : '', 'aria-pressed': String(!!B[i]), onclick: () => { B[i] = !B[i]; b.className = B[i] ? 'on' : ''; b.setAttribute('aria-pressed', String(B[i])); b.firstChild.textContent = B[i] ? '✓' : i + 1; } }, h('b', {}, B[i] ? '✓' : i + 1), h('span', {}, p)); return h('li', {}, b); })) : h('p', { class: 'sub' }, 'Nu are încă pași.'))),
    h('div', { class: 'butoane' }, k && buton('Altă mâncare', () => alegeMasa(k, c)), k && buton('Scoate masa', () => { inchide(); cuUndo('Masa e scoasă', () => puneMasa(k, c)); }), !k && buton('O gătesc azi', () => { inchide(); const m = S.mese[azi()] || {}, x = r.tip === 'm' ? 'md' : acum().getHours() < 14 && !retDupa(m.pr) ? 'pr' : 'ci'; cuUndo(`Pusă azi la ${{ md: 'micul dejun', pr: 'prânz', ci: 'cină' }[x]}`, () => puneMasa(azi(), x, r.id)); }), buton('Schimbă rețeta', () => dReteta(r)), !k && buton('Șterge rețeta', () => { inchide(); cuUndo('Rețetă ștearsă', () => { S.retete = S.retete.filter(x => x.id !== r.id); }); }, 'pal'))));
}
const MESE3 = [['md', 'Dimineața'], ['pr', 'Prânz'], ['ci', 'Cină']];
function puneMasa(k, c, r) { S.mese[k] = Object.assign({}, S.mese[k], { [c]: r }); if (!r) delete S.mese[k][c]; }
function alegeMasa(k, c) {
  const l = S.retete.slice().sort((a, b) => ((b.tip === 'm') === (c === 'md')) - ((a.tip === 'm') === (c === 'md')));
  fereastra(h('div', { class: 'retD' }, h('h2', {}, titlu(ZILE[ziSapt(k)] + ',', MESE3.find(m => m[0] === c)[1].toLowerCase())), h('div', { class: 'retete' }, l.map(r => h('button', { type: 'button', onclick: () => { puneMasa(k, c, r.id); salveaza(); inchide(); deseneaza(); } }, h('i', {}, r.ic), h('b', {}, r.n), h('small', {}, timpT(r.min))))), h('div', { class: 'butoane' }, buton('Închide', inchide))));
}

/* Pagina */
/* Inventarul, o dată pe săptămână */
const inventarDe = () => { const b = S.bucatarie; return b.amanat !== azi() && (!b.verificat || intre(b.verificat, azi()) >= 7); };
const inventarT = () => S.bucatarie.verificat ? 'Ultima verificare: acum ' + zileTxt(Math.max(0, intre(S.bucatarie.verificat, azi()))) : 'Nu l-ai verificat încă';
let _inv = {};                                         // alegerile rămân dacă închide fereastra din greșeală
function dInventar() {
  const corp = h('div', { class: 'corpI' }), pl = h('input', { type: 'checkbox' }), er = h('p', { class: 'sub', role: 'status' });
  const arata = () => { const s = corp.scrollTop, A = S.bucatarie.acasa, t = A.filter(x => _inv[x.id] === 't').length; corp.replaceChildren(...['f', 'c'].flatMap(u => { const l = A.filter(x => x.unde === u); return l.length ? [h('h3', {}, LOC[u][2] + ' ' + LOC[u][0]), ...l.map(x => { const v = _inv[x.id] || (x.putin ? 'p' : 'a'); return h('div', { class: 'rI' }, h('i', {}, x.ic), h('span', {}, x.n), h('div', { class: 'alege', role: 'group', 'aria-label': x.n }, [['a', 'Am'], ['p', 'Puțin'], ['t', 'S-a terminat']].map(([k, n]) => h('button', { type: 'button', class: v === k ? 'on' : '', 'aria-pressed': String(v === k), onclick: () => { _inv[x.id] = k; arata(); } }, n)))); })] : []; })); if (!A.length) corp.append(h('p', { class: 'sub' }, 'Nimic trecut încă. Scrie mai jos ce ai în frigider și în debara.')); corp.scrollTop = s; er.textContent = t ? (t === 1 ? 'Un aliment s-a terminat' : t + (t % 100 > 0 && t % 100 < 20 ? '' : ' de') + ' alimente s-au terminat') : ''; };
  pl.checked = true; arata(); fereastra(h('div', { class: 'inventar' }, h('h2', {}, titlu('Ce mai ai', 'acasă?')), corp, adauga('inv', 'Ai și altceva? lapte, orez…', v => { const x = maiMulte(v); if (!x.length) return; puneAcasa(x); for (const y of x) { const e = acasa(y); if (e) delete _inv[e.id]; } salveaza(); arata(); deseneaza(); }), h('label', { class: 'bifT' }, pl, h('span', {}, 'Pune pe lista de cumpărături ce s-a terminat')), er,
    h('div', { class: 'butoane' }, buton('Gata, e la zi', () => { const m = _inv, cump = pl.checked; _inv = {}; inchide(); cuUndo('Inventarul e la zi', () => { const B = S.bucatarie, t = B.acasa.filter(x => m[x.id] === 't'); if (cump) puneLista(t.map(x => ({ k: x.k, n: x.n, ic: x.ic }))); B.acasa = B.acasa.filter(x => m[x.id] !== 't'); for (const x of B.acasa) if (m[x.id]) x.putin = m[x.id] === 'p'; B.verificat = azi(); B.amanat = ''; }); }, 'tare'), inventarDe() && buton('Amintește-mi mâine', () => { S.bucatarie.amanat = azi(); salveaza(); inchide(); deseneaza(); }))));
}
const cInventar = () => { const g = !S.bucatarie.acasa.length; return inventarDe() && h('section', { class: 'card fasie' }, h('div', { class: 'emT' }, '🧊'), h('div', {}, h('h2', {}, g ? 'Ce ai acasă?' : 'E timpul să verifici ce mai ai acasă'), h('p', { class: 'sub' }, g ? 'Treci o dată ce e în frigider și în debara, apoi îți amintesc săptămânal' : inventarT() + '. Durează două minute.')), buton(g ? 'Completez' : 'Verific acum', dInventar, 'tare')); };
function pgMese() {
  const F = [['sapt', '🗓️ Săptămâna'], ['cump', '🛒 Cumpărături și provizii'], ['ret', '📖 Rețete']], ramase = S.bucatarie.lista.filter(x => !x.d).length;
  const file = h('div', { class: 'alege file', role: 'group', 'aria-label': 'Ce vezi' }, F.map(([v, t]) => h('button', { type: 'button', class: vMese === v ? 'on' : '', 'aria-pressed': String(vMese === v), onclick: () => { vMese = v; deseneaza(); } }, t + (v === 'cump' && ramase ? ` (${ramase})` : ''))));
  const P = vMese === 'cump' ? mCump(file) : vMese === 'ret' ? mRet(file) : mSapt(file); P.splice(2, 0, cInventar()); return P;
}
function mSapt(file) {
  const a = azi(), C = completari();
  return [cap('Ce mâncăm', 'săptămâna asta?', scurt(saptMese) + ' – ' + scurt(plus(saptMese, 6)), iconBtn('st', 'Săptămâna trecută', () => { saptMese = plus(saptMese, -7); deseneaza(); }), iconBtn('dr', 'Săptămâna viitoare', () => { saptMese = plus(saptMese, 7); deseneaza(); }), buton('Umple săptămâna', () => cuUndo('Săptămâna e plină', () => umpleMese(saptMese)), 'tare')), file,
    h('section', { class: 'card' }, h('div', { class: 'mese' }, Array.from({ length: 7 }, (_, i) => { const k = plus(saptMese, i); return h('div', { class: k === a ? 'azi' : '' }, h('header', {}, h('small', {}, ZS[i]), h('b', {}, data(k).getDate())), MESE3.map(([c, n]) => { const r = retDupa((S.mese[k] || {})[c]); return h('button', { type: 'button', class: r ? '' : 'liber', 'aria-label': `${ZILE[i]}, ${n}: ${r ? r.n : 'nimic'}`, onclick: () => r ? dRet(r, k, c) : alegeMasa(k, c) }, h('i', {}, r ? r.ic : '+'), h('span', {}, r ? r.n : n)); })); })), buton('Golește săptămâna', () => cuUndo('Săptămâna e goală', () => { for (let i = 0; i < 7; i++) delete S.mese[plus(saptMese, i)]; }), 'pal')),
    C.planificate > 0 && h('section', { class: 'card fasie' }, h('div', { class: 'emT' }, C.l.length ? '🛒' : '✅'), h('div', {}, h('h2', {}, C.l.length ? `Mai ai de cumpărat ${C.l.length === 1 ? 'un lucru' : C.l.length + (C.l.length % 100 > 0 && C.l.length % 100 < 20 ? '' : ' de') + ' lucruri'}` : 'Ai tot sau e deja pe listă'), h('p', { class: 'sub' }, C.l.length ? C.l.slice(0, 6).map(x => x.ic + ' ' + x.n.toLowerCase()).join(', ') + (C.l.length > 6 ? '…' : '') : 'Pentru mesele din următoarele 7 zile')), buton('Vezi lista', () => { vMese = 'cump'; deseneaza(); scrollTo(0, 0); }, 'tare'))];
}
function dulapior(u) {
  const l = S.bucatarie.acasa.filter(x => x.unde === u), g = RAFTURI.map(r => [r, l.filter(x => raftul(x) === r)]).filter(x => x[1].length);
  return h('section', { class: 'dulapA ' + (u === 'f' ? 'frig' : 'debara') }, h('header', {}, h('i', {}, LOC[u][2]), h('div', {}, h('h2', {}, LOC[u][0]), h('p', {}, l.length ? (l.length === 1 ? 'Un aliment' : l.length + (l.length % 100 > 0 && l.length % 100 < 20 ? '' : ' de') + ' alimente') : 'Gol, deocamdată'))),
    u === 'f' && !inventarDe() && S.bucatarie.acasa.length > 0 && h('div', { class: 'ultV' }, buton('Verifică inventarul', dInventar, 'pal'), h('small', {}, S.bucatarie.verificat === azi() ? 'Verificat azi' : inventarT())),
    h('div', { class: 'inauntru' }, g.length ? g.map(([r, x]) => h('div', { class: 'raftA' }, h('small', {}, r), h('div', {}, x.map(a => h('button', { type: 'button', class: a.putin ? 'putin' : '', onclick: () => dAcasa(a), 'aria-label': a.n + (a.putin ? ', e pe terminate' : '') }, h('i', {}, a.ic), h('span', {}, a.n), a.putin && h('b', {}, 'puțin')))))) : h('p', { class: 'golA' }, u === 'f' ? 'Scrie ce ai: lapte, ouă, brânză…' : 'Scrie ce ai: paste, orez, făină…')),
    adauga('acasa-' + u, 'Pune ' + LOC[u][1] + (u === 'f' ? ': lapte, ouă…' : ': paste, orez…'), v => { const x = maiMulte(v); if (!x.length) return; const d = puneAcasa(x, u); salveaza(); deseneaza(); if (d) toast(d === 1 ? 'Unul era deja acasă, l-am trecut aici' : d + ' erau deja acasă, le-am trecut aici'); }));
}
function mCump(file) {
  const L = S.bucatarie.lista, luate = L.filter(x => x.d), C = completari(), g = RAFTURI.map(r => [r, L.filter(x => raftul(x) === r)]).filter(x => x[1].length);
  const pot = S.bucatarie.acasa.length ? S.retete.filter(r => ingrediente(r).length).map(r => [r, lipsa(r)]).sort((a, b) => a[1].length - b[1].length).slice(0, 4) : [];
  return [cap('Lista', 'de cumpărături', 'Ce ai acasă, ce mai trebuie și ce poți găti'), file,
    h('div', { class: 'doua' }, h('div', {}, h('section', { class: 'card bon' }, h('header', {}, h('span', { class: 'emT' }, '🛒'), h('div', {}, h('h2', {}, titlu('De', 'cumpărat')), h('p', { class: 'sub' }, L.length ? `${luate.length} din ${L.length} în coș` : 'Lista e goală'))),
      adauga('cump', 'Lapte, 2 kg cartofi, pâine…', v => { const x = maiMulte(v); if (!x.length) return; const n = puneLista(x); salveaza(); deseneaza(); if (n < x.length) toast(n ? 'Unele erau deja pe listă' : 'E deja pe listă'); }),
      g.map(([r, x]) => h('div', { class: 'grL' }, h('small', {}, r), x.map(a => h('div', { class: 'rand' + (a.d ? ' gata' : '') }, bifa(a.d, a.n, () => { a.d = !a.d; salveaza(); deseneaza(); }), h('i', { class: 'emR' }, a.ic), h('span', {}, a.n), a.q ? h('b', { class: 'cant' }, cantit(a.q, a.u)) : null, iconBtn('creion', 'Schimbă ' + a.n, () => dLista(a), 'mic'), iconBtn('x', 'Șterge ' + a.n, () => cuUndo('Șters', () => { S.bucatarie.lista = S.bucatarie.lista.filter(y => y.id !== a.id); }), 'mic'))))),
      luate.length > 0 && buton(luate.length === 1 ? 'Am ajuns acasă: pune-l la loc' : `Am ajuns acasă: pune-le la loc (${luate.length})`, () => cuUndo('Puse în frigider și în debara', () => { const x = S.bucatarie.lista.filter(y => y.d); puneAcasa(x); S.bucatarie.lista = S.bucatarie.lista.filter(y => !y.d); }), 'tare')),
      card('stea', titlu('Cu ce', 'completezi'), C.l.length ? 'Pentru mesele din următoarele 7 zile și ce e pe terminate' : C.planificate ? 'Ai tot ce trebuie sau e deja pe listă' : 'Pune mese în săptămână și îți spun ce lipsește', C.l.length > 1 && buton(`Pune tot pe listă (${C.l.length})`, () => cuUndo(cateLista(C.l.length), () => puneLista(C.l)), 'tare'),
        C.l.map(x => h('div', { class: 'rand' }, h('i', { class: 'emR' }, x.ic), h('span', {}, x.n, h('small', {}, x.de.join(', '))), x.q ? h('b', { class: 'cant' }, cantit(x.q, x.u)) : null, iconBtn('plus', 'Pune pe listă ' + x.n, () => { puneLista([x]); salveaza(); deseneaza(); }))), !C.planificate && buton('Mergi la săptămână', () => { vMese = 'sapt'; deseneaza(); }))),
      h('div', {}, dulapior('f'), dulapior('c'), pot.length > 0 && card('mese', titlu('Ce poți', 'găti acum'), 'După ce ai în frigider și în debara', pot.map(([r, l]) => h('button', { type: 'button', class: 'rand pot', onclick: () => dRet(r) }, h('i', { class: 'emR' }, r.ic), h('span', {}, r.n, h('small', {}, l.length ? 'Mai trebuie: ' + l.map(x => x.n.toLowerCase()).join(', ') : '✓ Ai tot ce trebuie')), h('small', {}, timpT(r.min)))))))];
}
function mRet(file) {
  return [cap('Rețetele', 'tale', 'Apasă pe una ca să vezi ingredientele și cum se face', buton('+ Rețetă nouă', () => dReteta(), 'tare')), file,
    h('div', { class: 'cartiR' }, S.retete.map(r => { const n = lipsa(r).length, are = ingrediente(r).length; return h('button', { type: 'button', class: 'reta', onclick: () => dRet(r) }, h('i', {}, r.ic), h('b', {}, r.n), h('small', {}, '⏱️ ' + timpT(r.min) + (portii(r) ? ' · ' + portii(r) : '')), h('em', {}, !are ? 'Fără ingrediente' : n ? lipsesc(n) : '✓ Ai tot')); })), !S.retete.length && golCard('mese', 'Nicio rețetă', 'încă', 'Scrie prima ta rețetă.', buton('+ Rețetă nouă', () => dReteta(), 'tare'))];
}
