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
  { id: 'planche-3b',   title: 'Planche IV — les témoins',        kind: 'comic', ported: true },
  { id: 'etape-1',      title: 'Étape 1 — la scène du crime',     kind: 'puzzle', step: 1, ported: true },
  { id: 'planche-4',    title: 'Planche V — la fontaine',        kind: 'comic', ported: true },
  { id: 'sauvegarde-1', title: 'Fin d\'étape et sauvegarde',      kind: 'save', step: 1, ported: true },
  { id: 'etape-2',      title: 'Étape 2 — le fragment en anglais', kind: 'puzzle', step: 2, ported: true },
  { id: 'planche-5',    title: 'Planche VI — la bascule',          kind: 'comic', ported: true },
  { id: 'etape-3',      title: 'Étape 3 — la borne romaine',      kind: 'puzzle', step: 3, ported: true },
  { id: 'planche-6',    title: 'Planche VII — la villa',           kind: 'comic', ported: true },
  { id: 'etape-4',      title: 'Étape 4 — le jardin de la villa', kind: 'puzzle', step: 4, ported: true },
  { id: 'planche-6b',   title: 'Planche VIII — le coffre',        kind: 'comic', ported: true },
  { id: 'planche-7',    title: 'Planche IX — épilogue',          kind: 'comic', ported: true },
  { id: 'carnet',       title: 'Carnet d\'enquête',                kind: 'notebook', ported: true }
];

