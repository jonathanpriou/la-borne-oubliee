'use strict';
/* Acoustique des lieux : chaque scène a un espace (intérieur ou extérieur), un sol,
   une réverbération propre, et pour les intérieurs, le dehors entendu à travers les murs.
   Tout reste synthétisé : aucun fichier son. */

/* ---- espaces : réverbération calculée une fois ---- */
const SPACES = {
  hall:  { kind: 'in',  rt: 2.4, damp: 5200, pre: .025, er: [.011, .019, .031, .043], wet: .55 }, // grand musée
  shop:  { kind: 'in',  rt: .55, damp: 2600, pre: .006, er: [.004, .009], wet: .35 },             // horlogerie, petite boutique
  study: { kind: 'in',  rt: .8,  damp: 3000, pre: .008, er: [.006, .013], wet: .3 },              // cabinet du plan
  stone: { kind: 'in',  rt: 1.7, damp: 8000, pre: .015, er: [.009, .017, .026], wet: .5 },       // atrium de pierre
  street:{ kind: 'out', rt: .9,  damp: 4000, pre: .06,  er: [.07, .11, .16], wet: .18 },          // rue bordée de façades
  court: { kind: 'out', rt: .6,  damp: 5000, pre: .03,  er: [.035, .06], wet: .12 },              // seuil, jardin clos
  open:  { kind: 'out', rt: .3,  damp: 3000, pre: .02,  er: [], wet: .04 }                        // campagne
};
function irFor(name) {
  A.irs = A.irs || {}; if (A.irs[name]) return A.irs[name];
  const sp = SPACES[name], sr = A.ctx.sampleRate, len = Math.ceil(sr * (sp.rt + sp.pre + .1));
  const b = A.ctx.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c), p0 = Math.floor(sp.pre * sr); let lp = 0;
    const k = Math.exp(-2 * Math.PI * sp.damp / sr); // amortissement des aigus
    for (let i = p0; i < len; i++) { const t = (i - p0) / sr; const r = (Math.random() * 2 - 1) * Math.exp(-6.9 * t / sp.rt); lp = lp * k + r * (1 - k); d[i] = lp * 1.6; }
    sp.er.forEach((e, j) => { const i = Math.floor((e + (c ? .0023 * (j + 1) : 0)) * sr); if (i < len) d[i] += (c === j % 2 ? .55 : .4) * Math.pow(.8, j); });
  }
  return (A.irs[name] = b);
}

