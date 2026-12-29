const AFIRM = ['O iau de la capăt de câte ori am nevoie','Fac loc pentru lucrurile care îmi fac bine','Nu trebuie să fie perfect ca să fie frumos','Pașii mici mă duc departe','Am voie să mă odihnesc','Sunt blândă cu mine și azi','Ce e pentru mine își găsește drumul','Aleg liniștea în locul grabei','Mă bucur de ce am construit până acum','Azi e de ajuns așa cum e'];
let zi = azi();
const buton = (t, f, c = '') => h('button', { class: 'b ' + c, type: 'button', onclick: f }, t);
const iconBtn = (n, et, f, c = '') => h('button', { class: 'bi ' + c, type: 'button', 'aria-label': et, title: et, onclick: f }, ic(n));
const card = (icon, tt, sub, ...c) => h('section', { class: 'card' }, h('header', {}, h('span', { class: 'rot' }, ic(icon)), h('div', {}, h('h2', {}, tt), sub && h('p', { class: 'sub' }, sub))), ...c);
const bifa = (on, et, f) => h('button', { class: 'bifa' + (on ? ' on' : ''), type: 'button', role: 'checkbox', 'aria-checked': String(!!on), 'aria-label': et, onclick: () => { if (!on) VIU.infloreste(null, 14); f(); } }, ic('bif'));
const bara = p => h('div', { class: 'bara' }, h('i', { style: `width:${Math.max(0, Math.min(100, p))}%` }));
const adauga = (cid, ph, f, extra) => { const inp = h('input', { id: cid, placeholder: ph, 'aria-label': ph, autocomplete: 'off', maxlength: 160 });
  return h('form', { class: 'adauga', onsubmit: e => { e.preventDefault(); const v = inp.value.trim(); if (v) { inp.value = ''; f(v); } } }, inp, extra, h('button', { class: 'b rotund', 'aria-label': 'Adaugă' }, ic('plus'))); };

