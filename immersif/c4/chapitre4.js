'use strict';
/* Chapitre 4 · La Pierre levée : contenu de la version immersive (le moteur est dans ../moteur/).
   Les lieux à fouiller utilisent les vues de lieux du chapitre ; les énigmes sont dans enigmes4.js. */

const SAVE4 = 'borne-oubliee.immersif4.v1';
Object.assign(C, { appris: [] });
Object.assign(S, { e1: false, e2: false, e3: false, e4: false, bascule: false });

/* ---------------- Carnet ---------------- */
const OBJ4 = [['frag1', 'Le premier fragment', 'Dans la couche la plus profonde de la fouille, sous la meule à grain.'],
  ['frag2', 'Le deuxième fragment', 'Serré dans le fagot des bâtons de comptage.'],
  ['frag3', 'Le troisième fragment', 'Dans le pot de graines de Nella. Ama te l’a tendu sans un mot.'],
  ['frag4', 'Le quatrième fragment', 'Au pied de la pierre debout, roussi sur un bord.'],
  ['grain', 'Un grain de blé', 'Ama te l’a glissé dans la main : « Pour qu’il pousse chez toi aussi. »'],
  ['page4', 'La page de Léonie', 'Les quatre fragments réunis : la page est complète.']];
function renderCarnet() {
  $('#ctitle').textContent = C.code ? 'Carnet de ' + C.code : 'Mon carnet';
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === C.tab));
  let h = '';
  if (C.tab === 'obj') { const got = OBJ4.filter(o => C.objets[o[0]]); h = got.length ? got.map(o => `<p style="margin:10px 0 4px"><b>${o[1]}</b> — ${o[2]}</p>`).join('') : '<p class="empty">Rien pour l’instant.</p>'; }
  if (C.tab === 'appris') h = C.appris.length ? '<p style="margin:4px 0 10px">Ce que les coupelles ont appris :</p>' + C.appris.map(t => `<div class="pv">${t}</div>`).join('') : '<p class="empty">Rien encore : les graines n’ont pas parlé.</p>';
  if (C.tab === 'notes') h = '<div class="notes">' + C.notes.map((t, i) => `<p class="${i === C.fresh ? 'new' : ''}">${t}</p>`).join('') + '</div>';
  $('#cbody').innerHTML = h; C.fresh = -1;
}
function frag(n) { gotObj('frag' + n, OBJ4[n - 1][1]); }

/* les personnages qui parlent dans la barre du bas (portrait + nom) */
const PERS = { ferrand: { n: 'Mme Ferrand', img: 'img/P-FERRAND.jpg' }, sami: { n: 'Sami', img: 'img/P-SAMI.jpg' }, ama: { n: 'Ama', img: 'img/P-AMA.jpg' },
  nella: { n: 'Nella', img: 'img/P-NELLA.jpg' }, brann: { n: 'Brann', img: 'img/P-BRANN.jpg' }, kel: { n: 'Kel', img: 'img/P-KEL.jpg' } };

/* la page de Léonie : les mots anglais se touchent pour être traduits */
const GLOSS = { the: 'le, la', old: 'vieux', man: 'homme', showed: 'a montré', me: 'me, moi', his: 'sa, son', wooden: 'en bois', board: 'planche', every: 'chaque',
  morning: 'matin', he: 'il', watches: 'regarde, observe', where: 'où', sun: 'soleil', rises: 'se lève', and: 'et', sometimes: 'parfois', draws: 'dessine', it: 'le, la',
  on: 'sur', says: 'dit', stone: 'pierre', listens: 'écoute', to: 'à' };

/* ---------------- Lieux ---------------- */
function hideHot(h) { return (h.act === 'bache' && S.e1) || (h.act === 'gravure' && !S.e1) || (h.act === 'fagot' && S.e2) || (h.act === 'couvercle' && S.fosse); }
/* fait apparaître un endroit à toucher sans recharger le lieu (et sans redire l'accueil) */
function addHs(id) { const h = ROOMS[S.room].hs.find(x => x.id === id), sc = $('#scene'); if (!h || sc.querySelector(`[data-hs="${id}"]`)) return;
  const b = document.createElement('button'); b.className = 'hs'; b.dataset.hs = id; b.style.left = h.x + '%'; b.style.top = h.y + '%'; b.setAttribute('aria-label', h.lab); b.innerHTML = `<span class="lab">${h.lab}</span>`; b.onclick = e => { e.stopPropagation(); hot(h, b); }; sc.appendChild(b);
  const w = $('#roomWrap'); if (w && w.scrollWidth > w.clientWidth) w.scrollTo({ left: Math.max(0, sc.clientWidth * h.x / 100 - w.clientWidth / 2), behavior: 'smooth' }); }
