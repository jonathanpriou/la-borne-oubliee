// Écran d'énigme : monte le gabarit et la logique de l'étape, et sauvegarde la réussite.
import { mount } from '../dc-lite.js';

export async function init(root, app, def) {
  const tpl = root.querySelector('#dc-tpl');
  if (!tpl) return;
  const { Component } = await import('../puzzles/' + def.id + '.js');
  if (app.current !== def.id) return;
  const html = tpl.innerHTML;
  mount(root, html, Component, comp => {
    if (comp.state.solved && (app.state.solved || 0) < def.step) {
      app.saveState({ solved: def.step });
    }
  });
}
