// Un monde plus vivant : météo qui compte, habitants qui ont un nom, compagnon, petites aventures. Chargé après societe.js.
(function (V) {
  const { T, C, N } = V, TAU = Math.PI * 2, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pris = l => l[ent(l.length)];

  // ---- Météo : elle se déduit de l'heure et de la carte, donc tout le monde voit la même ----
  V.PERIODE = 200;
  V.TEMPS = {
    clair: ['Temps clair', ''],
    pluie: ['Pluie', 'Le poisson mord plus vite et les fermes donnent davantage, mais le feu faiblit.'],
    neige: ['Neige', ''],
    froid: ['Grand froid', 'Les lacs et les rivières gèlent : on peut marcher dessus !'],
    brume: ['Brouillard', 'Les monstres te voient de moins loin, et des créatures rares se montrent.'],
    sable: ['Vent de sable', 'Les monstres te voient de moins loin.'],
    cendres: ['Pluie de cendres', ''],
  };
  const CLIMAT = {
    royaume: { pluie: .2, brume: .06 }, plaine: { pluie: .2, brume: .08 }, foret: { pluie: .2, brume: .12 }, marais: { pluie: .18, brume: .25 }, neige: { neige: .3, froid: .32 },
    desert: { sable: .24 }, monts: { pluie: .12, froid: .2, brume: .1 }, iles: { pluie: .22, brume: .1 }, volcan: { cendres: .3 },
  };
  // k : le temps qu'il fait, f : sa force de 0 à 1, reste : secondes avant qu'il change
  V.meteo = function (m, t) {
    if (!V.surf(m) || V.sombre(m)) return { k: 'clair', f: 0, reste: 0 }; const n = Math.floor(t / V.PERIODE), u = t - n * V.PERIODE, reste = V.PERIODE - u, c = V.climat ? V.climat(CLIMAT[V.biome(m)] || CLIMAT.royaume, V.biome(m), n * V.PERIODE) : CLIMAT[V.biome(m)] || CLIMAT.royaume;
    let h = n ? V.hash(n, m, 61) : 1, k = 'clair'; for (const q in c) { if (h < c[q]) { k = q; break; } h -= c[q]; }
    return { k, f: k === 'clair' ? 0 : Math.min(1, u / 12, reste / 12), reste };
  };
  V.gele = (m, t) => { const q = V.meteo(m, t); return q.k === 'froid' && q.f > .5; };

  Object.assign(V.MONSTRES, {
    cerfbrume: { pv: 6, v: 76, vue: 105, deg: 0, r: 7, or: 12, fuit: true, rare: 'le cerf de brume' },
    renardgivre: { pv: 9, v: 74, vue: 120, deg: 2, r: 7, or: 14, elan: 56, elanT: .4, rare: 'le renard de givre' },
  });
  Object.assign(V.DEFIS, { glace: 'Marcher sur un lac gelé', rare: 'Approcher une créature rare', compagnon: 'Partir avec un compagnon', aventure: 'Réussir une petite aventure', dixav: 'Réussir dix petites aventures' });

  // ---- Habitants ----
  V.PRENOMS = 'Lise Aubin Romane Basile Odile Firmin Suzon Gaspard Mathilde Colin Perrine Anselme Jeanne Lubin Agathe Thibaud Clarisse Renaud Margot Eloi Blanche Hugon Solène Martin Isaure Gildas Violette Armand Colette Nicaise Fanchon Rémi Adèle Lazare Marion Tancrède Hélène Josse Ninon Ambroise Pauline Régis Aude Corentin Lucie Barnabé Flore Émeric Berthe Vivien'.split(' ');
  V.CARACTERES = {
    joyeux: ['Toujours de bonne humeur', ['Encore une belle journée, non ? Même quand il pleut, je trouve.', 'J’ai appris une chanson ce matin. Je n’ai pas encore les paroles.', 'On est bien, ici. Je le dis à tout le monde.']],
    ronchon: ['Ronchonne sans cesse', ['Hmpf. Au moins, toi, tu travailles.', 'De mon temps, les murs étaient plus droits.', 'Je ne me plains pas. Je constate.']],
    gourmand: ['Pense surtout à manger', ['Ça sent la soupe, ou c’est moi qui rêve ?', 'Un royaume, ça se juge à ses tartes.', 'Si tu passes au marché, pense à moi. Enfin, à nous.']],
    reveur: ['La tête dans les nuages', ['Tu as vu les nuages ? L’un d’eux avait ton nez.', 'Je me demande ce qu’il y a derrière la dernière porte.', 'La nuit, on dirait que les bornes chantent.']],
    brave: ['Ne craint presque rien', ['Les vesses ne me font pas peur. Les chauves-souris, un peu.', 'S’il y a du danger, appelle-moi.', 'J’ai chassé un sanglier avec un balai. Le balai a gagné.']],
    bavard: ['Parle pour deux', ['Justement, je disais à la voisine que tu passerais, et elle me disait que non, et te voilà !', 'Tu connais l’histoire du meunier et de l’oie ? Non ? Assieds-toi.', 'Je ne répète jamais les secrets. Sauf les bons.']],
    timide: ['Timide', ['Oh ! Bonjour. Pardon. Bonjour.', 'Je préfère les moutons aux gens. Mais toi, ça va.', 'Je t’ai gardé une place près du feu. Si tu veux.']],
    curieux: ['Pose mille questions', ['C’est vrai, ce qu’on raconte sur les mines ? C’était comment ?', 'J’ai compté les pas jusqu’à la porte. Il y en a trop.', 'Montre-moi ton sac. Juste pour voir.']],
  };
  // Ce que chacun sait faire en chemin, selon son métier préféré
  V.COMPAGNONS = { bois: ['Se bat', 'Frappe les monstres qui t’approchent.'], pierre: ['Porte', 'T’aide à récolter davantage.'], vivres: ['Porte', 'T’aide à récolter davantage.'], savoir: ['Soigne', 'Te rend des cœurs quand tu es mal en point.'] };
  V.METIER_HAB = { bois: 'couper du bois', pierre: 'tailler la pierre', vivres: 'travailler aux champs', savoir: 'lire et étudier' };
  V.niveauComp = xp => Math.min(3, Math.floor((xp || 0) / 40));

  // ---- Petites aventures ----
  V.PNJ.push({ id: 'tableau', nom: 'Tableau des aventures', x: 127.5, y: 150.6, look: 0, m: 0, objet: 'tableau' });
  const PERDUS = ['une bague gravée', 'un cahier de recettes', 'une clé rouillée', 'un sabot de bois', 'une poupée de chiffon', 'une flûte fendue', 'une carte à demi effacée', 'un médaillon'];
  const GENS = ['La boulangère', 'Le meunier', 'Une vieille dame', 'Un marchand pressé', 'Le garde de nuit', 'Une bergère', 'Le puisatier', 'Un enfant du village'];
  V.NOMS_MOB = { gelee: 'gelées', gobelin: 'gobelins', sanglier: 'sangliers', guepe: 'guêpes', souchot: 'souchots', crapaud: 'crapauds', araignee: 'araignées', loup: 'loups', givre: 'esprits de givre', squelette: 'squelettes', scorpion: 'scorpions', momie: 'momies', bouc: 'boucs', crabe: 'crabes', salamandre: 'salamandres', vesse: 'vesses', chauve: 'chauves-souris' };
  V.butAventure = c => c.t === 'chasse' ? c.but + ' (' + (c.fait || 0) + '/' + c.n + ')' : c.but;

  const A = V.ACTIONS, jour = () => Math.floor(Date.now() / 864e5);
  Object.assign(V.Monde.prototype, {
    // ---- Météo ------------------------------------------------------------
    temps(m) { return V.meteo(m, this.t); },
    // Dans la brume ou le sable, les monstres voient moins loin
    flou(m) { const q = this.temps(m); return q.k === 'brume' || q.k === 'sable' ? 1 - .4 * q.f : 1; },
    mouille(m) { const q = this.temps(m); return q.k === 'pluie' && q.f > .5; },
    ticMeteo() {
      const cartes = new Set([...this.joueurs.values()].map(p => p.m).filter(V.surf)), g = this.esp.gel;
      for (const m of cartes) {
        if (V.gele(m, this.t)) {
          g.add(m); const r = this.temps(m).reste; for (const p of this.joueurs.values()) if (p.m === m && this.esp.c(m, Math.floor(p.x / T), Math.floor(p.y / T)) === C.EAU) { if (!p.drap.palmes) this.defi(p, 'glace'); if (r < 24 && p.craque !== Math.floor(this.t / V.PERIODE)) { p.craque = Math.floor(this.t / V.PERIODE); p.envoyer({ k: 'alerte', txt: 'La glace craque. Regagne la rive !' }); } }
        } else if (g.delete(m)) this.degel(m);
      }
      for (const m of [...g]) if (!cartes.has(m)) g.delete(m);
    },
    degel(m) {
      const eau = o => this.esp.c(m, Math.floor(o.x / T), Math.floor(o.y / T)) === C.EAU; for (const o of [...this.mobs.values()]) if (o.m === m && eau(o)) this.mobs.delete(o.id);
      for (const p of this.joueurs.values()) if (p.m === m && !this.esp.libre(m, p.x, p.y, p.drap)) { this.rive(p); this.replacer(p); this.dire(p, 'La glace a fondu. Tu regagnes la rive, trempé mais entier.'); }
    },
    rive(p) {
      const x = Math.floor(p.x / T), y = Math.floor(p.y / T); for (let r = 1; r < 60; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a += Math.abs(b) === r ? 1 : 2 * r) { const px = (x + a + .5) * T, py = (y + b + .5) * T; if (this.esp.c(p.m, x + a, y + b) !== C.LAVE && this.esp.libre(p.m, px, py, p.drap)) { p.x = px; p.y = py; p.bud = 60; return; } } this.versFoyer(p);
    },
    // Le mauvais temps fait sortir les créatures rares
    creatureRare(m) { const q = this.temps(m), k = q.k === 'brume' ? 'cerfbrume' : q.k === 'froid' ? 'renardgivre' : null; return k && q.f > .6 && alea() < .14 && ![...this.mobs.values()].some(o => o.m === m && V.MONSTRES[o.k].rare) ? k : null; },
    // Appelé pour chaque joueur qui a pris part à la chasse
    prise(p, mob) {
      const s = V.MONSTRES[mob.k]; if (s.rare) { this.gagner(p, 'diamant', 1, mob.x, mob.y - 14); this.gagner(p, 'herbe', 3, mob.x, mob.y - 20); this.defi(p, 'rare'); this.honorer(p, 3); }
      const c = p.av && p.av.cours; if (!c) return; if (c.t === 'chasse' && c.k === mob.k && V.niveau(mob.m) >= V.niveau(c.m)) { c.fait = (c.fait || 0) + 1; p.sale = true; if (c.fait >= c.n) this.finirAventure(p); }
    },

    // ---- Habitants --------------------------------------------------------
    // La liste suit le nombre d'habitants ; un compagnon en voyage ne disparaît jamais
    peupler(v) {
      if (v.cite) return; const h = v.hab = v.hab || [], partis = new Set(v.membres.map(c => (this.ficheDe(c) || {}).comp).filter(Boolean)), K = Object.keys(V.METIER_HAB), CA = Object.keys(V.CARACTERES);
      while (h.length < v.pop) { const pris1 = new Set(h.map(q => q.nom)), libres = V.PRENOMS.filter(n => !pris1.has(n)); h.push({ id: this.nid++, nom: libres.length ? pris(libres) : pris(V.PRENOMS), met: h.length === 0 ? 'bois' : h.length === 1 ? 'savoir' : pris(K), car: pris(CA), look: ent(3), xp: 0 }); }
      while (h.length > v.pop) { let i = h.length - 1; while (i > 0 && partis.has(h[i].id)) i--; h.splice(i, 1); }
      // Chacun va d'abord au métier qu'il préfère
      for (const q of h) q.p = ''; const n = { ...v.postes }; for (const q of h) if (n[q.met] > 0) { q.p = q.met; n[q.met]--; } for (const r in n) for (const q of h) if (n[r] > 0 && !q.p) { q.p = r; n[r]--; }
    },
    // Bras au travail : qui aime son métier en fait un quart de plus
    bras(v, r) { return (v.postes[r] || 0) + .25 * (v.hab || []).filter(q => q.p === r && q.met === r).length; },
    // Ce que le village a vécu depuis la dernière visite
    cliche(p) { const v = this.vil(p); return v ? { v: v.id, pop: v.pop, st: Object.fromEntries(Object.entries(v.stock).map(([r, n]) => [r, Math.floor(n)])) } : null; },
    retour(p, avant, snap) {
      const v = this.vil(p), s = Math.floor((Date.now() - avant) / 1000); if (!v || !snap || snap.v !== v.id || s < 600 || !v.hab || !v.hab.length) return;
      const plus = Object.keys(V.RES).map(r => [r, Math.floor(v.stock[r]) - (snap.st[r] || 0)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), d = v.pop - snap.pop, q = pris(v.hab), h = Math.floor(s / 3600), duree = h >= 48 ? Math.floor(h / 24) + ' jours' : h > 1 ? h + ' heures' : h ? 'une heure' : Math.floor(s / 60) + ' minutes';
      if (!plus.length && d <= 0) return; p.envoyer({ k: 'dlg', nom: q.nom + ', de ' + v.nom, txt: 'Te revoilà ! Pendant ton absence (' + duree + '), ' + (plus.length ? 'nous avons mis de côté ' + plus.map(([r, n]) => n + ' ' + V.RES[r].toLowerCase()).join(', ') + '.' : 'nous n’avons pas chômé.') + (d > 0 ? ' Et ' + (d > 1 ? d + ' nouveaux se sont installés' : 'quelqu’un s’est installé') + ' : ' + v.hab.slice(-d).map(o => o.nom).join(', ') + '.' : '') });
    },
    // Le village a continué, au ralenti, pendant que le jeu était fermé : deux heures de travail au plus
    rattraper(fin) { const n = Math.min(720, Math.floor((Date.now() - fin) / 10000)); if (!(n > 0) || ![...this.villages.values()].some(v => !v.cite)) return; for (let i = 0; i < n; i++) this.economie(); },

    // ---- Compagnon --------------------------------------------------------
    habDe(p) { const v = this.vil(p); return p.comp && v && v.hab ? v.hab.find(q => q.id === p.comp) || null : null; },
    role(h) { return V.COMPAGNONS[h.met][0]; },
    progres(p, h) { const a = V.niveauComp(h.xp); h.xp = (h.xp || 0) + 1; if (V.niveauComp(h.xp) > a) { this.dire(p, h.nom + ' a pris de l’assurance à tes côtés.'); this.vSale(this.vil(p)); } },
    ticCompagnons(dt) {
      for (const id of [...this.compas.keys()]) if (!this.joueurs.has(id)) this.compas.delete(id);
      for (const p of this.joueurs.values()) {
        const h = this.habDe(p); let c = this.compas.get(p.id); if (!h) { if (p.comp) { p.comp = 0; p.sale = true; } if (c) this.compas.delete(p.id); continue; }
        if (!c || c.hab !== h.id) this.compas.set(p.id, c = { id: this.nid++, hab: h.id, nom: h.nom, look: h.look, m: -1, x: 0, y: 0, dir: 1, marche: 0, cd: 0 });
        if (c.m !== p.m || dist(c, p) > 150) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)); c.m = p.m; [c.x, c.y] = l || [p.x, p.y]; }
        if (p.terre && p.sauve && p.sauve < this.t) { p.terre = 0; p.sauve = 0; p.pv = Math.ceil(p.pvMax / 3); p.inv = this.t + 2.5; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.dire(p, h.nom + ' t’a relevé !'); this.progres(p, h); }
        const niv = V.niveauComp(h.xp), role = this.role(h); let bx = p.x, by = p.y, arret = 24;
        if (role === 'Soigne' && p.pv > 0 && p.pv < p.pvMax && c.cd < this.t && dist(c, p) < 90) { c.cd = this.t + 9 - niv * 1.5; p.pv = Math.min(p.pvMax, p.pv + 1); p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.progres(p, h); }
        if (role === 'Se bat') {
          let o = null, d = 85; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== p.m || s.fuit || s.cache && q.st === 'erre' || q.st === 'terre' || q.st === 'saut') continue; const e = dist(q, p); if (e < d) { d = e; o = q; } }
          if (o) { bx = o.x; by = o.y; arret = 12 + V.MONSTRES[o.k].r; if (c.cd < this.t && dist(c, o) < arret + 5) { c.cd = this.t + 1.1; const a = Math.atan2(o.y - c.y, o.x - c.x); c.dir = Math.abs(Math.cos(a)) >= Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 0 : 2) : Math.sin(a) > 0 ? 1 : 3; this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(a * 100) / 100, 'epee']); this.frapper(o, 1 + niv, Math.cos(a), Math.sin(a), p, 'epee', .6); this.progres(p, h); } }
        }
        const dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
        if (L > arret) { const v = Math.min(L - arret + 2, (L > 60 ? 125 : 88) * dt), ox = c.x, oy = c.y; this.esp.bouger(c, dx / L * v, dy / L * v, p.drap, 4, true); if (Math.abs(c.x - ox) + Math.abs(c.y - oy) > .3) { c.marche = 1; c.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3; } else c.bloque = (c.bloque || 0) + dt; if (c.marche) c.bloque = 0; else if (c.bloque > 1.5 && dist(c, p) > 40) { c.m = -1; c.bloque = 0; } }
      }
    },
    // Le compagnon peut te relever, mais pas deux fois de suite
    secours(p) { const h = this.habDe(p); if (!h || !this.compas.has(p.id) || (p.cdR || 0) > this.t) return false; p.cdR = this.t + 240; p.sauve = this.t + 3.5; return true; },
    aide(p, r) { const h = this.habDe(p); if (!h || r === 'diamant' || this.role(h) !== 'Porte' || alea() > .3 + .08 * V.niveauComp(h.xp)) return 0; this.progres(p, h); return 1; },

    // ---- Petites aventures ------------------------------------------------
    presTableau(p) { const n = V.PNJ.find(q => q.id === 'tableau'); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 4 * T) return true; const b = this.batProche(p, 'foyer', 7), v = b && this.villages.get(b.v); return !!v && (v.cite || v.id === p.village); },
    offrir(p) {
      const m = p.m, niv = V.niveau(m), gain = b => Math.round(b * (1 + niv * .35)), qui = () => pris(GENS), faune = V.FAUNE[V.biome(m)], proies = [...new Set(faune ? faune.jour : ['gobelin', 'gelee', 'sanglier'])].filter(k => V.NOMS_MOB[k] && !V.MONSTRES[k].fuit);
      const F = {
        chasse: () => { const k = pris(proies), n = V.MONSTRES[k].pv < 4 ? 4 : 3; return { titre: 'Trop près du village', k, n, or: gain(16), but: 'Chasse ' + n + ' ' + V.NOMS_MOB[k], txt: qui() + ' ne dort plus : des ' + V.NOMS_MOB[k] + ' rôdent dans les environs. Il faudrait en chasser ' + n + '.' }; },
        livrer: () => { const [r, n] = pris([['bois', 15], ['pierre', 12], ['vivres', 14], ['herbe', 5], ['charbon', 5]]); return { titre: 'Il manque un peu de tout', r, n, or: gain(18), but: 'Rapporte ' + n + ' ' + V.RES[r].toLowerCase() + ' à un tableau d’aventures', txt: qui() + ' cherche ' + n + ' ' + V.RES[r].toLowerCase() + '. C’est mieux payé qu’au marché.' }; },
        lettre: () => { const [a, b] = V.region(m), l = V.PNJ.filter(n => n.m && !n.objet && V.hameau(n.m) && n.m !== m).map(n => { const [c, d] = V.region(n.m); return [Math.abs(a - c) + Math.abs(b - d), n]; }).sort((x, y) => x[0] - y[0]).slice(0, 8), n = pris(l)[1]; return { titre: 'Une lettre à porter', pnj: n.id, or: gain(20), but: 'Porte la lettre à ' + n.nom + ', ' + V.hameau(n.m).nom, txt: qui() + ' voudrait faire porter une lettre à ' + n.nom + ', à ' + V.hameau(n.m).nom + '. Elle sent la lavande.' }; },
        perdu: () => { const o = pris(PERDUS); return { titre: 'Perdu en chemin', or: gain(16), but: 'Retrouve ' + o + ', là où pointe la flèche', txt: qui() + ' a perdu ' + o + ' dans la campagne, et y tient beaucoup.' }; },
        camp: () => ({ titre: 'Un feu de camp suspect', or: gain(26), but: 'Va au camp des brigands et chasse-les', txt: 'De la fumée monte non loin d’ici. Des gobelins ont dressé un camp, avec un chef plus gros que les autres.' }),
      };
      const l = Object.keys(F); for (let i = l.length; i--;) { const j = ent(i + 1); [l[i], l[j]] = [l[j], l[i]]; } p.av = { ...(p.av || { faits: 0 }), m, offres: l.slice(0, 3).map(t => ({ t, m, ...F[t]() })) }; p.sale = true;
    },
    // Un endroit où l'on peut vraiment aller à pied, à une minute de marche environ
    lieuProche(p, a = 26, b = 50) {
      const w = V.larg(p.m), x0 = Math.floor(p.x / T), y0 = Math.floor(p.y / T), vus = new Map([[y0 * w + x0, 0]]), file = [[x0, y0]], bons = [];
      for (let i = 0; i < file.length && i < 9000; i++) { const [x, y] = file[i], d = vus.get(y * w + x); if (d >= a && Math.hypot(x - x0, y - y0) > a * .6 && !this.esp.reserve(p.m, x, y) && ![...this.villages.values()].some(v => v.m === p.m && Math.hypot(v.x - x, v.y - y) < 17)) bons.push([x, y]); if (d >= b) continue; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + v) * w + x + u; if (x + u < 2 || y + v < 2 || x + u > N - 3 || y + v > N - 3 || vus.has(k) || this.esp.c(p.m, x + u, y + v) === C.LAVE || this.esp.c(p.m, x + u, y + v) === C.EAU || !this.esp.libre(p.m, (x + u + .5) * T, (y + v + .5) * T, {})) continue; vus.set(k, d + 1); file.push([x + u, y + v]); } }
      return bons.length ? pris(bons) : null;
    },
    finirAventure(p) {
      const c = p.av.cours; p.av.cours = null; p.av.faits++; p.av.offres = []; p.res.or += c.or; const d = pris([['potion', 1], ['repas', 2], ['fleche', 8]]); if (d[0] !== 'fleche' || V.tireur(p)) p.obj[d[0]] += d[1]; else p.obj.repas += 2;
      const q = this.duJour(p); if ((q.av = (q.av || 0) + 1) <= 10) this.honorer(p, 3); p.sale = true; p.envoyer({ k: 'fini', n: c.titre, d: 'Aventure réussie, ' + c.or + ' or' }); this.defi(p, 'aventure'); if (p.av.faits >= 10) this.defi(p, 'dixav'); p.envoyer({ k: 'avfin' });
    },
    ticAventures() {
      for (const p of this.joueurs.values()) {
        const c = p.av && p.av.cours; if (!c || !c.x || p.m !== c.m || p.pv <= 0) continue; const d = Math.hypot((c.x + .5) * T - p.x, (c.y + .5) * T - p.y);
        if (c.t === 'perdu' && d < 1.7 * T) this.finirAventure(p);
        else if (c.t === 'camp') {
          const E = p.camp && p.camp.c === c.x * 1000 + c.y ? p.camp : null;
          if (!E && d < 13 * T) { const l = []; p.camp = { c: c.x * 1000 + c.y, l }; for (let i = 0; i < 4; i++) { const a = i * TAU / 4, x = (c.x + .5 + Math.cos(a) * (i ? 1.6 : 0)) * T, y = (c.y + .5 + Math.sin(a) * (i ? 1.6 : 0)) * T, o = this.naitre('gobelin', c.m, x, y, { brigand: p.id }); if (!i) { o.pv = o.pvm = Math.round(o.pv * 3); o.plus = (o.plus || 0) + 1; } l.push(o.id); } this.dire(p, 'Le camp est là. Ils t’ont vu !'); }
          else if (E && E.l.every(i => !this.mobs.has(i))) { p.camp = null; if ((c.tues || 0) >= 4) this.finirAventure(p); else c.tues = 0; }   // partis trop loin : ils reviendront
        }
      }
    },
    ticVivant(dt) {
      this.ticCompagnons(dt); if ((this.accViv = (this.accViv || 0) + dt) > .4) { this.accViv = 0; this.ticMeteo(); this.ticAventures(); }
    },
  });

  Object.assign(A, {
    compagnon(p, m) {
      if (!m.id) { p.comp = 0; p.sale = true; return; } const v = this.vil(p), h = v && v.hab && v.hab.find(q => q.id === m.id); if (!h) return; if (v.membres.some(c => c !== p.cle && (this.ficheDe(c) || {}).comp === h.id)) return this.dire(p, h.nom + ' voyage déjà avec quelqu’un d’autre.');
      if (V.surf(p.m) ? p.m !== v.m || Math.hypot((v.x + 1.5) * T - p.x, (v.y + 1.5) * T - p.y) > 26 * T : true) return this.dire(p, 'Va chercher ' + h.nom + ' à ' + v.nom + '.');
      p.comp = h.id; p.sale = true; this.vSale(v); this.dire(p, h.nom + ' t’accompagne.'); this.defi(p, 'compagnon');
    },
    avVoir(p) { if (!this.presTableau(p)) return this.dire(p, 'Approche-toi d’un tableau d’aventures ou d’un Foyer.'); this.avLivrer(p); if (!p.av || !p.av.offres.length || p.av.m !== p.m) this.offrir(p); p.envoyer({ k: 'panneau', p: 'aventures' }); },
    avAutres(p) { if (!this.presTableau(p) || p.cdAv > this.t) return; p.cdAv = this.t + 5; this.offrir(p); },
    avPrendre(p, m) {
      if (!this.presTableau(p) || !p.av || p.av.m !== p.m) return; const o = p.av.offres[m.n | 0]; if (!o) return; const c = { ...o };
      if (o.t === 'perdu' || o.t === 'camp') { const l = this.lieuProche(p); if (!l) { this.offrir(p); return this.dire(p, 'La trace s’est perdue. Voici d’autres demandes.'); } [c.x, c.y] = l; }
      p.av.cours = c; p.camp = null; p.sale = true; p.envoyer({ k: 'avpris' }); this.avLivrer(p);
    },
    avLaisser(p) { if (p.av && p.av.cours) { p.av.cours = null; p.sale = true; } },
  });
  // On livre en revenant à n'importe quel tableau, si l'on a de quoi
  V.Monde.prototype.avLivrer = function (p) { const c = p.av && p.av.cours; if (c && c.t === 'livrer' && this.presTableau(p) && this.peut(p, { [c.r]: c.n })) { this.payer(p, { [c.r]: c.n }); this.finirAventure(p); } };
})(globalThis.V);
