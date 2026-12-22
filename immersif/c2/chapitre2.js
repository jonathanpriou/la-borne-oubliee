'use strict';
/* Chapitre 2 · Le Serment de la fontaine : contenu de la version immersive (le moteur est dans ../moteur/).
   Les lieux à fouiller utilisent pour l'instant des cases du livre, en attendant les grandes scènes Gemini. */

const SAVE2 = 'borne-oubliee.immersif2.v1';
Object.assign(C, { frise: false, carton: false, plomb: false, page: false });
Object.assign(S, { e1: false, e2: false, e3: false, e4: false, triHint: 0 });
const BILLET2 = 'ce qui doit flotter demain dort déjà loin d\u2019ici';

/* ---------------- Carnet ---------------- */
function renderCarnet() {
  $('#ctitle').textContent = C.code ? 'Carnet de ' + C.code : 'Mon carnet';
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === C.tab));
  let h = '';
  if (C.tab === 'obj') {
    const O = [['page1', 'La page de Léonie', 'Au dos, une cocarde dessinée, qui pâlit.'], ['affiche', 'L\u2019affiche de la fête', 'Imprimée chez Garnier. Le coin de l\u2019heure est arraché.'],
      ['cocarde', 'La cocarde de Rose', 'Épinglée au vêtement : te voilà citoyen de 1790.'], ['plomb', 'Le billet de plomb', `« ${BILLET2} »`], ['page2', 'La page de la hampe', 'Une page du carnet de Léonie, roulée dans la hampe de la bannière.']];
    const got = O.filter(o => C.objets[o[0]]);
    h = got.length ? got.map(o => `<p style="margin:10px 0 4px"><b>${o[1]}</b> \u2014 ${o[2]}</p>`).join('') : '<p class="empty">Rien pour l\u2019instant.</p>';
  }
  if (C.tab === 'temoins') h = C.pv.length ? '<p style="margin:4px 0 10px">Ce que les témoins ont dit à la mairie :</p>' + C.pv.map(id => { const c = PV2.find(x => x.id === id); const st = C.frise ? (c.ans === 'fait' ? '<span class="stamp f">FAIT</span>' : '<span class="stamp o">OPINION</span>') : ''; return `<div class="pv"><small>${c.who}</small>« ${c.text} »${st}</div>`; }).join('') : '<p class="empty">Aucun témoin entendu pour l\u2019instant.</p>';
  if (C.tab === 'frise') h = C.frise ? friseSvg(true) + '<p style="margin:8px 0 0">Baptiste n\u2019a jamais été seul de 15 h à 18 h. Mme Lambert est sortie avec un long paquet à 15 h 45.</p>' : '<p class="empty">La frise se dessine quand tu auras démêlé les témoignages, à la mairie.</p>';
  if (C.tab === 'notes') h = '<div class="notes">' + C.notes.map((t, i) => `<p class="${i === C.fresh ? 'new' : ''}">${t}</p>`).join('') + '</div>';
  $('#cbody').innerHTML = h; C.fresh = -1;
}

/* les personnages qui parlent dans la barre du bas (portrait + nom) */
const PERS = { garnier: { n: 'Maître Garnier', img: 'img/P-GARNIER.jpg' }, maire: { n: 'M. Lambert', img: 'img/E-MAIRE.jpg' }, archiviste: { n: 'L\u2019archiviste', img: 'img/P-ARCHIVISTE.jpg' }, rose: { n: 'Rose', img: 'img/E-ROSE-P.jpg' }, vidal: { n: 'Mme Vidal', img: 'img/C2-P7-C2.jpg' } };