function pgAzi() {
  const Z = ziua(zi), d = data(zi), a = azi(), esteAzi = zi === a, ora = acum().getHours();
  const salut = !esteAzi ? [ZILE[ziSapt(zi)] + ',', d.getDate() + ' ' + LUNI[d.getMonth()], ''] : (ora < 5 ? ['Noapte', 'bună,'] : ora < 12 ? ['Bună', 'dimineața,'] : ora < 18 ? ['Bună', 'ziua,'] : ['Bună', 'seara,']).concat(' ' + S.nume);
  const an = d.getFullYear(), nr = intre(an + '-01-01', zi) + 1, tot = intre(an + '-01-01', (an + 1) + '-01-01');
  const l = luniDin(zi), ev = S.evenimente.filter(e => e.d === zi).sort((x, y) => (x.ora || '99').localeCompare(y.ora || '99'));
  const casa = esteAzi ? S.casa.filter(t => t.facut.includes(a) || (casaScad(t) && casaScad(t) <= a)) : [];
  const bil = esteAzi && !_trag ? [inMana(), ...S.bilete.filter(b => b.gata === a)].filter(Boolean) : [];
  const facute = Z.todo.filter(t => t.d).length + casa.filter(t => t.facut.includes(a)).length + bil.filter(b => b.gata).length, cate = Z.todo.length + casa.length + bil.length;

  const ieri = ziua(plus(zi, -1)).todo.filter(t => !t.d);
  const cZi = card('lista', titlu('Ziua', 'mea'), cate ? `${facute} din ${cate} gata` : 'Începe cu un singur lucru', bara(cate ? facute / cate * 100 : 0),
    esteAzi && cNoiAzi(), esteAzi && S.bucatarie.acasa.length > 0 && inventarDe() && h('button', { type: 'button', class: 'amint', onclick: dInventar }, h('i', {}, '🧊'), h('span', {}, h('b', {}, 'Verifică ce mai ai acasă'), h('small', {}, inventarT())), ic('dr')),
    ev.map(e => h('div', { class: 'rand ev' }, h('b', {}, evOre(e)), h('span', {}, e.t), iconBtn('creion', 'Schimbă ' + e.t, () => dialogEv(e), 'mic'))),
    Z.todo.map(t => h('div', { class: 'rand' + (t.d ? ' gata' : '') }, bifa(t.d, t.t, () => { t.d = !t.d; scrieZi(zi, { todo: Z.todo }); deseneaza(); }), h('span', {}, t.t),
      !t.d && zi <= a && iconBtn('borcan', 'Pune în borcanul procrastinării: ' + t.t, () => cuUndo('Pus în borcanul procrastinării', () => { biletNou(t.t); scrieZi(zi, { todo: Z.todo.filter(x => x !== t) }); }), 'mic'),
      iconBtn('x', 'Șterge ' + t.t, () => cuUndo('Șters', () => scrieZi(zi, { todo: Z.todo.filter(x => x !== t) })), 'mic'))),
    bil.map(b => h('div', { class: 'rand' + (b.gata ? ' gata' : '') }, bifa(!!b.gata, b.t, () => b.gata ? cuUndo('Biletul e din nou de făcut', () => { S.bilete.find(x => x.id === b.id).gata = null; }) : biletGata(b)), h('span', {}, b.t, h('small', {}, 'Din borcanul procrastinării')))),
    casa.map(t => h('div', { class: 'rand' + (t.facut.includes(a) ? ' gata' : '') }, bifa(t.facut.includes(a), t.t, () => casaBifa(t)), h('span', {}, t.t, h('small', {}, 'Casa · ' + t.cam)))),
    adauga('todo', 'Adaugă ceva', v => { Z.todo.push({ id: id(), t: v, d: false }); scrieZi(zi, { todo: Z.todo }); deseneaza(); }),
    ieri.length > 0 && esteAzi && buton(`Adu ce a rămas de ieri (${ieri.length})`, () => cuUndo('Mutate pe azi', () => { const y = plus(zi, -1); scrieZi(y, { todo: ziua(y).todo.filter(t => t.d) }); scrieZi(zi, { todo: Z.todo.concat(ieri) }); }), 'pal'));

  const cVreau = card('stea', titlu('Azi', 'îmi doresc'), 'Un rând e de ajuns', h('input', { class: 'linie', id: 'vreau', value: Z.vreau, placeholder: 'să ies la o plimbare…', 'aria-label': 'Azi îmi doresc', maxlength: 160, oninput: e => scrieZi(zi, { vreau: e.target.value }) }));

  const cStare = card('inima', titlu('Cum', 'mă simt'), Z.stare ? 'O zi ' + NUME_STARE[Z.stare].toLowerCase() : 'Nu există răspuns greșit',
    h('div', { class: 'fete' }, [1, 2, 3, 4, 5].map(n => { const b = h('button', { type: 'button', class: Z.stare === n ? 'on' : '', 'aria-label': NUME_STARE[n], title: NUME_STARE[n], 'aria-pressed': String(Z.stare === n), onclick: () => { scrieZi(zi, { stare: Z.stare === n ? 0 : n }); deseneaza(); } }); b.innerHTML = fata(n); return b; })),
    h('small', { class: 'et' }, 'Câtă energie am'), alege('Energie', ['Puțină', 'Normală', 'Multă'], Z.energie, v => { scrieZi(zi, { energie: v }); deseneaza(); }), buton(Z.jur ? 'Continuă jurnalul' : 'Scrie în jurnal', () => mergi('jur'), 'pal'));

  return [scena(salut, frumos(zi), esteAzi, `Ziua ${nr} din ${tot}`, AFIRM[nr % AFIRM.length], Z, facute + vii().filter(o => o.zile[zi]).length, cate + vii().length),
    h('div', { class: 'sapt' }, iconBtn('st', 'Săptămâna trecută', () => { zi = plus(zi, -7); deseneaza(); }, 'mic'), Array.from({ length: 7 }, (_, i) => { const k = plus(l, i), n = S.evenimente.filter(e => e.d === k).length;
      return h('button', { type: 'button', class: (k === zi ? 'on ' : '') + (k === a ? 'azi' : ''), 'aria-label': frumos(k), 'aria-current': k === zi ? 'date' : null, onclick: () => { zi = k; deseneaza(); } }, h('small', {}, k === a ? 'Azi' : ZS[i]), h('b', {}, data(k).getDate()), h('i', {}, '•'.repeat(Math.min(3, n)))); }), iconBtn('dr', 'Săptămâna viitoare', () => { zi = plus(zi, 7); deseneaza(); }, 'mic')),
    h('div', { class: 'doua' }, h('div', {}, cZi, cObic(), cStare, cScurt()), h('div', {}, cVreau, cApa(Z), cSomn(Z), cLum(), cSupl(Z)))];
}
const alege = (et, op, val, f) => h('div', { class: 'alege', role: 'group', 'aria-label': et }, op.map(o => h('button', { type: 'button', class: val === o ? 'on' : '', 'aria-pressed': String(val === o), onclick: () => f(val === o ? '' : o) }, o)));

