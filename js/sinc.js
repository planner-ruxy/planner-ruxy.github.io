// Sincronizarea între telefon și PC. Fiecare dispozitiv ține datele local; online stă aceeași stare plus pozele, criptate.
// „Baza” e ultima stare pe care o aveau la fel dispozitivul și contul: din ea aflăm ce s-a schimbat pe fiecare parte.
const egal = (a, b) => {
  if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => egal(a[k], b[k]));
};
// unește b (baza), l (aici) și r (cont). undefined = nu există. La conflict pe aceeași valoare câștigă l.
function uneste(b, l, r) {
  if (egal(l, r) || egal(r, b)) return l; if (egal(l, b)) return r;
  if (l === undefined) return r; if (r === undefined) return l;                         // șters într-o parte, schimbat în cealaltă: rămâne
  const ob = x => x && typeof x === 'object' && !Array.isArray(x);
  if (ob(l) && ob(r)) { const B = ob(b) ? b : {}, o = {}; for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = uneste(B[k], l[k], r[k]); if (v !== undefined) o[k] = v; } return o; }
  if (Array.isArray(l) && Array.isArray(r)) {
    const B = Array.isArray(b) ? b : [], toate = [...B, ...l, ...r], simple = toate.every(x => !x || typeof x !== 'object');
    if (simple && l.length === r.length && (!B.length || B.length === l.length)) return l.map((x, i) => uneste(B[i], x, r[i]));
    const camp = simple ? null : ['id', 'k', 'n'].find(c => toate.every(x => ob(x) && x[c] != null) && [B, l, r].every(q => new Set(q.map(x => x[c])).size === q.length));
    const ch = x => camp ? String(x[camp]) : JSON.stringify(x), har = q => new Map(q.map(x => [ch(x), x])), mb = har(B), ml = har(l), mr = har(r);
    const ordL = [...ml.keys()], ordB = [...mb.keys()], mutat = !egal(ordL.filter(k => mb.has(k)), ordB.filter(k => ml.has(k)));
    const o = []; for (const k of new Set(mutat ? [...ordL, ...mr.keys()] : [...mr.keys(), ...ordL])) { const v = uneste(mb.get(k), ml.get(k), mr.get(k)); if (v !== undefined) o.push(v); } return o;
  }
  return b === undefined && (l === '' || l === 0 || l === false || l === null) ? r : l;
}

