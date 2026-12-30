// Carnet d'enquête : se remplit selon la progression sauvegardée.
import { PASSWORDS, save2 } from '../state.js';
import { openSommaire } from '../sommaire.js';

const PW = Object.fromEntries(Object.entries(PASSWORDS).map(([k, v]) => [v.solved, k]));

// Indices : [étape qui les révèle, texte]. Les trois premiers viennent des dépositions de l'étape 1.
const CLUES = [
  [1, 'À 3 h 30, quelqu\'un sort par la porte nord du musée.'],
  [1, 'Il ou elle porte une écharpe rouge.'],
  [1, 'Une feuille lui glisse des mains, près de la fontaine.', '→ trouvée !'],
  [2, 'Sous le grand arbre, au nord de la rivière, près du vieux pont : une borne romaine.'],
  [3, 'MIREBVRGVM · M · P · XII : 12 milles, soit 18 km, jusqu\'au village des Sources.'],
  [4, 'Coccinelle, limace, escargot : le mot CLÉ ouvre le coffre.']
];
const FRAGMENTS = [
  'Dear diary, today I found an old stone with Roman numbers…',
  '12 mai 1868. J\'ai suivi la vieille voie romaine…',
  '…jusqu\'aux Sources. Les Romains comptaient leurs routes en pas…',
  '…Mirebourg est bien plus vieille qu\'on ne le croit.'
];
const PLACES = [
  [1, 'La Fontaine'],
  [2, 'Le vieux pont et la borne'],
  [3, 'Le village des Sources (hors du plan, à 18 km)'],
  [4, 'La villa des Sources']
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const ROTS = [-4, 3, -2, 4];

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function init(root, app) {
  const $ = s => root.querySelector(s);
  const solved = app.state.solved || 0;

  $('#nb-name').textContent = app.state.codeName || 'un enquêteur sans nom';

  // Indices
  const ol = $('#nb-clues');
  const shown = CLUES.filter(c => c[0] <= solved);
  if (!shown.length) {
    ol.appendChild(el('li', 'color: #7A6444', 'Aucun indice pour l\'instant. Écoute bien les témoins !'));
  }
  shown.forEach((c, i) => {
    const li = el('li', 'display: flex; gap: 10px');
    li.appendChild(el('span', "width: 30px; flex-shrink: 0; font-family: 'IM Fell English SC', serif; color: #8E2A21", ROMAN[i] + '.'));
    const t = el('span', null, c[1]);
    if (c[2] && solved >= 1) t.appendChild(el('span', 'color: #8E2A21', ' ' + c[2]));
    li.appendChild(t);
    ol.appendChild(li);
  });
  if (solved < 4) {
    const li = el('li', 'display: flex; gap: 10px; color: #7A6444');
    li.appendChild(el('span', "width: 30px; flex-shrink: 0; font-family: 'IM Fell English SC', serif", ROMAN[shown.length] + '.'));
    li.appendChild(el('span', null, '… à découvrir à l\'étape ' + ROMAN[solved] + '.'));
    ol.appendChild(li);
  }

  // Fragments
  $('#nb-count').textContent = solved >= 4 ? '4 sur 4 · page reconstituée' : solved + ' sur 4';
  const grid = $('#nb-frags');
  FRAGMENTS.forEach((txt, i) => {
    if (i < solved) {
      const box = el('div', 'position: relative; height: 122px');
      const paper = el('div', `position: absolute; inset: 4px 2px 0 2px; transform: rotate(${ROTS[i]}deg); box-shadow: 1px 3px 6px rgba(40,20,0,0.45); clip-path: polygon(0 4%, 18% 0, 40% 3%, 62% 0, 85% 4%, 100% 1%, 97% 30%, 100% 55%, 96% 78%, 100% 100%, 70% 96%, 44% 100%, 20% 95%, 0 100%, 3% 70%, 0 40%); padding: 14px 10px 8px`);
      paper.className = 'report';
      const p = el('p', "margin: 0; font-family: 'IM Fell English', serif; font-style: italic; font-size: 14px; line-height: 1.25; color: #2A1A0E", txt);
      if (i === 0) p.lang = 'en';
      paper.appendChild(p);
      box.appendChild(paper);
      box.appendChild(el('div', `position: absolute; left: 30%; top: -4px; width: 46px; height: 16px; background: rgba(236,226,190,0.7); border: 1px solid rgba(120,100,60,0.35); transform: rotate(${-ROTS[i] * 2}deg)`));
      grid.appendChild(box);
    } else {
      const q = el('div', "height: 122px; border: 1.5px dashed #7A6444; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-family: 'Kalam', cursive; font-size: 38px; color: #7A6444", '?');
      q.setAttribute('aria-label', 'Fragment ' + (i + 1) + ' : pas encore trouvé');
      grid.appendChild(q);
    }
  });

  // Tampon du dernier mot de passe
  if (solved >= 1) $('#nb-pw').textContent = PW[solved];
  else $('#nb-stamp').hidden = true;

  // Carte : cachets des lieux visités dans la ville
  $('#seal-1').style.display = solved >= 1 ? '' : 'none';
  $('#q-1').style.display = solved >= 1 ? 'none' : '';
  $('#seal-2').style.display = solved >= 2 ? '' : 'none';
  $('#q-2').style.display = solved >= 2 ? 'none' : '';
  const ul = $('#nb-places');
  PLACES.forEach(([k, name]) => {
    const done = solved >= k;
    const li = el('li', 'display: flex; align-items: center; gap: 10px' + (done ? '' : '; color: #7A6444'));
    li.appendChild(el('span', done
      ? 'width: 16px; height: 16px; flex-shrink: 0; background: #8E2A21; border: 1.5px solid #5A1812; border-radius: 45% 55% 50% 50%'
      : 'width: 16px; height: 16px; flex-shrink: 0; border: 1.2px dashed #5A3A1C; border-radius: 50%'));
    li.appendChild(el('span', null, done ? name + ' : visité' + (k === 1 ? 'e' : k === 4 ? 'e' : '') : 'Lieu encore secret…'));
    ul.appendChild(li);
  });
  const visited = PLACES.filter(p => solved >= p[0]).map(p => p[1]);
  $('#nb-map').setAttribute('aria-label', 'Plan ancien de Mirebourg dessiné à l\'encre.' + (visited.length ? ' Lieux visités : ' + visited.join(', ') + '.' : ' Aucun lieu visité pour l\'instant.'));

  // Fermer : retour à l'écran en cours, ou au menu de l'enquête si le chapitre est fini
  const close = $('#close-carnet');
  const done = app.state.screen === 'carnet';
  if (done) close.textContent = 'Retour au dossier';
  // (si l'on relisait une ancienne planche, on y revient ; sinon au point de reprise)
  const from = app.from && !['titre', 'menu', 'carnet', 'c2-carnet', 'c3-carnet', 'c4-carnet', 'c5-carnet', 'c6-carnet'].includes(app.from) ? app.from : null;
  close.addEventListener('click', () => app.go(done || app.from === 'menu' || !app.state.startedAt ? 'menu' : from || app.state.screen));

  // Chapitre 1 terminé : le chapitre 2 est ouvert, avec son code pour une autre tablette.
  const next2 = $('#nb-next2');
  if (done && next2) {
    next2.hidden = false;
    $('#nb-go2').addEventListener('click', () => {
      const s2 = app.states[2];
      s2.unlocked = true;
      if (!s2.startedAt) { s2.startedAt = Date.now(); s2.screen = 'c2-planche-1'; }
      try { save2(window.localStorage, s2); } catch (e) { /* stockage indisponible */ }
      app.go(s2.screen);
    });
  }

  // Sommaire du chapitre : relire une planche ou une énigme déjà atteinte
  const som = $('#btn-sommaire');
  som.addEventListener('click', () => openSommaire(app, 1, som));
}
