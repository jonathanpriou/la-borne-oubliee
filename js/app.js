// Le Carnet de Léonie — chapitres 1 à 6. Coquille de l'application : scène, navigation, sauvegarde.
import { load, save, load2, save2, load3, save3, load4, save4, load5, save5, load6, save6, screenDef, nextScreenAny, setLastChapter, furthestOf } from './state.js';

const stage = document.getElementById('stage');
const toastEl = document.getElementById('toast');
const storage = (() => { try { return window.localStorage; } catch (e) { return null; } })();

const app = {
  // Une sauvegarde par chapitre ; app.state est celle du chapitre de l'écran affiché (le chapitre 1 hors du jeu).
  states: { 1: load(storage), 2: load2(storage), 3: load3(storage), 4: load4(storage), 5: load5(storage), 6: load6(storage) },
  chapter: 1,
  get state() { return this.states[this.chapter]; },
  set state(v) { this.states[this.chapter] = v; },
  storageOk: !!storage,
  current: null,
  saveState(patch) {
    if (patch) Object.assign(this.state, patch);
    const ok = (this.chapter === 6 ? save6 : this.chapter === 5 ? save5 : this.chapter === 4 ? save4 : this.chapter === 3 ? save3 : this.chapter === 2 ? save2 : save)(storage, this.state);
    if (!ok && this.storageOk) { this.storageOk = false; this.toast("Cet appareil n'accepte pas la sauvegarde. Garde bien tes mots de passe d'étape."); }
    return ok;
  },
  // Aller à un écran du parcours. Le carnet s'ouvre par-dessus le jeu : il ne change pas l'écran sauvegardé.
  go(id) {
    if (!screenDef(id)) id = 'titre';
    if (location.hash !== '#' + id) location.hash = '#' + id;
    else render(id);
  },
  next() { const n = nextScreenAny(this.current); if (n) this.go(n); },
  toast(msg, ms = 4200) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(this._t); this._t = setTimeout(() => { toastEl.hidden = true; }, ms);
  }
};
window.__app = app; // utile pour les tests

// Mise à l'échelle : la scène 1180 x 820 tient entière dans l'écran, centrée.
// Exception : sur un téléphone tenu en hauteur, l'accueil et le menu passent en page verticale
// (400 px de large, hauteur de l'écran), au lieu d'une bande minuscule.
const PORTRAIT = new Set(['titre', 'menu']);
function fit() {
  const w = window.innerWidth, h = window.innerHeight;
  const portrait = PORTRAIT.has(app.current) && w / h < 0.8 && w < 700;
  stage.classList.toggle('portrait', portrait);
  stage.dataset.ecran = portrait ? app.current : '';
  if (portrait) {
    const k = w / 400;
    stage.style.width = '400px'; stage.style.height = Math.round(h / k) + 'px';
    stage.style.transform = `scale(${k})`;
    return;
  }
  stage.style.width = stage.style.height = '';
  const k = Math.min(w / 1180, h / 820);
  stage.style.transform = `translate(${(w - 1180 * k) / 2}px, ${(h - 820 * k) / 2}px) scale(${k})`;
}
window.addEventListener('resize', fit);
fit();

// Écrans qui ont un script à eux ; les autres n'ont que des liens.
const CONTROLLERS = new Set(['menu', 'planche-3', 'carnet', 'c2-carnet', 'c3-carnet', 'c4-carnet', 'c5-carnet', 'c6-carnet', 'c6-frise']);

const fragments = {};
async function fragment(id) {
  if (id in fragments) return fragments[id];
  if (!screenDef(id).ported) return (fragments[id] = null);
  try {
    const r = await fetch('screens/' + id + '.html');
    fragments[id] = r.ok ? await r.text() : null;
  } catch (e) { fragments[id] = null; }
  return fragments[id];
}

