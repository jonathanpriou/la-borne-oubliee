// Carnet du chapitre 3 : se remplit selon la progression sauvegardée du chapitre 3.
import { PASSWORDS3, save4 } from '../state.js';
import { openSommaire } from '../sommaire.js';

const PW = Object.fromEntries(Object.entries(PASSWORDS3).map(([k, v]) => [v.solved, k]));
const CLUES = [
  [1, 'Le motif du rempart : deux animaux face à face, en miroir.'],
  [2, 'Le bronze : neuf mesures de cuivre pour une mesure d\'étain.'],
  [3, 'Tunna, cassanos, ruscas : tonneau, chêne, ruches. L\'amphore est chez Matu, la tonnelière.'],
  [4, 'Lucius est innocent. C\'est Dano, le fils du forgeron, qui a porté l\'amphore.']
];
const LAST = 'La voyageuse au petit livre, c\'était Léonie.';
const PLACES = [
  [1, 'Le rempart du Châtelard'],
  [2, 'La forge de Goban'],
  [3, 'L\'atelier de Matu, sous le grand chêne'],
  [4, 'La place du grand feu']
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const PAGE = ['2 août 1868. On the hill above Mirebourg, I met', 'a blacksmith and his son. The boy laughed at my', 'questions. Il m\'a montré comment on fait chanter', 'le fer. J\'ai noté trois mots de leur langue :', 'nous les disons encore sans le savoir.'];

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function init(root, app) {
  const $ = s => root.querySelector(s);
  const st = app.states[3];
  const solved = st.solved || 0;
  const finished = st.screen === 'c3-carnet' || st.screen === 'c3-planche-11';

  $('#nb-name').textContent = (app.states[1] && app.states[1].codeName) || 'un enquêteur sans nom';

  // Indices
  const ol = $('#nb-clues');
  const shown = CLUES.filter(c => c[0] <= solved).map(c => c[1]);
  if (finished) shown.push(LAST);
  if (!shown.length) ol.appendChild(el('li', 'color: #7A6444', 'Aucun indice pour l\'instant. Regarde bien la pierre du rempart !'));
  shown.forEach((t, i) => {
    const li = el('li', 'display: flex; gap: 10px');
    li.appendChild(el('span', "width: 30px; flex-shrink: 0; font-family: 'IM Fell English SC', serif; color: #8E2A21", ROMAN[i] + '.'));
    li.appendChild(el('span', null, t));
    ol.appendChild(li);
  });
  if (solved < 4) {
    const li = el('li', 'display: flex; gap: 10px; color: #7A6444');
    li.appendChild(el('span', "width: 30px; flex-shrink: 0; font-family: 'IM Fell English SC', serif", ROMAN[shown.length] + '.'));
    li.appendChild(el('span', null, '… à découvrir à l\'étape ' + ROMAN[solved] + '.'));
    ol.appendChild(li);
  }

  // La page de Léonie : complète à l'étape IV, sauvée du feu
  const box = $('#nb-page');
  if (solved >= 4) {
    const paper = el('div', 'position: relative; padding: 10px 14px 8px; transform: rotate(-1.5deg); box-shadow: 1px 3px 6px rgba(40,20,0,0.45); clip-path: polygon(0 3%, 20% 0, 46% 2%, 70% 0, 100% 2%, 98% 50%, 100% 98%, 70% 100%, 40% 97%, 14% 100%, 0 97%, 2% 50%)');
    paper.className = 'report';
    PAGE.forEach(t => paper.appendChild(el('span', "display: block; font-family: 'Kalam', cursive; font-size: 14.5px; line-height: 1.3; color: #2A1A0E", t)));
    paper.appendChild(el('span', "display: block; text-align: right; font-family: 'Kalam', cursive; font-size: 16px; font-weight: 700; color: #2A1A0E", '— Léonie'));
    box.appendChild(paper);
  } else {
    const q = el('div', "height: 112px; border: 1.5px dashed #7A6444; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-family: 'Kalam', cursive; font-size: 17px; color: #7A6444", 'Une page du carnet se cache quelque part sur la colline…');
    box.appendChild(q);
  }

  // Tampon du dernier mot de passe
  if (solved >= 1) $('#nb-pw').textContent = PW[solved];
  else $('#nb-stamp').hidden = true;

  $('#c3-seal').style.display = solved >= 1 ? '' : 'none';
  const ul = $('#nb-places');
  PLACES.forEach(([k, name]) => {
    const done = solved >= k;
    const li = el('li', 'display: flex; align-items: center; gap: 10px' + (done ? '' : '; color: #7A6444'));
    li.appendChild(el('span', done
      ? 'width: 16px; height: 16px; flex-shrink: 0; background: #8E2A21; border: 1.5px solid #5A1812; border-radius: 45% 55% 50% 50%'
      : 'width: 16px; height: 16px; flex-shrink: 0; border: 1.2px dashed #5A3A1C; border-radius: 50%'));
    li.appendChild(el('span', null, done ? name + ' : visité' + (k === 2 || k === 4 ? 'e' : '') : 'Lieu encore secret…'));
    ul.appendChild(li);
  });
  $('#nb-next').hidden = !finished;

  // Fermer : retour à l'écran en cours, ou au dossier si le chapitre est fini
  const close = $('#close-carnet');
  if (finished) close.textContent = 'Retour au dossier';
  // (si l'on relisait une ancienne planche, on y revient ; sinon au point de reprise)
  const from = app.from && !['titre', 'menu', 'carnet', 'c2-carnet', 'c3-carnet', 'c4-carnet', 'c5-carnet', 'c6-carnet'].includes(app.from) ? app.from : null;
  close.addEventListener('click', () => app.go(finished || app.from === 'menu' || !st.startedAt ? 'menu' : from || st.screen));

  // Chapitre 3 terminé : le chapitre 4 est ouvert, avec son code pour une autre tablette.
  const next4 = $('#nb-next4');
  if (finished && next4 && app.states[4]) {
    next4.hidden = false;
    $('#nb-go4').addEventListener('click', () => {
      const s4 = app.states[4];
      s4.unlocked = true;
      if (!s4.startedAt) { s4.startedAt = Date.now(); s4.screen = 'c4-planche-1'; }
      try { save4(window.localStorage, s4); } catch (e) { /* stockage indisponible */ }
      app.go(s4.screen);
    });
  }

  // Sommaire du chapitre : relire une planche ou une énigme déjà atteinte
  const som = $('#btn-sommaire');
  som.addEventListener('click', () => openSommaire(app, 3, som));
}