/* ---------------- Lieux (cases du livre en attendant les scènes) ---------------- */
function hideHot(h) { return (h.act === 'rose3' && C.objets.cocarde) || (h.act === 'carton3' && C.carton) || (h.act === 'marbre' && S.e2) || (h.act === 'temoins' && S.e3); }
const ROOMS = {
  archives: { img: 'img/C2-P1b-C1.jpg', ratio: 888 / 499, amb: 'archives', where: 'LA MAIRIE · LES ARCHIVES', focus: 50,
    narr: 'Pour retrouver l\u2019heure, direction les archives de la mairie.',
    hello: 'Des cartons, des cartons, des cartons. Cherche celui de 1790. Et méfie-toi des souris : elles lisent tout.',
    nav: () => [null, null],
    hs: [
      { id: 'c1', x: 94, y: 22, lab: 'Un carton', say: 'Des registres de 1850. Et une souris. Elle était là avant nous.' },
      { id: 'c2', x: 94, y: 45, lab: 'Un autre carton', say: 'Des factures de pavés. Passionnant. Suivant !' },
      { id: 'c3', x: 94, y: 86, lab: 'Le carton du bas', act: 'carton3' },
      { id: 'lampe', x: 44, y: 52, lab: 'La lampe', say: 'Une lampe verte. Toutes les archives du monde ont la même. C\u2019est la loi.' },
      { id: 'livres', x: 12, y: 40, lab: 'Les registres', say: 'Des registres de naissances, de mariages, de délibérations. Toute la ville en papier.' },
      { id: 'arch', x: 63, y: 34, lab: 'L\u2019archiviste', act: 'archiviste' }
    ] },
  place1790: { img: 'img/C2-P3-C1.jpg', ratio: 1187 / 499, amb: 'place1790', where: 'LA PLACE · 13 JUILLET 1790', focus: 50,
    narr: 'Mirebourg, 13 juillet 1790. La veille de la fête.',
    hello: 'Personne ne nous connaît ici\u2026 Enfin, presque personne. Regarde : quelqu\u2019un te fait signe.',
    nav: () => [null, S.vuImprimerie ? ['L\u2019imprimerie \u2192', 'IMPRIMERIE'] : null],
    hs: [
      { id: 'gardes', x: 10, y: 60, lab: 'Des gardes nationaux', say: 'Des gardes nationaux. Pas encore tous en uniforme : la cocarde au chapeau suffit.', note: 'En 1790, beaucoup de gardes nationaux portent leurs habits de tous les jours, avec une cocarde.' },
      { id: 'fontaine', x: 49, y: 58, lab: 'La fontaine', say: 'La même fontaine qu\u2019aujourd\u2019hui. Elle, au moins, n\u2019a pas changé de nom.' },
      { id: 'autel', x: 66, y: 74, lab: 'L\u2019autel de la patrie', say: 'On monte l\u2019autel de la patrie. Demain, tout Mirebourg y jurera.', note: 'Sur la place, les menuisiers montent l\u2019autel de la patrie pour le serment du 14 juillet.' },
      { id: 'guirl', x: 88, y: 30, lab: 'Les guirlandes', say: 'Bleu, blanc, rouge. Des couleurs toutes neuves, comme la fête.' },
      { id: 'rose3', x: 77, y: 79, lab: 'Une fille te fait signe', act: 'rose3' },
      { id: 'enseigne', x: 16, y: 38, lab: 'L\u2019enseigne de Garnier', act: 'imprimerie' }
    ] },
  imprimerie: { img: 'img/C2-P4-C1.jpg', ratio: 888 / 499, amb: 'imprimerie', where: 'L\u2019IMPRIMERIE GARNIER', focus: 45,
    narr: 'L\u2019imprimerie de maître Garnier.',
    hello: 'Ça sent l\u2019encre et le papier. Mon parfum préféré. Après les vers de terre.',
    nav: () => [['\u2190 La place', 'place1790'], S.e2 ? ['La soirée \u2192', 'SOIR'] : null],
    hs: [
      { id: 'garnier', x: 36, y: 48, lab: 'Maître Garnier', say: 'Sans papier, pas de Révolution !', who: 'garnier', head: [39.5, 30] },
      { id: 'presse', x: 53, y: 42, lab: 'La presse', say: 'Une presse à bras : on pose le papier sur les lettres encrées, et on serre. Clac !' },
      { id: 'casse', x: 22, y: 38, lab: 'La casse', say: 'La casse : un petit casier par lettre. Les majuscules sont en haut, les minuscules en bas.', note: 'Dans la casse de l\u2019imprimeur, les majuscules sont rangées en haut : on dit encore « haut de casse ».' },
      { id: 'feuilles', x: 41, y: 20, lab: 'Les feuilles', say: 'Le programme de la fête sèche sur des fils, comme du linge.' },
      { id: 'rose', x: 76, y: 60, lab: 'Rose', act: 'rose4' },
      { id: 'marbre', x: 16, y: 57, lab: 'Le marbre', act: 'marbre' }
    ] },
  atelier: { img: 'img/R-ATELIER.jpg', ratio: 1800 / 1013, amb: 'atelier', where: 'MONTCLAIR · CHEZ LA BRODEUSE', focus: 70,
    narr: 'L\u2019atelier de Mme Vidal, à l\u2019aube du 14 juillet.',
    hello: 'Mme Vidal pique ses derniers points. Mais L\u2019Ombre rôde autour de cette bannière depuis hier\u2026 Regarde bien autour de toi, enquêteur.',
    nav: () => [null, null],
    hs: [
      { id: 'vidal', x: 34, y: 45, lab: 'Mme Vidal', say: '« Encore trois points, et elle sera prête pour le serment de midi\u00a0! »', who: 'vidal', head: [34, 30] },
      { id: 'banniere', x: 43, y: 75, lab: 'La bannière', say: 'Des feuilles de chêne brodées, et un nœud aux trois couleurs. Le chêne, c\u2019est la force… et la patience. Il en a fallu, des points\u00a0!' },
      { id: 'chandelles', x: 45, y: 50, lab: 'Les chandelles', say: 'Deux chandelles presque fondues. Mme Vidal n\u2019a pas dormi de la nuit.' },
      { id: 'fenetre', x: 14, y: 35, lab: 'La fenêtre', say: 'L\u2019aube se lève sur Montclair. Le serment, c\u2019est à midi, à Mirebourg\u00a0: vingt kilomètres de route.' },
      { id: 'panier', x: 10, y: 85, lab: 'Le panier', say: 'Des pelotes de laine et des aiguilles. Rien de suspect. Sauf si les pelotes complotent.' },
      { id: 'roseA', x: 59, y: 45, lab: 'Rose', say: '« Elle est belle\u00a0! On la plantera sur sa hampe devant toute la ville. »', who: 'rose', head: [57, 27] },
      { id: 'hampe', x: 95.5, y: 60, lab: 'Le long bâton', act: 'hampeTrouvee' }
    ] },
  mairie: { img: 'img/C2-P5-C1.jpg', ratio: 888 / 499, amb: 'mairie', where: 'LA MAIRIE · LE SOIR', focus: 55,
    narr: 'La bannière a disparu. Le serment est demain midi.',
    hello: 'Le coffre est vide. Regardons bien la salle, avant que toute la ville ne s\u2019en mêle.',
    nav: () => [null, S.e3 ? ['Le relais du coche \u2192', 'RELAIS'] : ['Dehors, la rumeur \u2192', 'RUMEUR']],
    hs: [
      { id: 'coffre', x: 47, y: 74, lab: 'Le coffre vide', say: 'Vide. Un long coffre pour une longue bannière.', note: 'Le coffre de la mairie est vide. La bannière y était à 15 h 30.' },
      { id: 'maire', x: 30, y: 42, lab: 'Le maire', say: 'Le serment est demain midi, et je n\u2019ai plus de bannière !', who: 'maire', head: [24, 24] },
      { id: 'porte', x: 47, y: 45, lab: 'La porte', say: 'Dehors, la ville gronde déjà. Une bannière ne disparaît pas sans faire de bruit.' },
      { id: 'table', x: 78, y: 60, lab: 'La table', say: 'Des papiers, une plume, de la cire. Ici, on écrit les lois de la ville.' }
    ] },
  relais: { img: 'img/C2-P6-C2.jpg', ratio: 888 / 499, amb: 'relais', where: 'LE RELAIS DU COCHE · LA NUIT', focus: 40,
    narr: '13 juillet, la nuit. Le relais du coche.',
    hello: 'Un relais : on y change les chevaux, et parfois d\u2019avis.',
    nav: () => [null, S.roseR ? ['Trouver Mme Lambert \u2192', 'LAMBERT'] : null],
    hs: [
      { id: 'ecurie', x: 72, y: 62, lab: 'L\u2019écurie', say: 'Les chevaux de rechange. Ils dorment debout. Moi, sur une patte. Chacun son style.' },
      { id: 'lanterne', x: 31, y: 16, lab: 'La lanterne', say: 'Une lanterne à chandelle. Pas d\u2019électricité en 1790 : on y voit à peine.' },
      { id: 'puits', x: 12, y: 66, lab: 'Archibald', say: 'Oui, c\u2019est moi. Non, je n\u2019ai rien vu. Je surveillais le puits.', croak: true },
      { id: 'roseR', x: 45, y: 58, lab: 'Rose', act: 'roseRelais' }
    ] }
};

