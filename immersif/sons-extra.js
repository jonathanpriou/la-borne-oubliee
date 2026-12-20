'use strict';
/* Sons ajoutés pour les planches I à V et l'épilogue. Tout est synthétisé. */
Object.assign(V, {
  owl(out) { const t = T(), o2 = far(pan(out, rnd(-.7, .7))); [[0, .5], [.75, .25], [1.05, .9]].forEach(([dt, d]) => { const o = osc('sine', 380, o2, t + dt, d, .07, .05); o.frequency.setValueAtTime(400, t + dt); o.frequency.linearRampToValueAtTime(350, t + dt + d); lfo(6, 6, o.frequency).stop(t + dt + d + .1); }); },
  tick(out) { const t = T(); noiseHit(out, t, .015, 'bandpass', 3800, 6, .14); noiseHit(out, t + .5, .015, 'bandpass', 3200, 6, .1); },
  parquet(out) { const t = T(), o2 = far(pan(out, rnd(-.6, .6))); const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(90, 130), t); o.frequency.linearRampToValueAtTime(rnd(160, 220), t + .35); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 7; const g = A.ctx.createGain(); env(g, t, .06, .07, .35); lfo(31, .04, g.gain, 'square').stop(t + .5); o.connect(f); f.connect(g); g.connect(o2); o.start(t); o.stop(t + .5); },
  pigeon(out) { const t = T(), o2 = pan(out, rnd(-.8, .8)); [0, .42, .7].forEach((dt, i) => { const o = osc('sine', i === 1 ? 300 : 270, o2, t + dt, i === 2 ? .5 : .3, .07, .06); o.frequency.exponentialRampToValueAtTime(220, t + dt + .3); lfo(28, 15, o.frequency).stop(t + dt + .6); }); },
  flap(out) { const t = T(), o2 = pan(out, rnd(-.8, .8)); for (let i = 0; i < 7; i++) noiseHit(o2, t + i * .085, .06, 'bandpass', 700, 1.2, .16 * (1 - i / 9)); },
  shopbell(out) { const t = T(), o2 = far(out); [0, .14, .28].forEach(dt => [[2093, .04], [5480, .012]].forEach(([f, a]) => osc('sine', f * rnd(.99, 1.01), o2, t + dt, .9, a, .002))); },
  glass(out) { const t = T(); noiseHit(out, t, .35, 'highpass', 3000, .7, .5, A.white, .002); for (let i = 0; i < 18; i++) { const tt = t + rnd(0, .9); osc('sine', rnd(2600, 7000), out, tt, rnd(.08, .4), rnd(.01, .04), .002); } noiseHit(out, t, .25, 'lowpass', 300, .8, .4, A.brown, .002); },
  phone(out) { const t = T(); for (let k = 0; k < 2; k++) { const tt = t + k * 1.1; [440, 480].forEach(f => { const o = osc('sine', f, out, tt, .7, .05, .01); }); const g = A.ctx.createGain(); g.gain.value = 0; } for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) noiseHit(out, t + k * 1.1 + i * .045, .02, 'bandpass', 2400, 3, .05); },
  run(out) { const t = T(); const p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null; const o2 = p || out; if (p) { p.connect(out); p.pan.setValueAtTime(-.2, t); p.pan.linearRampToValueAtTime(.9, t + 2.4); } for (let i = 0; i < 10; i++) { const tt = t + i * .24; noiseHit(o2, tt, .05, 'bandpass', 900, 2, .3 * (1 - i / 11)); noiseHit(o2, tt, .07, 'lowpass', 220, 1, .25 * (1 - i / 11), A.brown); } },
  chime(out, n = 3) { const t = T(), o2 = far(out); for (let k = 0; k < n; k++) [[1, .07], [2.4, .03], [3, .02], [4.2, .012]].forEach(([m, a]) => osc('sine', 220 * m, o2, t + k * 1.7, 3 / m + 1, a, .004)); },
  smoke(out) { const t = T(); const fl = noiseHit(out, t, 1.6, 'bandpass', 400, 1.5, .35, A.white, .05); fl.frequency.exponentialRampToValueAtTime(2400, t + 1.4); [1568, 1319, 1047, 784].forEach((f, i) => osc('sine', f, A.rev, t + .2 + i * .15, 1.2, .025)); },
  stoneSlide(out) { const t = T(); noiseHit(out, t, .7, 'bandpass', 300, 2.5, .3, A.brown, .1); noiseHit(out, t, .6, 'bandpass', 1200, 3, .08, A.white, .1); }
});
LAYERS.clock = (out, lv, S) => every_(S, 1000, () => V.tick(out), 300);
Object.assign(SCENES, {
  night: { l: [['wind', .07], ['leaves', .015]], v: [['owl', 12000, 2500], ['dog', 30000, 15000], ['chime', 60000, 50000]] },
  museum: { l: [['room', .16], ['clock', 1]], v: [['parquet', 9000, 3000], ['sparrow', 20000]] },
  place: { l: [['fountain', .05], ['wind', .06]], v: [['pigeon', 7000, 1500], ['sparrow', 5000], ['flap', 18000, 9000], ['car', 30000, 14000], ['shopbell', 25000, 6000]] },
  horlo: { l: [['clock', 1], ['wind', .06]], v: [['pigeon', 9000], ['sparrow', 7000]] },
  plan: { l: [['room', .12], ['clock', 1]], v: [['parquet', 14000]] }
});
const _fx = fx;
fx = function (kind) { if (!A.ctx) return; if (V[kind]) { V[kind](A.master); return; } _fx(kind); };
