// Les bateaux, les passages par la mer, les épaves et les poissons. Chargé après betes.js.
(function (V) {
  const { T, C, N } = V, alea = Math.random, M = V.Monde.prototype, A = V.ACTIONS, eau = c => c === C.EAU || c === C.MER;
  V.BATEAUX = {
    barque: { nom: 'Barque', cout: { bois: 40 }, v: 1.2, desc: 'Petite et sûre. Vogue sur les lacs et la mer.' },
    voilier: { nom: 'Voilier', cout: { bois: 90, laine: 12, lingot: 4 }, v: 1.6, desc: 'Le vent dans le dos, presque aussi vite qu’un cheval.' },
  };
  Object.assign(V.DEFIS, { voile: 'Prendre la mer', epave: 'Fouiller une épave', dixep: 'Fouiller dix épaves', large: 'Changer de carte par la mer' });
  Object.assign(V.HONNEUR, { epave: 6 });
  // Épaves : en eau profonde, trois dans l'archipel, une au plus ailleurs
  const memo = new Map();
  V.epaves = (seed, m) => {
    if (!V.surf(m) || V.sombre(m)) return []; let l = memo.get(m); if (l) return l; const k = V.naturel(seed, m).cases, max = V.biome(m) === 'iles' ? 3 : 1; l = [];
    for (let i = 0; i < 260 && l.length < max; i++) { const x = 10 + Math.floor(V.hash(i, m, 901) * 236), y = 10 + Math.floor(V.hash(i, m, 902) * 236); let ok = !l.some(q => Math.hypot(q[0] - x, q[1] - y) < 34); for (let b = -3; b <= 3 && ok; b++) for (let a = -3; a <= 3; a++) if (!eau(k[(y + b) * N + x + a])) { ok = false; break; } if (ok) l.push([x, y]); }
    if (memo.size > 60) memo.clear(); memo.set(m, l); return l;
  };
  /* Poissons : bio, là où il vit ; nuit, temps, large (en bateau), saison ; rare de 1 (commun) à 4 */
  V.POISSONS = {
    gardon: { nom: 'Gardon', r: 1 }, perche: { nom: 'Perche', r: 1 }, truite: { nom: 'Truite', r: 2, bio: ['monts', 'foret', 'royaume'] }, carpe: { nom: 'Carpe', r: 1, bio: ['plaine', 'marais', 'royaume'] }, brochet: { nom: 'Brochet', r: 2, bio: ['plaine', 'foret', 'royaume'] },
    anguille: { nom: 'Anguille', r: 2, bio: ['marais'], nuit: 1 }, silure: { nom: 'Silure moustachu', r: 3, bio: ['marais'] }, omble: { nom: 'Omble des glaces', r: 2, bio: ['neige'] }, esturgeon: { nom: 'Esturgeon', r: 3, bio: ['neige', 'monts'] }, oasis: { nom: 'Poisson d’oasis', r: 2, bio: ['desert'] }, braise: { nom: 'Poisson-braise', r: 3, bio: ['volcan'] },
    mulet: { nom: 'Mulet', r: 1, bio: ['iles'] }, dorade: { nom: 'Dorade', r: 2, bio: ['iles'] }, lune: { nom: 'Poisson-lune', r: 3, nuit: 1 }, pluie: { nom: 'Saute-pluie', r: 2, temps: 'pluie' }, fantome: { nom: 'Poisson fantôme', r: 3, temps: 'brume' }, thon: { nom: 'Thon', r: 2, large: 1 }, espadon: { nom: 'Espadon', r: 3, large: 1 }, coelacanthe: { nom: 'Cœlacanthe', r: 4, large: 1, nuit: 1 }, dore: { nom: 'Carpe d’or', r: 4 },
  };
  const { joindre, moiPlus, versFoyer, replacer, mourir } = M, { mv, monter, use } = A;
  const terre = p => { if (p.drap.vogue) { delete p.drap.vogue; p.sale = true; } };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.nav = p.nav || { a: [], c: '' }; p.epa = p.epa || []; if (p.drap.vogue && !eau(this.esp.c(p.m, Math.floor(p.x / T), Math.floor(p.y / T)))) terre(p); return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), nav: p.nav, epa: p.epa }; },
    versFoyer(p) { terre(p); versFoyer.call(this, p); },
    replacer(p) { if (p.drap.vogue && (!V.surf(p.m) || !this.esp.libre(p.m, p.x, p.y, p.drap))) { terre(p); if (!this.esp.libre(p.m, p.x, p.y, p.drap)) this.rive(p); } replacer.call(this, p); },
    // Au bord de la carte, la mer continue si l'autre rive est de l'eau
    passerMer(p, tx, ty) {
      const [rx, ry] = V.region(p.m), dx = tx < 3 ? -1 : tx > N - 4 ? 1 : 0, dy = dx ? 0 : ty < 3 ? -1 : ty > N - 4 ? 1 : 0; if (!dx && !dy) return false; const m = V.carteDe(rx + dx, ry + dy); if (p.cdMer > this.t) return false; p.cdMer = this.t + 3;
      if (m >= 0) for (let q = 0; q < 70; q++) for (const s of q ? [q, -q] : [0]) { const x = dx ? (dx > 0 ? 5 : N - 6) : tx + s, y = dy ? (dy > 0 ? 5 : N - 6) : ty + s; if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue; if (eau(this.esp.c(m, x, y)) && this.esp.libre(m, (x + .5) * T, (y + .5) * T, p.drap)) { this.poserEn(p, m, x, y); this.defi(p, 'large'); return true; } }
      if (m < 0) { this.dire(p, 'Plus loin, il n’y a que l’océan.'); return false; }
      // En face, c'est la terre : on accoste à la porte de ce côté, toujours reliée au reste de la carte
      const c = dx ? (dx > 0 ? 'o' : 'e') : dy > 0 ? 'n' : 's', q = V.portes(m).find(o => o.c === c); if (!q) { this.dire(p, 'Des récifs ferment le passage. Essaie ailleurs.'); return false; }
      terre(p); this.poserEn(p, m, q.x + (dx > 0 ? 3 : dx < 0 ? -3 : 0), q.y + (dy > 0 ? 3 : dy < 0 ? -3 : 0)); this.defi(p, 'large'); this.dire(p, 'Tu accostes : ' + V.nomCarte(m) + '.'); return true;
    },
    poisson(p) {
      const b = V.biome(p.m), q = this.temps(p.m).k, nuit = this.estNuit(), s = V.saison ? V.saison(this.t).k : '', l = Object.entries(V.POISSONS).filter(([, f]) => (!f.bio || f.bio.includes(b)) && (!f.nuit || nuit) && (!f.temps || f.temps === q) && (!f.large || p.drap.vogue) && (!f.saison || f.saison === s));
      const w = f => [0, 40, 20, 8, 2][f.r] * (f.r > 2 ? 1 + p.met.pecheur / 50 : 1); let x = alea() * l.reduce((n, [, f]) => n + w(f), 0); const [k, f] = l.find(([, g]) => (x -= w(g)) < 0) || l[0]; if (f.r > 2) this.gagner(p, 'or', f.r === 4 ? 60 : 12); this.noterPoisson(p, k, f);
    },
    noterPoisson(p, k, f) { this.dire(p, f.nom + (f.r > 2 ? ', une belle prise !' : '.')); },
  });
  Object.assign(A, {
    mv(p, m) { mv.call(this, p, m); if (p.drap.vogue) this.passerMer(p, Math.floor(p.x / T), Math.floor(p.y / T)); },
    bateau(p, m) {
      const k = typeof m.t === 'string' && Object.prototype.hasOwnProperty.call(V.BATEAUX, m.t) ? m.t : ''; if (!k) return; if (p.nav.a.includes(k)) { p.nav.c = k; p.sale = true; return this.redire(p); }
      if (!this.rivage(p, 4)) return this.dire(p, 'Un bateau se construit au bord de l’eau.'); if (!this.payer(p, V.BATEAUX[k].cout)) return; p.nav.a.push(k); p.nav.c = k; p.sale = true; this.redire(p); this.dire(p, V.BATEAUX[k].nom + ' : à l’eau ! Au bord d’un lac ou de la mer, touche le bouton en forme d’ancre.');
    },
    voguer(p) {
      if (p.drap.vogue) {
        const x = Math.floor(p.x / T), y = Math.floor(p.y / T), sans = { ...p.drap }; delete sans.vogue; let b = null, d = 9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const c = this.esp.c(p.m, x + i, y + j), e = Math.hypot(i, j); if (e < d && !eau(c) && c !== C.LAVE && this.esp.libre(p.m, (x + i + .5) * T, (y + j + .5) * T, sans)) { d = e; b = [x + i, y + j]; } }
        if (!b) return this.dire(p, 'Approche-toi de la terre pour débarquer.'); terre(p); p.x = (b[0] + .5) * T; p.y = (b[1] + .5) * T; p.bud = 60; return this.replacer(p);
      }
      if (!p.nav.c || p.pv <= 0) return; if (!V.surf(p.m) || V.sombre(p.m)) return this.dire(p, 'Pas de bateau ici.'); if (this.esp.gel.has(p.m)) return this.dire(p, 'L’eau est gelée : ton bateau attendra.'); const l = this.rivage(p, 3); if (!l) return this.dire(p, 'Approche-toi de l’eau pour embarquer.');
      this.descendre(p); p.peche = null; p.drap.vogue = 1; p.x = (l[0] + .5) * T; p.y = (l[1] + .5) * T; p.bud = 60; p.sale = true; this.replacer(p); this.defi(p, 'voile');
    },
    monter(p) { if (p.drap.vogue) return; monter.call(this, p); },
    plonger(p, m) {
      const i = m.n | 0, l = V.epaves(this.seed, p.m), q = l[i], id = p.m * 4 + i; if (!q || !p.drap.vogue || Math.hypot((q[0] + .5) * T - p.x, (q[1] + .5) * T - p.y) > 3 * T) return; if (p.epa.includes(id)) return this.dire(p, 'Tu as déjà vidé cette épave.');
      p.epa.push(id); const n = V.niveau(p.m); this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.gagner(p, 'or', 20 + n * 5); this.gagner(p, 'diamant', 1 + (alea() < .4 ? 1 : 0), p.x, p.y - 26); this.trouver(p, V.forger(p.m, 0, 2)); this.honorer(p, V.HONNEUR.epave); this.defi(p, 'epave'); if (p.epa.length >= 10) this.defi(p, 'dixep');
    },
  });
  M.rivage = function (p, r) { if (!V.surf(p.m)) return null; const x = Math.floor(p.x / T), y = Math.floor(p.y / T); const large = (a, c) => { let n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (eau(this.esp.c(p.m, a + u, c + v))) n++; return n > 5; };   // pas une simple flaque
    let b = null, d = 99; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const e = Math.hypot(i, j); if (e < d && eau(this.esp.c(p.m, x + i, y + j)) && large(x + i, y + j) && this.esp.libre(p.m, (x + i + .5) * T, (y + j + .5) * T, { vogue: 1 })) { d = e; b = [x + i, y + j]; } } return b; };
})(globalThis.V);
