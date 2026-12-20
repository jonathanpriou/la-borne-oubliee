'use strict';
const $ = s => document.querySelector(s);
/* ---------------- Son : tout est synthétisé, aucun fichier ---------------- */
const A = { ctx: null, on: true, master: null, scene: null, sceneName: '' };
function audioInit() {
  if (A.ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  A.ctx = new AC();
  A.master = A.ctx.createGain(); A.master.gain.value = A.on ? 0.9 : 0;
  const comp = A.ctx.createDynamicsCompressor(); A.master.connect(comp); comp.connect(A.ctx.destination);
  const n = A.ctx.sampleRate * 3;
  A.white = A.ctx.createBuffer(1, n, A.ctx.sampleRate); A.brown = A.ctx.createBuffer(1, n, A.ctx.sampleRate);
  const w = A.white.getChannelData(0), b = A.brown.getChannelData(0); let last = 0;
  for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; w[i] = r; last = (last + 0.02 * r) / 1.02; b[i] = last * 3.5; }
  // petite réverbération pour les sons lointains
  const ir = A.ctx.createBuffer(2, A.ctx.sampleRate * 2.2, A.ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
  A.rev = A.ctx.createConvolver(); A.rev.buffer = ir; const rg = A.ctx.createGain(); rg.gain.value = 0.5; A.rev.connect(rg); rg.connect(A.master);
}
const rnd = (a, b) => a + Math.random() * (b - a);
const T = () => A.ctx.currentTime + 0.02;
function src(buf) { const s = A.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * 2); return s; }
function lfo(freq, depth, target, type = 'sine') { const o = A.ctx.createOscillator(); o.type = type; o.frequency.value = freq; const g = A.ctx.createGain(); g.gain.value = depth; o.connect(g); g.connect(target); o.start(); return o; }
function pan(out, x) { if (!A.ctx.createStereoPanner) return out; const p = A.ctx.createStereoPanner(); p.pan.value = x; p.connect(out); return p; }
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function osc(type, f, out, t, dur, peak, a = 0.01) { const o = A.ctx.createOscillator(); o.type = type; o.frequency.value = f; const g = A.ctx.createGain(); env(g, t, a, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + dur + 0.05); return o; }
function noiseHit(out, t, dur, type, f, q, peak, buf = A.white, a = 0.01) { const s = A.ctx.createBufferSource(); s.buffer = buf; const fl = A.ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = A.ctx.createGain(); env(g, t, a, peak, dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + a + dur + 0.05); return fl; }
const far = out => { const g = A.ctx.createGain(); g.gain.value = 0.6; g.connect(out); g.connect(A.rev); return g; };

