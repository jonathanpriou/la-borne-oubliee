// Logique de l'étape 4, reprise telle quelle de la maquette.
import { DCLogic } from '../dc-lite.js';

const BEASTS = [
  { n: 1, desc: 'Petite et ronde, rouge à points noirs, six pattes.', ans: 'coccinelle' },
  { n: 2, desc: 'Corps mou, pas de pattes, des tentacules sur la tête, pas de coquille.', ans: 'limace' },
  { n: 3, desc: 'Corps mou, pas de pattes, des tentacules sur la tête, une coquille en spirale.', ans: 'escargot' }
];
const KEY = {
  1: { q: 'A-t-elle des pattes ?', short: 'Pattes ?', c: [['Oui', 2], ['Non', 4]] },
  2: { q: 'Combien de pattes ?', short: 'Combien ?', c: [['Six', 3], ['Huit', 'araignée'], ['Beaucoup', 'mille-pattes']] },
  3: { q: 'A-t-elle une carapace colorée qui cache des ailes ?', short: 'Carapace ?', c: [['Oui', 'coccinelle'], ['Non', 'fourmi']] },
  4: { q: 'A-t-elle une coquille ?', short: 'Coquille ?', c: [['Oui', 'escargot'], ['Non', 5]] },
  5: { q: 'A-t-elle des tentacules sur la tête ?', short: 'Tentacules ?', c: [['Oui', 'limace'], ['Non', 'ver de terre']] }
};
const ART = { 'coccinelle': 'une coccinelle', 'limace': 'une limace', 'escargot': 'un escargot', 'araignée': 'une araignée', 'mille-pattes': 'un mille-pattes', 'fourmi': 'une fourmi', 'ver de terre': 'un ver de terre' };
const LETTERS = ['A','B','C','D','E','É','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z'];
const HINTS = [
  'Commence toujours par la question 1 de la clé, et suis les réponses une par une.',
  'Les bêtes 2 et 3 se ressemblent beaucoup. Une seule question les sépare : laquelle ?',
  'Les initiales sont C, L et E. Ce mot existe, mais il lui manque un accent.'
];
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { sel: 0, node: { 0: 1, 1: 1, 2: 1 }, trail: { 0: [], 1: [], 2: [] }, res: {}, wheels: [0, 0, 0], msg: null, tries: 0, hint: 0, solved: false, revealed: false };
  }
  renderVals() {
    const s = this.state;
    const i = s.sel;
    const node = s.node[i];
    const found = typeof node === 'string';
    let archi = 'Des bêtes ? Je suis un oiseau, je les connais toutes. Surtout celles qui se mangent. Pardon. Concentrons-nous.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Voilà : coccinelle, limace, escargot. C, L, É : CLÉ, avec son accent.' : "Clic ! J'aurais pu l'ouvrir d'un coup de bec. Mais c'est bien aussi.";
    const beasts = BEASTS.map((b, k) => ({
      n: b.n, pressed: k === i ? 'true' : 'false',
      bg: k === i ? '#22385A' : 'transparent', fg: k === i ? '#EDE2C6' : '#2A1A0E',
      result: s.res[k] ? s.res[k] : 'à identifier',
      select: () => this.setState({ sel: k })
    }));
    const kn = found ? null : KEY[node];
    const trail = s.trail[i].length ? 'Ton chemin : ' + s.trail[i].join('  →  ') : 'Ton chemin dans la clé s\'affichera ici.';
    return {
      archi, beasts,
      desc: 'Bête ' + BEASTS[i].n + ' — ' + BEASTS[i].desc,
      asking: !found, found,
      qn: found ? '' : node, qtext: kn ? kn.q : '',
      choices: kn ? kn.c.map(([label, to]) => ({ label, go: () => this.answer(label, to) })) : [],
      foundText: found ? ART[node] + '.' : '',
      trail,
      restart: () => this.restart(),
      wheels: s.wheels.map((w, k) => ({
        letter: LETTERS[w],
        upLabel: 'Molette ' + (k + 1) + ' : lettre suivante', downLabel: 'Molette ' + (k + 1) + ' : lettre précédente',
        up: () => this.turn(k, 1), down: () => this.turn(k, -1)
      })),
      tryOpen: () => this.tryOpen(),
      openLabel: s.solved ? 'Coffre ouvert' : 'Ouvrir le coffre',
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, k) => ({ label: 'Indice ' + (k + 1), text: t })),
      hintLabel: s.solved ? 'Bien joué, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick()
    };
  }
  answer(label, to) {
    const i = this.state.sel;
    const from = this.state.node[i];
    const trail = Object.assign({}, this.state.trail, { [i]: this.state.trail[i].concat(from + '. ' + KEY[from].short + ' ' + label) });
    const node = Object.assign({}, this.state.node, { [i]: to });
    const res = Object.assign({}, this.state.res);
    if (typeof to === 'string') res[i] = to;
    this.setState({ node, trail, res, msg: null });
  }
  restart() {
    const i = this.state.sel;
    const res = Object.assign({}, this.state.res); delete res[i];
    this.setState({ node: Object.assign({}, this.state.node, { [i]: 1 }), trail: Object.assign({}, this.state.trail, { [i]: [] }), res });
  }
  turn(k, d) {
    if (this.state.solved) return;
    const w = this.state.wheels.slice();
    w[k] = (w[k] + d + LETTERS.length) % LETTERS.length;
    this.setState({ wheels: w });
  }
  tryOpen() {
    if (this.state.solved) return;
    const word = this.state.wheels.map(w => LETTERS[w]).join('');
    if (word === 'CLÉ') { this.setState({ solved: true }); return; }
    if (word === 'CLE') { this.setState({ msg: "Les Romains n'avaient pas d'accents, mais ce cadenas a été fabriqué par quelqu'un de très pointilleux.", tries: this.state.tries + 1 }); return; }
    this.setState({ msg: 'Le cadenas ne bouge pas. Vérifie chaque bête avec la clé, une par une, puis prends leurs premières lettres.', tries: this.state.tries + 1 });
  }
  // état d'une énigme déjà résolue, quand on y revient avec le bouton Retour
  alreadySolved() {
    return { res: { 0: 'coccinelle', 1: 'limace', 2: 'escargot' }, node: { 0: 'coccinelle', 1: 'limace', 2: 'escargot' }, wheels: [2, 12, 5], solved: true };
  }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState({ res: { 0: 'coccinelle', 1: 'limace', 2: 'escargot' }, node: { 0: 'coccinelle', 1: 'limace', 2: 'escargot' }, wheels: [2, 12, 5], solved: true, revealed: true });
  }
}

export { Component };
