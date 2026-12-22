'use strict';
/* Chapitre 2 immersif : les trois énigmes « à la main » (l'heure du serment, le billet de plomb, les témoins).
   Tout se joue en faisant glisser des objets ; un simple toucher sélectionne l'objet, un second toucher le pose. */

/* =====================================================================
   Énigme 1 : l'heure du serment. On pose le début, puis les bandes de durée
   bout à bout sur la réglette ; on règle enfin l'horloge de la mairie.
   ===================================================================== */
const BANDS = [
  { id: 'messe', lab: 'Messe', full: 'La messe', d: 70, col: '#9FB3C8' },
  { id: 'attente', lab: 'Attente', full: 'L\u2019attente après la messe', d: 15, col: '#CDB78E' },
  { id: 'marche', lab: 'Marche', full: 'La marche du cortège', d: 35, col: '#A9C08A' },
  { id: 'discours', lab: 'Discours', full: 'Le discours du maire', d: 15, col: '#D49A88' }];
const TRAY = ['marche', 'discours', 'messe', 'attente'];
const E1 = { ph: 'pin', pin: null, chain: [], t: 10 * 60, hint: 0, err: 0, fb: null, solved: false };
const hm = t => Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0');
const RX = m => 20 + (m - 570) * 2;            /* réglette : 9 h 30 → 12 h 30 */
function heure() { Object.assign(E1, { ph: 'pin', pin: null, chain: [], t: 10 * 60, hint: 0, err: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderHeure(); }
function chainEnd() { return E1.pin + E1.chain.reduce((s, id) => s + BANDS.find(b => b.id === id).d, 0); }
/* une petite étiquette de papier crème, bordée d'encre, comme celles de l'établi (« le caractère », « l'encre ») */
function tag(x, y, t, col, anchor) { const f = FZ(9.5), w = t.length * f * .5 + 8, x0 = anchor === 'middle' ? x - w / 2 : x - 1;
  return `<rect x="${x0}" y="${y - f}" width="${w}" height="${f + 4}" fill="#FBF4E2" stroke="#5A3A1C" stroke-width=".6"/><text x="${x0 + w / 2}" y="${y}" text-anchor="middle" font-size="${f}" fill="${col}">${t}</text>`; }
function regleSvg() {
  let g = `<svg id="regle" viewBox="0 0 400 112" class="regle" ${E1.ph === 'bands' ? 'data-drop="regle"' : ''} role="img" aria-label="Réglette des heures, de 9 h 30 à 12 h 30"><image href="img/E1-REGLE.jpg" x="-12" y="0" width="424" height="112" preserveAspectRatio="none"/><defs><filter id="papr" x="-5%" y="-30%" width="110%" height="170%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.8" result="d"/><feDropShadow dx=".8" dy="1.4" stdDeviation=".7" flood-color="#1A0E06" flood-opacity=".5"/></filter></defs><g font-family="IM Fell English" fill="#2A1A0E">`;
  for (let m = 570; m <= 750; m += 5) { const big = m % 60 === 0, mid = m % 15 === 0; g += `<line x1="${RX(m)}" y1="${big ? 22 : mid ? 28 : 32}" x2="${RX(m)}" y2="40" stroke="#5A3A1C" stroke-width="${big ? 1.6 : .8}"/>`; if (big) g += `<text x="${RX(m)}" y="17" text-anchor="middle" font-size="${FZ(13)}">${m / 60} h</text>`; else if (mid) g += `<text x="${RX(m)}" y="20" text-anchor="middle" font-size="${FZ(8)}" fill="#7A6444">${m % 60}</text>`; }
  g += `<line x1="20" y1="39" x2="380" y2="39" stroke="#5A3A1C" stroke-width="1.2"/>`;
  if (E1.pin !== null) {
    /* d'abord les traits rouges, puis les bandes de papier teinté à l'aquarelle, et enfin les étiquettes par-dessus tout */
    const done = E1.chain.length === BANDS.length, e = done ? chainEnd() : 0; let x = E1.pin, tags = '';
    g += `<line x1="${RX(E1.pin)}" y1="34" x2="${RX(E1.pin)}" y2="100" stroke="#8E2A21" stroke-width="1.8"/>`;
    if (done) g += `<line x1="${RX(e)}" y1="34" x2="${RX(e)}" y2="100" stroke="#8E2A21" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    E1.chain.forEach(id => { const b = BANDS.find(z => z.id === id), w = b.d * 2; g += `<rect x="${RX(x)}" y="52" width="${w}" height="26" fill="${b.col}" stroke="#5A3A1C" stroke-width=".7" filter="url(#papr)" class="bandIn"/>`;
      if (w > 52) g += `<text x="${RX(x) + w / 2}" y="69.5" text-anchor="middle" font-size="${FZ(11.5)}" font-style="italic" fill="#2A1A0E">${b.lab}</text>`; else tags += tag(RX(x) + w / 2, 91, b.lab, '#2A1A0E', 'middle'); x += b.d; });
    g += tags + tag(RX(E1.pin) + 3, 104, 'Rassemblement', '#8E2A21', 'start');
    if (done) g += tag(RX(e) + 3, 104, E1.solved ? 'Le serment !' : 'Le serment ?', '#8E2A21', 'start');
  }
  return g + '</g></svg>';
}
/* l'horloge de la mairie (cadran dessiné par Gemini, sans chiffres) : les chiffres sont posés droits, pour qu'un enfant les lise
   sans pencher la tête ; les aiguilles en fer forgé tournent autour du centre */
const HAND_H = 'M100 100 L96.5 96 L98 70 L95 64 L100 56 L105 64 L102 70 L103.5 96 Z', HAND_M = 'M100 104 L98 98 L99 52 L96 48 L100 40 L104 48 L101 52 L102 98 Z';
function clockSvg() {
  const h = Math.floor(E1.t / 60) % 12, m = E1.t % 60, ah = (h + m / 60) * 30, am = m * 6, P = Math.PI / 180;
  return `<svg id="clk" viewBox="0 0 200 200" aria-label="Horloge réglée sur ${hm(E1.t)}"><defs><clipPath id="clkc"><circle cx="100" cy="100" r="95"/></clipPath></defs><image href="img/E1-HORLOGE.jpg" x="0" y="0" width="200" height="200" clip-path="url(#clkc)"/>${[...Array(12)].map((_, i) => `<text x="${100 + 49 * Math.sin(i * 30 * P)}" y="${105 - 49 * Math.cos(i * 30 * P)}" text-anchor="middle" font-family="IM Fell English" font-size="14" fill="#1E1A16">${['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i]}</text>`).join('')}
  <path id="hh" d="${HAND_H}" fill="#1E1A16" transform="rotate(${ah} 100 100)" style="filter:drop-shadow(1px 1.5px .8px rgba(0,0,0,.35))"/><path id="mh" d="${HAND_M}" fill="#5A1A12" transform="rotate(${am} 100 100)" style="filter:drop-shadow(1px 1.5px .8px rgba(0,0,0,.35))"/><circle cx="100" cy="100" r="4" fill="#1E1A16"/><circle cx="100" cy="100" r="1.4" fill="#B08A3E"/></svg>`;
}
const AFFICHE = `<div class="affiche"><p class="af-orn">\u2766</p><p class="af-t">Fête de la Fédération</p><p class="af-s">de la ville de Mirebourg</p><p class="af-d">Mercredi 14 juillet 1790</p><hr>
  <p>Rassemblement des gardes nationales et des citoyens sur la place, à <b>9 heures trois quarts</b>.</p>
  <p>Messe à l\u2019église : <b>une heure et dix minutes</b>.</p>
  <p><b>Un quart d\u2019heure</b> après la messe, départ du cortège jusqu\u2019à l\u2019autel de la patrie : <b>trente-cinq minutes</b> de marche.</p>
  <p>Discours de M. le Maire : <b>un quart d\u2019heure</b>.</p>
  <p>Aussitôt après, le serment civique</p><p class="af-last">sur l\u2019autel de la patrie, à</p><p class="af-imp">De l\u2019imprimerie de J. Garnier, place de la Fontaine</p></div>`;
function renderHeure() {
  const s = E1;
  const tray = s.ph === 'bands' ? `<div class="tray">${TRAY.filter(id => !s.chain.includes(id)).map(id => { const b = BANDS.find(z => z.id === id); return `<div class="bandw"><div class="band" data-b="${id}" style="background:${b.col}" data-d="${b.d}"></div><span>${b.full} \u00B7 ${b.d === 70 ? '1 h 10' : b.d + ' min'}</span></div>`; }).join('')}</div>` : '';
  const clock = s.ph === 'clock' ? `<div class="clockwrap">${clockSvg()}<div class="clockbtn"><div class="big">${hm(s.t)}</div><div><button class="mbtn" onclick="e1move(-60)">\u2212 1 h</button><button class="mbtn" onclick="e1move(60)">+ 1 h</button></div><div><button class="mbtn" onclick="e1move(-5)">\u2212 5 min</button><button class="mbtn" onclick="e1move(5)">+ 5 min</button></div></div></div>` : '';
  const btns = s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e1end()">Aller à la fontaine à midi \u2192</button></div>'
    : `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${s.ph === 'clock' ? '<button class="mbtn main" onclick="e1check()">Vérifier</button>' : ''}<button class="mbtn" onclick="e1hint()">${s.hint < 2 ? 'Un indice' : 'Fais-le pour moi'}</button></div>`;
  const ar = s.solved ? 'Midi pile. Les révolutionnaires étaient ponctuels.' : s.ph === 'pin' ? 'Une affiche de chez Garnier ! Le coin est arraché, juste sur l\u2019heure du serment. Reconstruisons la journée.' : s.ph === 'bands' ? 'Une bande, une durée. Mises bout à bout, elles font la journée. Comme des wagons… qui n\u2019existent pas encore.' : 'Plus qu\u2019à régler l\u2019horloge. Je n\u2019ai jamais su lire l\u2019heure, moi. Je me fie au soleil.';
  const steps = `<p class="desc">Le coin de l\u2019heure est arraché. Reconstitue la journée de la fête pour retrouver l\u2019heure du serment.</p>` + etapes([
    ['Lis l\u2019affiche, puis <b>touche la réglette</b> à l\u2019heure du rassemblement.', s.pin !== null],
    ['Fais glisser chaque bande sur la réglette, <b>dans l\u2019ordre de l\u2019affiche</b> : elle se colle au bout de la précédente. Sa longueur, c\u2019est sa durée.', s.chain.length === BANDS.length],
    ['Regarde où finit la dernière bande. Règle l\u2019horloge sur cette heure (fais tourner la grande aiguille, ou utilise les boutons), puis <b>vérifie</b>.', s.solved]]);
  modal(`<h3>L\u2019heure du serment</h3>${AFFICHE}${steps}${regleSvg()}${tray}${clock}${fb(s.fb)}${btns}${arch(ar)}`, 'wide');
  bindHeure();
}
function bindHeure() {
  const svg = $('#regle'); if (!svg) return;
  if (E1.ph === 'pin') svg.onclick = e => { const p = svgPt(svg, e.clientX, e.clientY); e1pin(Math.round(((p.x - 20) / 2 + 570) / 5) * 5); };
  if (E1.ph === 'bands') { const k = svg.getBoundingClientRect().width / 400; document.querySelectorAll('.band').forEach(b => { b.style.width = (b.dataset.d * 2 * k) + 'px'; grab(b, () => e1band(b.dataset.b)); }); }
  if (E1.ph === 'clock') e1drag();
}
function e1pin(m) { if (E1.ph !== 'pin') return;
  if (m === 585) { E1.pin = 585; E1.ph = 'bands'; E1.err = 0; E1.hint = 0; E1.fb = { t: 'Oui : 9 heures trois quarts, c\u2019est 9 h 45. Le rassemblement commence là.', ok: true }; fx('pick'); }
  else { E1.err++; E1.fb = { t: `Tu as touché ${hm(m)}. ` + (E1.err > 1 ? 'Trois quarts d\u2019heure, c\u2019est 45 minutes : 9 heures trois quarts, c\u2019est donc 9 h 45.' : 'Relis la première ligne de l\u2019affiche : « 9 heures trois quarts ». Trois quarts d\u2019heure, combien de minutes ?') }; fx('deny'); }
  keepScroll(renderHeure); }
function e1band(id) { if (E1.ph !== 'bands') return; const want = BANDS[E1.chain.length];
  if (id === want.id) { E1.chain.push(id); E1.err = 0; E1.hint = 0; fx('pick'); E1.fb = null;
    if (E1.chain.length === BANDS.length) { E1.ph = 'clock'; E1.fb = { t: 'La journée est complète. Regarde où finit la dernière bande.', ok: true }; } }
  else { E1.err++; const b = BANDS.find(z => z.id === id), prev = E1.chain.length ? BANDS.find(z => z.id === E1.chain[E1.chain.length - 1]).full.toLowerCase() : 'le rassemblement';
    E1.fb = { t: E1.err > 1 ? `Pas encore ${b.full.toLowerCase()}. Sur l\u2019affiche, juste après ${prev}, il y a : ${want.full.toLowerCase()}.` : `Pas dans cet ordre. Relis l\u2019affiche : qu\u2019est-ce qui vient juste après ${prev} ?` }; fx('deny'); }
  keepScroll(renderHeure); }
function e1move(d) { if (E1.solved) return; E1.t = Math.min(14 * 60, Math.max(8 * 60, E1.t + d)); E1.fb = null; fx('wheel'); keepScroll(renderHeure); }
/* la grande aiguille suit le doigt : on lit l'angle du doigt, on le cale sur 5 minutes, et passer par XII change l'heure.
   Les aiguilles sont déplacées sur place (on ne redessine pas l'horloge sous le doigt, sinon le geste se perd sur iPhone et iPad). */
function e1hands() { const P = Math.PI / 180, h = Math.floor(E1.t / 60) % 12, m = E1.t % 60, ah = (h + m / 60) * 30, am = m * 6, hh = $('#hh'), mh = $('#mh');
  if (hh) hh.setAttribute('transform', `rotate(${ah} 100 100)`); if (mh) mh.setAttribute('transform', `rotate(${am} 100 100)`);
  const big = $('.clockbtn .big'); if (big) big.textContent = hm(E1.t); $('#clk').setAttribute('aria-label', 'Horloge réglée sur ' + hm(E1.t)); }
function e1drag() { const svg = $('#clk'); if (!svg || E1.solved) return; svg.style.touchAction = 'none'; let on = false;
  const ang = e => { const r = svg.getBoundingClientRect(); return (Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI + 360) % 360; };
  const turn = e => { const m = Math.round(ang(e) / 30) * 5 % 60; let d = m - E1.t % 60; if (d > 30) d -= 60; if (d < -30) d += 60;
    if (!d) return; const t = Math.min(14 * 60, Math.max(8 * 60, E1.t + d)); if (t === E1.t) return; E1.t = t; E1.fb = null; fx('wheel'); e1hands(); };
  svg.onpointerdown = e => { on = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); turn(e); };
  svg.onpointermove = e => { if (on) turn(e); };
  svg.onpointerup = svg.onpointercancel = () => { if (!on) return; on = false; const f = $('#genBox .fb'); if (f) f.remove(); }; }
function e1check() { if (E1.t === 12 * 60) { E1.solved = true; E1.fb = { t: '9 h 45 + 1 h 10 = 10 h 55 ; + 15 min = 11 h 10 ; + 35 min = 11 h 45 ; + 15 min = midi. Les cloches sonnent !', ok: true }; fx('unlock'); playSnd('cloches_midi', .8); }
  else { E1.fb = { t: `L\u2019horloge marque ${hm(E1.t)}. ` + (E1.t % 60 === 0 && E1.t !== 720 ? 'Les minutes sont justes : regarde la petite aiguille, celle des heures.' : 'Regarde sur la réglette où finit la dernière bande, le discours.') }; fx('deny'); }
  keepScroll(renderHeure); }
function e1hint() { const s = E1;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ({ pin: ['« Trois quarts » d\u2019heure, c\u2019est 45 minutes.', 'Touche le trait de 9 h 45 : trois traits après 9 h 30.'], bands: ['Lis l\u2019affiche ligne par ligne : chaque durée se pose au bout de la précédente.', `La bande suivante : ${BANDS[s.chain.length].full.toLowerCase()}.`], clock: ['La dernière bande finit sur un trait épais : une heure pile.', 'La journée finit à midi : les deux aiguilles sur XII.'] }[s.ph][s.hint]), ok: true }; s.hint++; }
  else if (s.ph === 'pin') return e1pin(585);
  else if (s.ph === 'bands') return e1band(BANDS[s.chain.length].id);
  else { s.t = 720; return e1check(); }
  keepScroll(renderHeure); }
function e1end() { S.e1 = true; gotObj('affiche', 'L\u2019affiche de la fête', true); note('Le serment avait lieu à midi, sur la place de la Fédération.', true); delete $('#genBox').dataset.lock; closeModal(); startSeq(SEQ.p2, () => goRoom('place1790', true), 'LA PLACE · MIDI'); }

/* =====================================================================
   Énigme 2 : le billet de plomb. Un caractère d'essai, la forme à réparer
   avec la casse et le miroir d'Archibald, puis l'encrage et le tirage.
   ===================================================================== */
const FORME = ['ce qui doit', 'flotter demain', 'dort déjà', 'loin d\u2019ici'];
const HOLES = { '0-3': 'q', '0-7': 'd', '2-0': 'd', '2-6': 'é', '2-8': 'à' };
const CASSE = ['é', 'b', 'o', 'q', 'à', 'd', 'e', 'p', 'è', 'a'];
const E2 = { st: 'essai', inkS: false, printed: false, fill: {}, inked: false, cov: {}, sheet: false, pulled: false, ok: false, hint: 0, fb: null, solved: false, tries: 0 };
function plomb() { Object.assign(E2, { st: 'essai', inkS: false, printed: false, fill: {}, inked: false, cov: {}, sheet: false, pulled: false, ok: false, hint: 0, fb: null, solved: false, tries: 0 }); $('#genBox').dataset.lock = 1; renderPlomb(); }
function formeHtml(mode) {
  return `<div class="forme ${mode}">${FORME.map((l, r) => `<div class="fl">${[...l].map((ch, i) => { const k = r + '-' + i;
    if (HOLES[k]) { const f = E2.fill[k]; return f ? `<span class="so fill${E2.cov[k] ? ' ink' : ''}" data-k="${k}" data-ch="${f}" ${mode === 'edit' ? 'data-drop="hole"' : ''}>${f}</span>` : `<span class="so hole" data-k="${k}" ${mode === 'edit' ? 'data-drop="hole"' : ''}></span>`; }
    return ch === ' ' ? '<span class="so sp"></span>' : `<span class="so${E2.cov[k] ? ' ink' : ''}" data-k="${k}" data-ch="${ch}">${ch}</span>`; }).join('')}</div>`).join('')}</div>`;
}
function printedHtml() {
  return `<div class="epreuve e2p">${FORME.map((l, r) => [...l].map((ch, i) => { const k = r + '-' + i; if (!HOLES[k]) return ch; const f = E2.fill[k]; return f === HOLES[k] ? ch : `<span class="coq">${f || '\u00A0'}</span>`; }).join('')).join(' ')}</div>`;
}
/* la feuille imprimée : elle sort de la presse et s'affiche en grand, encre un peu inégale des plombs */
function tirageHtml() {
  let n = 0; const enc = c => c === ' ' ? ' ' : `<i style="opacity:${(0.78 + ((n++ * 37) % 23) / 100).toFixed(2)};--dy:${(((n * 53) % 5) - 2) * 0.35}px">${c}</i>`;
  return `<div class="tirage" role="img" aria-label="La feuille imprimée : ${FORME.join(' ')}"><div class="tir-in">${FORME.map(l => `<p>${[...l].map(enc).join('')}</p>`).join('')}<span class="tir-filet"></span></div></div>`;
}
/* la marche à suivre, en étapes numérotées ; une étape faite est cochée */
const etapes = l => { const c = l.findIndex(([, f]) => !f); return `<ol class="etapes">${l.map(([t, f], i) => `<li${f ? ' class="fait"' : i === c ? ' class="cur"' : ''}>${t}</li>`).join('')}</ol>`; };
function renderPlomb() {
  const s = E2; let h = '<h3>Le billet de plomb</h3>', ar = '';
  if (s.st === 'essai') {
    h += `<p class="desc">Garnier te tend un caractère de plomb : « Une lettre, c\u2019est un petit bloc de plomb. Encre-le, puis presse-le sur le papier. »</p>
    ${etapes([['Fais glisser le caractère sur l\u2019encre.', s.inkS], ['Puis fais-le glisser sur la feuille.', s.printed], ['Compare la lettre du plomb et la lettre imprimée.', s.printed]])}
    <div class="essai illu"><div class="sortw"><div id="sortE" class="sortbig${s.inkS ? ' ink' : ''}"><span>d</span></div><small>le caractère</small></div><div class="encrier" data-drop="encre"><i></i><small>l\u2019encre</small></div><div class="papier" data-drop="papier">${s.printed ? '<b class="imp">d</b>' : ''}</div></div>`;
    h += fb(s.fb);
    if (s.printed) h += `<p class="q2">Maître Garnier</p><p class="bub">« Tu vois ? Sur le plomb, on dirait un <b>b</b>. Sur le papier, c\u2019est un <b>d</b>. Le plomb, c\u2019est la lettre vue dans un miroir. »</p><div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="E2.st='forme';E2.fb=null;renderPlomb()">Au marbre, voir le billet \u2192</button></div>`;
    ar = s.printed ? 'À l\u2019envers sur le plomb, à l\u2019endroit sur le papier. Comme mes plumes dans une flaque.' : 'Un plomb, de l\u2019encre, une feuille. Garnier dit que c\u2019est simple. Garnier dit beaucoup de choses.';
  } else if (s.st === 'forme') {
    const n = Object.keys(s.fill).length;
    h += `<p class="desc">Le billet de L\u2019Ombre, composé par Garnier. Mais l\u2019apprenti a renversé la casse : <b>cinq caractères manquent</b>. Garnier l\u2019a composé sans en comprendre le sens.</p>
    ${etapes([['Pose le <b>miroir d\u2019Archibald</b> sur un plomb de la casse : il montre la lettre que ce plomb imprimera.', false], ['Fais glisser le bon plomb dans une case vide du billet (encadrée en or).', n >= 5], ['Quand les cinq cases sont remplies, encre et tire l\u2019épreuve.', false]])}
    <div class="atel2 illu" id="atel2">${formeHtml('edit')}<p class="lbl">La casse</p><div class="casse">${CASSE.map(c => `<span class="cas"><span class="so mv" data-ch="${c}"><b>${c}</b></span></span>`).join('')}</div><div id="miroir" class="miroir" aria-label="Le miroir d\u2019Archibald"><span></span></div></div>`;
    h += fb(s.fb) + `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="mbtn main" ${n < 5 ? 'disabled' : ''} onclick="E2.st='presse';E2.fb=null;renderPlomb()">Encrer et tirer l\u2019épreuve \u2192</button><button class="mbtn" onclick="e2hint()">${s.hint < 2 ? 'Un indice' : 'Fais-le pour moi'}</button></div>`;
    ar = n ? 'Touche un plomb posé pour le remettre dans la casse. Et mon miroir, prends-en soin : sept ans de malheur.' : 'Attention : dans la casse, toutes les lettres sont à l\u2019envers, comme dans un miroir. Un plomb qui a l\u2019air à l\u2019endroit… ne l\u2019est peut-être pas\u00a0! Pose mon miroir de poche dessus pour vérifier.';
  } else {
    const cells = Object.keys(s.cov).length, tot = document.querySelectorAll ? FORME.join('').replace(/ /g, '').length : 1;
    const desc = s.pulled && s.ok ? 'Garnier soulève la feuille de la presse. L\u2019encre est encore fraîche.' : !s.inked ? 'Frotte la balle d\u2019encre sur toute la forme : chaque plomb doit être noirci.' : !s.sheet ? 'La forme est encrée. Pose une feuille dessus.' : !s.pulled ? 'Tire le barreau de la presse vers toi, d\u2019un coup franc !' : '';
    h += s.pulled && s.ok ? `<p class="desc">${desc}</p>` : etapes([['Frotte la balle d\u2019encre sur toute la forme : chaque plomb doit être noirci.', s.inked], ['Pose une feuille dessus.', s.sheet || s.pulled], ['Tire le barreau de la presse vers toi, d\u2019un coup franc !', s.pulled]]);
    /* la presse dessinée (Gemini), vue de dessus : la forme posée dans le châssis, le barreau à droite */
    h += `<div class="presse2 illu${s.pulled ? ' done tire' : ''}${s.pulled && s.ok ? ' fini' : ''}" id="presse2"><img class="pfond" src="img/E2-PRESSE-${s.pulled ? 'tire' : 'repos'}.jpg" alt="La presse de Garnier, vue de dessus">
      <div class="pchase">${formeHtml('print')}${s.sheet && !s.pulled ? '<div class="feuille"></div>' : ''}</div><img class="pbar" src="img/E2-PRESSE-barreau.png" alt="">${!s.inked ? '<div id="balle" class="balle" aria-label="La balle d\u2019encre"></div>' : ''}
      <div id="levier" class="levier2${s.inked && s.sheet && !s.pulled ? ' on' : ''}" role="button" tabindex="0" aria-label="Le barreau de la presse : tire-le vers toi">${s.inked && s.sheet && !s.pulled ? '<span>Tire&nbsp;!</span>' : ''}</div></div>`;
    if (!s.inked) h += `<p class="lbl" style="text-align:center">${Math.round(100 * cells / tot)} % encré</p>`;
    if (s.inked && !s.sheet) h += `<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="E2.sheet=true;fx('scrape');renderPlomb()">Poser la feuille</button></div>`;
    if (s.pulled) { h += (s.ok ? tirageHtml() : printedHtml()) + fb(s.fb);
      h += s.ok ? `<p class="q2">Rose, à voix haute</p><p class="bub">« Ce qui doit flotter demain… dort déjà loin d\u2019ici. »</p><div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e2end()">Ce qui doit flotter demain\u2026 \u2192</button></div>`
        : `<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="E2.st='forme';E2.pulled=false;E2.sheet=false;E2.fb=null;renderPlomb()">Corriger la forme</button></div>`; }
    ar = s.pulled ? (s.ok ? 'Ce qui doit flotter demain\u2026 La bannière !' : 'Des coquilles ! C\u2019est le nom des fautes, chez les imprimeurs. Rien à voir avec les escargots.') : 'La balle d\u2019encre est en cuir, bourrée de laine. Garnier dit que ça sent bon. Garnier a des goûts bizarres.';
  }
  modal(h + arch(ar), 'wide');
  bindPlomb();
}
function bindPlomb() {
  const s = E2, fo = $('.forme');
  if (fo) { const wmax = fo.parentElement.clientWidth - (s.st === 'presse' ? 10 : 24); fo.style.setProperty('--cw', Math.max(14, Math.min(30, Math.floor(wmax / 16.8))) + 'px'); }
  /* la forme dans la galée dessinée : les plombs prennent toute la place de la galée, sans déborder */
  if (fo && s.st === 'forme') { const st = getComputedStyle(fo), iw = fo.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight), ih = fo.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
    fo.style.setProperty('--cw', Math.max(12, Math.min(34, Math.floor(Math.min(iw / 14.6, (ih - 8) / 4 / 1.35)))) + 'px'); }
  /* dans le châssis de la presse dessinée, la forme est mise à l'échelle pour tenir entière */
  if (fo && s.st === 'presse') { const ch = fo.parentElement; fo.style.transform = ''; const k = Math.min(1, (ch.clientWidth - 6) / fo.offsetWidth, (ch.clientHeight - 6) / fo.offsetHeight); if (k < 1) fo.style.transform = `scale(${k.toFixed(3)})`; }
  if (s.st === 'essai') grab($('#sortE'), t => {
    if (t.dataset.drop === 'encre') { s.inkS = true; s.fb = null; fx('scrape'); }
    else if (!s.inkS) { s.fb = { t: 'Rien ne s\u2019imprime : sans encre, le plomb ne laisse aucune trace. Passe d\u2019abord par l\u2019encre.' }; fx('deny'); }
    else { s.printed = true; s.fb = null; fx('pick'); playSnd('plomb_pose', .8); }
    keepScroll(renderPlomb); });
  if (s.st === 'forme') {
    document.querySelectorAll('.casse .so').forEach(el => { el._drop = t => { if (t.dataset.drop !== 'hole') return; s.fill[t.dataset.k] = el.dataset.ch; s.fb = null; fx('pick'); playSnd('plomb_pose', .7); keepScroll(renderPlomb); }; grab(el, el._drop); });
    document.querySelectorAll('.forme .fill').forEach(el => { el.onclick = () => { if (DRG.sel) return; delete s.fill[el.dataset.k]; fx('tap'); keepScroll(renderPlomb); }; });
    miroir();
  }
  if (s.st === 'presse') { balle(); levier(); }
}
/* le miroir : il montre, à l'endroit, la lettre du plomb qu'il survole */
function miroir() {
  const m = $('#miroir'), box = $('#atel2'); if (!m || !box) return;
  const show = () => { const r = m.getBoundingClientRect(); m.style.visibility = 'hidden'; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); m.style.visibility = '';
    const so = e && e.closest('.so[data-ch]'); m.querySelector('span').textContent = so ? so.dataset.ch : ''; m.classList.toggle('on', !!so); };
  if (E2.mx !== undefined) { m.style.left = E2.mx + 'px'; m.style.top = E2.my + 'px'; show(); }
  m.style.touchAction = 'none';
  m.onpointerdown = e => { e.preventDefault(); m.setPointerCapture(e.pointerId); const b = box.getBoundingClientRect(), r = m.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    m.onpointermove = ev => { E2.mx = Math.max(-20, Math.min(b.width - 40, ev.clientX - b.left - dx)); E2.my = Math.max(-20, Math.min(b.height - 40, ev.clientY - b.top - dy)); m.style.left = E2.mx + 'px'; m.style.top = E2.my + 'px'; show(); };
    m.onpointerup = m.onpointercancel = ev => { m.onpointermove = null;
      /* un simple toucher sur le miroir prend le plomb qui est dessous */
      if (ev.type === 'pointerup' && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) { m.style.visibility = 'hidden'; const u = document.elementFromPoint(ev.clientX, ev.clientY); m.style.visibility = '';
        const so = u && u.closest('.casse .so'); if (so) { unselect(); DRG.sel = { el: so, onDrop: so._drop }; so.classList.add('sel'); DRG.just = true; setTimeout(() => { DRG.just = false; }, 0); fx('tap'); } } }; };
}
/* la balle d'encre : on la frotte sur la forme */
function balle() {
  const b = $('#balle'), box = $('#presse2'); if (!b || !box) return;
  const cells = [...box.querySelectorAll('.so[data-k]')], tot = cells.length;
  b.style.touchAction = 'none';
  b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); const B = box.getBoundingClientRect(), r = b.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; let n = 0;
    b.onpointermove = ev => { const x = ev.clientX - B.left - dx, y = ev.clientY - B.top - dy; b.style.left = x + 'px'; b.style.top = y + 'px';
      const cx = ev.clientX - dx + r.width / 2, cy = ev.clientY - dy + r.height / 2, rad = r.width * .9;
      cells.forEach(c => { if (E2.cov[c.dataset.k]) return; const q = c.getBoundingClientRect(); if (Math.hypot(q.left + q.width / 2 - cx, q.top + q.height / 2 - cy) < rad) { E2.cov[c.dataset.k] = 1; c.classList.add('ink'); } });
      const k = Object.keys(E2.cov).length; const lbl = box.nextElementSibling; if (lbl && lbl.classList.contains('lbl')) lbl.textContent = Math.round(100 * k / tot) + ' % encré';
      if (++n % 6 === 0) playSnd('encrage', .5);
      if (k >= tot * .8 && !E2.inked) { E2.inked = true; cells.forEach(c => { E2.cov[c.dataset.k] = 1; }); fx('unlock'); setTimeout(() => keepScroll(renderPlomb), 250); } };
    b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; }; };
}
/* le barreau de la presse : on le tire vers soi */
function levier() {
  ['tire.jpg', 'barreau.png'].forEach(f => { new Image().src = 'img/E2-PRESSE-' + f; });
  const L = $('#levier'); if (!L || !L.classList.contains('on')) return;
  L.style.touchAction = 'none'; let y0 = null;
  const go = () => { L.classList.remove('on'); L.innerHTML = ''; const box = $('#presse2'); if (box) { const im = box.querySelector('.pfond'); if (im) im.src = 'img/E2-PRESSE-tire.jpg'; box.classList.add('secoue', 'tire'); } setTimeout(tirer, 380); };
  L.onpointerdown = e => { e.preventDefault(); try { L.setPointerCapture(e.pointerId); } catch (_) {} y0 = e.clientY; };
  L.onpointermove = e => { if (y0 !== null && e.clientY - y0 > 40) { y0 = null; go(); } };
  L.onpointerup = L.onpointercancel = () => { if (y0 !== null) { y0 = null; go(); } };
  L.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
}
function tirer() {
  const s = E2; s.tries++; playSnd('tirage');
  const bad = Object.keys(HOLES).filter(k => s.fill[k] !== HOLES[k]);
  s.ok = !bad.length; s.pulled = true;
  if (s.ok) { s.solved = true; s.fb = { t: 'L\u2019épreuve est parfaite : le billet s\u2019imprime à l\u2019endroit.', ok: true }; setTimeout(() => fx('unlock'), 700); }
  else { const f = s.fill[bad[0]], want = HOLES[bad[0]];
    s.fb = { t: `${bad.length} coquille${bad.length > 1 ? 's' : ''} sur l\u2019épreuve, entourée${bad.length > 1 ? 's' : ''} en rouge. ` + (f === 'b' && want === 'd' ? 'Le plomb que tu as pris imprime un b. Lequel imprime un d ?' : f === 'p' && want === 'q' ? 'Ce plomb imprime un p. Lequel imprime un q ?' : f === 'è' || f === 'é' ? 'Regarde le sens de l\u2019accent : dans un miroir, il penche de l\u2019autre côté.' : 'Passe le miroir d\u2019Archibald sur les plombs de la casse avant de choisir.') }; setTimeout(() => fx('deny'), 700); }
  setTimeout(() => keepScroll(renderPlomb), 650);
}
function e2hint() { const s = E2;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Le plomb, c\u2019est la lettre dans un miroir. Passe le miroir d\u2019Archibald sur la casse : il montre ce que chaque plomb imprimera.', 'Pour imprimer un d, prends le plomb qui ressemble à un b ; pour un q, celui qui ressemble à un p. Et l\u2019accent penche de l\u2019autre côté !'][s.hint], ok: true }; s.hint++; }
  else { Object.assign(s.fill, HOLES); s.fb = { t: 'Les cinq plombs sont en place : q, d, d, é, à. Tire l\u2019épreuve pour vérifier.', ok: true }; fx('pick'); }
  keepScroll(renderPlomb); }