/* ---- sons nouveaux ---- */
Object.assign(V, {
  // pas selon le sol
  stepOn(out, floor, n = 2, lv = 1) {
    const t = T();
    for (let i = 0; i < n; i++) {
      const tt = t + i * rnd(.42, .52), a = lv * rnd(.8, 1.1);
      if (floor === 'wood') { noiseHit(out, tt, .1, 'lowpass', 160, .8, .55 * a, A.brown, .004); noiseHit(out, tt, .04, 'bandpass', 700, 3, .09 * a, A.white, .002); if (Math.random() < .25) V.parquet(out); }
      if (floor === 'paving') { noiseHit(out, tt, .03, 'bandpass', 2600, 2.5, .22 * a, A.white, .001); noiseHit(out, tt, .06, 'lowpass', 300, .8, .3 * a, A.brown, .002); noiseHit(out, tt + .03, .05, 'highpass', 5000, .7, .04 * a); }
      if (floor === 'tile') { noiseHit(out, tt, .025, 'bandpass', 3200, 3, .25 * a, A.white, .001); noiseHit(out, tt, .05, 'lowpass', 400, 1, .2 * a, A.brown, .002); }
      if (floor === 'gravel' || floor === 'earth') { for (let k = 0; k < (floor === 'gravel' ? 9 : 4); k++) noiseHit(out, tt + k * rnd(.008, .02), .02, 'highpass', floor === 'gravel' ? rnd(2500, 5000) : rnd(900, 1800), .7, (floor === 'gravel' ? .07 : .05) * a, A.white, .001); noiseHit(out, tt, .08, 'lowpass', 200, .7, .3 * a, A.brown, .003); }
      if (floor === 'grass') { noiseHit(out, tt, .18, 'highpass', 2200, .6, .05 * a, A.white, .05); noiseHit(out, tt, .1, 'lowpass', 180, .7, .15 * a, A.brown, .01); }
    }
  },
  // passants qui traversent (pas qui viennent et s'éloignent)
  passerby(out) {
    const t = T(), p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null, o2 = far(p || out), d = rnd(4, 7), x = Math.random() < .5 ? -1 : 1;
    if (p) { p.connect(out); p.pan.setValueAtTime(-.9 * x, t); p.pan.linearRampToValueAtTime(.9 * x, t + d); }
    const heels = Math.random() < .4, step = heels ? .38 : .5;
    for (let tt = 0; tt < d; tt += step * rnd(.95, 1.05)) { const a = Math.sin(Math.PI * tt / d) * .8 + .05;
      if (heels) noiseHit(o2, t + tt, .025, 'bandpass', 3400, 4, .14 * a, A.white, .001); else noiseHit(o2, t + tt, .05, 'bandpass', 1500, 2, .1 * a, A.white, .002);
      noiseHit(o2, t + tt, .05, 'lowpass', 260, .8, .12 * a, A.brown, .003); }
  },
  // conversation lointaine : syllabes voisées et filtrées (on n'entend pas les mots)
  murmur(out) {
    const t = T(), o2 = far(pan(out, rnd(-.8, .8))), f0 = Math.random() < .5 ? rnd(110, 150) : rnd(190, 240);
    const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300; lp.connect(o2);
    let tt = t; const n = 5 + (Math.random() * 10 | 0);
    for (let i = 0; i < n; i++) { const d = rnd(.07, .2);
      const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * rnd(.9, 1.15), tt); o.frequency.linearRampToValueAtTime(f0 * rnd(.85, 1.1), tt + d);
      const g = A.ctx.createGain(); env(g, tt, .02, .018, d);
      [rnd(450, 800), rnd(1100, 1900)].forEach((ff, j) => { const b = A.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = 6; o.connect(b); b.connect(g); });
      g.connect(lp); o.start(tt); o.stop(tt + d + .05); tt += d + (Math.random() < .2 ? rnd(.25, .6) : rnd(.02, .07)); }
  },
  // bourrasque
  gust(out) { const t = T(), d = rnd(2.5, 4.5); const fl = noiseHit(pan(out, rnd(-.6, .6)), t, d, 'bandpass', 300, 1.2, rnd(.05, .09), A.white, d * .45); fl.frequency.linearRampToValueAtTime(rnd(700, 1100), t + d * .5); fl.frequency.linearRampToValueAtTime(250, t + d); },
  // alouette au-dessus des champs
  lark(out) { const t = T(), o2 = pan(out, rnd(-.5, .5)); let tt = t; for (let i = 0; i < 26; i++) { const f = rnd(2800, 4800), d = rnd(.03, .07); const o = osc('sine', f, o2, tt, d, .022, .004); o.frequency.linearRampToValueAtTime(f * rnd(.85, 1.2), tt + d); tt += d + rnd(.01, .04); } },
  // tracteur très loin
  tractor(out) { const t = T(), d = rnd(6, 9), o2 = far(pan(out, rnd(-.7, .7))); const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = rnd(28, 34); const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + d * .4); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(f); f.connect(g); g.connect(o2); o.start(t); o.stop(t + d + .1); },
  // coucou de l'horlogerie
  cuckoo(out) { const t = T(), o2 = pan(out, rnd(-.6, .6)), n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const tt = t + i * .7; noiseHit(o2, tt - .04, .02, 'bandpass', 1800, 4, .05); osc('sine', 784, o2, tt, .16, .06, .01); osc('sine', 622, o2, tt + .2, .25, .055, .01); } },
  // petite pendule qui sonne
  pendule(out) { const t = T(), o2 = pan(out, rnd(-.7, .7)), f = rnd(900, 1300), n = 1 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) [[1, .035], [2.7, .012], [5.2, .005]].forEach(([m, a]) => osc('sine', f * m, o2, t + i * .55, 1.4 / m, a, .002)); },
  // une pièce de mécanisme qui tombe sur l'établi
  tinker(out) { const t = T(), o2 = pan(out, rnd(-.4, .4)); for (let i = 0; i < 3; i++) osc('sine', rnd(3000, 6500), o2, t + i * rnd(.05, .12), rnd(.05, .15), .012, .001); },
  // papier qu'on manipule
  rustle(out) { const t = T(), o2 = pan(out, rnd(-.5, .5)); for (let i = 0; i < 6; i++) noiseHit(o2, t + i * rnd(.04, .09), rnd(.04, .1), 'highpass', rnd(2500, 4500), .7, .035, A.white, .01); },
  // goutte de gouttière la nuit
  gutter(out) { const t = T(), f = rnd(700, 1100); const o = osc('sine', f, far(pan(out, rnd(-.8, .8))), t, .15, .06, .003); o.frequency.exponentialRampToValueAtTime(f * .5, t + .07); },
  // porte : loquet, gonds, fermeture
  door(out, inward) { const t = T(); noiseHit(out, t, .03, 'bandpass', 2200, 4, .2); noiseHit(out, t + .02, .05, 'lowpass', 500, 1, .15, A.brown);
    const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(inward ? 150 : 210, t + .15); o.frequency.linearRampToValueAtTime(inward ? 230 : 160, t + .7); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 850; f.Q.value = 7; const g = A.ctx.createGain(); env(g, t + .15, .08, .05, .55); lfo(27, .03, g.gain, 'square').stop(t + .9); o.connect(f); f.connect(g); g.connect(out); o.start(t + .15); o.stop(t + .9);
    noiseHit(out, t + .95, .18, 'lowpass', 180, .8, .45, A.brown, .003); noiseHit(out, t + .95, .04, 'bandpass', 1600, 3, .1); }
});

