'use strict';
/* Musique générative et foule. Tout est synthétisé : aucun fichier son.
   Quatre thèmes : mystère (le vol), enquête (la ville le jour), romain (l'Antiquité), final (la page retrouvée),
   plus un accord-choc quand L'Ombre apparaît. */

const MIDI = n => 440 * Math.pow(2, (n - 69) / 12);

/* ---- instruments ---- */
const KS = {}; // corde pincée (Karplus-Strong), calculée une fois par note
function pluckBuf(f, dur = 2.2, bright = .5) {
  const k = Math.round(f * 10) + ':' + bright; if (KS[k]) return KS[k];
  const sr = A.ctx.sampleRate, N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * dur);
  const b = A.ctx.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let p = 0; const damp = .4985 + bright * .0013;
  for (let i = 0; i < len; i++) { const a = ring[p], c = ring[(p + 1) % N]; d[i] = a; ring[p] = (a + c) * damp; p = (p + 1) % N; }
  return (KS[k] = b);
}
const INS = {
  lyre(out, t, n, v = 1) { const s = A.ctx.createBufferSource(); s.buffer = pluckBuf(MIDI(n), 2.4, .7); const g = A.ctx.createGain(); g.gain.value = .22 * v; s.connect(g); g.connect(out); s.start(t); },
  harp(out, t, n, v = 1) { const s = A.ctx.createBufferSource(); s.buffer = pluckBuf(MIDI(n), 3, .9); const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2500; const g = A.ctx.createGain(); g.gain.value = .2 * v; s.connect(f); f.connect(g); g.connect(out); s.start(t); },
  pizz(out, t, n, v = 1) { const s = A.ctx.createBufferSource(); s.buffer = pluckBuf(MIDI(n), .7, .2); const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g = A.ctx.createGain(); g.gain.value = .5 * v; s.connect(f); f.connect(g); g.connect(out); s.start(t); },
  box(out, t, n, v = 1) { const f = MIDI(n); [[1, .05], [3.01, .012], [5.4, .005]].forEach(([m, a]) => osc('sine', f * m, out, t, 1.6 / m, a * v, .002)); }, // boîte à musique / célesta
  aulos(out, t, n, d, v = 1) { const f = MIDI(n), o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .06);
    const vib = A.ctx.createOscillator(); vib.frequency.value = 5.2; const vg = A.ctx.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .012, t + d * .6); vib.connect(vg); vg.connect(o.frequency);
    const b1 = A.ctx.createBiquadFilter(); b1.type = 'bandpass'; b1.frequency.value = 1100; b1.Q.value = 1.4; const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06 * v, t + .07); g.gain.setValueAtTime(.06 * v, t + d - .08); g.gain.exponentialRampToValueAtTime(.0001, t + d + .12);
    const br = A.ctx.createBufferSource(); br.buffer = A.white; const bf = A.ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f * 3; bf.Q.value = 3; const bg = A.ctx.createGain(); bg.gain.value = .25; br.connect(bf); bf.connect(bg); bg.connect(b1); // souffle
    o.connect(b1); b1.connect(lp); lp.connect(g); g.connect(out); o.start(t); vib.start(t); br.start(t, Math.random()); [o, vib, br].forEach(x => x.stop(t + d + .2)); },
  clar(out, t, n, d, v = 1) { const f = MIDI(n), o = A.ctx.createOscillator(); o.type = 'square'; o.frequency.value = f; const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035 * v, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); },
  pad(out, t, notes, d, v = 1) { notes.forEach((n, i) => [-6, 6].forEach(dt => { const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = MIDI(n); o.detune.value = dt; const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.012 * v, t + d * .35); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + d + .1); })); },
  drum(out, t, v = 1, low = true) { const o = A.ctx.createOscillator(); o.frequency.setValueAtTime(low ? 110 : 190, t); o.frequency.exponentialRampToValueAtTime(low ? 55 : 120, t + .18); const g = A.ctx.createGain(); env(g, t, .004, .35 * v, .3); o.connect(g); g.connect(out); o.start(t); o.stop(t + .4); noiseHit(out, t, .06, 'bandpass', low ? 400 : 900, 1.5, .08 * v); },
  jingle(out, t, v = 1) { for (let i = 0; i < 4; i++) osc('sine', rnd(5000, 8000), out, t + i * .012, .18, .008 * v, .001); noiseHit(out, t, .12, 'highpass', 7000, .7, .03 * v); },
  brush(out, t, v = 1) { noiseHit(out, t, .05, 'highpass', 6000, .7, .03 * v, A.white, .003); },
  bassD(out, t, n, d, v = 1) { const o = A.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = MIDI(n); const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09 * v, t + d * .3); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .1); }
};
const pick = a => a[Math.random() * a.length | 0];

