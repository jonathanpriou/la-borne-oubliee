// Chapitre 4, étape 4 — Le calendrier de la pierre : la course du soleil levant sur l'horizon au fil de l'année.
// Huit dessins, un toutes les lunes et demie. Demi-tours aux dessins 3 (hiver) et 7 (été) ; on sème au dessin 5.
import { DCLogic } from '../dc-lite.js';
import { glisse, point } from './glisse.js';

const X = [50, 61, 70, 61, 50, 39, 30, 39];      // position du lever, en % de la largeur de l'horizon
const TOL = 4.5;
const LINE_Y = 51;                                // hauteur de la ligne dans la zone (px)
const HINTS = [
  'Reporte tous les levers sur la même ligne, puis regarde dans quel sens ils avancent.',
  'Le soleil aussi fait demi-tour, enquêteur. Cherche les deux endroits où il s\'arrête.',
  'Deux dessins sont au milieu. Lequel vient après le cœur de l\'hiver ?'
];
const STAGE = [
  'Palier 1 : glisse chaque soleil de la planche sur la ligne, au même endroit que sur son dessin.',
  'Palier 2 : touche sur l\'horizon les deux soleils où le lever fait demi-tour.',
  'Palier 3 : touche sur la planche le dessin du jour des semailles.'
];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { pos: Array(8).fill(null), sel: null, stage: 0, turns: [], sow: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const tiles = X.map((x, i) => ({
      n: i + 1, cx: (x / 100 * 80).toFixed(1),
      bg: s.sow === i ? '#F3D9A0' : (s.pos[i] === null ? '#D9B886' : '#B8955F'),
      border: s.sel === i || s.sow === i ? '#F0B95A' : '#3A2410',
      cursor: s.solved ? 'default' : 'pointer',
      pressed: s.sel === i || s.sow === i ? 'true' : 'false',
      label: 'Dessin ' + (i + 1) + (s.pos[i] === null ? ', pas encore reporté' : ', déjà reporté') + (s.sow === i ? ', choisi pour les semailles' : ''),
      down: e => { if (s.stage === 0 && !s.solved) glisse(e, { onDrop: (z, fx) => this.drop(i, z, fx) }); },
      click: () => this.tile(i)
    }));
    // Soleils posés : ceux qui tombent au même endroit s'empilent vers le haut.
    const placed = [];
    const suns = [];
    s.pos.forEach((x, i) => {
      if (x === null) return;
      const k = placed.filter(p => Math.abs(p - x) < 3.5).length;
      placed.push(x);
      const turn = s.turns.includes(i);
      suns.push({
        n: i + 1, x: x.toFixed(1), y: LINE_Y - k * 32,
        border: turn ? '#8E2A21' : '#2A1A0E',
        ring: turn ? '0 0 0 3px #8E2A21' : '0 2px 4px rgba(0,0,0,0.45)',
        pressed: turn ? 'true' : 'false',
        label: 'Soleil du dessin ' + (i + 1) + (turn ? ', marqué demi-tour' : ''),
        down: e => { if (s.stage === 0 && !s.solved) glisse(e, { onDrop: (z, fx) => this.drop(i, z, fx) }); },
        click: e => { e.stopPropagation(); this.sun(i); }
      });
    });
    let archi = ['Le soleil ne se lève pas toujours au même endroit. Reporte bien chaque dessin…',
      'Le soleil aussi fait demi-tour, enquêteur. Regarde dans quel sens avancent les points…',
      'Le milieu, c\'est plein est. Mais il y a deux soleils au milieu…'][s.stage];
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Demi-tours aux dessins 3 et 7. Au milieu : le 1 et le 5. Le 5 vient après l\'hiver, quand les jours grandissent.' : 'Le dessin 5 : le printemps ! La pierre écoute le soleil, et toi aussi.';
    return {
      archi, tiles, suns,
      showEast: s.stage > 0,
      stageTxt: s.solved ? 'Le dessin 5 : plein est, au printemps.' : STAGE[s.stage],
      lineCursor: s.sel !== null ? 'pointer' : 'default',
      lineClick: e => { if (s.sel !== null && s.stage === 0) this.drop(s.sel, 'horizon', point(e)[0]); },
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  drop(i, zone, fx) {
    if (zone !== 'horizon' || this.state.stage !== 0 || this.state.solved) return;
    const pos = this.state.pos.slice();
    pos[i] = Math.max(3, Math.min(97, fx * 100));
    this.setState({ pos, sel: null, msg: null });
  }
  tile(i) {
    const s = this.state;
    if (s.solved) return;
    if (s.stage === 0) { this.setState({ sel: s.sel === i ? null : i, msg: null }); return; }
    if (s.stage === 2) { this.setState({ sow: i, msg: null }); return; }
    this.setState({ msg: 'Les demi-tours se voient sur l\'horizon : touche les soleils posés sur la ligne.' });
  }
  sun(i) {
    const s = this.state;
    if (s.solved) return;
    if (s.stage === 0) { this.setState({ sel: s.sel === i ? null : i, msg: null }); return; }
    if (s.stage === 1) {
      const t = s.turns.includes(i) ? s.turns.filter(k => k !== i) : s.turns.concat(i).slice(-2);
      this.setState({ turns: t, msg: null });
      return;
    }
    this.setState({ sow: i, msg: null });
  }
  check() {
    const s = this.state;
    if (s.stage === 0) {
      const left = s.pos.filter(x => x === null).length;
      if (left) { this.setState({ msg: 'Il reste ' + left + (left > 1 ? ' soleils' : ' soleil') + ' à reporter sur l\'horizon.' }); return; }
      const bad = s.pos.map((x, i) => (Math.abs(x - X[i]) > TOL ? i + 1 : 0)).filter(Boolean);
      if (bad.length) { this.setState({ msg: 'Compare avec la planche : ' + (bad.length > 1 ? 'les soleils ' + bad.join(', ') + ' ne sont pas' : 'le soleil ' + bad[0] + ' n\'est pas') + ' à la bonne place.' }); return; }
      this.setState({ stage: 1, pos: X.slice(), sel: null, msg: 'Bien reporté ! Les points vont vers la droite… puis repartent. Où font-ils demi-tour ?' });
      return;
    }
    if (s.stage === 1) {
      if (s.turns.length < 2) { this.setState({ msg: 'Touche les deux soleils où le lever fait demi-tour.' }); return; }
      const t = s.turns.slice().sort((a, b) => a - b);
      if (t[0] === 2 && t[1] === 6) { this.setState({ stage: 2, msg: '3 et 7 : le plus au sud, au cœur de l\'hiver, et le plus au nord, au cœur de l\'été. Le milieu, c\'est plein est.' }); return; }
      this.setState({ msg: 'Un demi-tour, c\'est là où le soleil s\'arrête d\'avancer et repart dans l\'autre sens. Regarde les deux bouts.' });
      return;
    }
    if (s.sow === null) { this.setState({ msg: 'Touche le dessin du jour des semailles.' }); return; }
    if (s.sow === 4) { this.setState({ solved: true, msg: null }); return; }
    if (s.sow === 2 || s.sow === 6) { this.setState({ msg: 'Ça, c\'est un demi-tour, pas le milieu !' }); return; }
    if (s.sow === 0) { this.setState({ msg: 'Semer quand les jours raccourcissent ? Les graines geleraient avant de lever.' }); return; }
    this.setState({ msg: 'Le dessin ' + (s.sow + 1) + ' n\'est pas au milieu des deux demi-tours. Cherche les soleils plein est.' });
  }
  alreadySolved() { return { pos: X.slice(), sel: null, stage: 2, turns: [2, 6], sow: 4, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