/* ---------------- Actions ---------------- */
const ACTS = {
  carton3() { C.carton = true; fx('pick'); say('« 1790 », écrit à la plume sur le carton ! Montre-le à l\u2019archiviste.'); note('Aux archives, le carton de 1790 : le second exemplaire de l\u2019affiche de la fête.'); goRoom('archives'); },
  archiviste() { if (!C.carton) { bulle('Trouvez-moi d\u2019abord le carton de 1790. Sans lui, je ne peux rien pour vous.', 'archiviste', [57, 24]); return; } bulle('Le carton de 1790\u00a0? Bravo, vous avez fait vite\u00a0! Regardons ça ensemble.', 'archiviste', [57, 24], () => startSeq(SEQ.p1b, () => heure(), 'LES ARCHIVES')); },
  /* on n'entre chez Garnier qu'avec Rose, une fois la cocarde épinglée */
  imprimerie() { if (!C.objets.cocarde) { say('L\u2019imprimerie Garnier. Entrer chez un inconnu, comme ça, sans cocarde\u00a0? En 1790, on te prendrait pour un espion, enquêteur.'); return; } FLOW.IMPRIMERIE(); },
  marbre() { if (S.e2) return; startSeq(SEQ.p4b, () => plomb(), 'L\u2019IMPRIMERIE'); },
  temoins() { openTem(); },
  /* Rose puis l'enquêteur parlent en bulles, sur l'image ; ensuite le bouton « Trouver Mme Lambert » s'allume */
  roseRelais() { bulle('Mme Lambert est sortie avec un long paquet, juste avant le départ du coche !', 'rose', [45, 30],
    () => bulle('La bannière ! Et si le billet de plomb dit vrai, la page de Léonie est avec elle.', 'toi', [36.5, 31],
      () => { S.roseR = true; setNav(); say('Un long paquet, une bannière qui part en coche\u2026 En route !'); })); },
  rose3() { startSeq(SEQ.p3, () => { gotObj('cocarde', 'La cocarde de Rose', true); note('Rose m\u2019a épinglé une cocarde : « Sans cocarde, on te prendrait pour un aristocrate. »'); goRoom('place1790');
    setTimeout(() => bulle('Viens, je travaille chez Maître Garnier\u00a0! C\u2019est sous l\u2019enseigne.', 'rose', [77, 74]), 700); }, 'LA PLACE · 1790'); },
  /* Rose parle dans l'imprimerie, en bulles : on reste dans la pièce, Garnier ne disparaît pas */
  /* la hampe : Rose la soupèse, la cogne contre la table… elle sonne creux */
  hampeTrouvee() { if (C.objets.page2) { say('La hampe est vide, maintenant. La page est dans ton carnet.'); return; }
    bulle('La hampe de la bannière\u00a0! Oh… elle est toute légère.', 'rose', [57, 27],
      () => { playSnd('toc_creux', .9); fx('tap'); setTimeout(() => fx('tap'), 450);
        bulle('Écoute\u00a0: toc, toc\u2026 Ça sonne creux\u00a0!', 'rose', [57, 27],
          () => bulleArchi('Creuse, une hampe de bannière\u00a0? Tiens donc\u2026 Regarde le bout, enquêteur.', () => FLOW.HAMPE())); }); },
  rose4() { const R4 = [75.5, 36];
    if (S.rose4) { bulle('Demain, partout en France, on jure d\u2019être unis. Une seule nation !', 'rose', R4); return; }
    bulle('Avant, c\u2019était le seigneur qui décidait. Cette année, on a élu un maire.', 'rose', R4,
      () => bulle('Et Mirebourg est dans un département tout neuf : Rhône-et-Loire, du nom de deux grandes rivières.', 'rose', R4,
        () => bulle('Il y a un an, à Paris, le peuple a pris la Bastille. Demain, partout en France, on jure d\u2019être unis. Une seule nation !', 'rose', R4,
          () => { S.rose4 = true; }))); }
};

