'use strict';
/* Moteur commun des chapitres immersifs : carnet, fenêtres, lecture case par case, lieux à fouiller, écrans.
   Le contenu de chaque chapitre (lieux, actions, énigmes, fil) est dans son propre fichier chapitreN.js. */
/* ---------------- Carnet ---------------- */
const C = { code: '', frags: [], objets: {}, pv: [], tri: {}, notes: [], betes: {}, tab: 'obj', unread: 0, fresh: -1 };
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.k); toast.k = setTimeout(() => e.classList.remove('show'), 2300); }
function bump(msg) { C.unread++; const b = $('#badge'); b.textContent = C.unread; b.style.display = 'flex'; const h = $('#bCarnet'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); if (msg) toast(msg); }
function note(t, quiet) { if (C.notes.includes(t)) return; C.notes.push(t); C.fresh = C.notes.length - 1; bump(quiet ? null : 'Noté dans ton carnet'); }
function gotFrag(n) { if (!C.frags.includes(n)) { C.frags.push(n); C.frags.sort(); bump('Fragment ' + n + ' rangé dans ton carnet'); } }
function gotObj(k, label, fem) { if (!C.objets[k]) { C.objets[k] = label; bump(label + (fem ? ' rangée' : ' rangé') + ' dans ton carnet'); } }
function fragSvg(n, have) { return `<svg viewBox="0 0 80 96" aria-hidden="true"><path d="M8 6 L70 4 L74 30 L68 52 L76 88 L12 92 L6 60 L12 34 Z" fill="${have ? '#F3E7C8' : '#C9B98F'}" stroke="#5A3A1C" stroke-width="2"/>${have ? '<path d="M16 22h44M16 32h38M16 42h46M16 52h30M16 62h42M16 72h34" stroke="#7A5A3A" stroke-width="2" opacity=".6"/>' : ''}<text x="40" y="58" text-anchor="middle" font-family="IM Fell English SC" font-size="30" fill="#5A3A1C" opacity="${have ? .35 : .8}">${n}</text></svg>`; }
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
$('#bCarnet').onclick = () => { fx('tap'); C.unread = 0; $('#badge').style.display = 'none'; renderCarnet(); $('#carnet').classList.add('on'); };
$('#cClose').onclick = () => $('#carnet').classList.remove('on');
$('#carnet').onclick = e => { if (e.target.id === 'carnet') $('#carnet').classList.remove('on'); };
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { C.tab = b.dataset.t; renderCarnet(); });

/* ---------------- Fenêtres génériques ---------------- */
function modal(html, cls) { if (typeof clearGhosts === 'function') clearGhosts(); const m = $('#mGen'); $('#genBox').className = 'mbox parch ' + (cls || ''); $('#genBox').innerHTML = html; m.classList.add('on'); }
function closeModal() { if (typeof clearGhosts === 'function') clearGhosts(); $('#mGen').classList.remove('on'); }
$('#mGen').onclick = e => { if (e.target.id === 'mGen' && !$('#genBox').dataset.lock) closeModal(); };

