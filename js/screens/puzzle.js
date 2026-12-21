// Écran d'énigme : monte le gabarit et la logique de l'étape, et sauvegarde la réussite.
import { mount } from '../dc-lite.js';

export async function init(root, app, def) {
  const tpl = root.querySelector('#dc-tpl');
  if (!tpl) return;
  const { Component } = await import('../puzzles/' + def.id + '.js');
  if (app.current !== def.id) return;
  const html = tpl.innerHTML;
  const comp = mount(root, html, def.ch === 4 ? withAlert(Component) : Component, c => {
    if (c.state.solved && (app.state.solved || 0) < def.step) {
      app.saveState({ solved: def.step });
    }
  });
  // On revient sur une énigme déjà résolue (bouton Retour) : elle s'affiche résolue, la suite reste ouverte.
  if ((app.state.solved || 0) >= def.step && comp.alreadySolved) comp.setState(comp.alreadySolved());
}

// Alerte sous « Vérifier » : chaque appui donne une réponse visible, même quand Archibald répète la même phrase.
// « Incomplet » quand il manque quelque chose, « Pas encore » quand c'est faux, « Bien vu » quand un palier est franchi.
const INCOMPLET = /^(Il reste|Remplis|Écris|Choisis|Touche|Compare d'abord)/;
export function withAlert(Component) {
  return class extends Component {
    setState(patch) {
      if (!this._inCheck && this.state && this.state._alert) {
        const p = typeof patch === 'function' ? patch(this.state) : patch;
        return super.setState(Object.assign({}, p, { _alert: null }));
      }
      return super.setState(patch);
    }
    check() {
      const strip = st => { const o = Object.assign({}, st); delete o.msg; delete o._alert; delete o._n; return JSON.stringify(o); };
      const before = strip(this.state);
      this._inCheck = true;
      try { super.check(); } finally { this._inCheck = false; }
      if (this.state.solved) return;
      const msg = this.state.msg || '';
      const kind = strip(this.state) !== before ? 'ok' : (INCOMPLET.test(msg) ? 'incomplet' : 'faux');
      this._inCheck = true;
      super.setState({ _alert: kind, _n: (this.state._n || 0) + 1 });
      this._inCheck = false;
    }
    renderVals() {
      const v = super.renderVals();
      const a = this.state._alert;
      const T = { ok: '✓ Bien vu ! Continue.', incomplet: '✗ Incomplet : regarde ce que dit Archibald.', faux: '✗ Pas encore : la réponse est fausse. Écoute Archibald.' };
      return Object.assign(v, {
        alertOn: !!a && !this.state.solved, alertTxt: a ? T[a] : '',
        alertBg: a === 'ok' ? '#2E5A2E' : '#8E2A21', alertLine: a === 'ok' ? '#8FBF7A' : '#E0A08A',
        alertAnim: a === 'ok' ? 'none' : ((this.state._n || 0) % 2 ? 'nudgeA' : 'nudgeB')
      });
    }
  };
}
