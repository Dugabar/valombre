// Le domaine : cultures à planter, plans de construction, style de faction et gardes à commander. Chargé en dernier.
(function (V) {
  const { T, C, N } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), entier = (x, max) => Number.isInteger(x) && x >= 0 && x < max;

  // ---- Cultures : un bloc par étape, de la graine à la récolte ------------
  V.CULTURES = {
    20: { k: 'ble', nom: 'Blé', res: 'vivres', n: 3, t: 100, saison: 'ete', cout: { vivres: 2 } },
    24: { k: 'carotte', nom: 'Carottes', res: 'vivres', n: 2, t: 60, saison: 'printemps', cout: { vivres: 2 } },
    28: { k: 'citrouille', nom: 'Citrouilles', res: 'vivres', n: 8, t: 240, saison: 'automne', cout: { vivres: 4 } },
    32: { k: 'simples', nom: 'Herbes à potion', res: 'herbe', n: 2, t: 160, saison: 'printemps', cout: { herbe: 1 } },
    36: { k: 'coton', nom: 'Coton', res: 'laine', n: 2, t: 200, saison: 'ete', cout: { vivres: 3 } },
  };
  V.CULT_MAX = 40; V.graine = b => b >= 20 && b < 40 ? b - b % 4 : 0;   // 0 : ce bloc n'est pas une culture
  for (const [b, c] of Object.entries(V.CULTURES)) for (let i = 0; i < 4; i++) V.BLOCS[+b + i] = { nom: c.nom, cout: i ? {} : c.cout };
  const INCULTE = new Set([C.PONT, C.ROUTE, C.PLACE, C.DALLE]), { refusBloc } = V.Espace.prototype;
  V.Espace.prototype.refusBloc = function (b, m, x, y) {
    if (b && V.graine(b) && V.graine(b) !== b) return 'Impossible.'; const non = refusBloc.call(this, b, m, x, y); if (non || !b || !V.graine(b)) return non;
    if (INCULTE.has(this.c(m, x, y))) return 'Rien ne pousse ici.';
    for (const f of this.bats.values()) if (f.t === 'foyer' && f.m === m && V.dansZone(f, x, y)) return null; return 'Les cultures se plantent dans un village, autour du Foyer.';
  };

  // ---- Plans : [décalage x, décalage y, bloc] ------------------------------
  const cadre = (w, h, mur, porte, dedans) => { const l = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!x || !y || x === w - 1 || y === h - 1) l.push([x, y, y === h - 1 && x === w >> 1 ? porte : mur]); return [...l, ...dedans]; };
  V.PLANS = [
    { nom: 'Cabane', l: cadre(5, 5, 1, 3, [[1, 1, 8], [3, 1, 6], [3, 3, 5]]) },
    { nom: 'Atelier de pierre', l: cadre(6, 5, 2, 3, [[1, 1, 7], [2, 1, 6], [4, 1, 5], [1, 3, 5]]) },
    { nom: 'Potager clos', l: cadre(6, 6, 10, 3, [0, 1, 2, 3].flatMap(x => [[x + 1, 1, 20], [x + 1, 2, 24], [x + 1, 3, 32]])) },
    { nom: 'Petite place', l: [[0, 0, 15], [4, 0, 15], [0, 4, 15], [4, 4, 15], [2, 2, 18], [1, 0, 16], [3, 4, 16], [2, 0, 17], ...[1, 2, 3].flatMap(y => [1, 2, 3].filter(x => x !== 2 || y !== 2).map(x => [x, y, 11]))] },
  ];
  V.PLANS_MAX = 6; V.taillePlan = l => [Math.max(...l.map(q => q[0])) + 1, Math.max(...l.map(q => q[1])) + 1];
  V.miroirPlan = l => { const [w] = V.taillePlan(l); return l.map(([x, y, b]) => [w - 1 - x, y, b]); };
  V.coutPlan = l => { const c = {}; for (const [, , b] of l) for (const [r, n] of Object.entries(V.BLOCS[b].cout)) c[r] = (c[r] || 0) + n; return c; };
  // L'état d'une case du plan : 0 à poser, 1 déjà faite, 2 gênée
  V.etatPlan = (esp, m, x, y, b) => (V.BLOCS[b].sol ? esp.c(m, x, y) === V.BLOCS[b].sol : V.blocBase(esp.bloc(m, x, y)) === b || V.graine(b) && V.graine(esp.bloc(m, x, y)) === b) ? 1 : esp.refusBloc(b, m, x, y) && !(V.BLOCS[b].sol && esp.sols.has(esp.cle(m, x, y))) ? 2 : 0;

  // ---- Style de faction ----------------------------------------------------
  Object.assign(V.BATIMENTS, {
    halle: { nom: 'Halle des mineurs', l: 3, h: 2, age: 2, cout: { bois: 40, pierre: 60 }, service: 'loisirs', rayon: 14, fac: 'givrefer', aide: 'pierre', desc: 'Propre à Givrefer, une seule par village. Loisirs à 14 pas, et les carriers rapportent un cinquième de plus.' },
    serre: { nom: 'Serre des brumes', l: 3, h: 2, age: 2, cout: { bois: 60, pierre: 20, herbe: 5 }, service: 'loisirs', rayon: 14, fac: 'vertebrume', aide: 'vivres', desc: 'Propre à Vertebrume, une seule par village. Loisirs à 14 pas, et tes cultures poussent moitié plus vite.' },
    caravane: { nom: 'Caravansérail', l: 3, h: 2, age: 2, cout: { bois: 40, pierre: 40, or: 10 }, service: 'loisirs', rayon: 14, fac: 'ambre', aide: 'or', desc: 'Propre à Ambre, un seul par village. Loisirs à 14 pas, et les impôts rapportent un cinquième de plus.' },
  });

  // ---- Gardes --------------------------------------------------------------
  V.ORDRES = [['Suivre', 'Ils restent près de toi et te défendent.'], ['Tenir', 'Ils gardent l’endroit où tu te trouves.'], ['Attaquer', 'Ils vont chercher les monstres autour de toi.']];
  V.PRIX_ESCORTE = { vivres: 15, or: 5 }; V.REPOS_GARDE = 180; V.escorteMax = v => v ? v.age : 0;
  const NOMS = ['Aubin', 'Brune', 'Cyr', 'Doria', 'Elrick', 'Flore', 'Gaspard', 'Hermine', 'Isaure', 'Joss', 'Lubin', 'Mahaut', 'Norbert', 'Oriane', 'Perrin', 'Sidonie'], PLACE = [[-15, 12], [15, 12], [0, 20]];

  Object.assign(V.DEFIS, { semis: 'Récolter les cinq cultures', plan: 'Garder un plan et le reposer', escorte: 'Partir avec trois gardes' });
  const { joindre, moiPlus, vPublic, serialiser, rattraper, tic, bras, grandir, quitter } = M, { bloc, batir } = A;
  Object.assign(M, {
    joindre(...a) {
      const p = joindre.apply(this, a); p.plans = p.plans || []; p.esc = p.esc || []; p.ord = p.ord || 0; this.styleAuto(p); p.sale = true; p.envoyer({ k: 'plans', l: p.plans }); return p;
    },
    moiPlus(p) { return { ...moiPlus.call(this, p), esc: p.esc.map(e => [e.n, e.l, e.r > this.t ? 1 : 0]), ord: p.ord }; },
    vPublic(v) { return { ...vPublic.call(this, v), style: v.cite ? V.zoneFaction(v.m) || '' : v.style || '' }; },
    serialiser() { const s = serialiser.call(this); s.cult = [...this.champs()]; return s; },
    rattraper(fin) { rattraper.call(this, fin); const s = (Date.now() - fin) / 1000; if (s > 0) this.pousser(Math.min(7200, s)); },
    quitter(p) { this.finEscorte(p); quitter.call(this, p); },

    // Le village prend le style de la faction de son Capitaine, tant que personne n'en a décidé autrement
    styleAuto(p) { const v = this.vil(p); if (v && !v.cite && v.style === undefined && p.faction && v.grades && v.grades[p.cle] === 4) { v.style = p.faction; this.vMaj(v); } },
    bonusFac(v, quoi) { if (!v.style) return false; for (const b of this.esp.bats.values()) if (b.v === v.id) { const d = V.BATIMENTS[b.t]; if (d.fac === v.style && d.aide === quoi) return true; } return false; },
    bras(v, r) { return bras.call(this, v, r) * (r === 'pierre' && this.bonusFac(v, 'pierre') ? 1.2 : 1); },
    grandir(v, f) { const a = v.stock.or; grandir.call(this, v, f); const g = v.stock.or - a; if (g > 0 && this.bonusFac(v, 'or')) v.stock.or += g * .2; },

    // ---- Les cultures poussent ---------------------------------------------
    champs() {
      if (this.cult) return this.cult; const s = new Map(Array.isArray(this.cultS) ? this.cultS : []); this.cult = new Map(); this.cultS = null;
      for (const [c, b] of this.esp.blocs) if (V.graine(b)) this.cult.set(c, +s.get(c) || 0); return this.cult;
    },
    pousser(dt) {
      const l = this.champs(); if (!l.size) return; const vite = new Map(), sais = V.saison(this.t).k;
      for (const [c, s] of l) {
        const b = this.esp.blocs.get(c) || 0, g = V.graine(b); if (!g) { l.delete(c); continue; } if (b - g > 2) continue;
        const D = V.CULTURES[g], m = Math.floor(c / 1e6); if (!vite.has(m)) vite.set(m, (this.mouille(m) ? 1.5 : 1) * ([...this.villages.values()].some(v => v.m === m && this.bonusFac(v, 'vivres')) ? 1.5 : 1));
        let e = b, q = s + dt * vite.get(m) * (D.saison === sais ? 1.5 : 1); while (q >= D.t && e - g < 3) { q -= D.t; e++; } l.set(c, e - g > 2 ? 0 : q); if (e !== b) this.semer(c, e);
      }
    },
    semer(c, b) { this.esp.blocs.set(c, b); this.pour(Math.floor(c / 1e6), { k: 'bloc', c, b, s: 1 }); },
    // Marcher sur une culture mûre suffit ; une part est gardée pour resemer
    moissonner(p) {
      if (V.interieur(p.m)) return; const x = Math.floor(p.x / T), y = Math.floor(p.y / T), b = this.esp.bloc(p.m, x, y), g = V.graine(b); if (!g || b - g < 3 || !this.aDroit(p, x, y)) return;
      const D = V.CULTURES[g], c = this.esp.cle(p.m, x, y); this.champs().set(c, 0); this.semer(c, g); this.gagner(p, D.res, D.n, (x + .5) * T, y * T); this.pratiquer(p, 'cueilleur');
      if (!p.drap['cu_' + D.k]) { p.drap['cu_' + D.k] = 1; if (Object.values(V.CULTURES).every(q => p.drap['cu_' + q.k])) this.defi(p, 'semis'); }
    },

    // ---- L'escorte ----------------------------------------------------------
    finEscorte(p) { if (this.escorte) for (const [k, c] of this.escorte) if (c.pid === p.id) this.escorte.delete(k); },
    ticEscorte(dt) {
      const G = this.escorte = this.escorte || new Map(); for (const [k, c] of G) if (!this.joueurs.has(c.pid)) G.delete(k);
      for (const p of this.joueurs.values()) {
        if (!p.esc.length) continue; const v = this.vil(p), dehors = !V.interieur(p.m) && !p.drap.vogue && v;
        if (p.ord === 1 && (!p.poste || p.poste.m !== p.m)) { if (p.poste) { p.ord = 0; p.sale = true; } p.poste = p.poste ? null : { m: p.m, x: p.x, y: p.y }; }
        p.esc.forEach((e, i) => {
          const k = p.id + ':' + i; let c = G.get(k); if (e.r && e.r <= this.t) { e.r = 0; p.sale = true; this.dire(p, e.n + ' est de nouveau sur pied.'); }
          if (!dehors || e.r) { if (c) G.delete(k); return; }
          if (!c) G.set(k, c = { id: this.nid++, pid: p.id, nom: e.n, look: 10 + e.l, m: -1, x: 0, y: 0, dir: 1, marche: 0, cd: 0, pv: 0 }); const max = 14 + p.niv / 4;
          const [a, b] = PLACE[i], ancre = p.ord === 1 && p.poste ? p.poste : p, loin = p.ord === 1 ? 260 : p.ord === 2 ? 230 : 150;
          if (c.m !== p.m || dist(c, ancre) > loin) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)); c.m = p.m; [c.x, c.y] = l || [p.x, p.y]; if (!c.pv) c.pv = max; }
          let o = null, d = [85, 110, 200][p.ord]; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== p.m || !s.deg || s.fuit || s.doux || s.cache && q.st === 'erre' || q.st === 'terre' || q.st === 'saut' || dist(q, ancre) > [100, 120, 210][p.ord]) continue; const r = dist(q, c); if (r < d) { d = r; o = q; } }
          const bx = o ? o.x : ancre.x + a, by = o ? o.y : ancre.y + b, arret = o ? 12 + V.MONSTRES[o.k].r : 5, dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
          if (o && L < arret + 5) {
            if (c.cd < this.t) { c.cd = this.t + 1.3; const an = Math.atan2(dy, dx); this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(an * 100) / 100, 'epee']); this.frapper(o, 2 + Math.floor(p.niv / 12), Math.cos(an), Math.sin(an), p, 'epee', .5); }
            c.pv -= dt * .35 * (V.MONSTRES[o.k].deg + (o.plus || 0)); if (c.pv <= 0) { e.r = this.t + V.REPOS_GARDE; p.sale = true; G.delete(k); this.dire(p, e.n + ' est blessé et rentre se soigner. Retour dans trois minutes.'); return; }
          } else if (c.pv < max) c.pv = Math.min(max, c.pv + dt * .7);
          if (L > arret) { const w = Math.min(L - arret + 2, (L > 55 ? 130 : 90) * dt), ox = c.x, oy = c.y; this.esp.bouger(c, dx / L * w, dy / L * w, p.drap, 4, true); if (Math.abs(c.x - ox) + Math.abs(c.y - oy) > .3) { c.marche = 1; c.bloque = 0; } else if ((c.bloque = (c.bloque || 0) + dt) > 1.5 && dist(c, ancre) > 40) { c.m = -1; c.bloque = 0; } }
          if (L > 1 && (c.marche || o)) c.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
        });
      }
    },
    tic(dt) { tic.call(this, dt); this.ticEscorte(dt); for (const p of this.joueurs.values()) if (p.pv > 0) this.moissonner(p); if ((this.accCult = (this.accCult || 0) + dt) > 2) { this.pousser(this.accCult); this.accCult = 0; } },
  });

  const { fonder, repondre } = A;
  Object.assign(A, {
    fonder(p, m) { fonder.call(this, p, m); this.styleAuto(p); },
    repondre(p, m) { repondre.call(this, p, m); this.styleAuto(p); },
    bloc(p, m) {
      const b = m.b | 0, x = m.x | 0, y = m.y | 0; if (V.graine(b) && V.graine(b) !== b) return;
      if (!b) {   // arracher une culture ne rend rien, sauf si elle est mûre
        const q = this.esp.bloc(p.m, x, y); if (!V.graine(q)) return bloc.call(this, p, m); if (p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.6 * T || !this.aDroit(p, x, y)) return; p.cdU = this.t + .1;
        const c = this.esp.cle(p.m, x, y), D = V.CULTURES[V.graine(q)]; if (q - V.graine(q) > 2) this.gagner(p, D.res, D.n, (x + .5) * T, y * T); this.champs().delete(c); return this.mettreBloc(c, 0);
      }
      if (V.graine(b)) { const non = this.refusSemis(p, x, y); if (non) return this.dire(p, non); }
      bloc.call(this, p, m); if (V.graine(b) && this.esp.bloc(p.m, x, y) === b) { const l = this.champs(), c = this.esp.cle(p.m, x, y); if (!l.has(c)) l.set(c, 0); }
    },
    batir(p, m) {
      const v = this.vil(p), d = v && possede(V.BATIMENTS, m.t) && V.BATIMENTS[m.t]; if (d && d.fac) { if (d.fac !== v.style) return this.dire(p, 'Ce bâtiment demande un village au style de ' + V.FACTIONS[d.fac].nom + '.'); if (this.compter(v, m.t)) return this.dire(p, 'Ton village en a déjà un.'); }
      batir.call(this, p, m);
    },
    style(p, m) {
      const v = this.vil(p), f = m.f; if (!v || !this.droit(p, 'gerer') || f !== '' && !possede(V.FACTIONS, f)) return; if (f && f !== p.faction) return this.dire(p, 'Rejoins d’abord cette faction.');
      v.style = f; this.vMaj(v); this.dire(p, f ? 'Ton village prend le style de ' + V.FACTIONS[f].nom + '.' : 'Ton village reprend le style commun.');
    },

    // ---- Plans --------------------------------------------------------------
    planGarder(p, m) {
      const r = m.r | 0; if (r < 2 || r > 5 || V.interieur(p.m)) return; if (p.plans.length >= V.PLANS_MAX) return this.dire(p, 'Tu as déjà ' + V.PLANS_MAX + ' plans. Efface-en un.');
      const cx = Math.floor(p.x / T), cy = Math.floor(p.y / T), l = []; for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (x < 0 || y < 0 || x >= N || y >= N) continue; const c = this.esp.sols.get(this.esp.cle(p.m, x, y)), b = this.esp.bloc(p.m, x, y); if (c === C.PONT) l.push([x, y, 4]); if (c === C.ROUTE) l.push([x, y, 11]); if (b && b !== 9) l.push([x, y, V.graine(b) || V.blocBase(b)]); }
      if (l.length < 3) return this.dire(p, 'Il n’y a presque rien de bâti ici. Place-toi au milieu de ta construction.'); const a = Math.min(...l.map(q => q[0])), b = Math.min(...l.map(q => q[1]));
      p.plans.push(l.map(([x, y, q]) => [x - a, y - b, q])); p.envoyer({ k: 'plans', l: p.plans }); this.dire(p, 'Plan gardé : ' + l.length + ' blocs.');
    },
    planOter(p, m) { if (!entier(m.i, p.plans.length)) return; p.plans.splice(m.i, 1); p.envoyer({ k: 'plans', l: p.plans }); },
    planPoser(p, m) {
      const mien = entier(m.i, p.plans.length), L = mien ? p.plans[m.i] : entier(m.i - 100, V.PLANS.length) ? V.PLANS[m.i - 100].l : null, x0 = m.x | 0, y0 = m.y | 0; if (!L || p.cdU > this.t || V.interieur(p.m)) return; p.cdU = this.t + .5;
      const l = m.v ? V.miroirPlan(L) : L, [w, h] = V.taillePlan(l); if (Math.hypot((x0 + w / 2) * T - p.x, (y0 + h / 2) * T - p.y) > 11 * T) return this.dire(p, 'Trop loin.');
      const v = this.vil(p), commun = !!v && v.m === p.m && V.dansZone(v, x0 + (w >> 1), y0 + (h >> 1)) && this.droit(p, 'batir', true); let n = 0, gene = 0, pauvre = 0, interdit = 0;
      for (const [dx, dy, b] of [...l].sort((a, q) => !!V.BLOCS[q[2]].sol - !!V.BLOCS[a[2]].sol)) {
        const x = x0 + dx, y = y0 + dy, D = V.BLOCS[b], e = V.etatPlan(this.esp, p.m, x, y, b); if (e === 1) continue; if (e === 2 || (D.dur || D.porte) && this.gene(p.m, x, y) || V.graine(b) && this.refusSemis(p, x, y)) { gene++; continue; }
        if (!this.aDroit(p, x, y)) { interdit++; continue; } if (!this.peut(p, D.cout, commun)) { pauvre++; continue; } this.payer(p, D.cout, commun);
        if (V.surf(p.m)) { const g = this.raser(p.m, [[x, y]]); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]); }
        const c = this.esp.cle(p.m, x, y); if (D.sol) this.mettreSol(c, D.sol); else { this.mettreBloc(c, b); if (V.graine(b)) this.champs().set(c, 0); } n++;
      }
      if (n && mien) this.defi(p, 'plan'); if (v) { this.bilan(v); this.vSale(v); }
      this.dire(p, interdit && !n ? 'Ces terres appartiennent à un autre village.' : pauvre ? (n ? n + ' blocs posés. ' : '') + 'Il manque des ressources pour ' + pauvre + ' autre' + (pauvre > 1 ? 's' : '') + ' : reviens au même endroit pour finir.' : gene ? (n ? n + ' blocs posés, ' : 'Rien à poser : ') + gene + ' case' + (gene > 1 ? 's' : '') + ' gênée' + (gene > 1 ? 's' : '') + '.' : n ? 'C’est bâti !' : 'Tout est déjà en place.');
    },

    // ---- Gardes -------------------------------------------------------------
    engager(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'batir')) return; if (p.m !== v.m || !V.dansZone(v, p.x / T, p.y / T)) return this.dire(p, 'On engage les gardes dans son village.');
      if (p.esc.length >= V.escorteMax(v)) return this.dire(p, v.age < 3 ? 'Ton village doit changer d’âge pour en former un de plus.' : 'Trois gardes, c’est déjà une belle escorte.'); if (!this.payer(p, V.PRIX_ESCORTE)) return;
      const libres = NOMS.filter(n => !p.esc.some(e => e.n === n)), e = { n: libres[Math.floor(alea() * libres.length)], l: p.esc.length % 3, r: 0 }; p.esc.push(e); p.sale = true; this.dire(p, e.n + ' prend les armes à tes côtés.'); if (p.esc.length === 3) this.defi(p, 'escorte');
    },
    renvoyer(p, m) { if (!entier(m.i, p.esc.length)) return; const [e] = p.esc.splice(m.i, 1); this.finEscorte(p); p.sale = true; this.dire(p, e.n + ' retourne au village.'); },
    ordonner(p, m) { if (!entier(m.o, 3) || !p.esc.length) return; p.ord = m.o; p.poste = m.o === 1 ? { m: p.m, x: p.x, y: p.y } : null; p.sale = true; },
  });
  Object.assign(M, {
    refusSemis(p, x, y) {
      const v = this.vil(p); if (!v || v.m !== p.m || !V.dansZone(v, x, y)) return 'Les cultures se plantent dans ton village, autour du Foyer.';
      let n = 0; for (const c of this.champs().keys()) if (Math.floor(c / 1e6) === v.m) { const i = c - v.m * 1e6; if (V.dansZone(v, i % N, Math.floor(i / N))) n++; } return n >= V.CULT_MAX ? 'Ton village a déjà ' + V.CULT_MAX + ' cultures, c’est le maximum.' : null;
    },
  });
})(globalThis.V);
