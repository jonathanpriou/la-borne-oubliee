// Le Carnet de Léonie — chapitre 1, La borne oubliée. Coquille de l'application : scène, navigation, sauvegarde.
import { FLOW, screenIndex, nextScreen, load, save } from './state.js';

const stage = document.getElementById('stage');
const toastEl = document.getElementById('toast');
const storage = (() => { try { return window.localStorage; } catch (e) { return null; } })();

const app = {
  state: load(storage),
  storageOk: !!storage,
  current: null,
  saveState(patch) {
    if (patch) Object.assign(this.state, patch);
    const ok = save(storage, this.state);
    if (!ok && this.storageOk) { this.storageOk = false; this.toast("Cet appareil n'accepte pas la sauvegarde. Garde bien tes mots de passe d'étape."); }
    return ok;
  },
  // Aller à un écran du parcours. Le carnet s'ouvre par-dessus le jeu : il ne change pas l'écran sauvegardé.
  go(id) {
    if (screenIndex(id) < 0) id = 'titre';
    if (location.hash !== '#' + id) location.hash = '#' + id;
    else render(id);
  },
  next() { const n = nextScreen(this.current); if (n) this.go(n); },
  toast(msg, ms = 4200) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(this._t); this._t = setTimeout(() => { toastEl.hidden = true; }, ms);
  }
};
window.__app = app; // utile pour les tests

// Mise à l'échelle : la scène 1180 x 820 tient entière dans l'écran, centrée.
function fit() {
  const k = Math.min(window.innerWidth / 1180, window.innerHeight / 820);
  stage.style.transform = `translate(-50%, -50%) scale(${k})`;
}
window.addEventListener('resize', fit);
fit();

// Écrans qui ont un script à eux ; les autres n'ont que des liens.
const CONTROLLERS = new Set(['titre', 'planche-3', 'carnet']);

const fragments = {};
async function fragment(id) {
  if (id in fragments) return fragments[id];
  if (!FLOW[screenIndex(id)].ported) return (fragments[id] = null);
  try {
    const r = await fetch('screens/' + id + '.html');
    fragments[id] = r.ok ? await r.text() : null;
  } catch (e) { fragments[id] = null; }
  return fragments[id];
}

async function render(id) {
  const def = FLOW[screenIndex(id)];
  // Une nouvelle version attend : on la prend en passant sur un écran sans énigme en cours.
  if (updateReady && def.kind !== 'puzzle') { applyUpdate(); return; }
  app.current = id;
  // On mémorise où en est l'enfant (sauf l'écran titre et le carnet consulté en cours de route).
  if (id !== 'titre' && id !== 'carnet') app.saveState({ screen: id, startedAt: app.state.startedAt || Date.now() });
  if (id === 'carnet' && app.state.screen === 'planche-7') app.saveState({ screen: 'carnet' });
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
  render(screenIndex(id) >= 0 ? id : 'titre');
}
window.addEventListener('hashchange', route);

// ---- Mode hors ligne et mises à jour (sans effet là où le navigateur ne le permet pas)
let registration = null, updateReady = false, reloading = false;
function applyUpdate() {
  if (!registration || !registration.waiting || reloading) return;
  reloading = true;
  registration.waiting.postMessage('activer');
}
async function setupOffline() {
  let sw;
  try { sw = navigator.serviceWorker; } catch (e) { return; }
  // Pas dans une page encadrée (version de test) : seul le site du jeu installe le mode hors ligne.
  if (!sw || !window.isSecureContext || window.self !== window.top) return;
  try {
    const hadController = !!sw.controller;
    sw.addEventListener('controllerchange', () => { if (hadController) location.reload(); });
    registration = await sw.register('sw.js', { scope: './' });
    const watch = w => w && w.addEventListener('statechange', () => {
      if (w.state === 'installed' && sw.controller) markReady();
    });
    registration.addEventListener('updatefound', () => watch(registration.installing));
    if (registration.waiting && sw.controller) markReady();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) registration.update().catch(() => {}); });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) { /* page de test ou navigateur sans ce mode : le jeu marche en ligne */ }
}
function markReady() {
  updateReady = true;
  const def = FLOW[screenIndex(app.current || 'titre')];
  if (!def || def.kind !== 'puzzle') applyUpdate();
}

route();
setupOffline();
