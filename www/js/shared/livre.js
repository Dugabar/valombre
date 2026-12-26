// Le grand livre : créatures, poissons et trésors rencontrés, avec des récompenses. Chargé après logis.js.
(function (V) {
  const M = V.Monde.prototype;
  V.BETES = {
    gelee: 'Gelée', gobelin: 'Gobelin', pillard: 'Pillard', sanglier: 'Sanglier', chauve: 'Chauve-souris', squelette: 'Squelette', cerf: 'Cerf', vesse: 'Vesse', araignee: 'Araignée', souchot: 'Souchot', guepe: 'Guêpe', crapaud: 'Crapaud', feufollet: 'Feu follet', loup: 'Loup', givre: 'Esprit de givre', scorpion: 'Scorpion', momie: 'Momie', bouc: 'Bouc', crabe: 'Crabe', salamandre: 'Salamandre',
    cerfbrume: 'Cerf de brume', renardgivre: 'Renard de givre', ombre: 'Soldat de l’Ombre', archombre: 'Archer de l’Ombre', corbeau: 'Le Corbeau', reflet: 'Ton reflet', golem: 'Le Gardien', ronceroi: 'Roi des Ronces', murene: 'Murène d’airain', titan: 'Titan de braise', mammouth: 'Mammouth des glaces', tortue: 'Tortue-montagne', scarabee: 'Scarabée colosse',
  };
  V.LIVRE = { b: ['Créatures', () => Object.keys(V.BETES)], p: ['Poissons', () => Object.keys(V.POISSONS)], l: ['Trésors légendaires', () => Object.keys(V.LEGENDES)] };
  V.PAGES_LIVRE = [.25, .5, .75, 1];
  V.trouvesLivre = (livre, c) => V.LIVRE[c][1]().filter(k => livre[c][k]).length;
  Object.assign(V.DEFIS, { page: 'Remplir un quart d’un chapitre du grand livre', livre: 'Terminer un chapitre du grand livre', peche3: 'Pêcher un poisson rare' }); Object.assign(V.HONNEUR, { livre: 15 });
  const { joindre, moiPlus, chasse, trouver, noterPoisson } = M;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.livre = { b: {}, p: {}, l: {}, ...p.livre }; for (const o of p.rar || []) if (o.q === 4) p.livre.l[o.b] = p.livre.l[o.b] || 1; for (const [d, k] of [['relique', 'golem'], ['b1001', 'ronceroi'], ['b1002', 'murene'], ['b1003', 'titan'], ['corbeau', 'corbeau']]) if (p.drap[d]) p.livre.b[k] = p.livre.b[k] || 1; p.livre.n = p.livre.n || {}; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), livre: p.livre }; },
    noter1(p, c, k) {
      const l = p.livre; if (!l || !V.LIVRE[c][1]().includes(k)) return false; const neuf = !l[c][k]; l[c][k] = (l[c][k] || 0) + 1; if (!neuf) return false; p.sale = true;
      const n = V.trouvesLivre(l, c), t = V.LIVRE[c][1]().length; for (let i = l.n[c] || 0; i < 4 && n >= Math.ceil(t * V.PAGES_LIVRE[i]); i++) {
        l.n[c] = i + 1; this.honorer(p, V.HONNEUR.livre); p.res.or += 30 * (i + 1); p.res.diamant += i + 1; if (i === 3) { p.pvMax += 2; p.pv = p.pvMax; this.trouver(p, V.forger(p.m, 0, 4)); this.defi(p, 'livre'); } this.defi(p, 'page');
        p.envoyer({ k: 'fini', n: 'Le grand livre', d: V.LIVRE[c][0] + ' : ' + ['un quart', 'la moitié', 'trois quarts', 'chapitre terminé'][i] }); this.dire(p, 'Grand livre : tu reçois ' + 30 * (i + 1) + ' or et ' + (i + 1) + ' diamant' + (i ? 's' : '') + (i === 3 ? ', un cœur et une légende' : '') + '.');
      }
      return true;
    },
    chasse(p, mob) { chasse.call(this, p, mob); if (this.noter1(p, 'b', mob.k)) this.dire(p, 'Grand livre : ' + V.BETES[mob.k] + '.'); },
    trouver(p, o) { if (o.q === 4) this.noter1(p, 'l', o.b); return trouver.call(this, p, o); },
    noterPoisson(p, k, f) { noterPoisson.call(this, p, k, f); if (f.r > 2) this.defi(p, 'peche3'); if (this.noter1(p, 'p', k)) this.dire(p, 'Grand livre : ' + f.nom + '.'); },
  });
})(globalThis.V);
