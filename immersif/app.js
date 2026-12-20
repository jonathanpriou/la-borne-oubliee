'use strict';
/* Chapitre 1 complet, version immersive de test. */

/* ---------------- Carnet ---------------- */
const C = { code: '', frags: [], objets: {}, pv: [], tri: {}, notes: [], betes: {}, tab: 'obj', unread: 0, fresh: -1 };
const ART = { coccinelle: 'une coccinelle', limace: 'une limace', escargot: 'un escargot', 'araignée': 'une araignée', 'mille-pattes': 'un mille-pattes', fourmi: 'une fourmi', 'ver de terre': 'un ver de terre' };
const BILLET = 'Les pages du carnet sont parties là où la ville est née. Si tu veux ses pages, suis les traces. Seuls les esprits attentifs les verront. — L\u2019Ombre';
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.k); toast.k = setTimeout(() => e.classList.remove('show'), 2300); }
function bump(msg) { C.unread++; const b = $('#badge'); b.textContent = C.unread; b.style.display = 'flex'; const h = $('#bCarnet'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); if (msg) toast(msg); }
function note(t, quiet) { if (C.notes.includes(t)) return; C.notes.push(t); C.fresh = C.notes.length - 1; bump(quiet ? null : 'Noté dans ton carnet'); }
function gotFrag(n) { if (!C.frags.includes(n)) { C.frags.push(n); C.frags.sort(); bump('Fragment ' + n + ' rangé dans ton carnet'); } }
function gotObj(k, label, fem) { if (!C.objets[k]) { C.objets[k] = label; bump(label + (fem ? ' rangée' : ' rangé') + ' dans ton carnet'); } }
function fragSvg(n, have) { return `<svg viewBox="0 0 80 96" aria-hidden="true"><path d="M8 6 L70 4 L74 30 L68 52 L76 88 L12 92 L6 60 L12 34 Z" fill="${have ? '#F3E7C8' : '#C9B98F'}" stroke="#5A3A1C" stroke-width="2"/>${have ? '<path d="M16 22h44M16 32h38M16 42h46M16 52h30M16 62h42M16 72h34" stroke="#7A5A3A" stroke-width="2" opacity=".6"/>' : ''}<text x="40" y="58" text-anchor="middle" font-family="IM Fell English SC" font-size="30" fill="#5A3A1C" opacity="${have ? .35 : .8}">${n}</text></svg>`; }
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function renderCarnet() {
  $('#ctitle').textContent = C.code ? 'Carnet de ' + C.code : 'Mon carnet';
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === C.tab));
  let h = '';
  if (C.tab === 'obj') {
    h = '<p style="margin:4px 0 10px">Les fragments de la page de Léonie :</p><div class="frags">' + [1, 2, 3, 4].map(n => `<div class="frag ${C.frags.includes(n) ? '' : 'no'}">${fragSvg(n, C.frags.includes(n))}<br>${C.frags.includes(n) ? 'Fragment ' + n : 'à trouver'}</div>`).join('') + '</div>';
    if (C.objets.plume) h += '<p style="margin:14px 0 4px"><b>Une plume noire</b>, trouvée près de la vitrine VII. Archibald jure qu\u2019elle n\u2019est pas à lui.</p>';
    if (C.objets.billet) h += `<p style="margin:14px 0 4px"><b>Le billet de L\u2019Ombre</b>, glissé sous la vitrine :</p><p class="billet">${BILLET}</p>`;
    if (C.plaque) h += '<p style="margin:14px 0 4px">Gravé sur la plaque du coffre :</p><div class="plaque">Nomme les gardiens du jardin.<br>Leurs premières lettres ouvrent tout.</div>';
  }
  if (C.tab === 'temoins') h = C.pv.length ? '<p style="margin:4px 0 10px">Ce que les témoins ont dit sur la place :</p>' + C.pv.map(id => { const c = PV.find(x => x.id === id); const st = C.triDone ? (c.ans === 'fait' ? '<span class="stamp f">FAIT</span>' : '<span class="stamp o">OPINION</span>') : ''; return `<div class="pv"><small>${c.who}</small>« ${c.text} »${st}</div>`; }).join('') : '<p class="empty">Aucun témoignage pour l\u2019instant.</p>';
  if (C.tab === 'notes') h = '<div class="notes">' + C.notes.map((t, i) => `<p class="${i === C.fresh ? 'new' : ''}">${t}</p>`).join('') + '</div>';
  if (C.tab === 'betes') h = Object.keys(C.betes).length ? '<div class="beasts">' + [1, 2, 3].map(n => C.betes[n] ? `<div><img src="img/B${n}.jpg" alt=""><br>Gardien ${n} :<br><b>${C.betes[n]}</b></div>` : `<div class="empty">Gardien ${n} :<br>à identifier</div>`).join('') + '</div>' : '<p class="empty">Aucune bête identifiée pour l\u2019instant.</p>';
  $('#cbody').innerHTML = h; C.fresh = -1;
}
$('#bCarnet').onclick = () => { fx('tap'); C.unread = 0; $('#badge').style.display = 'none'; renderCarnet(); $('#carnet').classList.add('on'); };
$('#cClose').onclick = () => $('#carnet').classList.remove('on');
$('#carnet').onclick = e => { if (e.target.id === 'carnet') $('#carnet').classList.remove('on'); };
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { C.tab = b.dataset.t; renderCarnet(); });

/* ---------------- Fenêtres génériques ---------------- */
function modal(html, cls) { const m = $('#mGen'); $('#genBox').className = 'mbox parch ' + (cls || ''); $('#genBox').innerHTML = html; m.classList.add('on'); }
function closeModal() { $('#mGen').classList.remove('on'); }
$('#mGen').onclick = e => { if (e.target.id === 'mGen' && !$('#genBox').dataset.lock) closeModal(); };

/* ---------------- Lecture case par case ---------------- */
const P = window.PANELS;
const R = { seq: null, i: 0, r: 0, done: null, idle: null };
function startSeq(seq, done, where) { R.seq = seq; R.i = 0; R.done = done; show('reader'); if (where) $('#where').textContent = where; $('#bNext').style.visibility = $('#bPrev').style.visibility = 'visible'; $('#stage').onclick = next; renderPanel(); }
function layout(p) { const st = $('#stage'); const aw = st.clientWidth - 16, ah = st.clientHeight - 16; const s0 = Math.min(aw / p.w, ah / p.h, 2.4);
  return { s: s0, s0, cam: s0 < 0.87, aw, ah, bw: s0 < 0.87 ? aw : p.w * s0, bh: s0 < 0.87 ? ah : p.h * s0 }; }
/* cadre d'une étape : la bulle entière (pointe comprise) ou le récitatif */
function itemBox(it) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
  const els = [...it.querySelectorAll(':scope > div, :scope > p')]; let pad = 12;
  els.forEach(el => { add(el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight); if (!el.dataset.bub && !el.classList.contains('parch')) pad = 24; });
  it.querySelectorAll('svg path').forEach(pa => { const bb = pa.getBBox(); add(bb.x, bb.y, bb.x + bb.width, bb.y + bb.height);
    // la pointe de la bulle : le point du dessin le plus éloigné du texte. On garde de la place autour, pour voir qui parle.
    const d = els[0]; if (!d) return; const tx = d.offsetLeft + d.offsetWidth / 2, ty = d.offsetTop + d.offsetHeight / 2; const L = pa.getTotalLength(); let best = null, bd = -1;
    for (let k = 0; k <= 60; k++) { const q = pa.getPointAtLength(L * k / 60); const dd = (q.x - tx) ** 2 + (q.y - ty) ** 2; if (dd > bd) { bd = dd; best = q; } }
    if (best) { const ux = best.x - tx, uy = best.y - ty, n = Math.hypot(ux, uy) || 1; const hx = best.x + ux / n * 55, hy = best.y + uy / n * 55; add(hx - 40, hy - 40, hx + 40, hy + 40); } });
  if (x0 > x1) return null; let t0 = 1e9, u0 = 1e9, t1 = -1e9, u1 = -1e9; els.forEach(el => { t0 = Math.min(t0, el.offsetLeft); u0 = Math.min(u0, el.offsetTop); t1 = Math.max(t1, el.offsetLeft + el.offsetWidth); u1 = Math.max(u1, el.offsetTop + el.offsetHeight); });
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad, tb: els.length ? { x0: t0 - 8, y0: u0 - 8, x1: t1 + 8, y1: u1 + 8 } : null }; }
function camTo(box) { if (!R.cam) return; const L = R.L, p = R.seq[R.i];
  let s = L.s0, cx = p.w / 2, cy = p.h / 2, tb = null;
  if (box) { const b = { x0: Math.max(0, box.x0), y0: Math.max(0, box.y0), x1: Math.min(p.w, box.x1), y1: Math.min(p.h, box.y1) }; tb = box.tb;
    s = Math.min(L.aw / (b.x1 - b.x0), L.ah / (b.y1 - b.y0), 1.35);
    if (s < 0.85 && tb) s = Math.min(0.85, L.aw / (tb.x1 - tb.x0), L.ah / (tb.y1 - tb.y0)); // le texte reste lisible, quitte à couper un peu le personnage
    s = Math.max(L.s0, s); cx = (b.x0 + b.x1) / 2; cy = (b.y0 + b.y1) / 2; }
  const W = p.w * s, H = p.h * s;
  let tx = W <= L.aw ? (W - L.aw) / 2 : Math.max(0, Math.min(cx * s - L.aw / 2, W - L.aw));
  let ty = H <= L.ah ? (H - L.ah) / 2 : Math.max(0, Math.min(cy * s - L.ah / 2, H - L.ah));
  if (tb && W > L.aw) { tx = Math.min(tx, tb.x0 * s); tx = Math.max(tx, tb.x1 * s - L.aw); tx = Math.max(0, Math.min(tx, W - L.aw)); }
  R.fr.style.transform = `translate(${-tx}px, ${-ty}px) scale(${s})`;
  const vx0 = tx / s, vy0 = ty / s, vx1 = (tx + L.aw) / s, vy1 = (ty + L.ah) / s;
  (R.items || []).forEach((it, k) => { if (!it.classList.contains('show') || k === R.r - 1 || it === R.cur) return; const bx = itemBox(it); const b = bx && (bx.tb || bx); if (!b) return;
    const iw = Math.max(0, Math.min(b.x1, vx1) - Math.max(b.x0, vx0)), ih = Math.max(0, Math.min(b.y1, vy1) - Math.max(b.y0, vy0)); it.classList.toggle('read', iw * ih / ((b.x1 - b.x0) * (b.y1 - b.y0)) < .9); }); }
