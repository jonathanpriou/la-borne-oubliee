// Chapitre 6, étape 2 — La déviation : poser trois jalons pour que la voie contourne la borne
// en respectant les règles de l'ingénieur (virage, pente, cimetière, pont) et les 20 mètres demandés pour la borne.
import { DCLogic } from '../dc-lite.js';
import { curve, judge, SOLUTION, W, H } from './c6-trace.js';

const RULES = [
  ['virage', 'Jamais de virage plus serré que le gabarit (le rond en haut à gauche du plan).'],
  ['pente', 'Pas de pente : la voie ne coupe aucune courbe de niveau de la colline.'],
  ['cimetiere', 'Pas dans le cimetière.'],
  ['riviere', 'Pas de pont neuf : la voie ne traverse pas la rivière.'],
  ['borne', 'À vingt mètres de la borne : hors du cercle rouge.']
];
const HINTS = [
  'Par-dessous, la rivière est trop proche de la borne : il faudrait un pont. Il faut passer par-dessus.',
  'Par-dessus, reste entre la colline et le cercle de la borne, puis redescends vers l’arrivée.',
  'Essaie : un jalon à gauche un peu au-dessus des rails, un juste au-dessus du cercle de la borne, un à droite, à mi-chemin de l’arrivée. Écarte bien les jalons, pour des virages larges.'
];
const path = pts => pts.length ? 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') : '';

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { j: [null, null, null], hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state, placed = s.j.filter(Boolean), full = placed.length === 3;
    const pts = full ? curve(placed) : [], bad = full ? judge(pts) : null;
    const badIdx = bad ? new Set([].concat(bad.virage, bad.pente, bad.cimetiere, bad.riviere, bad.borne)) : new Set();
    // segments fautifs, à surligner en rouge
    let badPath = '';
    pts.forEach((p, i) => { if (badIdx.has(i) && i > 0) badPath += 'M' + pts[i - 1][0].toFixed(1) + ' ' + pts[i - 1][1].toFixed(1) + ' L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' '; });
    let archi = 'Trois jalons, cinq règles. Et la borne reste où elle est.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = 'Un détour de vingt mètres. Pour une pierre de dix-huit siècles, c\'est donné.';
    return {
      archi,
      stepTitle: 'Trouver un meilleur tracé',
      stepItems: ['Glisse les trois jalons sur le plan : la voie passera par eux, du départ à l\'arrivée.', 'Si une règle n\'est pas respectée, la voie et la règle s\'allument en rouge. Déplace les jalons.', 'Quand tout est vert, appuie sur « Vérifier ».'],
      track: path(pts), bad: badPath,
      placed: s.j.map((p, i) => p ? { x: p[0].toFixed(1), y: p[1].toFixed(1), down: e => this.drag(e, i) } : null).filter(Boolean),
      tray: s.j.map((p, i) => p ? null : { down: e => this.drag(e, i) }).filter(Boolean), trayEmpty: full,
      rules: RULES.map(([k, t]) => ({ t, c: !full ? '#D8CCAE' : bad[k].length ? '#E0302A' : '#4C8A3A' })),
      reset: () => this.setState({ j: [null, null, null], msg: null }), noReset: !placed.length || s.solved,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  // Glisser un jalon depuis la réserve ou sur le plan. Lâché hors du plan, il retourne dans la réserve.
  drag(e, i) {
    if (this.state.solved || (e.button !== undefined && e.button > 0)) return;
    e.preventDefault();
    const svg = document.querySelector('[data-plan]');
    const at = ev => {
      const r = svg.getBoundingClientRect();
      const x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height;
      return x >= 0 && x <= W && y >= 0 && y <= H ? [Math.max(40, Math.min(1208, x)), Math.max(60, Math.min(792, y))] : null;
    };
    const set = p => { const j = this.state.j.slice(); j[i] = p; this.setState({ j, msg: null }); };
    const move = ev => { const p = at(ev); if (p) set(p); };
    const end = ev => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (ev.type === 'pointerup') set(at(ev));
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  check() {
    const s = this.state, placed = s.j.filter(Boolean);
    if (placed.length < 3) { this.setState({ msg: 'Il reste ' + (3 - placed.length) + ' jalon' + (placed.length === 2 ? '' : 's') + ' à poser sur le plan.' }); return; }
    const bad = judge(curve(placed));
    if (bad.borne.length) { this.setState({ msg: 'M. Delorme : « Votre voie passe encore sur le caillou, mademoiselle. »' }); return; }
    if (bad.riviere.length) { this.setState({ msg: 'M. Delorme : « Un pont neuf ? Vous savez ce que coûte un pont, mademoiselle ? »' }); return; }
    if (bad.cimetiere.length) { this.setState({ msg: 'M. Delorme : « Dans le cimetière ? Le maire ne signera jamais. »' }); return; }
    if (bad.pente.length) { this.setState({ msg: 'M. Delorme : « Là, vous coupez les courbes de niveau : ça grimpe ! Ma locomotive n\'est pas une chèvre. »' }); return; }
    if (bad.virage.length) { this.setState({ msg: 'M. Delorme : « Ce virage est trop serré : mon train déraillerait. »' }); return; }
    this.setState({ solved: true, msg: null });
  }
  alreadySolved() { return { j: SOLUTION.map(p => p.slice()), solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
