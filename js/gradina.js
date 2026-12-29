// Grădina: obiceiurile sunt plante, iar copacul crește din tot ce faci în planner.

const FLORI = ['Margaretă', 'Lalea', 'Lavandă', 'Mac', 'Floarea-soarelui', 'Clopoțel', 'Anemonă', 'Bujor'];
const vii = () => S.obiceiuri.filter(o => !o.arh);
const floareTip = o => o.fl != null ? o.fl : S.obiceiuri.indexOf(o) % 6;
// crește din ultimele 14 zile; o zi ratată o încetinește, nu o omoară
const stadiu = (o, k = azi()) => { let n = 0; for (let i = 0; i < 14; i++) if (o.zile[plus(k, -i)]) n++; return n ? n < 3 ? 1 : n < 5 ? 2 : n < 7 ? 3 : n < 10 ? 4 : 5 : 0; };
let culF = '';                       // dacă obiceiul are culoarea lui, desenul o folosește pe aceea
const cul = n => `style="fill:${culF || `var(--f${n + 1})`}"`, floricica = (t, c) => { culF = c; const g = `<svg viewBox="0 0 60 60" aria-hidden="true">${cap_floare(t, 30, t === 5 || t === 1 ? 32 : 30, 20)}</svg>`; culF = ''; return g; };
function cap_floare(t, x, y, r) {
  const jur = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} ${x} ${y})">${f}</g>`).join('');
  if (t === 0) return jur(11, `<ellipse cx="${x}" cy="${y - r * .68}" rx="${r * .2}" ry="${r * .42}" ${cul(0)} stroke="#00000030" stroke-width=".8"/>`) + `<circle cx="${x}" cy="${y}" r="${r * .32}" fill="#e8b33c"/>`;
  if (t === 1) return `<path d="M${x - r * .7} ${y - r * .7}q${r * .4} ${r * .1} ${r * .35} ${r * .5} ${r * .1}-${r * .8} ${r * .35}-${r * .95} ${r * .25} ${r * .15} ${r * .35} ${r * .95} ${0}-${r * .4} ${r * .35}-${r * .5} ${r * .3} ${r * 1.600}-${r * .7} ${r * 1.600}T${x - r * .7} ${y - r * .7}Z" ${cul(1)}/>`;
  if (t === 2) return Array.from({ length: 8 }, (_, i) => { const w = r * (.05 + i * .042), yy = y - r * .9 + i * r * .27; return `<circle cx="${x - w}" cy="${yy}" r="${r * .19}" ${cul(2)}/><circle cx="${x + w}" cy="${yy + r * .1}" r="${r * .19}" ${cul(2)} opacity=".8"/>`; }).join('');
  if (t === 3) return `<g ${cul(3)}><circle cx="${x - r * .36}" cy="${y - r * .1}" r="${r * .55}"/><circle cx="${x + r * .36}" cy="${y - r * .1}" r="${r * .55}"/><circle cx="${x}" cy="${y - r * .4}" r="${r * .52}" opacity=".85"/><circle cx="${x}" cy="${y + r * .25}" r="${r * .52}"/></g><circle cx="${x}" cy="${y - r * .05}" r="${r * .24}" fill="#33262a"/>`;
  if (t === 4) return jur(14, `<path d="M${x - r * .17} ${y - r * .4}L${x} ${y - r * 1.080}L${x + r * .17} ${y - r * .4}Z" ${cul(4)}/>`) + `<circle cx="${x}" cy="${y}" r="${r * .48}" fill="#6b4326"/><circle cx="${x}" cy="${y}" r="${r * .28}" fill="#8d5c34"/>`;
  if (t === 6) return jur(7, `<ellipse cx="${x}" cy="${y - r * .6}" rx="${r * .33}" ry="${r * .46}" ${cul(2)} stroke="#00000022" stroke-width=".8"/>`) + `<circle cx="${x}" cy="${y}" r="${r * .27}" fill="#ffc94a"/>`;
  if (t === 7) return jur(8, `<circle cx="${x}" cy="${y - r * .58}" r="${r * .42}" ${cul(1)}/>`) + jur(6, `<circle cx="${x}" cy="${y - r * .34}" r="${r * .33}" ${cul(1)} stroke="#ffffff70" stroke-width="1.2"/>`) + `<circle cx="${x}" cy="${y}" r="${r * .25}" ${cul(1)} stroke="#ffffff90" stroke-width="1.2"/>`;
  return [[-.55, .1], [.55, .15], [0, -.45]].map(([a, b]) => { const u = x + a * r, v = y + b * r; return `<path d="M${u - r * .3} ${v + r * .5}q${-r * .02}-${r * .75} ${r * .3}-${r * .8} ${r * .32} ${r * .05} ${r * .3} ${r * .8}l-${r * .15}-${r * .1}-${r * .15} ${r * .12}-${r * .15}-${r * .12}Z" ${cul(5)}/>`; }).join('');
}
function planta(o, k, ghiveci) {
  const st = stadiu(o, k), f = o.zile[k], t = floareTip(o), H = [6, 30, 46, 60, 72, 82][st], y = 126 - H, r = 11 + st * 2.200;
  culF = hexOb(o); let g = st ? `<path d="M50 128Q${46 + st} ${128 - H / 2} 50 ${y}" fill="none" class="tulp"/>` : '<ellipse cx="50" cy="127" rx="9" ry="3.500" class="sam"/>';
  for (let i = 0; i < Math.min(st + 1, 4) && st; i++) { const yy = 120 - i * (H / 4.600), s = i % 2 ? 1 : -1, w = 13 + st * 1.500 - i; g += `<path class="fr" d="M49 ${yy}q${s * w * .4}-${w * .9} ${s * w}-${w * .7} ${-s * 2} ${w * .8} ${-s * w} ${w * .7}Z"/>`; }
  if (f) g += (t === 1 || t === 5 ? cap_floare(t, 50, y + 3, r) : cap_floare(t, 50, y, r)) + (st > 4 ? cap_floare(t, 71, y + 26, r * .5) + `<path d="M50 ${y + 54}Q66 ${y + 48} 70 ${y + 34}" fill="none" class="tulp"/>` : '');
  else if (st > 1) g += `<ellipse cx="50" cy="${y}" rx="5.500" ry="8.500" ${cul(t)}/><path class="fr" d="M44 ${y + 2}q6 11 12 0l-2 9h-8Z"/>`;
  culF = ''; return `<svg viewBox="0 0 100 ${ghiveci ? 172 : 130}" aria-hidden="true"><g class="leg">${g}</g>${ghiveci ? '<path class="ghi" d="M27 126h46l-6 42H33Z"/><path class="ghi2" d="M23 122h54v11H23Z"/>' : ''}</svg>`;
}
function bifaObicei(o, k) { if (k > azi()) return; if (o.zile[k]) delete o.zile[k]; else o.zile[k] = true; salveaza(); if (k === azi() || (pag === 'azi' && k === zi)) ['e', 'a', 'm'].forEach(p => porneste(p + ':' + o.id)); if (o.zile[k]) VIU.infloreste([hexOb(o), '#ffe08a', '#ffffff'], 26); deseneaza(); }

