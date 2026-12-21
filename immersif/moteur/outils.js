'use strict';
/* Outils communs aux énigmes des chapitres : sons ponctuels, messages, glisser-déposer. */

/* un son enregistré joué une fois (cloches, presse, coche) */
function playSnd(n, v = .9) { if (!A.ctx || !SND[n]) return; const s = A.ctx.createBufferSource(); s.buffer = SND[n]; const g = A.ctx.createGain(); g.gain.value = v; s.connect(g); g.connect(A.master); s.start(); }
function arch(msg, id) { return `<div class="arch"><img src="img/archi.jpg" alt=""><span${id ? ` id="${id}"` : ''}>${msg}</span></div>`; }
function fb(o) { return o && o.t ? `<p class="b3msg ${o.ok ? 'good' : 'bad'}" role="status">${o.t}</p>` : ''; }
function keepScroll(f) { const g = $('#genBox'), sc = g.scrollTop; f(); g.scrollTop = sc; const m = g.querySelector('.b3msg'); if (m) m.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }


/* ---------------- Glisser-déposer (ou toucher puis toucher) ---------------- */
const DRG = { sel: null, just: false };
/* toute copie de glisser encore présente part dès qu'on change d'écran */
function clearGhosts() { document.querySelectorAll('.ghost').forEach(g => g.remove()); }
function grab(el, onDrop) {
  if (!el) return;
  el.style.touchAction = 'none';
  el.onpointerdown = e => {
    if (e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY; let ghost = null, dx = 0, dy = 0;
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
    el.onpointermove = ev => {
      if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) {
        const r = el.getBoundingClientRect(); dx = x0 - r.left; dy = y0 - r.top;
        ghost = el.cloneNode(true); ghost.removeAttribute('id'); ghost.classList.add('ghost');
        ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
        document.body.appendChild(ghost); el.classList.add('lift'); unselect();
      }
      if (ghost) { ghost.style.left = (ev.clientX - dx) + 'px'; ghost.style.top = (ev.clientY - dy) + 'px'; hover(ev.clientX, ev.clientY); }
    };
    /* la fin du glisser est écoutée aussi sur la fenêtre : si l'écran se redessine pendant le geste,
       l'élément d'origine disparaît et ne reçoit plus rien, mais la copie qui suit le doigt doit partir */
    const end = ev => {
      el.onpointermove = el.onpointerup = el.onpointercancel = el.onlostpointercapture = null;
      window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (ghost) { ghost.remove(); el.classList.remove('lift'); hover(); const t = ev.type === 'pointerup' && el.isConnected && dropAt(ev.clientX, ev.clientY); if (t) onDrop(t, ev.clientX, ev.clientY); ghost = null; return; }
      if (ev.type === 'pointerup' && ev.currentTarget === el) { unselect(); DRG.sel = { el, onDrop }; el.classList.add('sel'); DRG.just = true; setTimeout(() => { DRG.just = false; }, 0); fx('tap'); }
    };
    el.onpointerup = el.onpointercancel = end;
    el.onlostpointercapture = ev => { if (ghost) end(ev); };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  };
}
function dropAt(x, y) { for (const e of document.elementsFromPoint(x, y)) { if (e.closest('.miroir, .balle')) continue; const d = e.closest('[data-drop]'); if (d) return d; if (e.closest('#genBox')) return null; } return null; }
function hover(x, y) { document.querySelectorAll('[data-drop].hov').forEach(d => d.classList.remove('hov')); if (x !== undefined) { const t = dropAt(x, y); if (t) t.classList.add('hov'); } }
function unselect() { if (DRG.sel) DRG.sel.el.classList.remove('sel'); DRG.sel = null; }
document.addEventListener('click', e => {
  if (!DRG.sel || DRG.just) return;
  const t = e.target.closest('[data-drop]');
  if (t && $('#genBox').contains(t)) { const s = DRG.sel; unselect(); s.onDrop(t, e.clientX, e.clientY); }
});
function svgPt(svg, x, y) { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse()); return p; }
function hintBtn(n, max, last) { return `<button class="mbtn" onclick="${n.fn}()">${n.h < max ? 'Un indice' : last}</button>`; }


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

