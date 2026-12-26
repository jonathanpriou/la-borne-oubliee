// Chapitre 4, étape 3 — Pourquoi les graines sont-elles mortes ? Une démarche scientifique.
// 1. Chaque coupelle ne change qu'une chose par rapport à A : on la range sur ce qu'elle prouve (eau, chaleur, air, lumière).
// 2. On teste les hypothèses du village : pour chacune, le jeu montre la coupelle qui la teste
//    et pose une question simple (oui ou non). Puis on conclut.
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const CUPS = [
  { id: 'B', cond: 'terre sèche', res: 'rien', ans: 'eau', lesson: 'B : sans eau, les graines ne germent pas.' },
  { id: 'C', cond: 'dehors, nuits de gel', res: 'rien', ans: 'chaleur', lesson: 'C : dans le froid, rien ne germe. Il faut de la chaleur.' },
  { id: 'D', cond: 'noyées sous l\'eau', res: 'rien', ans: 'air', lesson: 'D : noyées sous l\'eau, les graines étouffent. Il leur faut de l\'air.' },
  { id: 'E', cond: 'dans le noir, sous un pot', res: 'germées, toutes pâles', ans: 'lumiere', lesson: 'E : dans le noir, elles germent quand même. La lumière n\'est pas nécessaire pour germer.' }
];
const NEEDS = [['eau', 'Il faut de l\'eau'], ['chaleur', 'Il faut de la chaleur'], ['air', 'Il faut de l\'air'], ['lumiere', 'Pas besoin de lumière pour germer']];
const HYP = [
  { id: 'pierre', t: 'La colère de la pierre', img: 'S4-PIERRE', c: 'A', preuve: 'graines de Nella, près du feu', v: 'écartée', rep: 'oui',
    q: 'Si la pierre était en colère, plus rien ne pousserait. Les graines de Nella ont-elles poussé ?',
    why: 'Les graines de Nella ont poussé : la pierre n\'empêche rien de pousser.', non: 'Regarde la coupelle A : les graines de Nella ont-elles germé ?' },
  { id: 'froid', t: 'Le froid de l\'hiver', img: 'S4-FROID', c: 'F', preuve: 'graines de la fosse, au chaud', v: 'écartée', rep: 'non',
    q: 'Les graines de la fosse ont été gardées au chaud. Ont-elles poussé ?',
    why: 'Même au chaud, elles n\'ont pas poussé : ce n\'est pas le froid.', non: 'Regarde la coupelle F : de la moisissure, mais aucune pousse.' },
  { id: 'chevres', t: 'Les chèvres de Kel', img: 'S4-CHEVRES', c: 'F', preuve: 'graines de la fosse, sans chèvre', v: 'écartée', rep: 'non',
    q: 'Aucune chèvre n\'a approché la coupelle F. Les graines ont-elles poussé ?',
    why: 'Sans chèvre, elles n\'ont toujours pas poussé : ce ne sont pas les chèvres.', non: 'Regarde la coupelle F : de la moisissure, mais aucune pousse.' },
  { id: 'eau', t: 'L\'eau de la fosse', img: 'S4-EAU', c: 'D', preuve: 'graines de Nella, noyées', v: 'confirmée', rep: 'non',
    q: 'La fosse est pleine d\'eau. Les graines noyées de la coupelle D ont-elles poussé ?',
    why: 'Noyées, les graines pourrissent, comme au fond de la fosse.', non: 'Regarde la coupelle D : les graines noyées ont-elles germé ?' }
];
const CONCL = [['pierre', 'La pierre est en colère'], ['eau', 'L\'eau de la source les a fait pourrir'], ['chevres', 'Les chèvres les ont abîmées']];
const RESULT = { A: 'germées', B: 'rien', C: 'rien', D: 'rien', E: 'germées, toutes pâles', F: 'rien, de la moisissure' };
const HINTS = [
  'Compare chaque coupelle avec A : une seule chose change. Si rien n\'a poussé, c\'est que cette chose manquait.',
  'Pour chaque hypothèse, lis la ligne « Coupelle » de la carte : elle dit ce qu\'on a fait. Puis regarde la coupelle sur le banc.',
  'A a poussé. F n\'a pas poussé, même au chaud et sans chèvre. D, noyée, n\'a pas poussé : c\'est l\'eau.'
];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { step: 1, needs: {}, hyp: {}, concl: null, sel: null, hint: 0, solved: false, revealed: false, msg: null };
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
    const hyps = HYP.map(h => { const c = s.hyp[h.id];
      return { k: h.id, t: h.t, img: 'assets/bd/c4/' + h.img + '.jpg', done: !!c, empty: !c, stamp: c ? 'Hypothèse ' + h.v : '', stampColor: h.v === 'confirmée' ? '#4E7A2E' : '#6A5A40',
        slot: 'Coupelle ' + h.c + ' : ' + h.preuve, q: h.q, why: h.why, label: 'Hypothèse : ' + h.t + (c ? ', ' + h.v : ''),
        yes: () => this.answer(h.id, 'oui'), no: () => this.answer(h.id, 'non') }; });
    const allAns = HYP.every(h => s.hyp[h.id]);
    const concl = CONCL.map(([k, t]) => ({ k, t, bg: s.concl === k ? '#F3D78A' : '#FBF4E2', border: s.concl === k ? '#8E2A21' : '#5A3A1C', click: () => this.conclude(k) }));
    let archi = s.step === 1 ? 'On ne change qu\'une chose à la fois. Sinon, on ne sait pas laquelle compte.' : 'Au village, chacun a son explication : ce sont des hypothèses. Une hypothèse, ça se vérifie par une expérience.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'L\'eau de la source a envahi la fosse : les graines ont pourri. La pierre n\'y est pour rien !' : 'Une graine, ça se mesure. Une colère, non. Bravo, enquêteur !';
    const placed = CUPS.filter(c => s.needs[c.id]);
    const cups = ['A', 'B', 'C', 'D', 'E', 'F'].map(id => ({ id, isA: id === 'A', isB: id === 'B', isC: id === 'C', isD: id === 'D', isE: id === 'E', isF: id === 'F',
      bg: id === 'A' ? 'rgba(240,185,90,0.18)' : 'transparent', border: id === 'A' ? '#F0B95A' : 'transparent', label: 'Coupelle ' + id + ' : ' + RESULT[id] }));
    return {
      archi, cups, step1: s.step === 1, step2: s.step === 2, cupChips, needs, hyps, concl, showConcl: s.step === 2 && allAns,
      allCups: !cupChips.length,
      stepTxt: s.step === 1 ? 'Étape 1 sur 2 · Ce dont une graine a besoin. Dans A, tout a poussé. Chaque autre coupelle change une seule chose : glisse-la sur ce qu\'elle prouve.' : 'Étape 2 sur 2 · Tester les hypothèses. Pour chacune, regarde la coupelle indiquée et réponds à la question par oui ou non. Puis conclus.',
      footTxt: s.step === 1 ? 'Glisse les coupelles (ou touche une coupelle, puis la case), puis vérifie.' : 'Réponds à chaque question par oui ou non, puis choisis la conclusion.',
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
  answer(k, r) {
    const h = HYP.find(x => x.id === k); if (!h || this.state.hyp[k] || this.state.solved) return;
    if (r === h.rep) { this.setState({ hyp: Object.assign({}, this.state.hyp, { [k]: true }), msg: h.why + ' Hypothèse ' + h.v + (h.v === 'confirmée' ? ' !' : '.') }); return; }
    this.setState({ msg: h.non });
  }
  conclude(k) {
    if (this.state.solved) return;
    if (k === 'eau') { this.setState({ concl: k, solved: true, msg: null }); return; }
    this.setState({ concl: k, msg: k === 'pierre' ? 'Les graines de Nella ont poussé : la pierre n\'y est pour rien. Hypothèse écartée.' : 'Kel a surveillé les coupelles : aucune chèvre ne les a touchées. Hypothèse écartée.' });
  }
  check() {
    const s = this.state;
    if (s.step === 1) {
      if (CUPS.every(c => s.needs[c.id])) { this.setState({ step: 2, sel: null, msg: 'De l\'eau, de la chaleur, de l\'air. Maintenant, testons les explications du village.' }); return; }
      this.setState({ msg: 'Range d\'abord les quatre coupelles B, C, D et E.' }); return;
    }
    this.setState({ msg: HYP.every(h => s.hyp[h.id]) ? 'Choisis la conclusion : pourquoi les graines de la fosse sont-elles mortes ?' : 'Il reste des hypothèses à tester : réponds à chaque question par oui ou non.' });
  }
  alreadySolved() { return { step: 2, needs: Object.fromEntries(CUPS.map(c => [c.id, c.ans])), hyp: Object.fromEntries(HYP.map(h => [h.id, true])), concl: 'eau', sel: null, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
