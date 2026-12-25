// Chapitre 5, étape 1 — Les vases et leurs noms.
// 1. Chaque vase va sur l'étiquette qui dit à quoi il sert : l'étiquette se retourne et montre son nom,
//    et le vase rejoint sa place dans le décor (bateau, fontaine, table du banquet).
// 2. On montre la coupe où veille un oiseau de nuit : le skyphos (le cratère porte un coq, oiseau du matin).
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const VASES = [
  { id: 'cratere', name: 'Cratère', img: 'O5-CRATERE', w: 104, h: 104, x0: 12, home: [84, 92, 98] },
  { id: 'skyphos', name: 'Skyphos', img: 'O5-SKYPHOS', w: 82, h: 58, x0: 31, home: [93, 98, 64] },
  { id: 'amphore', name: 'Amphore', img: 'O5-AMPHORE', w: 58, h: 124, x0: 50, home: [43, 96, 100] },
  { id: 'lecythe', name: 'Lécythe', img: 'O5-LECYTHE', w: 44, h: 112, x0: 68, home: [74, 92, 88] },
  { id: 'hydrie', name: 'Hydrie', img: 'O5-HYDRIE', w: 92, h: 112, x0: 86, home: [17, 70, 96] }
];
// x0 : place de départ (%), home : [x %, bas en px, hauteur à l'arrivée]
const LABELS = [
  { k: 'amphore', t: 'Transporter le vin ou l\'huile par bateau. On la porte à deux, par ses anses.', k2: 'haute, col étroit, deux anses, pied en pointe' },
  { k: 'hydrie', t: 'Aller chercher l\'eau à la fontaine (« hydr- » : l\'eau, comme dans hydrater).', k2: 'trois anses : deux pour soulever, une pour verser' },
  { k: 'cratere', t: 'Mélanger le vin avec l\'eau, pendant le banquet.', k2: 'très large ouverture, deux anses basses' },
  { k: 'lecythe', t: 'Garder l\'huile parfumée, qui coule goutte à goutte.', k2: 'mince, une seule anse, petit goulot' },
  { k: 'skyphos', t: 'Boire : une coupe petite et profonde.', k2: 'une anse horizontale, une anse verticale' }
];
const NAMES = Object.fromEntries(VASES.map(v => [v.id, v.name]));
// Réactions aux erreurs : vase posé (clé) sur une étiquette (valeur)
const WRONG = {
  'cratere>skyphos': 'On ne boit pas dans un cratère, on y mélange. Et puis un coq, ça chante le matin !',
  'amphore>hydrie': 'Mme Ferrand : « Compte les anses. Pour l\'eau, il en faut une de plus, pour verser. »',
  'lecythe>amphore': 'Avec ce goulot minuscule ? Il faudrait mille ans pour remplir un navire.'
};
const HINTS = [
  'Compte d\'abord les anses de chaque vase : elles disent comment on le tient.',
  'Hydr-, c\'est l\'eau.',
  'Une coupe, c\'est fait pour boire : petite et profonde.'
];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { placed: {}, sel: null, step: 1, pick: null, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state;
    const vases = VASES.map(v => {
      const at = s.placed[v.id];
      const on = s.sel === v.id || s.pick === v.id;
      const h = at ? v.home[2] : v.h, w = Math.round(v.w * h / v.h);
      return {
        id: v.id, img: 'assets/bd/c5/' + v.img + '.png', w, h,
        x: at ? v.home[0] : v.x0, b: at ? v.home[1] : 8,
        ring: on ? '0 0 0 3px #F0B95A' : 'none', pressed: on ? 'true' : 'false',
        label: (at ? NAMES[v.id] + ' : ' : 'Vase sans étiquette') + (s.step === 2 ? ' — toucher pour le désigner' : at ? '' : ', à poser sur son étiquette'),
        down: e => { if (s.solved) return; if (s.step === 1 && !at) glisse(e, { onDrop: z => this.put(v.id, z), onTap: () => this.tapVase(v.id) }); },
        click: () => { if (s.solved) return; if (s.step === 2) this.pickVase(v.id); }
      };
    });
    const labels = LABELS.map(l => {
      const done = !!s.placed[l.k];
      return {
        k: l.k, t: l.t, k2: l.k2, done, name: NAMES[l.k].toUpperCase(),
        bg: done ? '#F3E9D2' : '#EFE2C2', border: done ? '#8E2A21' : (s.sel ? '#B08A3E' : '#5A3A1C'),
        label: 'Étiquette : ' + l.t + (done ? ' C\'est le ' + NAMES[l.k] + '.' : s.sel ? ' Toucher pour y poser le vase choisi.' : ''),
        click: () => { if (s.sel) this.put(s.sel, l.k); }
      };
    });
    let archi = s.step === 1 ? 'Un vase grec, ça se reconnaît à sa forme. Et sa forme dit à quoi il sert.' : 'Deux vases portent un oiseau. Lequel veille la nuit, et dans lequel boit-on ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Le skyphos : une coupe pour boire, et une chouette, l\'oiseau de nuit d\'Athéna.' : 'Une coupe, et un oiseau de nuit. Bien vu, enquêteur !';
    const n = Object.keys(s.placed).length;
    return {
      archi, vases, labels,
      stepTxt: s.step === 1 ? 'Étape 1 sur 2 · ' + n + ' étiquette' + (n > 1 ? 's' : '') + ' sur 5 retournée' + (n > 1 ? 's' : '') + '. Glisse un vase sur une étiquette, ou touche le vase puis l\'étiquette.'
        : 'Étape 2 sur 2 · Touche, dans le décor, la coupe où veille un oiseau de nuit, puis vérifie.',
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  tapVase(id) { this.setState({ sel: this.state.sel === id ? null : id, msg: null }); }
  put(id, k) {
    if (!LABELS.some(l => l.k === k) || this.state.placed[id]) return;
    if (this.state.placed[k]) { this.setState({ sel: null, msg: 'Cette étiquette a déjà trouvé son vase.' }); return; }
    if (id === k) {
      const placed = Object.assign({}, this.state.placed, { [id]: true });
      const all = VASES.every(v => placed[v.id]);
      this.setState({ placed, sel: null, msg: all ? 'Cinq étiquettes, cinq noms ! Maintenant, la coupe où veille un oiseau de nuit…' : 'L\'étiquette se retourne : ' + NAMES[id] + ' !', step: all ? 2 : 1 });
      return;
    }
    this.setState({ sel: null, msg: WRONG[id + '>' + k] || 'Regarde bien sa forme : combien d\'anses ? Une ouverture large ou étroite ? Ce vase-là ne sert pas à ça.' });
  }
  pickVase(id) { this.setState({ pick: id, msg: null }); }
  check() {
    const s = this.state;
    if (s.step === 1) { this.setState({ msg: 'Il reste des étiquettes à retourner : glisse chaque vase sur la sienne.' }); return; }
    if (!s.pick) { this.setState({ msg: 'Touche d\'abord un vase dans le décor.' }); return; }
    if (s.pick === 'skyphos') { this.setState({ solved: true, msg: null }); return; }
    if (s.pick === 'cratere') { this.setState({ msg: 'Un coq ? C\'est l\'oiseau du matin. Et dans un cratère, on mélange, on ne boit pas !' }); return; }
    this.setState({ msg: 'Ce vase-là ne porte pas d\'oiseau. Cherche un oiseau de nuit, sur une coupe.' });
  }
  alreadySolved() { return { placed: Object.fromEntries(VASES.map(v => [v.id, true])), step: 2, pick: 'skyphos', sel: null, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
