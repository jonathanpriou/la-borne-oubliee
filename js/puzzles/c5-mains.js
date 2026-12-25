// Chapitre 5 — les six écritures des tessons (classique et immersif).
// Chaque main a des traits très visibles, qu'un enfant de 9 à 12 ans peut repérer et nommer.
// Les trois mains du panier : A (lettres penchées, Σ en zigzag), B (grandes lettres, Π à chapeau),
// C (petites lettres avec un point au bout de chaque trait). Les trois votants honnêtes ont chacun
// une écriture à part : H1 peinte, H2 en escalier, H3 sur trois lignes avec un Σ retourné. C écrit sur une ligne en arc.

export const HANDS = {
  A:  { penche: true,  taille: 'moyennes', sigma: 'zigzag',   pi: 'simple',  points: false, encre: 'gravé', ligne: 'droite' },
  B:  { penche: false, taille: 'grandes',  sigma: 'quatre',   pi: 'chapeau', points: false, encre: 'gravé', ligne: 'droite' },
  C:  { penche: false, taille: 'petites',  sigma: 'quatre',   pi: 'simple',  points: true,  encre: 'gravé', ligne: 'arc' },
  H1: { penche: false, taille: 'moyennes', sigma: 'quatre',   pi: 'simple',  points: false, encre: 'peint', ligne: 'droite' },
  H2: { penche: false, taille: 'moyennes', sigma: 'quatre',   pi: 'simple',  points: false, encre: 'gravé', ligne: 'escalier' },
  H3: { penche: false, taille: 'moyennes', sigma: 'retourné', pi: 'simple',  points: false, encre: 'gravé', ligne: 'colonne' }
};

const SIZE = { petites: { w: 7, h: 11, g: 1.6, sw: 1.9 }, moyennes: { w: 9.5, h: 15, g: 3, sw: 2.4 }, grandes: { w: 12.5, h: 19, g: 1.8, sw: 4.6 } };
const LIGNE_TXT = { droite: 'deux lignes bien alignées', arc: 'une seule ligne en arc de cercle', escalier: 'lettres qui montent en escalier', colonne: 'trois petites lignes' };
const SIGMA_TXT = { zigzag: 'Σ en zigzag', quatre: 'Σ ordinaire', 'retourné': 'Σ retourné' };

// Les traits, dans l'ordre où on les compare
export function traits(h) {
  const H = HANDS[h];
  return [
    ['penche', H.penche ? 'lettres penchées' : 'lettres droites'],
    ['taille', H.taille === 'moyennes' ? 'lettres moyennes' : H.taille === 'grandes' ? 'grandes lettres' : 'petites lettres'],
    ['sigma', SIGMA_TXT[H.sigma]],
    ['pi', H.pi === 'chapeau' ? 'Π avec un chapeau qui dépasse' : 'Π ordinaire'],
    ['points', H.points ? 'un point au bout de chaque trait' : 'pas de points au bout des traits'],
    ['encre', H.encre === 'peint' ? 'nom peint au pinceau' : 'nom gravé'],
    ['ligne', LIGNE_TXT[H.ligne]]
  ];
}
// Ce qui se voit d'abord sur un tesson (pour la loupe et les lecteurs d'écran)
export function describe(h) {
  const t = traits(h), H = HANDS[h], out = [];
  if (H.encre === 'peint') out.push('nom peint au pinceau');
  if (H.ligne !== 'droite') out.push(LIGNE_TXT[H.ligne]);
  out.push(t[0][1], t[1][1], t[2][1]);
  if (H.pi === 'chapeau') out.push(t[3][1]);
  if (H.points) out.push(t[4][1]);
  return out.join(', ');
}
// Différences visibles entre deux tessons ; la lettre à entourer à la loupe, s'il y en a une
export function compare(a, b) {
  const ta = traits(a), tb = traits(b), d = [];
  ta.forEach(([k, v], i) => { if (v !== tb[i][1]) d.push([k, v, tb[i][1]]); });
  const ring = d.some(x => x[0] === 'sigma') ? 'sigma' : d.some(x => x[0] === 'pi') ? 'pi' : null;
  return { diffs: d, ring };
}
export function compareText(a, b) {
  const { diffs } = compare(a, b);
  if (!diffs.length) return 'Mêmes traits, même forme de lettres : sans doute la même main.';
  return 'Ce qui change : ' + diffs.slice(0, 2).map(([, x, y]) => x + ' contre ' + y).join(' ; ') + '.';
}

function rnd(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280 - 0.5; }; }

