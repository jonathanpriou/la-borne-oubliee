'use strict';
/* Chapitre 4 immersif : les quatre énigmes, à jouer avec les mains (gratter, glisser, partager, comparer, suivre le soleil),
   plus la corde des semailles et la page de Léonie. Outils communs : ../moteur/outils.js */

const btnRow = (main, s, hintFn, lastLbl) => `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${main || ''}<button class="mbtn" onclick="${hintFn}()">${s.hint < 2 ? 'Un indice' : lastLbl || 'Fais-le pour moi'}</button></div>`;

/* =====================================================================
   Énigme 1 : la fouille. On gratte la terre éboulée sur la paroi, puis on remet
   chaque objet dans la couche de son époque. Le piège : la canette du terrier.
   ===================================================================== */
const COUCHES = [
  { id: 'auj', top: 22, h: 14, lab: 'la couche du haut, sous l’herbe' }, { id: 'ma', top: 36, h: 14, lab: 'la couche ocre' },
  { id: 'rome', top: 50, h: 17, lab: 'la couche rouge' }, { id: 'gaul', top: 67, h: 16, lab: 'la couche grise' }, { id: 'neo', top: 83, h: 17, lab: 'la couche noire, tout au fond' }];
const OBJETS = [
  { id: 'canette', nom: 'une canette', ans: 'auj' }, { id: 'carreau', nom: 'un carreau d’arbalète', ans: 'ma' },
  { id: 'piece', nom: 'une pièce romaine', ans: 'rome' }, { id: 'fibule', nom: 'une fibule de bronze', ans: 'gaul' },
  { id: 'silex', nom: 'une pointe de flèche en silex', ans: 'neo' }, { id: 'meule', nom: 'une meule à grain en pierre', ans: 'neo' }];
const cIdx = id => COUCHES.findIndex(c => c.id === id);
const E1 = { ph: 'gratter', place: {}, hint: 0, fb: null, solved: false };
function fouille() { Object.assign(E1, { ph: 'gratter', place: { canette: 'neo' }, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderFouille(); }
function objEl(o, terrier) { return `<div class="obj${terrier ? ' terrier' : ''}" data-o="${o.id}" role="img" aria-label="${o.nom}" title="${o.nom}" style="background-image:url(img/O-${o.id}.jpg)"></div>`; }
function renderFouille() {
  const s = E1, P = s.place;
  const zones = COUCHES.map(c => `<div class="couche" data-drop="${c.id}" aria-label="${c.lab}" style="top:${c.top}%;height:${c.h}%">${OBJETS.filter(o => P[o.id] === c.id).map(o => objEl(o, o.id === 'canette' && c.id === 'neo' && !s.solved)).join('')}</div>`).join('');
  const tag = P.canette === 'neo' && s.ph !== 'gratter' && !s.solved ? '<span class="tagter">trouvée ici, au fond du terrier</span>' : '';
  const desc = s.ph === 'gratter' ? 'L’averse de la nuit a fait couler de la terre sur la paroi de la tranchée. <b>Gratte-la avec la truelle</b> : fais glisser le doigt sur la paroi.'
    : 'Les étiquettes de Sami se sont envolées. <b>Glisse chaque objet de la bâche dans sa couche</b> (ou touche-le, puis touche la couche). Du plus récent en haut au plus ancien en bas… en principe.';
  const bache = s.ph === 'gratter' ? '' : `<div class="bache" data-drop="bache"><span>Sur la bâche :</span>${OBJETS.filter(o => !P[o.id]).map(o => objEl(o)).join('') || '<em>Tout est rangé dans la paroi.</em>'}</div>`;
  const btns = s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e1end()">Tirer le coin de papier →</button></div>'
    : s.ph === 'gratter' ? btnRow('', s, 'e1hint', 'Gratte pour moi') : btnRow('<button class="mbtn main" onclick="e1check()">Vérifier</button>', s, 'e1hint');
  const ar = s.solved ? 'Sami recolle ses étiquettes en sifflotant. Et là, sous la meule, dans la couche noire… un coin de papier tout neuf !'
    : s.ph === 'gratter' ? 'Doucement, avec la truelle. Un archéologue gratte, il ne creuse pas comme un chien.' : 'Plus c’est profond, plus c’est vieux… en principe. Et regarde bien ce trou rond qui descend jusqu’au fond.';
  modal(`<h3>La fouille</h3><p class="desc">${desc}</p><div class="paroi${s.solved ? ' done' : ''}" id="paroi"><img src="img/E1-TRANCHEE.jpg" alt="La paroi de la tranchée, cinq couches de terre">${zones}${tag}${s.ph === 'gratter' ? '<canvas id="terre"></canvas>' : ''}</div>${bache}${fb(s.fb)}${btns}${arch(ar)}`, 'wide');
  if (s.ph === 'gratter') gratter(); else if (!s.solved) document.querySelectorAll('.obj').forEach(el => grab(el, t => e1put(el.dataset.o, t.dataset.drop)));
}
/* la terre éboulée : un calque qu'on efface du doigt ; au-delà de 60 % dégagés, la paroi est propre */
function gratter() {
  const cv = $('#terre'), box = $('#paroi'); if (!cv) return; const im = box.querySelector('img'); if (!im.complete || !box.clientHeight) { im.onload = () => gratter(); return; } const W = box.clientWidth, H = box.clientHeight; cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); const y0 = H * .2;
  g.fillStyle = '#6E5034'; g.fillRect(0, y0, W, H - y0);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#5A4029', '#7E5E3E', '#4A3422', '#8A6A48'][i % 4]; g.globalAlpha = .55; g.beginPath(); g.arc(Math.random() * W, y0 + Math.random() * (H - y0), 2 + Math.random() * 6, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = '#5A4029'; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= W; x += 20) g.lineTo(x, y0 - 6 + Math.random() * 10); g.lineTo(W, y0 + 14); g.lineTo(0, y0 + 14); g.fill();
  g.globalCompositeOperation = 'destination-out'; cv.style.touchAction = 'none';
  let on = false, n = 0, last = 0; const R0 = Math.max(16, W * .05);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const rub = e => { const [x, y] = pos(e); g.beginPath(); g.arc(x, y, R0, 0, 7); g.fill(); if (Date.now() - last > 1400) { last = Date.now(); playSnd('gratter', .6); } if (++n % 12 === 0) test(); };
  const test = () => { const d = g.getImageData(0, y0, W, H - y0).data; let clear = 0, tot = 0; for (let i = 3; i < d.length; i += 4 * 97) { tot++; if (d[i] < 40) clear++; } if (clear / tot > .6) propre(); };
  cv.onpointerdown = e => { on = true; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} rub(e); };
  cv.onpointermove = e => { if (on) rub(e); };
  cv.onpointerup = cv.onpointercancel = () => { on = false; test(); };
}
function propre() { if (E1.ph !== 'gratter') return; E1.ph = 'ranger'; const cv = $('#terre'); if (cv) { cv.style.transition = 'opacity .8s'; cv.style.opacity = 0; } fx('shimmer');
  setTimeout(() => { E1.fb = { t: 'Les couches sont bien nettes… et il y a un terrier de lapin ! Tout au fond, coincée : une canette.', ok: true }; keepScroll(renderFouille); }, 850); }
