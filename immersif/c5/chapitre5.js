'use strict';
/* Chapitre 5 · La Chouette d'Athéna : contenu de la version immersive (le moteur est dans ../moteur/).
   Les lieux à fouiller utilisent les vues de lieux du chapitre ; les énigmes sont dans enigmes5.js. */

const SAVE5 = 'borne-oubliee.immersif5.v1';
Object.assign(C, { appris: [] });
Object.assign(S, { e1: false, e2: false, e3: false, e4: false, bascule: false, client: false });

/* ---------------- Carnet ---------------- */
const OBJ5 = [['frag1', 'Le premier fragment', 'Sous le socle du skyphos, dans la vitrine de la salle grecque.'],
  ['frag2', 'Le deuxième fragment', 'Dans la boîte de Philon, sous les oboles : un papier qu’il croyait blanc.'],
  ['frag3', 'Le troisième fragment', 'Glissé dans une fente des planches de l’enclos du vote.'],
  ['frag4', 'Le quatrième fragment', 'Au fond du panier de l’homme au manteau vert, sous la paille.'],
  ['obole', 'Une obole', 'Nikias te l’a glissée dans la main, le soir du vote.'],
  ['page5', 'La page de Léonie', 'Les quatre fragments réunis : la page est complète.']];
function renderCarnet() {
  $('#ctitle').textContent = C.code ? 'Carnet de ' + C.code : 'Mon carnet';
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === C.tab));
  let h = '';
  if (C.tab === 'obj') { const got = OBJ5.filter(o => C.objets[o[0]]); h = got.length ? got.map(o => `<p style="margin:10px 0 4px"><b>${o[1]}</b> — ${o[2]}</p>`).join('') : '<p class="empty">Rien pour l’instant.</p>'; }
  if (C.tab === 'appris') h = C.appris.length ? '<p style="margin:4px 0 10px">Ce que tu as appris à Athènes :</p>' + C.appris.map(t => `<div class="pv">${t}</div>`).join('') : '<p class="empty">Rien encore : Athènes t’attend.</p>';
  if (C.tab === 'notes') h = '<div class="notes">' + C.notes.map((t, i) => `<p class="${i === C.fresh ? 'new' : ''}">${t}</p>`).join('') + '</div>';
  $('#cbody').innerHTML = h; C.fresh = -1;
}
function frag(n) { gotObj('frag' + n, OBJ5[n - 1][1]); }
function appris(t) { if (!C.appris.includes(t)) C.appris.push(t); }

/* les personnages qui parlent dans la barre du bas (portrait + nom) */
const PERS = { ferrand: { n: 'Mme Ferrand', img: 'img/P-FERRAND.jpg' }, nikias: { n: 'Nikias', img: 'img/P-NIKIAS.jpg' }, philon: { n: 'Philon', img: 'img/P-PHILON.jpg' },
  demaretos: { n: 'Démarètos', img: 'img/P-DEMARETOS.jpg' }, glauke: { n: 'Glaukè', img: 'img/P-GLAUKE.jpg' } };

/* la page de Léonie : les mots anglais se touchent pour être traduits */
const GLOSS = { the: 'le, la', potter: 'potier', makes: 'fait, fabrique', beautiful: 'beaux, belles', cups: 'coupes', but: 'mais', he: 'il', cannot: 'ne peut pas',
  vote: 'voter', in: 'à, dans', athens: 'Athènes', people: 'peuple, gens', decide: 'décident', not: 'pas', all: 'tout, tous' };

/* ---------------- Lieux ---------------- */
function hideHot(h) { return (h.act === 'vitrine' && S.e1) || (h.act === 'chouette' && !S.e1) || (h.act === 'client' && (!S.client || S.e2)) || (h.act === 'enclos' && S.e3); }
function addHs(id) { const h = ROOMS[S.room].hs.find(x => x.id === id), sc = $('#scene'); if (!h || sc.querySelector(`[data-hs="${id}"]`)) return;
  const b = document.createElement('button'); b.className = 'hs'; b.dataset.hs = id; b.style.left = h.x + '%'; b.style.top = h.y + '%'; b.setAttribute('aria-label', h.lab); b.innerHTML = `<span class="lab">${h.lab}</span>`; b.onclick = e => { e.stopPropagation(); hot(h, b); }; sc.appendChild(b);
  const w = $('#roomWrap'); if (w && w.scrollWidth > w.clientWidth) w.scrollTo({ left: Math.max(0, sc.clientWidth * h.x / 100 - w.clientWidth / 2), behavior: 'smooth' }); }
