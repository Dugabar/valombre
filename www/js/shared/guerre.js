// La guerre des territoires : braises, assauts, forts et Corbeau. La suite est dans conquete.js. Chargé après objets.js.
(function (V) {
  const { T, C, N } = V, M = V.Monde.prototype, A = V.ACTIONS, TAU = Math.PI * 2, alea = Math.random, ent = n => Math.floor(alea() * n), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const copie = o => JSON.parse(JSON.stringify(o));

  // m : la carte du territoire ; pres : la faction dont il est le plus proche
  V.TERRITOIRES = {
    317: { pres: 'givrefer', dep: 'ombre', r: 'fer' }, 491: { pres: 'vertebrume', dep: 'ombre', r: 'teinture' }, 567: { pres: 'ambre', dep: 'ombre', r: 'miel' },
    107: { pres: 'givrefer', dep: 'givrefer', r: 'obsidienne' }, 225: { pres: 'givrefer', dep: 'givrefer', r: 'boisdur' },
    245: { pres: 'vertebrume', dep: 'vertebrume', r: 'teinture' }, 579: { pres: 'vertebrume', dep: 'vertebrume', r: 'perle' },
    739: { pres: 'ambre', dep: 'ambre', r: 'sel' }, 601: { pres: 'ambre', dep: 'ambre', r: 'fer' },
    197: { pres: 'givrefer', dep: 'ombre', r: 'fer' }, 391: { pres: 'ambre', dep: 'ombre', r: 'boisdur' }, 703: { pres: 'vertebrume', dep: 'ombre', r: 'sel' },
  };
  // Ce que chaque paysage donne : une richesse rare, et de quoi remplir la réserve
  V.RICHESSES = {
    fer: { nom: 'Fer fin', col: '#a7b1b8', gain: { pierre: 12, minerai: 8, lingot: 2 } }, boisdur: { nom: 'Bois dur', col: '#a87245', gain: { bois: 20, vivres: 8 } }, teinture: { nom: 'Teintures', col: '#9a6fd0', gain: { herbe: 8, bois: 10 } }, miel: { nom: 'Miel', col: '#f4c95d', gain: { vivres: 18, or: 12 } },
    sel: { nom: 'Sel et épices', col: '#f1e8d4', gain: { or: 20, vivres: 8 } }, perle: { nom: 'Perles', col: '#bfe8fa', gain: { vivres: 14, or: 16 } }, obsidienne: { nom: 'Obsidienne', col: '#6a4fa0', gain: { charbon: 10, pierre: 12, minerai: 4 } },
  };
  for (const D of Object.values(V.TERRITOIRES)) { D.bien = V.RICHESSES[D.r].nom; D.gain = V.RICHESSES[D.r].gain; }
  V.RAYON_FORT = 14; V.GARDES_MAX = 6; V.gardesMax = q => (q.bourg || []).includes('caserne') ? 6 : 4; V.stockMax = q => (q.bourg || []).includes('moulin') ? 8 : 5; V.PRIX_GARDE = { vivres: 15, or: 10 }; V.OFFRANDE = { bois: 10 }; V.CAMPS = { ombre: ['l’Ombre', '#b08ae8'] };
  for (const [k, F] of Object.entries(V.FACTIONS)) V.CAMPS[k] = [F.nom, F.col];
  V.fort = m => { if (!V.TERRITOIRES[m]) return null; const [x, y] = V.borne(m); return { m, x, y: y - 7 }; };   // là où brûle le brasier
  for (const m of Object.keys(V.TERRITOIRES).map(Number)) { const f = V.fort(m); V.ajouterLieu('guerre' + m, m, f.x, f.y, 'brasier'); }
  V.TANIERES = ['Tanière', 'Camp', 'Bastion'];

  const soldat = plus => ({ pv: 5, v: 45, vue: 130, deg: 2, r: 6, or: 4, elan: 32, elanT: .36, ...plus }), archer = plus => ({ pv: 4, v: 38, vue: 140, deg: 1, r: 6, or: 4, tir: ['plume', 100, 45, 125, 1.9], ...plus });
  Object.assign(V.MONSTRES, {
    ombre: soldat(), archombre: archer(), capombre: soldat({ pv: 20, v: 42, deg: 3, r: 8, or: 18, elan: 48, elanT: .5, charge: .5, lourd: true, grand: true }),
    corbeau: { pv: 26, v: 62, vue: 230, deg: 2, r: 11, or: 30, vole: true, tir: ['plume', 105, 55, 190, 1.3], elan: 54, elanT: .55, lourd: true, grand: true },
  });
  for (const k in V.FACTIONS) { V.MONSTRES['sol_' + k] = soldat(); V.MONSTRES['arc_' + k] = archer({ tir: ['fleche_e', 110, 45, 125, 1.9] }); V.MONSTRES['cap_' + k] = { ...V.MONSTRES.capombre }; }
  const TROUPE = c => c === 'ombre' ? ['ombre', 'archombre', 'capombre'] : ['sol_' + c, 'arc_' + c, 'cap_' + c];
  Object.assign(V.HONNEUR, { conquete: 40, defense: 15, corbeau: 25 });
  Object.assign(V.DEFIS, { braise: 'Porter des braises à un brasier', conquete: 'Prendre un territoire', tenir: 'Repousser un assaut', corbeau: 'Chasser le Corbeau' });

  // Où le Corbeau peut nicher : près des ruines, au bout d'un chemin, sur une carte voisine
  const NIDS = []; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const m = V.carteDe(x, y); if (m && !Object.values(V.DONJONS).some(d => d.m === m) && V.tresors(m)[0] && !V.TERRITOIRES[m]) NIDS.push(m); }
  V.nidEn = m => V.tresors(m)[0];

  const { serialiser, joindre, penser, prise, tresor, bonusRecolte, finirAventure, mourir, versFoyer, tic, toucher, economie, replacer } = M;
  Object.assign(M, {
    // ---- État -------------------------------------------------------------
    guerreDe(m) { return this.g().t[m] || null; },
    // Une ancienne sauvegarde n'a pas de guerre : elle commence ici
    g() {
      if (this.guerre) return this.guerre; const s = this.gSauve || {}, t = {};
      for (const m in V.TERRITOIRES) t[m] = { de: V.TERRITOIRES[m].dep, br: {}, feu: 70, treve: 0, stock: 0, gardes: 0, plan: [], bourg: [], ...(s.t || {})[m], as: null };
      this.gardes = new Map(); return this.guerre = { t, corb: s.corb || null, corbT: s.corbT || this.t + 600, vol: s.vol || 0, n: s.n || 0, paix: s.paix || {}, seig: s.seig || {}, seigT: s.seigT || this.t + 900, iaT: s.iaT || this.t + 240, marT: s.marT || this.t + 300 };
    },
    serialiser() { const s = serialiser.call(this), g = this.g(); s.guerre = copie({ t: Object.fromEntries(Object.entries(g.t).map(([m, q]) => [m, { ...q, as: null }])), corb: g.corb && { m: g.corb.m, n: g.corb.n, t: g.corb.t }, corbT: g.corbT, vol: g.vol, n: g.n, paix: g.paix, seig: Object.fromEntries(Object.entries(g.seig).map(([k, c]) => [k, { m: c.m, n: c.n, t: c.t }])), seigT: g.seigT, iaT: g.iaT, marT: g.marT }); return s; },
    joindre(...a) { const p = joindre.apply(this, a); p.envoyer(this.etatGuerre()); return p; },
    etatGuerre() {
      const g = this.g(), t = {}; for (const m in g.t) { const q = g.t[m], a = q.as; t[m] = { de: q.de, br: q.br, feu: Math.ceil(q.feu), treve: q.treve > this.t ? Math.ceil(q.treve) : 0, stock: q.stock, gardes: q.gardes, bourg: q.bourg, raid: q.raid > this.t ? Math.ceil(q.raid) : 0, plan: q.plan.length, manque: this.manque(+m).length, as: a && { s: a.sens, qui: a.qui, n: a.n, fin: Math.ceil(a.fin), mach: Object.keys(a.mach || {}), l: a.l.filter(o => o.pv > 0).length } }; }
      return { k: 'guerre', t, corb: g.corb && { m: g.corb.m, n: g.corb.n }, n: g.n, paix: Object.fromEntries(Object.entries(g.paix).filter(([, f]) => f > this.t).map(([k, f]) => [k, Math.ceil(f)])), seig: Object.fromEntries(Object.entries(g.seig).map(([k, c]) => [k, { m: c.m, n: c.n }])) };
    },
    direFac(f, txt) { for (const p of this.joueurs.values()) if (p.faction === f) p.envoyer({ k: 'alerte', txt }); },
    sontLa(m, f) { return [...this.joueurs.values()].filter(p => p.m === +m && (!f || p.faction === f)); },
    pres(p, d = 4) { const f = V.fort(p.m); return !!f && Math.hypot((f.x + .5) * T - p.x, (f.y + .5) * T - p.y) < d * T; },

    // ---- Préparer : tout ce qu'on fait sur place rapporte des braises -----
    braise(p, n) {
      const z = V.territoireDe(p.m), q = z && this.guerreDe(z); if (!q || !p.faction || q.de === p.faction || q.as || !this.touche(p.faction, z)) return; if (z !== p.m) n /= 2; const a = q.br[p.faction] || 0; if (a >= 100) return; const b = q.br[p.faction] = Math.min(100, a + n); this.gSale = true;
      if (b >= 100) this.direFac(p.faction, 'Assez de braises ! Touche le brasier de ' + V.nomCarte(z) + ' pour lancer l’assaut.'); else if (Math.floor(b / 25) > Math.floor(a / 25)) this.dire(p, 'Braises de ta faction : ' + Math.floor(b) + ' sur 100');
    },
    prise(p, o) { prise.call(this, p, o); if (V.MONSTRES[o.k].deg) this.braise(p, 4); },
    tresor(p, x, y) { const n = p.tres.length; tresor.call(this, p, x, y); if (p.tres.length > n) this.braise(p, 15); },
    bonusRecolte(p, r) { this.braise(p, 1); return bonusRecolte.call(this, p, r); },
    finirAventure(p) { finirAventure.call(this, p); this.braise(p, 20); },
    toucher(p, l) { if (l && l.id.startsWith('guerre')) { this.gSale = true; return p.envoyer({ k: 'panneau', p: 'guerre' }); } return toucher.call(this, p, l); },

    // ---- Assauts ----------------------------------------------------------
    vague(m, a) {
      const f = V.fort(m), P = Math.max(1, this.sontLa(m).length), [s, b, c] = TROUPE(a.sens !== 'tenir' ? a.contre : a.qui), l = a.sens === 'raid' ? [s, s, b, s] : a.n === 1 ? [s, s, s] : a.n === 2 ? [s, s, b, b] : [c, s, b]; for (let i = 1; i < P; i++) l.push(s, b);
      a.l = l.map((k, i) => {
        const z = i / l.length * TAU + a.n, r = a.sens !== 'tenir' ? 3.2 : 17; let x = (f.x + .5) * T, y = (f.y + 2.5) * T;
        for (let e = 0; e < 40; e++) { const w = z + (alea() - .5) * e * .2, R = Math.max(2.5, r - e * .3), u = (f.x + .5 + Math.cos(w) * R) * T, v = (f.y + .5 + Math.sin(w) * R) * T; if (this.esp.libre(m, u, v, null, 6)) { x = u; y = v; break; } }
        return this.soldat(k, m, x, y, { siege: a.sens === 'tenir' ? m : 0, agresse: 1 });
      });
      for (const p of this.sontLa(m)) p.envoyer({ k: 'alerte', txt: a.sens === 'raid' ? 'Les gardes sortent défendre leurs réserves !' : a.n < 3 ? 'Vague ' + a.n + ' sur 3 !' : 'Dernière vague : le capitaine arrive !' }); this.gSale = true;
    },
    gagnerAssaut(m, q, a) {
      const nom = V.nomCarte(m); q.as = null; this.gSale = true; this.finMachines(m); if (a.sens === 'raid') return this.gagnerRaid(m, q, a);
      if (a.sens === 'prendre') {
        this.changer(m, q, a.qui); for (const p of this.sontLa(m, a.qui)) { this.honorer(p, V.HONNEUR.conquete); this.defi(p, 'conquete'); if (!p.bornes.includes(m)) { p.bornes.push(m); this.maj(p); } p.envoyer({ k: 'fini', n: 'Territoire conquis', d: nom + ' est à ' + V.CAMPS[a.qui][0] }); }
      } else { q.treve = this.t + 900; q.feu = Math.min(100, q.feu + 15); for (const p of this.sontLa(m, q.de)) { this.honorer(p, V.HONNEUR.defense); this.defi(p, 'tenir'); p.res.or += 25; p.sale = true; p.envoyer({ k: 'fini', n: 'Assaut repoussé', d: nom + ' tient bon, +25 or' }); } }
    },
    changer(m, q, f) { const avant = q.de; q.de = f; q.br = {}; q.feu = 70; q.treve = this.t + 900; q.stock = 0; q.gardes = 0; q.bourg = (q.bourg || []).slice(0, -1); q.pillage = 0; q.plan = f === avant ? q.plan : []; this.gSale = true; this.annonce(V.CAMPS[f][0][0].toUpperCase() + V.CAMPS[f][0].slice(1) + ' tient désormais ' + V.nomCarte(m) + '.'); },
    perdre(m, q, f, txt) { const de = q.de; q.as = null; this.finMachines(m); this.changer(m, q, f); this.direFac(de, txt || 'Le brasier de ' + V.nomCarte(m) + ' est tombé. ' + V.nomCarte(m) + ' est perdu, mais tu peux le reprendre.'); },
    rappeler(a) { for (const o of a.l) this.mobs.delete(o.id); a.l = []; },
    ticAssaut(m, q, a) {
      const camp = a.sens !== 'tenir' ? a.qui : q.de, la = this.sontLa(m, camp).filter(p => !p.terre);
      if (a.sens === 'tenir' && !a.n) {   // l'ennemi est en marche : on a le temps de venir
        if (la.some(p => this.pres(p, 22))) { a.n = 1; a.fin = this.t + 300; this.vague(m, a); } else if (this.t > a.fin) this.sansNous(m, q, a); return;
      }
      if (la.length) a.vide = 0; else a.vide = (a.vide || 0) + .5;
      this.ticMachines(m, q, a, la);
      // Un ennemi égaré revient au brasier
      if (la.length) for (const o of a.l) if (o.pv > 0 && !this.mobs.has(o.id)) { const f = V.fort(m); o.x = (f.x + .5) * T; o.y = (f.y + 2.5) * T; this.mobs.set(o.id, o); }
      if (a.sens === 'tenir' && q.feu <= 0) { this.rappeler(a); return this.perdre(m, q, a.qui); }
      if (a.vide > 30 || this.t > a.fin) {
        this.rappeler(a); this.finMachines(m); if (a.sens === 'raid') { q.as = null; this.gSale = true; return this.direFac(a.qui, 'Le raid a échoué. Les réserves sont bien gardées.'); } if (a.sens === 'prendre') { q.as = null; q.br[a.qui] = 50; this.gSale = true; return this.direFac(a.qui, 'L’assaut a échoué. La moitié des braises brûle encore : reprends des forces et recommence.'); }
        return a.vide > 30 ? this.sansNous(m, q, a) : this.gagnerAssaut(m, q, a);
      }
      if (a.l.every(o => o.pv <= 0)) { if (a.n >= 3 || a.sens === 'raid') this.gagnerAssaut(m, q, a); else { a.n++; this.vague(m, a); } }
    },
    // Personne sur place : les gardes, les murs et le feu décident
    sansNous(m, q, a) {
      const force = q.gardes * 1.5 + (q.bourg.includes('caserne') ? 1 : 0) + (q.bourg.includes('infirmerie') ? .5 : 0) + Math.min(4, (q.plan.length - this.manque(m).length) / 6) + q.feu / 40, choc = 2.5 + alea() * 6; q.as = null; q.treve = this.t + 900; this.gSale = true;
      if (force >= choc) return this.direFac(q.de, 'Les défenseurs de ' + V.nomCarte(m) + ' ont repoussé l’assaut sans toi.');
      q.feu -= 45; if (q.gardes) q.gardes--; if (q.feu <= 0) return this.perdre(m, q, a.qui); this.direFac(q.de, V.nomCarte(m) + ' a souffert, mais tient encore. Va nourrir le brasier.');
    },
    marcher(m, q, qui) { q.as = { sens: 'tenir', qui, n: 0, fin: this.t + 180, l: [] }; this.gSale = true; this.direFac(q.de, V.CAMPS[qui][0][0].toUpperCase() + V.CAMPS[qui][0].slice(1) + ' marche sur ' + V.nomCarte(m) + ' ! Tu as trois minutes pour rejoindre le brasier.'); },

    // Un assaillant vise le brasier ; il ne quitte sa route que pour un joueur tout proche
    penser(o, dt) {
      if (!o.siege || o.kt > 0 || o.st === 'elan' || o.st === 'dash' || o.st === 'sonne') return penser.call(this, o, dt);
      for (const p of this.joueurs.values()) if (p.m === o.m && p.pv > 0 && !p.terre && dist(p, o) < 58) return penser.call(this, o, dt);
      const f = V.fort(o.m), s = V.MONSTRES[o.k], gx = (f.x + .5) * T, gy = (f.y + .5) * T, q = this.guerreDe(o.m); if (o.lent > this.t) dt *= .5; o.st_t -= dt; o.st = 'cherche';
      if (Math.hypot(gx - o.x, gy - o.y) < 27) { if (o.st_t <= 0) { o.st_t = 1.5; q.feu -= s.grand ? 5 : 2.5; this.fxA(o.m, gx, gy - 6, ['d', 'pot']); this.gSale = true; } return; }
      const a = Math.atan2(gy - o.y, gx - o.x), va = z => { if (Math.abs(Math.cos(z)) > .3) o.dir = Math.cos(z) < 0 ? -1 : 1; if (this.esp.c(o.m, Math.floor((o.x + Math.cos(z) * 8) / T), Math.floor((o.y + Math.sin(z) * 8) / T)) === C.LAVE) return false; return this.esp.bouger(o, Math.cos(z) * s.v * dt, Math.sin(z) * s.v * dt, null, s.r - 1, false, s.vole); };
      if (o.det > 0) { o.det -= dt; va(o.da); return; } if (va(a)) return;
      const bx = Math.floor((o.x + Math.cos(a) * 14) / T), by = Math.floor((o.y + Math.sin(a) * 14) / T), b = this.esp.bloc(o.m, bx, by);
      if (b && b !== 9 && V.BLOCS[b].dur || b === 3) { if (alea() < (b === 2 ? .12 : V.BLOCS[b].solide ? .07 : .3)) this.mettreBloc(this.esp.cle(o.m, bx, by), 0); this.fxA(o.m, (bx + .5) * T, (by + .5) * T, ['d', 'pot']); o.det = .8; o.da = a + Math.PI; } else { o.det = .7; o.da = a + (alea() < .5 ? 1.5 : -1.5); }
    },
    // À la guerre, on se relève au fort, sans rien perdre
    versFoyer(p) { if (p.auFort) { const [x, y] = V.borne(p.auFort), l = this.arrivee(p, p.auFort, x, y); if (l) { p.m = p.auFort; [p.x, p.y] = l; return; } } versFoyer.call(this, p); },
    mourir(p) {
      const q = this.guerreDe(p.m); if (!q || !q.as || !p.faction) return mourir.call(this, p); const or = p.res.or; p.res.or = 0; p.auFort = p.m; mourir.call(this, p); p.res.or = or; p.auFort = 0; p.sale = true;
    },

    // ---- Tenir ------------------------------------------------------------
    manque(m) { const q = this.guerreDe(m); return q ? q.plan.filter(([c, b]) => (this.esp.blocs.get(c) || 0) !== b) : []; },
    ticGardes(dt) {
      const g = this.g(), G = this.gardes;
      for (const m in g.t) { const q = g.t[m], la = this.sontLa(m).length > 0, f = V.fort(+m); for (let i = 0; i < V.GARDES_MAX; i++) { const k = m + ':' + i, c = G.get(k); if (!la || i >= q.gardes || q.de === 'ombre') { if (c) G.delete(k); } else if (!c) { const l = this.arrivee({ drap: {} }, +m, f.x + [3, -3, 3, -3, 5, -5][i], f.y + [2, 2, -2, -2, 0, 0][i]) || [(f.x + 1.5) * T, (f.y + 1.5) * T]; G.set(k, { id: this.nid++, m: +m, nom: 'Garde', look: 10 + i % 3, x: l[0], y: l[1], ox: l[0], oy: l[1], dir: 1, marche: 0, cd: 0 }); } } }
      for (const c of G.values()) {
        let o = null, d = 120; for (const q of this.mobs.values()) { const s = V.MONSTRES[q.k]; if (q.m !== c.m || s.fuit || q.st === 'terre' || q.st === 'saut' || Math.hypot(q.x - c.ox, q.y - c.oy) > 170) continue; const e = dist(q, c); if (e < d) { d = e; o = q; } }
        const bx = o ? o.x : c.ox, by = o ? o.y : c.oy, arret = o ? 12 + V.MONSTRES[o.k].r : 4, dx = bx - c.x, dy = by - c.y, L = Math.hypot(dx, dy); c.marche = 0;
        if (o && L < arret + 5 && c.cd < this.t) { c.cd = this.t + 1.2; const a = Math.atan2(dy, dx); this.fxA(c.m, c.x, c.y, ['s', c.id, Math.round(a * 100) / 100, 'epee']); this.frapper(o, c.fort || 2, Math.cos(a), Math.sin(a), null, 'epee', .7); }
        if (L > arret) { const v = Math.min(L - arret + 2, 80 * dt); this.esp.bouger(c, dx / L * v, dy / L * v, {}, 4, true); c.marche = 1; } if (L > 1) c.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
      }
    },

    // ---- Le Corbeau, premier seigneur de l'Ombre --------------------------
    ticCorbeau() {
      const g = this.g(), c = g.corb, actifs = [...this.villages.values()].filter(v => !v.cite && [...this.joueurs.values()].some(p => p.village === v.id));
      if (!c) { if (this.t > g.corbT && actifs.length) { g.corb = { m: NIDS[ent(NIDS.length)], n: 1, t: this.t }; g.vol = this.t + 240; this.gSale = true; for (const v of actifs) for (const p of this.joueurs.values()) if (p.village === v.id) p.envoyer({ k: 'alerte', txt: 'Le Corbeau a niché près d’ici, à ' + V.nomCarte(g.corb.m) + '. Il va piller ta réserve. Menu, Guerre pour le trouver.' }); } return; }
      const [x, y] = V.nidEn(c.m), la = [...this.joueurs.values()].filter(p => p.m === c.m && p.pv > 0 && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 13 * T);
      if (c.l) {
        if (c.chef.pv <= 0) {
          for (const p of this.joueurs.values()) if (p.m === c.m && dist(p, c.chef) < 260) { this.honorer(p, V.HONNEUR.corbeau); p.res.or += 20 * c.n; p.drap.corbeau = 1; p.sale = true; this.trouver(p, V.forger(c.m, 0, 2)); this.defi(p, 'corbeau'); p.envoyer({ k: 'fini', n: 'Le Corbeau s’enfuit', d: V.TANIERES[c.n - 1] + ' détruite' }); }
          g.corb = null; g.corbT = this.t + 1500; this.gSale = true; return;
        }
        if (!this.mobs.has(c.chef.id)) { for (const o of c.l) this.mobs.delete(o.id); c.l = null; } return;   // il n'y avait plus personne
      }
      if (la.length) {
        const l = ['corbeau']; for (let i = 0; i < c.n + 1; i++) l.push('ombre'); for (let i = 1; i < c.n; i++) l.push('archombre'); if (c.n === 3) l.push('capombre');
        c.l = l.map((k, i) => { const a = i / l.length * TAU, r = i ? 2.6 : 1.2; return this.naitre(k, c.m, (x + .5 + Math.cos(a) * r) * T, (y + .5 + Math.sin(a) * r) * T); }); c.chef = c.l[0]; c.chef.pv = c.chef.pvm = Math.round(c.chef.pv * (.7 + .3 * c.n) * (1 + .5 * (la.length - 1))); for (const p of la) p.envoyer({ k: 'alerte', txt: 'Le Corbeau déploie ses ailes !' }); return;
      }
      if (c.n < 3 && this.t - c.t > 900 * c.n) { c.n++; this.gSale = true; for (const v of actifs) this.dit(v, 'Le Corbeau s’installe : sa tanière devient un ' + V.TANIERES[c.n - 1].toLowerCase() + '.'); }
      if (this.t > g.vol) { g.vol = this.t + 300; for (const v of actifs) { const r = Object.keys(v.stock).filter(k => v.stock[k] > 30 && k !== 'savoir'), k = r[ent(r.length)]; if (!k) continue; const n = Math.min(6 * c.n, Math.floor(v.stock[k] * .1)); v.stock[k] -= n; this.vSale(v); this.dit(v, 'Des corbeaux ont emporté ' + n + ' ' + V.RES[k].toLowerCase() + ' de la réserve.'); } }
    },

    // ---- Le temps passe ---------------------------------------------------
    ticGuerre() {   // toutes les demi-secondes
      const g = this.g(), actives = new Set([...this.joueurs.values()].map(p => p.faction).filter(Boolean));
      for (const k in g.t) if (g.t[k].as) { this.ticAssaut(+k, g.t[k], g.t[k].as); this.gSale = true; }
      this.ticCorbeau(); this.ticSeigneurs();
      if ((this.accG10 = (this.accG10 || 0) + .5) < 10) return; this.accG10 = 0; const nb = {}; for (const k in g.t) nb[g.t[k].de] = (nb[g.t[k].de] || 0) + 1;
      for (const k in g.t) {
        const m = +k, q = g.t[k]; if (q.as || !actives.has(q.de)) continue; const s = g.seig;
        if (s.reine && s.reine.m === m) q.feu = Math.max(0, q.feu - .5 * s.reine.n); else if (q.feu > 35) q.feu -= .15; this.gSale = true; if (q.feu <= 0) { this.perdre(m, q, 'ombre', 'Le brasier de ' + V.nomCarte(m) + ' s’est éteint faute de bois. L’Ombre a repris la place.'); continue; }
        if (q.feu < 25 && !q.faible) { q.faible = 1; this.direFac(q.de, 'Le brasier de ' + V.nomCarte(m) + ' faiblit. Apporte-lui du bois ou du charbon.'); } else if (q.feu > 40) q.faible = 0;
        q.pousse = (q.pousse || 0) + 10; if (q.pousse >= (q.bourg.includes('moulin') ? 160 : 240)) { q.pousse = 0; if (q.stock < V.stockMax(q) && !(s.ronce && s.ronce.m === m)) q.stock++; }
      }
      if (actives.size) this.strategie(g, actives, nb);
    },
    tic(dt) {
      this.g(); this.ticGardes(dt); tic.call(this, dt); this.accG = (this.accG || 0) + dt; if (this.accG < .5) return; this.accG -= .5; this.ticGuerre();
      if (this.gSale) { this.gSale = false; const s = JSON.stringify(this.etatGuerre()); if (s !== this.gDit) { this.gDit = s; this.tous(JSON.parse(s)); } }
    },
  });

  const aMoi = (w, p, d) => { const q = w.guerreDe(p.m); return q && p.faction && w.pres(p, d) ? q : null; }, { bloc, fonder } = A;
  Object.assign(A, {
    offrir(p) {
      const q = aMoi(this, p); if (!q || q.as && q.as.sens !== 'tenir') return; const mien = q.de === p.faction; if (!mien && !this.touche(p.faction, p.m)) return this.dire(p, 'Ton camp ne touche pas encore ce territoire. Prends d’abord un territoire voisin.');
      if (mien && q.feu >= 99) return this.dire(p, 'Le brasier brûle déjà très haut.'); if (!mien && (q.br[p.faction] || 0) >= 100) return this.dire(p, 'Il y a assez de braises. Lance l’assaut !');
      if (mien && Math.floor(p.res.charbon) >= 3) { p.res.charbon -= 3; q.feu = Math.min(100, q.feu + 20); } else { if (!this.payer(p, V.OFFRANDE)) return; if (mien) q.feu = Math.min(100, q.feu + 15); else this.braise(p, 10); }
      p.sale = true; this.gSale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.defi(p, 'braise');
    },
    assaut(p) {
      const q = aMoi(this, p, 6); if (!q || q.de === p.faction || q.as) return; if (!this.touche(p.faction, p.m)) return this.dire(p, 'Ton camp ne touche pas ce territoire.'); if (this.enPaix(p.faction, q.de)) return this.dire(p, 'Un traité te lie à ' + V.CAMPS[q.de][0] + '.'); if ((q.br[p.faction] || 0) < 100) return this.dire(p, 'Il faut 100 braises pour lancer l’assaut.');
      if (q.treve > this.t && q.de !== 'ombre') return this.dire(p, 'Une trêve protège ce territoire encore ' + Math.ceil((q.treve - this.t) / 60) + ' min.');
      q.as = { sens: 'prendre', qui: p.faction, contre: q.de, n: 1, fin: this.t + 300, l: [] }; this.vague(p.m, q.as);
    },
    garde(p) { const q = aMoi(this, p, 6); if (!q || q.de !== p.faction) return; if (q.gardes >= V.gardesMax(q)) return this.dire(p, 'Le fort est complet.'); if (!this.payer(p, V.PRIX_GARDE)) return; q.gardes++; this.gSale = true; this.dire(p, 'Un garde prend son poste.'); },
    richesse(p) { const q = aMoi(this, p, 6); if (!q || q.de !== p.faction || !q.stock) return; const D = V.TERRITOIRES[p.m], g = D.gain; for (const r in g) this.gagner(p, r, g[r] * q.stock); this.donnerBien(p, D.r, q.stock); this.defi(p, 'bien'); q.stock = 0; this.gSale = true; },
    reparer(p) {
      const q = aMoi(this, p, 6); if (!q || q.de !== p.faction || q.as) return; let n = 0, l = this.manque(p.m); if (!l.length) return this.dire(p, 'Tout est debout.');
      for (const [c, b] of l) { const i = c - p.m * 1e6, x = i % N, y = Math.floor(i / N); if (this.esp.blocs.has(c) || [...this.joueurs.values(), ...this.mobs.values(), ...this.gardes.values()].some(o => o.m === p.m && Math.abs(o.x / T - x - .5) < 1.1 && Math.abs(o.y / T - y - .5) < 1.1)) continue; if (!this.peut(p, V.BLOCS[b].cout)) { this.dire(p, 'Il manque des matériaux pour finir.'); break; } this.payer(p, V.BLOCS[b].cout); this.mettreBloc(c, b); n++; }
      if (n) this.dire(p, n + (n > 1 ? ' blocs remis' : ' bloc remis') + ' en place.'); this.gSale = true;
    },
    // Le fort se bâtit avec les blocs du jeu ; son plan est gardé pour les réparations
    bloc(p, m) {
      const q = this.guerreDe(p.m), f = q && V.fort(p.m), x = m.x | 0, y = m.y | 0; if (!q || Math.hypot(x - f.x, y - f.y) > V.RAYON_FORT) return bloc.call(this, p, m);
      if (q.de !== p.faction) return this.dire(p, 'Ce fort est tenu par ' + V.CAMPS[q.de][0] + '. Prends d’abord le territoire.');
      const c = this.esp.cle(p.m, x, y), a = this.esp.blocs.get(c) || 0; bloc.call(this, p, m); const b = this.esp.blocs.get(c) || 0; if (a === b || b === 9) return;
      const i = q.plan.findIndex(l => l[0] === c); if (i >= 0) q.plan.splice(i, 1); if (b) { q.plan.push([c, b]); if (q.plan.length > 300) q.plan.shift(); } this.gSale = true;
    },
    fonder(p, m) { if (V.TERRITOIRES[p.m]) return this.dire(p, 'Les factions se disputent cette terre. Fonde ton village sur une autre carte.'); return fonder.call(this, p, m); },
  });
})(globalThis.V);
