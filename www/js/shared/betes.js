// Les animaux à apprivoiser, le bétail du village et les trois colosses. Chargé après montures.js.
(function (V) {
  const { T, C, N } = V, TAU = Math.PI * 2, alea = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), M = V.Monde.prototype, A = V.ACTIONS;
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // ---- Familiers ----
  V.FAMILIERS = {
    loup: { nom: 'Loup gris', bio: ['neige', 'foret', 'monts', 'royaume'], deg: 1, cd: 1.4, mange: { vivres: 4 }, desc: 'Mord les monstres qui t’approchent.' },
    faucon: { nom: 'Faucon', bio: ['plaine', 'desert', 'monts', 'iles', 'royaume'], vole: true, repere: true, deg: 2, cd: 4, don: [['or', 4], ['herbe', 1], ['vivres', 3], ['fleche', 4]], mange: { vivres: 4 }, desc: 'Repère les trésors, fond sur les monstres et rapporte des trouvailles.' },
    renard: { nom: 'Renard roux', bio: ['plaine', 'foret', 'neige', 'royaume'], deg: 1, cd: 1.2, don: [['or', 5], ['herbe', 1], ['charbon', 2]], e: { flair: 15 }, mange: { vivres: 4 }, desc: 'Déniche des trouvailles, et les objets rares se montrent plus souvent.' },
    ours: { nom: 'Ours brun', bio: ['foret', 'monts'], deg: 3, cd: 2.2, e: { garde: 5 }, mange: { vivres: 8 }, desc: 'Lent mais très fort. Il encaisse parfois un coup à ta place.' },
    hibou: { nom: 'Grand hibou', bio: ['foret', 'marais', 'neige'], vole: true, repere: true, deg: 1, cd: 2.4, e: { crit: 4 }, mange: { vivres: 4 }, desc: 'Repère les trésors, et ses yeux perçants rendent tes coups plus précis.' },
    loutre: { nom: 'Loutre', bio: ['marais', 'iles'], deg: 1, cd: 1.6, don: [['vivres', 5], ['vivres', 4], ['or', 3]], e: { recolte: 10 }, mange: { vivres: 4 }, desc: 'Rapporte du poisson, et t’aide à récolter davantage.' },
    lezard: { nom: 'Lézard de feu', bio: ['volcan', 'desert'], deg: 2, cd: 1.5, e: { force: 6 }, mange: { charbon: 3 }, desc: 'Mord et brûle. Sa chaleur renforce tes coups.' },
  };
  V.CONFIANCE = 4;   // repas à donner pour gagner sa confiance
  V.repasFam = k => Object.entries(V.FAMILIERS[k].mange).map(([r, n]) => n + ' ' + V.RES[r].toLowerCase()).join(' et ');
  for (const k in V.FAMILIERS) V.MONSTRES['doux_' + k] = { pv: 9, v: 34, vue: 0, deg: 0, r: 7, or: 0, fuit: true, doux: k, vole: !!V.FAMILIERS[k].vole };
  Object.assign(V.DEFIS, { ami: 'Apprivoiser un animal', amis: 'Apprivoiser le loup et le faucon', menagerie: 'Apprivoiser sept animaux différents', troupeau: 'Soigner ses animaux', geant: 'Vaincre un colosse', geants: 'Vaincre les trois colosses' });
  Object.assign(V.HONNEUR, { ami: 15, geant: 60 });

  // ---- Colosses : ils changent de carte au fil du temps, et tout le monde les voit au même endroit ----
  V.GEANTS = {
    mammouth: { nom: 'Mammouth des glaces', bio: ['neige', 'monts'], craint: 'baton', conseil: 'Il craint le feu : prends un bâton de mage. Quand il charge, laisse-le finir sa course, il reste étourdi.' },
    tortue: { nom: 'Tortue-montagne', bio: ['plaine', 'foret', 'marais', 'iles'], craint: 'lanterne', conseil: 'La lumière d’une lanterne la fait sortir de sa carapace. Écarte-toi quand le sol rougit.' },
    scarabee: { nom: 'Scarabée colosse', bio: ['desert', 'volcan'], craint: 'arc', conseil: 'Sa cuirasse a des fentes : tire à l’arc, de loin. Il appelle des scorpions à l’aide.' },
  };
  Object.assign(V.MONSTRES, {
    mammouth: { pv: 48, v: 34, vue: 170, deg: 3, r: 20, or: 40, chef: true, geant: true, lourd: true }, tortue: { pv: 56, v: 20, vue: 160, deg: 3, r: 22, or: 40, chef: true, geant: true, lourd: true }, scarabee: { pv: 44, v: 30, vue: 180, deg: 2, r: 19, or: 40, chef: true, geant: true, lourd: true },
  });
  Object.assign(V.NOMS_MOB, { mammouth: 'mammouths', tortue: 'tortues-montagnes', scarabee: 'scarabées colosses' });
  V.ETAPE_GEANT = 1500;
  const routes = {};
  V.geantEn = (k, t) => {
    const l = routes[k] || (routes[k] = (() => { const r = []; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const m = V.carteDe(x, y), n = Math.max(Math.abs(x), Math.abs(y)); if (n > 1 && V.GEANTS[k].bio.includes(V.biome(m)) && !V.hameau(m) && !V.fort(m)) r.push(m); } return r; })());
    const i = Object.keys(V.GEANTS).indexOf(k), u = t / V.ETAPE_GEANT + i / 3, n = Math.floor(u); return { n, m: l[Math.floor(V.hash(n, i, 880) * l.length)], reste: (1 - (u - n)) * V.ETAPE_GEANT };
  };

  const { joindre, creatureRare, frapper, moiPlus, suiveurs, tic, replacer, quitter, economie } = M;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.fam = p.fam || { a: [], c: '' }; this.direGeants(p); return p; },
    quitter(p) { quitter.call(this, p); if (this.fams) this.fams.delete(p.id); },
    moiPlus(p) { return { ...moiPlus.call(this, p), fam: p.fam }; },
    suiveurs() { return [...suiveurs.call(this), ...(this.fams ? this.fams.values() : [])]; },
    creatureRare(m) {
      const r = creatureRare.call(this, m); if (r || alea() > .07 || V.sombre(m)) return r; const b = V.biome(m), l = Object.keys(V.FAMILIERS).filter(k => V.FAMILIERS[k].bio.includes(b) && [...this.joueurs.values()].some(p => p.m === m && p.fam && !p.fam.a.includes(k))), k = l[Math.floor(alea() * l.length)];
      return k && ![...this.mobs.values()].some(o => o.m === m && V.MONSTRES[o.k].doux) ? 'doux_' + k : r;
    },
    frapper(mob, d, ax, ay, p, arme, force) {
      const s = V.MONSTRES[mob.k];
      if (s.doux) { if (!p) return; this.mobs.delete(mob.id); this.fxA(mob.m, mob.x, mob.y, ['d', mob.k]); return this.dire(p, V.FAMILIERS[s.doux].nom + ' : tu lui as fait peur, il s’enfuit.'); }
      if (s.geant) { if (p && V.GEANTS[mob.k].craint === arme && !this.froid) { d *= 2; if (!mob.dit) { mob.dit = 1; this.dire(p, 'Touché ! Il craint cette arme.'); } } const par = mob.par; frapper.call(this, mob, d, ax, ay, p, arme, force); if (mob.pv <= 0 && !this.mobs.has(mob.id)) this.geantVaincu(mob, mob.par || par); return; }
      frapper.call(this, mob, d, ax, ay, p, arme, force);
    },
    // ---- Familier : suit, aide, jamais blessé ----
    ticFamiliers(dt) {
      const F = this.fams || (this.fams = new Map());
      for (const p of this.joueurs.values()) {
        const k = p.fam && p.fam.c, F1 = V.FAMILIERS[k], sol = F1 && !F1.vole; let c = F.get(p.id); if (!k || p.drap.vogue && sol) { F.delete(p.id); continue; }
        if (!c || c.fk !== k) F.set(p.id, c = { id: this.nid++, k: 'fam_' + k, fk: k, m: -1, x: 0, y: 0, dir: 1, marche: 0, cd: this.t + 2, don: this.t + 60, a: 0 });
        if (c.m !== p.m || dist(c, p) > 170) { c.m = p.m; c.x = p.x - 12; c.y = p.y + 4; if (sol) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)); if (l) [c.x, c.y] = l; } if (F1.repere) this.reperer(p); }
        let bx = p.x, by = p.y, arret = sol ? 30 : 8, proie = null, d = sol ? 80 : 110; if (!sol) { c.a += dt * 1.6; bx += Math.cos(c.a) * 26; by += Math.sin(c.a) * 16 - 6; }
        for (const o of this.mobs.values()) { const s = V.MONSTRES[o.k]; if (o.m !== p.m || s.fuit || s.cache && o.st === 'erre' || o.st === 'terre' || o.st === 'saut') continue; const e = dist(o, p); if (e < d) { d = e; proie = o; } }
        if (proie && (sol || c.cd < this.t)) {
          bx = proie.x; by = proie.y; arret = V.MONSTRES[proie.k].r + 8;
          if (c.cd < this.t && dist(c, proie) < arret + 6) { c.cd = this.t + F1.cd; const a = Math.atan2(proie.y - c.y, proie.x - c.x); this.frapper(proie, F1.deg + Math.floor(V.niveau(p.m) / 3), Math.cos(a), Math.sin(a), p, 'croc', .5); }
        }
        const dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
        if (L > arret) { const v = Math.min(L - arret + 1, (L > 70 ? 165 : proie ? 110 : 92) * dt), ox = c.x; if (!sol) { c.x += dx / L * v; c.y += dy / L * v; } else this.esp.bouger(c, dx / L * v, dy / L * v, p.drap, 4, true); c.marche = 1; if (Math.abs(dx) > 3) c.dir = dx < 0 ? -1 : 1; if (sol && Math.abs(c.x - ox) < .05 && L > 90) c.m = -1; }
        if (c.don < this.t && V.surf(p.m) && F1.don) { c.don = this.t + 90 + alea() * 60; const [r, n] = F1.don[Math.floor(alea() * F1.don.length)]; this.gagner(p, r === 'fleche' && !V.tireur(p) ? 'or' : r, n, c.x, c.y - 10); }
      }
      for (const id of [...F.keys()]) if (!this.joueurs.has(id)) F.delete(id);
    },
    reperer(p) {
      const l = V.surf(p.m) ? V.tresors(p.m).filter((q, i) => !p.tres.includes(p.m * 2 + i)) : []; if (!l.length || p.vuF === p.m) return; p.vuF = p.m;
      const [x, y] = l.sort((a, b) => Math.hypot(a[0] * T - p.x, a[1] * T - p.y) - Math.hypot(b[0] * T - p.x, b[1] * T - p.y))[0]; p.envoyer({ k: 'repere', m: p.m, x, y }); this.dire(p, V.FAMILIERS[p.fam.c].nom + ' : il a repéré un trésor : il est marqué sur ta carte.');
    },
    // ---- Bétail ----
    economie() {
      economie.call(this);
      for (const b of this.esp.bats.values()) {
        const d = V.BATIMENTS[b.t]; if (!d.betail) continue; const v = this.villages.get(b.v); if (!v || v.cite) continue; const la = [...this.joueurs.values()].some(p => p.village === v.id), f = la ? 1 : .25, r = d.betail;
        v.stock[r] = Math.max(v.stock[r], Math.min(V.AGES[v.age].plafond, v.stock[r] + (b.n || 2) * (r === 'laine' ? .12 : .22) * f)); if ((b.n || 2) < 6 && v.stock.vivres > 12 && alea() < .05 * f) { b.n = (b.n || 2) + 1; this.pour(b.m, { k: 'bat+', b: this.bPublic(b) }); this.dit(v, r === 'laine' ? 'Un agneau est né à la bergerie !' : 'Un poussin a éclos au poulailler !'); }
      }
    },
    // ---- Colosses ----
    direGeants(p) { p.envoyer({ k: 'geants', l: Object.fromEntries(Object.entries(this.geants || {}).map(([k, g]) => [k, [g.n, g.m, g.x, g.y, g.mort ? 1 : 0]])) }); },
    ticGeants() {
      const G = this.geants || (this.geants = {}); let neuf = false;
      for (const k in V.GEANTS) {
        const e = V.geantEn(k, this.t); let g = G[k]; if (g && g.n !== e.n) { const o = this.mobs.get(g.mob); if (o && o.agresse && [...this.joueurs.values()].some(p => p.m === o.m && dist(p, o) < 220)) continue; if (o) this.mobs.delete(o.id); g = null; delete G[k]; neuf = true; }
        const la = [...this.joueurs.values()].filter(p => p.m === e.m); if (!la.length) continue;
        if (!g) { const [x, y] = V.borne(e.m), l = this.lieuProche({ m: e.m, x: (x + .5) * T, y: (y + 1.5) * T }, 28, 55) || [x + 6, y + 6]; g = G[k] = { n: e.n, m: e.m, x: l[0], y: l[1], mob: 0, mort: false }; neuf = true; for (const p of la) p.envoyer({ k: 'alerte', txt: 'Le sol tremble. ' + V.GEANTS[k].nom + ' est sur cette carte !' }); }
        if (!g.mort && !this.mobs.has(g.mob) && la.some(p => Math.hypot(g.x * T - p.x, g.y * T - p.y) < 27 * T)) { const o = this.naitre(k, g.m, (g.x + .5) * T, (g.y + .5) * T, { st_t: 2 }); o.pv = o.pvm = Math.round(o.pv * (1 + .5 * (la.length - 1))); g.mob = o.id; }
      }
      if (neuf) for (const p of this.joueurs.values()) this.direGeants(p);
    },
    geantVaincu(mob, par) {
      const k = mob.k, g = this.geants && this.geants[k]; if (g) g.mort = true; this.fxA(mob.m, mob.x, mob.y, ['boum']);
      for (const id of (par || new Map()).keys()) {
        const p = this.joueurs.get(id); if (!p || p.m !== mob.m) continue; const neuf = !p.drap['ge_' + k]; p.drap['ge_' + k] = 1; p.res.diamant += 3; if (neuf) { p.pvMax += 2; p.pv = p.pvMax; } p.sale = true; this.honorer(p, neuf ? V.HONNEUR.geant : 15); this.trouver(p, V.forger(mob.m, 0, neuf ? 4 : 3)); this.defi(p, 'geant'); if (Object.keys(V.GEANTS).every(q => p.drap['ge_' + q])) this.defi(p, 'geants');
        p.envoyer({ k: 'fini', n: V.GEANTS[k].nom, d: 'Colosse vaincu' }); if (neuf) p.envoyer({ k: 'dlg', nom: V.GEANTS[k].nom, txt: 'Le colosse s’allonge dans un long soupir, et la terre redevient calme. Tu gagnes un cœur, 3 diamants, un objet rare et un trophée pour ta maison.' });
      }
      for (const p of this.joueurs.values()) this.direGeants(p);
    },
    colosse(o, s, dt, c, d, vers, aller) {
      const rage = o.pv < o.pvm / 2, passe = (st, t) => { o.st = st; o.st_t = t; }, deg = s.deg + Math.min(2, o.plus);
      if (!c || d > (o.agresse ? 260 : s.vue)) { if (o.pv < o.pvm) o.pv = Math.min(o.pvm, o.pv + dt * 1.5); if (o.st !== 'erre') passe('erre', 1); if (o.st_t <= 0) { o.st_t = 3 + alea() * 3; o.a = Math.hypot(o.ox - o.x, o.oy - o.y) > 70 ? Math.atan2(o.oy - o.y, o.ox - o.x) : alea() * TAU; } aller(o.a, s.v * .4); return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) passe('cherche', 1); return; }
      if (o.st === 'charge') { const x = o.x, y = o.y, ok = aller(o.ca, 185); if (!ok || o.st_t <= 0 || Math.hypot(o.x - x, o.y - y) < .3) { this.onde(o, 30, deg); passe('sonne', 2.6); } return; }
      if (o.st === 'vise') {
        if (o.st_t > 0) return;
        if (o.k === 'mammouth' && o.coup) { o.ca = vers; return passe('charge', 1.3); }
        this.onde(o, 52, deg); if (o.k === 'tortue') for (let i = 0, n = rage ? 12 : 8, z = alea(); i < n; i++) this.tirer(o.m, o.x, o.y - 8, (i + z) / n * TAU, 78, 2, 0, 'caillou', 2.2);
        if (o.k === 'scarabee' && o.coup) for (let i = 0; i < (rage ? 3 : 2); i++) { if ([...this.mobs.values()].filter(q => q.sbire === o.id).length > 4) break; const a = alea() * TAU, x = o.x + Math.cos(a) * 34, y = o.y + Math.sin(a) * 34; if (this.esp.libre(o.m, x, y)) this.naitre('scorpion', o.m, x, y, { sbire: o.id }); }
        return passe('sonne', rage ? 1.7 : 2.2);
      }
      aller(vers, s.v * (rage ? 1.4 : 1)); o.st = 'cherche'; if (o.st_t <= 0 && d < 130) { o.coup = !o.coup; const charge = o.k === 'mammouth' && o.coup; if (!charge && d > 62 && o.k !== 'tortue' && !(o.k === 'scarabee' && o.coup)) return; passe('vise', .95); if (!charge) this.zone(o.m, o.x, o.y, 52, .95); }
    },
    tic(dt) { this.ticFamiliers(dt); if ((this.accGeant = (this.accGeant || 0) + dt) > 1) { this.accGeant = 0; this.ticGeants(); } tic.call(this, dt); },
  });
  Object.assign(A, {
    apprivoiser(p, m) {
      const o = this.mobs.get(m.id), k = o && V.MONSTRES[o.k].doux; if (!k || o.m !== p.m || dist(o, p) > 40 || p.cdU > this.t) return; p.cdU = this.t + .9; const F = V.FAMILIERS[k];
      if (p.fam.a.includes(k)) return this.dire(p, 'Tu as déjà un ami de cette espèce.'); if (!this.payer(p, F.mange)) return this.dire(p, 'Il a faim. Il te faut ' + V.repasFam(k) + '.');
      const f = o.conf || (o.conf = {}); f[p.id] = (f[p.id] || 0) + 1; o.pause = true; o.st_t = 4; this.fxA(o.m, o.x, o.y, ['soin', o.id]); if (f[p.id] < V.CONFIANCE) return this.dire(p, F.nom + ' : ' + ['il renifle, méfiant.', 'il avance d’un pas.', 'il mange presque dans ta main.'][f[p.id] - 1]);
      this.mobs.delete(o.id); p.fam.a.push(k); p.fam.c = k; p.sale = true; this.honorer(p, V.HONNEUR.ami); this.defi(p, 'ami'); if (['loup', 'faucon'].every(q => p.fam.a.includes(q))) this.defi(p, 'amis'); if (p.fam.a.length >= 7) this.defi(p, 'menagerie'); p.envoyer({ k: 'fini', n: F.nom, d: 'Un nouvel ami' }); this.dire(p, F.nom + ' te suit. ' + F.desc);
    },
    familier(p, m) { const k = m.t || ''; if (k && !p.fam.a.includes(k)) return; p.fam.c = k; p.sale = true; this.redire(p); },
    soigner(p, m) {
      const b = this.esp.bats.get(m.id), v = this.vil(p), r = b && V.BATIMENTS[b.t].betail; if (!r || !v || b.v !== v.id || b.m !== p.m || Math.hypot((b.x + 1) * T - p.x, (b.y + 1) * T - p.y) > 6 * T) return; const j = Math.floor(this.t / V.JOUR);
      if (b.soin === j) return this.dire(p, 'Ils sont déjà soignés. Reviens demain.'); b.soin = j; this.gagner(p, r, (b.n || 2) * (r === 'laine' ? 1 : 2)); this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.defi(p, 'troupeau'); this.dire(p, r === 'laine' ? 'Tu tonds les moutons, ravis.' : 'Tu ramasses les œufs encore tièdes.');
    },
  });
})(globalThis.V);
