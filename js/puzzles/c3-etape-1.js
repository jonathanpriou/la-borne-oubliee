// Chapitre 3, étape 1 — Le motif du rempart : compléter une figure par symétrie axiale.
import { DCLogic } from '../dc-lite.js';

// Moitié gauche (6 colonnes × 8 lignes) : un animal en S tourné vers l'axe. La droite doit en être le miroir.
const LEFT = [
  '...##.',
  '..#..#',
  '..#...',
  '...##.',
  '.....#',
  '#....#',
  '.#..#.',
  '..##..'
];
const ROWS = 8, COLS = 12;
const isLeft = (r, c) => LEFT[r][c] === '#';
const target = (r, c) => isLeft(r, COLS - 1 - c);      // case de droite attendue (miroir)
const copied = (r, c) => isLeft(r, c - 6);              // même motif recopié sans le retourner
const HINTS = [
  'Plie la pierre en deux le long du trait : chaque case doit retomber sur sa jumelle.',
  'Une case à 2 carreaux à gauche de l\'axe a sa jumelle à 2 carreaux à droite, sur la même ligne.',
  'Commence par les cases collées à l\'axe, puis éloigne-toi.'
];
const key = (r, c) => r + '-' + c;

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { on: {}, hint: 0, solved: false, revealed: false, msg: null }; }
  renderVals() {
    const s = this.state;
    let archi = 'La moitié droite du motif s\'est effacée avec la pluie. Grave-la de nouveau : ce doit être le reflet exact de la gauche, comme dans l\'eau d\'une flaque.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Voilà le reflet : chaque case est à la même distance du trait, de l\'autre côté. Deux animaux face à face, une lyre !' : 'Deux animaux face à face… une lyre ! Le joint du mur bouge, regarde !';
    const cells = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const fixed = c < 6;
      const on = fixed ? isLeft(r, c) : !!s.on[key(r, c)];
      cells.push({
        fixed: fixed || s.solved,
        pressed: fixed ? 'false' : (on ? 'true' : 'false'),
        label: (fixed ? 'Motif, ' : 'À graver, ') + 'ligne ' + (r + 1) + ', colonne ' + (c + 1) + (on ? ', gravée' : ''),
        bg: on ? (fixed ? '#3A2A1A' : '#6B2A1E') : 'rgba(239,226,194,0.25)',
        cursor: fixed || s.solved ? 'default' : 'pointer',
        click: () => this.toggle(r, c)
      });
    }
    return {
      archi, cells, count: Object.values(s.on).filter(Boolean).length,
      stoneImg: s.solved ? 'assets/bd/c3/E-MOTIF.jpg' : 'assets/bd/c3/E-PIERRE.jpg',
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  toggle(r, c) {
    if (this.state.solved || c < 6) return;
    const on = Object.assign({}, this.state.on, { [key(r, c)]: !this.state.on[key(r, c)] });
    this.setState({ on, msg: null });
  }
  check() {
    const on = this.state.on;
    let missing = 0, extra = 0, asCopy = true;
    for (let r = 0; r < ROWS; r++) for (let c = 6; c < COLS; c++) {
      const v = !!on[key(r, c)];
      if (target(r, c) && !v) missing++;
      if (!target(r, c) && v) extra++;
      if (copied(r, c) !== v) asCopy = false;
    }
    if (!missing && !extra) { this.setState({ solved: true, msg: null }); return; }
    if (asCopy) { this.setState({ msg: 'Tu as fait un double, pas un miroir ! Dans un miroir, ce qui est près du trait reste près du trait.' }); return; }
    if (missing === 1 && extra === 1) {
      let m = null, x = null;
      for (let r = 0; r < ROWS; r++) for (let c = 6; c < COLS; c++) {
        const v = !!on[key(r, c)];
        if (target(r, c) && !v) m = [r, c];
        if (!target(r, c) && v) x = [r, c];
      }
      if (m[1] === x[1] && Math.abs(m[0] - x[0]) === 1) { this.setState({ msg: 'Une case a glissé d\'une ligne. Dans un miroir, on reste toujours sur la même ligne !' }); return; }
    }
    const parts = [];
    if (missing) parts.push(missing + (missing > 1 ? ' cases manquent' : ' case manque'));
    if (extra) parts.push(extra + (extra > 1 ? ' cases sont en trop' : ' case est en trop'));
    this.setState({ msg: 'Presque… ' + parts.join(' et ') + '. Compare chaque ligne avec sa moitié gauche.' });
  }
  alreadySolved() {
    const on = {};
    for (let r = 0; r < ROWS; r++) for (let c = 6; c < COLS; c++) if (target(r, c)) on[key(r, c)] = true;
    return { on, solved: true };
  }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
