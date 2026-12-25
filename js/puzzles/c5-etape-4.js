// Chapitre 5, étape 4 — Les tessons : une même écriture, c'est une même main.
// Douze tessons au nom de ΠΕΡΙΚΛΕΣ : neuf du panier (trois mains A, B, C, trois tessons chacune),
// trois ramassés dans l'enclos (trois votants honnêtes, trois écritures différentes).
// On range les tessons en tas, un tas par main, les votes seuls à part ; la loupe compare deux tessons.
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

// Façons d'écrire. pi : jambes du Π ; e : barres du Ε ; s : traits du Σ ; deep : tracé ; tight : lettres serrées.
const HANDS = {
  A: { pi: 'egal', e: 'penche', s: 4, deep: 'profond', tight: false, ink: 'grave' },
  B: { pi: 'court', e: 'droit', s: 4, deep: 'léger', tight: false, ink: 'grave' },
  C: { pi: 'egal', e: 'droit', s: 3, deep: 'profond', tight: true, ink: 'grave' },
  H1: { pi: 'court', e: 'penche', s: 3, deep: 'peint', tight: false, ink: 'peint' },
  H2: { pi: 'large', e: 'long', s: 4, deep: 'léger', tight: false, ink: 'grave' },
  H3: { pi: 'egal', e: 'court', s: '3b', deep: 'profond', tight: false, ink: 'grave' }
};
const PI_TXT = { egal: 'jambes égales', court: 'jambe droite courte', large: 'barre du haut qui dépasse' };
const E_TXT = { penche: 'barres penchées', droit: 'barres droites', long: 'barre du milieu longue', court: 'barres courtes' };
const S_TXT = { 4: 'quatre traits', 3: 'trois traits en zigzag', '3b': 'trois traits, pointe en bas' };
// Les douze tessons : forme de l'éclat (1 à 4 : coupes à la chouette ; 5, 6 : autres pots), main, rotation
const SHARDS = [
  { id: 't1', shape: 1, hand: 'A', rot: -8 }, { id: 't2', shape: 3, hand: 'B', rot: 6 }, { id: 't3', shape: 2, hand: 'C', rot: -3 },
  { id: 't4', shape: 5, hand: 'H1', rot: 4 }, { id: 't5', shape: 4, hand: 'A', rot: 10 }, { id: 't6', shape: 1, hand: 'C', rot: 14 },
  { id: 't7', shape: 2, hand: 'B', rot: -12 }, { id: 't8', shape: 6, hand: 'H2', rot: -6 }, { id: 't9', shape: 3, hand: 'A', rot: 2 },
  { id: 't10', shape: 4, hand: 'C', rot: -9 }, { id: 't11', shape: 1, hand: 'B', rot: 7 }, { id: 't12', shape: 6, hand: 'H3', rot: 12, tint: true }
];
const PILES = [['p1', 'Tas 1'], ['p2', 'Tas 2'], ['p3', 'Tas 3'], ['seuls', 'Votes seuls']];
const HINTS = [
  'Compare une seule lettre à la fois : commence par le Σ, la dernière lettre.',
  'Les tessons du panier sont des coupes à la chouette. Pourquoi tant de votants auraient-ils les mêmes éclats ?',
  'Trois traits ou quatre ? Jambes égales ou pas ? Barres droites ou penchées ?'
];

