// Chapitre 6, étape 1 — Le calque : caler le plan de 1868 sur le plan d'aujourd'hui grâce à trois repères
// qui n'ont pas bougé (l'église, le pont, la fontaine ; le moulin n'existe plus), puis trouver l'endroit
// où le projet de 1868 et la promenade d'aujourd'hui se séparent : la borne.
import { DCLogic } from '../dc-lite.js';

const C = [640, 400];                     // centre de rotation du calque
const REP = [                              // repères : position sur les deux plans
  { k: 'eglise', t: 'l\'église', p: [310, 205] },
  { k: 'pont', t: 'le pont', p: [577, 600] },
  { k: 'fontaine', t: 'la fontaine', p: [1055, 185] }
];
const BORNE = [690, 488];
const START = { dx: 130, dy: -85, rot: 12 };
const HINTS = [
  'Commence par l\'église : fais glisser le calque jusqu\'à ce que les deux églises se touchent.',
  'Tourne ensuite le calque pour poser le pont de 1868 sur le pont d\'aujourd\'hui. Le moulin n\'existe plus : ne le cherche pas.',
  'Les deux chemins se séparent près de la borne : la promenade y fait un détour.'
];

function place(p, s) {                     // position d'un point du calque une fois déplacé et tourné
  const a = s.rot * Math.PI / 180, x = p[0] - C[0], y = p[1] - C[1];
  return [C[0] + x * Math.cos(a) - y * Math.sin(a) + s.dx, C[1] + x * Math.sin(a) + y * Math.cos(a) + s.dy];
}
const near = (s, r) => REP.map(m => { const q = place(m.p, s); return Math.hypot(q[0] - m.p[0], q[1] - m.p[1]) < r; });

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = Object.assign({}, START, { phase: 1, mark: null, hint: 0, solved: false, revealed: false, msg: null });
  }
  renderVals() {
    const s = this.state, ok = near(s, 26), locked = s.phase > 1;
    let archi = s.phase === 1 ? 'Un calque, c\'est un plan sur du papier transparent. On le pose sur le plan d\'aujourd\'hui.' : 'Le calque est calé. Maintenant, compare les deux chemins.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = 'La borne était sur la ligne. Et quelqu\'un l\'a sauvée. Je me demande bien qui…';
    return {
      archi,
      stepTitle: s.phase === 1 ? 'Étape 1 sur 2 · Caler le calque' : 'Étape 2 sur 2 · Où les chemins se séparent-ils ?',
      stepItems: s.phase === 1
        ? ['Certaines choses n\'ont pas bougé depuis 1868. Fais glisser le calque pour que l\'église, le pont et la fontaine tombent pile sur ceux d\'aujourd\'hui.', 'Tourne-le avec les flèches si besoin, puis appuie sur « Vérifier ».']
        : ['La ligne rouge, c\'est le projet de voie de 1868. La promenade plantée d\'arbres, au bord de la rivière, suit l\'ancienne voie.', 'Touche sur le plan l\'endroit où les deux ne suivent plus le même chemin, puis appuie sur « Vérifier ».'],
      calqueT: `translate(${s.dx.toFixed(1)} ${s.dy.toFixed(1)}) rotate(${s.rot} ${C[0]} ${C[1]})`,
      calqueOp: locked ? '0.35' : '0.9', calqueVeil: locked ? '0' : '0.18', calqueDown: e => this.drag(e), calqueCursor: locked ? 'default' : 'grab', calquePE: locked ? 'none' : 'auto',
      mapClick: e => this.tap(e), mapCursor: s.phase === 2 && !s.solved ? 'crosshair' : 'default',
      markX: s.mark ? s.mark[0] : -100, markY: s.mark ? s.mark[1] : -100, markOn: s.mark ? 1 : 0,
      rotL: () => this.turn(-2), rotR: () => this.turn(2), noMove: locked,
      marks: REP.map((m, i) => ({ t: m.t + (ok[i] ? ' : en place' : ''), icon: ok[i] ? '✓' : '○', c: ok[i] ? '#3A6A2A' : '#8F7A58' }))
        .concat([{ t: 'le moulin : il n\'existe plus aujourd\'hui', icon: '✕', c: '#8E2A21' }]),
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  drag(e) {
    if (this.state.phase > 1 || this.state.solved || (e.button !== undefined && e.button > 0)) return;
    e.preventDefault();
    const svg = e.currentTarget.ownerSVGElement, r = svg.getBoundingClientRect(), k = 1280 / r.width;
    const x0 = e.clientX, y0 = e.clientY, d0 = { dx: this.state.dx, dy: this.state.dy };
    const move = ev => {
      const dx = Math.max(-560, Math.min(560, d0.dx + (ev.clientX - x0) * k)), dy = Math.max(-350, Math.min(350, d0.dy + (ev.clientY - y0) * k));
      this.setState({ dx, dy, msg: null });
    };
    const end = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); this.snap(); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  turn(d) { if (this.state.phase > 1) return; this.setState({ rot: Math.max(-40, Math.min(40, this.state.rot + d)), msg: null }); this.snap(); }
  snap() {                                 // tout près du bon endroit : le calque se cale de lui-même
    const s = this.state;
    if (Math.abs(s.dx) <= 18 && Math.abs(s.dy) <= 18 && Math.abs(s.rot) <= 2) this.setState({ dx: 0, dy: 0, rot: 0, msg: 'Clac ! Les trois repères tombent pile.' });
  }
  tap(e) {
    const s = this.state;
    if (s.phase !== 2 || s.solved) return;
    const svg = e.currentTarget, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    this.setState({ mark: [p.x, p.y], msg: null });
  }
  check() {
    const s = this.state;
    if (s.phase === 1) {
      const ok = near(s, 26);
      if (ok.every(Boolean)) { this.setState({ phase: 2, dx: 0, dy: 0, rot: 0, msg: 'Le calque est calé ! Regarde bien la ligne rouge et la promenade.' }); return; }
      if (!ok.some(Boolean)) { this.setState({ msg: 'Aucun repère ne tombe juste. Fais d\'abord glisser le calque : l\'église sur l\'église.' }); return; }
      this.setState({ msg: 'Il reste ' + REP.filter((m, i) => !ok[i]).map(m => m.t).join(' et ') + ' à faire tomber pile. Tourne un peu le calque.' });
      return;
    }
    if (!s.mark) { this.setState({ msg: 'Touche d\'abord le plan, à l\'endroit où les deux chemins se séparent.' }); return; }
    const d = Math.hypot(s.mark[0] - BORNE[0], s.mark[1] - BORNE[1]);
    if (d < 80) { this.setState({ solved: true, msg: null }); return; }
    this.setState({ msg: 'Ici, les deux chemins sont encore l\'un sur l\'autre. Suis la ligne rouge : où la promenade s\'en écarte-t-elle ?' });
  }
  alreadySolved() { return { dx: 0, dy: 0, rot: 0, phase: 2, mark: BORNE.slice(), solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
