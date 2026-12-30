// Carnet du chapitre 4 : se remplit selon la progression sauvegardée du chapitre 4.
import { PASSWORDS4, save5 } from '../state.js';
import { openSommaire } from '../sommaire.js';

const PW = Object.fromEntries(Object.entries(PASSWORDS4).map(([k, v]) => [v.solved, k]));
const CLUES = [
  [1, 'La fouille : plus on creuse, plus on recule dans le temps. Sauf quand un lapin creuse aussi !'],
  [2, 'La réserve : 38 paniers, de quoi nourrir le village 6 lunes. Ce sont les semences qui manquent.'],
  [3, 'Les graines de la fosse ont pourri dans l\'humidité. Ce n\'est pas la colère de la pierre.'],
  [4, 'On sème quand le soleil se lève plein est, au printemps, quand les jours grandissent.']
];
const LAST = 'L\'Ombre ne peut pas tenir les pages : la feuille lui a brûlé la main.';
const PLACES = [
  [1, 'La fouille de la Pierre levée'],
  [2, 'La maison de Nella'],
  [3, 'La source et la fosse'],
  [4, 'La pierre dressée, au jour des semailles']
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const PAGE = ['14 septembre 1868. The old man showed me his wooden', 'board. Every morning, he watches where the sun rises,', 'and sometimes he draws it on his board. He says the', 'stone listens to the sun. Son fils l\'écoutait à peine.', 'J\'ai seulement noté où le soleil se levait,', 'au cas où quelqu\'un l\'oublierait.'];

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function init(root, app) {
  const $ = s => root.querySelector(s);
  const st = app.states[4];
  const solved = st.solved || 0;
  const finished = st.screen === 'c4-carnet' || st.screen === 'c4-planche-10';

  $('#nb-name').textContent = (app.states[1] && app.states[1].codeName) || 'un enquêteur sans nom';

  // Indices
  const ol = $('#nb-clues');
  const shown = CLUES.filter(c => c[0] <= solved).map(c => c[1]);
  if (finished) shown.push(LAST);
  if (!shown.length) ol.appendChild(el('li', 'color: #7A6444', 'Aucun indice pour l\'instant. Commence par la fouille, au pied de la pierre !'));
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

  // La page de Léonie : complète à l'étape IV, un coin roussi
  const box = $('#nb-page');
  if (solved >= 4) {
    const paper = el('div', 'position: relative; padding: 10px 14px 8px; transform: rotate(-1.5deg); box-shadow: 1px 3px 6px rgba(40,20,0,0.45); clip-path: polygon(0 3%, 20% 0, 46% 2%, 70% 0, 100% 2%, 98% 50%, 100% 98%, 70% 100%, 40% 97%, 14% 100%, 0 97%, 2% 50%)');
    paper.className = 'report';
    PAGE.forEach(t => paper.appendChild(el('span', "display: block; font-family: 'Kalam', cursive; font-size: 14.5px; line-height: 1.3; color: #2A1A0E", t)));
    paper.appendChild(el('span', "display: block; text-align: right; font-family: 'Kalam', cursive; font-size: 16px; font-weight: 700; color: #2A1A0E", '— Léonie'));
    box.appendChild(paper);
  } else {
    const q = el('div', "height: 112px; border: 1.5px dashed #7A6444; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-family: 'Kalam', cursive; font-size: 17px; color: #7A6444", 'Une page du carnet se cache quelque part près de la pierre…');
    box.appendChild(q);
  }

  // Tampon du dernier mot de passe
  if (solved >= 1) $('#nb-pw').textContent = PW[solved];
  else $('#nb-stamp').hidden = true;

  $('#c4-seal').style.display = solved >= 1 ? '' : 'none';
  const ul = $('#nb-places');
  PLACES.forEach(([k, name]) => {
    const done = solved >= k;
    const li = el('li', 'display: flex; align-items: center; gap: 10px' + (done ? '' : '; color: #7A6444'));
    li.appendChild(el('span', done
      ? 'width: 16px; height: 16px; flex-shrink: 0; background: #8E2A21; border: 1.5px solid #5A1812; border-radius: 45% 55% 50% 50%'
      : 'width: 16px; height: 16px; flex-shrink: 0; border: 1.2px dashed #5A3A1C; border-radius: 50%'));
    li.appendChild(el('span', null, done ? name + ' : visité' + (k === 2 || k === 3 || k === 4 ? 'e' : '') : 'Lieu encore secret…'));
    ul.appendChild(li);
  });
  $('#nb-next').hidden = !finished;

  // Fermer : retour à l'écran en cours, ou au dossier si le chapitre est fini
  const close = $('#close-carnet');
  if (finished) close.textContent = 'Retour au dossier';
  // (si l'on relisait une ancienne planche, on y revient ; sinon au point de reprise)
  const from = app.from && !['titre', 'menu', 'carnet', 'c2-carnet', 'c3-carnet', 'c4-carnet', 'c5-carnet', 'c6-carnet'].includes(app.from) ? app.from : null;
  close.addEventListener('click', () => app.go(finished || app.from === 'menu' || !st.startedAt ? 'menu' : from || st.screen));

  // Chapitre 4 terminé : le chapitre 5 est ouvert, avec son code pour une autre tablette.
  const next5 = $('#nb-next5');
  if (finished && next5 && app.states[5]) {
    next5.hidden = false;
    $('#nb-go5').addEventListener('click', () => {
      const s5 = app.states[5];
      s5.unlocked = true;
      if (!s5.startedAt) { s5.startedAt = Date.now(); s5.screen = 'c5-planche-1'; }
      try { save5(window.localStorage, s5); } catch (e) { /* stockage indisponible */ }
      app.go(s5.screen);
    });
  }

  // Sommaire du chapitre : relire une planche ou une énigme déjà atteinte
  const som = $('#btn-sommaire');
  som.addEventListener('click', () => openSommaire(app, 4, som));
}