/* sons ponctuels (voix d'animaux, objets) */
const V = {
  sparrow(out) { const t = T(), o2 = pan(out, rnd(-.8, .8)); const n = 2 + (Math.random() * 4 | 0), base = rnd(3200, 4600);
    for (let i = 0; i < n; i++) { const tt = t + i * rnd(.07, .13); const o = osc('sine', base, o2, tt, .07, .045, .005); o.frequency.setValueAtTime(base * rnd(.9, 1.1), tt); o.frequency.exponentialRampToValueAtTime(base * rnd(1.15, 1.5), tt + .05); } },
  blackbird(out) { const t = T(), o2 = pan(out, rnd(-.7, .7)); const sc = [1568, 1760, 1976, 2349, 2637, 2093]; let tt = t; const n = 5 + (Math.random() * 5 | 0);
    for (let i = 0; i < n; i++) { const f = sc[Math.random() * sc.length | 0] * rnd(.98, 1.02), d = rnd(.08, .22); const o = osc('sine', f, o2, tt, d, .05, .02); o.frequency.linearRampToValueAtTime(f * rnd(.9, 1.15), tt + d); lfo(rnd(18, 30), f * .02, o.frequency).stop(tt + d + .1); tt += d + rnd(.03, .09); } },
  dove(out) { const t = T(), o2 = far(pan(out, rnd(-.6, .6))); [0, .55, .95, 1.5].forEach((dt, i) => { const f = i === 1 ? 520 : 470; const o = osc('sine', f, o2, t + dt, i === 1 ? .45 : .32, .06, .08); o.frequency.exponentialRampToValueAtTime(f * .88, t + dt + .35); }); },
  cricket(out) { const t = T(), o2 = pan(out, rnd(-.9, .9)); const f = rnd(4200, 5200); for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) osc('sine', f, o2, t + k * .32 + i * .022, .012, .03, .002); },
  car(out) { const t = T(), d = 5; const p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null; const o2 = p || out; if (p) { p.connect(out); p.pan.setValueAtTime(-.9, t); p.pan.linearRampToValueAtTime(.9, t + d); }
    const fl = A.ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 500; const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + d / 2); g.gain.exponentialRampToValueAtTime(.0001, t + d); fl.connect(g); g.connect(o2);
    const s = A.ctx.createBufferSource(); s.buffer = A.brown; s.connect(fl); s.start(t); s.stop(t + d + .1);
    const e = A.ctx.createOscillator(); e.type = 'triangle'; e.frequency.setValueAtTime(95, t); e.frequency.linearRampToValueAtTime(100, t + d / 2 - .2); e.frequency.linearRampToValueAtTime(78, t + d / 2 + .3); const eg = A.ctx.createGain(); eg.gain.value = .25; e.connect(eg); eg.connect(fl); e.start(t); e.stop(t + d + .1); },
  bell(out) { const t = T(), o2 = far(out), f = rnd(330, 380); for (let k = 0; k < (Math.random() < .5 ? 2 : 3); k++) [[1, .05], [2.4, .025], [3, .02], [4.2, .012], [5.4, .008]].forEach(([m, a]) => osc('sine', f * m, o2, t + k * 1.6, 3.5 / m + 1, a, .005)); },
  cart(out) { const t = T(), d = rnd(3, 5), o2 = far(pan(out, rnd(-.5, .5))); noiseHit(o2, t, d, 'lowpass', 180, .7, .25, A.brown, .8);
    for (let tt = t + .3; tt < t + d; tt += rnd(.35, .7)) { const o = osc('sawtooth', rnd(9, 14), o2, tt, rnd(.15, .3), .0001); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = rnd(700, 1100); f.Q.value = 8; const g = A.ctx.createGain(); env(g, tt, .03, .5, .25); const o3 = A.ctx.createOscillator(); o3.type = 'sawtooth'; o3.frequency.value = rnd(10, 16); o3.connect(f); f.connect(g); g.connect(o2); o3.start(tt); o3.stop(tt + .35); } },
  ox(out) { const t = T(), o2 = far(pan(out, rnd(-.6, .6))); const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(120, t); o.frequency.linearRampToValueAtTime(105, t + .4); o.frequency.linearRampToValueAtTime(92, t + 1.6);
    const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(650, t + .5); f.frequency.linearRampToValueAtTime(420, t + 1.6); f.Q.value = 3; const g = A.ctx.createGain(); env(g, t, .25, .12, 1.4); o.connect(f); f.connect(g); g.connect(o2); o.start(t); o.stop(t + 1.8); },
  dog(out) { const t = T(), o2 = far(pan(out, rnd(-.8, .8))); for (let i = 0; i < (2 + (Math.random() * 2 | 0)); i++) { const tt = t + i * rnd(.28, .4); const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520, tt); o.frequency.exponentialRampToValueAtTime(330, tt + .12); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2; const g = A.ctx.createGain(); env(g, tt, .008, .05, .13); o.connect(f); f.connect(g); g.connect(o2); o.start(tt); o.stop(tt + .2); noiseHit(o2, tt, .1, 'bandpass', 1200, 1, .03); } },
  bee(out) { const t = T(), d = rnd(2.5, 5), o2 = pan(out, rnd(-.8, .8)); const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = rnd(200, 240); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 1.5; const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.03, t + d * .4); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(f); f.connect(g); g.connect(o2); o.start(t); o.stop(t + d + .1); lfo(rnd(5, 9), 12, o.frequency).stop(t + d + .1); },
  splash(out) { const t = T(); noiseHit(out, t, rnd(.15, .35), 'bandpass', rnd(1500, 3000), 1.5, .05); osc('sine', rnd(500, 800), out, t + .05, .12, .03); },
  lyre(out) { const t = T(), o2 = far(out); const sc = [294, 330, 392, 440, 494, 587]; let tt = t; for (let i = 0; i < 5; i++) { const f = sc[Math.random() * sc.length | 0]; [[1, .05], [2, .018], [3, .008]].forEach(([m, a]) => osc('triangle', f * m, o2, tt, 1.6 / m, a, .004)); tt += rnd(.25, .5); } },
  hooves(out) { const t = T(), o2 = pan(out, -.4); for (let i = 0; i < 8; i++) { const tt = t + i * .26 + (i % 2) * .06; noiseHit(o2, tt, .05, 'bandpass', i % 2 ? 1400 : 1100, 4, .18); noiseHit(o2, tt, .06, 'lowpass', 250, 1, .2, A.brown); } },
  creak(out) { const t = T(); const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t); o.frequency.linearRampToValueAtTime(260, t + .7); o.frequency.linearRampToValueAtTime(190, t + 1.1); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6; const g = A.ctx.createGain(); env(g, t, .1, .09, 1);
    lfo(23, .06, g.gain, 'square').stop(t + 1.3); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 1.3); },
  croak(out) { const t = T(); for (let i = 0; i < 2; i++) { const tt = t + i * .32; const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(330, 380), tt); o.frequency.exponentialRampToValueAtTime(240, tt + .2); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2.5; const g = A.ctx.createGain(); env(g, tt, .01, .12, .2); o.connect(f); f.connect(g); g.connect(out); o.start(tt); o.stop(tt + .3); lfo(70, 40, o.frequency, 'square').stop(tt + .3); noiseHit(out, tt, .18, 'bandpass', 1600, 2, .04); } },
  scrape(out) { const t = T(); noiseHit(out, t, .5, 'bandpass', 420, 2, .2, A.white, .08); },
  drip(out, d) { const t = T(), f = rnd(900, 1500); const o = osc('sine', f, out, t, .2, .1, .004); o.frequency.exponentialRampToValueAtTime(f * .45, t + .08); const g = A.ctx.createGain(); g.gain.value = .6; o.connect(g); g.connect(d); }
};