/* l'atelier : après trois endroits regardés, un client arrive */
function vuAtelier() { if (S.room !== 'atelier' || S.client) return; const n = ROOMS.atelier.hs.filter(h => !h.act && S.seen[h.id]).length; if (n >= 3) { S.client = true; setTimeout(() => { say('Quelqu’un entre dans la cour, une bourse à la main. Un client !'); addHs('client'); }, 900); } }
const ROOMS = {
  salle: { img: 'img/R-SALLE.jpg', ratio: 1800 / 1012, amb: 'museum', where: 'LA SALLE GRECQUE · AUJOURD’HUI', focus: 50,
    narr: 'La salle grecque du musée de Mirebourg, premier étage.',
    hello: 'Cinq vases dans la vitrine ouverte, et leurs étiquettes tombées au fond. Regarde-les bien avant de les remettre en ordre.',
    nav: () => [null, null],
    hs: [
      { id: 'v1', x: 30, y: 47, lab: 'Le grand vase pointu', say: 'Haut, étroit, deux anses, et un pied en pointe. Il ne tient même pas debout tout seul ! On l’a posé sur un support.' },
      { id: 'v2', x: 40, y: 53, lab: 'Le vase aux femmes', say: 'Des femmes qui remplissent leurs vases à une fontaine. Et compte ses anses : une, deux… trois !' },
      { id: 'v3', x: 52, y: 52, lab: 'Le vase au coq', say: 'Une ouverture immense, et un coq. Le coq, c’est l’oiseau du matin : il chante au lever du soleil.' },
      { id: 'v4', x: 64, y: 52, lab: 'Le vase mince', say: 'Mince comme une bouteille, une seule anse, un goulot minuscule. Rien ne doit couler trop vite, là-dedans.' },
      { id: 'v5', x: 75, y: 63, lab: 'La petite coupe', say: 'Petite et profonde. Une anse couchée d’un côté, une anse debout de l’autre. Et cette chouette… on dirait qu’elle pâlit.' },
      { id: 'fenetre', x: 15, y: 30, lab: 'La fenêtre', say: 'La lumière du matin. Trois matins de suite, Mme Ferrand a trouvé une vitrine ouverte. Rien de volé.' },
      { id: 'cotes', x: 4, y: 40, lab: 'Les autres vitrines', say: 'Des assiettes, des lampes à huile. Tout ce qu’on mangeait et buvait, il y a deux mille cinq cents ans.' },
      { id: 'vitrine', x: 47, y: 76, lab: 'Les étiquettes tombées', act: 'vitrine' },
      { id: 'chouette', x: 75, y: 63, lab: 'La chouette du skyphos', act: 'chouette' }
    ] },
  atelier: { img: 'img/R-ATELIER.jpg', ratio: 1800 / 1012, amb: 'atelier', where: 'L’ATELIER DE PHILON · 443 AV. J.-C.', focus: 45,
    narr: 'Le quartier des potiers, au bord d’Athènes. L’atelier de Philon s’éveille.',
    hello: 'Nikias nous fait visiter. Ça sent la fumée et la terre mouillée. Regarde partout !',
    nav: () => [null, null],
    hs: [
      { id: 'four', x: 60, y: 70, lab: 'Le four', say: 'Le four à poterie. Dedans, il fait plus chaud que dans n’importe quelle cuisine : la terre y devient dure comme de la pierre.', note: 'Les potiers d’Athènes cuisent leurs vases dans un four, à très haute température : l’argile y devient dure.', after: vuAtelier },
      { id: 'tour', x: 42, y: 84, lab: 'Le tour', say: 'Le tour du potier. Un apprenti le fait tourner à la main pendant que le potier façonne. Nikias, souvent !', note: 'Le potier façonne ses vases sur un tour qu’un apprenti fait tourner à la main.', after: vuAtelier },
      { id: 'coupes', x: 27, y: 72, lab: 'Les coupes qui sèchent', say: 'Des coupes toutes fraîches, posées à sécher au soleil. Si on les cuisait mouillées, elles éclateraient.', after: vuAtelier },
      { id: 'etagere', x: 75, y: 58, lab: 'L’étagère', say: 'Des vases peints : figures rouges sur fond noir. On peint le fond en noir, et les personnages gardent la couleur de l’argile.', note: 'Sur les vases à figures rouges, le fond est peint en noir et les personnages gardent la couleur de l’argile.', after: vuAtelier },
      { id: 'jarres', x: 92, y: 69, lab: 'Les grandes jarres', say: 'De grandes jarres, pour garder l’huile ou le grain. Elles sont plus grandes que Nikias.', after: vuAtelier },
      { id: 'acropole', x: 66, y: 20, lab: 'L’Acropole', say: 'Là-haut, sur l’Acropole, un temple en chantier, avec ses échafaudages et ses grues de bois : le Parthénon. Il n’est pas fini !', note: 'En 443 av. J.-C., le Parthénon est en chantier sur l’Acropole : commencé vers 447, il est consacré vers 438.', after: vuAtelier },
      { id: 'bois', x: 53, y: 75, lab: 'Le bois', say: 'Des bûches pour le four. Un four de potier mange une forêt entière dans l’année !', after: vuAtelier },
      { id: 'client', x: 14, y: 62, lab: 'Un client arrive', act: 'client' }
    ] },
  tessons: { img: 'img/R-TESSONS.jpg', ratio: 1800 / 1012, amb: 'tessons', where: 'DERRIÈRE L’ATELIER · L’APRÈS-MIDI', focus: 45,
    narr: 'Derrière l’atelier, le tas des pots ratés.',
    hello: 'Une montagne d’éclats. Nikias dit que n’importe qui peut se servir. Hmm.',
    nav: () => [null, ['Vers l’agora →', 'AGORA']],
    hs: [
      { id: 'tas', x: 40, y: 70, lab: 'Le tas d’éclats', say: 'Des milliers de tessons : des morceaux de pots cassés. On écrit dessus comme sur un brouillon. Ça ne coûte rien !', note: 'Un tesson, c’est un éclat de poterie cassée. À Athènes, on s’en sert comme d’un brouillon pour écrire.' },
      { id: 'chouettes', x: 36, y: 80, lab: 'Des éclats peints', say: 'Tiens, des bouts de coupes à la chouette. Il en manque beaucoup, on dirait qu’on s’est servi.' },
      { id: 'jarre', x: 64, y: 86, lab: 'La jarre fendue', say: 'Une jarre fendue au four. Ratée : elle finira en tessons, elle aussi.' },
      { id: 'echelle', x: 66, y: 64, lab: 'L’échelle', say: 'Une échelle contre le mur. Pour réparer le toit… ou pour regarder par-dessus.' },
      { id: 'acropole', x: 66, y: 20, lab: 'L’Acropole', say: 'Toujours le chantier, là-haut. Des centaines d’ouvriers, des tailleurs de pierre, des sculpteurs. Toute la ville en parle.' },
      { id: 'porte', x: 92, y: 62, lab: 'La porte du fond', say: 'Une porte vers la ruelle. C’est par là qu’est passé l’homme au manteau vert, hier soir.' }
    ] },
  agora: { img: 'img/R-AGORA.jpg', ratio: 1800 / 1012, amb: 'agora', where: 'L’AGORA · LE MATIN DU VOTE', focus: 50,
    narr: 'L’agora, le cœur d’Athènes. Ce matin, on y vote.',
    hello: 'Toute la ville est là. Les citoyens se pressent vers l’enclos de planches, au milieu. Regarde autour de toi avant d’y aller.',
    nav: () => [null, null],
    hs: [
      { id: 'tholos', x: 13, y: 63, lab: 'Le bâtiment rond', say: 'La Tholos : les conseillers de la cité y mangent et y dorment, à tour de rôle. Il y en a toujours qui veillent, jour et nuit.', note: 'Dans la Tholos, le bâtiment rond de l’agora, des conseillers veillent sur la cité jour et nuit, à tour de rôle.' },
      { id: 'temple', x: 17, y: 34, lab: 'Le temple en chantier', say: 'Encore un temple en chantier, sur la colline. Athènes est riche, en ce moment : elle construit partout.' },
      { id: 'stoa', x: 64, y: 57, lab: 'Le long portique', say: 'Un portique : un toit posé sur des colonnes. On s’y abrite du soleil, on discute, on fait ses affaires.', note: 'Le portique (la stoa) : un long toit sur des colonnes, où les Athéniens se retrouvent pour discuter.' },
      { id: 'platanes', x: 42, y: 52, lab: 'Les platanes', say: 'Des platanes, plantés pour faire de l’ombre. En ce moment, ils n’ont plus une feuille : c’est la fin de l’hiver.' },
      { id: 'acropole', x: 66, y: 18, lab: 'L’Acropole', say: 'Le Parthénon, sous ses échafaudages. Il domine toute l’agora.' },
      { id: 'maisons', x: 90, y: 40, lab: 'Les maisons', say: 'Des maisons de briques crues sur un socle de pierre, avec des toits de tuiles. Des rues étroites, pas de trottoirs.', note: 'Les maisons d’Athènes : des murs de briques crues sur un socle de pierre, des toits de tuiles.' },
      { id: 'enclos', x: 47, y: 72, lab: 'L’enclos du vote', act: 'enclos' }
    ] }
};

