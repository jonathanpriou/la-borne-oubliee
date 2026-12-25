// Chapitre 5, étape 4 — Les tessons : une même écriture, c'est une même main.
// Douze tessons au nom de ΠΕΡΙΚΛΕΣ : neuf du panier (trois mains A, B, C, trois tessons chacune),
// trois ramassés dans l'enclos (trois votants honnêtes, trois écritures différentes).
// On range les tessons en tas, un tas par main, les votes seuls à part ; la loupe compare deux tessons.
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

import { HANDS, describe, compare, compareText, uri as handUri } from './c5-mains.js';

// Les douze tessons : forme de l'éclat (1 à 4 : coupes à la chouette ; 5, 6 : autres pots), main, rotation
const SHARDS = [
  { id: 't1', shape: 1, hand: 'A', rot: -8 }, { id: 't2', shape: 3, hand: 'B', rot: 6 }, { id: 't3', shape: 2, hand: 'C', rot: -3 },
  { id: 't4', shape: 5, hand: 'H1', rot: 4 }, { id: 't5', shape: 4, hand: 'A', rot: 10 }, { id: 't6', shape: 1, hand: 'C', rot: 14 },
  { id: 't7', shape: 2, hand: 'B', rot: -12 }, { id: 't8', shape: 6, hand: 'H2', rot: -6 }, { id: 't9', shape: 3, hand: 'A', rot: 2 },
  { id: 't10', shape: 4, hand: 'C', rot: -9 }, { id: 't11', shape: 1, hand: 'B', rot: 7 }, { id: 't12', shape: 6, hand: 'H3', rot: 12, tint: true }
];
const PILES = [['p1', 'Tas 1'], ['p2', 'Tas 2'], ['p3', 'Tas 3'], ['seuls', 'Votes seuls']];
const HINTS = [
  'Regarde d’abord si les lettres sont penchées ou droites, grandes ou petites.',
  'Trois tessons ont des lettres penchées et un Σ en zigzag ; trois ont de grandes lettres et un Π à chapeau ; trois ont de petites lettres avec un point au bout de chaque trait.',
  'Les trois autres ne ressemblent à personne : l’un est peint, l’un monte en escalier, l’un a un Σ retourné. Ce sont les votes seuls.'
];

