// Chapitre 2, étape 3 — La frise des témoins : faits et opinions, puis la frise de 15 h à 18 h.
import { DCLogic } from '../dc-lite.js';

const IMG = 'assets/bd/c2/';
const CARDS = [
  { id: 'gr', who: 'Le greffier', img: 'E-GREFFIER.jpg', text: 'À 15 h 30, la bannière était dans le coffre.', ans: 'fait', rot: -0.5 },
  { id: 'pa', who: 'Le palefrenier', img: 'E-PALEFRENIER.jpg', text: 'De 15 h à 17 h, Baptiste a pansé les chevaux avec moi, à l\'écurie, au bout de la ville.', ans: 'fait', rot: 0.5 },
  { id: 'ro', who: 'Rose', img: 'E-ROSE-P.jpg', text: 'De 17 h à 18 h, Baptiste a porté les affiches avec mon père. Je l\'ai vu tout le temps.', ans: 'fait', rot: 0.4 },
  { id: 'co', who: 'Le cordonnier', img: 'E-CORDONNIER.jpg', text: 'Baptiste servait le seigneur. Il est forcément contre la fête.', ans: 'opi', rot: -0.4 },
  { id: 're', who: 'La fille du relais', img: 'E-RELAIS.jpg', text: 'À 15 h 45, Mme Lambert est sortie de la mairie avec un long paquet. Le coche est parti à 16 h.', ans: 'fait', rot: -0.6 },
  { id: 'ma', who: 'Le maire', img: 'E-MAIRE.jpg', text: 'À 18 h, j\'ai ouvert le coffre : il était vide.', ans: 'fait', rot: 0.5 }
];
const QUESTIONS = [
  { id: 'q1', text: 'Baptiste a-t-il pu prendre la bannière ?', opts: ['Oui', 'Non'], ans: 'Non' },
  { id: 'q2', text: 'Qui a été vu avec un objet long entre 15 h 30 et 18 h ?', opts: ['Baptiste', 'Mme Lambert', 'Le greffier'], ans: 'Mme Lambert' }
];
const HINTS = [
  'Un fait se vérifie ; une opinion, non. Mets l\'opinion de côté.',
  'La bannière a disparu entre 15 h 30 et 18 h. Où était Baptiste pendant ce temps ?',
  'Une seule personne a été vue avec un long paquet.'
];

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { answers: {}, q: {}, checked: false, phase: 1, hint: 0, solved: false, revealed: false, msg: null }; }
  renderVals() {
    const s = this.state, a = s.answers;
    const wrong = CARDS.filter(c => a[c.id] && a[c.id] !== c.ans).length;
    const missing = CARDS.filter(c => !a[c.id]).length;
    let archi = 'Toute la ville accuse Baptiste. Un bon enquêteur, lui, trie : ce qu\'on a VU, et ce qu\'on PENSE.';
    if (s.phase === 2) archi = 'Voilà la frise. Les faits, rien que les faits. Alors, Baptiste a-t-il pu faire le coup ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Baptiste n\'était jamais seul, ni à la mairie. Mme Lambert, elle, avait un long paquet.' : 'Innocent jusqu\'à preuve du contraire. C\'est écrit, en plus.';
    const cards = CARDS.map((c, i) => {
      const v = a[c.id];
      const isWrong = s.checked && v !== c.ans;
      return {
        who: c.who, text: c.text, num: i + 1, rot: c.rot, img: IMG + c.img,
        isFait: v === 'fait' ? 'true' : 'false', isOpi: v === 'opi' ? 'true' : 'false',
        faitBg: v === 'fait' ? '#22385A' : 'transparent', faitColor: v === 'fait' ? '#EDE2C6' : '#22385A',
        opiBg: v === 'opi' ? '#8E2A21' : 'transparent', opiColor: v === 'opi' ? '#F3E9D2' : '#8E2A21',
        hasStamp: !!v, stampText: v === 'fait' ? 'FAIT' : 'OPINION', stampColor: v === 'fait' ? '#22385A' : '#8E2A21',
        showWrong: isWrong, wrongLabel: v ? 'à revoir !' : 'à tamponner',
        pickFait: () => this.pick(c.id, 'fait'), pickOpi: () => this.pick(c.id, 'opi')
      };
    });
    const questions = QUESTIONS.map(q => ({
      text: q.text,
      opts: q.opts.map(o => {
        const on = s.q[q.id] === o;
        return { text: o, pressed: on ? 'true' : 'false', bg: on ? '#22385A' : '#EFE6CC', fg: on ? '#EDE2C6' : '#2A1A0E', pick: () => this.answer(q.id, o) };
      })
    }));
    return {
      archi, cards, questions,
      phase1: s.phase === 1, phase2: s.phase === 2,
      progress: s.phase === 1 ? 'Témoignages tamponnés : ' + (CARDS.length - missing) + ' sur 6' : 'Réponds aux deux questions, puis vérifie.',
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check(),
      _wrong: wrong
    };
  }
  pick(id, v) {
    if (this.state.solved || this.state.phase !== 1) return;
    this.setState({ answers: Object.assign({}, this.state.answers, { [id]: v }), checked: false, msg: null });
  }
  answer(id, v) {
    if (this.state.solved) return;
    this.setState({ q: Object.assign({}, this.state.q, { [id]: v }), msg: null });
  }
  check() {
    const s = this.state;
    if (s.phase === 1) {
      const a = s.answers;
      const missing = CARDS.filter(c => !a[c.id]).length;
      const wrong = CARDS.filter(c => a[c.id] && a[c.id] !== c.ans).length;
      if (missing) { this.setState({ checked: true, msg: 'Il reste ' + missing + (missing > 1 ? ' témoignages' : ' témoignage') + ' à tamponner. Pas de précipitation !' }); return; }
      if (wrong) { this.setState({ checked: true, msg: 'Hmm… ' + (wrong > 1 ? wrong + ' tampons sont mal placés' : 'un tampon est mal placé') + '. Regarde les papiers orange.' }); return; }
      this.setState({ checked: false, phase: 2, msg: null });
      return;
    }
    const q = s.q;
    if (!q.q1 || !q.q2) { this.setState({ msg: 'Réponds aux deux questions avant de vérifier.' }); return; }
    if (q.q1 === 'Oui') { this.setState({ msg: 'Regarde la ligne de Baptiste : de 15 h à 18 h, quelqu\'un est toujours avec lui. Et jamais à la mairie !' }); return; }
    if (q.q2 !== 'Mme Lambert') { this.setState({ msg: 'Relis la frise : qui sort de la mairie avec un long paquet, à 15 h 45 ?' }); return; }
    this.setState({ solved: true, msg: null });
  }
  alreadySolved() {
    const all = {};
    CARDS.forEach(c => { all[c.id] = c.ans; });
    return { answers: all, q: { q1: 'Non', q2: 'Mme Lambert' }, phase: 2, solved: true };
  }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