/* ---- les thèmes : chaque fonction joue une mesure à l'instant t ---- */
const THEMES = {
  // le vol au musée : ré mineur, bourdon grave, boîte à musique avec le triton, pizzicati qui rôdent
  mystere: { bpm: 62, lv: .9, bar(o, t, b, k) {
    const q = 60 / 62; const ch = [[38, 45], [38, 44], [34, 41], [37, 44]][k % 4];
    if (k % 2 === 0) INS.pad(o, t, [ch[0] + 12, ch[1] + 12, ch[0] + 24], q * 8.2, .9);
    INS.bassD(o, t, ch[0], q * 3.8, .8);
    [0, 1.5, 2, 3.5].forEach((x, i) => { if (Math.random() < .7) INS.pizz(o, t + x * q, pick([ch[0] + 12, ch[1] + 12, ch[0] + 13, ch[0] + 15]), .7); });
    const mel = [[74, 77, 81, 80], [77, 74, 73, 74], [81, 80, 77, 74], [73, 74, 77, 68]][k % 4];
    mel.forEach((n, i) => { if (Math.random() < .8) INS.box(o, t + (i + (i % 2 ? .25 : 0)) * q, n, .9); });
    if (k % 8 === 7) noiseHit(o, t + 2 * q, 2.2, 'bandpass', 600, 4, .05, A.white, 1.4); // souffle inquiétant
  } },
  // le musée au grand jour : la mineur, harpe qui tourne en boucle, cordes tenues, clarinette qui s'interroge (plus de bourdon nocturne)
  jour: { bpm: 78, lv: .8, bar(o, t, b, k) {
    const q = 60 / 78; const ch = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [52, 56, 59]][k % 4];
    [0, 1, 2, 1, 0, 1, 2, 1].forEach((j, i) => INS.harp(o, t + i * q / 2, ch[j] + 12, i % 4 === 0 ? .9 : .55));
    INS.pizz(o, t, ch[0] - 12, .8); INS.pizz(o, t + 2 * q, ch[0] - 5, .6);
    if (k % 2 === 0) INS.pad(o, t, ch, q * 8.2, .7);
    const qs = [[[1, 76, .6], [2, 77, .6], [3, 76, 1]], [], [[1, 72, .5], [1.5, 74, .5], [2, 76, 1.2]], [[2, 80, .5], [2.5, 79, .5], [3, 80, 1]]];
    if (k % 8 >= 2) qs[k % 4].forEach(([x, n, d]) => INS.clar(o, t + x * q, n, d, .8));
  } },
  // l'enquête en ville : la mineur, basse qui marche en pizzicato, clarinette malicieuse, balais
  enquete: { bpm: 96, lv: .75, bar(o, t, b, k) {
    const q = 60 / 96; const roots = [45, 45, 41, 40][k % 4];
    [0, 1, 2, 3].forEach(i => INS.pizz(o, t + i * q, roots + [0, 7, 12, 7][i] - 12, .75));
    [0, 1, 2, 3].forEach(i => { INS.brush(o, t + i * q + q / 2, .8); if (Math.random() < .5) INS.brush(o, t + i * q + q * .75, .5); });
    const motifs = [[[0, 69, .5], [.5, 72, .5], [1, 76, .9], [2.5, 75, .4], [3, 76, .8]], [[0, 77, .5], [.75, 76, .4], [1.5, 72, .6], [2.5, 71, .4], [3, 69, .9]], [], [[1, 64, .4], [1.5, 68, .4], [2, 71, .5], [3, 74, .8]]];
    if (k % 8 < 4) motifs[k % 4].forEach(([x, n, d]) => INS.clar(o, t + x * q, n, d, .9)); else if (Math.random() < .6) INS.box(o, t + 2 * q, pick([81, 84, 88]), .6);
  } },
  // l'Antiquité : mode dorien de ré, lyre, aulos, tambour sur cadre et sistre
  romain: { bpm: 84, lv: .85, bar(o, t, b, k) {
    const q = 60 / 84; const D = [50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69];
    INS.drum(o, t, .9); INS.drum(o, t + 1.5 * q, .5, false); INS.drum(o, t + 2 * q, .7); if (Math.random() < .5) INS.drum(o, t + 3.5 * q, .4, false);
    if (k % 2) INS.jingle(o, t + 3 * q, .8);
    const arp = k % 4 < 2 ? [50, 57, 62, 64, 65, 64, 62, 57] : [48, 55, 60, 64, 62, 60, 55, 52];
    arp.forEach((n, i) => INS.lyre(o, t + i * q / 2, n + 12, i % 4 === 0 ? 1 : .6));
    if (k % 2 === 0) INS.harp(o, t, 38, 1);
    const phrases = [[[0, 69, 1.5], [1.5, 67, .5], [2, 65, 1], [3, 64, 1]], [[0, 62, 2], [2, 64, .5], [2.5, 65, .5], [3, 67, 1]], [[0, 69, 1], [1, 72, 1], [2, 71, .5], [2.5, 69, .5], [3, 67, 1]], [[0, 65, 1], [1, 64, 1], [2, 62, 2]]];
    if (k % 16 >= 4) phrases[k % 4].forEach(([x, n, d]) => INS.aulos(o, t + x * q, n, d * q * .95, .9));
  } },
  // la page retrouvée : ré majeur, nappe chaude, harpe et boîte à musique qui résolvent
  final: { bpm: 70, lv: .85, bar(o, t, b, k) {
    const q = 60 / 70; const ch = [[50, 54, 57, 62], [47, 50, 54, 59], [43, 47, 50, 55], [45, 49, 52, 57]][k % 4];
    INS.pad(o, t, ch.map(n => n + 12), q * 4.3, 1.1); INS.bassD(o, t, ch[0] - 12, q * 4, 1);
    ch.concat(ch.slice(1, 3).reverse()).forEach((n, i) => INS.harp(o, t + i * q * 2 / 3, n + 12, .7));
    const mel = [[78, 76, 74], [74, 76, 78], [79, 78, 76], [76, 73, 74]][k % 4];
    mel.forEach((n, i) => INS.box(o, t + [0, 1.5, 2.5][i] * q, n, 1));
  } }
};

