// « Ouvrir l'enquête » : nouvelle enquête, reprise, mot de passe d'étape, carnet, chapitres, page pour les parents.
// (La couverture, elle, n'a qu'un lien vers cet écran.)
import { freshState, applyPassword, resumeLabel, reset, applyPassword2, resumeLabel2, save2, freshState2, lastChapter, reset2, applyPassword3, resumeLabel3, save3, freshState3, reset3, applyPassword4, resumeLabel4, save4, freshState4, reset4, applyPassword5, resumeLabel5, save5, freshState5, reset5, applyPassword6, resumeLabel6, save6, freshState6, reset6 } from '../state.js';

export function init(root, app) {
  const $ = sel => root.querySelector(sel);
  const store = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const st2 = () => app.states[2];
  const label2 = resumeLabel2(st2());
  // « Reprendre » rouvre le dernier chapitre joué ; le chapitre 1 garde son libellé d'origine.
  const st3 = () => app.states[3];
  const label3 = resumeLabel3(st3());
  const st4 = () => app.states[4];
  const label4 = resumeLabel4(st4());
  const st5 = () => app.states[5];
  const label5 = resumeLabel5(st5());
  const st6 = () => app.states[6];
  const label6 = resumeLabel6(st6());
  const on6 = lastChapter(store) === 6 && !!label6;
  const on5 = !on6 && lastChapter(store) === 5 && !!label5;
  const on4 = !on6 && !on5 && lastChapter(store) === 4 && !!label4;
  const on3 = !on6 && !on5 && !on4 && lastChapter(store) === 3 && !!label3;
  const on2 = !on6 && !on5 && !on4 && !on3 && lastChapter(store) === 2 && !!label2;
  const label = on6 ? (label6.startsWith('Chapitre terminé') ? 'Chapitre 6 terminé · La dernière page' : 'Chapitre 6 · ' + label6) : on5 ? (label5.startsWith('Chapitre terminé') ? 'Chapitre 5 terminé · Épilogue' : 'Chapitre 5 · ' + label5) : on4 ? (label4.startsWith('Chapitre terminé') ? 'Chapitre 4 terminé · Épilogue' : 'Chapitre 4 · ' + label4) : on3 ? (label3.startsWith('Chapitre terminé') ? 'Chapitre 3 terminé · Épilogue' : 'Chapitre 3 · ' + label3)
    : on2 ? (label2.startsWith('Chapitre terminé') ? 'Chapitre 2 terminé · Épilogue' : 'Chapitre 2 · ' + label2) : resumeLabel(app.state);
  if (on2) $('#btn-carnet').setAttribute('href', '#c2-carnet');
  if (on3) $('#btn-carnet').setAttribute('href', '#c3-carnet');
  if (on4) $('#btn-carnet').setAttribute('href', '#c4-carnet');
  if (on5) $('#btn-carnet').setAttribute('href', '#c5-carnet');
  if (on6) $('#btn-carnet').setAttribute('href', '#c6-carnet');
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
    const imm2 = $('#btn-ch2-imm'); if (imm2) { imm2.hidden = false; imm2.style.display = 'flex'; }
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

  // Chapitre 3 : même principe, ouvert à la fin du chapitre 2 ou avec son code.
  const ch3Btn = $('#btn-ch3');
  const showCh3 = () => {
    const s = st3(), l = resumeLabel3(s);
    if (!s.unlocked) return;
    $('#ch3-locked').hidden = true; ch3Btn.hidden = false;
    const imm3 = $('#btn-ch3-imm'); if (imm3) { imm3.hidden = false; imm3.style.display = 'flex'; }
    $('#ch3-row').style.color = '#2A1A0E';
    $('#ch3-status').style.color = '#8E2A21';
    $('#ch3-status').textContent = !l ? 'à commencer' : l.startsWith('Chapitre terminé') ? 'résolu ✓' : 'en cours · ' + l.split(' · ')[0];
  };
  const openCh3 = () => {
    const s = st3();
    if (!s.startedAt) { s.startedAt = Date.now(); s.screen = 'c3-planche-1'; save3(store, s); }
    app.go(s.screen);
  };
  showCh3();
  ch3Btn.addEventListener('click', openCh3);
  const restart3Row = $('#ch3-restart-row'), restart3Btn = $('#btn-ch3-restart'), restart3Msg = $('#ch3-restart-msg');
  restart3Row.hidden = !(st3().unlocked && st3().startedAt);
  let restart3Armed = false;
  restart3Btn.addEventListener('click', () => {
    if (!restart3Armed) { restart3Armed = true; restart3Btn.textContent = 'Oui, recommencer'; restart3Msg.textContent = 'Les énigmes seront à refaire.'; return; }
    app.states[3] = reset3(store);
    openCh3();
  });

  // Chapitre 4 : même principe, ouvert à la fin du chapitre 3 ou avec son code.
  const ch4Btn = $('#btn-ch4');
  const showCh4 = () => {
    const s = st4(), l = resumeLabel4(s);
    if (!s.unlocked) return;
    $('#ch4-locked').hidden = true; ch4Btn.hidden = false;
    const imm4 = $('#btn-ch4-imm'); if (imm4) { imm4.hidden = false; imm4.style.display = 'flex'; }
    $('#ch4-row').style.color = '#2A1A0E';
    $('#ch4-status').style.color = '#8E2A21';
    $('#ch4-status').textContent = !l ? 'à commencer' : l.startsWith('Chapitre terminé') ? 'résolu ✓' : 'en cours · ' + l.split(' · ')[0];
  };
  const openCh4 = () => {
    const s = st4();
    if (!s.startedAt) { s.startedAt = Date.now(); s.screen = 'c4-planche-1'; save4(store, s); }
    app.go(s.screen);
  };
  showCh4();
  ch4Btn.addEventListener('click', openCh4);
  const restart4Row = $('#ch4-restart-row'), restart4Btn = $('#btn-ch4-restart'), restart4Msg = $('#ch4-restart-msg');
  restart4Row.hidden = !(st4().unlocked && st4().startedAt);
  let restart4Armed = false;
  restart4Btn.addEventListener('click', () => {
    if (!restart4Armed) { restart4Armed = true; restart4Btn.textContent = 'Oui, recommencer'; restart4Msg.textContent = 'Les énigmes seront à refaire.'; return; }
    app.states[4] = reset4(store);
    openCh4();
  });

  // Chapitre 5 : même principe, ouvert à la fin du chapitre 4 ou avec son code.
  const ch5Btn = $('#btn-ch5');
  const showCh5 = () => {
    const s = st5(), l = resumeLabel5(s);
    if (!s.unlocked) return;
    $('#ch5-locked').hidden = true; ch5Btn.hidden = false;
    const imm5 = $('#btn-ch5-imm'); if (imm5) { imm5.hidden = false; imm5.style.display = 'flex'; }
    $('#ch5-row').style.color = '#2A1A0E';
    $('#ch5-status').style.color = '#8E2A21';
    $('#ch5-status').textContent = !l ? 'à commencer' : l.startsWith('Chapitre terminé') ? 'résolu ✓' : 'en cours · ' + l.split(' · ')[0];
  };
  const openCh5 = () => {
    const s = st5();
    if (!s.startedAt) { s.startedAt = Date.now(); s.screen = 'c5-planche-1'; save5(store, s); }
    app.go(s.screen);
  };
  showCh5();
  ch5Btn.addEventListener('click', openCh5);
  const restart5Row = $('#ch5-restart-row'), restart5Btn = $('#btn-ch5-restart'), restart5Msg = $('#ch5-restart-msg');
  restart5Row.hidden = !(st5().unlocked && st5().startedAt);
  let restart5Armed = false;
  restart5Btn.addEventListener('click', () => {
    if (!restart5Armed) { restart5Armed = true; restart5Btn.textContent = 'Oui, recommencer'; restart5Msg.textContent = 'Les énigmes seront à refaire.'; return; }
    app.states[5] = reset5(store);
    openCh5();
  });

  // Chapitre 6 : même principe, ouvert à la fin du chapitre 5 ou avec son code.
  const ch6Btn = $('#btn-ch6');
  const showCh6 = () => {
    const s = st6(), l = resumeLabel6(s);
    if (!s.unlocked) return;
    $('#ch6-locked').hidden = true; ch6Btn.hidden = false;
    $('#ch6-row').style.color = '#2A1A0E';
    $('#ch6-status').style.color = '#8E2A21';
    $('#ch6-status').textContent = !l ? 'à commencer' : l.startsWith('Chapitre terminé') ? 'résolu ✓' : 'en cours · ' + l.split(' · ')[0];
  };
  const openCh6 = () => {
    const s = st6();
    if (!s.startedAt) { s.startedAt = Date.now(); s.screen = 'c6-planche-1'; save6(store, s); }
    app.go(s.screen);
  };
  showCh6();
  ch6Btn.addEventListener('click', openCh6);
  const restart6Row = $('#ch6-restart-row'), restart6Btn = $('#btn-ch6-restart'), restart6Msg = $('#ch6-restart-msg');
  restart6Row.hidden = !(st6().unlocked && st6().startedAt);
  let restart6Armed = false;
  restart6Btn.addEventListener('click', () => {
    if (!restart6Armed) { restart6Armed = true; restart6Btn.textContent = 'Oui, recommencer'; restart6Msg.textContent = 'Les énigmes seront à refaire.'; return; }
    app.states[6] = reset6(store);
    openCh6();
  });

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
  resumeBtn.addEventListener('click', () => { if (label) app.go(on6 ? st6().screen : on5 ? st5().screen : on4 ? st4().screen : on3 ? st3().screen : on2 ? st2().screen : app.state.screen); });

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
      const r3 = applyPassword3(st3(), input.value);
      if (r3.ok) {
        app.states[3] = r3.state;
        save3(store, r3.state);
        if (r3.unlock) { app.toast('Le chapitre 3 est ouvert : Le Feu de l\'oppidum.'); openCh3(); }
        else { app.toast('Mot de passe ' + r3.key + ' accepté. L\'enquête reprend !'); app.go(r3.state.screen); }
        return;
      }
      const r4 = applyPassword4(st4(), input.value);
      if (r4.ok) {
        app.states[4] = r4.state;
        save4(store, r4.state);
        if (r4.unlock) { app.toast('Le chapitre 4 est ouvert : La Pierre levée.'); openCh4(); }
        else { app.toast('Mot de passe ' + r4.key + ' accepté. L\'enquête reprend !'); app.go(r4.state.screen); }
        return;
      }
      const r5 = applyPassword5(st5(), input.value);
      if (r5.ok) {
        app.states[5] = r5.state;
        save5(store, r5.state);
        if (r5.unlock) { app.toast('Le chapitre 5 est ouvert : La Chouette d\'Athéna.'); openCh5(); }
        else { app.toast('Mot de passe ' + r5.key + ' accepté. L\'enquête reprend !'); app.go(r5.state.screen); }
        return;
      }
      const r6 = applyPassword6(st6(), input.value);
      if (r6.ok) {
        app.states[6] = r6.state;
        save6(store, r6.state);
        if (r6.unlock) { app.toast('Le chapitre 6 est ouvert : La Dernière Page.'); openCh6(); }
        else { app.toast('Mot de passe ' + r6.key + ' accepté. L\'enquête reprend !'); app.go(r6.state.screen); }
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
    app.states[3] = freshState3();
    save3(store, app.states[3]);
    app.states[4] = freshState4();
    save4(store, app.states[4]);
    app.states[5] = freshState5();
    save5(store, app.states[5]);
    app.states[6] = freshState6();
    save6(store, app.states[6]);
    eraseMsg.textContent = 'Partie effacée.';
    erase.disabled = true; erase.textContent = 'Effacer la partie sur cet appareil';
    resumeBtn.disabled = true; resumeBtn.style.opacity = '0.4'; $('#resume-label').textContent = 'Aucune partie sur cet appareil';
    $('#ch1-status').textContent = 'à commencer';
    ch2Btn.hidden = true; $('#ch2-locked').hidden = false; restartRow.hidden = true;
    $('#ch2-row').style.color = '#7A6444'; $('#ch2-status').style.color = ''; $('#ch2-status').textContent = 'avec un code';
    ch3Btn.hidden = true; $('#ch3-locked').hidden = false; restart3Row.hidden = true;
    $('#ch3-row').style.color = '#7A6444'; $('#ch3-status').style.color = ''; $('#ch3-status').textContent = 'avec un code';
    ch4Btn.hidden = true; $('#ch4-locked').hidden = false; restart4Row.hidden = true; { const i4 = $('#btn-ch4-imm'); if (i4) { i4.hidden = true; i4.style.display = 'none'; } }
    $('#ch4-row').style.color = '#7A6444'; $('#ch4-status').style.color = ''; $('#ch4-status').textContent = 'avec un code';
    ch5Btn.hidden = true; $('#ch5-locked').hidden = false; restart5Row.hidden = true; { const i5 = $('#btn-ch5-imm'); if (i5) { i5.hidden = true; i5.style.display = 'none'; } }
    $('#ch5-row').style.color = '#7A6444'; $('#ch5-status').style.color = ''; $('#ch5-status').textContent = 'avec un code';
    ch6Btn.hidden = true; $('#ch6-locked').hidden = false; restart6Row.hidden = true;
    $('#ch6-row').style.color = '#7A6444'; $('#ch6-status').style.color = ''; $('#ch6-status').textContent = 'avec un code';
  });
}