/* une bulle à deux bulles reliées : le même dessin porte les deux textes, on les montre ensemble */
function mergeChained(items) {
  items.forEach(it => { const pa = it.querySelector('svg path'); if (!pa) return; const bb = pa.getBBox();
    items.forEach(o => { if (o === it || o.querySelector('svg')) return; const d = o.querySelector('[data-bub]'); if (!d) return;
      const cx = d.offsetLeft + d.offsetWidth / 2, cy = d.offsetTop + d.offsetHeight / 2;
      if (cx > bb.x && cx < bb.x + bb.width && cy > bb.y && cy < bb.y + bb.height) { [...o.childNodes].forEach(n => it.appendChild(n)); o.dataset.merged = 1; } }); });
  return items.filter(o => !o.dataset.merged || (o.remove(), false));
}
function renderPanel() {
  const p = R.seq[R.i]; const st = $('#stage'); st.innerHTML = ''; R.r = 0; R.torch = null; clearTimeout(R.idle); clearTimeout(R.camT); $('#tapHint').classList.remove('show');
  $('#dots').innerHTML = R.seq.map((_, k) => `<i class="${k === R.i ? 'on' : ''}"></i>`).join('');
  if (!(R.shifting > Date.now()) && !/bascule/.test(p.ev || '')) { A.musicOverride = p.mus || null; ambience(p.amb); if (A.ctx && !A.musicHold) music(p.mus || MUSIC_OF[p.amb]); }
  if (p.card) { st.innerHTML = `<div class="card parch">${p.card}</div>`; R.items = []; R.cam = false; armIdle(); return; }
  const L = layout(p); R.L = L; R.cam = L.cam;
  const box = document.createElement('div'); box.className = 'pbox'; box.style.width = L.bw + 'px'; box.style.height = L.bh + 'px'; if (L.cam) box.classList.add('cambox');
  const fr = document.createElement('div'); fr.className = 'frame' + (L.cam ? ' cam' : ' in'); fr.style.width = p.w + 'px'; fr.style.height = p.h + 'px'; fr.style.transform = `scale(${L.s})`; fr.style.setProperty('--s', L.s);
  fr.innerHTML = `<img class="bg" src="${p.img}" alt="" style="--kx:${p.kx || 0}">` + p.items.map(h => `<div class="it">${h}</div>`).join('');
  box.appendChild(fr); st.appendChild(box); R.fr = fr;
  R.items = mergeChained([...fr.querySelectorAll('.it')]);
  if (L.cam) camTo(null);
  const ev = p.ev || '';
  if (ev === 'glow') { const g = document.createElement('div'); g.className = 'glow'; fr.appendChild(g); setTimeout(() => fx('shimmer'), 400); }
  if (ev === 'bascule' || ev === 'bascule2') { particles(fr); timeShift(ev === 'bascule' ? 'roman' : 'today'); R.shifting = Date.now() + 3200; }
  if (ev === 'unlock') fx('unlock');
  if (ev === 'shimmer') setTimeout(() => fx('shimmer'), 300);
  if (ev === 'torch') torch(fr, p);
  if (ev === 'glass') setTimeout(() => fx('glass'), 250);
  if (ev === 'run') setTimeout(() => fx('run'), 300);
  if (ev === 'phone') setTimeout(() => fx('phone'), 200);
  if (ev === 'chime') setTimeout(() => fx('chime'), 300);
  if (ev === 'croak') setTimeout(() => fx('croak'), 400);
  if (ev === 'assemble') { assemble(fr, p); return; }
  setTimeout(() => reveal(), ev === 'torch' ? 1600 : (L.cam ? 1300 : 700));
}
function reveal() { if (R.r < R.items.length) { const it = R.items[R.r]; it.classList.add('show'); R.cur = it; R.r++; if (R.cam) camTo(itemBox(it)); } armIdle(); }
function armIdle() { clearTimeout(R.idle); $('#tapHint').classList.remove('show'); R.idle = setTimeout(() => { $('#tapHint').textContent = R.torch && !R.torch.off ? 'Promène la lampe du doigt, puis touche pour continuer' : 'Touche l\u2019image pour continuer'; $('#tapHint').classList.add('show'); }, R.torch ? 2200 : 3500); }
function next() { fx('tap'); if (R.asmDone) { const d = R.asmDone; R.asmDone = null; d(); if (R.r === 0) { reveal(); return; } } if (R.torch && !R.torch.off && R.torch.moved > 6) { R.torch.lift(); return; } if (R.items && R.r < R.items.length) { reveal(); return; } if (R.i < R.seq.length - 1) { R.i++; renderPanel(); } else { clearTimeout(R.idle); R.done && R.done(); } }
function prev() { if (R.i > 0) { R.i--; renderPanel(); } }
$('#stage').onclick = next; $('#bNext').onclick = () => { if (R.torch) R.torch.moved = 99; next(); }; $('#bPrev').onclick = prev;
function particles(fr, color) {
  const c = document.createElement('canvas'); c.className = 'fx'; c.width = 600; c.height = 500; fr.appendChild(c); const g = c.getContext('2d');
  const ps = Array.from({ length: 140 }, () => ({ x: 300 + (Math.random() - .5) * 120, y: 250 + (Math.random() - .5) * 300, vx: (Math.random() - .2) * 3.2, vy: -Math.random() * 1.6, r: 1 + Math.random() * 2.6, a: 1 }));
  let t = 0; const step = () => { if (!c.isConnected) return; g.clearRect(0, 0, 600, 500); t++;
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy -= 0.01; p.a -= 0.006; if (p.a < 0) { p.x = 300 + (Math.random() - .5) * 120; p.y = 250 + (Math.random() - .5) * 300; p.a = 1; } g.globalAlpha = Math.max(0, p.a); g.fillStyle = color || '#FFD98A'; g.shadowColor = color || '#FFC860'; g.shadowBlur = 8; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); });
    if (t < 600) requestAnimationFrame(step); }; step();
}
/* la lampe torche : la case est dans le noir, le doigt l'éclaire */
function torch(fr, p) {
  const c = document.createElement('canvas'); c.className = 'fx torch'; c.width = p.w * 2; c.height = p.h * 2; fr.appendChild(c); const g = c.getContext('2d');
  const T = { x: p.w * .25, y: p.h * .7, moved: 0, off: false };
  const draw = () => { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(2,4,9,0.94)'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-out'; const RR = Math.max(260, Math.min(p.w, p.h) * .55); const rg = g.createRadialGradient(T.x * 2, T.y * 2, 10, T.x * 2, T.y * 2, RR); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(.55, 'rgba(0,0,0,.9)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(T.x * 2, T.y * 2, RR, 0, 7); g.fill(); };
  draw();
  const move = e => { if (T.off) return; const pt = e.touches ? e.touches[0] : e; const r = fr.getBoundingClientRect(); T.x = (pt.clientX - r.left) / r.width * p.w; T.y = (pt.clientY - r.top) / r.height * p.h; T.moved++; draw(); };
  const st = $('#stage'); st.addEventListener('pointermove', move); st.addEventListener('touchmove', move, { passive: true });
  T.lift = () => { T.off = true; c.style.transition = 'opacity 1.2s'; c.style.opacity = 0; st.removeEventListener('pointermove', move); armIdle(); };
  R.torch = T; armIdle();
}
/* les quatre fragments se recollent */
function assemble(fr, p) {
  const img = fr.querySelector('img.bg'); img.style.opacity = 0; const lay = document.createElement('div'); lay.className = 'asm';
  const off = [[-160, -110, -14], [170, -120, 12], [-170, 130, 10], [160, 140, -12]];
  lay.innerHTML = [0, 1, 2, 3].map(i => `<div class="quad" style="left:${i % 2 ? 50 : 0}%;top:${i < 2 ? 0 : 50}%;background-image:url(${p.img});background-position:${i % 2 ? 100 : 0}% ${i < 2 ? 0 : 100}%;--dx:${off[i][0]}px;--dy:${off[i][1]}px;--r:${off[i][2]}deg;animation-delay:${i * .3}s"></div>`).join('');
  fr.appendChild(lay); fx('shimmer'); setTimeout(() => fx('pick'), 1300);
  const done = () => { if (!lay.isConnected || lay.dataset.done) return false; lay.dataset.done = 1; img.style.opacity = 1; lay.remove(); return true; };
  R.asmDone = done; setTimeout(() => { if (R.fr === fr && done()) { R.asmDone = null; reveal(); } }, 2400);
}
window.addEventListener('resize', () => { if ($('#reader').classList.contains('on') && R.seq && !R.seq[R.i].card) renderPanel(); if ($('#explore').classList.contains('on')) sizeRoom(); });

/* ---------------- Lecture en anglais : chaque mot se traduit ---------------- */
const GLOSS = { dear: 'cher', diary: 'journal intime', today: 'aujourd\u2019hui', i: 'je', found: 'ai trouvé', an: 'une', old: 'vieux, vieille', stone: 'pierre', with: 'avec', roman: 'romain(s)', numbers: 'chiffres, nombres', the: 'le, la', is: 'est', north: 'nord', of: 'de', river: 'rivière', next: 'à côté (next to)', to: '(next to : à côté de)', bridge: 'pont', under: 'sous', a: 'un, une', big: 'grand', tree: 'arbre' };
function english(text) { return text.split(/(\s+)/).map(w => { const k = w.toLowerCase().replace(/[^a-z]/g, ''); return GLOSS[k] ? `<button class="w" data-k="${k}">${esc(w)}</button>` : esc(w); }).join(''); }
document.addEventListener('click', e => { const b = e.target.closest('.w'); if (!b) return; e.stopPropagation(); fx('tap'); document.querySelectorAll('.w.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); const tip = $('#gloss'); tip.textContent = b.textContent.replace(/[^A-Za-z]/g, '') + ' = ' + GLOSS[b.dataset.k]; tip.classList.add('show'); clearTimeout(tip.k); tip.k = setTimeout(() => tip.classList.remove('show'), 2200); });

/* ---------------- Exploration ---------------- */
const BEASTS = [
  { n: 1, desc: 'Petite et ronde, rouge à points noirs, six pattes.', ans: 'coccinelle' },
  { n: 2, desc: 'Corps mou, pas de pattes, des tentacules sur la tête, pas de coquille.', ans: 'limace' },
  { n: 3, desc: 'Corps mou, pas de pattes, des tentacules sur la tête, une coquille en spirale.', ans: 'escargot' }
];
const KEY = {
  1: { q: 'A-t-elle des pattes ?', short: 'Pattes ?', c: [['Oui', 2], ['Non', 4]] },
  2: { q: 'Combien de pattes ?', short: 'Combien ?', c: [['Six', 3], ['Huit', 'araignée'], ['Beaucoup', 'mille-pattes']] },
  3: { q: 'A-t-elle une carapace colorée qui cache des ailes ?', short: 'Carapace ?', c: [['Oui', 'coccinelle'], ['Non', 'fourmi']] },
  4: { q: 'A-t-elle une coquille ?', short: 'Coquille ?', c: [['Oui', 'escargot'], ['Non', 5]] },
  5: { q: 'A-t-elle des tentacules sur la tête ?', short: 'Tentacules ?', c: [['Oui', 'limace'], ['Non', 'ver de terre']] }
};
const PV = [
  { id: 'b1', w: 'boul', who: 'Le boulanger', text: 'À 6 heures, j\u2019ai vu quelqu\u2019un sortir par la porte nord du musée.', ans: 'fait' },
  { id: 'b2', w: 'boul', who: 'Le boulanger', text: 'C\u2019était sûrement quelqu\u2019un qui n\u2019est pas d\u2019ici.', ans: 'opi' },
  { id: 'j1', w: 'jog', who: 'La joggeuse', text: 'La personne portait une écharpe rouge.', ans: 'fait' },
  { id: 'j2', w: 'jog', who: 'La joggeuse', text: 'Ce voleur est vraiment très malin.', ans: 'opi' },
  { id: 'g1', w: 'gar', who: 'Le petit garçon', text: 'Une feuille lui a glissé des mains, près de la fontaine.', ans: 'fait' },
  { id: 'g2', w: 'gar', who: 'Le petit garçon', text: 'De toute façon, ce vieux carnet ne valait rien.', ans: 'opi' }
];
const WIT = {
  boul: { name: 'Le boulanger', img: 'img/W-BOULANGER.jpg', hello: 'J\u2019ouvre à 6 heures, moi. Alors forcément, j\u2019ai tout vu !', qs: ['Qu\u2019avez-vous vu ?', 'Qui était-ce, d\u2019après vous ?'] },
  jog: { name: 'La joggeuse', img: 'img/W-JOGGEUSE.jpg', hello: 'Je cours tous les matins. Mais ce matin\u2026 c\u2019était bizarre.', qs: ['Qu\u2019avez-vous remarqué ?', 'Que pensez-vous du voleur ?'] },
  gar: { name: 'Le petit garçon', img: 'img/W-GARCON.jpg', hello: 'Moi aussi j\u2019ai vu un truc ! Mais personne ne m\u2019écoute jamais.', qs: ['Qu\u2019est-ce que tu as vu ?', 'Et ce carnet, tu en penses quoi ?'] }
};
const TREES_OK = 'A';
const WRONG = { B: 'South, c\u2019est le sud. Elle a écrit north : le nord, en haut du plan.', C: 'Ce pont-là date de 2009. Elle a écrit old bridge : le vieux pont.', D: 'Celui-ci est dans la cour de l\u2019école, loin de la rivière. Elle a écrit north of the river, next to the old bridge.' };
const S = { room: null, seen: {}, paper: false, plaque: false, hint: 0, solved: false, frag1: false, ombre: false, tri: false, triHint: 0, treeTry: {} };
const ROOMS = {
  vitrine: { img: 'img/X-VITRINE.jpg', ratio: 1800 / 772, amb: 'museum', where: 'LE MUSÉE · LA VITRINE VII', focus: 55,
    narr: 'La vitrine numéro VII était vide. Sur le parquet ne restaient que des éclats de verre\u2026',
    hello: 'Regarde partout. Les voleurs laissent toujours quelque chose. Moi, je laisse des plumes. Pas ici, hein.',
    nav: () => [null, C.objets.billet ? ['Sortir sur la place \u2192', 'P3B'] : null],
    hs: [
      { id: 'vit', x: 57, y: 42, lab: 'La vitrine VII', say: 'Vide. Le carnet de Léonie Marchand dormait là depuis cent cinquante ans.', note: 'La vitrine VII du musée a été brisée cette nuit. Le carnet de Léonie a disparu.' },
      { id: 'eclats', x: 47, y: 86, lab: 'Les éclats', act: 'closeup' },
      { id: 'plume0', x: 72, y: 88, lab: 'Une plume', act: 'closeup' },
      { id: 'buste', x: 8, y: 44, lab: 'Un buste', say: 'Un buste. Il a tout vu, mais il ne dit rien. Les bustes sont très discrets.' },
      { id: 'vase', x: 73, y: 50, lab: 'Un vase grec', say: 'Un vase grec. Intact. Le voleur ne voulait que le carnet.' },
      { id: 'porte', x: 20, y: 48, lab: 'La porte', act: 'exitMusee' }
    ] },
  place: { img: 'img/X-PLACE.jpg', ratio: 888 / 499, amb: 'place', where: 'LA PLACE DE LA FONTAINE', focus: 60,
    narr: 'Sur la place, trois personnes avaient vu quelque chose.',
    hello: 'Note tout. Mais attention : on ne croit pas tout ce qu\u2019on entend !',
    nav: () => [null, S.tri ? ['La fontaine \u2192', 'fontaine'] : null],
    hs: [
      { id: 'boul', x: 93, y: 63, lab: 'Le boulanger', wit: 'boul' },
      { id: 'jog', x: 63, y: 62, lab: 'La joggeuse', wit: 'jog' },
      { id: 'gar', x: 67, y: 71, lab: 'Le garçon', wit: 'gar' },
      { id: 'passants', x: 39, y: 63, lab: 'Deux passants', say: 'Ces deux-là parlent de la pluie et du beau temps. Ils n\u2019ont rien vu.' },
      { id: 'archi1', x: 19, y: 50, lab: 'Archibald', act: 'tri' },
      { id: 'fontaine0', x: 53, y: 61, lab: 'La fontaine', act: 'fontaineLock' }
    ] },
  fontaine: { img: 'img/X-FONTAINE.jpg', ratio: 1800 / 1012, amb: 'place', where: 'LA FONTAINE', focus: 40,
    narr: 'La place de la Fontaine, un peu avant midi.',
    hello: 'Une feuille a glissé près de la fontaine, d\u2019après le garçon. Cherchons.',
    nav: () => [['\u2190 La place', 'place'], S.frag1 && !S.ombre ? ['L\u2019horlogerie \u2192', 'horlo'] : (S.frag1 ? ['Lire le fragment \u2192', 'LIRE'] : null)],
    hs: [
      { id: 'pierre', x: 26, y: 84, lab: 'Une pierre', act: 'stone' },
      { id: 'eau', x: 37, y: 38, lab: 'Le jet d\u2019eau', say: 'De l\u2019eau. Je ne me baigne pas en public.' },
      { id: 'archi2', x: 55, y: 63, lab: 'Archibald', say: 'Là ! Sous la pierre qui bouge ! Au pied de la fontaine !', croak: true },
      { id: 'lampe', x: 62, y: 45, lab: 'Un réverbère', say: 'Un réverbère. Éteint. Comme mes espoirs de déjeuner.' }
    ] },
  horlo: { img: 'img/X-HORLO.jpg', ratio: 1800 / 1012, amb: 'horlo', where: 'L\u2019HORLOGERIE', focus: 72,
    narr: 'De l\u2019autre côté de la place, quelqu\u2019un ne perd rien de la scène.',
    hello: 'Psst\u2026 là-bas, au coin de la ruelle. Ne fais pas de bruit.',
    nav: () => [['\u2190 La fontaine', 'fontaine'], null],
    hs: [
      { id: 'ombre', x: 73, y: 64, lab: '???', act: 'ombre' },
      { id: 'horloge', x: 43, y: 62, lab: 'La grande horloge', say: 'Midi moins dix. L\u2019heure de déjeuner approche. Je dis ça, je ne dis rien.' }
    ] },
  plan: { img: 'img/X-PLAN.jpg', ratio: 1056 / 858, amb: 'plan', where: 'LE PLAN DE MIREBOURG', focus: 50, mapLabels: true,
    narr: '\u00ab The stone is north of the river, next to the old bridge, under a big tree. \u00bb',
    hello: 'Touche, sur le plan, l\u2019arbre que décrit Léonie. Nord en haut, comme toujours.',
    nav: () => [['\u2190 Relire le fragment', 'LIRE'], null],
    hs: [
      { id: 'A', x: 22, y: 63, lab: 'A', tree: 'A' }, { id: 'B', x: 15.7, y: 78.3, lab: 'B', tree: 'B' },
      { id: 'C', x: 76.1, y: 61.2, lab: 'C', tree: 'C' }, { id: 'D', x: 70.6, y: 30.2, lab: 'D', tree: 'D' }
    ] },
  seuil: { img: 'img/X-SEUIL.jpg', ratio: 1800 / 1012, amb: 'seuil', where: 'LA VILLA · LE SEUIL', focus: 50,
    narr: 'Le village des Sources. Une grande villa, porte ouverte. Personne.',
    hello: 'Pas un chat. Pas un Romain non plus. Fouille, je surveille.',
    nav: () => [null, ['Entrer dans l\u2019atrium', 'atrium']],
    hs: [
      { id: 'salve', x: 48, y: 84, lab: 'Mosaïque', say: '« SALVE » : ça veut dire « bonjour », en latin. Polie, cette maison !', note: 'Sur le seuil de la villa, une mosaïque dit SALVE : « bonjour » en latin.' },
      { id: 'papier', x: 57, y: 92, lab: 'Un papier', act: 'paper' },
      { id: 'amphore', x: 20, y: 72, lab: 'Amphore', say: 'Une amphore. Vide. Les Romains y gardaient de l\u2019huile ou du vin. Pas de page dedans, j\u2019ai regardé.' },
      { id: 'corbeau', x: 85, y: 60, lab: 'Archibald', croak: true, say: 'Oui, c\u2019est moi. Je monte la garde. Toi, avance.' },
      { id: 'porte2', x: 50, y: 52, lab: 'Entrer', door: 'atrium' }
    ] },
  atrium: { img: 'img/X-ATRIUM.jpg', ratio: 1800 / 1440, amb: 'atrium', where: 'LA VILLA · L\u2019ATRIUM', focus: 55,
    narr: 'Dans l\u2019atrium, l\u2019eau de pluie dort dans son bassin.',
    hello: 'Ça résonne. Chut\u2026 j\u2019entends goutter.',
    nav: () => [['\u2190 Le seuil', 'seuil'], ['Le jardin \u2192', 'jardin']],
    hs: [
      { id: 'bassin', x: 57, y: 76, lab: 'Le bassin', say: 'C\u2019est l\u2019impluvium. La pluie tombe par le trou du toit et remplit le bassin. Astucieux, ces Romains.', note: 'Atrium : l\u2019impluvium, un bassin qui recueille l\u2019eau de pluie tombée par le toit ouvert.' },
      { id: 'toit', x: 50, y: 13, lab: 'Le toit ouvert', say: 'Le compluvium : un toit ouvert sur le ciel. Pratique pour la pluie. Moins pour les plumes.' },
      { id: 'siege', x: 37, y: 63, lab: 'Un siège', say: 'Un siège pliant. Pour s\u2019asseoir et réfléchir. Moi, je réfléchis debout.' },
      { id: 'vers-jardin', x: 91, y: 56, lab: 'Vers le jardin', door: 'jardin' }
    ] },
  jardin: { img: 'img/X-JARDIN.jpg', ratio: 1800 / 1440, amb: 'jardin', where: 'LA VILLA · LE JARDIN', focus: 58,
    narr: 'Le jardin, entouré de colonnes. Au sol, une mosaïque de trois bêtes.',
    hello: 'Des bêtes en mosaïque. Je n\u2019en mange aucune, rassure-toi.',
    nav: () => [['\u2190 L\u2019atrium', 'atrium'], ['Le coffre \u2192', 'coffre']],
    hs: [
      { id: 'b1', x: 40, y: 78, lab: 'Bête 1', beast: 0 }, { id: 'b2', x: 55, y: 79, lab: 'Bête 2', beast: 1 }, { id: 'b3', x: 71, y: 80, lab: 'Bête 3', beast: 2 },
      { id: 'buis', x: 49, y: 61, lab: 'Un buis', say: 'Un buis bien taillé. Pas de page dedans. J\u2019ai vérifié avec le bec.' },
      { id: 'coffre', x: 82, y: 47, lab: 'Un coffre', door: 'coffre' }
    ] },
  coffre: { img: 'img/X-COFFRE.jpg', ratio: 1800 / 1440, amb: 'jardin', where: 'LA VILLA · LE COFFRE', focus: 45,
    narr: 'Au fond du jardin, un coffre de bronze attend.',
    hello: 'Un cadenas à lettres. Elle aime les devinettes, cette Ombre.',
    nav: () => [['\u2190 Le jardin', 'jardin'], null],
    hs: [
      { id: 'plaque', x: 48, y: 48, lab: 'La plaque', act: 'plaque' },
      { id: 'cadenas', x: 37, y: 76, lab: 'Le cadenas', act: 'lock' },
      { id: 'archi3', x: 66, y: 36, lab: 'Archibald', act: 'hint' }
    ] }
};
const MAPLAB = [['le Musée', 27.5, 39.6], ['la Fontaine', 60.3, 49.4], ['l\u2019École', 70.6, 16.5], ['la Rivière', 63, 75.2], ['Pont Saint-Jean, bâti en 1612', 28.7, 85.1], ['Passerelle, 2009', 85, 58.8]];
let typer = null, sayN = 0;
function say(t) { if (sayN++ % 3 === 0) setTimeout(() => fx('croak'), 80); const e = $('#archTxt'); clearInterval(typer); e.textContent = ''; let i = 0; typer = setInterval(() => { e.textContent = t.slice(0, ++i); if (i >= t.length) clearInterval(typer); }, 18); }
function sizeRoom() { const r = ROOMS[S.room]; const h = $('#roomWrap').clientHeight; $('#scene').style.width = Math.round(h * r.ratio) + 'px'; }
function setNav() { const r = ROOMS[S.room]; const [L, Rt] = r.nav(); const nl = $('#navL'), nr = $('#navR');
  nl.style.visibility = L ? 'visible' : 'hidden'; nr.style.visibility = Rt ? 'visible' : 'hidden';
  if (L) { nl.textContent = L[0]; nl.onclick = () => navTo(L[1]); } if (Rt) { nr.textContent = Rt[0]; nr.onclick = () => navTo(Rt[1]); nr.classList.remove('pop'); void nr.offsetWidth; nr.classList.add('pop'); } }
function navTo(k) { if (FLOW[k]) { FLOW[k](); return; } goRoom(k); }
function goRoom(id, first) {
  const r = ROOMS[id]; S.room = id; show('explore'); if (!first) { fx('step'); if (id === 'atrium' || id === 'coffre') setTimeout(() => fx('creak'), 250); }
  const sc = $('#scene'); sc.style.opacity = 0;
  setTimeout(() => {
    $('#roomImg').src = id === 'seuil' && S.paper ? 'img/X-SEUIL-VIDE.jpg' : r.img;
    sc.querySelectorAll('.hs,.maplab,.smoke').forEach(e => e.remove());
    if (r.mapLabels) MAPLAB.forEach(([t, x, y]) => { const d = document.createElement('span'); d.className = 'maplab'; d.style.left = x + '%'; d.style.top = y + '%'; d.textContent = t; sc.appendChild(d); });
    r.hs.forEach(h => { if (h.act === 'paper' && S.paper) return; if (h.act === 'ombre' && S.ombre) return; if (h.act === 'stone' && S.frag1) return;
      const b = document.createElement('button'); b.className = 'hs' + (h.door ? ' door' : '') + (h.tree ? ' tree' : '') + (S.seen[h.id] ? ' seen' : '') + (h.tree && S.treeTry[h.tree] ? ' tried' : ''); b.style.left = h.x + '%'; b.style.top = h.y + '%'; b.setAttribute('aria-label', h.tree ? 'Arbre ' + h.tree : h.lab); b.innerHTML = h.tree ? `<span class="tl">${h.tree}</span>` : `<span class="lab">${h.lab}</span>`; b.onclick = e => { e.stopPropagation(); hot(h, b); }; sc.appendChild(b); });
    sizeRoom(); const w = $('#roomWrap'); w.scrollLeft = Math.max(0, sc.clientWidth * r.focus / 100 - w.clientWidth / 2);
    sc.style.opacity = 1; A.musicOverride = null; ambience(r.amb); if (A.ctx) music(MUSIC_OF[r.amb]); $('#where').textContent = r.where;
    const n = $('#narr'); n.textContent = r.narr; n.classList.add('show'); clearTimeout(goRoom.k); goRoom.k = setTimeout(() => n.classList.remove('show'), 4500); edges();
    say(id === 'coffre' && S.solved ? 'Déjà ouvert. Bravo encore.' : r.hello); setNav();
  }, first ? 0 : 320);
}
function edges() { const w = $('#roomWrap'), sc = $('#scene'); const wide = sc.clientWidth > w.clientWidth + 8;
  const upd = () => { $('#edgeL').classList.toggle('show', wide && w.scrollLeft > 8); $('#edgeR').classList.toggle('show', wide && w.scrollLeft < sc.clientWidth - w.clientWidth - 8); };
  upd(); clearTimeout(edges.k); edges.k = setTimeout(() => { $('#edgeL').classList.remove('show'); $('#edgeR').classList.remove('show'); }, 3800);
  if (wide && !edges.told) { edges.told = true; setTimeout(() => say('Fais glisser l\u2019image du doigt : il y a plus à voir sur les côtés.'), 2600); } }
$('#narr').onclick = () => $('#narr').classList.remove('show');
function hot(h, b) {
  fx('tap'); S.seen[h.id] = true; b.classList.add('seen');
  if (h.door) { goRoom(h.door); return; }
  if (h.say) { if (h.croak) fx('croak'); say(h.say); if (h.note) note(h.note); return; }
  if (h.beast !== undefined) { openBeast(h.beast); return; }
  if (h.wit) { openWitness(h.wit); return; }
  if (h.tree) { pickTree(h.tree, b); return; }
  const A_ = ACTS[h.act]; if (A_) A_(b);
}
const ACTS = {
  closeup() { fx('step'); modal(`<h3>Sur le parquet<button onclick="closeModal()" aria-label="Fermer">✕</button></h3><div class="cu"><img src="img/C-BILLET.jpg" alt="Un billet et une plume noire sur le parquet, parmi les éclats de verre">` +
      (C.objets.billet ? '' : '<button class="hs" style="left:45%;top:62%" aria-label="Le billet" onclick="takeBillet()"><span class="lab">Le billet</span></button>') +
      (C.objets.plume ? '' : '<button class="hs" style="left:66%;top:55%" aria-label="La plume" onclick="takePlume()"><span class="lab">La plume</span></button>') +
      `</div><p class="desc">${C.objets.billet && C.objets.plume ? 'Plus rien d\u2019intéressant, à part des éclats de verre. Attention aux doigts.' : 'Parmi les éclats de verre, quelque chose a été oublié\u2026 ou laissé exprès.'}</p>`); },
  exitMusee() { if (!C.objets.billet) { say('Pas si vite ! On n\u2019a pas fini de fouiller autour de la vitrine.'); return; } FLOW.P3B(); },
  tri() { if (S.tri) { say('Les témoignages sont triés. La fontaine nous attend !'); return; } if (C.pv.length < 6) { say(`Interroge d\u2019abord les trois témoins. Tu as ${C.pv.length} déposition${C.pv.length > 1 ? 's' : ''} sur 6.`); return; } openTri(); },
  fontaineLock() { if (!S.tri) { say('Pas encore. Trions d\u2019abord ce que les témoins ont dit. Touche-moi quand tu as les six dépositions.'); return; } FLOW.FONTAINE(); },
  stone() { openStone(); },
  ombre(b) { S.ombre = true; fx('smoke'); stingOmbre(); const sc = $('#scene'); const fxd = document.createElement('div'); fxd.className = 'smoke big'; fxd.style.left = '73%'; fxd.style.top = '62%'; sc.appendChild(fxd); b.remove(); setTimeout(() => fx('chime'), 900);
    $('#roomWrap').classList.add('flash'); say('Elle… elle a disparu ! Une écharpe rouge. Comme a dit la joggeuse.'); note('Près de l’horlogerie, une silhouette en écharpe rouge nous observait. Elle a disparu dans la ruelle.');
    ROOMS.fontaine.nav = () => [['← La place', 'place'], ['Lire le fragment →', 'LIRE']];
    ROOMS.fontaine.hello = 'Envolée. Comme une plume. Bon… lisons ce fragment.';
    setTimeout(() => { $('#roomWrap').classList.remove('flash'); goRoom('fontaine'); }, 1700); },
  paper(b) { S.paper = true; fx('pick'); b.remove(); $('#roomImg').src = 'img/X-SEUIL-VIDE.jpg'; gotFrag(3); note('Sur le seuil de la villa : le troisième fragment de la page.', true); say('Un morceau de page ! Le troisième. Plus qu\u2019un, et la page sera complète.'); },
  plaque() { S.plaque = true; C.plaque = true; say('Gravé sur la plaque : « Nomme les gardiens du jardin. Leurs premières lettres ouvrent tout. »'); note('Sur le coffre : « Nomme les gardiens du jardin. Leurs premières lettres ouvrent tout. »'); },
  lock() { openLock(); },
  hint() { hint(); }
};
function takeBillet() { fx('pick'); gotObj('billet', 'Le billet de L\u2019Ombre'); modal(`<h3>Le billet<button onclick="ACTS.closeup()" aria-label="Fermer">✕</button></h3><p class="billet big">${BILLET}</p><div class="arch"><img src="img/archi.jpg" alt=""><span>Signé L\u2019Ombre. Charmant. « Là où la ville est née »\u2026 ça commence bien.</span></div><div style="margin-top:12px"><button class="mbtn" onclick="ACTS.closeup()">Continuer à fouiller</button></div>`); note('Sous la vitrine, un billet signé L\u2019Ombre : les pages sont « parties là où la ville est née ».', true); }
function takePlume() { fx('pick'); gotObj('plume', 'La plume noire', true); fx('croak'); say('Croâ ! Cette plume n\u2019est PAS la mienne. Je le jure sur mes ancêtres corbeaux.'); note('Près de la vitrine, une plume noire. Archibald dit qu\u2019elle n\u2019est pas à lui.', true); ACTS.closeup(); }

/* témoins */
function openWitness(k) {
  const w = WIT[k]; const mine = PV.filter(c => c.w === k);
  const html = () => `<h3>${w.name}<button onclick="closeModal()" aria-label="Fermer">✕</button></h3><div class="wit"><img src="${w.img}" alt=""><p class="bub">${w.hello}</p></div>` +
    mine.map((c, i) => C.pv.includes(c.id) ? `<p class="q2">${w.qs[i]}</p><p class="bub ans">« ${c.text} »</p>` : `<button class="mbtn" onclick="askW('${k}',${i})">${w.qs[i]}</button>`).join('') +
    (mine.every(c => C.pv.includes(c.id)) ? '<p class="desc" style="margin-top:10px"><i>Tout est noté dans ton carnet, onglet Témoins.</i></p>' : '');
  askW.k = k; askW.html = html; modal(html(), 'witbox');
}
function askW(k, i) { const c = PV.filter(x => x.w === k)[i]; if (!C.pv.includes(c.id)) { C.pv.push(c.id); fx('pick'); bump('Déposition notée'); } $('#genBox').innerHTML = askW.html(); if (C.pv.length === 6) { say('Six dépositions. Maintenant, on trie : ce qu\u2019on a VU, et ce qu\u2019on PENSE. Touche-moi.'); } }
function openTri() {
  const html = () => `<h3>Trier les dépositions<button onclick="closeModal()" aria-label="Fermer">✕</button></h3><p class="desc">Ce qu\u2019on a vu, ou ce qu\u2019on pense ? Tamponne chaque procès-verbal.</p>` +
    PV.map(c => { const v = C.tri[c.id]; const bad = S.triChecked && v !== c.ans; return `<div class="pv ${bad ? 'bad' : ''}"><small>${c.who}</small>« ${c.text} »<div class="choices"><button aria-pressed="${v === 'fait'}" class="st f" onclick="stamp('${c.id}','fait')">Fait</button><button aria-pressed="${v === 'opi'}" class="st o" onclick="stamp('${c.id}','opi')">Opinion</button></div></div>`; }).join('') +
    `<div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap"><button class="mbtn main" onclick="checkTri()">Vérifier</button><button class="mbtn" onclick="triHint()">Un indice</button></div><div class="arch"><img src="img/archi.jpg" alt=""><span id="triMsg">${openTri.msg || 'Un bon enquêteur sépare ce qu\u2019on a VU de ce qu\u2019on PENSE.'}</span></div>`;
  openTri.html = html; modal(html(), 'tribox');
}
function stamp(id, v) { C.tri[id] = v; S.triChecked = false; fx('wheel'); const sc = $('#genBox').scrollTop; $('#genBox').innerHTML = openTri.html(); $('#genBox').scrollTop = sc; }
function checkTri() { S.triChecked = true; const miss = PV.filter(c => !C.tri[c.id]).length, wrong = PV.filter(c => C.tri[c.id] && C.tri[c.id] !== c.ans).length;
  if (!miss && !wrong) { S.tri = true; C.triDone = true; fx('unlock'); closeModal(); say('Une heure, une couleur, un lieu : la fontaine ! J\u2019allais le dire. Si, si.'); note('Les faits : 6 heures, porte nord ; une écharpe rouge ; une feuille tombée près de la fontaine.'); setNav(); return; }
  fx('deny'); openTri.msg = miss ? `Il reste ${miss} procès-verbal${miss > 1 ? 'aux' : ''} à tamponner.` : `Hmm\u2026 ${wrong} tampon${wrong > 1 ? 's sont mal placés' : ' est mal placé'}. Regarde les papiers entourés.`; const sc = $('#genBox').scrollTop; $('#genBox').innerHTML = openTri.html(); $('#genBox').scrollTop = sc; }
const TRIH = ['Un fait, on peut le vérifier : on l\u2019a vu, on peut le mesurer ou le montrer.', 'Cherche les mots qui donnent un avis : « sûrement », « vraiment très malin », « ne valait rien ».', 'Les trois faits contiennent chacun une précision : une heure, une couleur, un lieu.'];
function triHint() { openTri.msg = TRIH[Math.min(S.triHint++, 2)]; const sc = $('#genBox').scrollTop; $('#genBox').innerHTML = openTri.html(); $('#genBox').scrollTop = sc; }

/* la pierre qui bouge */
function openStone() {
  modal(`<h3>La pierre qui bouge<button onclick="closeModal()" aria-label="Fermer">✕</button></h3><div class="cu stonebox"><img id="stA" src="img/C-PIERRE.jpg" alt="Une pierre descellée au pied de la fontaine"><img id="stB" src="img/C-FRAG.jpg" alt="Un papier glissé sous la pierre" style="opacity:0"></div><p class="desc">Fais glisser la pierre pour regarder dessous.</p><input id="stSlide" type="range" min="0" max="100" value="0" aria-label="Faire glisser la pierre" class="slide">`);
  const sl = $('#stSlide'); let played = false;
  sl.oninput = () => { const v = +sl.value; $('#stB').style.opacity = Math.max(0, (v - 35) / 55); if (!played && v > 15) { played = true; fx('stoneSlide'); } if (v >= 92 && !S.frag1) { S.frag1 = true; sl.disabled = true; fx('pick'); gotFrag(1); note('Sous une pierre descellée de la fontaine : le premier fragment, écrit en anglais.', true);
      setTimeout(() => { closeModal(); say('« Yraid raed »\u2026 c\u2019est du latin ? Ah non. De l\u2019anglais, lu à l\u2019envers. Hmm.'); setNav(); setTimeout(() => { if (!S.ombre && S.room === 'fontaine') say('Psst\u2026 ne te retourne pas tout de suite. De l\u2019autre côté de la place, près de l\u2019horlogerie\u2026'); }, 4200); }, 900); } };
}

/* le fragment en anglais puis le plan */
function readFragment() {
  modal(`<h3>Le fragment n° 1<button onclick="closeModal()" aria-label="Fermer">✕</button></h3><div class="leonie">${english('Dear diary,')}<br>${english('Today I found an old stone with Roman numbers.')}<br>${english('The stone is north of the river, next to the old bridge, under a big tree.')}<br><span class="sig">— Léonie</span></div><p class="desc"><i>Touche un mot anglais pour le traduire.</i></p><div class="arch"><img src="img/archi.jpg" alt=""><span>Léonie écrivait certaines pages en anglais, pour que les curieux ne les lisent pas. Raté : je parle couramment anglais. Hello. Voilà.</span></div><div style="margin-top:12px"><button class="mbtn main" onclick="closeModal(); goRoom('plan')">Ouvrir le plan de Mirebourg</button></div>`);
}
function pickTree(k, b) {
  if (S.treeOk) return; S.treeTry[k] = true;
  if (k === TREES_OK) { S.treeOk = true; b.classList.add('ok'); fx('unlock'); say('Tree, c\u2019est arbre ? J\u2019avais compris three, trois. Ce qui explique pourquoi je comptais les arbres.'); note('L\u2019arbre de Léonie : au nord de la rivière, à côté du vieux pont Saint-Jean.');
    setTimeout(() => { modal(`<h3>Sous le grand arbre</h3><p class="desc">Sous le grand arbre, à moitié dans l\u2019herbe, une vieille pierre gravée : une borne romaine. Glissé à son pied, un deuxième fragment.</p><div style="margin-top:10px"><button class="mbtn main" onclick="closeModal(); gotFrag(2); FLOW.BASCULE()">Aller à la borne</button></div>`); }, 2600); return; }
  b.classList.add('tried'); fx('deny'); say(WRONG[k]);
}

/* bêtes, cadenas : repris du premier prototype */
const BS = { i: 0, node: 1, trail: [] };
function openBeast(i) { fx('scrape'); BS.i = i; BS.node = C.betes[i + 1] ? 'done' : 1; BS.trail = []; renderBeast(); }
function renderBeast() {
  const b = BEASTS[BS.i]; let h = `<h3>Gardien ${b.n}<button onclick="closeModal()" aria-label="Fermer">✕</button></h3><img class="bz" src="img/B${b.n}.jpg" alt=""><p class="desc">${b.desc}</p>`;
  if (BS.node === 'done') h += `<p class="q">C\u2019est ${ART[C.betes[b.n]]}.</p><button class="mbtn" onclick="closeModal()">Fermer</button>`;
  else if (typeof BS.node === 'string') { const ok = BS.node === b.ans; h += `<p class="q">D\u2019après la clé : ${ART[BS.node]}.</p>` + (ok ? `<button class="mbtn main" onclick="keepBeast()">Noter dans le carnet</button>` : `<div class="arch"><img src="img/archi.jpg" alt=""><span>Hum. Regarde encore l\u2019image. Ça te paraît être ${ART[BS.node]} ?</span></div><button class="mbtn" onclick="BS.node=1;BS.trail=[];renderBeast()" style="margin-top:10px">Recommencer la clé</button>`); }
  else { const k = KEY[BS.node]; h += `<p class="q">${BS.node}. ${k.q}</p><div class="choices">` + k.c.map(([l], j) => `<button onclick="answer(${j})">${l}</button>`).join('') + '</div>'; }
  if (BS.trail.length) h += `<p class="trail">Ton chemin : ${BS.trail.join('  \u2192  ')}</p>`;
  modal(h);
}
function answer(j) { const k = KEY[BS.node]; const [l, to] = k.c[j]; fx('tap'); BS.trail.push(BS.node + '. ' + k.short + ' ' + l); BS.node = to; renderBeast(); }
function keepBeast() { const b = BEASTS[BS.i]; C.betes[b.n] = b.ans; fx('pick'); note(`Gardien ${b.n} de la mosaïque : ${ART[b.ans]}.`); closeModal(); const nb = Object.keys(C.betes).length; say(nb < 3 ? `${ART[b.ans][0].toUpperCase() + ART[b.ans].slice(1)}. Plus que ${3 - nb} à identifier.` : 'Trois gardiens : coccinelle, limace, escargot. Et maintenant, le coffre.'); }
function hint() { const nb = Object.keys(C.betes).length;
  if (S.solved) { say('Le coffre est ouvert. Je n\u2019ai plus d\u2019indice, j\u2019ai tout donné.'); return; }
  if (!S.plaque) { say('Commence par lire la plaque sur le couvercle. Les plaques, c\u2019est fait pour ça.'); return; }
  if (nb < 3) { say('Les gardiens du jardin\u2026 Retourne voir la mosaïque. Trois bêtes. Identifie-les avec la clé, une par une.'); return; }
  say(S.hint++ === 0 ? 'Tu as les trois noms. Prends la première lettre de chacun, dans l\u2019ordre de la mosaïque.' : 'C, L, E\u2026 Ce mot existe. Il lui manque juste un accent.'); }
const LET = ['A','B','C','D','E','É','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z'];
const LK = { w: [0, 0, 0], msg: 'Trois molettes. Trois lettres.' };
function openLock() {
  modal(`<h3>Le cadenas<button onclick="closeModal()" aria-label="Fermer">✕</button></h3>${S.plaque ? '<div class="plaque">Nomme les gardiens du jardin.<br>Leurs premières lettres ouvrent tout.</div>' : ''}<div class="wheels">` +
    LK.w.map((v, k) => `<div class="wheel"><button onclick="turn(${k},1)" aria-label="Molette ${k + 1} : lettre suivante">\u25B2</button><div class="l">${LET[v]}</div><button onclick="turn(${k},-1)" aria-label="Molette ${k + 1} : lettre précédente">\u25BC</button></div>`).join('') +
    `</div><div style="text-align:center"><button class="mbtn main" onclick="tryOpen()">Ouvrir le coffre</button></div><div class="arch"><img src="img/archi.jpg" alt=""><span>${LK.msg}</span></div>`);
}
function turn(k, d) { LK.w[k] = (LK.w[k] + d + LET.length) % LET.length; fx('wheel'); openLock(); }
function tryOpen() { const w = LK.w.map(v => LET[v]).join('');
  if (w === 'CLÉ') { S.solved = true; BEASTS.forEach(b => { C.betes[b.n] = C.betes[b.n] || b.ans; }); closeModal(); note('Le coffre s\u2019ouvre avec le mot CLÉ : Coccinelle, Limace, Escargot.', true); setTimeout(() => FLOW.COFFRE(), 200); return; }
  fx('deny'); LK.msg = w === 'CLE' ? 'Les Romains n\u2019avaient pas d\u2019accents, mais ce cadenas a été fabriqué par quelqu\u2019un de très pointilleux.' : (Object.keys(C.betes).length < 3 ? 'Le cadenas ne bouge pas. Il faut d\u2019abord nommer les trois gardiens du jardin.' : 'Le cadenas ne bouge pas. Les premières lettres, dans l\u2019ordre de la mosaïque.'); openLock(); }

/* ---------------- Le fil du chapitre ---------------- */
const mk = (arr, props) => arr.map((p, i) => Object.assign({}, p, typeof props === 'function' ? props(i) : props));
const SEQ = {
  p1: mk(P.p1, i => ({ amb: 'night', ev: ['chime', 'torch', 'torch', 'glass', 'run'][i] })),
  p2: mk(P.p2, i => ({ amb: 'museum', ev: [null, 'phone', null, null][i] })),
  p3a: mk(P.p3a.slice(0, 1), { amb: 'museum' }),
  p3c: mk(P.p3a.slice(1), { amb: 'museum', ev: 'croak' }),
  p3b: mk(P.p3b, { amb: 'museum' }),
  p5: mk(P.p5, i => ({ amb: i < 2 ? 'today' : 'roman', ev: [null, 'glow', 'bascule', null, null][i], kx: ['-1.5%', '1%', '0%', '-2%', '1.5%'][i] })),
  p6: mk(P.p6, { amb: 'roman', kx: '-2%' }),
  p6b: mk(P.p6b, i => ({ amb: i < 3 ? 'jardin' : 'today', ev: ['unlock', 'shimmer', null, 'bascule2', null][i], kx: '1%' })),
  p7: mk(P.p7, i => ({ amb: i === 4 ? 'night' : 'museum', mus: i < 4 ? 'final' : null, ev: [null, 'assemble', null, null, null][i] }))
};
const FLOW = {
  START() { startSeq(SEQ.p1, () => startSeq(SEQ.p2, () => startSeq(SEQ.p3a, FLOW.NOM, 'LE MUSÉE'), 'LE MUSÉE · LE LENDEMAIN'), 'PROLOGUE · LA NUIT'); },
  NOM() { modal(`<h3>Ton nom de code</h3><p class="desc">Comment Mme Ferrand doit-elle t\u2019appeler ? Douze lettres au plus. Jamais ton vrai nom.</p><input id="codeIn" maxlength="12" autocomplete="off" class="codein" value="${jeuCode()}" aria-label="Ton nom de code d\u2019enquêteur"><div style="margin-top:12px"><button class="mbtn main" onclick="setCode()">Écrire dans mon carnet</button></div>`, 'lock1'); $('#genBox').dataset.lock = 1; setTimeout(() => $('#codeIn').focus(), 100); },
  P3B() { startSeq(SEQ.p3b, () => goRoom('place'), 'LE MUSÉE'); },
  FONTAINE() { goRoom('fontaine'); },
  LIRE() { readFragment(); },
  BASCULE() { startSeq(SEQ.p5, () => borne(() => startSeq(SEQ.p6, () => goRoom('seuil', true), 'LA VOIE ROMAINE')), 'CHAPITRE 1 · LA BASCULE'); },
  COFFRE() { startSeq(SEQ.p6b, () => { gotFrag(4); startSeq(SEQ.p7, FLOW.FIN, 'ÉPILOGUE'); }, 'LA VILLA · LE COFFRE'); },
  FIN() {
    show('reader'); $('#where').textContent = 'FIN DU CHAPITRE 1'; $('#dots').innerHTML = ''; ambience('night');
    $('#stage').innerHTML = `<div class="card parch"><b>Fin du chapitre 1 · La borne oubliée.</b> Les quatre fragments sont dans ton carnet. Au dos de la page, une date : 14 juillet 1790…<span class="note">Le chapitre 2, Le Serment de la fontaine, est maintenant ouvert dans le jeu.</span><div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap"><a class="mbtn main" href="../#c2-planche-1" style="text-decoration:none;display:inline-flex;align-items:center">Chapitre 2 →</a><button class="mbtn" onclick="readPage()">Relire la page de Léonie</button><button class="mbtn" onclick="document.querySelector('#bCarnet').click()">Mon carnet</button><a class="mbtn" href="../#menu" style="text-decoration:none;display:inline-flex;align-items:center">Menu du jeu</a></div></div>`; ouvrirChapitre2();
    $('#stage').onclick = null; $('#bNext').style.visibility = 'hidden'; $('#bPrev').style.visibility = 'hidden'; note('Fin du chapitre 1. Au dos de la page : 14 juillet 1790.', true);
  }
};
function setCode() { const v = ($('#codeIn').value || '').trim().slice(0, 12); if (!v) { $('#codeIn').focus(); return; } C.code = v; delete $('#genBox').dataset.lock;
  $('#genBox').innerHTML = `<h3>Mon carnet</h3><p class="desc">La plume gratte le papier\u2026</p><p class="ink" id="inkName"></p>`; fx('pick');
  let i = 0; const t = 'Enquêteur ' + v; const iv = setInterval(() => { $('#inkName').textContent = t.slice(0, ++i); if (i >= t.length) { clearInterval(iv); setTimeout(() => { closeModal(); note('Je m\u2019appelle ' + v + '. Mme Ferrand m\u2019a confié l\u2019enquête : le carnet de Léonie Marchand a été volé.', true); startSeq(SEQ.p3c, () => goRoom('vitrine', true), 'LE MUSÉE'); }, 900); } }, 90); }
function readPage() { modal(`<h3>La page de Léonie<button onclick="closeModal()" aria-label="Fermer">✕</button></h3><div class="leonie"><span class="date">12 mai 1868.</span><br>${english('Dear diary, today I found an old stone with Roman numbers. The stone is north of the river, next to the old bridge, under a big tree.')}<br><br>J\u2019ai suivi la vieille voie romaine jusqu\u2019aux Sources. Les Romains comptaient leurs routes en pas, moi je les compte en découvertes. Mirebourg est bien plus vieille qu\u2019on ne le croit.<br><span class="sig">— Léonie</span></div><p class="desc"><i>Touche un mot anglais pour le traduire.</i></p>`); }

/* ---------------- Écrans ---------------- */
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
$('#bHome').onclick = () => { fx('tap'); $('#mHome').classList.add('on'); };
$('#homeNo').onclick = () => $('#mHome').classList.remove('on');
$('#mHome').onclick = e => { if (e.target.id === 'mHome') $('#mHome').classList.remove('on'); };
$('#homeYes').onclick = () => { try { location.reload(); } catch (e) {} };
$('#bGo').onclick = () => { audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(true); FLOW.START(); };
if ($('#bSkip')) $('#bSkip').onchange = e => { const v = e.target.value; e.target.value = ''; if (!v) return; audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(true);
  if (v === 'musee') { C.code = 'Test'; goRoom('vitrine', true); } if (v === 'place') { C.code = 'Test'; C.objets.billet = 'x'; C.objets.plume = 'x'; goRoom('place', true); }
  if (v === 'fontaine') { C.code = 'Test'; C.objets.billet = 'x'; S.tri = true; C.triDone = true; C.pv = PV.map(c => c.id); goRoom('fontaine', true); }
  if (v === 'villa') { C.code = 'Test'; C.frags = [1, 2]; FLOW.BASCULE(); } if (v === 'fin') { C.code = 'Test'; C.frags = [1, 2, 3]; BEASTS.forEach(b => { C.betes[b.n] = b.ans; }); FLOW.COFFRE(); } };
$('#bLoupe').onclick = () => { fx('tap'); const sc = $('#scene'); sc.classList.add('reveal'); clearTimeout(sc.k); sc.k = setTimeout(() => sc.classList.remove('reveal'), 2600); };

/* ---------------- Énigme 3 : la borne (XII milles → km → la carte) ---------------- */
let CARTE3 = ''; fetch('carte3.txt').then(r => r.text()).then(t => { CARTE3 = t; }).catch(() => {});
const B3 = { step: 1, hint: {}, done: null, ruler: 0, picked: null, solved: false };
const B3V = [['Belval', 268], ['Fontclair', 348], ['Les Sources', 508], ['Rochemaure', 668]];
const B3W = { 'Belval': 'Belval est à 3 cm, donc à 9 km. Trop près ! Combien de fois 3 km dans 18 km ?', 'Fontclair': 'Fontclair est à 4 cm, donc à 12 km. Tu as gardé les 12 milles sans les changer en km ?', 'Rochemaure': 'Rochemaure est à 8 cm, donc à 24 km. Refais le calcul : 18 ÷ 3.' };
const B3H = ['X vaut 10 et I vaut 1. Quand les signes se suivent du plus grand au plus petit, on les additionne.', '12 fois 1,5, c\u2019est 12 fois 1 plus 12 fois 0,5. Et 12 fois 0,5, c\u2019est la moitié de 12.', '18 km, c\u2019est combien de fois 3 km ? Ce nombre, c\u2019est la distance en centimètres à mesurer avec la règle.'];
function borne(done) { Object.assign(B3, { step: 1, hint: {}, done, ruler: 0, picked: null, solved: false, fb: '', fbStep: 0, val: '', sl: 0, msg: 'Les Romains plantaient ces bornes le long de leurs routes, comme nos panneaux. Celle-ci dit combien de chemin il reste. Moi je lis « XII »\u2026 C\u2019est l\u2019heure du déjeuner ?' }); $('#genBox').dataset.lock = 1; fx('scrape'); renderBorne(); }
function renderBorne() {
  const s = B3, q = Math.min(s.step, 3), num = v => parseFloat(String(v || '').trim().replace(',', '.'));
  const fb = n => s.fbStep === n && s.fb ? `<p class="b3msg ${s.fbOk ? 'good' : 'bad'}" role="status">${s.fb}</p>` : '';
  const row = (n, lab, id, ok) => `<div class="b3q${s.step === n ? ' on' : ''}${s.step > n ? ' ok' : ''}"><label for="${id}">${n}. ${lab}</label>` + (s.step > n ? `<b>${ok}</b>` : `<span><input id="${id}" inputmode="decimal" autocomplete="off" value="${s.val && s.step === n ? s.val : ''}" ${s.step !== n ? 'disabled' : ''}><button class="mbtn" ${s.step !== n ? 'disabled' : ''} onclick="b3check(${n})">Vérifier</button></span>`) + fb(n) + '</div>';
  let h = `<h3>La borne</h3><img class="bz" src="img/E-BORNE.jpg" alt="Une borne romaine gravée : MIREBVRGVM, M · P · XII">`;
  h += row(1, 'Combien vaut le nombre romain XII ?', 'b3a', '12 milles') + row(2, 'Un mille romain mesure 1,5 km. Combien de kilomètres font 12 milles ?', 'b3b', '18 km');
  h += `<div class="b3q${s.step === 3 ? ' on' : ''}" style="opacity:${s.step >= 3 ? 1 : .45}"><label>3. Sur la carte, 1 cm = 3 km. Place le 0 de la règle sur Mirebourg, mesure, et touche le bon village.</label></div>`;
  h += `<div class="b3map"><div class="b3in">${CARTE3}` + B3V.map(([n, x]) => { const ok = s.solved && n === 'Les Sources', bad = s.picked === n && !ok; return `<button class="b3v" aria-label="${n}" style="left:${x}px;${ok ? 'background:rgba(142,42,33,.22);border-color:#8E2A21;border-style:solid' : bad ? 'background:rgba(224,151,58,.3)' : ''}" onclick="b3pick('${n}')"></button>`; }).join('') + `</div></div>`;
  h += `<label class="b3lab" for="b3r">Fais glisser la règle (sur la carte, ou avec ce curseur) :</label><input id="b3r" type="range" min="0" max="150" value="${s.ruler}" oninput="B3.ruler=+this.value; b3rul()" ${s.solved ? 'disabled' : ''}>` + fb(3);
  h += `<div class="arch"><img src="img/archi.jpg" alt=""><span>${s.msg}</span></div>`;
  h += s.solved ? `<div style="text-align:center;margin-top:8px"><button class="mbtn main" onclick="b3end()">Suivre la voie →</button></div>` : `<div style="text-align:center;margin-top:8px"><button class="mbtn" onclick="b3hint()">${s.hint[q] ? 'Voir la réponse' : 'Un indice'}</button></div>`;
  modal(h, 'wide'); b3fit(); b3rul(); b3drag(); const m = $('.b3msg'); if (m) m.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const inp = $(s.step === 1 ? '#b3a' : '#b3b'); if (inp && s.step < 3) { inp.focus({ preventScroll: true }); inp.onkeydown = e => { if (e.key === 'Enter') b3check(s.step); }; }
}
function b3fit() { const w = $('.b3map'); if (!w) return; const k = Math.min(1.2, Math.max(w.clientWidth / 790, .72)); const i = $('.b3in'); i.style.transform = `scale(${k})`; i.style.width = 790 + 'px'; w.style.height = 200 * k + 'px';
  let sp = w.querySelector('.b3sp'); if (!sp) { sp = document.createElement('div'); sp.className = 'b3sp'; w.appendChild(sp); } sp.style.cssText = `width:${790 * k}px;height:1px`; w.scrollLeft = B3.sl || 0; w.onscroll = () => { B3.sl = w.scrollLeft; }; }
function b3rul() { const r = $('#rgl'); if (r) r.style.left = B3.ruler + 'px'; }
window.addEventListener('resize', () => { if ($('.b3map')) b3fit(); });
function b3check(n) { const raw = String(($(n === 1 ? '#b3a' : '#b3b') || {}).value || ''); const v = parseFloat(raw.trim().replace(',', '.')); B3.val = raw;
  if (n === 1) { if (v === 12) { B3.step = 2; B3.val = ''; B3.msg = 'XII, ça fait 12. Douze milles ! Continue, enquêteur.'; b3fb(1, 'Juste : XII = 12.', true); fx('shimmer'); } else { B3.msg = 'Ce n\u2019est pas ça. Lis chaque signe, de gauche à droite, et additionne.'; b3fb(1, raw.trim() ? 'Non, ce n\u2019est pas ' + raw.trim() + '. Lis chaque signe de gauche à droite et additionne.' : 'Écris un nombre, puis vérifie.'); fx('deny'); } }
  else { if (v === 18) { B3.step = 3; B3.val = ''; B3.msg = '18 km. Maintenant, la carte : 1 cm pour 3 km. Sors la règle !'; b3fb(2, 'Juste : 12 × 1,5 = 18 km.', true); fx('shimmer'); } else { B3.msg = v === 12 ? '12, ce sont des milles. La question demande des kilomètres !' : 'Pas tout à fait. Chaque mille fait 1,5 km : 12 milles, c\u2019est 12 fois 1,5.'; b3fb(2, raw.trim() ? 'Non, ce n\u2019est pas ' + raw.trim() + ' km. ' + B3.msg : 'Écris un nombre, puis vérifie.'); fx('deny'); } }
  renderBorne(); }
function b3pick(n) { if (B3.solved) return; if (B3.step < 3) { B3.msg = 'D\u2019abord les questions 1 et 2. Un bon enquêteur ne saute pas d\u2019étape.'; b3fb(B3.step, 'D\u2019abord cette question, ensuite la carte.'); fx('deny'); renderBorne(); return; }
  B3.picked = n; if (n === 'Les Sources') { B3.solved = true; B3.msg = '18 kilomètres à pied ? J\u2019ai des ailes, moi. On se retrouve là-bas.'; b3fb(3, 'Bravo : 18 km ÷ 3 = 6 cm. C\u2019est le village des Sources !', true); fx('unlock'); } else { B3.msg = B3W[n]; b3fb(3, 'Non, pas ' + n + '. ' + B3W[n]); fx('deny'); } renderBorne(); }
function b3hint() { const q = Math.min(B3.step, 3); if (!B3.hint[q]) { B3.hint[q] = 1; B3.msg = 'Indice : ' + B3H[q - 1]; b3fb(q, 'Indice : ' + B3H[q - 1], true); renderBorne(); return; }
  if (q === 1) { B3.step = 2; B3.msg = 'XII = 10 + 1 + 1 = 12.'; } else if (q === 2) { B3.step = 3; B3.msg = '12 × 1,5 = 12 + 6 = 18 km.'; } else { B3.ruler = 58; B3.picked = 'Les Sources'; B3.solved = true; B3.msg = 'Voilà : XII = 12 ; 12 × 1,5 = 18 km ; 18 ÷ 3 = 6 cm. Le village des Sources.'; } renderBorne(); }
function b3fb(n, t, ok) { B3.fbStep = n; B3.fb = t; B3.fbOk = !!ok; }
// la règle se tire directement sur la carte
function b3drag() { const r = $('#rgl'), w = $('.b3map'); if (!r || B3.solved) return; r.style.pointerEvents = 'auto'; r.style.cursor = 'grab'; r.style.touchAction = 'none';
  r.onpointerdown = e => { const k = w.clientWidth ? parseFloat(($('.b3in').style.transform.match(/scale\(([\d.]+)/) || [0, 1])[1]) : 1, x0 = e.clientX, r0 = B3.ruler; r.setPointerCapture(e.pointerId); r.style.cursor = 'grabbing';
    r.onpointermove = ev => { B3.ruler = Math.max(0, Math.min(150, Math.round(r0 + (ev.clientX - x0) / k))); b3rul(); const sl = $('#b3r'); if (sl) sl.value = B3.ruler; };
    r.onpointerup = r.onpointercancel = () => { r.onpointermove = null; r.style.cursor = 'grab'; }; e.preventDefault(); }; }
function b3end() { delete $('#genBox').dataset.lock; closeModal(); note('La borne : MIREBVRGVM · M · P · XII. 12 milles, soit 18 km, jusqu\u2019au village des Sources.', true); const d = B3.done; B3.done = null; if (d) d(); }

/* ---------------- Lien avec le jeu : même appareil, même stockage local, rien n'est envoyé ---------------- */
function jeuCode() { try { const s = JSON.parse(localStorage.getItem('borne-oubliee.chapitre1.v1') || '{}'); return String(s.codeName || '').replace(/[<>"&]/g, '').slice(0, 12); } catch (e) { return ''; } }
function ouvrirChapitre2() { try { const k = 'borne-oubliee.chapitre2.v1'; const s = JSON.parse(localStorage.getItem(k) || 'null') || { v: 1, unlocked: false, solved: 0, screen: 'c2-planche-1', startedAt: null };
  if (!s.unlocked) { s.unlocked = true; localStorage.setItem(k, JSON.stringify(s)); } } catch (e) { /* stockage indisponible */ } }
