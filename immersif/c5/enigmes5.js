'use strict';
/* Chapitre 5 immersif : les quatre énigmes, à jouer avec les mains (servir les vases, rendre la monnaie,
   ouvrir l'enclos, trier les tessons), plus la page de Léonie. Outils communs : ../moteur/outils.js */

const AS = '../../assets/bd/c5/';
const btnRow = (main, s, hintFn, lastLbl) => `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${main || ''}<button class="mbtn" onclick="${hintFn}()">${s.hint < 2 ? '💡 Un indice' : '💡 ' + (lastLbl || 'Fais-le pour moi')}</button></div>`;
const etapes5 = l => { const c = l.findIndex(([, f]) => !f); return `<ol class="etapes">${l.map(([t, f], i) => `<li${f ? ' class="fait"' : i === c ? ' class="cur"' : ''}>${t}</li>`).join('')}</ol>`; };
const savoir = (t, x) => `<div class="savoir"><b>${t}</b>${x}</div>`;

/* =====================================================================
   Énigme 1 : les vases. Chaque vase sert comme un Athénien s'en servait :
   l'amphore au bateau, l'hydrie à la fontaine, le cratère au banquet,
   le lécythe goutte à goutte, le skyphos à la bouche. Le bon geste retourne l'étiquette.
   Puis : la coupe où veille un oiseau de nuit.
   ===================================================================== */
const VASES5 = [
  { id: 'cratere', nom: 'Cratère', img: 'O5-CRATERE', usage: 'banquet', lab: 'Mélanger le vin avec l’eau, pendant le banquet.', forme: 'très large ouverture, deux anses basses', pose: [86, 46] },
  { id: 'skyphos', nom: 'Skyphos', img: 'O5-SKYPHOS', usage: 'boire', lab: 'Boire : une coupe petite et profonde.', forme: 'une anse couchée, une anse debout' },
  { id: 'amphore', nom: 'Amphore', img: 'O5-AMPHORE', usage: 'bateau', lab: 'Transporter le vin ou l’huile par bateau, portée à deux par les anses.', forme: 'haute, deux anses, pied en pointe', pose: [46, 40] },
  { id: 'lecythe', nom: 'Lécythe', img: 'O5-LECYTHE', usage: 'goutte', lab: 'Garder l’huile parfumée, qui coule goutte à goutte.', forme: 'mince, une seule anse, petit goulot' },
  { id: 'hydrie', nom: 'Hydrie', img: 'O5-HYDRIE', usage: 'fontaine', lab: 'Aller chercher l’eau à la fontaine (« hydr- » : l’eau).', forme: 'trois anses : deux pour soulever, une pour verser', pose: [16, 46] }
];
const GESTES = { bateau: 'au bateau', fontaine: 'à la fontaine', banquet: 'sur la table du banquet', goutte: 'goutte à goutte', boire: 'à la bouche' };
const RATE5 = { 'cratere>boire': 'On ne boit pas dans un cratère, on y mélange. Et un coq chante le matin !',
  'amphore>fontaine': 'Mme Ferrand : « Compte les anses. Pour l’eau, il en faut une de plus, pour verser. »',
  'lecythe>bateau': 'Avec ce goulot minuscule ? Il faudrait mille ans pour remplir un navire.' };