/* ---------------- Actions ---------------- */
const ACTS = {
  vitrine() { vases(); },
  chouette() { FLOW.BASCULE(); },
  client() { startSeq(SEQ.p4b, () => monnaie(), 'LA COMMANDE'); },
  enclos() { enclos(); }
};
/* la chouette du skyphos brille une fois les étiquettes remises */
const goRoom0 = goRoom;
goRoom = function (id, first) { goRoom0(id, first); document.querySelectorAll('#scene .lueur5').forEach(g => g.remove());
  if (id === 'salle' && S.e1) setTimeout(() => { const sc = $('#scene'); if (S.room !== 'salle' || sc.querySelector('.lueur5')) return;
    const g = document.createElement('div'); g.className = 'lueur5'; g.style.left = '75%'; g.style.top = '61%'; sc.appendChild(g); }, first ? 40 : 380); };
const hot0 = hot;
hot = function (h, b) { hot0(h, b); if (h.after) h.after(); };

/* ---------------- Effets propres au chapitre ---------------- */
function onPanel(p, fr) {
  if (p.fx === 'froid') { fr.classList.add('froid'); bourdon(true); coeur(p.coeur || 4); if (p.hold) R.hold = Date.now() + p.hold; if (p.sting) playSnd('sting_ombre', .8); }
  else bourdon(false);
  if (p.give) setTimeout(() => { if (p.give === 'obole') gotObj('obole', 'Une obole', true); }, 900);
  if (p.snd2) setTimeout(() => playSnd(p.snd2, .9), 400);
}