function cApa(Z) {
  let n = Z.apa; const nr = h('b', { class: 'mare' }), apa = h('div', { class: 'apa' }, svg('<svg viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M0 10Q25 0 50 10T100 10T150 10T200 10V20H0Z"/></svg>', 'val')), sub = h('p', { class: 'sub' });
  const arata = () => { nr.textContent = n; apa.style.height = Math.min(1, n / S.apaTinta) * 88 + '%'; apa.style.opacity = n ? 1 : 0; sub.textContent = n >= S.apaTinta ? 'Gata pentru azi, bravo!' : `${n} din ${S.apaTinta} pahare`; };
  const pune = v => { n = Math.max(0, Math.min(20, n + v)); scrieZi(zi, { apa: n }); arata(); };
  arata(); const c = card('apa', titlu('Apă'), null, h('div', { class: 'laun' }, h('div', { class: 'pahar' }, apa), h('div', {}, nr, h('div', { class: 'butoane' }, buton('+ Un pahar', () => pune(1), 'tare'), buton('Înapoi', () => pune(-1))))));
  c.querySelector('header div').append(sub); return c;
}
function cSomn(Z) {                      // luna se trage pe cerc: 0-12 ore, din sfert în sfert
  let min = Z.somn; const R = 84, C = 2 * Math.PI * R;
  const s = svg(`<svg viewBox="0 0 220 220">${Array.from({ length: 48 }, (_, i) => `<path class="lin" d="M110 ${i % 4 ? 42 : 39}v${i % 4 ? 3 : 7}" transform="rotate(${i * 7.5} 110 110)"/>`).join('')}<circle class="sina" cx="110" cy="110" r="${R}"/><circle class="arc" cx="110" cy="110" r="${R}" transform="rotate(-90 110 110)"/><g class="maner"><circle r="16"/><path d="M4 3.500A7 7 0 0 1-3.500-5 7 7 0 1 0 4 3.500Z"/></g></svg>`, 'cadran');
  s.tabIndex = 0; s.setAttribute('role', 'slider'); s.setAttribute('aria-label', 'Cât am dormit'); s.setAttribute('aria-valuemin', 0); s.setAttribute('aria-valuemax', 720);
  const t = h('div', { class: 'ore' }, h('b', {}), h('small', {}, 'de somn')); s.append(t);
  const arata = () => { const u = min / 720 * 2 * Math.PI, o = Math.floor(min / 60), m = min % 60, txt = min ? `${o} h` + (m ? ' ' + p2(m) : '') : '0 h';
    s.querySelector('.arc').style.strokeDasharray = `${C * min / 720} ${C + 1}`; s.querySelector('.arc').style.opacity = min ? 1 : 0;
    s.querySelector('.maner').setAttribute('transform', `translate(${110 + R * Math.sin(u)} ${110 - R * Math.cos(u)})`); t.firstChild.textContent = txt; s.setAttribute('aria-valuenow', min); s.setAttribute('aria-valuetext', txt); };
  let trag = false; const misca = e => { const r = s.getBoundingClientRect(); let u = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); if (u < 0) u += 2 * Math.PI;
    let v = Math.round(u / (2 * Math.PI) * 48) * 15; if (min > 540 && v < 180) v = 720; else if (min < 180 && v > 540) v = 0; min = v; arata(); };
  s.onpointerdown = e => { const r = s.getBoundingClientRect(), dist = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width; if (dist < .24) return; trag = true; s.setPointerCapture(e.pointerId); const u = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); min = Math.round(((u + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * 48) * 15; arata(); };
  s.onpointermove = e => trag && misca(e); s.onpointerup = s.onpointercancel = () => { if (trag) { trag = false; scrieZi(zi, { somn: min }); } };
  s.onkeydown = e => { const v = { ArrowUp: 15, ArrowRight: 15, ArrowDown: -15, ArrowLeft: -15 }[e.key]; if (v) { e.preventDefault(); min = Math.max(0, Math.min(720, min + v)); arata(); scrieZi(zi, { somn: min }); } };
  arata(); return card('luna', titlu('Cum am', 'dormit'), 'Trage luna pe cerc', s, alege('Somn', ['Odihnită', 'E ok', 'Obosită'], Z.cum, v => { scrieZi(zi, { cum: v }); deseneaza(); }));
}
// lumânarea: ține minte ora la care se termină, deci merge corect și după închidere
const lumRamas = () => S.lum.sfarsit ? Math.max(0, S.lum.sfarsit - Date.now()) : S.lum.ramas != null ? S.lum.ramas : S.lum.dur * 6e4;
function cLum() {
  const L = S.lum, arde = !!L.sfarsit, inceputa = arde || L.ramas != null;
  const b = arde ? [buton('Pauză', () => { L.ramas = lumRamas(); L.sfarsit = null; salveaza(); deseneaza(); }, 'tare')] : [buton(inceputa ? 'Continuă' : 'Aprinde', () => { L.sfarsit = Date.now() + lumRamas(); L.ramas = null; salveaza(); deseneaza(); }, 'tare')];
  if (inceputa) b.push(buton('Stinge', () => { L.sfarsit = L.ramas = null; salveaza(); deseneaza(); }));
  const c = card('foc', titlu('Lumânarea de', 'concentrare'), 'Arde cât timp lucrezi', h('div', { class: 'laun' }, svg('<div class="flacara"></div><div class="fitil"></div><div class="ceara"></div><div class="farf"></div>', 'lum' + (arde ? ' arde' : '')), h('div', {}, h('b', { class: 'mare', id: 'lumT' }), h('div', { class: 'butoane' }, b))),
    !inceputa && alege('Durată', ['15 min', '25 min', '50 min'], L.dur + ' min', v => { if (v) { L.dur = parseInt(v); salveaza(); deseneaza(); } }));
  lumArata(c); return c;
}
function lumArata(r) { const t = r.querySelector('#lumT'), c = r.querySelector('.lum'); if (!t) return; const m = lumRamas(), s = Math.ceil(m / 1000); t.textContent = p2(Math.floor(s / 60)) + ':' + p2(s % 60); c.style.setProperty('--r', Math.min(1, m / (S.lum.dur * 6e4))); }
function lumTic() { if (S.lum.sfarsit && lumRamas() <= 0) { const d = S.lum.dur; S.lum.sfarsit = S.lum.ramas = null; salveaza(); if (pag === 'azi') deseneaza(); if (document.querySelector('.fer')) toast('Lumânarea s-a stins. Ia o pauză.'); else fereastra(h('div', { class: 'centru' }, h('h2', {}, titlu('Lumânarea', 's-a stins')), h('p', {}, `${d} de minute doar ale tale. Ia o pauză.`), buton('Mulțumesc', inchide, 'tare'))); } else lumArata(document); }