/* ---------------- La cocarde pâlit, dans la première case (plus de fenêtre à part) ---------------- */
function onPanel(p, fr) {
  if (p.fx === 'pali') { setTimeout(() => fx('scrape'), 700); setTimeout(() => { if (!C.objets.page1) { gotObj('page1', 'La page de Léonie', true); note('Le lendemain matin, la cocarde dessinée au dos de la page avait pâli.', true); } }, 1200); }
}

/* Énigmes 1 à 3 : voir enigmes2.js */

/* ---------------- Énigme 4 : le chef-lieu (carte et règle) ---------------- */
const VIL = [['Mirebourg', 1.5, 1.5], ['Belval', 3.3, 1.5], ['Fontclair', 3.9, 1.5], ['Les Sources', 5.1, 1.5], ['Montclair', 3.7, 4.84], ['Vallon', 1.5, 7.9], ['Saint-Aubin', 7.1, 6.1]];
const E4H = ['Pour chaque ville candidate, cherche la commune la plus loin.', '1 cm sur la carte, c\u2019est 5 km pour de vrai. 6 cm, c\u2019est donc 30 km.', 'Regarde bien Vallon, tout au nord.'];
const E4W = { 'Les Sources': 'Les Sources ? Pose la règle jusqu\u2019à Vallon : plus de 6 cm, donc plus de 30 km. Trop loin pour l\u2019aller-retour dans la journée !', 'Fontclair': 'Fontclair ? Pose la règle jusqu\u2019à Vallon : plus de 6 cm, donc plus de 30 km. Trop loin !' };
const CAND = ['Montclair', 'Les Sources', 'Fontclair'];
const E4 = { a: null, b: null, picked: null, solved: false, fb: null, hint: 0 };
function chefLieu() { Object.assign(E4, { a: null, b: null, picked: null, solved: false, fb: null, hint: 0 }); $('#genBox').dataset.lock = 1; renderCarte(); }
function renderCarte() {
  const s = E4, P = n => { const v = VIL.find(x => x[0] === n); return [v[1] * 100, 900 - v[2] * 100]; };
  let ruler = '';
  if (s.a && s.b) { let p = P(s.a), q = P(s.b); if (q[0] < p[0]) [p, q] = [q, p]; const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
    let t = ''; for (let k = 0; k * 50 <= len + .1; k++) { const w = k % 2 === 0; t += `<line x1="${k * 50}" y1="0" x2="${k * 50}" y2="${w ? 22 : 13}" stroke="#2A1A0E" stroke-width="${w ? 3 : 2}"/>${w ? `<text x="${k * 50}" y="40" text-anchor="middle" font-size="22" font-family="IM Fell English" fill="#2A1A0E">${k / 2}</text>` : ''}`; }
    ruler = `<g transform="translate(${p[0]} ${p[1]}) rotate(${ang})" class="regle2"><rect x="-14" y="-6" width="${len + 28}" height="54" rx="4" fill="rgba(240,230,204,.94)" stroke="#3A2412" stroke-width="2"/>${t}</g>`; }
  const vil = VIL.map(([n]) => { const [x, y] = P(n), on = s.a === n || s.b === n, ly = ({ Belval: y + 82, 'Les Sources': y + 82, Vallon: y + 82 })[n] || y - 50, lw = n.length * 19 + 24;
    return `<g onclick="e4vil('${n}')" style="cursor:pointer" role="button" aria-label="${n}"><circle cx="${x}" cy="${y}" r="80" fill="rgba(255,255,255,.01)"/><circle cx="${x}" cy="${y}" r="36" fill="${on ? 'rgba(142,42,33,.25)' : 'rgba(255,255,255,.08)'}" stroke="${on ? '#8E2A21' : 'rgba(58,36,18,.35)'}" stroke-width="${on ? 4 : 2}"/><rect x="${x - lw / 2}" y="${ly - 30}" width="${lw}" height="42" rx="6" fill="${CAND.includes(n) ? 'rgba(255,240,196,.96)' : 'rgba(251,244,226,.92)'}" stroke="${CAND.includes(n) ? '#B08A3E' : '#5A3A1C'}" stroke-width="${CAND.includes(n) ? 5 : 2}"/><text x="${x}" y="${ly}" text-anchor="middle" font-family="IM Fell English" font-size="32" fill="#2A1A0E">${n}</text></g>`; }).join('');
  modal(`<h3>Le chef-lieu du district</h3><p class="desc">Trois villes veulent devenir chef-lieu : <b>Montclair, Les Sources et Fontclair</b> (encadrées en or). La règle de l\u2019Assemblée : depuis <b>chaque</b> commune, on doit pouvoir aller au chef-lieu et revenir dans la journée, donc être à <b>30 km au plus</b>.</p>
  <ol class="etapes"><li>Choisis une ville candidate et touche-la.</li><li>Touche un autre village : la règle se pose entre les deux. Compte les centimètres. Sur la carte, 1 cm = 5 km, donc <b>6 cm = 30 km</b>.</li><li>Recommence avec les villages les plus loin. Si un seul est à plus de 6 cm, cette ville ne peut pas être chef-lieu.</li><li>Puis réponds en bas : quelle ville sera le chef-lieu ?</li></ol>
  <div class="carte2"><svg viewBox="0 0 1200 900"><image href="img/E-CARTE.jpg" x="0" y="0" width="1200" height="900"/>${vil}${ruler}</svg></div>
  <p class="desc" style="margin:4px 0">${s.a && s.b ? `Règle posée entre ${s.a} et ${s.b} : combien de centimètres ?` : s.a ? `Premier village : ${s.a}. Touche le second.` : 'Aucune règle posée : touche une ville candidate.'}</p>
  <div class="b3q"><label>Quelle ville sera le chef-lieu ?</label><span>${['Montclair', 'Les Sources', 'Fontclair'].map(n => `<button class="mbtn${s.picked === n ? ' main' : ''}" ${s.solved ? 'disabled' : ''} onclick="e4pick('${n}')">${n}</button>`).join('')}</span></div>
  ${fb(s.fb)}
  ${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e4end()">En route pour Montclair \u2192</button></div>' : `<div style="margin-top:8px"><button class="mbtn" onclick="e4hint()">${s.hint < 3 ? 'Un indice (' + s.hint + ' sur 3)' : 'Voir la solution'}</button></div>`}
  ${arch(s.solved ? 'Montclair ! Le chef-lieu n\u2019était pas là où on l\u2019attendait.' : 'Trois villes veulent être chef-lieu. La règle de l\u2019Assemblée tranchera. Sors la règle, enquêteur !')}`, 'wide');
}
function e4vil(n) { const s = E4; fx('tap'); if (!s.a || s.b) { s.a = n; s.b = null; } else if (s.a === n) { s.a = null; } else s.b = n; s.fb = null; keepScroll(renderCarte); }
function e4pick(n) { if (E4.solved) return; E4.picked = n; if (n === 'Montclair') { E4.solved = true; E4.fb = { t: 'Juste : depuis Montclair, la commune la plus loin, Mirebourg, est à 4 cm, soit 20 km.', ok: true }; fx('unlock'); } else { E4.fb = { t: E4W[n] }; fx('deny'); } keepScroll(renderCarte); }
function e4hint() { if (E4.hint < 3) { E4.fb = { t: 'Indice : ' + E4H[E4.hint], ok: true }; E4.hint++; } else { Object.assign(E4, { a: 'Mirebourg', b: 'Montclair', picked: 'Montclair', solved: true, fb: { t: 'Depuis Montclair, la commune la plus loin est Mirebourg : 4 cm, soit 20 km. Les autres candidates sont à plus de 30 km de Vallon.', ok: true } }); } keepScroll(renderCarte); }
function e4end() { S.e4 = true; note('Le chef-lieu du district est Montclair. La bannière est chez la brodeuse.', true); delete $('#genBox').dataset.lock; closeModal(); playSnd('depart_coche', .7); FLOW.MONTCLAIR(); }