const E1 = {};
function vases() { Object.assign(E1, { ok: {}, ph: 'servir', pick: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderVases(); }
const ORDRE5 = ['amphore', 'hydrie', 'cratere', 'lecythe', 'skyphos'];
function renderVases() {
  const s = E1, done = VASES5.filter(v => s.ok[v.id]).length;
  let h = '<h3>Les vases et leurs noms</h3>' + savoir('À savoir', 'Un vase grec se reconnaît à sa forme, et sa forme dit à quoi il sert.');
  const cols = ORDRE5.map(k => { const v = VASES5.find(x => x.id === k), ok = s.ok[k];
    return `<div class="col5" data-drop="${k}"><div class="socle5">${ok ? `<img class="${s.ph === 'oiseau' ? 'pick5' + (s.pick === k ? ' on' : '') : ''}" ${s.ph === 'oiseau' ? `onclick="e1pick('${k}')"` : ''} src="${AS}${v.img}.png" alt="${v.nom}">` : '<em>socle vide</em>'}<i></i></div><div class="lab5${ok ? ' ok' : ''}">${ok ? '<b>' + v.nom + '</b>' : ''}${v.lab}</div></div>`; }).join('');
  if (s.ph === 'servir') {
    h += `<p class="stepno">Étape 1 sur 2 · Remettre chaque vase sur son socle (${done} sur 5)</p>
    ${etapes5([['Lis les cinq étiquettes : chacune dit à quoi sert un vase.', false], ['Regarde la forme de chaque vase : combien d’anses ? Une ouverture large ou étroite ?', false], ['Glisse chaque vase sur le socle de la bonne étiquette (ou touche le vase, puis le socle).', false]])}
    <div class="vases5">${VASES5.filter(v => !s.ok[v.id]).map(v => `<img class="vase5" data-v="${v.id}" src="${AS}${v.img}.png" alt="Un vase sans étiquette" title="Un vase sans étiquette">`).join('') || '<em style="color:#F3E9D2">Tous les vases sont sur leur socle.</em>'}</div>
    <div class="cols5">${cols}</div>
    ${fb(s.fb)}${btnRow('', s, 'e1hint')}
    ${arch(done ? 'Regarde bien les anses !' : 'Compte les anses : elles disent comment on tient le vase.')}`;
  } else {
    h += `<p class="stepno">Étape 2 sur 2 · Trouver la coupe où veille un oiseau de nuit</p>
    ${etapes5([['Deux vases portent un oiseau : lequel est un oiseau de nuit ?', false], ['Lequel est une coupe, pour boire ?', false], ['Touche ce vase sur son socle, puis appuie sur « Vérifier ».', false]])}
    <div class="cols5">${cols}</div>
    ${fb(s.fb)}${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e1end()">Soulever le skyphos →</button></div>' : btnRow('<button class="mbtn main" onclick="e1check()">Vérifier</button>', s, 'e1hint')}
    ${arch(s.solved ? 'Le skyphos : une coupe pour boire, et une chouette, l’oiseau de nuit d’Athéna. Mme Ferrand soulève la coupe… un coin de papier dépasse du socle !' : 'Un coq, une chouette. Lequel veille la nuit ? Et dans lequel boit-on ?')}`;
  }
  modal(h, 'wide');
  if (s.ph === 'servir') document.querySelectorAll('.vase5').forEach(el => grab(el, t => e1serve(el.dataset.v, t.dataset.drop)));
}
function e1serve(id, k) { const s = E1, v = VASES5.find(x => x.id === id); if (!v || s.ok[id] || !ORDRE5.includes(k)) return;
  if (s.ok[k]) { s.fb = { t: 'Ce socle a déjà son vase.' }; return keepScroll(renderVases); }
  if (id === k) { s.ok[id] = true; playSnd('vase', .8); fx('pick'); const all = VASES5.every(x => s.ok[x.id]);
    s.fb = { t: 'L’étiquette se retourne : ' + v.nom + ' !', ok: true };
    if (all) { s.ph = 'oiseau'; s.fb = { t: 'Cinq vases, cinq noms !', ok: true }; appris('Un vase grec se reconnaît à sa forme : amphore, hydrie, cratère, lécythe, skyphos.'); }
    return keepScroll(renderVases); }
  const usage = { amphore: 'bateau', hydrie: 'fontaine', cratere: 'banquet', lecythe: 'goutte', skyphos: 'boire' };
  s.fb = { t: RATE5[id + '>' + usage[k]] || 'Ce vase-là ne sert pas à ça. Regarde sa forme : combien d’anses ? Quelle ouverture ?' }; fx('deny'); keepScroll(renderVases); }
function e1pick(id) { if (E1.solved) return; E1.pick = id; E1.fb = null; fx('tap'); keepScroll(renderVases); }
function e1check() { const s = E1;
  if (!s.pick) { s.fb = { t: 'Touche d’abord un vase.' }; return keepScroll(renderVases); }
  if (s.pick === 'skyphos') { s.solved = true; s.fb = { t: 'Une coupe, et un oiseau de nuit. Bien vu !', ok: true }; fx('unlock'); return keepScroll(renderVases); }
  s.fb = { t: s.pick === 'cratere' ? 'Un coq, c’est l’oiseau du matin. Et dans un cratère, on mélange, on ne boit pas !' : 'Ce vase-là ne porte pas d’oiseau.' }; fx('deny'); keepScroll(renderVases); }
function e1hint() { const s = E1;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + (s.ph === 'servir' ? ['Compte d’abord les anses de chaque vase : elles disent comment on le tient.', 'Hydr-, c’est l’eau. Et une coupe, c’est fait pour boire : petite et profonde.'] : ['Le coq chante au lever du soleil.', 'Une coupe, c’est petit et profond.'])[s.hint], ok: true }; s.hint++; return keepScroll(renderVases); }
  if (s.ph === 'servir') { VASES5.forEach(v => { s.ok[v.id] = true; }); s.ph = 'oiseau'; s.fb = null; appris('Un vase grec se reconnaît à sa forme : amphore, hydrie, cratère, lécythe, skyphos.'); return keepScroll(renderVases); }
  s.pick = 'skyphos'; e1check(); }
function e1end() { S.e1 = true; frag(1); note('Sous le socle du skyphos, la coupe à la chouette : le premier fragment. Et la chouette peinte se met à briller.', true);
  delete $('#genBox').dataset.lock; closeModal(); goRoom('salle'); setTimeout(() => say('La chouette du skyphos brille ! Touche-la.'), 900); }

/* =====================================================================
   Énigme 2 : les chouettes. Une obole par coupe, des paquets de six oboles
   (une drachme), puis rendre la monnaie d'une chouette de 4 drachmes.
   ===================================================================== */
