// Chapitre 4, étape 4 — Le calendrier de la pierre : la course du soleil levant sur l'horizon au fil de l'année.
// Huit dessins, un toutes les lunes et demie. Les levers tombent sur cinq repères ; demi-tours aux dessins 3 (hiver)
// et 7 (été) ; au milieu, plein est : les dessins 1 et 5 ; on sème au 5, quand les jours grandissent.
import { DCLogic } from '../dc-lite.js';
import { glisse, point } from './glisse.js';

const MARKS = [15, 32.5, 50, 67.5, 85];          // repères sur l'horizon, en % de la largeur
const X = [50, 67.5, 85, 67.5, 50, 32.5, 15, 32.5];
const LINE_Y = 51;                                // hauteur de la ligne dans la zone (px)
const HINTS = [
  'Reporte tous les levers sur la même ligne, puis suis le trait : dans quel sens avancent-ils ?',
  'Le soleil aussi fait demi-tour, enquêteur. Cherche les deux endroits où il s\'arrête et repart.',
  'Deux dessins sont au milieu. Lequel vient après le cœur de l\'hiver, quand les jours grandissent ?'
];
const STAGE = [
  'Étape 1 sur 4 · attrape un dessin de la planche avec le doigt et fais-le glisser jusqu\'au trait rouge de l\'horizon où son soleil se lève.',
  'Étape 2 sur 4 · touche sur l\'horizon les deux soleils où le lever fait demi-tour.',
  'Étape 3 sur 4 · touche sur la planche les deux dessins pile au milieu des deux demi-tours.',
  'Étape 4 sur 4 · entre l\'hiver et l\'été, les jours grandissent. Lequel des deux dessins du milieu tombe à ce moment-là ?'
];
const snap = fx => MARKS.reduce((a, m) => (Math.abs(m - fx * 100) < Math.abs(a - fx * 100) ? m : a), MARKS[0]);
const hillY = x => { const t = x / 100; return 44 - 32 * t * (1 - t); };

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { pos: Array(8).fill(null), sel: null, stage: 0, turns: [], mids: [], sow: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const chosen = i => (s.stage === 2 && s.mids.includes(i)) || (s.stage >= 3 && s.sow === i);
    const tiles = X.map((x, i) => {
      const cy = hillY(x) - 7;
      return {
        n: i + 1, cx: (x * 0.8).toFixed(1), cy: cy.toFixed(1),
        rays: `M0 ${(cy - 10).toFixed(1)} v4 M-7 ${(cy - 7).toFixed(1)} l2.5 3 M7 ${(cy - 7).toFixed(1)} l-2.5 3 M-10 ${(cy - 1).toFixed(1)} h3.5 M10 ${(cy - 1).toFixed(1)} h-3.5`,
        cap: s.stage >= 2 ? (i === 2 ? 'cœur de l\'hiver' : i === 6 ? 'cœur de l\'été' : '') : '',
        bg: chosen(i) ? '#F3D9A0' : (s.pos[i] === null ? '#D9B886' : '#B8955F'),
        border: s.sel === i || chosen(i) ? '#F0B95A' : '#3A2410',
        cursor: s.solved ? 'default' : 'pointer',
        anim: s.stage === 0 && !s.solved && s.pos[i] === null ? 'animation: c4pouls 1.6s ease-in-out infinite;' : '',
        pressed: s.sel === i || chosen(i) ? 'true' : 'false',
        label: 'Dessin ' + (i + 1) + (s.pos[i] === null ? ', pas encore reporté' : ', déjà reporté') + (chosen(i) ? ', choisi' : ''),
        down: e => { if (s.stage === 0 && !s.solved) glisse(e, { onDrop: (z, fx) => this.drop(i, z, fx) }); },
        click: () => this.tile(i)
      };
    });
    // Soleils posés : ceux qui tombent sur le même repère s'empilent vers le haut.
    const ys = [], suns = [];
    s.pos.forEach((x, i) => {
      if (x === null) { ys.push(null); return; }
      const k = s.pos.slice(0, i).filter(p => p === x).length;
      const y = LINE_Y - k * 32;
      ys.push(y);
      const turn = s.turns.includes(i);
      suns.push({
        n: i + 1, x: x.toFixed(1), y,
        border: turn ? '#8E2A21' : '#2A1A0E',
        ring: turn ? '0 0 0 3px #8E2A21' : '0 2px 4px rgba(0,0,0,0.45)',
        pressed: turn ? 'true' : 'false',
        label: 'Soleil du dessin ' + (i + 1) + (turn ? ', marqué demi-tour' : ''),
        down: e => { if (s.stage === 0 && !s.solved) glisse(e, { onDrop: (z, fx) => this.drop(i, z, fx) }); },
        click: e => { e.stopPropagation(); this.sun(i); }
      });
    });
    let archi = ['Regarde où est le soleil sur chaque dessin, et reporte bien chaque dessin sur son repère…',
      'Suis le trait de 1 à 8 : le soleil aussi fait demi-tour, enquêteur !',
      'Le milieu entre les deux demi-tours, c\'est plein est. Quels dessins y tombent ?',
      'Après le cœur de l\'hiver, les jours grandissent jusqu\'au cœur de l\'été. Lequel des deux tombe entre les deux ?'][s.stage];
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Demi-tours aux dessins 3 et 7. Au milieu : le 1 et le 5. Le 5 vient après l\'hiver, quand les jours grandissent.' : 'Le dessin 5 : le printemps ! La pierre écoute le soleil, et toi aussi.';
    return {
      archi, tiles, suns,
      showEast: s.stage > 0,
      showTrail: s.stage > 0,
      trail: s.stage > 0 ? X.map((x, i) => (x * 10).toFixed(0) + ',' + ys[i]).join(' ') : '',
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
    pos[i] = snap(fx);
    this.setState({ pos, sel: null, msg: null });
  }
  tile(i) {
    const s = this.state;
    if (s.solved) return;
    if (s.stage === 0) { this.setState({ sel: s.sel === i ? null : i, msg: null }); return; }
    if (s.stage === 2) {
      const m = s.mids.includes(i) ? s.mids.filter(k => k !== i) : s.mids.concat(i).slice(-2);
      this.setState({ mids: m, msg: null });
      return;
    }
    if (s.stage === 3) { this.setState({ sow: i, msg: null }); return; }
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
    this.tile(i);
  }
  check() {
    const s = this.state;
    if (s.stage === 0) {
      const left = s.pos.filter(x => x === null).length;
      if (left) { this.setState({ msg: 'Il reste ' + left + (left > 1 ? ' soleils' : ' soleil') + ' à reporter sur l\'horizon.' }); return; }
      const bad = s.pos.map((x, i) => (x !== X[i] ? i + 1 : 0)).filter(Boolean);
      if (bad.length) { this.setState({ msg: 'Compare avec la planche : ' + (bad.length > 1 ? 'les soleils ' + bad.join(', ') + ' ne sont pas' : 'le soleil ' + bad[0] + ' n\'est pas') + ' sur le bon repère.' }); return; }
      this.setState({ stage: 1, sel: null, msg: 'Bien reporté ! Suis le trait : le soleil va vers le sud… puis repart. Où fait-il demi-tour ?' });
      return;
    }
    if (s.stage === 1) {
      if (s.turns.length < 2) { this.setState({ msg: 'Touche les deux soleils où le lever fait demi-tour.' }); return; }
      const t = s.turns.slice().sort((a, b) => a - b);
      if (t[0] === 2 && t[1] === 6) { this.setState({ stage: 2, msg: '3 et 7 ! Le 3, le plus au sud : le cœur de l\'hiver. Le 7, le plus au nord : le cœur de l\'été.' }); return; }
      this.setState({ msg: 'Un demi-tour, c\'est là où le soleil s\'arrête d\'avancer et repart dans l\'autre sens. Regarde les deux bouts du trait.' });
      return;
    }
    if (s.stage === 2) {
      if (s.mids.length < 2) { this.setState({ msg: 'Touche les deux dessins qui tombent pile au milieu, plein est.' }); return; }
      if (s.mids.includes(2) || s.mids.includes(6)) { this.setState({ msg: 'Ça, c\'est un demi-tour, pas le milieu !' }); return; }
      const m = s.mids.slice().sort((a, b) => a - b);
      if (m[0] === 0 && m[1] === 4) { this.setState({ stage: 3, msg: 'Le 1 et le 5, plein est. Mais on ne sème qu\'une fois : lequel des deux ?' }); return; }
      this.setState({ msg: 'Le milieu, c\'est le repère du centre, plein est. Quels soleils y sont posés ?' });
      return;
    }
    if (s.sow === null) { this.setState({ msg: 'Touche le dessin du jour des semailles : le 1 ou le 5.' }); return; }
    if (s.sow === 4) { this.setState({ solved: true, msg: null }); return; }
    if (s.sow === 0) { this.setState({ msg: 'Semer quand les jours raccourcissent ? Le 1 vient avant l\'hiver : les graines geleraient avant de lever.' }); return; }
    this.setState({ msg: 'Choisis entre les deux dessins du milieu : le 1 et le 5.' });
  }
  alreadySolved() { return { pos: X.slice(), sel: null, stage: 3, turns: [2, 6], mids: [0, 4], sow: 4, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
