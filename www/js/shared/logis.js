// La maison du village : une pièce à décorer, avec des meubles et des trophées. Chargé après mer.js.
(function (V) {
  const { T, C, O } = V, M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  // besoin : exploit à avoir accompli ; pts : charme, qui rend les habitants plus heureux
  V.MEUBLES = {
    tapis: { nom: 'Tapis', cout: { laine: 6 }, pts: 3 }, lit: { nom: 'Grand lit', cout: { bois: 10, laine: 8 }, pts: 4, dur: 1 }, table: { nom: 'Table', cout: { bois: 8 }, pts: 2, dur: 1 }, chaise: { nom: 'Chaise', cout: { bois: 4 }, pts: 1 }, etagere: { nom: 'Bibliothèque', cout: { bois: 15, savoir: 4 }, pts: 4, dur: 1 },
    cheminee: { nom: 'Cheminée', cout: { pierre: 25, charbon: 4 }, pts: 5, dur: 1 }, plante: { nom: 'Plante en pot', cout: { herbe: 2, pierre: 2 }, pts: 2, dur: 1 }, lampe: { nom: 'Lampe', cout: { lingot: 1, charbon: 2 }, pts: 3, dur: 1 }, coffre: { nom: 'Coffre personnel', dit2: 'Chaque joueur du village y range ses affaires, à l’abri des autres.', cout: { bois: 12, or: 10 }, pts: 2, dur: 1 }, horloge: { nom: 'Horloge', cout: { bois: 10, lingot: 2, or: 20 }, pts: 5, dur: 1 }, armure: { nom: 'Armure d’apparat', cout: { lingot: 6 }, pts: 5, dur: 1 },
    t_relique: { nom: 'Masque du Gardien', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'relique', dit: 'Vaincs le Gardien de la crypte' }, t_b1001: { nom: 'Couronne du Roi des Ronces', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'b1001', dit: 'Vaincs le Roi des Ronces' }, t_b1002: { nom: 'Écaille de la Murène', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'b1002', dit: 'Vaincs la Murène d’airain' }, t_b1003: { nom: 'Cœur du Titan', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'b1003', dit: 'Vaincs le Titan de braise' },
    t_corbeau: { nom: 'Plume du Corbeau', cout: { or: 10 }, pts: 6, dur: 1, besoin: 'corbeau', dit: 'Chasse le Corbeau' }, t_mammouth: { nom: 'Défense de mammouth', cout: { or: 20 }, pts: 8, dur: 1, besoin: 'ge_mammouth', dit: 'Vaincs le Mammouth des glaces' }, t_tortue: { nom: 'Éclat de carapace', cout: { or: 20 }, pts: 8, dur: 1, besoin: 'ge_tortue', dit: 'Vaincs la Tortue-montagne' }, t_scarabee: { nom: 'Corne de scarabée', cout: { or: 20 }, pts: 8, dur: 1, besoin: 'ge_scarabee', dit: 'Vaincs le Scarabée colosse' },
  };
  Object.assign(V.DEFIS, { chezmoi: 'Poser un premier meuble', cocon: 'Atteindre 40 de charme chez toi', trophee: 'Exposer un trophée' });
  const X0 = 17, Y0 = 20, L = 13, H = 9; V.PIECE = { x: X0, y: Y0, l: L, h: H };
  V.planMaison = () => { const w = 46, h = 52, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) cases[(Y0 + y) * w + X0 + x] = C.DALLE; const s = (Y0 + H) * w + X0 + 6; cases[s] = C.DALLE; obj[s] = O.SORTIE; return { w, h, cases, obj }; };
  V.numMaison = v => 1e8 + v; V.charme = l => { const u = new Set(l.map(q => q[0])); let n = 0; for (const t of u) if (V.MEUBLES[t]) n += V.MEUBLES[t].pts; return n; };
  // Où un meuble peut aller : pas devant la porte, pas sur un autre
  V.refusMeuble = (esp, m, x, y) => x < X0 || y < Y0 || x >= X0 + L || y >= Y0 + H ? 'Reste dans la pièce.' : y > Y0 + H - 3 && Math.abs(x - X0 - 6) < 2 ? 'Laisse l’entrée libre.' : esp.meubles.has(esp.cle(m, x, y)) ? 'La place est prise.' : null;
  const { bilan, vPublic, eveiller } = M;
  Object.assign(M, {
    meublerTout(v) { const m = V.numMaison(v.id), e = this.esp; for (const [t, x, y] of v.meubles || []) if (possede(V.MEUBLES, t)) e.meubles.set(e.cle(m, x, y), t); },
    eveiller(m) { if (V.chez(m)) { const v = this.villages.get(m - 1e8); if (v) this.meublerTout(v); return; } eveiller.call(this, m); },
    vPublic(v) { return { ...vPublic.call(this, v), charme: V.charme(v.meubles || []) }; },
    bilan(v) { const r = bilan.call(this, v); v.but = Math.min(100, v.but + Math.min(8, Math.floor(V.charme(v.meubles || []) / 5))); return r; },
    sortirPiece(p) { const v = V.chez(p.m) && this.villages.get(p.m - 1e8); if (v) return this.poserEn(p, v.m, v.x + 1, v.y + 3); this.versFoyer(p); this.replacer(p); },
  });
  Object.assign(A, {
    entrer(p, m) { const b = this.batProche(p, 'foyer', 6), v = b && this.villages.get(b.v); if (!v) return this.dire(p, 'Approche-toi du Foyer pour entrer.'); if (v.cite || p.drap.vogue) return; if (v.id !== p.village && !v.ouvert) return this.dire(p, 'La porte est fermée.'); p.m = V.numMaison(v.id); p.x = (X0 + 6.5) * T; p.y = (Y0 + H - .6) * T; p.bud = 60; this.replacer(p); },
    meubler(p, m) {
      const v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!v || p.m !== V.numMaison(v.id) || !possede(V.MEUBLES, m.t) || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 3 * T) return; if (!this.droit(p, 'batir')) return; const d = V.MEUBLES[m.t], non = V.refusMeuble(this.esp, p.m, x, y); if (non) return this.dire(p, non);
      if (d.besoin && !p.drap[d.besoin]) return this.dire(p, d.dit + ' pour l’obtenir.'); if (d.dur) for (const q of this.joueurs.values()) if (q.m === p.m && q.x > x * T - 5 && q.x < (x + 1) * T + 5 && q.y > y * T - 3 && q.y < (y + 1) * T + 4) return this.dire(p, 'Recule un peu.');
      if ((v.meubles || []).length >= 60 || !this.payer(p, d.cout)) return; (v.meubles = v.meubles || []).push([m.t, x, y]); const c = this.esp.cle(p.m, x, y); this.esp.meubles.set(c, m.t); this.pour(p.m, { k: 'meuble', c, t: m.t }); this.defi(p, 'chezmoi'); if (d.besoin) this.defi(p, 'trophee'); if (V.charme(v.meubles) >= 40) this.defi(p, 'cocon'); this.vMaj(v);
    },
    ranger(p, m) {
      const v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!v || p.m !== V.numMaison(v.id) || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 3 * T || !this.droit(p, 'batir')) return; const i = (v.meubles || []).findIndex(q => q[1] === x && q[2] === y); if (i < 0) return; const [t] = v.meubles.splice(i, 1)[0];
      for (const [r, n] of Object.entries(V.MEUBLES[t].cout)) p.res[r] += n; p.sale = true; const c = this.esp.cle(p.m, x, y); this.esp.meubles.delete(c); this.pour(p.m, { k: 'meuble', c, t: 0 }); this.vMaj(v);
    },
    reposer(p) { if (!V.chez(p.m) || p.cdRep > this.t) return; p.cdRep = this.t + 30; p.pv = p.pvMax; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.dire(p, 'La chaleur du feu te remet d’aplomb.'); },
  });
})(globalThis.V);
