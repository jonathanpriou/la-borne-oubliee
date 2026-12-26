'use strict';
/* Chapitre 3 immersif : les quatre énigmes, à jouer avec les mains (glisser, tracer, poser),
   plus la nuit des chuchotements et le rideau « avant / maintenant ». Outils communs : ../moteur/outils.js */

const btnRow = (main, s, hintFn, lastLbl) => `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${main || ''}<button class="mbtn" onclick="${hintFn}()">${s.hint < 2 ? 'Un indice' : lastLbl || 'Fais-le pour moi'}</button></div>`;

/* =====================================================================
   Énigme 1 : le motif du rempart. On grave du doigt la moitié effacée,
   reflet exact de la moitié gauche (symétrie axiale).
   ===================================================================== */
const MLEFT = ['...##.', '..#..#', '..#...', '...##.', '.....#', '#....#', '.#..#.', '..##..'];
const MR = 8, MC = 12;
const mLeft = (r, c) => MLEFT[r][c] === '#', mTarget = (r, c) => mLeft(r, MC - 1 - c), mCopy = (r, c) => mLeft(r, c - 6);
const E1 = { on: {}, hint: 0, fb: null, solved: false, err: 0 };
function motif() { Object.assign(E1, { on: {}, hint: 0, fb: null, solved: false, err: 0 }); $('#genBox').dataset.lock = 1; renderMotif(); }
function renderMotif() {
  const s = E1; let cells = '';
  for (let r = 0; r < MR; r++) for (let c = 0; c < MC; c++) { const left = c < 6, on = left ? mLeft(r, c) : !!s.on[r + '-' + c];
    cells += `<i class="${left ? 'fx' : 'rt'}${on ? ' on' : ''}" data-r="${r}" data-c="${c}"></i>`; }
  modal(`<h3>Le motif du rempart</h3><p class="desc">La moitié droite du motif s’est effacée. Avec la pointe de métal, <b>touche les cases de droite pour les graver</b> (ou trace du doigt) : elles doivent être le reflet exact de la moitié gauche, de l’autre côté du trait rouge. Touche une case gravée pour l’effacer.</p>
  <div class="pierre${s.solved ? ' done' : ''}"><img src="img/${s.solved ? 'E-MOTIF' : 'E-PIERRE'}.jpg" alt="La pierre gravée du rempart"></div>
  ${s.solved ? '' : `<div class="mwrap"><div class="mgrid" id="mgrid">${cells}</div><div class="maxe"></div></div>`}
  ${fb(s.fb)}
  ${s.solved ? `<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e1end()">Glisser les doigts dans le joint du mur →</button></div>` : btnRow('<button class="mbtn main" onclick="e1check()">Vérifier</button><button class="mbtn" onclick="E1.on={};E1.fb=null;keepScroll(renderMotif)">Tout effacer</button>', s, 'e1hint', 'Grave-le pour moi')}
  ${arch(s.solved ? 'Deux animaux face à face… une lyre ! La pierre devient tiède. Et le joint du mur bouge, regarde !' : 'Comme dans l’eau d’une flaque : ce qui est près du trait reste près du trait. Et chaque case garde sa ligne.')}`, 'wide');
  if (!s.solved) graver();
}
/* tracer du doigt : la première case touchée décide si l'on grave ou si l'on efface */
function graver() {
  const g = $('#mgrid'); if (!g) return; g.style.touchAction = 'none'; let mode = null, last = 0;
  const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('#mgrid i.rt'); };
  const set = el => { const k = el.dataset.r + '-' + el.dataset.c; if (!!E1.on[k] === mode) return; E1.on[k] = mode; el.classList.toggle('on', mode); E1.fb = null;
    if (Date.now() - last > 2600) { last = Date.now(); playSnd('gravure', .7); } };
  g.onpointerdown = e => { const el = at(e); if (!el) return; e.preventDefault(); g.setPointerCapture(e.pointerId); mode = !E1.on[el.dataset.r + '-' + el.dataset.c]; set(el); };
  g.onpointermove = e => { if (mode === null) return; const el = at(e); if (el) set(el); };
  g.onpointerup = g.onpointercancel = () => { mode = null; const m = $('.b3msg'); if (m) m.remove(); };
}
function e1check() {
  const on = E1.on; let miss = 0, extra = 0, copy = true, mm = null, xx = null;
  for (let r = 0; r < MR; r++) for (let c = 6; c < MC; c++) { const v = !!on[r + '-' + c];
    if (mTarget(r, c) && !v) { miss++; mm = [r, c]; } if (!mTarget(r, c) && v) { extra++; xx = [r, c]; } if (mCopy(r, c) !== v) copy = false; }
  if (!miss && !extra) { E1.solved = true; E1.fb = null; fx('unlock'); playSnd('gravure', .5); return keepScroll(renderMotif); }
  E1.err++;
  if (copy) E1.fb = { t: 'Tu as fait un double, pas un miroir ! Dans un miroir, ce qui est près du trait reste près du trait.' };
  else if (miss === 1 && extra === 1 && mm[1] === xx[1] && Math.abs(mm[0] - xx[0]) === 1) E1.fb = { t: 'Une case a glissé d’une ligne. Dans un miroir, on reste toujours sur la même ligne !' };
  else E1.fb = { t: 'Presque… ' + [miss ? miss + (miss > 1 ? ' cases manquent' : ' case manque') : '', extra ? extra + (extra > 1 ? ' cases sont en trop' : ' case est en trop') : ''].filter(Boolean).join(' et ') + '. Compare chaque ligne avec sa moitié gauche.' };
  fx('deny'); keepScroll(renderMotif);
}
function e1hint() { const s = E1;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Plie la pierre en deux le long du trait : chaque case doit retomber sur sa jumelle.', 'Une case à 2 carreaux à gauche du trait a sa jumelle à 2 carreaux à droite, sur la même ligne. Commence par les cases collées au trait.'][s.hint], ok: true }; s.hint++; return keepScroll(renderMotif); }
  for (let r = 0; r < MR; r++) for (let c = 6; c < MC; c++) s.on[r + '-' + c] = mTarget(r, c); e1check(); }
function e1end() { S.e1 = true; frag(1); note('Le motif du rempart : deux animaux face à face, une lyre. Dans le joint du mur, le premier fragment.', true); delete $('#genBox').dataset.lock; closeModal(); FLOW.OPPIDUM(); }

/* =====================================================================
   Énigme 2 : la balance du bronzier. 9 parts de cuivre pour 1 d'étain :
   on partage d'abord 100 g, puis on pèse 300 g de bronze sur la balance.
   ===================================================================== */
const CU = [100, 50, 20, 10], SN = [20, 10, 5];
const E2 = { ph: 'mesure', cut: 5, pan: [], hint: 0, fb: null, solved: false, poured: false, cendre: false, ouvert: false, trouve: false, midi: false };
/* La balance du bronzier, dessinée en vrai : le fléau penche d'autant plus que l'écart est grand (jusqu'à 12°),
   et les plateaux suivent ses bouts. Elle part de sa position d'avant, puis bascule avec un petit rebond. */
const BAL = { cx: 793, cy: 344, L: [547, 360], R: [1047, 360] };
function balAng(t) { return -12 * Math.max(-1, Math.min(1, (300 - t) / 150)); }
function balDelta(p, a) { const r = a * Math.PI / 180, vx = p[0] - BAL.cx, vy = p[1] - BAL.cy;
  return [BAL.cx + vx * Math.cos(r) - vy * Math.sin(r) - p[0], BAL.cy + vx * Math.sin(r) + vy * Math.cos(r) - p[1]]; }
function balPose(a) { const b = $('#fleau'), l = $('#panL'), r = $('#panR'); if (!b) return;
  const dl = balDelta(BAL.L, a), dr = balDelta(BAL.R, a);
  b.style.transform = `rotate(${a}deg)`; l.style.transform = `translate(${dl[0]}px, ${dl[1]}px)`; r.style.transform = `translate(${dr[0]}px, ${dr[1]}px)`; }
function balBouge(t) { const a = balAng(t); requestAnimationFrame(() => requestAnimationFrame(() => balPose(a))); E2.ang = a; }
function balSvg(t) { const a0 = E2.ang || 0, dl = balDelta(BAL.L, a0), dr = balDelta(BAL.R, a0);
  const chaine = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4A3612" stroke-width="6" stroke-dasharray="10 4" stroke-linecap="round"/>`;
  const plateau = (x, y) => `<path d="M${x - 140} ${y} Q${x} ${y + 62} ${x + 140} ${y} Z" fill="url(#laiton)" stroke="#2A1A0E" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="140" ry="16" fill="#C9A24A" stroke="#2A1A0E" stroke-width="4"/>`;
  const lingots = E2.pan.slice(0, 12).map((x, i) => `<rect x="${1068 + (i % 4) * 26}" y="${640 - Math.floor(i / 4) * 13}" width="24" height="11" rx="3" fill="${x.m === 'cu' ? '#C8743E' : '#A9ADB2'}" stroke="#3A2414" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 1600 871" class="balsvg" role="img" aria-label="La balance : le moule à gauche (300 g), le creuset à droite (${t} g). ${t === 300 ? 'Elle est droite.' : t < 300 ? 'Elle penche du côté du moule.' : 'Elle penche du côté du creuset.'}">
    <defs><linearGradient id="laiton" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E2C36A"/><stop offset=".55" stop-color="#B08A3E"/><stop offset="1" stop-color="#6E5220"/></linearGradient>
      <linearGradient id="terre" x1="0" x2="1"><stop offset="0" stop-color="#8E3F24"/><stop offset=".45" stop-color="#C46A44"/><stop offset="1" stop-color="#7A3220"/></linearGradient></defs>
    <image href="img/E2-BAL-fond.jpg" x="0" y="0" width="1600" height="871" preserveAspectRatio="none"/>
    <g stroke-linecap="round"><line x1="793" y1="0" x2="793" y2="205" stroke="#2E2A26" stroke-width="9" stroke-dasharray="20 7"/>
      <path d="M770 205 H816 L806 236 H780 Z" fill="url(#laiton)" stroke="#4A3612" stroke-width="3"/><path d="M786 236 L800 236 L793 252 Z" fill="#8E2A21"/></g>
    <g id="panL" style="transform: translate(${dl[0]}px, ${dl[1]}px)">${chaine(547, 362, 420, 668)}${chaine(547, 362, 549, 662)}${chaine(547, 362, 678, 668)}${plateau(549, 668)}
      <image href="img/E2-MOULE.png" x="449" y="548" width="200" height="136"/></g>
    <g id="panR" style="transform: translate(${dr[0]}px, ${dr[1]}px)">${chaine(1047, 362, 918, 668)}${chaine(1047, 362, 1040, 662)}${chaine(1047, 362, 1176, 668)}${plateau(1040, 668)}
      <image href="img/E2-CREUSET.png" x="912" y="552" width="142" height="118"/>${lingots}</g>
    <g id="fleau" style="transform: rotate(${a0}deg)">
      <path d="M547 350 Q670 336 780 330 L806 330 Q916 336 1047 350 L1047 370 Q916 356 806 356 L780 356 Q670 356 547 370 Z" fill="url(#laiton)" stroke="#2A1A0E" stroke-width="4"/>
      <circle cx="547" cy="360" r="9" fill="#B08A3E" stroke="#4A3612" stroke-width="3"/><circle cx="1047" cy="360" r="9" fill="#B08A3E" stroke="#4A3612" stroke-width="3"/>
      <path d="M789 344 L793 256 L797 344 Z" fill="#2E2A26"/><circle cx="793" cy="344" r="13" fill="url(#laiton)" stroke="#4A3612" stroke-width="3"/></g>
  </svg>`; }
function balance() { E2.ang = 0; Object.assign(E2, { ph: 'mesure', cut: 5, pan: [], hint: 0, fb: null, solved: false, poured: false, cendre: false, ouvert: false, trouve: false, midi: false }); $('#genBox').dataset.lock = 1; renderBalance(); }
const tot = m => E2.pan.filter(x => x.m === m).reduce((t, x) => t + x.g, 0);
function renderBalance() {
  const s = E2; let h = '<h3>La balance du bronzier</h3>';
  if (false) {
  } else if (s.ph === 'mesure') {
    h += `<p class="desc">Pour faire la fibule de Dano, Goban fait du bronze. Il mélange toujours <b>9 parts de cuivre</b> (orange) avec <b>1 part d’étain</b> (gris). Sur cette barre de <b>100 g</b>, déplace le trait pour montrer combien il faut de cuivre et combien d’étain.</p>
    <div class="barre" id="barre">${[...Array(10)].map((_, i) => `<i class="${i < s.cut ? 'mcu' : 'msn'}"></i>`).join('')}<b id="sep" style="left:${s.cut * 10}%"></b></div>
    <div class="barlbl"><span class="mcu">Cuivre : ${s.cut * 10} g</span><span class="msn">Étain : ${100 - s.cut * 10} g</span></div>
    ${fb(s.fb)}${btnRow('<button class="mbtn main" onclick="e2mesure()">Vérifier</button>', s, 'e2hint', 'Fais-le pour moi')}
    ${arch('9 parts + 1 part, ça fait 10 parts en tout. Pour 100 g, combien pèse une part ?')}`;
  } else {
    const cu = tot('cu'), sn = tot('sn'), t = cu + sn, ang = Math.max(-14, Math.min(14, (t - 300) / 10));
    h += `<p class="desc">Le moule de la fibule doit recevoir <b>300 g de bronze</b>. Glisse des lingots sur le plateau de droite jusqu’à ce que la balance soit bien droite. Mais attention : toujours <b>9 parts de cuivre pour 1 part d’étain</b>&nbsp;! Tu t’es trompé ? Touche un lingot posé pour le reprendre.</p>
    <p class="aide10">10 parts en tout. Combien pèse une part ?</p>
    <div class="bal"><div class="balimg" data-drop="plateau">${balSvg(t)}
        <span class="etq g">Le moule : <b>300 g</b></span><span class="etq d">Le creuset : <b>${t} g</b></span><span class="depose" aria-hidden="true">Dépose les lingots ici</span></div>
      <div class="panlist"><span>Dans le creuset :</span>${s.pan.length ? s.pan.map((x, i) => `<button class="ing m${x.m}" onclick="e2off(${i})">${x.g} g</button>`).join('') : '<em>rien pour l’instant</em>'}</div></div>
    <div class="baltot">Cuivre : <b>${cu} g</b> · Étain : <b>${sn} g</b> · En tout : <b>${t} g</b> — ${t === 300 ? 'la balance est droite' : t < 300 ? 'il en manque ' + (300 - t) + ' g' : (t - 300) + ' g de trop'}</div>
    <p class="lbl">Les lingots</p><div class="lingots">${CU.map(g => `<span class="ing mcu" data-m="cu" data-g="${g}">${g} g</span>`).join('')}${SN.map(g => `<span class="ing msn" data-m="sn" data-g="${g}">${g} g</span>`).join('')}</div>
    ${s.poured && !s.cendre ? '<div class="coulee"><div class="flot"></div><img src="img/C3-P5-C2.jpg" alt=""></div>' : ''}
    ${fb(s.fb)}
    ${s.solved ? `<p class="q2">Goban</p><p class="bub">« Neuf pour un, pile ! » La fibule sort du moule, toute dorée.</p><div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e2fin()">Continuer →</button></div>` : btnRow('<button class="mbtn main" onclick="e2verse()">Verser dans le moule</button>', s, 'e2hint', 'Fais-le pour moi')}
    ${arch(s.solved ? 'Du bronze qui coule. Le plus beau des feux d’artifice, version gauloise.' : 'Une cloche, c’est plus d’étain. Une fibule, c’est 9 pour 1. Ne confonds pas, Goban est susceptible.')}`;
  }
  modal(h, 'wide');
  if (!s.cendre && s.ph !== 'mesure') balBouge(s.pan.reduce((a, x) => a + x.g, 0));
  if (s.cendre) { } else if (s.ph === 'mesure') barre(); else document.querySelectorAll('.lingots .ing').forEach(el => grab(el, t => { if (t.dataset.drop !== 'plateau' || E2.solved) return; E2.pan.push({ m: el.dataset.m, g: +el.dataset.g }); E2.fb = null; playSnd('lingot', .8); fx('pick'); keepScroll(renderBalance); }));
}
function barre() { const b = $('#barre'); if (!b) return; b.style.touchAction = 'none';
  const set = e => { const r = b.getBoundingClientRect(); const c = Math.max(0, Math.min(10, Math.round((e.clientX - r.left) / r.width * 10))); if (c !== E2.cut) { E2.cut = c; E2.fb = null; fx('wheel'); b.querySelectorAll('i').forEach((x, i) => { x.className = i < c ? 'mcu' : 'msn'; }); $('#sep').style.left = c * 10 + '%'; const l = $('.barlbl'); l.innerHTML = `<span class="mcu">Cuivre : ${c * 10} g</span><span class="msn">Étain : ${100 - c * 10} g</span>`; } };
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); set(e); b.onpointermove = set; };
  b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; }; }
function e2mesure() { const c = E2.cut * 10, t = 100 - c;
  if (c === 90) { E2.ph = 'balance'; E2.hint = 0; E2.fb = { t: '90 g de cuivre et 10 g d’étain : une part pèse 10 g. Passe à la balance !', ok: true }; fx('unlock'); }
  else { E2.fb = { t: c === 10 ? 'Tu as inversé : c’est le cuivre qui fait 9 parts, l’étain une seule.' : c === 50 ? 'Autant de cuivre que d’étain ? Goban compte neuf parts pour une.' : `${c} g de cuivre et ${t} g d’étain : est-ce bien neuf fois plus de cuivre que d’étain ?` }; fx('deny'); }
  keepScroll(renderBalance); }
function e2off(i) { if (E2.solved) return; E2.pan.splice(i, 1); E2.fb = null; fx('tap'); keepScroll(renderBalance); }
function e2verse() { const cu = tot('cu'), sn = tot('sn');
  if (cu === 270 && sn === 30) { E2.solved = E2.poured = true; E2.fb = null; playSnd('fonte', .9); setTimeout(() => fx('unlock'), 1800); return keepScroll(renderBalance); }
  E2.fb = { t: cu + sn > 300 ? 'Le moule déborde ! Il ne prend que 300 g.' : sn > 30 ? 'Une cloche, pas une fibule ! Trop d’étain, et le bronze devient cassant.' : cu + sn < 300 ? `Il n’y a que ${cu + sn} g : la fibule serait creuse.` : 'Les 300 g y sont, mais pas 9 parts de cuivre pour 1 d’étain. Pour 100 g, c’était 90 et 10. Pour 300 g ?' }; fx('deny'); keepScroll(renderBalance); }
function e2hint() { const s = E2;
  if (s.ph === 'mesure') { if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['9 parts de cuivre + 1 part d’étain = 10 parts en tout.', '100 g partagés en 10 parts : une part pèse 10 g.'][s.hint], ok: true }; s.hint++; return keepScroll(renderBalance); } s.cut = 9; return e2mesure(); }
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Pour 300 g, une part pèse 300 ÷ 10 = 30 g.', 'Étain : 1 part, 30 g. Cuivre : 9 parts, 9 × 30 = 270 g. 270, c’est 100 + 100 + 50 + 20.'][s.hint], ok: true }; s.hint++; return keepScroll(renderBalance); }
  s.pan = [{ m: 'cu', g: 100 }, { m: 'cu', g: 100 }, { m: 'cu', g: 50 }, { m: 'cu', g: 20 }, { m: 'sn', g: 20 }, { m: 'sn', g: 10 }]; e2verse(); }
/* la fibule est coulée : Goban remercie en BD, puis l'établi et son coffret, à toucher comme un lieu */
function e2fin() { delete $('#genBox').dataset.lock; closeModal(); startSeq(SEQ.merci, () => goRoom('etabli', true), 'LA FORGE DE GOBAN'); }

/* =====================================================================
   La nuit : des pas, une voix, trois mots gaulois. Puis le dictionnaire.
   ===================================================================== */
/* l'image du souvenir de la nuit : à brancher quand elle sera dessinée (img/R-NUIT.jpg) */
const NUIT_IMG = 'img/R-NUIT.jpg';
function nuit() {
  show('reader'); $('#where').textContent = 'LA NUIT DERNIÈRE · LE SOUVENIR DE CINTO'; $('#dots').innerHTML = ''; A.musicOverride = null; ambience('nuit'); music('mystere');
  $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden';
  clearTimeout(R.idle); $('#tapHint').classList.remove('show');
  const L = ['Cinto ferme les yeux et se souvient de la nuit dernière.', '« Je ne dormais pas. Tout était noir. »', '« Des pas, près du cellier… »', '« Quelqu’un chuchotait tout seul, pour ne pas oublier : »', '« … porte-la à la <i>tunna</i>… »', '« … sous le <i>cassanos</i>… »', '« … derrière les <i>ruscas</i>… »', '« … comme l’a dit le chef… »', '« Puis plus rien. Je n’ai pas vu son visage. »'];
  $('#stage').innerHTML = NUIT_IMG ? `<div class="nuitw"><div class="nuitimg" id="nuitimg"><img src="${NUIT_IMG}" alt="La nuit, une silhouette emporte l’amphore"></div><div class="card nuitc" id="nuitc"></div></div>` : `<div class="card nuitc" id="nuitc"></div>`;
  let i = 0; const step = () => { clearTimeout(R.idle); $('#tapHint').classList.remove('show'); if (i < L.length) { const p = document.createElement('p'); p.innerHTML = L[i]; $('#nuitc').appendChild(p); if (i === 2) { if ($('#nuitimg')) $('#nuitimg').classList.add('vu'); [0, 450, 900, 1350].forEach(d => setTimeout(() => fx('step'), d)); } i++; nuit.k = setTimeout(step, i < 3 ? 1100 : 850); }
    else { const b = document.createElement('div'); b.style.marginTop = '14px'; b.innerHTML = '<button class="mbtn main" onclick="dico()">Ouvrir le dictionnaire →</button>' + arch('Trois mots gaulois. Moi, je ne parle pas gaulois… mais ton dictionnaire, si, sans le savoir.'); $('#nuitc').appendChild(b); } };
  clearTimeout(nuit.k); step();
  $('#stage').onclick = () => { if (i >= L.length) return; clearTimeout(nuit.k); while (i < L.length) { const p = document.createElement('p'); p.innerHTML = L[i]; $('#nuitc').appendChild(p); if (i === 2 && $('#nuitimg')) $('#nuitimg').classList.add('vu'); i++; } step(); $('#stage').onclick = null; };
}
const ART = [
  { mot: 'alouette', tab: 'A–B', nat: 'n. f.', def: 'Petit oiseau des champs, qui chante en montant droit vers le ciel.', ety: 'du latin <i>alauda</i>, un mot venu du gaulois.', src: 'alauda' },
  { mot: 'bouleau', tab: 'A–B', nat: 'n. m.', def: 'Arbre à l’écorce blanche, qui pousse dans les pays froids.', ety: 'du latin <i>betulla</i>, venu du gaulois <i>betu</i>.', src: 'betu' },
  { mot: 'cave', tab: 'C', nat: 'n. f.', def: 'Pièce creusée sous la terre, où l’on garde les provisions.', ety: 'du latin <i>cava</i>, « creuse ».', lat: true },
  { mot: 'chêne', tab: 'C', nat: 'n. m.', def: 'Grand arbre des forêts, au bois très dur, dont le fruit est le gland.', ety: 'du gaulois <i>cassanos</i>.', src: 'cassanos' },
  { mot: 'porte', tab: 'P–R', nat: 'n. f.', def: 'Ouverture que l’on ferme pour entrer ou sortir.', ety: 'du latin <i>porta</i>.', lat: true },
  { mot: 'ruche', tab: 'P–R', nat: 'n. f.', def: 'Abri où vivent les abeilles et où elles font leur miel.', ety: 'du bas latin <i>rusca</i>, « écorce », venu du gaulois <i>ruscas</i> : les premières ruches étaient en écorce.', src: 'ruscas' },
  { mot: 'tonneau', tab: 'T–V', nat: 'n. m.', def: 'Grand récipient en bois, fait de planches courbes, pour garder le vin ou la bière.', ety: 'de <i>tonne</i>, d’un mot celtique, <i>tunna</i>.', src: 'tunna' },
  { mot: 'vin', tab: 'T–V', nat: 'n. m.', def: 'Boisson faite avec du jus de raisin qui a fermenté.', ety: 'du latin <i>vinum</i>.', lat: true }];
const TABS = ['A–B', 'C', 'P–R', 'T–V'], GW = ['tunna', 'cassanos', 'ruscas'];
const E3 = { tab: 'A–B', got: {}, hint: 0, fb: null, solved: false };
function dico() { clearTimeout(nuit.k); Object.assign(E3, { tab: 'A–B', got: {}, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderDico(); }
function renderDico() {
  const s = E3, fr = { tunna: 'tonneau', cassanos: 'chêne', ruscas: 'ruches' };
  const w = g => s.got[g] ? `<b class="gw ok">${g === 'tunna' ? 'au ' : g === 'cassanos' ? 'le ' : 'les '}${fr[g]}</b>` : `<span class="gw" data-g="${g}">${g}</span>`;
  modal(`<h3>Les mots de la nuit</h3><p class="phr">« Porte-la ${s.got.tunna ? w('tunna') : 'à la ' + w('tunna')}, sous ${s.got.cassanos ? w('cassanos') : 'le ' + w('cassanos')}, derrière ${s.got.ruscas ? w('ruscas') : 'les ' + w('ruscas')}. »</p>
  <p class="desc">Ces mots gaulois, tu les dis tous les jours, sans le savoir. Feuillette le dictionnaire : l’origine d’un mot se lit à la fin de l’article, après « Étym. ». Puis fais glisser chaque mot gaulois sur l’article qui en vient.</p>
  <div class="dico"><div class="onglets">${TABS.map(t => `<button class="${t === s.tab ? 'on' : ''}" onclick="E3.tab='${t}';E3.fb=null;fx('scrape');keepScroll(renderDico)">${t}</button>`).join('')}</div>
  <div class="pages">${ART.filter(a => a.tab === s.tab).map(a => `<div class="art${Object.values(s.got).includes(a.mot) ? ' ok' : ''}" data-drop="art" data-m="${a.mot}"><b>${a.mot}</b> <small>${a.nat}</small> ${a.def} <span class="ety">Étym. : ${a.ety}</span></div>`).join('')}</div></div>
  ${fb(s.fb)}
  ${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e3end()">Le tonneau, sous le chêne, derrière les ruches… →</button></div>' : btnRow('', s, 'e3hint', 'Fais-le pour moi')}
  ${arch(s.solved ? 'Le grand chêne, avec les ruches… c’est chez Matu, la tonnelière ! Tu parles gaulois sans le savoir.' : 'Un dictionnaire se range par ordre alphabétique. Les onglets t’aident à sauter de lettre en lettre.')}`, 'wide');
  document.querySelectorAll('.phr .gw[data-g]').forEach(el => grab(el, t => e3drop(el.dataset.g, t)));
}
function e3drop(g, t) { if (t.dataset.drop !== 'art') return; const a = ART.find(x => x.mot === t.dataset.m), s = E3;
  if (a.src === g) { s.got[g] = a.mot; s.fb = { t: `« ${g} », c’est ${a.mot} !`, ok: true }; fx('pick'); if (GW.every(x => s.got[x])) { s.solved = true; s.fb = null; fx('unlock'); } }
  else if (a.lat) { s.fb = { t: `« ${a.mot} » vient du latin. Les Romains ne sont pas encore là ! Cherche un mot dont l’étymologie dit « gaulois » ou « celtique ».` }; fx('deny'); }
  else { s.fb = { t: `« ${a.mot} » vient bien du gaulois… mais de « ${a.src} », pas de « ${g} ». Lis bien le mot gaulois dans l’étymologie.` }; fx('deny'); }
  keepScroll(renderDico); }
function e3hint() { const s = E3, g = GW.find(x => !s.got[x]);
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Seuls les articles qui disent « gaulois » ou « celtique » peuvent convenir. Il y en a plusieurs : compare le mot gaulois exact.', `« ${g} » : cherche-le dans les étymologies, onglet ${ART.find(a => a.src === g).tab}.`][s.hint], ok: true }; s.hint++; return keepScroll(renderDico); }
  s.got[g] = ART.find(a => a.src === g).mot; s.tab = ART.find(a => a.src === g).tab; if (GW.every(x => s.got[x])) { s.solved = true; fx('unlock'); } s.hint = 0; keepScroll(renderDico); }
function e3end() { S.e3 = true; C.mots = [['tunna', 'tonneau'], ['cassanos', 'chêne'], ['ruscas', 'ruche'], ['alauda', 'alouette'], ['betu', 'bouleau']]; bump('Des mots gaulois dans ton carnet');
  note('La voix de la nuit : « Porte-la au tonneau, sous le chêne, derrière les ruches. » C’est chez Matu, la tonnelière.', true); delete $('#genBox').dataset.lock; closeModal(); goRoom('tonnellerie', true); }

/* =====================================================================
   Énigme 4 : qui a porté l'amphore ? Étape 1 : le tableau des suspects
   (trois indices, Oui ou Non pour chacun ; sur téléphone, un suspect par écran).
   Étape 2 : lire le nom gratté en lettres grecques avec la tablette de cire.
   ===================================================================== */
const SUS4 = ['Lucius', 'Matu', 'Goban', 'Dano'];
const ICO4 = {
  porte: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 18V7l8-5 8 5v11h-5v-6a3 3 0 0 0-6 0v6z" fill="#7E6A4C" stroke="#2A1A0E" stroke-width="1"/></svg>',
  odeur: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 18c-2-2.5 2-4 0-6.5S5 7 5 4.5M10 18c-2-2.5 2-4 0-6.5S10 7 10 3M15 18c-2-2.5 2-4 0-6.5S15 7 15 4.5" fill="none" stroke="#6E5A3C" stroke-width="1.8" stroke-linecap="round"/></svg>',
  abeilles: '<svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="7" cy="6" rx="4" ry="2.6" fill="#EAF2F8" stroke="#2A1A0E" stroke-width=".8" transform="rotate(-25 7 6)"/><ellipse cx="13" cy="6" rx="4" ry="2.6" fill="#EAF2F8" stroke="#2A1A0E" stroke-width=".8" transform="rotate(25 13 6)"/><ellipse cx="10" cy="12" rx="4.5" ry="6" fill="#E8B830" stroke="#2A1A0E" stroke-width="1"/><path d="M5.8 10.5h8.4M5.6 13.5h8.8" stroke="#2A1A0E" stroke-width="1.6"/></svg>' };
const Q4 = [['porte', 'Était dans l’oppidum cette nuit', 'La porte ferme à la nuit.'], ['odeur', 'Sentait le charbon et le fer chaud', 'Ce qu’a dit Matu.'], ['abeilles', 'A été piqué par les abeilles', 'Ses ruches ont grondé. Elle, elle les enfume.']];
/* la bonne réponse, et ce que dit Archibald quand on se trompe */
const SOL4 = {
  Lucius: [[0, 'Lucius est sorti au coucher du soleil, et la porte ferme à la nuit.'], [0, 'Lucius n’était même pas dans l’oppidum cette nuit.'], [0, 'Regarde bien les mains de Lucius.']],
  Matu: [[1, 'La porte était fermée : tous ceux de l’oppidum étaient dedans, Matu aussi.'], [0, 'Le feu de Matu ? Elle l’allume à l’aube, jamais avant.'], [0, 'Matu enfume ses ruches avant d’y toucher.']],
  Goban: [[1, 'La porte était fermée : tous ceux de l’oppidum étaient dedans, Goban aussi.'], [1, 'Goban est forgeron : il vit dans le charbon et le fer chaud.'], [0, 'Regarde bien les mains de Goban.']],
  Dano: [[1, 'La porte était fermée : tous ceux de l’oppidum étaient dedans, Dano aussi.'], [1, 'Relis ton carnet : qu’a dit Dano, sur la place ?'], [1, 'Regarde bien les mains de Dano.']] };
const GRK = [['Α', 'A'], ['Δ', 'D'], ['Ε', 'E'], ['Ι', 'I'], ['Κ', 'K'], ['Λ', 'L'], ['Μ', 'M'], ['Ν', 'N'], ['Ο', 'O'], ['Ρ', 'R'], ['Σ', 'S'], ['Τ', 'T']];
const NOM = ['Δ', 'Α', 'Ν', 'Ο'];
const E4 = {};
function amphoreEnigme() { Object.assign(E4, { step: 1, a: Object.fromEntries(SUS4.map(w => [w, [null, null, null]])), cur: 0, zoom: null, ok1: false, nom: [null, null, null, null], hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderAmph(); }
const small4 = () => window.matchMedia('(max-width: 700px)').matches;
const hors4 = w => E4.ok1 && w !== 'Dano';
function yn4(w, i) { const v = E4.a[w][i], dis = E4.ok1 ? ' disabled' : '';
  return `<span class="yn4"><button class="y${v === 1 ? ' on' : ''}"${dis} onclick="e4set('${w}',${i},1)">Oui</button><button class="n${v === 0 ? ' on' : ''}"${dis} onclick="e4set('${w}',${i},0)">Non</button></span>`; }
function e4set(w, i, v) { E4.a[w][i] = v; E4.fb = null; fx('tap'); keepScroll(renderAmph); }
function e4go(k) { E4.cur = (k + 4) % 4; E4.fb = null; fx('tap'); keepScroll(renderAmph); }
function e4zoom(w) { E4.zoom = w; fx('tap'); keepScroll(renderAmph); }
function renderAmph() { const s = E4; return s.step === 1 ? renderAmph1() : renderAmph2(); }
function renderAmph1() {
  const s = E4, all = SUS4.every(w => s.a[w].every(v => v !== null));
  const stp = etapes4([['Relis les trois indices de ton carnet.', true], [small4() ? 'Regarde chaque suspect de près, et réponds Oui ou Non aux trois indices.' : 'Touche un portrait pour le voir de près, puis réponds Oui ou Non aux trois indices.', all], ['Quand les quatre suspects ont leurs réponses, appuie sur <b>Vérifier</b>.', s.ok1]]);
  let body;
  if (small4()) { const w = SUS4[s.cur];
    body = `<div class="strip4">${SUS4.map((x, k) => `<button class="mini4${k === s.cur ? ' cur' : ''}${hors4(x) ? ' out' : ''}" onclick="e4go(${k})"><img src="img/S-${x.toUpperCase()}.jpg" alt=""><span>${x}</span><i class="dots4">${s.a[x].map(v => `<i class="${v === 1 ? 'o' : v === 0 ? 'x' : ''}"></i>`).join('')}</i></button>`).join('')}</div>
    <div class="fiche4s"><div class="big4" style="background-image:url(img/S-${w.toUpperCase()}.jpg)" role="img" aria-label="${w}, de la tête aux genoux"><span class="nm">${w}</span><span class="k">${s.cur + 1} / 4</span>${hors4(w) ? '<em class="hors">Hors de cause</em>' : ''}</div>
      ${Q4.map(([k, lab, src], i) => `<div class="q4">${ICO4[k]}<div class="qt"><b>${lab}</b><small>${src}</small></div>${yn4(w, i)}</div>`).join('')}</div>
    <div class="nav4"><button class="mbtn" onclick="e4go(${s.cur - 1})">‹ Précédent</button><button class="mbtn" onclick="e4go(${s.cur + 1})">Suivant ›</button></div>`; }
  else body = `<div class="inds4">${Q4.map(([k, lab, src]) => `<div class="ind4">${ICO4[k]}<p><b>${lab}</b>${src}</p></div>`).join('')}</div>
    <div class="board4">${SUS4.map(w => `<div class="sus4${hors4(w) ? ' out' : ''}"><button class="ph" style="background-image:url(img/S-${w.toUpperCase()}.jpg)" onclick="e4zoom('${w}')" aria-label="Voir ${w} de près"><i class="loupe">🔍</i>${hors4(w) ? '<em class="hors">Hors de cause</em>' : ''}</button><h4>${w}</h4>
      ${Q4.map(([k, lab], i) => `<div class="r4" title="${lab}">${ICO4[k]}${yn4(w, i)}</div>`).join('')}</div>`).join('')}</div>
    ${s.zoom ? `<div class="zoom4" onclick="e4zoom(null)"><img src="img/S-${s.zoom.toUpperCase()}.jpg" alt="${s.zoom}, de près"><p><b>${s.zoom}</b>, de près. Touche pour fermer.</p></div>` : ''}`;
  modal(`<h3>Qui a porté l’amphore ?</h3><p class="stepno">Étape 1 sur 2 · Le tableau des suspects</p>
  <p class="desc">Cette nuit, quelqu’un a porté l’amphore chez Matu. Trois indices le décrivent. Pour chaque suspect, réponds <b>Oui</b> si l’indice lui correspond, <b>Non</b> sinon. Celui qui a trois Oui a porté l’amphore.</p>
  ${stp}${body}${fb(s.fb)}
  ${s.ok1 ? '<div class="nav4"><span></span><button class="mbtn main" onclick="E4.step=2;E4.fb=null;E4.hint=Math.max(E4.hint,2);fx(\'tap\');keepScroll(renderAmph)">Le nom gravé ›</button></div>'
    : btnRow(`<button class="mbtn main"${all ? '' : ' disabled'} onclick="e4check1()">Vérifier</button>`, s, 'e4hint', 'Fais-le pour moi')}
  ${arch(s.ok1 ? 'Trois Oui pour Dano. Mais un enquêteur vérifie : lisons le nom gratté sur l’amphore.' : 'Un enquêteur coche ce qu’il sait, pas ce qu’il croit. Dans le doute, va relire ton carnet.')}`, 'wide');
}
function e4check1() { const s = E4;
  for (const w of SUS4) for (let i = 0; i < 3; i++) if (s.a[w][i] !== SOL4[w][i][0]) {
    const n = SUS4.reduce((t, x) => t + s.a[x].filter((v, j) => v !== SOL4[x][j][0]).length, 0);
    s.fb = { t: (n > 1 ? `${n} réponses ne vont pas. ` : 'Une réponse ne va pas. ') + SOL4[w][i][1] }; if (small4()) s.cur = SUS4.indexOf(w); fx('deny'); return keepScroll(renderAmph); }
  s.ok1 = true; s.fb = { t: 'Lucius n’était pas là. Matu enfume ses ruches et n’allume son feu qu’à l’aube. Goban sent la forge, mais ses mains sont nues. Seul Dano a les trois indices.', ok: true }; if (small4()) s.cur = 3; fx('unlock'); keepScroll(renderAmph); }
function renderAmph2() { const s = E4;
  modal(`<h3>Qui a porté l’amphore ?</h3><p class="stepno">Étape 2 sur 2 · Le nom gratté sur l’amphore</p>
  <p class="desc">Il ne reste que Dano. Mais un enquêteur vérifie : sur l’amphore vide, quelqu’un a gratté des lettres grecques.</p>
  ${etapes4([['Regarde le nom gratté sur l’amphore.', true], ['Sur la tablette de cire, chaque lettre grecque a sa jumelle latine. Fais glisser la bonne sous chaque lettre du nom.', s.nom.every(Boolean)], ['Lis le nom, puis appuie sur <b>Vérifier</b>.', s.solved]])}
  <div class="amph4"><img src="img/C3-P8-C4.jpg" alt="L’amphore vide, avec les lettres grecques"><div class="grec"><div class="tesson"><div class="nom">${NOM.map((g, i) => `<span class="gl"><b>${g}</b><i data-drop="lettre" data-i="${i}">${s.nom[i] || ''}</i></span>`).join('')}</div></div></div></div>
  <div class="tab4" role="group" aria-label="La tablette de cire : lettres grecques et latines"><div class="cases">${GRK.map(([g, l]) => `<div class="c">${g}<i class="lat" data-l="${l}">${l}</i></div>`).join('')}</div></div>
  ${fb(s.fb)}
  ${s.solved ? '<div class="nav4"><span></span><button class="mbtn main" onclick="e4end()">Au grand feu du départ →</button></div>'
    : `<div class="nav4"><button class="mbtn" onclick="E4.step=1;E4.fb=null;fx('tap');renderAmph()">‹ Retour</button>` + btnRow('<button class="mbtn main" onclick="e4check2()">Vérifier</button>', { hint: s.hint - 1 }, 'e4hint', 'Fais-le pour moi') + '</div>'}
  ${arch(s.solved ? 'DANO. Il a signé. Un voleur se cache… Lui croyait bien faire. Allons au feu du départ.' : 'Beaucoup de lettres grecques ressemblent aux nôtres. Sauf une ! Cherche-la sur la tablette.')}`, 'wide');
  document.querySelectorAll('.tab4 .lat').forEach(el => grab(el, t => { if (t.dataset.drop !== 'lettre') return; s.nom[+t.dataset.i] = el.dataset.l; s.fb = null; fx('pick'); keepScroll(renderAmph); }));
}
function e4check2() { const s = E4;
  if (s.nom.join('') !== 'DANO') { s.fb = { t: s.nom.some(Boolean) ? 'Le nom n’est pas encore juste. Cherche chaque lettre grecque sur la tablette.' : 'Fais glisser une lettre latine sous chaque lettre grecque.' }; fx('deny'); return keepScroll(renderAmph); }
  s.solved = true; s.fb = { t: 'ΔΑΝΟ, c’est DANO. C’est bien lui qui a porté l’amphore.', ok: true }; fx('unlock'); keepScroll(renderAmph); }
function e4hint() { const s = E4;
  if (s.step === 1 && !s.ok1) {
    if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Qui, dans l’oppidum, passe ses soirées près du feu et du fer ? Relis ton carnet.', 'Goban est forgeron. Et quelqu’un t’a dit avoir attisé son feu hier soir… Pour les abeilles, regarde bien les mains.'][s.hint], ok: true }; s.hint++; return keepScroll(renderAmph); }
    SUS4.forEach(w => { s.a[w] = SOL4[w].map(x => x[0]); }); return e4check1(); }
  if (s.hint < 3) { s.fb = { t: 'Indice : Δ, c’est D. Α, Ν et Ο ressemblent à nos lettres.', ok: true }; s.hint = 3; return keepScroll(renderAmph); }
  s.nom = ['D', 'A', 'N', 'O']; e4check2(); }
const etapes4 = l => { const c = l.findIndex(([, f]) => !f); return `<ol class="etapes">${l.map(([t, f], i) => `<li${f ? ' class="fait"' : i === c ? ' class="cur"' : ''}>${t}</li>`).join('')}</ol>`; };
function e4end() { S.e4 = true; note('Qui a porté l’amphore ? Dano : il sentait la forge, les abeilles l’ont piqué, et il a gravé son nom. Pas Lucius, l’étranger.', true); delete $('#genBox').dataset.lock; closeModal(); FLOW.FEU(); }

/* =====================================================================
   Avant / maintenant : un rideau entre 52 av. J.-C. et aujourd'hui,
   et cinq traces du passé à retrouver.
   ===================================================================== */
const TRACES = [['rempart', 'Le rempart', 11, 66], ['chemin', 'Le chemin de la porte', 21, 72], ['chene', 'Le grand chêne', 40, 30], ['riviere', 'La rivière', 80, 57], ['collines', 'Les collines', 88, 44]];
const AV = { x: 50, found: {}, msg: null, hint: null };
function avant() { Object.assign(AV, { x: 50, found: {}, msg: null, hint: null }); $('#genBox').dataset.lock = 1; renderAvant(); }
function renderAvant() {
  const n = Object.keys(AV.found).length;
  modal(`<h3>Avant / maintenant</h3><p class="desc">Fais glisser le rideau entre le Châtelard en 52 av. J.-C. et le même endroit aujourd’hui. Puis <b>touche, sur l’image d’aujourd’hui, cinq traces du passé</b>.</p>
  <div class="rideau" id="rideau"><img src="img/C3-P10-C4.jpg" alt="Le Châtelard aujourd’hui"><div class="avant" style="width:${AV.x}%"><img src="img/C3-P10-C3.jpg" alt="Le Châtelard en 52 av. J.-C."></div><div class="poig" style="left:${AV.x}%"><span>⟷</span></div>
    <span class="era l">52 av. J.-C.</span><span class="era r">Aujourd’hui</span>
    ${TRACES.filter(t => AV.found[t[0]]).map(t => `<span class="trace" style="left:${t[2]}%;top:${t[3]}%"><i></i>${t[1]}</span>`).join('')}
    ${AV.hint && !AV.found[AV.hint] ? (t => `<span class="trace hint" style="left:${t[2]}%;top:${t[3]}%"><i></i></span>`)(TRACES.find(t => t[0] === AV.hint)) : ''}</div>
  <p class="lbl">${n} trace${n > 1 ? 's' : ''} sur 5</p>${AV.msg && n < 5 ? fb({ t: AV.msg }) : ''}
  ${n < 5 ? '<div style="text-align:center;margin:6px 0"><button class="mbtn" onclick="avHint()">Un indice</button></div>' : ''}
  ${n === 5 ? '<p class="b3msg good">Le rempart, le chemin de la porte, le grand chêne, la rivière et les collines : tout cela existait déjà en 52 av. J.-C.</p><div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="avantEnd()">Rentrer au musée →</button></div>' : ''}
  ${arch(n === 5 ? 'Deux mille ans, et le paysage se souvient encore. Comme la pierre.' : 'Le paysage garde la mémoire. Cherche ce qui était déjà là, et ce qui raconte l’histoire.')}`, 'wide');
  const r = $('#rideau'); r.style.touchAction = 'none'; let drag = false, x0 = 0;
  const fit = () => { const im = r.querySelector('.avant img'); if (im) im.style.width = r.clientWidth + 'px'; }; fit(); r.querySelector('img').onload = fit;
  const pct = e => { const b = r.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100]; };
  r.onpointerdown = e => { r.setPointerCapture(e.pointerId); const [x] = pct(e); x0 = e.clientX; drag = Math.abs(x - AV.x) < 9; };
  r.onpointermove = e => { if (!drag) return; AV.x = Math.max(0, Math.min(100, pct(e)[0])); r.querySelector('.avant').style.width = AV.x + '%'; r.querySelector('.poig').style.left = AV.x + '%'; };
  r.onpointerup = e => { const was = drag; drag = false; if (was && Math.abs(e.clientX - x0) > 6) return; const [x, y] = pct(e);
    if (x < AV.x) { AV.msg = 'Ça, c’est le passé. Les traces, cherche-les sur l’image d’aujourd’hui : fais glisser le rideau vers la gauche.'; fx('deny'); keepScroll(renderAvant); return; }
    const t = TRACES.find(t => !AV.found[t[0]] && Math.hypot((x - t[2]) * 1.8, y - t[3]) < 14);
    if (t) { AV.found[t[0]] = 1; AV.msg = null; fx('pick'); keepScroll(renderAvant); } else { AV.msg = 'Pas ici… Cherche ce qui existait déjà en 52 av. J.-C. et qu’on voit encore aujourd’hui.'; fx('deny'); keepScroll(renderAvant); } };
}
function avHint() { const t = TRACES.find(t => !AV.found[t[0]]); if (!t) return; AV.hint = t[0]; AV.x = 0; AV.msg = 'Regarde là où ça brille : ' + t[1].toLowerCase() + '.'; fx('tap'); keepScroll(renderAvant);
}
function avantEnd() { note('Au Châtelard, cinq traces du passé : le rempart, le chemin de la porte, le grand chêne, la rivière et les collines.', true); delete $('#genBox').dataset.lock; closeModal(); FLOW.PAGE(); }