// --- Dessin des lettres (SVG, repère 100 x 100 sur l'éclat)
function rnd(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280 - 0.5; }; }
function glyphs(h, seed) {
  const H = HANDS[h], j = rnd(seed), J = k => (j() * k).toFixed(1) * 1;
  const w = H.tight ? 8.6 : 10, g = H.tight ? 1.4 : 3, hh = 15;
  const line = (word, y0) => {
    let x = 50 - (word.length * w + (word.length - 1) * g) / 2, d = '';
    for (const c of word) {
      const X = x + J(1.2), Y = y0 + J(1.2), P = (a, b) => (X + a * w).toFixed(1) + ' ' + (Y + b * hh).toFixed(1);
      if (c === 'Π') {
        const r = H.pi === 'court' ? 0.55 : 1, o = H.pi === 'large' ? 0.22 : 0;
        d += `M${P(0, 1)} L${P(0, 0)} M${P(-o, 0)} L${P(1 + o, 0)} M${P(1, 0)} L${P(1, r)} `;
      } else if (c === 'Ε') {
        const t = H.e === 'penche' ? 0.18 : 0, m = H.e === 'long' ? 1 : H.e === 'court' ? 0.55 : 0.75, k = H.e === 'court' ? 0.7 : 1;
        d += `M${P(k, -t)} L${P(0, 0)} L${P(0, 1)} L${P(k, 1 + t)} M${P(0, 0.5)} L${P(m, 0.5 + t)} `;
      } else if (c === 'Ρ') {
        d += `M${P(0, 1)} L${P(0, 0)} L${P(0.6, 0)} Q${P(1.05, 0.25)} ${P(0.6, 0.52)} L${P(0, 0.52)} `;
      } else if (c === 'Ι') {
        d += `M${P(0.5, 0)} L${P(0.5, 1)} `;
      } else if (c === 'Κ') {
        d += `M${P(0.1, 0)} L${P(0.1, 1)} M${P(0.95, 0)} L${P(0.1, 0.52)} L${P(0.95, 1)} `;
      } else if (c === 'Λ') {
        d += `M${P(0, 1)} L${P(0.5, 0)} L${P(1, 1)} `;
      } else if (c === 'Σ') {
        if (H.s === 4) d += `M${P(1, 0)} L${P(0, 0)} L${P(0.6, 0.5)} L${P(0, 1)} L${P(1, 1)} `;
        else if (H.s === 3) d += `M${P(0, 0)} L${P(1, 0.33)} L${P(0, 0.66)} L${P(1, 1)} `;
        else d += `M${P(1, 0)} L${P(0, 0.3)} L${P(1, 0.62)} L${P(0.2, 1)} `;
      }
      x += w + g;
    }
    return d;
  };
  return line('ΠΕΡΙ', 30) + line('ΚΛΕΣ', 54);
}
function uri(sh, ring) {
  const H = HANDS[sh.hand];
  const dark = sh.shape <= 4;   // éclat noir verni : le trait gratté fait apparaître l'argile claire
  const col = H.ink === 'peint' ? '#5A1A10' : dark ? '#F2D2A6' : '#2E1A0C';
  const sw = H.deep === 'profond' ? 3.4 : H.deep === 'peint' ? 3 : 1.7;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${glyphs(sh.hand, Number(sh.id.slice(1)))}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="${H.ink === 'peint' ? 'round' : 'butt'}" stroke-linejoin="round" opacity="0.95"/>`;
  if (ring != null) {
    const cx = ring.x, cy = ring.y;
    svg += `<ellipse cx="${cx}" cy="${cy}" rx="9" ry="12" fill="none" stroke="#C0261A" stroke-width="2.2"/>`;
  }
  return 'data:image/svg+xml,' + encodeURIComponent(svg + '</svg>').replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
}
// Position (repère 100) de la lettre à entourer : Π (1re lettre), Ε (2e), Σ (dernière)
function spot(sh, which) {
  const H = HANDS[sh.hand], w = H.tight ? 8.6 : 10, g = H.tight ? 1.4 : 3, x0 = 50 - (4 * w + 3 * g) / 2;
  const i = which === 'pi' ? 0 : which === 'e' ? 1 : 3, y = which === 'sigma' ? 54 + 7.5 : 30 + 7.5;
  return { x: x0 + i * (w + g) + w / 2, y };
}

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
        label: 'Tesson ' + sh.id.slice(1) + ', ' + (sh.shape <= 4 ? 'éclat de coupe à la chouette' : 'éclat d\'un autre pot') + ' : Π aux ' + PI_TXT[HANDS[sh.hand].pi] + ', Ε aux ' + E_TXT[HANDS[sh.hand].e] + ', Σ en ' + S_TXT[HANDS[sh.hand].s] + ', tracé ' + HANDS[sh.hand].deep,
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
      const H = HANDS[L[0].hand];
      loupe = [{ img: 'assets/bd/c5/O5-TESSON-' + L[0].shape + '.png', uri: uri(L[0]), filter: L[0].tint ? 'sepia(0.5) brightness(1.15)' : 'none' }];
      loupeTxt = 'Π : ' + PI_TXT[H.pi] + ' · Ε : ' + E_TXT[H.e] + ' · Σ : ' + S_TXT[H.s] + ' · tracé ' + H.deep + (H.tight ? ', lettres serrées' : '') + '.';
    } else if (L.length === 2) {
      const [a, b] = L.map(x => HANDS[x.hand]);
      const diff = a.s !== b.s ? 'sigma' : a.pi !== b.pi ? 'pi' : a.e !== b.e ? 'e' : null;
      loupe = L.map(x => ({ img: 'assets/bd/c5/O5-TESSON-' + x.shape + '.png', uri: uri(x, diff ? spot(x, diff) : null), filter: x.tint ? 'sepia(0.5) brightness(1.15)' : 'none' }));
      loupeTxt = diff === 'sigma' ? 'Le Σ n\'est pas le même : ' + S_TXT[a.s] + ' contre ' + S_TXT[b.s] + '.'
        : diff === 'pi' ? 'Le Π n\'est pas le même : ' + PI_TXT[a.pi] + ' contre ' + PI_TXT[b.pi] + '.'
        : diff === 'e' ? 'Le Ε n\'est pas le même : ' + E_TXT[a.e] + ' contre ' + E_TXT[b.e] + '.'
        : a.deep !== b.deep || a.tight !== b.tight ? 'Mêmes lettres, mais le tracé diffère : ' + a.deep + (a.tight ? ', serré' : '') + ' contre ' + b.deep + (b.tight ? ', serré' : '') + '.'
        : 'Les lettres ont la même forme, le même tracé : la même main ?';
    }
    let archi = 'Écrire pour un voisin, c\'est permis. Mais neuf votes de trois mains seulement…';
    if (s.step === 2) archi = 'Trois tas et des votes seuls. Alors, combien de mains pour le panier ?';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = s.revealed ? 'Trois mains A, B et C pour les neuf tessons du panier, et trois votants honnêtes.' : 'Un vote ne vaut que si chacun décide pour lui-même. Et une même écriture, c\'est une même main.';
    return {
      archi, heap, piles, loupe, noLoupe: !L.length, loupeTxt,
      stepTitle: s.step === 1 ? 'Étape 1 sur 2 · Trier les tessons par écriture' : 'Étape 2 sur 2 · Combien de mains ?',
      stepItems: s.step === 1 ? ['Touche deux tessons : la loupe les compare et entoure la lettre qui change.', 'Regarde surtout le Σ (la dernière lettre), puis le Π (la première) et le Ε (la deuxième).', 'Glisse ensemble les tessons écrits de la même façon : un tas par main. Ceux qui ne ressemblent à aucun autre vont dans « Votes seuls ». Puis « Vérifier ».']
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
    if (honestInPile) { this.setState({ msg: 'Nikias : « Regarde son Σ. Personne d\'autre ne l\'écrit comme ça. » Ce tesson-là est un vote seul.' }); return; }
    const forged = SHARDS.find(sh => !sh.hand.startsWith('H') && s.where[sh.id] === 'seuls');
    if (forged) { this.setState({ msg: 'Ce tesson du panier a des jumeaux : cherche les tessons écrits de la même main.' }); return; }
    // Chaque tas : une seule main, et les trois tessons de cette main
    for (const [k] of PILES.slice(0, 3)) {
      const hs = new Set(SHARDS.filter(sh => s.where[sh.id] === k).map(sh => sh.hand));
      if (hs.size > 1) {
        const mix = [...hs];
        const sameS = mix.every(h => HANDS[h].s === HANDS[mix[0]].s);
        this.setState({ msg: sameS ? 'Ce tas mélange deux mains : compare les Π et les Ε, et la profondeur du trait.' : 'Archibald : « Même Σ ? Non. Compte les traits. »' });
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
