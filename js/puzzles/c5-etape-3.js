// Chapitre 5, étape 3 — Qui entre dans l'enclos ? La citoyenneté à Athènes.
// 1. Sept personnes : on glisse chacune dedans (elle vote) ou dehors, avec la règle de Démarètos.
// 2. La question de Nikias : ce qui lui manque pour voter, ce sont des parents athéniens.
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const PEOPLE = [
  { id: 'demaretos', name: 'Démarètos', img: 'P5-DEMARETOS', fiche: '40 ans, athénien, fils d\'Athéniens, ancien rameur', vote: true },
  { id: 'lysis', name: 'Lysis', img: 'P5-LYSIS', fiche: 'marchand d\'huile, très riche, né à Milet', vote: false,
    why: 'Démarètos : « Sa bourse est pleine, mais il n\'est pas né d\'Athéniens. L\'argent n\'ouvre pas l\'enclos. »' },
  { id: 'aristo', name: 'Aristò', img: 'P5-ARISTO', fiche: 'marchande de couronnes, athénienne, fille d\'Athéniens', vote: false,
    why: 'Nikias : « Elle en sait plus que bien des votants. Mais aucune femme n\'entre. »' },
  { id: 'kallias', name: 'Kallias', img: 'P5-KALLIAS', fiche: '30 ans, athénien, fils d\'Athéniens, pauvre, loue ses bras au port', vote: true,
    why: 'Nikias : « Pauvre ou riche, un citoyen vote. C\'est ça, la démocratie d\'ici. »' },
  { id: 'philon', name: 'Philon', img: 'P5-PHILON', fiche: '45 ans, potier, né à Corinthe', vote: false,
    why: 'Philon est né à Corinthe : il n\'est pas athénien. Il paie la taxe des étrangers, mais il ne vote pas.' },
  { id: 'nikias', name: 'Nikias', img: 'P5-NIKIAS', fiche: '11 ans', vote: false,
    why: 'Nikias a onze ans : un enfant ne vote pas.' },
  { id: 'porteur', name: 'Le porteur', img: 'P5-PORTEUR', fiche: 'porteur d\'eau, esclave, acheté au marché il y a trois ans', vote: false,
    why: 'Le porteur d\'eau est un esclave : il n\'est pas libre, il ne vote pas.' }
];
const ANSWERS = [
  { k: 'age', t: 'Grandir : à 18 ans, il pourra voter', r: 'Il grandira, oui. Mais même adulte, il restera fils de Corinthiens. Grandir ne suffira pas.' },
  { k: 'riche', t: 'Devenir riche, comme Lysis', r: 'Souviens-toi de Lysis : sa bourse est pleine, et il reste dehors. L\'argent n\'ouvre pas l\'enclos.' },
  { k: 'parents', t: 'Des parents athéniens', r: null }
];
const HINTS = [
  'Lis chaque fiche avec les quatre mots de la règle : homme, adulte, libre, athénien.',
  'Une seule condition qui manque suffit à rester dehors.',
  'L\'argent et le métier ne comptent pas.'
];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { side: {}, sel: null, step: 1, ans: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const tok = p => ({
      img: 'assets/bd/c5/' + p.img + '.png', name: p.name, fiche: p.fiche,
      border: s.sel === p.id ? '#F0B95A' : '#5A3A1C', pressed: s.sel === p.id ? 'true' : 'false',
      label: p.name + ', ' + p.fiche + (s.side[p.id] === 'dedans' ? ' : dans l\'enclos' : s.side[p.id] === 'dehors' ? ' : dehors' : ''),
      down: e => { if (!s.solved && s.step === 1) glisse(e, { onDrop: z => this.put(p.id, z), onTap: () => this.setState({ sel: s.sel === p.id ? null : p.id, msg: null }) }); },
      click: () => {}
    });
    const people = PEOPLE.filter(p => !s.side[p.id]).map(tok);
    const inside = PEOPLE.filter(p => s.side[p.id] === 'dedans').map(tok);
    const outside = PEOPLE.filter(p => s.side[p.id] === 'dehors').map(tok);
    let archi = s.step === 1 ? 'Tout ce monde va voter ? Lis bien les fiches, enquêteur.' : 'Nikias pose une question. Réfléchis : qu\'est-ce qui lui manque, vraiment ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = 'À Athènes, le peuple décide. Mais « le peuple », ce sont seulement les citoyens : ni les femmes, ni les étrangers, ni les esclaves.';
    return {
      archi, people, inside, outside, allPlaced: !people.length, step1: s.step === 1, step2: s.step === 2,
      stepTitle: s.step === 1 ? 'Étape 1 sur 2 · Qui peut voter ?' : 'Étape 2 sur 2 · La question de Nikias',
      stepItems: s.step === 1 ? ['Lis la fiche de chaque personne, sous son portrait.', 'Vérifie les quatre conditions de la règle : homme, adulte, libre, parents athéniens.', 'Glisse la personne dans l\'enclos si elle peut voter, dehors sinon. Puis appuie sur « Vérifier ».']
        : ['Lis la question de Nikias.', 'Relis sa fiche et celle de son père : qu\'est-ce qui leur manque ?', 'Choisis une réponse, puis appuie sur « Vérifier ».'],
      inLabel: 'Dans l\'enclos : ' + (inside.map(p => p.name).join(', ') || 'personne') + (s.sel ? '. Toucher pour y mettre la personne choisie.' : ''),
      outLabel: 'Dehors : ' + (outside.map(p => p.name).join(', ') || 'personne') + (s.sel ? '. Toucher pour y mettre la personne choisie.' : ''),
      inBorder: s.sel ? '#F0B95A' : 'rgba(246,238,218,0.7)', outBorder: s.sel ? '#F0B95A' : 'rgba(246,238,218,0.45)',
      inClick: e => { if (e && e.target.closest('button')) return; if (s.sel) this.put(s.sel, 'dedans'); }, outClick: e => { if (e && e.target.closest('button')) return; if (s.sel) this.put(s.sel, 'dehors'); },
      answers: ANSWERS.map(a => ({ t: a.t, on: s.ans === a.k ? 'true' : 'false', bg: s.ans === a.k ? '#F3E0B0' : '#FBF4E2', border: s.ans === a.k ? '#8E2A21' : '#A8916A',
        click: () => { if (!s.solved) this.setState({ ans: a.k, msg: null }); } })),
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  put(id, z) {
    if (z !== 'dedans' && z !== 'dehors') return;
    this.setState({ side: Object.assign({}, this.state.side, { [id]: z }), sel: null, msg: null });
  }
  check() {
    const s = this.state;
    if (s.step === 1) {
      const left = PEOPLE.filter(p => !s.side[p.id]);
      if (left.length) { this.setState({ msg: 'Il reste ' + left.length + ' personne' + (left.length > 1 ? 's' : '') + ' à placer, dedans ou dehors.' }); return; }
      const wrong = PEOPLE.filter(p => (s.side[p.id] === 'dedans') !== p.vote);
      if (!wrong.length) { this.setState({ step: 2, msg: 'Deux sur sept ! Démarètos et Kallias. Maintenant, la question de Nikias…' }); return; }
      const side = Object.assign({}, s.side); wrong.forEach(p => { delete side[p.id]; });
      const w = wrong[0];
      this.setState({ side, msg: (w.why || 'Relis la règle pour ' + w.name + '.') + (wrong.length > 1 ? ' (' + wrong.length + ' personnes reviennent dans la file.)' : '') });
      return;
    }
    if (!s.ans) { this.setState({ msg: 'Choisis d\'abord une réponse à la question de Nikias.' }); return; }
    const a = ANSWERS.find(x => x.k === s.ans);
    if (!a.r) { this.setState({ solved: true, msg: null }); return; }
    this.setState({ msg: a.r });
  }
  alreadySolved() { return { side: Object.fromEntries(PEOPLE.map(p => [p.id, p.vote ? 'dedans' : 'dehors'])), step: 2, ans: 'parents', sel: null, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
