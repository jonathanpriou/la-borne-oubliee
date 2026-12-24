'use strict';
/* Chapitre 3 · Le Feu de l’oppidum : contenu de la version immersive (le moteur est dans ../moteur/).
   Les lieux à fouiller utilisent pour l’instant des cases du livre, en attendant les grandes scènes Gemini.
   Les énigmes sont dans enigmes3.js. */

const SAVE3 = 'borne-oubliee.immersif3.v1';
Object.assign(C, { indices: [], mots: [] });
Object.assign(S, { e1: false, e2: false, e3: false, e4: false, goban: false });

/* ---------------- Carnet ---------------- */
const OBJ3 = [['frag1', 'Le premier fragment', 'Glissé dans un joint du rempart, derrière le motif.'], ['frag2', 'Le deuxième fragment', 'Gardé par Goban dans son coffret : l’étrangère au petit livre l’avait oublié à la forge.'],
  ['frag3', 'Le troisième fragment', 'Cloué sous une ruche, chez Matu.'], ['frag4', 'Le quatrième fragment', 'Une étincelle du grand feu l’a fait briller.'],
  ['fibule', 'La fibule de bronze', 'Une fibule de la forge de Goban. Cinto l’a accrochée à ton épaule : « Pour te souvenir. »'], ['page3', 'La page de Léonie', 'Les quatre fragments réunis : la page est complète.']];
const IND3 = { gardien: 'Le gardien de la porte : Lucius est sorti avec son mulet au coucher du soleil. Les portes ferment à la nuit.',
  traces: 'Les traces du mulet descendent jusqu’au gué de la rivière, et ne remontent pas.',
  matu: 'Matu allume son feu à l’aube, jamais avant, et n’a pas quitté son atelier.',
  abeilles: 'Matu : cette nuit, ses ruches ont grondé, quelqu’un les a bousculées. Elle, elle les enfume avant d’y toucher.',
  odeur: 'Matu : celui qui a apporté l’amphore sentait le charbon et le fer chaud.',
  nom: 'Sur l’amphore vide, quelqu’un a gratté des lettres grecques : ΔΑΝΟ.' };
function renderCarnet() {
  $('#ctitle').textContent = C.code ? 'Carnet de ' + C.code : 'Mon carnet';
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === C.tab));
  let h = '';
  if (C.tab === 'obj') { const got = OBJ3.filter(o => C.objets[o[0]]); h = got.length ? got.map(o => `<p style="margin:10px 0 4px"><b>${o[1]}</b> — ${o[2]}</p>`).join('') : '<p class="empty">Rien pour l’instant.</p>'; }
  if (C.tab === 'indices') h = C.indices.length ? C.indices.map(k => `<div class="pv">${IND3[k]}</div>`).join('') : '<p class="empty">Aucun indice pour l’instant.</p>';
  if (C.tab === 'mots') h = C.mots.length ? '<p style="margin:4px 0 10px">Des mots gaulois que tu dis sans le savoir :</p>' + C.mots.map(([g, f]) => `<p class="mot"><i>${g}</i> → <b>${f}</b></p>`).join('') : '<p class="empty">Pas encore de mot gaulois.</p>';
  if (C.tab === 'notes') h = '<div class="notes">' + C.notes.map((t, i) => `<p class="${i === C.fresh ? 'new' : ''}">${t}</p>`).join('') + '</div>';
  $('#cbody').innerHTML = h; C.fresh = -1;
}
function indice(k) { if (C.indices.includes(k)) return; C.indices.push(k); bump('Indice noté dans ton carnet'); if (S.room === 'porte') setNav(); }
function frag(n) { gotObj('frag' + n, OBJ3[n - 1][1]); }

/* les personnages qui parlent dans la barre du bas (portrait + nom) */
const PERS = { ferrand: { n: 'Mme Ferrand', img: 'img/P-FERRAND.jpg' }, cinto: { n: 'Cinto', img: 'img/P-CINTO.jpg' }, goban: { n: 'Goban', img: 'img/P-GOBAN.jpg' },
  matu: { n: 'Matu', img: 'img/P-MATU.jpg' }, chef: { n: 'Le chef', img: 'img/P-CHEF.jpg' }, gardien: { n: 'Le gardien de la porte', img: 'img/P-GARDIEN.jpg' }, dano: { n: 'Dano', img: 'img/P-DANO.jpg' } };