/* ---- lecteur : programme les mesures à l'avance, fondu entre les thèmes ---- */
const M = { name: null, cur: null, vol: .55 };
function music(name) {
  if (!A.ctx || M.name === name) return; M.name = name;
  const now = A.ctx.currentTime;
  if (M.cur) { const old = M.cur; old.dead = true; clearTimeout(old.tm); old.g.gain.setTargetAtTime(0, now, .9); setTimeout(() => { try { old.g.disconnect(); } catch (e) {} }, 6000); }
  M.cur = null; const th = THEMES[name]; if (!th) return;
  const P = { g: A.ctx.createGain(), dead: false, k: 0 }; P.g.gain.value = 0; P.g.gain.setTargetAtTime(M.vol * th.lv, now + .3, 1.2);
  const rv = A.ctx.createGain(); rv.gain.value = .35; P.g.connect(A.master); P.g.connect(rv); rv.connect(A.rev);
  const barLen = 4 * 60 / th.bpm; P.t = now + .4;
  const loop = () => { if (P.dead) return; while (P.t < A.ctx.currentTime + 1.2) { th.bar(P.g, P.t, barLen, P.k++); P.t += barLen; } P.tm = setTimeout(loop, 300); };
  loop(); M.cur = P;
}
// accord-choc quand L'Ombre apparaît
function stingOmbre() { if (!A.ctx) return; const t = T(), o = A.master;
  [38, 44, 50, 56, 63].forEach(n => { const s = A.ctx.createOscillator(); s.type = 'sawtooth'; s.frequency.value = MIDI(n); const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(300, t + 2.5); const g = A.ctx.createGain(); env(g, t, .02, .035, 2.6); s.connect(lp); lp.connect(g); g.connect(o); g.connect(A.rev); s.start(t); s.stop(t + 2.8); });
  INS.drum(o, t, 1.4); INS.box(o, t + .3, 81, 1.2); INS.box(o, t + .3, 75, 1.2); }

