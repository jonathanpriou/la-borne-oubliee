// Chapitre 2, étape 2 — Le billet de plomb : lire des lettres retournées comme dans un miroir.
import { DCLogic } from '../dc-lite.js';

// Pièges : dans un miroir, le b et le d s'échangent, le p et le q aussi.
const WORDS = [
  { n: 1, color: '#22385A', ans: 'doit', opts: ['boit', 'doit', 'poit'] },
  { n: 2, color: '#8E2A21', ans: 'demain', opts: ['bemain', 'pemain', 'demain'] },
  { n: 3, color: '#3F6B3A', ans: 'dort', opts: ['dort', 'bort', 'port'] },
  { n: 4, color: '#7A4A12', ans: 'déjà', opts: ['béjà', 'déjà', 'péjà'] }
];
const HINTS = [
  'Une lettre de plomb est l\'image de la lettre dans un miroir.',
  'Dans un miroir, le b devient un d.',
  'Lis de droite à gauche, et retourne chaque lettre.'
];

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { picks: {}, checked: false, hint: 0, solved: false, revealed: false, msg: null }; }
  renderVals() {
    const s = this.state;
    let archi = "Garnier a tout composé à l'envers. Normal : à l'impression, la feuille retourne tout. Moi, je lis très bien à l'envers. Enfin… presque.";
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Voilà : « ce qui doit flotter demain dort déjà loin d\'ici ». Un b à l\'envers, c\'est un d !' : 'Ce qui doit flotter demain… La bannière !';
    const words = WORDS.map(w => {
      const v = s.picks[w.n];
      return {
        n: w.n, color: w.color, label: 'Mot ' + w.n,
        wrong: s.checked && !s.solved && v && v !== w.ans,
        opts: w.opts.map(o => {
          const on = v === o;
          return {
            text: o, pressed: on ? 'true' : 'false',
            bg: on ? w.color : 'transparent', fg: on ? '#F4ECD8' : '#2A1A0E', border: on ? w.color : '#2A1A0E',
            pick: () => this.pick(w.n, o)
          };
        })
      };
    });
    const vals = { archi, words, done: Object.keys(s.picks).length, solved: s.solved, notSolved: !s.solved };
    WORDS.forEach(w => { vals['u' + w.n] = w.color; });
    vals.hints = HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t }));
    vals.hintLabel = s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution');
    vals.hintClick = () => this.hintClick();
    vals.check = () => this.check();
    return vals;
  }
  pick(n, o) {
    if (this.state.solved) return;
    this.setState({ picks: Object.assign({}, this.state.picks, { [n]: o }), checked: false, msg: null });
  }
  check() {
    const p = this.state.picks;
    const missing = WORDS.filter(w => !p[w.n]).length;
    if (missing) { this.setState({ checked: false, msg: 'Il reste ' + missing + (missing > 1 ? ' mots' : ' mot') + ' à choisir. Pas de précipitation !' }); return; }
    const wrong = WORDS.filter(w => p[w.n] !== w.ans).length;
    if (!wrong) { this.setState({ checked: true, solved: true, msg: null }); return; }
    const bd = WORDS.some(w => p[w.n] !== w.ans && p[w.n][0] === 'b');
    this.setState({ checked: true, msg: (wrong > 1 ? wrong + ' mots sont' : 'Un mot est') + ' à revoir.' + (bd ? ' Attention au b : dans un miroir, c\'est peut-être un d !' : ' Regarde bien la première lettre.') });
  }
  alreadySolved() {
    const all = {};
    WORDS.forEach(w => { all[w.n] = w.ans; });
    return { picks: all, checked: true, solved: true };
  }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
