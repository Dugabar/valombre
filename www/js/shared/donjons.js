// Les trois donjons, leurs coffres, et les caches que leurs objets ouvrent dans le monde.
(function (V) {
  const C = V.C, O = V.O;
  // Plans de salles, 11 x 9. Les milieux des quatre côtés restent libres : c'est là que passent les couloirs.
  // . sol, T torche, P pot, # mur, ~ eau, ^ lave, o fosse, L levier, S tablette, C coffre
  const NUE = ['T.........T', '...........', '...........', '...........', '...........', '...........', '...........', '...........', 'T.........T'];
  const COFFRE = ['T.........T', '.P.......P.', '...........', '...........', '.....C.....', '...........', '...........', '.P.......P.', 'T.........T'];
  /* Chaque donjon : carte du monde, objet gagné, gardien, salles [colonne, ligne, plan, monstres], liens [salle, salle, obstacle].
     Obstacles : F roche fendue, G grille ouverte par les leviers, K porte du Gardien, E eau, L lave. */
  V.DONJONS = {
    1001: { m: 483, nom: 'Racines du Vieux Chêne', teinte: '#a9d08f', nuit: [96, 118, 96], objet: 'marteau', chef: 'ronceroi', besoin: null, depart: 0,
      leviers: { t: 'ordre', bon: [0, 3, 2, 1], txt: 'La racine cherche l’eau : d’en haut à gauche, elle plonge en bas à droite. Puis d’en bas à gauche, elle remonte en haut à droite.' },
      salles: {
        entree: [1, 3, ['T.........T', '.P.......P.', '...........', '..#.....#..', '...........', '..#.....#..', '...........', '.P.......P.', 'T.........T'], [['gelee', 3, 2], ['gelee', 7, 2]]],
        centre: [1, 2, ['T.........T', '...........', '..##...##..', '..#.....#..', '...........', '..#.....#..', '..##...##..', '...........', 'T.........T'], [['araignee', 5, 2], ['gelee', 1, 6]]],
        garde: [2, 2, ['T.........T', '...........', '...#...#...', '...........', '...........', '...........', '...#...#...', '.PP.....PP.', 'T.........T'], [['gobelin', 5, 2], ['gobelin', 8, 5], ['araignee', 8, 2]]],
        objet: [2, 1, COFFRE, [['gobelin', 2, 3], ['araignee', 8, 3], ['araignee', 5, 2]]],
        leviers: [0, 2, ['T.........T', '..L.....L..', '...........', '....#.#....', '.....S.....', '....#.#....', '...........', '..L.....L..', 'T.........T'], []],
        cle: [0, 1, COFFRE, [['squelette', 2, 2], ['squelette', 8, 2], ['araignee', 5, 7]]],
        repos: [1, 1, ['T.........T', '.PP.....PP.', '...........', '...........', '...........', '...........', '...........', '.PP.....PP.', 'T.........T'], []],
        gardien: [1, 0, NUE, []],
        bonus: [2, 0, COFFRE, []],
      },
      liens: [['entree', 'centre'], ['centre', 'garde'], ['garde', 'objet'], ['objet', 'bonus', 'F'], ['centre', 'leviers', 'F'], ['leviers', 'cle', 'G'], ['centre', 'repos', 'K'], ['repos', 'gardien']] },
    1002: { m: 399, nom: 'Citadelle engloutie', teinte: '#8fc4e0', nuit: [84, 108, 146], objet: 'palmes', chef: 'murene', besoin: 'marteau', depart: 0,
      leviers: { t: 'course', s: 12, txt: 'Quatre leviers, une seule marée. Baisse-les tous avant que l’eau ne revienne : elle ne t’attendra pas.' },
      salles: {
        entree: [1, 3, ['T.........T', '..~~...~~..', '..~~...~~..', '...........', '...........', '...........', '..~~...~~..', '..~~...~~..', 'T.........T'], [['chauve', 3, 4], ['gelee', 7, 4]]],
        centre: [1, 2, ['T.........T', '...........', '..~~~.~~~..', '..~.....~..', '...........', '..~.....~..', '..~~~.~~~..', '...........', 'T.........T'], [['squelette', 5, 1], ['gelee', 5, 5]]],
        garde: [0, 2, ['T.........T', '...........', '..P.....P..', '....~~~....', '....~~~....', '....~~~....', '..P.....P..', '...........', 'T.........T'], [['squelette', 2, 1], ['chauve', 5, 1], ['chauve', 2, 7]]],
        objet: [0, 1, COFFRE, [['squelette', 2, 2], ['squelette', 8, 2], ['gelee', 2, 6]]],
        leviers: [2, 2, ['T.........T', '.L..~~~..L.', '....~~~....', '...........', '.....S.....', '...........', '....~~~....', '.L..~~~..L.', 'T.........T'], []],
        cle: [2, 1, ['T.........T', '.~~~~.~~~~.', '.~.......~.', '.~.......~.', '.....C.....', '.~.......~.', '.~.......~.', '.~~~~.~~~~.', 'T.........T'], [['squelette', 3, 3], ['squelette', 7, 3], ['chauve', 5, 6]]],
        repos: [1, 1, ['T.........T', '.PP.....PP.', '...........', '...........', '...........', '...........', '...........', '.PP.....PP.', 'T.........T'], []],
        gardien: [1, 0, ['T.........T', '...........', '...........', '...~~~~~...', '...~~~~~...', '...~~~~~...', '...........', '...........', 'T.........T'], []],
        bonus: [2, 0, COFFRE, []],
      },
      liens: [['entree', 'centre'], ['centre', 'garde'], ['garde', 'objet'], ['centre', 'leviers', 'E'], ['leviers', 'cle', 'G'], ['cle', 'bonus', 'F'], ['centre', 'repos', 'K'], ['repos', 'gardien']] },
    1003: { m: 359, nom: 'Forge des Titans', teinte: '#e0a18a', nuit: [138, 92, 84], objet: 'manteau', chef: 'titan', besoin: 'palmes', depart: 6,
      leviers: { t: 'bascule', txt: 'Chaque soufflet réveille son feu et bouscule ses voisins. Que les quatre brûlent ensemble, et la grille cédera.' },
      salles: {
        entree: [1, 3, ['T.........T', '...........', '..^^...^^..', '..^^...^^..', '...........', '...........', '...........', '.P.......P.', 'T.........T'], [['chauve', 3, 5], ['chauve', 7, 5]]],
        centre: [1, 2, ['T.........T', '.^^.....^^.', '.^^.....^^.', '...........', '...........', '...........', '.^^.....^^.', '.^^.....^^.', 'T.........T'], [['squelette', 5, 2], ['vesse', 5, 6]]],
        garde: [2, 2, ['T.........T', '...........', '..#.....#..', '....^^^....', '....^^^....', '....^^^....', '..#.....#..', '.PP.....PP.', 'T.........T'], [['squelette', 2, 1], ['vesse', 8, 5], ['gobelin', 8, 1]]],
        objet: [2, 1, COFFRE, [['squelette', 2, 2], ['vesse', 8, 3], ['chauve', 5, 2], ['chauve', 8, 6]]],
        leviers: [0, 2, ['T.........T', '...........', '.L..L.L..L.', '...........', '.....S.....', '...........', '..^^...^^..', '..^^...^^..', 'T.........T'], []],
        cle: [0, 1, ['T.........T', '.^^^...^^^.', '.^.......^.', '...........', '.....C.....', '...........', '.^.......^.', '.^^^...^^^.', 'T.........T'], [['squelette', 3, 3], ['squelette', 7, 3], ['vesse', 5, 2]]],
        repos: [1, 1, ['T.........T', '.PP.....PP.', '...........', '...........', '...........', '...........', '...........', '.PP.....PP.', 'T.........T'], []],
        gardien: [1, 0, ['T.........T', '.^.......^.', '...........', '...........', '...........', '...........', '...........', '.^.......^.', 'T.........T'], []],
        bonus: [0, 0, COFFRE, []],
      },
      liens: [['entree', 'centre'], ['centre', 'garde'], ['garde', 'objet', 'E'], ['centre', 'leviers', 'L'], ['leviers', 'cle', 'G'], ['cle', 'bonus', 'F'], ['centre', 'repos', 'K'], ['repos', 'gardien']] },
  };
  V.OUTILS = {
    marteau: ['Marteau de titan', 'Brise les roches fendues, et les rochers d’un seul coup.', 'Un marteau plus lourd que toi, et pourtant il se soulève. Les roches fendues ne t’arrêteront plus, ici comme ailleurs.'],
    palmes: ['Palmes d’ondine', 'Tu nages dans les rivières et les lacs.', 'Des palmes légères comme une feuille. L’eau claire te portera, ici comme ailleurs. La mer, elle, reste trop profonde.'],
    manteau: ['Manteau de braise', 'Tu marches sur la lave sans te brûler.', 'Un manteau tiède qui sent le feu de bois. La lave ne te brûlera plus, ici comme ailleurs.'],
  };
  V.CHEFS = {
    ronceroi: ['Roi des Ronces', 'Les ronces se fanent, et le vieux chêne respire enfin. Un cœur de sève roule à tes pieds.'],
    murene: ['Murène d’airain', 'La Murène s’enroule une dernière fois, puis redevient statue. Au fond du bassin brillait un cœur.'],
    titan: ['Titan de braise', 'Le Titan s’éteint, étage après étage. Dans la cendre, il reste un cœur encore chaud.'],
  };

  // Où se trouvent les entrées et les caches : [carte, x, y, genre]
  V.SITES = {
    d1001: [483, 79, 128, 'd'],
    d1002: [399, 110, 183, 'dmarteau'],
    d1003: [359, 85, 139, 'dpalmes'],
    marteau1: [445, 109, 216, 'marteau'],
    marteau2: [401, 179, 137, 'marteau'],
    marteau3: [447, 130, 43, 'marteau'],
    palmes1: [485, 155, 69, 'palmes'],
    palmes2: [441, 174, 88, 'palmes'],
    palmes3: [403, 102, 60, 'palmes'],
    manteau1: [439, 113, 202, 'manteau'],
    manteau2: [487, 120, 79, 'manteau'],
    manteau3: [405, 167, 89, 'manteau'],
  };
  const parCarte = {}; for (const [id, [m, x, y, t]] of Object.entries(V.SITES)) (parCarte[m] || (parCarte[m] = [])).push({ id, m, x, y, t });
  V.sites = m => parCarte[m] || [];
  V.pleinSite = (m, x, y) => V.sites(m).some(s => Math.hypot(x - s.x, y - s.y) < 7.5);
  V.entree = d => { const s = V.SITES['d' + d]; return s && { m: s[0], x: s[1], y: s[2] }; };
  const site = (m, x, y) => V.sites(m).find(s => s.x === x && s.y === y);
  V.donjonEn = (m, x, y) => { const s = site(m, x, y); return s && s.id[0] === 'd' ? +s.id.slice(1) : 0; };
  // Un coffre : son identifiant sert de marque chez le joueur ; dans un donjon, il porte aussi le nom de sa salle
  V.coffre = (m, x, y) => {
    if (!V.interieur(m)) { const s = site(m, x, y); return s ? { id: s.id, t: 'cache' } : null; }
    for (const [n, s] of Object.entries(V.salles(m))) if (x >= s.x && x < s.x + 11 && y >= s.y && y < s.y + 9) return { id: n + m, t: n, salle: n };
    return null;
  };

  const plans = {}, salles = { 1: V.SALLES };
  V.salles = m => salles[m];
  // Les leviers d'un donjon, dans l'ordre de lecture
  V.leviers = m => plans[m].leviers;
  for (const m of Object.keys(V.DONJONS).map(Number)) {
    const d = V.DONJONS[m], w = 46, h = 52, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => y * w + x, S = salles[m] = {}, leviers = [];
    for (const [n, [gx, gy, plan]] of Object.entries(d.salles)) {
      const x = 2 + gx * 14, y = 2 + gy * 12; S[n] = { x, y, cx: x + 5, cy: y + 4 };
      plan.forEach((l, b) => [...l].forEach((c, a) => {
        const k = i(x + a, y + b); cases[k] = { '#': C.MUR, '~': C.EAU, '^': C.LAVE, o: C.FOSSE }[c] ?? C.DALLE; obj[k] = { T: O.TORCHE, P: O.POT, L: O.LEVIER, S: O.TABLETTE, C: O.COFFRE }[c] || 0; if (c === 'L') leviers.push([x + a, y + b]);
      }));
    }
    for (const [a, b, t] of d.liens) {
      const A = S[a], B = S[b], dx = Math.sign(B.x - A.x), dy = Math.sign(B.y - A.y);
      for (let k = 0; k < 3; k++) { const j = i(A.cx + dx * (6 + k), A.cy + dy * (5 + k)); cases[j] = t === 'E' ? C.EAU : t === 'L' ? C.LAVE : C.DALLE; if (k === 1) obj[j] = { F: O.FISSURE, G: O.GRILLE, K: O.PORTE }[t] || 0; }
    }
    const e = S.entree; cases[i(e.cx, e.y + 9)] = C.DALLE; obj[i(e.cx, e.y + 9)] = O.SORTIE; const g = S.gardien; cases[i(g.cx, g.y - 1)] = C.DALLE; obj[i(g.cx, g.y - 1)] = O.SORTIE;
    plans[m] = { w, h, cases, obj, leviers };
  }
  V.planDonjon = m => plans[m];

  // Sculpte l'entrée d'un donjon ou une cache dans une carte du monde
  V.creuserSites = function (s, m, base, disque) {
    const N = V.N, pose = (x, y, c, o = 0) => { s.cases[y * N + x] = c; s.obj[y * N + x] = o; };
    for (const { x, y, t } of V.sites(m)) {
      const porte = t[0] === 'd', q = porte ? t.slice(1) : t, cercle = (r, c) => disque(x, y, r, (a, b) => pose(a, b, c)); cercle(7, base);
      if (q === 'palmes' || q === 'manteau') { cercle(5.6, q === 'palmes' ? C.EAU : C.LAVE); cercle(porte ? 2.6 : 1.6, base); }
      else if (q === 'marteau') { cercle(4.5, C.FALAISE); if (porte) for (let b = 1; b < 5; b++) pose(x, y + b, C.ROCHE); else { cercle(1.6, C.ROCHE); for (let b = 2; b < 5; b++) pose(x, y + b, C.ROCHE); } pose(x, y + 4, C.ROCHE, O.FISSURE); }
      if (porte) { for (let b = -2; b < 1; b++) for (let a = -1; a < 2; a++) pose(x + a, y + b, C.FALAISE); pose(x, y, C.ROCHE, O.ANTRE); } else pose(x, y, base, O.COFFRE);
    }
  };
})(globalThis.V = globalThis.V || {});
