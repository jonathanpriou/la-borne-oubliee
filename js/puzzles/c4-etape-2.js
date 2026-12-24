// Chapitre 4, étape 2 — Les bâtons de comptage : compter par groupes de cinq (38),
// puis partager la réserve entre six maisons, lune après lune (38 = 6 × 6 + 2), et comparer avec la moisson.
import { DCLogic } from '../dc-lite.js';

const N = 38;
const HINTS = {
  compter: ['Les entailles longues regroupent les encoches cinq par cinq : chaque main, c\'est cinq paniers.', 'Sept mains de cinq, plus trois encoches seules : 7 × 5 + 3.'],
  q: ['Une lune, six maisons, un panier chacune.', '1 + 1 + 1 + 1 + 1 + 1…'],
  dist: ['Appuie sur « Distribuer une lune » jusqu\'à ce que la réserve soit presque vide.'],
  fin: ['Compare les deux bandes : six lunes de vivres, cinq lunes avant la moisson.']
};
const num = v => (/^\d+$/.test(String(v).trim()) ? Number(v) : NaN);
const range = n => Array.from({ length: n }, (_, k) => k);

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { marks: Array(N).fill(false), baskets: '', q1Done: false, q: '', qok: false, lunes: 0, fini: false, rep: null, hint: 0, hintTxt: [], solved: false, revealed: false, msg: null };
  }
  phase() { const s = this.state; return !s.q1Done ? 'compter' : !s.qok ? 'q' : !s.fini ? 'dist' : 'fin'; }
  renderVals() {
    const s = this.state, ph = this.phase();
    const count = s.marks.filter(Boolean).length;
    const notches = s.marks.map((m, i) => {
      const long = i % 5 === 4;
      return {
        w: long ? 5 : 3, h: long ? 44 : 26, color: m ? '#B02A1E' : '#2A1A0E', pressed: m ? 'true' : 'false',
        label: long ? 'Grande entaille : compter tout son groupe de cinq' + (m ? ' (déjà compté)' : '') : 'Petite entaille' + (m ? ', déjà comptée' : ''),
        click: () => this.tap(i)
      };
    });
    const groups = range(7).filter(g => s.marks.slice(g * 5, g * 5 + 5).every(Boolean)).length;
    const seul = count - groups * 5;
    const counted = !count ? 'Rien de marqué pour l\'instant'
      : groups + ' main' + (groups > 1 ? 's' : '') + ' de cinq' + (seul ? ' et ' + seul + ' encoche' + (seul > 1 ? 's' : '') : '') + ' : ' + groups + ' × 5' + (seul ? ' + ' + seul : '');
    const reste = N - s.lunes * 6;
    let archi = {
      compter: 'Les entailles longues, c\'est pour compter plus vite. Cinq par cinq, comme les doigts de la main !',
      q: 'Une maison, un panier. Six maisons…',
      dist: s.lunes ? s.lunes + ' lune' + (s.lunes > 1 ? 's' : '') + ' : ' + s.lunes + ' × 6 = ' + (s.lunes * 6) + ' paniers mangés. 38 − ' + (s.lunes * 6) + ' = ' + reste + ' dans la réserve.' : 'Une lune, six paniers : un pour chaque maison.',
      fin: 'Compare les deux bandes : laquelle est la plus longue ?'
    }[ph];
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? '38 paniers, 6 lunes, et il en reste 2. Assez pour attendre la moisson !' : 'Six lunes de vivres, et la moisson dans cinq : le village mangera jusque-là.';
    const steps = [
      ['Compter les paniers de la réserve sur le bâton.', s.q1Done],
      ['Combien de paniers faut-il pour nourrir le village pendant une lune ?', s.qok],
      ['Distribuer la réserve aux six maisons, lune après lune, tant qu\'il en reste assez.', s.fini],
      ['La réserve tiendra-t-elle jusqu\'à la moisson ?', s.solved]
    ].map(([t, done], k) => ({ n: k + 1, t, mark: done ? '✓' : String(k + 1), bg: done ? '#4E7A2E' : '#2A1A0E', op: done || k === ['compter', 'q', 'dist', 'fin'].indexOf(ph) ? '1' : '0.5' }));
    const hintsLeft = (HINTS[ph] || []).length > s.hint;
    return {
      archi, notches, counted,
      stepTxt: (() => { const k = s.solved ? 3 : ['compter', 'q', 'dist', 'fin'].indexOf(ph); return 'Étape ' + (k + 1) + ' sur 4 · ' + steps[k].t; })(),
      showBatons: ph === 'compter' || ph === 'q', showDist: ph === 'dist' || ph === 'fin' || s.solved,
      askCount: ph === 'compter', askQ: ph === 'q', askFin: ph === 'fin' || s.solved, askDist: ph === 'dist',
      baskets: s.baskets, q: s.q,
      setBaskets: e => this.setState({ baskets: e.target.value, msg: null }),
      setQ: e => this.setState({ q: e.target.value, msg: null }),
      houses: range(6).map(k => ({ alt: 'Maison ' + (k + 1) + ' : ' + s.lunes + ' panier' + (s.lunes > 1 ? 's' : ''), pan: range(s.lunes) })),
      lunes: range(7).map(k => ({ n: k + 1, bg: k < s.lunes ? '#B08A3E' : 'transparent', fg: k < s.lunes ? '#1E1A12' : '#8A7A5A' })),
      reserve: range(reste), resteTxt: reste + ' panier' + (reste > 1 ? 's' : '') + (s.fini ? ', pas assez pour une lune de plus.' : ''),
      distribute: () => this.dist(),
      vivres: range(6), moisson: range(5),
      ouiBg: s.rep === 'oui' ? '#22385A' : '#FBF4E2', ouiFg: s.rep === 'oui' ? '#EDE2C6' : '#2A1A0E', ouiP: s.rep === 'oui' ? 'true' : 'false',
      nonBg: s.rep === 'non' ? '#22385A' : '#FBF4E2', nonFg: s.rep === 'non' ? '#EDE2C6' : '#2A1A0E', nonP: s.rep === 'non' ? 'true' : 'false',
      oui: () => { if (!s.solved) this.setState({ rep: 'oui', msg: null }); }, non: () => { if (!s.solved) this.setState({ rep: 'non', msg: null }); },
      showCheck: !s.solved && ph !== 'dist',
      footTxt: { compter: 'Touche les grandes entailles pour compter cinq par cinq, puis les petites qui restent.', q: 'Écris le nombre de paniers mangés en une lune, puis vérifie.', dist: 'Distribue la réserve, une lune à la fois.', fin: 'Réponds par oui ou par non, puis vérifie.' }[ph],
      solved: s.solved, notSolved: !s.solved,
      hints: s.hintTxt.map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })).slice(-2),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : hintsLeft ? 'Demander un indice' : 'Voir la réponse de cette étape',
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  tap(i) {
    const s = this.state;
    if (s.q1Done) return;
    const v = s.marks.slice();
    if (i % 5 === 4) {
      const all = v.slice(i - 4, i + 1).every(Boolean);
      for (let k = i - 4; k <= i; k++) v[k] = !all;
    } else v[i] = !v[i];
    this.setState({ marks: v, msg: null });
  }
  dist() {
    const s = this.state; if (s.fini) return;
    const reste = N - s.lunes * 6;
    if (reste < 6) { this.setState({ fini: true, hint: 0, msg: 'Il ne reste que ' + reste + ' paniers : pas assez pour nourrir les six maisons une lune de plus.' }); return; }
    this.setState({ lunes: s.lunes + 1, msg: null });
  }
  check() {
    const s = this.state, ph = this.phase();
    if (ph === 'compter') {
      const b = num(s.baskets);
      if (isNaN(b)) { this.setState({ msg: 'Écris d\'abord le nombre de paniers de la réserve.' }); return; }
      if (b === N) { this.setState({ q1Done: true, hint: 0, msg: '38 paniers : sept groupes de cinq, et trois de plus. Maintenant, partageons la réserve.' }); return; }
      if (b === 45) { this.setState({ msg: 'Les entailles longues comptent dans leur groupe, pas en plus !' }); return; }
      this.setState({ msg: b + ' ? Recompte : combien de groupes de cinq, et combien d\'encoches après le dernier groupe ?' });
      return;
    }
    if (ph === 'q') {
      const q = num(s.q);
      if (q === 6) { this.setState({ qok: true, hint: 0, msg: 'Six paniers par lune : un pour chaque maison. Distribue la réserve, lune après lune.' }); return; }
      this.setState({ msg: q === 1 ? 'Un panier, c\'est pour une seule maison. Il y en a six !' : q === 38 ? '38, c\'est toute la réserve ! On cherche ce qu\'on mange en une seule lune.' : 'Chaque maison mange un panier par lune. Combien de maisons y a-t-il ?' });
      return;
    }
    if (ph === 'fin') {
      if (!s.rep) { this.setState({ msg: 'Réponds par oui ou par non.' }); return; }
      if (s.rep === 'oui') { this.setState({ solved: true, msg: null }); return; }
      this.setState({ msg: 'La réserve tient six lunes, et la moisson arrive dans cinq. Laquelle arrive en premier ?' });
    }
  }
  alreadySolved() { return { marks: Array(N).fill(true), baskets: '38', q1Done: true, q: '6', qok: true, lunes: 6, fini: true, rep: 'oui', solved: true }; }
  hintClick() {
    const s = this.state; if (s.solved) return;
    const ph = this.phase(), list = HINTS[ph];
    if (s.hint < list.length) { this.setState({ hint: s.hint + 1, hintTxt: s.hintTxt.concat(list[s.hint]) }); return; }
    if (ph === 'compter') this.setState({ marks: Array(N).fill(true), baskets: '38', q1Done: true, hint: 0, msg: 'La réponse : 38 paniers, 7 × 5 + 3.' });
    else if (ph === 'q') this.setState({ q: '6', qok: true, hint: 0, msg: 'La réponse : 6 paniers, un par maison.' });
    else if (ph === 'dist') this.setState({ lunes: 6, fini: true, hint: 0, msg: '6 lunes distribuées : il reste 2 paniers.' });
    else this.setState({ rep: 'oui', solved: true, revealed: true, msg: null });
  }
}

export { Component };
