// Plus de variété : armes, potions et monstres en plus. Chargé après equipement.js.
(function (V) {
  const M = V.Monde.prototype, alea = Math.random;

  // ---- Armes ----
  Object.assign(V.ARMES, {
    dague: { nom: 'Dague', role: 'Rôdeur', portee: 28, desc: 'Des coups très rapides, qui frappent parfois deux fois plus fort.' },
    faux: { nom: 'Faux', role: 'Faucheur', portee: 42, desc: 'Un grand balayage qui touche tout devant toi.' },
    arbalete: { nom: 'Arbalète', role: 'Tireur', portee: 185, desc: 'Lente à recharger, mais chaque carreau fait très mal.' },
    sceptre: { nom: 'Sceptre de givre', role: 'Mage', portee: 130, desc: 'Une boule froide qui ralentit tout ce qu’elle touche.' },
  });
  V.CORPS.dague = { r: [20, 25], a: [1.1, 1.6], t: [.2, .3], d: .65, f: [.5, 1], crit: 8 };
  V.CORPS.faux = { r: [34, 40], a: [1.7, 2.4], t: [.42, .56], d: 1.2, f: [1.2, 1.8] };
  Object.assign(V.CADENCE, { arbalete: 1, sceptre: .66 }); V.ECLAT_FROID = [22, 22, 28, 34];
  // Dégâts d'un tir selon le niveau, pièce exceptionnelle comprise
  V.TIR = { arc: n => 1 + n, baton: n => 1 + n, arbalete: n => 2 * (1 + n), sceptre: n => n };
  V.tireur = p => !!(p.eq.arc || p.eq.arbalete);
  const arme = (k, nom, equip, niv, cout, desc, plus) => { V.RECETTES[k] = { nom, cout, equip, niv, desc, ...plus }; }, etabli = { etabli: true }, forge = { forge: true }, acier = { forge: true, savoir: 'metallurgie' };
  arme('dague1', 'Couteau', 'dague', 1, { pierre: 8, bois: 6 }, 'Petit, mais vif.'); arme('dague2', 'Dague de fer', 'dague', 2, { lingot: 4, bois: 4 }, 'Elle tient dans la manche.', etabli); arme('dague3', 'Dague d’acier', 'dague', 3, { lingot: 10, or: 30 }, 'Fine et bien équilibrée.', acier); arme('dague4', 'Dague de diamant', 'dague', 4, { diamant: 4, or: 15 }, 'Une pointe parfaite.', etabli); arme('dague5', 'Dague d’aurore', 'dague', 5, { diamant: 9, lingot: 13, or: 150 }, 'On ne voit qu’un éclair.', forge);
  arme('faux1', 'Vieille faux', 'faux', 1, { bois: 14, pierre: 6 }, 'Elle a surtout connu le blé.'); arme('faux2', 'Faux de fer', 'faux', 2, { lingot: 6, bois: 8 }, 'Une lame large et bien courbe.', etabli); arme('faux3', 'Faux d’acier', 'faux', 3, { lingot: 13, or: 30 }, 'Elle siffle en passant.', acier); arme('faux4', 'Faux de diamant', 'faux', 4, { diamant: 5, or: 20 }, 'Elle coupe même le vent.', etabli); arme('faux5', 'Faux d’aurore', 'faux', 5, { diamant: 11, lingot: 15, or: 150 }, 'Un arc de lumière.', forge);
  arme('arbalete1', 'Arbalète de bois', 'arbalete', 1, { bois: 20, lingot: 3 }, 'Elle tire les mêmes flèches que l’arc.', etabli); arme('arbalete2', 'Arbalète d’acier', 'arbalete', 2, { bois: 15, lingot: 8 }, 'Une corde qu’on tend au pied.', etabli); arme('arbalete3', 'Arbalète de cristal', 'arbalete', 3, { diamant: 5, lingot: 5 }, 'Elle vise presque toute seule.', etabli); arme('arbalete4', 'Arbalète d’aurore', 'arbalete', 4, { diamant: 11, lingot: 12, or: 130 }, 'Un seul carreau suffit souvent.', forge);
  arme('sceptre1', 'Sceptre de givre', 'sceptre', 1, { bois: 12, herbe: 8, or: 15 }, 'Il est froid même en été.', etabli); arme('sceptre2', 'Sceptre de glace', 'sceptre', 2, { diamant: 3, lingot: 4, or: 30 }, 'La glace ne fond jamais.', etabli); arme('sceptre3', 'Sceptre de l’hiver', 'sceptre', 3, { diamant: 10, lingot: 10, or: 120 }, 'Un hiver entier au bout du bras.', forge);
  for (const r of Object.values(V.RECETTES)) if (V.ARMES[r.equip]) { (V.NOMS_ARME[r.equip] = V.NOMS_ARME[r.equip] || {})[r.niv] = r.nom; V.NIV_ARME[r.equip] = Math.max(V.NIV_ARME[r.equip] || 0, r.niv); }

  // ---- Potions : leurs effets s'ajoutent à ceux des objets rares ----
  Object.assign(V.POTIONS, {
    rage: { d: 45, e: ['rage'], txt: 'Ton sang bout.' }, roc: { d: 45, e: ['roc'], txt: 'Ta peau devient dure comme la pierre.' }, frimas: { d: 60, e: ['frimas'], txt: 'Tes mains fument de froid.' },
    fortune: { d: 180, e: ['fortune'], txt: 'Tu te sens en veine.' }, moisson: { d: 180, e: ['moisson'], txt: 'Tes gestes deviennent sûrs.' }, discret: { d: 60, e: ['discret'], txt: 'Tes pas ne font plus de bruit.' },
  });
  Object.assign(V.EFFETS_POTION, { rage: 'Rage', roc: 'Roc', frimas: 'Frimas', fortune: 'Fortune', moisson: 'Moisson', discret: 'Discret' });
  V.POUVOIR_POTION = { rage: { crit: 25 }, roc: { garde: 25 }, frimas: { gel: 60 }, fortune: { bourse: 60, flair: 60 }, moisson: { recolte: 60 } };
  const potion = (k, nom, cout, desc) => { V.RECETTES[k] = { nom, cout, objet: k, n: 1, desc }; };
  potion('rage', 'Potion de rage', { herbe: 4, vivres: 6 }, 'Un coup sur quatre frappe deux fois plus fort, pendant 45 secondes.'); potion('roc', 'Potion de roc', { herbe: 3, pierre: 10 }, 'Pare un coup sur quatre, pendant 45 secondes.'); potion('frimas', 'Potion de frimas', { herbe: 3, laine: 1 }, 'Tes coups ralentissent souvent les monstres, pendant une minute.');
  potion('fortune', 'Potion de fortune', { herbe: 4, or: 8 }, 'Plus d’or et d’objets rares sur les monstres, pendant 3 minutes.'); potion('moisson', 'Potion de moisson', { herbe: 3, bois: 6 }, 'Tu récoltes souvent une ressource de plus, pendant 3 minutes.'); potion('discret', 'Potion de discrétion', { herbe: 3, charbon: 3 }, 'Les monstres te voient de beaucoup moins loin, pendant une minute.');
  // Potions en cours et animal qui accompagne
  V.pouvoirsPlus = (p, actif) => { const l = Object.keys(V.POUVOIR_POTION).filter(actif).map(k => V.POUVOIR_POTION[k]), f = V.FAMILIERS[p.fam && p.fam.c]; if (f && f.e) l.push(f.e); return l; };
  const { pouvoir, frapper, joindre } = M;
  Object.assign(M, {
    // Une ancienne partie n'a ni ces armes ni ces potions
    joindre(...a) { const p = joindre.apply(this, a); for (const k in V.ARMES) p.eq[k] = p.eq[k] || 0; for (const k in V.POTIONS) p.obj[k] = p.obj[k] || 0; return p; },
    pouvoir(p, a) { const c = pouvoir.call(this, p, a), l = V.pouvoirsPlus(p, k => !!p.eff && p.eff[k] > this.t); if (!l.length) return c; const r = { ...c }; for (const e of l) for (const k in e) r[k] = (r[k] || 0) + e[k]; return r; },
    // La grosse gelée se sépare en petites
    frapper(mob, ...r) { frapper.call(this, mob, ...r); const d = V.MONSTRES[mob.k].divise; if (!d || mob.pv > 0 || mob.div || this.mobs.has(mob.id)) return; mob.div = 1; for (let i = 0; i < d[1]; i++) { const a = i / d[1] * 6.28 + alea(), x = mob.x + Math.cos(a) * 12, y = mob.y + Math.sin(a) * 12, ok = this.esp.libre(mob.m, x, y); this.naitre(d[0], mob.m, ok ? x : mob.x, ok ? y : mob.y); } },
  });

  // ---- Mirabelle : jusqu'à l'acier, toujours plus cher que de fabriquer ----
  const VAL = { bois: .6, pierre: .6, laine: 1.8, lingot: 4, herbe: 3, or: 1, vivres: .5, charbon: .8 };
  for (const [k, r] of Object.entries(V.RECETTES)) if (!(k in V.ETAL) && !r.cout.diamant && (r.objet || r.fam || ['dague', 'faux', 'arbalete', 'sceptre'].includes(r.equip))) V.ETAL[k] = Math.round(Object.entries(r.cout).reduce((s, [a, n]) => s + n * VAL[a], 0) * 1.6 + 6);

  // ---- Monstres ----
  Object.assign(V.MONSTRES, {
    taupe: { pv: 5, v: 46, vue: 95, deg: 2, r: 7, or: 3, terre: true }, epouvantail: { pv: 7, v: 32, vue: 100, deg: 2, r: 6, or: 5, elan: 32, elanT: .4 }, grossegelee: { pv: 9, v: 20, vue: 85, deg: 2, r: 11, or: 3, lourd: true, divise: ['gelee', 3] },
    champi: { pv: 5, v: 16, vue: 110, deg: 1, r: 7, or: 4, tir: ['spore', 72, 24, 110, 2] }, grizzli: { pv: 12, v: 46, vue: 75, deg: 3, r: 10, or: 5, viande: 6, elan: 42, elanT: .6, lourd: true },
    sangsue: { pv: 3, v: 52, vue: 90, deg: 1, r: 5, or: 2, meute: 3 }, sorciere: { pv: 7, v: 34, vue: 135, deg: 1, r: 6, or: 9, tir: ['spore', 98, 40, 135, 1.7] }, yeti: { pv: 14, v: 36, vue: 115, deg: 3, r: 11, or: 10, lourd: true, elan: 90, elanT: .75, charge: .6 },
    vautour: { pv: 4, v: 68, vue: 125, deg: 2, r: 7, or: 3, vole: true, elan: 56, elanT: .35 }, chacal: { pv: 4, v: 74, vue: 130, deg: 1, r: 6, or: 3, elan: 46, elanT: .3, meute: 3 }, troll: { pv: 16, v: 26, vue: 105, deg: 3, r: 11, or: 12, lourd: true, saute: 88 },
    pirate: { pv: 7, v: 48, vue: 115, deg: 2, r: 6, or: 9, elan: 36, elanT: .34 }, meduse: { pv: 4, v: 26, vue: 105, deg: 2, r: 7, or: 3, vole: true }, diablotin: { pv: 5, v: 56, vue: 130, deg: 2, r: 6, or: 6, vole: true, tir: ['flamme', 104, 36, 125, 1.9] }, magma: { pv: 8, v: 24, vue: 95, deg: 3, r: 9, or: 6, feu: true, lourd: true },
    rampant: { pv: 6, v: 48, vue: 95, deg: 2, r: 8, or: 5, elan: 34, elanT: .4 },
  });
  V.SOUTERRAINS = ['taupe', 'rampant', 'champi', 'rampant'];
  const F = (b, jour, nuit) => { V.FAUNE[b].jour.push(...jour); V.FAUNE[b].nuit.push(...nuit); };
  F('plaine', ['taupe', 'grossegelee'], ['epouvantail', 'taupe']); F('foret', ['champi', 'grizzli'], ['champi', 'grizzli']); F('marais', ['sangsue', 'grossegelee'], ['sorciere', 'sangsue']); F('neige', ['yeti'], ['yeti']);
  F('desert', ['vautour', 'chacal'], ['chacal', 'epouvantail']); F('monts', ['troll', 'vautour'], ['troll']); F('iles', ['pirate', 'meduse'], ['pirate', 'meduse']); F('volcan', ['diablotin', 'magma'], ['diablotin', 'magma']);
  Object.assign(V.NOMS_MOB, { taupe: 'taupes', epouvantail: 'épouvantails', grossegelee: 'grosses gelées', champi: 'champignards', grizzli: 'grizzlis', sangsue: 'sangsues', sorciere: 'sorcières', yeti: 'yétis', vautour: 'vautours', chacal: 'chacals', troll: 'trolls', pirate: 'pirates', meduse: 'méduses volantes', diablotin: 'diablotins', magma: 'gelées de lave', rampant: 'mille-pattes' });
  Object.assign(V.BETES, { taupe: 'Taupe géante', epouvantail: 'Épouvantail', grossegelee: 'Grosse gelée', champi: 'Champignard', grizzli: 'Grizzli', sangsue: 'Sangsue', sorciere: 'Sorcière des marais', yeti: 'Yéti', vautour: 'Vautour', chacal: 'Chacal', troll: 'Troll des cimes', pirate: 'Pirate', meduse: 'Méduse volante', diablotin: 'Diablotin', magma: 'Gelée de lave', rampant: 'Mille-pattes' });
  V.DEFIS.arsenal = 'Posséder six armes différentes';
  const A = V.ACTIONS; for (const k of ['faire', 'acheter']) { const f = A[k]; A[k] = function (p, m) { f.call(this, p, m); if (Object.keys(V.ARMES).filter(a => p.eq[a]).length > 5) this.defi(p, 'arsenal'); }; }
})(globalThis.V);
