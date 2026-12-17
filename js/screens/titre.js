// Écran titre : nouvelle enquête, reprise, mot de passe d'étape.
import { freshState, applyPassword, resumeLabel, reset } from '../state.js';

export function init(root, app) {
  const $ = sel => root.querySelector(sel);
  const label = resumeLabel(app.state);
  const resumeBtn = $('#btn-resume');
  if (label) { $('#resume-label').textContent = label; }
  else { resumeBtn.disabled = true; resumeBtn.style.opacity = '0.4'; $('#resume-label').textContent = 'Aucune partie sur cet appareil'; }

  const startNew = () => {
    try { reset(window.localStorage); } catch (e) { /* stockage indisponible */ }
    app.state = freshState();
    app.state.startedAt = Date.now();
    app.saveState();
    app.go('planche-1');
  };
  $('#btn-new').addEventListener('click', () => {
    if (label) { $('#confirm-new').hidden = false; $('#confirm-no').focus(); }
    else startNew();
  });
  $('#confirm-no').addEventListener('click', () => { $('#confirm-new').hidden = true; $('#btn-new').focus(); });
  $('#confirm-yes').addEventListener('click', startNew);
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
}