/* ---------------- Sauvegarde après la matinée ---------------- */
function sauver() { try { localStorage.setItem(SAVE5, JSON.stringify({ v: 1, stage: 'tessons', C: { code: C.code, objets: C.objets, notes: C.notes, appris: C.appris } })); } catch (e) { /* stockage indisponible */ } }
function reprise() { try { const s = JSON.parse(localStorage.getItem(SAVE5) || 'null'); return s && s.v === 1 && s.stage === 'tessons' ? s : null; } catch (e) { return null; } }
(() => { const s = reprise(), b = $('#bResume'); if (!s || !b) return; b.hidden = false;
  b.onclick = () => { audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(true); Object.assign(C, s.C); S.e1 = S.e2 = S.bascule = S.client = true; FLOW.TESSONS(); }; })();

/* ---------------- Le fil du chapitre ---------------- */
const mk = (arr, props) => arr.map((p, i) => Object.assign({}, p, typeof props === 'function' ? props(i) : props));
const SEQ = {
  p1: mk(P.p1, i => ({ amb: 'museum', fx: ['push', 'push', 'bounce', 'pan'][i], at: [[45, 60], [80, 30], [55, 40], null][i] })),
  p2: mk(P.p2, i => ({ amb: 'museum', fx: ['pan', 'push', 'push', 'push'][i], at: [null, [55, 70], [40, 50], [40, 40]][i] })),
  p3: mk(P.p3, i => ({ amb: i < 3 ? 'museum' : 'atelier', ev: [null, 'glow', 'bascule', null][i], era: 'roman', fx: ['push', 'push', null, 'pan'][i], at: [[70, 60], [60, 50], null, null][i] })),
  p4a: mk(P.p4, i => ({ amb: 'atelier', fx: ['push', 'bounce', 'push', 'push'][i], at: [[60, 40], [75, 60], [45, 60], [40, 45]][i] })),
  p4b: mk(P.p5, i => ({ amb: 'atelier', fx: ['push', 'push', 'push', 'push'][i], at: [[45, 50], [55, 45], [55, 45], [30, 50]][i], snd2: i === 3 ? 'pieces' : null })),
  p5: mk(P.p6, i => ({ amb: 'tessons', fx: ['pan', 'push', 'push', 'pan'][i], at: [null, [60, 50], [45, 40], null][i] })),
  p6: mk(P.p7, i => ({ amb: 'agora', fx: ['pan', 'pan', 'push', 'push'][i], at: [null, null, [25, 50], [35, 40]][i] })),
  p7: mk(P.p8, i => ({ amb: 'agora', fx: ['pan', 'push', 'push', 'push'][i], at: [null, [50, 50], [55, 55], [50, 45]][i], snd2: i === 3 ? 'tesson' : null })),
  p8: mk(P.p9, i => ({ amb: 'agora', fx: ['shake', 'bounce', 'push', 'push'][i], at: [null, null, [65, 45], [55, 45]][i] })),
  p9: mk(P.p10, i => ({ amb: i < 3 ? 'soir' : 'atelier', fx: ['pan', 'push', 'push', 'push'][i], at: [null, [65, 40], [60, 40], [65, 40]][i] })),
  p9b: mk(P.p11, i => ({ amb: i < 1 ? 'atelier' : 'soir', fx: ['push', 'push', 'push', 'pan'][i], at: [[50, 55], [65, 40], [50, 55], [70, 40]][i], give: i === 2 ? 'obole' : null })),
  p10a: mk(P.p12.slice(0, 2), i => ({ amb: 'museum', ev: i === 0 ? 'bascule2' : null, era: 'today', fx: [null, 'push'][i], at: [null, [50, 50]][i] })),
  p10b: mk(P.p12.slice(2), i => ({ amb: 'museum', fx: ['push', 'push'][i], at: [[65, 40], [55, 45]][i] })),
  p11: mk(P.p13, i => ({ amb: i < 1 ? 'museum' : 'frisson', mus: i >= 2 ? 'silence' : null, fx: ['push', 'push', 'froid', 'push'][i], at: [[45, 45], [50, 45], null, [40, 40]][i], hold: [0, 0, 3200, 0][i], coeur: [0, 0, 4, 0][i], sting: i === 2 }))
};
const FLOW = {
  START() { FLOW.NOM(); },
  NOM() { modal(`<h3>Ton nom de code</h3><p class="desc">Le même que dans ton carnet ? Douze lettres au plus. Jamais ton vrai nom.</p><input id="codeIn" maxlength="12" autocomplete="off" class="codein" value="${jeuCode()}" aria-label="Ton nom de code d’enquêteur"><div style="margin-top:12px"><button class="mbtn main" onclick="setCode()">Ouvrir mon carnet</button></div>`, 'lock1'); $('#genBox').dataset.lock = 1; setTimeout(() => $('#codeIn').focus(), 100); },
  MUSEE() { startSeq(SEQ.p1, () => startSeq(SEQ.p2, () => goRoom('salle', true), 'LA SALLE GRECQUE'), 'LE MUSÉE · LE MATIN'); },
  BASCULE() { S.bascule = true; startSeq(SEQ.p3, () => startSeq(SEQ.p4a, () => goRoom('atelier', true), 'L’ATELIER DE PHILON'), 'LA BASCULE'); },
  SAUVE() { sauver(); show('reader'); $('#where').textContent = 'FIN DE LA MATINÉE'; $('#dots').innerHTML = ''; ambience('atelier');
    $('#stage').innerHTML = `<div class="card parch"><b>Fin de la matinée.</b> Douze coupes vendues, la monnaie est rendue. Deux fragments de la page sont à l’abri. Ta partie est enregistrée sur cet appareil : tu pourras reprendre ici, derrière l’atelier.${arch('Une chouette sur l’argent… et pas un seul corbeau. Allons voir ce tas d’éclats dont parle Nikias.')}<div style="margin-top:14px"><button class="mbtn main" onclick="FLOW.TESSONS()">Derrière l’atelier →</button></div></div>`;
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden'; },
  TESSONS() { startSeq(SEQ.p5, () => goRoom('tessons', true), 'LE TAS DE TESSONS'); },
  AGORA() { startSeq(SEQ.p6, () => goRoom('agora', true), 'L’AGORA'); },
  VOTE() { startSeq(SEQ.p7, () => startSeq(SEQ.p8, () => tessons(), 'LA PREUVE'), 'LE VOTE · MIDI'); },
  SOIR() { startSeq(SEQ.p9, () => startSeq(SEQ.p9b, FLOW.RETOUR, 'LES ADIEUX'), 'LE SOIR DU VOTE'); },
  RETOUR() { startSeq(SEQ.p10a, () => pageLeonie(), 'DE RETOUR'); },
  PORTRAIT() { startSeq(SEQ.p10b, () => startSeq(SEQ.p11, FLOW.FIN, 'LE PORTRAIT'), 'LE MUSÉE'); },
  FIN() {
    show('reader'); $('#where').textContent = 'FIN DU CHAPITRE 5'; $('#dots').innerHTML = ''; ambience('museum'); music('mystere'); try { localStorage.removeItem(SAVE5); } catch (e) {}
    $('#stage').innerHTML = `<div class="card parch"><b>Fin du chapitre 5 · La Chouette d’Athéna.</b> Cinq pages de moins. « La dernière attend là où tout a commencé, au pied de la borne, en 1868. »<span class="note">Le chapitre 6, La Dernière Page, arrive bientôt.</span><div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap"><button class="mbtn main" onclick="document.querySelector('#bCarnet').click()">Mon carnet</button><a class="mbtn" href="../../#menu" style="text-decoration:none;display:inline-flex;align-items:center">Menu du jeu</a></div></div>`;
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden';
    note('Fin du chapitre 5. Même écriture, même main… Archibald n’ose plus regarder les vitrines.', true);
  }
};
function setCode() { const v = ($('#codeIn').value || '').trim().slice(0, 12); if (!v) { $('#codeIn').focus(); return; } C.code = v; delete $('#genBox').dataset.lock; closeModal(); fx('pick'); note('Je m’appelle ' + v + '. Cinquième enquête : la page suivante a traversé la mer, au fond d’une coupe où veille un oiseau de nuit.', true); FLOW.MUSEE(); }

/* ---------------- Lien avec le jeu : même appareil, même stockage local, rien n'est envoyé ---------------- */
function jeuCode() { try { const s = JSON.parse(localStorage.getItem('borne-oubliee.chapitre1.v1') || '{}'); return String(s.codeName || '').replace(/[<>"&]/g, '').slice(0, 12); } catch (e) { return ''; } }