const ROOMS = {
  fouille: { img: 'img/R-FOUILLE.jpg', ratio: 1800 / 1013, amb: 'fouille', where: 'LA PIERRE LEVÉE · AUJOURD’HUI', focus: 45,
    narr: 'Au pied de la Pierre levée, le chantier de fouille.',
    hello: 'Sami a l’air débordé, et sa bâche est pleine de trouvailles. Fouille un peu autour de toi.',
    nav: () => [null, null],
    hs: [
      { id: 'menhir', x: 44, y: 52, lab: 'La Pierre levée', say: 'Trois mètres et demi de granite, debout depuis plus de cinq mille ans. Sans grue, sans camion. Comment ont-ils fait ?' },
      { id: 'cupule', x: 46.8, y: 38.5, lab: 'Un petit creux rond', say: 'Un petit creux bien rond, creusé exprès dans la pierre. Pour quoi faire ? Mystère.' },
      { id: 'source', x: 12, y: 62, lab: 'La fontaine', say: 'L’eau sort de la pierre, ici. C’est elle qui a donné son nom au lieu : les Sources.' },
      { id: 'tamis', x: 44, y: 92, lab: 'Les tamis', say: 'Des tamis : on y passe la terre pour ne rien rater. Même une graine.', note: 'Les archéologues tamisent la terre de la fouille pour ne rien perdre, même les graines.' },
      { id: 'tranchee', x: 62, y: 82, lab: 'La tranchée', say: 'La tranchée de Sami. Sur la paroi, des couches de terre de couleurs différentes, comme les pages d’un livre posé à plat.', note: 'Dans une fouille, chaque couche de terre correspond à une époque. Plus on creuse, plus on recule dans le temps.' },
      { id: 'brouette', x: 63, y: 69, lab: 'La brouette', say: 'Une brouette et des seaux. La terre qu’on enlève, on ne la jette pas n’importe où.' },
      { id: 'poteaux', x: 73, y: 46, lab: 'Les poteaux', say: 'Des poteaux électriques. Pas très Néolithique, tout ça.' },
      { id: 'chene', x: 88, y: 32, lab: 'Le vieux chêne', say: 'Un vieux chêne. Deux cents ans, peut-être. La pierre est vingt-cinq fois plus vieille.' },
      { id: 'bache', x: 38, y: 86, lab: 'La bâche de Sami', act: 'bache' },
      { id: 'gravure', x: 45.5, y: 30, lab: 'La gravure du soleil', act: 'gravure' }
    ] },
  village: { img: 'img/R-VILLAGE.jpg', ratio: 1800 / 1013, amb: 'village', where: 'LE VILLAGE · VERS 3800 AV. J.-C.', focus: 50,
    narr: 'Le village de la pierre, plus de cinq mille ans plus tôt.',
    hello: 'Pas un clou, pas une roue, pas un bout de métal. Et pourtant, tout un village. Ama nous attend chez sa mère.',
    nav: () => [null, ['Chez Nella →', 'maison']],
    hs: [
      { id: 'pierre', x: 49, y: 84, lab: 'La grande pierre', say: 'La grande pierre, couchée sur ses rondins et ficelée de cordes. Pas de roue : on l’a tirée à la force des bras.', note: 'Au Néolithique, pas de roue : la grande pierre a voyagé sur des rondins, tirée à la corde.' },
      { id: 'creux', x: 50, y: 75, lab: 'Le petit creux', say: 'Le petit creux rond est déjà là. Le même que sur la Pierre levée, aujourd’hui !' },
      { id: 'fosse', x: 50, y: 66, lab: 'Le grand trou', say: 'Un trou profond, juste à côté de la pierre. C’est là qu’on la dressera.' },
      { id: 'maisons', x: 42, y: 49, lab: 'Les maisons', say: 'Des maisons rectangulaires : des poteaux de chêne, des murs de branches tressées et de terre, un toit de chaume. Pas une fenêtre.', note: 'Les maisons du Néolithique : poteaux de bois, murs de branches tressées couverts de terre, toit de chaume.' },
      { id: 'champs', x: 58, y: 57, lab: 'Les champs', say: 'Des champs, gagnés sur la forêt à la hache de pierre. Pas encore semés.', note: 'Les premiers agriculteurs défrichent la forêt pour faire leurs champs, avec des haches de pierre polie.' },
      { id: 'chevres', x: 93, y: 55, lab: 'L’enclos', say: 'Des chèvres, dans un enclos de branches tressées. Les premiers éleveurs !', note: 'Au Néolithique, on élève des chèvres, des moutons, des bœufs et des cochons.' },
      { id: 'source', x: 15, y: 62, lab: 'La source', say: 'La source. La même qu’aujourd’hui, cinq mille ans plus tard. L’eau, elle, n’a pas changé.' },
      { id: 'foret', x: 28, y: 36, lab: 'La forêt', say: 'La forêt, tout autour. Chaque champ, il a fallu l’arracher à ces arbres.' },
      { id: 'nella', x: 69, y: 50, lab: 'La maison de Nella', door: 'maison' }
    ] },
  maison: { img: 'img/R-MAISON.jpg', ratio: 1800 / 1013, amb: 'maison', where: 'CHEZ NELLA, LA POTIÈRE', focus: 40,
    narr: 'Chez Nella, la mère d’Ama.',
    hello: 'Il fait bon, ici : ça sent le feu de bois et le grain écrasé. Ama cherche quelque chose, là-haut, sur la grande poutre.',
    nav: () => [null, null],
    hs: [
      { id: 'pots', x: 18, y: 37, lab: 'Les poteries', say: 'Des poteries à fond rond, modelées à la main. Nella n’a pas de tour de potier : ça n’existe pas encore.', note: 'Au Néolithique, les poteries sont modelées à la main, sans tour.' },
      { id: 'meule', x: 18, y: 79, lab: 'La meule', say: 'Une meule : on écrase le grain en frottant la pierre du dessus. Et voilà de la farine !', note: 'On écrase le grain sur une meule de pierre pour faire de la farine.' },
      { id: 'noisettes', x: 11, y: 92, lab: 'Les noisettes', say: 'Des noisettes, ramassées en forêt et gardées pour l’hiver. Avec la farine, c’est la réserve du village.' },
      { id: 'feu', x: 55, y: 78, lab: 'Le foyer', say: 'Le foyer, au milieu de la maison. Pas de cheminée : la fumée s’en va par le toit.' },
      { id: 'poissons', x: 66, y: 42, lab: 'Les poissons', say: 'Des poissons qui sèchent. La rivière nourrit aussi le village.' },
      { id: 'herbes', x: 40, y: 38, lab: 'Les herbes', say: 'Des herbes qui sèchent la tête en bas. Pour parfumer, ou pour soigner.' },
      { id: 'peaux', x: 44, y: 58, lab: 'Les peaux roulées', say: 'Des peaux roulées. Pas de tissu ici : on s’habille de cuir et de fourrure.', note: 'Le village d’Ama ne connaît pas encore le tissu : on s’habille de cuir et de peaux.' },
      { id: 'poutre', x: 50, y: 14, lab: 'La grande poutre', act: 'fagot' }
    ] },
  source: { img: 'img/R-SOURCE.jpg', ratio: 1800 / 1013, amb: 'source', where: 'LA SOURCE · L’APRÈS-MIDI', focus: 45,
    narr: 'En bas du village, là où l’eau sort de la roche.',
    hello: 'La fosse aux semences, fermée par un couvercle d’argile. Regarde bien autour, avant de l’ouvrir.',
    nav: () => [null, null],
    hs: [
      { id: 'eau', x: 18, y: 62, lab: 'La source', say: 'L’eau sort de la roche, glacée. Elle ne s’arrête jamais, même l’hiver.' },
      { id: 'ruisseau', x: 32, y: 80, lab: 'Le ruisseau', say: 'Le ruisseau déborde de partout. Le sol est gorgé d’eau, jusqu’au bord de la fosse.', note: 'Autour de la fosse aux semences, le sol est gorgé d’eau : la source déborde.' },
      { id: 'flaques', x: 82, y: 74, lab: 'Les flaques', say: 'Des flaques tout autour de la fosse. Hmm. Je n’aimerais pas dormir là-dedans.' },
      { id: 'neige', x: 88, y: 62, lab: 'La neige', say: 'La neige fond. C’est la fin de l’hiver : bientôt le temps de semer.' },
      { id: 'village', x: 55, y: 30, lab: 'Le village', say: 'Le village, juste au-dessus. On a creusé la fosse tout près de l’eau, pour qu’elle reste fraîche.' },
      { id: 'couvercle', x: 61, y: 69, lab: 'Le couvercle d’argile', act: 'couvercle' }
    ] }
};