/* ---- nappes nouvelles ---- */
Object.assign(LAYERS, {
  hum(out, lv, S) { [50, 100, 150].forEach((f, i) => { const o = A.ctx.createOscillator(); o.frequency.value = f; const g = A.ctx.createGain(); g.gain.value = lv / (i + 1); o.connect(g); g.connect(out); o.start(); S.nodes.push(o); }); },
  vent(out, lv, S) { const s = src(A.brown); const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; const g = A.ctx.createGain(); g.gain.value = lv; s.connect(f); f.connect(g); g.connect(out); S.nodes.push(s, lfo(.05, lv * .3, g.gain)); },
  clocks(out, lv, S) { // plusieurs horloges à des cadences différentes, placées dans la pièce
    [[1000, -.6, 3600, .12], [750, .5, 2900, .09], [1333, .1, 4400, .07], [500, -.2, 2200, .06], [1200, .75, 5200, .05]].forEach(([ms, x, f, a]) => {
      const o2 = pan(out, x); let k = 0; const tick = () => { if (S.dead) return; const t = T(); noiseHit(o2, t, .012, 'bandpass', k++ % 2 ? f * .85 : f, 6, a * lv, A.white, .001); S.timers.push(setTimeout(tick, ms)); }; S.timers.push(setTimeout(tick, rnd(0, ms))); }); },
  trickle(out, lv, S) { const s = src(A.white); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 2; const g = A.ctx.createGain(); g.gain.value = lv; s.connect(f); f.connect(g); g.connect(pan(out, -.3)); S.nodes.push(s, lfo(5.3, lv * .6, g.gain), lfo(.3, 400, f.frequency)); },
  lamp(out, lv, S) { const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 100; const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 4; const g = A.ctx.createGain(); g.gain.value = lv; o.connect(f); f.connect(g); g.connect(pan(out, .6)); o.start(); S.nodes.push(o, lfo(.13, lv * .7, g.gain)); }
});
LAYERS.drips2 = (out, lv, S) => { const g = A.ctx.createGain(); g.gain.value = lv; g.connect(out); S.nodes.push({ stop() {} }); LAYERS.drips(g, 2800, S); };
LAYERS.clock = (out, lv, S) => every_(S, 1000, () => V.tick(out), 300);

