// Chapitre 4, étape 3 — L'expérience des graines : ne changer qu'une chose à la fois (conditions de la germination).
// On compare A (où tout a poussé) avec B, C, D, E puis F, une à une : l'enfant touche la ligne qui change,
// la conclusion rejoint la liste « Ce qu'on a appris », puis on désigne la cause du malheur.
import { DCLogic } from '../dc-lite.js';

const ROWS = [
  { id: 'graines', name: 'graines' },
  { id: 'terre', name: 'terre' },
  { id: 'endroit', name: 'endroit' }
];
const A = { graines: 'de Nella', terre: 'humide', endroit: 'près du feu' };
const CUPS = [
  { id: 'B', graines: 'de Nella', terre: 'sèche', endroit: 'près du feu', result: 'rien', ans: 'terre',
    lesson: 'B : sans eau, les graines ne germent pas.' },
  { id: 'C', graines: 'de Nella', terre: 'humide', endroit: 'dehors, nuits de gel', result: 'rien', ans: 'endroit',
    lesson: 'C : dans le froid, rien ne germe. Il faut de la chaleur.' },
  { id: 'D', graines: 'de Nella', terre: 'sous l\'eau', endroit: 'près du feu', result: 'rien', ans: 'terre',
    lesson: 'D : noyées sous l\'eau, les graines étouffent. Il leur faut de l\'air.' },
  { id: 'E', graines: 'de Nella', terre: 'humide', endroit: 'près du feu, sous un pot retourné (dans le noir)', result: 'germées, toutes pâles', ans: 'endroit',
    lesson: 'E : dans le noir, elles germent quand même. La lumière n\'est pas nécessaire pour germer.' },
  { id: 'F', graines: 'de la fosse', terre: 'humide', endroit: 'près du feu', result: 'rien, de la moisissure', ans: 'graines',
    lesson: 'F : seules les graines changent. Celles de la fosse sont abîmées : elles ont moisi.' }
];
const CAUSES = [
  { id: 'pierre', text: 'la colère de la pierre', why: 'Une colère qui ne touche que les graines de la fosse, et pas celles de Nella ?' },
  { id: 'froid', text: 'le froid de l\'hiver', why: 'La fosse ne gèle pas, elle déborde. Et F était près du feu, comme A.' },
  { id: 'chevres', text: 'les chèvres', why: 'Les chèvres n\'ont pas touché aux coupelles : F a moisi toute seule, près du feu.' },
  { id: 'fosse', text: 'la fosse trop humide' }
];
const HINTS = [
  'Compare toujours avec la coupelle A, celle où tout a poussé : une seule ligne est différente.',
  'Entre A et F, la terre, l\'eau et l\'endroit sont les mêmes. Qu\'est-ce qui change ?',
  'Souviens-toi de ce qu\'il y avait au fond de la fosse.'
];
const RESULT = { A: 'germées', B: 'rien', C: 'rien', D: 'rien', E: 'germées, toutes pâles', F: 'rien, de la moisissure' };

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { k: 0, wrong: null, cause: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const c = CUPS[s.k];
    const cups = ['A', 'B', 'C', 'D', 'E', 'F'].map(id => {
      const on = id === 'A' || (c && id === c.id && !s.solved);
      return {
        id, isA: id === 'A', isB: id === 'B', isC: id === 'C', isD: id === 'D', isE: id === 'E', isF: id === 'F',
        bg: on ? 'rgba(240,185,90,0.18)' : 'transparent', border: on ? '#F0B95A' : 'transparent',
        label: 'Coupelle ' + id + ' : ' + RESULT[id]
      };
    });
    const rows = c ? ROWS.map(r => ({
      name: r.name, a: A[r.id], x: c[r.id],
      bg: s.wrong === r.id ? '#F1D3C8' : '#FBF4E2', border: s.wrong === r.id ? '#8E2A21' : '#5A3A1C',
      pressed: s.wrong === r.id ? 'true' : 'false',
      label: r.name + ' : A ' + A[r.id] + ', ' + c.id + ' ' + c[r.id],
      pick: () => this.pickRow(r.id)
    })) : [];
    const causes = CAUSES.map(f => ({
      text: f.text, pressed: s.cause === f.id ? 'true' : 'false',
      bg: s.cause === f.id ? '#22385A' : '#FBF4E2', fg: s.cause === f.id ? '#EDE2C6' : '#2A1A0E',
      pick: () => { if (!s.solved) this.setState({ cause: f.id, msg: null }); }
    }));
    let archi = c ? 'On ne change qu\'une chose à la fois. Entre A et ' + c.id + ', quelle ligne est différente ?'
      : 'Relis ce qu\'on a appris : qu\'est-ce qui empêche les graines de la fosse de lever ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'L\'eau de la source a envahi la fosse : les graines ont pourri. La pierre n\'y est pour rien !' : 'Une graine, ça se mesure. Une colère, non. Bravo, enquêteur !';
    return {
      archi, cups, rows, causes,
      num: s.k + 1, other: c ? c.id : '', otherResult: c ? c.result : '',
      comparing: !!c && !s.solved, asking: !c && !s.solved,
      learned: CUPS.slice(0, s.k).map(x => x.lesson), nothingYet: s.k === 0,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  pickRow(r) {
    const s = this.state, c = CUPS[s.k];
    if (!c || s.solved) return;
    if (r === c.ans) { this.setState({ k: s.k + 1, wrong: null, msg: c.lesson }); return; }
    this.setState({ wrong: r, msg: 'Pour la ligne « ' + r + ' », A et ' + c.id + ' disent la même chose. Cherche la ligne qui est différente.' });
  }
  check() {
    const s = this.state;
    if (s.k < CUPS.length) { this.setState({ msg: 'Touche d\'abord la ligne qui change entre A et ' + CUPS[s.k].id + '.' }); return; }
    if (!s.cause) { this.setState({ msg: 'Choisis la cause du malheur parmi les quatre réponses.' }); return; }
    if (s.cause === 'fosse') { this.setState({ solved: true, msg: null }); return; }
    this.setState({ msg: CAUSES.find(c => c.id === s.cause).why });
  }
  alreadySolved() { return { k: CUPS.length, wrong: null, cause: 'fosse', solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
