// Logique de l'étape 3, reprise telle quelle de la maquette.
import { DCLogic } from '../dc-lite.js';

const VILLAGES = [
  { name: 'Belval', x: 268 },
  { name: 'Fontclair', x: 348 },
  { name: 'Les Sources', x: 508 },
  { name: 'Rochemaure', x: 668 }
];
const V_WRONG = {
  'Belval': "Belval est à 3 cm, donc à 9 km. Trop près ! Combien de fois 3 km dans 18 km ?",
  'Fontclair': "Fontclair est à 4 cm, donc à 12 km. Tu as gardé les 12 milles sans les changer en km ?",
  'Rochemaure': "Rochemaure est à 8 cm, donc à 24 km. Refais le calcul : 18 ÷ 3."
};
const HINTS = [
  'X vaut 10 et I vaut 1. Quand les signes se suivent du plus grand au plus petit, on les additionne.',
  '12 fois 1,5, c\'est 12 fois 1 plus 12 fois 0,5. Et 12 fois 0,5, c\'est la moitié de 12.',
  '18 km, c\'est combien de fois 3 km ? Ce nombre, c\'est la distance en centimètres à mesurer avec la règle.'
];
const num = v => parseFloat(String(v).trim().replace(',', '.'));
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { q1: '', q2: '', step: 1, msg: null, picked: null, rulerX: 128, hinted: {}, solved: false, revealed: false };
  }
  renderVals() {
    const s = this.state;
    let archi = "Les Romains plantaient ces bornes le long de leurs routes, comme nos panneaux. Celle-ci dit combien de chemin il reste. Moi je lis « XII »… C'est l'heure du déjeuner ?";
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Voilà : XII = 12 ; 12 × 1,5 = 18 km ; 18 ÷ 3 = 6 cm. Le village des Sources.' : "18 kilomètres à pied ? J'ai des ailes, moi. On se retrouve là-bas.";
    const q = Math.min(s.step, 3);
    const villages = VILLAGES.map(v => {
      const ok = s.solved && v.name === 'Les Sources';
      const bad = s.picked === v.name && !ok;
      return {
        name: v.name, x: v.x, pressed: ok ? 'true' : 'false',
        bg: ok ? 'rgba(142,42,33,0.18)' : (bad ? 'rgba(224,151,58,0.25)' : 'transparent'),
        ring: ok ? '#8E2A21' : (s.step >= 3 ? 'rgba(58,36,18,0.55)' : 'rgba(58,36,18,0.2)'),
        pick: () => this.pickVillage(v.name)
      };
    });
    const hinted = s.hinted[q] || 0;
    return {
      archi, villages, rulerX: s.rulerX,
      q1: s.q1, q2: s.q2,
      q1Done: s.step > 1, q1Todo: s.step === 1,
      q2Locked: s.step !== 2, q2Todo: s.step === 2, q2Done: s.step > 2, q2Op: s.step >= 2 ? 1 : 0.45,
      q3Op: s.step >= 3 ? 1 : 0.45,
      q3Help: s.step >= 3 ? 'Mesure avec la règle, puis touche le village sur la carte.' : 'Réponds d\'abord aux questions 1 et 2.',
      solved: s.solved, notSolved: !s.solved,
      onQ1: e => this.setState({ q1: e.target.value }),
      onQ2: e => this.setState({ q2: e.target.value }),
      onRuler: e => this.setState({ rulerX: parseInt(e.target.value, 10) || 0 }),
      check1: () => this.check1(), check2: () => this.check2(),
      hints: Object.keys(s.hinted).filter(k => s.hinted[k] > 0).map(k => ({ label: 'Question ' + k, text: HINTS[k - 1] })),
      hintLabel: s.solved ? 'Bien joué, enquêteur.' : (hinted === 0 ? 'Indice pour la question ' + q : 'Voir la réponse de la question ' + q),
      hintClick: () => this.hintClick()
    };
  }
  check1() {
    const ok = num(this.state.q1) === 12;
    this.setState(ok ? { step: 2, msg: 'XII, ça fait 12. Douze milles ! Continue, enquêteur.' } : { msg: "Ce n'est pas ça. Lis chaque signe, de gauche à droite, et additionne." });
  }
  check2() {
    const v = num(this.state.q2);
    let msg = "Pas tout à fait. Chaque mille fait 1,5 km : 12 milles, c'est 12 fois 1,5.";
    if (v === 12) msg = '12, ce sont des milles. La question demande des kilomètres !';
    if (v === 18) { this.setState({ step: 3, msg: '18 km. Maintenant, la carte : 1 cm pour 3 km. Sors la règle !' }); return; }
    this.setState({ msg });
  }
  pickVillage(name) {
    if (this.state.solved) return;
    if (this.state.step < 3) { this.setState({ msg: "D'abord les questions 1 et 2. Un bon enquêteur ne saute pas d'étape." }); return; }
    if (name === 'Les Sources') { this.setState({ picked: name, solved: true }); return; }
    this.setState({ picked: name, msg: V_WRONG[name] });
  }
  // état d'une énigme déjà résolue, quand on y revient avec le bouton Retour
  alreadySolved() { return { q1: '12', q2: '18', step: 3, rulerX: 58, picked: 'Les Sources', solved: true }; }
  hintClick() {
    const s = this.state;
    if (s.solved) return;
    const q = Math.min(s.step, 3);
    const n = s.hinted[q] || 0;
    if (n === 0) { this.setState({ hinted: Object.assign({}, s.hinted, { [q]: 1 }) }); return; }
    if (q === 1) this.setState({ q1: '12', step: 2, msg: 'XII = 10 + 1 + 1 = 12.' });
    else if (q === 2) this.setState({ q2: '18', step: 3, msg: '12 × 1,5 = 12 + 6 = 18 km.' });
    else this.setState({ rulerX: 58, picked: 'Les Sources', solved: true, revealed: true });
  }
}

export { Component };
