// Calendarul: luna, săptămâna sau ziua pe ore
const evOre = e => e.ora ? e.ora + (e.pana ? '–' + e.pana : '') : 'Toată ziua';
const evIn = k => S.evenimente.filter(e => e.d === k).sort((x, y) => (x.ora || '').localeCompare(y.ora || ''));
const minute = o => { const [a, b] = o.split(':').map(Number); return a * 60 + b; };
const PXO = 54; let scrCal = null, scrPt = '';

function dialogEv(e, d, ora) {
  const t = h('input', { id: 'evT', value: e ? e.t : '', maxlength: 160, placeholder: 'Dentist' }), z = h('input', { type: 'date', value: e ? e.d : d }), o = h('input', { type: 'time', value: e ? e.ora : ora || '' }), p = h('input', { type: 'time', value: e ? e.pana || '' : '' });
  formular(e ? 'Schimbă' : 'Un plan', e ? 'planul' : 'nou', [h('label', {}, 'Ce ai în plan?', t), h('label', {}, 'Ziua', z), h('div', { class: 'perechi' }, h('label', {}, 'De la', o), h('label', {}, 'Până la', p)), h('small', {}, 'Fără oră înseamnă toată ziua. Fără final înseamnă o oră.'), e && buton('Șterge planul', () => { inchide(); cuUndo('Șters', () => { S.evenimente = S.evenimente.filter(x => x.id !== e.id); }); }, 'pal')], 'Salvează', () => {
    if (!t.value.trim()) return 'Scrie ce ai în plan.'; if (!z.value) return 'Alege ziua.'; if (p.value && !o.value) return 'Pune și ora de început.'; if (p.value && p.value <= o.value && (p.value > '06:00' || p.value === o.value)) return 'Ora de final vine după cea de început.';
    const v = { t: t.value.trim(), d: z.value, ora: o.value, pana: p.value }; if (e) Object.assign(e, v); else S.evenimente.push(Object.assign({ id: id() }, v)); ziCal = z.value; luna = ziCal.slice(0, 7); });
}
// evenimentele care se suprapun stau unul lângă altul
function asaza(k) {
  const l = evIn(k).filter(e => e.ora).map(e => { const s = minute(e.ora); return { e, s, f: Math.min(1440, Math.max(s + 30, e.pana ? minute(e.pana) + (e.pana <= e.ora ? 1440 : 0) : s + 60)) }; }).sort((a, b) => a.s - b.s || b.f - a.f), out = []; let gr = [], sf = 0;
  const gata = () => { const col = []; gr.forEach(x => { let i = col.findIndex(f => f <= x.s); if (i < 0) i = col.length; col[i] = x.f; x.c = i; }); gr.forEach(x => { x.n = col.length; }); out.push(...gr); gr = []; };
  l.forEach(x => { if (gr.length && x.s >= sf) { gata(); sf = 0; } gr.push(x); sf = Math.max(sf, x.f); }); if (gr.length) gata(); return out;
}
const culEv = e => 1 + [...e.t].reduce((s, c) => s + c.charCodeAt(0), 0) % 5;
function grila(zl) {
  const a = azi(), ac = acum().getHours() * 60 + acum().getMinutes(), una = zl.length === 1;
  const g = h('div', { class: 'grila' + (una ? ' una' : ''), tabindex: 0, role: 'region', 'aria-label': 'Planurile pe ore', style: `--n:${zl.length};--px:${PXO}px`, onscroll: e => { scrCal = [e.target.scrollTop, e.target.scrollLeft]; } },
    h('div', { class: 'grCap' }, h('span', {}), zl.map(k => h('div', { class: k === a ? 'azi' : '' }, h('button', { type: 'button', 'aria-label': 'Deschide ' + frumos(k), onclick: () => { ziCal = k; luna = k.slice(0, 7); S.pref.vedere = 'zi'; salveaza(); deseneaza(); } }, h('small', {}, una ? ZILE[ziSapt(k)] : ZS[ziSapt(k)]), h('b', {}, data(k).getDate())), evIn(k).filter(e => !e.ora).map(e => h('button', { type: 'button', class: 'tz', title: e.t, onclick: () => dialogEv(e) }, e.t))))),
    h('div', { class: 'grCorp' }, h('div', { class: 'grOre' }, Array.from({ length: 24 }, (_, i) => h('small', { style: `top:${i * PXO}px` }, i ? p2(i) + ':00' : ''))),
      zl.map(k => h('div', { class: 'grZi' + (k === a ? ' azi' : ''), 'data-zi': k, onclick: ev => { if (ev.target !== ev.currentTarget) return; const m = Math.max(0, Math.min(1410, Math.floor(ev.offsetY / PXO * 2) * 30)); dialogEv(null, k, p2(Math.floor(m / 60)) + ':' + p2(m % 60)); } },
        asaza(k).map(x => h('button', { type: 'button', class: 'grEv' + (x.f - x.s < 50 ? ' scund' : ''), style: `top:${Math.min(x.s, 1415) / 60 * PXO}px;height:${Math.max(24, (x.f - x.s) / 60 * PXO - 3)}px;left:calc(${x.c / x.n * 100}% + 2px);width:calc(${100 / x.n}% - 5px);--c:var(--f${1 + culEv(x.e)})`, 'aria-label': x.e.t + ', ' + evOre(x.e), title: x.e.t, onclick: () => dialogEv(x.e) }, h('b', {}, x.e.t), h('small', {}, evOre(x.e)))),
        k === a && h('div', { id: 'acumL', style: `top:${ac / 60 * PXO}px` }))))); 
  const pt = zl.join(); queueMicrotask(() => { if (scrCal && scrPt === pt) { g.scrollTop = scrCal[0]; g.scrollLeft = scrCal[1]; } else { const p = zl.flatMap(k => asaza(k).map(x => x.s)), din = zl.includes(a) ? Math.min(ac, ...p.filter(x => x > ac - 60)) : p.length ? Math.min(...p) : 480; g.scrollTop = Math.max(0, (din - 60) / 60 * PXO); if (!una) { const c = g.querySelector(`[data-zi="${ziCal}"]`); if (c) g.scrollLeft = Math.max(0, c.offsetLeft - 60); } scrPt = pt; scrCal = [g.scrollTop, g.scrollLeft]; } });
  return g;
}
function acumLinie() { const l = document.getElementById('acumL'); if (l) l.style.top = (acum().getHours() * 60 + acum().getMinutes()) / 60 * PXO + 'px'; }