export const PASSWORDS = {
  'PLUME-1': { solved: 1, resume: 'etape-2' },
  'PONT-2': { solved: 2, resume: 'planche-5' },
  'BORNE-3': { solved: 3, resume: 'planche-6' },
  'VILLA-4': { solved: 4, resume: 'planche-6b' }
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
  if (i <= screenIndex('planche-3b')) return 'Prologue';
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

// ---------------------------------------------------------------------------------------------
// Chapitre 2 — Le Serment de la fontaine. Sauvegarde à part : le chapitre 1 n'est jamais touché.
// Le chapitre 2 ne s'ouvre qu'avec un code, tapé dans « J'ai un mot de passe ».

export const STORAGE_KEY2 = 'borne-oubliee.chapitre2.v1';
export const UNLOCK_CODE = 'COCARDE';

export const FLOW2 = [
  { id: 'c2-planche-1',  title: 'Chapitre 2 · Planche I — la cocarde pâlie',     kind: 'comic', ch: 2, ported: true },
  { id: 'c2-planche-1b', title: 'Chapitre 2 · Planche II — les archives',       kind: 'comic', ch: 2, ported: true },
  { id: 'c2-etape-1',    title: 'Chapitre 2 · Étape 1 — l\'heure du serment',     kind: 'puzzle', step: 1, ch: 2, ported: true },
  { id: 'c2-planche-2',  title: 'Chapitre 2 · Planche III — midi sur la place',   kind: 'comic', ch: 2, ported: true },
  { id: 'c2-planche-3',  title: 'Chapitre 2 · Planche IV — 13 juillet 1790',    kind: 'comic', ch: 2, ported: true },
  { id: 'c2-planche-4',  title: 'Chapitre 2 · Planche V — l\'imprimerie',        kind: 'comic', ch: 2, ported: true },
  { id: 'c2-etape-2',    title: 'Chapitre 2 · Étape 2 — le billet de plomb',      kind: 'puzzle', step: 2, ch: 2, ported: true },
  { id: 'c2-sauvegarde', title: 'Chapitre 2 · Fin de la journée et sauvegarde',   kind: 'save', step: 2, ch: 2, ported: true },
  { id: 'c2-planche-5',  title: 'Chapitre 2 · Planche VI — le coffre vide',       kind: 'comic', ch: 2, ported: true },
  { id: 'c2-planche-5b', title: 'Chapitre 2 · Planche VII — la rumeur',         kind: 'comic', ch: 2, ported: true },
  { id: 'c2-etape-3',    title: 'Chapitre 2 · Étape 3 — la frise des témoins',    kind: 'puzzle', step: 3, ch: 2, ported: true },
  { id: 'c2-planche-6',  title: 'Chapitre 2 · Planche VIII — le relais du coche',  kind: 'comic', ch: 2, ported: true },
  { id: 'c2-etape-4',    title: 'Chapitre 2 · Étape 4 — le chef-lieu',            kind: 'puzzle', step: 4, ch: 2, ported: true },
  { id: 'c2-planche-7',  title: 'Chapitre 2 · Planche IX — chez la brodeuse',   kind: 'comic', ch: 2, ported: true },
  { id: 'c2-planche-8',  title: 'Chapitre 2 · Planche X — le serment',        kind: 'comic', ch: 2, ported: true },
  { id: 'c2-carnet',     title: 'Chapitre 2 · Carnet d\'enquête',                 kind: 'notebook', ch: 2, ported: true }
];

export const PASSWORDS2 = {
  'MIDI-1': { solved: 1, resume: 'c2-planche-2' },
  'PLOMB-2': { solved: 2, resume: 'c2-sauvegarde' },
  'FRISE-3': { solved: 3, resume: 'c2-planche-6' },
  'HAMPE-4': { solved: 4, resume: 'c2-planche-7' }
};

export const STEP_TITLES2 = {
  1: 'L\'heure du serment',
  2: 'Le billet de plomb',
  3: 'La frise des témoins',
  4: 'Le chef-lieu du district'
};

// Écran du parcours, quel que soit le chapitre (le chapitre 1 garde ses fonctions à lui, plus haut).
export function screenDef(id) {
  const d = FLOW.find(s => s.id === id);
  if (d) return Object.assign({ ch: 1 }, d);
  return FLOW2.find(s => s.id === id) || FLOW3.find(s => s.id === id) || FLOW4.find(s => s.id === id) || FLOW5.find(s => s.id === id) || FLOW6.find(s => s.id === id) || null;
}
export function nextScreenAny(id) {
  const d = screenDef(id);
  if (!d) return null;
  if (d.ch !== 2 && d.ch !== 3 && d.ch !== 4 && d.ch !== 5 && d.ch !== 6) return nextScreen(id);
  const F = d.ch === 6 ? FLOW6 : d.ch === 5 ? FLOW5 : d.ch === 4 ? FLOW4 : d.ch === 3 ? FLOW3 : FLOW2;
  const i = F.findIndex(s => s.id === id);
  return i >= 0 && i < F.length - 1 ? F[i + 1].id : null;
}

export function freshState2() {
  return { v: 1, unlocked: false, solved: 0, screen: 'c2-planche-1', startedAt: null };
}

// Le code d'ouverture ou un mot de passe d'étape du chapitre 2. Un mot de passe d'étape ouvre aussi le chapitre.
export function applyPassword2(state, raw) {
  const key = normalizePassword(raw);
  if (key === UNLOCK_CODE) {
    return { ok: true, key, unlock: true, state: Object.assign({}, state, { unlocked: true }) };
  }
  const p = PASSWORDS2[key];
  if (!p) return { ok: false, state };
  return {
    ok: true, key,
    state: Object.assign({}, state, { unlocked: true, solved: Math.max(state.solved || 0, p.solved), screen: p.resume, startedAt: state.startedAt || Date.now() })
  };
}

export function resumeLabel2(state) {
  if (!state || !state.unlocked || !state.startedAt) return null;
  const i = FLOW2.findIndex(s => s.id === state.screen);
  if (i < 0) return null;
  const step = Math.min(4, (state.solved || 0) + 1);
  if (state.screen === 'c2-carnet' || state.screen === 'c2-planche-8') return 'Chapitre terminé · Épilogue';
  if (i <= FLOW2.findIndex(s => s.id === 'c2-planche-1b')) return 'Prologue';
  return 'Étape ' + step + ' · ' + STEP_TITLES2[step];
}

export function load2(storage) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY2);
    if (!raw) return freshState2();
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !FLOW2.some(d => d.id === s.screen)) return freshState2();
    return Object.assign(freshState2(), s);
  } catch (e) { return freshState2(); }
}