// Mise en page : position (x, y du coin) et rotation de chaque lettre (repère 100 × 100 sur l'éclat)
function layout(h) {
  const H = HANDS[h], S = SIZE[H.taille], word = ['Π', 'Ε', 'Ρ', 'Ι', 'Κ', 'Λ', 'Ε', 'Σ'], out = [];
  if (H.ligne === 'arc') {
    const R = 34, cx = 50, cy = 82;
    word.forEach((c, i) => { const a = (-62 + i * (124 / 7)) * Math.PI / 180;
      out.push({ c, i, x: cx + R * Math.sin(a) - S.w / 2, y: cy - R * Math.cos(a) - S.h / 2, rot: a }); });
  } else if (H.ligne === 'escalier') {
    word.forEach((c, i) => out.push({ c, i, x: 18 + i * 8.2, y: 66 - i * 5.2 - S.h / 2, rot: 0 }));
  } else if (H.ligne === 'colonne') {
    const rows = [['Π', 'Ε', 'Ρ'], ['Ι', 'Κ', 'Λ'], ['Ε', 'Σ']], top = 50 - (3 * S.h + 8) / 2;
    let i = 0; rows.forEach((row, r) => row.forEach((c, k) => out.push({ c, i: i++, x: 50 - (row.length * S.w + (row.length - 1) * S.g) / 2 + k * (S.w + S.g), y: top + r * (S.h + 4), rot: 0 })));
  } else {
    const lw = 4 * S.w + 3 * S.g, gap = H.taille === 'grandes' ? 4 : 5, top = 50 - (2 * S.h + gap) / 2;
    word.forEach((c, i) => out.push({ c, i, x: 50 - lw / 2 + (i % 4) * (S.w + S.g), y: top + Math.floor(i / 4) * (S.h + gap), rot: 0 }));
  }
  return { S, out };
}
// Centre de la lettre à entourer
export function spot(h, which) {
  const { S, out } = layout(h), L = which === 'sigma' ? out[7] : out[0];
  const k = HANDS[h].penche ? 0.3 * S.h / 2 : 0;
  return { x: L.x + S.w / 2 + k, y: L.y + S.h / 2, rx: S.w * 0.85, ry: S.h * 0.75 };
}

// Tracé des lettres ; renvoie le chemin et les bouts des traits
function draw(h, seed) {
  const H = HANDS[h], { S, out } = layout(h), j = rnd(seed), J = k => +(j() * k).toFixed(2);
  let d = ''; const ends = [];
  for (const L of out) {
    const X = L.x + J(0.6), Y = L.y + J(0.6);
    const cs = Math.cos(L.rot), sn = Math.sin(L.rot), mx = X + S.w / 2, my = Y + S.h / 2;
    const P = (u, v) => { const px = X + u * S.w + (H.penche ? (1 - v) * 0.3 * S.h : 0) - mx, py = Y + v * S.h - my;
      return [mx + px * cs - py * sn, my + px * sn + py * cs]; };
    const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    const strokes = [];
    const st = (...pts) => strokes.push(pts.map(p => P(p[0], p[1])));
    switch (L.c) {
      case 'Π': if (H.pi === 'chapeau') { st([-0.3, 0], [1.3, 0]); st([0, 0], [0, 1]); st([1, 0], [1, 1]); } else { st([0, 1], [0, 0], [1, 0], [1, 1]); } break;
      case 'Ε': st([1, 0], [0, 0], [0, 1], [1, 1]); st([0, 0.5], [0.75, 0.5]); break;
      case 'Ρ': st([0, 1], [0, 0], [0.6, 0], [0.95, 0.13], [0.95, 0.38], [0.6, 0.52], [0, 0.52]); break;
      case 'Ι': st([0.5, 0], [0.5, 1]); break;
      case 'Κ': st([0.1, 0], [0.1, 1]); st([0.95, 0], [0.1, 0.52], [0.95, 1]); break;
      case 'Λ': st([0, 1], [0.5, 0], [1, 1]); break;
      case 'Σ':
        if (H.sigma === 'zigzag') st([0, 0], [1, 0.33], [0, 0.66], [1, 1]);
        else if (H.sigma === 'retourné') st([0, 0], [1, 0], [0.4, 0.5], [1, 1], [0, 1]);
        else st([1, 0], [0, 0], [0.6, 0.5], [0, 1], [1, 1]);
        break;
    }
    for (const s of strokes) { d += 'M' + s.map(f).join(' L') + ' '; ends.push(s[0], s[s.length - 1]); }
  }
  return { d, ends, sw: S.sw };
}

// Image SVG (data URI) des lettres d'un tesson ; dark : éclat noir verni ; ring : lettre à entourer
export function uri(h, seed, dark, ring) {
  const H = HANDS[h], { d, ends, sw } = draw(h, seed);
  const col = H.encre === 'peint' ? (dark ? '#E0683A' : '#7A2412') : dark ? '#F2D2A6' : '#2E1A0C';
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${d}" fill="none" stroke="${col}" stroke-width="${H.encre === 'peint' ? sw + 0.8 : sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (H.points) svg += ends.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(sw * 0.8).toFixed(1)}" fill="${col}"/>`).join('');
  if (ring) { const p = spot(h, ring); svg += `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${p.rx.toFixed(1)}" ry="${p.ry.toFixed(1)}" fill="none" stroke="#C0261A" stroke-width="2.2"/>`; }
  return 'data:image/svg+xml,' + encodeURIComponent(svg + '</svg>').replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
}
