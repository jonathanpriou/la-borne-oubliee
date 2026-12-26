// Chapitre 5, étape 2 — Les chouettes : compter en oboles et en drachmes.
// 1. Philon pose une obole par coupe (12 coupes, posées d'office), puis des paquets de six oboles : 2 drachmes.
// 2. Démarètos paie avec une chouette (4 drachmes) : on lui rend 2 drachmes. La boîte de Philon n'a
//    qu'une drachme et neuf oboles : on donne la drachme et six oboles (ou on les fond en une drachme).
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const IMG = { o: 'assets/bd/c5/O5-OBOLE.png', d: 'assets/bd/c5/O5-DRACHME.png' };
const SIZE = { o: 30, d: 42 };
const CUPS = [[22, 11], [33, 11], [44, 11], [55.5, 11], [66.5, 11], [77, 11], [27, 32], [38, 32], [49, 32], [60, 32], [71, 32], [82, 32]];
const HINTS = [
  'Compte d\'abord en oboles : une par coupe.',
  'Fais des paquets de six oboles : chaque paquet, c\'est une drachme.',
  'La chouette vaut 4 drachmes ; les coupes en coûtent 2. Il manque une drachme dans la boîte : remplace-la par six oboles.'
];
let uid = 0;
const coin = k => ({ id: 'm' + (++uid), k });
const value = list => list.reduce((n, m) => n + (m.k === 'd' ? 6 : 1), 0);
const say = list => { const d = list.filter(m => m.k === 'd').length, o = list.length - d;
  if (!d && !o) return 'rien'; return [d ? d + ' drachme' + (d > 1 ? 's' : '') : '', o ? o + ' obole' + (o > 1 ? 's' : '') : ''].filter(Boolean).join(' et '); };

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { step: 1, onCups: CUPS.map((c, i) => i), tray: CUPS.map(() => coin('o')), anim: true, price: '', box: [], hand: [], sel: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const cups = CUPS.map(([x, y], i) => {
      const has = s.onCups.includes(i);
      return { x, y, coin: has, pressed: has ? 'true' : 'false', cursor: 'default',
        anim: s.anim ? 'animation: c5drop 0.45s ease-out ' + (i * 0.12).toFixed(2) + 's both;' : '',
        label: 'Coupe ' + (i + 1) + (has ? ' : une obole posée' : ''),
        click: () => {} };
    });
    const tok = (m, where, i) => ({
      anim: s.anim && where === 'tray' ? 'animation: c5drop 0.45s ease-out ' + (1.5 + i * 0.06).toFixed(2) + 's both;' : '',
      img: IMG[m.k], s: SIZE[m.k], border: s.sel === m.id ? '#F0B95A' : '#2A1A0E', pressed: s.sel === m.id ? 'true' : 'false',
      label: (m.k === 'd' ? 'Une drachme' : 'Une obole') + (where === 'tray' && m.k === 'd' ? ' : toucher pour la changer en six oboles' : where === 'box' ? ' : à glisser dans la main de Démarètos' + (m.k === 'd' ? ', ou toucher deux fois pour la changer en six oboles' : '') : where === 'hand' ? ' : toucher pour la reprendre' : ''),
      down: e => { if (where === 'box' && !s.solved) glisse(e, { onDrop: z => { if (z === 'main') this.give(m.id); }, onTap: () => this.tapBox(m.id) }); },
      click: () => { if (s.solved) return; if (where === 'tray' && m.k === 'd') this.split('tray', m.id); if (where === 'hand') this.takeBack(m.id); }
    });
    const nTrayO = s.tray.filter(m => m.k === 'o').length, nHandO = s.hand.filter(m => m.k === 'o').length;
    let archi = s.step === 1 ? 'Ici, on compte en six : six oboles dans une drachme. Et leur oiseau est sur l\'argent !' : 'Une chouette vaut 4 drachmes. Combien faut-il rendre ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? '12 oboles, soit 2 drachmes. On rend 2 drachmes : 1 drachme et 6 oboles.' : 'Une chouette sur l\'argent… Et un corbeau, jamais ? Glaukè ferme lentement les yeux.';
    return {
      archi, cups, step1: s.step === 1, step2: s.step === 2,
      stepTitle: s.step === 1 ? 'Étape 1 sur 2 · Combien coûtent les 12 coupes ?' : 'Étape 2 sur 2 · Rendre la monnaie à Démarètos',
      stepItems: s.step === 1 ? ['Philon pose 1 obole sur chaque coupe : 12 oboles sur la table.', 'Appuie sur « Échanger 6 oboles contre 1 drachme » autant de fois que tu peux.', 'Écris le prix en drachmes, puis appuie sur « Vérifier ».']
        : ['Démarètos donne une chouette (4 drachmes). Les coupes coûtent 2 drachmes : combien faut-il lui rendre ?', 'Glisse cette somme de la boîte de Philon jusqu\'à sa main (ou touche une pièce, puis sa main).', 'Il n\'y a qu\'une drachme dans la boîte : complète avec des oboles. Puis appuie sur « Vérifier ».'],
      tray: s.tray.map((m, i) => tok(m, 'tray', i)), trayEmpty: !s.tray.length,
      fuse: () => this.fuse('tray'), noFuse: nTrayO < 6 || s.solved, fuseOpacity: nTrayO < 6 ? 0.45 : 1,
      price: s.price, setPrice: e => this.setState({ price: e.target.value.replace(/\D/g, ''), msg: null, anim: false }),
      box: s.box.map(m => tok(m, 'box')), boxClick: () => {},
      hand: s.hand.map(m => tok(m, 'hand')),
      handLabel: 'La main de Démarètos : ' + say(s.hand) + (s.sel ? '. Toucher pour y poser la pièce choisie.' : ''),
      handBorder: s.step === 2 ? (s.sel ? '#F0B95A' : 'rgba(246,238,218,0.85)') : 'transparent',
      handClick: e => { if (e && e.target.closest('button')) return; if (s.sel) this.give(s.sel); },
      handTxt: say(s.hand), fuseHand: () => this.fuse('hand'), noFuseHand: nHandO < 6 || s.solved, fuseHandOpacity: nHandO < 6 ? 0.45 : 1,
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  payCup(i) {
    if (this.state.onCups.includes(i)) return;
    this.setState({ onCups: this.state.onCups.concat(i), tray: this.state.tray.concat(coin('o')), msg: null });
  }
  // Six oboles fondent en une drachme
  fuse(where) {
    const list = this.state[where]; let n = 0;
    const kept = list.filter(m => { if (m.k === 'o' && n < 6) { n++; return false; } return true; });
    if (n < 6) return;
    this.setState({ [where]: [coin('d')].concat(kept.filter(m => m.k === 'd'), kept.filter(m => m.k === 'o')), msg: 'Six oboles… et voilà une drachme !', anim: false });
  }
  // Une drachme éclate en six oboles
  split(where, id) {
    const list = this.state[where];
    if (!list.some(m => m.id === id && m.k === 'd')) return;
    this.setState({ [where]: list.filter(m => m.id !== id).concat([1, 2, 3, 4, 5, 6].map(() => coin('o'))), sel: null, msg: 'La drachme éclate en six oboles.', anim: false });
  }
  tapBox(id) {
    const s = this.state, m = s.box.find(x => x.id === id);
    if (!m) return;
    if (s.sel === id && m.k === 'd') { this.split('box', id); return; }
    this.setState({ sel: s.sel === id ? null : id, msg: m.k === 'd' ? 'Touche la main de Démarètos pour lui donner cette drachme. Touche-la encore pour la changer en six oboles.' : null });
  }
  give(id) {
    const s = this.state, m = s.box.find(x => x.id === id);
    if (!m) return;
    this.setState({ box: s.box.filter(x => x.id !== id), hand: s.hand.concat(m), sel: null, msg: null });
  }
  takeBack(id) {
    const s = this.state, m = s.hand.find(x => x.id === id);
    if (!m) return;
    this.setState({ hand: s.hand.filter(x => x.id !== id), box: s.box.concat(m), msg: null });
  }
  check() {
    const s = this.state;
    if (s.anim) this.setState({ anim: false });
    if (s.step === 1) {
      if (s.onCups.length < 12) { this.setState({ msg: 'Il reste des coupes sans obole : une obole par coupe.' }); return; }
      if (!s.price) { this.setState({ msg: 'Écris le prix des douze coupes, en drachmes.' }); return; }
      const p = Number(s.price);
      if (p === 2) {
        this.setState({ step: 2, box: [coin('d')].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => coin('o'))), hand: [], sel: null,
          msg: 'Deux drachmes ! Démarètos tend une chouette, la grosse pièce de 4 drachmes. À toi de rendre la monnaie.' });
        return;
      }
      if (p === 12) { this.setState({ msg: 'Philon : « Douze drachmes, pour douze coupes ? Je serais riche ! Ce sont des oboles. »' }); return; }
      this.setState({ msg: 'Fais des paquets de six oboles avec le bouton : combien de drachmes obtiens-tu ?' });
      return;
    }
    const v = value(s.hand);
    if (v === 12) { this.setState({ solved: true, sel: null, msg: null }); return; }
    if (!v) { this.setState({ msg: 'Remplis la main de Démarètos : glisse des pièces de la boîte.' }); return; }
    if (v === 7) { this.setState({ msg: 'Nikias : « Une drachme, ce n\'est pas une obole. Il en faut six. »' }); return; }
    if (v > 12) { this.setState({ msg: 'Démarètos : « 4 moins 2, ça fait combien, jeune homme ? »' }); return; }
    this.setState({ msg: 'Il manque encore de l\'argent : tu dois rendre 2 drachmes. Une drachme, c\'est six oboles.' });
  }
  alreadySolved() { const d = coin('d'); return { step: 2, onCups: CUPS.map((c, i) => i), tray: [], price: '2', box: [1, 2, 3].map(() => coin('o')), hand: [d].concat([1, 2, 3, 4, 5, 6].map(() => coin('o'))), sel: null, solved: true, anim: false }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