export function save2(storage, state) {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY2, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

// Recommencer le chapitre 2 : il reste ouvert.
export function reset2(storage) {
  const s = Object.assign(freshState2(), { unlocked: true });
  save2(storage, s);
  return s;
}

// Dernier chapitre joué, pour « Reprendre l'enquête ».
export const LAST_KEY = 'borne-oubliee.dernier-chapitre';
export function lastChapter(storage) {
  try { const v = storage && storage.getItem(LAST_KEY); return v === '6' ? 6 : v === '5' ? 5 : v === '4' ? 4 : v === '3' ? 3 : v === '2' ? 2 : 1; } catch (e) { return 1; }
}
export function setLastChapter(storage, ch) {
  try { storage && storage.setItem(LAST_KEY, String(ch)); } catch (e) { /* rien */ }
}

// Ordre d'un écran dans son chapitre (pour garder le point le plus loin atteint : relire ne fait pas reculer).
export function orderOf(id) {
  const i = FLOW.findIndex(s => s.id === id);
  if (i >= 0) return i;
  const j = FLOW2.findIndex(s => s.id === id);
  if (j >= 0) return j;
  const k = FLOW3.findIndex(s => s.id === id);
  if (k >= 0) return k;
  const m = FLOW4.findIndex(s => s.id === id);
  if (m >= 0) return m;
  const n = FLOW5.findIndex(s => s.id === id);
  return n >= 0 ? n : FLOW6.findIndex(s => s.id === id);
}
export function furthestOf(a, b) { return orderOf(b) > orderOf(a) ? b : a; }

// ---------------------------------------------------------------------------------------------
// Chapitre 3 — Le Feu de l'oppidum. Même principe que le chapitre 2 : sauvegarde à part, ouverture
// à la fin du chapitre 2 ou avec son code.

export const STORAGE_KEY3 = 'borne-oubliee.chapitre3.v1';
export const UNLOCK_CODE3 = 'OPPIDUM';

export const FLOW3 = [
  { id: 'c3-planche-1',  title: 'Chapitre 3 · Planche I — au musée',            kind: 'comic', ch: 3, ported: true },
  { id: 'c3-planche-2',  title: 'Chapitre 3 · Planche II — le Châtelard',          kind: 'comic', ch: 3, ported: true },
  { id: 'c3-etape-1',    title: 'Chapitre 3 · Étape 1 — le motif du rempart',       kind: 'puzzle', step: 1, ch: 3, ported: true },
  { id: 'c3-planche-3',  title: 'Chapitre 3 · Planche III — la bascule',           kind: 'comic', ch: 3, ported: true },
  { id: 'c3-planche-4',  title: 'Chapitre 3 · Planche IV — l\'oppidum',             kind: 'comic', ch: 3, ported: true },
  { id: 'c3-planche-5',  title: 'Chapitre 3 · Planche V — la forge',               kind: 'comic', ch: 3, ported: true },
  { id: 'c3-planche-6',  title: 'Chapitre 3 · Planche VI — l\'amphore disparue',    kind: 'comic', ch: 3, ported: true },
  { id: 'c3-etape-2',    title: 'Chapitre 3 · Étape 2 — la balance du bronzier',    kind: 'puzzle', step: 2, ch: 3, ported: true },
  { id: 'c3-sauvegarde', title: 'Chapitre 3 · Fin de la matinée et sauvegarde',     kind: 'save', step: 2, ch: 3, ported: true },
  { id: 'c3-planche-7',  title: 'Chapitre 3 · Planche VII — midi sur le rempart',   kind: 'comic', ch: 3, ported: true },
  { id: 'c3-etape-3',    title: 'Chapitre 3 · Étape 3 — les mots de Cinto',         kind: 'puzzle', step: 3, ch: 3, ported: true },
  { id: 'c3-planche-8',  title: 'Chapitre 3 · Planche VIII — chez la tonnelière',   kind: 'comic', ch: 3, ported: true },
  { id: 'c3-etape-4',    title: 'Chapitre 3 · Étape 4 — qui a pris l\'amphore ?',   kind: 'puzzle', step: 4, ch: 3, ported: true },
  { id: 'c3-planche-9',  title: 'Chapitre 3 · Planche IX — le feu du départ',       kind: 'comic', ch: 3, ported: true },
  { id: 'c3-planche-10', title: 'Chapitre 3 · Planche X — avant / maintenant',      kind: 'comic', ch: 3, ported: true },
  { id: 'c3-planche-11', title: 'Chapitre 3 · Planche XI — la page de Léonie',      kind: 'comic', ch: 3, ported: true },
  { id: 'c3-carnet',     title: 'Chapitre 3 · Carnet d\'enquête',                   kind: 'notebook', ch: 3, ported: true }
];

export const PASSWORDS3 = {
  'LYRE-1': { solved: 1, resume: 'c3-planche-3' },
  'FIBULE-2': { solved: 2, resume: 'c3-sauvegarde' },
  'CHENE-3': { solved: 3, resume: 'c3-planche-8' },
  'TONNEAU-4': { solved: 4, resume: 'c3-planche-9' }
};

export const STEP_TITLES3 = {
  1: 'Le motif du rempart',
  2: 'La balance du bronzier',
  3: 'Les mots de Cinto',
  4: 'Qui a pris l\'amphore ?'
};

export function freshState3() {
  return { v: 1, unlocked: false, solved: 0, screen: 'c3-planche-1', startedAt: null };
}

export function applyPassword3(state, raw) {
  const key = normalizePassword(raw);
  if (key === UNLOCK_CODE3) {
    return { ok: true, key, unlock: true, state: Object.assign({}, state, { unlocked: true }) };
  }
  const p = PASSWORDS3[key];
  if (!p) return { ok: false, state };
  return {
    ok: true, key,
    state: Object.assign({}, state, { unlocked: true, solved: Math.max(state.solved || 0, p.solved), screen: p.resume, startedAt: state.startedAt || Date.now() })
  };
}

export function resumeLabel3(state) {
  if (!state || !state.unlocked || !state.startedAt) return null;
  const i = FLOW3.findIndex(s => s.id === state.screen);
  if (i < 0) return null;
  const step = Math.min(4, (state.solved || 0) + 1);
  if (state.screen === 'c3-carnet' || state.screen === 'c3-planche-11') return 'Chapitre terminé · Épilogue';
  if (i === 0) return 'Prologue';
  return 'Étape ' + step + ' · ' + STEP_TITLES3[step];
}

export function load3(storage) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY3);
    if (!raw) return freshState3();
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !FLOW3.some(d => d.id === s.screen)) return freshState3();
    return Object.assign(freshState3(), s);
  } catch (e) { return freshState3(); }
}