async function render(id) {
  let def = screenDef(id);
  // Fin du chapitre 1 (épilogue ou carnet final) : le chapitre 2 s'ouvre tout seul.
  if (!app.states[2].unlocked && (id === 'planche-7' || app.states[1].screen === 'planche-7' || app.states[1].screen === 'carnet')) {
    app.states[2] = Object.assign({}, app.states[2], { unlocked: true });
    save2(storage, app.states[2]);
  }
  // Le chapitre 2 ne s'ouvre qu'avec son code : sans lui, retour au dossier.
  // Fin du chapitre 2 : le chapitre 3 s'ouvre tout seul.
  if (!app.states[3].unlocked && (id === 'c2-planche-8' || app.states[2].screen === 'c2-planche-8' || app.states[2].screen === 'c2-carnet')) {
    app.states[3] = Object.assign({}, app.states[3], { unlocked: true });
    save3(storage, app.states[3]);
  }
  // Fin du chapitre 3 : le chapitre 4 s'ouvre tout seul.
  if (!app.states[4].unlocked && (id === 'c3-planche-11' || app.states[3].screen === 'c3-planche-11' || app.states[3].screen === 'c3-carnet')) {
    app.states[4] = Object.assign({}, app.states[4], { unlocked: true });
    save4(storage, app.states[4]);
  }
  // Fin du chapitre 4 : le chapitre 5 s'ouvre tout seul.
  if (!app.states[5].unlocked && (id === 'c4-planche-10' || app.states[4].screen === 'c4-planche-10' || app.states[4].screen === 'c4-carnet')) {
    app.states[5] = Object.assign({}, app.states[5], { unlocked: true });
    save5(storage, app.states[5]);
  }
  // Fin du chapitre 5 : le chapitre 6 s'ouvre tout seul.
  if (!app.states[6].unlocked && (id === 'c5-planche-13' || app.states[5].screen === 'c5-planche-13' || app.states[5].screen === 'c5-carnet')) {
    app.states[6] = Object.assign({}, app.states[6], { unlocked: true });
    save6(storage, app.states[6]);
  }
  if ((def.ch >= 2 && def.ch <= 6) && !app.states[def.ch].unlocked) { id = 'menu'; def = screenDef(id); if (location.hash !== '#menu') history.replaceState(null, '', '#menu'); }
  // Une nouvelle version attend : on la prend en passant sur un écran sans énigme en cours.
  if (updateReady && def.kind !== 'puzzle') { applyUpdate(); return; }
  if (app.current !== id) app.from = app.current; // écran d'où l'on vient (le carnet y revient s'il a été ouvert depuis le menu)
  app.current = id;
  fit();
  app.chapter = def.ch >= 2 && def.ch <= 6 ? def.ch : 1;
  // On mémorise où en est l'enfant (sauf la couverture, le menu et le carnet consulté en cours de route).
  if (id !== 'titre' && id !== 'menu' && id !== 'carnet' && id !== 'c2-carnet' && id !== 'c3-carnet' && id !== 'c4-carnet' && id !== 'c5-carnet' && id !== 'c6-carnet') {
    // Le point de reprise reste le plus loin atteint : relire une planche depuis le sommaire ne fait pas reculer.
    app.saveState({ screen: app.state.startedAt ? furthestOf(app.state.screen, id) : id, startedAt: app.state.startedAt || Date.now() });
    setLastChapter(storage, app.chapter);
  }
  if (id === 'carnet' && app.state.screen === 'planche-7') app.saveState({ screen: 'carnet' });
  if (id === 'c2-carnet' && app.state.screen === 'c2-planche-8') app.saveState({ screen: 'c2-carnet' });
  if (id === 'c3-carnet' && app.state.screen === 'c3-planche-11') app.saveState({ screen: 'c3-carnet' });
  if (id === 'c4-carnet' && app.state.screen === 'c4-planche-10') app.saveState({ screen: 'c4-carnet' });
  if (id === 'c5-carnet' && app.state.screen === 'c5-planche-13') app.saveState({ screen: 'c5-carnet' });
  if (id === 'c6-carnet' && (app.state.screen === 'c6-planche-14' || app.state.screen === 'c6-frise')) app.saveState({ screen: 'c6-carnet' });
  const html = await fragment(id);
  if (app.current !== id) return; // une autre navigation est passée entre-temps
  stage.innerHTML = html || '';
  let mod;
  if (html) {
    try { mod = await import('./screens/' + (def.kind === 'puzzle' ? 'puzzle' : CONTROLLERS.has(id) ? id : 'statique') + '.js'); }
    catch (e) { mod = await import('./screens/statique.js'); }
  } else mod = await import('./screens/provisoire.js');
  if (app.current !== id) return;
  await mod.init(stage, app, def);
  const h = stage.querySelector('h1, h2');
  document.title = 'Le Carnet de Léonie — ' + def.title;
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
}

function route() {
  const id = (location.hash.match(/^#\/?([\w-]+)/) || [])[1] || 'titre';
  render(screenDef(id) ? id : 'titre');
}
window.addEventListener('hashchange', route);

// ---- Mode hors ligne et mises à jour (sans effet là où le navigateur ne le permet pas)
// Une nouvelle version prend la main dès qu'elle est installée. La page la charge (rechargement)
// tout de suite si l'écran n'est pas une énigme, sinon au prochain changement d'écran : on ne
// charge jamais un écran de la nouvelle version avec le code de l'ancienne.
let updateReady = false;
window.__sw = { get ready() { return updateReady; } }; // utile pour les tests
function applyUpdate() { location.reload(); }
function markReady() {
  updateReady = true;
  const def = screenDef(app.current || 'titre');
  if (!def || def.kind !== 'puzzle') applyUpdate();
}
async function setupOffline() {
  let sw;
  try { sw = navigator.serviceWorker; } catch (e) { return; }
  // Pas dans une page encadrée (version de test) : seul le site du jeu installe le mode hors ligne.
  if (!sw || !window.isSecureContext || window.self !== window.top) return;
  try {
    const hadController = !!sw.controller;
    sw.addEventListener('controllerchange', () => { if (hadController) markReady(); });
    const registration = await sw.register('sw.js', { scope: './' });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) registration.update().catch(() => {}); });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) { /* page de test ou navigateur sans ce mode : le jeu marche en ligne */ }
}

route();
setupOffline();