const uri = (sh, ring) => handUri(sh.hand, Number(sh.id.slice(1)), sh.shape <= 4, ring || null);

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { where: {}, sel: null, look: [], step: 1, hands: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const tok = sh => {
      const on = s.sel === sh.id || s.look.includes(sh.id);
      return {
        img: 'assets/bd/c5/O5-TESSON-' + sh.shape + '.png', uri: uri(sh), rot: sh.rot, filter: sh.tint ? 'sepia(0.5) brightness(1.15)' : 'none',
        ring: on ? '0 0 0 3px #F0B95A' : 'none', pressed: on ? 'true' : 'false',
        label: 'Tesson ' + sh.id.slice(1) + ', ' + (sh.shape <= 4 ? 'éclat de coupe à la chouette' : 'éclat d\'un autre pot') + ' : ' + describe(sh.hand),
        down: e => { if (!s.solved && s.step === 1) glisse(e, { onDrop: z => this.put(sh.id, z), onTap: () => this.tap(sh.id) }); else if (!s.solved) this.tap(sh.id); },
        click: () => {}
      };
    };
    const heap = SHARDS.filter(sh => !s.where[sh.id]).map(tok);
    const piles = PILES.map(([k, t]) => {
      const items = SHARDS.filter(sh => s.where[sh.id] === k);
      return { k, t, items: items.map(tok), bg: k === 'seuls' ? 'rgba(34,56,90,0.35)' : 'rgba(9,13,22,0.45)', border: s.sel ? '#F0B95A' : '#6B5A33',
        label: t + ' : ' + items.length + ' tesson' + (items.length > 1 ? 's' : '') + (s.sel ? '. Toucher pour y poser le tesson choisi.' : ''),
        click: e => { if (e && e.target.closest('button')) return; if (s.sel) this.put(s.sel, k); } };
    });
    // Loupe : un tesson en grand, ou deux côte à côte avec la différence entourée
    const L = s.look.map(id => SHARDS.find(x => x.id === id));
    let loupe = [], loupeTxt = '';
    if (L.length === 1) {
      loupe = [{ img: 'assets/bd/c5/O5-TESSON-' + L[0].shape + '.png', uri: uri(L[0]), filter: L[0].tint ? 'sepia(0.5) brightness(1.15)' : 'none' }];
      loupeTxt = 'Ce tesson : ' + describe(L[0].hand) + '.';
    } else if (L.length === 2) {
      const { ring } = compare(L[0].hand, L[1].hand);
      loupe = L.map(x => ({ img: 'assets/bd/c5/O5-TESSON-' + x.shape + '.png', uri: uri(x, ring), filter: x.tint ? 'sepia(0.5) brightness(1.15)' : 'none' }));
      loupeTxt = compareText(L[0].hand, L[1].hand);
    }
    let archi = 'Écrire pour un voisin, c\'est permis. Mais neuf votes de trois mains seulement…';
    if (s.step === 2) archi = 'Trois tas et des votes seuls. Alors, combien de mains pour le panier ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Trois mains A, B et C pour les neuf tessons du panier, et trois votants honnêtes.' : 'Un vote ne vaut que si chacun décide pour lui-même. Et une même écriture, c\'est une même main.';
    return {
      archi, heap, piles, loupe, noLoupe: !L.length, loupeTxt,
      stepTitle: s.step === 1 ? 'Étape 1 sur 2 · Trier les tessons par écriture' : 'Étape 2 sur 2 · Combien de mains ?',
      stepItems: s.step === 1 ? ['Touche deux tessons : la loupe les compare et entoure la lettre qui change.', 'Regarde : lettres penchées ou droites ? grandes ou petites ? la forme du Σ (dernière lettre) et du Π (première lettre) ? des points au bout des traits ?', 'Glisse ensemble les tessons écrits de la même façon : un tas par main. Ceux qui ne ressemblent à aucun autre vont dans « Votes seuls ». Puis « Vérifier ».']
        : ['Les neuf tessons du panier sont rangés en tas : un tas, c\'est une main.', 'Combien de mains les ont écrits ? Choisis le nombre, puis appuie sur « Vérifier ».'],
      askHands: s.step === 2 && !s.solved,
      handsAns: [1, 3, 9].map(n => ({ t: String(n), on: s.hands === n ? 'true' : 'false', bg: s.hands === n ? '#F3E0B0' : '#FBF4E2', border: s.hands === n ? '#8E2A21' : '#A8916A',
        click: () => { if (!s.solved) this.setState({ hands: n, msg: null }); } })),
      heapClick: e => { if (e && e.target.closest('button')) return; if (s.sel) this.put(s.sel, 'tas'); },
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  tap(id) {
    const s = this.state;
    // toucher : choisir le tesson (pour le poser) et le mettre sous la loupe (deux au plus)
    let look = s.look.includes(id) ? s.look.filter(x => x !== id) : s.look.concat(id).slice(-2);
    this.setState({ sel: s.sel === id ? null : id, look, msg: null });
  }
  put(id, z) {
    if (z === 'tas') { const where = Object.assign({}, this.state.where); delete where[id]; this.setState({ where, sel: null }); return; }
    if (!PILES.some(p => p[0] === z)) return;
    const n = SHARDS.filter(sh => this.state.where[sh.id] === z).length;
    if (z !== 'seuls' && n >= 4) { this.setState({ sel: null, msg: 'Ce tas est déjà bien rempli. Une même main, ce n\'est pas forcément quatre tessons…' }); return; }
    this.setState({ where: Object.assign({}, this.state.where, { [id]: z }), sel: null, msg: null });
  }
  check() {
    const s = this.state;
    if (s.step === 2) {
      if (s.hands == null) { this.setState({ msg: 'Choisis d\'abord un nombre de mains.' }); return; }
      if (s.hands === 3) { this.setState({ solved: true, msg: null }); return; }
      this.setState({ msg: s.hands === 9 ? 'Neuf tessons, mais combien de tas ? Chaque tas, c\'est une seule main.' : 'Une seule main ? Regarde tes tas : les Σ ne se ressemblent pas tous.' });
      return;
    }
    const left = SHARDS.filter(sh => !s.where[sh.id]);
    if (left.length) { this.setState({ msg: 'Il reste ' + left.length + ' tesson' + (left.length > 1 ? 's' : '') + ' à ranger.' }); return; }
    // Un tesson honnête dans un tas ?
    const honestInPile = SHARDS.find(sh => sh.hand.startsWith('H') && s.where[sh.id] !== 'seuls');
    if (honestInPile) { this.setState({ msg: 'Nikias : « Celui-là ne ressemble à aucun autre. » Ce tesson-là est un vote seul.' }); return; }
    const forged = SHARDS.find(sh => !sh.hand.startsWith('H') && s.where[sh.id] === 'seuls');
    if (forged) { this.setState({ msg: 'Ce tesson du panier a des jumeaux : cherche les tessons écrits de la même main.' }); return; }
    // Chaque tas : une seule main, et les trois tessons de cette main
    for (const [k] of PILES.slice(0, 3)) {
      const hs = new Set(SHARDS.filter(sh => s.where[sh.id] === k).map(sh => sh.hand));
      if (hs.size > 1) {
        const mix = [...hs], d = compare(mix[0], mix[1]).diffs[0];
        this.setState({ msg: 'Ce tas mélange deux mains. Regarde bien : ' + (d ? d[1] + ' contre ' + d[2] : 'compare les lettres') + '.' });
        return;
      }
    }
    this.setState({ step: 2, look: [], msg: 'Trois tas de trois, et trois votes seuls !' });
  }
  alreadySolved() {
    const pile = { A: 'p1', B: 'p2', C: 'p3' };
    return { where: Object.fromEntries(SHARDS.map(sh => [sh.id, pile[sh.hand] || 'seuls'])), sel: null, look: [], step: 2, hands: 3, solved: true };
  }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
