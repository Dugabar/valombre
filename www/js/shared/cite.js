// Une ville à son goût : déplacer un bâtiment, fermer le village d'un rempart, le décorer. Chargé après confort.js.
(function (V) {
  const { T, C, N } = V, M = V.Monde.prototype, A = V.ACTIONS, { detail } = M;
  V.REMPART = 12; V.HERSE = 13; V.DECOS = [14, 15, 16, 17, 18, 19]; V.RAYON_REMPART = 15;
  Object.assign(V.DEFIS, { rempart: 'Fermer ton village d’un rempart', deco: 'Poser six sortes de décorations dans ton village' });
  const PASSAGES = new Set([C.ROUTE, C.CHEMIN, C.PONT]);
  // Le tracé du rempart, un octogone autour du Foyer : f, ce qui reste à poser ; trous, ce qui doit rester ouvert ; ok, ce qui ferme déjà
  V.enceinte = (esp, v) => {
    const f = [], R = V.RAYON_REMPART, cx = v.x + 1, cy = v.y + 1; let trous = 0, ok = 0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const a = Math.abs(dx), b = Math.abs(dy); if (Math.max(a, b, Math.ceil((a + b) * .7)) !== R) continue; const x = cx + dx, y = cy + dy;
      if (!esp.refusBloc(V.REMPART, v.m, x, y)) f.push([x, y, !dx || !dy || PASSAGES.has(esp.c(v.m, x, y)) ? V.HERSE : V.REMPART]); else if (esp.dur(v.m, x, y, null)) ok++; else trous++;
    }
    return { f, trous, ok };
  };
  V.coutEnceinte = f => { const c = {}; for (const [, , b] of f) for (const [r, n] of Object.entries(V.BLOCS[b].cout)) c[r] = (c[r] || 0) + n; return c; };
  // Fermé : aucun monstre ne peut marcher du dehors jusqu'au Foyer. Les passages réservés du monde comptent comme gardés.
  V.estClos = (esp, v) => {
    let murs = 0; for (const [c, b] of esp.blocs.de(v.m)) if (b === V.REMPART || b === V.HERSE || b === 2) { const i = c - v.m * 1e6; if (Math.abs(i % N - v.x - 1) < 20 && Math.abs(Math.floor(i / N) - v.y - 1) < 20) murs++; }
    if (murs < 20) return false;
    const vu = new Set(), file = [], voir = (x, y) => { const k = y * N + x; if (!vu.has(k) && !esp.dur(v.m, x, y, null) && !esp.reserve(v.m, x, y)) { vu.add(k); file.push([x, y]); } };
    for (let i = 0; i < 3; i++) { voir(v.x + i, v.y - 1); voir(v.x + i, v.y + 3); voir(v.x - 1, v.y + i); voir(v.x + 3, v.y + i); }
    while (file.length) { const [x, y] = file.pop(); if (Math.abs(x - v.x - 1) > 20 || Math.abs(y - v.y - 1) > 20) return false; voir(x + 1, y); voir(x - 1, y); voir(x, y + 1); voir(x, y - 1); }
    return true;
  };
  Object.assign(M, {
    // Ce que le rempart et les décorations changent pour les habitants
    embellir(v) {
      v.clos = V.estClos(this.esp, v); const sortes = new Set(); for (const [c, b] of this.esp.blocs.de(v.m)) if (V.DECOS.includes(b)) { const i = c - v.m * 1e6; if (V.dansZone(v, i % N, Math.floor(i / N))) sortes.add(b); }
      v.beaute = sortes.size * 2; for (const p of this.joueurs.values()) if (p.village === v.id) { if (v.clos) this.defi(p, 'rempart'); if (sortes.size === V.DECOS.length) this.defi(p, 'deco'); }
    },
    detail(p, v) { return { ...detail.call(this, p, v), clos: !!v.clos, beaute: v.beaute || 0 }; },
    gene(m, x, y) { return [...this.joueurs.values(), ...this.mobs.values()].some(q => q.m === m && q.x > x * T - 5 && q.x < (x + 1) * T + 5 && q.y > y * T - 3 && q.y < (y + 1) * T + 4); },
  });
  Object.assign(A, {
    // Le bâtiment garde son étage, ses habitants et son troupeau ; déplacer ne coûte rien
    deplacer(p, m) {
      const b = this.esp.bats.get(m.id), v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!b || !v || b.v !== v.id || b.t === 'foyer' || !this.droit(p, 'batir')) return;
      if (b.par !== p.cle && !this.droit(p, 'gerer')) return; if (p.m !== v.m || b.x === x && b.y === y) return; const d = V.BATIMENTS[b.t];
      if (Math.hypot(x + d.l / 2 - v.x - 1.5, y + d.h / 2 - v.y - 1.5) > 13) return this.dire(p, 'Trop loin du Foyer.');
      if (Math.hypot((x + d.l / 2) * T - p.x, (y + d.h / 2) * T - p.y) > 7 * T) return this.dire(p, 'Trop loin.');
      const non = this.esp.refus(p.m, b.t, x, y, b.id); if (non) return this.dire(p, non);
      for (const q of this.joueurs.values()) if (q.m === p.m && q.x > x * T - 6 && q.x < (x + d.l) * T + 6 && q.y > y * T - 5 && q.y < (y + d.h) * T + 6) return this.dire(p, 'Quelqu’un se tient là.');
      this.esp.oter(b); this.pour(b.m, { k: 'bat-', id: b.id });
      const sol = []; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.l; i++) sol.push([x + i, y + j]); const g = this.raser(p.m, sol); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]);
      b.x = x; b.y = y; this.esp.poser(b); this.pour(b.m, { k: 'bat+', b: this.bPublic(b) }); if (!v.cite) this.bilan(v); this.vMaj(v); this.dire(p, d.nom + ' : c’est déplacé.');
    },
    // Pose d'un coup tout ce que la réserve permet, en commençant près de soi
    enceinte(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'batir') || p.cdU > this.t) return; if (p.m !== v.m || Math.hypot(p.x / T - v.x - 1.5, p.y / T - v.y - 1.5) > 22) return this.dire(p, 'Reviens dans ton village.'); p.cdU = this.t + .5;
      const { f, trous } = V.enceinte(this.esp, v), l = []; f.sort((a, b) => Math.hypot(a[0] * T - p.x, a[1] * T - p.y) - Math.hypot(b[0] * T - p.x, b[1] * T - p.y)); let pris = 0;
      const somme = {}; for (const c of f) { if (this.gene(p.m, c[0], c[1])) { pris++; continue; } const q = { ...somme }; for (const [r, n] of Object.entries(V.BLOCS[c[2]].cout)) q[r] = (q[r] || 0) + n; if (!this.peut(p, q, true)) break; Object.assign(somme, q); l.push(c); }
      if (!l.length) return this.dire(p, f.length ? pris ? 'Quelqu’un se tient sur le tracé.' : 'Il te manque de la pierre.' : 'Le rempart est complet.');
      this.payer(p, somme, true); const g = this.raser(p.m, l); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]); for (const [x, y, b] of l) this.mettreBloc(this.esp.cle(p.m, x, y), b);
      const reste = f.length - l.length; this.bilan(v); this.vMaj(v); this.dire(p, reste ? 'Rempart : ' + l.length + ' pans posés, encore ' + reste + '.' : v.clos ? 'Le rempart est fermé. Tes habitants dorment tranquilles.' : trous ? 'Le rempart est posé, mais il reste une ouverture à fermer.' : 'Le rempart est posé.');
    },
    demonter(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'gerer') || p.m !== v.m || Math.hypot(p.x / T - v.x - 1.5, p.y / T - v.y - 1.5) > 22) return; const l = [];
      for (const [c, b] of this.esp.blocs.de(v.m)) if (b === V.REMPART || b === V.HERSE) { const i = c - v.m * 1e6; if (Math.hypot(i % N - v.x - 1, Math.floor(i / N) - v.y - 1) < 17) l.push([c, b]); }
      for (const [c, b] of l) { this.mettreBloc(c, 0); for (const [r, n] of Object.entries(V.BLOCS[b].cout)) p.res[r] += n; } if (!l.length) return; p.sale = true; this.bilan(v); this.vMaj(v); this.dire(p, 'Rempart démonté : tu récupères tous les matériaux.');
    },
  });
})(globalThis.V);