function e2end() { S.e2 = true; gotObj('plomb', 'Le billet de plomb'); note(`Le billet de plomb : « ${BILLET2} ». La bannière !`, true); delete $('#genBox').dataset.lock; closeModal(); sauver(); FLOW.FINJOUR(); }

/* =====================================================================
   Énigme 3 : les témoins. Chaque déposition va sur la frise, à son heure,
   ou dans la rumeur ; puis on touche, sur la frise, ce qui cloche.
   ===================================================================== */
const PV2 = [
  { id: 'gr', who: 'Le greffier', whoL: 'le greffier', img: 'E-GREFFIER.jpg', text: 'À 15 h 30, j\u2019ai rangé la bannière dans le coffre. Je l\u2019ai vue de mes yeux.', ans: 'fait', t0: 15.5, t1: 15.5, lane: 'Le coffre', about: 'de la bannière dans le coffre', when: 'à 15 h 30', lab: 'bannière là' },
  { id: 'co', who: 'Le cordonnier', whoL: 'le cordonnier', img: 'E-CORDONNIER.jpg', text: 'Baptiste servait le seigneur. Il est forcément contre la fête : c\u2019est lui !', ans: 'opi' },
  { id: 'pa', who: 'Le palefrenier', whoL: 'le palefrenier', img: 'E-PALEFRENIER.jpg', text: 'De 15 h à 17 h, Baptiste a pansé les chevaux avec moi, à l\u2019écurie, au bout de la ville.', ans: 'fait', t0: 15, t1: 17, lane: 'Baptiste', about: 'de Baptiste', when: 'de 15 h à 17 h', lab: 'à l\u2019écurie' },
  { id: 'ma', who: 'Le maire', whoL: 'le maire', img: 'E-MAIRE.jpg', text: 'À 18 h, j\u2019ai ouvert le coffre : il était vide.', ans: 'fait', t0: 18, t1: 18, lane: 'Le coffre', about: 'du coffre', when: 'à 18 h', lab: 'coffre vide' },
  { id: 'ro', who: 'Rose', whoL: 'Rose', img: 'E-ROSE-P.jpg', text: 'De 17 h à 18 h, Baptiste a porté les affiches avec mon père. Je l\u2019ai vu tout le temps.', ans: 'fait', t0: 17, t1: 18, lane: 'Baptiste', about: 'de Baptiste', when: 'de 17 h à 18 h', lab: 'avec Garnier' },
  { id: 're', who: 'La fille du relais', whoL: 'la fille du relais', img: 'E-RELAIS.jpg', text: 'À 15 h 45, j\u2019ai vu Mme Lambert sortir de la mairie avec un long paquet. Le coche est parti à 16 h.', ans: 'fait', t0: 15.75, t1: 15.75, lane: 'Mme Lambert', about: 'de Mme Lambert', when: 'à 15 h 45', lab: 'long paquet' },
  { id: 'fo', who: 'Un homme de la foule', whoL: 'l\u2019homme de la foule', img: 'E-FOULE.jpg', text: 'Le valet du seigneur ! Tout le monde le dit : c\u2019est lui, c\u2019est sûr !', ans: 'opi' }
];
const LANES = ['Le coffre', 'Baptiste', 'Mme Lambert'];
const FX = t => 84 + (t - 15) * 100, LY = i => 48 + i * 38;
const E3 = { i: 0, placed: [], rum: [], phase: 1, fb: null, hint: 0, err: 0 };
const FZ = n => (window.innerWidth < 600 || window.innerHeight < 500 ? Math.round(n * 1.32 * 10) / 10 : n);
/* la frise est écrite à l'encre dans le registre du greffier (dessin Gemini) : le pli central du registre est en x = 200 */
const GUT = 200, VIGN = { 'Le coffre': 'E3-V-COFFRE.jpg', 'Baptiste': 'E3-V-BAPTISTE.jpg', 'Mme Lambert': 'E3-V-LAMBERT.jpg' };
function drawFrise(ids, o = {}) {
  /* sur téléphone, la frise est petite : on grossit tous ses textes (même dessin, mêmes zones à toucher) */
  const H = o.drop ? 168 : 166;
  let g = `<svg viewBox="0 0 400 ${H}" class="frise${o.drop ? ' fdrop' : ''}" ${o.drop ? 'data-drop="frise"' : ''} role="img" aria-label="Frise de 15 h à 18 h"><defs>
    <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="4" stroke="#6B4A2A" stroke-width="1" stroke-opacity=".5"/></pattern>
    <filter id="rough" x="-2%" y="-20%" width="104%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
    <radialGradient id="waxR" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#D0473A"/><stop offset=".6" stop-color="#9E2318"/><stop offset="1" stop-color="#6A140D"/></radialGradient>
    <radialGradient id="waxB" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#8A6A4A"/><stop offset=".6" stop-color="#5A3A22"/><stop offset="1" stop-color="#3A2414"/></radialGradient>
    <clipPath id="pli"><rect x="-60" y="-20" width="${GUT - 3.5 + 60}" height="220"/><rect x="${GUT + 3.5}" y="-20" width="260" height="220"/></clipPath>
    <clipPath id="vc"><circle cx="0" cy="0" r="13"/></clipPath>
    <linearGradient id="gut" x1="0" x2="1"><stop offset="0" stop-color="#5A3C1E" stop-opacity="0"/><stop offset=".5" stop-color="#3C2310" stop-opacity=".32"/><stop offset="1" stop-color="#5A3C1E" stop-opacity="0"/></linearGradient>
  </defs><g font-family="IM Fell English" font-size="${FZ(12)}" fill="#3B2414"${o.flat ? '' : ' clip-path="url(#pli)"'}>`;
  if (o.drop) for (let t = 15; t <= 18; t += .25) g += `<line x1="${FX(t)}" y1="24" x2="${FX(t)}" y2="146" stroke="#B79F78" stroke-opacity=".45" stroke-width=".6"/>`;
  [15, 16, 17, 18].forEach(t => { g += `<line x1="${FX(t)}" y1="20" x2="${FX(t)}" y2="146" stroke="#6B4A2A" stroke-opacity=".55" stroke-dasharray="2 3"/><text x="${FX(t)}" y="14" text-anchor="middle">${t} h</text>`; });
  if (o.drop) [15.25, 15.5, 15.75, 16.25, 16.5, 16.75, 17.25, 17.5, 17.75].forEach(t => { g += `<text x="${FX(t)}" y="15" text-anchor="middle" font-size="${FZ(8.5)}" fill="#7A6444">${Math.round((t % 1) * 60)}</text>`; });
  /* la zone rouge : un lavis ; sa légende sur la page de droite, en deux lignes, jamais dans le pli */
  if (o.zone) g += `<rect x="${FX(15.5)}" y="22" width="${FX(18) - FX(15.5)}" height="124" fill="rgba(160,30,20,.12)"/><text x="300" y="${H - 15}" text-anchor="middle" font-size="${FZ(9.5)}" fill="#8E2A21" font-style="italic">la bannière disparaît</text><text x="300" y="${H - 4}" text-anchor="middle" font-size="${FZ(9.5)}" fill="#8E2A21" font-style="italic">entre 15 h 30 et 18 h</text>`;
  LANES.forEach((l, i) => { const y = LY(i); g += `<line x1="${FX(15)}" y1="${y}" x2="${FX(18)}" y2="${y}" stroke="#7A5A36" stroke-width="1.2"/><text x="33" y="${y + 3.5}" font-size="${FZ(9.2)}">${l}</text>`; });
  PV2.filter(c => ids.includes(c.id) && c.lane).forEach(c => { const y = LY(LANES.indexOf(c.lane)), hit = o.hits ? ` data-hit="${c.id}" class="hit"` : '';
    if (c.t1 > c.t0) { const x0 = FX(c.t0), x1 = FX(c.t1);
      /* le mot de la bande ne tombe jamais dans le pli : on le met sur la plus grande des deux moitiés */
      let tx = (x0 + x1) / 2; if (x0 < GUT && x1 > GUT && Math.abs(tx - GUT) < 30) tx = GUT - x0 > x1 - GUT ? (x0 + GUT) / 2 : (GUT + x1) / 2;
      g += `<g${hit}><rect x="${x0}" y="${y - 8}" width="${x1 - x0}" height="16" rx="2" fill="url(#hatch)" stroke="#4A2E18" stroke-width="1.1" filter="url(#rough)"/><text x="${tx}" y="${y + 4}" text-anchor="middle" fill="#2E1A0C" font-style="italic" paint-order="stroke" stroke="#F1E6CC" stroke-width="3" font-size="${FZ(10)}">${c.lab}</text></g>`; }
    else g += `<g${hit}><circle cx="${FX(c.t0)}" cy="${y}" r="${o.hits ? 10 : 8.5}" fill="url(#${c.lane === 'Mme Lambert' ? 'waxR' : 'waxB'})" style="filter:drop-shadow(0 1px 1.5px rgba(40,15,5,.5))"/><text x="${FX(c.t0)}" y="${y + 21}" text-anchor="${c.t0 >= 18 ? 'end' : 'middle'}" font-size="${FZ(10)}">${c.lab}</text>${o.hits ? `<rect x="${FX(c.t0) - 22}" y="${y - 16}" width="44" height="40" fill="transparent"/>` : ''}</g>`; });
  g += '</g>';
  /* les vignettes au début de chaque ligne, puis l'ombre du pli, par-dessus l'encre */
  LANES.forEach((l, i) => { g += `<g transform="translate(15 ${LY(i)})"><circle r="14.5" fill="#EADFC2" stroke="#6B4A2A" stroke-width="1.2"/><image href="img/${VIGN[l]}" x="-13" y="-13" width="26" height="26" clip-path="url(#vc)"/></g>`; });
  return g + (o.flat ? '' : `<rect x="${GUT - 12}" y="0" width="24" height="${H}" fill="url(#gut)" pointer-events="none"/>`) + '</svg>';
}
/* le registre ouvert : la frise sur ses pages, la rumeur sur le papier froissé, et, à la fin, la minute du greffier */
function regHtml(svg, o = {}) {
  const rum = o.drop ? `<div class="rumeur" data-drop="rumeur"><b>La rumeur</b>${E3.rum.map(id => `<i>${PV2.find(z => z.id === id).who}</i>`).join('')}</div>`
    : `<div class="rumeur"><b>La rumeur</b>${E3.rum.map(id => `<i>${PV2.find(z => z.id === id).who}</i>`).join('')}</div>`;
  return `<div class="reg">${svg}${rum}${o.minute ? `<div class="minute"><b>Minute du greffier</b><br>${o.minute}</div>` : ''}</div>`;
}
function friseSvg() { return drawFrise(PV2.map(c => c.id), { zone: true, flat: true }); }
function openTem() { Object.assign(E3, { i: 0, placed: [], rum: [], phase: 1, fb: null, hint: 0, err: 0, q: null, qa: null }); C.pv = []; renderTem(); $('#genBox').dataset.lock = 1; }
function renderTem() {
  const s = E3, c = PV2[s.i]; let h = '<h3>Les témoins</h3>';
  if (s.phase === 1) {
    h += `<p class="desc">Le maire : « Que chaque témoin vienne dire ce qu\u2019il a VU. Pas ce qu\u2019il croit ! » Fais glisser chaque déposition : <b>sur la frise</b>, à la bonne ligne et à la bonne heure, si c\u2019est un fait ; <b>dans la rumeur</b>, si c\u2019est une opinion.</p>`;
    /* téléphone à l'horizontale : le registre et le témoin côte à côte, pour glisser sans faire défiler */
    h += `<div class="e3row">${regHtml(drawFrise(s.placed, { drop: true }), { drop: true })}<div class="e3side"><p class="lbl">Témoin ${s.i + 1} sur ${PV2.length}</p><div class="wit"><img src="img/${c.img}" alt=""><div id="dep" class="dep"><small>${c.who}</small>« ${c.text} »</div></div></div></div>`;
    h += fb(s.fb) + `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="mbtn" onclick="e3hint()">${s.hint < 2 ? 'Un indice' : 'Place-le pour moi'}</button></div>`;
    h += arch(s.i === 0 ? 'Toute la ville accuse Baptiste. Un bon enquêteur, lui, trie : ce qu\u2019on a VU, et ce qu\u2019on PENSE.' : s.rum.length && s.rum[s.rum.length - 1] === PV2[s.i - 1].id ? 'Une rumeur de plus. Ça fait du bruit, mais ça ne prouve rien.' : 'Un fait de plus sur la frise. Elle se remplit.');
  } else if (s.phase === 2 && s.q !== 'non') {
    /* d'abord la question, avec une vraie réponse ; ensuite seulement, on cherche sur la frise */
    h += `<p class="desc">Tous les faits sont en place. La zone rouge : le moment où la bannière a pu disparaître.</p>${regHtml(drawFrise(s.placed, { zone: true }))}`;
    h += `<div class="b3q on"><label>Toute la ville accuse Baptiste. D\u2019après la frise, a-t-il pu prendre la bannière ?</label>${s.qa === 'non' ? '<b>Non, impossible</b>' : `<span><button class="mbtn" onclick="e3q('oui')">Oui, il a pu</button><button class="mbtn" onclick="e3q('non')">Non, impossible</button></span>`}</div>`;
    h += fb(s.fb) + (s.qa === 'non' ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e3go()">Qui a pu l\u2019emporter ? Chercher sur la frise \u2192</button></div>' : '') + arch(s.qa === 'non' ? 'Baptiste est hors de cause. Mais la bannière, elle, a bien disparu\u2026' : 'Les faits, rien que les faits. Alors, Baptiste a-t-il pu faire le coup ?');
  } else if (s.phase === 2) {
    h += `<p class="desc">Baptiste n\u2019a jamais été seul. <b>Alors, qui a été vu avec quelque chose de long pendant la zone rouge ? Touche-le sur la frise.</b></p>${regHtml(drawFrise(s.placed, { zone: true, hits: true }))}`;
    h += fb(s.fb) + `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="mbtn" onclick="e3hint()">${s.hint < 2 ? 'Un indice' : 'Montre-moi'}</button></div>` + arch('Si ce n\u2019est pas Baptiste\u2026 quelqu\u2019un d\u2019autre a été vu pendant la zone rouge. Cherche bien.');
  } else {
    h += regHtml(drawFrise(s.placed, { zone: true }), { minute: s.fb && s.fb.t }) + `<div class="fbmob">${fb(s.fb)}</div>` + '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e3end()">Au relais du coche \u2192</button></div>' + arch('Innocent jusqu\u2019à preuve du contraire. C\u2019est écrit dans la Déclaration, en plus.');
  }
  modal(h, 'wide');
  if (s.phase === 1) grab($('#dep'), e3drop);
  if (s.phase === 2 && s.q === 'non') { const svg = $('.frise'); svg.style.cursor = 'pointer';
    /* on touche près d'un point ou d'une bande : le plus proche sur la ligne touchée (les noms de ligne comptent aussi) */
    svg.onpointerup = e => { const p = svgPt(svg, e.clientX, e.clientY), li = Math.round((p.y - 48) / 38);
      if (li < 0 || li > 2 || Math.abs(p.y - LY(li)) > 22) { s.fb = { t: 'Touche un point ou une bande de la frise : sur la ligne du coffre, de Baptiste ou de Mme Lambert.' }; return keepScroll(renderTem); }
      const tm = (p.x - 84) / 100 + 15, items = PV2.filter(c => c.lane === LANES[li]);
      const d = c => p.x < 80 ? 0 : tm < c.t0 ? c.t0 - tm : tm > c.t1 ? tm - c.t1 : 0;
      const best = items.sort((a, b) => d(a) - d(b))[0]; if (best && d(best) < .6) e3tap(best.id); else { s.fb = { t: 'Rien à cet endroit : touche un point ou une bande de la frise.' }; keepScroll(renderTem); } }; }
}
function e3ok(c, where) { const s = E3;
  if (where === 'rum') s.rum.push(c.id); else s.placed.push(c.id);
  if (!C.pv.includes(c.id)) C.pv.push(c.id);
  s.i++; s.hint = 0; s.err = 0; fx(where === 'rum' ? 'scrape' : 'pick');
  s.fb = { t: where === 'rum' ? `${c.who} dit ce qu\u2019il pense, pas ce qu\u2019il a vu : une opinion. À la rumeur !`.replace('ce qu\u2019il pense, pas ce qu\u2019il a vu', c.id === 'fo' ? 'ce que tout le monde dit' : 'ce qu\u2019il pense, pas ce qu\u2019il a vu') : `Un fait, à sa place : ${c.when}.`, ok: true };
  if (s.i === PV2.length) { s.phase = 2; s.hint = 0; s.fb = null; fx('unlock'); }
  keepScroll(renderTem); }
function e3drop(t, x, y) { const s = E3, c = PV2[s.i]; if (s.phase !== 1) return;
  if (t.dataset.drop === 'rumeur') { if (c.ans === 'opi') return e3ok(c, 'rum'); s.fb = { t: `La rumeur ? Mais ${c.whoL} l\u2019a VU, ${c.when}. On peut le vérifier : c\u2019est un fait. Sa place est sur la frise.` }; fx('deny'); return keepScroll(renderTem); }
  if (c.ans === 'opi') { s.fb = { t: `${c.who} a-t-${'il'} VU Baptiste prendre la bannière ? Non : ${c.id === 'fo' ? 'il répète ce qu\u2019on dit' : 'il le pense'}. Une opinion n\u2019a pas sa place sur la frise.` }; fx('deny'); return keepScroll(renderTem); }
  const svg = t.closest('svg'), p = svgPt(svg, x, y), li = Math.max(0, Math.min(2, Math.round((p.y - 48) / 38))), tm = Math.max(15, Math.min(18, Math.round((p.x - 84) / 25) / 4 + 15));
  if (LANES[li] !== c.lane) { s.err++; s.fb = { t: s.err > 1 ? `${c.who} parle ${c.about} : sa place est sur la ligne « ${c.lane} ».` : `Pas sur cette ligne. De qui, ou de quoi, parle ${c.whoL} ?` }; fx('deny'); }
  else if (tm < c.t0 - .25 || tm > c.t1 + .25) { s.fb = { t: `Bonne ligne, mais pas à la bonne heure : ${c.whoL} a dit « ${c.when} ».` }; fx('deny'); }
  else return e3ok(c, 'frise');
  keepScroll(renderTem); }
function e3q(r) { const s = E3;
  if (r === 'non') { s.qa = 'non'; s.fb = { t: 'Exact : de 15 h à 17 h, il est à l\u2019écurie avec le palefrenier, puis jusqu\u2019à 18 h avec Garnier. Jamais seul, jamais à la mairie.', ok: true }; fx('shimmer'); }
  else { s.fb = { t: 'Regarde la ligne de Baptiste : à l\u2019écurie, puis avec Garnier. Y a-t-il un seul moment, dans la zone rouge, où il est seul ou à la mairie ?' }; fx('deny'); }
  keepScroll(renderTem); }
function e3go() { const s = E3; s.q = 'non'; s.fb = null; fx('pick'); renderTem(); const m = $('.frise'); if (m) m.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
function e3tap(id) { const s = E3;
  if (id === 're') { s.phase = 3; s.fb = { t: 'Baptiste est innocent : de 15 h à 18 h, il n\u2019est jamais seul, et jamais à la mairie. Mme Lambert, elle, sort de la mairie avec un long paquet à 15 h 45, en pleine zone rouge. Ça ne prouve pas qu\u2019elle l\u2019a volée : c\u2019est une piste. Allons voir au relais du coche.', ok: true }; fx('unlock'); }
  else { s.fb = { t: { pa: 'Baptiste ? À l\u2019écurie, au bout de la ville, avec le palefrenier. Il n\u2019a pas pu être à la mairie.', ro: 'Baptiste, encore : avec Garnier, sous les yeux de Rose. Jamais seul.', gr: 'Ça, c\u2019est normal : la bannière est dans le coffre à 15 h 30. Mais qui l\u2019a emportée ensuite ?', ma: 'Le coffre vide à 18 h : on le savait. Qui a été vu, entre-temps, avec quelque chose de long ?' }[id] }; fx('deny'); }
  keepScroll(renderTem); }
function e3hint() { const s = E3, c = PV2[s.i];
  if (s.phase === 2) { if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Cherche, dans la zone rouge, quelqu\u2019un qui sort de la mairie.', 'Une seule personne a été vue avec un long paquet, pendant la zone rouge.'][s.hint], ok: true }; s.hint++; return keepScroll(renderTem); } return e3tap('re'); }
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + (c.ans === 'opi' ? [`${c.who} a-t-${'il'} VU quelque chose ? Ou dit-${'il'} ce qu\u2019${'il'} pense ?`, 'C\u2019est une opinion : elle va dans la rumeur.'] : ['Ce que dit ' + c.whoL + ', on peut le vérifier : c\u2019est un fait. Cherche sa ligne, puis son heure.', `${c.who} parle ${c.about} : ligne « ${c.lane} », ${c.when}.`])[s.hint], ok: true }; s.hint++; return keepScroll(renderTem); }
  e3ok(c, c.ans === 'opi' ? 'rum' : 'frise'); }
function e3end() { S.e3 = true; C.frise = true; note('Baptiste est innocent. Mme Lambert a été vue avec un long paquet.', true); bump('La frise est dans ton carnet'); delete $('#genBox').dataset.lock; closeModal(); FLOW.RELAIS(); }