/* ---------------- La hampe ---------------- */
function hampe(done) {
  modal(`<h3>La hampe</h3><div class="cu"><img id="hImg" src="img/C2-P7-C3.jpg" alt="Rose soulève la hampe de la bannière"></div><p class="desc">Au bout de la hampe, un petit bouchon de bois, bien enfoncé.</p><div style="margin-top:10px"><button class="mbtn main" id="hBtn">Retirer le bouchon</button></div>`, 'lock1');
  $('#genBox').dataset.lock = 1;
  $('#hBtn').onclick = () => { fx('scrape'); $('#hImg').src = 'img/C2-P7-C4.jpg'; $('.desc').innerHTML = 'Roulée dans la hampe : une page du carnet de Léonie\u00a0!<br><br>Mme Vidal\u00a0: «\u00a0C\u2019est le père Roux, le tourneur, qui l\u2019a faite. Il avait ramassé une vieille feuille dans ses copeaux, il s\u2019en est servi pour caler le bouchon.\u00a0»'; $('#hBtn').parentNode.insertAdjacentHTML('beforebegin', arch('Je savais qu\u2019elle était creuse, cette histoire.')); gotObj('page2', 'La page de la hampe', true); note('Dans la hampe de la bannière, chez Mme Vidal : une page du carnet de Léonie.', true);
    $('#hBtn').textContent = 'Continuer'; $('#hBtn').onclick = () => { delete $('#genBox').dataset.lock; closeModal(); done(); }; };
}