function e1put(id, zone) { if (E1.solved) return; E1.place[id] = zone === 'bache' ? null : zone; E1.fb = null; fx('pick'); keepScroll(renderFouille); }
function e1check() {
  const P = E1.place, left = OBJETS.filter(o => !P[o.id]).length;
  if (left) { E1.fb = { t: 'Il reste ' + left + (left > 1 ? ' objets' : ' objet') + ' sur la bâche.' }; fx('deny'); return keepScroll(renderFouille); }
  if (OBJETS.every(o => P[o.id] === o.ans)) { E1.solved = true; E1.fb = { t: 'La canette en haut : c’est le lapin qui l’a fait descendre ! Le carreau d’arbalète au Moyen Âge, la pièce chez les Romains, la fibule chez les Gaulois. Et tout au fond, la pointe de flèche et la meule : ni métal ni écriture, c’est le Néolithique.', ok: true }; fx('unlock'); return keepScroll(renderFouille); }
  let t;
  if (cIdx(P.canette) >= cIdx('rome')) t = 'Les hommes du Néolithique buvaient-ils du soda ? Cette canette n’est pas à sa place : elle se déplace, elle aussi !';
  else if (cIdx(P.piece) > cIdx(P.fibule)) t = 'Les Gaulois avant Rome, enquêteur. Tu y étais !';
  else if (P.canette !== 'auj') t = 'Une canette, c’est d’aujourd’hui. Où se trouve la terre d’aujourd’hui ?';
  else if (P.silex !== 'neo' || P.meule !== 'neo') t = 'Une pointe de flèche taillée dans le silex, une meule en pierre… sans aucun métal : ce sont les objets les plus anciens de tous.';
  else if (P.fibule !== 'gaul') t = 'Cette fibule de bronze… tu l’as vue couler à la forge de Goban !';
  else { const bad = OBJETS.filter(o => P[o.id] !== o.ans).length; t = bad + (bad > 1 ? ' objets ne sont pas' : ' objet n’est pas') + ' dans la bonne couche. Deux objets peuvent partager la même époque.'; }
  E1.fb = { t }; fx('deny'); keepScroll(renderFouille);
}
function e1hint() { const s = E1;
  if (s.ph === 'gratter') { if (s.hint < 2) { s.fb = { t: 'Indice : appuie et fais glisser le doigt sur toute la paroi, comme pour effacer un tableau.', ok: true }; s.hint++; const m = $('.b3msg'); if (m) m.remove(); $('#paroi').insertAdjacentHTML('afterend', fb(s.fb)); return; } return propre(); }
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Remets les époques des chapitres précédents dans l’ordre : Rome, les Gaulois, puis encore avant.', 'Regarde le trou rond dans la paroi : un animal a creusé jusqu’au fond.'][s.hint], ok: true }; s.hint++; return keepScroll(renderFouille); }
  OBJETS.forEach(o => { s.place[o.id] = o.ans; }); e1check(); }
function e1end() { S.e1 = true; frag(1); note('Dans la couche la plus profonde, sous la meule à grain : le premier fragment. Sami n’en revient pas : du papier tout neuf dans une couche de cinq mille ans.', true);
  delete $('#genBox').dataset.lock; closeModal(); goRoom('fouille'); setTimeout(() => say('Regarde la gravure du soleil, sur la pierre : elle brille ! Touche-la.'), 900); }

/* =====================================================================
   Énigme 2 : les bâtons de comptage. On fait courir le doigt sur les encoches
   (une grande entaille compte tout son groupe de cinq), puis on partage la
   réserve entre les six maisons, une lune après l'autre.
   ===================================================================== */