/* ---------------- Lieux (cases du livre en attendant les scènes) ---------------- */
/* on retient qu'on a trouvé la forge : le bouton « La forge » de l'oppidum n'apparaît qu'après */
const goRoomC3 = goRoom; goRoom = function (id, first) { if (id === 'forge') S.vuForge = true; return goRoomC3(id, first); };
function hideHot(h) { return (h.act === 'rempart' && S.e1) || (h.act === 'goban' && S.goban) || (h.act === 'amphore' && (S.amph || !S.cris)) || (h.act === 'ruches' && C.objets.frag3) || (h.act === 'derriere' && (S.p8 || !(S.vuMatu && C.objets.frag3))) || (h.act === 'coffret' && S.coffret) || (h.act === 'feuille' && (!S.coffret || C.objets.frag2)); }
/* fait apparaître un endroit à toucher sans recharger le lieu (et sans redire l'accueil) */
function addHs(id) { const h = ROOMS[S.room].hs.find(x => x.id === id), sc = $('#scene'); if (!h || sc.querySelector(`[data-hs="${id}"]`)) return;
  const b = document.createElement('button'); b.className = 'hs'; b.dataset.hs = id; b.style.left = h.x + '%'; b.style.top = h.y + '%'; b.setAttribute('aria-label', h.lab); b.innerHTML = `<span class="lab">${h.lab}</span>`; b.onclick = e => { e.stopPropagation(); hot(h, b); }; sc.appendChild(b);
  const w = $('#roomWrap'); if (w && w.scrollWidth > w.clientWidth) w.scrollTo({ left: Math.max(0, sc.clientWidth * h.x / 100 - w.clientWidth / 2), behavior: 'smooth' }); }