export function save3(storage, state) {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY3, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

// Recommencer le chapitre 3 : il reste ouvert.
export function reset3(storage) {
  const s = Object.assign(freshState3(), { unlocked: true });
  save3(storage, s);
  return s;
}

// ---------------------------------------------------------------------------------------------
// Chapitre 4 — La Pierre levée. Même principe : sauvegarde à part, ouverture à la fin du chapitre 3 ou avec son code.

export const STORAGE_KEY4 = 'borne-oubliee.chapitre4.v1';
export const UNLOCK_CODE4 = 'MENHIR';

export const FLOW4 = [
  { id: 'c4-planche-1',  title: 'Chapitre 4 · Planche I — au musée',                kind: 'comic', ch: 4, ported: true },
  { id: 'c4-planche-2',  title: 'Chapitre 4 · Planche II — la Pierre levée',         kind: 'comic', ch: 4, ported: true },
  { id: 'c4-etape-1',    title: 'Chapitre 4 · Étape 1 — la fouille',                 kind: 'puzzle', step: 1, ch: 4, ported: true },
  { id: 'c4-planche-3',  title: 'Chapitre 4 · Planche III — la bascule',             kind: 'comic', ch: 4, ported: true },
  { id: 'c4-planche-4',  title: 'Chapitre 4 · Planche IV — le village',              kind: 'comic', ch: 4, ported: true },
  { id: 'c4-etape-2',    title: 'Chapitre 4 · Étape 2 — les bâtons de comptage',     kind: 'puzzle', step: 2, ch: 4, ported: true },
  { id: 'c4-sauvegarde', title: 'Chapitre 4 · Fin de la matinée et sauvegarde',      kind: 'save', step: 2, ch: 4, ported: true },
  { id: 'c4-planche-5',  title: 'Chapitre 4 · Planche V — la fosse',                 kind: 'comic', ch: 4, ported: true },
  { id: 'c4-planche-6',  title: 'Chapitre 4 · Planche VI — les coupelles',           kind: 'comic', ch: 4, ported: true },
  { id: 'c4-etape-3',    title: 'Chapitre 4 · Étape 3 — l\'expérience des graines',  kind: 'puzzle', step: 3, ch: 4, ported: true },
  { id: 'c4-planche-7',  title: 'Chapitre 4 · Planche VII — le conseil',             kind: 'comic', ch: 4, ported: true },
  { id: 'c4-planche-8',  title: 'Chapitre 4 · Planche VIII — la nuit de la pierre',  kind: 'comic', ch: 4, ported: true },
  { id: 'c4-etape-4',    title: 'Chapitre 4 · Étape 4 — le calendrier de la pierre', kind: 'puzzle', step: 4, ch: 4, ported: true },
  { id: 'c4-planche-9',  title: 'Chapitre 4 · Planche IX — le jour des semailles',   kind: 'comic', ch: 4, ported: true },
  { id: 'c4-planche-10', title: 'Chapitre 4 · Planche X — retour à Mirebourg',       kind: 'comic', ch: 4, ported: true },
  { id: 'c4-carnet',     title: 'Chapitre 4 · Carnet d\'enquête',                     kind: 'notebook', ch: 4, ported: true }
];

export const PASSWORDS4 = {
  'HACHE-1': { solved: 1, resume: 'c4-planche-3' },
  'ENCOCHE-2': { solved: 2, resume: 'c4-sauvegarde' },
  'GRAINE-3': { solved: 3, resume: 'c4-planche-7' },
  'SOLEIL-4': { solved: 4, resume: 'c4-planche-9' }
};

export const STEP_TITLES4 = {
  1: 'La fouille',
  2: 'Les bâtons de comptage',
  3: 'L\'expérience des graines',
  4: 'Le calendrier de la pierre'
};

export function freshState4() {
  return { v: 1, unlocked: false, solved: 0, screen: 'c4-planche-1', startedAt: null };
}

export function applyPassword4(state, raw) {
  const key = normalizePassword(raw);
  if (key === UNLOCK_CODE4) return { ok: true, key, unlock: true, state: Object.assign({}, state, { unlocked: true }) };
  const p = PASSWORDS4[key];
  if (!p) return { ok: false, state };
  return { ok: true, key, state: Object.assign({}, state, { unlocked: true, solved: Math.max(state.solved || 0, p.solved), screen: p.resume, startedAt: state.startedAt || Date.now() }) };
}

export function resumeLabel4(state) {
  if (!state || !state.unlocked || !state.startedAt) return null;
  const i = FLOW4.findIndex(s => s.id === state.screen);
  if (i < 0) return null;
  const step = Math.min(4, (state.solved || 0) + 1);
  if (state.screen === 'c4-carnet' || state.screen === 'c4-planche-10') return 'Chapitre terminé · Épilogue';
  if (i === 0) return 'Prologue';
  return 'Étape ' + step + ' · ' + STEP_TITLES4[step];
}

export function load4(storage) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY4);
    if (!raw) return freshState4();
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !FLOW4.some(d => d.id === s.screen)) return freshState4();
    return Object.assign(freshState4(), s);
  } catch (e) { return freshState4(); }
}

