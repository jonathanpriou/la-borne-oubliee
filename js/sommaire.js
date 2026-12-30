// Sommaire du chapitre, ouvert depuis le carnet : relire une planche ou une énigme déjà atteinte.
// Les écrans à venir restent grisés et sans titre. Relire ne fait pas reculer le point de reprise (voir app.js).
import { FLOW, FLOW2, FLOW3, FLOW4, FLOW5, FLOW6, orderOf } from './state.js';

const ENTRY = { comic: 1, puzzle: 1, save: 1 };

function label(def) {
  const t = def.title.replace(/^Chapitre [23456] · /, '');
  if (def.kind === 'save') return [ 'Sauvegarde', def.ch === 2 || def.ch === 6 ? 'Fin de la journée' : def.ch === 3 || def.ch === 4 || def.ch === 5 ? 'Fin de la matinée' : 'Fin de l\'étape' ];
  const [a, b = ''] = t.split(' — ');
  const name = a.replace(/^Étape/, 'Énigme');
  return [ name, b.charAt(0).toUpperCase() + b.slice(1) ];
}

function el(tag, style, text) {
  const e = document.createElement(tag);
  if (style) e.setAttribute('style', style);
  if (text != null) e.textContent = text;
  return e;
}

export function openSommaire(app, ch, opener) {
  const st = app.states[ch];
  const flow = (ch === 6 ? FLOW6 : ch === 5 ? FLOW5 : ch === 4 ? FLOW4 : ch === 3 ? FLOW3 : ch === 2 ? FLOW2 : FLOW).filter(d => ENTRY[d.kind]);
  const far = st.startedAt ? orderOf(st.screen) : -1;
  const last = flow[flow.length - 1];
  const finished = far > orderOf(last.id) || (far === orderOf(last.id) && (st.screen === 'carnet' || st.screen === 'c2-carnet' || st.screen === 'c3-carnet' || st.screen === 'c4-carnet' || st.screen === 'c5-carnet' || st.screen === 'c6-carnet'));

  const veil = el('div', 'position: absolute; inset: 0; z-index: 50; background: rgba(10,6,2,0.6); display: flex; align-items: center; justify-content: center');
  const box = el('div', 'width: 640px; box-sizing: border-box; padding: 22px 28px 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); color: #2A1A0E');
  box.className = 'report';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'som-title');
  const head = el('div', 'display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px');
  const h = el('h2', "margin: 0; font-family: 'Chiffres', 'IM Fell English SC', serif; font-weight: 400; font-size: 26px", 'Sommaire · Chapitre ' + ch);
  h.id = 'som-title';
  const close = el('button', "min-height: 44px; padding: 0 14px; background: transparent; border: 1px solid #7A6444; color: #2A1A0E; font-family: 'Libre Baskerville', serif; font-size: 14px; cursor: pointer", 'Fermer ✕');
  close.type = 'button';
  head.append(h, close);
  box.append(head, el('p', "margin: 0 0 8px; font-family: 'Libre Baskerville', serif; font-style: italic; font-size: 13px; color: #5A4428", 'Relire une planche ne fait pas perdre ta progression.'));

  const ol = el('ol', 'list-style: none; margin: 0; padding: 0; max-height: 660px; overflow-y: auto');
  flow.forEach(def => {
    const k = orderOf(def.id);
    const state = finished || k < far ? 'done' : k === far ? 'here' : 'lock';
    const [a, b] = label(def);
    const li = el('li');
    const row = el(state === 'lock' ? 'div' : 'button',
      'display: flex; align-items: center; gap: 12px; width: 100%; ' + (flow.length > 16 ? 'height: 34px; line-height: 1.1;' : 'min-height: 40px;') + ' box-sizing: border-box; padding: 0 10px; border: none; border-bottom: 1px dashed #B9A27A; text-align: left; font: inherit; '
      + (state === 'lock' ? 'color: #9A8664; background: transparent' : 'cursor: pointer; color: ' + (state === 'here' ? '#8E2A21; background: rgba(142,42,33,0.08)' : '#2A1A0E; background: transparent')));
    if (state !== 'lock') { row.type = 'button'; row.addEventListener('click', () => { veil.remove(); app.go(def.id); }); }
    row.appendChild(state === 'done'
      ? el('span', "width: 22px; height: 22px; flex-shrink: 0; box-sizing: border-box; border-radius: 45% 55% 50% 50%; background: #8E2A21; border: 1.5px solid #5A1812; color: #F1E0C8; font-size: 13px; display: flex; align-items: center; justify-content: center", '✓')
      : el('span', 'width: 22px; height: 22px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; border: ' + (state === 'here' ? '2px solid #8E2A21' : '1.2px dashed #7A6444')));
    row.appendChild(el('span', "width: 108px; flex-shrink: 0; font-family: 'Chiffres', 'IM Fell English SC', serif; font-size: 17px", a));
    row.appendChild(el('span', "font-family: 'Kalam', cursive; font-size: 16px", state === 'lock' ? '???' : b));
    if (state === 'done') row.appendChild(el('span', "margin-left: auto; font-family: 'Libre Baskerville', serif; font-size: 13px; color: #22385A; text-decoration: underline", 'Relire'));
    if (state === 'here') row.appendChild(el('span', "margin-left: auto; font-family: 'Kalam', cursive; font-size: 15px", 'tu en es là →'));
    if (state === 'lock') row.setAttribute('aria-label', a + ' : pas encore atteinte');
    li.appendChild(row); ol.appendChild(li);
  });
  box.appendChild(ol);
  veil.appendChild(box);

  const shut = () => { veil.remove(); if (opener) opener.focus(); };
  close.addEventListener('click', shut);
  veil.addEventListener('click', e => { if (e.target === veil) shut(); });
  veil.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  (document.getElementById('stage') || document.body).appendChild(veil);
  close.focus();
}