/* ---------------- Sauvegarde du soir du 13 juillet ---------------- */
function sauver() { try { localStorage.setItem(SAVE2, JSON.stringify({ v: 1, stage: 'soir', C: { code: C.code, objets: C.objets, notes: C.notes } })); } catch (e) { /* stockage indisponible */ } }
function reprise() { try { const s = JSON.parse(localStorage.getItem(SAVE2) || 'null'); return s && s.v === 1 && s.stage === 'soir' ? s : null; } catch (e) { return null; } }
(() => { const s = reprise(), b = $('#bResume'); if (!s || !b) return; b.hidden = false;
  b.onclick = () => { audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(true); Object.assign(C, s.C); S.e1 = S.e2 = S.vuImprimerie = true; FLOW.SOIR(); }; })();

/* ---------------- Le fil du chapitre ---------------- */
const mk = (arr, props) => arr.map((p, i) => Object.assign({}, p, typeof props === 'function' ? props(i) : props));
const SEQ = {
  p1: mk(P.p1, i => ({ amb: 'museum', fx: i === 0 ? 'pali' : undefined })),
  p1b: mk(P.p1b.slice(1), { amb: 'archives' }),
  p2: mk(P.p2.concat(P.p3.slice(1, 2)), i => ({ amb: i < 5 ? 'placeauj' : 'place1790', where: i < 5 ? 'LA PLACE · MIDI' : 'LA PLACE · 13 JUILLET 1790', snd: i === 2 ? 'cloches_midi' : null, ev: i === 4 ? 'bascule' : null, era: 'place1790' })),
  p3: mk(P.p3.slice(3), { amb: 'place1790' }),
  p4b: mk(P.p4.slice(3), { amb: 'imprimerie' }),
  p5: mk(P.p5, i => ({ amb: 'mairie', snd: i === 4 ? 'sting_ombre' : null })),
  p5b: mk(P.p5b, { amb: 'place1790' }),
  p6a: mk(P.p6.slice(0, 1), { amb: 'relais' }),
  p6b: mk(P.p6.slice(2), { amb: 'relais' }),
  p7a: mk(P.p7.slice(0, 1), { amb: 'route' }),
  p7b: mk(P.p7.slice(1, 2), { amb: 'atelier' }),
  p8a: mk(P.p8.slice(0, 3), { amb: 'serment', mus: 'final' }),
  p8b: mk(P.p8.slice(3), i => ({ amb: 'placeauj', ev: i === 0 ? 'bascule2' : null, era: 'placeauj' }))
};
const FLOW = {
  START() { FLOW.NOM(); },
  NOM() { modal(`<h3>Ton nom de code</h3><p class="desc">Le même que dans ton carnet ? Douze lettres au plus. Jamais ton vrai nom.</p><input id="codeIn" maxlength="12" autocomplete="off" class="codein" value="${jeuCode()}" aria-label="Ton nom de code d\u2019enquêteur"><div style="margin-top:12px"><button class="mbtn main" onclick="setCode()">Ouvrir mon carnet</button></div>`, 'lock1'); $('#genBox').dataset.lock = 1; setTimeout(() => $('#codeIn').focus(), 100); },
  IMPRIMERIE() { S.vuImprimerie = true; goRoom('imprimerie', true); },
  FINJOUR() { show('reader'); $('#where').textContent = '13 JUILLET 1790 · LE SOIR'; $('#dots').innerHTML = ''; ambience('place1790');
    $('#stage').innerHTML = `<div class="card parch"><b>Fin de la journée du 13 juillet.</b> Ta partie est enregistrée sur cet appareil : tu pourras reprendre ici, au soir du 13 juillet.${arch('Une bannière qui s\u2019envole la veille de la fête. Ça sent la conspiration. Ou la couture.')}<div style="margin-top:14px"><button class="mbtn main" onclick="FLOW.SOIR()">Continuer l\u2019enquête \u2192</button></div></div>`;
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden'; },
  SOIR() { startSeq(SEQ.p5, () => goRoom('mairie', true), 'LA MAIRIE · LE SOIR'); },
  RUMEUR() { startSeq(SEQ.p5b, () => openTem(), 'LA RUMEUR'); },
  LAMBERT() { startSeq(SEQ.p6b, () => chefLieu(), 'LE RELAIS DU COCHE'); },
  RELAIS() { startSeq(SEQ.p6a, () => goRoom('relais', true), 'LE RELAIS DU COCHE'); },
  MONTCLAIR() { startSeq(SEQ.p7a, () => startSeq(SEQ.p7b, () => goRoom('atelier', true), 'CHEZ LA BRODEUSE'), '14 JUILLET 1790 · L\u2019AUBE'); },
  HAMPE() { hampe(() => startSeq(SEQ.p8a, () => startSeq(SEQ.p8b, FLOW.FIN, 'AUJOURD\u2019HUI'), 'LE SERMENT · 14 JUILLET 1790')); },
  FIN() {
    show('reader'); $('#where').textContent = 'FIN DU CHAPITRE 2'; $('#dots').innerHTML = ''; ambience('night'); ouvrirChapitre3(); try { localStorage.removeItem(SAVE2); } catch (e) {}
    $('#stage').innerHTML = `<div class="card parch"><b>Fin du chapitre 2 · Le Serment de la fontaine.</b> Deux pages de moins. Il en reste beaucoup. « La suivante dort sous la colline, chez ceux qui forgeaient avant Rome. »<span class="note">Le chapitre 3, Le Feu de l\u2019oppidum, est maintenant ouvert, en version immersive et dans le jeu.</span><div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap"><a class="mbtn main" href="../c3/index.html" style="text-decoration:none;display:inline-flex;align-items:center">Chapitre 3 immersif \u2192</a><button class="mbtn" onclick="document.querySelector('#bCarnet').click()">Mon carnet</button><a class="mbtn" href="../../#menu" style="text-decoration:none;display:inline-flex;align-items:center">Menu du jeu</a></div></div>`;
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden'; note('Fin du chapitre 2. Rose a comparé la page de Léonie et le billet de L\u2019Ombre : « On dirait la même main. »', true);
  }
};
function setCode() { const v = ($('#codeIn').value || '').trim().slice(0, 12); if (!v) { $('#codeIn').focus(); return; } C.code = v; delete $('#genBox').dataset.lock; closeModal(); fx('pick'); note('Je m\u2019appelle ' + v + '. Deuxième enquête : la cocarde de Léonie a pâli.', true); startSeq(SEQ.p1, () => goRoom('archives', true), 'LE MUSÉE · LE MATIN'); }

/* ---------------- Lien avec le jeu : même appareil, même stockage local, rien n'est envoyé ---------------- */
function jeuCode() { try { const s = JSON.parse(localStorage.getItem('borne-oubliee.chapitre1.v1') || '{}'); return String(s.codeName || '').replace(/[<>"&]/g, '').slice(0, 12); } catch (e) { return ''; } }
function ouvrirChapitre3() { try { const k = 'borne-oubliee.chapitre3.v1'; const s = JSON.parse(localStorage.getItem(k) || 'null') || { v: 1, unlocked: false, solved: 0, screen: 'c3-planche-1', startedAt: null };
  if (!s.unlocked) { s.unlocked = true; localStorage.setItem(k, JSON.stringify(s)); } } catch (e) { /* stockage indisponible */ } }