export function save4(storage, state) {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY4, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

export function reset4(storage) {
  const s = Object.assign(freshState4(), { unlocked: true });
  save4(storage, s);
  return s;
}

// ---------------------------------------------------------------------------------------------
// Chapitre 5 — La Chouette d'Athéna. Même principe : sauvegarde à part, ouverture à la fin du chapitre 4 ou avec son code.

export const STORAGE_KEY5 = 'borne-oubliee.chapitre5.v1';
export const UNLOCK_CODE5 = 'GLAUX';

export const FLOW5 = [
  { id: 'c5-planche-1',  title: 'Chapitre 5 · Planche I — au musée',                 kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-2',  title: 'Chapitre 5 · Planche II — la salle grecque',        kind: 'comic', ch: 5, ported: true },
  { id: 'c5-etape-1',    title: 'Chapitre 5 · Étape 1 — les vases et leurs noms',    kind: 'puzzle', step: 1, ch: 5, ported: true },
  { id: 'c5-planche-3',  title: 'Chapitre 5 · Planche III — la bascule',             kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-4',  title: 'Chapitre 5 · Planche IV — l\'atelier de Philon',    kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-5',  title: 'Chapitre 5 · Planche V — la commande',              kind: 'comic', ch: 5, ported: true },
  { id: 'c5-etape-2',    title: 'Chapitre 5 · Étape 2 — les chouettes',              kind: 'puzzle', step: 2, ch: 5, ported: true },
  { id: 'c5-sauvegarde', title: 'Chapitre 5 · Fin de la matinée et sauvegarde',      kind: 'save', step: 2, ch: 5, ported: true },
  { id: 'c5-planche-6',  title: 'Chapitre 5 · Planche VI — le tas de tessons',        kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-7',  title: 'Chapitre 5 · Planche VII — l\'agora',                kind: 'comic', ch: 5, ported: true },
  { id: 'c5-etape-3',    title: 'Chapitre 5 · Étape 3 — qui entre dans l\'enclos ?', kind: 'puzzle', step: 3, ch: 5, ported: true },
  { id: 'c5-planche-8',  title: 'Chapitre 5 · Planche VIII — le vote',                kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-9',  title: 'Chapitre 5 · Planche IX — la preuve',             kind: 'comic', ch: 5, ported: true },
  { id: 'c5-etape-4',    title: 'Chapitre 5 · Étape 4 — les tessons',               kind: 'puzzle', step: 4, ch: 5, ported: true },
  { id: 'c5-planche-10',  title: 'Chapitre 5 · Planche X — le soir du vote',         kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-11',  title: 'Chapitre 5 · Planche XI — les adieux',               kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-12', title: 'Chapitre 5 · Planche XII — retour à Mirebourg',       kind: 'comic', ch: 5, ported: true },
  { id: 'c5-planche-13', title: 'Chapitre 5 · Planche XIII — le portrait',             kind: 'comic', ch: 5, ported: true },
  { id: 'c5-carnet',     title: 'Chapitre 5 · Carnet d\'enquête',                    kind: 'notebook', ch: 5, ported: true }
];

export const PASSWORDS5 = {
  'SKYPHOS-1': { solved: 1, resume: 'c5-planche-3' },
  'DRACHME-2': { solved: 2, resume: 'c5-sauvegarde' },
  'CITOYEN-3': { solved: 3, resume: 'c5-planche-8' },
  'TESSON-4': { solved: 4, resume: 'c5-planche-10' }
};

export const STEP_TITLES5 = {
  1: 'Les vases et leurs noms',
  2: 'Les chouettes',
  3: 'Qui entre dans l\'enclos ?',
  4: 'Les tessons'
};

export function freshState5() {
  return { v: 1, unlocked: false, solved: 0, screen: 'c5-planche-1', startedAt: null };
}

export function applyPassword5(state, raw) {
  const key = normalizePassword(raw);
  if (key === UNLOCK_CODE5) return { ok: true, key, unlock: true, state: Object.assign({}, state, { unlocked: true }) };
  const p = PASSWORDS5[key];
  if (!p) return { ok: false, state };
  return { ok: true, key, state: Object.assign({}, state, { unlocked: true, solved: Math.max(state.solved || 0, p.solved), screen: p.resume, startedAt: state.startedAt || Date.now() }) };
}

export function resumeLabel5(state) {
  if (!state || !state.unlocked || !state.startedAt) return null;
  const i = FLOW5.findIndex(s => s.id === state.screen);
  if (i < 0) return null;
  const step = Math.min(4, (state.solved || 0) + 1);
  if (state.screen === 'c5-carnet' || state.screen === 'c5-planche-13') return 'Chapitre terminé · Épilogue';
  if (i === 0) return 'Prologue';
  return 'Étape ' + step + ' · ' + STEP_TITLES5[step];
}

export function load5(storage) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY5);
    if (!raw) return freshState5();
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !FLOW5.some(d => d.id === s.screen)) return freshState5();
    return Object.assign(freshState5(), s);
  } catch (e) { return freshState5(); }
}

