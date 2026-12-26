// Les grands choix d'un village : trois paires de voies, une seule par paire ; et les savoirs que l'on découvre en agissant. Chargé après conquete.js.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  // savoirs : combien il faut en avoir étudié avant de choisir
  V.VOIES = {
    terre: { nom: 'La terre', savoirs: 2, choix: { moulin: ['Moulin à vent', 'Les fermes rapportent moitié plus.'], scierie: ['Scierie', 'Bûcherons et carriers rapportent moitié plus.'] } },
    esprit: { nom: 'L’esprit', savoirs: 3, choix: { universite: ['Université', 'Les savants rapportent le double.'], foire: ['Grande foire', 'Tes ventes rapportent un quart d’or en plus.'] } },
    rempart: { nom: 'Le rempart', savoirs: 4, choix: { veilleurs: ['Veilleurs de nuit', 'Les pillards n’osent plus attaquer.'], chevalerie: ['Chevalerie', 'Les membres gagnent un quart d’honneur en plus.'] } },
  };
  V.PRIX_VOIE = 20; V.PRIX_DETOUR = 40;
  // Faire quelque chose aide à le comprendre : le savoir coûte alors 40 % de moins
  V.ELANS = {
    roue: ['Bâtis cinq routes ou ponts', (p, v, w) => w && w.vaRoue(v)], outils: ['Sois bon bûcheron ou bon mineur (25)', p => p.met.bucheron >= 25 || p.met.mineur >= 25], charrue: ['Sois bon cueilleur (15)', p => p.met.cueilleur >= 15],
    herboristerie: ['Sois bon cueilleur (25)', p => p.met.cueilleur >= 25], fortification: ['Repousse un assaut ou réussis un raid', p => p.drap.d_tenir || p.drap.d_raid], metallurgie: ['Sois bon mineur (30)', p => p.met.mineur >= 30],
  };
  V.prixSavoir = (k, elan) => Math.ceil(V.SAVOIRS[k].cout * (elan ? .6 : 1));
  Object.assign(V.DEFIS, { voie: 'Choisir une voie pour ton village', voies: 'Choisir les trois voies' });
  const { bras, honorer, economie, detail } = M, { troc, etudier } = A, voie = (v, k) => !!v && !!v.voies && Object.values(v.voies).includes(k);
  Object.assign(M, {
    vaRoue(v) { let n = 0; for (const _ of this.esp.sols.de(v.m).keys()) if (++n >= 5) return true; return false; },
    elans(p, v) { return Object.keys(V.ELANS).filter(k => !v.savoirs.includes(k) && V.ELANS[k][1](p, v, this)); },
    detail(p, v) { return { ...detail.call(this, p, v), voies: v.voies || {}, elans: this.elans(p, v) }; },
    bras(v, r) { return bras.call(this, v, r) * (r === 'vivres' && voie(v, 'moulin') || (r === 'bois' || r === 'pierre') && voie(v, 'scierie') ? 1.5 : r === 'savoir' && voie(v, 'universite') ? 2 : 1); },
    honorer(p, n) { return honorer.call(this, p, voie(this.vil(p), 'chevalerie') ? Math.ceil(n * 1.25) : n); },
    economie() { for (const v of this.villages.values()) if (voie(v, 'veilleurs')) v.raid = this.t + 20; economie.call(this); },
  });
  Object.assign(A, {
    etudier(p, m) {
      const v = this.vil(p); if (!v || !possede(V.SAVOIRS, m.s) || v.savoirs.includes(m.s) || !this.elans(p, v).includes(m.s)) return etudier.call(this, p, m);
      if (!this.droit(p, 'gerer') || !this.payer(p, { savoir: V.prixSavoir(m.s, true) }, true)) return; v.savoirs.push(m.s); this.vMaj(v); this.dire(p, V.SAVOIRS[m.s].nom + ' : c’est acquis, grâce à ton expérience.');
    },
    voie(p, m) {
      const v = this.vil(p); if (!v || !possede(V.VOIES, m.v)) return; const D = V.VOIES[m.v]; if (!possede(D.choix, m.c)) return; v.voies = v.voies || {}; if (v.voies[m.v] === m.c || !this.droit(p, 'gerer')) return;
      if (v.savoirs.length < D.savoirs) return this.dire(p, 'Étudie d’abord ' + D.savoirs + ' savoirs.'); if (!this.payer(p, { savoir: v.voies[m.v] ? V.PRIX_DETOUR : V.PRIX_VOIE }, true)) return;
      v.voies[m.v] = m.c; this.defi(p, 'voie'); if (Object.keys(v.voies).length === Object.keys(V.VOIES).length) this.defi(p, 'voies'); this.vMaj(v); this.dit(v, v.nom + ' choisit sa voie : ' + D.choix[m.c][0] + '.');
    },
    troc(p, m) { const t = V.TROCS[m.i | 0], or = p.res.or; troc.call(this, p, m); if (t && t[1][0] === 'or' && p.res.or > or && voie(this.vil(p), 'foire')) this.gagner(p, 'or', Math.max(1, Math.round((p.res.or - or) * .25))); },
  });
})(globalThis.V);