/* nappes continues */
const LAYERS = {
  wind(out, lv, S) { const s = src(A.white); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.7; const g = A.ctx.createGain(); g.gain.value = lv; s.connect(f); f.connect(g); g.connect(out); S.nodes.push(s, lfo(0.07, 260, f.frequency), lfo(0.11, lv * 0.6, g.gain)); },
  leaves(out, lv, S) { const s = src(A.white); const f = A.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3500; const g = A.ctx.createGain(); g.gain.value = lv; s.connect(f); f.connect(g); g.connect(out); S.nodes.push(s, lfo(0.17, lv * 0.9, g.gain)); },
  river(out, lv, S) { const s = src(A.brown); const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g = A.ctx.createGain(); g.gain.value = lv; s.connect(f); f.connect(g); g.connect(out);
    const s2 = src(A.white); const f2 = A.ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2600; f2.Q.value = 1.2; const g2 = A.ctx.createGain(); g2.gain.value = lv * 0.12; s2.connect(f2); f2.connect(g2); g2.connect(out); S.nodes.push(s, s2, lfo(0.9, lv * 0.06, g2.gain), lfo(0.23, 180, f.frequency)); },
  fountain(out, lv, S) { const s = src(A.white); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = .8; const g = A.ctx.createGain(); g.gain.value = lv; s.connect(f); f.connect(g); g.connect(pan(out, .5)); S.nodes.push(s, lfo(3.1, lv * .4, g.gain), lfo(.4, 600, f.frequency)); },
  room(out, lv, S) { const s = src(A.brown); const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 280; const g = A.ctx.createGain(); g.gain.value = lv; s.connect(f); f.connect(g); g.connect(out); S.nodes.push(s); },
  cicadas(out, lv, S) { const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 4300; const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 4300; f.Q.value = 6; const g = A.ctx.createGain(); g.gain.value = 0; o.connect(f); f.connect(g); g.connect(pan(out, -.4)); o.start();
    const m = A.ctx.createOscillator(); m.type = 'square'; m.frequency.value = 38; const mg = A.ctx.createGain(); mg.gain.value = lv; m.connect(mg); mg.connect(g.gain); m.start(); S.nodes.push(o, m, lfo(0.06, lv * 0.8, mg.gain)); },
  drips(out, every, S) { const d = A.ctx.createDelay(); d.delayTime.value = 0.23; const fb = A.ctx.createGain(); fb.gain.value = 0.4; d.connect(fb); fb.connect(d); d.connect(out); d.connect(A.rev); every_(S, every, () => V.drip(out, d)); }
};
function every_(S, ms, fn, first) { const tick = () => { if (S.dead) return; fn(); S.timers.push(setTimeout(tick, ms * rnd(.5, 1.5))); }; S.timers.push(setTimeout(tick, first != null ? first : rnd(600, ms))); }
const SCENES = {
  today: { l: [['river', .3], ['wind', .1], ['leaves', .02]], v: [['sparrow', 5000], ['car', 24000, 9000], ['bell', 50000, 15000]] },
  roman: { l: [['wind', .16], ['cicadas', .02]], v: [['cricket', 2600], ['sparrow', 6500], ['cart', 17000, 5000], ['ox', 26000, 12000], ['dog', 32000, 18000]] },
  seuil: { l: [['wind', .12], ['leaves', .03], ['cicadas', .01]], v: [['dove', 9000, 2500], ['blackbird', 11000, 6000], ['sparrow', 7000]] },
  atrium: { l: [['room', .2], ['drips', 2400]], v: [['splash', 5000], ['sparrow', 15000]] },
  jardin: { l: [['fountain', .05], ['cicadas', .018], ['wind', .07]], v: [['bee', 6000, 1500], ['blackbird', 9000, 4000], ['sparrow', 5000], ['dove', 16000]] }
};
function ambience(name, fade = 0.6) {
  if (!A.ctx || A.sceneName === name) return; A.sceneName = name;
  const old = A.scene; const now = A.ctx.currentTime;
  if (old) dropScene(old, 0.5);
  if (!SCENES[name]) { A.scene = null; return; }
  const S = { gain: A.ctx.createGain(), filt: A.ctx.createBiquadFilter(), nodes: [], timers: [], dead: false };
  S.filt.type = 'lowpass'; S.filt.frequency.value = 18000; S.gain.connect(S.filt); S.filt.connect(A.master);
  S.gain.gain.value = 0; S.gain.gain.setTargetAtTime(1, now, fade);
  SCENES[name].l.forEach(([k, v]) => k === 'drips' ? LAYERS.drips(S.gain, v, S) : LAYERS[k](S.gain, v, S));
  SCENES[name].v.forEach(([k, ms, first]) => every_(S, ms, () => V[k](S.gain), first));
  A.scene = S;
}
function dropScene(old, tc) { old.gain.gain.setTargetAtTime(0, A.ctx.currentTime, tc); setTimeout(() => { old.dead = true; old.timers.forEach(clearTimeout); old.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); try { old.gain.disconnect(); old.filt.disconnect(); } catch (e) {} }, tc * 6000); }