const CUPS5 = [[22, 15], [33, 15], [44, 15], [55.5, 15], [66.5, 15], [77, 15], [27, 33.5], [38, 33.5], [49, 33.5], [60, 33.5], [71, 33.5], [82, 33.5]];
const E2 = {};
let uid5 = 0; const piece = k => ({ id: 'm' + (++uid5), k });
const val5 = l => l.reduce((n, m) => n + (m.k === 'd' ? 6 : 1), 0);
const dit5 = l => { const d = l.filter(m => m.k === 'd').length, o = l.length - d; if (!d && !o) return 'rien'; return [d ? d + ' drachme' + (d > 1 ? 's' : '') : '', o ? o + ' obole' + (o > 1 ? 's' : '') : ''].filter(Boolean).join(' et '); };
function monnaie() { Object.assign(E2, { ph: 'prix', cups: [], tray: [], prix: 0, box: [], hand: [], hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderMonnaie(); }
const coinEl = (m, where) => `<span class="coin5 ${m.k}" data-m="${m.id}" data-w="${where}" role="img" aria-label="${m.k === 'd' ? 'une drachme' : 'une obole'}"></span>`;
function renderMonnaie() {
  const s = E2; let h = '<h3>Les chouettes</h3>';
  const memo = savoir('À savoir', '1 coupe coûte 1 obole · 6 oboles valent 1 drachme · la grosse pièce d’argent, la « chouette », vaut 4 drachmes. (Un artisan gagne à peu près une drachme par jour.)');
  if (s.ph === 'prix') {
    const nO = s.tray.filter(m => m.k === 'o').length;
    h += `<p class="stepno">Étape 1 sur 2 · Le prix des douze coupes</p>${memo}
    ${etapes5([['Touche chaque coupe : tu poses 1 obole dessus (' + s.cups.length + ' sur 12).', s.cups.length === 12], ['Appuie sur « Échanger 6 oboles contre 1 drachme » autant de fois que tu peux.', s.tray.some(m => m.k === 'd') && s.tray.filter(m => m.k === 'o').length < 6], ['Règle le prix en drachmes, puis appuie sur « Vérifier ».', false]])}
    <div class="sc5"><img src="${AS}E5-2-FOND.jpg" alt="La table de l’atelier, douze coupes">${CUPS5.map(([x, y], i) => `<button class="cup5" style="left:${x}%;top:${y + 6}%" onclick="e2cup(${i})" aria-label="Coupe ${i + 1}">${s.cups.includes(i) ? '<span class="coin5 o"></span>' : ''}</button>`).join('')}</div>
    <div class="tray5" aria-label="Le compte">${s.tray.map(m => `<span class="coin5 ${m.k}" ${m.k === 'd' ? `onclick="e2split('tray','${m.id}')" title="Touche : la drachme éclate en six oboles"` : ''}></span>`).join('') || '<em>Les oboles des coupes arrivent ici.</em>'}
      <button class="mbtn" style="margin-left:auto" onclick="e2fuse('tray')" ${nO < 6 ? 'disabled style="margin-left:auto;opacity:.5"' : ''}>Échanger 6 oboles contre 1 drachme</button></div>
    <div class="nombre"><span>Douze coupes coûtent</span><button class="mbtn" onclick="e2p(-1)">−1</button><b>${s.prix}</b><button class="mbtn" onclick="e2p(1)">+1</button><span>drachme${s.prix > 1 ? 's' : ''}</span></div>
    ${fb(s.fb)}${btnRow('<button class="mbtn main" onclick="e2check()">Vérifier</button>', s, 'e2hint')}
    ${arch('Ici, on compte en six : six oboles dans une drachme. Et regarde l’oiseau qu’ils mettent sur leur argent…')}`;
  } else {
    const nO = s.hand.filter(m => m.k === 'o').length;
    h += `<p class="stepno">Étape 2 sur 2 · Rendre la monnaie</p>${memo}
    ${etapes5([['Démarètos donne une chouette (4 drachmes). Les coupes coûtent 2 drachmes : combien faut-il lui rendre ?', false], ['Glisse cette somme de la boîte de Philon jusqu’à sa main (touche une pièce dans sa main pour la reprendre).', false], ['Il n’y a qu’une drachme dans la boîte : complète avec des oboles. Puis appuie sur « Vérifier ».', false]])}
    <div class="sc5"><img src="${AS}E5-2-FOND.jpg" alt="La table de l’atelier, la boîte de Philon et la main de Démarètos">
      <div class="boite5" style="left:6%;top:42%;width:21%;height:40%">${s.box.map(m => coinEl(m, 'box')).join('')}</div>
      <span class="coin5 t" style="position:absolute;right:30%;top:52%" title="La chouette de Démarètos"></span>
      <div class="z main5" data-drop="main" style="right:0;top:40%;width:27%;height:44%">${s.hand.map(m => coinEl(m, 'hand')).join('')}</div>
      <span class="tag" style="left:auto;right:6px;top:auto;bottom:6px">la main de Démarètos</span><span class="tag" style="top:auto;bottom:6px">la boîte de Philon</span></div>
    <div class="nombre"><span>Dans sa main : <b>${dit5(s.hand)}</b></span>${nO >= 6 ? '<button class="mbtn" onclick="e2fuse(\'hand\')">Échanger 6 oboles contre 1 drachme</button>' : ''}${s.box.some(m => m.k === 'd') && !s.solved ? '<button class="mbtn" onclick="e2split(\'box\', E2.box.find(m => m.k === \'d\').id)">💥 Faire éclater la drachme de la boîte</button>' : ''}</div>
    ${fb(s.fb)}${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e2end()">Le compte est bon →</button></div>' : btnRow('<button class="mbtn main" onclick="e2check()">Vérifier</button>', s, 'e2hint')}
    ${arch(s.solved ? 'Une chouette sur l’argent… Et un corbeau, jamais ? Glaukè ferme lentement les yeux.' : 'Quatre drachmes données, deux de coupes. Combien faut-il rendre ?')}`;
  }
  modal(h, 'wide');
  if (s.ph === 'rendre' && !s.solved) {
    document.querySelectorAll('.coin5[data-w="box"]').forEach(el => grab(el, t => { if (t.dataset.drop === 'main') e2give(el.dataset.m); }));
    document.querySelectorAll('.coin5[data-w="hand"]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); e2back(el.dataset.m); }));
  }
}
function e2cup(i) { const s = E2; if (s.ph !== 'prix' || s.cups.includes(i)) return; s.cups.push(i); s.tray.push(piece('o')); playSnd('pieces', .5); s.fb = null; keepScroll(renderMonnaie); }
function e2fuse(w) { const s = E2, l = s[w]; let n = 0; const kept = l.filter(m => { if (m.k === 'o' && n < 6) { n++; return false; } return true; }); if (n < 6) return;
  s[w] = [piece('d')].concat(kept); playSnd('pieces', .7); fx('pick'); s.fb = { t: 'Six oboles fondent en une drachme.', ok: true }; keepScroll(renderMonnaie); }
function e2split(w, id) { const s = E2, l = s[w]; if (!l.some(m => m.id === id && m.k === 'd')) return; s[w] = l.filter(m => m.id !== id).concat([1, 2, 3, 4, 5, 6].map(() => piece('o'))); playSnd('pieces', .7); s.fb = { t: 'La drachme éclate en six oboles.', ok: true }; keepScroll(renderMonnaie); }
function e2give(id) { const s = E2, m = s.box.find(x => x.id === id); if (!m) return; s.box = s.box.filter(x => x.id !== id); s.hand.push(m); playSnd('pieces', .5); s.fb = null; keepScroll(renderMonnaie); }
function e2back(id) { const s = E2, m = s.hand.find(x => x.id === id); if (!m || s.solved) return; s.hand = s.hand.filter(x => x.id !== id); s.box.push(m); s.fb = null; keepScroll(renderMonnaie); }
function e2p(d) { E2.prix = Math.max(0, Math.min(20, E2.prix + d)); E2.fb = null; fx('wheel'); keepScroll(renderMonnaie); }
function e2check() { const s = E2;
  if (s.ph === 'prix') {
    if (s.cups.length < 12) { s.fb = { t: 'Il reste des coupes sans obole : une obole par coupe.' }; fx('deny'); return keepScroll(renderMonnaie); }
    if (s.prix === 2) { s.ph = 'rendre'; s.box = [piece('d')].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => piece('o'))); s.hand = []; s.fb = { t: 'Deux drachmes ! Démarètos tend une chouette, la grosse pièce de 4 drachmes.', ok: true }; fx('unlock'); return keepScroll(renderMonnaie); }
    s.fb = { t: s.prix === 12 ? 'Philon : « Douze drachmes pour douze coupes ? Je serais riche ! Ce sont des oboles. »' : 'Pince les oboles six par six : combien de drachmes obtiens-tu ?' }; fx('deny'); return keepScroll(renderMonnaie); }
  const v = val5(s.hand);
  if (v === 12) { s.solved = true; s.fb = { t: 'Démarètos sourit : « Le compte est bon. »', ok: true }; fx('unlock'); appris('6 oboles font une drachme ; la grosse pièce, « la chouette », en vaut 4. Douze coupes à une obole : 2 drachmes.'); return keepScroll(renderMonnaie); }
  s.fb = { t: !v ? 'Glisse d’abord des pièces de la boîte dans la main de Démarètos.' : v === 7 ? 'Nikias : « Une drachme, ce n’est pas une obole. Il en faut six. »' : v > 12 ? 'Démarètos : « 4 moins 2, ça fait combien, jeune homme ? »' : 'Il manque encore de l’argent : il faut rendre 2 drachmes. Une drachme, c’est six oboles.' }; fx('deny'); keepScroll(renderMonnaie); }
function e2hint() { const s = E2;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + (s.ph === 'prix' ? ['Compte d’abord en oboles : une par coupe.', 'Fais des paquets de six oboles : chaque paquet, c’est une drachme.'] : ['La chouette vaut 4 drachmes ; les coupes en coûtent 2. Il faut rendre 2 drachmes.', 'Il n’y a qu’une drachme dans la boîte : remplace la seconde par six oboles.'])[s.hint], ok: true }; s.hint++; return keepScroll(renderMonnaie); }
  if (s.ph === 'prix') { s.cups = CUPS5.map((c, i) => i); s.tray = []; s.prix = 2; return e2check(); }
  s.box = [1, 2, 3].map(() => piece('o')); s.hand = [piece('d')].concat([1, 2, 3, 4, 5, 6].map(() => piece('o'))); e2check(); }
