// Les montures : aller plus vite d'une carte à l'autre, jamais se battre mieux. Chargé après guerre.js.
(function (V) {
  const { T, C } = V, M = V.Monde.prototype, A = V.ACTIONS;
  V.ALLURE = 1.7;   // une monture va 1,7 fois plus vite qu'à pied
  // Toutes vont à la même vitesse : on choisit celle qui plaît
  V.MONTURES = {
    bai: { nom: 'Cheval bai', cout: { vivres: 20, or: 15 } }, blanc: { nom: 'Cheval blanc', cout: { vivres: 20, or: 30 } }, noir: { nom: 'Cheval noir', cout: { vivres: 20, or: 30 } },
    renne: { nom: 'Renne des neiges', cout: { vivres: 25, or: 40 }, faction: 'givrefer' }, cerf: { nom: 'Grand cerf', cout: { vivres: 25, or: 40 }, faction: 'vertebrume' }, dromadaire: { nom: 'Dromadaire', cout: { vivres: 25, or: 40 }, faction: 'ambre' },
    ombrel: { nom: 'Coursier d’ombre', cout: { vivres: 25, or: 60 }, drap: 'corbeau', dit: 'Pour qui a chassé le Corbeau' },
  };
  V.PNJ.push({ id: 'berengere', nom: 'Bérengère', x: 138.5, y: 153.6, look: 15, m: 0, objet: undefined });
  V.montureOuverte = (p, k) => { const q = V.MONTURES[k]; return !!q && (!q.faction || p.faction === q.faction) && (!q.drap || !!p.drap[q.drap]); };
  Object.assign(V.DEFIS, { monture: 'Monter en selle' });
  const { joindre, blesser, carteVisite, replacer } = M, { mv, parler } = A;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.mon = p.mon || { a: [], c: '' }; p.selle = 0; return p; },
    carteVisite(p) { return [...carteVisite.call(this, p), p.mon ? p.mon.c : '']; },
    descendre(p) { if (!p.selle) return; p.selle = 0; p.cdM = this.t + .6; p.sale = true; },
    blesser(p, ...a) { const v = p.pv; blesser.call(this, p, ...a); if (p.pv < v) { p.touche = this.t; this.descendre(p); } },
    replacer(p) { if (!V.surf(p.m)) this.descendre(p); replacer.call(this, p); },
    selleOk(p) { return V.surf(p.m) && !(this.esp.c(p.m, Math.floor(p.x / T), Math.floor(p.y / T)) <= C.EAU && !this.esp.gel.has(p.m)); },
  });
  // Combattre, bâtir ou récolter se fait à pied
  for (const k of ['atk', 'tir', 'sort', 'lueur', 'esquive', 'use', 'bloc', 'dormir', 'relever']) { const f = A[k]; if (f) A[k] = function (p, m) { this.descendre(p); return f.call(this, p, m); }; }
  Object.assign(A, {
    mv(p, m) { mv.call(this, p, m); if (p.selle && !this.selleOk(p)) this.descendre(p); },
    parler(p, m) {
      const n = m.id === 'berengere' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 3 * T) return;
      if (!p.drap.ecurie) { p.drap.ecurie = 1; p.sale = true; return p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Doucement, elles ont l’oreille fine. Avec une bonne monture, tu traverseras une carte presque deux fois plus vite. On met pied à terre pour se battre, et elle attend tout près. Reviens me parler pour en choisir une.' }); }
      p.envoyer({ k: 'panneau', p: 'ecurie' });
    },
    acheterMonture(p, m) {
      const n = V.PNJ.find(q => q.id === 'berengere'), k = typeof m.t === 'string' && Object.prototype.hasOwnProperty.call(V.MONTURES, m.t) ? m.t : ''; if (!k) return;
      if (p.mon.a.includes(k)) { p.mon.c = k; p.sale = true; return this.redire(p); }
      if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 5 * T) return this.dire(p, 'Va voir Bérengère, à l’est de la place de Valombre.'); if (!V.montureOuverte(p, k) || !this.payer(p, V.MONTURES[k].cout)) return;
      p.mon.a.push(k); p.mon.c = k; p.sale = true; this.redire(p); this.dire(p, V.MONTURES[k].nom + ' : à toi ! Touche le bouton en forme de fer à cheval pour monter.');
    },
    monter(p) {
      if (p.selle) return this.descendre(p); if (!p.mon.c || p.cdM > this.t || p.pv <= 0) return; if (!this.selleOk(p)) return this.dire(p, 'Ta monture ne peut pas te suivre ici.');
      if (this.t - (p.touche ?? -99) < 3) return this.dire(p, 'Pas en plein combat. Attends un instant.'); p.selle = 1; p.sale = true; p.peche = null; this.defi(p, 'monture');
    },
  });
})(globalThis.V);
