// Génération du monde et collisions. Même graine = même monde, côté serveur comme côté client.
(function (V) {
  const T = V.T, N = 256;
  V.N = N;
  // Cases
  const C = V.C = { MER: 0, EAU: 1, SABLE: 2, PRE: 3, FORET: 4, CHEMIN: 5, FALAISE: 6, ROCHE: 7, MARAIS: 8, PONT: 9, DALLE: 10, MUR: 11, FOSSE: 12, PLACE: 13, ROC: 14, GROTTE: 15, LAVE: 16, ROUTE: 17 };
  // Objets naturels
  const O = V.O = { RIEN: 0, ARBRE: 1, SAPIN: 2, ROCHER: 3, FILON: 4, BUISSON: 5, HERBE: 6, POT: 7, TORCHE: 8, COFFRE_ARC: 9, COFFRE_CLE: 10, OEIL: 11, GRILLE: 12, PORTE: 13, SORTIE: 14, CRYPTE: 15, CHARBON: 16, OR: 17, DIAMANT: 18, TROU: 19 };
  const casesDures = new Set([C.MER, C.EAU, C.FALAISE, C.MUR, C.FOSSE, C.ROC]);
  const casesVol = new Set([C.FALAISE, C.MUR, C.ROC]);
  const objDurs = new Set([O.ARBRE, O.SAPIN, O.ROCHER, O.FILON, O.BUISSON, O.POT, O.TORCHE, O.COFFRE_ARC, O.COFFRE_CLE, O.OEIL, O.CHARBON, O.OR, O.DIAMANT]);
  V.MINERAIS = new Set([O.FILON, O.CHARBON, O.OR, O.DIAMANT]);
  V.RECOLTE = { 1: ['bois', 'bucheron', 4], 2: ['bois', 'bucheron', 5], 3: ['pierre', 'mineur', 4], 4: ['minerai', 'mineur', 6], 5: ['vivres', 'cueilleur', 1], 6: ['herbe', 'cueilleur', 1], 16: ['charbon', 'mineur', 4], 17: ['or', 'mineur', 7, 2], 18: ['diamant', 'mineur', 10, 2] };

  V.CITE = { x: 128, y: 150 };
  V.PNJ = [
    { id: 'maelle', nom: 'Maëlle', x: 130.5, y: 152.6, look: 3 },
    { id: 'ysolde', nom: 'Ysolde la marchande', x: 137.5, y: 149.6, look: 4 },
    { id: 'osric', nom: 'Osric l’ermite', x: 62.5, y: 141.5, look: 5 },
  ];

  V.rng = function (a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hash = V.hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  function bruit(x, y, s) {
    const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return (hash(X, Y, s) * (1 - u) + hash(X + 1, Y, s) * u) * (1 - v) + (hash(X, Y + 1, s) * (1 - u) + hash(X + 1, Y + 1, s) * u) * v;
  }
  V.bruit = bruit;
  const fbm = (x, y, s) => bruit(x, y, s) * .55 + bruit(x * 2.1, y * 2.1, s + 1) * .28 + bruit(x * 4.3, y * 4.3, s + 2) * .17;

  function surface(seed) {
    const cases = new Uint8Array(N * N), obj = new Uint8Array(N * N), i = (x, y) => y * N + x;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x / N * 2 - 1, dy = y / N * 2 - 1;
      const bord = Math.pow(Math.max(Math.abs(dx), Math.abs(dy)) * .6 + Math.hypot(dx, dy) * .4, 4);
      const e = fbm(x / 34, y / 34, seed) - bord * .75;
      const mont = fbm(x / 22, y / 22, seed + 10) + Math.max(0, (105 - y) / 420);
      const bois = fbm(x / 17, y / 17, seed + 20) + (x - 128) / 1300;
      const hum = fbm(x / 26, y / 26, seed + 30) + (128 - x) / 700;
      let c = C.PRE;
      if (e < .2) c = C.MER; else if (e < .245) c = C.EAU; else if (e < .29) c = C.SABLE;
      else if (mont > .69) c = C.FALAISE; else if (mont > .6) c = C.ROCHE;
      else if (fbm(x / 13, y / 13, seed + 40) < .285) c = C.EAU;
      else if (hum > .64) c = C.MARAIS; else if (bois > .53) c = C.FORET;
      cases[i(x, y)] = c;
      const r = hash(x, y, seed + 50);
      let o = 0;
      if (c === C.PRE) o = r < .035 ? O.ARBRE : r < .043 ? O.BUISSON : r < .05 ? O.ROCHER : r < .055 ? O.HERBE : 0;
      else if (c === C.FORET) o = r < .2 ? (y < 110 ? O.SAPIN : O.ARBRE) : r < .23 ? O.BUISSON : r < .25 ? O.HERBE : 0;
      else if (c === C.ROCHE) o = r < .1 ? O.ROCHER : r < .16 ? O.FILON : r < .19 ? O.SAPIN : 0;
      else if (c === C.MARAIS) o = r < .05 ? O.ARBRE : r < .12 ? O.HERBE : 0;
      obj[i(x, y)] = o;
    }
    const disque = (cx, cy, r, f) => { for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { const d = Math.hypot(x - cx, y - cy); if (d <= r) f(x, y, d); } };
    // Lieux fixes
    const { x: vx, y: vy } = V.CITE;
    disque(vx, vy, 17, (x, y, d) => { const k = i(x, y); if (d < 14 || cases[k] !== C.PRE && cases[k] !== C.FORET) cases[k] = C.PRE; if (d < 14) obj[k] = 0; });
    disque(vx + 15, vy + 9, 4.4, (x, y) => { cases[i(x, y)] = C.EAU; obj[i(x, y)] = 0; });
    const lieux = [[128, 70], [62, 143], [200, 150], [128, 214]];
    for (const [x, y] of lieux) disque(x, y, 5, (a, b) => { cases[i(a, b)] = y === 70 ? C.ROCHE : C.PRE; obj[i(a, b)] = 0; });
    // Chemins : ils garantissent l'accès aux lieux, avec des ponts sur l'eau
    lieux.forEach(([bx, by], n) => {
      const L = Math.hypot(bx - vx, by - vy);
      for (let s = 0; s <= L; s += .4) {
        const t = s / L, w = Math.sin(t * Math.PI) * (bruit(s / 14, n * 9, seed + 60) - .5) * 26;
        const px = vx + (bx - vx) * t - (by - vy) / L * w, py = vy + (by - vy) * t + (bx - vx) / L * w;
        disque(px, py, 1.3, (x, y) => { const k = i(x, y), c = cases[k]; cases[k] = c <= C.EAU || c === C.PONT ? C.PONT : C.CHEMIN; obj[k] = 0; });
      }
    });
    disque(vx + .5, vy + 1.5, 4.6, (x, y) => { cases[i(x, y)] = C.PLACE; });
    // Entrée de la crypte, adossée à la falaise
    for (let x = 123; x <= 133; x++) for (let y = 64; y <= 67; y++) { cases[i(x, y)] = C.FALAISE; obj[i(x, y)] = 0; }
    cases[i(128, 67)] = C.ROCHE; obj[i(128, 67)] = O.CRYPTE;
    return { w: N, h: N, cases, obj };
  }

  // Entrées naturelles du monde souterrain : une près de la cité, les autres au hasard des montagnes
  function entrees(s, seed) {
    const l = [[108, 143]];
    for (let gy = 1; gy < 8; gy++) for (let gx = 1; gx < 8; gx++) {
      const x = gx * 32 + Math.floor(hash(gx, gy, seed + 70) * 20) - 10, y = gy * 32 + Math.floor(hash(gx, gy, seed + 71) * 20) - 10, c = s.cases[y * N + x];
      if ((c === C.ROCHE || c === C.PRE) && Math.hypot(x - V.CITE.x, y - V.CITE.y) > 24 && Math.hypot(x - 128, y - 66) > 12) l.push([x, y]);
    }
    return l;
  }
  function souterrain(surf, seed) {
    const cases = new Uint8Array(N * N).fill(C.ROC), obj = new Uint8Array(N * N);
    for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) {
      const k = y * N + x, loin = Math.hypot(x - V.CITE.x, y - V.CITE.y), a = fbm(x / 15, y / 15, seed + 80), b = fbm(x / 21, y / 21, seed + 90), r = hash(x, y, seed + 95);
      if (Math.abs(a - .5) < .032 || b < .33) cases[k] = loin > 26 && fbm(x / 9, y / 9, seed + 100) < .34 ? C.LAVE : C.GROTTE;
      else { const o = r < .035 ? O.CHARBON : r < .068 ? O.FILON : r < .077 ? O.OR : r < .08 + Math.min(.007, loin / 9000) && loin > 22 ? O.DIAMANT : 0; if (o) { obj[k] = o; cases[k] = C.GROTTE; } }
    }
    for (const [x, y] of entrees(surf, seed)) {
      for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (a * a + b * b < 11) {
        const k = (y + b) * N + x + a; cases[k] = C.GROTTE; obj[k] = 0;
        if (a * a + b * b < 5) { surf.cases[k] = C.ROCHE; surf.obj[k] = 0; }
      }
      obj[y * N + x] = surf.obj[y * N + x] = O.TROU;
    }
    return { w: N, h: N, cases, obj };
  }

  // Crypte : salles de 11 x 9 reliées par des couloirs
  function crypte() {
    const w = 46, h = 40, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => y * w + x;
    const S = V.SALLES = {};
    const salle = (nom, gx, gy) => {
      const x = 2 + gx * 14, y = 2 + gy * 12; S[nom] = { x, y, cx: x + 5, cy: y + 4 };
      for (let b = 0; b < 9; b++) for (let a = 0; a < 11; a++) cases[i(x + a, y + b)] = C.DALLE;
      for (const [a, b] of [[0, 0], [10, 0], [0, 8], [10, 8]]) obj[i(x + a, y + b)] = O.TORCHE;
    };
    salle('entree', 1, 2); salle('centre', 1, 1); salle('arc', 2, 1); salle('cle', 0, 1); salle('gardien', 1, 0);
    const c = S.centre;
    for (let k = 0; k < 3; k++) {
      cases[i(c.x + 5, c.y + 9 + k)] = C.DALLE; cases[i(c.x + 5, c.y - 1 - k)] = C.DALLE;
      cases[i(c.x + 11 + k, c.cy)] = C.DALLE; cases[i(c.x - 1 - k, c.cy)] = C.DALLE;
    }
    obj[i(c.x - 1, c.cy)] = O.GRILLE; obj[i(c.x + 5, c.y - 1)] = O.PORTE;
    const e = S.entree; cases[i(e.cx, e.y + 9)] = C.DALLE; obj[i(e.cx, e.y + 9)] = O.SORTIE;
    // L'œil, entouré d'un fossé : il faut une flèche
    for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) cases[i(c.x + 6 + a, c.y + b - 1)] = C.FOSSE;
    cases[i(c.x + 8, c.y + 1)] = C.DALLE; obj[i(c.x + 8, c.y + 1)] = O.OEIL; obj[i(c.x + 10, c.y)] = 0;
    obj[i(S.arc.cx, S.arc.cy)] = O.COFFRE_ARC; obj[i(S.cle.cx, S.cle.cy)] = O.COFFRE_CLE;
    for (const [s, a, b] of [['entree', 1, 3], ['entree', 9, 3], ['entree', 1, 5], ['centre', 1, 7], ['centre', 9, 7], ['arc', 9, 2], ['arc', 9, 6], ['cle', 1, 2], ['cle', 1, 6]]) obj[i(S[s].x + a, S[s].y + b)] = O.POT;
    return { w, h, cases, obj };
  }

  class Espace {
    constructor(seed) {
      this.seed = seed; const s = surface(seed); this.cartes = [s, crypte(), souterrain(s, seed)];
      this.blocs = new Map(); this.sols = new Map(); this.orig = new Map();   // ce que les joueurs ont posé ou creusé
      this.coupes = new Set();     // objets récoltés ou cassés : carte * 1e6 + index
      this.occ = new Int32Array(N * N); this.bats = new Map();
      this.dursPnj = new Set(V.PNJ.map(p => Math.floor(p.y) * N + Math.floor(p.x)));
    }
    c(m, x, y) { const k = this.cartes[m]; return x < 0 || y < 0 || x >= k.w || y >= k.h ? (m ? C.MUR : C.MER) : k.cases[y * k.w + x]; }
    cle(m, x, y) { return m * 1e6 + y * this.cartes[m].w + x; }
    o(m, x, y) { const k = this.cartes[m]; if (x < 0 || y < 0 || x >= k.w || y >= k.h) return 0; const j = y * k.w + x; return this.coupes.has(m * 1e6 + j) ? 0 : k.obj[j]; }
    bloc(m, x, y) { return m === 1 ? 0 : this.blocs.get(m * 1e6 + y * N + x) || 0; }
    sol(cle, v) { const m = Math.floor(cle / 1e6), i = cle - m * 1e6, k = this.cartes[m].cases; if (!this.orig.has(cle)) this.orig.set(cle, k[i]); k[i] = v; if (v === this.orig.get(cle)) this.sols.delete(cle); else this.sols.set(cle, v); }
    passage(m, x, y) { return m !== 1 && (this.o(m, x, y) === O.TROU || this.bloc(m, x, y) === 9); }
    creusable(m, x, y) { const c = this.c(m, x, y); return x > 3 && y > 3 && x < N - 4 && y < N - 4 && (m === 2 && c === C.ROC || m === 0 && c === C.FALAISE && !(x > 119 && x < 137 && y > 59 && y < 71)); }
    // Peut-on poser le bloc b ici ? 0 : casser ce qui a été posé. Renvoie null si oui, sinon la raison.
    refusBloc(b, m, x, y) {
      const cle = m * 1e6 + y * N + x, c = this.c(m, x, y), o = this.o(m, x, y);
      if (m === 1) return 'Rien ne tient dans la crypte.'; if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return 'C’est le bout du monde.';
      if (!b) return this.blocs.has(cle) || this.sols.get(cle) === C.PONT || this.sols.get(cle) === C.ROUTE ? null : 'Rien à casser ici.';
      if (m === 0 && Math.hypot(x - V.CITE.x, y - V.CITE.y) < 19) return 'On ne bâtit pas dans la cité.';
      if (this.blocs.has(cle) || m === 0 && (this.bat(x, y) || this.dursPnj.has(y * N + x)) || o && o !== O.HERBE) return 'La place est prise.';
      if (V.BLOCS[b].sol === C.ROUTE && casesDures.has(c)) return 'Une route se pose sur la terre ferme.';
      if (V.BLOCS[b].sol) return c === C.FALAISE || c === C.ROC || c === C.PONT || c === C.ROUTE ? 'Pas de plancher ici.' : null;
      if (casesDures.has(c) || c === C.LAVE) return 'Pose d’abord un plancher.';
      if (V.BLOCS[b].puits && (m !== 0 || c === C.PONT)) return 'Un puits se creuse depuis la terre ferme.';
      return null;
    }
    poser(b) { this.bats.set(b.id, b); const d = V.BATIMENTS[b.t]; for (let y = 0; y < d.h; y++) for (let x = 0; x < d.l; x++) this.occ[(b.y + y) * N + b.x + x] = b.id; }
    oter(b) { this.bats.delete(b.id); const d = V.BATIMENTS[b.t]; for (let y = 0; y < d.h; y++) for (let x = 0; x < d.l; x++) this.occ[(b.y + y) * N + b.x + x] = 0; }
    bat(x, y) { return x < 0 || y < 0 || x >= N || y >= N ? null : this.bats.get(this.occ[y * N + x]) || null; }
    dur(m, x, y, drap, vol) {
      const c = this.c(m, x, y); if ((vol ? casesVol : casesDures).has(c)) return true;
      if (m === 0) { const j = y * N + x; if (!vol && (this.occ[j] || this.dursPnj.has(j))) return true; }
      if (m !== 1 && this.blocs.size) { const b = V.BLOCS[this.blocs.get(m * 1e6 + y * N + x)]; if (b && (b.porte && !drap || b.dur && !(vol && b.bas))) return true; }
      const o = this.o(m, x, y); if (!o) return false;
      if (o === O.GRILLE) return !(drap && drap.oeil);
      if (o === O.PORTE) return !(drap && drap.cle);
      return vol ? o !== O.HERBE && o !== O.POT && objDurs.has(o) : objDurs.has(o);
    }
    libre(m, px, py, drap, r = 5, vol) {
      const a = Math.floor((px - r) / T), b = Math.floor((px + r) / T), c = Math.floor((py - 4) / T), d = Math.floor((py + 3) / T);
      return !(this.dur(m, a, c, drap, vol) || this.dur(m, b, c, drap, vol) || this.dur(m, a, d, drap, vol) || this.dur(m, b, d, drap, vol));
    }
    // Déplace e axe par axe ; un joueur bute doucement contre les coins, comme dans les vieux Zelda
    bouger(e, dx, dy, drap, r = 5, glisse, vol) {
      let ok = true;
      if (dx) { if (this.libre(e.m, e.x + dx, e.y, drap, r, vol)) e.x += dx; else { ok = false; if (glisse && !dy) for (const s of [-1, 1]) if (this.libre(e.m, e.x + dx, e.y + s * 7, drap, r) && this.libre(e.m, e.x, e.y + s, drap, r)) { e.y += s * Math.min(1, Math.abs(dx)); break; } } }
      if (dy) { if (this.libre(e.m, e.x, e.y + dy, drap, r, vol)) e.y += dy; else { ok = false; if (glisse && !dx) for (const s of [-1, 1]) if (this.libre(e.m, e.x + s * 7, e.y + dy, drap, r) && this.libre(e.m, e.x + s, e.y, drap, r)) { e.x += s * Math.min(1, Math.abs(dy)); break; } } }
      return ok;
    }
    // Peut-on poser le bâtiment t ici ? Renvoie null si oui, sinon la raison.
    refus(t, x, y) {
      const d = V.BATIMENTS[t];
      for (let b = 0; b < d.h; b++) for (let a = 0; a < d.l; a++) {
        const c = this.c(0, x + a, y + b), o = this.o(0, x + a, y + b);
        if (casesDures.has(c) || c === C.PONT || c === C.PLACE || c === C.ROUTE) return 'Le terrain ne convient pas.';
        if (this.bat(x + a, y + b) || this.bloc(0, x + a, y + b) || this.dursPnj.has((y + b) * N + x + a)) return 'La place est déjà prise.';
        if (o && o !== O.HERBE) return 'Dégage d’abord les arbres et les rochers.';
      }
      return null;
    }
  }
  V.Espace = Espace;
})(globalThis.V = globalThis.V || {});