function cZiCal() {
  const e = evIn(ziCal), Z = S.zile[ziCal] ? ziua(ziCal).todo : [], ora = h('input', { type: 'time', id: 'evOra', 'aria-label': 'Ora' });
  return card('cal', titlu(ZILE[ziSapt(ziCal)] + ',', data(ziCal).getDate() + ' ' + LUNI[data(ziCal).getMonth()]), e.length ? null : 'Zi liberă, deocamdată', e.map(x => h('div', { class: 'rand ev' }, h('b', {}, evOre(x)), h('span', {}, x.t), iconBtn('creion', 'Schimbă ' + x.t, () => dialogEv(x), 'mic'), iconBtn('x', 'Șterge ' + x.t, () => cuUndo('Șters', () => { S.evenimente = S.evenimente.filter(y => y.id !== x.id); }), 'mic'))),
    adauga('ev', 'Ce ai în plan?', v => { S.evenimente.push({ id: id(), d: ziCal, ora: ora.value, pana: '', t: v }); ora.value = ''; salveaza(); deseneaza(); }, ora),
    Z.length > 0 && [h('h3', {}, 'Din lista zilei'), Z.map(t => h('div', { class: 'rand' + (t.d ? ' gata' : '') }, bifa(t.d, t.t, () => { t.d = !t.d; scrieZi(ziCal, { todo: Z }); deseneaza(); }), h('span', {}, t.t)))]);
}
const VEDERI = { luna: 'Lună', sapt: 'Săptămână', zi: 'Zi' };
function pgCal() {
  const a = azi(), v = VEDERI[S.pref.vedere] ? S.pref.vedere : 'luna', l = luniDin(ziCal), muta = n => { if (v === 'luna') mutaLuna(n); else { ziCal = plus(ziCal, v === 'sapt' ? n * 7 : n); luna = ziCal.slice(0, 7); } deseneaza(); };
  const u = plus(l, 6), et = v === 'luna' ? numeLuna().join(' ') : v === 'zi' ? frumos(ziCal) + ' ' + ziCal.slice(0, 4) : data(l).getDate() + (l.slice(0, 7) === u.slice(0, 7) ? '' : ' ' + LUNI[data(l).getMonth()].slice(0, 3)) + ' – ' + data(u).getDate() + ' ' + LUNI[data(u).getMonth()] + ' ' + u.slice(0, 4);
  const nav = h('div', { class: 'navluna' }, iconBtn('st', 'Înapoi', () => muta(-1)), h('b', {}, et), iconBtn('dr', 'Înainte', () => muta(1)));
  const p = luniDin(luna + '-01'), lunaG = () => h('div', { class: 'luna' }, ZS.map(z => h('small', {}, z)), Array.from({ length: 42 }, (_, i) => { const k = plus(p, i), ev = evIn(k);
    return h('button', { type: 'button', class: (k.slice(0, 7) !== luna ? 'alta ' : '') + (k === a ? 'azi ' : '') + (k === ziCal ? 'on' : ''), 'aria-label': frumos(k) + (ev.length ? ', ' + (ev.length === 1 ? 'un plan' : ev.length + ' planuri') : ''), onclick: () => { ziCal = k; if (k.slice(0, 7) !== luna) luna = k.slice(0, 7); deseneaza(); } }, h('b', {}, data(k).getDate()), ev.slice(0, 2).map(x => h('span', {}, x.t)), ev.length > 2 && h('span', { class: 'inca' }, '+' + (ev.length - 2)), ev.length > 0 && h('i', {}, '•'.repeat(Math.min(3, ev.length)))); }));
  const gc = h('section', { class: 'card' }, nav, v === 'luna' ? lunaG() : grila(v === 'zi' ? [ziCal] : Array.from({ length: 7 }, (_, i) => plus(l, i))));
  return [cap('Calendarul', 'tău', v === 'luna' ? 'Apasă pe o zi ca să vezi ce ai' : 'Apasă pe o oră liberă ca să pui un plan', buton('Azi', () => { ziCal = a; luna = a.slice(0, 7); scrPt = ''; deseneaza(); }), buton('+ Scrie un rând', rapid), buton('+ Plan nou', () => dialogEv(null, ziCal), 'tare')),
    alege('Cum văd calendarul', Object.values(VEDERI), VEDERI[v], x => { if (!x) return; S.pref.vedere = Object.keys(VEDERI).find(k => VEDERI[k] === x); if (S.pref.vedere === 'luna') luna = ziCal.slice(0, 7); salveaza(); deseneaza(); }),
    v === 'sapt' ? gc : h('div', { class: 'doua lat' }, h('div', {}, gc), h('div', {}, cZiCal()))];
}