/* Scena de pe pagina Azi: cerul merge după ora reală */
const fazaZi = () => { const o = acum().getHours(); return o < 5 || o >= 21 ? 'noapte' : o < 9 ? 'zori' : o < 17 ? 'zi' : 'amurg'; };
// varianta desenată simplu, când browserul nu poate 3D sau e oprit din Setări
function scenaVeche(fz, esteAzi) {
  const o = esteAzi ? acum().getHours() + acum().getMinutes() / 60 : 12, noapte = fz === 'noapte', ora = { noapte: 23, zori: 6.5, zi: 13, amurg: 19 }[fz];
  const p = noapte ? (((momAles ? ora : o) + 3) % 24) / 8 : ((momAles ? ora : o) - 5) / 16, x = 430 + p * 450, y = 150 - Math.sin(Math.PI * p) * 105;
  const stele = noapte || fz === 'amurg' ? Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 173) % 1000}" cy="${(i * 67) % 150}" r="${1 + i % 3 * .6}" opacity="${noapte ? .85 : .35}"/>`).join('') : '';
  const nori = noapte ? '' : [[180, 60, 1], [620, 44, .8], [840, 92, .6]].map(([a, b, s]) => `<g class="nor" transform="translate(${a} ${b}) scale(${s})"><ellipse rx="52" ry="13"/><ellipse cx="-14" cy="-10" rx="24" ry="15"/><ellipse cx="16" cy="-13" rx="28" ry="19"/></g>`).join('');
  return svg(`<svg viewBox="0 0 1000 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff">${stele}</g><circle class="halo" cx="${x}" cy="${y}" r="62"/><circle class="astru" cx="${x}" cy="${y}" r="30"/>${noapte ? `<circle class="umbraL" cx="${x + 12}" cy="${y - 7}" r="26"/>` : ''}${nori}<path class="d1" d="M0 212Q130 140 270 196T540 180T800 186T1000 160V320H0Z"/><path class="d2" d="M0 246Q180 196 380 238T740 222T1000 232V320H0Z"/><path class="d3" d="M0 286Q250 254 520 280T1000 270V320H0Z"/></svg>`, 'cer');
}

