// Les saisons, leurs récoltes et leurs fêtes. Chargé après livre.js.
(function (V) {
  const { T } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;
  V.JOURS_SAISON = 3;   // le dernier jour de chaque saison est jour de fête
  V.SAISONS = {
    printemps: { nom: 'Printemps', fruit: ['Fleur de mai', 'Fleurs de mai'], champs: 1, fete: 'Fête des Fleurs', meuble: 'Mât fleuri', dit: 'Tout repousse. Les fleurs de mai se cachent dans les buissons et les herbes.' },
    ete: { nom: 'Été', fruit: ['Rayon de miel', 'Rayons de miel'], champs: 1.25, fete: 'Fête du Soleil', meuble: 'Ruche dorée', dit: 'Il pleut peu et les champs donnent bien. Les abeilles cachent leur miel dans les arbres et les buissons.' },
    automne: { nom: 'Automne', fruit: ['Petite citrouille', 'Petites citrouilles'], champs: 1.5, fete: 'Fête des Moissons', meuble: 'Citrouille lanterne', dit: 'Les champs débordent et la brume traîne. On trouve de petites citrouilles sous les buissons.' },
    hiver: { nom: 'Hiver', fruit: ['Brin de houx', 'Brins de houx'], champs: .6, fete: 'Fête des Lanternes', meuble: 'Couronne de houx', dit: 'La neige descend jusqu’aux plaines et les lacs peuvent geler. Le houx pousse au pied des arbres.' },
  };
  const K = Object.keys(V.SAISONS); V.PRIX_FETE = 8;
  V.saison = t => { const j = Math.floor(t / V.JOUR), n = Math.floor(j / V.JOURS_SAISON); return { k: K[n % 4], n, jour: j % V.JOURS_SAISON, fete: j % V.JOURS_SAISON === V.JOURS_SAISON - 1 }; };
  V.climat = (c, b, t) => { const s = V.saison(t).k; if (s === 'hiver' && ['royaume', 'plaine', 'foret', 'marais'].includes(b)) return { neige: .32, froid: .16, brume: c.brume || 0 }; const x = { printemps: 1.2, ete: .5, automne: 1.4, hiver: 1 }[s], r = { ...c }; for (const k of ['pluie', 'brume']) if (r[k]) r[k] *= x; return r; };
  Object.assign(V.POISSONS, { saumon: { nom: 'Saumon', r: 2, saison: 'automne' }, ablette: { nom: 'Ablette de printemps', r: 2, saison: 'printemps' }, soleil: { nom: 'Perche-soleil', r: 2, saison: 'ete' }, givree: { nom: 'Truite givrée', r: 2, saison: 'hiver' } });
  for (const k of K) V.MEUBLES['fe_' + k] = { nom: V.SAISONS[k].meuble, cout: { or: 5 }, pts: 7, dur: 1, besoin: 'fe_' + k, dit: 'Participe à la ' + V.SAISONS[k].fete };
  Object.assign(V.DEFIS, { fete: 'Participer à une fête', fetes: 'Participer aux quatre fêtes' }); Object.assign(V.HONNEUR, { fete: 20 });
  V.PNJ.push({ id: 'fantine', nom: 'Fantine', x: 123.5, y: 150.6, look: 16, m: 0 });
  const { joindre, moiPlus, bras, bilan, bonusRecolte, tic } = M, { parler } = A;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.sais = p.sais || {}; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), sais: p.sais }; },
    bras(v, r) { return bras.call(this, v, r) * (r === 'vivres' ? V.SAISONS[V.saison(this.t).k].champs : 1); },
    bilan(v) { const r = bilan.call(this, v); if (V.saison(this.t).fete) v.but = Math.min(100, v.but + 10); return r; },
    bonusRecolte(p, r) { if (V.surf(p.m) && !V.sombre(p.m) && (r === 'vivres' || r === 'herbe' || r === 'bois') && alea() < (r === 'bois' ? .12 : .3)) { const k = V.saison(this.t).k; p.sais[k] = (p.sais[k] || 0) + 1; p.sale = true; this.dire(p, V.SAISONS[k].fruit[0] + ' ! Tu en as ' + p.sais[k] + '.'); } return bonusRecolte.call(this, p, r); },
    ticSaison() { const s = V.saison(this.t); if (this.sais === undefined) { this.sais = s.n * 2 + (s.fete ? 1 : 0); return; } const c = s.n * 2 + (s.fete ? 1 : 0); if (c === this.sais) return; this.sais = c; const S = V.SAISONS[s.k]; for (const p of this.joueurs.values()) p.envoyer({ k: 'saison', s: s.k, f: s.fete ? 1 : 0, txt: s.fete ? S.fete + ' : va voir Fantine, à Valombre !' : S.nom + '. ' + S.dit }); },
    tic(dt) { if ((this.accSaison = (this.accSaison || 0) + dt) > 2) { this.accSaison = 0; this.ticSaison(); } tic.call(this, dt); },
  });
  Object.assign(A, {
    parler(p, m) {
      const n = m.id === 'fantine' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 3 * T) return;
      const s = V.saison(this.t), S = V.SAISONS[s.k], a = p.sais[s.k] || 0, dit = txt => p.envoyer({ k: 'dlg', nom: n.nom, txt });
      if (!s.fete) return dit('Je prépare la ' + S.fete + ' ! Elle a lieu au dernier jour de la saison, dans ' + (V.JOURS_SAISON - 1 - s.jour) + ' jour' + (V.JOURS_SAISON - 1 - s.jour > 1 ? 's' : '') + '. ' + S.dit + ' Garde-m’en ' + V.PRIX_FETE + ' (tu en as ' + a + ').');
      if (p.sais.f === s.n) return dit('Quelle belle fête ! Reste donc danser. Ce soir, il y aura des feux dans le ciel.');
      if (a < V.PRIX_FETE) return dit('La ' + S.fete + ' bat son plein ! Il me faudrait ' + V.PRIX_FETE + ' ' + S.fruit[1].toLowerCase() + ' pour les guirlandes. Tu en as ' + a + ' : cherche dans les buissons, les herbes et les arbres avant demain.');
      p.sais[s.k] -= V.PRIX_FETE; p.sais.f = s.n; p.drap['fe_' + s.k] = 1; p.res.or += 40; p.obj.potion += 1; p.pv = p.pvMax; p.sale = true; this.honorer(p, V.HONNEUR.fete); this.trouver(p, V.forger(0, 0, 2)); this.defi(p, 'fete'); if (K.every(k => p.drap['fe_' + k])) this.defi(p, 'fetes');
      p.envoyer({ k: 'fini', n: S.fete, d: 'Merci à toi !' }); dit('Magnifique ! Tiens : 40 or, une potion, un objet, et le modèle d’une décoration pour ta maison : ' + S.meuble.toLowerCase() + '.');
    },
  });
})(globalThis.V);
