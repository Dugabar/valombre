// Les montures : aller plus vite d'une carte à l'autre, jamais se battre mieux. Chargé après guerre.js.
(function (V) {
  const { T, C } = V, M = V.Monde.prototype, A = V.ACTIONS;
  // v : combien de fois plus vite qu'à pied. Les plus lentes sont bon marché, les plus rapides se méritent.
  V.MONTURES = {
    ane: { nom: 'Âne têtu', v: 1.4, cout: { vivres: 10, or: 6 } }, poney: { nom: 'Poney pie', v: 1.55, cout: { vivres: 15, or: 10 } }, bai: { nom: 'Cheval bai', v: 1.7, cout: { vivres: 20, or: 15 } },
    blanc: { nom: 'Cheval blanc', v: 1.75, cout: { vivres: 20, or: 30 } }, noir: { nom: 'Cheval noir', v: 1.75, cout: { vivres: 20, or: 30 } }, alezan: { nom: 'Alezan de course', v: 1.85, cout: { vivres: 30, or: 80 } }, autruche: { nom: 'Grande autruche', v: 1.95, cout: { vivres: 40, or: 130 } },
    renne: { nom: 'Renne des neiges', v: 1.8, cout: { vivres: 25, or: 40 }, faction: 'givrefer' }, cerf: { nom: 'Grand cerf', v: 1.8, cout: { vivres: 25, or: 40 }, faction: 'vertebrume' }, dromadaire: { nom: 'Dromadaire', v: 1.8, cout: { vivres: 25, or: 40 }, faction: 'ambre' },
    ombrel: { nom: 'Coursier d’ombre', v: 1.95, cout: { vivres: 25, or: 60 }, drap: 'corbeau', dit: 'Pour qui a chassé le Corbeau' },
    louve: { nom: 'Louve géante', v: 2, cout: { vivres: 60, or: 180 } }, aurore: { nom: 'Coursier de l’Aube', v: 2.1, cout: { vivres: 60, or: 250, diamant: 3 }, drap: 'aube', dit: 'Pour qui a réuni les éclats de l’Aube' },
    lama: { nom: 'Lama laineux', v: 1.5, cout: { vivres: 12, or: 8 } }, laie: { nom: 'Grand sanglier', v: 1.65, cout: { vivres: 20, or: 14 } }, panthere: { nom: 'Panthère noire', v: 1.9, cout: { vivres: 45, or: 110 } }, licorne: { nom: 'Licorne', v: 2.05, cout: { vivres: 60, or: 220, diamant: 2 } },
  };
  V.allure = p => (V.MONTURES[p.mon && p.mon.c] || V.MONTURES.bai).v;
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
      if (!p.drap.ecurie) { p.drap.ecurie = 1; p.sale = true; return p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Doucement, elles ont l’oreille fine. Avec une bonne monture, tu traverseras une carte presque deux fois plus vite. L’âne est lent mais ne coûte presque rien, la louve file comme le vent. On met pied à terre pour se battre, et elle attend tout près. Reviens me parler pour en choisir une.' }); }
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
