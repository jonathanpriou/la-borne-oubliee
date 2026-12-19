// Chapitre 3, étape 3 — Les mots de Cinto : retrouver des mots français venus du gaulois grâce à l'étymologie.
import { DCLogic } from '../dc-lite.js';

const ARTICLES = [
  { mot: 'vin', nat: 'n. m.', def: 'Boisson faite avec du jus de raisin qui a fermenté.', ety: 'du latin vinum.', lat: true },
  { mot: 'chêne', nat: 'n. m.', def: 'Grand arbre des forêts, au bois très dur, dont le fruit est le gland.', ety: 'du gaulois cassanos.' },
  { mot: 'cave', nat: 'n. f.', def: 'Pièce creusée sous la terre, où l\'on garde les provisions.', ety: 'du latin cava, « creuse ».', lat: true },
  { mot: 'ruche', nat: 'n. f.', def: 'Abri où vivent les abeilles et où elles font leur miel.', ety: 'du bas latin rusca, « écorce », venu du gaulois : les premières ruches étaient en écorce.' },
  { mot: 'porte', nat: 'n. f.', def: 'Ouverture que l\'on ferme pour entrer ou sortir.', ety: 'du latin porta.', lat: true },
  { mot: 'tonneau', nat: 'n. m.', def: 'Grand récipient en bois, fait de planches courbes, pour garder le vin ou la bière.', ety: 'de tonne, d\'un mot celtique, tunna.' }
];
const WORDS = [
  { id: 'tunna', ans: 'tonneau' },
  { id: 'cassanos', ans: 'chêne' },
  { id: 'ruscas', ans: 'ruche' }
];
const HINTS = [
  'Dans un dictionnaire, l\'origine d\'un mot se lit à la fin de l\'article, après « Étym. »',
  'Cherche les articles qui disent « gaulois » ou « celtique » : il n\'y en a que trois.',
  'Tunna se dit « tonne » en vieux français : pense à ce que fabrique la tonnelière.'
];

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { picks: {}, hint: 0, solved: false, revealed: false, msg: null }; }
  renderVals() {
    const s = this.state;
    let archi = 'Cinto a entendu ces trois mots dans la nuit. Du gaulois ! Moi, je ne le parle pas… mais ton dictionnaire, si, sans le savoir.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Tonneau, chêne, ruche : trois mots que tu dis tous les jours, et qui sont gaulois !' : 'Tu parles gaulois sans le savoir ! Tonneau, chêne, ruche…';
    const words = WORDS.map(w => ({
      word: w.id, label: 'Le mot ' + w.id + ' veut dire',
      opts: ARTICLES.map(a => {
        const on = s.picks[w.id] === a.mot;
        return { text: a.mot, pressed: on ? 'true' : 'false', bg: on ? '#22385A' : 'transparent', fg: on ? '#F4ECD8' : '#2A1A0E', pick: () => this.pick(w.id, a.mot) };
      })
    }));
    return {
      archi, words, articles: ARTICLES,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  pick(id, mot) {
    if (this.state.solved) return;
    this.setState({ picks: Object.assign({}, this.state.picks, { [id]: mot }), msg: null });
  }
  check() {
    const p = this.state.picks;
    const missing = WORDS.filter(w => !p[w.id]).length;
    if (missing) { this.setState({ msg: 'Il reste ' + missing + (missing > 1 ? ' mots gaulois' : ' mot gaulois') + ' à traduire.' }); return; }
    if (WORDS.every(w => p[w.id] === w.ans)) { this.setState({ solved: true, msg: null }); return; }
    if (WORDS.some(w => ARTICLES.find(a => a.mot === p[w.id]).lat)) { this.setState({ msg: 'Ça, c\'est du latin. Les Romains ne sont pas encore là !' }); return; }
    this.setState({ msg: 'Ce sont bien des mots gaulois, mais pas à la bonne place. Relis chaque étymologie.' });
  }
  alreadySolved() { const picks = {}; WORDS.forEach(w => { picks[w.id] = w.ans; }); return { picks, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