const ROOMS = {
  colline: { img: 'img/R-P2-C3.jpg', ratio: 1800 / 1011, amb: 'colline', where: 'LE CHÂTELARD · AUJOURD’HUI', focus: 30,
    narr: 'En haut, le panneau pâlit à vue d’œil.',
    hello: 'Le panneau pâlit, et le vieux mur gaulois se tait. Regarde bien autour de toi.', helloBulle: ['Hier encore, on lisait tout.', 'ferrand', [22, 50]],
    nav: () => [null, null],
    hs: [
      { id: 'panneau', x: 11, y: 70, lab: 'Le panneau', say: 'Des mots disparaissent pendant qu’on les lit. Comme de l’encre au soleil. C’est le signe : une page du carnet est tombée ici.', note: 'Sur la colline du Châtelard, le panneau pâlit : une page du carnet est tombée là-haut.' },
      { id: 'ferrand', x: 22, y: 58, lab: 'Mme Ferrand', say: '« Le vieux mur, derrière nous, c’est tout ce qui reste du rempart gaulois. Personne n’y touche depuis des siècles. »', who: 'ferrand', head: [22, 50] },
      { id: 'chene', x: 36, y: 33, lab: 'Le vieux chêne', say: 'Un vieux chêne. Il en a vu passer, des siècles. Moi, trois printemps.' },
      { id: 'ville', x: 76, y: 72, lab: 'Mirebourg', say: 'Mirebourg, tout en bas. Vingt minutes de montée. Moi, vingt secondes. Avantage des ailes.' },
      { id: 'riviere', x: 89, y: 60, lab: 'La rivière', say: 'La rivière. Elle coulait déjà là bien avant la ville.' },
      { id: 'rempart', x: 27, y: 62.5, lab: 'Une pierre du rempart', act: 'rempart' }
    ] },
  oppidum: { img: 'img/R-P4-C4.jpg', ratio: 2200 / 925, amb: 'oppidum', where: 'L’OPPIDUM · ÉTÉ 52 AV. J.-C.', focus: 40,
    narr: 'Un fils de forgeron, et une ville entière à découvrir.',
    hello: 'Des maisons de bois et de terre, des toits de paille. Pas une tuile. Et ça sent le feu de bois.',
    nav: () => [null, S.vuForge ? ['La forge →', 'forge'] : null], // la forge, c'est au joueur de la trouver (la fumée) ; le raccourci n'apparaît qu'ensuite
    hs: [
      { id: 'maison', x: 58, y: 60, lab: 'Une maison', say: 'Des murs de torchis : des branches tressées, couvertes de terre et de paille. Ça tient chaud l’hiver.', note: 'Les maisons gauloises : murs de torchis (bois tressé et terre), toits de chaume.' },
      { id: 'grenier', x: 75, y: 54, lab: 'Le grenier', say: 'Un grenier sur pilotis : le grain reste au sec, et les souris restent en bas. Enfin, en théorie.' },
      { id: 'enclos', x: 88, y: 74, lab: 'Les clôtures', say: 'Des clôtures de branches tressées. Les Gaulois tressent tout : les murs, les paniers, les barrières.' },
      { id: 'gens', x: 77, y: 80, lab: 'Des habitants', say: 'Une femme porte un panier, un homme mène une bête. Personne ne fait attention à nous. Tant mieux.' },
      { id: 'cinto', x: 42, y: 45, lab: 'Cinto', say: '« Moi, c’est Cinto. Mon père est forgeron, le meilleur de la colline ! La forge, c’est là-bas, où monte la fumée. »', who: 'cinto', head: [41.5, 22] },
      { id: 'fumee', x: 93, y: 40, lab: 'La forge de Goban', door: 'forge' }
    ] },
  forge: { img: 'img/R-P5-C2.jpg', ratio: 1800 / 1011, amb: 'forge', where: 'LA FORGE DE GOBAN', focus: 38, creak: true,
    narr: 'Chez les Gaulois, le forgeron est un personnage important.',
    hello: 'Il fait chaud, ici ! Le feu, l’enclume, le marteau. Et ça sent le fer brûlant.',
    nav: () => [['← L’oppidum', 'oppidum'], null],
    hs: [
      { id: 'feu', x: 13, y: 60, lab: 'Le foyer', say: 'Le foyer : du charbon de bois, chauffé au rouge. Le fer y devient mou comme de la cire.' },
      { id: 'soufflet', x: 8, y: 84, lab: 'Le soufflet', say: 'Un soufflet en peau. Plus d’air, plus de feu. Plus de feu, plus de fer.' },
      { id: 'outils', x: 23, y: 43, lab: 'Les outils', say: 'Des pinces, des marteaux, des limes. Le forgeron fabrique lui-même ses outils.', note: 'Le forgeron gaulois fabrique lui-même ses outils : pinces, marteaux, limes.' },
      { id: 'lame', x: 58, y: 64, lab: 'La lame rouge', say: 'Une lame rougie au feu. Sous le marteau, le fer prend sa forme. Il faut frapper vite, avant qu’il refroidisse.' },
      { id: 'enclume', x: 50, y: 76, lab: 'L’enclume', say: 'L’enclume : un bloc de fer posé sur une souche. C’est là qu’on fait « chanter le fer ».' },
      { id: 'barres', x: 15, y: 93, lab: 'Les barres de fer', say: 'Des barres de fer brut. Le fer voyage comme ça, avant d’être forgé.' },
      { id: 'goban', x: 35, y: 42, lab: 'Goban, le forgeron', act: 'goban' }
    ] },
  place: { img: 'img/R-P6-C1.jpg', ratio: 1800 / 1011, amb: 'fete', where: 'LA PLACE DE L’OPPIDUM', focus: 50,
    narr: 'La place de l’oppidum, la veille du départ.',
    hello: '', get helloBulle() { const b = ['Ce soir, grand festin avant le départ ! Le chef a acheté une amphore de vin d’Italie, le vin le plus cher de la colline.', 'cinto', [62.9, 63]];
      return S.amph ? null : S.vuDano ? b : [...b, () => voirDano()]; },  /* la première fois, Cinto enchaîne sur son frère Dano */
    nav: () => [null, null],
    hs: [
      { id: 'chariot', x: 15, y: 77, lab: 'Le chariot', say: 'Un chariot gaulois, aux roues cerclées de fer. Les Gaulois sont des champions de la roue.', note: 'Les Gaulois cerclaient de fer les roues de leurs chariots.' },
      { id: 'dano', x: 54.3, y: 58, lab: 'Dano', say: '« Salut, étranger ! Mon père dit que tu l’as aidé pour ma fibule. Hier soir, j’ai attisé son feu jusqu’à la nuit. Demain, je pars avec les guerriers ! »', who: 'dano', head: [54.8, 50.5], note: 'Sur la place : Dano, le grand frère de Cinto, part demain avec les guerriers. Hier soir, il attisait le feu de la forge.' },
      { id: 'boucliers', x: 60, y: 56, lab: 'Les boucliers', say: 'Des boucliers peints. Demain, les guerriers partent rejoindre l’armée de Vercingétorix.', note: 'Été 52 av. J.-C. : les guerriers gaulois rejoignent l’armée de Vercingétorix, contre César.' },
      { id: 'chaudron', x: 55, y: 64, lab: 'Le chaudron', say: 'Le chaudron du festin. Il ne manque plus que le vin.' },
      { id: 'tonneaux', x: 67, y: 81, lab: 'Les tonneaux', say: 'Des tonneaux de bois : une invention des Gaulois ! Plus solides qu’une amphore.' },
      { id: 'pain', x: 23, y: 61, lab: 'Le pain', say: 'Des galettes et des paniers. Le festin sera grand… s’il y a du vin.' },
      { id: 'chef', x: 73, y: 60, lab: 'Le chef', say: '« Ce soir, nos guerriers boiront le vin d’Italie ! Et demain, le vin partira avec eux. Il attend au cellier, là-bas. »', who: 'chef', head: [71.7, 47], after: cris },
      { id: 'cellier', x: 67.5, y: 45, lab: 'Des cris, au cellier', act: 'amphore' }
    ] },
  etabli: { img: () => S.coffret ? 'img/E2-COFFRE-ouvert.jpg' : 'img/E2-COFFRE-ferme.jpg', ratio: 16 / 9, amb: 'forge', where: 'L’ÉTABLI DE GOBAN', focus: 46,
    narr: 'Sur l’établi de Goban, la fibule refroidit à côté d’un petit coffret de bois.', hello: '',
    nav: () => [null, null],
    hs: [
      { id: 'coffret', x: 46.5, y: 58, lab: 'Le coffret', act: 'coffret' },
      { id: 'feuille', x: 45.5, y: 58, lab: 'La feuille pliée', act: 'feuille' },
      { id: 'fibule', x: 62, y: 80, lab: 'La fibule', say: 'La fibule de Dano, toute neuve. Le bronze brille comme de l’or.' },
      { id: 'pince', x: 80, y: 62, lab: 'La pince', say: 'La pince du forgeron : pour tenir le métal brûlant sans se brûler les doigts.' }
    ] },
  tonnellerie: { img: 'img/R-P8-C1.jpg', ratio: 1800 / 1011, amb: 'tonnellerie', where: 'CHEZ MATU, LA TONNELIÈRE', focus: 62,
    narr: 'Les Gaulois savaient faire des tonneaux. Plus solides qu’une amphore sur un chariot.',
    hello: '« Le tonneau, sous le chêne, derrière les ruches. » Tout est là. Cherche bien.',
    nav: () => [null, null],
    hs: [
      { id: 'matu', x: 71, y: 50, lab: 'Matu', act: 'matu' },
      { id: 'feuM', x: 82, y: 76, lab: 'Le petit feu', say: 'Le feu sert à chauffer les planches, pour les courber. Ses braises sont jeunes : allumé ce matin.', clue: 'matu' },
      { id: 'douelles', x: 42, y: 72, lab: 'Les planches', say: 'Des douelles : les planches courbes du tonneau. Chauffées, elles plient sans casser.' },
      { id: 'chene', x: 82, y: 30, lab: 'Le grand chêne', say: 'Le grand chêne. Cassanos, en gaulois ! On est au bon endroit.' },
      { id: 'tonneau', x: 64, y: 72, lab: 'Le tonneau', say: 'Le plus beau tonneau de Matu. Il sent… le vin ? Bizarre, pour un tonneau neuf.' },
      { id: 'ruches', x: 77, y: 49, lab: 'Les ruches', act: 'ruches' },
      { id: 'derriere', x: 94, y: 60, lab: 'Derrière les ruches', act: 'derriere' }
    ] },
  porte: { img: 'img/R-PORTE.jpg', ratio: 1800 / 1013, amb: 'porte', where: 'LA PORTE DE L’OPPIDUM', focus: 50,
    narr: 'L’après-midi, à la porte de l’oppidum.',
    hello: 'Qui était où, la nuit dernière ? Le gardien de la porte doit savoir. Et les chemins gardent des traces.',
    nav: () => [null, ['gardien', 'traces', 'matu', 'abeilles', 'odeur', 'nom'].every(k => C.indices.includes(k)) ? ['Démêler l’affaire →', 'AMPHORE'] : null],
    hs: [
      { id: 'gardien', x: 34, y: 58, lab: 'Le gardien', say: '« Lucius ? Sorti avec son mulet au coucher du soleil. Et les portes ferment à la nuit : personne n’entre, personne ne sort. »', who: 'gardien', head: [34, 51.5], clue: 'gardien' },
      { id: 'chemin', x: 28, y: 88, lab: 'Le chemin', say: 'Des traces de sabots de mulet, qui descendent vers la rivière, en bas dans la vallée…', clue: 'traces' },
      { id: 'gue', x: 84.5, y: 52, lab: 'Le gué', say: 'Le gué : là où la rivière est assez basse pour passer à pied. Les traces y finissent. Elles ne remontent pas.', clue: 'traces' },
      { id: 'rempart', x: 18, y: 44, lab: 'Le rempart', say: 'Des pierres et des poutres mêlées : un rempart gaulois. César l’appelait murus gallicus.', note: 'Le rempart gaulois mêle pierres et poutres de bois : César l’appelle murus gallicus.' },
      { id: 'porteO', x: 35, y: 44, lab: 'La porte', say: 'La porte, sous son chemin de ronde couvert. Elle ferme à la nuit.' },
      { id: 'tour', x: 34, y: 31, lab: 'Le chemin de ronde', say: 'Au-dessus de la porte, un chemin de ronde. De là-haut, on voit venir n’importe qui, de très loin.' }
    ] }
};

