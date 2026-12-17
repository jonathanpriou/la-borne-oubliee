// Écran provisoire (étape 1 de la construction) : il tient la place des écrans qui seront portés
// depuis la maquette aux étapes 2 et 3, pour pouvoir tester dès maintenant le parcours et la sauvegarde.
import { FLOW, screenIndex, nextScreen, PASSWORDS, STEP_TITLES, cleanCodeName } from '../state.js';

const PW = Object.fromEntries(Object.entries(PASSWORDS).map(([k, v]) => [v.solved, k]));

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

export function init(root, app, def) {
  const i = screenIndex(def.id);
  const next = nextScreen(def.id);
  const s = app.state;
  let body = '';
  if (def.id === 'planche-3') {
    body = `<label for="pseudo" style="font-family: 'IM Fell English SC', serif; font-size: 18px">Ton nom de code d'enquêteur</label>
<input id="pseudo" type="text" maxlength="12" autocomplete="off" placeholder="Œil-de-Lynx" value="${esc(s.codeName)}" style="min-height: 46px; box-sizing: border-box; background: transparent; border: none; border-bottom: 1.5px solid #3A2412; padding: 0 4px; font-family: 'Kalam', cursive; font-size: 22px; color: #2A1A0E">
<p style="margin: 0; font-family: 'IM Fell English', serif; font-style: italic; font-size: 14px">Douze lettres au plus. Jamais ton vrai nom.</p>`;
  } else if (def.kind === 'puzzle') {
    const done = s.solved >= def.step;
    body = done
      ? `<p style="margin: 0; font-size: 15px">Étape déjà résolue. Mot de passe : <strong style="font-family: 'Special Elite', monospace; font-size: 20px">${PW[def.step]}</strong></p>`
      : `<button type="button" id="simulate" class="btn-ghost" style="color: #2A1A0E; border-color: #2A1A0E">Simuler la réussite (test)</button>`;
  } else if (def.kind === 'notebook') {
    body = `<p style="margin: 0; font-size: 15px; line-height: 1.6">Nom de code : <strong>${esc(s.codeName || 'non choisi')}</strong><br>Étapes résolues : <strong>${s.solved} sur 4</strong><br>Fragments de la page : <strong>${s.solved} sur 4</strong></p>`;
  }
  root.innerHTML = `<div style="width: 1180px; height: 820px; box-sizing: border-box; padding: 20px 24px; background: radial-gradient(ellipse at 70% 30%, #1E2A3E 0%, #090D16 70%); display: flex; flex-direction: column; gap: 14px">
<header style="height: 48px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #6B5A33">
<button type="button" id="home" style="background: none; border: none; color: #EDE2C6; font-family: 'IM Fell English SC', serif; font-size: 24px; padding: 0; min-height: 44px">Le Carnet de Léonie</button>
<p style="margin: 0; font-size: 13px; letter-spacing: 0.24em; color: #C9B98F">ÉCRAN ${i + 1} SUR ${FLOW.length}</p>
${def.id === 'carnet' ? '<span></span>' : '<button type="button" id="open-carnet" class="btn-ghost" style="min-height: 44px; font-size: 14px; border-width: 1px; border-color: #B08A3E">Mon carnet</button>'}
</header>
<div style="flex: 1; display: flex; align-items: center; justify-content: center">
<section class="parch" style="width: 560px; box-sizing: border-box; padding: 28px 32px; color: #2A1A0E; border: 2px solid #05080F; outline: 1px solid #5A3A1C; outline-offset: -6px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 10px 24px rgba(0,0,0,0.6)">
<p style="margin: 0; font-family: 'Special Elite', monospace; font-size: 12px; letter-spacing: 0.16em; color: #5A4428">ÉCRAN PROVISOIRE · PORTÉ À L'ÉTAPE ${def.kind === 'puzzle' ? '3' : '2'} DE LA CONSTRUCTION</p>
<h1 style="margin: 0; font-family: 'IM Fell English SC', serif; font-weight: 400; font-size: 32px; line-height: 1.1">${esc(def.title)}</h1>
${body}
</section>
</div>
<footer style="height: 56px; flex-shrink: 0; display: flex; align-items: center; justify-content: flex-end; gap: 14px">
${def.id === 'carnet'
    ? '<button type="button" id="close-carnet" class="btn-red">Fermer le carnet</button>'
    : (next ? `<button type="button" id="next" class="btn-red"${def.kind === 'puzzle' && s.solved < def.step ? ' disabled' : ''}>Suite →</button>` : '')}
</footer>
</div>`;
  const $ = sel => root.querySelector(sel);
  $('#home').addEventListener('click', () => app.go('titre'));
  const oc = $('#open-carnet'); if (oc) oc.addEventListener('click', () => app.go('carnet'));
  const cc = $('#close-carnet'); if (cc) cc.addEventListener('click', () => app.go(app.state.screen === 'carnet' ? 'titre' : app.state.screen));
  const nx = $('#next'); if (nx) nx.addEventListener('click', () => {
    const p = $('#pseudo');
    if (p) app.saveState({ codeName: cleanCodeName(p.value) });
    app.go(next);
  });
  const sim = $('#simulate'); if (sim) sim.addEventListener('click', () => {
    app.saveState({ solved: Math.max(app.state.solved, def.step) });
    app.toast('Étape ' + def.step + ' (' + STEP_TITLES[def.step] + ') résolue. Mot de passe : ' + PW[def.step]);
    init(root, app, def);
  });
}
