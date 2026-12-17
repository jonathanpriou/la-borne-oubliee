// « Ouvrir l'enquête » : nouvelle enquête, reprise, mot de passe d'étape, carnet, chapitres, page pour les parents.
// (La couverture, elle, n'a qu'un lien vers cet écran.)
import { freshState, applyPassword, resumeLabel, reset } from '../state.js';

export function init(root, app) {
  const $ = sel => root.querySelector(sel);
  const label = resumeLabel(app.state);
  const resumeBtn = $('#btn-resume');
  if (label) { $('#resume-label').textContent = label; }
  else { resumeBtn.disabled = true; resumeBtn.style.opacity = '0.4'; $('#resume-label').textContent = 'Aucune partie sur cet appareil'; }
  $('#ch1-status').textContent = !label ? 'à commencer' : label.startsWith('Chapitre terminé') ? 'résolu ✓' : 'en cours · ' + label.split(' · ')[0];

  const startNew = () => {
    try { reset(window.localStorage); } catch (e) { /* stockage indisponible */ }
    app.state = freshState();
    app.state.startedAt = Date.now();
    app.saveState();
    app.go('planche-1');
  };
  // « Nouvelle enquête » repart du début, sans question : pour continuer, il y a « Reprendre l'enquête »
  // et, si l'appareil a oublié la partie, les mots de passe d'étape.
  $('#btn-new').addEventListener('click', startNew);
  resumeBtn.addEventListener('click', () => { if (label) app.go(app.state.screen); });

  const form = $('#code-form'), toggle = $('#btn-code'), input = $('#code'), msg = $('#code-msg');
  toggle.addEventListener('click', () => {
    form.hidden = !form.hidden;
    toggle.setAttribute('aria-expanded', String(!form.hidden));
    if (!form.hidden) input.focus();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const r = applyPassword(app.state, input.value);
    if (!r.ok) { msg.textContent = "Ce mot de passe n'existe pas. Vérifie ton cahier : par exemple PLUME-1."; input.select(); return; }
    app.state = r.state;
    app.saveState();
    app.toast('Mot de passe ' + r.key + ' accepté. L\'enquête reprend !');
    app.go(app.state.screen);
  });

  // Page pour les parents
  const parents = $('#parents'), openP = $('#btn-parents');
  const closeParents = () => { parents.hidden = true; openP.focus(); };
  openP.addEventListener('click', () => { parents.hidden = false; $('#parents-close').focus(); });
  $('#parents-close').addEventListener('click', closeParents);
  parents.addEventListener('keydown', e => { if (e.key === 'Escape') closeParents(); });
  // Effacer la partie : deux appuis, pour éviter un effacement par mégarde
  const erase = $('#btn-erase'), eraseMsg = $('#erase-msg');
  if (!label) { erase.disabled = true; eraseMsg.textContent = 'Aucune partie enregistrée.'; }
  let armed = false;
  erase.addEventListener('click', () => {
    if (!armed) { armed = true; erase.textContent = 'Confirmer l\'effacement'; eraseMsg.textContent = 'La progression et le nom de code seront supprimés.'; return; }
    try { reset(window.localStorage); } catch (e) { /* stockage indisponible */ }
    app.state = freshState();
    eraseMsg.textContent = 'Partie effacée.';
    erase.disabled = true; erase.textContent = 'Effacer la partie sur cet appareil';
    resumeBtn.disabled = true; resumeBtn.style.opacity = '0.4'; $('#resume-label').textContent = 'Aucune partie sur cet appareil';
    $('#ch1-status').textContent = 'à commencer';
  });
}