/* ---- scènes : espace, sol, nappes, sons ponctuels, et le dehors pour les intérieurs ---- */
const SC = (space, floor, l, v, outside) => ({ space, floor, l, v, outside });
Object.assign(SCENES, {
  // nuit dans les rues de Mirebourg : vent par rafales, gouttières, lampadaire, chouette, chien au loin, l'église
  night: SC('street', 'paving', [['wind', .05], ['vent', .06], ['lamp', .004]],
    [['gust', 9000, 1500], ['gutter', 2600, 800], ['owl', 14000, 4000], ['dog', 28000, 12000], ['passerby', 40000, 20000], ['chime', 70000, 45000]]),
  // musée : grand volume, ventilation, horloge murale, parquet qui craque ; la ville étouffée derrière les fenêtres
  museum: SC('hall', 'wood', [['hum', .006], ['room', .1], ['clock', 1]],
    [['parquet', 8000, 2500], ['rustle', 26000, 12000]],
    [['car', 16000, 5000], ['pigeon', 14000, 7000], ['passerby', 20000, 9000], ['bell', 60000, 30000]]),
  // place de la fontaine : la fontaine, les passants, des conversations, les pigeons, l'écho des façades
  place: SC('street', 'paving', [['fountain', .09], ['wind', .05], ['vent', .04]],
    [['passerby', 7000, 1200], ['pigeon', 8000, 2000], ['flap', 20000, 9000], ['sparrow', 6000], ['shopbell', 24000, 7000], ['car', 32000, 15000], ['bell', 80000, 40000]]),
  // horlogerie : petite boutique feutrée, une dizaine de mécanismes, coucous et pendules ; la place étouffée
  horlo: SC('shop', 'wood', [['clocks', 1], ['room', .07]],
    [['pendule', 9000, 3000], ['cuckoo', 26000, 11000], ['tinker', 12000, 5000]],
    [['fountain_', 0], ['pigeon', 12000, 4000], ['passerby', 15000, 6000]]),
  // cabinet du plan : petite pièce, papier, horloge
  plan: SC('study', 'wood', [['room', .1], ['clock', 1]],
    [['rustle', 7000, 1500], ['parquet', 15000, 6000]],
    [['car', 25000, 9000], ['pigeon', 18000, 8000]]),
  // la borne aujourd'hui : en pleine campagne, la rivière, l'alouette, une route au loin
  today: SC('open', 'grass', [['river', .2], ['wind', .07], ['leaves', .025]],
    [['lark', 15000, 2500], ['sparrow', 6000], ['gust', 16000, 7000], ['car', 30000, 12000], ['tractor', 45000, 20000], ['bell', 60000, 25000]]),
  // la voie romaine : chaleur, cigales, chariots, bœufs
  roman: SC('open', 'gravel', [['wind', .12], ['cicadas', .022]],
    [['cricket', 2600], ['sparrow', 6500], ['cart', 15000, 4000], ['ox', 24000, 10000], ['dog', 32000, 16000], ['hooves', 40000, 20000]]),
  // seuil de la villa : cour fermée, tourterelles, merle
  seuil: SC('court', 'gravel', [['wind', .08], ['leaves', .03], ['cicadas', .01]],
    [['dove', 9000, 2500], ['blackbird', 11000, 6000], ['sparrow', 7000]]),
  // atrium : pierre et eau, gouttes de l'impluvium, le jardin étouffé au-delà des colonnes
  atrium: SC('stone', 'tile', [['room', .08], ['trickle', .012], ['drips2', .3]],
    [['splash', 6000]],
    [['cicadas_', 0], ['dove', 14000, 5000], ['sparrow', 9000], ['lyre', 50000, 20000]]),
  // jardin : bassin, abeilles, oiseaux, ouvert
  jardin: SC('court', 'grass', [['fountain', .05], ['cicadas', .018], ['wind', .06], ['leaves', .02]],
    [['bee', 6000, 1500], ['blackbird', 9000, 4000], ['sparrow', 5000], ['dove', 16000], ['lyre', 60000, 25000]])
});

/* ---- moteur de scène : son direct + réverbération du lieu + dehors filtré ---- */
ambience = function (name, fade = 0.6) {
  if (!A.ctx || A.sceneName === name) return;
  const prev = A.scene, prevSpace = prev && prev.space; A.sceneName = name;
  const now = A.ctx.currentTime, D = SCENES[name];
  if (prev) dropScene(prev, 0.5);
  if (!D) { A.scene = null; return; }
  const sp = SPACES[D.space] || SPACES.open;
  const S = { gain: A.ctx.createGain(), filt: A.ctx.createBiquadFilter(), nodes: [], timers: [], dead: false, space: D.space, floor: D.floor, extra: [] };
  S.filt.type = 'lowpass'; S.filt.frequency.value = 18000; S.gain.connect(S.filt); S.filt.connect(A.master);
  const send = A.ctx.createGain(); send.gain.value = sp.wet; const cv = A.ctx.createConvolver(); cv.buffer = irFor(D.space); S.gain.connect(send); send.connect(cv); cv.connect(S.filt); S.extra.push(send, cv);
  S.gain.gain.value = 0; S.gain.gain.setTargetAtTime(1, now, fade);
  D.l.forEach(([k, v]) => LAYERS[k](S.gain, v, S));
  D.v.forEach(([k, ms, first]) => every_(S, ms, () => V[k](S.gain), first));
  if (D.outside) { // le dehors à travers les murs : grave, lointain
    const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.Q.value = .3; const og = A.ctx.createGain(); og.gain.value = 1.4; og.connect(lp); lp.connect(S.gain); S.extra.push(og, lp);
    D.outside.forEach(([k, ms, first]) => { if (k === 'fountain_') LAYERS.fountain(og, .05, S); else if (k === 'cicadas_') LAYERS.cicadas(og, .03, S); else every_(S, ms, () => V[k](og), first); });
  }
  A.scene = S;
  // passer une porte quand on change d'intérieur à extérieur (pas pendant les voyages dans le temps)
  if (prev && prevSpace && SPACES[prevSpace].kind !== sp.kind) V.door(A.master, sp.kind === 'in');
};

/* pas : selon le sol du lieu où l'on est */
const _fx2 = fx;
fx = function (kind) { if (!A.ctx) return; if (kind === 'step') { V.stepOn(A.master, (A.scene && A.scene.floor) || 'wood', 2); return; } _fx2(kind); };