/* ---------------- Lecture case par case ---------------- */
const P = window.PANELS;
const R = { seq: null, i: 0, r: 0, done: null, idle: null };
/* R.back : la séquence qui vient de finir, quand celle-ci l'enchaîne directement (pour que « ‹ » puisse y revenir) */
function startSeq(seq, done, where) { if (typeof clearGhosts === 'function') clearGhosts(); R.back = R.ending || null; R.ending = null; R.seq = seq; R.i = 0; R.done = done; R.hold = Date.now() + 600; /* le toucher qui lance la séquence ne doit pas la faire défiler */ show('reader'); if (where) $('#where').textContent = where; $('#bNext').style.visibility = $('#bPrev').style.visibility = 'visible'; $('#stage').onclick = next; renderPanel(); }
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
function renderPanel() { prevState();
  const p = R.seq[R.i]; const st = $('#stage'); st.innerHTML = ''; if (p.where) $('#where').textContent = p.where; R.r = 0; R.torch = null; clearTimeout(R.idle); clearTimeout(R.camT); $('#tapHint').classList.remove('show');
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
  // effet de case : p.fx = 'push' | 'pan' | 'swoop' | 'shake' | 'strike' | 'spark' | 'flicker' | 'glow' | 'flash' | 'sun' | 'bounce', centré sur p.at = [x %, y %]
  if (p.fx) fr.classList.add('fx-' + p.fx); if (p.at) { fr.style.setProperty('--ox', p.at[0] + '%'); fr.style.setProperty('--oy', p.at[1] + '%'); }
  if (typeof onPanel === 'function') onPanel(p, fr); // effet propre au chapitre (ex. le frisson du chapitre 3)
  if (ev === 'glow') { const g = document.createElement('div'); g.className = 'glow'; fr.appendChild(g); setTimeout(() => fx('shimmer'), 400); }
  if (ev === 'bascule' || ev === 'bascule2') { particles(fr); timeShift(p.era || (ev === 'bascule' ? 'roman' : 'today')); R.shifting = Date.now() + 3200; }
  if (p.snd && typeof playSnd === 'function') setTimeout(() => playSnd(p.snd), 250);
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
/* p.solo : chaque récitatif remplace le précédent (sinon ils restent tous à l'écran sur ordinateur) */
function reveal() { if (R.r < R.items.length) { const it = R.items[R.r]; if (R.seq[R.i] && R.seq[R.i].solo) R.items.slice(0, R.r).forEach(x => x.classList.add('read')); it.classList.add('show'); R.cur = it; R.r++; if (R.cam) camTo(itemBox(it)); } armIdle(); }
function armIdle() { clearTimeout(R.idle); $('#tapHint').classList.remove('show'); R.idle = setTimeout(() => { $('#tapHint').textContent = R.torch && !R.torch.off ? 'Promène la lampe du doigt, puis touche pour continuer' : 'Touche l\u2019image pour continuer'; $('#tapHint').classList.add('show'); }, R.torch ? 2200 : 3500); }
function next() { if (R.hold && Date.now() < R.hold) return; fx('tap'); if (R.asmDone) { const d = R.asmDone; R.asmDone = null; d(); if (R.r === 0) { reveal(); return; } } if (R.torch && !R.torch.off && R.torch.moved > 6) { R.torch.lift(); return; } if (R.items && R.r < R.items.length) { reveal(); return; } if (R.i < R.seq.length - 1) { R.i++; renderPanel(); } else { clearTimeout(R.idle); const d = R.done; R.ending = { seq: R.seq, done: R.done, where: $('#where').textContent, back: R.back }; d && d(); R.ending = null; } }
function prev() { if (R.i > 0) { R.i--; renderPanel(); return; } const b = R.back; if (!b) return; fx('tap'); R.seq = b.seq; R.done = b.done; R.back = b.back; R.i = b.seq.length - 1; $('#where').textContent = b.where; renderPanel(); }
function prevState() { const b = $('#bPrev'); if (b) b.classList.toggle('off', !(R.i > 0 || R.back)); }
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
  const move = e => { if (!c.isConnected) { st.removeEventListener('pointermove', move); st.removeEventListener('touchmove', move); return; } if (T.off) return; const pt = e.touches ? e.touches[0] : e; const r = fr.getBoundingClientRect(); T.x = (pt.clientX - r.left) / r.width * p.w; T.y = (pt.clientY - r.top) / r.height * p.h; T.moved++; draw(); };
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
function english(text) { return text.split(/(\s+)/).map(w => { const k = w.toLowerCase().replace(/[^a-z]/g, ''); return GLOSS[k] ? `<button class="w" data-k="${k}">${esc(w)}</button>` : esc(w); }).join(''); }
document.addEventListener('click', e => { const b = e.target.closest('.w'); if (!b) return; e.stopPropagation(); fx('tap'); document.querySelectorAll('.w.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); const tip = $('#gloss'); tip.textContent = b.textContent.replace(/[^A-Za-z]/g, '') + ' = ' + GLOSS[b.dataset.k]; tip.classList.add('show'); clearTimeout(tip.k); tip.k = setTimeout(() => tip.classList.remove('show'), 2200); });

/* ---------------- Exploration ---------------- */
const S = { room: null, seen: {} };
let typer = null, sayN = 0;
/* say(texte) : Archibald parle ; say(texte, 'cle') : c'est le personnage PERS[cle] du chapitre qui parle, avec son portrait et son nom */
function say(t, who) { const P = who && typeof PERS !== 'undefined' ? PERS[who] : null, row = $('#archRow'), im = row.querySelector('img'), box = $('#archTxt');
  if (!box.querySelector('#archT')) box.innerHTML = '<b id="archWho"></b><span id="archT"></span>';
  im.src = P && P.img ? P.img : 'img/archi.jpg'; im.style.display = P && !P.img ? 'none' : ''; im.alt = P ? P.n : 'Archibald'; row.classList.toggle('pers', !!P); $('#archWho').textContent = P ? P.n : '';
  if (!P && sayN++ % 3 === 0) setTimeout(() => fx('croak'), 80); const e = $('#archT'); clearInterval(typer); e.textContent = ''; let i = 0; typer = setInterval(() => { e.textContent = t.slice(0, ++i); if (i >= t.length) clearInterval(typer); }, 18); }
/* Bulles : un personnage parle depuis l'image. head = [x, y] en % de l'image, le point vers lequel pointe la queue
   (le haut de la tête). La bulle se place au-dessus, sans sortir de la partie visible ; sur téléphone, l'image
   défile d'abord pour que la personne soit à l'écran. Un toucher n'importe où ferme la bulle, puis « done ». */
function bulle(text, who, head, done) {
  bulle.done = null; closeBulle();
  const sc = $('#scene'), w = $('#roomWrap'), P = who && typeof PERS !== 'undefined' ? PERS[who] : null;
  const name = P ? P.n : who === 'toi' ? 'Toi' : who === 'archi' ? 'Archibald' : '';
  const d = document.createElement('div'); d.className = 'bulle'; d.setAttribute('role', 'status');
  if (name) d.title = name; // pas de nom affiché dans les bulles : la queue suffit à dire qui parle
  text = text.replace(/^«\s*([\s\S]*?)\s*»$/, '$1'); // dans une bulle, pas de guillemets autour de la réplique
  d.innerHTML = text.replace(/ ([!?:;»])/g, '\u00A0$1').replace(/« /g, '«\u00A0'); sc.appendChild(d);
  const W = sc.clientWidth, H = sc.clientHeight, hx = head[0] / 100 * W, hy = head[1] / 100 * H;
  const vis = Math.max(0, Math.min(W - w.clientWidth, (hx < w.scrollLeft + 70 || hx > w.scrollLeft + w.clientWidth - 70) ? hx - w.clientWidth / 2 : w.scrollLeft));
  if (vis !== w.scrollLeft) w.scrollTo({ left: vis, behavior: 'smooth' });
  /* pas la place au-dessus de la tête : on élargit la bulle (moins de lignes, donc moins haute) avant de la mettre en dessous */
  if (hy - 22 - d.offsetHeight < 6) d.style.maxWidth = Math.min(560, w.clientWidth - 16) + 'px';
  if (hy - 22 - d.offsetHeight < 6) d.style.fontSize = '14px';
  const bw = d.offsetWidth, bh = d.offsetHeight; let top = hy - 22 - bh, below = false;
  if (top < 6 && hy - 12 - bh >= 2) top = hy - 12 - bh;
  if (top < 6) { top = hy + 34; below = true; }
  const lo = Math.max(6, vis + 6), hi = Math.min(W - bw - 6, vis + w.clientWidth - bw - 6);
  const left = Math.max(lo, Math.min(hi, hx - bw * .45));
  d.style.left = left + 'px'; d.style.top = top + 'px'; d.style.setProperty('--tx', Math.max(14, Math.min(bw - 34, hx - left - 8)) + 'px');
  d.classList.toggle('dessous', below);
  $('#narr').classList.remove('show'); clearInterval(typer); const t = $('#archT'); if (t) t.textContent = ''; const wn = $('#archWho'); if (wn) wn.textContent = '';
  bulle.done = done || null; bulle.t = setTimeout(() => document.addEventListener('pointerdown', closeBulle), 60);
  bulleAuto(d, text);
}
/* une conversation s'enchaîne toute seule : chaque bulle suivie d'une autre reste le temps de la lire
   (environ 15 lettres par seconde, l'allure d'un lecteur de 10 ans), puis laisse la place ; toucher l'écran va plus vite */
function bulleAuto(d, text) { clearTimeout(bulle.auto); if (!bulle.done) return;
  const ms = 1800 + 65 * text.replace(/<[^>]+>/g, '').length;
  bulle.auto = setTimeout(() => { if (d.isConnected && bulle.done) closeBulle(); }, ms); }
/* Archibald n'est pas dans l'image : exceptionnellement, sa bulle part de son portrait, en bas à gauche */
function bulleArchi(text, done) { bulle.done = null; closeBulle(); const ex = $('#explore'), bar = $('#archBar'), d = document.createElement('div');
  d.className = 'bulle archi'; d.setAttribute('role', 'status'); d.innerHTML = text.replace(/ ([!?:;»])/g, '\u00A0$1');
  d.style.left = '14px'; d.style.bottom = (bar.offsetHeight + 16) + 'px'; d.style.setProperty('--tx', '26px'); ex.appendChild(d);
  if (done) { bulle.done = done; bulle.t = setTimeout(() => document.addEventListener('pointerdown', closeBulle), 60); bulleAuto(d, text); } }
/* pendant un dialogue (une bulle suivie d'une autre), toucher l'écran fait seulement avancer le dialogue :
   le clic qui suit ne déclenche rien d'autre (Archibald, un objet, un panneau) */
document.addEventListener('click', e => { if (Date.now() - (bulle.swallow || 0) < 700) { e.stopPropagation(); e.preventDefault(); } }, true);
function closeBulle(e) { if (e && e.type === 'pointerdown' && bulle.done && document.querySelector('.bulle')) bulle.swallow = Date.now(); clearTimeout(bulle.t); clearTimeout(bulle.auto); document.removeEventListener('pointerdown', closeBulle); const d = document.querySelector('.bulle'); if (!d) return; d.remove(); const f = bulle.done; bulle.done = null; if (f) f(); }
function sizeRoom() { const r = ROOMS[S.room]; const h = $('#roomWrap').clientHeight; $('#scene').style.width = Math.round(h * r.ratio) + 'px'; placeNav(); }
/* les panneaux restent sur l'image, même quand elle ne remplit pas tout l'écran */
function placeNav() { const w = $('#roomWrap'), sc = $('#scene'); if (!w || !sc) return; const m = Math.max(0, (w.clientWidth - sc.clientWidth) / 2) + 10;
  const l = $('#navL'), r = $('#navR'); if (l) l.style.left = m + 'px'; if (r) r.style.right = m + 'px'; }
function setNav() { const r = ROOMS[S.room]; const [L, Rt] = r.nav(); const nl = $('#navL'), nr = $('#navR');
  nl.style.visibility = L ? 'visible' : 'hidden'; nr.style.visibility = Rt ? 'visible' : 'hidden';
  const sans = t => t.replace(/^\u2190\s*/, '').replace(/\s*\u2192$/, ''); // la forme du panneau donne déjà le sens
  if (L) { nl.textContent = sans(L[0]); nl.onclick = () => navTo(L[1]); } if (Rt) { nr.textContent = sans(Rt[0]); nr.onclick = () => navTo(Rt[1]); nr.classList.remove('pop'); void nr.offsetWidth; nr.classList.add('pop'); } }
function navTo(k) { if (FLOW[k]) { FLOW[k](); return; } goRoom(k); }
function goRoom(id, first) { if (typeof clearGhosts === 'function') clearGhosts(); bulle.done = null; closeBulle();
  const r = ROOMS[id]; S.room = id; show('explore'); if (!first) { fx('step'); if (r.creak) setTimeout(() => fx('creak'), 250); }
  const sc = $('#scene');
  /* on n'aperçoit jamais l'ancien lieu : en arrivant d'une séquence, la scène est masquée tout de suite, sans fondu */
  if (first) { const t = sc.style.transition; sc.style.transition = 'none'; sc.style.opacity = 0; void sc.offsetWidth; sc.style.transition = t; } else sc.style.opacity = 0;
  setTimeout(() => {
    /* on ne montre la scène qu'une fois la nouvelle image chargée : sinon l'ancien lieu reste visible le temps du chargement */
    const im = $('#roomImg'), src = typeof r.img === 'function' ? r.img() : r.img, tk = goRoom.tk = (goRoom.tk || 0) + 1;
    const reveal = () => { if (goRoom.tk === tk) sc.style.opacity = 1; };
    if (im.getAttribute('src') !== src) { sc.style.opacity = 0; im.onload = im.onerror = () => { im.onload = im.onerror = null; reveal(); }; im.src = src; setTimeout(reveal, 2500); }
    else setTimeout(reveal, 0);
    sc.querySelectorAll('.hs,.maplab,.smoke,.vide,.fume').forEach(e => e.remove());
    if (r.mapLabels) MAPLAB.forEach(([t, x, y]) => { const d = document.createElement('span'); d.className = 'maplab'; d.style.left = x + '%'; d.style.top = y + '%'; d.textContent = t; sc.appendChild(d); });
    r.hs.forEach(h => { if (typeof hideHot === 'function' && hideHot(h)) return;
      const b = document.createElement('button'); b.className = 'hs' + (h.door ? ' door' : '') + (h.tree ? ' tree' : '') + (S.seen[h.id] ? ' seen' : '') + (h.tree && S.treeTry[h.tree] ? ' tried' : ''); b.style.left = h.x + '%'; b.style.top = h.y + '%'; b.setAttribute('aria-label', h.tree ? 'Arbre ' + h.tree : h.lab); b.innerHTML = h.tree ? `<span class="tl">${h.tree}</span>` : `<span class="lab">${h.lab}</span>`; b.onclick = e => { e.stopPropagation(); hot(h, b); }; sc.appendChild(b); });
    sizeRoom(); const w = $('#roomWrap'); w.scrollLeft = Math.max(0, sc.clientWidth * r.focus / 100 - w.clientWidth / 2);
    A.musicOverride = null; ambience(r.amb); if (A.ctx) music(MUSIC_OF[r.amb]); $('#where').textContent = r.where;
    const n = $('#narr'); n.textContent = r.narr || ''; if (r.narr) n.classList.add('show'); clearTimeout(goRoom.k); goRoom.k = setTimeout(() => n.classList.remove('show'), 4500); edges();
    say(id === 'coffre' && S.solved ? 'Déjà ouvert. Bravo encore.' : r.hello, r.helloWho); setNav(); if (r.helloBulle) setTimeout(() => { if (S.room === id && !document.querySelector('.bulle')) bulle(...r.helloBulle); }, 700);
  }, first ? 0 : 320);
}
function edges() { const w = $('#roomWrap'), sc = $('#scene'); const wide = sc.clientWidth > w.clientWidth + 8;
  const upd = () => { $('#edgeL').classList.toggle('show', wide && w.scrollLeft > 8); $('#edgeR').classList.toggle('show', wide && w.scrollLeft < sc.clientWidth - w.clientWidth - 8); };
  upd(); clearTimeout(edges.k); edges.k = setTimeout(() => { $('#edgeL').classList.remove('show'); $('#edgeR').classList.remove('show'); }, 3800);
  if (wide && !edges.told) { edges.told = true; setTimeout(() => { if (!document.querySelector('.bulle') && !S.cine) say('Fais glisser l\u2019image du doigt : il y a plus à voir sur les côtés.'); else edges.told = false; }, 2600); } }
$('#narr').onclick = () => $('#narr').classList.remove('show');
function hot(h, b) {
  fx('tap'); S.seen[h.id] = true; b.classList.add('seen');
  if (h.door) { goRoom(h.door); return; }
  if (h.say && h.head) { bulle(h.say, h.who, h.head); if (h.note) note(h.note); return; }
  if (h.say) { if (h.croak) fx('croak'); say(h.say, h.who); if (h.note) note(h.note); return; }
  if (h.beast !== undefined) { openBeast(h.beast); return; }
  if (h.wit) { openWitness(h.wit); return; }
  if (h.tree) { pickTree(h.tree, b); return; }
  const A_ = ACTS[h.act]; if (A_) A_(b);
}
/* ---------------- Écrans ---------------- */
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
$('#bHome').onclick = () => { fx('tap'); $('#mHome').classList.add('on'); };
$('#homeNo').onclick = () => $('#mHome').classList.remove('on');
$('#mHome').onclick = e => { if (e.target.id === 'mHome') $('#mHome').classList.remove('on'); };
$('#homeYes').onclick = () => { try { location.reload(); } catch (e) {} };
$('#bGo').onclick = () => { audioInit(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); setSound(true); FLOW.START(); };
$('#bLoupe').onclick = () => { fx('tap'); const sc = $('#scene'); sc.classList.add('reveal'); clearTimeout(sc.k); sc.k = setTimeout(() => sc.classList.remove('reveal'), 2600); };
/* Mise à jour du jeu : si une nouvelle version arrive avant que l'enquête ait commencé, on recharge la page tout de suite.
   Une fois l'enquête commencée, on ne recharge pas (on perdrait la progression) : la nouvelle version servira à la prochaine ouverture. */
(() => { try { const sw = navigator.serviceWorker; if (!sw || !sw.controller || window.self !== window.top) return;
  sw.addEventListener('controllerchange', () => { const r = $('#reader'); if (!S.room && !(r && r.classList.contains('on'))) location.reload(); });
} catch (e) { /* navigateur sans ce mode */ } })();
/* mkBulle : une bulle de BD dessinée sur mesure (contour plein, pointe vers la bouche), pour une case existante.
   x, y, w, h : le cadre de la bulle, en pixels de la case ; tx, ty : le bout de la pointe ; fs : taille du texte */
function mkBulle(x, y, w, h, tx, ty, txt, fs, W = 555, H = 312) {
  const a = w / 2, b = h / 2, cx = x + a, cy = y + b, n = 4, sg = v => v < 0 ? -1 : 1;
  const pt = t => { const c = Math.cos(t), s = Math.sin(t); return [cx + a * sg(c) * Math.pow(Math.abs(c), 2 / n), cy + b * sg(s) * Math.pow(Math.abs(s), 2 / n)]; };
  const t0 = Math.atan2((ty - cy) / b, (tx - cx) / a), d = 0.16, N = 90, P = [];
  for (let k = 0; k <= N; k++) P.push(pt(t0 + d + (2 * Math.PI - 2 * d) * k / N));
  const [x1, y1] = P[P.length - 1], [x0, y0] = P[0], f = v => v.toFixed(1);
  const m1 = [(x1 + tx) / 2 + (cx - tx) * 0.08, (y1 + ty) / 2 + (cy - ty) * 0.08], m0 = [(x0 + tx) / 2 + (cx - tx) * 0.08, (y0 + ty) / 2 + (cy - ty) * 0.08];
  const dP = 'M' + P.map(p => f(p[0]) + ' ' + f(p[1])).join(' L') + ` Q${f(m1[0])} ${f(m1[1])} ${f(tx)} ${f(ty)} Q${f(m0[0])} ${f(m0[1])} ${f(x0)} ${f(y0)}Z`;
  return `<svg aria-hidden="true" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="position: absolute; left: 0; top: 0; z-index: 1; overflow: visible; pointer-events: none"><path d="${dP}" fill="#F6F1E4" stroke="#05080F" stroke-width="1.6" stroke-linejoin="round"/></svg><div data-bub="mk" style="z-index: 2; position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; padding: ${Math.round(h * .12)}px ${Math.round(w * .1)}px; display: flex; align-items: center; justify-content: center; color: #1A1A1A"><p style="margin: 0; font-family: 'Patrick Hand SC', cursive; font-size: ${fs || 15}px; line-height: 1.2; text-align: center">${txt}</p></div>`;
}
