// Chapitre 6 — la frise finale : ranger les six pages du carnet dans l'ordre du temps.
// Les cartes sont présentées dans l'ordre des chapitres ; l'enfant les touche de la plus ancienne à la plus récente.
const PAGES = [
  { ch: 1, img: 'assets/bd/P6-C1.jpg', name: 'Les Romains', date: 'vers 225 apr. J.-C.', learn: 'Une voie romaine et sa borne : MIREBVRGVM, 12 milles.' },
  { ch: 2, img: 'assets/bd/c2/C2-P5b-C1.jpg', name: 'La Révolution', date: 'juillet 1790', learn: 'La fête de la Fédération et le serment sur la place.' },
  { ch: 3, img: 'assets/bd/c3/E-CHATELARD.jpg', name: 'Les Gaulois', date: '52 av. J.-C.', learn: 'L\'oppidum du Châtelard, ses artisans et son bronze.' },
  { ch: 4, img: 'assets/bd/c4/E-VILLAGE.jpg', name: 'Les premiers paysans', date: 'vers 3800 av. J.-C.', learn: 'On sème au printemps, quand le soleil se lève plein est.' },
  { ch: 5, img: 'assets/bd/c5/E-ATHENES.jpg', name: 'Athènes', date: '443 av. J.-C.', learn: 'Les citoyens votent… mais pas tout le monde.' },
  { ch: 6, img: 'assets/bd/c6/C6-P7-C1.jpg', name: 'Le chemin de fer', date: 'octobre 1868', learn: 'Charbon, vapeur, usines, et une borne sauvée par un détour.' }
];
const ORDER = [4, 5, 3, 1, 2, 6];          // du plus ancien au plus récent (numéros de chapitre)
const SLOT_X = [0, 184, 368, 592, 776, 960]; // l'an 1 tombe entre la 3e et la 4e place
const HELP = [
  'Cherche la plus ancienne : avant J.-C., plus le nombre est grand, plus c\'est loin dans le passé.',
  'Avant J.-C., on compte à rebours : 3800 av. J.-C. est plus ancien que 443 av. J.-C.'
];

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function init(root) {
  const $ = s => root.querySelector(s);
  const slots = $('#fr-slots'), cards = $('#fr-cards'), msg = $('#fr-msg');
  let placed = [], errors = 0;

  function draw() {
    slots.textContent = ''; cards.textContent = '';
    ORDER.forEach((ch, i) => {
      const li = el('li', 'position: absolute; left: ' + SLOT_X[i] + 'px; top: 0; width: 172px; height: 268px');
      const p = placed[i] ? PAGES.find(x => x.ch === placed[i]) : null;
      if (p) {
        const card = el('div', 'box-sizing: border-box; width: 172px; margin-top: 40px; padding: 6px; transform: rotate(' + (i % 2 ? 1.2 : -1.2) + 'deg); box-shadow: 0 4px 10px rgba(0,0,0,0.5)');
        card.className = 'parch';
        const img = el('img', 'display: block; width: 160px; height: 72px; object-fit: cover'); img.src = p.img; img.alt = '';
        card.append(img,
          el('p', "margin: 4px 0 0; font-family: 'IM Fell English SC', serif; font-size: 15px; color: #2A1A0E", p.name),
          el('p', "margin: 0; font-family: 'Special Elite', monospace; font-size: 12px; color: #8E2A21", p.date),
          el('p', "margin: 2px 0 0; font-family: 'Kalam', cursive; font-size: 12.5px; line-height: 1.15; color: #2A1A0E", p.learn));
        li.appendChild(card);
      } else {
        li.appendChild(el('div', 'box-sizing: border-box; width: 172px; height: 96px; margin-top: 82px; border: 2px dashed #6B5A33; background: #0E1420; display: flex; align-items: center; justify-content: center; font-family: \'IM Fell English SC\', serif; font-size: 26px; color: #6B5A33', String(i + 1)));
      }
      slots.appendChild(li);
    });
    PAGES.forEach(p => {
      if (placed.includes(p.ch)) return;
      const b = el('button', 'width: 172px; box-sizing: border-box; padding: 6px; border: 1px solid #05080F; cursor: pointer; text-align: left; color: #2A1A0E');
      b.type = 'button'; b.className = 'parch';
      b.setAttribute('aria-label', p.name + ', ' + p.date);
      const img = el('img', 'display: block; width: 158px; height: 80px; object-fit: cover; pointer-events: none'); img.src = p.img; img.alt = '';
      b.append(img,
        el('span', "display: block; margin-top: 4px; font-family: 'IM Fell English SC', serif; font-size: 16px", p.name),
        el('span', "display: block; font-family: 'Special Elite', monospace; font-size: 13px; color: #8E2A21", p.date),
        el('span', "display: block; font-family: 'Kalam', cursive; font-size: 12.5px; color: #5A4428", 'Page du chapitre ' + p.ch));
      b.addEventListener('click', () => pick(p.ch));
      cards.appendChild(b);
    });
    const done = placed.length === 6;
    $('#fr-next').hidden = !done;
    $('#fr-reset').hidden = !placed.length || done;
    if (done) {
      msg.textContent = 'Bravo ! Des premiers paysans au chemin de fer : plus de 5 600 ans d\'histoire, et une seule borne pour les relier.';
      $('#fr-consigne').textContent = 'La frise est complète. C\'est l\'ordre du temps… pas celui des voyages de Léonie !';
    }
  }

  function pick(ch) {
    const want = ORDER[placed.length];
    if (ch === want) { placed.push(ch); msg.textContent = placed.length < 6 ? 'Oui ! Et ensuite ?' : ''; }
    else { msg.textContent = 'Pas encore. ' + HELP[Math.min(errors, HELP.length - 1)]; errors++; }
    draw();
  }

  $('#fr-reset').addEventListener('click', () => { placed = []; errors = 0; msg.textContent = ''; draw(); });
  draw();
}