function e2end() { S.e2 = true; frag(2); note('Dans la boîte de Philon, sous les oboles, un papier qu’il croyait blanc : le deuxième fragment. Il ne voyait pas l’écriture.', true);
  delete $('#genBox').dataset.lock; closeModal(); FLOW.SAUVE(); }

/* =====================================================================
   Énigme 3 : qui entre dans l'enclos ? Sept personnes, la règle de Démarètos,
   puis la question de Nikias.
   ===================================================================== */
const GENS5 = [
  { id: 'demaretos', n: 'Démarètos', f: '40 ans, athénien, fils d’Athéniens, ancien rameur', vote: true },
  { id: 'lysis', n: 'Lysis', f: 'marchand d’huile, très riche, né à Milet', vote: false, why: 'Démarètos : « Sa bourse est pleine, mais il n’est pas né d’Athéniens. L’argent n’ouvre pas l’enclos. »' },
  { id: 'aristo', n: 'Aristò', f: 'marchande de couronnes, athénienne, fille d’Athéniens', vote: false, why: 'Nikias : « Elle en sait plus que bien des votants. Mais aucune femme n’entre. »' },
  { id: 'kallias', n: 'Kallias', f: '30 ans, athénien, fils d’Athéniens, pauvre, loue ses bras au port', vote: true, why: 'Nikias : « Pauvre ou riche, un citoyen vote. C’est ça, la démocratie d’ici. »' },
  { id: 'philon', n: 'Philon', f: '45 ans, potier, né à Corinthe', vote: false, why: 'Philon est né à Corinthe : il n’est pas athénien, il ne vote pas.' },
  { id: 'nikias', n: 'Nikias', f: '11 ans', vote: false, why: 'Nikias a onze ans : un enfant ne vote pas.' },
  { id: 'porteur', n: 'Le porteur', f: 'porteur d’eau, esclave, acheté au marché il y a trois ans', vote: false, why: 'Le porteur d’eau est un esclave : il n’est pas libre, il ne vote pas.' }
];
const E3 = {};
function enclos() { Object.assign(E3, { side: {}, ph: 'trier', rep: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderEnclos(); }
const figImg = g => `../../assets/bd/c5/P5-${g.id.toUpperCase()}.png`;
function renderEnclos() {
  const s = E3; let h = '<h3>Qui entre dans l’enclos ?</h3>';
  const scene = `<div class="sc5"><img src="${AS}E5-3-FOND.jpg" alt="L’entrée de l’enclos du vote">
    <div class="z foule" data-drop="dedans" style="left:0;top:0;width:50%;height:100%"><span>entre dans l’enclos</span>${GENS5.filter(g => s.side[g.id] === 'dedans').map(g => `<img class="fig" data-g="${g.id}" src="${figImg(g)}" alt="${g.n}" title="${g.n}">`).join('')}</div>
    <div class="z foule" data-drop="dehors" style="left:50%;top:0;width:50%;height:100%"><span style="left:auto;right:6px">reste dehors</span>${GENS5.filter(g => s.side[g.id] === 'dehors').map(g => `<img class="fig" data-g="${g.id}" src="${figImg(g)}" alt="${g.n}" title="${g.n}">`).join('')}</div>
    <p class="regle5">Pour voter : <b>homme</b> · <b>adulte</b> · <b>libre</b> · né de parents <b>athéniens</b></p></div>`;
  if (s.ph === 'trier') {
    const left = GENS5.filter(g => !s.side[g.id]);
    h += `${savoir('À savoir', 'Pour voter, il faut les quatre conditions à la fois. S’il en manque une seule, on reste dehors.')}<p class="stepno">Étape 1 sur 2 · Qui peut voter ?</p>
    ${etapes5([['Lis la fiche de chaque personne, sous son portrait.', false], ['Vérifie les quatre conditions de la règle : homme, adulte, libre, parents athéniens.', false], ['Glisse la personne dans l’enclos si elle peut voter, dehors sinon. Puis appuie sur « Vérifier ».', false]])}${scene}
    <div class="gens5" data-drop="file">${left.map(g => `<div class="gen5"><img data-g="${g.id}" src="${figImg(g)}" alt="${g.n}"><b>${g.n}</b>${g.f}</div>`).join('') || '<em>Tout le monde a sa place. Vérifie !</em>'}</div>
    ${fb(s.fb)}${btnRow('<button class="mbtn main" onclick="e3check()">Vérifier</button>', s, 'e3hint')}
    ${arch('Glisse chaque personne dedans ou dehors (ou touche-la, puis touche le bon côté). Lis bien les fiches !')}`;
  } else {
    h += `<p class="stepno">Étape 2 sur 2 · La question de Nikias</p>
    ${etapes5([['Lis la question de Nikias.', false], ['Relis sa fiche et celle de son père : qu’est-ce qui leur manque ?', false], ['Choisis une réponse, puis appuie sur « Vérifier ».', false]])}${scene}
    <p class="desc">Nikias : « Mes parents sont nés à Corinthe. Je vivrai peut-être toute ma vie à Athènes, et je ne voterai jamais. <b>Qu’est-ce qui me manque ?</b> »</p>
    <div class="choix">${[['age', 'Grandir : à 18 ans, il votera'], ['riche', 'Devenir riche, comme Lysis'], ['parents', 'Des parents athéniens']].map(([k, t]) => `<button class="mbtn${s.rep === k ? ' main' : ''}" onclick="e3rep('${k}')">${t}</button>`).join('')}</div>
    ${fb(s.fb)}${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e3end()">Le troisième fragment →</button></div>' : btnRow('<button class="mbtn main" onclick="e3check()">Vérifier</button>', s, 'e3hint')}
    ${arch(s.solved ? 'Une démocratie… où la plupart des gens regardent. Et là, dans une fente des planches : un papier plié !' : 'Deux sur sept. Et Nikias, alors ? Qu’est-ce qui lui manque, vraiment ?')}`;
  }
  modal(h, 'wide');
  if (s.ph === 'trier') document.querySelectorAll('[data-g]').forEach(el => grab(el, t => e3put(el.dataset.g, t.dataset.drop)));
}
function e3put(id, z) { if (z === 'file') delete E3.side[id]; else if (z === 'dedans' || z === 'dehors') E3.side[id] = z; else return; E3.fb = null; fx('pick'); keepScroll(renderEnclos); }
function e3rep(k) { if (E3.solved) return; E3.rep = k; E3.fb = null; fx('tap'); keepScroll(renderEnclos); }
function e3check() { const s = E3;
  if (s.ph === 'trier') {
    const left = GENS5.filter(g => !s.side[g.id]).length;
    if (left) { s.fb = { t: 'Il reste ' + left + ' personne' + (left > 1 ? 's' : '') + ' à placer.' }; fx('deny'); return keepScroll(renderEnclos); }
    const bad = GENS5.filter(g => (s.side[g.id] === 'dedans') !== g.vote);
    if (!bad.length) { s.ph = 'question'; s.fb = { t: 'Deux sur sept : Démarètos et Kallias.', ok: true }; fx('unlock'); return keepScroll(renderEnclos); }
    bad.forEach(g => { delete s.side[g.id]; }); s.fb = { t: (bad[0].why || 'Relis la fiche de ' + bad[0].n + '.') + (bad.length > 1 ? ' (' + bad.length + ' personnes reviennent dans la file.)' : '') }; fx('deny'); return keepScroll(renderEnclos); }
  if (!s.rep) { s.fb = { t: 'Choisis d’abord une réponse.' }; return keepScroll(renderEnclos); }
  if (s.rep === 'parents') { s.solved = true; s.fb = { t: 'Des parents athéniens. Grandir ne suffira pas, l’argent non plus.', ok: true }; fx('unlock'); appris('À Athènes, ne votent que les hommes adultes, libres, nés de parents athéniens : ni les femmes, ni les étrangers, ni les esclaves.'); return keepScroll(renderEnclos); }
  s.fb = { t: s.rep === 'age' ? 'Il grandira, oui. Mais même adulte, il restera fils de Corinthiens.' : 'Souviens-toi de Lysis : sa bourse est pleine, et il reste dehors.' }; fx('deny'); keepScroll(renderEnclos); }
function e3hint() { const s = E3;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Lis chaque fiche avec les quatre mots de la règle : homme, adulte, libre, athénien. Une seule condition qui manque suffit à rester dehors.', 'L’argent et le métier ne comptent pas.'][s.hint], ok: true }; s.hint++; return keepScroll(renderEnclos); }
  if (s.ph === 'trier') { GENS5.forEach(g => { s.side[g.id] = g.vote ? 'dedans' : 'dehors'; }); return e3check(); }
  s.rep = 'parents'; e3check(); }
function e3end() { S.e3 = true; frag(3); note('Dans une fente des planches de l’enclos, le troisième fragment. Nikias défend un vote auquel il n’aura jamais le droit de participer.', true);
  delete $('#genBox').dataset.lock; closeModal(); FLOW.VOTE(); }

/* =====================================================================
   Énigme 4 : les tessons. Douze tessons ΠΕΡΙΚΛΕΣ : trois mains pour les neuf
   du panier, trois votants honnêtes. Une loupe compare deux tessons.
   ===================================================================== */
const MAINS5 = {
  A: { pi: 'egal', e: 'penche', s: 4, deep: 'profond', tight: false, ink: 'grave' }, B: { pi: 'court', e: 'droit', s: 4, deep: 'léger', tight: false, ink: 'grave' },
  C: { pi: 'egal', e: 'droit', s: 3, deep: 'profond', tight: true, ink: 'grave' }, H1: { pi: 'court', e: 'penche', s: 3, deep: 'peint', tight: false, ink: 'peint' },
  H2: { pi: 'large', e: 'long', s: 4, deep: 'léger', tight: false, ink: 'grave' }, H3: { pi: 'egal', e: 'court', s: '3b', deep: 'profond', tight: false, ink: 'grave' } };
const PI_T = { egal: 'jambes égales', court: 'jambe droite courte', large: 'barre du haut qui dépasse' }, E_T = { penche: 'barres penchées', droit: 'barres droites', long: 'barre du milieu longue', court: 'barres courtes' }, S_T = { 4: 'quatre traits', 3: 'trois traits en zigzag', '3b': 'trois traits, pointe en bas' };
const TESS5 = [{ id: 1, sh: 1, m: 'A', r: -8 }, { id: 2, sh: 3, m: 'B', r: 6 }, { id: 3, sh: 2, m: 'C', r: -3 }, { id: 4, sh: 5, m: 'H1', r: 4 }, { id: 5, sh: 4, m: 'A', r: 10 }, { id: 6, sh: 1, m: 'C', r: 14 },
  { id: 7, sh: 2, m: 'B', r: -12 }, { id: 8, sh: 6, m: 'H2', r: -6 }, { id: 9, sh: 3, m: 'A', r: 2 }, { id: 10, sh: 4, m: 'C', r: -9 }, { id: 11, sh: 1, m: 'B', r: 7 }, { id: 12, sh: 6, m: 'H3', r: 12, tint: true }];
function rnd5(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280 - 0.5; }; }
function lettres5(m, seed, ring) {
  const H = MAINS5[m], j = rnd5(seed), J = k => +(j() * k).toFixed(1), w = H.tight ? 8.6 : 10, g = H.tight ? 1.4 : 3, hh = 15;
  const line = (word, y0) => { let x = 50 - (word.length * w + (word.length - 1) * g) / 2, d = '';
    for (const c of word) { const X = x + J(1.2), Y = y0 + J(1.2), P = (a, b) => (X + a * w).toFixed(1) + ' ' + (Y + b * hh).toFixed(1);
      if (c === 'Π') { const r = H.pi === 'court' ? .55 : 1, o = H.pi === 'large' ? .22 : 0; d += `M${P(0, 1)} L${P(0, 0)} M${P(-o, 0)} L${P(1 + o, 0)} M${P(1, 0)} L${P(1, r)} `; }
      else if (c === 'Ε') { const t = H.e === 'penche' ? .18 : 0, mm = H.e === 'long' ? 1 : H.e === 'court' ? .55 : .75, k = H.e === 'court' ? .7 : 1; d += `M${P(k, -t)} L${P(0, 0)} L${P(0, 1)} L${P(k, 1 + t)} M${P(0, .5)} L${P(mm, .5 + t)} `; }
      else if (c === 'Ρ') d += `M${P(0, 1)} L${P(0, 0)} L${P(.6, 0)} Q${P(1.05, .25)} ${P(.6, .52)} L${P(0, .52)} `;
      else if (c === 'Ι') d += `M${P(.5, 0)} L${P(.5, 1)} `;
      else if (c === 'Κ') d += `M${P(.1, 0)} L${P(.1, 1)} M${P(.95, 0)} L${P(.1, .52)} L${P(.95, 1)} `;
      else if (c === 'Λ') d += `M${P(0, 1)} L${P(.5, 0)} L${P(1, 1)} `;
      else if (c === 'Σ') d += H.s === 4 ? `M${P(1, 0)} L${P(0, 0)} L${P(.6, .5)} L${P(0, 1)} L${P(1, 1)} ` : H.s === 3 ? `M${P(0, 0)} L${P(1, .33)} L${P(0, .66)} L${P(1, 1)} ` : `M${P(1, 0)} L${P(0, .3)} L${P(1, .62)} L${P(.2, 1)} `;
      x += w + g; }
    return d; };
  return { d: line('ΠΕΡΙ', 30) + line('ΚΛΕΣ', 54), x0: 50 - (4 * w + 3 * g) / 2, w, g };
}
function tessUri(t, ring) {
  const H = MAINS5[t.m], L = lettres5(t.m, t.id), col = H.ink === 'peint' ? '#5A1A10' : t.sh <= 4 ? '#F2D2A6' : '#2E1A0C', sw = H.deep === 'profond' ? 3.4 : H.deep === 'peint' ? 3 : 1.7;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${L.d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="${H.ink === 'peint' ? 'round' : 'butt'}" stroke-linejoin="round"/>`;
  if (ring) { const i = ring === 'pi' ? 0 : ring === 'e' ? 1 : 3, y = ring === 'sigma' ? 61.5 : 37.5; svg += `<ellipse cx="${L.x0 + i * (L.w + L.g) + L.w / 2}" cy="${y}" rx="9" ry="12" fill="none" stroke="#C0261A" stroke-width="2.2"/>`; }
  return 'data:image/svg+xml,' + encodeURIComponent(svg + '</svg>').replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
}
const tessEl = (t, s) => `<div class="tess5${s.look.includes(t.id) ? ' sel' : ''}" data-t="${t.id}" role="img" aria-label="Tesson ${t.id} : Π aux ${PI_T[MAINS5[t.m].pi]}, Ε aux ${E_T[MAINS5[t.m].e]}, Σ en ${S_T[MAINS5[t.m].s]}" style="transform:rotate(${t.r}deg)"><img src="${AS}O5-TESSON-${t.sh}.png" alt="" style="${t.tint ? 'filter:sepia(.5) brightness(1.15)' : ''}"><i style="background-image:url('${tessUri(t)}')"></i></div>`;
const E4 = {};
function tessons() { Object.assign(E4, { where: {}, look: [], ph: 'trier', mains: null, hint: 0, fb: null, solved: false }); $('#genBox').dataset.lock = 1; renderTessons(); }
function renderTessons() {
  const s = E4; let h = '<h3>Les tessons</h3>';
  const L = s.look.map(id => TESS5.find(t => t.id === id));
  let lt = 'Touche un tesson pour le voir en grand ; touches-en deux pour les comparer : la loupe entoure ce qui diffère.', ronds = '';
  if (L.length === 1) { const H = MAINS5[L[0].m]; lt = 'Π : ' + PI_T[H.pi] + ' · Ε : ' + E_T[H.e] + ' · Σ : ' + S_T[H.s] + ' · tracé ' + H.deep + (H.tight ? ', lettres serrées' : '') + '.'; }
  if (L.length === 2) { const [a, b] = L.map(t => MAINS5[t.m]), d = a.s !== b.s ? 'sigma' : a.pi !== b.pi ? 'pi' : a.e !== b.e ? 'e' : null;
    lt = d === 'sigma' ? 'Le Σ diffère : ' + S_T[a.s] + ' contre ' + S_T[b.s] + '.' : d === 'pi' ? 'Le Π diffère : ' + PI_T[a.pi] + ' contre ' + PI_T[b.pi] + '.' : d === 'e' ? 'Le Ε diffère : ' + E_T[a.e] + ' contre ' + E_T[b.e] + '.' : a.deep !== b.deep || a.tight !== b.tight ? 'Mêmes lettres, mais pas le même tracé : ' + a.deep + ' contre ' + b.deep + '.' : 'Même forme de lettres, même tracé : la même main ?';
    ronds = L.map(t => `<div class="rond"><img src="${AS}O5-TESSON-${t.sh}.png" alt=""><i style="background-image:url('${tessUri(t, d)}')"></i></div>`).join(''); }
  else if (L.length === 1) ronds = `<div class="rond"><img src="${AS}O5-TESSON-${L[0].sh}.png" alt=""><i style="background-image:url('${tessUri(L[0])}')"></i></div>`;
  const heap = TESS5.filter(t => !s.where[t.id]);
  h += `<p class="stepno">${s.ph === 'trier' ? 'Étape 1 sur 2 · Un tas par main' : 'Étape 2 sur 2 · Combien de mains ?'}</p>
  ${savoir('À savoir', 'Chaque citoyen grave lui-même le nom sur son tesson, et chacun a sa façon d’écrire. Ici, douze tessons portent le nom ΠΕΡΙΚΛΕΣ (Périclès) : neuf viennent du panier, trois de l’enclos. Pas besoin de lire le grec : compare la forme des lettres.')}
  ${s.ph === 'trier' ? etapes5([['Touche deux tessons : la loupe les compare et entoure la lettre qui change.', false], ['Regarde surtout le Σ (la dernière lettre), puis le Π (la première) et le Ε (la deuxième).', false], ['Glisse ensemble les tessons écrits de la même façon : un tas par main. Ceux qui ne ressemblent à aucun autre vont dans « Votes seuls ». Puis « Vérifier ».', false]]) : etapes5([['Les neuf tessons du panier sont rangés en tas : un tas, c’est une main.', true], ['Combien de mains les ont écrits ? Choisis le nombre, puis appuie sur « Vérifier ».', false]])}
  <div class="heap5" data-drop="tas">${heap.map(t => tessEl(t, s)).join('') || '<em style="color:#5A4428">Tous les tessons sont rangés.</em>'}</div>
  <div class="loupe5">${ronds}<span>${lt}</span></div>
  <div class="tas5row">${[['p1', 'Tas 1'], ['p2', 'Tas 2'], ['p3', 'Tas 3'], ['seuls', 'Votes seuls']].map(([k, n]) => `<div class="tas5" data-drop="${k}"><b>${n}</b>${TESS5.filter(t => s.where[t.id] === k).map(t => tessEl(t, s)).join('')}</div>`).join('')}</div>
  ${s.ph === 'mains' ? `<div class="choix"><span class="desc" style="margin:0">Combien de mains ont écrit les neuf tessons du panier ?</span>${[1, 3, 9].map(n => `<button class="mbtn${s.mains === n ? ' main' : ''}" onclick="e4mains(${n})">${n}</button>`).join('')}</div>` : ''}
  ${s.solved ? savoir('À savoir', 'Ce n’est pas qu’une histoire : à Athènes, les archéologues ont retrouvé dans un puits plus de 190 tessons au nom de Thémistocle, écrits par une poignée de mains seulement, pour l’ostracisme de 472/471 av. J.-C. Des votes préparés d’avance, jamais distribués.') : ''}
  ${fb(s.fb)}${s.solved ? '<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="e4end()">Au fond du panier →</button></div>' : btnRow('<button class="mbtn main" onclick="e4check()">Vérifier</button>', s, 'e4hint')}
  ${arch(s.solved ? 'Un vote ne vaut que si chacun décide pour lui-même. Et une même écriture, c’est une même main.' : 'Écrire pour un voisin, c’est permis. Mais neuf votes de trois mains seulement… Commence par le Σ !')}`;
  modal(h, 'wide');
  document.querySelectorAll('.tess5').forEach(el => { grab(el, t => e4put(+el.dataset.t, t.dataset.drop)); el.addEventListener('click', () => e4look(+el.dataset.t)); });
}
function e4look(id) { const s = E4; s.look = s.look.includes(id) ? s.look.filter(x => x !== id) : s.look.concat(id).slice(-2); fx('tap'); keepScroll(renderTessons); }
function e4put(id, z) { const s = E4; if (s.solved) return; if (z === 'tas') delete s.where[id]; else if (['p1', 'p2', 'p3', 'seuls'].includes(z)) s.where[id] = z; else return; playSnd('tesson', .6); s.fb = null; keepScroll(renderTessons); }
function e4mains(n) { E4.mains = n; E4.fb = null; fx('tap'); keepScroll(renderTessons); }
function e4check() { const s = E4;
  if (s.ph === 'mains') {
    if (s.mains === 3) { s.solved = true; s.fb = { t: 'Trois mains pour neuf votes : ils ont été fabriqués.', ok: true }; fx('unlock'); appris('Les tessons du panier venaient de trois mains seulement : des votes fabriqués. Une même écriture, c’est une même main.'); return keepScroll(renderTessons); }
    s.fb = { t: s.mains === 9 ? 'Neuf tessons, mais combien de tas ? Chaque tas, c’est une main.' : s.mains === 1 ? 'Une seule main ? Regarde tes tas : les Σ ne se ressemblent pas tous.' : 'Choisis un nombre.' }; fx('deny'); return keepScroll(renderTessons); }
  const left = TESS5.filter(t => !s.where[t.id]).length;
  if (left) { s.fb = { t: 'Il reste ' + left + ' tesson' + (left > 1 ? 's' : '') + ' à ranger.' }; fx('deny'); return keepScroll(renderTessons); }
  if (TESS5.some(t => t.m.startsWith('H') && s.where[t.id] !== 'seuls')) { s.fb = { t: 'Nikias : « Regarde son Σ. Personne d’autre ne l’écrit comme ça. » Un tesson de l’enclos s’est glissé dans un tas.' }; fx('deny'); return keepScroll(renderTessons); }
  if (TESS5.some(t => !t.m.startsWith('H') && s.where[t.id] === 'seuls')) { s.fb = { t: 'Ce tesson du panier a des jumeaux : cherche ceux qui sont écrits de la même main.' }; fx('deny'); return keepScroll(renderTessons); }
  for (const k of ['p1', 'p2', 'p3']) { const ms = [...new Set(TESS5.filter(t => s.where[t.id] === k).map(t => t.m))];
    if (ms.length > 1) { s.fb = { t: ms.every(m => MAINS5[m].s === MAINS5[ms[0]].s) ? 'Ce tas mélange deux mains : compare les Π et les Ε, et la profondeur du trait.' : 'Archibald : « Même Σ ? Non. Compte les traits. »' }; fx('deny'); return keepScroll(renderTessons); } }
  s.ph = 'mains'; s.look = []; s.fb = { t: 'Trois tas de trois, et trois votes seuls !', ok: true }; fx('pick'); keepScroll(renderTessons); }
function e4hint() { const s = E4;
  if (s.hint < 2) { s.fb = { t: 'Indice : ' + ['Compare une seule lettre à la fois : commence par le Σ, la dernière lettre. Trois traits ou quatre ?', 'Les tessons de l’enclos ne sont pas des coupes à la chouette. Et chaque main a sa façon de faire le Π et le Ε.'][s.hint], ok: true }; s.hint++; return keepScroll(renderTessons); }
  const pile = { A: 'p1', B: 'p2', C: 'p3' }; TESS5.forEach(t => { s.where[t.id] = pile[t.m] || 'seuls'; }); if (s.ph === 'trier') e4check(); s.mains = 3; e4check(); }
function e4end() { S.e4 = true; frag(4); note('Démarètos a porté le panier aux magistrats. Au fond, sous la paille, le quatrième fragment : la page est complète. Même écriture, même main.', true);
  delete $('#genBox').dataset.lock; closeModal(); FLOW.SOIR(); }

/* =====================================================================
   La page de Léonie : les quatre fragments se recollent ; on touche les mots anglais.
   ===================================================================== */
function pageLeonie() { gotObj('page5', 'La page de Léonie', true); $('#genBox').dataset.lock = 1;
  modal(`<h3>La page de Léonie</h3><div class="recolle">${[1, 2, 3, 4].map(n => `<i style="animation-delay:${(n - 1) * .35}s">${fragSvg(n, true)}</i>`).join('')}</div>
  <div class="leonie">2 octobre 1868.<br>La coupe à la chouette du salon m’a menée à Athènes, au temps où l’on votait avec des pots cassés. Les Athéniens appellent leurs pièces des chouettes ; un corbeau en serait jaloux.<br>${english('The potter makes beautiful cups, but he cannot vote. In Athens, the people decide, but not all the people.')}<br>J’ai rapporté un éclat de coupe. Je le garde, au cas où quelqu’un oublierait qui avait le droit de parler, et qui ne l’avait pas.<span class="sig">— Léonie</span></div>
  <p class="desc"><i>Touche un mot anglais pour le traduire.</i></p>${arch('« Un corbeau en serait jaloux »… Elle me connaissait déjà, ou quoi ?')}
  <div style="text-align:center;margin-top:10px"><button class="mbtn main" onclick="pageEnd()">Mme Ferrand s’approche →</button></div>`, 'wide');
  note('La page de Léonie, 2 octobre 1868 : la coupe à la chouette venait du salon des Marchand. « In Athens, the people decide, but not all the people. »', true); }
function pageEnd() { delete $('#genBox').dataset.lock; closeModal(); FLOW.PORTRAIT(); }
