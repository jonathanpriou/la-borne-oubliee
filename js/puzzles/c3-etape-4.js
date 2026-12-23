// Chapitre 3, étape 4 — Qui a porté l'amphore ? Un tableau des suspects (trois indices, oui ou non),
// puis la lecture d'un nom gratté en lettres grecques.
import { DCLogic } from '../dc-lite.js';

const WHO = ['Lucius', 'Matu', 'Goban', 'Dano'];
const ROWS = ['Était dans l\'oppidum cette nuit', 'Sentait le charbon et le fer chaud', 'A été piqué par les abeilles'];
const SOL = { Lucius: [2, 2, 2], Matu: [1, 2, 2], Goban: [1, 1, 2], Dano: [1, 1, 1] };   // 1 = oui, 2 = non
const WHY = {
  Lucius: ['Lucius est sorti au coucher du soleil, et la porte ferme à la nuit.', 'Lucius n\'était même pas dans l\'oppidum cette nuit.', 'Regarde bien les mains de Lucius.'],
  Matu: ['La porte était fermée : tous ceux de l\'oppidum étaient dedans, Matu aussi.', 'Le feu de Matu ? Elle l\'allume à l\'aube, jamais avant.', 'Matu enfume ses ruches avant d\'y toucher.'],
  Goban: ['La porte était fermée : tous ceux de l\'oppidum étaient dedans, Goban aussi.', 'Goban est forgeron : il vit dans le charbon et le fer chaud.', 'Regarde bien les mains de Goban.'],
  Dano: ['La porte était fermée : tous ceux de l\'oppidum étaient dedans, Dano aussi.', 'Relis les indices : qu\'a dit Dano de sa soirée ?', 'Regarde bien les mains de Dano.']
};
const MARK = ['', '✓', '✗'];
const HINTS = [
  'Qui, dans l\'oppidum, passe ses soirées près du feu et du fer ? Relis les indices.',
  'Goban est forgeron, et Dano a attisé son feu hier soir. Pour les abeilles, regarde bien les mains.',
  'Lis le nom lettre par lettre avec l\'alphabet : Δ = D, Α = A, Ν = N, Ο = O.'
];
const blank = () => WHO.map(() => [0, 0, 0]);

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { g: blank(), name: '', hint: 0, solved: false, revealed: false, msg: null }; }
  renderVals() {
    const s = this.state;
    let archi = 'Tout le monde accuse Lucius, l\'étranger. Mais un enquêteur ne croit que les preuves. Remplis le tableau des suspects, et lis ce nom gratté sur l\'amphore.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Seul Dano a les trois indices : la forge, les abeilles, et il était dans l\'oppidum. Et ΔΑΝΟ, c\'est DANO.' : 'DANO. Il a signé. Un voleur se cache… Lui croyait bien faire.';
    return {
      archi,
      sus: WHO.map((w, c) => ({ who: w, img: 'assets/bd/c3/S-' + w.toUpperCase() + '.jpg', alt: w + ', de la tête aux genoux' })),
      rows: ROWS.map((lab, r) => ({
        label: lab,
        cells: WHO.map((w, c) => { const v = s.g[c][r]; return {
          mark: MARK[v], color: v === 1 ? '#2E5A2E' : '#8E2A21',
          label: w + ' — ' + lab + (v === 1 ? ' : oui' : v === 2 ? ' : non' : ''),
          click: () => this.cycle(c, r) }; })
      })),
      name: s.name, setName: e => this.setState({ name: e.target.value, msg: null }),
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  cycle(c, r) {
    if (this.state.solved) return;
    const g = this.state.g.map(row => row.slice());
    g[c][r] = (g[c][r] + 1) % 3;
    this.setState({ g, msg: null });
  }
  check() {
    const s = this.state;
    if (s.g.some(row => row.some(v => v === 0))) { this.setState({ msg: 'Il reste des cases vides : réponds ✓ ou ✗ pour chaque suspect et chaque indice.' }); return; }
    let n = 0, first = null;
    WHO.forEach((w, c) => SOL[w].forEach((v, r) => { if (s.g[c][r] !== v) { n++; if (!first) first = WHY[w][r]; } }));
    if (n) { this.setState({ msg: (n > 1 ? n + ' réponses ne vont pas. ' : 'Une réponse ne va pas. ') + first }); return; }
    const nm = s.name.trim().toUpperCase();
    if (nm !== 'DANO') { this.setState({ msg: nm ? 'Seul Dano a les trois indices. Mais le nom n\'est pas encore juste : lis les lettres grecques une par une, avec la tablette.' : 'Seul Dano a les trois indices. Un enquêteur vérifie : lis le nom grec gratté sur l\'amphore !' }); return; }
    this.setState({ solved: true, msg: null });
  }
  alreadySolved() { return { g: WHO.map(w => SOL[w].slice()), name: 'DANO', solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
