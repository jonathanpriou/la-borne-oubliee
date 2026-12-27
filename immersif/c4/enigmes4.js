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
   Énigme 2 : les bâtons de comptage. Étape 1 : compter les encoches du bâton
   (une grande entaille compte tout son groupe de cinq). Étape 2 : combien de
   paniers pour une lune, puis distribuer la réserve aux six maisons, lune après
   lune, et comparer avec la moisson.
   ===================================================================== */
const NB = 38;
const E2 = {};
function batons() { Object.assign(E2, { ph: 'compter', marks: Array(NB).fill(false), n: 0, q: 0, qok: false, lunes: 0, fini: false, rep: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderBatons(); }
const etapes4 = l => { const c = l.findIndex(([, f]) => !f); return `<ol class="etapes">${l.map(([t, f], i) => `<li${f ? ' class="fait"' : i === c ? ' class="cur"' : ''}>${t}</li>`).join('')}</ol>`; };
const savoir = (t, x) => `<div class="savoir"><b>${t}</b>${x}</div>`;
const panier = n => '<img src="img/I-PANIER.jpg" alt="">'.repeat(n);
function renderBatons() {
  const s = E2; let h = '<h3>Les bâtons de comptage</h3>';
  if (s.ph === 'compter') {
    const groups = [...Array(7)].filter((_, g) => s.marks.slice(g * 5, g * 5 + 5).every(Boolean)).length, seul = s.marks.filter(Boolean).length - groups * 5;
    h += `<p class="stepno">Étape 1 sur 2 · Compter les paniers</p>
    ${savoir('À quoi sert un bâton de comptage ?', 'Bien avant l’écriture, on comptait avec des encoches. Chaque fois qu’il rangeait un panier dans la réserve, le grand-père d’Ama faisait une encoche dans le bois. Tous les cinq paniers, il faisait une encoche plus longue : comme une main de cinq doigts.')}
    ${etapes4([['Fais glisser le doigt le long du bâton : chaque encoche touchée devient rouge.', s.marks.every(Boolean)], ['Compte les mains (les groupes de cinq), puis les encoches seules.', s.n > 0], ['Règle le nombre de paniers, puis appuie sur <b>Vérifier</b>.', false]])}
    <div class="baton" id="baton">${s.marks.map((m, i) => `<i class="${i % 5 === 4 ? 'g' : ''}${m ? ' on' : ''}" data-i="${i}"></i>`).join('')}</div>
    <p class="mains" aria-live="polite">${groups ? '✋'.repeat(groups) : ''}${seul ? ' <span>' + '|'.repeat(seul) + '</span>' : ''}${!groups && !seul ? '<em>Une main pour chaque groupe de cinq…</em>' : ''}</p>
    <div class="nombre"><span>Combien de paniers ?</span><button class="mbtn" onclick="e2n(-5)">−5</button><button class="mbtn" onclick="e2n(-1)">−1</button><b>${s.n}</b><button class="mbtn" onclick="e2n(1)">+1</button><button class="mbtn" onclick="e2n(5)">+5</button></div>
    ${fb(s.fb)}${btnRow('<button class="mbtn main" onclick="e2check()">Vérifier</button>', s, 'e2hint')}
    ${arch(groups || seul ? `${groups} main${groups > 1 ? 's' : ''} de cinq${seul ? ` et ${seul} encoche${seul > 1 ? 's' : ''}` : ''} : ${groups} × 5${seul ? ' + ' + seul : ''}.${s.marks.every(Boolean) ? '' : ' Continue jusqu’au bout du bâton !'}` : 'Les entailles longues, c’est pour compter plus vite. Cinq par cinq, comme les doigts de la main !')}`;
  } else {
    const reste = NB - s.lunes * 6;
    h += `<p class="stepno">Étape 2 sur 2 · Partager la réserve</p>
    <p class="desc">Ama : « La moisson, c’est dans <b>cinq lunes</b>. Est-ce que nos 38 paniers tiendront jusque-là ? » Chaque lune, <b>chaque maison mange un panier</b>, et il y a <b>six maisons</b>.</p>
    ${etapes4([['Compter les paniers : il y en a 38.', true], ['Combien de paniers faut-il pour nourrir le village pendant une lune ?', s.qok], ['Appuie sur <b>Distribuer une lune</b> : un panier part dans chaque maison. Recommence tant qu’il reste assez de paniers.', s.fini], ['Compare avec la moisson, puis réponds.', s.solved]])}`;
    if (!s.qok) h += `<div class="cl"><span>Pour une lune, il faut</span><span class="nombre"><button class="mbtn" onclick="e2q(-1)" aria-label="moins un">−</button><b>${s.q}</b><button class="mbtn" onclick="e2q(1)" aria-label="plus un">+</button></span><span>paniers.</span></div>`;
    else {
      h += `<div class="maisons">${[...Array(6)].map((_, k) => `<div class="mai"><img src="img/I-MAISON.jpg" alt="Maison ${k + 1}"><div class="pn">${panier(s.lunes)}</div></div>`).join('')}</div>
      <div class="lunes"><span>Lunes nourries :</span>${[...Array(7)].map((_, k) => `<i class="${k < s.lunes ? 'on' : ''}">${k + 1}</i>`).join('')}</div>
      <p class="resl">Dans la réserve : <b>${reste} panier${reste > 1 ? 's' : ''}</b>${s.fini ? ', pas assez pour une lune de plus.' : ''}</p><div class="res" aria-label="La réserve : ${reste} paniers">${panier(reste)}</div>`;
      if (!s.fini) h += `<div style="text-align:center;margin:8px 0"><button class="mbtn main" onclick="e2dist()">Distribuer une lune (6 paniers)</button></div>`;
      else h += `<div class="recap">38 paniers = 6 lunes × 6 paniers + 2 paniers de reste</div>
      <div class="frise"><span>Nos vivres</span>${'<span class="c v"></span>'.repeat(6)}<span></span><span>La moisson arrive</span>${'<span class="c m"></span>'.repeat(5)}<span class="ble">🌾</span><span></span></div>
      <div class="cl"><span>La réserve tiendra-t-elle jusqu’à la moisson ?</span><span class="ouinon"><button class="mbtn${s.rep === 'oui' ? ' main' : ''}" onclick="e2rep('oui')">Oui</button><button class="mbtn${s.rep === 'non' ? ' main' : ''}" onclick="e2rep('non')">Non</button></span></div>`;
    }
    const main = s.solved ? '' : !s.qok ? '<button class="mbtn main" onclick="e2qok()">Vérifier</button>' : s.fini ? '<button class="mbtn main" onclick="e2fin()">Vérifier</button>' : '';
    h += fb(s.fb) + (s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e2end()">Dénouer le fagot →</button></div>' : btnRow(main, s, 'e2hint'));
    h += arch(s.solved ? 'Six lunes de vivres, et la moisson dans cinq : le village mangera jusque-là.' : !s.qok ? 'Une maison, un panier. Six maisons…' : !s.fini ? (s.lunes ? `${s.lunes} lune${s.lunes > 1 ? 's' : ''} : ${s.lunes} × 6 = ${s.lunes * 6} paniers mangés. 38 − ${s.lunes * 6} = ${reste} dans la réserve.` : 'Une lune, six paniers : un pour chaque maison.') : 'Compare les deux bandes : laquelle est la plus longue ?');
  }
  modal(h, 'wide'); if (s.ph === 'compter') compter();
}
function compter() { const b = $('#baton'); if (!b) return; b.style.touchAction = 'none'; let on = false, moved = false, first = null;
  const apply = (i, v) => { let ch = false; const ks = i % 5 === 4 ? [i - 4, i - 3, i - 2, i - 1, i] : [i]; ks.forEach(k => { if (E2.marks[k] !== v) { E2.marks[k] = v; ch = true; } }); if (ch) fx(i % 5 === 4 ? 'tap' : 'wheel'); };
  const paint = () => { b.querySelectorAll('i').forEach(el => el.classList.toggle('on', E2.marks[+el.dataset.i]));
    const groups = [...Array(7)].filter((_, g) => E2.marks.slice(g * 5, g * 5 + 5).every(Boolean)).length, seul = E2.marks.filter(Boolean).length - groups * 5; const m = $('.mains');
    if (m) m.innerHTML = (groups ? '✋'.repeat(groups) : '') + (seul ? ' <span>' + '|'.repeat(seul) + '</span>' : '') || '<em>Une main pour chaque groupe de cinq…</em>';
    const a = $('.arch span'); if (a) a.textContent = groups || seul ? `${groups} main${groups > 1 ? 's' : ''} de cinq${seul ? ` et ${seul} encoche${seul > 1 ? 's' : ''}` : ''} : ${groups} × 5${seul ? ' + ' + seul : ''}.${E2.marks.every(Boolean) ? '' : ' Continue jusqu’au bout du bâton !'}` : ''; };
  const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('#baton i'); };
  b.onpointerdown = e => { e.preventDefault(); on = true; moved = false; first = at(e); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
  b.onpointermove = e => { if (!on) return; const el = at(e); if (!el || el === first && !moved) return; if (!moved) { moved = true; if (first) apply(+first.dataset.i, true); } apply(+el.dataset.i, true); paint(); };
  b.onpointerup = b.onpointercancel = () => { if (on && !moved && first) { const i = +first.dataset.i, cur = i % 5 === 4 ? E2.marks.slice(i - 4, i + 1).every(Boolean) : E2.marks[i]; apply(i, !cur); paint(); } on = false; first = null; };
}
function e2n(d) { E2.n = Math.max(0, Math.min(99, E2.n + d)); E2.fb = null; fx('wheel'); keepScroll(renderBatons); }
function e2check() { const n = E2.n;
  if (n === NB) { E2.ph = 'partager'; E2.hint = 0; E2.fb = { t: '38 paniers : sept groupes de cinq, et trois de plus. Maintenant, partageons la réserve.', ok: true }; fx('unlock'); return keepScroll(renderBatons); }
  E2.fb = { t: n === 45 ? 'Les entailles longues comptent dans leur groupe, pas en plus !' : n === 0 ? 'Compte d’abord les encoches, puis règle le nombre.' : n + ' ? Recompte : combien de groupes de cinq, et combien d’encoches après le dernier groupe ?' }; fx('deny'); keepScroll(renderBatons); }
function e2q(d) { E2.q = Math.max(0, Math.min(20, E2.q + d)); E2.fb = null; fx('wheel'); keepScroll(renderBatons); }
function e2qok() { const s = E2;
  if (s.q === 6) { s.qok = true; s.hint = 0; s.fb = { t: 'Six paniers par lune : un pour chaque maison. Distribue la réserve, lune après lune.', ok: true }; fx('unlock'); return keepScroll(renderBatons); }
  s.fb = { t: s.q === 1 ? 'Un panier, c’est pour une seule maison. Il y en a six !' : s.q === 38 ? '38, c’est toute la réserve ! On cherche ce qu’on mange en une seule lune.' : 'Chaque maison mange un panier par lune. Combien de maisons y a-t-il ?' }; fx('deny'); keepScroll(renderBatons); }
function e2dist() { const s = E2;
  if (NB - s.lunes * 6 < 6) { s.fini = true; s.fb = { t: 'Il ne reste que ' + (NB - s.lunes * 6) + ' paniers : pas assez pour nourrir les six maisons une lune de plus.' }; fx('deny'); return keepScroll(renderBatons); }
  s.lunes++; s.fb = null; fx('pick'); keepScroll(renderBatons); }
function e2rep(r) { E2.rep = r; E2.fb = null; fx('tap'); keepScroll(renderBatons); }
function e2fin() { const s = E2;
  if (!s.rep) { s.fb = { t: 'Réponds par oui ou par non.' }; fx('deny'); return keepScroll(renderBatons); }
  if (s.rep === 'oui') { s.solved = true; s.fb = { t: 'Six lunes de vivres pour cinq lunes d’attente : ça tient ! Ama : « On ne manquera pas de quoi manger. Mais on ne sème pas de la farine ! Il nous faut des graines. »', ok: true }; fx('unlock'); return keepScroll(renderBatons); }
  s.fb = { t: 'La réserve tient six lunes, et la moisson arrive dans cinq. Laquelle arrive en premier ?' }; fx('deny'); keepScroll(renderBatons); }
function e2hint() { const s = E2;
  if (s.ph === 'compter') { if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Les entailles longues regroupent les encoches cinq par cinq : chaque main, c’est cinq paniers.', 'Sept mains de cinq, plus trois encoches seules : 7 × 5 + 3.'][s.hint], ok: true }; s.hint++; return keepScroll(renderBatons); } s.marks = Array(NB).fill(true); s.n = NB; return e2check(); }
  if (!s.qok) { if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Une lune, six maisons, un panier chacune.', '1 + 1 + 1 + 1 + 1 + 1…'][s.hint], ok: true }; s.hint++; return keepScroll(renderBatons); } s.q = 6; return e2qok(); }
  if (!s.fini) { s.fb = { t: 'Indice : appuie sur « Distribuer une lune » jusqu’à ce que la réserve soit presque vide.', ok: true }; return keepScroll(renderBatons); }
  if (s.hint < 1) { s.fb = { t: 'Indice : la bande des vivres est plus longue que celle de l’attente.', ok: true }; s.hint = 1; return keepScroll(renderBatons); }
  s.rep = 'oui'; e2fin(); }
function e2end() { S.e2 = true; frag(2); note('La réserve : 38 paniers de farine et de noisettes, de quoi nourrir le village 6 lunes. Ce sont les semences qui manquent. Dans le fagot, le deuxième fragment.', true);
  delete $('#genBox').dataset.lock; closeModal(); FLOW.SAUVE(); }

/* =====================================================================
   Énigme 3 : pourquoi les graines sont-elles mortes ? Une démarche scientifique.
   Étape 1 : chaque coupelle ne change qu'une chose par rapport à A ; on la glisse
   sur ce qu'elle nous apprend. Étape 2 : on teste les hypothèses du village. Pour
   chacune, le jeu montre la coupelle qui la teste et pose une question simple
   (oui ou non) ; puis l'enfant conclut.
   ===================================================================== */
const CUPS4 = [
  { id: 'B', cond: 'terre sèche', res: 'rien', ans: 'eau', lesson: 'B : sans eau, les graines ne germent pas.' },
  { id: 'C', cond: 'dehors, nuits de gel', res: 'rien', ans: 'chaleur', lesson: 'C : dans le froid, rien ne germe. Il faut de la chaleur.' },
  { id: 'D', cond: 'noyées sous l’eau', res: 'rien', ans: 'air', lesson: 'D : noyées sous l’eau, les graines étouffent. Il leur faut de l’air.' },
  { id: 'E', cond: 'sous un pot retourné, dans le noir', res: 'germées, toutes pâles', ans: 'lumiere', lesson: 'E : dans le noir, elles germent quand même. La lumière n’est pas nécessaire pour germer.' }];
const BESOINS = [['eau', 'Il faut de l’eau'], ['chaleur', 'Il faut de la chaleur'], ['air', 'Il faut de l’air'], ['lumiere', 'Pas besoin de lumière pour germer']];
const HYP4 = [
  { id: 'pierre', t: 'La colère de la pierre', img: 'S4-PIERRE', c: 'A', preuve: 'graines de Nella, terre humide, près du feu',
    q: 'Si la pierre était en colère, plus rien ne pousserait au village. Les graines de Nella ont-elles poussé ?', rep: 'oui', v: 'ecartee',
    why: 'Les graines de Nella ont poussé : la pierre n’empêche rien de pousser. Hypothèse écartée.',
    non: 'Regarde la coupelle A : les graines de Nella ont-elles germé ?' },
  { id: 'froid', t: 'Le froid de l’hiver', img: 'S4-FROID', c: 'F', preuve: 'graines de la fosse, gardées au chaud près du feu',
    q: 'Les graines de la fosse ont été gardées bien au chaud. Ont-elles poussé ?', rep: 'non', v: 'ecartee',
    why: 'Même au chaud, les graines de la fosse n’ont pas poussé : ce n’est pas le froid. Hypothèse écartée.',
    non: 'Regarde la coupelle F : on y voit de la moisissure, mais aucune pousse.' },
  { id: 'chevres', t: 'Les chèvres de Kel', img: 'S4-CHEVRES', c: 'F', preuve: 'graines de la fosse, surveillées par Kel jour et nuit',
    q: 'Aucune chèvre n’a approché la coupelle F. Les graines de la fosse ont-elles poussé ?', rep: 'non', v: 'ecartee',
    why: 'Sans chèvre, les graines de la fosse n’ont toujours pas poussé : ce ne sont pas les chèvres. Hypothèse écartée.',
    non: 'Regarde la coupelle F : on y voit de la moisissure, mais aucune pousse.' },
  { id: 'eau', t: 'L’eau de la fosse', img: 'S4-EAU', c: 'D', preuve: 'graines de Nella, noyées sous l’eau',
    q: 'La fosse est pleine de l’eau de la source. Les graines noyées de la coupelle D ont-elles poussé ?', rep: 'non', v: 'confirmee',
    why: 'Noyées, les graines ne germent pas : elles pourrissent. Comme au fond de la fosse. Hypothèse confirmée !',
    non: 'Regarde la coupelle D : les graines noyées ont-elles germé ?' }];
const CONCL4 = [['pierre', 'La pierre est en colère'], ['eau', 'L’eau de la source les a fait pourrir'], ['chevres', 'Les chèvres les ont abîmées']];
const E3 = {};
function graines() { Object.assign(E3, { step: 1, pot: true, bes: {}, hyp: {}, concl: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderGraines(); }
const BANC = { A: 18.2, B: 30.9, C: 43.5, D: 56.4, E: 69.1, F: 81.6 };
const SOUS4 = { A: 'témoin', F: 'fosse' };
function banc() { const s = E3;
  return `<div class="banc"><div class="banc-in"><img src="img/E3-BANC.jpg" alt="Le banc de Nella : six coupelles posées près du feu">
  <img class="ouvert${s.pot ? '' : ' on'}" src="img/E3-E-OUVERT.jpg" alt="">
  ${Object.entries(BANC).map(([id, x]) => `<span class="etiq vue" style="left:${x}%">${id}</span>${SOUS4[id] ? `<span class="sous4" style="left:${x}%">${SOUS4[id]}</span>` : ''}`).join('')}
  ${s.step === 1 && s.pot ? '<button class="soulever" style="left:69.1%" onclick="e3pot()" aria-label="Soulever le pot retourné"><span>Soulève le pot</span></button>' : ''}</div></div>`; }
const chip4 = (id, txt, used) => `<span class="chip4${used ? ' used' : ''}" data-c="${id}"><b>${id}</b> ${txt}</span>`;
function renderGraines() {
  const s = E3; let h = '<h3>Pourquoi les graines sont-elles mortes ?</h3>';
  if (s.step === 1) {
    const placed = Object.keys(s.bes);
    h += `<p class="stepno">Étape 1 sur 2 · Ce dont une graine a besoin</p>
    <p class="desc">Une semaine plus tard. Dans la coupelle <b>A</b>, tout a poussé : graines de Nella, terre humide, près du feu. Chaque autre coupelle change <b>une seule chose</b> par rapport à A.</p>
    ${etapes4([['Compare chaque coupelle avec A : qu’est-ce qui change ? A-t-elle poussé ?', placed.length > 0], ['Fais glisser chaque coupelle sur ce qu’elle nous apprend (ou touche-la, puis touche la case).', placed.length === 4]])}
    ${banc()}
    <div class="chips4">${CUPS4.filter(c => !s.bes[c.id]).map(c => chip4(c.id, `${c.cond} → ${c.id === 'E' && s.pot ? '?' : c.res}`)).join('') || '<em>Toutes les coupelles sont rangées.</em>'}</div>${CUPS4.every(c => s.bes[c.id]) ? '<p class="note4"><b>A</b> : la coupelle de comparaison. Toutes les autres changent une seule chose par rapport à elle.<br><b>F</b> : les graines de la fosse. On s’en servira à l’étape 2.</p>' : ''}
    <div class="drop4">${BESOINS.map(([k, t]) => { const c = CUPS4.find(x => s.bes[x.id] === k); return `<div class="dz4${c ? ' ok' : ''}" data-drop="${k}"><b>${t}</b>${c ? chip4(c.id, `${c.cond} → ${c.res}`) : ''}</div>`; }).join('')}</div>
    <div class="appris"><b>Ce qu’on a appris</b>${placed.length ? '<ul>' + CUPS4.filter(c => s.bes[c.id]).map(c => `<li>${c.lesson}</li>`).join('') + '</ul>' : '<p>Rien encore : commence par comparer A et B.</p>'}</div>
    ${fb(s.fb)}${placed.length === 4 ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="E3.step=2;E3.hint=0;E3.fb=null;fx(\'tap\');keepScroll(renderGraines)">Tester les hypothèses du village →</button></div>' : btnRow('', s, 'e3hint', 'Montre-moi')}
    ${arch(placed.length === 4 ? 'De l’eau, de la chaleur, de l’air. Maintenant, on peut tester les explications du village.' : 'On ne change qu’une chose à la fois. Sinon, on ne sait pas laquelle compte.')}`;
  } else {
    const done = HYP4.filter(x => s.hyp[x.id]).length;
    h += `<p class="stepno">Étape 2 sur 2 · Tester les hypothèses</p>
    <p class="desc">Au village, chacun a son explication : ce sont des <b>hypothèses</b>. Un scientifique ne les croit pas sur parole : il regarde ce que montre l’expérience. <b>Pour chaque hypothèse, regarde la coupelle indiquée et réponds à la question.</b></p>
    ${etapes4([['Ce dont une graine a besoin : de l’eau, de la chaleur, de l’air.', true], ['Pour chaque hypothèse, réponds à la question en regardant la coupelle.', done === 4], ['Conclus : pourquoi les graines de la fosse sont-elles mortes ?', s.solved]])}
    ${banc()}
    <div class="hyp4 q">${HYP4.map(x => { const ok = s.hyp[x.id]; return `<div class="hc"><img class="p" src="img/${x.img}.jpg" alt="">${ok ? `<em class="${x.v}">${x.v === 'ecartee' ? 'Hypothèse écartée' : 'Hypothèse confirmée'}</em>` : ''}<h4>${x.t}</h4>
      <div class="slot full"><b>Coupelle ${x.c}</b> : ${x.preuve}</div>
      ${ok ? `<p class="q4 ok">${x.why}</p>` : `<p class="q4">${x.q}</p><div class="on4"><button class="mbtn" onclick="e3hyp('${x.id}','oui')">Oui</button><button class="mbtn" onclick="e3hyp('${x.id}','non')">Non</button></div>`}</div>`; }).join('')}</div>
    ${done === 4 ? `<p class="desc" style="margin-top:10px"><b>Alors, pourquoi les graines de la fosse sont-elles mortes ?</b></p><div class="choix">${CONCL4.map(([k, t]) => `<button class="mbtn${s.concl === k ? ' main' : ''}" onclick="e3concl('${k}')"${s.solved ? ' disabled' : ''}>${t}</button>`).join('')}</div>` : ''}
    ${fb(s.fb)}${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e3end()">Montrer les coupelles au village →</button></div>' : btnRow('', s, 'e3hint', 'Montre-moi')}
    ${arch(s.solved ? 'Une graine, ça se mesure. Une colère, non. Ama court déjà le dire à Brann.' : done === 4 ? 'Trois hypothèses écartées, une confirmée. Il ne reste qu’à conclure.' : 'Une hypothèse, ça se vérifie par une expérience. Que montre la coupelle ?')}`;
  }
  modal(h, 'wide');
  document.querySelectorAll('#genBox .chips4 .chip4').forEach(el => grab(el, t => (E3.step === 1 ? e3bes : e3hyp)(el.dataset.c, t.dataset.drop)));
}
function e3pot() { E3.pot = false; E3.fb = { t: 'Sous le pot, les graines ont germé quand même… mais toutes pâles.', ok: true }; fx('pick'); keepScroll(renderGraines); }
function e3bes(id, k) { const s = E3, c = CUPS4.find(x => x.id === id); if (!c || !BESOINS.some(b => b[0] === k)) return;
  if (id === 'E' && s.pot) { s.fb = { t: 'Soulève d’abord le pot retourné, pour voir ce qu’il cache.' }; fx('deny'); return keepScroll(renderGraines); }
  if (c.ans === k) { s.bes[id] = k; s.fb = { t: c.lesson, ok: true }; if (!C.appris.includes(c.lesson)) { C.appris.push(c.lesson); bump('Noté dans ton carnet'); } fx('unlock'); return keepScroll(renderGraines); }
  s.fb = { t: `Compare ${id} avec A : une seule chose change, ${c.cond}. Et ${c.res === 'rien' ? 'rien n’a poussé' : 'elles ont poussé'}. Qu’est-ce que ça prouve ?` }; fx('deny'); keepScroll(renderGraines); }
function e3hyp(k, r) { const s = E3, x = HYP4.find(h => h.id === k); if (!x || s.hyp[k]) return;
  if (r === x.rep) { s.hyp[k] = true; s.fb = { t: x.why, ok: true }; fx('unlock'); return keepScroll(renderGraines); }
  s.fb = { t: x.non }; fx('deny'); keepScroll(renderGraines); }
function e3concl(k) { const s = E3; if (s.solved) return; s.concl = k;
  if (k === 'eau') { s.solved = true; s.fb = { t: 'Trois hypothèses écartées, une confirmée : les graines de la fosse ont pourri dans l’humidité de la source. Ama : « Ce n’est pas la pierre. Les graines de ma mère sont vivantes ! »', ok: true }; fx('unlock'); return keepScroll(renderGraines); }
  s.fb = { t: k === 'pierre' ? 'Les graines de Nella ont poussé : la pierre n’y est pour rien. Hypothèse écartée.' : 'Kel a surveillé les coupelles : aucune chèvre ne les a touchées. Hypothèse écartée.' }; fx('deny'); keepScroll(renderGraines); }
function e3hint() { const s = E3;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + (s.step === 1 ? ['Compare chaque coupelle avec A : une seule chose change. Si rien n’a poussé, c’est que cette chose manquait.', 'B : la terre sèche → l’eau. C : le gel → la chaleur. D : noyées → l’air. E : le noir → la lumière.'] : ['Pour chaque hypothèse, lis la ligne « Coupelle » de la carte : elle dit ce qu’on a fait et ce qui s’est passé.', 'A a poussé. F n’a pas poussé, même au chaud et sans chèvre. D, noyée, n’a pas poussé : c’est l’eau.'])[s.hint], ok: true }; s.hint++; return keepScroll(renderGraines); }
  if (s.step === 1) { s.pot = false; CUPS4.forEach(c => { s.bes[c.id] = c.ans; if (!C.appris.includes(c.lesson)) C.appris.push(c.lesson); }); s.fb = null; return keepScroll(renderGraines); }
  HYP4.forEach(x => { s.hyp[x.id] = true; }); s.concl = 'eau'; s.solved = true; s.fb = { t: 'Trois hypothèses écartées, une confirmée : les graines de la fosse ont pourri dans l’humidité de la source.', ok: true }; keepScroll(renderGraines); }
function e3end() { S.e3 = true; note('Les graines de la fosse ont pourri dans l’humidité de la source. Ce n’est pas la colère de la pierre.', true); delete $('#genBox').dataset.lock; closeModal(); FLOW.CONSEIL(); }

/* =====================================================================
   Énigme 4 : le calendrier de la pierre. Les huit dessins de la planche, un par un :
   on fait glisser le soleil de chaque dessin jusqu'à son repère de l'horizon. Puis les demi-tours,
   les deux dessins du milieu, et celui où les jours grandissent.
   ===================================================================== */
const REP = [15, 32.5, 50, 67.5, 85], SX = [50, 67.5, 85, 67.5, 50, 32.5, 15, 32.5];
const E4 = { ph: 'placer', i: 0, pos: [], x: 50, turns: [], mids: [], sow: null, hint: 0, fb: null, solved: false };
function calendrier() { Object.assign(E4, { ph: 'placer', i: 0, pos: [], x: 50, turns: [], mids: [], sow: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderCal(); }
function tileSvg(x) { const t = x / 100, cy = 44 - 32 * t * (1 - t) - 7, cx = x * .8;
  return `<svg viewBox="0 0 80 52" aria-hidden="true"><path d="M0 44 Q40 28 80 44" fill="none" stroke="#2A1A0E" stroke-width="1.6"/>${REP.map(r => { const u = r / 100; return `<path d="M${(r * .8).toFixed(1)} ${(44 - 32 * u * (1 - u) - 2.5).toFixed(1)} v5" stroke="#2A1A0E" stroke-width="1.3"/>`; }).join('')}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="none" stroke="#2A1A0E" stroke-width="1.5"/><path d="M${cx.toFixed(1)} ${(cy - 10).toFixed(1)} v4 M${(cx - 7).toFixed(1)} ${(cy - 7).toFixed(1)} l2.5 3 M${(cx + 7).toFixed(1)} ${(cy - 7).toFixed(1)} l-2.5 3" stroke="#2A1A0E" stroke-width="1.3"/></svg>`; }
function renderCal() {
  const s = E4, PH = ['placer', 'tours', 'milieu', 'jour'], k = PH.indexOf(s.ph);
  const desc = { placer: `Le lendemain, à l’aube. Ama a apporté la planche du père de Brann. <b>Dessin ${s.i + 1} sur 8</b> : regarde où se lève le soleil sur ce dessin. Puis <b>attrape le soleil doré n° ${s.i + 1}, posé sur la planche, et fais-le glisser avec le doigt jusqu’au trait rouge de l’horizon</b> où il se lève.`,
    tours: 'Les huit levers sont sur l’horizon. Suis le trait de 1 à 8. <b>Touche les deux soleils où le lever fait demi-tour</b> : là où il s’arrête d’avancer et repart dans l’autre sens.', milieu: 'Le milieu entre les deux demi-tours, c’est plein est. <b>Touche sur la planche les deux dessins qui y tombent.</b>',
    jour: 'Entre le cœur de l’hiver et le cœur de l’été, les jours grandissent : c’est le printemps. <b>Touche celui des deux dessins du milieu qui tombe à ce moment-là.</b>' }[s.ph];
  const tiles = SX.map((x, i) => { const sel = (s.ph === 'milieu' && s.mids.includes(i)) || (s.ph === 'jour' && s.sow === i) || (s.solved && i === 4); const cap = s.ph === 'milieu' || s.ph === 'jour' || s.solved ? (i === 2 ? 'hiver' : i === 6 ? 'été' : '') : '';
    return `<button style="left:${(6.69 + 11.29 * i).toFixed(2)}%" class="tuile${sel ? ' sel' : ''}${s.ph === 'placer' && i === s.i ? ' cur' : ''}${s.ph === 'placer' && i > s.i ? ' cache' : ''}" onclick="e4tile(${i})" aria-label="Dessin ${i + 1}"><i>${i + 1}</i>${s.ph === 'placer' && i > s.i ? '' : tileSvg(x)}${cap ? `<em>${cap}</em>` : ''}</button>`; }).join('');
  const ys = []; const suns = s.pos.map((x, i) => { const n = s.pos.slice(0, i).filter(p => p === x).length; ys.push(48.6 - n * 18); const turn = s.turns.includes(i);
    return `<button class="soleil${turn ? ' tour' : ''}" style="left:${x}%;top:${48.6 - n * 18}%${s.ph === 'placer' ? ';pointer-events:none' : ''}" onclick="e4sun(${i})" aria-label="Soleil du dessin ${i + 1}">${i + 1}</button>`; }).join('');
  const trail = s.pos.length === 8 ? `<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${s.pos.map((x, i) => x + ',' + ys[i]).join(' ')}" fill="none" stroke="#2A1A0E" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/></svg>` : '';
  const zones = s.ph === 'placer' ? REP.map(r => `<span class="repz" data-drop="rep" data-x="${r}" style="left:${r}%"></span>`).join('') : '';
  const token = s.ph === 'placer' ? `<span class="soleil cur" id="curSun" aria-label="Le soleil du dessin ${s.i + 1} : fais-le glisser sur l’horizon">${s.i + 1}</span>` : '';
  modal(`<h3>Le calendrier de la pierre</h3><p class="stepno">Étape ${k + 1} sur 4 · ${['Reporter les levers du soleil', 'Les deux demi-tours', 'Le milieu, plein est', 'Le jour des semailles'][k]}</p>
  ${s.ph === 'placer' ? savoir('Le soleil ne se lève pas toujours au même endroit', 'En été, il se lève vers le nord-est ; en hiver, vers le sud-est. Puis il repart dans l’autre sens. Tout au long de l’année, le père de Brann dessinait sur sa planche l’endroit où il se levait, derrière la colline.') : ''}
  ${etapes4([['Reporte les huit levers du soleil sur l’horizon.', k > 0], ['Trouve les deux dessins où le soleil fait demi-tour.', k > 1], ['Trouve le milieu, plein est.', k > 2], ['Choisis le jour des semailles.', s.solved]])}
  <p class="desc">${desc}</p><div class="planche-sc"><div class="planche bois"><img src="img/E4-PLANCHE.jpg" alt="La planche gravée du père de Brann">${tiles}${token}</div></div>
  <div class="horizon" id="horizon"><img src="img/E4-HORIZON-C.jpg" alt="L’horizon à l’est du village"><div class="hligne"></div>${REP.map(r => `<span class="rep" style="left:${r}%"></span>`).join('')}${zones}<span class="nord">← nord</span><span class="sud">sud →</span>${s.ph !== 'placer' ? '<span class="est">plein est</span>' : ''}${trail}${suns}</div>
  <p class="regle">La règle gravée sous la planche, traduite par Ama : <i>« On sème quand le soleil se lève juste entre ses deux demi-tours, quand les jours grandissent. »</i></p>
  ${fb(s.fb)}${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e4end()">Deux jours plus tard →</button></div>' : btnRow(s.ph === 'placer' ? '' : '<button class="mbtn main" onclick="e4check()">Vérifier</button>', s, 'e4hint')}
  ${arch(s.solved ? 'Le dessin 5 : le printemps ! La pierre écoute le soleil, et toi aussi.' : { placer: s.i ? 'Le soleil ne se lève pas toujours au même endroit. Regarde bien chaque dessin.' : 'Sur le dessin 1, le soleil se lève juste au milieu, derrière la colline.', tours: 'Le soleil aussi fait demi-tour, enquêteur. Suis le trait…', milieu: 'Le milieu, c’est plein est. Mais il y a deux soleils au milieu…', jour: 'Après le cœur de l’hiver, les jours grandissent jusqu’au cœur de l’été.' }[s.ph])}`, 'wide');
  if (s.ph === 'placer') poserJeton();
}
/* le soleil doré se pose sous le dessin en cours (sans le cacher), puis se glisse jusqu'à un repère de l'horizon */
function poserJeton() { const t = $('#curSun'), pl = $('.planche.bois'), im = pl && pl.querySelector('img'); if (!t || !pl) return;
  const place = () => { const c = pl.querySelector('.tuile.cur'); if (!c) return; const a = c.getBoundingClientRect(), b = pl.getBoundingClientRect(); t.style.left = (a.left + a.width / 2 - b.left) + 'px'; t.style.top = (a.bottom - b.top - 2) + 'px'; const sc = pl.parentElement; if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = Math.max(0, a.left + a.width / 2 - b.left - sc.clientWidth / 2); };
  if (!im.complete) im.onload = place; place();
  grab(t, z => { if (z.dataset.drop === 'rep') e4place(+z.dataset.x); });
  if (!E4.demo) { E4.demo = true; setTimeout(demoJeton, 900); } }
/* la première fois, un soleil fantôme montre le geste : de la planche jusqu'au repère du milieu */
function demoJeton() { const t = $('#curSun'), z = document.querySelector('.horizon .rep:nth-of-type(3)') || document.querySelector('.horizon .rep'); if (!t || !z || E4.ph !== 'placer' || E4.i) return;
  const a = t.getBoundingClientRect(), b = z.getBoundingClientRect(); if (!a.width) return;
  const g = t.cloneNode(true); g.removeAttribute('id'); g.classList.add('demo'); Object.assign(g.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, pointerEvents: 'none', zIndex: 60 });
  g.innerHTML = t.innerHTML + '<b class="main4" aria-hidden="true">☝</b>'; document.body.appendChild(g);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const an = g.animate([{ transform: 'none', opacity: 0 }, { transform: 'none', opacity: .9, offset: .15 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: .9, offset: .75 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }], { duration: 1900, iterations: 2, easing: 'ease-in-out' });
  an.onfinish = () => g.remove(); }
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
