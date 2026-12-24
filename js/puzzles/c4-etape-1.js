// Chapitre 4, étape 1 — La fouille : remettre six objets dans les couches de leur époque (chronologie).
// Le piège : la canette a été trouvée tout au fond, au bout d'un terrier de lapin.
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const LAYERS = [
  { id: 'auj',  label: 'Couche du haut, sous l\'herbe', top: 19.8, h: 14.4 },
  { id: 'ma',   label: 'Deuxième couche, ocre',          top: 34.2, h: 14.4 },
  { id: 'rome', label: 'Troisième couche, rouge',        top: 48.6, h: 17.4 },
  { id: 'gaul', label: 'Quatrième couche, grise',        top: 66.0, h: 16.6 },
  { id: 'neo',  label: 'Couche du fond, noire',          top: 82.6, h: 17.4 }
];
const OBJ = [
  { id: 'canette', name: 'une canette', ans: 'auj', w: 62 },
  { id: 'carreau', name: 'un carreau d\'arbalète', ans: 'ma', w: 72 },
  { id: 'piece', name: 'une pièce romaine', ans: 'rome', w: 66 },
  { id: 'fibule', name: 'une fibule de bronze', ans: 'gaul', w: 66 },
  { id: 'silex', name: 'une pointe de flèche en silex', ans: 'neo', w: 64 },
  { id: 'meule', name: 'une meule à grain en pierre', ans: 'neo', w: 72 }
];
const HINTS = [
  'Plus un objet est profond, plus il est ancien… en principe.',
  'Remets les époques des chapitres précédents dans l\'ordre : Rome, les Gaulois, puis encore avant.',
  'Regarde le trou rond dans la paroi : un animal a creusé jusqu\'au fond.'
];
const START = { canette: 'neo', carreau: null, piece: null, fibule: null, silex: null, meule: null };
const SOLVED = Object.fromEntries(OBJ.map(o => [o.id, o.ans]));
const depth = id => LAYERS.findIndex(l => l.id === id);

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { place: Object.assign({}, START), sel: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const obj = (o, inWall) => {
      const special = inWall && o.id === 'canette' && s.place.canette === 'neo';
      return {
        name: o.name, img: 'assets/bd/c4/O-' + o.id + '.jpg', w: o.w,
        label: o.name.charAt(0).toUpperCase() + o.name.slice(1) + (s.place[o.id] ? '' : ', sur la bâche') + (s.sel === o.id ? ' (choisi)' : ''),
        pressed: s.sel === o.id ? 'true' : 'false',
        border: s.sel === o.id ? '#F0B95A' : '#05080F',
        pos: special ? 'absolute' : 'relative', left: special ? '66%' : 'auto',
        tag: special && !s.solved,
        down: e => { if (!s.solved) glisse(e, { onDrop: z => this.put(o.id, z) }); },
        click: e => { e.stopPropagation(); if (!s.solved) this.setState({ sel: s.sel === o.id ? null : o.id, msg: null }); }
      };
    };
    const layers = LAYERS.map(l => ({
      id: l.id, label: l.label + (s.sel ? ' : toucher pour y poser l\'objet choisi' : ''), top: l.top, h: l.h,
      bg: s.sel ? 'rgba(240,185,90,0.10)' : 'transparent',
      ring: s.sel ? 'inset 0 1px 0 rgba(240,185,90,0.55), inset 0 -1px 0 rgba(240,185,90,0.55)' : 'none',
      cursor: s.sel ? 'pointer' : 'default',
      click: () => { if (s.sel) this.put(s.sel, l.id); },
      items: OBJ.filter(o => s.place[o.id] === l.id).map(o => obj(o, true))
    }));
    const tray = OBJ.filter(o => !s.place[o.id]).map(o => obj(o, false));
    let archi = 'Remets chaque objet dans sa couche. Et regarde bien ce trou rond qui descend jusqu\'au fond…';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'La canette en haut : c\'est le lapin qui l\'a fait descendre ! Le carreau d\'arbalète au Moyen Âge, la fibule chez les Gaulois, la pointe de flèche et la meule tout au fond.' : 'Bravo, enquêteur ! Un lapin ne fait pas un archéologue.';
    return {
      archi, layers, tray, trayEmpty: !tray.length,
      bacheClick: () => { if (s.sel) this.put(s.sel, null); },
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  put(id, zone) {
    if (this.state.solved) return;
    if (zone === 'bache') zone = null;
    if (zone !== null && depth(zone) < 0) return;
    this.setState({ place: Object.assign({}, this.state.place, { [id]: zone }), sel: null, msg: null });
  }
  check() {
    const p = this.state.place;
    const left = OBJ.filter(o => !p[o.id]).length;
    if (left) { this.setState({ msg: 'Il reste ' + left + (left > 1 ? ' objets' : ' objet') + ' sur la bâche.' }); return; }
    if (OBJ.every(o => p[o.id] === o.ans)) { this.setState({ solved: true, sel: null, msg: null }); return; }
    if (depth(p.canette) >= depth('rome')) { this.setState({ msg: 'Les hommes du Néolithique buvaient-ils du soda ?' }); return; }
    if (depth(p.piece) > depth(p.fibule)) { this.setState({ msg: 'Les Gaulois avant Rome, enquêteur. Tu y étais !' }); return; }
    if (p.canette !== 'auj') { this.setState({ msg: 'Une canette, c\'est d\'aujourd\'hui. Où se trouve la terre d\'aujourd\'hui ?' }); return; }
    if (p.silex !== 'neo' || p.meule !== 'neo') { this.setState({ msg: 'Une pointe de flèche en silex, une meule en pierre… sans aucun métal : ce sont les objets les plus anciens de tous.' }); return; }
    if (p.fibule !== 'gaul') { this.setState({ msg: 'Cette fibule de bronze… tu l\'as vue couler à la forge de Goban !' }); return; }
    const bad = OBJ.filter(o => p[o.id] !== o.ans).length;
    this.setState({ msg: bad + (bad > 1 ? ' objets ne sont pas' : ' objet n\'est pas') + ' dans la bonne couche. Deux objets peuvent partager la même époque.' });
  }
  alreadySolved() { return { place: Object.assign({}, SOLVED), sel: null, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