export function save5(storage, state) {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY5, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

export function reset5(storage) {
  const s = Object.assign(freshState5(), { unlocked: true });
  save5(storage, s);
  return s;
}

// ---------------------------------------------------------------------------------------------
// Chapitre 6 — La Dernière Page. Même principe : sauvegarde à part, ouverture à la fin du chapitre 5 ou avec son code.

export const STORAGE_KEY6 = 'borne-oubliee.chapitre6.v1';
export const UNLOCK_CODE6 = 'PLUME';

export const FLOW6 = [
  { id: 'c6-planche-1', title: 'Chapitre 6 · Planche I — le dernier billet', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-2', title: 'Chapitre 6 · Planche II — les archives', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-etape-1', title: 'Chapitre 6 · Étape 1 — le calque', kind: 'puzzle', step: 1, ch: 6, ported: true },
  { id: 'c6-planche-3', title: 'Chapitre 6 · Planche III — la bascule', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-4', title: 'Chapitre 6 · Planche IV — Léonie', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-5', title: 'Chapitre 6 · Planche V — ce qui s\'est passé', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-5b', title: 'Chapitre 6 · Planche V bis — L\'Ombre', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-6', title: 'Chapitre 6 · Planche VI — la maison Marchand', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-7', title: 'Chapitre 6 · Planche VII — Mirebourg en 1868', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-8', title: 'Chapitre 6 · Planche VIII — l\'ingénieur', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-etape-2', title: 'Chapitre 6 · Étape 2 — la déviation', kind: 'puzzle', step: 2, ch: 6, ported: true },
  { id: 'c6-sauvegarde', title: 'Chapitre 6 · Fin de la journée et sauvegarde', kind: 'save', step: 2, ch: 6, ported: true },
  { id: 'c6-planche-9', title: 'Chapitre 6 · Planche IX — la nuit au bureau', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-10', title: 'Chapitre 6 · Planche X — le conseil municipal', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-etape-3', title: 'Chapitre 6 · Étape 3 — répondre aux objections', kind: 'puzzle', step: 3, ch: 6, ported: true },
  { id: 'c6-planche-11', title: 'Chapitre 6 · Planche XI — la borne sauvée', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-12', title: 'Chapitre 6 · Planche XII — les adieux', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-13', title: 'Chapitre 6 · Planche XIII — le retour', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-planche-14', title: 'Chapitre 6 · Planche XIV — la dernière page', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-frise', title: 'Chapitre 6 · Frise — les six époques du carnet', kind: 'comic', ch: 6, ported: true },
  { id: 'c6-carnet', title: 'Chapitre 6 · Carnet d\'enquête', kind: 'notebook', ch: 6, ported: true }
];

export const PASSWORDS6 = {
  'CALQUE-1': { solved: 1, resume: 'c6-planche-3' },
  'JALON-2': { solved: 2, resume: 'c6-sauvegarde' },
  'REGISTRE-3': { solved: 3, resume: 'c6-planche-11' }
};

export const STEP_TITLES6 = {
  1: 'Le calque',
  2: 'La déviation',
  3: 'Répondre aux objections'
};

export function freshState6() {
  return { v: 1, unlocked: false, solved: 0, screen: 'c6-planche-1', startedAt: null };
}

export function applyPassword6(state, raw) {
  const key = normalizePassword(raw);
  if (key === UNLOCK_CODE6) return { ok: true, key, unlock: true, state: Object.assign({}, state, { unlocked: true }) };
  const p = PASSWORDS6[key];
  if (!p) return { ok: false, state };
  return { ok: true, key, state: Object.assign({}, state, { unlocked: true, solved: Math.max(state.solved || 0, p.solved), screen: p.resume, startedAt: state.startedAt || Date.now() }) };
}

export function resumeLabel6(state) {
  if (!state || !state.unlocked || !state.startedAt) return null;
  const i = FLOW6.findIndex(s => s.id === state.screen);
  if (i < 0) return null;
  const step = Math.min(3, (state.solved || 0) + 1);
  if (state.screen === 'c6-carnet' || state.screen === 'c6-planche-14' || state.screen === 'c6-frise') return 'Chapitre terminé · La dernière page';
  if (i === 0) return 'Prologue';
  return 'Étape ' + step + ' · ' + STEP_TITLES6[step];
}

export function load6(storage) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY6);
    if (!raw) return freshState6();
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !FLOW6.some(d => d.id === s.screen)) return freshState6();
    return Object.assign(freshState6(), s);
  } catch (e) { return freshState6(); }
}

export function save6(storage, state) {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY6, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

export function reset6(storage) {
  const s = Object.assign(freshState6(), { unlocked: true });
  save6(storage, s);
  return s;
}
