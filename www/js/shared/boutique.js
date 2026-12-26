// Mirabelle la colporteuse, les potions à effet, les nouvelles armes et l'allure des montures.
// Chargé en dernier. Tout se paie avec l'or gagné en jouant, toujours un peu plus cher que de fabriquer.
(function (V) {
  const { T } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // Potions : durée en secondes et effets. Boire de nouveau relance la durée, sans l'ajouter.
  V.POTIONS = {
    force: { d: 60, e: ['force'], txt: 'Tes coups portent un tiers de plus.' },
    vent: { d: 60, e: ['vent'], txt: 'Tu cours plus vite.' },
    ecorce: { d: 60, e: ['ecorce'], txt: 'Les coups te font moitié moins mal.' },
    seve: { d: 30, e: ['seve'], txt: 'Tes cœurs reviennent peu à peu.' },
    lynx: { d: 240, e: ['lynx'], txt: 'Tu vois dans le noir.' },
    elixir: { d: 45, e: ['force', 'vent', 'ecorce'], soin: 99, txt: 'La force de l’Aube coule en toi.' },
  };
  V.EFFETS_POTION = { force: 'Force', vent: 'Vent', ecorce: 'Écorce', seve: 'Sève', lynx: 'Lynx' };
  V.VENT = 1.3;

  // L'étal : potions et vivres d'un côté, armes de l'autre. Les plus belles armes ne se vendent pas, elles se forgent.
  V.ETAL = {
    repas: 7, potion: 12, fleche: 6, seve: 15, vent: 16, lynx: 14, force: 20, ecorce: 20, elixir: 70,
    epee: 45, acier: 130, lance: 18, lance2: 48, lance3: 135, masse: 20, masse2: 50, masse3: 140, arc2: 45, baton: 60, lanterne: 50,
  };
  V.PNJ.push({ id: 'mirabelle', nom: 'Mirabelle, colporteuse', x: 127.5, y: 154.6, look: 20, m: 0 });
  Object.assign(V.DEFIS, { marchande: 'Acheter à Mirabelle', potion: 'Boire une potion à effet', arme5: 'Forger une arme d’aurore' });

  const actif = (p, k, t) => !!(p.eff && p.eff[k] > t), { joindre, moiPlus, frapper, blesser, tic, tomber } = M, { manger, faire, parler } = A;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.eff = {}; p.tSeve = 0; return p; },
    // Secondes restantes de chaque effet, pour l'affichage
    moiPlus(p) { const e = {}; for (const k in p.eff) if (p.eff[k] > this.t) e[k] = Math.ceil(p.eff[k] - this.t); return { ...moiPlus.call(this, p), eff: e }; },
    presMarchande(p) { const n = V.PNJ.find(q => q.id === 'mirabelle'); return p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 5 * T; },
    frapper(mob, d, ax, ay, p, ...r) { if (p && actif(p, 'force', this.t)) d = Math.floor(d * 1.34 + alea()); frapper.call(this, mob, d, ax, ay, p, ...r); },
    blesser(p, d, dx, dy) {
      if (actif(p, 'ecorce', this.t) && p.pv > 0 && !(p.inv > this.t) && !(p.esq > this.t)) { d = Math.floor(d / 2 + alea() * .99); if (d < 1) { p.inv = this.t + .9; this.fxA(p.m, p.x, p.y, ['b', p.id]); return; } }
      blesser.call(this, p, d, dx, dy);
    },
    tomber(p, ...a) { p.eff = {}; return tomber.call(this, p, ...a); },
    tic(dt) {
      tic.call(this, dt);
      for (const p of this.joueurs.values()) {
        for (const k in p.eff) if (p.eff[k] <= this.t) { delete p.eff[k]; p.sale = true; }
        if (p.eff.seve && this.t > p.tSeve) { p.tSeve = this.t + 2; if (p.pv > 0 && p.pv < p.pvMax) { p.pv++; p.sale = true; } }
      }
    },
  });
  Object.assign(A, {
    manger(p, m) {
      const q = possede(V.POTIONS, m.o) && V.POTIONS[m.o]; if (!q) return manger.call(this, p, m); if (!(p.obj[m.o] >= 1) || p.pv <= 0) return;
      if (q.e.every(k => (p.eff[k] || 0) - this.t > q.d * .8)) return this.dire(p, 'Son effet vient à peine de commencer.');
      p.obj[m.o]--; for (const k of q.e) p.eff[k] = Math.max(p.eff[k] || 0, this.t + q.d); if (q.soin) p.pv = p.pvMax; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.dire(p, q.txt); this.defi(p, 'potion');
    },
    faire(p, m) { const n = { ...p.eq }; faire.call(this, p, m); for (const k of Object.keys(V.ARMES)) if (p.eq[k] > n[k] && p.eq[k] === V.NIV_ARME[k]) this.defi(p, 'arme5'); },
    parler(p, m) {
      if (m.id !== 'mirabelle') return parler.call(this, p, m); if (!this.presMarchande(p)) return;
      if (!p.drap.mirabelle) { p.drap.mirabelle = 1; p.sale = true; return p.envoyer({ k: 'dlg', nom: 'Mirabelle, colporteuse', txt: 'Approche, approche ! Des potions qui donnent des ailes, des lances, des masses, et du pain encore chaud. C’est un peu plus cher que de tout faire soi-même, mais c’est déjà prêt. Reviens me parler pour voir l’étal.' }); }
      p.envoyer({ k: 'panneau', p: 'etal' });
    },
    acheter(p, m) {
      if (!possede(V.ETAL, m.r)) return; if (!this.presMarchande(p)) return this.dire(p, 'Va voir Mirabelle, sur la place de Valombre.');
      const r = V.RECETTES[m.r], prix = V.ETAL[m.r];
      if (r.equip) { if (p.eq[r.equip] >= r.niv) return this.dire(p, 'Tu as déjà aussi bien.'); if (r.besoin && !(r.besoin === 'tir' ? V.tireur(p) : p.eq[r.besoin])) return this.dire(p, r.desc); }
      const n = r.equip ? 1 : Math.max(1, Math.min(10, m.n | 0, Math.floor(p.res.or / prix))); if (!this.payer(p, { or: prix * n })) return;
      if (r.equip) { p.eq[r.equip] = r.niv; p.exc[r.equip] = 0; p.sale = true; this.dire(p, r.nom + ' : à toi !'); this.quetes(p); } else this.gagner(p, r.objet, r.n * n); this.defi(p, 'marchande');
    },
  });
})(globalThis.V);