/* ---------------- Actions ---------------- */
const ACTS = {
  rempart() { startSeq(SEQ.p2b, () => motif(), 'LE VIEUX REMPART'); },
  goban() { if (ACTS.goban.k) return; [200, 700, 1200].forEach(t => setTimeout(() => playSnd('lingot', .8), t));
    const go = () => { if (ACTS.goban.k === 1) return; clearTimeout(ACTS.goban.k); ACTS.goban.k = 1; closeBulle(); suite(); };
    bulle('Demain, les guerriers partent rejoindre l’armée de Vercingétorix. Mon fils aîné part avec eux.', 'goban', [37.5, 20], go);
    /* à la fin de la conversation, Goban demande de l'aide pour sa fibule : la balance s'ouvre sur la forge, sans aller-retour */
    const suite = () => startSeq(SEQ.p5, () => { S.goban = true; note('Goban, le forgeron, se souvient d’une étrangère au petit livre, venue il y a bien des lunes.', true); goRoom('forge'); setTimeout(balance, 450); }, 'LA FORGE DE GOBAN');
    ACTS.goban.k = setTimeout(go, 6500); },
  amphore() { startSeq(SEQ.p6, midi, 'L’AMPHORE DISPARUE'); },
  ruches() { fx('scrape'); frag(3); note('Cloué sous une ruche, chez Matu : le troisième fragment de la page.', true);
    say('Sous la ruche, un papier cloué ! Le troisième fragment.');
    amphoreVue(); },
  /* Matu parle en trois bulles : son feu, ses ruches bousculées, l'odeur de celui qui est venu cette nuit */
  matu() { const H = [68.4, 36];
    bulle('Je cercle ce tonneau depuis l’aube. Mon feu ? Je l’allume à l’aube, jamais avant.', 'matu', H, () => { indice('matu');
      bulle('Cette nuit, mes ruches ont grondé : quelqu’un les a bousculées. Moi, je les enfume avant d’y toucher.', 'matu', H, () => { indice('abeilles');
        bulle('Je n’ai pas vu son visage. Mais il sentait le charbon et le fer chaud.', 'matu', H, () => { indice('odeur'); S.vuMatu = true; amphoreVue(); }); }); }); },
  coffret() { S.coffret = true; playSnd('coffret'); goRoom('etabli'); },
  feuille() { S.e2 = true; frag(2); fx('unlock'); note('Goban a coulé la fibule : 270 g de cuivre, 30 g d’étain. Dans son coffret, le deuxième fragment, oublié par l’étrangère au petit livre.', true);
    startSeq(SEQ.feuille, () => goRoom('place', true), 'L’ÉTABLI DE GOBAN'); },
  derriere() { S.p8 = true; startSeq(SEQ.p8, () => { indice('nom'); goRoom('porte', true); }, 'CHEZ MATU'); }
};
/* un endroit qui donne un indice */
const hot0 = hot;
hot = function (h, b) { hot0(h, b); if (h.clue) indice(h.clue); if (h.after) h.after(); };
/* sur la place : on parle au chef, puis des cris montent du cellier */
function cris() { if (S.cris) return; setTimeout(() => { if (S.room !== 'place' || S.cris) return; S.cris = true; ambience('place'); playSnd('foule_colere', .7); say('Des cris ! Ça vient du cellier, là-bas.'); addHs('cellier'); }, 3200); }

