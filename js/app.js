const PAG = { azi: ['azi', 'Azi', pgAzi], cal: ['cal', 'Calendar', pgCal], jur: ['caiet', 'Jurnal', pgJur], grad: ['floare', 'Obiceiuri', pgGrad], ob: ['tinta', 'Obiective', pgOb], carti: ['carte', 'Biblioteca', pgCarti], bor: ['borcan', 'Borcan și medalii', pgBor], mese: ['mese', 'Mese', pgMese], bani: ['bani', 'Bani și economii', pgBani], casa: ['casa', 'Casa', pgCasa], noi: ['noi', 'Noi doi', pgNoi], ras: ['ras', 'Răsfăț', pgRas], misc: ['misc', 'Corp și mișcare', pgMisc], ritm: ['ritm', 'Ritmul meu', pgRitm], cal2: ['avion', 'Călătorii', pgCalat], vis: ['poza', 'Vision board', pgVis], alb: ['album', 'Album foto', pgAlb], scr: ['plic', 'Scrisoarea', pgScr], set: ['set', 'Setări și stil', pgSet] };
const GRUPE = [['Ziua', ['azi', 'cal', 'jur']], ['Creștere', ['grad', 'ob', 'carti', 'bor']], ['Acasă', ['mese', 'bani', 'casa']], ['Pentru tine', ['noi', 'ras', 'misc', 'ritm']], ['Visuri', ['vis', 'alb', 'cal2', 'scr']], ['', ['set']]];
const JOS = ['azi', 'cal', 'grad', 'jur'];
const $ = s => document.querySelector(s);
let pag = PAG[location.hash.slice(1)] ? location.hash.slice(1) : 'azi', ultima = '';
const mergi = p => { inchide(); pag = p; history.replaceState(null, '', '#' + p); deseneaza(); scrollTo(0, 0); };

function deseneaza() {
  document.body.dataset.tema = S.tema; document.querySelector('meta[name=theme-color]').content = (TEME.find(t => t[0] === S.tema) || TEME[0])[3];
  const f = document.activeElement && document.activeElement.id, link = p => h('button', { type: 'button', class: p === pag ? 'on' : '', 'aria-current': p === pag ? 'page' : null, onclick: () => mergi(p) }, ic(PAG[p][0]), h('span', {}, PAG[p][1]));
  $('#meniu').replaceChildren(h('div', { class: 'logo' }, h('span', {}, 'Petale ', h('em', {}, '27')), iconBtn('set', 'Setări și stil', () => mergi('set'), 'mic')), buton('+ Adaugă rapid', rapid, 'tare'), ...GRUPE.flatMap(([n, l]) => [n && h('small', {}, n), ...l.map(link)].filter(Boolean)));
  const mai = !JOS.includes(pag);
  $('#jos').replaceChildren(...JOS.map(p => [p, PAG[p][1]]).map(([p, n]) => h('button', { type: 'button', class: p === pag ? 'on' : '', onclick: () => mergi(p) }, ic(PAG[p][0]), h('span', {}, n))),
    h('button', { type: 'button', class: mai ? 'on' : '', onclick: () => fereastra(h('div', { class: 'maimult' }, buton('+ Adaugă rapid', () => { inchide(); rapid(); }, 'tare'), Object.keys(PAG).filter(p => !JOS.includes(p)).map(link))) }, ic('mult'), h('span', {}, 'Mai mult')));
  const m = $('#pagina'), ciorne = ultima === pag ? [...m.querySelectorAll('.adauga [id]')].map(e => [e.id, e.value]) : []; m.replaceChildren(...PAG[pag][2]().filter(Boolean)); if (cu3() && S.pref.petale !== false) m.append(vedere3('pajiste', 'pajiste', PEISAJ.strip, {})); document.body.classList.toggle('linistit', S.pref.petale === false);
  const orn = ORN[S.tema]; if (orn && pag !== 'azi') m.querySelector('h1').append(h('span', { class: 'decor', 'aria-hidden': 'true' }, svg(orn)));
  VIU.cadru(undefined, true);
  document.title = PAG[pag][1] + ' · Petale';
  if (ultima !== pag) { m.classList.remove('intra'); void m.offsetWidth; m.classList.add('intra'); ultima = pag; } else m.classList.remove('intra');
  for (const [i, v] of ciorne) { const e = document.getElementById(i); if (e) e.value = v; }   // ce era scris și neadăugat rămâne
  if (f) { const e = document.getElementById(f); if (e) e.focus({ preventScroll: true }); }
  const n = nivel(); if (!S.nivVazut || n < S.nivVazut) { if (S.inceput) S.nivVazut = n; } else if (n > S.nivVazut) { S.nivVazut = n; salveaza(); if ($('.fer')) toast('Copacul a ajuns la nivelul ' + n); else fereastra(h('div', { class: 'centru' }, copacul(n, 'copacmic', 'copacN'), h('h2', {}, titlu('Nivelul', String(n))), h('p', {}, 'Copacul tău a mai crescut puțin.'), buton('Frumos', inchide, 'tare'))); }
  strangeMedalii();
}
let inapoi = null, _tt, cuAnulare = false;
// „Anulează” e valabil doar până la următoarea modificare, ca să nu șteargă ce s-a adăugat între timp
function uitaUndo() { if (cuAnulare) { cuAnulare = false; clearTimeout(_tt); $('#toast').className = ''; } }
function fereastra(c) { if (!$('#strat').firstChild) inapoi = document.activeElement; $('#strat').replaceChildren(h('div', { class: 'umbra', onclick: e => { if (e.target === e.currentTarget) inchide(); } }, h('div', { class: 'fer', role: 'dialog', 'aria-modal': 'true' }, iconBtn('x', 'Închide', inchide, 'inch'), c))); const b = $('.fer .b.tare') || $('.fer button'); if (b) b.focus(); }
function inchide() { if (!$('#strat').firstChild) return; $('#strat').replaceChildren(); if (inapoi && inapoi.isConnected) inapoi.focus({ preventScroll: true }); if (_medNoi.length) setTimeout(arataMedalii, 120); }
const intreaba = (t, d, da, f) => fereastra(h('div', {}, h('h2', {}, t), h('p', { class: 'sub' }, d), h('div', { class: 'butoane' }, buton('Renunț', inchide), buton(da, () => { inchide(); f(); }, 'tare'))));
function toast(t, undo) { clearTimeout(_tt); cuAnulare = !!undo; const e = $('#toast'); e.replaceChildren(h('span', {}, t), undo ? h('button', { type: 'button', onclick: () => { undo(); e.className = ''; } }, 'Anulează') : ''); e.className = 'on'; _tt = setTimeout(() => e.className = '', 5000); }
function cuUndo(t, f) { const v = JSON.stringify(S); f(); salveaza(); deseneaza(); toast(t, () => { inchide(); S = JSON.parse(v); salveaza(); deseneaza(); }); }

