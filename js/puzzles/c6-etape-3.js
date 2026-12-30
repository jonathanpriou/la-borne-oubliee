// Chapitre 6, étape 3 — Répondre aux objections : à chaque objection de M. Delorme, glisser la preuve
// du carnet qui y répond. Deux preuves ne répondent à rien. Une mauvaise preuve : « Et alors ? », sans pénalité.
import { DCLogic } from '../dc-lite.js';
import { glisse } from './glisse.js';

const OBJ = [
  { t: '« C\'est un vieux caillou sans valeur. »', ok: 'romaine', short: 'le vieux caillou', yes: '« Une borne romaine… de dix-huit siècles. Soit : elle a de la valeur. »' },
  { t: '« Le détour coûterait une fortune. »', ok: 'trace', short: 'le prix', yes: '« Vingt mètres de plus, et aucun pont… C\'est raisonnable. »' },
  { t: '« Personne à Mirebourg ne tient à cette pierre. »', ok: 'registre', short: 'les habitants', yes: '« Quarante-deux signatures ?! Bon. Les gens y tiennent. »' },
  { t: '« Un train ne peut pas faire ce virage. »', ok: 'gabarit', short: 'le virage', yes: '« Mon propre gabarit… Le virage est plus large. Je m\'incline. »' }
];
const CARDS = [
  { k: 'coupe', t: 'La coupe à la chouette', img: 'assets/bd/c6/O6-COUPE.jpg', no: '« Et alors ? Une jolie coupe ne répond pas à ma question. »' },
  { k: 'romaine', t: 'La page romaine du carnet', img: 'assets/bd/c6/O6-ROMAINE.jpg', no: '« Et alors ? Je ne parle pas de cela. »' },
  { k: 'registre', t: 'Le registre : 42 signatures', img: 'assets/bd/c6/O6-REGISTRE.jpg', no: '« Et alors ? Des signatures ne changent rien à cela. »' },
  { k: 'billet', t: 'Le billet de L\'Ombre', img: 'assets/bd/c6/O6-BILLET.jpg', no: '« Et alors ? Un billet sans nom ne prouve rien du tout. »' },
  { k: 'gabarit', t: 'Le gabarit de M. Delorme', img: 'assets/bd/c6/O6-GABARIT.jpg', no: '« Et alors ? Mon gabarit n\'a rien à voir avec cela. »' },
  { k: 'trace', t: 'Le tracé : 20 mètres de détour', img: 'assets/bd/c6/O6-TRACE.jpg', no: '« Et alors ? Un beau dessin ne répond pas à cela. »' }
];
const HINTS = [
  'Lis bien l\'objection : de quoi parle M. Delorme ? D\'argent, de gens, de virage, ou de la pierre elle-même ?',
  'Deux preuves ne répondent à rien : la coupe à la chouette et le billet de L\'Ombre.',
  'Le caillou : la page romaine. Le prix : le tracé. Les gens : le registre. Le virage : son propre gabarit.'
];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { n: 0, used: [], sel: null, reply: null, replyOk: false, hint: 0, solved: false, revealed: false, msg: null };
  }
  renderVals() {
    const s = this.state, all = s.n >= OBJ.length, o = OBJ[Math.min(s.n, OBJ.length - 1)];
    let archi = 'Une preuve par objection. Et pas n\'importe laquelle.';
    if (s.msg) archi = s.msg;
    if (s.solved) archi = 'Quatre objections, quatre preuves. Même moi, je n\'aurais rien trouvé à redire. Enfin… presque.';
    return {
      archi,
      stepTitle: 'Répondre à M. Delorme',
      stepItems: ['M. Delorme fait ses objections une par une, dans la bulle.', 'Glisse sur la bulle la preuve du carnet qui y répond (ou touche la preuve, puis la bulle).', 'Quand les quatre objections ont leur réponse, appuie sur « Vérifier ».'],
      objN: all ? 'Plus d\'objection' : 'Objection ' + (s.n + 1) + ' sur 4',
      objT: all ? '« … »' : o.t,
      replyOn: !!s.reply, replyT: s.reply || '', replyC: s.replyOk ? '#2F6A24' : '#8E2A21',
      bubbleBorder: s.sel ? '#F0B95A' : '#05080F',
      bubbleLabel: all ? 'M. Delorme n\'a plus d\'objection.' : 'Objection de M. Delorme : ' + o.t + (s.sel ? ' Toucher pour y poser la preuve choisie.' : ''),
      bubbleClick: () => { if (s.sel) this.answer(s.sel); },
      done: OBJ.slice(0, s.n).map(x => x.short),
      cards: CARDS.map(c => {
        const used = s.used.includes(c.k);
        return {
          t: c.t, img: c.img, gab: !!c.gab, used: used || s.solved, op: used ? 0.35 : 1,
          border: s.sel === c.k ? '#F0B95A' : '#5A3A1C', pressed: s.sel === c.k ? 'true' : 'false',
          label: c.t + (used ? ' : déjà utilisée' : ' : à glisser sur la bulle de M. Delorme'),
          down: e => { if (!used && !s.solved && !all) glisse(e, { onDrop: z => { if (z === 'objection') this.answer(c.k); }, onTap: () => this.setState({ sel: s.sel === c.k ? null : c.k, msg: null }) }); },
          click: () => {}
        };
      }),
      solved: s.solved, notSolved: !s.solved,
      hints: HINTS.slice(0, s.hint).map((t, i) => ({ label: 'Indice ' + (i + 1), text: t })),
      hintLabel: s.solved ? 'Affaire classée, enquêteur.' : (s.hint < 3 ? 'Demander un indice (' + s.hint + ' sur 3)' : 'Voir la solution'),
      hintClick: () => this.hintClick(),
      check: () => this.check()
    };
  }
  answer(k) {
    const s = this.state;
    if (s.n >= OBJ.length || s.used.includes(k)) return;
    const o = OBJ[s.n];
    if (k === o.ok) {
      const n = s.n + 1;
      this.setState({ n, used: s.used.concat(k), sel: null, reply: o.yes, replyOk: true,
        msg: n < OBJ.length ? 'Touché ! M. Delorme passe à l\'objection suivante.' : 'Plus une seule objection. Appuie sur « Vérifier ».' });
      return;
    }
    const c = CARDS.find(x => x.k === k);
    this.setState({ sel: null, reply: c.no, replyOk: false, msg: 'Cette preuve ne répond pas à cette objection. Relis-la bien.' });
  }
  check() {
    const s = this.state;
    if (s.n >= OBJ.length) { this.setState({ solved: true, msg: null }); return; }
    if (!s.n) { this.setState({ msg: 'Glisse d\'abord une preuve sur la bulle de M. Delorme.' }); return; }
    this.setState({ msg: 'Il reste ' + (OBJ.length - s.n) + ' objection' + (OBJ.length - s.n > 1 ? 's' : '') + ' sans réponse.' });
  }
  alreadySolved() { return { n: OBJ.length, used: OBJ.map(o => o.ok), sel: null, reply: OBJ[3].yes, replyOk: true, solved: true }; }
  hintClick() {
    if (this.state.solved) return;
    if (this.state.hint < 3) { this.setState({ hint: this.state.hint + 1 }); return; }
    this.setState(Object.assign(this.alreadySolved(), { revealed: true }));
  }
}

export { Component };
