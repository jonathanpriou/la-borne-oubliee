'use strict';
/* Vrais sons (générés avec ElevenLabs, boucles courtes) : nappes des lieux, foules, musiques, accord de L'Ombre.
   Le code garde ce qui marchait : pas selon le sol, portes, dehors étouffé, sons ponctuels choisis.
   Tant qu'un fichier n'est pas chargé, la version synthétisée prend le relais. */

const SND = {}; // nom -> AudioBuffer
const SND_LIST = ['amb_place', 'amb_route', 'amb_villa', 'amb_nuit', 'amb_musee', 'amb_horlo', 'amb_campagne', 'amb_atrium', 'amb_jardin',
  'foule_ville', 'foule_romaine', 'mus_mystere', 'mus_jour', 'mus_enquete', 'mus_romain', 'mus_final', 'sting_ombre'];
let sndLoading = null;
function loadSounds() {
  if (sndLoading || !A.ctx) return sndLoading;
  // musiques et lieux du début d'abord
  const order = ['amb_nuit', 'mus_mystere', 'amb_musee', 'mus_jour', ...SND_LIST];
  sndLoading = (async () => { for (const n of [...new Set(order)]) { try { const r = await fetch('snd/' + n + '.mp3'); const ab = await r.arrayBuffer();
    const b = await new Promise((ok, ko) => A.ctx.decodeAudioData(ab, ok, ko)); SND[n] = trimLoop(b); onSoundLoaded(n); } catch (e) { console.warn('son', n, e); } } })();
  return sndLoading;
}
// repère le vrai début et la vraie fin (le format mp3 ajoute un peu de silence aux bords)
function trimLoop(b) { const d = b.getChannelData(0), sr = b.sampleRate; let s = 0, e = d.length - 1;
  while (s < Math.min(d.length, sr * .1) && Math.abs(d[s]) < 2e-4) s++; while (e > d.length - sr * .1 && Math.abs(d[e]) < 2e-4) e--;
  b._ls = s / sr; b._le = (e + 1) / sr; return b; }
function loopSrc(name, out, gain, fade = 1.2) { const b = SND[name]; if (!b) return null;
  const s = A.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = b._ls; s.loopEnd = b._le;
  const g = A.ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(gain, A.ctx.currentTime, fade / 3); s.connect(g); g.connect(out);
  s.start(0, b._ls + Math.random() * (b._le - b._ls) * .5); return { s, g }; }

