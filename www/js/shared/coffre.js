// Coffre personnel, part des revenus du village et terrain à dégager. Chargé après entraide.js.
(function (V) {
  const { T, O } = V, M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), OBJETS = ['potion', 'repas', 'fleche'];
  V.COFFRE_RARE = 60;                                 // objets rares au plus dans un coffre
  V.PARTS = [['Rien', 0], ['Un dixième', .1], ['Un quart', .25], ['La moitié', .5]];   // ce qui revient aux joueurs, sur ce que le village gagne
  V.OBJETS_COFFRE = OBJETS;
  Object.assign(V.DEFIS, { coffre: 'Ranger quelque chose dans ton coffre' });
  const vide = () => ({ res: {}, obj: {}, rar: [], recu: {} }), CHARGE = 1e6;
  const { joindre, detail, economie } = M;
  Object.assign(M, {
    coffreDe(f) { return f.coffre || (f.coffre = vide()); },
    joindre(...a) { const p = joindre.apply(this, a); this.coffreDe(p); return p; },
    // Le coffre s'ouvre à côté du meuble, dans la maison de son propre village
    coffreProche(p) {
      const v = this.vil(p); if (!v || p.m !== V.numMaison(v.id)) return false;
      return (v.meubles || []).some(([t, x, y]) => t === 'coffre' && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 3.2 * T);
    },
    direCoffre(p) { const c = this.coffreDe(p); p.envoyer({ k: 'coffre', c: { res: c.res, obj: c.obj, rar: c.rar, recu: p.recu || {} } }); },
    // Ceux qui touchent une part : à partir de Membre, et vus récemment
    ayants(v) {
      const la = new Map([...this.joueurs.values()].map(p => [p.cle, p])), t = Date.now();
      return v.membres.filter(c => v.grades[c] >= 1).map(c => la.get(c) || this.fiches.get(c)).filter(f => f && (f.envoyer || t - (f.vu || 0) < V.ABSENCE * 864e5));
    },
    partDe(v) { return v.cite || v.membres.length < 2 ? 0 : V.PARTS[v.part ?? 2][1]; },
    detail(p, v) { return { ...detail.call(this, p, v), part: v.part ?? 2 }; },
    economie() {
      const L = [...this.villages.values()].filter(v => !v.cite), avant = new Map(L.map(v => [v, { ...v.stock }])), max = V.AGES.map(a => a && a.plafond);
      // Le temps du calcul, la réserve n'a pas de plafond : une réserve pleine continue de verser leur part aux joueurs
      try { for (const a of V.AGES) if (a) a.plafond += CHARGE; economie.call(this); } finally { V.AGES.forEach((a, i) => { if (a) a.plafond = max[i]; }); }
      for (const v of L) {
        const q = this.partDe(v), G = q ? this.ayants(v) : [], b = avant.get(v);
        for (const r in v.stock) {
          const n = v.stock[r] - (b[r] || 0); if (!(n > 0)) continue; let garde = n;
          if (G.length && r !== 'savoir') { garde = n * (1 - q); for (const f of G) { const c = this.coffreDe(f), k = n * q / G.length; c.res[r] = (c.res[r] || 0) + k; c.recu[r] = (c.recu[r] || 0) + k; } }
          v.stock[r] = Math.max(b[r] || 0, Math.min(max[v.age], (b[r] || 0) + garde));
        }
      }
    },
    // Enlève les arbres, rochers et buissons de ces cases, et rend ce qu'il y avait à récolter : { bois: 3… }
    raser(m, cases) {
      const l = [], g = {}; for (const [x, y] of cases) { const o = this.esp.o(m, x, y); if (!V.DEGAGE.has(o)) continue; const c = this.esp.cle(m, x, y), r = V.RECOLTE[o][0]; this.esp.coupes.add(c); this.repousses.set(c, this.t + 240); this.pvObj.delete(c); l.push(c); if (o !== O.HERBE) g[r] = (g[r] || 0) + 1; }
      if (l.length) this.pour(m, { k: 'coupes', l }); g.n = l.length; return g;
    },
  });
  Object.assign(A, {
    coffreVoir(p) { if (!this.coffreProche(p)) return; const c = this.coffreDe(p); p.recu = c.recu; c.recu = {}; this.direCoffre(p); },
    // q : 'res', 'obj' ou 'rar' ; s : 1 pour mettre, -1 pour prendre
    coffre(p, m) {
      if (!this.coffreProche(p)) return this.dire(p, 'Approche-toi de ton coffre.'); const c = this.coffreDe(p), met = m.s > 0;
      if (m.q === 'rar') {
        const de = met ? p.rar : c.rar, vers = met ? c.rar : p.rar, i = de.findIndex(o => o.i === m.i), o = de[i]; if (!o) return; if (met && p.porte[o.t] === o.i) return this.dire(p, 'Ôte-le d’abord.');
        if (vers.length >= (met ? V.COFFRE_RARE : V.SAC_RARE)) return this.dire(p, met ? 'Ton coffre est plein d’objets rares.' : 'Ton sac d’objets est plein.');
        de.splice(i, 1); o.i = vers.reduce((a, q) => Math.max(a, q.i), 0) + 1; vers.push(o); this.sacRare(p);
      } else {
        const res = m.q === 'res'; if (!(res ? possede(V.RES, m.r) : OBJETS.includes(m.r))) return; const sac = res ? p.res : p.obj, bo = res ? c.res : c.obj, de = met ? sac : bo, vers = met ? bo : sac;
        const n = Math.min(Math.floor(de[m.r] || 0), Math.max(1, Math.min(1e6, m.n | 0))); if (n < 1) return; de[m.r] -= n; vers[m.r] = (vers[m.r] || 0) + n; p.sale = true;
      }
      if (met) this.defi(p, 'coffre'); this.direCoffre(p);
    },
    coffreTout(p) {   // toutes les ressources d'un coup ; les objets restent sur soi, prêts à servir
      if (!this.coffreProche(p)) return this.dire(p, 'Approche-toi de ton coffre.'); const c = this.coffreDe(p); let t = 0;
      for (const r in V.RES) { const n = Math.floor(p.res[r] || 0); if (n < 1) continue; p.res[r] -= n; c.res[r] = (c.res[r] || 0) + n; t += n; } if (!t) return; p.sale = true; this.defi(p, 'coffre'); this.direCoffre(p);
    },
    part(p, m) { const v = this.vil(p), n = m.n | 0; if (!v || n < 0 || n >= V.PARTS.length || !this.droit(p, 'gerer')) return; v.part = n; this.vSale(v); },
    // Les habitants dégagent le terrain : autour de soi, ou dans toute la zone du village
    degager(p, m) {
      const v = this.vil(p); if (!v || !this.droit(p, 'batir')) return; const cx = v.x + 1.5, cy = v.y + 1.5, px = p.x / T, py = p.y / T, R = V.ZONE;
      if (p.m !== v.m || Math.hypot(px - cx, py - cy) > R + 4) return this.dire(p, 'Reviens dans ton village.'); const l = [];
      for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) if (V.dansZone(v, x, y) && (m.tout || Math.hypot(x + .5 - px, y + .5 - py) < 5.5) && !this.esp.reserve(v.m, x, y)) l.push([x, y]);
      const g = this.raser(v.m, l); if (!g.n) return this.dire(p, 'Il n’y a rien à dégager ici.'); const pris = [];
      for (const r in g) if (r !== 'n') { v.stock[r] = Math.max(v.stock[r], Math.min(V.AGES[v.age].plafond, v.stock[r] + g[r])); pris.push(g[r] + ' ' + V.RES[r].toLowerCase()); } this.vSale(v);
      this.dire(p, 'Terrain dégagé.' + (pris.length ? ' Pour la réserve : ' + pris.join(', ') + '.' : ''));
    },
  });
})(globalThis.V);
