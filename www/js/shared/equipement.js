// Casques, gants, bottes, boucliers et armures, et les caractéristiques de tout ce qui se porte.
// Chargé en dernier. Les mêmes calculs servent à la simulation et aux chiffres affichés.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;

  // Dix points de protection enlèvent un demi-cœur à chaque coup reçu, qui en coûte toujours au moins un.
  // Le niveau 0,5 de l'armure est venu après les autres : 1 et 2 sont déjà dans les parties en cours.
  V.TENUE = {
    casque: { nom: 'Casque', niv: { 1: { prot: 2 }, 2: { prot: 4 }, 3: { prot: 6 }, 4: { prot: 8 } } },
    armure: { nom: 'Armure', niv: { .5: { prot: 5 }, 1: { prot: 10 }, 2: { prot: 20 }, 3: { prot: 28 } } },
    gants: { nom: 'Gants', niv: { 1: { force: 4 }, 2: { prot: 1, force: 7 }, 3: { prot: 2, force: 10 }, 4: { prot: 3, force: 14 } } },
    bottes: { nom: 'Bottes', niv: { 1: { prot: 1, vitesse: 2 }, 2: { prot: 2, vitesse: 3 }, 3: { prot: 3, vitesse: 4 }, 4: { prot: 4, vitesse: 5 } } },
    bouclier: { nom: 'Bouclier', niv: { 1: { parade: 33 }, 2: { parade: 37 }, 3: { parade: 41 }, 4: { parade: 45 } } },
  };
  // Deux autres familles par emplacement, chacune avec son point fort. On peut toutes les posséder et changer quand on veut.
  V.FAMILLES = {
    casque: { capuche: { nom: 'Capuche', fort: 'Coups doublés', niv: { 1: { prot: 1, crit: 3 }, 2: { prot: 2, crit: 5 }, 3: { prot: 3, crit: 7 }, 4: { prot: 4, crit: 9 } } }, chapeau: { nom: 'Chapeau', fort: 'Récolte', niv: { 1: { prot: 1, recolte: 10 }, 2: { prot: 2, recolte: 16 }, 3: { prot: 2, recolte: 22 }, 4: { prot: 3, recolte: 28 } } } },
    armure: { cotte: { nom: 'Cotte légère', fort: 'Vitesse', niv: { 1: { prot: 4, vitesse: 2 }, 2: { prot: 7, vitesse: 3 }, 3: { prot: 13, vitesse: 4 }, 4: { prot: 18, vitesse: 6 } } }, robe: { nom: 'Robe', fort: 'Guérison', niv: { 1: { prot: 3, regen: 2 }, 2: { prot: 6, regen: 3 }, 3: { prot: 11, regen: 5 }, 4: { prot: 16, regen: 7 } } } },
    gants: { mitaines: { nom: 'Mitaines', fort: 'Or', niv: { 1: { bourse: 12 }, 2: { bourse: 20, crit: 2 }, 3: { bourse: 28, crit: 3 }, 4: { bourse: 36, crit: 5 } } }, moufles: { nom: 'Gants de givre', fort: 'Ralentir', niv: { 1: { gel: 10 }, 2: { gel: 16, force: 2 }, 3: { gel: 22, force: 4 }, 4: { gel: 28, force: 6 } } } },
    bottes: { course: { nom: 'Souliers de course', fort: 'Vitesse', niv: { 1: { vitesse: 4 }, 2: { vitesse: 6 }, 3: { vitesse: 8 }, 4: { vitesse: 10 } } }, sabots: { nom: 'Sabots ferrés', fort: 'Protection', niv: { 1: { prot: 3 }, 2: { prot: 5 }, 3: { prot: 7 }, 4: { prot: 9 } } } },
    bouclier: { rondache: { nom: 'Rondache', fort: 'Dégâts', niv: { 1: { parade: 22, force: 4 }, 2: { parade: 25, force: 6 }, 3: { parade: 28, force: 9 }, 4: { parade: 31, force: 12 } } }, pavois: { nom: 'Pavois', fort: 'Bloquer', niv: { 1: { parade: 39, vitesse: -5 }, 2: { parade: 44, vitesse: -5 }, 3: { parade: 49, vitesse: -5 }, 4: { parade: 54, vitesse: -5 } } } },
  };
  // Ce qu'une pièce exceptionnelle a de plus
  V.EXCEPTION = { casque: { prot: 2 }, armure: { prot: 3 }, gants: { force: 3 }, bottes: { vitesse: 1 }, bouclier: { parade: 12 } };
  V.pieceTenue = (t, n, exc, fam) => { const r = { ...((fam ? V.FAMILLES[t][fam] : V.TENUE[t]).niv[n] || {}) }; if (exc && n) for (const k in V.EXCEPTION[t]) r[k] = (r[k] || 0) + V.EXCEPTION[t][k]; return r; };
  // Pièce portée à un emplacement, et niveau possédé dans une famille ('' pour la première)
  V.nivTenue = (p, t, fam) => fam ? ((p.cou || {})[t] || {})[fam] || [0, 0] : [p.eq[t] || 0, (p.exc || {})[t] || 0];
  V.pieceMise = (p, t) => { let fam = (p.mis || {})[t] || ''; if (fam && !V.nivTenue(p, t, fam)[0]) fam = ''; const [n, exc] = V.nivTenue(p, t, fam); return { fam, n, exc }; };
  // Total de la tenue portée
  V.tenueDe = p => { const r = { prot: 0, parade: 0 }; for (const t in V.TENUE) { const c = V.pieceMise(p, t), q = V.pieceTenue(t, c.n, c.exc, c.fam); for (const k in q) r[k] = (r[k] || 0) + q[k]; } return r; };

  const piece = (k, nom, equip, niv, cout, desc, plus) => { V.RECETTES[k] = { nom, cout, equip, niv, etabli: true, desc, ...plus }; }, forge = { etabli: false, forge: true };
  piece('casque1', 'Bonnet matelassé', 'casque', 1, { laine: 4 }, 'Mieux que rien sur la tête.');
  piece('casque2', 'Casque de fer', 'casque', 2, { lingot: 4 }, 'Solide et sans façon.');
  piece('casque3', 'Casque de diamant', 'casque', 3, { diamant: 3, lingot: 3 }, 'Il brille même sous terre.');
  piece('casque4', 'Heaume d’aurore', 'casque', 4, { diamant: 7, lingot: 10, or: 90 }, 'On le voit arriver de loin.', forge);
  piece('tunique', 'Tunique matelassée', 'armure', .5, { laine: 6 }, 'De la laine cousue bien serré.');
  piece('armure3', 'Armure d’aurore', 'armure', 3, { diamant: 12, lingot: 16, or: 160 }, 'La meilleure protection du royaume.', forge);
  piece('gants1', 'Gants de laine', 'gants', 1, { laine: 3 }, 'Une bonne prise sur ton arme.');
  piece('gants2', 'Gantelets de fer', 'gants', 2, { lingot: 4, laine: 1 }, 'Tes coups portent mieux, avec toutes les armes.');
  piece('gants3', 'Gantelets de diamant', 'gants', 3, { diamant: 3, lingot: 3 }, 'Une poigne de cristal.');
  piece('gants4', 'Gantelets d’aurore', 'gants', 4, { diamant: 7, lingot: 10, or: 90 }, 'La force de l’Aube au bout des doigts.', forge);
  piece('bottes1', 'Bottes fourrées', 'bottes', 1, { laine: 4 }, 'Légères et bien chaudes.');
  piece('bottes2', 'Bottes de fer', 'bottes', 2, { lingot: 4, laine: 1 }, 'Faites pour les longues routes.');
  piece('bottes3', 'Bottes de diamant', 'bottes', 3, { diamant: 3, lingot: 3 }, 'Rien ne les use.');
  piece('bottes4', 'Bottes d’aurore', 'bottes', 4, { diamant: 7, lingot: 10, or: 90 }, 'Elles touchent à peine le sol.', forge);
  piece('bouclier2', 'Bouclier d’acier', 'bouclier', 2, { lingot: 8, or: 15 }, 'Il encaisse sans plier.');
  piece('bouclier3', 'Bouclier de diamant', 'bouclier', 3, { diamant: 4, lingot: 4 }, 'Les coups glissent dessus.');
  piece('bouclier4', 'Bouclier d’aurore', 'bouclier', 4, { diamant: 9, lingot: 12, or: 120 }, 'Le rempart du royaume, à ton bras.', forge);
  // Les textes des premières pièces : le détail est désormais dans leurs chiffres
  V.RECETTES.bouclier.desc = 'Il bloque certains coups tout seul.'; V.RECETTES.armure.desc = 'Du bon fer, forgé pour durer.'; V.RECETTES.armurediam.desc = 'Très solide, et presque légère.';
  // Nom de chaque pièce portée
  V.NOMS_TENUE = {};   const MAT = [0, 'laine', 'fer', 'diamant', 'aurore'], COUTS = { casque: [0, { laine: 4 }, { lingot: 4 }, { diamant: 3, lingot: 3 }, { diamant: 7, lingot: 10, or: 90 }], armure: [0, { laine: 7 }, { lingot: 8 }, { diamant: 6, lingot: 4 }, { diamant: 12, lingot: 16, or: 160 }], bouclier: [0, { bois: 15, lingot: 2 }, { lingot: 8, or: 15 }, { diamant: 4, lingot: 4 }, { diamant: 9, lingot: 12, or: 120 }] }; COUTS.gants = COUTS.bottes = COUTS.casque;
  const NOMS = {
    capuche: ['Capuche de laine', 'Capuche de mailles', 'Capuche de diamant', 'Capuche d’aurore', 'Tes coups tombent plus souvent là où il faut.'], chapeau: ['Chapeau de paille', 'Chapeau du mineur', 'Chapeau de diamant', 'Chapeau d’aurore', 'Pour couper, creuser et cueillir.'],
    cotte: ['Gilet de voyage', 'Cotte de mailles', 'Cotte de diamant', 'Cotte d’aurore', 'Moins solide, mais tu cours mieux.'], robe: ['Robe de laine', 'Robe de guérisseur', 'Robe de cristal', 'Robe d’aurore', 'Tes cœurs reviennent tout seuls, peu à peu.'],
    mitaines: ['Mitaines de laine', 'Mitaines de filou', 'Mitaines de diamant', 'Mitaines d’aurore', 'Les monstres laissent plus d’or.'], moufles: ['Moufles de givre', 'Gantelets de givre', 'Gantelets de glace', 'Gantelets de l’hiver', 'Tes coups ralentissent les monstres.'],
    course: ['Souliers de laine', 'Souliers de course', 'Souliers de diamant', 'Souliers d’aurore', 'Rien que de la vitesse.'], sabots: ['Gros sabots', 'Sabots ferrés', 'Sabots de diamant', 'Sabots d’aurore', 'Lourds, mais très solides.'],
    rondache: ['Rondache de bois', 'Rondache d’acier', 'Rondache de diamant', 'Rondache d’aurore', 'Petite et vive, elle laisse frapper plus fort.'], pavois: ['Pavois de bois', 'Pavois d’acier', 'Pavois de diamant', 'Pavois d’aurore', 'Un mur portatif. Il pèse un peu.'],
  };
  for (const t in V.FAMILLES) for (const fam in V.FAMILLES[t]) for (let i = 1; i < 5; i++) piece(fam + i, NOMS[fam][i - 1], t, i, COUTS[t][i], NOMS[fam][4], { fam, mat: MAT[i], ...(i > 3 ? forge : {}) });
  for (const r of Object.values(V.RECETTES)) if (V.TENUE[r.equip] && !r.fam) (V.NOMS_TENUE[r.equip] = V.NOMS_TENUE[r.equip] || {})[r.niv] = r.nom;
  V.NOMS_TENUE.bouclier[1] = 'Bouclier de bois';

  // Mirabelle vend jusqu'au fer, un peu plus cher que de fabriquer
  Object.assign(V.ETAL, { casque1: 16, tunique: 22, gants1: 13, bottes1: 16, bouclier: 32, casque2: 38, armure: 70, gants2: 40, bottes2: 40, bouclier2: 85 });
  V.DEFIS.garde = 'Porter une pièce d’une autre famille'; V.DEFIS.tenue = 'Porter un casque, une armure, des gants, des bottes et un bouclier';

  /* Caractéristiques chiffrées. Chaque ligne : [clé, nom, valeur, unité] ; plus la valeur est grande, mieux c'est. */
  const r1 = x => Math.round(x * 10) / 10, U = { prot: ['Protection', ''], force: ['Dégâts', ' %'], vitesse: ['Vitesse', ' %'], parade: ['Coups bloqués', ' %'], crit: ['Coups doublés', ' %'], recolte: ['Récolte', ' %'], bourse: ['Or', ' %'], gel: ['Ralentir', ' %'], regen: ['Guérison', ' cœurs/min'] };
  V.caracs = (t, n, exc, fam) => {
    const e = exc ? 1 : 0; if (!n) return [];
    if (V.TENUE[t]) return Object.entries(V.pieceTenue(t, n, exc, fam)).map(([k, v]) => [k, U[k][0], k === 'regen' ? r1(v * .3) : v, U[k][1]]);
    if (V.CORPS[t]) { const K = V.CORPS[t], a = Math.ceil((n + e) * K.d), b = Math.ceil((n + e) * K.d * 1.5); return [...(K.crit ? [['crit', 'Coups doublés', K.crit, ' %']] : []), ['deg', 'Dégâts', a, ''], ['gros', '3e coup', b, ''], ['dps', 'Par seconde', r1((2 * a + b) / (2 * K.t[0] + K.t[1])), ''], ['por', 'Portée', r1(K.r[0] / V.T), ' cases']]; }
    if (V.TIR[t]) { const d = V.TIR[t](n + e), L = V.CADENCE[t]; return [['deg', 'Dégâts', d, ''], ['dps', 'Par seconde', r1(d / L), ''], ['por', 'Portée', r1(V.ARMES[t].portee / V.T), ' cases'], ...(t === 'baton' || t === 'sceptre' ? [['zone', 'Éclat', r1((t === 'baton' ? V.ECLAT : V.ECLAT_FROID)[n] / V.T), ' cases']] : []), ...(t === 'sceptre' ? [['lent', 'Ralentit', 3, ' s']] : [])]; }
    if (t === 'lanterne') return [['deg', 'Dégâts', n + e, ''], ['dps', 'Par seconde', r1((n + e) / V.CADENCE.lanterne), ''], ['por', 'Cercle', r1(V.CERCLE[n] / V.T), ' cases'], ['soin', 'Soin aux amis', (1 + n) / 2, ' cœurs']];
    if (t === 'hache' || t === 'pioche') return [['deg', t === 'hache' ? 'Force de coupe' : 'Force de creusage', n + e, '']];
    return [];
  };
  // Bilan de tout ce qui est porté, objets rares et talents de l'arme compris
  V.bilanTenue = (p, arme, actif = () => false) => { const w = { ...V.pouvoirs(p, arme) }; for (const e of V.pouvoirsPlus(p, actif)) for (const k in e) w[k] = (w[k] || 0) + e[k]; if (actif('force')) w.force = Math.round((100 + (w.force || 0)) * 1.34 - 100); const t = V.tenueDe(p), non = [t.parade, w.garde || 0, (p.dons || []).includes('amulette') ? 100 / 6 : 0].reduce((a, x) => a * (1 - x / 100), 1); return { prot: t.prot, parade: Math.round((1 - non) * 100), force: w.force || 0, crit: w.crit || 0, vitesse: w.vitesse || 0 }; };

  // Les gants et les bottes comptent avec les pouvoirs des objets rares, au-delà de leurs plafonds
  const { pouvoirs } = V;
  V.pouvoirs = (p, arme) => { const r = pouvoirs(p, arme); if (p.eq) { const t = V.tenueDe(p); for (const k in t) if (t[k] && k !== 'prot' && k !== 'parade') r[k] = (r[k] || 0) + t[k]; } return r; };

  const { joindre, carteVisite, moiPlus } = M, { faire, acheter } = A;
  // Pour l'affichage : niveau, plus dix fois le rang de la famille
  V.codeTenue = (p, t) => { const c = V.pieceMise(p, t); return c.n + (c.fam ? 10 * (1 + Object.keys(V.FAMILLES[t]).indexOf(c.fam)) : 0); };
  const change = (sim, p) => { p.pvr = null; p.sale = true; sim.redire(p); if (Object.keys(V.TENUE).every(k => V.pieceMise(p, k).n)) sim.defi(p, 'tenue'); };
  const suivre = f => function (p, m) {
    const r = typeof m.r === 'string' && Object.prototype.hasOwnProperty.call(V.RECETTES, m.r) && V.RECETTES[m.r];
    if (r && r.fam) {
      // Les règles de fabrication et d'achat lisent eq : on y met le temps d'un appel le niveau de cette famille
      const t = r.equip, eq = p.eq[t], ex = p.exc[t], q = V.nivTenue(p, t, r.fam); let n = q; p.eq[t] = q[0]; p.exc[t] = q[1];
      try { f.call(this, p, m); n = [p.eq[t], q[1] || p.exc[t] ? 1 : 0]; } finally { p.eq[t] = eq; p.exc[t] = ex; }
      if (n[0] === q[0]) return; (p.cou[t] = p.cou[t] || {})[r.fam] = n; p.mis[t] = r.fam; if (t === 'armure') this.defi(p, 'armure'); this.defi(p, 'garde'); return change(this, p);
    }
    const avant = { ...p.eq }, exc = { ...p.exc }; f.call(this, p, m); if (Object.keys(p.eq).every(k => p.eq[k] === avant[k])) return;
    // Une tenue exceptionnelle le reste quand on l'améliore : mieux ne doit jamais protéger moins
    for (const t in V.TENUE) if (exc[t] && avant[t]) p.exc[t] = 1;
    for (const t in V.TENUE) if (p.eq[t] !== avant[t]) p.mis[t] = ''; change(this, p); if (p.eq.armure !== avant.armure) this.defi(p, 'armure');
  };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); for (const t in V.TENUE) p.eq[t] = p.eq[t] || 0; p.cou = p.cou || {}; p.mis = p.mis || {}; p.pvr = null; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), cou: p.cou, mis: p.mis }; },
    // Les autres voient le casque et l'armure
    carteVisite(p) { return [...carteVisite.call(this, p), V.codeTenue(p, 'casque'), V.codeTenue(p, 'armure')]; },
    // Ce que la tenue enlève à un coup : les points qui restent sous dix comptent de temps en temps
    amortir(p, d) { const n = V.tenueDe(p).prot / 10, f = Math.floor(n); return Math.max(1, d - f - (alea() < n - f ? 1 : 0)); },
  });
  A.vetir = function (p, m) { const t = m.t, fam = m.f || ''; if (typeof t !== 'string' || !Object.prototype.hasOwnProperty.call(V.TENUE, t) || fam && !Object.prototype.hasOwnProperty.call(V.FAMILLES[t], fam) || !V.nivTenue(p, t, fam)[0]) return; p.mis[t] = fam; change(this, p); };
  A.faire = suivre(faire); A.acheter = suivre(acheter);
})(globalThis.V);
