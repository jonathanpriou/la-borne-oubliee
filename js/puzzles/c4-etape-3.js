// Chapitre 4, étape 3 — L'expérience des graines : ne changer qu'une chose à la fois (conditions de la germination).
import { DCLogic } from '../dc-lite.js';

const CUPS = [
  { id: 'A', seeds: 'de Nella', water: 'humide', place: 'près du feu', result: 'germées' },
  { id: 'B', seeds: 'de Nella', water: 'sèche', place: 'près du feu', result: 'rien', ans: 'eau', lesson: 'Sans eau, les graines ne germent pas.' },
  { id: 'C', seeds: 'de Nella', water: 'humide', place: 'dehors, nuits de gel', result: 'rien', ans: 'chaleur', lesson: 'Dans le froid, les graines ne germent pas : il leur faut de la chaleur.' },
  { id: 'D', seeds: 'de Nella', water: 'sous l\'eau', place: 'près du feu', result: 'rien', ans: 'air', lesson: 'Noyées sous l\'eau, elles étouffent : il leur faut de l\'air.' },
  { id: 'E', seeds: 'de Nella', water: 'humide', place: 'près du feu, sous un pot retourné', result: 'germées, toutes pâles', ans: 'lumiere', lesson: 'Dans le noir, elles ont germé quand même : la lumière n\'est pas nécessaire pour germer.' },
  { id: 'F', seeds: 'de la fosse', water: 'humide', place: 'près du feu', result: 'rien, de la moisissure', ans: 'graines', lesson: 'La terre, l\'eau et l\'endroit sont les mêmes. Seules les graines changent : celles de la fosse sont abîmées.' }
];
const FACTORS = [
  { id: 'eau', text: 'l\'eau' }, { id: 'chaleur', text: 'la chaleur' }, { id: 'air', text: 'l\'air' },
  { id: 'lumiere', text: 'la lumière' }, { id: 'graines', text: 'les graines' }
];
const CAUSES = [
  { id: 'pierre', text: 'la colère de la pierre', why: 'Une colère qui ne touche que les graines de la fosse, et pas celles de Nella ?' },
  { id: 'froid', text: 'le froid de l\'hiver', why: 'La fosse ne gèle pas, elle déborde.' },
  { id: 'chevres', text: 'les chèvres', why: 'Les chèvres n\'ont pas touché aux graines : la coupelle F a moisi toute seule, sur le banc.' },
  { id: 'fosse', text: 'la fosse trop humide' }
];
const HINTS = [
  'Compare toujours avec la coupelle A, celle où tout a poussé.',
  'Entre A et F, la terre, l\'eau et l\'endroit sont les mêmes. Qu\'est-ce qui change ?',
  'Souviens-toi de ce qu\'il y avait au fond de la fosse.'
];
const OTHERS = CUPS.slice(1);

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { other: null, done: {}, picked: null, cause: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const all = OTHERS.every(c => s.done[c.id]);
    const cups = CUPS.map(c => {
      const on = c.id === 'A' || c.id === s.other;
      return Object.assign({}, c, {
        isA: c.id === 'A', isB: c.id === 'B', isC: c.id === 'C', isD: c.id === 'D', isE: c.id === 'E', isF: c.id === 'F',
        bg: on ? 'rgba(240,185,90,0.16)' : 'transparent',
        border: on ? '#F0B95A' : 'transparent',
        cardBorder: on ? '#D9A441' : '#5A3A1C',
        pressed: c.id === s.other ? 'true' : 'false',
        label: 'Coupelle ' + c.id + ' : graines ' + c.seeds + ', terre ' + c.water + ', ' + c.place + ', résultat : ' + c.result + (s.done[c.id] ? ' (déjà comparée)' : ''),
        click: () => this.pickCup(c.id)
      });
    });
    const factors = FACTORS.map(f => ({
      text: f.text, pressed: s.picked === f.id ? 'true' : 'false',
      bg: s.picked === f.id ? '#22385A' : '#FBF4E2', fg: s.picked === f.id ? '#EDE2C6' : '#2A1A0E',
      pick: () => this.pickFactor(f.id)
    }));
    const causes = CAUSES.map(f => ({
      text: f.text, pressed: s.cause === f.id ? 'true' : 'false',
      bg: s.cause === f.id ? '#22385A' : '#FBF4E2', fg: s.cause === f.id ? '#EDE2C6' : '#2A1A0E',
      pick: () => { if (!s.solved) this.setState({ cause: f.id, msg: null }); }
    }));
    let archi = 'On ne change qu\'une chose à la fois. Sinon, on ne sait plus de quoi on parle.';
    if (all && !s.solved) archi = 'Tu as tout comparé. Alors, qu\'est-ce qui empêche les graines de la fosse de lever ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'L\'eau de la source a envahi la fosse : les graines ont pourri. La pierre n\'y est pour rien !' : 'Une graine, ça se mesure. Une colère, non. Bravo, enquêteur !';
    const doneList = OTHERS.map(c => 'A–' + c.id + (s.done[c.id] ? ' ✓' : '')).join(' · ');
    return {
      archi, cups, factors, causes, doneList,
      other: s.other || '',
      askLabel: 'Entre A et ' + (s.other || '') + ', qu\'est-ce qui change ?',
      comparing: !!s.other && !s.solved, choose: !s.other && !all,
      allCompared: all,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  pickCup(id) {
    if (this.state.solved) return;
    if (id === 'A') { this.setState({ msg: 'A, c\'est notre coupelle de référence : celle où tout a poussé. Choisis-en une autre pour la comparer.' }); return; }
    this.setState({ other: id, picked: null, msg: null });
  }
  pickFactor(f) {
    const s = this.state, c = CUPS.find(x => x.id === s.other);
    if (!c || s.solved) return;
    if (f === c.ans) {
      const done = Object.assign({}, s.done, { [c.id]: true });
      const next = OTHERS.find(x => !done[x.id]);
      this.setState({ done, picked: null, other: next ? next.id : null, msg: c.lesson });
      return;
    }
    let msg = 'Entre A et ' + c.id + ', ' + FACTORS.find(x => x.id === f).text + ', c\'est pareil. Relis les deux étiquettes.';
    if (c.id === 'E' && f !== 'lumiere') msg = 'Regarde sous le pot retourné. Qu\'est-ce qui n\'y entre pas ?';
    this.setState({ picked: f, msg });
  }
  check() {
    const s = this.state;
    if (!OTHERS.every(c => s.done[c.id])) { this.setState({ msg: 'Compare d\'abord A avec chacune des cinq autres coupelles.' }); return; }
    if (!s.cause) { this.setState({ msg: 'Choisis la cause du malheur parmi les quatre réponses.' }); return; }
    if (s.cause === 'fosse') { this.setState({ solved: true, msg: null }); return; }
    this.setState({ msg: CAUSES.find(c => c.id === s.cause).why });
  }
  alreadySolved() { return { other: null, done: { B: true, C: true, D: true, E: true, F: true }, picked: null, cause: 'fosse', solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
