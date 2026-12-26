// Génération du monde et collisions. Même graine = même monde, côté serveur comme côté client.
(function (V) {
  const T = V.T, N = 256;
  V.N = N;
  // Cases
  const C = V.C = { MER: 0, EAU: 1, SABLE: 2, PRE: 3, FORET: 4, CHEMIN: 5, FALAISE: 6, ROCHE: 7, MARAIS: 8, PONT: 9, DALLE: 10, MUR: 11, FOSSE: 12, PLACE: 13, ROC: 14, GROTTE: 15, LAVE: 16, ROUTE: 17, NEIGE: 18, CENDRE: 19 };
  // Objets naturels
  const O = V.O = { RIEN: 0, ARBRE: 1, SAPIN: 2, ROCHER: 3, FILON: 4, BUISSON: 5, HERBE: 6, POT: 7, TORCHE: 8, COFFRE_ARC: 9, COFFRE_CLE: 10, OEIL: 11, GRILLE: 12, PORTE: 13, SORTIE: 14, CRYPTE: 15, CHARBON: 16, OR: 17, DIAMANT: 18, TROU: 19, PORTAIL: 20, BORNE: 21, CACTUS: 22, SAPINEIGE: 23, PALMIER: 24, TRESOR: 25, ARBREMORT: 26, PILIER: 27, LUEUR: 28, MONUMENT: 29, ANTRE: 30, COFFRE: 31, FISSURE: 32, LEVIER: 33, TABLETTE: 34 };
  const casesDures = new Set([C.MER, C.EAU, C.FALAISE, C.MUR, C.FOSSE, C.ROC]);
  const casesVol = new Set([C.FALAISE, C.MUR, C.ROC]);
  const objDurs = new Set([O.ARBRE, O.SAPIN, O.ROCHER, O.FILON, O.BUISSON, O.POT, O.TORCHE, O.COFFRE_ARC, O.COFFRE_CLE, O.OEIL, O.CHARBON, O.OR, O.DIAMANT, O.BORNE, O.CACTUS, O.SAPINEIGE, O.PALMIER, O.TRESOR, O.ARBREMORT, O.PILIER, O.MONUMENT, O.COFFRE, O.FISSURE, O.LEVIER, O.TABLETTE]);
  V.BOISES = new Set([O.ARBRE, O.SAPIN, O.SAPINEIGE, O.PALMIER, O.ARBREMORT]);
  V.MINERAIS = new Set([O.FILON, O.CHARBON, O.OR, O.DIAMANT]);
  V.RECOLTE = { 1: ['bois', 'bucheron', 4], 2: ['bois', 'bucheron', 5], 3: ['pierre', 'mineur', 4], 4: ['minerai', 'mineur', 6], 5: ['vivres', 'cueilleur', 1], 6: ['herbe', 'cueilleur', 1], 16: ['charbon', 'mineur', 4], 17: ['or', 'mineur', 7, 2], 18: ['diamant', 'mineur', 10, 2], 22: ['vivres', 'cueilleur', 2], 23: ['bois', 'bucheron', 5], 24: ['bois', 'bucheron', 4], 26: ['bois', 'bucheron', 3] };

  // Ce qui s'enlève tout seul quand on bâtit : la végétation et les rochers, jamais les filons
  V.DEGAGE = new Set(Object.keys(V.RECOLTE).map(Number).filter(o => !V.MINERAIS.has(o)));
  V.ZONE = 16;   // en cases autour du Foyer : tout ce qu'un village peut bâtir y tient, et rien n'y repousse
  V.dansZone = (v, x, y) => Math.hypot(x + .5 - v.x - 1.5, y + .5 - v.y - 1.5) < V.ZONE;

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

  // ---- Univers ----------------------------------------------------------
  // Une grille de cartes, chacune avec son sous-sol. La carte d'origine est au centre et garde ses numéros :
  // 0 la surface, 1 la crypte, 2 le sous-sol. Ailleurs, la surface est impaire et son sous-sol la suit.
  // Les donjons ont des numéros à partir de 1001.
  const R = V.RAYON = 10, U = R * 2 + 1;
  V.NB_CARTES = U * U;
  // Au-delà : 2001 et plus, le reflet d'ombre de quelques cartes ; puis l'intérieur des maisons, et les étages de la tour.
  V.sombre = m => m > 2000 && m < 3000; V.chez = m => m >= 1e8 && m < 1e9; V.tour = m => m >= 1e9;
  V.interieur = m => m === 1 || m > 1000 && !V.sombre(m);
  V.surf = m => m === 0 || m > 2 && m < 1000 && m % 2 === 1 || V.sombre(m);
  V.sous = m => m > 0 && m < 1000 && m % 2 === 0;
  V.base = m => V.sombre(m) ? m - 2000 : V.DONJONS[m] ? V.DONJONS[m].m : 0;   // la carte du monde d'où l'on vient
  V.jumelle = m => m > 1000 ? V.base(m) : m === 0 ? 2 : m === 2 ? 0 : m % 2 ? m + 1 : m - 1;
  V.larg = m => V.interieur(m) ? 46 : N;
  V.carteDe = (rx, ry) => Math.abs(rx) > R || Math.abs(ry) > R ? -1 : rx || ry ? ((ry + R) * U + rx + R) * 2 + 3 : 0;
  V.region = m => { if (m > 1000) m = V.base(m); if (m < 3) return [0, 0]; const n = (m - 3) >> 1; return [n % U - R, Math.floor(n / U) - R]; };
  V.carteValable = m => Number.isInteger(m) && (m >= 0 && m <= U * U * 2 + 2 || !!V.DONJONS[m] || !!V.REFLETS && V.sombre(m) && m - 2000 in V.REFLETS || V.chez(m) || V.tour(m) && m < 9e9);
  V.niveau = m => { if (V.tour(m)) return Math.floor(V.etageDe(m) / 2); const [x, y] = V.region(m); return Math.max(Math.abs(x), Math.abs(y)) + (V.sombre(m) ? 2 : 0); };
  V.BIOMES = {
    royaume: { nom: 'Royaume', col: '#f0b429' }, plaine: { nom: 'Plaines', col: '#8dc763' }, foret: { nom: 'Forêt', col: '#3f8a4c' }, neige: { nom: 'Neige', col: '#e6eef6' },
    desert: { nom: 'Désert', col: '#e8cf86' }, marais: { nom: 'Marais', col: '#6a905b' }, monts: { nom: 'Montagnes', col: '#99938a' }, iles: { nom: 'Archipel', col: '#47a5c1' }, volcan: { nom: 'Terres de feu', col: '#c8502a' },
  };
  V.biome = m => {
    const [x, y] = V.region(m); if (!x && !y) return 'royaume';
    const chaud = y / R * .5 + (bruit(x / 2.3 + 40, y / 2.3 + 40, 700) - .5) * .7, h = hash(x, y, 701);
    if (V.niveau(m) > 3 && hash(x, y, 702) < .1) return 'volcan';
    if (chaud < -.24) return 'neige'; if (chaud > .26) return 'desert';
    return h < .28 ? 'plaine' : h < .52 ? 'foret' : h < .68 ? 'marais' : h < .85 ? 'monts' : 'iles';
  };
  const NOMS = { plaine: ['Plaines', 'Prés', 'Landes'], foret: ['Forêt', 'Bois', 'Futaie'], neige: ['Neiges', 'Toundra', 'Glaces'], desert: ['Désert', 'Dunes', 'Sables'], marais: ['Marais', 'Tourbières', 'Brumes'], monts: ['Monts', 'Crêtes', 'Hauteurs'], iles: ['Îles', 'Archipel', 'Récifs'], volcan: ['Braises', 'Cendres', 'Terres de feu'] };
  const DEB = ['Mor', 'Val', 'Bel', 'Tor', 'Cor', 'Ner', 'Gal', 'Fan', 'Ros', 'Lun', 'Sar', 'Bran', 'Dor', 'Kel', 'Mir', 'Pel'], MIL = ['', 'a', 'e', 'i', 'o', 'an', 'en', 'our'], FIN = ['vent', 'mont', 'gard', 'lac', 'brume', 'val', 'dour', 'mir', 'rac', 'nac', 'ville', 'fer', 'sel', 'lune', 'roc', 'bois'];
  V.nomCarte = m => {
    if (V.interieur(m)) return m === 1 ? 'Crypte de l’Aube' : V.chez(m) ? 'La maison du village' : V.tour(m) ? 'Tour sans fin, étage ' + V.etageDe(m) : V.DONJONS[m].nom; if (V.sombre(m)) return 'Reflet : ' + V.nomCarte(m - 2000);
    const [x, y] = V.region(m); if (!x && !y) return 'Royaume de Valombre'; const a = (l, n) => l[Math.floor(hash(x, y, n) * l.length)];
    return a(NOMS[V.biome(m)], 710) + ' de ' + a(DEB, 711) + a(MIL, 712) + a(FIN, 713);
  };
  // Les portes : au milieu de nulle part sur un bord, mais face à face d'une carte à l'autre
  const bordE = (x, y) => y === 0 && x === 0 ? 150 : y === 0 && x === -1 ? 143 : 50 + Math.floor(hash(x, y, 720) * 156);
  const bordS = (x, y) => x === 0 && y === 0 ? 128 : x === 0 && y === -1 ? 88 : 50 + Math.floor(hash(x, y, 721) * 156);
  // Case à la profondeur d et au décalage l devant une porte
  const devant = (q, d, l) => q.c === 'e' ? [N - 5 - d, q.p + l] : q.c === 'o' ? [4 + d, q.p + l] : q.c === 's' ? [q.p + l, N - 5 - d] : [q.p + l, 4 + d];
  V.devant = devant;
  const memoPortes = new Map();
  V.portes = m => {
    if (!V.surf(m) || V.sombre(m)) return []; let l = memoPortes.get(m); if (l) return l; const [x, y] = V.region(m); l = [];
    for (const [c, dx, dy, p] of [['e', 1, 0, bordE(x, y)], ['o', -1, 0, bordE(x - 1, y)], ['s', 0, 1, bordS(x, y)], ['n', 0, -1, bordS(x, y - 1)]]) { const vers = V.carteDe(x + dx, y + dy); if (vers >= 0) { const q = { c, p, vers }; [q.x, q.y] = devant(q, 0, 0); l.push(q); } }
    memoPortes.set(m, l); return l;
  };
  V.sortiePorte = q => V.portes(q.vers).find(o => o.c === { e: 'o', o: 'e', s: 'n', n: 's' }[q.c]);
  // La borne de voyage, au cœur de chaque carte
  V.borne = m => { const [x, y] = V.region(m); return x || y ? [108 + Math.floor(hash(x, y, 730) * 40), 108 + Math.floor(hash(x, y, 731) * 40)] : [124, 154]; };
  V.tresors = m => { const [x, y] = V.region(m); if (!x && !y || !V.surf(m)) return []; const [bx, by] = V.borne(m); return [0, 1].map(n => { const a = hash(x, y, 740 + n) * 3 + n * 3.14, d = 58 + hash(x, y, 744 + n) * 34; return [Math.round(bx + Math.cos(a) * d), Math.round(by + Math.sin(a) * d)]; }); };

  const disque = (cx, cy, r, f) => { for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { const d = Math.hypot(x - cx, y - cy); if (d <= r) f(x, y, d); } };
  function chemin(s, ax, ay, bx, by, n, seed) {
    const L = Math.hypot(bx - ax, by - ay);
    for (let q = 0; q <= L; q += .4) {
      const t = q / L, w = Math.sin(t * Math.PI) * (bruit(q / 14, n * 9, seed + 60) - .5) * 26;
      disque(ax + (bx - ax) * t - (by - ay) / L * w, ay + (by - ay) * t + (bx - ax) / L * w, 1.3, (x, y) => { const k = y * N + x, c = s.cases[k]; if (s.obj[k] === O.TROU) return; if (c === C.PLACE) return; s.cases[k] = c <= C.EAU || c === C.PONT || c === C.LAVE ? C.PONT : C.CHEMIN; s.obj[k] = 0; });
    }
  }
  function percerPortes(s, m) {
    for (const q of V.portes(m)) for (let d = -4; d <= 6; d++) for (let l = -4; l <= 4; l++) {
      if (d > 3 && Math.abs(l) > 1) continue; const [x, y] = devant(q, d, l), k = y * N + x, passe = d >= 0 && Math.abs(l) < 2, pil = d === 1 && Math.abs(l) === 2;
      s.cases[k] = passe ? (d > 3 && (s.cases[k] <= C.EAU || s.cases[k] === C.PONT || s.cases[k] === C.LAVE) ? C.PONT : C.CHEMIN) : pil ? C.CHEMIN : C.FALAISE; s.obj[k] = passe ? (d ? 0 : O.PORTAIL) : pil ? O.PILIER : 0;
    }
  }

  // Une carte lointaine. Écrite en générateur pour être préparée peu à peu pendant que l'on joue.
  function* lointaine(seed0, m) {
    const [rx, ry] = V.region(m), bio = V.biome(m), seed = Math.floor(hash(rx, ry, seed0 + 750) * 1e6) + 1000, cases = new Uint8Array(N * N), obj = new Uint8Array(N * N), s = { w: N, h: N, cases, obj };
    const iles = bio === 'iles', base = { neige: C.NEIGE, desert: C.SABLE, volcan: C.CENDRE }[bio] ?? C.PRE, vert = base === C.PRE;
    const eau = { iles: .43, marais: .25, desert: .13, volcan: .1, neige: .22 }[bio] ?? .2, fal = { monts: .56, volcan: .62, plaine: .74, iles: .72, desert: .7 }[bio] ?? .67, bois = { foret: .4, plaine: .58, marais: .56, neige: .5 }[bio] ?? .54;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const k = y * N + x, bord = Math.min(x, y, N - 1 - x, N - 1 - y), r = hash(x, y, seed + 50); let c, o = 0;
        if (bord < 24 && bord < 4 + bruit(x / 7, y / 7, seed + 5) * (iles ? 14 : 8)) { cases[k] = iles ? C.MER : C.FALAISE; continue; }
        const e = fbm(x / 34, y / 34, seed), mont = fbm(x / 22, y / 22, seed + 10), b = fbm(x / 17, y / 17, seed + 20);
        if (e < eau) c = C.MER; else if (e < eau + .045) c = C.EAU; else if (e < eau + .08) c = bio === 'neige' ? C.NEIGE : bio === 'volcan' ? C.CENDRE : C.SABLE;
        else if (mont > fal) c = C.FALAISE; else if (mont > fal - .08) c = C.ROCHE;
        else if (fbm(x / 13, y / 13, seed + 40) < (bio === 'volcan' ? .36 : bio === 'desert' ? .2 : .285)) c = bio === 'volcan' ? C.LAVE : C.EAU;
        else if (vert && fbm(x / 26, y / 26, seed + 30) > (bio === 'marais' ? .42 : .68)) c = C.MARAIS; else if (vert && b > bois) c = C.FORET; else c = base;
        cases[k] = c;
        if (c === C.PRE) o = r < .035 ? O.ARBRE : r < .043 ? O.BUISSON : r < .05 ? O.ROCHER : r < .055 ? O.HERBE : 0;
        else if (c === C.FORET) o = r < .2 ? (hash(rx, ry, 760) < .4 ? O.SAPIN : O.ARBRE) : r < .23 ? O.BUISSON : r < .25 ? O.HERBE : 0;
        else if (c === C.ROCHE) o = r < .1 ? O.ROCHER : r < .16 ? O.FILON : r < .175 ? O.CHARBON : r < .19 && vert ? O.SAPIN : 0;
        else if (c === C.MARAIS) o = r < .05 ? O.ARBRE : r < .12 ? O.HERBE : r < .135 ? O.ARBREMORT : 0;
        else if (c === C.NEIGE) o = r < (b > bois ? .2 : .025) ? O.SAPINEIGE : r > .99 ? O.ROCHER : 0;
        else if (c === C.CENDRE) o = r < .03 ? O.ARBREMORT : r < .06 ? O.ROCHER : r < .075 ? O.CHARBON : r < .083 ? O.FILON : r < .086 ? O.OR : 0;
        else if (c === C.SABLE) { const rive = e < eau + .08 && bio !== 'desert'; o = rive ? (r < (iles ? .08 : .02) ? O.PALMIER : 0) : r < .022 ? O.CACTUS : r < .032 ? O.ROCHER : r < .034 ? O.PALMIER : r < .037 ? O.HERBE : 0; }
        obj[k] = o;
      }
      if (y % 4 === 3) yield;
    }
    const ham = V.hameau(m) || V.fort && V.fort(m); if (ham) disque(...V.borne(m), 14, (x, y, d) => { const k = y * N + x; if (d < 12.5 || cases[k] <= C.EAU || cases[k] === C.FALAISE || cases[k] === C.LAVE) { cases[k] = base; obj[k] = 0; } });
    s.entrees = entrees(s, seed, m); creuserEntrees(s);
    const [hx, hy] = V.borne(m); let n = 1; for (const q of V.portes(m)) chemin(s, hx, hy, ...devant(q, 5, 0), n++, seed);
    // Ruines : la première est au bout d'un chemin, la seconde se mérite
    V.tresors(m).forEach(([x, y], i) => {
      if (!i) chemin(s, hx, hy, x, y, 7, seed);
      disque(x, y, 3.6, (a, b, d) => { const k = b * N + a; cases[k] = C.PLACE; obj[k] = d > 2.9 && hash(a, b, seed + 61) < .55 ? (i ? O.ROCHER : O.POT) : 0; }); obj[y * N + x] = O.TRESOR;
    });
    disque(hx, hy, 3.6, (x, y) => { cases[y * N + x] = C.PLACE; obj[y * N + x] = 0; }); obj[hy * N + hx] = O.BORNE;
    for (const l of V.lieux(m)) disque(l.x, l.y, l.vue === 'stele' ? 4.6 : 1.6, (x, y, d) => { const k = y * N + x; if (cases[k] <= C.EAU || cases[k] === C.FALAISE || cases[k] === C.LAVE) cases[k] = base; if (l.vue === 'stele' && d < 2.2) cases[k] = C.PLACE; if (obj[k] !== O.MONUMENT && obj[k] !== O.LUEUR) obj[k] = 0; });
    for (const l of V.lieux(m)) obj[l.y * N + l.x] = l.vue === 'lueur' ? O.LUEUR : O.MONUMENT;
    V.creuserSites(s, m, base, disque); percerPortes(s, m); return s;
  }
  function royaume(seed) {
    const s = surface(seed); s.entrees = entrees(s, seed, 0); creuserEntrees(s);
    const dep = { o: [62, 143], e: [200, 150], s: [128, 214], n: [113, 137] }; let n = 20; for (const q of V.portes(0)) chemin(s, ...dep[q.c], ...devant(q, 5, 0), n++, seed);
    percerPortes(s, 0); const [x, y] = V.borne(0); s.obj[y * N + x] = O.BORNE; return s;
  }

  // Terrain naturel, gardé en mémoire pour quelques cartes seulement
  const naturels = new Map(), chantiers = new Map();
  function* fabrique(seed, m) {
    if (m === 1) return crypte(); if (V.chez(m)) return V.planMaison(m); if (V.tour(m)) return V.planTour(m); if (V.epreuve(m)) return V.planEpreuve(m); if (V.sombre(m)) return V.planReflet(yield* lointaine(seed, m - 2000), m); if (m > 1000) return V.planDonjon(m); if (m === 0) return royaume(seed); if (V.surf(m)) return yield* lointaine(seed, m);
    const h = V.jumelle(m), k = seed + ':' + h; let s = naturels.get(k); if (!s) { s = yield* fabrique(seed, h); ranger(k, s); } yield; return yield* souterrain(s, seed, m);
  }
  const ranger = (k, s) => { naturels.delete(k); naturels.set(k, s); if (naturels.size > 5) naturels.delete(naturels.keys().next().value); chantiers.delete(k); };
  V.naturel = (seed, m) => { const k = seed + ':' + m; let s = naturels.get(k); if (!s) { const g = chantiers.get(k) || fabrique(seed, m); let r; do r = g.next(); while (!r.done); s = r.value; } ranger(k, s); return s; };
  // Avance un peu la fabrication d'une carte voisine, sans gêner l'affichage
  V.preparer = (seed, m, ms = 3) => {
    const k = seed + ':' + m; if (naturels.has(k)) return true; let g = chantiers.get(k); if (!g) { if (chantiers.size > 3) chantiers.clear(); chantiers.set(k, g = fabrique(seed, m)); }
    const fin = performance.now() + ms; let r; do r = g.next(); while (!r.done && performance.now() < fin); if (r.done) ranger(k, r.value); return r.done;
  };

  // La carte d'origine, inchangée depuis la première version pour ne pas déplacer les parties commencées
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
  function entrees(s, seed, m) {
    const l = m ? [] : [[108, 143]], [hx, hy] = V.borne(m), libre = (x, y) => m ? Math.hypot(x - hx, y - hy) > (V.hameau(m) ? 17 : 9) && V.lieux(m).every(l => Math.hypot(x - l.x, y - l.y) > 9) && V.tresors(m).every(([a, b]) => Math.hypot(x - a, y - b) > 9) && V.portes(m).every(q => Math.hypot(x - q.x, y - q.y) > 14) : Math.hypot(x - V.CITE.x, y - V.CITE.y) > 24 && Math.hypot(x - 128, y - 66) > 12;
    for (let gy = 1; gy < 8; gy++) for (let gx = 1; gx < 8; gx++) {
      const x = gx * 32 + Math.floor(hash(gx, gy, seed + 70) * 20) - 10, y = gy * 32 + Math.floor(hash(gx, gy, seed + 71) * 20) - 10, c = s.cases[y * N + x];
      if ((c === C.ROCHE || c === C.PRE || m && (c === C.NEIGE || c === C.CENDRE || c === C.SABLE || c === C.FORET) && hash(gx, gy, seed + 72) < .6) && libre(x, y)) l.push([x, y]);
    }
    return l;
  }
  function creuserEntrees(s) {
    for (const [x, y] of s.entrees) { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (a * a + b * b < 5) { const k = (y + b) * N + x + a; s.cases[k] = C.ROCHE; s.obj[k] = 0; } s.obj[y * N + x] = O.TROU; }
  }
  function* souterrain(surf, seed0, m) {
    const [rx, ry] = V.region(m), chez = m === 2, seed = chez ? seed0 : Math.floor(hash(rx, ry, seed0 + 751) * 1e6) + 1000, niv = V.niveau(m);
    const cases = new Uint8Array(N * N).fill(C.ROC), obj = new Uint8Array(N * N);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const k = y * N + x, loin = chez ? Math.hypot(x - V.CITE.x, y - V.CITE.y) : 63 + niv * 6, a = fbm(x / 15, y / 15, seed + 80), b = fbm(x / 21, y / 21, seed + 90), r = hash(x, y, seed + 95);
        if (Math.abs(a - .5) < .032 || b < .33) cases[k] = loin > 26 && fbm(x / 9, y / 9, seed + 100) < .34 ? C.LAVE : C.GROTTE;
        else { const o = r < .035 ? O.CHARBON : r < .068 ? O.FILON : r < .077 ? O.OR : r < .08 + Math.min(chez ? .007 : .014, loin / 9000) && loin > 22 ? O.DIAMANT : 0; if (o) { obj[k] = o; cases[k] = C.GROTTE; } }
      }
      if (y % 4 === 3) yield;
    }
    for (const [x, y] of surf.entrees) {
      for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (a * a + b * b < 11) { const k = (y + b) * N + x + a; cases[k] = C.GROTTE; obj[k] = 0; }
      obj[y * N + x] = O.TROU;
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

  // Table rangée carte par carte : clé = carte * 1e6 + index
  class ParCarte {
    constructor() { this.t = new Map(); }
    de(m) { return this.t.get(m) || VIDE; }
    has(c) { const t = this.t.get(Math.floor(c / 1e6)); return !!t && t.has(c); }
    get(c) { const t = this.t.get(Math.floor(c / 1e6)); return t && t.get(c); }
    set(c, v) { const m = Math.floor(c / 1e6); let t = this.t.get(m); if (!t) this.t.set(m, t = new Map()); t.set(c, v); return this; }
    add(c) { return this.set(c, 1); }
    delete(c) { const m = Math.floor(c / 1e6), t = this.t.get(m); if (!t) return false; const r = t.delete(c); if (!t.size) this.t.delete(m); return r; }
    get size() { let n = 0; for (const t of this.t.values()) n += t.size; return n; }
    *[Symbol.iterator]() { for (const t of this.t.values()) yield* t; }
  }
  const VIDE = new Map();

  class Espace {
    constructor(seed) {
      this.seed = seed; this.cartes = new Map();   // seulement les cartes utiles, voir purger
      this.blocs = new ParCarte(); this.sols = new ParCarte(); this.orig = new ParCarte();   // ce que les joueurs ont posé ou creusé
      this.coupes = new ParCarte();     // objets récoltés ou cassés
      this.occ = new ParCarte(); this.bats = new Map(); this.md = -1; this.kd = null;
      this.meubles = new Map();   // dans les maisons : case -> meuble
      this.gel = new Set();   // cartes dont les lacs sont gelés en ce moment
      this.dursPnj = new Set(V.PNJ.map(p => p.m * 1e6 + Math.floor(p.y) * N + Math.floor(p.x)));
      if (V.MERV) for (let b = 0; b < V.MERV.h; b++) for (let a = 0; a < V.MERV.l; a++) this.dursPnj.add((V.MERV.y + b) * N + V.MERV.x + a);
    }
    carte(m) {
      if (m === this.md) return this.kd; let k = this.cartes.get(m);
      if (!k) { const n = V.naturel(this.seed, m); k = { w: n.w, h: n.h, cases: n.cases.slice(), obj: n.obj }; for (const [c, v] of this.sols.de(m)) { const i = c - m * 1e6; this.orig.set(c, k.cases[i]); k.cases[i] = v; } this.cartes.set(m, k); }
      this.md = m; this.kd = k; return k;
    }
    purger(garder) { for (const m of [...this.cartes.keys()]) if (!garder.has(m)) { this.cartes.delete(m); this.orig.t.delete(m); } this.md = -1; this.kd = null; }
    c(m, x, y) { const k = this.carte(m); return x < 0 || y < 0 || x >= k.w || y >= k.h ? (V.interieur(m) ? C.MUR : V.sous(m) ? C.ROC : m && V.biome(m) !== 'iles' ? C.FALAISE : C.MER) : k.cases[y * k.w + x]; }
    cle(m, x, y) { return m * 1e6 + y * V.larg(m) + x; }
    o(m, x, y) { const k = this.carte(m); if (x < 0 || y < 0 || x >= k.w || y >= k.h) return 0; const j = y * k.w + x, o = k.obj[j]; return o && this.coupes.has(m * 1e6 + j) ? 0 : o; }
    bloc(m, x, y) { return V.interieur(m) ? 0 : this.blocs.get(m * 1e6 + y * N + x) || 0; }
    sol(cle, v) { const m = Math.floor(cle / 1e6), i = cle - m * 1e6, k = this.carte(m).cases; if (!this.orig.has(cle)) this.orig.set(cle, k[i]); k[i] = v; if (v === this.orig.get(cle)) this.sols.delete(cle); else this.sols.set(cle, v); }
    passage(m, x, y) { return !V.interieur(m) && (this.o(m, x, y) === O.TROU || this.bloc(m, x, y) === 9); }
    // Les abords des portes et des bornes restent libres pour tout le monde
    reserve(m, x, y) { if (!V.surf(m)) return false; if (V.pleinSite(m, x, y)) return true; for (const q of V.portes(m)) if (Math.hypot(x - q.x, y - q.y) < 8) return true; for (const l of V.lieux(m)) if (Math.hypot(x - l.x, y - l.y) < 3) return true; const [a, b] = V.borne(m); return m !== 0 && Math.hypot(x - a, y - b) < 6; }
    creusable(m, x, y) { const c = this.c(m, x, y); return !V.sombre(m) && x > 3 && y > 3 && x < N - 4 && y < N - 4 && (V.sous(m) && c === C.ROC || V.surf(m) && c === C.FALAISE && !(m === 0 && x > 119 && x < 137 && y > 59 && y < 71) && !this.reserve(m, x, y)); }
    // Peut-on poser le bloc b ici ? 0 : casser ce qui a été posé. Renvoie null si oui, sinon la raison.
    refusBloc(b, m, x, y) {
      const cle = m * 1e6 + y * N + x, c = this.c(m, x, y), o = this.o(m, x, y);
      if (V.interieur(m)) return V.chez(m) ? 'Ici, on pose des meubles : Menu, Maison.' : 'Rien ne tient sur ces vieilles dalles.'; if (V.sombre(m)) return 'Rien ne tient dans ce reflet.'; if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return 'C’est le bout du monde.';
      if (!b) return this.blocs.has(cle) || this.sols.get(cle) === C.PONT || this.sols.get(cle) === C.ROUTE ? null : 'Rien à casser ici.';
      if (m === 0 && Math.hypot(x - V.CITE.x, y - V.CITE.y) < 19) return 'On ne bâtit pas dans la cité.';
      if (this.reserve(m, x, y)) return 'Ce passage doit rester libre.';
      if (this.blocs.has(cle) || this.bat(m, x, y) || this.dursPnj.has(m * 1e6 + y * N + x) || o && !(V.surf(m) ? V.DEGAGE.has(o) : o === O.HERBE)) return 'La place est prise.';
      if (V.BLOCS[b].sol === C.ROUTE && casesDures.has(c)) return 'Une route se pose sur la terre ferme.';
      if (V.BLOCS[b].sol) return c === C.FALAISE || c === C.ROC || c === C.PONT || c === C.ROUTE ? 'Pas de plancher ici.' : null;
      if (casesDures.has(c) || c === C.LAVE) return 'Pose d’abord un plancher.';
      if (V.BLOCS[b].puits && (!V.surf(m) || c === C.PONT)) return 'Un puits se creuse depuis la terre ferme.';
      return null;
    }
    casesBat(b, f) { const d = V.BATIMENTS[b.t]; for (let y = 0; y < d.h; y++) for (let x = 0; x < d.l; x++) f(b.m * 1e6 + (b.y + y) * N + b.x + x); }
    poser(b) { b.m = b.m || 0; this.bats.set(b.id, b); this.casesBat(b, c => this.occ.set(c, b.id)); }
    oter(b) { this.bats.delete(b.id); this.casesBat(b, c => this.occ.delete(c)); }
    bat(m, x, y) { return !V.surf(m) || x < 0 || y < 0 || x >= N || y >= N ? null : this.bats.get(this.occ.get(m * 1e6 + y * N + x)) || null; }
    dur(m, x, y, drap, vol) {
      if (drap && drap.vogue && !vol) {   // en bateau, seule l'eau porte ; on passe sous les ponts
        const c = this.c(m, x, y); return x < 1 || y < 1 || x > N - 2 || y > N - 2 || c !== C.EAU && c !== C.MER && c !== C.PONT || !!this.blocs.get(m * 1e6 + y * N + x) || c === C.PONT && this.o(m, x, y) > 0;
      }
      if (V.chez(m)) { const t = V.MEUBLES[this.meubles.get(this.cle(m, x, y))]; if (t && t.dur) return true; }
      const c = this.c(m, x, y); if ((vol ? casesVol : casesDures).has(c) && !(c === C.EAU && (drap && drap.palmes || this.gel.has(m) && !V.pleinSite(m, x, y)))) return true;
      if (c === C.LAVE && !vol && !(drap && drap.manteau) && (V.interieur(m) || V.pleinSite(m, x, y))) return true;   // là, courir ne suffit pas
      if (!vol && (this.occ.has(m * 1e6 + y * N + x) || this.dursPnj.has(m * 1e6 + y * N + x))) return true;
      if (!V.interieur(m)) { const b = V.BLOCS[this.blocs.get(m * 1e6 + y * N + x)]; if (b && (b.porte && !drap || b.dur && !(vol && b.bas))) return true; }
      const o = this.o(m, x, y); if (!o) return false;
      if (o === O.GRILLE) return !(drap && drap[m === 1 ? 'oeil' : 'g' + m]);
      if (o === O.PORTE) return !(drap && drap[m === 1 ? 'cle' : 'k' + m]);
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
    refus(m, t, x, y, sauf) {   // sauf : le bâtiment qu'on déplace, dont la place compte comme libre
      if (V.sombre(m)) return 'Rien ne tient dans ce reflet.';
      const d = V.BATIMENTS[t];
      for (let b = 0; b < d.h; b++) for (let a = 0; a < d.l; a++) {
        const c = this.c(m, x + a, y + b), o = this.o(m, x + a, y + b);
        if (this.reserve(m, x + a, y + b)) return 'Ce passage doit rester libre.';
        if (casesDures.has(c) || c === C.LAVE || c === C.PONT || c === C.PLACE || c === C.ROUTE) return 'Le terrain ne convient pas.';
        const q = this.bat(m, x + a, y + b); if (q && q.id !== sauf || this.bloc(m, x + a, y + b) || this.dursPnj.has(m * 1e6 + (y + b) * N + x + a)) return 'La place est déjà prise.';
        if (o && !V.DEGAGE.has(o)) return V.MINERAIS.has(o) ? 'Il y a un filon ici. Mine-le d’abord.' : 'La place est déjà prise.';
      }
      return null;
    }
  }
  crypte();   // remplit V.SALLES
  V.Espace = Espace;
})(globalThis.V = globalThis.V || {});
