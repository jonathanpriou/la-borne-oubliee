// Chapitre 5, étape 1 — Les vases et leurs noms.
// 1. Dans la vitrine, chaque vase va sur le socle de l'étiquette qui dit à quoi il sert :
//    l'étiquette se retourne et montre son nom.
// 2. On montre la coupe où veille un oiseau de nuit : le skyphos (le cratère porte un coq, oiseau du matin).
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const VASES = [
  { id: 'cratere', name: 'Cratère', img: 'O5-CRATERE', w: 104, h: 104 },
  { id: 'skyphos', name: 'Skyphos', img: 'O5-SKYPHOS', w: 96, h: 66 },
  { id: 'amphore', name: 'Amphore', img: 'O5-AMPHORE', w: 52, h: 112 },
  { id: 'lecythe', name: 'Lécythe', img: 'O5-LECYTHE', w: 42, h: 108 },
  { id: 'hydrie', name: 'Hydrie', img: 'O5-HYDRIE', w: 92, h: 112 }
];
const LABELS = [
  { k: 'amphore', t: 'Transporter le vin ou l\'huile par bateau. On la porte à deux, par ses anses.' },
  { k: 'hydrie', t: 'Aller chercher l\'eau à la fontaine (« hydr- » : l\'eau, comme dans hydrater).' },
  { k: 'cratere', t: 'Mélanger le vin avec l\'eau, pendant le banquet.' },
  { k: 'lecythe', t: 'Garder l\'huile parfumée, qui coule goutte à goutte.' },
  { k: 'skyphos', t: 'Boire : une coupe petite et profonde.' }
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
    const vases = VASES.filter(v => !s.placed[v.id]).map(v => {
      const on = s.sel === v.id, h = Math.round(v.h * 0.92), w = Math.round(v.w * 0.92);
      return { img: 'assets/bd/c5/' + v.img + '.png', w, h, ring: on ? '0 0 0 3px #F0B95A' : 'none', pressed: on ? 'true' : 'false',
        label: 'Un vase sans étiquette' + (on ? ' (choisi)' : ''),
        down: e => { if (!s.solved && s.step === 1) glisse(e, { onDrop: z => this.put(v.id, z), onTap: () => this.tapVase(v.id) }); },
        click: () => {} };
    });
    const cols = LABELS.map(l => {
      const v = VASES.find(x => x.id === l.k), done = !!s.placed[l.k], on = s.pick === l.k;
      return {
        k: l.k, t: l.t, done, empty: !done, name: NAMES[l.k].toUpperCase(), img: 'assets/bd/c5/' + v.img + '.png',
        bg: done ? '#F3E9D2' : '#EFE2C2', border: done ? '#8E2A21' : (s.sel ? '#F0B95A' : '#5A3A1C'),
        ring: on ? '0 0 0 3px #F0B95A' : 'none', picked: on ? 'true' : 'false', cursor: s.step === 2 && !s.solved ? 'pointer' : 'default',
        pickLabel: NAMES[l.k] + (s.step === 2 ? ' : toucher pour le désigner' : ''),
        label: 'Socle et étiquette : ' + l.t + (done ? ' C\'est le ' + NAMES[l.k] + '.' : s.sel ? ' Toucher pour y poser le vase choisi.' : ''),
        click: e => { if (e && e.target.closest('button')) return; if (s.sel) this.put(s.sel, l.k); },
        pick: () => { if (s.step === 2 && !s.solved) this.pickVase(l.k); }
      };
    });
    let archi = s.step === 1 ? 'Un vase grec, ça se reconnaît à sa forme. Et sa forme dit à quoi il sert.' : 'Deux vases portent un oiseau. Lequel veille la nuit, et dans lequel boit-on ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Le skyphos : une coupe pour boire, et une chouette, l\'oiseau de nuit d\'Athéna.' : 'Une coupe, et un oiseau de nuit. Bien vu, enquêteur !';
    const n = Object.keys(s.placed).length;
    return {
      archi, vases, noVase: !vases.length, cols,
      stepTitle: s.step === 1 ? 'Étape 1 sur 2 · Remettre chaque vase sur son socle (' + n + ' sur 5)' : 'Étape 2 sur 2 · Trouver la coupe où veille un oiseau de nuit',
      stepItems: s.step === 1 ? ['Lis les cinq étiquettes : chacune dit à quoi sert un vase.', 'Regarde la forme de chaque vase : combien d\'anses ? Une ouverture large ou étroite ?', 'Glisse chaque vase sur le socle de la bonne étiquette (ou touche le vase, puis le socle).']
        : ['Deux vases portent un oiseau : lequel est un oiseau de nuit ?', 'Lequel est une coupe, pour boire ?', 'Touche ce vase sur son socle, puis appuie sur « Vérifier ».'],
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
    if (!s.pick) { this.setState({ msg: 'Touche d\'abord un vase sur son socle.' }); return; }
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
