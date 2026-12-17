// État de la partie et sauvegarde sur l'appareil.
// Rien n'est envoyé sur Internet : tout reste dans le stockage local du navigateur.

export const STORAGE_KEY = 'borne-oubliee.chapitre1.v1';

// Ordre du parcours. "kind" choisit le contrôleur de l'écran (énigme, planche…).
export const FLOW = [
  { id: 'titre',        title: 'Couverture',                      kind: 'title', ported: true },
  { id: 'menu',         title: 'Ouvrir l\'enquête',                kind: 'title', ported: true },
  { id: 'planche-1',    title: 'Planche I — la nuit du vol',      kind: 'comic', ported: true },
  { id: 'planche-2',    title: 'Planche II — le matin',           kind: 'comic', ported: true },
  { id: 'planche-3',    title: 'Planche III — la rencontre',      kind: 'comic', ported: true },
  { id: 'etape-1',      title: 'Étape 1 — la scène du crime',     kind: 'puzzle', step: 1, ported: true },
  { id: 'planche-4',    title: 'Planche IV — la fontaine',        kind: 'comic', ported: true },
  { id: 'sauvegarde-1', title: 'Fin d\'étape et sauvegarde',      kind: 'save', step: 1, ported: true },
  { id: 'etape-2',      title: 'Étape 2 — le fragment en anglais', kind: 'puzzle', step: 2, ported: true },
  { id: 'planche-5',    title: 'Planche V — la bascule',          kind: 'comic', ported: true },
  { id: 'etape-3',      title: 'Étape 3 — la borne romaine',      kind: 'puzzle', step: 3, ported: true },
  { id: 'planche-6',    title: 'Planche VI — la villa',           kind: 'comic', ported: true },
  { id: 'etape-4',      title: 'Étape 4 — le jardin de la villa', kind: 'puzzle', step: 4, ported: true },
  { id: 'planche-7',    title: 'Planche VII — épilogue',          kind: 'comic', ported: true },
  { id: 'carnet',       title: 'Carnet d\'enquête',                kind: 'notebook', ported: true }
];

export const PASSWORDS = {
  'PLUME-1': { solved: 1, resume: 'etape-2' },
  'PONT-2': { solved: 2, resume: 'planche-5' },
  'BORNE-3': { solved: 3, resume: 'planche-6' },
  'VILLA-4': { solved: 4, resume: 'planche-7' }
};

export const STEP_TITLES = {
  1: 'La scène du crime',
  2: 'Le fragment en anglais',
  3: 'La borne romaine',
  4: 'Le jardin de la villa'
};

export function screenIndex(id) { return FLOW.findIndex(s => s.id === id); }
export function nextScreen(id) {
  const i = screenIndex(id);
  return i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1].id : null;
}

export function freshState() {
  return { v: 1, codeName: '', solved: 0, screen: 'planche-1', startedAt: null };
}

// Normalise ce que l'enfant tape : majuscules, sans espaces, tiret facultatif ("pont 2", "Pont2" → "PONT-2").
export function normalizePassword(raw) {
  const s = String(raw || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, '');
  const m = s.match(/^([A-Z]+)(\d)$/);
  return m ? m[1] + '-' + m[2] : s;
}

export function applyPassword(state, raw) {
  const key = normalizePassword(raw);
  const p = PASSWORDS[key];
  if (!p) return { ok: false, state };
  return {
    ok: true, key,
    state: Object.assign({}, state, { solved: Math.max(state.solved || 0, p.solved), screen: p.resume, startedAt: state.startedAt || Date.now() })
  };
}

// Nom de code : 12 caractères au plus, lettres, chiffres, espaces et tirets.
export function cleanCodeName(raw) {
  return String(raw || '').replace(/[^\p{L}\p{N} \-']/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
}

// Étape atteinte, pour le bouton « Reprendre l'enquête ».
export function resumeLabel(state) {
  if (!state || !state.startedAt) return null;
  const i = screenIndex(state.screen);
  if (i < 0) return null;
  const step = Math.min(4, (state.solved || 0) + 1);
  if (state.screen === 'carnet' || state.screen === 'planche-7') return 'Chapitre terminé · Épilogue';
  if (i <= screenIndex('planche-3')) return 'Prologue';
  return 'Étape ' + step + ' · ' + STEP_TITLES[step];
}

// Accès au stockage : protégé, car il peut être indisponible (navigation privée, réglages).
export function load(storage) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || screenIndex(s.screen) < 0) return freshState();
    return Object.assign(freshState(), s);
  } catch (e) { return freshState(); }
}

export function save(storage, state) {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

export function reset(storage) {
  try { storage && storage.removeItem(STORAGE_KEY); } catch (e) { /* rien */ }
  return freshState();
}