/* ---- lieux : nappe réelle, foule réelle, et les sons ponctuels qu'on garde du code ---- */
const REAL = {
  night:  { bed: ['amb_nuit', .45], keep: ['owl', 'dog', 'chime', 'gutter'] },
  museum: { bed: ['amb_musee', .22], keep: ['parquet'], outside: true },
  place:  { bed: ['amb_place', .4], crowd: ['foule_ville', .32], keep: ['pigeon', 'flap', 'shopbell', 'bell', 'car'] },
  horlo:  { bed: ['amb_horlo', .45], keep: ['pendule', 'cuckoo'], outside: true },
  plan:   { bed: ['amb_musee', .16], keep: ['rustle', 'parquet'], outside: true },
  today:  { bed: ['amb_campagne', .45], keep: ['car', 'tractor', 'bell'] },
  roman:  { bed: ['amb_route', .45], crowd: ['foule_romaine', .14], keep: ['ox', 'dog', 'hooves'] },
  seuil:  { bed: ['amb_villa', .45], crowd: ['foule_romaine', .06], keep: [] },
  atrium: { bed: ['amb_atrium', .45], keep: [], outside: true },
  jardin: { bed: ['amb_jardin', .32], keep: [] }
};
ambience = function (name, fade = 0.6) {
  if (!A.ctx) return; loadSounds();
  if (A.sceneName === name) return;
  const prev = A.scene, prevSpace = prev && prev.space; A.sceneName = name;
  const now = A.ctx.currentTime, D = SCENES[name], Rl = REAL[name];
  if (prev) dropScene(prev, 0.5);
  if (!D) { A.scene = null; return; }
  const sp = SPACES[D.space] || SPACES.open, real = Rl && SND[Rl.bed[0]];
  const S = { gain: A.ctx.createGain(), filt: A.ctx.createBiquadFilter(), nodes: [], timers: [], dead: false, space: D.space, floor: D.floor, extra: [], real: !!real };
  S.filt.type = 'lowpass'; S.filt.frequency.value = 18000; S.gain.connect(S.filt); S.filt.connect(A.master);
  const send = A.ctx.createGain(); send.gain.value = sp.wet; const cv = A.ctx.createConvolver(); cv.buffer = irFor(D.space); S.gain.connect(send); send.connect(cv); cv.connect(S.filt);
  S.gain.gain.value = 0; S.gain.gain.setTargetAtTime(1, now, fade);
  if (real) {
    // la nappe et la foule enregistrées ont déjà leur espace : elles vont droit à la sortie du lieu, sans réverbération ajoutée
    const bus = A.ctx.createGain(); bus.gain.value = 0; bus.gain.setTargetAtTime(1, now, fade); bus.connect(S.filt);
    [Rl.bed, Rl.crowd].forEach(x => { if (x && SND[x[0]]) { const l = loopSrc(x[0], bus, x[1]); S.nodes.push(l.s); } });
    S.extra.push(bus);
    D.v.filter(([k]) => Rl.keep.includes(k)).forEach(([k, ms, first]) => every_(S, ms, () => V[k](S.gain), first));
    if (D.outside && Rl.outside) { const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const og = A.ctx.createGain(); og.gain.value = 1.2; og.connect(lp); lp.connect(S.gain);
      D.outside.forEach(([k, ms, first]) => { if (V[k]) every_(S, ms, () => V[k](og), first); }); }
  } else {
    D.l.forEach(([k, v]) => LAYERS[k](S.gain, v, S));
    D.v.forEach(([k, ms, first]) => every_(S, ms, () => V[k](S.gain), first));
  }
  A.scene = S;
  if (prev && prevSpace && SPACES[prevSpace].kind !== sp.kind) V.door(A.master, sp.kind === 'in');
  if (!A.musicHold) music(A.musicOverride || MUSIC_OF[name]);
};
// quand un son arrive en retard, on remplace la version synthétisée du lieu en cours
function onSoundLoaded(n) {
  const cur = A.sceneName, Rl = REAL[cur];
  if (Rl && Rl.bed[0] === n && A.scene && !A.scene.real) { A.sceneName = ''; A.scene.space = null; ambience(cur, 1.5); }
  if (M.name && 'mus_' + (M.name === 'romain' ? 'romain' : M.name) === n && M.cur && !M.cur.real) { const k = M.name; M.name = null; music(k); }
}

/* ---- musique : boucles enregistrées, en fondu ; sinon le thème synthétisé ---- */
const _musicSynth = music;
music = function (name) {
  if (!A.ctx || M.name === name) return;
  const b = name && SND['mus_' + name];
  if (!b) { _musicSynth(name); return; }
  M.name = name; const now = A.ctx.currentTime;
  if (M.cur) { const old = M.cur; old.dead = true; clearTimeout(old.tm); old.g.gain.setTargetAtTime(0, now, .9); setTimeout(() => { try { old.g.disconnect(); if (old.s) old.s.stop(); } catch (e) {} }, 6000); }
  const g = A.ctx.createGain(); g.gain.value = 0; g.connect(A.master);
  const l = loopSrc('mus_' + name, g, 1); g.gain.setTargetAtTime(name === 'final' ? .42 : .34, now + .2, 1);
  M.cur = { g, s: l.s, real: true, dead: false };
};
const _sting = stingOmbre;
stingOmbre = function () { if (!A.ctx) return; const b = SND.sting_ombre; if (!b) return _sting();
  const s = A.ctx.createBufferSource(); s.buffer = b; const g = A.ctx.createGain(); g.gain.value = .9; s.connect(g); g.connect(A.master); s.start(); };

// on commence à charger dès que le son est autorisé
const _ai = audioInit;
audioInit = function () { _ai(); loadSounds(); };
