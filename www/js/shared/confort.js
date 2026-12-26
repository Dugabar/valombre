// Difficulté choisie par chacun. Chargé après coffre.js.
(function (V) {
  const M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, { joindre, blesser, frapper, moiPlus } = M;
  // recu : coups reçus ; porte : coups donnés ; perte : part de l'or perdue en tombant
  V.DIFFICULTES = [
    { nom: 'Paisible', recu: .5, porte: 1.5, perte: 0, desc: 'Coups reçus deux fois plus faibles, les tiens plus forts, et tu ne perds pas d’or en tombant.' },
    { nom: 'Normale', recu: 1, porte: 1, perte: .2, desc: 'Le réglage de départ. Tomber coûte un cinquième de l’or que tu portes.' },
    { nom: 'Rude', recu: 1.5, porte: 1, perte: .3, desc: 'Des coups bien plus durs. Tomber coûte près d’un tiers de l’or que tu portes.' },
  ];
  V.difficulte = p => V.DIFFICULTES[p.diff] || V.DIFFICULTES[1];
  // Un demi-coup finit par compter : 1,5 donne 1 ou 2, à égalité
  const doser = n => { const f = Math.floor(n); return f + (alea() < n - f ? 1 : 0); };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.diff = p.diff ?? 1; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), diff: p.diff }; },
    blesser(p, d, dx, dy) {
      const k = this.enDuel ? 1 : V.difficulte(p).recu; if (k === 1) return blesser.call(this, p, d, dx, dy);
      const n = doser(d * k), v = p.pv; if (n > 0) blesser.call(this, p, n, dx, dy); else if (!(p.inv > this.t) && !(p.esq > this.t) && v > 0) { p.inv = this.t + .9; this.fxA(p.m, p.x, p.y, ['b', p.id]); }
    },
    // Entre joueurs, tout le monde est à égalité
    blesserDuel(...a) { this.enDuel = true; try { this.blesser(...a); } finally { this.enDuel = false; } },
    frapper(mob, d, ax, ay, p, ...r) { frapper.call(this, mob, p && V.difficulte(p).porte !== 1 ? Math.max(1, doser(d * V.difficulte(p).porte)) : d, ax, ay, p, ...r); },
  });
  A.difficulte = function (p, m) { const n = m.n | 0; if (!V.DIFFICULTES[n] || p.diff === n) return; p.diff = n; p.sale = true; this.dire(p, 'Difficulté : ' + V.DIFFICULTES[n].nom.toLowerCase() + '.'); };
})(globalThis.V);
