// Moteur de rendu léger : il reprend tels quels les écrans d'énigme de la maquette
// (gabarit HTML avec {{trous}}, <sc-if>, <sc-for> et une classe Component).
// À chaque changement d'état, le nouvel écran est comparé à l'ancien et seuls les écarts
// sont appliqués : un champ en cours de saisie ou une règle qu'on fait glisser ne sont pas recréés.

export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) {
    this.state = Object.assign({}, this.state, typeof patch === 'function' ? patch(this.state) : patch);
    if (this._render) this._render();
  }
  forceUpdate() { if (this._render) this._render(); }
}

const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;

function lookup(path, scope) {
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (path === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
  if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
  const parts = path.split('.');
  let v = scope[parts[0]];
  for (let i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
  return v;
}

function interpolate(text, scope) {
  return text.replace(HOLE, (_, p) => { const v = lookup(p, scope); return v == null ? '' : String(v); });
}

// Construit l'arbre rendu à partir du gabarit (nœuds du <template>) et d'une portée de valeurs.
function build(node, scope, out) {
  if (node.nodeType === 3) {
    out.push(document.createTextNode(node.nodeValue.includes('{{') ? interpolate(node.nodeValue, scope) : node.nodeValue));
    return;
  }
  if (node.nodeType !== 1) return;
  const tag = node.localName;
  if (tag === 'sc-if') {
    const m = (node.getAttribute('value') || '').match(WHOLE);
    if (m && lookup(m[1], scope)) node.childNodes.forEach(c => build(c, scope, out));
    return;
  }
  if (tag === 'sc-for') {
    const m = (node.getAttribute('list') || '').match(WHOLE);
    const list = (m && lookup(m[1], scope)) || [];
    const as = node.getAttribute('as') || 'item';
    list.forEach((item, i) => {
      const s = Object.assign(Object.create(scope), { [as]: item, $index: i });
      node.childNodes.forEach(c => build(c, s, out));
    });
    return;
  }
  // Sous-arbre sans aucun trou (gros dessins SVG) : copié une fois, jamais recomparé.
  if (node._static === undefined) node._static = !node.outerHTML.includes('{{') && !node.querySelector('sc-if, sc-for');
  if (node._static) { const c = document.importNode(node, true); c._src = node; out.push(c); return; }
  const el = node.namespaceURI === 'http://www.w3.org/2000/svg'
    ? document.createElementNS(node.namespaceURI, node.localName)
    : document.createElement(node.localName);
  el._on = {};
  for (const a of node.attributes) {
    const name = a.name;
    if (name.startsWith('hint-')) continue;
    const m = a.value.match(WHOLE);
    if (name.startsWith('on') && m) {
      const fn = lookup(m[1], scope);
      if (typeof fn === 'function') el._on[name.slice(2).toLowerCase()] = fn;
      continue;
    }
    if (m) {
      const v = lookup(m[1], scope);
      if (v === false || v == null) continue;
      el.setAttribute(name, v === true ? '' : String(v));
    } else {
      el.setAttribute(name, a.value.includes('{{') ? interpolate(a.value, scope) : a.value);
    }
  }
  const kids = [];
  node.childNodes.forEach(c => build(c, scope, kids));
  kids.forEach(k => el.appendChild(k));
  out.push(el);
}

function bind(el) {
  if (!el._bound) el._bound = new Set();
  for (const type of Object.keys(el._on || {})) {
    if (!el._bound.has(type)) {
      el._bound.add(type);
      el.addEventListener(type, e => { const f = el._on && el._on[type]; if (f) f(e); });
    }
  }
}

// Applique le nouvel arbre sur l'ancien, en gardant les éléments existants quand c'est possible.
function morph(oldEl, newEl) {
  if (oldEl.nodeType !== newEl.nodeType || oldEl.nodeName !== newEl.nodeName) {
    oldEl.replaceWith(newEl); walkBind(newEl); return;
  }
  if (oldEl.nodeType === 3) { if (oldEl.nodeValue !== newEl.nodeValue) oldEl.nodeValue = newEl.nodeValue; return; }
  if (oldEl._src && oldEl._src === newEl._src) return;
  for (const a of [...oldEl.attributes]) if (!newEl.hasAttribute(a.name)) oldEl.removeAttribute(a.name);
  for (const a of newEl.attributes) {
    if (oldEl.getAttribute(a.name) !== a.value) oldEl.setAttribute(a.name, a.value);
  }
  if ('value' in oldEl && newEl.hasAttribute('value') && oldEl.value !== newEl.getAttribute('value')) oldEl.value = newEl.getAttribute('value');
  if (oldEl.localName === 'input' && oldEl.disabled !== newEl.hasAttribute('disabled')) oldEl.disabled = newEl.hasAttribute('disabled');
  oldEl._on = newEl._on; bind(oldEl);
  const a = [...oldEl.childNodes], b = [...newEl.childNodes];
  for (let i = 0; i < b.length; i++) {
    if (i < a.length) morph(a[i], b[i]);
    else { oldEl.appendChild(b[i]); walkBind(b[i]); }
  }
  for (let i = b.length; i < a.length; i++) a[i].remove();
}

function walkBind(el) {
  if (el.nodeType !== 1) return;
  bind(el);
  for (const c of el.children) walkBind(c);
}

// Monte un écran : gabarit (texte HTML), classe Component, conteneur.
export function mount(container, templateHtml, Component, onRender) {
  const tpl = document.createElement('template');
  tpl.innerHTML = templateHtml;
  const comp = new Component({});
  let current = null;
  comp._render = () => {
    const vals = comp.renderVals();
    const out = [];
    tpl.content.childNodes.forEach(n => build(n, vals, out));
    const root = out.find(n => n.nodeType === 1);
    if (!current) { container.innerHTML = ''; container.appendChild(root); walkBind(root); current = root; }
    else morph(current, root);
    if (onRender) onRender(comp);
  };
  comp._render();
  return comp;
}
