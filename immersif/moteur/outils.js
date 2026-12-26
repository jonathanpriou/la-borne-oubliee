'use strict';
/* Outils communs aux énigmes des chapitres : sons ponctuels, messages, glisser-déposer. */

/* un son enregistré joué une fois (cloches, presse, coche) */
function playSnd(n, v = .9) { if (!A.ctx || !SND[n]) return; const s = A.ctx.createBufferSource(); s.buffer = SND[n]; const g = A.ctx.createGain(); g.gain.value = v; s.connect(g); g.connect(A.master); s.start(); }
function arch(msg, id) { return `<div class="arch"><img src="img/archi.jpg" alt=""><span${id ? ` id="${id}"` : ''}>${msg}</span></div>`; }
function fb(o) { return o && o.t ? `<p class="b3msg ${o.ok ? 'good' : 'bad'}" role="status">${o.t}</p>` : ''; }
/* Après un rendu : si on est passé à l'étape suivante (étape réussie), on remonte jusqu'à la nouvelle
   consigne, on la fait briller et on recopie juste en dessous le message de réussite ; sinon, on
   garde la position et on montre le message près du bouton. */
function etapeSig(g) { const n = g.querySelector('.stepno'), l = [...g.querySelectorAll('ol.etapes li')]; return (n ? n.textContent : '') + '|' + l.findIndex(x => x.classList.contains('cur')); }
function keepScroll(f) { const g = $('#genBox'), sc = g.scrollTop, s0 = etapeSig(g); f(); g.scrollTop = sc;
  const s1 = etapeSig(g), cur = g.querySelector('ol.etapes li.cur');
  if (s0.split('|')[0] !== s1.split('|')[0] && s0.split('|')[0] && cur) {
    const ok = g.querySelector('.b3msg.good');
    if (ok) { const e = ok.cloneNode(true); e.classList.add('echo'); e.removeAttribute('role'); cur.closest('ol').after(e); }
    (g.querySelector('.stepno') || cur).scrollIntoView({ block: 'start', behavior: 'smooth' });
    cur.classList.add('flash'); return; }
  const m = g.querySelector('.b3msg'); if (m) m.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }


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
function hintBtn(n, max, last) { return `<button class="mbtn" onclick="${n.fn}()">${n.h < max ? '💡 Un indice' : '💡 ' + last}</button>`; }


