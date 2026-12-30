// Carnet du chapitre 6 : se remplit selon la progression sauvegardée du chapitre 6.
import { PASSWORDS6 } from '../state.js';
import { openSommaire } from '../sommaire.js';

const PW = Object.fromEntries(Object.entries(PASSWORDS6).map(([k, v]) => [v.solved, k]));
const CLUES = [
  [1, 'Un plan ancien se cale sur des repères qui n\'ont pas bougé : l\'église, le pont, la fontaine. En 1868, la voie passait sur la borne.'],
  [2, 'Courbes de niveau serrées = pente forte. Un train ne tourne pas sec et ne grimpe pas : vingt mètres de détour épargnent la borne.'],
  [3, 'Dans un débat, chaque objection a sa preuve : la page romaine, le tracé, le registre des voisins, le gabarit de M. Delorme.']
];
const LAST = 'Léonie a gardé son carnet. Sa dernière page s\'adresse à l\'enquêteur attentif.';
const PLACES = [
  [1, 'Les archives de la ville : visitées'],
  [2, 'Le champ de la borne, en 1868 : visité'],
  [3, 'La salle du conseil municipal : visitée']
];
const ROMAN = ['I', 'II', 'III', 'IV'];
const PAGE = ['15 octobre 1868. J\'ai vu les Romains, la Révolution, les Gaulois,', 'les premiers paysans et Athènes. Ce soir, je reste à Mirebourg :', 'c\'est ici que je veux vivre. To the attentive investigator: thank you.', 'Keep your eyes open, and the past will never be lost.', 'À l\'enquêteur attentif : mes pages sont les tiennes, maintenant.'];

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function init(root, app) {
  const $ = s => root.querySelector(s);
  const st = app.states[6];
  const solved = st.solved || 0;
  const finished = st.screen === 'c6-carnet' || st.screen === 'c6-planche-14' || st.screen === 'c6-frise';

  $('#nb-name').textContent = (app.states[1] && app.states[1].codeName) || 'un enquêteur sans nom';

  // Indices
  const ol = $('#nb-clues');
  const shown = CLUES.filter(c => c[0] <= solved).map(c => c[1]);
  if (finished) shown.push(LAST);
  if (!shown.length) ol.appendChild(el('li', 'color: #7A6444', 'Aucun indice pour l\'instant. Commence par les archives de la ville !'));
  shown.forEach((t, i) => {
    const li = el('li', 'display: flex; gap: 10px');
    li.appendChild(el('span', "width: 30px; flex-shrink: 0; font-family: 'IM Fell English SC', serif; color: #8E2A21", ROMAN[i] + '.'));
    li.appendChild(el('span', null, t));
    ol.appendChild(li);
  });
  if (solved < 3) {
    const li = el('li', 'display: flex; gap: 10px; color: #7A6444');
    li.appendChild(el('span', "width: 30px; flex-shrink: 0; font-family: 'IM Fell English SC', serif", ROMAN[shown.length] + '.'));
    li.appendChild(el('span', null, '… à découvrir à l\'étape ' + ROMAN[solved] + '.'));
    ol.appendChild(li);
  }

  // La dernière page de Léonie : lisible à la fin du chapitre
  const box = $('#nb-page');
  if (finished) {
    const paper = el('div', 'position: relative; padding: 10px 14px 8px; transform: rotate(-1.5deg); box-shadow: 1px 3px 6px rgba(40,20,0,0.45); clip-path: polygon(0 3%, 20% 0, 46% 2%, 70% 0, 100% 2%, 98% 50%, 100% 98%, 70% 100%, 40% 97%, 14% 100%, 0 97%, 2% 50%)');
    paper.className = 'report';
    PAGE.forEach(t => paper.appendChild(el('span', "display: block; font-family: 'Kalam', cursive; font-size: 14px; line-height: 1.28; color: #2A1A0E", t)));
    paper.appendChild(el('span', "display: block; text-align: right; font-family: 'Kalam', cursive; font-size: 16px; font-weight: 700; color: #2A1A0E", '— Léonie'));
    box.appendChild(paper);
  } else {
    const q = el('div', "height: 112px; border: 1.5px dashed #7A6444; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-family: 'Kalam', cursive; font-size: 17px; color: #7A6444", 'La sixième page attend au pied de la borne, en 1868…');
    box.appendChild(q);
  }

  // Tampon du dernier mot de passe
  // (chapitre fini : plus besoin du mot de passe, la dernière page prend sa place)
  if (solved >= 1 && !finished) $('#nb-pw').textContent = PW[solved];
  else $('#nb-stamp').hidden = true;

  $('#c6-seal').style.display = solved >= 1 ? '' : 'none';
  const ul = $('#nb-places');
  PLACES.forEach(([k, name]) => {
    const done = solved >= k;
    const li = el('li', 'display: flex; align-items: center; gap: 10px' + (done ? '' : '; color: #7A6444'));
    li.appendChild(el('span', done
      ? 'width: 16px; height: 16px; flex-shrink: 0; background: #8E2A21; border: 1.5px solid #5A1812; border-radius: 45% 55% 50% 50%'
      : 'width: 16px; height: 16px; flex-shrink: 0; border: 1.2px dashed #5A3A1C; border-radius: 50%'));
    li.appendChild(el('span', null, done ? name : 'Lieu encore secret…'));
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
  som.addEventListener('click', () => openSommaire(app, 6, som));
}