/* ---------------- Le frisson de midi, et les objets donnés au fil des cases ---------------- */
function onPanel(p, fr) {
  if (p.fx === 'frisson') { fr.classList.add('frisson'); const g = document.createElement('img'); g.className = 'pres'; g.alt = ''; g.src = 'img/C3-P7-C2-pres.jpg'; fr.querySelector('img.bg').after(g); R.hold = Date.now() + 4500; playSnd('sting_ombre', .8); bourdon(true); coeur(8); setTimeout(() => { if (R.fr === fr) camTo(null); }, 500);
    /* sur téléphone : une fois le gros plan apparu, la caméra s'approche aussi, pour que la silhouette remplisse l'écran */
    setTimeout(() => { if (R.fr !== fr || !R.cam) return; const L = R.L, s = Math.min(L.ah * .8 / p.h, 2.3), W = p.w * s, H = p.h * s;
      const tx = Math.max(0, Math.min(p.w * .49 * s - L.aw / 2, W - L.aw)), ty = H <= L.ah ? (H - L.ah) / 2 : Math.max(0, Math.min(p.h * .56 * s - L.ah / 2, H - L.ah));
      fr.querySelectorAll('.it').forEach(it => { it.style.opacity = 0; }); fr.style.transition = 'transform 3s ease-in-out'; fr.style.transform = `translate(${-tx}px, ${-ty}px) scale(${s})`; }, 2200); } // sur téléphone, on montre toute la case : l'image s'approche seule de la silhouette
  else if (p.fx === 'froid') { fr.classList.add('froid'); bourdon(true); coeur(4); }
  else bourdon(false);
  if (p.fx === 'strike') [250, 750, 1250].forEach(t => setTimeout(() => playSnd('lingot', .9), t));
  if (p.give) setTimeout(() => { if (p.give === 'fibule') gotObj('fibule', 'La fibule de bronze', true); else frag(+p.give); }, 900);
}
/* coeur() et bourdon() sont dans le moteur (outils.js) */

