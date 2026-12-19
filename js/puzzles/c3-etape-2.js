// Chapitre 3, étape 2 — La balance du bronzier : proportionnalité (9 mesures de cuivre pour 1 d'étain).
import { DCLogic } from '../dc-lite.js';

const CU = [100, 50, 20, 10], SN = [20, 10, 5];
const HINTS = [
  'Neuf mesures de cuivre plus une mesure d\'étain, cela fait dix mesures. Pour 100 g, une mesure pèse 10 g.',
  'Pour 200 g, une mesure pèse 200 ÷ 10 = 20 g.',
  'Étain : 1 mesure, 20 g. Cuivre : 9 mesures, 9 × 20 = 180 g.'
];
const num = v => (/^\d+$/.test(String(v).trim()) ? Number(v) : NaN);

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { cu100: '', sn100: '', aDone: false, cu: [0, 0, 0, 0], sn: [0, 0, 0], hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const cuTotal = s.cu.reduce((t, n, i) => t + n * CU[i], 0);
    const snTotal = s.sn.reduce((t, n, i) => t + n * SN[i], 0);
    const total = cuTotal + snTotal;
    let archi = s.aDone
      ? 'Le moule de la fibule prend 200 g de bronze. Ni plus, sinon il déborde ; ni moins, sinon l\'épingle sera creuse.'
      : 'Goban ne parle qu\'en « mesures » : neuf de cuivre pour une d\'étain. Commence par traduire ça en grammes, pour 100 g de bronze.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? '180 g de cuivre et 20 g d\'étain : toujours neuf parts pour une. Et le bronze coule !' : 'Neuf pour un, pile ! Le bronze coule. Goban siffle d\'admiration.';
    const row = (list, vals, metal) => list.map((w, i) => ({
      label: w + ' g', n: vals[i],
      lessLabel: 'Un lingot de ' + metal + ' de ' + w + ' g en moins',
      moreLabel: 'Un lingot de ' + metal + ' de ' + w + ' g en plus',
      minus: () => this.add(metal, i, -1), plus: () => this.add(metal, i, 1)
    }));
    return {
      archi, cu100: s.cu100, sn100: s.sn100, aDone: s.aDone, aTodo: !s.aDone,
      setCu100: e => this.setState({ cu100: e.target.value, msg: null }),
      setSn100: e => this.setState({ sn100: e.target.value, msg: null }),
      checkA: () => this.checkA(),
      cuIngots: row(CU, s.cu, 'cuivre'), snIngots: row(SN, s.sn, 'étain'),
      cuTotal, snTotal, total,
      tilt: total === 200 ? 'la balance est à l\'équilibre' : (total < 200 ? 'il en manque ' + (200 - total) + ' g' : (total - 200) + ' g de trop'),
      imgOpacity: s.aDone ? '0.5' : '1',
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  add(metal, i, d) {
    if (this.state.solved || !this.state.aDone) return;
    const k = metal === 'cuivre' ? 'cu' : 'sn';
    const v = this.state[k].slice();
    v[i] = Math.max(0, Math.min(9, v[i] + d));
    this.setState({ [k]: v, msg: null });
  }
  checkA() {
    const c = num(this.state.cu100), t = num(this.state.sn100);
    if (isNaN(c) || isNaN(t)) { this.setState({ msg: 'Écris un nombre de grammes dans chaque case.' }); return; }
    if (c === 90 && t === 10) { this.setState({ aDone: true, msg: null }); return; }
    if (c === 9 && t === 1) { this.setState({ msg: '9 et 1, ce sont des mesures. Mais 9 g + 1 g, ça ne fait que 10 g, pas 100 !' }); return; }
    if (c + t !== 100) { this.setState({ msg: c + ' g + ' + t + ' g, ça fait ' + (c + t) + ' g. Il en faut 100 en tout.' }); return; }
    this.setState({ msg: 'Le total fait bien 100 g, mais il faut neuf fois plus de cuivre que d\'étain.' });
  }
  check() {
    const s = this.state;
    if (!s.aDone) { this.checkA(); return; }
    const cuT = s.cu.reduce((t, n, i) => t + n * CU[i], 0);
    const snT = s.sn.reduce((t, n, i) => t + n * SN[i], 0);
    if (cuT === 180 && snT === 20) { this.setState({ solved: true, msg: null }); return; }
    if (cuT + snT > 200) { this.setState({ msg: 'Le moule déborde ! Il ne prend que 200 g.' }); return; }
    if (snT > 20) { this.setState({ msg: 'Une cloche, pas une fibule ! Trop d\'étain, et le bronze devient cassant.' }); return; }
    if (cuT + snT < 200) { this.setState({ msg: 'Il n\'y a que ' + (cuT + snT) + ' g : la fibule serait creuse.' }); return; }
    this.setState({ msg: 'Les 200 g y sont, mais pas neuf parts de cuivre pour une d\'étain. Regarde ton tableau.' });
  }
  alreadySolved() { return { cu100: '90', sn100: '10', aDone: true, cu: [1, 1, 1, 1], sn: [1, 0, 0], solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
