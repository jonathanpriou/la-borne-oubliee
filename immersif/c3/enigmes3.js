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
const E2 = { ph: 'mesure', cut: 5, pan: [], hint: 0, fb: null, solved: false, poured: false, cendre: false, trouve: false };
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
      <path d="M470 640 L622 640 L634 662 L460 662 Z" fill="#E4E0D6" stroke="#3A3530" stroke-width="3"/><path d="M470 640 L622 640 L612 612 L480 612 Z" fill="#F2EFE8" stroke="#3A3530" stroke-width="3"/><path d="M515 626 Q546 612 578 626" fill="none" stroke="#6E6860" stroke-width="5"/></g>
    <g id="panR" style="transform: translate(${dr[0]}px, ${dr[1]}px)">${chaine(1047, 362, 918, 668)}${chaine(1047, 362, 1040, 662)}${chaine(1047, 362, 1176, 668)}${plateau(1040, 668)}
      <path d="M948 596 Q946 664 1000 664 L1040 664 Q1068 664 1066 596 Z" fill="url(#terre)" stroke="#3A1A0E" stroke-width="3"/><ellipse cx="1007" cy="596" rx="59" ry="11" fill="#5A2A18" stroke="#3A1A0E" stroke-width="3"/>${lingots}</g>
    <g id="fleau" style="transform: rotate(${a0}deg)">
      <path d="M547 350 Q670 336 780 330 L806 330 Q916 336 1047 350 L1047 370 Q916 356 806 356 L780 356 Q670 356 547 370 Z" fill="url(#laiton)" stroke="#2A1A0E" stroke-width="4"/>
      <circle cx="547" cy="360" r="9" fill="#B08A3E" stroke="#4A3612" stroke-width="3"/><circle cx="1047" cy="360" r="9" fill="#B08A3E" stroke="#4A3612" stroke-width="3"/>
      <path d="M789 344 L793 256 L797 344 Z" fill="#2E2A26"/><circle cx="793" cy="344" r="13" fill="url(#laiton)" stroke="#4A3612" stroke-width="3"/></g>
  </svg>`; }
function balance() { E2.ang = 0; Object.assign(E2, { ph: 'mesure', cut: 5, pan: [], hint: 0, fb: null, solved: false, poured: false, cendre: false, trouve: false }); $('#genBox').dataset.lock = 1; renderBalance(); }
const tot = m => E2.pan.filter(x => x.m === m).reduce((t, x) => t + x.g, 0);
function renderBalance() {
  const s = E2; let h = '<h3>La balance du bronzier</h3>';
  if (s.cendre) {
    h += `<p class="desc">${s.trouve ? 'Sous la cendre, plié et intact : <b>le deuxième fragment</b> de la page de Léonie !' : 'La fibule est sortie du moule. Dans la cendre, quelque chose de clair dépasse… <b>Frotte la cendre du doigt.</b>'}</p>
      <div class="cendre" id="cendre"><div class="dessous">${fragSvg(2, true)}</div><canvas id="cendreCv" aria-label="La cendre du moule : frotte pour dégager ce qui est dessous"></canvas></div>
      ${s.trouve ? `<p class="desc" style="margin-top:8px">Cinto : « Il est presque midi ! Viens, on monte sur le rempart. »</p><div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e2end()">Midi, sur le rempart →</button></div>` : ''}`;
  } else if (s.ph === 'mesure') {
    h += `<p class="desc">Il faut des preuves, mais d’abord, Goban t’appelle à la forge : avant le départ, il coule une fibule pour la cape de Dano, son fils aîné. Pour faire du bronze, il mélange toujours <b>9 parts de cuivre</b> (orange) avec <b>1 part d’étain</b> (gris). Sur cette barre de <b>100 g</b>, déplace le trait pour montrer combien il faut de cuivre et combien d’étain.</p>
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
    ${s.solved ? `<p class="q2">Goban</p><p class="bub">« Neuf pour un, pile ! » La fibule sort du moule. Et dans la cendre…</p><div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="E2.cendre=true;keepScroll(renderBalance)">Fouiller la cendre du moule</button></div>` : btnRow('<button class="mbtn main" onclick="e2verse()">Verser dans le moule</button>', s, 'e2hint', 'Fais-le pour moi')}
    ${arch(s.solved ? 'Du bronze qui coule. Le plus beau des feux d’artifice, version gauloise.' : 'Une cloche, c’est plus d’étain. Une fibule, c’est 9 pour 1. Ne confonds pas, Goban est susceptible.')}`;
  }
  modal(h, 'wide');
  if (!s.cendre && s.ph !== 'mesure') balBouge(s.pan.reduce((a, x) => a + x.g, 0));
  if (s.cendre) { if (!s.trouve) cendre(); } else if (s.ph === 'mesure') barre(); else document.querySelectorAll('.lingots .ing').forEach(el => grab(el, t => { if (t.dataset.drop !== 'plateau' || E2.solved) return; E2.pan.push({ m: el.dataset.m, g: +el.dataset.g }); E2.fb = null; playSnd('lingot', .8); fx('pick'); keepScroll(renderBalance); }));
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
function e2end() { S.e2 = true; if (!C.objets.frag2) frag(2); note('Goban a coulé la fibule : 270 g de cuivre, 30 g d’étain. Dans la cendre du moule, le deuxième fragment.', true); delete $('#genBox').dataset.lock; closeModal(); sauver(); FLOW.MIDI(); }

/* la cendre du moule : on frotte du doigt, le fragment apparaît */
function cendre() { const cv = $('#cendreCv'), box = $('#cendre'); if (!cv || !box.clientWidth) return;
  const w = box.clientWidth, h = box.clientHeight; cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#5A524A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = 70 + Math.random() * 60; g.fillStyle = `rgb(${v},${v - 6},${v - 12})`; g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 7, 3 + Math.random() * 7); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; cv.style.touchAction = 'none'; let on = false, n = 0;
  const frot = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; g.beginPath(); g.arc(x, y, Math.max(18, w / 14), 0, 7); g.fill(); n++;
    if (n % 6 === 0) { if (n % 18 === 0) fx('scrape'); const d = g.getImageData(0, 0, w, h).data; let vide = 0; for (let k = 3; k < d.length; k += 64) if (d[k] === 0) vide++; if (vide / (d.length / 64) > .6) trouve(); } };
  cv.onpointerdown = e => { on = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} frot(e); }; cv.onpointermove = e => { if (on) frot(e); }; cv.onpointerup = cv.onpointercancel = () => { on = false; };
  cv.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') trouve(); }; cv.tabIndex = 0; }
function trouve() { if (E2.trouve) return; E2.trouve = true; frag(2); fx('unlock'); keepScroll(renderBalance); }

/* =====================================================================
   La nuit : des pas, une voix, trois mots gaulois. Puis le dictionnaire.
   ===================================================================== */
/* l'image du souvenir de la nuit : à brancher quand elle sera dessinée (img/R-NUIT.jpg) */
const NUIT_IMG = 'img/R-NUIT.jpg';
function nuit() {
  show('reader'); $('#where').textContent = 'LA NUIT DERNIÈRE · LE SOUVENIR DE CINTO'; $('#dots').innerHTML = ''; A.musicOverride = null; ambience('nuit'); music('mystere');
  $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden';
  clearTimeout(R.idle); $('#tapHint').classList.remove('show');
  const L = ['Cinto ferme les yeux et se souvient de la nuit dernière.', '« Je ne dormais pas. Tout était noir. »', '« Des pas, près du cellier… »', '« Quelqu’un chuchotait tout seul, pour ne pas oublier : »', '« … porte-la à la <i>tunna</i>… »', '« … sous le <i>cassanos</i>… »', '« … derrière les <i>ruscas</i>… »', '« Puis plus rien. Je n’ai pas vu son visage. »'];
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
   Énigme 4 : qui a pris l'amphore ? On place chacun sur le plan de l'oppidum,
   au bon moment de la nuit ; puis on lit le nom gratté en lettres grecques.
   ===================================================================== */
const WHO = ['Lucius', 'Dano', 'Matu'], TIMES4 = [['coucher', 'Au coucher du soleil'], ['minuit', 'À minuit'], ['aube', 'À l’aube']];
const PL4 = { gue: ['Le gué', 78, 262], cellier: ['Le cellier', 214, 96], atelier: ['L’atelier de Matu', 316, 176] };
const SOL4 = { Lucius: ['gue', 'coucher'], Dano: ['cellier', 'minuit'], Matu: ['atelier', 'aube'] };
const PORT4 = { Lucius: 'img/P-LUCIUS.jpg', Dano: 'img/P-DANO.jpg', Matu: 'img/P-MATU.jpg' };
const TEM4 = [['gardien', 'img/P-GARDIEN.jpg', 'Le gardien de la porte'], ['traces', 'img/I-GUE.jpg', 'Les traces du mulet'], ['matu', 'img/P-MATU.jpg', 'Matu, la tonnelière']];
const SKY4 = { coucher: ['#E8904A', .22, '☀'], minuit: ['#0E1A33', .36, '☾'], aube: ['#F2B8B0', .2, '☀'] };
const GRK = [['Α', 'A'], ['Β', 'B'], ['Γ', 'G'], ['Δ', 'D'], ['Ε', 'E'], ['Ι', 'I'], ['Κ', 'K'], ['Λ', 'L'], ['Μ', 'M'], ['Ν', 'N'], ['Ο', 'O'], ['Ρ', 'R'], ['Σ', 'S'], ['Τ', 'T']];
const NOM = ['Δ', 'Α', 'Ν', 'Ο'];
const E4 = { t: 'coucher', pos: {}, nom: [null, null, null, null], hint: 0, fb: null, solved: false };
function amphoreEnigme() { Object.assign(E4, { t: 'coucher', pos: {}, nom: [null, null, null, null], hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderAmph(); }
/* le plan de l'oppidum, dessiné à la main : parchemin, rempart de pierres et de poutres, maisons, chêne, rivière et gué */
function plan4svg(t) {
  const [tint, op] = SKY4[t], stars = t === 'minuit' ? [[30, 30], [70, 18], [120, 40], [360, 24], [385, 60], [300, 14], [160, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#FFF6D0"/>`).join('') + '<circle cx="372" cy="30" r="9" fill="#F6EBC4"/><circle cx="376" cy="27" r="8" fill="#26324F"/>' : '';
  const hut = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-10" y="-4" width="20" height="12" fill="#D9C39A" stroke="#5A3A1C" stroke-width="1"/><path d="M-14 -3 L0 -15 L14 -3 Z" fill="#C9A55A" stroke="#5A3A1C" stroke-width="1"/><path d="M-9 -6 L-4 -10 M3 -11 L8 -6" stroke="#8A6A32" stroke-width=".8"/><rect x="-2" y="2" width="4" height="6" fill="#5A3A1C"/></g>`;
  const posts = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2; return `<rect x="${245 + 146 * Math.cos(a) - 2.5}" y="${128 + 96 * Math.sin(a) - 2.5}" width="5" height="5" fill="#6B4A28"/>`; }).join('');
  return `<svg viewBox="0 0 400 300" id="plan4" role="img" aria-label="Plan de l’oppidum">
    <defs><pattern id="pierres" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#B9A586"/><path d="M0 5 H14 M7 0 V5 M3 5 V10 M11 5 V10" stroke="#7E6A4C" stroke-width="1"/></pattern>
      <clipPath id="rond"><circle r="15"/></clipPath><filter id="ombre"><feDropShadow dx="1" dy="2" stdDeviation="1.4" flood-opacity=".45"/></filter></defs>
    <image href="../moteur/img/parchment.jpg" x="0" y="0" width="400" height="300" preserveAspectRatio="xMidYMid slice"/>
    <path d="M0 248 C70 236 120 272 200 262 S330 240 400 256 V300 H0z" fill="#7FA6B9" stroke="#3E6276" stroke-width="1.5"/>
    <path d="M10 270 C60 262 100 284 160 278 M220 276 C280 268 330 262 390 272" stroke="#DCEAF0" stroke-width="1.2" fill="none" opacity=".8"/>
    ${[[62, 258], [72, 262], [82, 259], [92, 264], [70, 270], [86, 270]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.6" fill="#CFC3A8" stroke="#6E604A" stroke-width=".8"/>`).join('')}
    <path d="M118 196 C104 214 92 232 80 252" stroke="#8C6A3E" stroke-width="5" stroke-dasharray="2 5" stroke-linecap="round" fill="none"/>
    <ellipse cx="245" cy="128" rx="146" ry="96" fill="#D8C99E" opacity=".55"/>
    <ellipse cx="245" cy="128" rx="146" ry="96" fill="none" stroke="url(#pierres)" stroke-width="13"/>${posts}
    <g transform="translate(118 196) rotate(-40)"><rect x="-13" y="-10" width="26" height="20" fill="#6B4A28" stroke="#2A1A0E"/><path d="M-15 -10 L0 -22 L15 -10Z" fill="#C9A55A" stroke="#2A1A0E"/></g>
    ${hut(160, 110)}${hut(185, 160, .9)}${hut(250, 190, .9)}${hut(280, 70, .85)}${hut(150, 150, .8)}${hut(330, 110, .8)}
    <g transform="translate(214 96)"><rect x="-22" y="-10" width="44" height="22" fill="#CDB48A" stroke="#5A3A1C" stroke-width="1.4"/><path d="M-27 -9 L0 -28 L27 -9Z" fill="#B88F44" stroke="#5A3A1C" stroke-width="1.4"/><rect x="-5" y="2" width="10" height="10" fill="#3A2716"/><ellipse cx="-14" cy="5" rx="3" ry="5" fill="#C46A3C"/></g>
    <g transform="translate(316 176)"><circle cx="24" cy="-26" r="22" fill="#6F8F4A" stroke="#3F5A2A" stroke-width="1.4"/><circle cx="10" cy="-32" r="12" fill="#7FA052"/><rect x="21" y="-8" width="6" height="14" fill="#6B4A28"/>
      ${[[-16, 0], [-4, 4], [-22, 9]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="6" ry="7.5" fill="#A87A44" stroke="#5A3A1C"/><path d="M-6 -3 H6 M-6 3 H6" stroke="#5A3A1C"/></g>`).join('')}</g>
    <g transform="translate(366 250)" opacity=".75"><circle r="13" fill="none" stroke="#5A3A1C"/><path d="M0 -16 L3 0 L0 16 L-3 0Z" fill="#5A3A1C"/><text y="-19" text-anchor="middle" font-size="9" fill="#2A1A0E">N</text></g>
    <rect width="400" height="300" fill="${tint}" opacity="${op}" pointer-events="none"/>${stars}
    ${Object.entries(PL4).map(([k, [l, x, y]]) => `<g data-drop="lieu" data-l="${k}" class="lieu4"><rect x="${x - 50}" y="${y - 32}" width="100" height="64" rx="10" fill="#FFF" opacity="0"/><path d="M${x - 46} ${y + 22} h92 l-6 7 l6 7 h-92 l6 -7z" fill="#F4E8C8" stroke="#5A3A1C" stroke-width="1.2" filter="url(#ombre)"/><text x="${x}" y="${y + 33}" text-anchor="middle" font-size="12" fill="#2A1A0E">${l}</text></g>`).join('')}
  </svg>`;
}
function renderAmph() {
  const s = E4;
  const tok = WHO.map(w => { const p = s.pos[w]; if (!p) return ''; const [, x, y] = PL4[p[0]], k = WHO.indexOf(w), cx = x - 30 + k * 30, cy = y - 8;
    return `<g class="tok" transform="translate(${cx} ${cy})" filter="url(#ombre)"><circle r="17" fill="${p[1] === s.t ? '#8E2A21' : '#7A6444'}"/><image href="${PORT4[w]}" x="-15" y="-15" width="30" height="30" clip-path="url(#rond)"/><circle r="11" cx="13" cy="-13" fill="#22385A" stroke="#F3E9D2" stroke-width="1.2"/><text x="13" y="-9" text-anchor="middle" font-size="11" fill="#F3E9D2">${SKY4[p[1]][2]}</text></g>`; }).join('');
  modal(`<h3>Qui a pris l’amphore ?</h3><p class="desc">Tout le monde accuse Lucius, l’étranger. Un enquêteur, lui, ne croit que les preuves. Choisis un moment de la nuit, puis fais glisser chacun <b>là où les indices le placent</b> à ce moment-là.</p>
  <div class="fiches4">${TEM4.map(([k, im, who]) => `<div class="fiche4"><img src="${im}" alt=""><p><b>${who}</b>${IND3[k].replace(/^[^:]+ : /, '')}</p></div>`).join('')}</div>
  <div class="ciel4">${TIMES4.map(([k, l]) => `<button class="c-${k}${k === s.t ? ' on' : ''}" onclick="E4.t='${k}';E4.fb=null;fx('tap');keepScroll(renderAmph)"><span>${SKY4[k][2]}</span>${l}</button>`).join('')}</div>
  <div class="persos">${WHO.map(w => `<span class="perso" data-w="${w}"><img src="${PORT4[w]}" alt="">${w}</span>`).join('')}</div>
  <div class="plan">${plan4svg(s.t).replace('</svg>', tok + '</svg>')}</div>
  <p class="lbl">Le nom gratté sur l’amphore</p>
  <div class="grec"><div class="tesson"><div class="nom">${NOM.map((g, i) => `<span class="gl"><b>${g}</b><i data-drop="lettre" data-i="${i}">${s.nom[i] || ''}</i></span>`).join('')}</div></div>
  <div class="tablette">${GRK.map(([g, l]) => `<span class="pair"><b>${g}</b><span class="lat" data-l="${l}">${l}</span></span>`).join('')}</div></div>
  ${fb(s.fb)}
  ${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e4end()">Au grand feu du départ →</button></div>' : btnRow('<button class="mbtn main" onclick="e4check()">Vérifier</button>', s, 'e4hint', 'Fais-le pour moi')}
  ${arch(s.solved ? 'Ce n’était pas l’étranger. C’était Dano. Pauvre Cinto.' : 'Sur la tablette, chaque lettre grecque a sa jumelle latine. Fais glisser la bonne sous chaque lettre du nom.')}`, 'wide');
  document.querySelectorAll('.persos .perso').forEach(el => grab(el, t => { if (t.dataset.drop !== 'lieu') return; s.pos[el.dataset.w] = [t.dataset.l, s.t]; s.fb = null; fx('pick'); keepScroll(renderAmph); }));
  document.querySelectorAll('.tablette .lat').forEach(el => grab(el, t => { if (t.dataset.drop !== 'lettre') return; s.nom[+t.dataset.i] = el.dataset.l; s.fb = null; fx('pick'); keepScroll(renderAmph); }));
}
function e4check() { const s = E4, P = s.pos;
  if (P.Lucius && (P.Lucius[0] === 'cellier' || P.Lucius[1] === 'minuit')) s.fb = { t: 'Lucius en ville cette nuit ? Il serait passé à travers une porte fermée ?' };
  else if (WHO.some(w => !P[w])) s.fb = { t: 'Place chacun sur le plan : Lucius, Dano et Matu.' };
  else if (new Set(WHO.map(w => P[w][0])).size < 3 || new Set(WHO.map(w => P[w][1])).size < 3) s.fb = { t: 'Deux personnes au même endroit, ou au même moment ? Chacun n’était qu’à un endroit, à un moment.' };
  else if (!WHO.every(w => P[w][0] === SOL4[w][0] && P[w][1] === SOL4[w][1])) { const w = WHO.find(x => P[x][0] !== SOL4[x][0] || P[x][1] !== SOL4[x][1]); s.fb = { t: `${w} n’est pas à sa place. Relis les indices un par un : où, et à quel moment ?` }; }
  else if (s.nom.join('') !== 'DANO') s.fb = { t: s.nom.some(Boolean) ? 'Le nom n’est pas encore juste. Cherche chaque lettre grecque sur la tablette.' : 'Le nom gratté sur l’amphore n’est pas encore lu !' };
  else { s.solved = true; s.fb = { t: 'Lucius au gué au coucher du soleil, Matu à son atelier à l’aube… et Dano au cellier, à minuit. ΔΑΝΟ, c’est DANO.', ok: true }; fx('unlock'); return keepScroll(renderAmph); }
  fx('deny'); keepScroll(renderAmph); }
function e4hint() { const s = E4;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Commence par ce qui est sûr : Lucius sort au coucher du soleil et ses traces finissent au gué. Matu est à son atelier à l’aube.', 'Lis le nom lettre par lettre avec la tablette : Δ = D, Α = A…'][s.hint], ok: true }; s.hint++; return keepScroll(renderAmph); }
  WHO.forEach(w => { s.pos[w] = SOL4[w].slice(); }); s.nom = ['D', 'A', 'N', 'O']; e4check(); }
function e4end() { S.e4 = true; note('Qui a pris l’amphore ? Dano, au cellier, à minuit. Pas Lucius, l’étranger.', true); delete $('#genBox').dataset.lock; closeModal(); FLOW.FEU(); }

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
