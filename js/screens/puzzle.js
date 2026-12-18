// Écran d'énigme : monte le gabarit et la logique de l'étape, et sauvegarde la réussite.
import { mount } from '../dc-lite.js';

export async function init(root, app, def) {
  const tpl = root.querySelector('#dc-tpl');
  if (!tpl) return;
  const { Component } = await import('../puzzles/' + def.id + '.js');
  if (app.current !== def.id) return;
  const html = tpl.innerHTML;
  const comp = mount(root, html, Component, c => {
    if (c.state.solved && (app.state.solved || 0) < def.step) {
      app.saveState({ solved: def.step });
    }
  });
  // On revient sur une énigme déjà résolue (bouton Retour) : elle s'affiche résolue, la suite reste ouverte.
  if ((app.state.solved || 0) >= def.step && comp.alreadySolved) comp.setState(comp.alreadySolved());
}