// Locul din Firebase. Acolo ajung doar date criptate pe dispozitiv; regula bazei lasă numai camera plannerului nostru.
const FBC = {apiKey:"AIzaSyBxH1RlK8cVajT7nb0f4t-szcoOzvfdddg",authDomain:"cheltuieli-f0c26.firebaseapp.com",projectId:"cheltuieli-f0c26",storageBucket:"cheltuieli-f0c26.firebasestorage.app",messagingSenderId:"590978376968",appId:"1:590978376968:web:5dc9d8a103adf841f038bd"};
const SINC = (() => {
  const BAZA = 'planner-ruxy:baza', CONT = 'planner-ruxy:cont', URC = 'planner-ruxy:urcate', ACASA = 'planner-ruxy.github.io';
  const cit = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, pune = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const faraPref = o => { if (!o) return null; const q = Object.assign({}, o); delete q.pref; return q; };   // animațiile și 3D-ul se aleg pe fiecare dispozitiv
  let T = null, opreste = null, lucrez = false, iar = false, astept = false, tm = 0, rev = -1, curatat = false, apasat = false, mesaj = '', greseli = 0, FB = null;
  const cont = () => cit(CONT);
  function spune(t) { mesaj = t; const e = $('#sincT'); if (e) e.textContent = t; }
  // cât scrie sau are o fereastră deschisă nu-i schimbăm pagina sub mână
  const ocupat = () => { const a = document.activeElement; return apasat || !!$('.fer') || !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox'); };
  addEventListener('pointerdown', () => { apasat = true; }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { apasat = false; }, true);

  function programeaza(ms) { if (!T) return; clearTimeout(tm); tm = setTimeout(ruleaza, ms); }
  const schimbat = () => { if (T) { spune('Salvez…'); programeaza(1200); } };
  async function ruleaza() {
    if (!T) return; if (lucrez) { iar = true; return; } lucrez = true; iar = false; clearTimeout(tm);
    try {
      const f = navigator.locks ? g => navigator.locks.request('petale-sinc', g) : g => g(), r = await f(pas); greseli = 0;
      if (r === 'gata') spune('Totul e la zi pe toate dispozitivele'); else if (r === 'astept') spune('Am noutăți, le pun când termini de scris');
    } catch (e) { console.warn('sincronizare', e); greseli++; spune(navigator.onLine === false ? 'Fără internet. Trimit singur când revine.' : 'Nu am ajuns la server. Încerc din nou singur.'); programeaza(Math.min(60000, 4000 * 2 ** Math.min(greseli, 4))); }
    lucrez = false; if (iar) programeaza(300);
  }
  async function pas() {
    const t = T;
    for (let inc = 0; inc < 6 && T === t; inc++) {
      const n = await t.citeste(), brut = localStorage.getItem(CHEIE), l = faraPref(brut ? JSON.parse(brut) : S), c = cont(); let b = brut ? cit(BAZA) : null, u;
      if (n.date && !potriveste(n.date)) throw new Error('date nepotrivite în cont');
      if (!b && n.date) {                                                         // prima legătură a acestui dispozitiv
        if (!l.inceput) { if ($('.fer')) inchide(); u = n.date; }
        else if (c && c.alege === 'cont') u = n.date;
        else if (c && c.alege === 'uneste') u = uneste({}, n.date, l);
        else if (egal(l, n.date)) u = n.date;
        else { astept = false; intreabaUnirea(); return 'alege'; }
      } else if (!n.date) { if (!l.inceput) return 'gata'; u = l; }
      else { const stiu = gol(); for (const k in b) if (!(k in stiu) && !(k in l)) l[k] = b[k]; u = uneste(b, l, n.date); }   // câmpuri dintr-o versiune mai nouă: nu le ștergem
      const prima = !b;
      if (!prima && ocupat() && !egal(u, l)) { astept = true; return 'astept'; }
      const urc = new Set(cit(URC) || []), poze = toatePozele(Object.assign(gol(), u));
      for (const i of poze) if (!urc.has(i)) { const p = await pozaIa(i); if (!p) continue; try { await t.pozaPune(i, await subLimita(p)); urc.add(i); pune(URC, [...urc]); } catch (e) { if (e.code === 'permission-denied' || navigator.onLine === false) throw e; console.warn('poză netrimisă', i, e); } }
      if (!egal(u, n.date)) { if (!await t.scrie(n.rev, u)) continue; rev = n.rev + 1; } else rev = n.rev;
      if (T !== t) return 'oprit';
      // cât am vorbit cu serverul s-a mai putut scrie ceva aici
      const l2 = faraPref(JSON.parse(localStorage.getItem(CHEIE) || 'null')) || l, gata = prima ? (egal(l2, l) || !brut ? u : uneste(l, l2, u)) : uneste(l, l2, u);
      if (!egal(gata, l2)) {
        if (!prima && ocupat()) { astept = true; return 'astept'; }              // baza rămâne cea veche, deci data viitoare iese la fel
        const nou = potriveste(gata); if (!nou) throw new Error('unire nereușită'); nou.pref = S.pref; uitaUndo();
        localStorage.setItem(CHEIE, JSON.stringify(nou)); pune(BAZA, u); S = nou; deseneaza();
      } else pune(BAZA, u);
      astept = false; if (c && c.alege) { delete c.alege; pune(CONT, c); }
      let noi = 0, lips = 0; for (const i of toatePozele()) if (!await pozaIa(i)) { const p = await t.pozaIa(i); if (p) { await pozaPune(i, p); urc.add(i); noi++; } else lips++; }
      if (noi) { pune(URC, [...urc]); if (!ocupat()) deseneaza(); else astept = true; }
      if (lips) programeaza(15000);
      if (!curatat) { curatat = true; const bune = new Set(toatePozele()); for (const i of [...urc]) if (!bune.has(i)) { await t.pozaSterge(i); urc.delete(i); } pune(URC, [...urc]); curataPoze(); }
      if (!egal(faraPref(JSON.parse(localStorage.getItem(CHEIE))), u)) programeaza(1200);
      return 'gata';
    }
    programeaza(3000); return 'reiau';
  }
  // un document din cont are cel mult 1 MB
  async function subLimita(p) { for (const [m, q] of [[1000, .8], [800, .7], [600, .6]]) { if (p.length < 950000) break; const im = new Image(); im.src = p; await im.decode(); const s = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * s; c.height = im.naturalHeight * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); p = c.toDataURL('image/jpeg', q); } return p; }
  function intreabaUnirea() {
    spune('Alege ce păstrezi'); const g = a => { const c = cont(); c.alege = a; pune(CONT, c); inchide(); ruleaza(); };
    if ($('.fer')) inchide();
    fereastra(h('div', {}, h('h2', {}, titlu('Am găsit', 'plannerul tău')), h('p', {}, 'Online sunt deja date, iar pe dispozitivul acesta e scris ceva diferit.'), h('div', { class: 'butoane' }, buton('Le unesc pe amândouă', () => g('uneste'), 'tare'), buton('Iau doar ce e online', () => g('cont')))));
  }
  function porneste(nor, c) {
    if (opreste) opreste(); const v = cont(); if (!v || v.uid !== c.uid) { localStorage.removeItem(BAZA); localStorage.removeItem(URC); pune(CONT, c); }
    T = nor; rev = -1; spune('Mă leg…'); opreste = nor.asculta(r => { if (r !== rev) ruleaza(); }); ruleaza();
  }
  function stop() { if (opreste) opreste(); opreste = null; T = null; clearTimeout(tm); for (const k of [BAZA, CONT, URC]) localStorage.removeItem(k); mesaj = ''; }
  setInterval(() => { if (T && astept && !ocupat()) { astept = false; deseneaza(); ruleaza(); } }, 1000);
  addEventListener('online', () => T && ruleaza()); document.addEventListener('visibilitychange', () => { if (T) ruleaza(); });

  /* ---------- un singur cod, fără conturi ---------- */
  // din cod ies și cheia de criptare, și numele camerei din bază: fără cod nu se poate nici găsi, nici citi nimic
  const curat = c => c.toUpperCase().replace(/[^A-Z0-9]/g, ''), TE = new TextEncoder(), TD = new TextDecoder();
  async function dinCod(cod) {
    const k = await crypto.subtle.importKey('raw', TE.encode(curat(cod)), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: TE.encode('petale-ruxy-v1'), iterations: 300000 }, k, 512));
    return { cheie: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), camera: [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('') };
  }
  const inchideC = async (k, loc, t) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: TE.encode(loc) }, k, TE.encode(t))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o; };
  const deschideC = async (k, loc, o) => TD.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12), additionalData: TE.encode(loc) }, k, o.slice(12)));
  const FBV = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const incarcaFB = () => FB || (FB = (async () => { const [A, F] = await Promise.all(['app', 'firestore'].map(x => import(FBV + `firebase-${x}.js`))); return { F, db: F.getFirestore(A.initializeApp(FBC)) }; })().catch(e => { FB = null; throw e; }));
  const norFB = (F, db, cam, k) => { const d = F.doc(db, 'petale', cam), p = i => F.doc(db, 'petale', cam, 'poze', i), B = o => F.Bytes.fromUint8Array(o); return {
    citeste: async () => { const s = await F.getDocFromServer(d); return s.exists() ? { rev: s.data().rev, date: JSON.parse(await deschideC(k, 'stare', s.data().c.toUint8Array())) } : { rev: 0, date: null }; },
    scrie: async (r, o) => { const c = B(await inchideC(k, 'stare', JSON.stringify(o))); return F.runTransaction(db, async t => { const s = await t.get(d); if ((s.exists() ? s.data().rev : 0) !== r) return false; t.set(d, { rev: r + 1, c }); return true; }); },
    asculta: f => { let gata = false, un = () => {}, tr = 0; const leg = () => { un = F.onSnapshot(d, s => { if (!s.metadata.hasPendingWrites && !s.metadata.fromCache) f(s.exists() ? s.data().rev : 0); }, e => { console.warn(e); if (!gata) tr = setTimeout(leg, 20000); }); }; leg(); return () => { gata = true; clearTimeout(tr); un(); }; },
    pozaPune: async (i, u) => F.setDoc(p(i), { c: B(await inchideC(k, i, u)) }), pozaIa: async i => { const s = await F.getDocFromServer(p(i)); return s.exists() ? deschideC(k, i, s.data().c.toUint8Array()) : null; }, pozaSterge: i => F.deleteDoc(p(i)) }; };
  const posibil = () => !!FBC && location.hostname === ACASA && !!(window.crypto && crypto.subtle);
  async function leaga(cod) {
    const { cheie, camera } = await dinCod(cod), { F, db } = await incarcaFB(), n = norFB(F, db, camera, cheie), v = await n.citeste();
    porneste(n, { uid: camera, cod: curat(cod) }); return v;
  }
  function conecteaza() {
    const c = h('input', { id: 'sCod', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX-XXXX-XXXX', required: true }), er = h('p', { class: 'sub', role: 'alert' }); let merge = false;
    fereastra(h('form', { onsubmit: async e => { e.preventDefault(); if (merge) return; merge = true; er.textContent = 'O clipă, mă leg…';
      try { const v = await leaga(c.value); inchide(); deseneaza(); toast(v.date ? 'Legat. Aduc tot, cu poze.' : 'Legat'); if (!v.date && !S.inceput) intampina(); } catch (x) { console.warn(x); er.textContent = x.code === 'permission-denied' ? 'Codul nu e bun. Mai uită-te o dată la el.' : 'Nu a mers. Verifică internetul și mai încearcă.'; } merge = false; } },
      h('h2', {}, titlu('Același planner', 'peste tot')), h('p', { class: 'sub' }, 'Scrie codul o singură dată pe fiecare dispozitiv. Fără cont și fără parolă.'), h('label', {}, 'Codul', c), er,
      h('div', { class: 'butoane' }, buton('Renunț', () => { inchide(); if (!S.inceput) intampina(); }), h('button', { type: 'submit', class: 'b tare' }, 'Leagă'))));
    c.focus();
  }
  const iesi = () => { stop(); deseneaza(); toast('Dezlegat. Datele au rămas aici.'); };
  const cardS = () => { const c = cont(); return !c && !posibil() ? '' : card('inima', titlu('Telefon', 'și PC'), c ? 'Același planner peste tot.' : 'Cu un cod, ce scrii pe telefon apare și pe PC.',
    c ? h('div', {}, h('p', { class: 'sub', id: 'sincT', role: 'status' }, mesaj || 'Mă leg…'), h('div', { class: 'butoane' }, buton('Sincronizează acum', () => { spune('Verific…'); T ? ruleaza() : laPornire(); }), buton('Arată codul', () => fereastra(h('div', { class: 'centru' }, h('h2', {}, titlu('Codul', 'nostru')), h('p', { style: 'font-size:1.25rem;letter-spacing:.06em;user-select:all' }, (c.cod || '').match(/.{1,4}/g)?.join('-') || ''), h('p', { class: 'sub' }, 'Cine are codul vede și poate schimba tot. Păstrează-l între voi.')))), buton('Dezleagă', () => intreaba('Dezleg dispozitivul acesta?', 'Datele rămân aici, dar ce scrii nu mai apare pe celelalte.', 'Da, dezleagă', iesi), 'pal')))
      : h('div', { class: 'butoane' }, buton('Am un cod', conecteaza, 'tare'))); };
  let tp = 0;
  const laPornire = () => { clearTimeout(tp); const c = cont(); if (!posibil() || !c || !c.cod || T) return; dinCod(c.cod).then(async x => { const { F, db } = await incarcaFB(); if (!T && cont()) porneste(norFB(F, db, x.camera, x.cheie), c); }).catch(e => { console.warn(e); spune('Fără internet. Trimit singur când revine.'); tp = setTimeout(laPornire, 20000); }); };
  addEventListener('online', () => T || laPornire());
  return { schimbat, porneste, stop, card: cardS, conecteaza, posibil, conectat: () => !!cont(), laPornire, ruleaza, stare: () => ({ mesaj, astept, lucrez, rev }) };
})();
