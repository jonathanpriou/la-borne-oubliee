// Chapitre 4, étape 3 — Pourquoi les graines sont-elles mortes ? Une démarche scientifique.
// 1. Chaque coupelle ne change qu'une chose par rapport à A : on la range sur ce qu'elle prouve (eau, chaleur, air, lumière).
// 2. On teste les hypothèses du village : pour chacune, la coupelle qui permet de la vérifier.
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const CUPS = [
  { id: 'B', cond: 'terre sèche', res: 'rien', ans: 'eau', lesson: 'B : sans eau, les graines ne germent pas.' },
  { id: 'C', cond: 'dehors, nuits de gel', res: 'rien', ans: 'chaleur', lesson: 'C : dans le froid, rien ne germe. Il faut de la chaleur.' },
  { id: 'D', cond: 'noyées sous l\'eau', res: 'rien', ans: 'air', lesson: 'D : noyées sous l\'eau, les graines étouffent. Il leur faut de l\'air.' },
  { id: 'E', cond: 'dans le noir, sous un pot', res: 'germées, toutes pâles', ans: 'lumiere', lesson: 'E : dans le noir, elles germent quand même. La lumière n\'est pas nécessaire pour germer.' }
];
const NEEDS = [['eau', 'Il faut de l\'eau'], ['chaleur', 'Il faut de la chaleur'], ['air', 'Il faut de l\'air'], ['lumiere', 'Pas besoin de lumière pour germer']];
const PROOFS = [['A', 'graines de Nella : ont poussé'], ['D', 'noyées : rien'], ['F', 'graines de la fosse, au chaud : moisies']];
const HYP = [
  { id: 'pierre', t: 'La colère de la pierre', img: 'S4-PIERRE', ok: ['A'], v: 'écartée', why: { A: 'Si la pierre était en colère, les graines de Nella n\'auraient pas poussé non plus. Or A a poussé : hypothèse écartée.' } },
  { id: 'froid', t: 'Le froid de l\'hiver', img: 'S4-FROID', ok: ['F'], v: 'écartée', why: { F: 'F est restée près du feu, bien au chaud, et rien n\'a poussé : ce n\'est pas le froid. Hypothèse écartée.' } },
  { id: 'chevres', t: 'Les chèvres de Kel', img: 'S4-CHEVRES', ok: ['F'], v: 'écartée', why: { F: 'Aucune chèvre n\'a touché F, et ses graines ont moisi quand même. Hypothèse écartée.' } },
  { id: 'eau', t: 'L\'eau de la fosse', img: 'S4-EAU', ok: ['F', 'D'], v: 'confirmée', why: { F: 'F a moisi, comme le fond de la fosse inondé par la source : l\'humidité a pourri les graines. Hypothèse confirmée !', D: 'Noyées, les graines ne germent pas, et la fosse est pleine d\'eau. Hypothèse confirmée !' } }
];
const RESULT = { A: 'germées', B: 'rien', C: 'rien', D: 'rien', E: 'germées, toutes pâles', F: 'rien, de la moisissure' };
const HINTS = [
  'Compare chaque coupelle avec A : une seule chose change. Si rien n\'a poussé, c\'est que cette chose manquait.',
  'A, ce sont les graines de Nella : elles servent à tester la pierre. F, ce sont celles de la fosse.',
  'F était au chaud, et aucune chèvre n\'y a touché. Pourtant elle a moisi.'
];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { step: 1, needs: {}, hyp: {}, sel: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const chip = (id, text, zoneFn) => ({
      id, text, border: s.sel === id ? '#F0B95A' : '#2A1A0E', pressed: s.sel === id ? 'true' : 'false',
      label: 'Coupelle ' + id + ' : ' + text + (s.sel === id ? ' (choisie)' : ''),
      down: e => { if (!s.solved) glisse(e, { onDrop: z => zoneFn(id, z) }); },
      click: () => { if (!s.solved) this.setState({ sel: s.sel === id ? null : id, msg: null }); }
    });
    const cupChips = CUPS.filter(c => !s.needs[c.id]).map(c => chip(c.id, c.cond + ' → ' + c.res, (id, z) => this.putNeed(id, z)));
    const needs = NEEDS.map(([k, t]) => { const c = CUPS.find(x => s.needs[x.id] === k);
      return { k, t, done: !!c, empty: !c, chip: c ? c.id + ' · ' + c.cond : '', bg: c ? '#E3EDD3' : '#FBF4E2', border: c ? '#4E7A2E' : '#A8916A',
        label: t + (c ? ' : coupelle ' + c.id : s.sel ? ' : toucher pour y poser la coupelle choisie' : ''), click: () => { if (s.sel) this.putNeed(s.sel, k); } }; });
    const proofChips = PROOFS.map(([id, t]) => chip(id, t, (i, z) => this.putHyp(i, z)));
    const hyps = HYP.map(h => { const c = s.hyp[h.id];
      return { k: h.id, t: h.t, img: 'assets/bd/c4/' + h.img + '.jpg', done: !!c, empty: !c, stamp: c ? 'Hypothèse ' + h.v : '', stampColor: h.v === 'confirmée' ? '#4E7A2E' : '#6A5A40', slot: c ? 'Coupelle ' + c : 'Dépose la coupelle qui la teste',
        border: c ? '#5A3A1C' : '#A8916A', label: 'Hypothèse : ' + h.t + (c ? ', ' + h.v : s.sel ? ' : toucher pour y poser la coupelle choisie' : ''), click: () => { if (s.sel) this.putHyp(s.sel, h.id); } }; });
    let archi = s.step === 1 ? 'On ne change qu\'une chose à la fois. Sinon, on ne sait pas laquelle compte.' : 'Au village, chacun a son explication : ce sont des hypothèses. Une hypothèse, ça se vérifie par une expérience.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'L\'eau de la source a envahi la fosse : les graines ont pourri. La pierre n\'y est pour rien !' : 'Une graine, ça se mesure. Une colère, non. Bravo, enquêteur !';
    const placed = CUPS.filter(c => s.needs[c.id]);
    const cups = ['A', 'B', 'C', 'D', 'E', 'F'].map(id => ({ id, isA: id === 'A', isB: id === 'B', isC: id === 'C', isD: id === 'D', isE: id === 'E', isF: id === 'F',
      bg: id === 'A' ? 'rgba(240,185,90,0.18)' : 'transparent', border: id === 'A' ? '#F0B95A' : 'transparent', label: 'Coupelle ' + id + ' : ' + RESULT[id] }));
    return {
      archi, cups, step1: s.step === 1, step2: s.step === 2, cupChips, needs, proofChips, hyps,
      allCups: !cupChips.length,
      stepTxt: s.step === 1 ? 'Étape 1 sur 2 · Ce dont une graine a besoin. Dans A, tout a poussé. Chaque autre coupelle change une seule chose : glisse-la sur ce qu\'elle prouve.' : 'Étape 2 sur 2 · Tester les hypothèses. Pour chacune, glisse la coupelle qui permet de la tester. Une coupelle peut servir plusieurs fois.',
      learned: placed.map(x => x.lesson), nothingYet: !placed.length,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  putNeed(id, k) {
    const c = CUPS.find(x => x.id === id); if (!c || !NEEDS.some(n => n[0] === k)) return;
    if (c.ans === k) { this.setState({ needs: Object.assign({}, this.state.needs, { [id]: k }), sel: null, msg: c.lesson }); return; }
    this.setState({ sel: null, msg: 'Compare ' + id + ' avec A : une seule chose change, ' + c.cond + '. Et ' + (c.res === 'rien' ? 'rien n\'a poussé' : 'elles ont poussé') + '. Qu\'est-ce que ça prouve ?' });
  }
  putHyp(id, k) {
    const h = HYP.find(x => x.id === k); if (!h) return;
    if (h.ok.includes(id)) {
      const hyp = Object.assign({}, this.state.hyp, { [k]: id }); const all = HYP.every(x => hyp[x.id]);
      this.setState({ hyp, sel: null, solved: all, msg: all ? null : h.why[id] }); return;
    }
    this.setState({ sel: null, msg: id === 'A' ? 'A a poussé : elle ne dit rien sur ce qui a tué les graines de la fosse. Sauf pour la pierre…' : k === 'pierre' ? 'Pour tester la colère de la pierre, il faut des graines qui n\'ont jamais été dans la fosse.' : 'Cette coupelle ne permet pas de tester cette hypothèse. Cherche celle qui parle des graines de la fosse.' });
  }
  check() {
    const s = this.state;
    if (s.step === 1) {
      if (CUPS.every(c => s.needs[c.id])) { this.setState({ step: 2, sel: null, msg: 'De l\'eau, de la chaleur, de l\'air. Maintenant, testons les explications du village.' }); return; }
      this.setState({ msg: 'Range d\'abord les quatre coupelles B, C, D et E.' }); return;
    }
    this.setState({ msg: 'Il reste des hypothèses à tester : glisse une coupelle sur chacune.' });
  }
  alreadySolved() { return { step: 2, needs: Object.fromEntries(CUPS.map(c => [c.id, c.ans])), hyp: Object.fromEntries(HYP.map(h => [h.id, h.ok[0]])), sel: null, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
