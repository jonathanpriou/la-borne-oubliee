// Géométrie de l'énigme de la déviation (chapitre 6, étape 2), partagée par la version classique et la version immersive.
// Coordonnées dans l'image du plan (E6-2-PLAN.jpg, 1248 x 832).
export const W = 1248, H = 832;
export const A = [258, 415], B = [990, 415], BORNE = [623, 415], R_BORNE = 75;  // 75 unités = 15 m sur le plan
export const HILL = { cx: 450, cy: 195, rx: 185, ry: 120 };                       // courbes serrées : pente forte
export const CIM = [[657, 570], [848, 500], [912, 640], [722, 715]];               // mur du cimetière
export const R_MIN = 150;                                                          // rayon du gabarit

// Courbe de Catmull-Rom centripète passant par le départ, les jalons (triés de gauche à droite) et l'arrivée.
export function curve(jalons) {
  const P = [A].concat(jalons.slice().sort((a, b) => a[0] - b[0]), [B]);
  const pts = [P[0]];
  const ext = [[2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]]].concat(P, [[2 * P[P.length - 1][0] - P[P.length - 2][0], 2 * P[P.length - 1][1] - P[P.length - 2][1]]]);
  const tj = (ti, a, b) => ti + Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, 0.5);
  for (let i = 1; i < ext.length - 2; i++) {
    const [p0, p1, p2, p3] = [ext[i - 1], ext[i], ext[i + 1], ext[i + 2]];
    const t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
    for (let k = 1; k <= 30; k++) {
      const t = t1 + (t2 - t1) * k / 30;
      const L = (a, b, ta, tb) => [0, 1].map(c => (tb - t) / (tb - ta) * a[c] + (t - ta) / (tb - ta) * b[c]);
      const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
      pts.push(L(B1, B2, t1, t2));
    }
  }
  return pts;
}

function inPoly(p, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

// Règles : renvoie, pour chaque règle, les indices des points fautifs.
export function judge(pts) {
  const bad = { virage: [], pente: [], cimetiere: [], borne: [] };
  pts.forEach((p, i) => {
    if (((p[0] - HILL.cx) / HILL.rx) ** 2 + ((p[1] - HILL.cy) / HILL.ry) ** 2 < 1) bad.pente.push(i);
    if (inPoly(p, CIM)) bad.cimetiere.push(i);
    if (Math.hypot(p[0] - BORNE[0], p[1] - BORNE[1]) < R_BORNE) bad.borne.push(i);
    if (i >= 3 && i < pts.length - 3) {
      const a = pts[i - 3], c = pts[i + 3];
      const ab = Math.hypot(p[0] - a[0], p[1] - a[1]), bc = Math.hypot(c[0] - p[0], c[1] - p[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]);
      const area2 = Math.abs((p[0] - a[0]) * (c[1] - a[1]) - (p[1] - a[1]) * (c[0] - a[0]));
      const R = area2 < 1e-6 ? Infinity : ab * bc * ca / (2 * area2);
      if (R < R_MIN) bad.virage.push(i);
    }
  });
  return bad;
}
export const SOLUTION = [[420, 470], [623, 505], [820, 465]];