/* ---- la foule ---- */
Object.assign(V, {
  laugh(out) { const t = T(), o2 = far(pan(out, rnd(-.8, .8))), f0 = rnd(180, 300), n = 3 + (Math.random() * 4 | 0);
    for (let i = 0; i < n; i++) { const tt = t + i * rnd(.13, .17), o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * (1 - i * .03), tt); o.frequency.linearRampToValueAtTime(f0 * (.9 - i * .03), tt + .1);
      const g = A.ctx.createGain(); env(g, tt, .015, .015, .09); const b = A.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 800; b.Q.value = 4; const b2 = A.ctx.createBiquadFilter(); b2.type = 'bandpass'; b2.frequency.value = 1250; b2.Q.value = 5;
      o.connect(b); o.connect(b2); b.connect(g); b2.connect(g); g.connect(o2); o.start(tt); o.stop(tt + .15); noiseHit(o2, tt, .05, 'bandpass', 1500, 2, .01); } },
  call(out) { const t = T(), o2 = far(pan(out, rnd(-.9, .9))), f0 = rnd(260, 380), o = A.ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 1.25, t + .25); o.frequency.linearRampToValueAtTime(f0 * .9, t + .6);
    const g = A.ctx.createGain(); env(g, t, .05, .012, .55); [700, 1100, 2400].forEach(ff => { const b = A.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = 5; o.connect(b); b.connect(g); }); g.connect(o2); o.start(t); o.stop(t + .7); }
});
LAYERS.crowd = (out, lv, S) => { // brouhaha : des bandes de voix modulées au rythme des syllabes
  [[300, 2], [550, 2.5], [900, 3], [1500, 3], [2400, 4]].forEach(([f, q], i) => {
    const s = src(A.white), b = A.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const g = A.ctx.createGain(); g.gain.value = lv * .4 / (1 + i * .3);
    const m = src(A.white), ml = A.ctx.createBiquadFilter(); ml.type = 'lowpass'; ml.frequency.value = rnd(5, 9); const mg = A.ctx.createGain(); mg.gain.value = lv * 2.2 / (1 + i * .3);
    m.connect(ml); ml.connect(mg); mg.connect(g.gain); s.connect(b); b.connect(g); g.connect(pan(out, rnd(-.6, .6))); S.nodes.push(s, m); });
  every_(S, 2600, () => V.murmur(out), 400); every_(S, 3800, () => V.murmur(out), 1500);
  every_(S, 16000, () => V.laugh(out), 5000); every_(S, 22000, () => V.call(out), 9000);
};

/* ---- ajout de la foule aux scènes d'extérieur ---- */
/* foule de synthèse désactivée : pas assez réaliste, en attente de vrais enregistrements */

/* ---- quelle musique pour quel lieu ---- */
const _amb = ambience;
ambience = function (name, fade) { _amb(name, fade); if (A.ctx && !A.musicHold) music(A.musicOverride || MUSIC_OF[name]); };
const _ts = timeShift;
timeShift = function (era) { if (!A.ctx) return _ts(era); A.musicHold = true; music(null); _ts(era); setTimeout(() => { A.musicHold = false; music(A.musicOverride || MUSIC_OF[era]); }, 3100); };
/* battement de cœur : un coup sourd qui descend (140 → 55 Hz), assez riche pour s'entendre sur un haut-parleur de téléphone */
function coeur(n) { if (!A.ctx) return; let t = A.ctx.currentTime + .9;
  for (let i = 0; i < n; i++) { [0, .24].forEach((d, k) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(140, t + d); o.frequency.exponentialRampToValueAtTime(55, t + d + .14);
      g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(k ? .45 : .7, t + d + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d + .22);
      o.connect(g); g.connect(A.master); o.start(t + d); o.stop(t + d + .25); }); t += 1.0 - i * .04; } }
/* une note grave tenue, à peine audible, pendant le frisson */
function bourdon(on) { if (!A.ctx) return; const B = bourdon.n;
  if (on && !B) { const g = A.ctx.createGain(), now = A.ctx.currentTime; g.gain.setValueAtTime(.0001, now); g.gain.exponentialRampToValueAtTime(.05, now + 2.5); g.connect(A.master);
    const os = [110, 110.7, 164.8].map(f => { const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; o.connect(lp); lp.connect(g); o.start(); return o; });
    bourdon.n = { g, os }; }
  if (!on && B) { const now = A.ctx.currentTime; B.g.gain.cancelScheduledValues(now); B.g.gain.setValueAtTime(B.g.gain.value, now); B.g.gain.exponentialRampToValueAtTime(.0001, now + 1.5); B.os.forEach(o => o.stop(now + 1.6)); bourdon.n = null; } }
