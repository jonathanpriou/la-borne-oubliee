// Chapitre 2, étape 4 — Le chef-lieu du district : mesurer sur la carte (1 cm pour 5 km) et appliquer la règle.
import { DCLogic } from '../dc-lite.js';

const CM = 50, H = 450; // 1 cm de la carte = 50 px ; la carte fait 12 x 9 cm
// Positions en cm, origine en bas à gauche (les mêmes que la carte peinte).
const VILLAGES = [
  { name: 'Mirebourg', x: 1.5, y: 1.5 }, { name: 'Belval', x: 3.3, y: 1.5 }, { name: 'Fontclair', x: 3.9, y: 1.5 },
  { name: 'Les Sources', x: 5.1, y: 1.5 }, { name: 'Montclair', x: 3.7, y: 4.84 }, { name: 'Vallon', x: 1.5, y: 7.9 },
  { name: 'Saint-Aubin', x: 7.1, y: 6.1 }
];
const CANDS = ['Montclair', 'Les Sources', 'Fontclair'];
const WRONG = {
  'Les Sources': 'Les Sources ? Pose la règle jusqu\'à Vallon : plus de 6 cm, donc plus de 30 km. Trop loin pour l\'aller-retour dans la journée !',
  'Fontclair': 'Fontclair ? Pose la règle jusqu\'à Vallon : plus de 6 cm, donc plus de 30 km. Trop loin !'
};
const HINTS = [
  'Pour chaque ville candidate, cherche la commune la plus loin.',
  '1 cm sur la carte, c\'est 5 km pour de vrai. 6 cm, c\'est donc 30 km.',
  'Regarde bien Vallon, tout au nord.'
];
const px = v => ({ x: v.x * CM, y: H - v.y * CM });

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { a: null, b: null, picked: null, hint: 0, solved: false, revealed: false, msg: null }; }
  renderVals() {
    const s = this.state;
    let archi = 'Trois villes veulent être chef-lieu. La règle de l\'Assemblée tranchera. Sors la règle, enquêteur !';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Depuis Montclair, la commune la plus loin est Mirebourg : 4 cm, soit 20 km. Les autres candidates sont à plus de 30 km de Vallon.' : 'Montclair ! Le chef-lieu n\'était pas là où on l\'attendait.';
    const villages = VILLAGES.map(v => {
      const p = px(v), on = s.a === v.name || s.b === v.name;
      return {
        x: p.x, y: p.y, label: v.name + (on ? ', règle posée ici' : ''), pressed: on ? 'true' : 'false',
        bg: on ? 'rgba(142,42,33,0.16)' : 'transparent', ring: on ? '#8E2A21' : 'rgba(58,36,18,0.35)',
        pick: () => this.pickVillage(v.name)
      };
    });
    const r = { hasRuler: false, rx: 0, ry: 0, rangle: 0, rlen: 0, rlenPad: 0, ticks: [] };
    let rulerMsg = 'Aucune règle posée.';
    if (s.a && !s.b) rulerMsg = 'Premier village : ' + s.a + '. Touche le second.';
    if (s.a && s.b) {
      let p = px(VILLAGES.find(v => v.name === s.a)), q = px(VILLAGES.find(v => v.name === s.b));
      if (q.x < p.x) { const t = p; p = q; q = t; }
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      r.hasRuler = true; r.rx = p.x.toFixed(1); r.ry = p.y.toFixed(1);
      r.rangle = (Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).toFixed(2);
      r.rlen = len.toFixed(1); r.rlenPad = (len + 16).toFixed(1);
      for (let k = 0; k * 25 <= len + 0.01; k++) {
        const whole = k % 2 === 0;
        r.ticks.push({ x: k * 25, y2: whole ? -8 : -13, w: whole ? 1.3 : 0.8, label: whole ? String(k / 2) : '' });
      }
      rulerMsg = 'Règle posée entre ' + s.a + ' et ' + s.b + '.';
    }
    const cands = CANDS.map(n => {
      const ok = s.solved && n === 'Montclair', bad = s.picked === n && !ok;
      return { name: n, pressed: ok ? 'true' : 'false', bg: ok ? '#8E2A21' : (bad ? '#E0973A' : '#EFE6CC'), fg: ok ? '#F3E9D2' : '#2A1A0E', pick: () => this.pickCand(n) };
    });
    return Object.assign(r, {
      archi, villages, rulerMsg, cands,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Bien joué, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick()
    });
  }
  pickVillage(name) {
    const s = this.state;
    if (!s.a || (s.a && s.b)) { this.setState({ a: name, b: null }); return; }
    if (s.a === name) { this.setState({ a: null, b: null }); return; }
    this.setState({ b: name });
  }
  pickCand(name) {
    if (this.state.solved) return;
    if (name === 'Montclair') { this.setState({ picked: name, solved: true, msg: null }); return; }
    this.setState({ picked: name, msg: WRONG[name] });
  }
  alreadySolved() { return { a: 'Mirebourg', b: 'Montclair', picked: 'Montclair', solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