/* ---------------- Actions ---------------- */
const ACTS = {
  bache() { startSeq(SEQ.p2b, () => fouille(), 'LA FOUILLE'); },
  gravure() { FLOW.BASCULE(); },
  fagot() { startSeq(SEQ.p4b, () => batons(), 'CHEZ NELLA'); },
  couvercle() { S.fosse = true; playSnd('couvercle', .9); startSeq(SEQ.p5b, () => FLOW.COUPELLES(), 'LA FOSSE'); }
};
/* la gravure du soleil, toute fraîche, sur la Pierre levée ; elle brille une fois la fouille remise en ordre */
const goRoom0 = goRoom;
goRoom = function (id, first) { goRoom0(id, first); document.querySelectorAll('#scene .gravure').forEach(g => g.remove()); if (id === 'fouille') setTimeout(() => { const sc = $('#scene'); if (S.room !== 'fouille' || sc.querySelector('.gravure')) return;
  const g = document.createElement('div'); g.className = 'gravure' + (S.e1 ? ' brille' : ''); g.style.left = '45.5%'; g.style.top = '29%';
  g.innerHTML = '<svg viewBox="0 0 60 36" aria-hidden="true"><path d="M8 30 H52 M14 30 A16 16 0 0 1 46 30 M30 12 V3 M19 15 L13 7 M41 15 L47 7 M12 23 L4 19 M48 23 L56 19"/></svg>'; sc.appendChild(g); }, first ? 40 : 380); };
