// Chapitre 2, étape 1 — L'heure du serment : calcul de durées, puis l'horloge à régler.
import { DCLogic } from '../dc-lite.js';

const START = 9 * 60 + 45;          // l'horloge part de 9 h 45, l'heure du rassemblement
const ANSWER = 12 * 60;             // 9 h 45 + 1 h 10 + 15 min + 35 min + 15 min = 12 h 00
const HINTS = [
  'Écris chaque heure dans l\'ordre, sur une ligne.',
  '9 heures trois quarts, c\'est 9 h 45. La messe finit donc à 10 h 55.',
  'Après la messe : 15 min d\'attente, 35 min de marche, 15 min de discours.'
];
const WRONG = {
  [9 * 60 + 45]: '9 h 45, c\'est le rassemblement. Le serment vient bien après !',
  [10 * 60 + 55]: '10 h 55, c\'est la fin de la messe. Continue !',
  [11 * 60 + 10]: '11 h 10, le cortège part. Il reste la marche et le discours.',
  [11 * 60 + 45]: 'Presque ! Tu as oublié un quart d\'heure : l\'attente après la messe, ou le discours du maire ?',
  [11 * 60 + 30]: 'Il manque deux quarts d\'heure : l\'attente après la messe et le discours.',
  [12 * 60 + 15]: 'Un quart d\'heure de trop ! Recompte chaque durée.'
};
const pad = n => (n < 10 ? '0' : '') + n;
const fmt = t => Math.floor(t / 60) + ' h ' + pad(t % 60);

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { t: START, msg: null, hint: 0, solved: false, revealed: false }; }
  renderVals() {
    const s = this.state;
    let archi = "Une affiche de chez Garnier ! Le coin est arraché, juste sur l'heure du serment. Additionne les durées, enquêteur.";
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? '9 h 45 + 1 h 10 = 10 h 55 ; + 15 min = 11 h 10 ; + 35 min = 11 h 45 ; + 15 min = midi.' : 'Midi pile. Les révolutionnaires étaient ponctuels.';
    const h = Math.floor(s.t / 60) % 12, m = s.t % 60;
    const ah = (h + m / 60) * 30 * Math.PI / 180, am = m * 6 * Math.PI / 180;
    return {
      archi,
      display: fmt(s.t),
      clockLabel: 'Horloge réglée sur ' + fmt(s.t),
      hx: (100 + 46 * Math.sin(ah)).toFixed(1), hy: (100 - 46 * Math.cos(ah)).toFixed(1),
      mx: (100 + 70 * Math.sin(am)).toFixed(1), my: (100 - 70 * Math.cos(am)).toFixed(1),
      hMinus: () => this.move(-60), hPlus: () => this.move(60), mMinus: () => this.move(-5), mPlus: () => this.move(5),
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  move(d) {
    if (this.state.solved) return;
    const t = Math.min(14 * 60, Math.max(8 * 60, this.state.t + d));
    this.setState({ t, msg: null });
  }
  check() {
    const t = this.state.t;
    if (t === ANSWER) { this.setState({ solved: true, msg: null }); return; }
    this.setState({ msg: WRONG[t] || 'Pas tout à fait. Reprends chaque durée, dans l\'ordre de l\'affiche.' });
  }
  alreadySolved() { return { t: ANSWER, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState({ t: ANSWER, solved: true, revealed: true });
  }
}

export { Component };
