// Objets rares et talents d'arme. Chargé après vivant.js. Tout se gagne en jouant : rien ne s'achète.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, ent = n => Math.floor(alea() * n), possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  V.PORTER = { anneau: 'Anneau', cape: 'Cape', talisman: 'Talisman' };
  V.QUALITES = [null, ['Simple', '#cfdeec'], ['Rare', '#7fc4ff'], ['Précieux', '#d9a8ff'], ['Légendaire', '#ffc65a']];
  V.SAC_RARE = 24;
  // [texte, valeur de base, qualité d'emplacement] ; la valeur grandit avec le danger de la carte
  V.EFFETS = {
    force: ['+# % de dégâts', 8, ['anneau', 'talisman']], crit: ['# % de chances de frapper deux fois plus fort', 5, ['anneau']], soif: ['# % de chances de reprendre un demi-cœur en gagnant', 9, ['anneau', 'talisman']],
    gel: ['# % de chances de ralentir le monstre', 12, ['anneau', 'cape']], garde: ['# % de chances de parer', 5, ['cape', 'talisman']], vitesse: ['+# % de vitesse', 3, ['cape']],
    regen: ['Reprend un demi-cœur toutes les # secondes', 2, ['cape', 'talisman']], recolte: ['# % de chances de récolter 1 de plus', 11, ['anneau', 'cape']], bourse: ['+# % d’or sur les monstres', 14, ['anneau', 'talisman']], flair: ['+# % de chances de trouver des objets rares', 10, ['talisman', 'cape']],
  };
  V.PLAFONDS = { crit: 40, soif: 60, garde: 35, vitesse: 12, gel: 80, regen: 12, force: 90, recolte: 90, bourse: 150, flair: 120 };
  const LIEUX = { plaine: 'des prés', foret: 'des ronces', marais: 'des brumes', neige: 'du givre', desert: 'des dunes', monts: 'des cimes', iles: 'des marées', volcan: 'des braises' };
  // Une pièce légendaire par paysage, toujours avec les mêmes pouvoirs
  V.LEGENDES = {
    plaine: ['talisman', 'Épi d’or de Pelville', { bourse: 40, recolte: 25, regen: 4 }], foret: ['cape', 'Écorce du Vieux Chêne', { garde: 14, regen: 5, recolte: 20 }], marais: ['anneau', 'Œil de feu follet', { crit: 13, soif: 22, gel: 20 }], neige: ['cape', 'Fourrure du premier hiver', { gel: 35, garde: 11, vitesse: 5 }],
    desert: ['anneau', 'Sceau du roi oublié', { force: 22, bourse: 35, crit: 8 }], monts: ['talisman', 'Corne des sommets', { force: 20, garde: 10, soif: 15 }], iles: ['cape', 'Voile du dernier capitaine', { vitesse: 9, flair: 30, bourse: 25 }], volcan: ['anneau', 'Cœur de cendre', { force: 28, crit: 10, soif: 18 }],
  };
  V.nomObjet = o => o.q === 4 ? V.LEGENDES[o.b][1] : V.PORTER[o.t] + ' ' + LIEUX[o.b];
  V.texteEffets = e => Object.entries(e).map(([k, n]) => V.EFFETS[k][0].replace('#', k === 'regen' ? Math.round(100 / n) : n));
  V.forger = (m, chance = 0, mini = 1) => {
    if (V.DONJONS[m]) m = V.DONJONS[m].m;
    const n = Math.max(0, V.niveau(m)), h = V.biome(m), b = LIEUX[h] ? h : 'plaine', r = alea() * 100 / (1 + chance / 100); let q = r < 1 + n * .4 ? 4 : r < 9 + n * 1.5 ? 3 : r < 40 ? 2 : 1; q = Math.max(q, mini);
    if (q === 4) return { t: V.LEGENDES[b][0], q, b, n, e: { ...V.LEGENDES[b][2] } };
    const t = Object.keys(V.PORTER)[ent(3)], l = Object.keys(V.EFFETS).filter(k => V.EFFETS[k][2].includes(t)), e = {};
    for (let i = 0; i < q; i++) { const k = l.splice(ent(l.length), 1)[0]; e[k] = Math.max(1, Math.round(V.EFFETS[k][1] * (.8 + alea() * .4) * (1 + n * .08))); }
    return { t, q, b, n, e };
  };
  V.recyclage = o => o.q === 4 ? { or: 60, diamant: 2 } : { or: [0, 5, 12, 28][o.q] + o.n };

  /* Talents : à 20, 45 puis 70 dans une arme, on choisit une voie sur deux. Ils ne servent qu'avec cette arme. */
  V.PALIERS = [20, 45, 70];
  V.TALENTS = {
    epee: ['epee', [['Tranchant', '+20 % de dégâts.', { force: 20 }], ['Œil vif', '12 % de chances de frapper deux fois plus fort.', { crit: 12 }]], [['Second souffle', 'Une victoire sur trois rend un demi-cœur.', { soif: 33 }], ['Garde haute', '10 % de chances de parer.', { garde: 10 }]], [['Coup de grâce', 'Dégâts doublés sur un monstre presque vaincu.', { grace: 1 }], ['Maître d’armes', '+30 % de dégâts.', { force: 30 }]]],
    arc: ['arc', [['Flèches lourdes', '+20 % de dégâts.', { force: 20 }], ['Économe', 'Une flèche sur trois n’est pas perdue.', { econome: 33 }]], [['Pointes de givre', 'Une flèche sur deux ralentit sa cible.', { gel: 50 }], ['Œil de faucon', '15 % de chances de frapper deux fois plus fort.', { crit: 15 }]], [['Coup de grâce', 'Dégâts doublés sur un monstre presque vaincu.', { grace: 1 }], ['Pas de chasseur', '+30 % de dégâts.', { force: 30 }]]],
    baton: ['magie', [['Brasier', '+20 % de dégâts.', { force: 20 }], ['Grand souffle', 'Les boules éclatent un quart plus large.', { ample: 25 }]], [['Étincelle', '15 % de chances de frapper deux fois plus fort.', { crit: 15 }], ['Flamme vive', 'Une victoire sur trois rend un demi-cœur.', { soif: 33 }]], [['Tempête', 'Les boules éclatent bien plus large.', { ample: 40 }], ['Incendie', '+30 % de dégâts.', { force: 30 }]]],
    lanterne: ['lumiere', [['Grande clarté', 'Le cercle de lumière est un cinquième plus large.', { ample: 20 }], ['Lumière vive', '+30 % de dégâts.', { force: 30 }]], [['Mains douces', 'Tes soins rendent un demi-cœur de plus.', { soin: 1 }], ['Veille', '12 % de chances de parer.', { garde: 12 }]], [['Aurore', 'Tes soins reviennent une seconde plus tôt.', { hate: 1 }], ['Éblouir', '+40 % de dégâts.', { force: 40 }]]],
  };
  // Pouvoirs d'un joueur, avec l'arme donnée : objets portés, puis talents de cette arme
  V.pouvoirs = (p, arme) => {
    const r = {}, plus = e => { for (const k in e) r[k] = (r[k] || 0) + e[k]; }; for (const t in V.PORTER) { const o = (p.rar || []).find(q => q.i === (p.porte || {})[t]); if (o) plus(o.e); }
    if (V.TALENTS[arme]) ((p.tal || {})[arme] || []).forEach((c, i) => { const q = V.TALENTS[arme][i + 1][c]; if (q) plus(q[2]); }); for (const k in V.PLAFONDS) if (r[k] > V.PLAFONDS[k]) r[k] = V.PLAFONDS[k]; return r;
  };
  V.placesTalent = (p, a) => V.PALIERS.filter(n => p.met[V.TALENTS[a][0]] >= n).length;

  const tirage = (n, bonus) => { const x = n * bonus, f = Math.floor(x); return f + (alea() < x - f ? 1 : 0); };   // un petit bonus finit par compter, même sur un petit coup
  const { joindre, frapper, blesser, prise, tresor, bonusRecolte, tic } = M;
  Object.assign(M, {
    pouvoir(p, arme) { const c = p.pvr || (p.pvr = {}); return c[arme] || (c[arme] = V.pouvoirs(p, arme)); },
    joindre(...a) { const p = joindre.apply(this, a); p.rar = p.rar || []; p.porte = p.porte || {}; p.tal = p.tal || {}; p.pvr = null; p.accR = 0; this.sacRare(p); return p; },
    sacRare(p) { p.envoyer({ k: 'rares', rar: p.rar, porte: p.porte, tal: p.tal }); },
    frapper(mob, d, ax, ay, p, arme = 'epee', force = 1) {
      if (!p || !V.ARMES[arme]) return frapper.call(this, mob, d, ax, ay, p, arme, force); const w = this.pouvoir(p, arme); p.arme = arme;
      let x = 1 + (w.force || 0) / 100; if (w.crit && alea() * 100 < w.crit) { x *= 2; force = Math.max(force, 1.4); } if (w.grace && mob.pv < mob.pvm / 3) x *= 2;
      frapper.call(this, mob, x > 1 ? tirage(d, x) : d, ax, ay, p, arme, force);
      if (this.mobs.has(mob.id)) { if (w.gel && !V.MONSTRES[mob.k].chef && alea() * 100 < w.gel) mob.lent = Math.max(mob.lent || 0, this.t + 1.5); }
      else if (w.soif && mob.pv <= 0 && p.pv > 0 && p.pv < p.pvMax && alea() * 100 < w.soif) { p.pv++; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); }
    },
    blesser(p, d, dx, dy) {
      const g = this.pouvoir(p, p.arme || 'epee').garde; if (g && !(p.esq > this.t) && !(p.inv > this.t) && p.pv > 0 && alea() * 100 < g) { p.inv = this.t + .9; this.fxA(p.m, p.x, p.y, ['b', p.id]); return; }
      blesser.call(this, p, d, dx, dy);
    },
    bonusRecolte(p, res) { const n = bonusRecolte.call(this, p, res), r = res !== 'diamant' && this.pouvoir(p).recolte; return n + (r && alea() * 100 < r ? 1 : 0); },
    prise(p, mob) {
      prise.call(this, p, mob); const s = V.MONSTRES[mob.k], w = this.pouvoir(p), n = V.niveau(mob.m), f = 1 + (w.flair || 0) / 100; if (s.or && w.bourse) { const b = tirage(s.or + n, w.bourse / 100); if (b) this.gagner(p, 'or', b, mob.x, mob.y - 18); }
      // un gardien donne toujours un objet précieux la première fois, plus rarement ensuite
      if (s.chef) { const c = 'o' + mob.m; if (!p.drap[c] || alea() < .2 * f) this.trouver(p, V.forger(mob.m, w.flair, 3)); p.drap[c] = 1; } else if (s.rare) { if (alea() < .6 * f) this.trouver(p, V.forger(mob.m, w.flair, 2)); } else if (s.deg && alea() < (.04 + n * .005) * f) this.trouver(p, V.forger(mob.m, w.flair));
    },
    tresor(p, x, y) { const n = p.tres.length; tresor.call(this, p, x, y); if (p.tres.length > n && alea() < .5) this.trouver(p, V.forger(p.m, this.pouvoir(p).flair, 2)); },
    trouver(p, o) {
      if (p.rar.length >= V.SAC_RARE) { const g = V.recyclage(o); for (const r in g) p.res[r] += g[r]; p.sale = true; return this.dire(p, 'Sac d’objets plein : ' + V.nomObjet(o) + ' est changé en or.'); }
      o.i = p.rar.reduce((a, q) => Math.max(a, q.i), 0) + 1; p.rar.push(o); if (!p.porte[o.t]) { p.porte[o.t] = o.i; p.pvr = null; } this.sacRare(p); p.envoyer({ k: 'butin', o, mis: p.porte[o.t] === o.i ? 1 : 0 }); this.defi(p, o.q === 4 ? 'legende' : 'objet');
    },
    tic(dt) {
      tic.call(this, dt); this.accR = (this.accR || 0) + dt; if (this.accR < 1) return; this.accR -= 1;
      for (const p of this.joueurs.values()) { const r = this.pouvoir(p).regen; if (!r || p.pv <= 0 || p.terre || p.pv >= p.pvMax) continue; p.accR = (p.accR || 0) + r / 100; if (p.accR >= 1) { p.accR -= 1; p.pv = Math.min(p.pvMax, p.pv + 1); p.sale = true; } }
    },
  });
  Object.assign(V.DEFIS, { conte: 'Vivre une histoire lointaine', conteur: 'Vivre douze histoires lointaines', pierre: 'Lire une pierre de mémoire', chronique: 'Lire toutes les pierres de mémoire', objet: 'Trouver un objet rare', legende: 'Trouver un objet légendaire', talent: 'Choisir un premier talent' });
  const tir = A.tir;
  Object.assign(A, {
    tir(p, m) { const n = p.obj.fleche; tir.call(this, p, m); const e = this.pouvoir(p, 'arc').econome; if (p.obj.fleche < n && e && alea() * 100 < e) p.obj.fleche++; },
    porter(p, m) { const o = p.rar.find(q => q.i === m.i); if (!o) return; if (p.porte[o.t] === o.i) delete p.porte[o.t]; else p.porte[o.t] = o.i; p.pvr = null; this.sacRare(p); },
    recycler(p, m) { const n = p.rar.findIndex(q => q.i === m.i), o = p.rar[n]; if (!o || p.porte[o.t] === o.i) return; const g = V.recyclage(o); for (const r in g) this.gagner(p, r, g[r]); p.rar.splice(n, 1); this.sacRare(p); },
    // Le premier choix est offert ; changer d'avis coûte de l'or
    talent(p, m) {
      const i = m.n | 0, c = m.c ? 1 : 0; if (!possede(V.TALENTS, m.a) || i < 0 || i >= V.placesTalent(p, m.a)) return; const l = p.tal[m.a] || (p.tal[m.a] = []); if (l[i] === c || i > l.length) return;
      if (l[i] !== undefined && !this.payer(p, { or: 30 })) return; l[i] = c; p.pvr = null; this.sacRare(p); this.dire(p, V.TALENTS[m.a][i + 1][c][0] + ' : c’est appris.'); this.defi(p, 'talent');
    },
  });
})(globalThis.V = globalThis.V || {});
