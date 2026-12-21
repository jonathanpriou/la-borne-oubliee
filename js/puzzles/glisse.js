// Glisser-déposer commun aux énigmes du chapitre 4, à la souris comme au doigt.
// Un toucher sans déplacement compte comme un « choix » (onTap) : on peut aussi toucher l'objet, puis l'endroit.
// À la dépose, on cherche sous le doigt l'élément [data-zone] le plus proche et on renvoie sa valeur
// avec la position relative du point dans cette zone (fx, fy entre 0 et 1).
export function glisse(e, { onDrop, onTap }) {
  if (e.button !== undefined && e.button > 0) return;
  const src = e.currentTarget;
  const r = src.getBoundingClientRect();
  const x0 = e.clientX, y0 = e.clientY;
  let ghost = null;
  e.preventDefault();
  const move = ev => {
    if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
    if (!ghost) {
      ghost = src.cloneNode(true);
      ghost.removeAttribute('id');
      Object.assign(ghost.style, {
        position: 'fixed', left: '0', top: '0', margin: '0', width: r.width + 'px', height: r.height + 'px',
        zIndex: '9999', pointerEvents: 'none', opacity: '0.92', boxShadow: '0 10px 22px rgba(0,0,0,0.55)'
      });
      document.body.appendChild(ghost);
      src.style.opacity = '0.35';
    }
    ghost.style.transform = `translate(${ev.clientX - r.width / 2}px, ${ev.clientY - r.height / 2}px) scale(1.06)`;
  };
  const end = ev => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    src.style.opacity = '';
    if (!ghost) { if (ev.type === 'pointerup' && onTap) onTap(); return; }
    ghost.remove();
    if (ev.type !== 'pointerup') return;
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    const z = under && under.closest('[data-zone]');
    if (!z) return;
    const zr = z.getBoundingClientRect();
    onDrop(z.getAttribute('data-zone'), (ev.clientX - zr.left) / zr.width, (ev.clientY - zr.top) / zr.height);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}

// Position relative d'un toucher dans l'élément touché (pour « toucher l'objet, puis l'endroit »).
export function point(e) {
  const r = e.currentTarget.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
}
