// Logique de l'étape 2, reprise telle quelle de la maquette.
import { DCLogic } from '../dc-lite.js';

const TREES = [
  { key: 'A', x: 93, y: 283 },
  { key: 'B', x: 60, y: 348 },
  { key: 'C', x: 377, y: 275 },
  { key: 'D', x: 348, y: 143 }
];
const WRONG = {
  B: "South, c'est le sud. Elle a écrit north : le nord, en haut du plan.",
  C: "Ce pont-là date de 2009. Elle a écrit old bridge : le vieux pont.",
  D: "Celui-ci est dans la cour de l'école, loin de la rivière. Elle a écrit north of the river, next to the old bridge."
};
const HINTS = [
  'Les mots importants : north = nord, river = rivière, old = vieux, bridge = pont, big tree = grand arbre.',
  'Sur le plan, le nord est en haut. Il y a deux ponts : lequel est le vieux ?',
  'Cherche le grand arbre en haut de la rivière, à côté du pont de pierre.'
];
class Component extends DCLogic {
  constructor(props) { super(props); this.state = { tried: {}, last: null, hint: 0, solved: false, revealed: false }; }
  renderVals() {
    const s = this.state;
    let archi = "De l'anglais ! Léonie écrivait certaines pages en anglais, pour que les curieux ne les lisent pas. Raté pour elle : je parle couramment anglais. Hello. Voilà.";
    if (s.solved && s.revealed) archi = "Voilà : au nord de la rivière, à côté du vieux pont, sous un grand arbre. Seul l'arbre A respecte les trois.";
    else if (s.solved) archi = "Tree, c'est arbre ? J'avais compris three, trois. Ce qui explique pourquoi je comptais les arbres.";
    else if (s.last && WRONG[s.last]) archi = WRONG[s.last];
    const trees = TREES.map(t => {
      const ok = s.solved && t.key === 'A';
      const bad = !!s.tried[t.key] && t.key !== 'A';
      return {
        key: t.key, x: t.x, y: t.y,
        label: 'Arbre ' + t.key + (bad ? ', déjà essayé' : ''),
        pressed: ok ? 'true' : 'false',
        ring: ok ? '#8E2A21' : (bad ? 'rgba(58,36,18,0.25)' : 'rgba(58,36,18,0.55)'),
        bg: ok ? '#8E2A21' : (bad ? '#E0973A' : '#EFE3C2'),
        fg: ok ? '#F3E9D2' : '#2A1A0E',
        pick: () => this.pick(t.key)
      };
    });
    return {
      archi, trees,
      tried: Object.keys(s.tried).length,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Bien joué, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick()
    };
  }
  pick(k) {
    if (this.state.solved) return;
    const tried = Object.assign({}, this.state.tried, { [k]: true });
    this.setState({ tried, last: k, solved: k === 'A' });
  }
  // état d'une énigme déjà résolue, quand on y revient avec le bouton Retour
  alreadySolved() { return { solved: true, tried: Object.assign({}, this.state.tried, { A: true }) }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState({ solved: true, revealed: true, tried: Object.assign({}, this.state.tried, { A: true }) });
  }
}

export { Component };