const hot0 = hot;
hot = function (h, b) { hot0(h, b); if (h.after) h.after(); };

/* ---------------- Effets propres au chapitre ---------------- */
function onPanel(p, fr) {
  if (p.fx === 'froid') { fr.classList.add('froid'); bourdon(true); coeur(p.coeur || 4); if (p.hold) R.hold = Date.now() + p.hold; if (p.sting) playSnd('sting_ombre', .8); }
  else bourdon(false);
  if (p.give) setTimeout(() => { if (p.give === 'grain') gotObj('grain', 'Un grain de blé'); else if (p.give === 'planche') note('Brann a sorti la planche de son père : huit levers de soleil gravés, un toutes les lunes et demie.'); else frag(+p.give); }, 900);
  if (p.snd2) setTimeout(() => playSnd(p.snd2, .9), 400);
}

/* ---------------- Sauvegarde après la matinée ---------------- */
function sauver() { try { localStorage.setItem(SAVE4, JSON.stringify({ v: 1, stage: 'source', C: { code: C.code, objets: C.objets, notes: C.notes, appris: C.appris } })); } catch (e) { /* stockage indisponible */ } }
function reprise() { try { const s = JSON.parse(localStorage.getItem(SAVE4) || 'null'); return s && s.v === 1 && s.stage === 'source' ? s : null; } catch (e) { return null; } }
(() => { const s = reprise(), b = $('#bResume'); if (!s || !b) return; b.hidden = false;
  b.onclick = () => { audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(true); Object.assign(C, s.C); S.e1 = S.e2 = S.bascule = true; FLOW.FOSSE(); }; })();

