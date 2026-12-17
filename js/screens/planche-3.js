// Planche III : l'enfant choisit son nom de code (sauvegardé au fil de la frappe).
import { cleanCodeName } from '../state.js';

export function init(root, app) {
  const input = root.querySelector('#pseudo');
  if (!input) return;
  input.setAttribute('maxlength', '12');
  input.setAttribute('autocomplete', 'off');
  input.value = app.state.codeName || '';
  input.addEventListener('input', () => app.saveState({ codeName: cleanCodeName(input.value) }));
  input.addEventListener('blur', () => { input.value = app.state.codeName; });
}