/* ---------------- Sauvegarde de midi ---------------- */
function sauver() { try { localStorage.setItem(SAVE3, JSON.stringify({ v: 1, stage: 'midi', C: { code: C.code, objets: C.objets, notes: C.notes } })); } catch (e) { /* stockage indisponible */ } }
function reprise() { try { const s = JSON.parse(localStorage.getItem(SAVE3) || 'null'); return s && s.v === 1 && s.stage === 'midi' ? s : null; } catch (e) { return null; } }
(() => { const s = reprise(), b = $('#bResume'); if (!s || !b) return; b.hidden = false;
  b.onclick = () => { audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(true); Object.assign(C, s.C); S.e1 = S.e2 = S.goban = S.vuForge = S.vuDano = S.amph = true; FLOW.MIDI(); }; })();

/* ---------------- Le fil du chapitre ---------------- */
const mk = (arr, props) => arr.map((p, i) => Object.assign({}, p, typeof props === 'function' ? props(i) : props));
/* chez Matu, l'amphore derrière les ruches ne devient touchable qu'après avoir parlé à Matu ET fouillé la ruche */
function amphoreVue() { if (S.room !== 'tonnellerie' || S.p8 || !(S.vuMatu && C.objets.frag3) || S.amphVue) return; S.amphVue = true;
  setTimeout(() => { if (S.room !== 'tonnellerie') return; say('Et là, derrière les ruches… quelque chose de rouge. Cinto, viens voir !'); addHs('derriere'); }, 2200); }
/* après le vol de l'amphore : le cor sonne midi, et Cinto propose de chercher le voleur du haut du rempart */
function midi() { S.amph = true; sauver(); goRoom('place');
  setTimeout(() => { if (S.room !== 'place') return; playSnd('cor_midi'); say('Le cor sonne dans tout l’oppidum : il est midi.');
    bulle('Midi ! Du rempart, on voit toute la ville : on trouvera peut-être le voleur. Viens !', 'cinto', [62.9, 63], () => FLOW.MIDI()); }, 1200); }