/* ---------------- Le fil du chapitre ---------------- */
const mk = (arr, props) => arr.map((p, i) => Object.assign({}, p, typeof props === 'function' ? props(i) : props));
const SEQ = {
  p1: mk(P.p1, i => ({ amb: 'museum', fx: ['push', 'swoop', 'push', null][i], at: [[55, 45], null, [60, 45], null][i] })),
  p2a: mk(P.p2.slice(0, 3), i => ({ amb: 'fouille', fx: ['pan', 'push', 'push'][i], at: [null, [45, 50], [55, 55]][i] })),
  p2b: mk(P.p2.slice(3), { amb: 'fouille', fx: 'shake' }),
  p3: mk(P.p3, i => ({ amb: i < 2 ? 'fouille' : 'village', ev: ['glow', 'bascule', null, null][i], era: 'village', fx: [null, null, 'pan', 'push'][i], at: [null, null, null, [75, 50]][i] })),
  p4a: mk(P.p4.slice(0, 3), i => ({ amb: 'village', fx: ['pan', 'bounce', 'push'][i], at: [null, null, [30, 50]][i] })),
  p4b: mk(P.p4.slice(3), { amb: 'maison', fx: 'flicker', at: [40, 40] }),
  p5a: mk(P.p5.slice(0, 1), { amb: 'source', fx: 'pan' }),
  p5b: mk(P.p5.slice(1), i => ({ amb: 'source', fx: ['push', 'shake', 'push'][i], at: [[45, 70], null, [40, 50]][i] })),
  /* chez Nella : après « Prenez-en une poignée », Ama explique l'expérience (sa bulle remplace celle de sa mère) */
  p6a: mk([Object.assign({}, P.p6[0], { solo: true, items: P.p6[0].items.concat(mkBulle(8, 6, 280, 120, 188, 162, 'Six coupelles de graines. Dans chacune, on change une seule chose : la terre sèche, le froid, l’eau, le noir… ou les graines de la fosse !', 14)) }), P.p6[1], P.p6[2]], i => ({ amb: 'maison', fx: ['flicker', 'push', 'glow'][i], at: [[55, 70], [40, 40], [45, 65]][i], give: i === 2 ? '3' : null })),
  semaine: [{ card: '<div class="jours"><b>Une semaine plus tard.</b><div class="defile">' + '☀︎☾'.repeat(7).split('').map((c, i) => `<i style="animation-delay:${i * .28}s">${c}</i>`).join('') + '</div><span class="note">Chaque jour, Ama arrose les coupelles qui doivent l’être, et Kel les surveille.</span></div>', amb: 'village' }],
  p6b: mk(P.p6.slice(3), { amb: 'village', fx: 'bounce' }),
  p7: mk(P.p7, i => ({ amb: 'soir', fx: ['flicker', 'push', 'push', 'pan'][i], at: [[50, 60], [60, 40], [40, 55], null][i], give: i === 2 ? 'planche' : null })),
  p8: mk(P.p8, i => ({ amb: i === 0 ? 'nuit' : 'frisson', mus: i === 1 || i === 2 ? 'silence' : null, fx: [null, 'froid', 'froid', null][i], hold: [0, 3500, 4500, 0][i], coeur: [0, 4, 6, 0][i], sting: i === 1 })),
  p9a: mk(P.p9.slice(0, 2), i => ({ amb: 'aube', fx: ['sun', 'shake'][i], at: [[62, 20], null][i], snd: i === 1 ? 'corde' : null })),
  p9b: mk(P.p9.slice(2), i => ({ amb: 'aube', fx: 'push', at: [[35, 70], [50, 60]][i], give: ['4', 'grain'][i] })),
  p10a: mk(P.p10.slice(0, 3), i => ({ amb: i < 2 ? 'auj' : 'museum', ev: i === 0 ? 'bascule2' : null, era: 'auj', fx: [null, 'push', 'push'][i], at: [null, [70, 40], [55, 50]][i] })),
  p10b: mk(P.p10.slice(4), { amb: 'museum', fx: 'push', at: [55, 75] })
};
const FLOW = {
  START() { FLOW.NOM(); },
  NOM() { modal(`<h3>Ton nom de code</h3><p class="desc">Le même que dans ton carnet ? Douze lettres au plus. Jamais ton vrai nom.</p><input id="codeIn" maxlength="12" autocomplete="off" class="codein" value="${jeuCode()}" aria-label="Ton nom de code d’enquêteur"><div style="margin-top:12px"><button class="mbtn main" onclick="setCode()">Ouvrir mon carnet</button></div>`, 'lock1'); $('#genBox').dataset.lock = 1; setTimeout(() => $('#codeIn').focus(), 100); },
  FOUILLE() { startSeq(SEQ.p1, () => startSeq(SEQ.p2a, () => goRoom('fouille', true), 'LA PIERRE LEVÉE'), 'LE MUSÉE · LE MATIN'); },
  BASCULE() { S.bascule = true; startSeq(SEQ.p3, () => startSeq(SEQ.p4a, () => goRoom('village', true), 'LE VILLAGE'), 'LA BASCULE'); },
  SAUVE() { sauver(); show('reader'); $('#where').textContent = 'FIN DE LA MATINÉE'; $('#dots').innerHTML = ''; ambience('maison');
    $('#stage').innerHTML = `<div class="card parch"><b>Fin de la matinée.</b> La réserve tiendra jusqu’à la moisson, mais les semences ne lèvent pas. Deux fragments de la page sont à l’abri. Ta partie est enregistrée sur cet appareil : tu pourras reprendre ici, à la source.${arch('Trente-huit paniers, et pas une graine à semer. Allons voir cette fosse.')}<div style="margin-top:14px"><button class="mbtn main" onclick="FLOW.FOSSE()">Descendre à la source →</button></div></div>`;
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden'; },
  FOSSE() { startSeq(SEQ.p5a, () => goRoom('source', true), 'LA SOURCE'); },
  COUPELLES() { startSeq(SEQ.p6a, () => startSeq(SEQ.semaine, () => startSeq(SEQ.p6b, () => graines(), 'UNE SEMAINE PLUS TARD'), 'UNE SEMAINE PLUS TARD'), 'CHEZ NELLA'); },
  CONSEIL() { startSeq(SEQ.p7, FLOW.NUIT, 'LE CONSEIL · LE SOIR'); },
  NUIT() { startSeq(SEQ.p8, () => calendrier(), 'LA NUIT DE LA PIERRE'); },
  SEMAILLES() { startSeq(SEQ.p9a, () => corde(), 'LE JOUR DES SEMAILLES'); },
  DRESSEE() { startSeq(SEQ.p9b, FLOW.RETOUR, 'LE JOUR DES SEMAILLES'); },
  RETOUR() { startSeq(SEQ.p10a, () => pageLeonie(), 'DE RETOUR'); },
  BILLET() { startSeq(SEQ.p10b, FLOW.FIN, 'LE MUSÉE'); },
  FIN() {
    show('reader'); $('#where').textContent = 'FIN DU CHAPITRE 4'; $('#dots').innerHTML = ''; ambience('museum'); music('mystere'); try { localStorage.removeItem(SAVE4); } catch (e) {}
    $('#stage').innerHTML = `<div class="card parch"><b>Fin du chapitre 4 · La Pierre levée.</b> Quatre pages de moins. « La suivante n’a jamais dormi sous Mirebourg : elle a traversé la mer, au fond d’une coupe où veille un oiseau de nuit. »<span class="note">Le chapitre 5, La Chouette d’Athéna, t’attend aussi en version immersive.</span><div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap"><a class="mbtn main" href="../c5/index.html" style="text-decoration:none;display:inline-flex;align-items:center">Chapitre 5 immersif</a><button class="mbtn" onclick="document.querySelector('#bCarnet').click()">Mon carnet</button><a class="mbtn" href="../../#menu" style="text-decoration:none;display:inline-flex;align-items:center">Menu du jeu</a></div></div>`;
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden';
    note('Fin du chapitre 4. Un oiseau de nuit… Archibald n’a pas l’air ravi.', true);
  }
};
function setCode() { const v = ($('#codeIn').value || '').trim().slice(0, 12); if (!v) { $('#codeIn').focus(); return; } C.code = v; delete $('#genBox').dataset.lock; closeModal(); fx('pick'); note('Je m’appelle ' + v + '. Quatrième enquête : la page suivante dort près d’une pierre dressée.', true); FLOW.FOUILLE(); }

/* ---------------- Lien avec le jeu : même appareil, même stockage local, rien n'est envoyé ---------------- */
function jeuCode() { try { const s = JSON.parse(localStorage.getItem('borne-oubliee.chapitre1.v1') || '{}'); return String(s.codeName || '').replace(/[<>"&]/g, '').slice(0, 12); } catch (e) { return ''; } }