/* XP: se calculează mereu din date, deci bifat/debifat nu poate umfla nimic */
function xpSurse() {
  const z = Object.values(S.zile), s = (l, f) => l.reduce((a, x) => a + f(x), 0);
  return [['Obiceiuri', s(S.obiceiuri, o => Object.keys(o.zile).length * 10)], ['Lista zilei', s(z, x => (x.todo || []).filter(t => t.d).length * 5)], ['Apă și somn', s(z, x => ((x.apa || 0) >= S.apaTinta ? 5 : 0) + (x.somn ? 3 : 0))], ['Jurnal', s(z, x => ((x.jur || '').trim() ? 10 : 0) + (x.bune || []).filter(b => b.trim()).length * 2)],
    ['Obiective', s(S.obiective, o => o.pasi.filter(p => p.d).length * 20)], ['Cărți', s(S.carti, c => Math.floor(c.cit / 5) + (c.gata ? 50 : 0))], ['Mișcare', s(S.miscari, m => Math.floor((m.min || 0) / 2))], ['Pași', Object.values(S.pasi).filter(n => n >= S.corp.tintaPasi).length * 5], ['Casă', s(S.casa, t => t.facut.length * 8)], ['Răsfăț', s(z, x => Object.values(x.rit || {}).filter(Boolean).length * 5)], ['Scrisoarea', S.scrisoare.sigilata ? 30 : 0], ['Borcanul procrastinării', S.bilete.filter(b => b.gata).length * BIL_P], ['Noi doi', S.noi.iesiri.filter(x => x.gata).length * PCT_N.ies + Object.values(S.noi.gest).filter(g => g.gata).length * PCT_N.gest + S.noi.activ.length * PCT_N.act + Object.keys(S.noi.vorbe).length * PCT_N.vorba]];
}
const xp = () => xpSurse().reduce((a, x) => a + x[1], 0), prag = n => 30 * n * (n - 1);       // XP necesar ca să ajungi la nivelul n
const nivel = () => { const x = xp(); let n = 1; while (prag(n + 1) <= x) n++; return n; };
const NUME_NIV = [[1, 'Sămânță curajoasă'], [2, 'Lăstar'], [4, 'Puiet'], [6, 'Copăcel'], [9, 'Copac tânăr'], [13, 'Copac înflorit'], [18, 'Copac bătrân și înțelept']];
const numeNiv = n => NUME_NIV.filter(x => x[0] <= n).pop()[1];
const _copaci = {}, sezAcum = () => { const l = acum().getMonth(); return l < 2 || l === 11 ? 0 : l < 5 ? 1 : l < 8 ? 2 : 3; };
const copacul = (n, cls, k) => cu3() ? h('div', { class: cls }, vedere3(k, 'copac3', OB3.copac, { n: Math.min(n, 20), sez: sezAcum() }, 'Copacul tău, nivelul ' + n, true)) : svg(copac(n), cls);
function copac(n) {
  const lu = acum().getMonth(), sez = lu < 2 || lu === 11 ? 0 : lu < 5 ? 1 : lu < 8 ? 2 : 3, ch = Math.min(n, 20) + '-' + sez; if (_copaci[ch]) return _copaci[ch];
  let q = 11; const R = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, cr = [], fr = [], A = Math.min(7, 1 + Math.ceil(n / 2)), L0 = 30 + Math.min(n, 14) * 3.400;
  (function ram(x, y, u, l, w, d) { const X = x + Math.cos(u) * l, Y = y + Math.sin(u) * l, k = (R() - .5) * l * .35;
    cr.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + X) / 2 + k).toFixed(1)} ${((y + Y) / 2).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}" stroke-width="${w.toFixed(1)}"/>`);
    if (d <= 2) for (let i = 0; i < (A < 3 ? 2 : 3); i++) fr.push([X + (R() - .5) * 26, Y + (R() - .5) * 22, 4 + R() * 6]);
    if (d > 0) { const s = .32 + R() * .3; ram(X, Y, u - s, l * (.7 + R() * .14), w * .66, d - 1); ram(X, Y, u + s * (.8 + R() * .5), l * (.66 + R() * .16), w * .66, d - 1); } })(200, 292, -1.540, L0, 3 + Math.min(n, 14) * 1.350, A);
  const extra = (n >= 5 ? '<g transform="translate(136 236)"><path d="M0-34V0" class="sf"/><path d="M-7 0H7L9 18H-9Z" fill="#f4bf4f"/><circle cy="9" r="20" fill="#ffd978" opacity=".28"/></g>' : '') + (n >= 9 ? '<g transform="translate(262 214)"><path d="M-13-44V34M13-44V34" class="sf"/><path d="M-19 34h38v6h-38Z" fill="#9a6a3f"/></g>' : '') + (n >= 3 ? `<g transform="translate(${248} 285)"><path d="M0 0q9-13 19-5l8-3-5 8q-6 10-17 6Z" style="fill:var(--f6)"/><circle cx="19" cy="-3" r="1.300" fill="#111"/></g>` : '');
  const sus = Math.max(0, Math.min(200, Math.min(...fr.map(f => f[1])) - 24)), lat = Math.min(100, sus * .55);
  return _copaci[ch] = `<svg viewBox="${lat.toFixed(0)} ${sus.toFixed(0)} ${(400 - 2 * lat).toFixed(0)} ${(320 - sus).toFixed(0)}" role="img" aria-label="Copacul tău, nivelul ${n}"><ellipse cx="200" cy="298" rx="${(188 - lat).toFixed(0)}" ry="16" class="iarba"/><g class="lemn">${cr.join('')}</g><g class="sez${sez}">${fr.map(([x, y, r], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"${i % 3 ? '' : ' class="b"'}/>`).join('')}</g>${extra}</svg>`;
}
const SEZ = ['Iarna poartă flori albe', 'Primăvara înflorește', 'Vara e verde și des', 'Toamna se face de aramă'];
let saptOb = 0;                       // 0 = săptămâna asta, -1 = cea trecută
const alegeCul = (v, f) => h('div', { class: 'culori', role: 'group', 'aria-label': 'Culoarea' }, CULORI.map(([n, c], i) => h('button', { type: 'button', class: i === v ? 'on' : '', 'aria-pressed': String(i === v), onclick: () => f(i) }, h('i', { style: 'background:' + c }), h('small', {}, (i === v ? '✓ ' : '') + n))));
function dObicei(o) {
  const nm = h('input', { value: o ? o.n : '', maxlength: 60, placeholder: 'Zece pagini pe zi' }), zona = h('div', { class: 'dOb' }); let t = o ? floareTip(o) : vii().length % 8, c = o ? culOb(o) : CUL_TIP[vii().length % 8];
  const arata = () => zona.replaceChildren(h('div', { class: 'alegeFl' }, FLORI.map((f, i) => h('button', { type: 'button', class: i === t ? 'on' : '', 'aria-pressed': String(i === t), onclick: () => { t = i; arata(); } }, svg(floricica(i, CULORI[c][1])), h('small', {}, f)))), alegeCul(c, i => { c = i; arata(); })); arata();
  formular(o ? 'Planta' : 'Un obicei', o ? 'ta' : 'nou', [h('label', {}, 'Obiceiul', nm), zona, o && buton('Pune-o la odihnă', () => { inchide(); cuUndo('E la odihnă; zilele rămân', () => { o.arh = true; }); }, 'pal')], o ? 'Salvează' : 'Plantează', () => { if (!nm.value.trim()) return 'Scrie obiceiul, de exemplu „o plimbare”.'; if (o) Object.assign(o, { n: nm.value.trim(), fl: t, cul: c }); else S.obiceiuri.push({ id: id(), n: nm.value.trim(), zile: {}, fl: t, cul: c }); });
}
const STADII = ['Sămânță', 'Lăstar', 'Prinde putere', 'Boboc mare', 'Floare tânără', 'În plină floare'];
function pgGrad() {
  const n = nivel(), x = xp(), a = prag(n), b = prag(n + 1), k = azi(), l = plus(luniDin(k), saptOb * 7), lu = acum().getMonth(), sur = xpSurse().filter(s => s[1]).sort((p, q) => q[1] - p[1]), arh = S.obiceiuri.filter(o => o.arh), V = vii(), Z7 = Array.from({ length: 7 }, (_, i) => plus(l, i));
  const cate = q => V.filter(o => o.zile[q]).length, tot = Z7.reduce((s, q) => s + cate(q), 0), max = V.length * 7;
  return [cap('Obiceiurile', 'în floare', 'Bifezi, floarea se deschide. Cu cât te ții de el, cu atât crește.', buton('+ Obicei nou', () => dObicei(), 'tare')),
    V.length > 0 && h('section', { class: 'card saptOb' }, h('div', { class: 'navluna' }, iconBtn('st', 'Săptămâna trecută', () => { saptOb--; deseneaza(); }), h('b', {}, scurt(l) + ' – ' + scurt(Z7[6])), iconBtn('dr', 'Săptămâna viitoare', () => { if (saptOb < 0) saptOb++; deseneaza(); })), h('div', { class: 'zile7' }, Z7.map((q, i) => h('div', { class: (q === k ? 'azi' : '') + (V.length && cate(q) === V.length ? ' plin' : ''), style: `--p:${V.length ? cate(q) / V.length * 100 : 0}%` }, h('small', {}, ZS[i]), h('b', {}, data(q).getDate()), h('small', {}, q > k ? '·' : cate(q) + '/' + V.length)))), h('div', { class: 'ziP' }, h('small', {}, tot === 1 ? 'O bifă' : tot + ' bife'), bara(max ? tot / max * 100 : 0), h('small', {}, (max ? Math.round(tot / max * 100) : 0) + '%'))),
    h('div', { class: 'plante' }, V.map(o => { const on = o.zile[k], s7 = Z7.filter(q => o.zile[q]).length, s = serie(o); return h('section', { class: 'card planta' + (on ? ' on' : ''), style: '--hc:' + hexOb(o) }, h('header', {}, h('div', {}, h('h2', {}, o.n), h('p', { class: 'sub' }, (s ? '🔥 ' + zileTxt(s) + ' la rând · ' : '') + STADII[stadiu(o)])), iconBtn('creion', 'Schimbă ' + o.n, () => dObicei(o))), h('div', { class: 'vas' }, vas(o, k, 'm', 'fl3', true)), buton(on ? '✓ Înflorit azi' : 'Bifează azi', () => bifaObicei(o, k), on ? 'inflorit' : 'tare'),
      h('div', { class: 'sapte fl' }, Z7.map((q, i) => { const f = !!o.zile[q], c = h('button', { type: 'button', role: 'checkbox', 'aria-checked': String(f), 'aria-label': o.n + ', ' + frumos(q), class: f ? 'on' : '', onclick: () => bifaObicei(o, q) }, f ? svg(floricica(floareTip(o), hexOb(o))) : ''); c.disabled = q > k; return h('span', { class: q === k ? 'azi' : '' }, h('small', {}, ZS[i][0]), c); })), h('div', { class: 'ziP' }, h('small', {}, saptOb ? 'Atunci' : 'Săptămâna'), bara(s7 / 7 * 100), h('small', {}, s7 + '/7'))); }),
      h('section', { class: 'card gol' }, svg('<svg viewBox="0 0 100 96"><path class="ghi" d="M27 50h46l-6 42H33Z"/><path class="ghi2" d="M23 46h54v11H23Z"/><path class="tulp" fill="none" d="M50 46V20"/><path class="fr" d="M50 28q-18-2-16-18 16 0 16 18Zq18-2 16-18-16 0-16 18Z"/></svg>'), h('h2', {}, titlu('Plantează', 'ceva')), h('p', { class: 'sub' }, 'Mic și clar merge cel mai bine'), adauga('obicei', 'Un obicei nou', v => { const t = V.length % 8; S.obiceiuri.push({ id: id(), n: v, zile: {}, fl: t, cul: CUL_TIP[t] }); salveaza(); deseneaza(); }))),
    h('section', { class: 'card erou' }, copacul(n, 'copac', 'copac'), h('div', {}, h('small', {}, 'Copacul tău · nivelul ' + n), h('h2', {}, numeNiv(n)), h('p', { class: 'sub' }, SEZ[lu < 2 || lu === 11 ? 0 : lu < 5 ? 1 : lu < 8 ? 2 : 3] + '. Crește din tot ce bifezi în planner.'), bara((x - a) / (b - a) * 100), h('p', {}, h('b', {}, x + ' puncte'), ` · încă ${b - x} până la nivelul ${n + 1}`), h('div', { class: 'surse' }, sur.slice(0, 6).map(([t, v]) => h('span', {}, t + ' ', h('b', {}, v)))))),
    arh.length > 0 && card('floare', titlu('La', 'odihnă'), 'Punctele lor rămân în copac', arh.map(o => h('div', { class: 'rand' }, h('span', {}, o.n), buton('Replantează', () => { delete o.arh; salveaza(); deseneaza(); }))))].filter(Boolean);
}
