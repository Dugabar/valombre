// Ce que les joueurs se laissent les uns aux autres : ouvrages signés, étals, trésors cachés, échos et la Merveille. Chargé en dernier.
(function (V) {
  const { T, N } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), entier = (x, max) => Number.isInteger(x) && x >= 0 && x < max;
  Object.assign(V.DEFIS, { ouvrage: 'Signer un ouvrage', vente: 'Vendre à ton étal', enigme: 'Trouver un trésor caché', cachette: 'Cacher un trésor', echo: 'Appeler un écho', merveille: 'Aider à bâtir la Merveille' });

  // ---- Ouvrages signés : [niveau demandé, coût] par qualité ----
  V.OUVRAGES = [null, [5, { lingot: 2, or: 8 }], [15, { lingot: 5, laine: 3, or: 18 }], [30, { lingot: 8, diamant: 2, or: 40 }]];
  const nomObjet = V.nomObjet; V.nomObjet = o => o.s ? V.PORTER[o.t] + ' signé' + (o.t === 'cape' ? 'e ' : ' ') + o.s : nomObjet(o);

  // ---- Étals : ce qu'un voyageur paierait au mieux, par lot ----
  V.ETAL_JOUEUR = 47; V.ETALS_MAX = 2; V.LOTS_MAX = 6; V.PRIX_MAX = 2000;
  V.BLOCS[47] = { nom: 'Étal', cout: { bois: 10, laine: 1 }, dur: 1, solide: 1 };
  V.LOTS = { bois: [10, 4], pierre: [10, 5], vivres: [10, 4], minerai: [5, 8], charbon: [6, 4], laine: [5, 6], herbe: [3, 4], lingot: [2, 6], diamant: [1, 15] };
  V.LOTS_OBJ = { potion: [1, 6], repas: [1, 3], fleche: [5, 2] }; for (const k in V.POTIONS) V.LOTS_OBJ[k] = [1, Math.round((V.ETAL[k] || 14) * .6)];
  V.valeurLot = l => l.o ? [0, 8, 18, 42, 100][l.o.q] : V.LOTS[l.r] ? V.LOTS[l.r][1] : V.LOTS_OBJ[l.r][1];

  // ---- Trésors cachés ----
  V.CACHES_MAX = 3; V.CACHES_JEU = 3;
  // ---- Échos : d'anciens héros répondent quand aucun joueur n'est passé ----
  const HEROS = [['Alaric', 0], ['Ysolde', 1], ['Théobald', 2], ['Mélisande', 3]]; V.REPOS_ECHO = 600; V.DUREE_ECHO = 45;
  // ---- La Merveille ----
  V.MERV = { x: 120, y: 160, l: 4, h: 3 };
  V.ETAGES = [
    { nom: 'Les fondations', cout: { bois: 80, pierre: 120 } }, { nom: 'Les colonnes', cout: { pierre: 200, bois: 120, charbon: 40 } }, { nom: 'La grande salle', cout: { pierre: 300, bois: 200, lingot: 30 } },
    { nom: 'La tour', cout: { pierre: 350, lingot: 50, laine: 40 } }, { nom: 'La Flamme de l’Aube', cout: { lingot: 40, or: 300, diamant: 12 } },
  ];
  const POIDS = { bois: 1, pierre: 1, charbon: 1.5, laine: 2, lingot: 4, or: 1, diamant: 12 };
  V.PNJ.push({ id: 'eustache', nom: 'Eustache, bâtisseur', x: 125.5, y: 163.6, look: 12, m: 0 });

  const { joindre, moiPlus, serialiser, mettreBloc, tic, prise, apprendre, naitre } = M, { parler, bloc } = A;
  Object.assign(M, {
    part() {
      if (this.partage) return this.partage; const s = this.partS || {};
      return this.partage = { etals: new Map(s.etals || []), caches: s.caches || [], echos: s.echos || {}, merv: s.merv || { e: 0, d: {}, g: {} }, nc: s.nc || 1, cacheT: 0 };
    },
    serialiser() { const s = serialiser.call(this), q = this.part(); s.part = JSON.parse(JSON.stringify({ etals: [...q.etals], caches: q.caches, echos: q.echos, merv: q.merv, nc: q.nc })); return s; },
    joindre(...a) {
      const p = joindre.apply(this, a), r = p.recu; p.recu = null; p.echT = p.echT || 0; p.sale = true; if (r) this.verser(p, r); this.direMerv(p); this.direCaches(p); return p;
    },
    moiPlus(p) { return { ...moiPlus.call(this, p), pres: p.pres || 0, ech: p.ech1 || 0 }; },

    // Remettre quelque chose à quelqu'un, même absent : il le trouve en revenant
    recevoir(cle, q) {
      const p = [...this.joueurs.values()].find(o => o.cle === cle); if (p) return this.verser(p, q); const f = this.fiches.get(cle); if (!f) return;
      const r = f.recu || (f.recu = { or: 0, hon: 0, lots: [], txt: [] }); r.or += q.or || 0; r.hon += q.hon || 0; r.lots.push(...q.lots || []); r.txt = [...r.txt, ...q.txt || []].slice(-4);
    },
    verser(p, q) {
      if (q.or) this.gagner(p, 'or', q.or); for (const l of q.lots || []) this.donnerLot(p, l); if (q.hon) this.honorer(p, q.hon); for (const t of q.txt || []) this.dire(p, t); p.sale = true;
    },
    donnerLot(p, l) { if (l.o) { const o = { ...l.o }; delete o.i; this.trouver(p, o); } else if (V.LOTS[l.r]) p.res[l.r] += l.n; else p.obj[l.r] = (p.obj[l.r] || 0) + l.n; p.sale = true; },

    // ---- Étals ----
    etalPres(p, m) { const x = m.x | 0, y = m.y | 0; return this.esp.bloc(p.m, x, y) === V.ETAL_JOUEUR && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 3 * T ? this.esp.cle(p.m, x, y) : 0; },
    direEtal(p, c, ouvre) { const e = this.part().etals.get(c); if (!e) return; const i = c % 1e6; p.envoyer({ k: 'etal', ouvre: ouvre ? 1 : 0, e: { x: i % N, y: Math.floor(i / N), nom: e.nom, moi: e.par === p.cle ? 1 : 0, l: e.l, or: e.par === p.cle ? e.or : 0 } }); },
    // Un étal démonté ou détruit rend tout à son marchand
    mettreBloc(c, b) { const E = this.part().etals, e = E.get(c); if (e && b !== V.ETAL_JOUEUR) { E.delete(c); if (e.l.length || e.or) this.recevoir(e.par, { or: e.or, lots: e.l, txt: ['Ton étal a été démonté : tout ce qu’il contenait te revient.'] }); } mettreBloc.call(this, c, b); },
    vendre(c, e, l, a) { e.l.splice(e.l.indexOf(l), 1); e.or += l.prix; const p = [...this.joueurs.values()].find(q => q.cle === e.par); if (p) { this.dire(p, a + ' a acheté à ton étal pour ' + l.prix + ' or.'); this.defi(p, 'vente'); this.direEtal(p, c); } if (l.o && l.o.s && l.o.c === e.par) this.recevoir(e.par, { hon: 1 }); },
    // De temps en temps, un voyageur s'arrête, si un prix lui plaît
    voyageurs() { const la = new Set([...this.joueurs.values()].map(p => p.cle)); for (const [c, e] of this.part().etals) { if (!e.l.length || !la.has(e.par) || alea() < .5) continue; const l = e.l.filter(q => q.prix <= V.valeurLot(q)); if (l.length) this.vendre(c, e, l[ent(l.length)], 'Un voyageur'); } },

    // ---- Trésors ----
    direCaches(p) { p.envoyer({ k: 'caches', l: this.part().caches.map(c => ({ id: c.id, m: c.m, nom: c.nom, txt: c.txt, moi: c.par === p.cle ? 1 : 0 })) }); },
    sitePropre(m, x, y) { if (!V.surf(m) || V.sombre(m) || x < 2 || y < 2 || x > N - 3 || y > N - 3) return false; const e = this.esp; if (m === 0 && Math.hypot(x - V.CITE.x, y - V.CITE.y) < 26) return false; if ([...this.villages.values()].some(v => v.m === m && Math.hypot(v.x - x, v.y - y) < 18)) return false; return !e.o(m, x, y) && !e.bloc(m, x, y) && !e.dur(m, x, y, null) && ![V.C.EAU, V.C.MER, V.C.LAVE].includes(e.c(m, x, y)); },
    // Une cachette du jeu : on part d'une borne et on compte ses pas
    cacherSeul() {
      const q = this.part(), r = 1 + ent(3), a = ent(2 * r + 1) - r, b = ent(2 * r + 1) - r, m = V.carteDe(a, b); if (q.caches.some(c => c.m === m)) return false; const [x0, y0] = V.borne(m), atteint = new Set([x0 + ',' + (y0 + 1)]), file = [[x0, y0 + 1]];
      for (let i = 0; i < file.length && file.length < 900; i++) { const [x, y] = file[i]; for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + u) + ',' + (y + w); if (atteint.has(k) || Math.abs(x + u - x0) > 15 || Math.abs(y + w - y0) > 15 || this.esp.dur(m, x + u, y + w, null) || [V.C.EAU, V.C.MER, V.C.LAVE].includes(this.esp.c(m, x + u, y + w))) continue; atteint.add(k); file.push([x + u, y + w]); } }
      const l = file.filter(([x, y]) => Math.abs(x - x0) > 2 && Math.abs(y - y0) > 2 && Math.hypot(x - x0, y - y0) > 7 && this.sitePropre(m, x, y)); if (!l.length) return false; const [x, y] = l[ent(l.length)], dx = x - x0, dy = y - y0, L = [`${Math.abs(dx)} pas vers ${dx > 0 ? 'le soleil levant' : 'le soleil couchant'}`, `${Math.abs(dy)} pas vers ${dy > 0 ? 'le midi' : 'l’étoile du nord'}`]; if (alea() < .5) L.reverse();
      const n = V.niveau(m); q.caches.push({ id: q.nc++, m, x, y, par: '', nom: ['Grimaud', 'La vieille Odile', 'Le capitaine Roc'][ent(3)], txt: `Dos à la borne de pierre, compte ${L[0]}, puis ${L[1]}. C’est là que tu creuseras.`, or: 25 + 12 * n, o: alea() < .5 ? V.forger(m, 0, 2) : null }); return true;
    },

    // ---- Échos ----
    gardienPres(p) { if (V.tour(p.m) || V.epreuve(p.m)) return null; for (const o of this.mobs.values()) if (o.m === p.m && V.MONSTRES[o.k].chef && o.pv > 0 && dist(o, p) < 300) return o; return null; },
    prise(p, mob) {
      prise.call(this, p, mob); if (!V.MONSTRES[mob.k].chef || V.tour(p.m) || V.epreuve(p.m)) return; const E = this.part().echos, l = (E[mob.k] || []).filter(e => e.cle !== p.cle); l.unshift({ cle: p.cle, nom: p.nom, look: p.look, niv: p.niv || 1 }); E[mob.k] = l.slice(0, 6);
    },
    ticEchos(dt) {
      const G = this.escorte; if (!G) return;
      for (const [k, c] of G) {
        if (!c.echo) continue; const p = this.joueurs.get(c.pid); if (!p || c.fin < this.t || p.m !== c.m) { G.delete(k); this.fxA(c.m, c.x, c.y, ['echo']); continue; }
        let o = null, d = 260; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== c.m || !s.deg || s.doux || s.cache && q.st === 'erre' || q.st === 'terre' || q.st === 'saut') continue; const r = dist(q, c) - (s.chef ? 60 : 0); if (r < d) { d = r; o = q; } }
        const but = o || p, L = Math.hypot(but.x - c.x, but.y - c.y) || 1, arret = o ? 12 + V.MONSTRES[o.k].r : 24; c.marche = 0;
        if (o && L < arret + 5) { if (c.cd < this.t) { c.cd = this.t + 1.1; const a = Math.atan2(o.y - c.y, o.x - c.x); this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(a * 100) / 100, 'epee']); this.frapper(o, 3 + Math.floor(c.niv / 12), Math.cos(a), Math.sin(a), p, 'epee', .6); } }
        else if (L > arret) { const w = Math.min(L - arret + 2, 105 * dt), x = (but.x - c.x) / L, y = (but.y - c.y) / L; this.esp.bouger(c, x * w, y * w, p.drap, 4, true); c.marche = 1; }
        c.dir = Math.abs(but.x - c.x) >= Math.abs(but.y - c.y) ? (but.x > c.x ? 0 : 2) : but.y > c.y ? 1 : 3;
      }
    },

    // ---- Merveille ----
    direMerv(p) { const q = this.part().merv, top = Object.values(q.g).sort((a, b) => b[1] - a[1]).slice(0, 5).map(g => [g[0], Math.floor(g[1])]); p.envoyer({ k: 'merv', e: q.e, d: q.d, top, moi: Math.floor((q.g[p.cle] || [0, 0])[1]) }); },
    apprendre(p, xp) { apprendre.call(this, p, xp * (1 + .03 * this.part().merv.e)); },

    tic(dt) {
      tic.call(this, dt); this.ticEchos(dt); if ((this.accPart = (this.accPart || 0) + dt) < .5) return; this.accPart = 0; const q = this.part();
      for (const p of this.joueurs.values()) {
        const c = q.caches.find(o => o.m === p.m && Math.hypot((o.x + .5) * T - p.x, (o.y + .5) * T - p.y) < 1.7 * T), pres = c ? c.id : 0, e = p.echT < Date.now() && this.gardienPres(p) && ![...(this.escorte || new Map()).values()].some(o => o.echo && o.pid === p.id) ? 1 : 0; if (pres !== (p.pres || 0) || e !== (p.ech1 || 0)) { p.pres = pres; p.ech1 = e; p.sale = true; }
      }
      if (!this.joueurs.size) return; if (this.t > (this.voyT || 0)) { if (this.voyT) this.voyageurs(); this.voyT = this.t + 60; }
      if (this.t > q.cacheT) { const n = q.caches.filter(c => !c.par).length; let ok = n >= V.CACHES_JEU; if (!ok && (ok = this.cacherSeul())) for (const p of this.joueurs.values()) this.direCaches(p); q.cacheT = this.t + (n + 1 >= V.CACHES_JEU && ok ? 20 : 2); }
    },
  });

  const vide = p => p.pv > 0 && !p.terre;
  Object.assign(A, {
    // Chaque effet choisi, le reste au hasard ; l'ouvrage garde le nom de son auteur
    ciseler(p, m) {
      const q = m.q | 0, D = V.OUVRAGES[q], E = possede(V.EFFETS, m.e) && V.EFFETS[m.e]; if (!D || !possede(V.PORTER, m.t) || !E || !E[2].includes(m.t)) return; if (p.niv < D[0]) return this.dire(p, 'Il faut être au niveau ' + D[0] + '.'); if (!this.batProche(p, 'forge') && !this.blocProche(p, 6)) return this.dire(p, 'Il te faut un établi ou une forge à côté.');
      if (p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); if (!this.payer(p, D[1])) return; const n = Math.min(10, Math.floor(p.niv / 9)), l = Object.keys(V.EFFETS).filter(k => k !== m.e && V.EFFETS[k][2].includes(m.t)), e = {}, met = k => { e[k] = Math.max(1, Math.round(V.EFFETS[k][1] * (.85 + alea() * .3) * (1 + n * .08))); };
      met(m.e); for (let i = 1; i < q; i++) met(l.splice(ent(l.length), 1)[0]); this.pratiquer(p, 'artisan'); this.trouver(p, { t: m.t, q, b: 'plaine', n, e, s: p.nom, c: p.cle }); this.defi(p, 'ouvrage');
    },

    // ---- Étals ----
    etalVoir(p, m) {
      const c = this.etalPres(p, m), E = this.part().etals; if (!c) return; if (!E.has(c)) { const x = m.x | 0, y = m.y | 0; if (!this.aDroit(p, x, y)) return this.dire(p, 'Cet étal n’a pas encore de marchand.'); if ([...E.values()].filter(e => e.par === p.cle).length >= V.ETALS_MAX) return this.dire(p, 'Tu tiens déjà ' + V.ETALS_MAX + ' étals.'); E.set(c, { par: p.cle, nom: p.nom, l: [], or: 0 }); } this.direEtal(p, c, true);
    },
    etalMettre(p, m) {
      const c = this.etalPres(p, m), e = this.part().etals.get(c); if (!e || e.par !== p.cle) return; if (e.l.length >= V.LOTS_MAX) return this.dire(p, 'Ton étal est plein.'); let l;
      if (m.i !== undefined) { const i = p.rar.findIndex(o => o.i === m.i), o = p.rar[i]; if (!o || p.porte[o.t] === o.i) return; p.rar.splice(i, 1); this.sacRare(p); l = { o }; }
      else if (possede(V.LOTS, m.r)) { const n = V.LOTS[m.r][0]; if (!(p.res[m.r] >= n)) return; p.res[m.r] -= n; l = { r: m.r, n }; } else if (possede(V.LOTS_OBJ, m.r)) { const n = V.LOTS_OBJ[m.r][0]; if (!(p.obj[m.r] >= n)) return; p.obj[m.r] -= n; l = { r: m.r, n }; } else return;
      l.prix = V.valeurLot(l); l.id = this.part().nc++; e.l.push(l); p.sale = true; this.direEtal(p, c);
    },
    etalPrix(p, m) { const c = this.etalPres(p, m), e = this.part().etals.get(c), l = e && e.par === p.cle && e.l.find(q => q.id === m.id); if (!l || !Number.isInteger(m.prix) || m.prix < 1 || m.prix > V.PRIX_MAX) return; l.prix = m.prix; this.direEtal(p, c); },
    etalOter(p, m) { const c = this.etalPres(p, m), e = this.part().etals.get(c), l = e && e.par === p.cle && e.l.find(q => q.id === m.id); if (!l) return; if (l.o && p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); e.l.splice(e.l.indexOf(l), 1); this.donnerLot(p, l); this.direEtal(p, c); },
    etalCaisse(p, m) { const c = this.etalPres(p, m), e = this.part().etals.get(c); if (!e || e.par !== p.cle || !e.or) return; this.gagner(p, 'or', e.or); e.or = 0; this.direEtal(p, c); },
    etalAcheter(p, m) {
      const c = this.etalPres(p, m), e = this.part().etals.get(c), l = e && e.par !== p.cle && e.l.find(q => q.id === m.id); if (!l) { if (e) this.direEtal(p, c); return; } if (l.prix !== m.prix) { this.direEtal(p, c); return this.dire(p, 'Le prix vient de changer.'); }
      if (l.o && p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); if (!this.payer(p, { or: l.prix })) return; this.vendre(c, e, l, p.nom); this.donnerLot(p, l); this.direEtal(p, c);
    },

    // ---- Trésors ----
    cacher(p, m) {
      const q = this.part(), x = Math.floor(p.x / T), y = Math.floor(p.y / T), or = m.or | 0, txt = V.adoucir(V.propre(m.txt, 140)); if (!vide(p)) return; if (![0, 20, 50, 100].includes(or)) return; const i = m.i === undefined ? -1 : p.rar.findIndex(o => o.i === m.i && p.porte[o.t] !== o.i), o = i < 0 ? null : p.rar[i]; if (!or && !o) return this.dire(p, 'Choisis de l’or ou un objet à cacher.');
      if (txt.length < 8) return this.dire(p, 'Écris une énigme un peu plus longue.'); if (q.caches.filter(c => c.par === p.cle).length >= V.CACHES_MAX) return this.dire(p, 'Tu as déjà ' + V.CACHES_MAX + ' trésors cachés.'); if (!this.sitePropre(p.m, x, y) || q.caches.some(c => c.m === p.m && Math.hypot(c.x - x, c.y - y) < 4)) return this.dire(p, 'On ne peut rien enterrer ici. Cherche un coin de nature, loin des villages.');
      if (or && !this.payer(p, { or })) return; if (o) { p.rar.splice(i, 1); this.sacRare(p); } q.caches.push({ id: q.nc++, m: p.m, x, y, par: p.cle, nom: p.nom, txt, or, o }); this.fxA(p.m, p.x, p.y, ['vapeur']); this.defi(p, 'cachette'); for (const j of this.joueurs.values()) this.direCaches(j); this.dire(p, 'Ton trésor est caché. Aux autres de le trouver !');
    },
    creuser(p) {
      const q = this.part(), i = q.caches.findIndex(c => c.m === p.m && Math.hypot((c.x + .5) * T - p.x, (c.y + .5) * T - p.y) < 2 * T), c = q.caches[i]; if (!c || !vide(p)) return; if (c.o && p.rar.length >= V.SAC_RARE) return this.dire(p, 'Ton sac d’objets est plein.'); q.caches.splice(i, 1); if (!c.par) q.cacheT = this.t + 900;
      if (c.or) this.gagner(p, 'or', c.or); if (c.o) this.donnerLot(p, { o: c.o }); this.fxA(p.m, p.x, p.y, ['vapeur']); p.pres = 0; p.sale = true; for (const j of this.joueurs.values()) this.direCaches(j);
      if (c.par === p.cle) return this.dire(p, 'Tu déterres ton propre trésor.'); this.dire(p, 'Tu as trouvé le trésor de ' + c.nom + ' !'); this.honorer(p, c.par ? 6 : 4); this.defi(p, 'enigme'); if (c.par) this.recevoir(c.par, { hon: 8, txt: [p.nom + ' a percé ton énigme et trouvé ton trésor. Honneur +8.'] });
    },

    // ---- Échos ----
    echo(p) {
      const o = this.gardienPres(p); if (!o || !vide(p)) return; if (p.echT > Date.now()) return this.dire(p, 'Les échos se reposent encore ' + Math.ceil((p.echT - Date.now()) / 60000) + ' min.'); const G = this.escorte = this.escorte || new Map(), k = p.id + ':e'; if (G.has(k)) return;
      const l = (this.part().echos[o.k] || []).filter(e => e.cle !== p.cle), h = HEROS[ent(HEROS.length)], e = l.length ? l[ent(l.length)] : { nom: h[0], look: h[1], niv: Math.max(5, p.niv) }, pos = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)) || [p.x, p.y];
      G.set(k, { id: this.nid++, pid: p.id, echo: 1, nom: 'Écho de ' + e.nom, look: 30 + e.look % 8, niv: Math.min(e.niv, p.niv + 15), m: p.m, x: pos[0], y: pos[1], dir: 1, marche: 0, cd: 0, fin: this.t + V.DUREE_ECHO }); p.echT = Date.now() + V.REPOS_ECHO * 1000; p.ech1 = 0; p.sale = true;
      this.fxA(p.m, pos[0], pos[1], ['echo']); this.defi(p, 'echo'); this.dire(p, 'L’écho de ' + e.nom + ' combat à tes côtés.'); if (e.cle) this.recevoir(e.cle, { hon: 2, txt: [p.nom + ' a appelé ton écho au combat. Honneur +2.'] });
    },

    // ---- Merveille ----
    parler(p, m) { const n = m.id === 'eustache' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 3 * T) { this.direMerv(p); p.envoyer({ k: 'panneau', p: 'merveille' }); } },
    mervDon(p, m) {
      const q = this.part().merv, E = V.ETAGES[q.e], n = V.PNJ.find(o => o.id === 'eustache'); if (!E || !possede(E.cout, m.r) || !Number.isInteger(m.n) || m.n < 1) return; if (p.m !== 0 || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 6 * T) return this.dire(p, 'Va voir Eustache, au sud de la place de Valombre.');
      const x = Math.min(m.n, E.cout[m.r] - (q.d[m.r] || 0), Math.floor(p.res[m.r])); if (x < 1) return; p.res[m.r] -= x; q.d[m.r] = (q.d[m.r] || 0) + x; const g = q.g[p.cle] || (q.g[p.cle] = [p.nom, 0]), av = Math.floor(g[1] / 25); g[0] = p.nom; g[1] += x * POIDS[m.r]; const h = Math.floor(g[1] / 25) - av; if (h) this.honorer(p, h); p.sale = true; this.defi(p, 'merveille');
      if (Object.entries(E.cout).every(([r, k]) => (q.d[r] || 0) >= k)) {
        q.e++; q.d = {}; const fini = q.e === V.ETAGES.length; for (const j of this.joueurs.values()) j.envoyer({ k: 'etage', n: q.e, nom: E.nom }); this.fxA(0, (V.MERV.x + 2) * T, V.MERV.y * T, ['echo']);
        if (fini) for (const cle in q.g) this.recevoir(cle, { hon: 30, lots: [{ o: V.forger(V.carteDe(5, 0), 0, 3) }], txt: ['La Merveille est achevée ! Voici ta part de gloire.'] });
      }
      for (const j of this.joueurs.values()) this.direMerv(j);
    },
  });
})(globalThis.V);