/* la bascule dans le temps : le présent se défait, le passage, l'arrivée */
function timeShift(era) {
  if (!A.ctx) return; const t = A.ctx.currentTime + 0.02, out = A.master;
  const old = A.scene; A.scene = null; A.sceneName = '';
  if (old) { old.filt.frequency.setValueAtTime(18000, t); old.filt.frequency.exponentialRampToValueAtTime(250, t + 1.8); old.filt.Q.value = 6; lfo(6, .5, old.gain.gain).stop(t + 2.2); dropScene(old, .6); }
  // tourbillon : le vent du temps
  const s = A.ctx.createBufferSource(); s.buffer = A.white; const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2600, t + 2.4); f.frequency.exponentialRampToValueAtTime(400, t + 3.6);
  const g = A.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.45, t + 1.6); g.gain.exponentialRampToValueAtTime(.0001, t + 3.8);
  const p = pan(out, 0); s.connect(f); f.connect(g); g.connect(p); g.connect(A.rev); s.start(t); s.stop(t + 4);
  lfo(3.2, 900, f.frequency).stop(t + 4); if (p.pan) lfo(.9, .9, p.pan).stop(t + 4);
  // glissando de cordes qui monte
  [196, 247, 294, 392, 494, 587].forEach((fr, i) => { const o = osc('sine', fr, out, t + .2 + i * .05, 2.6, .025, .6); o.frequency.exponentialRampToValueAtTime(fr * (era === 'today' ? .5 : 2), t + 2.8); });
  // battements de cœur
  [.5, .8, 1.5, 1.8, 2.5, 2.8].forEach((dt, i) => { const o = osc('sine', 62, out, t + dt, .22, i % 2 ? .28 : .4, .01); o.frequency.exponentialRampToValueAtTime(40, t + dt + .2); });
  // cloches cristallines
  const bells = era === 'today' ? [2093, 1760, 1568, 1319, 1175, 1047] : [1047, 1175, 1319, 1568, 1760, 2093];
  bells.forEach((fr, i) => { osc('sine', fr, out, t + 1 + i * .17, 1.8, .035, .004); osc('sine', fr * 2.76, A.rev, t + 1 + i * .17, .9, .01, .004); });
  // arrivée : la nouvelle époque et sa signature
  setTimeout(() => { ambience(era, 1.4); if (era === 'roman') { V.hooves(A.master); setTimeout(() => V.lyre(A.master), 1800); } else { V.bell(A.master); setTimeout(() => V.sparrow(A.master), 1200); } }, 3000);
}
function fx(kind) {
  if (!A.ctx) return; const t = T(), out = A.master;
  if (kind === 'tap') osc('sine', 660, out, t, .07, .035);
  if (kind === 'pick') { noiseHit(out, t, .16, 'highpass', 1800, .7, .18); noiseHit(out, t + .14, .2, 'highpass', 2400, .7, .14); osc('sine', 1319, out, t + .25, .5, .05); osc('sine', 1760, out, t + .35, .6, .04); }
  if (kind === 'step') { noiseHit(out, t, .12, 'lowpass', 220, .7, .5, A.brown); noiseHit(out, t + .32, .12, 'lowpass', 200, .7, .45, A.brown); }
  if (kind === 'wheel') { noiseHit(out, t, .02, 'highpass', 3200, .7, .25); osc('sine', rnd(2900, 3300), out, t, .06, .03, .002); }
  if (kind === 'deny') { osc('triangle', 180, out, t, .18, .12); osc('triangle', 150, out, t + .12, .22, .1); }
  if (kind === 'unlock') { noiseHit(out, t, .05, 'highpass', 2500, .8, .5); noiseHit(out, t + .06, .25, 'lowpass', 300, .8, .5, A.brown); [880, 1108, 1318, 1760, 2217].forEach((f, i) => osc('sine', f, out, t + .35 + i * .09, 1.4, .05)); }
  if (kind === 'shimmer') [880, 1108, 1318, 1760].forEach((f, i) => { osc('sine', f, out, t + i * .11, 1.6, .035); osc('sine', f * 2, A.rev, t + i * .11, 1, .01); });
  if (kind === 'creak') V.creak(out);
  if (kind === 'croak') V.croak(out);
  if (kind === 'scrape') V.scrape(out);
}
function setSound(on) { A.on = on; $('#bSon').textContent = on ? '🔊' : '🔇'; $('#bSon').setAttribute('aria-pressed', on); $('#bSon').setAttribute('aria-label', on ? 'Couper le son' : 'Mettre le son'); if (A.master) A.master.gain.setTargetAtTime(on ? 0.9 : 0, A.ctx.currentTime, 0.1); }
$('#bSon').onclick = () => { audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(!A.on); };

