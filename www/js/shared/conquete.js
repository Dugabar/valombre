// La grande guerre : fronts, bourgs, machines de siège, raids, traités, banquets, seigneurs de l'Ombre et victoire. Chargé après reflet.js.
(function (V) {
  const { T, C } = V, M = V.Monde.prototype, A = V.ACTIONS, TAU = Math.PI * 2, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), nomCamp = f => V.CAMPS[f][0], maj1 = s => s[0].toUpperCase() + s.slice(1), IDS = Object.keys(V.TERRITOIRES).map(Number);

  // ---- La carte de la guerre ----
  // Chaque carte du monde dépend du brasier le plus proche, sauf les quartiers généraux et Valombre
  const zones = new Map();
  V.territoireDe = m => {
    if (!V.surf(m) || V.sombre(m)) return 0; let z = zones.get(m); if (z !== undefined) return z; const [x, y] = V.region(m); z = 0;
    if (V.TERRITOIRES[m]) z = m; else if (!V.zoneFaction(m) && Math.max(Math.abs(x), Math.abs(y)) > 1) { let d = 12; for (const k of IDS) { const [a, b] = V.region(k), e = (a - x) ** 2 + (b - y) ** 2; if (e < d) { d = e; z = k; } } }
    zones.set(m, z); return z;
  };
  // Les territoires qui se touchent, et ceux qui bordent un quartier général ou la terre neutre
  V.VOISINS = {}; for (const k of IDS) V.VOISINS[k] = new Set();
  for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
    const m = V.carteDe(x, y), z = V.territoireDe(m); if (!z) continue;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = V.carteDe(x + i, y + j); if (n < 0) continue; const w = V.territoireDe(n), q = V.zoneFaction(n); if (w && w !== z) V.VOISINS[z].add(w); else if (q) V.VOISINS[z].add('qg:' + q); else if (Math.max(Math.abs(x + i), Math.abs(y + j)) < 2) V.VOISINS[z].add('centre'); }
  }
  V.touche = (f, m, de) => [...V.VOISINS[m]].some(v => v === 'centre' || v === 'qg:' + f || typeof v === 'number' && de(v) === f);

  V.VICTOIRE = 8;   // territoires à tenir pour gagner la guerre
  V.BOURG = {
    moulin: { nom: 'Moulin', cout: { bois: 60, pierre: 40 }, desc: 'Les richesses arrivent plus vite, et on peut en garder huit.' },
    infirmerie: { nom: 'Infirmerie', cout: { bois: 40, herbe: 20 }, desc: 'Près du brasier, tes cœurs reviennent, même en plein assaut.' },
    atelier: { nom: 'Atelier de siège', cout: { bois: 50, lingot: 6 }, desc: 'On y monte les machines sur place, à moitié prix.' },
    caserne: { nom: 'Caserne', cout: { pierre: 80, vivres: 40 }, desc: 'Six gardes au lieu de quatre, et ils frappent plus fort.' },
  };
  V.MACHINES = {
    belier: { nom: 'Bélier', cout: { bois: 40, lingot: 2 }, bien: 'boisdur', att: true, desc: 'À l’attaque : enfonce la porte, et la moitié des ennemis s’enfuit.' },
    catapulte: { nom: 'Catapulte', cout: { bois: 50, pierre: 30 }, bien: 'fer', desc: 'Bombarde les ennemis pendant tout l’assaut.' },
    etendard: { nom: 'Étendard', cout: { laine: 6, or: 30 }, bien: 'teinture', desc: 'Deux soldats de ton camp viennent t’aider, et tu reprends des forces.' },
  };
  V.PRIX_TRAITE = { or: 80, vivres: 30 }; V.DUREE_TRAITE = 2400;
  V.HONNEUR_BANQUET = [0, 5, 12, 20, 32, 45, 58, 70];
  Object.assign(V.HONNEUR, { raid: 10, bourg: 10, ronce: 25, fossoyeur: 30, reine: 60, guerre: 150 });
  Object.assign(V.DEFIS, { bien: 'Récolter une richesse de guerre', raid: 'Réussir un raid', bourg: 'Bâtir dans un bourg', machine: 'Utiliser une machine de siège', banquet: 'Donner un banquet', grandban: 'Donner un banquet à cinq mets', seigneur: 'Vaincre la Ronce ou le Fossoyeur', reine: 'Vaincre la Reine sans Visage', guerre: 'Gagner la guerre' });

  // ---- Les seigneurs de l'Ombre ----
  V.SEIGNEURS = {
    ronce: { nom: 'La Ronce', art: 'de la Ronce', fait: 'Ses racines bloquent les routes : plus aucune richesse n’arrive.', conseil: 'Elle s’enfonce sous terre : quitte les cercles rouges, puis frappe-la quand elle ressort.' },
    fossoyeur: { nom: 'Le Fossoyeur', art: 'du Fossoyeur', fait: 'Chaque nuit, un garde du fort disparaît.', conseil: 'Il appelle des squelettes. Laisse-le planter sa pelle, puis frappe.' },
    reine: { nom: 'La Reine sans Visage', art: 'de la Reine', fait: 'Elle aspire la flamme du brasier, jusqu’à l’éteindre.', conseil: 'Elle disparaît et revient ailleurs. Garde tes distances, puis frappe quand elle s’arrête.' },
  };
  Object.assign(V.MONSTRES, {
    ronce: { pv: 30, v: 58, vue: 230, deg: 2, r: 12, or: 35, chef: true, seig: true, lourd: true }, fossoyeur: { pv: 34, v: 44, vue: 230, deg: 3, r: 11, or: 35, chef: true, seig: true, lourd: true }, reine: { pv: 46, v: 40, vue: 260, deg: 2, r: 11, or: 60, chef: true, seig: true, lourd: true, vole: true },
  });
  Object.assign(V.BETES, { ronce: 'La Ronce', fossoyeur: 'Le Fossoyeur', reine: 'La Reine sans Visage' });
  Object.assign(V.MEUBLES, {
    t_ronce: { nom: 'Épine de la Ronce', cout: { or: 15 }, pts: 7, dur: 1, besoin: 'ronce', dit: 'Vaincs la Ronce' }, t_fossoyeur: { nom: 'Pelle du Fossoyeur', cout: { or: 15 }, pts: 7, dur: 1, besoin: 'fossoyeur', dit: 'Vaincs le Fossoyeur' },
    t_reine: { nom: 'Voile de la Reine', cout: { or: 25 }, pts: 9, dur: 1, besoin: 'reine', dit: 'Vaincs la Reine sans Visage' }, t_guerre: { nom: 'Statue de la victoire', cout: { or: 50 }, pts: 12, dur: 1, besoin: 'guerre', dit: 'Gagne la guerre' },
  });

  const { joindre, moiPlus, colosse, bilan, tic } = M;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.biens = p.biens || {}; p.siege = p.siege || {}; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), biens: p.biens, siege: p.siege }; },
    touche(f, m) { const t = this.g().t; return V.touche(f, m, k => t[k].de); },
    clePaix(a, b) { return [a, b].sort().join('|'); },
    enPaix(a, b) { return (this.g().paix[this.clePaix(a, b)] || 0) > this.t; },
    donnerBien(p, r, n) { p.biens[r] = (p.biens[r] || 0) + n; p.sale = true; this.dire(p, '+' + n + ' ' + V.RICHESSES[r].nom.toLowerCase()); },
    // Un soldat de la guerre : sa force suit les guerres gagnées, sans devenir écrasante loin de la cité
    soldat(k, m, x, y, plus) { const o = this.naitre(k, m, x, y, plus), n = Math.min(4, V.niveau(m)), s = V.MONSTRES[k]; o.pv = o.pvm = Math.round(s.pv * (1 + n * .3) * (1 + .25 * this.g().n)); o.plus = Math.floor(n / 3) + Math.min(2, Math.floor(this.g().n / 2)); return o; },

    // ---- Les factions du jeu avancent leurs pions ----
    strategie(g, actives, nb) {
      if (this.t < g.iaT) return; g.iaT = this.t + 240 + alea() * 200;
      const camps = [...Object.keys(V.FACTIONS).filter(f => !actives.has(f) && (nb[f] || 0) < 6), ...(this.estNuit() || alea() < .4 ? ['ombre', 'ombre'] : [])], qui = camps[ent(camps.length)]; if (!qui) return;
      const L = []; for (const m of IDS) {
        const q = g.t[m]; if (q.de === qui || q.as || q.treve > this.t || qui !== 'ombre' && !this.touche(qui, m) || q.de !== 'ombre' && qui !== 'ombre' && this.enPaix(qui, q.de)) continue;
        if (actives.has(q.de) ? nb[q.de] < 2 || this.t < g.marT || IDS.some(k => g.t[k].as && g.t[k].de === q.de) : this.sontLa(m).length || Object.values(q.br).some(n => n >= 20)) continue;
        for (let i = 0; i < 1 + (nb[q.de] || 0) + (actives.has(q.de) ? 2 : 0); i++) L.push(m);   // d'abord chez qui domine
      }
      if (!L.length) return; const m = L[ent(L.length)], q = g.t[m];
      if (actives.has(q.de)) { g.marT = this.t + (nb[q.de] < 4 ? 1100 : 700) + alea() * 420;   // le dernier fort d'un camp actif n'est jamais attaqué, et un petit camp a plus de répit
        return this.marcher(m, q, qui); }
      if (alea() < .6) this.changer(m, q, qui); else q.treve = this.t + 400;
    },

    // ---- Machines ----
    finMachines(m) { for (const k of [...this.gardes.keys()]) if (k.startsWith(m + ':e')) this.gardes.delete(k); },
    ticMachines(m, q, a, la) {
      const f = V.fort(m), X = (f.x + .5) * T, Y = (f.y + .5) * T, c = a.mach || {};
      if (c.catapulte && this.t > c.catapulte) {
        const l = a.l.filter(o => o.pv > 0 && this.mobs.has(o.id) && Math.hypot(o.x - X, o.y - Y) < 190); c.catapulte = this.t + 3.2;
        if (l.length) { const o = l[ent(l.length)], x = o.x, y = o.y; this.fxA(m, x, y, ['boum']); for (const e of a.l) if (e.pv > 0 && this.mobs.has(e.id) && Math.hypot(e.x - x, e.y - y) < 26) this.frapper(e, 4 + this.g().n, 0, -1, null, 'epee', 1); }
      }
      if ((c.etendard || q.bourg.includes('infirmerie') && a.sens === 'tenir') && this.t > (a.soin || 0)) { a.soin = this.t + 5; for (const p of la) if (p.pv > 0 && p.pv < p.pvMax && Math.hypot(p.x - X, p.y - Y) < 150) { p.pv++; p.sale = true; this.fxA(m, p.x, p.y, ['soin', p.id]); } }
    },
    gagnerRaid(m, q, a) {
      q.raid = this.t + 600; q.gardes = Math.max(0, q.gardes - 1); const r = V.TERRITOIRES[m].r, b = q.br[a.qui] || 0; q.br[a.qui] = Math.min(100, b + 35);
      for (const p of this.sontLa(m, a.qui)) { this.donnerBien(p, r, 2); p.res.or += 20; this.honorer(p, V.HONNEUR.raid); this.defi(p, 'raid'); p.envoyer({ k: 'fini', n: 'Raid réussi', d: V.RICHESSES[r].nom + ' : 2, et des braises pour ton camp' }); }
    },

    // ---- Seigneurs ----
    ticSeigneurs() {
      const g = this.g(), S = g.seig, act = [...this.joueurs.values()].filter(p => p.faction), camps = new Set(act.map(p => p.faction));
      if (this.t > g.seigT && act.length) {
        g.seigT = this.t + 900 + alea() * 500; const prises = new Set(Object.values(S).map(c => c.m)), libres = IDS.filter(m => camps.has(g.t[m].de) && !prises.has(m) && V.tresors(m)[0]);
        const forts = act.some(p => p.drap.ronce && p.drap.fossoyeur) || g.n > 0, k = Object.keys(V.SEIGNEURS).filter(k => !S[k] && (k !== 'reine' || forts));
        if (libres.length && k.length && Object.keys(S).length < 2) { const e = k[ent(k.length)], m = libres[ent(libres.length)]; S[e] = { m, n: 1, t: this.t }; this.gSale = true; this.direFac(g.t[m].de, V.SEIGNEURS[e].nom + ' s’installe à ' + V.nomCarte(m) + '. ' + V.SEIGNEURS[e].fait); }
      }
      for (const k in S) {
        const c = S[k], [x, y] = V.nidEn(c.m), q = g.t[c.m], la = [...this.joueurs.values()].filter(p => p.m === c.m && p.pv > 0 && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 13 * T);
        if (c.l) {
          if (c.chef.pv <= 0) { this.seigneurVaincu(k, c); continue; }
          if (!this.mobs.has(c.chef.id)) { for (const o of c.l) this.mobs.delete(o.id); c.l = null; } continue;
        }
        if (!camps.has(q.de)) { if (!la.length && act.length) { delete S[k]; this.gSale = true; continue; } }   // rien à dévorer ici : il repart
        if (la.length) {
          const sb = k === 'fossoyeur' ? 'squelette' : k === 'ronce' ? 'souchot' : 'archombre', l = [k]; for (let i = 0; i < c.n; i++) l.push(sb);
          c.l = l.map((e, i) => { const a = i / l.length * TAU, r = i ? 2.8 : 1.4; return this.soldat(e, c.m, (x + .5 + Math.cos(a) * r) * T, (y + .5 + Math.sin(a) * r) * T); }); c.chef = c.l[0]; c.chef.st_t = 1.6;
          c.chef.pv = c.chef.pvm = Math.round(V.MONSTRES[k].pv * (1 + Math.min(5, V.niveau(c.m)) * .2) * (.75 + .25 * c.n) * (1 + .5 * (la.length - 1))); c.chef.plus = Math.min(1, c.chef.plus); for (const p of la) p.envoyer({ k: 'alerte', txt: V.SEIGNEURS[k].nom + ' se dresse devant toi !' }); continue;
        }
        if (c.n < 3 && this.t - c.t > 900 * c.n) { c.n++; this.gSale = true; this.direFac(q.de, V.SEIGNEURS[k].nom + ' se renforce à ' + V.nomCarte(c.m) + '.'); }
        if (k === 'fossoyeur' && this.estNuit() && c.nuit !== Math.floor(this.t / V.JOUR)) { c.nuit = Math.floor(this.t / V.JOUR); if (q.gardes) { q.gardes--; this.gSale = true; this.direFac(q.de, 'Le Fossoyeur a emporté un garde de ' + V.nomCarte(c.m) + '.'); } }
      }
    },
    seigneurVaincu(k, c) {
      const g = this.g(), D = V.SEIGNEURS[k], or = 20 * c.n; delete g.seig[k]; g.seigT = Math.max(g.seigT, this.t + 700); this.gSale = true; for (const o of c.l) this.mobs.delete(o.id);
      for (const p of this.joueurs.values()) if (p.m === c.m && dist(p, c.chef) < 280) {
        const neuf = !p.drap[k]; p.drap[k] = 1; this.honorer(p, neuf ? V.HONNEUR[k] : Math.round(V.HONNEUR[k] / 2)); p.res.or += or; p.sale = true; if (k === 'reine' && neuf) { p.pvMax += 2; p.pv = p.pvMax; } this.trouver(p, V.forger(c.m, 0, k === 'reine' ? neuf ? 4 : 3 : Math.min(3, 1 + c.n))); this.donnerBien(p, V.TERRITOIRES[c.m].r, c.n); this.defi(p, k === 'reine' ? 'reine' : 'seigneur');
        p.envoyer({ k: 'fini', n: D.nom, d: 'Seigneur de l’Ombre vaincu' }); if (k === 'reine' && neuf) p.envoyer({ k: 'dlg', nom: 'La Reine sans Visage', txt: 'Son voile glisse au sol. Dessous, il n’y a que des étoiles. « Rallume-les, souffle-t-elle, puisque je n’ai pas su. » Tu gagnes un cœur, une légende et un trophée pour ta maison.' });
      }
    },
    colosse(o, s, dt, c, d, vers, aller) {
      if (!s.seig) return colosse.call(this, o, s, dt, c, d, vers, aller); const rage = o.pv < o.pvm / 2, passe = (st, t) => { o.st = st; o.st_t = t; }, deg = s.deg + o.plus;
      if (!c || d > 280 || Math.hypot(o.ox - o.x, o.oy - o.y) > 260) { if (o.pv < o.pvm) o.pv = Math.min(o.pvm, o.pv + dt * 2); if (Math.hypot(o.ox - o.x, o.oy - o.y) > 6) aller(Math.atan2(o.oy - o.y, o.ox - o.x), s.v * 1.5); passe('erre', 1); return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) { o.coups = 0; passe('cherche', .9); } return; }
      const salve = (n, e, v, k) => { for (let i = 0; i < n; i++) this.tirer(o.m, o.x, o.y - 6, vers + (i - (n - 1) / 2) * e, v, 1 + o.plus, 0, k, 2.2); }, appeler = (k, n, max) => { let l = [...this.mobs.values()].filter(q => q.sbire === o.id).length; for (let i = 0; i < 12 && n > 0 && l < max; i++) { const a = alea() * TAU, x = o.x + Math.cos(a) * 36, y = o.y + Math.sin(a) * 36; if (this.esp.libre(o.m, x, y)) { this.naitre(k, o.m, x, y, { sbire: o.id }); n--; l++; } } };
      if (o.k === 'ronce') {   // crache des épines, puis court sous la terre
        if (o.st === 'vise') { if (o.st_t <= 0) { salve(rage ? 7 : 5, .3, 100, 'epine'); this.zone(o.m, c.x, c.y, 20, .8); o.pt = [c.x, c.y]; o.coups = (o.coups || 0) + 1; passe('frappe', .8); } return; }
        if (o.st === 'frappe') { if (o.st_t <= 0) { const [x, y] = o.pt; this.fxA(o.m, x, y, ['q']); for (const p of this.joueurs.values()) if (p.m === o.m && Math.hypot(p.x - x, p.y - y) < 20) this.blesser(p, deg, p.x - x, p.y - y); passe('cherche', .5); } return; }
        if (o.st === 'terre') { if (d > 5) aller(vers, s.v * (rage ? 1.35 : 1.1)); if (o.st_t <= 0) { passe('perce', .65); this.zone(o.m, o.x, o.y, 32, .65); } return; }
        if (o.st === 'perce') { if (o.st_t <= 0) { this.onde(o, 32, deg); passe('sonne', 2.5); } return; }
        if (o.st_t <= 0) (o.coups || 0) >= 2 ? passe('terre', 1.5) : passe('vise', .6); return;
      }
      if (o.k === 'fossoyeur') {   // marche droit, abat sa pelle, réveille les morts
        if (o.st === 'vise') { if (o.st_t <= 0) { this.onde(o, 40, deg); o.coups = (o.coups || 0) + 1; for (let i = 0, n = rage ? 10 : 6, z = alea(); i < n; i++) this.tirer(o.m, o.x, o.y - 4, (i + z) / n * TAU, 75, 1 + o.plus, 0, 'caillou', 1.8); if (o.coups % 2 === 0) appeler('squelette', rage ? 2 : 1, 3); passe('sonne', rage ? 1.6 : 2.2); } return; }
        o.st = 'cherche'; aller(vers, s.v * (rage ? 1.4 : 1)); if (o.st_t <= 0 && d < 46) { passe('vise', .85); this.zone(o.m, o.x, o.y, 40, .85); } return;
      }
      // La Reine : trois apparitions, trois couronnes de plumes, puis elle s'arrête
      if (o.st === 'vise') {
        if (o.st_t > 0) return; const n = rage ? 14 : 10, z = alea(); for (let i = 0; i < n; i++) this.tirer(o.m, o.x, o.y - 6, (i + z) / n * TAU, 72, 1 + o.plus, 0, 'plume', 2.4); if (rage) salve(3, .22, 120, 'glacon'); o.coups = (o.coups || 0) + 1;
        if (o.coups >= 3) { if (rage) appeler('archombre', 1, 2); return passe('sonne', 2.8); } return passe('cherche', .55);
      }
      o.st = 'cherche'; if (o.st_t > 0) return;
      for (let i = 0; i < 14; i++) { const a = alea() * TAU, r = 48 + alea() * 40, x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r; if (this.esp.libre(o.m, x, y, null, 8) && Math.hypot(x - o.ox, y - o.oy) < 220) { this.fxA(o.m, o.x, o.y, ['d', 'reine']); o.x = x; o.y = y; this.fxA(o.m, x, y, ['d', 'reine']); break; } } passe('vise', .75);
    },

    // ---- Entre joueurs : seulement pendant un assaut, sur la carte du brasier ----
    adverse(p, q) { const w = this.guerreDe(p.m), a = w && w.as; if (!a || a.sens === 'tenir' && !a.n || q === p || q.m !== p.m || q.pv <= 0 || q.terre || !p.faction || !q.faction || p.faction === q.faction) return false; const def = a.sens === 'tenir' ? w.de : a.contre, C2 = [a.qui, def]; return C2.includes(p.faction) && C2.includes(q.faction); },
    bilan(v) { const r = bilan.call(this, v); if ((v.fete || 0) > this.t) v.but = Math.min(100, v.but + 12); return r; },
    tic(dt) {
      for (const f of this.tirs.values()) { if (f.k !== 'fleche' && f.k !== 'boule') continue; const de = this.joueurs.get(f.de); if (!de) continue; for (const q of this.sontLa(f.m)) if (this.adverse(de, q) && Math.hypot(q.x - f.x, q.y - 4 - f.y) < 11) { this.blesserDuel(q, 2, f.vx, f.vy); f.fin = 0; break; } }
      tic.call(this, dt);
      if (this.guerre && (this.accConq = (this.accConq || 0) + dt) > 4) { this.accConq = 0; for (const p of this.joueurs.values()) { const q = this.guerreDe(p.m); if (q && !q.as && q.de === p.faction && q.bourg.includes('infirmerie') && p.pv > 0 && p.pv < p.pvMax && this.pres(p, 9)) { p.pv++; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); } } }
    },
  });

  const aMoi = (w, p, d) => { const q = w.guerreDe(p.m); return q && p.faction && w.pres(p, d) ? q : null; }, moitie = c => Object.fromEntries(Object.entries(c).map(([r, n]) => [r, Math.ceil(n / 2)]));
  V.coutMachine = (k, atelier) => atelier ? moitie(V.MACHINES[k].cout) : V.MACHINES[k].cout;
  const atkA = A.atk;
  Object.assign(A, {
    atk(p, m) {
      const t = p.cdA; atkA.call(this, p, m); if (p.cdA === t || !p.faction || !V.TERRITOIRES[p.m]) return;
      for (const q of this.joueurs.values()) if (this.adverse(p, q)) { const e = dist(p, q); if (e > 30) continue; let da = Math.abs(Math.atan2(q.y - p.y, q.x - p.x) - m.a) % TAU; if (da > Math.PI) da = TAU - da; if (da < 1.3) this.blesserDuel(q, 2, q.x - p.x, q.y - p.y); }
    },
    raid(p) {
      const q = aMoi(this, p, 6), f = p.faction; if (!q || q.de === f || q.as) return; if (!this.touche(f, p.m)) return this.dire(p, 'Ton camp ne touche pas ce territoire.'); if (this.enPaix(f, q.de)) return this.dire(p, 'Un traité te lie à ' + nomCamp(q.de) + '.');
      if (q.raid > this.t) return this.dire(p, 'Les réserves sont vides. Reviens dans ' + Math.ceil((q.raid - this.t) / 60) + ' min.');
      q.as = { sens: 'raid', qui: f, contre: q.de, n: 1, fin: this.t + 150, l: [] }; this.vague(p.m, q.as);
    },
    bourg(p, m) {
      const q = aMoi(this, p, 6); if (!q || q.de !== p.faction || !possede(V.BOURG, m.b) || q.bourg.includes(m.b) || q.as) return; if (!this.payer(p, V.BOURG[m.b].cout)) return;
      q.bourg.push(m.b); this.gSale = true; this.honorer(p, V.HONNEUR.bourg); this.defi(p, 'bourg'); this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.direFac(p.faction, V.BOURG[m.b].nom + ' : le bourg de ' + V.nomCarte(p.m) + ' grandit.');
      if (m.b === 'caserne') for (const [k, c] of this.gardes) if (k.startsWith(p.m + ':')) c.fort = 3;
    },
    machine(p, m) {   // la fabriquer
      const K = V.MACHINES, k = m.t; if (!possede(K, k)) return; const q = aMoi(this, p, 6), at = !!q && q.de === p.faction && q.bourg.includes('atelier'); if (!at && !this.batProche(p, 'forge', 7) && !this.blocProche(p, 6)) return this.dire(p, 'Il te faut un établi ou une forge à côté.');
      if ((p.siege[k] || 0) >= 5) return this.dire(p, 'Tu en as déjà cinq.'); if (!(p.biens[K[k].bien] > 0)) return this.dire(p, 'Il te faut une richesse : ' + V.RICHESSES[K[k].bien].nom.toLowerCase() + '.'); if (!this.payer(p, V.coutMachine(k, at))) return;
      p.biens[K[k].bien]--; p.siege[k] = (p.siege[k] || 0) + 1; p.sale = true; this.dire(p, K[k].nom + ' : prêt pour la bataille.');
    },
    engin(p, m) {   // s'en servir pendant l'assaut
      const q = this.guerreDe(p.m), a = q && q.as, k = m.t; if (!a || !p.faction || !possede(V.MACHINES, k) || !(p.siege[k] > 0) || a.sens === 'tenir' && !a.n) return; const att = a.sens !== 'tenir'; if (p.faction !== (att ? a.qui : q.de) || !this.pres(p, 22)) return; if (V.MACHINES[k].att && !att) return this.dire(p, 'Le bélier ne sert qu’à l’attaque.');
      a.mach = a.mach || {}; if (a.mach[k]) return this.dire(p, 'Elle sert déjà dans cet assaut.'); p.siege[k]--; a.mach[k] = this.t; p.sale = true; this.gSale = true; this.defi(p, 'machine'); const f = V.fort(p.m);
      if (k === 'belier') { const l = a.l.filter(o => o.pv > 0); for (const o of l.slice(Math.floor(l.length / 2))) { o.pv = 0; this.mobs.delete(o.id); this.fxA(p.m, o.x, o.y, ['d', o.k]); } this.fxA(p.m, (f.x + .5) * T, (f.y + .5) * T, ['boum']); }
      if (k === 'etendard') for (let i = 0; i < 2; i++) { const l = this.arrivee(p, p.m, Math.floor(p.x / T), Math.floor(p.y / T)) || [p.x, p.y]; this.gardes.set(p.m + ':e' + i, { id: this.nid++, m: p.m, nom: ('Soldat de ' + nomCamp(p.faction)).replace('de A', 'd’A'), look: i + 1, x: l[0], y: l[1], ox: (f.x + .5 + (i ? 3 : -3)) * T, oy: (f.y + 3) * T, dir: 1, marche: 0, cd: 0, fort: 2 }); }
      for (const o of this.sontLa(p.m)) o.envoyer({ k: 'alerte', txt: V.MACHINES[k].nom + ' : ' + { belier: 'la porte cède !', catapulte: 'les pierres volent !', etendard: 'des renforts arrivent !' }[k] });
    },
    traite(p, m) {
      const f = m.f, g = this.g(); if (!p.faction || !possede(V.FACTIONS, f) || f === p.faction || this.enPaix(p.faction, f)) return; if ([...this.joueurs.values()].some(q => q.faction === f)) return this.dire(p, 'Des joueurs mènent ' + nomCamp(f) + '. À vous de vous parler !');
      if (Object.values(g.t).some(q => q.as && [q.as.qui, q.de].includes(p.faction) && [q.as.qui, q.de].includes(f))) return this.dire(p, 'Trop tard : la bataille a commencé.'); if (!this.payer(p, V.PRIX_TRAITE)) return;
      g.paix[this.clePaix(p.faction, f)] = this.t + V.DUREE_TRAITE; this.gSale = true; this.direFac(p.faction, 'Traité signé avec ' + nomCamp(f) + ' : la paix pour ' + V.DUREE_TRAITE / 60 + ' min.');
    },
    // Deux richesses au choix contre une autre, chez un marchand
    changerBien(p, m) {
      if (!possede(V.RICHESSES, m.a) || !possede(V.RICHESSES, m.b) || m.a === m.b || !(p.biens[m.a] >= 2)) return; if (!this.batProche(p, 'marche', 6)) return this.dire(p, 'Approche-toi d’un marché.'); p.biens[m.a] -= 2; this.donnerBien(p, m.b, 1);
    },
    banquet(p) {
      const v = this.vil(p), b = this.batProche(p, 'foyer', 7); if (!v || !b || b.v !== v.id) return this.dire(p, 'Approche-toi de ton Foyer.'); const j = Math.floor(this.t / V.JOUR); if (v.banq === j) return this.dire(p, 'Tout le monde a le ventre plein. Reviens demain.');
      const mets = Object.keys(V.RICHESSES).filter(r => p.biens[r] > 0); if (!mets.length) return this.dire(p, 'Il te faut au moins une richesse de guerre.'); if (!this.payer(p, { vivres: 20 })) return;
      for (const r of mets) p.biens[r]--; v.banq = j; v.fete = this.t + V.JOUR; const h = V.HONNEUR_BANQUET[mets.length]; this.honorer(p, h); for (const q of this.joueurs.values()) if (q !== p && q.village === v.id) this.honorer(q, Math.ceil(h / 2)); p.sale = true; this.bilan(v); this.vMaj(v); this.defi(p, 'banquet'); if (mets.length >= 5) this.defi(p, 'grandban');
      p.envoyer({ k: 'fini', n: 'Banquet', d: mets.length + (mets.length > 1 ? ' mets rares' : ' mets rare') + ', +' + h + ' honneur' }); this.dit(v, 'Tout le village fait la fête jusqu’à demain.');
    },
    victoire(p) {
      const g = this.g(), f = p.faction; if (!f || IDS.filter(m => g.t[m].de === f).length < V.VICTOIRE) return; if (IDS.some(m => g.t[m].as)) return this.dire(p, 'Attends la fin de la bataille.'); g.n++; g.gagnants = [...(g.gagnants || []), f].slice(-20);
      for (const q of this.joueurs.values()) if (q.faction === f) { const neuf = !q.drap.guerre; q.drap.guerre = (q.drap.guerre || 0) + 1; this.honorer(q, neuf ? V.HONNEUR.guerre : 80); q.res.diamant += 5; q.sale = true; this.trouver(q, V.forger(0, g.n, 4)); this.defi(q, 'guerre'); q.envoyer({ k: 'fini', n: 'La guerre est gagnée', d: nomCamp(f) + ' triomphe' }); q.envoyer({ k: 'dlg', nom: 'Maëlle', txt: 'Les brasiers brûlent d’un bout à l’autre du monde ! On chantera ta victoire longtemps. Mais l’Ombre se retire toujours pour mieux revenir : une nouvelle guerre commence, plus rude. Tu reçois une légende, 5 diamants et une statue pour ta maison.' }); }
      this.annonce(maj1(nomCamp(f)) + ' gagne la guerre !'); for (const m of IDS) Object.assign(g.t[m], { de: V.TERRITOIRES[m].dep, br: {}, feu: 70, treve: this.t + 900, stock: 0, gardes: 0, plan: [], bourg: [], raid: 0, as: null }); g.seig = {}; g.paix = {}; g.seigT = g.iaT = g.marT = this.t + 900; this.gSale = true;
    },
  });
})(globalThis.V);
