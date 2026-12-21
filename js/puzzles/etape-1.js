// Logique de l'étape 1, reprise telle quelle de la maquette.
import { DCLogic } from '../dc-lite.js';

const CARDS = [
  { id: 'b1', w: 'boul', who: 'Le boulanger', text: "À 3 heures et demie, j'ai vu quelqu'un sortir par la porte nord du musée.", ans: 'fait', rot: -0.6 },
  { id: 'j1', w: 'jog', who: 'La joggeuse', text: 'La personne portait une écharpe rouge.', ans: 'fait', rot: 0.5 },
  { id: 'b2', w: 'boul', who: 'Le boulanger', text: "C'était sûrement quelqu'un qui n'est pas d'ici.", ans: 'opi', rot: 0.4 },
  { id: 'g1', w: 'gar', who: 'Le petit garçon', text: 'Une feuille lui a glissé des mains, près de la fontaine.', ans: 'fait', rot: -0.5 },
  { id: 'j2', w: 'jog', who: 'La joggeuse', text: 'Ce voleur est vraiment très malin.', ans: 'opi', rot: -0.4 },
  { id: 'g2', w: 'gar', who: 'Le petit garçon', text: 'De toute façon, ce vieux carnet ne valait rien.', ans: 'opi', rot: 0.6 }
];
const HINTS = [
  "Un fait, on peut le vérifier : on l'a vu, on peut le mesurer ou le montrer.",
  'Cherche les mots qui donnent un avis : « sûrement », « vraiment très malin », « ne valait rien ».',
  'Les trois faits contiennent chacun une précision : une heure, une couleur, un lieu.'
];
class Component extends DCLogic {
  constructor(props) { super(props); this.state = { answers: {}, checked: false, hint: 0, solved: false, revealed: false }; }
  renderVals() {
    const s = this.state;
    const a = s.answers;
    const wrong = CARDS.filter(c => a[c.id] && a[c.id] !== c.ans).length;
    const missing = CARDS.filter(c => !a[c.id]).length;
    let archi = "Un bon enquêteur sépare ce qu'on a VU de ce qu'on PENSE. On n'accuse personne sur une impression !";
    if (s.solved && s.revealed) archi = 'Voilà la solution. Les faits donnent une heure, une couleur et un lieu : la fontaine.';
    else if (s.solved) archi = "La fontaine ! J'allais le dire. Si, si, j'allais le dire.";
    else if (s.checked && missing > 0) archi = 'Il reste ' + missing + (missing > 1 ? ' procès-verbaux' : ' procès-verbal') + ' à tamponner. Pas de précipitation !';
    else if (s.checked && wrong > 0) archi = 'Hmm… ' + wrong + (wrong > 1 ? ' tampons sont mal placés' : ' tampon est mal placé') + '. Regarde les papiers orange.';
    const cards = CARDS.map((c, i) => {
      const v = a[c.id];
      const isWrong = s.checked && v !== c.ans;
      return {
        who: c.who, text: c.text, num: i + 1, rot: c.rot,
        isBoul: c.w === 'boul', isJog: c.w === 'jog', isGar: c.w === 'gar',
        isFait: v === 'fait' ? 'true' : 'false', isOpi: v === 'opi' ? 'true' : 'false',
        faitBg: v === 'fait' ? '#22385A' : 'transparent', faitColor: v === 'fait' ? '#EDE2C6' : '#22385A',
        opiBg: v === 'opi' ? '#8E2A21' : 'transparent', opiColor: v === 'opi' ? '#F3E9D2' : '#8E2A21',
        hasStamp: !!v, stampText: v === 'fait' ? 'FAIT' : 'OPINION', stampColor: v === 'fait' ? '#22385A' : '#8E2A21',
        showWrong: isWrong, wrongLabel: v ? 'à revoir !' : 'à tamponner',
        showOk: s.checked && v === c.ans,
        pickFait: () => this.pick(c.id, 'fait'),
        pickOpi: () => this.pick(c.id, 'opi')
      };
    });
    return {
      archi, cards,
      done: CARDS.length - missing,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ n: i + 1, text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  pick(id, v) {
    if (this.state.solved) return;
    this.setState({ answers: Object.assign({}, this.state.answers, { [id]: v }), checked: false });
  }
  check() {
    const a = this.state.answers;
    const ok = CARDS.every(c => a[c.id] === c.ans);
    this.setState({ checked: true, solved: ok });
  }
  // état d'une énigme déjà résolue, quand on y revient avec le bouton Retour
  alreadySolved() {
    const all = {};
    CARDS.forEach(c => { all[c.id] = c.ans; });
    return { answers: all, checked: true, solved: true };
  }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    const all = {};
    CARDS.forEach(c => { all[c.id] = c.ans; });
    this.setState({ answers: all, checked: true, solved: true, revealed: true });
  }
}

export { Component };
