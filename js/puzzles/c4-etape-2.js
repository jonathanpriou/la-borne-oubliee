// Chapitre 4, étape 2 — Les bâtons de comptage : numération par groupes de cinq, puis division (38 = 6 × 6 + 2).
import { DCLogic } from '../dc-lite.js';

const N = 38;
const HINTS = [
  'Les entailles longues regroupent les encoches cinq par cinq : touche-les, chacune compte cinq paniers.',
  'Chaque lune, il faut un panier par maison : six paniers.',
  'Cherche combien de fois 6 tient dans 38.'
];
const num = v => (/^\d+$/.test(String(v).trim()) ? Number(v) : NaN);

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { marks: Array(N).fill(false), baskets: '', moons: '', rest: '', q1Done: false, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const count = s.marks.filter(Boolean).length;
    const notches = s.marks.map((m, i) => {
      const long = i % 5 === 4;
      return {
        w: long ? 5 : 3, h: long ? 44 : 26,
        color: m ? '#B02A1E' : '#2A1A0E',
        pressed: m ? 'true' : 'false',
        label: long ? 'Grande entaille : compter tout son groupe de cinq' + (m ? ' (déjà compté)' : '') : 'Petite entaille' + (m ? ', déjà comptée' : ''),
        click: () => this.tap(i)
      };
    });
    const groups = [0, 1, 2, 3, 4, 5, 6].filter(g => s.marks.slice(g * 5, g * 5 + 5).every(Boolean)).length;
    const extra = count - groups * 5;
    const g = n => n + (n > 1 ? ' groupes de 5' : ' groupe de 5');
    const e = n => n + (n > 1 ? ' encoches seules' : ' encoche seule');
    const counted = !count ? 'Rien de marqué pour l\'instant'
      : groups && extra ? 'Marqué : ' + g(groups) + ' et ' + e(extra)
      : groups ? 'Marqué : ' + g(groups) : 'Marqué : ' + e(extra);
    let archi = s.q1Done
      ? 'Six maisons, un panier chacune à chaque lune. Combien de lunes la réserve tient-elle ?'
      : 'Les entailles longues, c\'est pour compter plus vite. Cinq par cinq, comme les doigts de la main !';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? '38 paniers, 6 lunes, et il en reste 2. Assez pour attendre la moisson !' : 'Six lunes, et deux paniers de reste. Le village mangera jusqu\'à la moisson !';
    return {
      archi, notches,
      counted,
      baskets: s.baskets, moons: s.moons, rest: s.rest,
      q1Done: s.q1Done, q2Off: !s.q1Done || s.solved, q2Opacity: s.q1Done ? '1' : '0.45',
      setBaskets: e => this.setState({ baskets: e.target.value, msg: null }),
      setMoons: e => this.setState({ moons: e.target.value, msg: null }),
      setRest: e => this.setState({ rest: e.target.value, msg: null }),
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  tap(i) {
    const s = this.state;
    if (s.solved) return;
    const v = s.marks.slice();
    if (i % 5 === 4) {
      const all = v.slice(i - 4, i + 1).every(Boolean);
      for (let k = i - 4; k <= i; k++) v[k] = !all;
    } else v[i] = !v[i];
    this.setState({ marks: v, msg: null });
  }
  check() {
    const s = this.state;
    if (!s.q1Done) {
      const b = num(s.baskets);
      if (isNaN(b)) { this.setState({ msg: 'Écris d\'abord le nombre de paniers de la réserve.' }); return; }
      if (b === N) { this.setState({ q1Done: true, msg: '38 paniers, c\'est juste ! Sept groupes de cinq, et trois de plus. Maintenant, la deuxième question.' }); return; }
      if (b === 45) { this.setState({ msg: 'Les entailles longues comptent dans leur groupe, pas en plus !' }); return; }
      this.setState({ msg: b + ' ? Recompte. Combien de groupes de cinq, et combien d\'encoches après le dernier groupe ?' });
      return;
    }
    const m = num(s.moons), r = num(s.rest);
    if (isNaN(m) || isNaN(r)) { this.setState({ msg: 'Remplis les deux cases : les lunes, et les paniers qui restent.' }); return; }
    if (m === 6 && r === 2) { this.setState({ solved: true, msg: null }); return; }
    if (m === 7) { this.setState({ msg: 'Il te manquerait quatre paniers pour la septième lune.' }); return; }
    if (m === 6) { this.setState({ msg: 'Six lunes, oui. Six lunes de six paniers, ça fait combien ? Et sur 38, combien en reste-t-il ?' }); return; }
    if (m * 6 + r === N && r >= 6) { this.setState({ msg: 'Avec ' + r + ' paniers de reste, le village pourrait manger encore une lune !' }); return; }
    this.setState({ msg: m + ' lunes de 6 paniers, ça fait ' + (m * 6) + ' paniers. Compare avec les 38 de la réserve.' });
  }
  alreadySolved() { return { marks: Array(N).fill(true), baskets: '38', moons: '6', rest: '2', q1Done: true, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
