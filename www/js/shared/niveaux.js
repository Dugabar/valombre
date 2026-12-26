// Niveaux du joueur et des monstres. Chargé en dernier.
(function (V) {
  const M = V.Monde.prototype;
  V.NIV_MAX = 99;
  // Expérience totale pour atteindre un niveau, et niveau atteint avec une expérience
  V.xpPour = n => 14 * (n - 1) * (n + 2);
  V.nivXp = xp => { let n = 1; while (n < V.NIV_MAX && xp >= V.xpPour(n + 1)) n++; return n; };
  // Ce que le niveau apporte : dégâts, protection, cœurs. Après 50, les gains sont deux fois plus lents, sauf les cœurs.
  V.gainNiveau = n => { const a = Math.min(n, 50), b = n - a; return { force: a - 1 + (b >> 1), prot: Math.floor(a / 5) + Math.floor(b / 10), coeurs: Math.floor(n / 10) }; };
  V.texteNiveau = n => { const a = V.gainNiveau(n - 1), b = V.gainNiveau(n), l = []; if (b.force > a.force) l.push('Dégâts +1 %'); if (b.prot > a.prot) l.push('Protection +1'); if (b.coeurs > a.coeurs) l.push('Un cœur de plus'); return l.join(', ') || 'Un pas de plus vers le niveau suivant'; };

  // Niveau d'un monstre : trois par cran de danger près de la cité, sept au loin, plus ce que vaut son espèce
  const espece = s => (s.geant ? 10 : s.chef ? 6 : 0) + Math.min(6, Math.floor(Math.max(0, s.pv - 3) / 4) + Math.max(0, s.deg - 1));
  V.nivMob = (k, danger, id = 0) => 1 + Math.min(danger, 4) * 3 + Math.max(0, danger - 4) * 7 + espece(V.MONSTRES[k]) + id % 3;
  // Un monstre bien plus faible que soi n'apprend plus grand-chose
  V.xpMob = (mob, n) => { const s = V.MONSTRES[mob.k], e = n - mob.niv, marge = Math.max(0, n - 50) / 2; return !s.deg || s.doux ? 0 : Math.max(1, Math.round((2 + mob.niv * 1.2) * (s.geant ? 15 : s.chef ? 8 : 1) * (mob.sbire ? .3 : 1) * (e > 10 + marge ? .2 : e > 5 + marge ? .5 : 1))); };

  // Une partie d'avant les niveaux part de ce qu'elle a accompli : honneur, savoir-faire, cartes vues et tour
  V.xpAcquise = p => Math.round((p.honneur || 0) * 1.5 + Object.values(p.met || {}).reduce((a, b) => a + b, 0) * 6 + Math.max(0, (p.vus || []).length - 1) * 5 + (p.tourR || 0) * 20);

  const { joindre, moiPlus, carteVisite, honorer, pratiquer, prise, naitre, soldat, amortir } = M, { pouvoirsPlus, bilanTenue } = V, COMBAT = ['epee', 'arc', 'magie'];
  V.pouvoirsPlus = (p, actif) => { const l = pouvoirsPlus(p, actif), n = V.nivXp(p.xp || 0); if (n > 1) l.push({ force: V.gainNiveau(n).force }); return l; };
  V.bilanTenue = (p, ...a) => { const b = bilanTenue(p, ...a); b.prot += V.gainNiveau(V.nivXp(p.xp || 0)).prot; return b; };
  Object.assign(M, {
    joindre(...a) {
      const p = joindre.apply(this, a), neuf = p.xp === undefined; if (neuf) p.xp = V.xpAcquise(p); p.niv = V.nivXp(p.xp); this.coeursNiveau(p); p.sale = true;
      if (neuf && p.niv > 1) p.envoyer({ k: 'niveau', n: p.niv, d: 'Selon tout ce que tu as déjà accompli' }); return p;
    },
    // Les cœurs déjà donnés sont notés dans la partie : jamais deux fois le même
    coeursNiveau(p) { const n = V.gainNiveau(p.niv).coeurs - (p.nivC || 0); if (n <= 0) return; p.nivC = (p.nivC || 0) + n; p.pvMax += 2 * n; if (p.pv > 0) p.pv = Math.min(p.pvMax, p.pv + 2 * n); },
    apprendre(p, xp) {
      if (!(xp > 0) || p.xp === undefined) return; p.xp += Math.round(xp); p.sale = true; const n = V.nivXp(p.xp); if (n <= p.niv) return;
      const d = n - p.niv > 1 ? 'Tu deviens plus fort' : V.texteNiveau(n); p.niv = n; this.coeursNiveau(p); if (p.pv > 0) p.pv = p.pvMax; this.fxA(p.m, p.x, p.y, ['soin', p.id]); p.envoyer({ k: 'niveau', n, d }); this.redire(p);
    },
    moiPlus(p) { return { ...moiPlus.call(this, p), xp: p.xp || 0 }; },
    carteVisite(p) { return [...carteVisite.call(this, p), p.niv || 1]; },
    honorer(p, n) { const r = honorer.call(this, p, n); this.apprendre(p, n * 1.5); return r; },
    pratiquer(p, m) { pratiquer.call(this, p, m); if (!COMBAT.includes(m)) this.apprendre(p, 1); },
    prise(p, mob) { prise.call(this, p, mob); this.apprendre(p, V.xpMob(mob, p.niv)); },
    naitre(k, m, ...a) { const o = naitre.call(this, k, m, ...a); o.niv = V.nivMob(k, V.niveau(m), o.id); if (o.id % 3 && V.MONSTRES[k].deg) o.pv = o.pvm = Math.round(o.pv * (1 + .05 * (o.id % 3))); return o; },
    // Un soldat est moins fort que les bêtes des terres lointaines : son niveau le dit
    soldat(k, m, ...a) { const o = soldat.call(this, k, m, ...a); o.niv = V.nivMob(k, Math.min(4, V.niveau(m)), o.id) + Math.min(6, this.g().n); return o; },
    // Entre joueurs, le niveau ne protège pas
    amortir(p, d) { const n = this.enDuel ? 0 : V.gainNiveau(p.niv || 1).prot, r = amortir.call(this, p, d); return n && r > 1 && Math.random() < n / 10 ? r - 1 : r; },
  });
})(globalThis.V);