const NB = 38;
const E2 = { ph: 'compter', marks: [], n: 0, st: 0, v: [0, 0, 0], rep: null, tas: false, pris: 0, hint: 0, fb: null, solved: false };
function batons() { Object.assign(E2, { ph: 'compter', marks: Array(NB).fill(false), n: 0, st: 0, v: [0, 0, 0], rep: null, tas: false, pris: 0, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderBatons(); }
function renderBatons() {
  const s = E2; let h = '<h3>Les bâtons de comptage</h3>';
  if (s.ph === 'compter') {
    const groups = [...Array(7)].filter((_, g) => s.marks.slice(g * 5, g * 5 + 5).every(Boolean)).length, seul = s.marks.filter(Boolean).length - groups * 5;
    h += `<p class="desc">Chaque encoche, c’est un panier de la réserve : farine et noisettes. <b>Fais courir le doigt sur les encoches</b> pour les compter. Une grande entaille compte tout son groupe de cinq.</p>
    <div class="baton" id="baton">${s.marks.map((m, i) => `<i class="${i % 5 === 4 ? 'g' : ''}${m ? ' on' : ''}" data-i="${i}"></i>`).join('')}</div>
    <p class="mains" aria-live="polite">${groups ? '✋'.repeat(groups) : ''}${seul ? ' <span>' + '|'.repeat(seul) + '</span>' : ''}${!groups && !seul ? '<em>Une main pour chaque groupe de cinq…</em>' : ''}</p>
    <div class="nombre"><span>Combien de paniers ?</span><button class="mbtn" onclick="e2n(-5)">−5</button><button class="mbtn" onclick="e2n(-1)">−1</button><b>${s.n}</b><button class="mbtn" onclick="e2n(1)">+1</button><button class="mbtn" onclick="e2n(5)">+5</button></div>
    ${fb(s.fb)}${btnRow('<button class="mbtn main" onclick="e2check()">Vérifier</button>', s, 'e2hint')}
    ${arch('Les entailles longues, c’est pour compter plus vite. Cinq par cinq, comme les doigts de la main !')}`;
  } else {
    const st = s.st, L = [
      { q: 'Chaque lune, chaque maison mange un panier. Pour les six maisons, il faut', u: 'paniers par lune.' },
      { q: 'Avec 38 paniers, le village peut manger pendant', u: 'lunes entières,' },
      { q: 'et il restera', u: 'paniers.' }];
    h += `<div class="reserve-decor"><img src="img/E2-RESERVE.jpg" alt="La réserve de Nella : des paniers de farine et de noisettes"><span class="tag38">38 paniers</span></div>
    <p class="desc">Ama : « La moisson, c’est dans <b>cinq lunes</b>. Est-ce que la réserve tiendra jusque-là ? » <b>Fais le calcul toi-même</b>, ligne après ligne.</p>
    <div class="calcul">${L.map((l, k) => k > st ? '' : `<div class="cl${k < st ? ' ok' : ''}"><span>${l.q}</span>${k < st ? `<b>${s.v[k]}</b>` : `<span class="nombre"><button class="mbtn" onclick="e2v(-1)" aria-label="moins un">−</button><b>${s.v[k]}</b><button class="mbtn" onclick="e2v(1)" aria-label="plus un">+</button></span>`}<span>${l.u}</span>${k < st ? '<i>✓</i>' : ''}</div>`).join('')}
    ${st === 3 ? `<div class="cl"><span>La moisson est dans cinq lunes. La réserve suffit-elle ?</span><span class="ouinon"><button class="mbtn${s.rep === 'oui' ? ' main' : ''}" onclick="e2rep('oui')">Oui</button><button class="mbtn${s.rep === 'non' ? ' main' : ''}" onclick="e2rep('non')">Non</button></span></div>` : ''}</div>
    ${s.tas ? `<div class="tas"><p>Le brouillon d’Ama : <b>mets de côté six paniers</b> pour chaque lune.</p><div class="reserve" aria-label="La réserve : ${NB - s.pris * 6} paniers">${[...Array(NB - s.pris * 6)].map(() => '<i></i>').join('')}</div>
      <div class="piles">${[...Array(s.pris)].map((_, k) => `<div class="pile6"><div>${'<i></i>'.repeat(6)}</div><span>lune ${k + 1}</span></div>`).join('')}</div>
      <div style="text-align:center"><button class="mbtn" onclick="e2tas()">Mettre six paniers de côté</button></div></div>` : ''}
    ${fb(s.fb)}
    ${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e2end()">Dénouer le fagot →</button></div>'
      : btnRow(st < 3 ? '<button class="mbtn main" onclick="e2calc()">Vérifier</button>' : '<button class="mbtn main" onclick="e2calc()">Vérifier</button>', s, 'e2hint')}
    ${arch(s.solved ? 'Six lunes, et deux paniers de reste. La moisson est dans cinq lunes : le village mangera jusque-là.' : ['Une maison, un panier. Six maisons…', 'Combien de fois peut-on prendre six paniers dans trente-huit ?', 'Ce qu’on a mangé en six lunes, ôté de ce qu’on avait…', 'Six lunes de vivres, cinq lunes d’attente…'][st])}`;
  }
  modal(h, 'wide'); if (s.ph === 'compter') compter();
}
function compter() { const b = $('#baton'); if (!b) return; b.style.touchAction = 'none'; let on = false, moved = false, first = null;
  const apply = (i, v) => { let ch = false; const ks = i % 5 === 4 ? [i - 4, i - 3, i - 2, i - 1, i] : [i]; ks.forEach(k => { if (E2.marks[k] !== v) { E2.marks[k] = v; ch = true; } }); if (ch) fx(i % 5 === 4 ? 'tap' : 'wheel'); };
  const paint = () => { b.querySelectorAll('i').forEach(el => el.classList.toggle('on', E2.marks[+el.dataset.i]));
    const groups = [...Array(7)].filter((_, g) => E2.marks.slice(g * 5, g * 5 + 5).every(Boolean)).length, seul = E2.marks.filter(Boolean).length - groups * 5; const m = $('.mains');
    if (m) m.innerHTML = (groups ? '✋'.repeat(groups) : '') + (seul ? ' <span>' + '|'.repeat(seul) + '</span>' : '') || '<em>Une main pour chaque groupe de cinq…</em>'; };
  const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('#baton i'); };
  b.onpointerdown = e => { e.preventDefault(); on = true; moved = false; first = at(e); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
  b.onpointermove = e => { if (!on) return; const el = at(e); if (!el || el === first && !moved) return; if (!moved) { moved = true; if (first) apply(+first.dataset.i, true); } apply(+el.dataset.i, true); paint(); };
  b.onpointerup = b.onpointercancel = () => { if (on && !moved && first) { const i = +first.dataset.i, cur = i % 5 === 4 ? E2.marks.slice(i - 4, i + 1).every(Boolean) : E2.marks[i]; apply(i, !cur); paint(); } on = false; first = null; };
}
function e2n(d) { E2.n = Math.max(0, Math.min(99, E2.n + d)); E2.fb = null; fx('wheel'); keepScroll(renderBatons); }
function e2check() { const n = E2.n;
  if (n === NB) { E2.ph = 'partager'; E2.hint = 0; E2.fb = { t: '38 paniers : sept groupes de cinq, et trois de plus. Maintenant, fais le calcul.', ok: true }; fx('unlock'); return keepScroll(renderBatons); }
  E2.fb = { t: n === 45 ? 'Les entailles longues comptent dans leur groupe, pas en plus !' : n === 0 ? 'Compte d’abord les encoches, puis règle le nombre.' : n + ' ? Recompte : combien de groupes de cinq, et combien d’encoches après le dernier groupe ?' }; fx('deny'); keepScroll(renderBatons); }
const BON2 = [6, 6, 2];
function e2v(d) { const s = E2; s.v[s.st] = Math.max(0, Math.min(50, s.v[s.st] + d)); s.fb = null; fx('wheel'); keepScroll(renderBatons); }
function e2rep(r) { E2.rep = r; E2.fb = null; fx('tap'); keepScroll(renderBatons); }
function e2calc() { const s = E2, k = s.st, v = s.v[k]; let t = null;
  if (k < 3 && v === BON2[k]) { s.st++; s.fb = { t: ['Six paniers par lune : un par maison.', 'Six lunes entières : 6 × 6 = 36 paniers. Une septième lune en demanderait 42 : trop !', '38 − 36 = 2 paniers de reste.'][k], ok: true }; fx('unlock'); return keepScroll(renderBatons); }
  if (k === 0) t = v === 1 ? 'Un panier, c’est pour une seule maison. Il y en a six !' : 'Une maison mange un panier par lune. Et il y a six maisons…';
  else if (k === 1) t = v > 6 ? v + ' lunes × 6 paniers = ' + v * 6 + ' : c’est plus que nos 38 paniers !' : v === 0 ? 'Combien de fois peut-on prendre six paniers dans la réserve ?' : v + ' lunes × 6 paniers = ' + v * 6 + '. Il en resterait ' + (NB - v * 6) + ' : assez pour une lune de plus !';
  else if (k === 2) t = 'En six lunes, on mange 6 × 6 paniers. Ôte-les des 38.';
  else { if (!s.rep) t = 'Réponds par oui ou par non.';
    else if (s.rep === 'oui') { s.solved = true; s.fb = { t: 'Six lunes de vivres pour cinq lunes d’attente : ça tient ! Ama : « On ne manquera pas de quoi manger. Mais on ne sème pas de la farine ! Il nous faut des graines. »', ok: true }; fx('unlock'); return keepScroll(renderBatons); }
    else t = 'La réserve tient six lunes, et la moisson arrive dans cinq. Laquelle arrive en premier ?'; }
  s.fb = { t }; fx('deny'); keepScroll(renderBatons); }
function e2tas() { const s = E2; if (NB - s.pris * 6 < 6) { s.fb = { t: 'Il ne reste que ' + (NB - s.pris * 6) + ' paniers : pas assez pour une lune de plus.' }; fx('deny'); return keepScroll(renderBatons); } s.pris++; s.fb = null; fx('pick'); keepScroll(renderBatons); }
function e2hint() { const s = E2;
  if (s.ph === 'compter') { if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Les entailles longues regroupent les encoches cinq par cinq : chaque main, c’est cinq paniers.', 'Sept mains de cinq, plus trois encoches seules : 7 × 5 + 3.'][s.hint], ok: true }; s.hint++; return keepScroll(renderBatons); } s.marks = Array(NB).fill(true); s.n = NB; return e2check(); }
  if (s.hint === 0) { s.fb = { t: 'Indice : ' + ['Une lune, six maisons, un panier chacune.', 'Pour chaque lune, il faut six paniers. Combien de fois peut-on prendre six dans trente-huit ?', 'Six lunes mangent 36 paniers. Il en reste 38 − 36.', 'Compare : la réserve tient six lunes, la moisson est dans cinq.'][s.st], ok: true }; s.hint++; return keepScroll(renderBatons); }
  if (s.hint === 1 && !s.tas) { s.tas = true; s.hint++; s.fb = { t: 'Indice : fais-le avec de vrais paniers, sur le brouillon d’Ama, juste en dessous.', ok: true }; return keepScroll(renderBatons); }
  s.v = BON2.slice(); s.st = 3; s.rep = 'oui'; e2calc(); }
function e2end() { S.e2 = true; frag(2); note('La réserve : 38 paniers de farine et de noisettes, de quoi nourrir le village 6 lunes. Ce sont les semences qui manquent. Dans le fagot, le deuxième fragment.', true);
  delete $('#genBox').dataset.lock; closeModal(); FLOW.SAUVE(); }

/* =====================================================================
   Énigme 3 : l'expérience des graines. Une comparaison à la fois, dans l'ordre :
   A, où tout a poussé, avec B, puis C, D, E, F. On touche la ligne qui change.
   ===================================================================== */
const CA = { graines: 'de Nella', terre: 'humide', endroit: 'près du feu' };
const CUPS4 = [
  { id: 'B', graines: 'de Nella', terre: 'sèche', endroit: 'près du feu', res: 'rien', ans: 'terre', lesson: 'B : sans eau, les graines ne germent pas.' },
  { id: 'C', graines: 'de Nella', terre: 'humide', endroit: 'dehors, nuits de gel', res: 'rien', ans: 'endroit', lesson: 'C : dans le froid, rien ne germe. Il faut de la chaleur.' },
  { id: 'D', graines: 'de Nella', terre: 'sous l’eau', endroit: 'près du feu', res: 'rien', ans: 'terre', lesson: 'D : noyées sous l’eau, les graines étouffent. Il leur faut de l’air.' },
  { id: 'E', graines: 'de Nella', terre: 'humide', endroit: 'près du feu, sous un pot retourné', res: 'germées, toutes pâles', ans: 'endroit', lesson: 'E : dans le noir, elles germent quand même. La lumière n’est pas nécessaire pour germer.' },
  { id: 'F', graines: 'de la fosse', terre: 'humide', endroit: 'près du feu', res: 'rien, de la moisissure', ans: 'graines', lesson: 'F : seules les graines changent. Celles de la fosse sont abîmées : elles ont moisi.' }];
const CAUSES4 = [
  { id: 'pierre', t: 'la colère de la pierre', why: 'Une colère qui ne touche que les graines de la fosse, et pas celles de Nella ?' },
  { id: 'froid', t: 'le froid de l’hiver', why: 'La fosse ne gèle pas, elle déborde. Et F était près du feu, comme A.' },
  { id: 'chevres', t: 'les chèvres', why: 'Kel a surveillé les coupelles toute la semaine : F a moisi toute seule, près du feu.' },
  { id: 'fosse', t: 'la fosse trop humide' }];
const BOWL4 = '<path d="M4 18 Q35 50 66 18 Z" fill="#8A5A34" stroke="#2A1A0E" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="35" cy="18" rx="31" ry="5" fill="#5A3A22" stroke="#2A1A0E" stroke-width="1.4"/>';
const TOP4 = {
  A: '<path d="M24 17 Q22 6 25 -4 M31 17 Q31 4 29 -8 M38 17 Q39 5 42 -5 M45 17 Q47 8 48 0" fill="none" stroke="#4E8A2E" stroke-width="2.6" stroke-linecap="round"/>',
  B: '<path d="M14 18 L22 16 L28 19 M40 16 L46 19 L54 17" fill="none" stroke="#C8A47A" stroke-width="1.4"/><ellipse cx="35" cy="18" rx="27" ry="3.4" fill="#9C7A55" opacity="0.8"/>',
  C: '<ellipse cx="35" cy="17.5" rx="28" ry="4" fill="#E9F2F7" stroke="#9BB6C6" stroke-width="1"/><path d="M18 16 l3 2 M30 15 l2 3 M44 16 l3 2" stroke="#9BB6C6" stroke-width="1"/>',
  D: '<ellipse cx="35" cy="17.5" rx="28" ry="4" fill="#6E9EC0" stroke="#3E6A8A" stroke-width="1"/><path d="M20 17 q4 -2 8 0 M38 18 q4 -2 8 0" fill="none" stroke="#DCEBF5" stroke-width="1"/>',
  E: '<path d="M25 17 Q23 7 26 -2 M32 17 Q32 5 30 -6 M39 17 Q40 6 43 -3" fill="none" stroke="#E8DDA8" stroke-width="2.6" stroke-linecap="round"/>',
  F: '<circle cx="25" cy="15" r="5" fill="#F4F4EC" stroke="#A8A898"/><circle cx="35" cy="14" r="6" fill="#F7F7F0" stroke="#A8A898"/><circle cx="45" cy="15" r="5" fill="#F4F4EC" stroke="#A8A898"/>' };
const cupSvg = (id, pot) => `<svg viewBox="0 -12 70 52" aria-hidden="true">${BOWL4}${pot ? '<path d="M6 19 Q8 -12 35 -12 Q62 -12 64 19 Z" fill="#3A2A1C" stroke="#120A04" stroke-width="1.6"/><ellipse cx="35" cy="-11" rx="9" ry="2.4" fill="#2A1C10"/>' : TOP4[id]}</svg>`;
const E3 = { k: 0, wrong: null, pot: true, cause: null, hint: 0, fb: null, solved: false };
function graines() { Object.assign(E3, { k: 0, wrong: null, pot: true, cause: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderGraines(); }
/* le banc de Nella, dessiné : six coupelles posées sur la planche, près du feu.
   A, le témoin, est cerclée d'or ; la coupelle qu'on compare avec elle brille. */
const BANC = { A: 18.2, B: 30.9, C: 43.5, D: 56.4, E: 69.1, F: 81.6 };
function banc(cur) { const s = E3, done = CUPS4.slice(0, s.k).map(x => x.id);
  return `<div class="banc"><div class="banc-in"><img src="img/E3-BANC.jpg" alt="Le banc de Nella : six coupelles posées près du feu">
  <img class="ouvert${s.pot ? '' : ' on'}" src="img/E3-E-OUVERT.jpg" alt="">
  ${Object.entries(BANC).map(([id, x]) => `<span class="anneau${id === 'A' ? ' temoin' : ''}${id === cur ? ' cur' : ''}${done.includes(id) ? ' fait' : ''}" style="left:${x}%"></span>`).join('')}
  ${Object.entries(BANC).map(([id, x]) => `<button class="etiq${id === 'A' || id === cur ? ' vue' : ''}${done.includes(id) ? ' fait' : ''}" style="left:${x}%" onclick="e3cup('${id}')" aria-label="Coupelle ${id}">${id}${done.includes(id) ? ' ✓' : ''}</button>`).join('')}
  ${cur === 'E' && s.pot ? '<button class="soulever" style="left:69.1%" onclick="e3cup(\'E\')" aria-label="Soulever le pot retourné"><span>Soulève le pot</span></button>' : ''}</div></div>`; }
function e3cup(id) { const s = E3, c = CUPS4[s.k];
  if (c && id === 'E' && c.id === 'E' && s.pot) { s.pot = false; s.fb = { t: 'Sous le pot, les graines ont germé quand même… mais toutes pâles.', ok: true }; fx('pick'); return keepScroll(renderGraines); }
  if (!c || id === 'A' || id === c.id) return;
  s.fb = { t: CUPS4.findIndex(x => x.id === id) < s.k ? 'Celle-là, on l’a déjà comparée avec A.' : 'Dans l’ordre, enquêteur : d’abord A avec ' + c.id + '.' }; fx('tap'); keepScroll(renderGraines); }
function renderGraines() {
  const s = E3, c = CUPS4[s.k]; let h = '<h3>L’expérience des graines</h3>';
  if (c && !s.solved) {
    h += `<p class="desc"><b>Comparaison ${s.k + 1} sur 5.</b> A, où tout a poussé, et ${c.id}. Une seule chose change : <b>touche la ligne qui est différente</b>.</p>
    ${banc(c.id)}
    <div class="lignes"><div class="ligne tete"><i></i><span>A · germées</span><span>${c.id} · ${c.id === 'E' && s.pot ? '?' : c.res}</span></div>${['graines', 'terre', 'endroit'].map(r => `<button class="ligne${s.wrong === r ? ' faux' : ''}" onclick="e3row('${r}')"><i>${r}</i><span>${CA[r]}</span><span>${c[r]}</span></button>`).join('')}</div>`;
  } else if (!s.solved) {
    h += `<p class="desc"><b>Les cinq comparaisons sont faites.</b> Alors, pourquoi les graines de la fosse ne lèvent-elles pas ?</p><div class="choix">${CAUSES4.map(x => `<button class="mbtn${s.cause === x.id ? ' main' : ''}" onclick="E3.cause='${x.id}';E3.fb=null;keepScroll(renderGraines)">${x.t}</button>`).join('')}</div>`;
  } else h += `<p class="desc"><b>La réponse : la fosse trop humide.</b> A et F ne diffèrent que par les graines. Celles de la fosse ont passé l’hiver dans l’eau de la source, qui déborde : trop humides, elles ont pourri, d’où la moisissure blanche. Les graines de Nella, gardées au sec dans ses pots, sont vivantes. Ni la pierre, ni le froid, ni les chèvres n’y sont pour rien.</p>`;
  h += `<div class="appris"><b>Ce qu’on a appris</b>${s.k ? '<ul>' + CUPS4.slice(0, s.k).map(x => `<li>${x.lesson}</li>`).join('') + '</ul>' : '<p>Rien encore : commence par comparer A et B.</p>'}</div>${fb(s.fb)}`;
  h += s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e3end()">Montrer les coupelles au village →</button></div>'
    : btnRow(!c ? '<button class="mbtn main" onclick="e3check()">Vérifier</button>' : '', s, 'e3hint', 'Montre-moi');
  h += arch(s.solved ? 'Une graine, ça se mesure. Une colère, non. Ama court déjà le dire à Brann.' : 'On ne change qu’une chose à la fois. Sinon, on ne sait plus de quoi on parle.');
  modal(h, 'wide');
}
function e3row(r) { const s = E3, c = CUPS4[s.k]; if (!c) return;
  if (c.id === 'E' && s.pot) { s.fb = { t: 'Soulève d’abord le pot retourné, pour voir ce qu’il cache.' }; fx('deny'); return keepScroll(renderGraines); }
  if (r === c.ans) { s.k++; s.wrong = null; s.fb = { t: c.lesson, ok: true }; if (!C.appris.includes(c.lesson)) { C.appris.push(c.lesson); bump('Noté dans ton carnet'); } fx('unlock'); return keepScroll(renderGraines); }
  s.wrong = r; s.fb = { t: 'Pour la ligne « ' + r + ' », A et ' + c.id + ' disent la même chose. Cherche la ligne qui est différente.' }; fx('deny'); keepScroll(renderGraines); }
function e3check() { const s = E3;
  if (!s.cause) { s.fb = { t: 'Choisis la cause du malheur parmi les quatre réponses.' }; fx('deny'); return keepScroll(renderGraines); }
  if (s.cause === 'fosse') { s.solved = true; s.fb = { t: 'Ama : « Ce n’est pas la pierre. C’est l’eau de la source. Les graines de ma mère sont vivantes ! »', ok: true }; fx('unlock'); return keepScroll(renderGraines); }
  s.fb = { t: CAUSES4.find(x => x.id === s.cause).why }; fx('deny'); keepScroll(renderGraines); }
function e3hint() { const s = E3;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Compare toujours avec la coupelle A, celle où tout a poussé : une seule ligne est différente.', 'Souviens-toi de ce qu’il y avait au fond de la fosse : de l’eau, et une odeur de moisi.'][s.hint], ok: true }; s.hint++; return keepScroll(renderGraines); }
  CUPS4.forEach(c => { if (!C.appris.includes(c.lesson)) C.appris.push(c.lesson); }); s.k = CUPS4.length; s.cause = 'fosse'; e3check(); }
function e3end() { S.e3 = true; note('Les graines de la fosse ont pourri dans l’humidité. Ce n’est pas la colère de la pierre.', true); delete $('#genBox').dataset.lock; closeModal(); FLOW.CONSEIL(); }

/* =====================================================================
   Énigme 4 : le calendrier de la pierre. Les huit dessins de la planche, un par un :
   on fait rouler le soleil sur l'horizon jusqu'à son repère. Puis les demi-tours,
   les deux dessins du milieu, et celui où les jours grandissent.
   ===================================================================== */
const REP = [15, 32.5, 50, 67.5, 85], SX = [50, 67.5, 85, 67.5, 50, 32.5, 15, 32.5];
const E4 = { ph: 'placer', i: 0, pos: [], x: 50, turns: [], mids: [], sow: null, hint: 0, fb: null, solved: false };
function calendrier() { Object.assign(E4, { ph: 'placer', i: 0, pos: [], x: 50, turns: [], mids: [], sow: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderCal(); }
function tileSvg(x) { const t = x / 100, cy = 44 - 32 * t * (1 - t) - 7, cx = x * .8;
  return `<svg viewBox="0 0 80 52" aria-hidden="true"><path d="M0 44 Q40 28 80 44" fill="none" stroke="#2A1A0E" stroke-width="1.6"/>${REP.map(r => { const u = r / 100; return `<path d="M${(r * .8).toFixed(1)} ${(44 - 32 * u * (1 - u) - 2.5).toFixed(1)} v5" stroke="#2A1A0E" stroke-width="1.3"/>`; }).join('')}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="none" stroke="#2A1A0E" stroke-width="1.5"/><path d="M${cx.toFixed(1)} ${(cy - 10).toFixed(1)} v4 M${(cx - 7).toFixed(1)} ${(cy - 7).toFixed(1)} l2.5 3 M${(cx + 7).toFixed(1)} ${(cy - 7).toFixed(1)} l-2.5 3" stroke="#2A1A0E" stroke-width="1.3"/></svg>`; }
function renderCal() {
  const s = E4;
  const desc = { placer: `Le lendemain, à l’aube. Ama a apporté la planche du père de Brann. <b>Dessin ${s.i + 1} sur 8</b> : regarde où se lève le soleil sur ce dessin, puis <b>touche le même repère rouge sur l’horizon</b> (ou fais-y glisser le soleil numéroté).`,
    tours: 'Suis le trait de 1 à 8. <b>Touche les deux soleils où le lever fait demi-tour.</b>', milieu: 'Le milieu entre les deux demi-tours, c’est plein est. <b>Touche sur la planche les deux dessins qui y tombent.</b>',
    jour: 'Entre le cœur de l’hiver et le cœur de l’été, les jours grandissent. <b>Lequel des deux dessins du milieu tombe à ce moment-là ?</b>' }[s.ph];
  const tiles = SX.map((x, i) => { const sel = (s.ph === 'milieu' && s.mids.includes(i)) || (s.ph === 'jour' && s.sow === i) || (s.solved && i === 4); const cap = s.ph === 'milieu' || s.ph === 'jour' || s.solved ? (i === 2 ? 'hiver' : i === 6 ? 'été' : '') : '';
    return `<button style="left:${(6.69 + 11.29 * i).toFixed(2)}%" class="tuile${sel ? ' sel' : ''}${s.ph === 'placer' && i === s.i ? ' cur' : ''}${s.ph === 'placer' && i > s.i ? ' cache' : ''}" onclick="e4tile(${i})" aria-label="Dessin ${i + 1}"><i>${i + 1}</i>${s.ph === 'placer' && i > s.i ? '' : tileSvg(x)}${cap ? `<em>${cap}</em>` : ''}</button>`; }).join('');
  const ys = []; const suns = s.pos.map((x, i) => { const k = s.pos.slice(0, i).filter(p => p === x).length; ys.push(48.6 - k * 18); const turn = s.turns.includes(i);
    return `<button class="soleil${turn ? ' tour' : ''}" style="left:${x}%;top:${48.6 - k * 18}%" onclick="e4sun(${i})" aria-label="Soleil du dessin ${i + 1}">${i + 1}</button>`; }).join('');
  const trail = s.pos.length === 8 ? `<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${s.pos.map((x, i) => x + ',' + ys[i]).join(' ')}" fill="none" stroke="#2A1A0E" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/></svg>` : '';
  const curSun = s.ph === 'placer' ? `<div class="soleil cur" id="curSun" style="left:${s.x}%;top:48.6%" aria-label="Le soleil du dessin ${s.i + 1}">${s.i + 1}</div>` : '';
  modal(`<h3>Le calendrier de la pierre</h3><p class="desc">${desc}</p><div class="planche bois"><img src="img/E4-PLANCHE.jpg" alt="La planche gravée du père de Brann">${tiles}</div>
  <div class="horizon" id="horizon"><img src="img/E4-HORIZON-C.jpg" alt="L’horizon à l’est du village"><div class="hligne"></div>${REP.map(r => `<span class="rep" style="left:${r}%"></span>`).join('')}<span class="nord">← nord</span><span class="sud">sud →</span>${s.ph !== 'placer' ? '<span class="est">plein est</span>' : ''}${trail}${suns}${curSun}</div>
  <p class="regle">La règle gravée sous la planche, traduite par Ama : <i>« On sème quand le soleil se lève juste entre ses deux demi-tours, quand les jours grandissent. »</i></p>
  ${fb(s.fb)}${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e4end()">Deux jours plus tard →</button></div>' : btnRow(s.ph === 'placer' ? '' : '<button class="mbtn main" onclick="e4check()">Vérifier</button>', s, 'e4hint')}
  ${arch(s.solved ? 'Le dessin 5 : le printemps ! La pierre écoute le soleil, et toi aussi.' : { placer: 'Le soleil ne se lève pas toujours au même endroit. Regarde bien chaque dessin.', tours: 'Le soleil aussi fait demi-tour, enquêteur. Suis le trait…', milieu: 'Le milieu, c’est plein est. Mais il y a deux soleils au milieu…', jour: 'Après le cœur de l’hiver, les jours grandissent jusqu’au cœur de l’été.' }[s.ph])}`, 'wide');
  if (s.ph === 'placer') rouler();
}
/* le soleil glisse le long de l'horizon ; lâché, il s'aimante au repère le plus proche */
function rouler() { const hz = $('#horizon'), sun = $('#curSun'); if (!hz || !sun) return; hz.style.touchAction = 'none'; let on = false;
  const px = e => { const r = hz.getBoundingClientRect(); return Math.max(5, Math.min(95, (e.clientX - r.left) / r.width * 100)); };
  hz.onpointerdown = e => { if (e.target.closest('.soleil:not(.cur)')) return; on = true; e.preventDefault(); try { hz.setPointerCapture(e.pointerId); } catch (_) {} E4.x = px(e); sun.style.left = E4.x + '%'; };
  hz.onpointermove = e => { if (!on) return; E4.x = px(e); sun.style.left = E4.x + '%'; };
  hz.ondragstart = e => e.preventDefault();
  hz.onpointerup = hz.onpointercancel = hz.onlostpointercapture = () => { if (!on) return; on = false; const x = REP.reduce((a, r) => Math.abs(r - E4.x) < Math.abs(a - E4.x) ? r : a, REP[0]); e4place(x); }; }
function e4place(x) { const s = E4, want = SX[s.i];
  if (x !== want) { s.x = x; s.fb = { t: 'Compare avec le dessin ' + (s.i + 1) + ' : le soleil s’y lève ' + (want > x ? 'plus à droite, vers le sud.' : 'plus à gauche, vers le nord.') }; fx('deny'); return keepScroll(renderCal); }
  s.pos.push(x); s.i++; s.x = 50; s.fb = null; fx('pick');
  if (s.i === 8) { s.ph = 'tours'; s.fb = { t: 'Les huit levers sont reportés. Suis le trait : le soleil va vers le sud… puis repart. Où fait-il demi-tour ?', ok: true }; fx('unlock'); }
  keepScroll(renderCal); }
function e4sun(i) { const s = E4; if (s.ph === 'tours') { s.turns = s.turns.includes(i) ? s.turns.filter(k => k !== i) : s.turns.concat(i).slice(-2); s.fb = null; fx('tap'); return keepScroll(renderCal); } if (s.ph === 'milieu' || s.ph === 'jour') e4tile(i); }
function e4tile(i) { const s = E4; if (s.solved) return;
  if (s.ph === 'milieu') { s.mids = s.mids.includes(i) ? s.mids.filter(k => k !== i) : s.mids.concat(i).slice(-2); s.fb = null; fx('tap'); return keepScroll(renderCal); }
  if (s.ph === 'jour') { s.sow = i; s.fb = null; fx('tap'); return keepScroll(renderCal); } }
function e4check() { const s = E4; let t = null;
  if (s.ph === 'tours') { const tt = s.turns.slice().sort((a, b) => a - b);
    if (tt.length < 2) t = 'Touche les deux soleils où le lever fait demi-tour.';
    else if (tt[0] === 2 && tt[1] === 6) { s.ph = 'milieu'; s.fb = { t: '3 et 7 ! Le 3, le plus au sud : le cœur de l’hiver. Le 7, le plus au nord : le cœur de l’été.', ok: true }; fx('unlock'); return keepScroll(renderCal); }
    else t = 'Un demi-tour, c’est là où le soleil s’arrête d’avancer et repart dans l’autre sens. Regarde les deux bouts du trait.'; }
  else if (s.ph === 'milieu') { const m = s.mids.slice().sort((a, b) => a - b);
    if (m.length < 2) t = 'Touche les deux dessins qui tombent pile au milieu, plein est.';
    else if (m.includes(2) || m.includes(6)) t = 'Ça, c’est un demi-tour, pas le milieu !';
    else if (m[0] === 0 && m[1] === 4) { s.ph = 'jour'; s.fb = { t: 'Le 1 et le 5, plein est. Mais on ne sème qu’une fois : lequel des deux ?', ok: true }; fx('unlock'); return keepScroll(renderCal); }
    else t = 'Le milieu, c’est le repère du centre, plein est. Quels soleils y sont posés ?'; }
  else { if (s.sow === null) t = 'Touche le dessin du jour des semailles : le 1 ou le 5.';
    else if (s.sow === 4) { s.solved = true; s.fb = { t: 'Ama : « Plein est, au printemps ! Ce matin, le soleil s’est levé juste à côté : encore deux jours. »', ok: true }; fx('unlock'); return keepScroll(renderCal); }
    else if (s.sow === 0) t = 'Semer quand les jours raccourcissent ? Le 1 vient avant l’hiver : les graines geleraient avant de lever.';
    else t = 'Choisis entre les deux dessins du milieu : le 1 et le 5.'; }
  s.fb = { t }; fx('deny'); keepScroll(renderCal); }
function e4hint() { const s = E4;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Le soleil aussi fait demi-tour, enquêteur. Cherche les deux endroits où il s’arrête et repart.', 'Deux dessins sont au milieu. Lequel vient après le cœur de l’hiver, quand les jours grandissent ?'][s.hint], ok: true }; s.hint++; return keepScroll(renderCal); }
  Object.assign(s, { ph: 'jour', i: 8, pos: SX.slice(), turns: [2, 6], mids: [0, 4], sow: 4 }); e4check(); }
function e4end() { S.e4 = true; note('On sème quand le soleil se lève plein est, au printemps, quand les jours grandissent : le dessin 5. Encore deux jours.', true); delete $('#genBox').dataset.lock; closeModal(); FLOW.SEMAILLES(); }

/* =====================================================================
   La corde des semailles : on tire avec tout le village, trois fois.
   ===================================================================== */
const E5 = { n: 0 };
function corde() { E5.n = 0; $('#genBox').dataset.lock = 1;
  modal(`<h3>Encore ! Ensemble !</h3><p class="desc">Tout le village tient les cordes. Toi aussi. <b>Fais glisser la corde vers le bas</b>, trois fois, avec eux.</p>
  <div class="dresse" id="dresse">${[1, 2, 3].map(k => `<img src="img/E5-DRESSE-${k}.jpg" class="${k === 1 ? 'on' : ''}" alt="${['La pierre couchée au bord de sa fosse, le village aux cordes', 'La pierre se soulève à moitié', 'La pierre est debout'][k - 1]}">`).join('')}
    <div class="effort" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="poignee" id="poignee" role="button" tabindex="0" aria-label="La corde : fais-la glisser vers le bas"><span>Tire !</span>↓</div></div>
  <p class="desc" id="cordeMsg" style="text-align:center">Prêt ? Tire !</p><div id="cordeFin"></div>`, 'wide');
  tirer(); }
/* une traction : le village tire avec toi, la scène tremble, la pierre monte d'un cran */
function traction() { if (E5.n >= 3) return; E5.n++; const d = $('#dresse'); if (!d) return;
  d.classList.remove('secoue'); void d.offsetWidth; d.classList.add('secoue');
  d.querySelectorAll('.effort i').forEach((x, k) => x.classList.toggle('on', k < E5.n));
  const f = [0, 0, 1, 2][E5.n]; d.querySelectorAll('img').forEach((im, k) => im.classList.toggle('on', k === f));
  $('#cordeMsg').textContent = ['', 'Encore ! La pierre bouge à peine…', 'Ensemble ! Elle se soulève !', 'Elle bascule dans sa fosse… et se redresse !'][E5.n];
  fx(E5.n === 3 ? 'unlock' : 'pick'); playSnd('corde', E5.n === 3 ? .9 : .5);
  if (E5.n === 3) { const p = $('#poignee'); if (p) p.remove(); $('#cordeFin').innerHTML = '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="cordeEnd()">Regarder la pierre debout →</button></div>'; } }
function tirer() { const p = $('#poignee'); if (!p) return; p.style.touchAction = 'none'; let y0 = null, tire = false;
  p.onpointerdown = e => { y0 = e.clientY; tire = false; e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (_) {} };
  p.onpointermove = e => { if (y0 === null) return; const d = Math.max(0, Math.min(80, e.clientY - y0)); p.style.transform = `translateY(${d}px)`; if (d >= 50 && !tire) { tire = true; traction(); } };
  p.onpointerup = p.onpointercancel = () => { if (y0 !== null && !tire) traction(); y0 = null; p.style.transform = ''; };
  p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); traction(); } }; }
function cordeEnd() { delete $('#genBox').dataset.lock; closeModal(); FLOW.DRESSEE(); }

/* =====================================================================
   La page de Léonie : les quatre fragments se recollent ; on touche les mots anglais.
   ===================================================================== */
function pageLeonie() { gotObj('page4', 'La page de Léonie', true); $('#genBox').dataset.lock = 1;
  modal(`<h3>La page de Léonie</h3><div class="recolle">${[1, 2, 3, 4].map(n => `<i style="animation-delay:${(n - 1) * .35}s">${fragSvg(n, true)}</i>`).join('')}</div>
  <div class="leonie">14 septembre 1868.<br>${english('The old man showed me his wooden board. Every morning, he watches where the sun rises, and sometimes he draws it on his board. He says the stone listens to the sun.')}<br>Son fils l’écoutait à peine. Je n’ai pas pu rester jusqu’au jour où ils dresseront la pierre. J’ai seulement noté où le soleil se levait, au cas où quelqu’un l’oublierait.<span class="sig">— Léonie</span></div>
  <p class="desc"><i>Touche un mot anglais pour le traduire.</i></p>${arch('Le vieil homme à la planche… c’était le père de Brann ! Et ce fils qui écoutait à peine, c’est Brann, tout jeune. Léonie était passée avant nous.')}
  <div style="text-align:center;margin-top:10px"><button class="mbtn main" onclick="pageEnd()">Et là, sur la fenêtre… →</button></div>`, 'wide');
  note('La page de Léonie, 14 septembre 1868 : un vieil homme à la planche de bois. C’était le père de Brann, et le fils qui l’écoutait à peine, Brann tout jeune.', true); }
function pageEnd() { delete $('#genBox').dataset.lock; closeModal(); FLOW.BILLET(); }