/* sur la place, Cinto montre son grand frère : le joueur doit avoir vu Dano avant de lire son nom sur l'amphore */
function voirDano() { if (S.vuDano) return; bulle('Et là-bas, près des boucliers : c’est mon grand frère, Dano ! Demain, il part avec les guerriers.', 'cinto', [62.9, 63], () => { S.vuDano = true; }); }
/* une case existante, avec un autre texte dans sa bulle (même forme de bulle, texte de longueur voisine) */
function bub(p, t) { return Object.assign({}, p, { items: p.items.map((x, k) => k ? x : x.replace(/(<p style="margin: 0;[^>]*>)[^<]*(<\/p>)/, (m, a, b) => a + t + b)) }); }
const SEQ = {
  p1: mk(P.p1, i => ({ amb: 'museum', fx: ['push', null, 'push', 'swoop'][i], at: [[55, 40], null, [80, 38], null][i] })),
  p2a: mk(P.p2.slice(0, 2), i => ({ amb: 'colline', fx: i === 0 ? 'pan' : null })),
  p2b: mk(P.p2.slice(3), { amb: 'colline', fx: 'push', at: [38, 62] }),
  p3: mk(P.p3.map((p, i) => i === 3 ? Object.assign({}, p, { items: p.items.concat(P.p4[0].items.map(t => t.replace(/right: 10px; top: 10px; width: 210px;/, 'left: 12px; bottom: 12px; width: 230px;'))) }) : p), i => ({ amb: i === 0 ? 'colline' : 'oppidum', ev: i === 1 ? 'bascule' : null, era: 'oppidum', fx: ['glow', null, 'shake', 'pan'][i], at: i === 0 ? [40, 55] : null, solo: i === 3 })),
  p4: mk(P.p4.slice(1, 3), i => ({ amb: 'oppidum', fx: ['spark', 'bounce'][i], at: [[22, 74], null][i] })),
  /* la conversation de Goban finit par sa demande d'aide, dite dans une case (il a le marteau et la pince en main) */
  p5: mk([P.p5[3], P.p5[4], bub(P.p5[1], 'Puisque tu es là, étranger, aide-moi ! Je coule la fibule de Dano, et j’ai les mains prises.')],
    i => ({ amb: 'forge', fx: ['push', 'flicker', 'shake'][i], at: [[27, 40], [50, 75], [40, 30]][i] })),
  merci: mk([bub(P.p5[3], 'Tu m’as bien aidé, étranger. Tiens, ouvre ce coffret : il y a là-dedans quelque chose qui n’est pas à moi.')], { amb: 'forge', fx: 'push', at: [72, 35] }),
  feuille: mk([{ img: 'img/E2-COFFRE-feuille.jpg', w: 555, h: 312, items: [P.p5[0].items[0].replace('Chez les Gaulois, le forgeron est un personnage important.', 'Dans le coffret, une page déchirée : le deuxième fragment de la page de Léonie !')] },
    bub(P.p5[3], 'L’étrangère au petit livre l’a oubliée ici, il y a bien des lunes. Je l’ai gardée, au cas où elle reviendrait.')],
    i => ({ amb: 'forge', fx: ['glow', 'push'][i], at: [[47, 72], [72, 35]][i] })),
  p6: mk(P.p6.slice(1), i => ({ amb: 'place', fx: ['swoop', 'shake', 'push', null][i], at: i === 2 ? [45, 42] : null, snd: i === 1 ? 'foule_colere' : null })),
  p7: mk(P.p7, i => ({ amb: i === 1 || i === 2 ? 'frisson' : 'rempart', fx: ['sun', 'frisson', 'froid', 'push', null][i], at: [[75, 0], null, null, [55, 55], null][i], mus: i === 1 || i === 2 ? 'silence' : null })),
  p8: mk(P.p8.slice(1), i => ({ amb: 'tonnellerie', fx: ['flash', null, 'push', null][i], at: [[72, 80], null, [40, 55], null][i] })),
  /* au feu du départ : le récitatif d'abord, puis Dano ; Dano reprend la parole après le chef : son nom gravé, et les abeilles de Matu (case de Dano reprise, sans le récitatif) */
  p9: mk([Object.assign({}, P.p9[0], { items: P.p9[0].items.filter(x => x.startsWith('<p class="parch"')).concat(P.p9[0].items.filter(x => !x.startsWith('<p class="parch"'))) }), P.p9[1], Object.assign({}, P.p9[0], { items: P.p9[0].items.filter(x => !x.startsWith('<p class="parch"')).map(x => x.replace(/(<p style="margin: 0;[^>]*>)[^<]*(<\/p>)/, (m, a, b) => a + 'J’ai gravé mon nom pour qu’on sache qui s’en était occupé. Et les abeilles de Matu m’ont bien puni !' + b)) }), P.p9[2], P.p9[3], P.p9[4]],
    i => ({ amb: 'feu', give: i === 4 ? '4' : i === 5 ? 'fibule' : null, fx: ['flicker', 'flicker', 'push', 'push', 'spark', 'glow'][i], at: [[45, 60], [45, 60], [40, 45], [50, 50], [85, 75], [56, 44]][i] })),
  p10: mk(P.p10.slice(0, 2), i => ({ amb: 'auj', ev: i === 0 ? 'bascule2' : null, era: 'auj', fx: i === 1 ? 'push' : null, at: [68, 55] })),
  p11: mk(P.p11, { amb: 'museum' })
};
const FLOW = {
  START() { FLOW.NOM(); },
  NOM() { modal(`<h3>Ton nom de code</h3><p class="desc">Le même que dans ton carnet ? Douze lettres au plus. Jamais ton vrai nom.</p><input id="codeIn" maxlength="12" autocomplete="off" class="codein" value="${jeuCode()}" aria-label="Ton nom de code d’enquêteur"><div style="margin-top:12px"><button class="mbtn main" onclick="setCode()">Ouvrir mon carnet</button></div>`, 'lock1'); $('#genBox').dataset.lock = 1; setTimeout(() => $('#codeIn').focus(), 100); },
  COLLINE() { startSeq(SEQ.p1, () => startSeq(SEQ.p2a, () => goRoom('colline', true), 'LE CHÂTELARD'), 'LE MUSÉE · LE MATIN'); },
  OPPIDUM() { startSeq(SEQ.p3, () => startSeq(SEQ.p4, () => goRoom('oppidum', true), 'L’OPPIDUM'), 'LA BASCULE'); },
  MIDI() { startSeq(SEQ.p7, FLOW.NUIT, 'MIDI SUR LE REMPART'); },
  NUIT() { nuit(); },
  AMPHORE() { amphoreEnigme(); },
  FEU() { startSeq(SEQ.p9, () => startSeq(SEQ.p10, () => avant(), 'DE RETOUR'), 'LE FEU DU DÉPART'); },
  PAGE() { gotObj('page3', 'La page de Léonie', true); startSeq(SEQ.p11, FLOW.FIN, 'LA PAGE DE LÉONIE'); },
  FIN() {
    show('reader'); $('#where').textContent = 'FIN DU CHAPITRE 3'; $('#dots').innerHTML = ''; ambience('nuit'); music('mystere'); try { localStorage.removeItem(SAVE3); } catch (e) {}
    $('#stage').innerHTML = `<div class="card parch"><b>Fin du chapitre 3 · Le Feu de l’oppidum.</b> Trois pages de moins. Il en reste encore. « La suivante dort près d’une pierre dressée, chez ceux qui semèrent les premiers. »<span class="note">Le chapitre 4, La Pierre levée, t’attend aussi en version immersive.</span><div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap"><a class="mbtn main" href="../c4/index.html" style="text-decoration:none;display:inline-flex;align-items:center">Chapitre 4 immersif</a><button class="mbtn" onclick="document.querySelector('#bCarnet').click()">Mon carnet</button><a class="mbtn" href="../../#menu" style="text-decoration:none;display:inline-flex;align-items:center">Menu du jeu</a></div></div>`;
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden';
    note('Fin du chapitre 3. La voyageuse au petit livre, chez les Gaulois… c’était Léonie.', true);
  }
};
function setCode() { const v = ($('#codeIn').value || '').trim().slice(0, 12); if (!v) { $('#codeIn').focus(); return; } C.code = v; delete $('#genBox').dataset.lock; closeModal(); fx('pick'); note('Je m’appelle ' + v + '. Troisième enquête : le panneau du Châtelard pâlit.', true); FLOW.COLLINE(); }

/* ---------------- Lien avec le jeu : même appareil, même stockage local, rien n'est envoyé ---------------- */
function jeuCode() { try { const s = JSON.parse(localStorage.getItem('borne-oubliee.chapitre1.v1') || '{}'); return String(s.codeName || '').replace(/[<>"&]/g, '').slice(0, 12); } catch (e) { return ''; } }
