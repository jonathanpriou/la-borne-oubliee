// Chapitre 3, étape 4 — Qui a pris l'amphore ? Grilles de déduction et lecture d'un nom en lettres grecques.
import { DCLogic } from '../dc-lite.js';

const WHO = ['Lucius', 'Dano', 'Matu'];
const PLACES = ['au gué', 'au cellier', 'à l\'atelier'];
const TIMES = ['au coucher du soleil', 'à minuit', 'à l\'aube'];
const SOL = { Lucius: 0, Dano: 1, Matu: 2 };          // même rang pour le lieu et le moment
const MARK = ['', '✓', '✗'];
const HINTS = [
  'Commence par ce qui est sûr : un indice qui donne à la fois un lieu et un moment.',
  'Les portes ferment à la nuit : celui qui est sorti au coucher du soleil ne peut pas être au cellier à minuit.',
  'Lis le nom lettre par lettre avec l\'alphabet : Δ = D, Α = A, Ν = N, Ο = O.'
];
const blank = () => WHO.map(() => [0, 0, 0]);

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { gp: blank(), gt: blank(), name: '', hint: 0, solved: false, revealed: false, msg: null }; }
  renderVals() {
    const s = this.state;
    let archi = 'Tout le monde accuse Lucius, l\'étranger. Mais un enquêteur ne croit que les preuves. Remplis les grilles, et lis ce nom gratté sur l\'amphore.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Lucius au gué au coucher du soleil, Dano au cellier à minuit, Matu à son atelier à l\'aube. Et ΔΑΝΟ, c\'est DANO.' : 'Ce n\'était pas l\'étranger… C\'était Dano. Pauvre Cinto.';
    const grid = (g, cols, which) => WHO.map((w, r) => ({
      who: w,
      cells: cols.map((col, c) => ({
        mark: MARK[g[r][c]], color: g[r][c] === 1 ? '#2E5A2E' : '#8E2A21',
        label: w + ' ' + col + (g[r][c] === 1 ? ' : oui' : g[r][c] === 2 ? ' : non' : ''),
        click: () => this.cycle(which, r, c)
      }))
    }));
    return {
      archi, gridPlaces: grid(s.gp, PLACES, 'gp'), gridTimes: grid(s.gt, TIMES, 'gt'),
      name: s.name, setName: e => this.setState({ name: e.target.value, msg: null }),
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  cycle(which, r, c) {
    if (this.state.solved) return;
    const g = this.state[which].map(row => row.slice());
    g[r][c] = (g[r][c] + 1) % 3;
    this.setState({ [which]: g, msg: null });
  }
  check() {
    const s = this.state;
    const yes = g => WHO.map((w, r) => g[r].map((v, c) => (v === 1 ? c : -1)).filter(c => c >= 0));
    const P = yes(s.gp), T = yes(s.gt);
    const L = WHO.indexOf('Lucius');
    if (P[L].includes(1) || T[L].includes(1)) { this.setState({ msg: 'Lucius en ville cette nuit ? Il serait passé à travers une porte fermée ?' }); return; }
    const dup = g => g.some(r => r.length > 1) || [0, 1, 2].some(c => g.filter(r => r.includes(c)).length > 1);
    if (dup(P) || dup(T)) { this.setState({ msg: 'Deux réponses sur une même ligne ou une même colonne ? Chacun n\'était qu\'à un endroit, à un moment.' }); return; }
    if (P.some(r => !r.length) || T.some(r => !r.length)) { this.setState({ msg: 'Il manque des ✓ : chaque personne doit avoir un lieu et un moment.' }); return; }
    const ok = WHO.every((w, r) => P[r][0] === SOL[w] && T[r][0] === SOL[w]);
    if (!ok) { this.setState({ msg: 'Une personne n\'est pas à sa place. Relis les indices un par un.' }); return; }
    const n = s.name.trim().toUpperCase();
    if (n !== 'DANO') { this.setState({ msg: n ? 'Ce n\'est pas ça. Lis les lettres grecques une par une, avec la tablette.' : 'Le nom grec sur l\'amphore n\'est pas encore lu !' }); return; }
    this.setState({ solved: true, msg: null });
  }
  alreadySolved() {
    const g = WHO.map(w => [0, 1, 2].map(c => (c === SOL[w] ? 1 : 2)));
    return { gp: g, gt: g.map(r => r.slice()), name: 'DANO', solved: true };
  }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
