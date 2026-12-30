// Carnet du chapitre 5 : se remplit selon la progression sauvegardée du chapitre 5.
import { PASSWORDS5 } from '../state.js';
import { openSommaire } from '../sommaire.js';

const PW = Object.fromEntries(Object.entries(PASSWORDS5).map(([k, v]) => [v.solved, k]));
const CLUES = [
  [1, 'Un vase grec se reconnaît à sa forme. La coupe pour boire, c\'est le skyphos : c\'est sur lui que veille la chouette.'],
  [2, '6 oboles font une drachme ; la grosse pièce d\'argent, « la chouette », en vaut 4. Douze coupes coûtent 2 drachmes.'],
  [3, 'À Athènes, ne votent que les hommes adultes, libres, nés de parents athéniens : 2 personnes sur 7 dans la foule.'],
  [4, 'Les tessons du panier venaient de trois mains seulement : des votes achetés. Même écriture, même main.']
];
const LAST = 'Archibald a déjà vu l\'écharpe rouge, la nuit, devant les vitrines du musée.';
const PLACES = [
  [1, 'La salle grecque du musée'],
  [2, 'L\'atelier de Philon, au quartier des potiers'],
  [3, 'L\'agora, le matin du vote'],
  [4, 'L\'enclos du vote']
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const PAGE = ['2 octobre 1868. La coupe à la chouette du salon m\'a', 'menée à Athènes, au temps où l\'on votait avec des pots', 'cassés. The potter makes beautiful cups, but he cannot', 'vote. In Athens, the people decide, but not all the people.', 'J\'ai rapporté un éclat de coupe. Je le garde, au cas où', 'quelqu\'un oublierait qui avait le droit de parler.'];

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function init(root, app) {
  const $ = s => root.querySelector(s);
  const st = app.states[5];
  const solved = st.solved || 0;
  const finished = st.screen === 'c5-carnet' || st.screen === 'c5-planche-13';

  $('#nb-name').textContent = (app.states[1] && app.states[1].codeName) || 'un enquêteur sans nom';

  // Indices
  const ol = $('#nb-clues');
  const shown = CLUES.filter(c => c[0] <= solved).map(c => c[1]);
  if (finished) shown.push(LAST);
  if (!shown.length) ol.appendChild(el('li', 'color: #7A6444', 'Aucun indice pour l\'instant. Commence par la vitrine de la salle grecque !'));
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
    const q = el('div', "height: 112px; border: 1.5px dashed #7A6444; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-family: 'Kalam', cursive; font-size: 17px; color: #7A6444", 'Une page du carnet a traversé la mer, au fond d\'une coupe…');
    box.appendChild(q);
  }

  // Tampon du dernier mot de passe
  if (solved >= 1) $('#nb-pw').textContent = PW[solved];
  else $('#nb-stamp').hidden = true;

  $('#c5-seal').style.display = solved >= 1 ? '' : 'none';
  const ul = $('#nb-places');
  PLACES.forEach(([k, name]) => {
    const done = solved >= k;
    const li = el('li', 'display: flex; align-items: center; gap: 10px' + (done ? '' : '; color: #7A6444'));
    li.appendChild(el('span', done
      ? 'width: 16px; height: 16px; flex-shrink: 0; background: #8E2A21; border: 1.5px solid #5A1812; border-radius: 45% 55% 50% 50%'
      : 'width: 16px; height: 16px; flex-shrink: 0; border: 1.2px dashed #5A3A1C; border-radius: 50%'));
    li.appendChild(el('span', null, done ? name + ' : visité' + (k === 1 || k === 3 ? 'e' : '') : 'Lieu encore secret…'));
    ul.appendChild(li);
  });
  $('#nb-next').hidden = !finished;

  // Fermer : retour à l'écran en cours, ou au dossier si le chapitre est fini
  const close = $('#close-carnet');
  if (finished) close.textContent = 'Retour au dossier';
  // (si l'on relisait une ancienne planche, on y revient ; sinon au point de reprise)
  const from = app.from && !['titre', 'menu', 'carnet', 'c2-carnet', 'c3-carnet', 'c4-carnet', 'c5-carnet', 'c6-carnet'].includes(app.from) ? app.from : null;
  close.addEventListener('click', () => app.go(finished || app.from === 'menu' || !st.startedAt ? 'menu' : from || st.screen));

  // Sommaire du chapitre : relire une planche ou une énigme déjà atteinte
  const som = $('#btn-sommaire');
  som.addEventListener('click', () => openSommaire(app, 5, som));
}