function cSupl(Z) {
  const n = S.supl.filter(s => Z.supl[s.id]).length; 
  const sel = h('select', { id: 'suplCand', 'aria-label': 'Când' }, ['Dimineața', 'Prânz', 'Seara'].map(x => h('option', {}, x)));
  return card('pastila', titlu('Suplimentele', 'mele'), S.supl.length ? `${n} din ${S.supl.length} azi` : 'Scrie-le o dată, apoi doar le bifezi',
    h('div', { class: 'supl' }, S.supl.map((s, i) => h('div', { class: Z.supl[s.id] ? 'on' : '' }, h('button', { type: 'button', role: 'checkbox', 'aria-checked': String(!!Z.supl[s.id]), onclick: () => { Z.supl[s.id] = !Z.supl[s.id]; scrieZi(zi, { supl: Z.supl }); deseneaza(); } }, h('span', { class: 'semn' }, ic('bif')), svg(pastila(['#d9799a', '#e2a15f', '#a98bc4'][i % 3])), h('b', {}, s.n), h('small', {}, s.cand)),
      iconBtn('x', 'Șterge ' + s.n, () => cuUndo('Șters', () => { S.supl = S.supl.filter(x => x.id !== s.id); }), 'mic')))),
    adauga('supl', 'Adaugă un supliment', v => { S.supl.push({ id: id(), n: v, cand: sel.value }); salveaza(); deseneaza(); }, sel));
}
function cBune(k) { const c = ziua(k).bune.slice(); return card('inima', titlu('Trei lucruri', 'bune'), 'Ce te-a făcut să zâmbești', [0, 1, 2].map(i => h('input', { class: 'linie', id: 'bun' + i, value: c[i] || '', maxlength: 160, placeholder: ['ceva mic…', 'cineva drag…', 'ceva despre tine…'][i], 'aria-label': 'Lucrul bun ' + (i + 1), oninput: e => { c[i] = e.target.value; scrieZi(k, { bune: c.slice() }); } }))); }
