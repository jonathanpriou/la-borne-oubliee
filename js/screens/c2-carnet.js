// Carnet du chapitre 2 : se remplit selon la progression sauvegardée du chapitre 2.
import { PASSWORDS2, save3 } from '../state.js';
import { openSommaire } from '../sommaire.js';

const PW = Object.fromEntries(Object.entries(PASSWORDS2).map(([k, v]) => [v.solved, k]));
const CLUES = [
  [1, 'Le serment avait lieu à midi, sur la place de la Fédération.'],
  [2, 'Le billet de plomb : « ce qui doit flotter demain dort déjà loin d\'ici ». La bannière !'],
  [3, 'Baptiste est innocent. Mme Lambert avait le long paquet.'],
  [4, 'Le chef-lieu du district est Montclair. La bannière est chez la brodeuse.']
];
const LAST = 'Le billet de L\'Ombre et la page de Léonie : la même écriture !';
const PLACES = [
  [1, 'La place de la Fédération'],
  [2, 'L\'imprimerie Garnier'],
  [3, 'La mairie'],
  [4, 'L\'atelier de la brodeuse, à Montclair']
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
// Proposition, à valider : ce que raconte la page retrouvée dans la hampe.
const PAGE = ['14 juillet 1868. Sur la place de la Fédération,', 'les anciens m\'ont raconté le serment de 1790 :', 'toute la ville, la main levée, autour de la', 'fontaine. J\'ai dessiné leur cocarde au dos', 'de ma page. Mirebourg n\'oublie rien.'];

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function init(root, app) {
  const $ = s => root.querySelector(s);
  const st = app.states[2];
  const solved = st.solved || 0;
  const finished = st.screen === 'c2-carnet' || st.screen === 'c2-planche-8';

  $('#nb-name').textContent = (app.states[1] && app.states[1].codeName) || 'un enquêteur sans nom';

  // Indices
  const ol = $('#nb-clues');
  const shown = CLUES.filter(c => c[0] <= solved).map(c => c[1]);
  if (finished) shown.push(LAST);
  if (!shown.length) ol.appendChild(el('li', 'color: #7A6444', 'Aucun indice pour l\'instant. Lis bien l\'affiche !'));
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

  // La page de Léonie : retrouvée à l'étape IV, dans la hampe de la bannière
  const box = $('#nb-page');
  if (solved >= 4) {
    const paper = el('div', 'position: relative; padding: 10px 14px 8px; transform: rotate(-1.5deg); box-shadow: 1px 3px 6px rgba(40,20,0,0.45); clip-path: polygon(0 3%, 20% 0, 46% 2%, 70% 0, 100% 2%, 98% 50%, 100% 98%, 70% 100%, 40% 97%, 14% 100%, 0 97%, 2% 50%)');
    paper.className = 'report';
    PAGE.forEach(t => paper.appendChild(el('span', "display: block; font-family: 'Kalam', cursive; font-size: 14.5px; line-height: 1.3; color: #2A1A0E", t)));
    paper.appendChild(el('span', "display: block; text-align: right; font-family: 'Kalam', cursive; font-size: 16px; font-weight: 700; color: #2A1A0E", '— Léonie'));
    box.appendChild(paper);
  } else {
    const q = el('div', "height: 112px; border: 1.5px dashed #7A6444; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-family: 'Kalam', cursive; font-size: 17px; color: #7A6444", 'Une page du carnet se cache quelque part en 1790…');
    box.appendChild(q);
  }

  // Tampon du dernier mot de passe
  if (solved >= 1) $('#nb-pw').textContent = PW[solved];
  else $('#nb-stamp').hidden = true;

  // Carte : cachet sur Mirebourg dès la première étape, sur Montclair à la quatrième
  $('#c2-seal-1').style.display = solved >= 1 ? '' : 'none';
  $('#c2-seal-2').style.display = solved >= 4 ? '' : 'none';
  const ul = $('#nb-places');
  PLACES.forEach(([k, name]) => {
    const done = solved >= k;
    const li = el('li', 'display: flex; align-items: center; gap: 10px' + (done ? '' : '; color: #7A6444'));
    li.appendChild(el('span', done
      ? 'width: 16px; height: 16px; flex-shrink: 0; background: #8E2A21; border: 1.5px solid #5A1812; border-radius: 45% 55% 50% 50%'
      : 'width: 16px; height: 16px; flex-shrink: 0; border: 1.2px dashed #5A3A1C; border-radius: 50%'));
    li.appendChild(el('span', null, done ? name + ' : visité' + (k <= 3 ? 'e' : '') : 'Lieu encore secret…'));
    ul.appendChild(li);
  });
  $('#nb-next').hidden = !finished;

  // Fermer : retour à l'écran en cours, ou au dossier si le chapitre est fini
  const close = $('#close-carnet');
  if (finished) close.textContent = 'Retour au dossier';
  // (si l'on relisait une ancienne planche, on y revient ; sinon au point de reprise)
  const from = app.from && !['titre', 'menu', 'carnet', 'c2-carnet', 'c3-carnet', 'c4-carnet', 'c5-carnet', 'c6-carnet'].includes(app.from) ? app.from : null;
  close.addEventListener('click', () => app.go(finished || app.from === 'menu' || !st.startedAt ? 'menu' : from || st.screen));

  // Chapitre 2 terminé : le chapitre 3 est ouvert, avec son code pour une autre tablette.
  const next3 = $('#nb-next3');
  if (finished && next3 && app.states[3]) {
    next3.hidden = false;
    $('#nb-go3').addEventListener('click', () => {
      const s3 = app.states[3];
      s3.unlocked = true;
      if (!s3.startedAt) { s3.startedAt = Date.now(); s3.screen = 'c3-planche-1'; }
      try { save3(window.localStorage, s3); } catch (e) { /* stockage indisponible */ }
      app.go(s3.screen);
    });
  }

  // Sommaire du chapitre : relire une planche ou une énigme déjà atteinte
  const som = $('#btn-sommaire');
  som.addEventListener('click', () => openSommaire(app, 2, som));
}
