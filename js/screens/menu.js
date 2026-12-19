// « Ouvrir l'enquête » : nouvelle enquête, reprise, mot de passe d'étape, carnet, chapitres, page pour les parents.
// (La couverture, elle, n'a qu'un lien vers cet écran.)
import { freshState, applyPassword, resumeLabel, reset, applyPassword2, resumeLabel2, save2, freshState2, lastChapter, reset2 } from '../state.js';

export function init(root, app) {
  const $ = sel => root.querySelector(sel);
  const store = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const st2 = () => app.states[2];
  const label2 = resumeLabel2(st2());
  // « Reprendre » rouvre le dernier chapitre joué ; le chapitre 1 garde son libellé d'origine.
  const on2 = lastChapter(store) === 2 && !!label2;
  const label = on2 ? (label2.startsWith('Chapitre terminé') ? 'Chapitre 2 terminé · Épilogue' : 'Chapitre 2 · ' + label2) : resumeLabel(app.state);
  if (on2) $('#btn-carnet').setAttribute('href', '#c2-carnet');
  const resumeBtn = $('#btn-resume');
  if (label) { $('#resume-label').textContent = label; }
  else { resumeBtn.disabled = true; resumeBtn.style.opacity = '0.4'; $('#resume-label').textContent = 'Aucune partie sur cet appareil'; }
  const label1 = resumeLabel(app.state);
  $('#ch1-status').textContent = !label1 ? 'à commencer' : label1.startsWith('Chapitre terminé') ? 'résolu ✓' : 'en cours · ' + label1.split(' · ')[0];

  // Chapitre 2 : caché tant que son code n'a pas été tapé, puis un lien vers le chapitre.
  const ch2Btn = $('#btn-ch2');
  const showCh2 = () => {
    const s = st2(), l = resumeLabel2(s);
    if (!s.unlocked) return;
    $('#ch2-locked').hidden = true; ch2Btn.hidden = false;
    $('#ch2-row').style.color = '#2A1A0E';
    $('#ch2-status').style.color = '#8E2A21';
    $('#ch2-status').textContent = !l ? 'à commencer' : l.startsWith('Chapitre terminé') ? 'résolu ✓' : 'en cours · ' + l.split(' · ')[0];
  };
  const openCh2 = () => {
    const s = st2();
    if (!s.startedAt) { s.startedAt = Date.now(); s.screen = 'c2-planche-1'; save2(store, s); }
    app.go(s.screen);
  };
  showCh2();
  ch2Btn.addEventListener('click', openCh2);

  // Recommencer le chapitre 2 : deux appuis ; le chapitre reste ouvert et le chapitre 1 n'est pas touché.
  const restartRow = $('#ch2-restart-row'), restartBtn = $('#btn-ch2-restart'), restartMsg = $('#ch2-restart-msg');
  const showRestart = () => { const s = st2(); restartRow.hidden = !(s.unlocked && s.startedAt); };
  showRestart();
  let restartArmed = false;
  restartBtn.addEventListener('click', () => {
    if (!restartArmed) { restartArmed = true; restartBtn.textContent = 'Oui, recommencer'; restartMsg.textContent = 'Les énigmes seront à refaire.'; return; }
    app.states[2] = reset2(store);
    openCh2();
  });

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
  resumeBtn.addEventListener('click', () => { if (label) app.go(on2 ? st2().screen : app.state.screen); });

  const form = $('#code-form'), toggle = $('#btn-code'), input = $('#code'), msg = $('#code-msg');
  toggle.addEventListener('click', () => {
    form.hidden = !form.hidden;
    toggle.setAttribute('aria-expanded', String(!form.hidden));
    if (!form.hidden) input.focus();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const r = applyPassword(app.state, input.value);
    if (!r.ok) {
      const r2 = applyPassword2(st2(), input.value);
      if (r2.ok) {
        app.states[2] = r2.state;
        save2(store, r2.state);
        if (r2.unlock) { app.toast('Le chapitre 2 est ouvert : Le Serment de la fontaine.'); openCh2(); }
        else { app.toast('Mot de passe ' + r2.key + ' accepté. L\'enquête reprend !'); app.go(r2.state.screen); }
        return;
      }
    }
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
    app.states[2] = freshState2();
    save2(store, app.states[2]);
    eraseMsg.textContent = 'Partie effacée.';
    erase.disabled = true; erase.textContent = 'Effacer la partie sur cet appareil';
    resumeBtn.disabled = true; resumeBtn.style.opacity = '0.4'; $('#resume-label').textContent = 'Aucune partie sur cet appareil';
    $('#ch1-status').textContent = 'à commencer';
    ch2Btn.hidden = true; $('#ch2-locked').hidden = false; restartRow.hidden = true;
    $('#ch2-row').style.color = '#7A6444'; $('#ch2-status').style.color = ''; $('#ch2-status').textContent = 'avec un code';
  });
}
