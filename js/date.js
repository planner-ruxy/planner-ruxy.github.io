// Datele: totul stă doar în browserul acesta. Pozele în IndexedDB, restul în localStorage.
const CHEIE = 'planner-ruxy:v1';
const LUNI = ['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
const ZILE = ['Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă','Duminică'];
const ZS = ['Lun','Mar','Mie','Joi','Vin','Sâm','Dum'];
const DOMENII = ['Eu','Sănătate','Iubire','Familie','Muncă','Bani','Casă','Distracție'];
const TOATA = 'Toată casa';
const CATEG = ['Casă','Mâncare','Haine','Frumusețe','Sănătate','Transport','Distracție','Cadouri','Altele'];

const acum = () => new Date();
const p2 = n => String(n).padStart(2, '0');
const cheie = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const data = k => { const [a, l, z] = k.split('-').map(Number); return new Date(a, l - 1, z, 12); };
const azi = () => cheie(acum());
const plus = (k, n) => { const d = data(k); d.setDate(d.getDate() + n); return cheie(d); };
const ziSapt = k => (data(k).getDay() + 6) % 7;           // luni = 0
const luniDin = k => plus(k, -ziSapt(k));
const intre = (a, b) => Math.round((data(b) - data(a)) / 864e5);
const frumos = k => { const d = data(k); return ZILE[ziSapt(k)] + ', ' + d.getDate() + ' ' + LUNI[d.getMonth()]; };
const scurt = k => { const d = data(k); return d.getDate() + ' ' + LUNI[d.getMonth()].slice(0, 3); };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const zileTxt = n => n === 1 ? 'o zi' : n + (n === 0 || (n % 100 > 0 && n % 100 < 20) ? ' zile' : ' de zile');

const gol = () => ({
  v: 1, nume: 'Ruxy', tema: 'roz', inceput: false, noutati: 0, nivVazut: 0, apaTinta: 8,
  zile: {}, supl: [], obiceiuri: [], obiective: [], evenimente: [], mese: {},
  retete: RETETE_NOI(), retV: 2,
  // de la versiunea 4: ce e acasă și ce e de cumpărat, borcanul procrastinării, medaliile, albumul
  bucatarie: { lista: [], acasa: [], verificat: '', amanat: '' }, bilete: [], extrageri: {}, medalii: [], medInit: true, album: [],
  // de la versiunea 5: pagina Noi doi
  noi: { nume: '', deLa: '', date: [], idei: [], iesiri: [], vazute: [], gest: {}, vorbe: {}, activ: [] },
  roata: Object.fromEntries(DOMENII.map(d => [d, 5])),
  trans: [], buget: {}, poze: [], cuvinte: [],
  carti: [], tintaCarti: 12, borcane: [], casa: [], miscari: [], tintaMisc: 150, calatorii: [],
  ritualuri: [['☕','Cafea fără grabă'],['🛁','Baie lungă'],['📖','Citit de plăcere'],['🌿','Plimbare fără telefon'],['🕯️','O lumânare aprinsă'],['🎧','Muzica preferată']].map((r, i) => ({ id: 'rit' + i, ic: r[0], n: r[1] })),
  // de la versiunea 3: vedere, corp, ciclu, camere (nimic cu valoarea implicită null la primul nivel, altfel se pierde la citire)
  pref: { petale: true, d3: true, vedere: 'luna' }, corp: { greutati: [], tinta: 0, deLa: 0, tintaPasi: 8000 }, pasi: {}, ciclu: { inceputuri: [], durata: 28, zile: 5, semne: {} },
  camere: [['Living', '🛋️'], ['Bucătărie', '🍳'], ['Dormitor', '🛏️'], ['Baie', '🛁'], ['Balcon', '🪴'], ['Altele', '📦']].map(c => ({ n: c[0], ic: c[1] })),
  scrisoare: { text: '', sigilata: null }, lum: { dur: 25, sfarsit: null, ramas: null }
});

let S = gol();
function potriveste(o) {              // completează ce lipsește și respinge ce nu are forma corectă
  const g = gol();
  if (!o || typeof o !== 'object' || o.v !== 1) return null;
  for (const c in g) {
    const bun = c in o && typeof o[c] === typeof g[c] && Array.isArray(o[c]) === Array.isArray(g[c]) && o[c] !== null;
    if (bun) g[c] = (g[c] && typeof g[c] === 'object' && !Array.isArray(g[c])) ? Object.assign(g[c], o[c]) : o[c];
  }
  // date de dinaintea versiunii 4: rețetele vechi (r0, r1...) se schimbă cu cele noi, cele scrise de ea rămân
  if (o.retV !== 2) { const ale = g.retete.filter(r => !/^r\d+$/.test(r.id) && !RETETAR[r.id]); g.retete = [...RETETE_NOI(), ...ale]; g.retV = 2;
    for (const k in g.mese) { const m = g.mese[k] = Object.assign({}, g.mese[k]); for (const c in m) if (!g.retete.some(r => r.id === m[c])) delete m[c]; if (!Object.keys(m).length) delete g.mese[k]; } }
  if (!Array.isArray(o.medalii)) g.medInit = false;                 // medaliile deja câștigate se pun pe perete fără tam-tam
  if (!TEME.some(t => t[0] === g.tema)) g.tema = 'roz';              // stilurile scoase
  return g;
}
function incarca() {
  try { const t = localStorage.getItem(CHEIE); if (t) S = potriveste(JSON.parse(t)) || S; }
  catch (e) { console.warn('date necitite', e); }
}
function salveaza() {
  uitaUndo();
  try { localStorage.setItem(CHEIE, JSON.stringify(S)); if (typeof SINC !== 'undefined') SINC.schimbat(); return true; }
  catch (e) { toast('Nu s-a putut salva. Fă o copie din Setări.'); return false; }
}
const ziua = k => Object.assign({ todo: [], apa: 0, somn: 0, cum: '', stare: 0, energie: '', vreau: '', supl: {}, bune: ['', '', ''], spus: false, jur: '', pozeJ: [], rit: {} }, S.zile[k]);
const scrieZi = (k, o) => { S.zile[k] = Object.assign(ziua(k), o); salveaza(); };

// poze
let _db;
const db = () => _db || (_db = new Promise((ok, nu) => {
  const r = indexedDB.open('planner-ruxy', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('poze');
  r.onsuccess = () => ok(r.result); r.onerror = () => nu(r.error);
}));
const pozeOp = async (mod, f) => { const d = await db(); return new Promise((ok, nu) => {
  const t = d.transaction('poze', mod), r = f(t.objectStore('poze'));
  t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nu(t.error); }); };
const pozaPune = (i, u) => pozeOp('readwrite', s => s.put(u, i));
const pozaIa = i => pozeOp('readonly', s => s.get(i));
const pozeSterge = () => { POZE_C.clear(); return pozeOp('readwrite', s => s.clear()); }, POZE_C = new Map();   // POZE_C: pozele deja citite, ca să nu clipească la fiecare apăsare
// orice loc nou cu poze trebuie adăugat aici: din listă se fac și curățenia, și copia de siguranță
const toatePozele = (s = S) => [...new Set([...s.poze, ...Object.values(s.zile).flatMap(z => z.pozeJ || []), ...s.calatorii.map(c => c.poza).filter(Boolean), ...s.album.map(a => a.p)])];
async function curataPoze() {           // șterge pozele rămase fără loc pe panou
  try { const chei = await pozeOp('readonly', s => s.getAllKeys());
    const bune = toatePozele(); for (const c of chei) if (!bune.includes(c)) await pozeOp('readwrite', s => s.delete(c)); } catch (e) {}
}
async function micsoreaza(f) {
  const u = URL.createObjectURL(f);
  try { const im = new Image(); im.src = u; await im.decode();
    const s = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = im.naturalWidth * s; c.height = im.naturalHeight * s;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .84);
  } finally { URL.revokeObjectURL(u); }
}
async function exporta() {
  const poze = {}; for (const i of toatePozele()) { const u = await pozaIa(i); if (u) poze[i] = u; }
  return JSON.stringify({ app: 'planner-ruxy', facut: new Date().toISOString(), date: S, poze });
}
// pe telefon copia pleacă prin foaia de distribuire (Fișiere, mesaj); pe laptop se descarcă
async function daCopia() {
  const f = new File([await exporta()], `planner-ruxy-${azi()}.json`, { type: 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
    try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const u = URL.createObjectURL(f); h('a', { href: u, download: f.name }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
async function importa(text) {
  const o = JSON.parse(text), n = o.app === 'planner-ruxy' && potriveste(o.date);
  if (!n) throw new Error('fișier nepotrivit');
  await pozeSterge();
  for (const [i, u] of Object.entries(o.poze || {})) if (/^data:image\/(jpeg|png|webp);/.test(u)) await pozaPune(i, u);
  S = n; salveaza();
}

function exemple() {
  const a = azi(), l = luniDin(a), h = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [plus(a, -i - 1), true]));
  S.supl = [['Magneziu','Seara'],['Vitamina D','Dimineața'],['Omega 3','Dimineața']].map(x => ({ id: id(), n: x[0], cand: x[1] }));
  S.obiceiuri = [['Zece minute de mers', 6], ['Zece pagini citite', 4], ['Fără telefon în pat', 11]].map(x => ({ id: id(), n: x[0], zile: h(x[1]) }));
  S.obiective = [{ id: id(), n: 'Alerg primii 10 km', dom: 'Sănătate', termen: plus(a, 98), pasi: [['Pantofi buni', 1], ['2 km fără oprire', 1], ['5 km', 0]].map(p => ({ id: id(), t: p[0], d: !!p[1] })) },
    { id: id(), n: 'Vorbesc italiană în vacanță', dom: 'Eu', termen: plus(a, 180), pasi: [['Aleg o aplicație', 1], ['Zece cuvinte pe zi', 0]].map(p => ({ id: id(), t: p[0], d: !!p[1] })) }];
  S.evenimente = [{ id: id(), d: a, ora: '10:30', pana: '11:30', t: 'Cafea cu Ema' }, { id: id(), d: a, ora: '18:00', pana: '19:00', t: 'Pilates' }, { id: id(), d: plus(a, 1), ora: '', t: 'Ziua Anei' }, { id: id(), d: plus(a, 2), ora: '16:00', t: 'Dentist' }, { id: id(), d: plus(l, 6), ora: '19:00', t: 'Cină în familie' }];
  S.roata = { Eu: 7, 'Sănătate': 7, Iubire: 9, Familie: 8, 'Muncă': 6, Bani: 6, 'Casă': 7, 'Distracție': 6 };
  scrieZi(a, { todo: [['Pilates la șase', 0], ['Sun-o pe mama', 0], ['Caut bilete de avion', 0], ['Planific săptămâna', 1]].map(t => ({ id: id(), t: t[0], d: !!t[1] })), apa: 2, somn: 450 });
  S.trans = [['Cumpărături', 214.5, 'Mâncare', 0], ['Cafea', 32, 'Distracție', 0], ['Cremă de față', 89, 'Frumusețe', 0], ['Salariu (exemplu)', 1000, '', 1]].map(t => ({ id: id(), d: a, t: t[0], s: t[1], cat: t[2], venit: !!t[3] }));
  S.buget[a.slice(0, 7)] = 800; S.cuvinte = ['blândețe', 'mare', 'curaj'].map(t => ({ id: id(), t }));
  S.obiceiuri.push({ id: id(), n: 'Apă înainte de cafea', zile: h(2) }, { id: id(), n: 'Întinderi seara', zile: {} });
  S.carti = [['Mândrie și prejudecată', 'Jane Austen', 420, 420], ['Micul prinț', 'A. de Saint-Exupéry', 110, 64], ['Un an de gătit acasă', '', 260, 0]].map((c, i) => ({ id: id(), n: c[0], autor: c[1], pag: c[2], cit: c[3], note: '', gata: c[3] === c[2] ? plus(a, -9) : null, cul: i + 1, inceput: c[3] ? plus(a, -20) : null, jurnal: i === 1 ? { [plus(a, -1)]: 14, [a]: 6 } : {} }));
  const b = id(); S.borcane = [{ id: b, n: 'Vacanța la mare', tinta: 3000, cul: 4, misc: [{ id: id(), d: a, s: 1150 }] }, { id: id(), n: 'Zile negre', tinta: 2000, cul: 0, misc: [{ id: id(), d: a, s: 600 }] }];
  S.casa = [['Ud plantele', 'Living', 4, 5], ['Lenjerie curată', 'Dormitor', 14, 3], ['Curăț frigiderul', 'Bucătărie', 30, 31], ['Aspirat peste tot', TOATA, 7, 8], ['Prosoape curate', 'Baie', 7, 2]].map(t => ({ id: id(), t: t[0], cam: t[1], la: t[2], din: a, facut: [plus(a, -t[3])] }));
  S.miscari = [[0, 'Mers', 25], [1, 'Pilates', 45], [2, 'Yoga', 30]].map(m => ({ id: id(), d: plus(a, -m[0]), tip: m[1], min: m[2], ex: m[1] === 'Pilates' ? [{ n: 'Podul de glute', s: 3, r: 15, kg: 0 }, { n: 'Planșă', s: 3, r: 1, kg: 0 }] : [] }));
  S.pasi = Object.fromEntries([5200, 8400, 6100, 9300, 4700, 7600, 3900].map((n, i) => [plus(a, -i), n])); S.corp.greutati = [61.6, 61.3, 61.4, 60.9].map((kg, i) => ({ id: id(), d: plus(a, i * 7 - 21), kg })); S.corp.tinta = 60; S.corp.deLa = 61.6;
  S.ciclu.inceputuri = [[-68, -63], [-40, -35], [-12, -8]].map(([x, y]) => ({ id: id(), d: plus(a, x), s: plus(a, y) }));
  S.calatorii = [{ id: id(), n: 'O săptămână la mare', d1: plus(a, 86), d2: plus(a, 93), borcan: b, poza: null, lista: ['Buletin', 'Încărcător', 'Cremă de soare'].map((t, i) => ({ id: id(), t, d: !i })) }];
  for (let i = 1; i < 12; i++) { const k = plus(a, -i); S.zile[k] = Object.assign(ziua(k), { somn: 390 + (i * 47 % 120), apa: 4 + i % 5, stare: 2 + (i * 3) % 4 }); }
  scrieZi(plus(a, -1), { jur: 'O zi liniștită. Am ieșit la aer și mi-a prins bine.', bune: ['cafeaua de dimineață', 'un mesaj de la mama', ''] });
  umpleMese(l);
  const al = (k, unde, putin) => { const x = ALIM[k]; return { id: id(), k, n: x[0], ic: x[1], unde: unde || x[2], putin: !!putin }; };
  S.bucatarie = { verificat: plus(a, -8), amanat: '', acasa: ['oua', 'lapte', 'unt', 'morcov', 'parmezan', 'piept', 'mozzarella', 'lamaie', 'capsuni', 'cartofi', 'ceapa', 'usturoi', 'paste', 'orez', 'faina', 'ulei', 'zahar', 'boia', 'pesto', 'cafea'].map((k, i) => al(k, '', i === 1 || i === 14)), lista: [['paine', 1], ['banane', 5], ['iaurt', 400]].map(([k, q]) => ({ id: id(), k, n: ALIM[k][0], ic: ALIM[k][1], q, u: ALIM[k][4], d: false })) };
  S.noi = { nume: '', deLa: plus(a, -800), date: [{ id: id(), n: 'Prima vacanță împreună', ic: '✈️', d: plus(a, -725) }], idei: [], vazute: ['i14'], iesiri: [{ id: id(), k: 'i14', ic: '🧺', t: 'Picnic', s: 'O pătură, ceva bun și niciun plan după.', scos: plus(a, -9), ev: '', gata: plus(a, -6), nota: 'Am râs mult și am uitat furculițele.' }], gest: {}, vorbe: { [plus(a, -2)]: INTREBARI[4] }, activ: [{ id: id(), d: plus(a, -1), t: 'O plimbare după cină' }] };
  S.bilete = ['Sortez dulapul cu haine', 'Fac programarea la dentist', 'Răspund la mailul acela', 'Șterg pozele duble din telefon', 'Repar fermoarul de la geantă', 'Duc hainele la donat', 'Curăț cuptorul'].map((t, i) => ({ id: id(), t, pus: plus(a, -9 - i * 3), scos: null, gata: i === 6 ? plus(a, -4) : null, cul: i % 6 }));
  salveaza();
}
function umpleMese(l) {
  const am = t => S.retete.filter(r => r.tip === t), ultim = {};
  for (let i = 0; i < 7; i++) { const k = plus(l, i), m = S.mese[k] = Object.assign({}, S.mese[k]);
    for (const c of ['md', 'pr', 'ci']) if (!S.retete.some(r => r.id === m[c])) { const v = am(c === 'md' ? 'm' : 'p'); if (!v.length) continue;
      const folosite = Object.values(m).concat((ultim[c] || []).slice(-Math.min(3, v.length - 1) || 99)); const b = v.filter(r => !folosite.includes(r.id)); const r = (b.length ? b : v)[Math.floor(Math.random() * (b.length || v.length))];
      m[c] = r.id; ultim[c] = (ultim[c] || []).concat(r.id).slice(-3); } }
}

// „duminică la 19 cină la mama” -> zi, oră, text
const simplu = s => s.toLowerCase().replace(/[ăâ]/g, 'a').replace(/î/g, 'i').replace(/[șş]/g, 's').replace(/[țţ]/g, 't');
function intelege(rand, baza) {
  return rand.split(/\n|;|\.\s+/).map(x => x.trim().replace(/\.$/, '')).filter(Boolean).map(orig => {
    let t = orig, d = null, ora = '', pana = '';
    const taie = m => { t = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)); };
    let m;
    if ((m = /\b(?:pe )?(\d{1,2}) (ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie)\b/.exec(simplu(t)))) {
      const l = LUNI.indexOf(m[2]), z = +m[1]; let x = new Date(data(baza).getFullYear(), l, z, 12); if (cheie(x) < baza) x = new Date(x.getFullYear() + 1, l, z, 12);
      if (x.getDate() === z) { d = cheie(x); taie(m); }
    } else if ((m = /\b(poimaine|maine|azi|astazi|diseara)\b/.exec(simplu(t)))) { d = plus(baza, { poimaine: 2, maine: 1 }[m[1]] || 0); taie(m); }
    else if ((m = /(?<!\d )\b(?:pe )?(luni|marti|miercuri|joi|vineri|sambata|duminica)\b/.exec(simplu(t)))) {
      const z = ZILE.map(simplu).indexOf(m[1]); d = plus(baza, (z - ziSapt(baza) + 7) % 7); taie(m); }
    if ((m = /\b(?:de la|intre) (\d{1,2})(?:[:.](\d{2}))? ?(?:pana la|la|si|-) ?(\d{1,2})(?:[:.](\d{2}))?(?![\d:])/.exec(simplu(t))) && +m[1] < +m[3] && +m[3] < 24) { ora = p2(+m[1]) + ':' + (m[2] || '00'); pana = p2(+m[3]) + ':' + (m[4] || '00'); taie(m); }
    else if ((m = /\b(?:de )?(?:la|ora)(?: ora)? (\d{1,2})(?:[:.](\d{2}))?( seara| dimineata)?(?![\d:])/.exec(simplu(t))) && +m[1] < 24 && +(m[2] || 0) < 60) {
      let o = +m[1]; if (o < 12 && (m[3] === ' seara' || /diseara/.test(simplu(orig)))) o += 12; ora = p2(o) + ':' + (m[2] || '00'); taie(m); }
    t = t.replace(/\s+/g, ' ').replace(/^[\s,:-]+|[\s,:-]+$/g, '') || orig;
    t = t[0].toUpperCase() + t.slice(1);
    return { t, d: d || baza, ora, pana, ev: !!(d || ora) };
  });
}
