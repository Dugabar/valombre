// Les Épreuves : des salles pensées pour 2 à 5 joueurs, qui doivent s'entraider. Chargé après cite.js.
(function (V) {
  const { T, C, O } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, CX = 22, CY = 22, BASE = 9e9;
  V.epreuve = m => m >= BASE; V.tour = m => m >= 1e9 && m < BASE; V.eprDe = m => Math.floor(m / 10) % 10; V.salleDe = m => m % 10;
  // niv : danger ; lim : secondes pour l'étoile du temps
  V.EPREUVES = [
    { nom: 'Cloître des Deux Lunes', niv: 2, lim: 360, chef: 'ronceroi', salles: ['horde', 'dalles', 'cristaux', 'chef'], pool: ['gelee', 'gobelin', 'araignee', 'squelette'], teinte: '#a9c4ee', nuit: [128, 140, 190], desc: 'Pour débuter, avec une épée de fer et quelques repas.' },
    { nom: 'Creuset des Serments', niv: 5, lim: 540, chef: 'murene', salles: ['dalles', 'lune', 'horde', 'cristaux', 'chef'], pool: ['squelette', 'loup', 'crapaud', 'scorpion', 'guepe'], teinte: '#a8e0cf', nuit: [118, 158, 156], desc: 'Il te faut une armure et une bonne arme.' },
    { nom: 'Nef des Cendres', niv: 8, lim: 600, chef: 'titan', salles: ['cristaux', 'lune', 'dalles', 'horde', 'chef'], pool: ['momie', 'salamandre', 'givre', 'bouc', 'feufollet'], teinte: '#eab09a', nuit: [168, 118, 108], desc: 'Pour des héros équipés en diamant.' },
  ];
  Object.assign(V.DEFIS, { epr: 'Réussir une épreuve à plusieurs', epr9: 'Gagner les neuf étoiles des Épreuves' });
  V.MONSTRES.cristal = { pv: 6, v: 0, vue: 0, deg: 0, r: 8, or: 0, lourd: true };
  V.PNJ.push({ id: 'hermance', nom: 'Hermance, maîtresse des Épreuves', x: 136.5, y: 151.6, look: 19, m: 0 });
  V.etoiles = e => (e & 1) + (e >> 1 & 1) + (e >> 2 & 1);

  // ---- Le monde connaît ces cartes ----
  const { nomCarte, niveau, carteValable, salles } = V, sorte = m => V.EPREUVES[V.eprDe(m)] && V.EPREUVES[V.eprDe(m)].salles[V.salleDe(m)], taille = m => sorte(m) === 'chef' ? [5, 4] : [9, 6];
  V.nomCarte = m => V.epreuve(m) ? V.EPREUVES[V.eprDe(m)].nom + ', salle ' + (V.salleDe(m) + 1) : nomCarte(m);
  V.niveau = m => V.epreuve(m) ? V.EPREUVES[V.eprDe(m)].niv : niveau(m);
  V.carteValable = m => V.epreuve(m) ? Number.isInteger(m) && m < BASE + 7e6 && !!sorte(m) : carteValable(m);
  V.salles = m => V.epreuve(m) ? { gardien: { x: CX - 5, y: CY - 4, cx: CX, cy: CY } } : salles(m);
  V.sorteSalle = sorte;
  const COINS = [[-7, -4], [7, 4], [7, -4], [-7, 4]], LUNES = [[-7, -4], [0, -4], [7, -4], [7, 4], [0, 4], [-7, 4]], PRISMES = [[-6, 0], [6, 0], [0, -4], [0, 3]], SCEAUX = [[-4, 3], [4, -3]];
  V.planEpreuve = m => {
    const w = 46, h = 52, s = sorte(m), [rx, ry] = taille(m), cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => (CY + y) * w + CX + x;
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) cases[i(x, y)] = C.DALLE; for (const [a, b] of [[-rx, -ry], [rx, -ry], [-rx, ry], [rx, ry]]) obj[i(a, b)] = O.TORCHE;
    if (s === 'dalles') for (const x of [-3, 3]) for (const y of [-2, -1, 1, 2]) cases[i(x, y)] = C.FOSSE; if (s === 'lune') for (const [a, b] of [[-4, 0], [4, 0], [-3, 0], [3, 0]]) cases[i(a, b)] = C.MUR; if (s === 'horde') for (const x of [-5, 5]) for (const y of [-3, 3]) cases[i(x, y)] = C.MUR;
    if (s === 'chef' && V.EPREUVES[V.eprDe(m)].chef === 'murene') for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) cases[i(x, y)] = C.EAU;
    for (const y of [-ry - 1, -ry - 2]) cases[i(0, y)] = C.DALLE; obj[i(0, -ry - 1)] = O.GRILLE; obj[i(0, -ry - 2)] = O.SORTIE; cases[i(0, ry + 1)] = C.DALLE; obj[i(0, ry + 1)] = O.SORTIE;
    return { w, h, cases, obj };
  };

  // ---- Les règles ----
  const { fiche, joindre, moiPlus, mourir, sortirPiece, penser, frapper, tic } = M, { parler } = A, px = a => (CX + a + .5) * T, py = b => (CY + b + .5) * T;
  const dehors = () => { const n = V.PNJ.find(q => q.id === 'hermance'); return [n.x * T, (n.y + 1.2) * T]; };
  const BUTS = { horde: 'Repoussez les vagues', dalles: 'Tenez toutes les dalles en même temps', lune: 'Courez sur la dalle allumée', cristaux: 'Brisez tous les cristaux presque en même temps', chef: 'Tenez les dalles pour briser le sceau du gardien' };
  const SEUL = { dalles: 'Tiens la dalle sans te laisser déborder', cristaux: 'Brise les cristaux très vite, l’un après l’autre', chef: 'Tiens la dalle pour briser le sceau du gardien', horde: 'Repousse les vagues', lune: 'Cours sur la dalle allumée' };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.epr = p.epr || {}; return p; },
    fiche(p) { const f = fiche.call(this, p); if (V.epreuve(f.m)) { f.m = 0; [f.x, f.y] = dehors(); } return f; },
    moiPlus(p) { return { ...moiPlus.call(this, p), epr: p.epr }; },
    eprEn(m) { return this.eprs && this.eprs.get(Math.floor(m / 10) * 10); },
    quitterEpr(p, txt) { p.terre = 0; p.sauve = 0; p.pv = Math.max(p.pv, Math.ceil(p.pvMax / 2)); p.m = 0; [p.x, p.y] = dehors(); p.bud = 60; p.inv = this.t + 2; for (const k in p.drap) if (/^g9\d{9}$/.test(k)) delete p.drap[k]; p.sale = true; this.replacer(p); if (txt) this.dire(p, txt); },
    // Dans une épreuve, on tombe sans rien perdre, mais le groupe n'a qu'un nombre limité de secondes chances
    mourir(p) {
      if (!V.epreuve(p.m)) return mourir.call(this, p); const E = this.eprEn(p.m); if (!E) return this.quitterEpr(p);
      if (!E.fait) E.chutes++; const G = this.groupeEpr(E); if (E.chutes > E.vies) { for (const q of G) { this.quitterEpr(q); q.envoyer({ k: 'dlg', nom: 'Hermance', txt: 'L’épreuve se referme : trop de chutes, cette fois. Vous n’avez rien perdu. Reprenez votre souffle, et parlez-vous davantage.' }); } this.finirEpr(E); return; }
      p.terre = 0; p.sauve = 0; p.pv = Math.ceil(p.pvMax * .6); this.placerEpr(E, p, 0); const r = E.vies - E.chutes; for (const q of G) this.dire(q, p.nom + ' est tombé. ' + (r ? 'Encore ' + r + ' chute' + (r > 1 ? 's' : '') + ' permise' + (r > 1 ? 's' : '') + '.' : 'Plus aucune chute permise !'));
    },
    groupeEpr(E) { return [...this.joueurs.values()].filter(p => p.m === E.m); },
    placerEpr(E, p, i) { p.m = E.m; p.x = px(i * .9); p.y = py(taille(E.m)[1] - .3); p.bud = 60; p.inv = this.t + 2.5; this.replacer(p); E.vu = ''; },
    finirEpr(E) { this.eprs.delete(E.base); for (const o of [...this.mobs.values()]) if (Math.floor(o.m / 10) * 10 === E.base) this.mobs.delete(o.id); },
    salleSuivante(E, G) {
      for (const o of [...this.mobs.values()]) if (o.m === E.m) this.mobs.delete(o.id); E.s++; E.m = E.base + E.s; E.fait = false; E.prog = 0; E.t0 = this.t; E.crs = null; E.ouvert = 0; E.vague = 0; E.lune = -1; E.renf = this.t + 3; E.sorte = sorte(E.m);
      G.forEach((p, i) => { if (p.terre) { p.terre = 0; p.pv = Math.ceil(p.pvMax / 2); } this.placerEpr(E, p, i - (G.length - 1) / 2); });
      const n = G.length; if (E.sorte === 'cristaux') E.crs = PRISMES.slice(0, Math.max(2, Math.min(4, n))).map(q => ({ q, t: 0, id: this.cristal(E, q) }));
      if (E.sorte === 'chef') { const o = this.naitre(V.EPREUVES[E.k].chef, E.m, px(0), py(-1.5), { st_t: 2, sceau: 1 }); o.pv = o.pvm = Math.round(o.pv * .7 * (1 + .45 * (n - 1))); E.chef = o.id; }
    },
    cristal(E, [a, b]) { return this.naitre('cristal', E.m, px(a), py(b), {}).id; },
    renfort(E, max, tous) {
      const P = V.EPREUVES[E.k].pool, la = [...this.mobs.values()].filter(o => o.m === E.m && o.renf).length;
      for (let i = la; i < max; i++) for (let q = 0; q < 40; q++) { const a = Math.floor(alea() * 17) - 8, b = Math.floor(alea() * 11) - 5, x = px(a), y = py(b); if (!this.esp.libre(E.m, x, y, null, 7) || this.esp.c(E.m, CX + a, CY + b) !== C.DALLE || this.groupeEpr(E).some(p => Math.hypot(p.x - x, p.y - y) < 50)) continue; this.naitre(P[Math.floor(alea() * P.length)], E.m, x, y, { st_t: 1 + alea(), renf: 1 }); break; } return tous;
    },
    ticEpr(E, dt) {
      const G = this.groupeEpr(E); if (!G.length) return this.finirEpr(E); const up = G.filter(p => p.pv > 0 && !p.terre), n = Math.max(1, up.length), D = V.EPREUVES[E.k], sur = ([a, b]) => up.some(p => Math.hypot(p.x - px(a), p.y - py(b)) < 12), t = this.t; let d = [];
      if (!E.fait) switch (E.sorte) {
        case 'horde': { const la = [...this.mobs.values()].some(o => o.m === E.m); if (!la && t > E.renf) { if (E.vague === 3) { this.salleGagnee(E, G); break; } E.vague++; this.renfort(E, Math.min(12, 2 + E.vague + n)); E.renf = t + 1; for (const p of G) this.dire(p, 'Vague ' + E.vague + ' sur 3 !'); } E.prog = la ? (E.vague - 1) / 3 : E.vague / 3; break; }
        case 'dalles': { d = COINS.slice(0, Math.min(4, n)).map(q => [...q, sur(q)]); const tout = d.every(q => q[2]), dur = n > 1 ? 6 : 14; E.prog = Math.max(0, Math.min(1, E.prog + (tout ? dt / dur : -dt / 12))); if (t > E.renf) { this.renfort(E, Math.min(7, n + 1)); E.renf = t + 6; } if (E.prog >= 1) this.salleGagnee(E, G); break; }
        case 'lune': {
          const but = 4 + 2 * n, delai = n > 1 ? 5 : 7; if (E.lune < 0 || t > E.luneT) { if (E.lune >= 0) E.prog = Math.max(0, E.prog - 1 / but); this.nouvelleLune(E, t + delai); } else if (sur(LUNES[E.lune])) { E.prog += 1 / but; this.fxA(E.m, px(LUNES[E.lune][0]), py(LUNES[E.lune][1]), ['c', 0, 0]); this.nouvelleLune(E, t + delai); }
          if (t > E.renf) { this.renfort(E, Math.min(6, n + 1)); E.renf = t + 7; } if (E.prog > .999) this.salleGagnee(E, G); else d = LUNES.map((q, i) => [...q, i === E.lune]); break;
        }
        case 'cristaux': { for (const c of E.crs) if (!c.t && !this.mobs.has(c.id)) c.t = t; const morts = E.crs.filter(c => c.t); if (morts.length === E.crs.length) { this.salleGagnee(E, G); break; } if (morts.length && t - Math.min(...morts.map(c => c.t)) > (n > 1 ? 5 : 12)) { for (const c of morts) { c.t = 0; c.id = this.cristal(E, c.q); } for (const p of G) this.dire(p, 'Trop tard : les cristaux se reforment.'); } E.prog = E.crs.filter(c => c.t).length / E.crs.length; if (t > E.renf) { this.renfort(E, Math.min(5, n)); E.renf = t + 9; } break; }
        case 'chef': { const o = this.mobs.get(E.chef); if (!o) { this.salleGagnee(E, G); break; } if (E.ouvert > t) o.sceau = 0; else { o.sceau = 1; d = SCEAUX.slice(0, Math.min(2, n)).map(q => [...q, sur(q)]); E.tenu = d.every(q => q[2]) ? (E.tenu || 0) + dt : 0; if (E.tenu > .7) { E.tenu = 0; E.ouvert = t + 11; o.sceau = 0; d = []; for (const p of G) this.dire(p, 'Le sceau est brisé : frappez !'); this.fxA(E.m, o.x, o.y, ['q']); } } E.prog = 1 - o.pv / o.pvm; }
      }
      if (E.fait) for (const p of G) if (!p.drap['g' + E.m]) { p.drap['g' + E.m] = 1; p.sale = true; }
      const ordre = E.sorte === 'chef' && E.ouvert > t ? 'Le sceau est brisé : frappez !' : (n > 1 ? BUTS : SEUL)[E.sorte], txt = { k: 'epr', m: E.m, d, p: Math.round(E.prog * 50) / 50, b: E.fait ? E.fini ? 'Épreuve réussie ! Sortez par le nord' : 'Salle réussie ! Avancez ensemble vers le nord' : ordre, r: Math.max(0, E.vies - E.chutes), f: E.fait, o: E.ouvert > t, t: Math.round(t - E.deb) }, cle = JSON.stringify(txt); if (cle !== E.vu) { E.vu = cle; for (const p of G) p.envoyer(txt); }
    },
    nouvelleLune(E, fin) { let i; do i = Math.floor(alea() * 6); while (i === E.lune); E.lune = i; E.luneT = fin; },
    salleGagnee(E, G) {
      E.fait = true; E.prog = 1; for (const o of [...this.mobs.values()]) if (o.m === E.m) this.mobs.delete(o.id); const D = V.EPREUVES[E.k]; E.fini = E.s === D.salles.length - 1;
      for (const p of G) { if (p.terre) { p.terre = 0; p.pv = 2; } p.pv = Math.min(p.pvMax, p.pv + 4); p.drap['g' + E.m] = 1; p.sale = true; this.fxA(E.m, p.x, p.y, ['soin', p.id]); } if (!E.fini) return;
      const s = Math.round(this.t - E.deb), groupe = E.n > 1, e = 1 | (E.chutes ? 0 : 2) | (s <= D.lim ? 4 : 0);
      for (const p of G) {
        const a = p.epr[E.k] || { e: 0, n: 0, t: 0 }, neuves = groupe ? V.etoiles(e & ~a.e) : 0, or = groupe ? 40 + D.niv * 15 : 10 + D.niv * 3; p.res.or += or; let txt = 'Temps : ' + V.duree(s) + '. Tu gagnes ' + or + ' or';
        if (groupe) { p.epr[E.k] = { e: a.e | e, n: a.n + 1, t: a.t ? Math.min(a.t, s) : s }; this.trouver(p, V.forger(E.m, D.niv * 3, a.e ? 2 : 3)); if (neuves) this.honorer(p, 15 * neuves); this.defi(p, 'epr'); if ([0, 1, 2].every(k => p.epr[k] && p.epr[k].e === 7)) this.defi(p, 'epr9'); txt += ', un objet rare et ' + V.etoiles(e) + ' étoile' + (V.etoiles(e) > 1 ? 's' : '') + ' sur 3.'; } else txt += '. À deux ou plus, tu gagnerais aussi des étoiles et un objet rare.';
        p.sale = true; p.envoyer({ k: 'dlg', nom: D.nom, txt });
      }
    },
    sortirPiece(p) {
      if (!V.epreuve(p.m)) return sortirPiece.call(this, p); const E = this.eprEn(p.m); if (!E || !E.fait || E.fini || p.y > CY * T) return this.quitterEpr(p, E && E.fini ? '' : 'Tu quittes l’épreuve.');
      this.salleSuivante(E, this.groupeEpr(E));
    },
    penser(o, dt) { if (o.k !== 'cristal') penser.call(this, o, dt); },
    frapper(mob, ...a) { if (mob.sceau) return this.fxA(mob.m, mob.x, mob.y - 12, ['b', mob.id]); frapper.call(this, mob, ...a); },
    tic(dt) { if (this.eprs && this.eprs.size && (this.accEpr = (this.accEpr || 0) + dt) >= .2) { const d = this.accEpr; this.accEpr = 0; for (const E of [...this.eprs.values()]) this.ticEpr(E, d); } tic.call(this, dt); },
  });
  V.duree = s => Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0');
  Object.assign(A, {
    parler(p, m) { const n = m.id === 'hermance' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 3 * T) p.envoyer({ k: 'panneau', p: 'epreuves' }); },
    epreuve(p, m) {
      const k = m.n | 0, [x, y] = dehors(); if (!V.EPREUVES[k]) return; if (p.m || Math.hypot(x - p.x, y - p.y) > 4 * T || p.pv <= 0 || p.terre) return this.dire(p, 'Va voir Hermance, à Valombre.');
      const G = [p, ...this.equipiers(p).filter(q => !q.m && q.pv > 0 && !q.terre && Math.hypot(q.x - p.x, q.y - p.y) < 7 * T)].slice(0, V.EQUIPE_MAX), base = BASE + (this.nid++ % 69999) * 100 + k * 10, E = { base, k, s: -1, m: -1, n: G.length, vies: G.length + 1, chutes: 0, deb: this.t };
      (this.eprs || (this.eprs = new Map())).set(base, E); this.salleSuivante(E, G);
    },
  });
})(globalThis.V);
