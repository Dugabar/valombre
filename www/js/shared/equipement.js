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
  // Ce qu'une pièce exceptionnelle a de plus
  V.EXCEPTION = { casque: { prot: 2 }, armure: { prot: 3 }, gants: { force: 3 }, bottes: { vitesse: 1 }, bouclier: { parade: 12 } };
  V.pieceTenue = (t, n, exc) => { const r = { ...(V.TENUE[t].niv[n] || {}) }; if (exc && n) for (const k in V.EXCEPTION[t]) r[k] = (r[k] || 0) + V.EXCEPTION[t][k]; return r; };
  // Total de la tenue portée
  V.tenueDe = p => { const r = { prot: 0, force: 0, vitesse: 0, parade: 0 }; for (const t in V.TENUE) { const q = V.pieceTenue(t, p.eq[t] || 0, (p.exc || {})[t]); for (const k in q) r[k] += q[k]; } return r; };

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
  V.NOMS_TENUE = {}; for (const r of Object.values(V.RECETTES)) if (V.TENUE[r.equip]) (V.NOMS_TENUE[r.equip] = V.NOMS_TENUE[r.equip] || {})[r.niv] = r.nom;
  V.NOMS_TENUE.bouclier[1] = 'Bouclier de bois';

  // Mirabelle vend jusqu'au fer, un peu plus cher que de fabriquer
  Object.assign(V.ETAL, { casque1: 16, tunique: 22, gants1: 13, bottes1: 16, bouclier: 32, casque2: 38, armure: 70, gants2: 40, bottes2: 40, bouclier2: 85 });
  V.DEFIS.tenue = 'Porter un casque, une armure, des gants, des bottes et un bouclier';

  /* Caractéristiques chiffrées. Chaque ligne : [clé, nom, valeur, unité] ; plus la valeur est grande, mieux c'est. */
  const r1 = x => Math.round(x * 10) / 10, U = { prot: ['Protection', ''], force: ['Dégâts', ' %'], vitesse: ['Vitesse', ' %'], parade: ['Coups bloqués', ' %'] };
  V.caracs = (t, n, exc) => {
    const e = exc ? 1 : 0; if (!n) return [];
    if (V.TENUE[t]) return Object.entries(V.pieceTenue(t, n, exc)).map(([k, v]) => [k, U[k][0], v, U[k][1]]);
    if (V.CORPS[t]) { const K = V.CORPS[t], a = Math.ceil((n + e) * K.d), b = Math.ceil((n + e) * K.d * 1.5); return [['deg', 'Dégâts', a, ''], ['gros', '3e coup', b, ''], ['dps', 'Par seconde', r1((2 * a + b) / (2 * K.t[0] + K.t[1])), ''], ['por', 'Portée', r1(K.r[0] / V.T), ' cases']]; }
    if (t === 'arc' || t === 'baton') { const d = 1 + n + e, L = V.CADENCE[t]; return [['deg', 'Dégâts', d, ''], ['dps', 'Par seconde', r1(d / L), ''], ['por', 'Portée', r1(V.ARMES[t].portee / V.T), ' cases'], ...(t === 'baton' ? [['zone', 'Éclat', r1(V.ECLAT[n] / V.T), ' cases']] : [])]; }
    if (t === 'lanterne') return [['deg', 'Dégâts', n + e, ''], ['dps', 'Par seconde', r1((n + e) / V.CADENCE.lanterne), ''], ['por', 'Cercle', r1(V.CERCLE[n] / V.T), ' cases'], ['soin', 'Soin aux amis', (1 + n) / 2, ' cœurs']];
    if (t === 'hache' || t === 'pioche') return [['deg', t === 'hache' ? 'Force de coupe' : 'Force de creusage', n + e, '']];
    return [];
  };
  // Bilan de tout ce qui est porté, objets rares et talents de l'arme compris
  V.bilanTenue = (p, arme) => { const w = V.pouvoirs(p, arme), t = V.tenueDe(p), non = [t.parade, w.garde || 0, (p.dons || []).includes('amulette') ? 100 / 6 : 0].reduce((a, x) => a * (1 - x / 100), 1); return { prot: t.prot, parade: Math.round((1 - non) * 100), force: w.force || 0, crit: w.crit || 0, vitesse: w.vitesse || 0 }; };

  // Les gants et les bottes comptent avec les pouvoirs des objets rares, au-delà de leurs plafonds
  const { pouvoirs } = V;
  V.pouvoirs = (p, arme) => { const r = pouvoirs(p, arme); if (p.eq) { const t = V.tenueDe(p); for (const k of ['force', 'vitesse']) if (t[k]) r[k] = (r[k] || 0) + t[k]; } return r; };

  const { joindre, carteVisite } = M, { faire, acheter } = A;
  const suivre = f => function (p, m) {
    const avant = { ...p.eq }, exc = { ...p.exc }; f.call(this, p, m); if (Object.keys(p.eq).every(k => p.eq[k] === avant[k])) return;
    // Une tenue exceptionnelle le reste quand on l'améliore : mieux ne doit jamais protéger moins
    for (const t in V.TENUE) if (exc[t] && avant[t]) p.exc[t] = 1;
    p.pvr = null; if (Object.keys(V.TENUE).some(k => p.eq[k] !== avant[k])) this.redire(p);
    if (Object.keys(V.TENUE).every(k => p.eq[k])) this.defi(p, 'tenue'); if (p.eq.armure !== avant.armure) this.defi(p, 'armure');
  };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); for (const t in V.TENUE) p.eq[t] = p.eq[t] || 0; p.pvr = null; return p; },
    // Les autres voient le casque et l'armure
    carteVisite(p) { return [...carteVisite.call(this, p), p.eq.casque || 0, p.eq.armure || 0]; },
    // Ce que la tenue enlève à un coup : les points qui restent sous dix comptent de temps en temps
    amortir(p, d) { const n = V.tenueDe(p).prot / 10, f = Math.floor(n); return Math.max(1, d - f - (alea() < n - f ? 1 : 0)); },
  });
  A.faire = suivre(faire); A.acheter = suivre(acheter);
})(globalThis.V);
