// Géométrie de l'énigme de la déviation (chapitre 6, étape 2), partagée par la version classique et la version immersive.
// Coordonnées dans l'image du plan (E6-2-PLAN.jpg, 1248 x 832).
export const W = 1248, H = 832;
export const A = [258, 418], B = [990, 418], BORNE = [623, 418], R_BORNE = 125;  // 125 unités = 20 m sur le plan
// courbes de niveau de la colline (contour extérieur) : on ne coupe aucune courbe
export const HILL = [[262, 230], [290, 299], [320, 309], [350, 311], [380, 327], [410, 343], [440, 346], [470, 337], [500, 320], [530, 294], [560, 270], [600, 265], [650, 258], [700, 220], [710, 150], [660, 80], [560, 45], [440, 40], [330, 80], [270, 150]];
export const CIM = [[955, 126], [1011, 65], [1105, 110], [1050, 178]];               // mur du cimetière
// rive nord de la rivière (y en fonction de x) : au-delà, il faudrait un pont
const BANK = [[0, 508], [104, 506], [156, 502], [208, 507], [260, 490], [312, 478], [364, 479], [416, 508], [468, 527], [520, 532], [572, 548], [624, 554], [676, 527], [728, 518], [780, 495], [832, 483], [884, 489], [936, 500], [988, 519], [1040, 531], [1092, 535], [1144, 527], [1196, 524], [1248, 524]];
export function bank(x) {
  for (let i = 1; i < BANK.length; i++) if (x <= BANK[i][0]) { const [x0, y0] = BANK[i - 1], [x1, y1] = BANK[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  return 524;
}
export const R_MIN = 115;                                                          // rayon du gabarit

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
  const bad = { virage: [], pente: [], cimetiere: [], borne: [], riviere: [] };
  pts.forEach((p, i) => {
    if (inPoly(p, HILL)) bad.pente.push(i);
    if (p[1] > bank(p[0])) bad.riviere.push(i);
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
export const SOLUTION = [[399, 384], [640, 277], [867, 358]];