addEventListener('keydown', e => { if (e.key === 'Escape') inchide(); if (e.key === 'Tab' && $('.fer')) { const l = [...document.querySelectorAll('.fer button,.fer input:not([hidden]),.fer textarea,.fer select')].filter(x => x.offsetParent); const a = l[0], z = l[l.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
addEventListener('storage', e => { if (e.key === CHEIE) { incarca(); deseneaza(); } });
let ziAcum = azi(), fazaAcum = fazaZi();
function tic() { const a = azi(); if (a !== ziAcum) { if (zi === ziAcum) zi = a; if (ziCal === ziAcum) ziCal = a; if (luna === ziAcum.slice(0, 7)) luna = a.slice(0, 7); if (saptMese === luniDin(ziAcum)) saptMese = luniDin(a); ziAcum = a; deseneaza(); } else if (fazaZi() !== fazaAcum) { fazaAcum = fazaZi(); if (pag === 'azi') deseneaza(); } const c = $('#ceas'); if (c) c.textContent = p2(acum().getHours()) + ':' + p2(acum().getMinutes()); acumLinie(); lumTic(); }
setInterval(tic, 1000); document.addEventListener('visibilitychange', () => document.hidden || tic());

incarca(); deseneaza(); if (!SINC.conectat()) curataPoze(); SINC.laPornire();   // cu cont, curățenia se face după prima sincronizare
function intampina() { const g = e => { S.inceput = true; S.noutati = 5; if (e) { exemple(); S.medInit = false; } S.nivVazut = nivel(); salveaza(); inchide(); deseneaza(); };
  fereastra(h('div', { class: 'centru' }, svg(`<svg viewBox="0 0 120 110">${bujor(60, 54, 34)}</svg>`, 'floare'), h('h2', {}, titlu('Bună,', S.nume)), MESAJ ? [h('p', { class: 'mesaj' }, MESAJ), h('p', { class: 'sub' }, SEMNAT)] : h('p', {}, 'Ăsta e plannerul tău: zilele, visurile și lucrurile mici, la un loc.'), h('div', { class: 'butoane' }, buton('Încep cu el gol', () => g(false), 'tare'), buton('Vreau să văd cu exemple', () => g(true)), SINC.posibil() ? buton('Am un cod', () => SINC.conecteaza()) : '')));
}
const noutati = () => fereastra(h('div', {}, h('h2', {}, titlu('Plannerul', 'a înflorit')), h('ul', { class: 'nou3' }, ['Noi doi: întâlniri surpriză, întrebări, gesturi mici și zilele voastre', 'Mese: o dată pe săptămână îți amintesc să verifici ce mai ai acasă', 'Albumul se deschide și se răsfoiește ca unul adevărat'].map(t => h('li', {}, t))), h('div', { class: 'butoane' }, buton('Vreau să văd', inchide, 'tare'))));
// Pe iPhone, iconița de pe ecranul principal are datele ei, separate de Safari: întâi iconița, apoi scrisul
const inSafari = () => /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone && location.protocol === 'https:';
const cereIconita = () => fereastra(h('div', { class: 'centru' }, h('h2', {}, titlu('Pune-mă pe', 'ecran')), h('p', {}, 'Apasă butonul de distribuire din Safari (sau cele trei puncte, apoi Distribuie), alege „Adaugă pe ecranul principal”, apoi deschide-mă de la iconiță.'), h('p', { class: 'sub' }, 'Ce scrii aici, în Safari, nu ajunge în aplicația de pe ecran.'), h('div', { class: 'butoane' }, buton('Rămân aici', () => { inchide(); if (!S.inceput) intampina(); }))));
if (location.protocol.startsWith('http')) {
  if (navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
if (inSafari()) cereIconita(); else if (!S.inceput) intampina(); else if (S.noutati < 5) { S.noutati = 5; salveaza(); noutati(); }
